/* =========================================================================
 * ULTRA-LOW-LATENCY SUPABASE REALTIME 1v1 MULTIPLAYER ENGINE
 * - Broadcast-based authoritative Host (BLUE) + mirrored Guest (RED)
 * - 4-digit Room Create / Join + Presence-based Online Quick Match
 * - Live RTT Ping measurement (every 2s) + 10Hz compact state reconciliation
 * ========================================================================= */
'use strict';

window.CR_MP = (() => {
  const SUPABASE_URL = 'https://yixgzynfvoymxhpdiaca.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_FQVPtg6YtkMXrRBF_UVJlQ_5Qv3D94m';

  const clientId = 'cr_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
  let sbClient = null;
  let roomChannel = null;
  let qmChannel = null;
  let pingTimer = null;
  let joinRetryTimer = null;

  const state = {
    active: false,        // true while in an online PvP match
    connected: false,     // true once room channel is subscribed
    role: null,           // 'HOST' (BLUE) | 'GUEST' (RED) | null
    roomCode: null,       // 4-digit string
    pingMs: null,
    arenaIdx: 0,
    hostDeck: null,
    guestDeck: null,
    statusText: '準備連線',
    qmSearching: false,
    qmOnlineCount: 0
  };

  let callbacks = {
    onStatus: null,
    onPing: null,
    onMatchStart: null,
    onGuestCardReq: null,
    onCardPlay: null,
    onStateSync: null,
    onMatchEnd: null,
    onOpponentLeft: null
  };

  function getClient() {
    if (sbClient) return sbClient;
    if (window.CR_SUPABASE) {
      sbClient = window.CR_SUPABASE;
      return sbClient;
    }
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      return null;
    }
    sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      realtime: {
        params: {
          eventsPerSecond: 30
        }
      }
    });
    window.CR_SUPABASE = sbClient;
    return sbClient;
  }

  function setStatus(msg, isErr = false) {
    state.statusText = msg;
    if (typeof callbacks.onStatus === 'function') {
      callbacks.onStatus(msg, isErr);
    }
  }

  function updatePing(ms) {
    state.pingMs = ms;
    if (typeof callbacks.onPing === 'function') {
      callbacks.onPing(ms);
    }
  }

  function generateRoomCode() {
    return String(1000 + Math.floor(Math.random() * 9000));
  }

  function shuffleDeckOrder(deck) {
    const a = deck.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function clearTimers() {
    if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
    if (joinRetryTimer) { clearInterval(joinRetryTimer); joinRetryTimer = null; }
  }

  function stopQuickMatch() {
    state.qmSearching = false;
    state.qmOnlineCount = 0;
    if (qmChannel && sbClient) {
      try { sbClient.removeChannel(qmChannel); } catch (_) {}
      qmChannel = null;
    }
  }

  function leaveRoom(notifyPeer = false) {
    if (notifyPeer && roomChannel && state.connected) {
      try {
        roomChannel.send({
          type: 'broadcast',
          event: 'peer_left',
          payload: { from: clientId }
        });
      } catch (_) {}
    }
    clearTimers();
    stopQuickMatch();
    if (roomChannel && sbClient) {
      try { sbClient.removeChannel(roomChannel); } catch (_) {}
      roomChannel = null;
    }
    state.active = false;
    state.connected = false;
    state.role = null;
    state.roomCode = null;
    state.pingMs = null;
    state.hostDeck = null;
    state.guestDeck = null;
    updatePing(null);
  }

  function startPingLoop() {
    if (pingTimer) clearInterval(pingTimer);
    const sendPing = () => {
      if (!roomChannel || !state.connected) return;
      roomChannel.send({
        type: 'broadcast',
        event: 'ping',
        payload: { from: clientId, ts: performance.now() }
      });
    };
    sendPing();
    pingTimer = setInterval(sendPing, 2000);
  }

  function subscribeRoom(code4, role, myDeck, arenaIdx) {
    const client = getClient();
    if (!client) {
      setStatus('無法載入 Supabase SDK，請確認網路連線。', true);
      return false;
    }

    leaveRoom(false);
    state.role = role;
    state.roomCode = code4;
    state.arenaIdx = arenaIdx || 0;
    if (role === 'HOST') state.hostDeck = myDeck.slice();
    else state.guestDeck = myDeck.slice();

    setStatus(role === 'HOST'
      ? `正在建立房間 ${code4}...`
      : `正在加入房間 ${code4}...`
    );

    const ch = client.channel(`cr_room_${code4}`, {
      config: {
        broadcast: { self: false, ack: false }
      }
    });
    roomChannel = ch;

    // Ping / Pong RTT measurement
    ch.on('broadcast', { event: 'ping' }, ({ payload }) => {
      if (!payload || payload.from === clientId) return;
      ch.send({
        type: 'broadcast',
        event: 'pong',
        payload: { to: payload.from, ts: payload.ts }
      });
    });

    ch.on('broadcast', { event: 'pong' }, ({ payload }) => {
      if (!payload || payload.to !== clientId) return;
      const rtt = Math.max(1, Math.round(performance.now() - payload.ts));
      updatePing(rtt);
    });

    // Host receives Guest join request -> starts match on both ends with IDENTICAL shuffled deck orders!
    ch.on('broadcast', { event: 'join_req' }, ({ payload }) => {
      if (state.role !== 'HOST' || !payload || state.active) return;
      const rawGuestDeck = Array.isArray(payload.deck) && payload.deck.length === 8
        ? payload.deck.slice()
        : state.hostDeck.slice();
      state.hostDeck = shuffleDeckOrder(state.hostDeck);
      state.guestDeck = shuffleDeckOrder(rawGuestDeck);
      state.active = true;
      setStatus(`對手已加入房間 ${code4}，即將開戰！`);
      ch.send({
        type: 'broadcast',
        event: 'match_start',
        payload: {
          roomCode: code4,
          arenaIdx: state.arenaIdx,
          hostDeck: state.hostDeck,
          guestDeck: state.guestDeck
        }
      });
      startPingLoop();
      if (typeof callbacks.onMatchStart === 'function') {
        callbacks.onMatchStart({
          role: 'HOST',
          roomCode: code4,
          arenaIdx: state.arenaIdx,
          hostDeck: state.hostDeck,
          guestDeck: state.guestDeck
        });
      }
    });

    // Guest receives Host's match_start handshake
    ch.on('broadcast', { event: 'match_start' }, ({ payload }) => {
      if (state.role !== 'GUEST' || !payload || state.active) return;
      if (joinRetryTimer) { clearInterval(joinRetryTimer); joinRetryTimer = null; }
      state.active = true;
      state.arenaIdx = Number.isFinite(payload.arenaIdx) ? payload.arenaIdx : 0;
      state.hostDeck = payload.hostDeck;
      state.guestDeck = payload.guestDeck;
      setStatus(`已成功配對房間 ${code4}，即將開戰！`);
      startPingLoop();
      if (typeof callbacks.onMatchStart === 'function') {
        callbacks.onMatchStart({
          role: 'GUEST',
          roomCode: code4,
          arenaIdx: state.arenaIdx,
          hostDeck: state.hostDeck,
          guestDeck: state.guestDeck
        });
      }
    });

    // Guest -> Host card drop request
    ch.on('broadcast', { event: 'card_req' }, ({ payload }) => {
      if (state.role !== 'HOST' || !state.active || !payload) return;
      if (typeof callbacks.onGuestCardReq === 'function') {
        callbacks.onGuestCardReq(payload);
      }
    });

    // Host -> Guest authoritative card play event
    ch.on('broadcast', { event: 'card_play' }, ({ payload }) => {
      if (state.role !== 'GUEST' || !state.active || !payload) return;
      if (typeof callbacks.onCardPlay === 'function') {
        callbacks.onCardPlay(payload);
      }
    });

    // Host -> Guest 10Hz compact state snapshot
    ch.on('broadcast', { event: 'state_sync' }, ({ payload }) => {
      if (state.role !== 'GUEST' || !state.active || !payload) return;
      if (typeof callbacks.onStateSync === 'function') {
        callbacks.onStateSync(payload);
      }
    });

    // Host -> Guest match end
    ch.on('broadcast', { event: 'match_end' }, ({ payload }) => {
      if (state.role !== 'GUEST' || !payload) return;
      if (typeof callbacks.onMatchEnd === 'function') {
        callbacks.onMatchEnd(payload);
      }
    });

    // Peer disconnected / exited
    ch.on('broadcast', { event: 'peer_left' }, () => {
      if (state.active && typeof callbacks.onOpponentLeft === 'function') {
        callbacks.onOpponentLeft();
      }
    });

    ch.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        state.connected = true;
        if (role === 'HOST') {
          setStatus(`房間已建立！請將房號 ${code4} 分享給好友，等待加入...`);
        } else {
          setStatus(`已連入房間 ${code4}，正在通知房主...`);
          let tries = 0;
          const sendJoin = () => {
            if (state.active || !roomChannel) {
              if (joinRetryTimer) { clearInterval(joinRetryTimer); joinRetryTimer = null; }
              return;
            }
            tries++;
            ch.send({
              type: 'broadcast',
              event: 'join_req',
              payload: { clientId, deck: myDeck }
            });
            if (tries >= 8) {
              clearInterval(joinRetryTimer);
              joinRetryTimer = null;
              if (!state.active) {
                setStatus(`房號 ${code4} 無回應，請確認房主已建立該房號。`, true);
              }
            }
          };
          sendJoin();
          joinRetryTimer = setInterval(sendJoin, 1200);
        }
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        setStatus('Supabase Realtime 連線失敗，請稍後再試。', true);
      }
    });

    return true;
  }

  function createRoom(myDeck, arenaIdx, forcedCode = null) {
    const code = forcedCode || generateRoomCode();
    return subscribeRoom(code, 'HOST', myDeck, arenaIdx) ? code : null;
  }

  function joinRoom(code4, myDeck) {
    const clean = String(code4 || '').replace(/\D/g, '').slice(0, 4);
    if (clean.length !== 4) {
      setStatus('請輸入正確的 4 位數字房號！', true);
      return false;
    }
    return subscribeRoom(clean, 'GUEST', myDeck, 0);
  }

  function startQuickMatch(myDeck, arenaIdx) {
    const client = getClient();
    if (!client) {
      setStatus('無法載入 Supabase SDK，請確認網路連線。', true);
      return false;
    }
    leaveRoom(false);
    state.qmSearching = true;
    setStatus('正在搜尋在線同學快速配對...');

    const ch = client.channel('cr_quickmatch_lobby', {
      config: {
        presence: { key: clientId },
        broadcast: { self: false, ack: false }
      }
    });
    qmChannel = ch;

    const tryPair = () => {
      if (!state.qmSearching || !qmChannel) return;
      const pres = ch.presenceState();
      const peers = Object.keys(pres).sort();
      state.qmOnlineCount = peers.length;
      if (peers.length < 2) {
        setStatus(`正在配對中...（目前在線等待：${peers.length} 人）`);
        return;
      }
      // Deterministic pairing: smallest clientId in the first pair hosts
      const [hostId, guestId] = peers;
      if (hostId === clientId) {
        const roomCode = generateRoomCode();
        state.qmSearching = false;
        ch.send({
          type: 'broadcast',
          event: 'qm_pair',
          payload: { hostId, guestId, roomCode }
        });
        stopQuickMatch();
        createRoom(myDeck, arenaIdx, roomCode);
      }
    };

    ch.on('presence', { event: 'sync' }, tryPair);
    ch.on('presence', { event: 'join' }, tryPair);

    ch.on('broadcast', { event: 'qm_pair' }, ({ payload }) => {
      if (!state.qmSearching || !payload || payload.guestId !== clientId) return;
      state.qmSearching = false;
      const code = payload.roomCode;
      stopQuickMatch();
      setStatus(`配對成功！正在進入房間 ${code}...`);
      setTimeout(() => joinRoom(code, myDeck), 320);
    });

    ch.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await ch.track({ clientId, joinedAt: Date.now() });
        tryPair();
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        setStatus('快速配對連線逾時，請改用房號或稍後重試。', true);
      }
    });

    return true;
  }

  // --- Gameplay Broadcast Helpers (ALWAYS carry explicit cardId + uid!) ---
  function sendGuestCardRequest(cardId, slot, wx, wy) {
    if (!roomChannel || !state.connected || state.role !== 'GUEST') return;
    roomChannel.send({
      type: 'broadcast',
      event: 'card_req',
      payload: {
        cardId: String(cardId),
        slot,
        wx: Math.round(wx * 100) / 100,
        wy: Math.round(wy * 100) / 100
      }
    });
  }

  function broadcastCardPlay(team, cardId, slot, wx, wy, tick) {
    if (!roomChannel || !state.connected || state.role !== 'HOST') return;
    roomChannel.send({
      type: 'broadcast',
      event: 'card_play',
      payload: {
        team,
        cardId: String(cardId),
        slot,
        wx: Math.round(wx * 100) / 100,
        wy: Math.round(wy * 100) / 100,
        tick
      }
    });
  }

  function broadcastStateSnapshot(G) {
    if (!roomChannel || !state.connected || state.role !== 'HOST' || !G) return;
    const snap = {
      t: G.tickCount,
      el: Math.round(G.elapsed * 100) / 100,
      ph: G.phase,
      em: G.elixirMultiplier,
      end: G.ended ? 1 : 0,
      win: G.winner || null,
      tw: G.towers.map(tw => [
        tw.id,
        Math.round(tw.hp),
        tw.maxHp,
        tw.alive ? 1 : 0,
        tw.state,
        Math.round((tw.aimAngle || 0) * 100) / 100,
        Math.round((tw.attackTimer || 0) * 100) / 100,
        Math.round((tw.recoilAnim || 0) * 100) / 100,
        tw.targetId ? 1 : 0
      ]),
      pl: {
        BLUE: {
          e: Math.round(G.players.BLUE.elixir * 100) / 100,
          c: G.players.BLUE.crowns,
          cp: G.players.BLUE.cardsPlayed
        },
        RED: {
          e: Math.round(G.players.RED.elixir * 100) / 100,
          c: G.players.RED.crowns,
          h: G.players.RED.hand,
          n: G.players.RED.nextCard,
          cp: G.players.RED.cardsPlayed
        }
      },
      u: G.units.filter(u => u.alive).map(u => [
        u.id,
        u.cardId,
        u.team === 'BLUE' ? 0 : 1,
        Math.round(u.x * 100) / 100,
        Math.round(u.y * 100) / 100,
        Math.round(u.hp),
        u.maxHp,
        Math.round(u.shieldHp || 0),
        u.state,
        Math.round((u.facing || 0) * 100) / 100,
        Math.round((u.deployTimer || 0) * 100) / 100,
        Math.round((u.mkJumpT || 0) * 100) / 100,
        Math.round((u.swingTimer || 0) * 100) / 100,
        Math.round((u.swingDuration || 0.32) * 100) / 100,
        Math.round((u.walkPhase || 0) * 100) / 100,
        Math.round((u.muzzleFlash || 0) * 100) / 100,
        u.charging ? 1 : 0
      ]),
      b: G.buildings.filter(b => b.alive).map(b => [
        b.id,
        b.cardId,
        b.team === 'BLUE' ? 0 : 1,
        Math.round(b.x * 100) / 100,
        Math.round(b.y * 100) / 100,
        Math.round(b.hp),
        b.maxHp,
        b.state,
        Math.round((b.remainingLife || 0) * 10) / 10,
        Math.round((b.aimAngle || 0) * 100) / 100,
        Math.round((b.recoilTimer || 0) * 100) / 100,
        Math.round((b.infernoTime || 0) * 10) / 10
      ]),
      pr: G.projectiles.map(p => [
        p.id,
        p.kind,
        p.team === 'BLUE' ? 0 : 1,
        Math.round(p.x * 100) / 100,
        Math.round(p.y * 100) / 100,
        Math.round(p.sx * 100) / 100,
        Math.round(p.sy * 100) / 100,
        Math.round(p.tx * 100) / 100,
        Math.round(p.ty * 100) / 100,
        Math.round(p.t * 100) / 100,
        Math.round(p.duration * 100) / 100,
        Math.round((p.arcHeight || 0.8) * 100) / 100,
        Math.round((p.radius || 0) * 100) / 100
      ])
    };
    roomChannel.send({
      type: 'broadcast',
      event: 'state_sync',
      payload: snap
    });
  }

  function broadcastMatchEnd(winner, blueCrowns, redCrowns) {
    if (!roomChannel || !state.connected || state.role !== 'HOST') return;
    roomChannel.send({
      type: 'broadcast',
      event: 'match_end',
      payload: { winner, blueCrowns, redCrowns }
    });
  }

  return {
    get state() { return state; },
    isActive: () => state.active,
    isHost: () => state.active && state.role === 'HOST',
    isGuest: () => state.active && state.role === 'GUEST',
    isFlipped: () => state.active && state.role === 'GUEST',
    getLocalTeam: () => (state.active && state.role === 'GUEST') ? 'RED' : 'BLUE',
    setCallbacks: (cbs) => { callbacks = { ...callbacks, ...cbs }; },
    createRoom,
    joinRoom,
    startQuickMatch,
    stopQuickMatch,
    leaveRoom,
    sendGuestCardRequest,
    broadcastCardPlay,
    broadcastStateSnapshot,
    broadcastMatchEnd
  };
})();
