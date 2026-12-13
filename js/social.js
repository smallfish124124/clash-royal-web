/* =========================================================================
 * CLASH ROYALE SOCIAL, FRIENDS, 9-DIGIT UID, FRIENDLY BATTLE & PROFILE
 * - Friends List (Online Presence dot, sorted by Trophies DESC)
 * - Add Friend by 9-digit UID + Friend Requests (Accept / Reject + Red Badge)
 * - 3-Button Friend Action Menu: 查看玩家簡介 / 友誼戰 / 移除 (No Clan!)
 * - 1-Click Supabase Realtime Friendly Battle Invite Banner (Accept / Decline)
 * - Player Profile Modal: #UID Copy, 8-Card Deck + Copy Deck, 5 Synced Stats
 * ========================================================================= */
'use strict';

window.CR_SOCIAL = (() => {
  let presenceChannel = null;
  let inboxChannel = null;
  let onlineUserIds = new Set();
  let friendsList = [];
  let incomingRequests = [];
  let pendingInvite = null; // { fromUserId, fromName, roomCode, arenaIdx }
  let activeFriendMenuId = null;
  let currentProfileData = null;

  let hooks = {
    getOwnProfile: null,
    getActiveDeck: null,
    getSelectedArena: null,
    getPortraitCanvas: null,
    getCardMeta: null,
    isCardUnlocked: null,
    copyDeckToActiveSlot: null,
    getTotalCardCount: null,
    openSocialTab: null,
    onToast: null
  };

  function getClient() {
    return window.CR_SUPABASE || null;
  }

  function getMyUserId() {
    return (window.CR_AUTH && CR_AUTH.state.mode === 'google' && CR_AUTH.state.user)
      ? CR_AUTH.state.user.id
      : null;
  }

  function toast(msg) {
    if (hooks.onToast) hooks.onToast(msg);
  }

  function updateUnreadBadges() {
    const count = incomingRequests.length + (pendingInvite ? 1 : 0);
    ['top-friends-badge', 'nav-social-badge', 'btn-req-badge'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const val = id === 'btn-req-badge' ? incomingRequests.length : count;
      if (val > 0) {
        el.textContent = val > 99 ? '99+' : String(val);
        el.style.display = 'flex';
      } else {
        el.style.display = 'none';
      }
    });
  }

  // --- 1. Realtime Presence & Personal Friendly-Battle Inbox ---
  function connectRealtime() {
    const client = getClient();
    const myId = getMyUserId();
    if (!client || !myId) return;

    disconnect();

    // Online Presence across all logged-in players
    presenceChannel = client.channel('cr_online_presence', {
      config: { presence: { key: myId } }
    });
    presenceChannel.on('presence', { event: 'sync' }, () => {
      const pres = presenceChannel.presenceState();
      onlineUserIds = new Set(Object.keys(pres));
      renderFriendsList();
    });
    presenceChannel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await presenceChannel.track({
          userId: myId,
          uid: CR_AUTH.state.uid || '',
          name: CR_AUTH.state.displayName || ''
        });
      }
    });

    // Personal Inbox for 1-Click Friendly Battle Invites & Friend Request Pings
    inboxChannel = client.channel(`cr_user_inbox_${myId}`, {
      config: { broadcast: { self: false, ack: false } }
    });
    inboxChannel.on('broadcast', { event: 'friendly_invite' }, ({ payload }) => {
      if (!payload || !payload.roomCode) return;
      pendingInvite = payload;
      showFriendlyInviteBanner(payload);
      updateUnreadBadges();
    });
    inboxChannel.on('broadcast', { event: 'friendly_decline' }, ({ payload }) => {
      const who = (payload && payload.fromName) ? payload.fromName : '好友';
      if (window.CR_MP && !CR_MP.isActive()) CR_MP.leaveRoom(false);
      toast(`${who} 婉拒了你的友誼戰邀請`);
    });
    inboxChannel.on('broadcast', { event: 'friend_request_ping' }, () => {
      loadFriendsAndRequests();
      toast('💌 收到一則新的好友邀請！');
    });
    inboxChannel.subscribe();
  }

  function disconnect() {
    const client = getClient();
    if (presenceChannel && client) {
      try { client.removeChannel(presenceChannel); } catch (_) {}
      presenceChannel = null;
    }
    if (inboxChannel && client) {
      try { client.removeChannel(inboxChannel); } catch (_) {}
      inboxChannel = null;
    }
    onlineUserIds.clear();
    friendsList = [];
    incomingRequests = [];
    pendingInvite = null;
    hideFriendlyInviteBanner();
    updateUnreadBadges();
  }

  async function sendDirectInboxEvent(targetUserId, eventName, payload) {
    const client = getClient();
    if (!client || !targetUserId) return false;
    const ch = client.channel(`cr_user_inbox_${targetUserId}`, {
      config: { broadcast: { self: false, ack: false } }
    });
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        try { client.removeChannel(ch); } catch (_) {}
        resolve(false);
      }, 4000);
      ch.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          ch.send({ type: 'broadcast', event: eventName, payload });
          setTimeout(() => {
            clearTimeout(timer);
            try { client.removeChannel(ch); } catch (_) {}
            resolve(true);
          }, 350);
        }
      });
    });
  }

  // --- 2. Load Friends & Incoming Requests from Supabase ---
  async function loadFriendsAndRequests() {
    const client = getClient();
    const myId = getMyUserId();
    if (!client || !myId) {
      friendsList = [];
      incomingRequests = [];
      renderFriendsList();
      renderRequestsModal();
      updateUnreadBadges();
      return;
    }

    try {
      const { data: rows, error } = await client
        .from('friendships')
        .select('*')
        .or(`requester_id.eq.${myId},addressee_id.eq.${myId}`);

      if (error || !Array.isArray(rows)) {
        renderFriendsList();
        return;
      }

      const otherIds = new Set();
      rows.forEach((r) => {
        otherIds.add(r.requester_id === myId ? r.addressee_id : r.requester_id);
      });

      const profMap = new Map();
      if (otherIds.size > 0) {
        const { data: profs } = await client
          .from('profiles')
          .select('id, uid, display_name, avatar_url, trophies, highest_trophies, wins, three_crown_wins, favorite_card, decks, unlocked_cards, level')
          .in('id', Array.from(otherIds));
        if (Array.isArray(profs)) {
          profs.forEach((p) => profMap.set(p.id, p));
        }
      }

      friendsList = [];
      incomingRequests = [];

      rows.forEach((r) => {
        const otherId = r.requester_id === myId ? r.addressee_id : r.requester_id;
        const prof = profMap.get(otherId);
        if (!prof) return;
        const item = { friendshipId: r.id, ...prof };
        if (r.status === 'accepted') {
          friendsList.push(item);
        } else if (r.status === 'pending' && r.addressee_id === myId) {
          incomingRequests.push(item);
        }
      });

      // Sort friends by trophies DESC
      friendsList.sort((a, b) => (b.trophies || 0) - (a.trophies || 0));
      renderFriendsList();
      renderRequestsModal();
      updateUnreadBadges();
    } catch (err) {
      console.warn('[CR_SOCIAL] loadFriendsAndRequests error:', err);
    }
  }

  // --- 3. Render Social / Friends Panel (NO Clan / Clan War / Chat!) ---
  function renderFriendsList() {
    const listEl = document.getElementById('social-friends-list');
    const countEl = document.getElementById('social-friends-count');
    const guestPromptEl = document.getElementById('social-guest-prompt');
    if (!listEl) return;

    const myId = getMyUserId();
    if (!myId) {
      if (guestPromptEl) guestPromptEl.style.display = 'flex';
      if (countEl) countEl.textContent = '好友：0';
      listEl.innerHTML = '';
      return;
    }
    if (guestPromptEl) guestPromptEl.style.display = 'none';

    const onlineCount = friendsList.filter(f => onlineUserIds.has(f.id)).length;
    if (countEl) countEl.textContent = `好友：${friendsList.length}（線上 ${onlineCount}）`;

    if (friendsList.length === 0) {
      listEl.innerHTML = `
        <div class="social-empty-box">
          <div style="font-size:30px;margin-bottom:6px;">👥</div>
          <div>還沒有好友喔！點擊下方「+ 新增好友」輸入對方 9 位 UID 吧。</div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = '';
    friendsList.forEach((f, idx) => {
      const isOnline = onlineUserIds.has(f.id);
      const isMenuOpen = activeFriendMenuId === f.id;
      const wrap = document.createElement('div');
      wrap.className = 'friend-row-wrap';

      const avatarHtml = f.avatar_url
        ? `<img class="fr-avatar" src="${f.avatar_url}" alt="頭像" referrerpolicy="no-referrer" />`
        : `<div class="fr-avatar-fallback">👑</div>`;

      const row = document.createElement('div');
      row.className = 'friend-row' + (isMenuOpen ? ' active' : '');
      row.innerHTML = `
        <div class="fr-rank">${idx + 1}</div>
        <div class="fr-avatar-wrap">
          ${avatarHtml}
          <span class="fr-status-dot ${isOnline ? 'online' : 'offline'}" title="${isOnline ? '線上' : '離線'}"></span>
        </div>
        <div class="fr-info">
          <div class="fr-name">${f.display_name || '皇家玩家'}</div>
          <div class="fr-sub">
            <span class="fr-online-txt ${isOnline ? 'online' : ''}">${isOnline ? '● 線上' : '離線'}</span>
            <span> • #${f.uid || '---------'}</span>
          </div>
        </div>
        <div class="fr-trophy">🏆 ${f.trophies || 0}</div>
      `;
      row.addEventListener('click', (e) => {
        e.stopPropagation();
        if (window.SFX) { SFX.init(); SFX.playClick(); }
        activeFriendMenuId = isMenuOpen ? null : f.id;
        renderFriendsList();
      });
      wrap.appendChild(row);

      if (isMenuOpen) {
        const pop = document.createElement('div');
        pop.className = 'friend-action-popover';
        pop.innerHTML = `
          <button class="fr-act-btn profile" type="button">查看玩家簡介</button>
          <button class="fr-act-btn battle" type="button">⚔️ 友誼戰</button>
          <button class="fr-act-btn remove" type="button">移除</button>
        `;
        const [btnProf, btnBat, btnRem] = pop.querySelectorAll('button');
        btnProf.addEventListener('click', (e) => {
          e.stopPropagation();
          if (window.SFX) SFX.playClick();
          activeFriendMenuId = null;
          renderFriendsList();
          openPlayerProfileModal(f, false);
        });
        btnBat.addEventListener('click', (e) => {
          e.stopPropagation();
          if (window.SFX) SFX.playClick();
          activeFriendMenuId = null;
          renderFriendsList();
          sendFriendlyBattleInvite(f);
        });
        btnRem.addEventListener('click', async (e) => {
          e.stopPropagation();
          if (window.SFX) SFX.playClick();
          activeFriendMenuId = null;
          await removeFriend(f);
        });
        wrap.appendChild(pop);
      }

      listEl.appendChild(wrap);
    });
  }

  async function removeFriend(friend) {
    const client = getClient();
    if (!client || !friend.friendshipId) return;
    try {
      await client.from('friendships').delete().eq('id', friend.friendshipId);
      toast(`已將「${friend.display_name || '好友'}」從好友列表移除`);
      await loadFriendsAndRequests();
    } catch (err) {
      toast('移除好友失敗，請稍後再試');
    }
  }

  // --- 4. Add Friend by 9-Digit UID & Friend Requests ---
  async function sendFriendRequestByUid(rawUid) {
    const uid = String(rawUid || '').replace(/\D/g, '');
    const msgEl = document.getElementById('add-friend-msg');
    const setMsg = (txt, isErr = false) => {
      if (!msgEl) return;
      msgEl.textContent = txt;
      msgEl.classList.toggle('err', isErr);
    };

    const myId = getMyUserId();
    if (!myId) {
      setMsg('請先使用 Google 登入才能新增好友！', true);
      return;
    }
    if (!/^\d{9}$/.test(uid)) {
      setMsg('請輸入正確的 9 位數字 UID！', true);
      if (window.SFX) SFX.playError();
      return;
    }
    if (uid === CR_AUTH.state.uid) {
      setMsg('無法新增自己為好友喔！', true);
      if (window.SFX) SFX.playError();
      return;
    }

    const client = getClient();
    setMsg('正在搜尋玩家 UID...');
    try {
      const { data: target, error } = await client
        .from('profiles')
        .select('id, uid, display_name')
        .eq('uid', uid)
        .maybeSingle();

      if (error || !target) {
        setMsg(`找不到 UID #${uid} 的玩家，請檢查是否輸入正確。`, true);
        if (window.SFX) SFX.playError();
        return;
      }

      // Check existing friendship in either direction
      const { data: existing } = await client
        .from('friendships')
        .select('id, status')
        .or(`and(requester_id.eq.${myId},addressee_id.eq.${target.id}),and(requester_id.eq.${target.id},addressee_id.eq.${myId})`)
        .maybeSingle();

      if (existing) {
        setMsg(existing.status === 'accepted'
          ? `你與「${target.display_name || uid}」已經是好友了！`
          : '已發送過好友請求，請等待對方確認。', true);
        if (window.SFX) SFX.playError();
        return;
      }

      const { error: insErr } = await client.from('friendships').insert({
        requester_id: myId,
        addressee_id: target.id,
        status: 'pending'
      });

      if (insErr) {
        setMsg(`發送失敗：${insErr.message}`, true);
        if (window.SFX) SFX.playError();
        return;
      }

      sendDirectInboxEvent(target.id, 'friend_request_ping', { fromName: CR_AUTH.state.displayName });
      if (window.SFX) SFX.playDeploy();
      setMsg(`✅ 已向「${target.display_name || '#' + uid}」發送好友邀請！`, false);
      toast(`✅ 已發送好友邀請給 ${target.display_name || '#' + uid}`);
    } catch (err) {
      setMsg('網路連線異常，請稍後再試。', true);
    }
  }

  function renderRequestsModal() {
    const listEl = document.getElementById('friend-requests-list');
    if (!listEl) return;
    if (incomingRequests.length === 0) {
      listEl.innerHTML = '<div class="social-empty-box">目前沒有待處理的好友請求。</div>';
      return;
    }
    listEl.innerHTML = '';
    incomingRequests.forEach((req) => {
      const row = document.createElement('div');
      row.className = 'req-row';
      row.innerHTML = `
        <div class="req-meta">
          <div class="fr-name">${req.display_name || '皇家玩家'}</div>
          <div class="fr-sub">#${req.uid || '---------'} • 🏆 ${req.trophies || 0}</div>
        </div>
        <div class="req-btns">
          <button class="cr-btn req-btn accept" type="button">接受</button>
          <button class="cr-btn req-btn reject" type="button">拒絕</button>
        </div>
      `;
      const [btnAcc, btnRej] = row.querySelectorAll('button');
      btnAcc.addEventListener('click', async () => {
        if (window.SFX) SFX.playDeploy();
        const client = getClient();
        if (client) {
          await client.from('friendships').update({ status: 'accepted' }).eq('id', req.friendshipId);
          toast(`🎉 已與「${req.display_name || '玩家'}」成為好友！`);
          await loadFriendsAndRequests();
        }
      });
      btnRej.addEventListener('click', async () => {
        if (window.SFX) SFX.playClick();
        const client = getClient();
        if (client) {
          await client.from('friendships').delete().eq('id', req.friendshipId);
          toast('已拒絕該好友請求');
          await loadFriendsAndRequests();
        }
      });
      listEl.appendChild(row);
    });
  }

  // --- 5. 1-Click Friendly Battle Invite (No Room Code Needed!) ---
  async function sendFriendlyBattleInvite(friend) {
    if (!window.CR_MP || !hooks.getActiveDeck) return;
    const deck = hooks.getActiveDeck();
    if (!deck || deck.length < 8) {
      toast('請先組滿 8 張出戰卡牌再發起友誼戰！');
      return;
    }
    const arenaIdx = hooks.getSelectedArena ? hooks.getSelectedArena() : 0;
    const roomCode = CR_MP.createRoom(deck, arenaIdx);
    if (!roomCode) {
      toast('無法建立友誼戰房間，請稍後再試');
      return;
    }
    toast(`⚔️ 已向「${friend.display_name || '好友'}」發送友誼戰邀請，等待接受...`);
    await sendDirectInboxEvent(friend.id, 'friendly_invite', {
      fromUserId: getMyUserId(),
      fromName: CR_AUTH.state.displayName || '好友',
      fromUid: CR_AUTH.state.uid || '',
      roomCode,
      arenaIdx
    });
  }

  function showFriendlyInviteBanner(inv) {
    const banner = document.getElementById('friendly-invite-banner');
    const txt = document.getElementById('fi-banner-text');
    if (!banner || !txt) return;
    txt.textContent = `⚔️ ${inv.fromName || '好友'} 邀請你進行友誼戰！`;
    banner.classList.add('show');
    if (window.SFX) SFX.playBanner();
  }

  function hideFriendlyInviteBanner() {
    const banner = document.getElementById('friendly-invite-banner');
    if (banner) banner.classList.remove('show');
  }

  // --- 6. Player Profile Modal (Top Header, 8-Card Deck + Copy, 5 Synced Stats) ---
  function openOwnProfile() {
    if (!hooks.getOwnProfile) return;
    openPlayerProfileModal(hooks.getOwnProfile(), true);
  }

  function openPlayerProfileModal(prof, isSelf = false) {
    if (!prof) return;
    currentProfileData = prof;
    const modal = document.getElementById('player-profile-modal');
    if (!modal) return;

    const avWrap = document.getElementById('pp-avatar-wrap');
    if (avWrap) {
      avWrap.innerHTML = prof.avatar_url
        ? `<img src="${prof.avatar_url}" alt="頭像" referrerpolicy="no-referrer" />`
        : `<span class="pp-avatar-emoji">👑</span>`;
    }
    const nameEl = document.getElementById('pp-name');
    if (nameEl) nameEl.textContent = prof.display_name || '皇家挑戰者';

    const uidBtn = document.getElementById('pp-uid-btn');
    const uidStr = prof.uid || '---------';
    if (uidBtn) {
      uidBtn.textContent = `#${uidStr} 📋`;
      uidBtn.dataset.uid = uidStr;
    }

    const trophyEl = document.getElementById('pp-trophies');
    if (trophyEl) trophyEl.textContent = `🏆 ${prof.trophies || 0}`;

    // Extract active 8-card deck
    let activeDeck = [];
    if (Array.isArray(prof.activeDeck) && prof.activeDeck.length === 8) {
      activeDeck = prof.activeDeck;
    } else if (Array.isArray(prof.decks) && Array.isArray(prof.decks[0])) {
      activeDeck = prof.decks[0].filter(Boolean);
    }
    if (activeDeck.length < 8 && hooks.getActiveDeck) {
      activeDeck = hooks.getActiveDeck();
    }

    const deckGrid = document.getElementById('pp-deck-grid');
    const avgEl = document.getElementById('pp-avg-elixir');
    if (deckGrid) {
      deckGrid.innerHTML = '';
      let costSum = 0;
      let costCnt = 0;
      activeDeck.slice(0, 8).forEach((cid) => {
        const meta = hooks.getCardMeta ? hooks.getCardMeta(cid) : null;
        if (!meta) return;
        costSum += meta.elixirCost;
        costCnt++;
        const wrap = document.createElement('div');
        wrap.className = 'deck-card-wrap' + (meta.rarity === 'LEGENDARY' ? ' legendary-wrap' : '');
        const el = document.createElement('div');
        const rCls = meta.rarity === 'LEGENDARY' ? ' legendary' : (meta.rarity === 'EPIC' ? ' epic' : (meta.rarity === 'RARE' ? ' rare' : ''));
        el.className = 'deck-card' + rCls;
        const cv = document.createElement('canvas');
        cv.width = 116; cv.height = 140;
        if (hooks.getPortraitCanvas) {
          cv.getContext('2d').drawImage(hooks.getPortraitCanvas(cid), 0, 0);
        }
        el.appendChild(cv);
        el.insertAdjacentHTML('beforeend', `<span class="dc-cost">${meta.elixirCost}</span><div class="dc-lvl"><span class="dc-name">${meta.name}</span><span class="dc-sub">11級</span></div>`);
        wrap.appendChild(el);
        deckGrid.appendChild(wrap);
      });
      if (avgEl) avgEl.textContent = costCnt > 0 ? (costSum / costCnt).toFixed(1) : '0.0';
    }

    // Copy Deck button (always visible, disabled/subtle on self or still works nicely!)
    const copyBtn = document.getElementById('btn-pp-copy-deck');
    if (copyBtn) {
      copyBtn.style.display = isSelf ? 'none' : 'inline-flex';
      copyBtn.dataset.deck = JSON.stringify(activeDeck.slice(0, 8));
    }

    // 5 Synced Stats (2-column grid, NO Clan War or Donations!)
    const totalCards = hooks.getTotalCardCount ? hooks.getTotalCardCount() : 48;
    const baseUnlocked = totalCards - 2; // 46 base + unlocked legendaries
    const extraUnlocked = Array.isArray(prof.unlocked_cards) ? prof.unlocked_cards.length : 0;
    const collected = Number.isFinite(prof.collectedCount) ? prof.collectedCount : Math.min(totalCards, baseUnlocked + extraUnlocked);

    const favId = prof.favorite_card || (activeDeck[0] || 'knight');
    const favMeta = hooks.getCardMeta ? hooks.getCardMeta(favId) : null;
    const favName = favMeta ? favMeta.name : '騎士';

    const statsGrid = document.getElementById('pp-stats-grid');
    if (statsGrid) {
      statsGrid.innerHTML = `
        <div class="pp-stat-card"><span class="k">🏆 勝場</span><span class="v">${prof.wins || 0}</span></div>
        <div class="pp-stat-card"><span class="k">👑 三皇冠勝場數</span><span class="v">${prof.three_crown_wins || 0}</span></div>
        <div class="pp-stat-card"><span class="k">📈 最高獎盃數</span><span class="v">${Math.max(prof.highest_trophies || 0, prof.trophies || 0)}</span></div>
        <div class="pp-stat-card"><span class="k">🃏 已收集卡牌</span><span class="v">${collected} / ${totalCards}</span></div>
        <div class="pp-stat-card fav-span">
          <span class="k">⭐ 近期常用卡牌</span>
          <span class="v fav-val"><canvas id="pp-fav-canvas" width="58" height="70"></canvas><span>${favName}</span></span>
        </div>
      `;
      const favCv = document.getElementById('pp-fav-canvas');
      if (favCv && hooks.getPortraitCanvas) {
        favCv.getContext('2d').drawImage(hooks.getPortraitCanvas(favId), 0, 0, favCv.width, favCv.height);
      }
    }

    modal.classList.add('open');
  }

  function bindUIEvents() {
    // Top-right Friends icon button
    const btnTopFriends = document.getElementById('btn-lobby-friends');
    if (btnTopFriends) {
      btnTopFriends.addEventListener('click', () => {
        if (window.SFX) { SFX.init(); SFX.playClick(); }
        if (hooks.openSocialTab) hooks.openSocialTab();
        loadFriendsAndRequests();
      });
    }

    // Lobby top-left nameplate -> Open Own Profile
    const nameplate = document.getElementById('lobby-nameplate-btn');
    if (nameplate) {
      nameplate.addEventListener('click', () => {
        if (window.SFX) { SFX.init(); SFX.playClick(); }
        openOwnProfile();
      });
    }

    // Social Guest Bind button
    const btnSocBind = document.getElementById('btn-social-bind-google');
    if (btnSocBind) {
      btnSocBind.addEventListener('click', () => {
        if (window.SFX) { SFX.init(); SFX.playClick(); }
        if (window.CR_AUTH) CR_AUTH.signInWithGoogle();
      });
    }

    // "+ 新增好友" Modal
    const addModal = document.getElementById('add-friend-modal');
    const btnOpenAdd = document.getElementById('btn-open-add-friend');
    const btnCloseAdd = document.getElementById('btn-add-friend-close');
    const addInput = document.getElementById('add-friend-uid-input');
    const btnSendAdd = document.getElementById('btn-send-friend-req');

    if (btnOpenAdd && addModal) {
      btnOpenAdd.addEventListener('click', () => {
        if (window.SFX) { SFX.init(); SFX.playClick(); }
        if (addInput) addInput.value = '';
        const msg = document.getElementById('add-friend-msg');
        if (msg) { msg.textContent = ''; msg.classList.remove('err'); }
        addModal.classList.add('open');
        if (addInput) setTimeout(() => addInput.focus(), 60);
      });
    }
    if (btnCloseAdd && addModal) {
      btnCloseAdd.addEventListener('click', () => { if (window.SFX) SFX.playClick(); addModal.classList.remove('open'); });
    }
    if (addModal) {
      addModal.addEventListener('click', (e) => { if (e.target === addModal) addModal.classList.remove('open'); });
    }
    if (addInput) {
      addInput.addEventListener('input', () => {
        addInput.value = addInput.value.replace(/\D/g, '').slice(0, 9);
      });
      addInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') sendFriendRequestByUid(addInput.value);
      });
    }
    if (btnSendAdd && addInput) {
      btnSendAdd.addEventListener('click', () => {
        if (window.SFX) { SFX.init(); SFX.playClick(); }
        sendFriendRequestByUid(addInput.value);
      });
    }

    // "好友請求" Modal
    const reqModal = document.getElementById('friend-requests-modal');
    const btnOpenReq = document.getElementById('btn-open-friend-reqs');
    const btnCloseReq = document.getElementById('btn-req-modal-close');
    if (btnOpenReq && reqModal) {
      btnOpenReq.addEventListener('click', () => {
        if (window.SFX) { SFX.init(); SFX.playClick(); }
        loadFriendsAndRequests();
        reqModal.classList.add('open');
      });
    }
    if (btnCloseReq && reqModal) {
      btnCloseReq.addEventListener('click', () => { if (window.SFX) SFX.playClick(); reqModal.classList.remove('open'); });
    }
    if (reqModal) {
      reqModal.addEventListener('click', (e) => { if (e.target === reqModal) reqModal.classList.remove('open'); });
    }

    // Friendly Battle Invite Banner (Accept / Decline)
    const btnFiAccept = document.getElementById('btn-fi-accept');
    const btnFiDecline = document.getElementById('btn-fi-decline');
    if (btnFiAccept) {
      btnFiAccept.addEventListener('click', () => {
        if (!pendingInvite) return;
        if (window.SFX) { SFX.init(); SFX.playDeploy(); }
        const inv = pendingInvite;
        pendingInvite = null;
        hideFriendlyInviteBanner();
        updateUnreadBadges();
        const deck = hooks.getActiveDeck ? hooks.getActiveDeck() : [];
        if (deck.length < 8) {
          toast('請先組滿 8 張卡牌！');
          return;
        }
        if (window.CR_MP) {
          CR_MP.joinRoom(inv.roomCode, deck);
          toast(`⚔️ 正在進入 ${inv.fromName || '好友'} 的友誼戰房間...`);
        }
      });
    }
    if (btnFiDecline) {
      btnFiDecline.addEventListener('click', () => {
        if (!pendingInvite) return;
        if (window.SFX) { SFX.init(); SFX.playClick(); }
        const inv = pendingInvite;
        pendingInvite = null;
        hideFriendlyInviteBanner();
        updateUnreadBadges();
        if (inv.fromUserId) {
          sendDirectInboxEvent(inv.fromUserId, 'friendly_decline', {
            fromName: (window.CR_AUTH && CR_AUTH.state.displayName) || '好友'
          });
        }
      });
    }

    // Player Profile Modal Events (Copy UID, Copy Deck, Close)
    const profModal = document.getElementById('player-profile-modal');
    const btnProfClose = document.getElementById('btn-pp-close');
    const btnUidCopy = document.getElementById('pp-uid-btn');
    const btnCopyDeck = document.getElementById('btn-pp-copy-deck');

    if (btnProfClose && profModal) {
      btnProfClose.addEventListener('click', () => { if (window.SFX) SFX.playClick(); profModal.classList.remove('open'); });
    }
    if (profModal) {
      profModal.addEventListener('click', (e) => { if (e.target === profModal) profModal.classList.remove('open'); });
    }
    if (btnUidCopy) {
      btnUidCopy.addEventListener('click', () => {
        if (window.SFX) SFX.playClick();
        const uid = btnUidCopy.dataset.uid || '';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(uid).catch(() => {});
        }
        toast(`📋 已複製 UID：#${uid}`);
      });
    }
    if (btnCopyDeck) {
      btnCopyDeck.addEventListener('click', () => {
        if (window.SFX) SFX.playDeploy();
        try {
          const cards = JSON.parse(btnCopyDeck.dataset.deck || '[]');
          if (Array.isArray(cards) && cards.length === 8 && hooks.copyDeckToActiveSlot) {
            hooks.copyDeckToActiveSlot(cards);
          }
        } catch (_) {}
      });
    }
  }

  function init(userHooks = {}) {
    hooks = { ...hooks, ...userHooks };
    bindUIEvents();
    renderFriendsList();
    updateUnreadBadges();
  }

  function onAuthReady() {
    if (getMyUserId()) {
      connectRealtime();
      loadFriendsAndRequests();
    } else {
      renderFriendsList();
    }
  }

  return {
    init,
    onAuthReady,
    disconnect,
    loadFriendsAndRequests,
    openOwnProfile,
    openPlayerProfileModal
  };
})();
