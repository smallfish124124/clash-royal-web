/* =========================================================================
 * OFFICIAL ASSETS MANIFEST & PRELOADER (34 TRANSPARENT 3D SPRITES + 33 CARDS)
 * - Battlefield sprites: 100% genuine alpha-transparent 3D renders unpacked
 *   from character_details_2 into assets/sprites/*.png (zero primitive blobs!).
 * - Hand/Deck/Collection cards: local assets/character_cards/ with uniform 3:4
 *   auto-trimmed framing.
 * - Card Detail modal: character_detail + character_details_2 HD gallery.
 * ========================================================================= */
'use strict';

window.CR_ASSETS = (() => {
  const BACKGROUNDS = {
    loading: "./assets/games_background/Loading_Screen_Royale's9thBirthday.png",
    lobby: './assets/games_background/bg.png',
    lobbyAlt: './assets/games_background/background.png',
    start: './assets/games_background/strat.jpg',
    result: './assets/games_background/winorlose.jpg',
    arenaMaps: [
      './assets/games_background/training camp0.jpg',
      './assets/games_background/goblin stadium1.jpg',
      './assets/games_background/bone pit2.jpg',
      './assets/games_background/barbarian bowl3.png',
      './assets/games_background/spell valley4.png',
      "./assets/games_background/builder's workshop55.2.jpg",
      "./assets/games_background/P.E.K.K.A's Playhouse.jpg",
      './assets/games_background/royal arena.jpg'
    ]
  };

  // Recording-calibrated arena palettes (Arena 0 matches Screen_Recording_20261206_095959_Clash Royale.mp4!)
  const ARENAS = [
    {
      idx: 0, name: '訓練營',
      img: './assets/arena/Training Camp Arena.png',
      mapBg: BACKGROUNDS.arenaMaps[0],
      theme: {
        grassA: [146, 200, 61], grassB: [128, 182, 47],
        dirt: '#C8A870', dirtInner: '#D5B884', dirtEdge: '#A38450',
        wall: '#5B6878', wallTop: '#7D8B9E',
        riverTop: '#158ED8', riverMid: '#1DA8F0',
        treeA: '#2B6820', treeB: '#48982E', treeHi: '#6EC444',
        awningRed: '#C82828', awningBlue: '#2272D8', courtyard: '#3E5824'
      }
    },
    {
      idx: 1, name: '1階：哥布林體育場',
      img: './assets/arena/Goblin Stadium Arena.png',
      mapBg: BACKGROUNDS.arenaMaps[1],
      theme: {
        grassA: [138, 196, 62], grassB: [122, 178, 50],
        dirt: '#C6A26B', dirtInner: '#D8B680', dirtEdge: '#8E6F40',
        wall: '#6B5238', wallTop: '#8F704E',
        riverTop: '#13A8A8', riverMid: '#2EDBD1',
        treeA: '#266B20', treeB: '#42962E', treeHi: '#6EC248',
        awningRed: '#B82925', awningBlue: '#1F6ED0', courtyard: '#463826'
      }
    },
    {
      idx: 2, name: '2階：埋骨深淵',
      img: './assets/arena/Bone Pit Arena.png',
      mapBg: BACKGROUNDS.arenaMaps[2],
      theme: {
        grassA: [198, 168, 114], grassB: [182, 152, 98],
        dirt: '#BA8B56', dirtInner: '#D0A470', dirtEdge: '#855E34',
        wall: '#705A48', wallTop: '#967C66',
        riverTop: '#9A5424', riverMid: '#C97838',
        treeA: '#786246', treeB: '#9A805E', treeHi: '#BBA27E',
        awningRed: '#A82626', awningBlue: '#2364B5', courtyard: '#4E3C2C'
      }
    },
    {
      idx: 3, name: '3階：野蠻人擂臺',
      img: './assets/arena/Barbarian Bowl.png',
      mapBg: BACKGROUNDS.arenaMaps[3],
      theme: {
        grassA: [144, 188, 66], grassB: [128, 172, 54],
        dirt: '#CCAA74', dirtInner: '#DFC08E', dirtEdge: '#947546',
        wall: '#66584C', wallTop: '#8A796A',
        riverTop: '#247EB8', riverMid: '#48AEE3',
        treeA: '#3D6E22', treeB: '#5E9832', treeHi: '#85BE48',
        awningRed: '#C92B2B', awningBlue: '#2074DF', courtyard: '#483D32'
      }
    },
    {
      idx: 4, name: '4階：法術幽谷',
      img: './assets/arena/Spell Valley Arena.png',
      mapBg: BACKGROUNDS.arenaMaps[4],
      theme: {
        grassA: [92, 164, 122], grassB: [78, 146, 108],
        dirt: '#A89CC2', dirtInner: '#C0B5D9', dirtEdge: '#6E6288',
        wall: '#4C426E', wallTop: '#6B5E94',
        riverTop: '#5630A6', riverMid: '#8C58F0',
        treeA: '#285A52', treeB: '#3E8478', treeHi: '#5CB0A0',
        awningRed: '#B62448', awningBlue: '#2B6CE0', courtyard: '#2C2446'
      }
    },
    {
      idx: 5, name: '5階：建築工人工坊',
      img: './assets/arena/Builders Workshop.png',
      mapBg: BACKGROUNDS.arenaMaps[5],
      theme: {
        grassA: [158, 152, 136], grassB: [144, 138, 122],
        dirt: '#BD9262', dirtInner: '#D4AA7A', dirtEdge: '#87633C',
        wall: '#544A42', wallTop: '#786B60',
        riverTop: '#A64D1E', riverMid: '#E0752C',
        treeA: '#546440', treeB: '#748858', treeHi: '#98AC78',
        awningRed: '#BA2A24', awningBlue: '#246AC8', courtyard: '#3A322C'
      }
    },
    {
      idx: 6, name: '6階：皮卡超人樂園',
      img: "./assets/arena/P.E.K.K.A's Playhouse Arena.png",
      mapBg: BACKGROUNDS.arenaMaps[6],
      theme: {
        grassA: [122, 106, 96], grassB: [108, 93, 84],
        dirt: '#61534C', dirtInner: '#786860', dirtEdge: '#3F342F',
        wall: '#4A3933', wallTop: '#75584D',
        riverTop: '#FF5E00', riverMid: '#FFAE00',
        bridgeStyle: 'LAVA_GRATE',
        treeA: '#4E3A32', treeB: '#705246', treeHi: '#9C715E',
        awningRed: '#C82820', awningBlue: '#2466C8', courtyard: '#3B231A'
      }
    },
    {
      idx: 7, name: '7階：皇家競技場',
      img: './assets/arena/Royal Arena.png',
      mapBg: BACKGROUNDS.arenaMaps[7],
      theme: {
        grassA: [156, 208, 72], grassB: [140, 192, 58],
        dirt: '#EAB308', dirtInner: '#FDE047', dirtEdge: '#B45309',
        wall: '#64748B', wallTop: '#94A3B8',
        riverTop: '#1264B0', riverMid: '#288CE8',
        bridgeStyle: 'ROYAL_GOLD',
        treeA: '#2D6E24', treeB: '#4A9C36', treeHi: '#74CA50',
        awningRed: '#D42838', awningBlue: '#1E70E0', courtyard: '#344868'
      }
    }
  ];

  // Official alpha-transparent 3D character, building, tower & spell sprites (assets/sprites/)
  const BATTLE_SPRITES = {
    knight:             './assets/sprites/knight.png',
    archers:            './assets/sprites/archers.png',
    minions:            './assets/sprites/minions.png',
    musketeer:          './assets/sprites/musketeer.png',
    mini_pekka:         './assets/sprites/mini_pekka.png',
    giant:              './assets/sprites/giant.png',
    spear_goblins:      './assets/sprites/spear_goblins.png',
    goblins:            './assets/sprites/goblins.png',
    goblin_cage:        './assets/sprites/goblin_cage.png',
    goblin_brawler:     './assets/sprites/goblin_brawler.png',
    goblin_hut:         './assets/character_cards/Goblin_Hut_rework.png',
    bomber:             './assets/sprites/bomber.png',
    skeletons:          './assets/sprites/skeletons.png',
    tombstone:          './assets/sprites/tombstone.png',
    valkyrie:           './assets/sprites/valkyrie.png',
    cannon:             './assets/sprites/cannon.png',
    barbarians:         './assets/sprites/barbarians.png',
    mega_minion:        './assets/sprites/mega_minion.png',
    battle_ram:         './assets/sprites/battle_ram.png',
    fire_spirit:        './assets/sprites/fire_spirit.png',
    bomb_tower:         './assets/sprites/bomb_tower.png',
    inferno_tower:      './assets/sprites/inferno_tower.png',
    wizard:             './assets/sprites/wizard.png',
    electro_spirit:     './assets/sprites/electro_spirit.png',
    skeleton_dragons:   './assets/sprites/skeleton_dragons.png',
    bats:               './assets/sprites/bats.png',
    flying_machine:     './assets/sprites/flying_machine.png',
    hog_rider:          './assets/sprites/hog_rider.png',
    minion_giant_blue:  './assets/sprites/minion_giant_blue.png',
    minion_giant_red:   './assets/sprites/minion_giant_red.png',
    crown_tower:        './assets/sprites/crown_tower.png',
    tower_princess:     './assets/sprites/tower_princess.png',
    card_tower_princess:'./assets/sprites/card_tower_princess.png',
    fireball_proj:      './assets/sprites/fireball_proj.png',
    rocket_proj:        './assets/sprites/rocket_proj.png'
  };

  // 33 / 33 Local card portraits for Hand, Deck & Collection
  const CARD_IMAGES = {
    knight:           './assets/character_cards/Card_Knight.png',
    archers:          './assets/character_cards/Archer_card_frame_alpha.png',
    minions:          './assets/character_cards/Card_Minion.png',
    arrows:           './assets/character_cards/Arrows.png',
    musketeer:        './assets/character_cards/Card_Musketeer.png',
    mini_pekka:       './assets/character_cards/Card_Mini PEKKA.png',
    fireball:         './assets/character_cards/Card_Fireball.png',
    giant:            './assets/character_cards/Card_Giant.png',
    spear_goblins:    './assets/character_cards/Card_Spear Goblins.png',
    goblins:          './assets/character_cards/Card_Goblin.png',
    goblin_cage:      './assets/character_cards/Card_Goblin Cage.png',
    goblin_hut:       './assets/character_cards/Goblin_Hut_rework.png',
    bomber:           './assets/character_cards/Card_Bomber.png',
    skeletons:        './assets/character_cards/Card_skeletons.png',
    tombstone:        './assets/character_cards/Card_Tombstone.png',
    valkyrie:         './assets/character_cards/Card_Valkyrie.png',
    cannon:           './assets/character_cards/Card_Cannon.png',
    barbarians:       './assets/character_cards/Card_Barbarians.png',
    mega_minion:      './assets/character_cards/megaminion.png',
    battle_ram:       './assets/character_cards/Card_Battle Ram.png',
    fire_spirit:      './assets/character_cards/Card_Fire Spirit.png',
    bomb_tower:       './assets/character_cards/Card_Bomb Tower.png',
    inferno_tower:    './assets/character_cards/Card_Inferno Tower.png',
    wizard:           './assets/character_cards/Card_Wizard.png',
    electro_spirit:   './assets/character_cards/Card_Electro_Sprit.png',
    skeleton_dragons: './assets/character_cards/Card_Skeleton Dragons.png',
    zap:              './assets/character_cards/Card_Zap.png',
    mortar:           './assets/character_cards/Card_Mortar.png',
    bats:             './assets/character_cards/Card_Bats.png',
    rocket:           './assets/character_cards/Card_Rocket.png',
    minion_giant:     './assets/character_cards/minion_giant_card_frame_alpha.png',
    flying_machine:   './assets/character_cards/Card_Flying Machine.png',
    hog_rider:        './assets/character_cards/Card_Hog Rider.png',
    goblin_barrel:    './assets/character_cards/Card_Goblin Barrel.png',
    guards:           './assets/character_cards/Card_Giards.png',
    baby_dragon:      './assets/character_cards/Baby Dragon.png',
    skeleton_army:    './assets/character_cards/Card_Skeleton Army.png',
    witch:            './assets/character_cards/Card_Witch.png',
    pekka:            './assets/character_cards/Card_PEKKA.png',
    royal_recruits:   './assets/character_cards/Card_Royale Recruits.png',
    royal_giant:      './assets/character_cards/Card_Royale Giant.png',
    royal_hogs:       './assets/character_cards/Card_Royal Hogs.png',
    three_musketeers: './assets/character_cards/ThreeMusketeers_card_frame_alpha_glow.png',
    dark_prince:      './assets/character_cards/Card_Dark Prince.png',
    prince:           './assets/character_cards/Card_Prince.png',
    balloon:          './assets/character_cards/Balloon.png',
    mega_knight:      './assets/character_cards/Card_Mega Knight.png',
    mega_pekka:       './assets/my_character_details/1796644425918.jpg'
  };

  const FRAMELESS_CARDS = new Set([
    'knight', 'archers', 'barbarians', 'skeletons', 'goblin_hut', 'minion_giant'
  ]);

  const DETAIL_IMAGES = {
    archers:          ['./assets/character_detail/Archersddd.jpg', './assets/character_detail/Archers (2).jpg'],
    arrows:           ['./assets/character_details_2/Arrows.jpg', './assets/character_detail/Arrows (2)ddd.jpg', './assets/character_detail/Arrows.jpg'],
    barbarians:       ['./assets/character_detail/Barbariansddd.jpg', './assets/character_detail/Barbarians2.jpg'],
    bats:             ['./assets/character_detail/Batsddd.jpg', './assets/character_detail/Bats2.jpg'],
    battle_ram:       ['./assets/character_detail/Battle Ramddd.jpg', './assets/character_detail/Battle Ram2ddd.jpg', './assets/character_detail/Battle Ram3.jpg'],
    bomb_tower:       ['./assets/character_detail/Bomb Towerddd.jpg', './assets/character_detail/Bomb Tower2.jpg'],
    bomber:           ['./assets/character_details_2/Bomber.png', './assets/character_detail/Bomberddd.jpg', './assets/character_detail/Bomber2.jpg'],
    cannon:           ['./assets/character_detail/Cannonddd.jpg', './assets/character_detail/Cannon2.jpg'],
    electro_spirit:   ['./assets/character_detail/Electro Spiritddd.jpg', './assets/character_detail/Electro Spirit2.jpg'],
    fire_spirit:      ['./assets/character_detail/Fire Spiritddd.jpg', './assets/character_detail/Fire Spirit2.jpg'],
    fireball:         ['./assets/character_detail/Fireballddd.jpg', './assets/character_detail/Fireball2ddd.jpg', './assets/character_detail/Fireball3.jpg'],
    flying_machine:   ['./assets/character_detail/Flying Machineddd.jpg', './assets/character_detail/Flying Machine2.jpg'],
    giant:            ['./assets/character_detail/Giant (2)ddd.jpg', './assets/character_detail/Giant.jpg'],
    goblin_cage:      ['./assets/character_detail/Goblin Cageddd.jpg', './assets/character_detail/Goblin Cage2.jpg', './assets/character_detail/Goblin Cage3.jpg'],
    goblin_hut:       ['./assets/character_detail/Goblin Hutddd.jpg', './assets/character_detail/Goblin Hut3ddd.jpg', './assets/character_detail/Goblin Hut2.jpg', './assets/character_detail/Goblin Hut4.jpg'],
    goblins:          ['./assets/character_detail/Goblinsddd.jpg', './assets/character_detail/Goblins2.jpg'],
    hog_rider:        ['./assets/character_detail/Hog Riderddd.jpg', './assets/character_detail/Hog Rider2.jpg'],
    inferno_tower:    ['./assets/character_detail/Inferno Towerddd.jpg', './assets/character_detail/Inferno Tower2ddd.jpg', './assets/character_detail/Inferno Tower3ddd.jpg', './assets/character_detail/Inferno Tower4.jpg'],
    king_tower:       ['./assets/character_detail/King Tower.jpg'],
    knight:           ['./assets/character_detail/Knightddd.jpg', './assets/character_detail/Knight1.jpg'],
    mega_minion:      ['./assets/character_details_2/Mega_Minion.png', './assets/character_detail/Mega Minionddd.jpg', './assets/character_detail/Mega Minion2.jpg'],
    mini_pekka:       ['./assets/character_detail/Mini P.E.K.K.Addd.jpg', './assets/character_detail/Mini P.E.K.K.A2.jpg'],
    minion_giant:     ['./assets/character_detail/Minion Giantddd.jpg', './assets/character_detail/Minion Giant2.jpg'],
    minions:          ['./assets/character_detail/Minionsddd.jpg', './assets/character_detail/Minions2.jpg'],
    mortar:           ['./assets/character_detail/Mortarddd.jpg', './assets/character_detail/Mortar2.jpg'],
    musketeer:        ['./assets/character_detail/Musketeerddd.jpg', './assets/character_detail/Musketeer2.jpg'],
    rocket:           ['./assets/character_details_2/Rocket.png', './assets/character_detail/Rocketddd.jpg', './assets/character_detail/Rocket2ddd.jpg'],
    skeleton_dragons: ['./assets/character_detail/Skeleton Dragonsddd.jpg', './assets/character_detail/Skeleton Dragons2.jpg'],
    skeletons:        ['./assets/character_detail/Skeletonsddd.jpg', './assets/character_detail/Skeletons2.jpg'],
    spear_goblins:    ['./assets/character_detail/Spear Goblinsddd.jpg', './assets/character_detail/Spear Goblins (2).jpg'],
    tombstone:        ['./assets/character_detail/Tombstoneddd.jpg', './assets/character_detail/Tombstone2.jpg'],
    tower_princess:   ['./assets/character_detail/Tower Princess.jpg', './assets/character_detail/Tower Princess2ddd.jpg', './assets/character_detail/Tower Princess3.jpg'],
    valkyrie:         ['./assets/character_detail/Valkyrieddd.jpg', './assets/character_detail/Valkyrie2.jpg'],
    wizard:           ['./assets/character_detail/Wizardddd.jpg', './assets/character_detail/Wizard2.jpg'],
    zap:              ['./assets/character_details_2/Zap.jpg', './assets/character_detail/Zapddd.jpg', './assets/character_detail/Zap2.jpg'],
    goblin_barrel:    ['./assets/new2_character_details/Goblin_Barrel.png', './assets/character_detail/goblin barrelddd.jpg', './assets/character_detail/goblin barrel2ddd.jpg', './assets/character_detail/goblin barrel3.jpg'],
    guards:           ['./assets/new2_character_details/Guards.png', './assets/character_detail/guardsddd.jpg', './assets/character_detail/guards (2).jpg'],
    baby_dragon:      ['./assets/character_detail/baby dragonddd.jpg', './assets/character_detail/baby dragon2.jpg'],
    skeleton_army:    ['./assets/character_detail/skeleton armyddd.jpg', './assets/character_detail/skeleton army2.jpg'],
    witch:            ['./assets/character_detail/witchddd.jpg', './assets/character_detail/witch2.jpg'],
    pekka:            ['./assets/character_detail/P.E.K.K.Addd.jpg', './assets/character_detail/P.E.K.K.A2.jpg'],
    royal_recruits:   ['./assets/character_detail/royal recruitsddd.jpg', './assets/character_detail/royal recruits2.jpg'],
    royal_giant:      ['./assets/character_detail/royal giantddd.jpg', './assets/character_detail/royal giant2.jpg'],
    royal_hogs:       ['./assets/character_detail/royal hogsddd.jpg', './assets/character_detail/royal hogs2.jpg'],
    three_musketeers: ['./assets/character_detail/three musketeersddd.jpg', './assets/character_detail/three musketeers2.jpg'],
    dark_prince:      ['./assets/character_detail/dark princeddd.jpg', './assets/character_detail/dark prince3ddd.jpg', './assets/character_detail/dark prince2.jpg'],
    prince:           ['./assets/character_detail/princeddd.jpg', './assets/character_detail/prince2ddd.jpg', './assets/character_detail/prince3.jpg'],
    balloon:          ['./assets/character_detail/balloonddd.jpg', './assets/character_detail/balloon2.jpg'],
    mega_knight:      ['./assets/character_detail/mega knight.jpg', './assets/character_detail/mega knight2ddd.jpg', './assets/character_detail/mega knight3ddd.jpg'],
    mega_pekka:       ['./assets/my_character_details/1796644179834.jpg', './assets/my_character_details/1796732868856.jpg', './assets/my_character_details/1796644425918.jpg']
  };

  const imgCache = new Map();
  const pendingLoads = new Map();
  const onCardReadyListeners = [];

  function loadImage(url) {
    if (!url) return Promise.resolve(null);
    if (imgCache.has(url)) return Promise.resolve(imgCache.get(url));
    if (pendingLoads.has(url)) return pendingLoads.get(url);

    const p = new Promise(resolve => {
      const img = new Image();
      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        if (ok && img.naturalWidth > 0) {
          imgCache.set(url, img);
          resolve(img);
        } else {
          resolve(null);
        }
      };
      img.onload = () => done(true);
      img.onerror = () => done(false);
      setTimeout(() => done(false), 5500);
      img.src = encodeURI(url);
    });
    pendingLoads.set(url, p);
    return p;
  }

  function getLoadedImage(url) {
    return url ? (imgCache.get(url) || null) : null;
  }

  function getCardImage(cardId) {
    return getLoadedImage(CARD_IMAGES[cardId]);
  }

  function getBattleSprite(key, team = 'BLUE') {
    if (key === 'minion_giant') {
      return getLoadedImage(team === 'RED' ? BATTLE_SPRITES.minion_giant_red : BATTLE_SPRITES.minion_giant_blue);
    }
    return getLoadedImage(BATTLE_SPRITES[key]);
  }

  function isFramelessCard(cardId) {
    return FRAMELESS_CARDS.has(cardId);
  }

  function getDetailImages(cardId) {
    return DETAIL_IMAGES[cardId] || [];
  }

  function getArenaInfo(idx) {
    return ARENAS[Math.max(0, Math.min(ARENAS.length - 1, idx || 0))] || ARENAS[0];
  }

  /**
   * Draws official alpha-transparent Princess Tower Troop Shield Card portrait!
   */
  function drawTowerPrincessAvatar(ctx, w, h) {
    const cardSpr = getLoadedImage(BATTLE_SPRITES.card_tower_princess);
    if (cardSpr && cardSpr.naturalWidth > 0) {
      ctx.fillStyle = '#182848';
      ctx.fillRect(0, 0, w, h);
      const iw = cardSpr.naturalWidth, ih = cardSpr.naturalHeight;
      const sx = iw * 0.12, sy = ih * 0.17, sw = iw * 0.76, sh = ih * 0.68;
      const scale = Math.max(w / sw, h / sh);
      const dw = sw * scale, dh = sh * scale;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(cardSpr, sx, sy, sw, sh, (w - dw) * 0.5, (h - dh) * 0.48, dw, dh);
      return true;
    }
    return false;
  }

  /**
   * Draws official alpha-transparent bow-drawing Princess Tower Troop onto native hero showcase!
   */
  function drawTowerPrincessHero(canvas) {
    if (!canvas) return false;
    const tpSpr = getLoadedImage(BATTLE_SPRITES.tower_princess);
    const towerSpr = getLoadedImage(BATTLE_SPRITES.crown_tower);
    if (!tpSpr || !tpSpr.naturalWidth) return false;

    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle glowing royal spotlight backdrop
    const g = ctx.createRadialGradient(w * 0.5, h * 0.48, 12, w * 0.5, h * 0.48, w * 0.55);
    g.addColorStop(0, 'rgba(96, 185, 255, 0.45)');
    g.addColorStop(1, 'rgba(15, 35, 85, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Stone tower battlement pedestal at bottom + crisp bow-drawing Princess standing atop it!
    if (towerSpr && towerSpr.naturalWidth > 0) {
      ctx.drawImage(towerSpr, w * 0.5 - 64, h - 78, 128, 118);
    }
    ctx.drawImage(tpSpr, w * 0.5 - 68, 8, 136, 136);
    return true;
  }

  function onCardsReady(cb) {
    onCardReadyListeners.push(cb);
  }

  function preloadCore(onProgress) {
    const coreUrls = [
      BACKGROUNDS.loading,
      BACKGROUNDS.lobby,
      ...ARENAS.map(a => a.img),
      ...Object.values(CARD_IMAGES),
      ...Object.values(BATTLE_SPRITES)
    ];
    let done = 0;
    const total = coreUrls.length;
    const tick = () => {
      done++;
      if (onProgress) onProgress(done / total, done, total);
    };

    const promises = coreUrls.map(u => loadImage(u).then(res => { tick(); return res; }));
    return Promise.all(promises).then(() => {
      for (const cb of onCardReadyListeners) {
        try { cb(); } catch (_) {}
      }
      if (window.RENDER && typeof window.RENDER.refreshTextures === 'function') {
        window.RENDER.refreshTextures();
      }
      Promise.all(BACKGROUNDS.arenaMaps.map(u => loadImage(u)));
    });
  }

  return {
    BACKGROUNDS,
    ARENAS,
    BATTLE_SPRITES,
    CARD_IMAGES,
    DETAIL_IMAGES,
    loadImage,
    getLoadedImage,
    getCardImage,
    getBattleSprite,
    isFramelessCard,
    getDetailImages,
    getArenaInfo,
    drawTowerPrincessAvatar,
    drawTowerPrincessHero,
    onCardsReady,
    preloadCore
  };
})();
