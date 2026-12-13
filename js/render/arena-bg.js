/* =========================================================================
 * RECORDING-CALIBRATED ARENA BACKGROUND (js/render/arena-bg.js)
 * Calibrated directly against Screen_Recording_20261206_095959_Clash Royale.mp4:
 * - Warm sunlit yellow-lime grass checkerboard (~7% contrast, zero harsh lines)
 * - Smooth 2-tile tan dirt lanes (#C8A870) + L-connectors behind Princess Towers
 * - Vertical north-south wooden plank bridges (#A67346) + stone obelisk pillars
 * - Consistent ~215° bottom-left shadows on trees, rocks, fences & bridges
 * ========================================================================= */
'use strict';

window.CR_ARENA_BG = (() => {
  let staticImg = null;
  let riverTile = null;
  let rippleTile = null;
  let foamGfx = null;
  let bridgeGfx = null;
  let flags = [];
  let flowTime = 0;
  let cachedView = null;

  function destroyAll() {
    if (staticImg) { staticImg.destroy(); staticImg = null; }
    if (riverTile) { riverTile.destroy(); riverTile = null; }
    if (rippleTile) { rippleTile.destroy(); rippleTile = null; }
    if (foamGfx) { foamGfx.destroy(); foamGfx = null; }
    if (bridgeGfx) { bridgeGfx.destroy(); bridgeGfx = null; }
    for (const f of flags) { if (f.tween) f.tween.stop(); if (f.obj) f.obj.destroy(); }
    flags = [];
  }

  function hexToNum(col) {
    if (typeof col === 'number') return col;
    if (typeof col === 'string' && col.startsWith('#')) return parseInt(col.slice(1, 7), 16) || 0x1DA8F0;
    return 0x1DA8F0;
  }

  function draw3DBush(b, x, y, r, theme) {
    // ~215° bottom-left soft drop shadow
    b.fillStyle = 'rgba(14, 30, 8, 0.40)';
    b.beginPath(); b.ellipse(x - r * 0.30, y + r * 0.36, r * 1.05, r * 0.68, -0.2, 0, Math.PI * 2); b.fill();

    b.fillStyle = theme.treeA;
    b.beginPath(); b.arc(x, y, r, 0, Math.PI * 2); b.fill();
    b.beginPath(); b.arc(x - r * 0.52, y + r * 0.14, r * 0.65, 0, Math.PI * 2); b.fill();
    b.beginPath(); b.arc(x + r * 0.52, y + r * 0.10, r * 0.62, 0, Math.PI * 2); b.fill();

    b.fillStyle = theme.treeB;
    b.beginPath(); b.arc(x + r * 0.10, y - r * 0.14, r * 0.78, 0, Math.PI * 2); b.fill();

    b.fillStyle = theme.treeHi;
    b.beginPath(); b.arc(x + r * 0.24, y - r * 0.30, r * 0.42, 0, Math.PI * 2); b.fill();
  }

  function draw3DStone(b, x, y, rx, ry) {
    b.fillStyle = 'rgba(12, 24, 10, 0.36)';
    b.beginPath(); b.ellipse(x - 2.5, y + 3, rx * 1.04, ry * 0.92, 0, 0, Math.PI * 2); b.fill();
    const sg = b.createLinearGradient(x, y - ry, x, y + ry);
    sg.addColorStop(0, '#CBD5E1');
    sg.addColorStop(0.55, '#8F9BAE');
    sg.addColorStop(1, '#5B6779');
    b.fillStyle = sg;
    b.strokeStyle = '#334155';
    b.lineWidth = 1.2;
    b.beginPath(); b.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); b.fill(); b.stroke();
  }

  function buildStaticTerrainTexture(scene, view) {
    const key = 'bg_arena_static';
    if (scene.textures.exists(key)) scene.textures.remove(key);

    const c = document.createElement('canvas');
    const dpr = Math.max(2.25, Math.min(window.devicePixelRatio || 2.25, 3));
    c.width = Math.max(1, Math.floor(view.w * dpr));
    c.height = Math.max(1, Math.floor(view.h * dpr));
    const b = c.getContext('2d');
    b.scale(dpr, dpr);

    const t = view.tile;
    const ox = view.ox;
    const oy = view.oy;
    const arenaW = CONFIG.gridW * t;
    const arenaH = CONFIG.gridH * t;
    const arenaIdx = (typeof LOBBY !== 'undefined' && LOBBY.selectedArena) ? LOBBY.selectedArena : 0;
    const arenaInfo = window.CR_ASSETS ? CR_ASSETS.getArenaInfo(arenaIdx) : null;
    const theme = (arenaInfo && arenaInfo.theme) || {
      grassA: [146, 200, 61], grassB: [128, 182, 47],
      dirt: '#C8A870', dirtInner: '#D5B884', dirtEdge: '#A38450',
      wall: '#5B6878', wallTop: '#7D8B9E',
      riverTop: '#158ED8', riverMid: '#1DA8F0',
      treeA: '#2B6820', treeB: '#48982E', treeHi: '#6EC444',
      awningRed: '#C82828', awningBlue: '#2272D8', courtyard: '#3E5824'
    };

    // 1. Theme-Matched Outer Flanks & Cliff Ledges (Volcanic obsidian in Arena 6, Royal stone in Arena 7!)
    const outerGrad = b.createLinearGradient(0, 0, 0, view.h);
    const cyCol = theme.courtyard || '#3E5824';
    outerGrad.addColorStop(0, arenaIdx === 6 ? '#2B1610' : (arenaIdx === 7 ? '#2B3D5B' : '#36521E'));
    outerGrad.addColorStop(0.5, cyCol);
    outerGrad.addColorStop(1, arenaIdx === 6 ? '#1F0F0B' : (arenaIdx === 7 ? '#1F2D46' : '#2C4418'));
    b.fillStyle = outerGrad;
    b.fillRect(0, 0, view.w, view.h);

    if (ox > 8) {
      const drawFlank = (isLeft) => {
        const fw = isLeft ? ox : (view.w - (ox + arenaW));
        const aw = Math.min(fw * 0.68, t * 3.8);
        const ax = isLeft ? (ox - aw - 8) : (ox + arenaW + 8);

        // Subtle spectator awnings on outer stadium walls
        const drawAwning = (yTop, hSpan, color, darkCol) => {
          const grad = b.createLinearGradient(ax, yTop, ax + aw, yTop);
          grad.addColorStop(0, isLeft ? darkCol : color);
          grad.addColorStop(1, isLeft ? color : darkCol);
          b.fillStyle = grad;
          b.strokeStyle = 'rgba(0,0,0,0.4)';
          b.lineWidth = 1.8;
          b.beginPath(); b.roundRect(ax, yTop, aw, hSpan, 5); b.fill(); b.stroke();
        };
        drawAwning(oy + t * 2.5, t * 9.8, theme.awningRed, '#7D1515');
        drawAwning(oy + t * 19.5, t * 9.8, theme.awningBlue, '#113E87');

        const bushRows = [1.5, 5.8, 10.5, 13.8, 18.2, 22.2, 26.8, 30.4];
        for (const gy of bushRows) {
          const sy = oy + gy * t;
          const bx = isLeft ? (ox - t * 0.85) : (ox + arenaW + t * 0.85);
          draw3DBush(b, bx, sy, t * 0.80, theme);
        }
      };
      drawFlank(true);
      drawFlank(false);
    }

    // 2. Mossy Stone Cliff Border around Playable 18x32 Grid
    b.fillStyle = 'rgba(12, 26, 8, 0.42)';
    b.beginPath(); b.roundRect(ox - 8, oy - 5, arenaW + 16, arenaH + 14, 8); b.fill();
    b.fillStyle = theme.wall;
    b.strokeStyle = '#293524';
    b.lineWidth = 2.2;
    b.beginPath(); b.roundRect(ox - 4, oy - 4, arenaW + 8, arenaH + 8, 6); b.fill(); b.stroke();

    // 3. Recording-Calibrated 18x32 Sunlit Grass Checkerboard (~7% soft contrast, no harsh lines!)
    for (let gx = 0; gx < CONFIG.gridW; gx++) {
      for (let gy = 0; gy < CONFIG.gridH; gy++) {
        const isLight = (gx + gy) % 2 === 0;
        const base = isLight ? theme.grassA : theme.grassB;
        b.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`;
        const px = ox + gx * t;
        const py = oy + (CONFIG.gridH - 1 - gy) * t;
        b.fillRect(px, py, t + 0.6, t + 0.6);
      }
    }

    // Subtle sunlit center warmth & soft perimeter vignette
    const sunGrad = b.createRadialGradient(
      ox + arenaW * 0.5, oy + arenaH * 0.48, arenaW * 0.15,
      ox + arenaW * 0.5, oy + arenaH * 0.48, arenaH * 0.65
    );
    sunGrad.addColorStop(0, 'rgba(255, 255, 220, 0.08)');
    sunGrad.addColorStop(0.7, 'rgba(255, 255, 255, 0)');
    sunGrad.addColorStop(1, 'rgba(22, 46, 12, 0.18)');
    b.fillStyle = sunGrad;
    b.fillRect(ox, oy, arenaW, arenaH);

    // 4. Smooth 2-Tile-Wide Tan Dirt Lanes (#C8A870) + L-Connectors (matching recording!)
    const drawDirtRect = (gx1, gy1, gx2, gy2) => {
      const x = ox + Math.min(gx1, gx2) * t;
      const y = oy + (CONFIG.gridH - Math.max(gy1, gy2)) * t;
      const w = Math.abs(gx2 - gx1) * t;
      const h = Math.abs(gy2 - gy1) * t;
      b.fillStyle = theme.dirtEdge;
      b.beginPath(); b.roundRect(x - 1.5, y - 1.5, w + 3, h + 3, 3); b.fill();
      b.fillStyle = theme.dirt;
      b.beginPath(); b.roundRect(x, y, w, h, 2); b.fill();
    };
    // Left & Right 1.7-tile vertical lanes
    drawDirtRect(2.65, 3.3, 4.35, 28.7);
    drawDirtRect(13.65, 3.3, 15.35, 28.7);
    // Horizontal connectors behind Princess Towers to King Towers
    drawDirtRect(2.65, 2.5, 15.35, 4.1);
    drawDirtRect(2.65, 27.9, 15.35, 29.5);

    // 5. Four Wooden Post-and-Rail Fence Segments (2 top, 2 bottom, matching recording!)
    const drawFenceSeg = (xStartTile, xEndTile, yPosPx) => {
      const x1 = ox + xStartTile * t;
      const w = (xEndTile - xStartTile) * t;
      // ~215° bottom-left cast shadow
      b.fillStyle = 'rgba(15, 34, 8, 0.35)';
      b.fillRect(x1 - 3, yPosPx + 4, w, 4);
      // Horizontal dark-brown rail
      b.fillStyle = '#7D4E24';
      b.strokeStyle = '#3B1E08';
      b.lineWidth = 1.2;
      b.fillRect(x1, yPosPx, w, 4);
      b.strokeRect(x1, yPosPx, w, 4);
      // Vertical posts
      for (const px of [x1, x1 + w * 0.5 - 2.5, x1 + w - 5]) {
        b.fillStyle = '#6B3E18';
        b.fillRect(px, yPosPx - 3, 5.5, 10);
        b.strokeRect(px, yPosPx - 3, 5.5, 10);
      }
    };
    drawFenceSeg(1.2, 5.8, oy + 4);
    drawFenceSeg(12.2, 16.8, oy + 4);
    drawFenceSeg(1.2, 5.8, oy + arenaH - 9);
    drawFenceSeg(12.2, 16.8, oy + arenaH - 9);

    // 6. Riverbanks, Stone Bridge Obelisk Pillars & River Rocks (Y = 15..17)
    const riverTopY = oy + (CONFIG.gridH - 17) * t;
    const riverH = 2 * t;
    b.fillStyle = '#6B4828';
    b.fillRect(ox, riverTopY - 4, arenaW, riverH + 8);
    b.fillStyle = '#8E663E';
    b.fillRect(ox, riverTopY - 3.5, arenaW, 4.5);
    b.fillRect(ox, riverTopY + riverH - 1, arenaW, 4.5);

    // Tall rectangular grey stone bridge pillars/obelisks at both river ends (matching recording!)
    for (const px of [ox - 4, ox + arenaW - t * 0.65]) {
      for (const py of [riverTopY - t * 0.55, riverTopY + riverH - t * 0.25]) {
        b.fillStyle = 'rgba(10, 22, 10, 0.42)';
        b.fillRect(px - 3, py + 4, t * 0.72, t * 0.85);
        const pg = b.createLinearGradient(px, py, px, py + t * 0.85);
        pg.addColorStop(0, '#CBD5E1'); pg.addColorStop(0.5, '#8B97A8'); pg.addColorStop(1, '#525E70');
        b.fillStyle = pg;
        b.strokeStyle = '#2A3342';
        b.lineWidth = 1.4;
        b.beginPath(); b.roundRect(px, py, t * 0.70, t * 0.82, 3); b.fill(); b.stroke();
      }
    }

    // Scattered smooth rounded grey river rocks along center banks
    for (const rx of [6.0, 8.3, 10.4, 12.1]) {
      draw3DStone(b, ox + rx * t, riverTopY - 1.5, 6.8, 3.8);
      draw3DStone(b, ox + (rx + 0.35) * t, riverTopY + riverH + 1.5, 6.2, 3.5);
    }

    scene.textures.addCanvas(key, c);
    return key;
  }

  function drawBridges(gfx, view) {
    gfx.clear();
    const t = view.tile;
    const ox = view.ox;
    const oy = view.oy;
    const topY = oy + (CONFIG.gridH - 17.28) * t;
    const bh = 2.56 * t;
    const bw = 2.16 * t;

    const arenaIdx = (typeof LOBBY !== 'undefined' && LOBBY.selectedArena) ? LOBBY.selectedArena : 0;
    const arenaInfo = window.CR_ASSETS ? CR_ASSETS.getArenaInfo(arenaIdx) : null;
    const bStyle = (arenaInfo && arenaInfo.theme && arenaInfo.theme.bridgeStyle) || 'WOOD';

    for (const cxTile of [3.5, 14.5]) {
      const bx = ox + cxTile * t - bw / 2;

      // ~215° bottom-left cast shadow onto river/lava
      gfx.fillStyle(bStyle === 'LAVA_GRATE' ? 0x3B0A00 : 0x07223B, 0.48);
      gfx.fillRoundedRect(bx - 5, topY + 5, bw + 6, bh + 3, 4);

      // Stone / Obsidian / Royal Gold bridgehead sills
      gfx.fillStyle(bStyle === 'LAVA_GRATE' ? 0x3F342F : (bStyle === 'ROYAL_GOLD' ? 0xCA8A04 : 0x788496), 1);
      gfx.fillRect(bx - 1, topY - 3, bw + 2, 5);
      gfx.fillRect(bx - 1, topY + bh - 2, bw + 2, 5);

      const planks = 5;
      const pw = (bw - 6) / planks;
      for (let i = 0; i < planks; i++) {
        const px = bx + 3 + i * pw;
        if (bStyle === 'LAVA_GRATE') {
          // Dark forged-iron bridge slats over glowing molten lava!
          gfx.fillStyle(0xFF7B00, 0.55);
          gfx.fillRect(px, topY + 2, pw, bh - 4);
          gfx.fillStyle(i % 2 === 0 ? 0x475569 : 0x334155, 1);
          gfx.fillRect(px + 1.1, topY + 2, pw - 2.2, bh - 4);
        } else if (bStyle === 'ROYAL_GOLD') {
          // Royal Arena gleaming golden-oak & brass planks!
          gfx.fillStyle(0x78350F, 1);
          gfx.fillRect(px, topY + 2, pw, bh - 4);
          gfx.fillStyle(i % 2 === 0 ? 0xFACC15 : 0xEAB308, 1);
          gfx.fillRect(px + 0.8, topY + 2, pw - 1.6, bh - 4);
          gfx.fillStyle(0xFEF08A, 0.55);
          gfx.fillRect(px + pw - 2.2, topY + 3, 1.2, bh - 6);
        } else {
          gfx.fillStyle(0x4A2B11, 1);
          gfx.fillRect(px, topY + 2, pw, bh - 4);
          gfx.fillStyle(i % 2 === 0 ? 0xB07B4B : 0xA36E40, 1);
          gfx.fillRect(px + 0.8, topY + 2, pw - 1.6, bh - 4);
          gfx.fillStyle(0xCFA070, 0.45);
          gfx.fillRect(px + pw - 2.2, topY + 3, 1.2, bh - 6);
        }
      }

      const railFill = bStyle === 'LAVA_GRATE' ? 0x1E293B : (bStyle === 'ROYAL_GOLD' ? 0xF59E0B : 0x754720);
      const railStroke = bStyle === 'LAVA_GRATE' ? 0x0F172A : (bStyle === 'ROYAL_GOLD' ? 0x78350F : 0x3E2009);
      gfx.fillStyle(railFill, 1);
      gfx.fillRoundedRect(bx - 2, topY + 1, 4.5, bh - 2, 2);
      gfx.fillRoundedRect(bx + bw - 2.5, topY + 1, 4.5, bh - 2, 2);
      gfx.lineStyle(1.3, railStroke, 0.9);
      gfx.strokeRoundedRect(bx - 2, topY + 1, 4.5, bh - 2, 2);
      gfx.strokeRoundedRect(bx + bw - 2.5, topY + 1, 4.5, bh - 2, 2);
    }
  }

  function buildFlags(scene, view) {
    const t = view.tile;
    const ox = view.ox;
    const oy = view.oy;
    const arenaW = CONFIG.gridW * t;
    const positions = [
      { x: ox - 1, y: oy + 5 * t, color: 0xE83535 },
      { x: ox + arenaW + 1, y: oy + 5 * t, color: 0xE83535 },
      { x: ox - 1, y: oy + 27 * t, color: 0x2B88FF },
      { x: ox + arenaW + 1, y: oy + 27 * t, color: 0x2B88FF }
    ];

    for (let i = 0; i < positions.length; i++) {
      const p = positions[i];
      const g = scene.add.graphics().setDepth(5);
      g.fillStyle(p.color, 1);
      g.lineStyle(1.5, 0xFFD43B, 1);
      g.fillTriangle(-6, -8, 6, -8, 0, 10);
      g.strokeTriangle(-6, -8, 6, -8, 0, 10);
      g.setPosition(p.x, p.y);
      const tw = scene.tweens.add({
        targets: g,
        angle: { from: -5, to: 5 },
        duration: 1500 + i * 160,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      flags.push({ obj: g, tween: tw });
    }
  }

  function build(scene, view) {
    destroyAll();
    cachedView = { ...view };

    const key = buildStaticTerrainTexture(scene, view);
    staticImg = scene.add.image(0, 0, key).setOrigin(0, 0).setDisplaySize(view.w, view.h).setDepth(0);

    const t = view.tile;
    const ox = view.ox;
    const oy = view.oy;
    const arenaW = CONFIG.gridW * t;
    const riverY = oy + (CONFIG.gridH - 17) * t;
    const riverH = 2 * t;

    const arenaIdx = (typeof LOBBY !== 'undefined' && LOBBY.selectedArena) ? LOBBY.selectedArena : 0;
    const arenaInfo = window.CR_ASSETS ? CR_ASSETS.getArenaInfo(arenaIdx) : null;
    const isLava = Boolean(arenaInfo && arenaInfo.theme && arenaInfo.theme.bridgeStyle === 'LAVA_GRATE');
    const isDefaultBlue = (arenaIdx === 0 || arenaIdx === 1 || arenaIdx === 3 || arenaIdx === 7);
    const riverKey = isLava ? 'bg_lava_tile' : (isDefaultBlue ? 'bg_water_tile' : 'bg_river_neutral');

    riverTile = scene.add.tileSprite(ox, riverY, arenaW, riverH, riverKey)
      .setOrigin(0, 0).setDepth(1);
    if (!isLava && !isDefaultBlue && arenaInfo && arenaInfo.theme) {
      riverTile.setTint(hexToNum(arenaInfo.theme.riverMid));
    }

    rippleTile = scene.add.tileSprite(ox, riverY, arenaW, riverH, 'bg_water_ripple')
      .setOrigin(0, 0).setAlpha(0.45).setDepth(2);

    foamGfx = scene.add.graphics().setDepth(3);
    bridgeGfx = scene.add.graphics().setDepth(4);
    drawBridges(bridgeGfx, view);
    buildFlags(scene, view);
  }

  function update(dt) {
    if (!riverTile || !cachedView) return;
    flowTime += dt;
    riverTile.tilePositionX -= dt * 20;
    rippleTile.tilePositionX += dt * 13;

    const t = cachedView.tile;
    const ox = cachedView.ox;
    const oy = cachedView.oy;
    const arenaW = CONFIG.gridW * t;
    const topY = oy + (CONFIG.gridH - 17) * t + 2;
    const botY = oy + (CONFIG.gridH - 15) * t - 2;
    const wave = Math.sin(flowTime * 2.6) * 1.2;

    foamGfx.clear();
    foamGfx.fillStyle(0x092844, 0.24);
    foamGfx.fillRect(ox, topY - 2, arenaW, 4);
    foamGfx.lineStyle(1.5, 0xDDF7FF, 0.48 + Math.sin(flowTime * 2.0) * 0.12);
    foamGfx.beginPath();
    foamGfx.moveTo(ox + 2, topY + wave);
    foamGfx.lineTo(ox + arenaW - 2, topY - wave * 0.5);
    foamGfx.moveTo(ox + 2, botY - wave);
    foamGfx.lineTo(ox + arenaW - 2, botY + wave * 0.5);
    foamGfx.strokePath();
  }

  return { build, update, destroy: destroyAll };
})();
