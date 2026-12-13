/* =========================================================================
 * SUPABASE AUTH & CLOUD PROFILE SYNC (CLASH ROYALE MANDATORY ONBOARDING)
 * Step 1: Mandatory Login Gate (Google OAuth vs Guest Trial)
 * Step 2: Guest Save-Loss Risk Warning Secondary Confirmation
 * Step 3: Mandatory First-Time Age Setup (1–99, max 2 digits)
 * Step 4: First-Time Google Unique Name + 9-Digit Unique UID + 200 Gems
 * Step 5: Lobby Top-Right Account Status + Supabase `profiles` Sync
 * ========================================================================= */
'use strict';

window.CR_AUTH = (() => {
  const SUPABASE_URL = 'https://yixgzynfvoymxhpdiaca.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_FQVPtg6YtkMXrRBF_UVJlQ_5Qv3D94m';
  const GOOGLE_REDIRECT_URL = 'https://smallfish124124.github.io/clash-royal-web/';

  const LS_MODE_KEY = 'cr_auth_mode_v1';
  const LS_AGE_KEY = 'cr_player_age_v1';
  const LS_UID_KEY = 'cr_player_uid_v1';
  const LS_NAME_KEY = 'cr_player_name_v1';

  let sbClient = null;
  let syncDebounceTimer = null;
  let initialized = false;

  const state = {
    mode: null,          // 'google' | 'guest' | null
    user: null,          // Supabase Auth user object
    email: null,
    uid: null,           // 9-digit unique numeric string
    displayName: null,
    avatarUrl: null,
    age: null,           // integer 1..99
    gemsRewardClaimed: false,
    needsUniqueName: false,
    ready: false
  };

  let hooks = {
    getProgress: null,
    applyProgress: null,
    onGoogleGemsReward: null,
    onProfileReady: null,
    onToast: null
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
      realtime: { params: { eventsPerSecond: 30 } }
    });
    window.CR_SUPABASE = sbClient;
    return sbClient;
  }

  function generate9DigitUid() {
    return String(100000000 + Math.floor(Math.random() * 900000000));
  }

  async function allocateUniqueUid() {
    const client = getClient();
    for (let attempt = 0; attempt < 8; attempt++) {
      const candidate = generate9DigitUid();
      if (!client) return candidate;
      try {
        const { data, error } = await client
          .from('profiles')
          .select('id')
          .eq('uid', candidate)
          .maybeSingle();
        if (!error && !data) return candidate;
      } catch (_) {
        return candidate;
      }
    }
    return generate9DigitUid();
  }

  function loadLocalAge() {
    try {
      const raw = localStorage.getItem(LS_AGE_KEY);
      if (raw !== null) {
        const n = parseInt(raw, 10);
        if (Number.isInteger(n) && n >= 1 && n <= 99) return n;
      }
    } catch (_) {}
    return null;
  }

  function saveLocalAge(age) {
    try { localStorage.setItem(LS_AGE_KEY, String(age)); } catch (_) {}
  }

  function ensureLocalGuestUid() {
    try {
      const saved = localStorage.getItem(LS_UID_KEY);
      if (saved && /^\d{9}$/.test(saved)) return saved;
      const gen = generate9DigitUid();
      localStorage.setItem(LS_UID_KEY, gen);
      return gen;
    } catch (_) {
      return generate9DigitUid();
    }
  }

  function setModalOpen(id, open) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('open', !!open);
  }

  function closeAllAuthModals() {
    setModalOpen('auth-gate-modal', false);
    setModalOpen('guest-warn-modal', false);
    setModalOpen('age-modal', false);
    setModalOpen('name-modal', false);
  }

  async function signInWithGoogle() {
    const client = getClient();
    if (!client) {
      if (hooks.onToast) hooks.onToast('無法連線至 Supabase 驗證服務，請檢查網路連線');
      return;
    }
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: GOOGLE_REDIRECT_URL
      }
    });
    if (error && hooks.onToast) {
      hooks.onToast(`Google 登入失敗：${error.message}`);
    }
  }

  async function signOutGoogle() {
    const client = getClient();
    if (client) {
      try { await client.auth.signOut(); } catch (_) {}
    }
    if (window.CR_SOCIAL && typeof CR_SOCIAL.disconnect === 'function') {
      CR_SOCIAL.disconnect();
    }
    state.mode = null;
    state.user = null;
    state.email = null;
    state.uid = null;
    state.displayName = null;
    state.avatarUrl = null;
    state.gemsRewardClaimed = false;
    state.needsUniqueName = false;
    try { localStorage.removeItem(LS_MODE_KEY); } catch (_) {}
    renderLobbyAuthBar();
    setModalOpen('auth-gate-modal', true);
  }

  async function loadOrCreateCloudProfile() {
    const client = getClient();
    if (!client || state.mode !== 'google' || !state.user) return;

    try {
      const { data, error } = await client
        .from('profiles')
        .select('*')
        .eq('id', state.user.id)
        .maybeSingle();

      if (error) {
        console.warn('[CR_AUTH] profiles select warning:', error.message);
      }

      if (data) {
        state.uid = (data.uid && /^\d{9}$/.test(String(data.uid))) ? String(data.uid) : await allocateUniqueUid();
        state.gemsRewardClaimed = Boolean(data.gems_reward_claimed);
        if (data.display_name && data.display_name.trim()) {
          state.displayName = data.display_name.trim();
          state.needsUniqueName = false;
        } else {
          state.needsUniqueName = true;
        }
        if (Number.isInteger(data.age) && data.age >= 1 && data.age <= 99) {
          state.age = data.age;
          saveLocalAge(data.age);
        }
        if (hooks.applyProgress) {
          hooks.applyProgress({
            gold: data.gold,
            gems: data.gems,
            trophies: data.trophies,
            decks: data.decks,
            unlockedCards: data.unlocked_cards,
            wins: data.wins,
            threeCrownWins: data.three_crown_wins,
            highestTrophies: data.highest_trophies,
            favoriteCard: data.favorite_card
          });
        }
        if (!data.uid) await syncProfileNow();
      } else {
        // Brand-new Google user: allocate 9-digit unique UID & require unique display name
        state.uid = await allocateUniqueUid();
        state.gemsRewardClaimed = false;
        state.needsUniqueName = true;
        await syncProfileNow();
      }
    } catch (err) {
      console.warn('[CR_AUTH] loadOrCreateCloudProfile failed:', err);
      if (!state.uid) state.uid = generate9DigitUid();
    }
  }

  async function syncProfileNow() {
    const client = getClient();
    if (!client || state.mode !== 'google' || !state.user) return;
    const prog = hooks.getProgress ? hooks.getProgress() : {};
    const payload = {
      id: state.user.id,
      uid: state.uid || generate9DigitUid(),
      email: state.email || '',
      display_name: state.needsUniqueName ? null : (state.displayName || ''),
      avatar_url: state.avatarUrl || '',
      age: state.age,
      gold: Number.isFinite(prog.gold) ? prog.gold : 140000,
      gems: Number.isFinite(prog.gems) ? prog.gems : 709,
      level: Number.isFinite(prog.level) ? prog.level : 11,
      trophies: Number.isFinite(prog.trophies) ? prog.trophies : 0,
      highest_trophies: Number.isFinite(prog.highestTrophies) ? prog.highestTrophies : (Number.isFinite(prog.trophies) ? prog.trophies : 0),
      wins: Number.isFinite(prog.wins) ? prog.wins : 0,
      three_crown_wins: Number.isFinite(prog.threeCrownWins) ? prog.threeCrownWins : 0,
      favorite_card: prog.favoriteCard || null,
      decks: prog.decks || null,
      unlocked_cards: prog.unlockedCards || [],
      gems_reward_claimed: Boolean(state.gemsRewardClaimed),
      last_seen: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    try {
      const { error } = await client.from('profiles').upsert(payload, { onConflict: 'id' });
      if (error) {
        console.warn('[CR_AUTH] profiles upsert warning:', error.message);
      }
    } catch (err) {
      console.warn('[CR_AUTH] syncProfileNow failed:', err);
    }
  }

  function syncProfile() {
    if (state.mode !== 'google' || !state.user) return;
    clearTimeout(syncDebounceTimer);
    syncDebounceTimer = setTimeout(() => {
      syncProfileNow();
    }, 700);
  }

  function maybeGrantFirstGoogleGemsReward() {
    if (state.mode !== 'google' || !state.user || state.gemsRewardClaimed) return;
    state.gemsRewardClaimed = true;
    if (hooks.onGoogleGemsReward) {
      hooks.onGoogleGemsReward(200);
    }
    syncProfileNow();
  }

  function renderLobbyAuthBar() {
    const bar = document.getElementById('lobby-auth-bar');
    const npName = document.getElementById('lobby-player-name');
    if (npName) {
      npName.textContent = state.displayName || (state.mode === 'guest' ? '訪客挑戰者' : '皇家挑戰者');
    }
    if (!bar) return;

    if (state.mode === 'google' && state.user) {
      const safeName = (state.displayName || state.email || 'Google 玩家').slice(0, 18);
      const ageTxt = state.age ? `${state.age}歲` : '';
      const uidTxt = state.uid ? `#${state.uid}` : '';
      const avatarHtml = state.avatarUrl
        ? `<img class="auth-avatar" src="${state.avatarUrl}" alt="頭像" referrerpolicy="no-referrer" />`
        : `<span class="auth-avatar-fallback">👤</span>`;

      bar.innerHTML = `
        <div class="auth-status-chip google" id="auth-chip-profile" title="點擊查看個人資料">
          ${avatarHtml}
          <span class="auth-user-name">${safeName}</span>
          ${uidTxt ? `<span class="auth-uid-tag">${uidTxt}</span>` : ''}
          ${ageTxt ? `<span class="auth-age-tag">${ageTxt}</span>` : ''}
          <button class="auth-mini-btn logout" id="btn-auth-logout" type="button">登出</button>
        </div>
      `;
      const outBtn = document.getElementById('btn-auth-logout');
      if (outBtn) {
        outBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (window.SFX) { SFX.init(); SFX.playClick(); }
          signOutGoogle();
        });
      }
      const chip = document.getElementById('auth-chip-profile');
      if (chip) {
        chip.addEventListener('click', () => {
          if (window.CR_SOCIAL) CR_SOCIAL.openOwnProfile();
        });
      }
    } else if (state.mode === 'guest') {
      const ageTxt = state.age ? ` • ${state.age}歲` : '';
      bar.innerHTML = `
        <div class="auth-status-chip guest">
          <span class="auth-guest-label">👤 訪客（未綁定）${ageTxt}</span>
          <button class="auth-mini-btn bind" id="btn-auth-bind-google" type="button">綁定 Google 存檔</button>
        </div>
      `;
      const bindBtn = document.getElementById('btn-auth-bind-google');
      if (bindBtn) {
        bindBtn.addEventListener('click', () => {
          if (window.SFX) { SFX.init(); SFX.playClick(); }
          signInWithGoogle();
        });
      }
    } else {
      bar.innerHTML = '';
    }
  }

  function finishOnboarding() {
    closeAllAuthModals();
    state.ready = true;
    renderLobbyAuthBar();
    if (state.mode === 'google') {
      maybeGrantFirstGoogleGemsReward();
    }
    if (hooks.onProfileReady) {
      hooks.onProfileReady(state);
    }
  }

  function openUniqueNameModalIfNeeded() {
    if (state.mode === 'google' && state.needsUniqueName) {
      setModalOpen('auth-gate-modal', false);
      setModalOpen('guest-warn-modal', false);
      setModalOpen('age-modal', false);
      const input = document.getElementById('unique-name-input');
      const errEl = document.getElementById('unique-name-err');
      const uidEl = document.getElementById('unique-name-uid-preview');
      if (uidEl && state.uid) uidEl.textContent = `你的專屬 9 位 UID：#${state.uid}`;
      if (errEl) errEl.textContent = '';
      if (input) {
        const suggested = (state.displayName || '').replace(/[^\p{L}\p{N}_\- ]/gu, '').trim().slice(0, 14);
        input.value = suggested;
        setTimeout(() => input.focus(), 60);
      }
      setModalOpen('name-modal', true);
      return;
    }
    finishOnboarding();
  }

  function openAgeModalIfNeeded() {
    if (Number.isInteger(state.age) && state.age >= 1 && state.age <= 99) {
      openUniqueNameModalIfNeeded();
      return;
    }
    setModalOpen('auth-gate-modal', false);
    setModalOpen('guest-warn-modal', false);
    setModalOpen('name-modal', false);
    const input = document.getElementById('age-input');
    const btn = document.getElementById('btn-age-confirm');
    if (input) input.value = '';
    if (btn) btn.disabled = true;
    setModalOpen('age-modal', true);
    if (input) setTimeout(() => input.focus(), 60);
  }

  function applyGoogleSession(user) {
    state.mode = 'google';
    state.user = user;
    state.email = user.email || '';
    const meta = user.user_metadata || {};
    state.displayName = meta.full_name || meta.name || (state.email ? state.email.split('@')[0] : '皇家挑戰者');
    state.avatarUrl = meta.avatar_url || meta.picture || '';
    try { localStorage.removeItem(LS_MODE_KEY); } catch (_) {}
  }

  function bindModalEvents() {
    const btnGateGoogle = document.getElementById('btn-auth-google');
    const btnGateGuest = document.getElementById('btn-auth-guest');
    const btnWarnGoogle = document.getElementById('btn-warn-google');
    const btnWarnContinue = document.getElementById('btn-warn-continue');
    const ageInput = document.getElementById('age-input');
    const btnAgeConfirm = document.getElementById('btn-age-confirm');
    const nameInput = document.getElementById('unique-name-input');
    const nameErr = document.getElementById('unique-name-err');
    const btnNameConfirm = document.getElementById('btn-unique-name-confirm');

    if (btnGateGoogle) {
      btnGateGoogle.addEventListener('click', () => {
        if (window.SFX) { SFX.init(); SFX.playClick(); }
        signInWithGoogle();
      });
    }

    if (btnGateGuest) {
      btnGateGuest.addEventListener('click', () => {
        if (window.SFX) { SFX.init(); SFX.playClick(); }
        setModalOpen('auth-gate-modal', false);
        setModalOpen('guest-warn-modal', true);
      });
    }

    if (btnWarnGoogle) {
      btnWarnGoogle.addEventListener('click', () => {
        if (window.SFX) { SFX.init(); SFX.playClick(); }
        setModalOpen('guest-warn-modal', false);
        setModalOpen('auth-gate-modal', true);
        signInWithGoogle();
      });
    }

    if (btnWarnContinue) {
      btnWarnContinue.addEventListener('click', () => {
        if (window.SFX) { SFX.init(); SFX.playClick(); }
        state.mode = 'guest';
        state.uid = ensureLocalGuestUid();
        try {
          localStorage.setItem(LS_MODE_KEY, 'guest');
          state.displayName = localStorage.getItem(LS_NAME_KEY) || '訪客挑戰者';
        } catch (_) {
          state.displayName = '訪客挑戰者';
        }
        state.age = loadLocalAge();
        renderLobbyAuthBar();
        openAgeModalIfNeeded();
      });
    }

    if (ageInput && btnAgeConfirm) {
      const sanitizeAgeInput = () => {
        let cleaned = ageInput.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 2);
        if (ageInput.value !== cleaned) ageInput.value = cleaned;
        const n = parseInt(cleaned, 10);
        const valid = Number.isInteger(n) && n >= 1 && n <= 99;
        btnAgeConfirm.disabled = !valid;
      };

      ageInput.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'];
        if (allowed.includes(e.key)) {
          if (e.key === 'Enter' && !btnAgeConfirm.disabled) btnAgeConfirm.click();
          return;
        }
        if (!/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          return;
        }
        const selLen = Math.abs((ageInput.selectionEnd || 0) - (ageInput.selectionStart || 0));
        if (ageInput.value.length >= 2 && selLen === 0) {
          e.preventDefault();
          return;
        }
        if (ageInput.value.length === 0 && e.key === '0') {
          e.preventDefault();
        }
      });

      ageInput.addEventListener('input', sanitizeAgeInput);

      btnAgeConfirm.addEventListener('click', async () => {
        const n = parseInt(ageInput.value, 10);
        if (!Number.isInteger(n) || n < 1 || n > 99) return;
        if (window.SFX) { SFX.init(); SFX.playDeploy(); }
        state.age = n;
        saveLocalAge(n);
        if (state.mode === 'google') {
          await syncProfileNow();
        }
        openUniqueNameModalIfNeeded();
      });
    }

    if (nameInput && btnNameConfirm) {
      const submitUniqueName = async () => {
        const trimmed = nameInput.value.trim();
        if (trimmed.length < 2 || trimmed.length > 16) {
          if (nameErr) nameErr.textContent = '請輸入 2 至 16 個字元的遊戲名稱！';
          if (window.SFX) SFX.playError();
          return;
        }
        btnNameConfirm.disabled = true;
        if (nameErr) nameErr.textContent = '正在檢查名稱是否可用...';

        const client = getClient();
        if (client && state.user) {
          try {
            const { data: dup, error } = await client
              .from('profiles')
              .select('id')
              .ilike('display_name', trimmed)
              .neq('id', state.user.id)
              .maybeSingle();

            if (!error && dup) {
              if (nameErr) nameErr.textContent = '此名稱已被其他玩家使用，請重新輸入！';
              if (window.SFX) SFX.playError();
              btnNameConfirm.disabled = false;
              return;
            }
          } catch (err) {
            console.warn('[CR_AUTH] name uniqueness check warning:', err);
          }
        }

        state.displayName = trimmed;
        state.needsUniqueName = false;
        try { localStorage.setItem(LS_NAME_KEY, trimmed); } catch (_) {}
        await syncProfileNow();
        btnNameConfirm.disabled = false;
        if (window.SFX) SFX.playDeploy();
        finishOnboarding();
      };

      btnNameConfirm.addEventListener('click', submitUniqueName);
      nameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') submitUniqueName();
      });
    }
  }

  async function init(userHooks = {}) {
    hooks = { ...hooks, ...userHooks };
    if (initialized) return;
    initialized = true;

    bindModalEvents();

    const client = getClient();
    state.age = loadLocalAge();

    let sessionUser = null;
    if (client) {
      try {
        const { data } = await client.auth.getSession();
        if (data && data.session && data.session.user) {
          sessionUser = data.session.user;
        }
      } catch (err) {
        console.warn('[CR_AUTH] getSession error:', err);
      }

      client.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session && session.user) {
          applyGoogleSession(session.user);
          await loadOrCreateCloudProfile();
          renderLobbyAuthBar();
          openAgeModalIfNeeded();
        } else if (event === 'SIGNED_OUT') {
          state.mode = null;
          state.user = null;
          renderLobbyAuthBar();
        }
      });
    }

    if (sessionUser) {
      applyGoogleSession(sessionUser);
      await loadOrCreateCloudProfile();
      renderLobbyAuthBar();
      openAgeModalIfNeeded();
      return;
    }

    let savedMode = null;
    try { savedMode = localStorage.getItem(LS_MODE_KEY); } catch (_) {}

    if (savedMode === 'guest') {
      state.mode = 'guest';
      state.uid = ensureLocalGuestUid();
      try { state.displayName = localStorage.getItem(LS_NAME_KEY) || '訪客挑戰者'; } catch (_) { state.displayName = '訪客挑戰者'; }
      renderLobbyAuthBar();
      openAgeModalIfNeeded();
    } else {
      state.mode = null;
      renderLobbyAuthBar();
      setModalOpen('auth-gate-modal', true);
    }
  }

  return {
    get state() { return state; },
    init,
    signInWithGoogle,
    signOutGoogle,
    syncProfile,
    syncProfileNow
  };
})();
