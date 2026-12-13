/* =========================================================================
 * BESPOKE 2.5D MULTI-DIRECTIONAL CHARACTER, BUILDING & TOWER ART ENGINE
 * - True 3-View Directional System: BACK (northbound), SIDE (±mirror), FRONT (southbound)
 * - Rich multi-stop gradients, crisp dark ink outlines & specular steel highlights
 * - Per-class limb walk & attack animations:
 *   * Giant: two-stage overhead fist raise -> ground-pound slam ("揼落去")
 *   * Archers & Tower Princess: bow-arm aim + taut bowstring pull -> arrow release
 *   * Musketeer: musket aim -> bright muzzle starburst + smoke puff + Recoil kick
 *   * Melee (Knight, Mini P.E.K.K.A, Hog Rider, Barbarians, Goblins, Skeletons, Brawler)
 *   * Valkyrie: 360° continuous whirlwind spin
 *   * Casters (Wizard fire palms, Bomber overhead bomb throw, leaping Spirits)
 *   * Flying (articulated flapping wings & spinning Flying Machine rotor)
 *   * Turrets (Cannon, Mortar, Bomb Tower, King Cannon) rotate smoothly to aimAngle
 * ========================================================================= */
'use strict';

window.CR_CHAR_25D = (() => {
  const INK = '#161922';
  const STORAGE_SCALE_KEY = 'cr_unit_scale';
  const DEFAULT_USER_SCALE = 0.75;
  const MIN_USER_SCALE = 0.50;
  const MAX_USER_SCALE = 1.20;

  let currentUserScale = DEFAULT_USER_SCALE;
  try {
    const saved = parseFloat(localStorage.getItem(STORAGE_SCALE_KEY));
    if (!Number.isNaN(saved) && saved >= MIN_USER_SCALE && saved <= MAX_USER_SCALE) {
      currentUserScale = Math.round(saved * 20) / 20;
    }
  } catch (_) {}

  function getUserScale() {
    return currentUserScale;
  }

  function setUserScale(val) {
    const num = parseFloat(val);
    if (Number.isNaN(num)) return currentUserScale;
    const clamped = Math.max(MIN_USER_SCALE, Math.min(MAX_USER_SCALE, Math.round(num * 20) / 20));
    currentUserScale = clamped;
    try { localStorage.setItem(STORAGE_SCALE_KEY, clamped.toFixed(2)); } catch (_) {}
    return currentUserScale;
  }

  // 5-Tier Body-Size Calibration (aligned to 3.0-tile bridge & ~2.65-tile Princess Tower)
  const UNIT_TIER_SCALE = {
    // Tier 1: Ultra-small swarm (multi-file bridge crossing without overlap)
    skeletons: 0.76,
    skeleton_army: 0.74,
    bats: 0.76,
    fire_spirit: 0.78,
    electro_spirit: 0.78,
    // Tier 2: Small-medium units (~35%-45% of Princess Tower width)
    goblins: 0.90,
    spear_goblins: 0.90,
    guards: 0.88,
    royal_hogs: 0.88,
    archers: 0.90,
    bomber: 0.90,
    minions: 0.84,
    // Tier 3: Standard warriors (~50%-60% of Princess Tower width, ~half bridge width)
    knight: 0.98,
    musketeer: 0.98,
    three_musketeers: 0.96,
    witch: 0.98,
    royal_recruits: 0.94,
    valkyrie: 0.98,
    mini_pekka: 0.98,
    wizard: 0.98,
    barbarians: 0.94,
    mega_minion: 0.94,
    flying_machine: 0.94,
    baby_dragon: 0.96,
    goblin_brawler: 0.92,
    hog_rider: 0.90,
    dark_prince: 0.96,
    prince: 0.98,
    battle_ram: 0.90,
    // Tier 4: Heavy tanks (~75%-85% of Princess Tower width, hefty but smaller than tower)
    giant: 1.02,
    royal_giant: 1.03,
    pekka: 1.04,
    mega_knight: 1.08,
    mega_pekka: 1.18,
    balloon: 1.02,
    minion_giant: 0.95,
    skeleton_dragons: 0.95
  };

  function getUnitTierScale(cardId) {
    return UNIT_TIER_SCALE[cardId] || 0.95;
  }

  // Single Source of Truth for unit scale, foot shadow/ring radius, body lift, and HP bar head offset
  function computeUnitMetrics(cardId, collisionRadius, tile, extraScale = 1) {
    const uScale = currentUserScale;
    const tier = getUnitTierScale(cardId);
    const scalePx = (tile / 16.5) * tier * uScale * extraScale;
    const baseFoot = Math.max(7.5, (collisionRadius || 0.45) * tile * 1.65) * uScale * extraScale;
    const headBase = (cardId === 'balloon') ? 36
      : (cardId === 'mega_pekka') ? 34
      : (cardId === 'giant' || cardId === 'royal_giant' || cardId === 'pekka' || cardId === 'mega_knight' || cardId === 'minion_giant') ? 30
      : (cardId === 'prince' || cardId === 'dark_prince' || cardId === 'hog_rider' || cardId === 'battle_ram') ? 27
      : (cardId === 'skeletons' || cardId === 'skeleton_army' || cardId === 'bats' || cardId === 'fire_spirit' || cardId === 'electro_spirit') ? 19
      : 22.5;
    return {
      scalePx,
      footRad: baseFoot,
      bodyLift: baseFoot * 0.24,
      headOffset: headBase * scalePx + 4
    };
  }

  // Single Source of Truth for building scale (exact 3x3 tile fit at default 0.75x)
  function computeBuildingMetrics(tile) {
    const ratio = currentUserScale / DEFAULT_USER_SCALE;
    const bUnit = tile * 1.20 * ratio;
    return {
      bUnit,
      shadowW: bUnit * 2.25,
      shadowH: bUnit * 1.15,
      auraRx: Math.min(tile * 1.48, bUnit * 1.20),
      auraRy: Math.min(tile * 0.80, bUnit * 0.64),
      hpOffsetY: bUnit * 1.28 + 5
    };
  }

  const scratchCanvas = document.createElement('canvas');
  scratchCanvas.width = 256;
  scratchCanvas.height = 256;
  const scratchCtx = scratchCanvas.getContext('2d');

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function rr(ctx, x, y, w, h, rad) {
    const r = Math.max(0, Math.min(rad, Math.abs(w) * 0.5, Math.abs(h) * 0.5));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function ell(ctx, x, y, rx, ry, rot = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, Math.PI * 2);
  }

  function teamPalette(team) {
    if (team === 'BLUE') {
      return {
        team: 'BLUE',
        main: '#2584F4',
        light: '#6EC3FF',
        dark: '#124699',
        capeTop: '#2E8EFF',
        capeBot: '#134BA3',
        trim: '#FFD84D',
        plume: '#4FC3FF'
      };
    }
    return {
      team: 'RED',
      main: '#E53545',
      light: '#FF7A88',
      dark: '#961724',
      capeTop: '#F03E4E',
      capeBot: '#991826',
      trim: '#FFD84D',
      plume: '#FF7082'
    };
  }

  // Determine BACK / SIDE / FRONT + horizontal mirror from world-space facing angle
  // World coordinates: +Y is North (UP screen), -Y is South (DOWN screen), +X is Right
  function resolveFacing(angleRad) {
    const s = Math.sin(angleRad);
    const c = Math.cos(angleRad);
    if (s > 0.38) {
      return { view: 'BACK', flip: c < -0.26 ? -1 : 1, cos: c, sin: s };
    }
    if (s < -0.38) {
      return { view: 'FRONT', flip: c < -0.26 ? -1 : 1, cos: c, sin: s };
    }
    return { view: 'SIDE', flip: c < 0 ? -1 : 1, cos: c, sin: s };
  }

  // Helper: draw silhouette-accurate hit-flash / spell highlight wrapper
  function withFlashFilter(ctx, sx, sy, boundPx, flashMode, nowMs, drawFn) {
    if (!flashMode) {
      ctx.save();
      ctx.translate(sx, sy);
      drawFn(ctx);
      ctx.restore();
      return;
    }

    const dpr = 2;
    const need = Math.min(384, Math.max(128, Math.ceil(boundPx * 2.5 * dpr)));
    if (scratchCanvas.width < need || scratchCanvas.height < need) {
      scratchCanvas.width = need;
      scratchCanvas.height = need;
    }
    const half = need / (2 * dpr);
    scratchCtx.setTransform(1, 0, 0, 1, 0, 0);
    scratchCtx.clearRect(0, 0, need, need);
    scratchCtx.save();
    scratchCtx.scale(dpr, dpr);
    scratchCtx.translate(half, half);
    drawFn(scratchCtx);

    scratchCtx.globalCompositeOperation = 'source-atop';
    if (flashMode === 'HIT') {
      const isWhite = (Math.floor(nowMs / 40) % 2) === 0;
      scratchCtx.fillStyle = isWhite ? 'rgba(255,255,255,0.82)' : 'rgba(255,145,175,0.72)';
    } else {
      const pulse = 0.42 + 0.30 * Math.sin(nowMs * 0.016);
      scratchCtx.fillStyle = `rgba(255,235,245,${pulse.toFixed(2)})`;
    }
    scratchCtx.fillRect(-half, -half, half * 2, half * 2);
    scratchCtx.restore();

    ctx.save();
    ctx.drawImage(
      scratchCanvas,
      0, 0, need, need,
      sx - half, sy - half, half * 2, half * 2
    );
    ctx.restore();
  }

  // =========================================================================
  // SHARED ANATOMY HELPERS (Boots, Capes, Heads, Faces, Weapons)
  // =========================================================================
  function drawBoots(ctx, view, walkPhase, moving, spreadX, footY, bootW, bootH, colTop, colBot) {
    const stride = moving ? Math.sin(walkPhase) : 0;
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = INK;

    if (view === 'SIDE') {
      const fX = stride * spreadX * 1.15;
      const bX = -fX;
      const fLift = stride > 0 ? -stride * bootH * 0.45 : 0;
      const bLift = stride < 0 ? stride * bootH * 0.45 : 0;
      for (const [ox, oy, dark] of [[bX - 1.5, bLift, true], [fX + 1.5, fLift, false]]) {
        ctx.fillStyle = dark ? colBot : colTop;
        ell(ctx, ox, footY + oy, bootW * 0.72, bootH * 0.52);
        ctx.fill();
        ctx.stroke();
      }
      return;
    }

    const lY = stride * bootH * 0.55;
    const rY = -lY;
    const lLift = stride > 0 ? -stride * bootH * 0.25 : 0;
    const rLift = stride < 0 ? stride * bootH * 0.25 : 0;
    for (const [ox, oy] of [[-spreadX, lY + lLift], [spreadX, rY + rLift]]) {
      const g = ctx.createLinearGradient(ox, footY + oy - bootH * 0.5, ox, footY + oy + bootH * 0.5);
      g.addColorStop(0, colTop);
      g.addColorStop(1, colBot);
      ctx.fillStyle = g;
      ell(ctx, ox, footY + oy, bootW * 0.58, bootH * 0.52);
      ctx.fill();
      ctx.stroke();
    }
  }

  function drawFlowingCape(ctx, pal, w, topY, botY, sway, isBack) {
    const g = ctx.createLinearGradient(0, topY, 0, botY);
    g.addColorStop(0, pal.capeTop);
    g.addColorStop(1, pal.capeBot);
    ctx.fillStyle = g;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, topY);
    ctx.lineTo(w * 0.42, topY);
    ctx.quadraticCurveTo(w * 0.56 + sway, (topY + botY) * 0.5, w * 0.52 + sway * 1.4, botY);
    ctx.quadraticCurveTo(sway * 0.8, botY + 3.2, -w * 0.52 + sway * 1.4, botY);
    ctx.quadraticCurveTo(-w * 0.56 + sway, (topY + botY) * 0.5, -w * 0.42, topY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (isBack) {
      // Subtle center cloth fold highlight & gold bottom trim
      ctx.strokeStyle = pal.light;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, topY + 3);
      ctx.quadraticCurveTo(sway * 0.7, (topY + botY) * 0.55, sway * 1.1, botY - 2);
      ctx.stroke();
    }
  }

  function drawSkinHead(ctx, cx, cy, rx, ry, toneLight = '#FFD4B2', toneDark = '#DFA074') {
    const g = ctx.createRadialGradient(cx - rx * 0.25, cy - ry * 0.3, rx * 0.12, cx, cy, Math.max(rx, ry));
    g.addColorStop(0, toneLight);
    g.addColorStop(0.75, '#F3B88C');
    g.addColorStop(1, toneDark);
    ctx.fillStyle = g;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ell(ctx, cx, cy, rx, ry);
    ctx.fill();
    ctx.stroke();
  }

  function drawEyesFront(ctx, cx, cy, sep, size = 1.6, browCol = '#3A2314', angry = true) {
    ctx.fillStyle = '#FFFFFF';
    ell(ctx, cx - sep, cy, size * 1.15, size * 1.25); ctx.fill();
    ell(ctx, cx + sep, cy, size * 1.15, size * 1.25); ctx.fill();
    ctx.fillStyle = '#141A29';
    ell(ctx, cx - sep, cy + 0.2, size * 0.68, size * 0.78); ctx.fill();
    ell(ctx, cx + sep, cy + 0.2, size * 0.68, size * 0.78); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ell(ctx, cx - sep - 0.3, cy - 0.35, size * 0.28, size * 0.28); ctx.fill();
    ell(ctx, cx + sep - 0.3, cy - 0.35, size * 0.28, size * 0.28); ctx.fill();

    ctx.strokeStyle = browCol;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (angry) {
      ctx.moveTo(cx - sep - size * 1.3, cy - size * 1.5);
      ctx.lineTo(cx - sep + size * 1.0, cy - size * 0.85);
      ctx.moveTo(cx + sep + size * 1.3, cy - size * 1.5);
      ctx.lineTo(cx + sep - size * 1.0, cy - size * 0.85);
    } else {
      ctx.moveTo(cx - sep - size * 1.1, cy - size * 1.3);
      ctx.lineTo(cx - sep + size * 1.1, cy - size * 1.3);
      ctx.moveTo(cx + sep - size * 1.1, cy - size * 1.3);
      ctx.lineTo(cx + sep + size * 1.1, cy - size * 1.3);
    }
    ctx.stroke();
  }

  function drawEyeSide(ctx, cx, cy, size = 1.6, browCol = '#3A2314') {
    // Profile nose bump + single expressive eye
    ctx.fillStyle = '#FFFFFF';
    ell(ctx, cx, cy, size * 1.05, size * 1.2); ctx.fill();
    ctx.fillStyle = '#141A29';
    ell(ctx, cx + 0.45, cy + 0.15, size * 0.65, size * 0.78); ctx.fill();
    ctx.strokeStyle = browCol;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - size * 1.1, cy - size * 1.45);
    ctx.lineTo(cx + size * 1.1, cy - size * 0.9);
    ctx.stroke();
  }

  function drawSkullHead(ctx, view, cx, cy, r) {
    const g = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.3, r * 0.1, cx, cy, r * 1.1);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.7, '#E2E8F0');
    g.addColorStop(1, '#94A3B8');
    ctx.fillStyle = g;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ell(ctx, cx, cy, r, r * 0.94);
    ctx.fill();
    ctx.stroke();

    if (view !== 'BACK') {
      // Jawbone
      ctx.fillStyle = '#E2E8F0';
      rr(ctx, view === 'SIDE' ? cx - r * 0.1 : cx - r * 0.52, cy + r * 0.42, r * (view === 'SIDE' ? 0.85 : 1.04), r * 0.52, 2.2);
      ctx.fill();
      ctx.stroke();
      // Hollow dark eye sockets
      ctx.fillStyle = '#0F172A';
      if (view === 'FRONT') {
        ell(ctx, cx - r * 0.34, cy + r * 0.05, r * 0.24, r * 0.27); ctx.fill();
        ell(ctx, cx + r * 0.34, cy + r * 0.05, r * 0.24, r * 0.27); ctx.fill();
        // Nasal triangle
        ctx.beginPath();
        ctx.moveTo(cx, cy + r * 0.22);
        ctx.lineTo(cx - r * 0.12, cy + r * 0.44);
        ctx.lineTo(cx + r * 0.12, cy + r * 0.44);
        ctx.closePath();
        ctx.fill();
      } else {
        ell(ctx, cx + r * 0.34, cy + r * 0.05, r * 0.24, r * 0.27); ctx.fill();
      }
    } else {
      // Cranial suture line on back of skull
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy + r * 0.1, r * 0.55, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  }

  function drawSwordBlade(ctx, len, wid, cyanTint = false) {
    // Hilt guard
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    rr(ctx, -wid * 1.35, -3, wid * 2.7, 4.2, 1.5);
    ctx.fill();
    ctx.stroke();

    // Pommel
    ctx.fillStyle = '#78350F';
    rr(ctx, -wid * 0.42, 1, wid * 0.84, 5, 1.2);
    ctx.fill();
    ctx.stroke();

    // Two-tone metallic bevel blade pointing UP (-Y)
    const gL = ctx.createLinearGradient(-wid, 0, wid, 0);
    if (cyanTint) {
      gL.addColorStop(0, '#E0F2FE');
      gL.addColorStop(0.5, '#38BDF8');
      gL.addColorStop(1, '#334155');
    } else {
      gL.addColorStop(0, '#FFFFFF');
      gL.addColorStop(0.48, '#E2E8F0');
      gL.addColorStop(0.52, '#94A3B8');
      gL.addColorStop(1, '#64748B');
    }
    ctx.fillStyle = gL;
    ctx.beginPath();
    ctx.moveTo(-wid * 0.78, -3);
    ctx.lineTo(-wid * 0.65, -len * 0.78);
    ctx.lineTo(0, -len);
    ctx.lineTo(wid * 0.65, -len * 0.78);
    ctx.lineTo(wid * 0.78, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // =========================================================================
  // INDIVIDUAL 2.5D CHARACTER MODELS (23 TROOP TYPES)
  // Scale convention: normalized unit radius S (~16-28 logical px, drawn at HD)
  // =========================================================================

  // 1. GIANT (巨人): Ginger hair & beard, brown leather vest, brass buckle, TWO-HAND OVERHEAD SLAM!
  function drawGiant(ctx, st) {
    const { view, flip, walkPhase, moving, windup, strike, pal } = st;
    const S = 22;
    // Heavy body posture: leans back on windup, hunches forward on ground-pound slam ("揼落去")!
    const slamDrop = strike > 0 ? strike * 5.5 : -windup * 3.0;
    ctx.save();
    ctx.scale(flip, 1);

    // Ground-pound impact shockwave ring when fists hit the ground!
    if (strike > 0.32) {
      ctx.save();
      const ringP = (strike - 0.32) / 0.68;
      ctx.strokeStyle = `rgba(255, 248, 210, ${(1 - ringP) * 0.9})`;
      ctx.lineWidth = 3.2 * (1 - ringP * 0.5);
      const impY = view === 'BACK' ? -S * 0.55 : (view === 'FRONT' ? S * 0.85 : S * 0.35);
      const impX = view === 'SIDE' ? S * 0.82 : 0;
      ell(ctx, impX, impY, S * (0.55 + ringP * 0.95), S * (0.28 + ringP * 0.48));
      ctx.stroke();
      ctx.restore();
    }

    // Bare giant feet / leather ankle wraps
    drawBoots(ctx, view, walkPhase, moving, S * 0.38, S * 0.66, S * 0.36, S * 0.26, '#F2B88B', '#C98A5B');

    ctx.translate(0, slamDrop);

    // Compute arm elevation: windup raises fists HIGH overhead (-S*1.15), strike slams DOWN (+S*0.58)
    const armRaise = windup > 0 ? -windup * S * 0.95 : 0;
    const armSlam = strike > 0 ? strike * S * 0.92 : 0;
    const walkSwing = moving ? Math.sin(walkPhase) * S * 0.16 : 0;

    const drawFistArm = (sideSign, isBackArm) => {
      const shoulderX = view === 'SIDE' ? (isBackArm ? -S * 0.12 : S * 0.08) : sideSign * S * 0.66;
      const shoulderY = -S * 0.28;
      let fistX, fistY;
      if (windup > 0.04 || strike > 0.04) {
        if (view === 'SIDE') {
          fistX = S * (0.48 + strike * 0.42 - windup * 0.22);
          fistY = -S * 0.22 + armRaise + armSlam;
        } else {
          fistX = sideSign * S * (0.62 - strike * 0.24);
          fistY = -S * 0.15 + armRaise + armSlam * (view === 'BACK' ? -0.35 : 0.85);
        }
      } else {
        fistX = shoulderX + (view === 'SIDE' ? walkSwing * (isBackArm ? -1 : 1) + S * 0.18 : sideSign * S * 0.12);
        fistY = S * 0.18 + (view === 'SIDE' ? 0 : sideSign * walkSwing * 0.5);
      }

      // Muscular upper arm
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.fillStyle = isBackArm ? '#DC9B6C' : '#F6BE92';
      ctx.beginPath();
      ctx.moveTo(shoulderX - 5, shoulderY);
      ctx.lineTo(shoulderX + 5, shoulderY);
      ctx.lineTo(fistX + 5.5, fistY);
      ctx.lineTo(fistX - 5.5, fistY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Team-colored leather wrist bracer
      ctx.fillStyle = pal.main;
      ell(ctx, fistX, fistY - 2, 5.8, 3.6);
      ctx.fill();
      ctx.stroke();

      // Oversized Giant Fist!
      const fg = ctx.createRadialGradient(fistX - 2, fistY - 2, 1, fistX, fistY, 8.5);
      fg.addColorStop(0, '#FFE0C2');
      fg.addColorStop(0.7, '#F0B284');
      fg.addColorStop(1, '#BE7B4B');
      ctx.fillStyle = fg;
      ell(ctx, fistX, fistY + 2, 7.8, 6.8);
      ctx.fill();
      ctx.stroke();
    };

    // If BACK view and slamming forward (north), draw fists BEFORE torso so torso overlaps naturally
    if (view === 'SIDE') drawFistArm(-1, true);
    if (view === 'BACK') {
      drawFistArm(-1, false);
      drawFistArm(1, false);
    }

    // Broad barrel-chested brown leather tunic/vest
    const tg = ctx.createLinearGradient(0, -S * 0.62, 0, S * 0.48);
    tg.addColorStop(0, '#965A2E');
    tg.addColorStop(0.55, '#73421E');
    tg.addColorStop(1, '#4E2A10');
    ctx.fillStyle = tg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    const torsoW = view === 'SIDE' ? S * 0.96 : S * 1.28;
    rr(ctx, -torsoW * 0.5, -S * 0.52, torsoW, S * 0.98, 9);
    ctx.fill();
    ctx.stroke();

    // Thick leather belt + team-tinted loin sash + giant gold buckle
    ctx.fillStyle = '#3B200D';
    rr(ctx, -torsoW * 0.52, S * 0.16, torsoW * 1.04, S * 0.22, 3);
    ctx.fill();
    ctx.stroke();

    if (view === 'FRONT') {
      // V-neck chest stitching + gleaming brass belt buckle
      ctx.strokeStyle = '#D99B66';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-4, -S * 0.42); ctx.lineTo(0, -S * 0.14); ctx.lineTo(4, -S * 0.42);
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = INK;
      rr(ctx, -6.5, S * 0.13, 13, 8.5, 2);
      ctx.fill(); ctx.stroke();
    } else if (view === 'BACK') {
      // Back leather cross-straps + team cloth patch on lower back!
      ctx.strokeStyle = '#B87A4B';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-torsoW * 0.34, -S * 0.44); ctx.lineTo(torsoW * 0.34, S * 0.12);
      ctx.moveTo(torsoW * 0.34, -S * 0.44); ctx.lineTo(-torsoW * 0.34, S * 0.12);
      ctx.stroke();
      ctx.fillStyle = pal.main;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      rr(ctx, -torsoW * 0.34, S * 0.34, torsoW * 0.68, S * 0.16, 3);
      ctx.fill(); ctx.stroke();
    } else {
      // SIDE belt buckle on front edge
      ctx.fillStyle = '#FACC15';
      rr(ctx, torsoW * 0.32, S * 0.14, 6, 8, 1.5);
      ctx.fill(); ctx.stroke();
    }

    // Head + Iconic Ginger Hair & Sideburns/Beard
    const headY = -S * 0.68;
    if (view === 'BACK') {
      // Full ginger hair back of head (NO eyes staring back!)
      const hg = ctx.createRadialGradient(-2, headY - 3, 2, 0, headY, S * 0.48);
      hg.addColorStop(0, '#FF9E3D');
      hg.addColorStop(0.7, '#E06D1B');
      hg.addColorStop(1, '#9E430B');
      ctx.fillStyle = hg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ell(ctx, 0, headY, S * 0.44, S * 0.42);
      ctx.fill(); ctx.stroke();
      // Ears peeking on sides
      ctx.fillStyle = '#F0B284';
      ell(ctx, -S * 0.44, headY + 1, 3, 4.2); ctx.fill(); ctx.stroke();
      ell(ctx, S * 0.44, headY + 1, 3, 4.2); ctx.fill(); ctx.stroke();
    } else if (view === 'FRONT') {
      drawSkinHead(ctx, 0, headY, S * 0.42, S * 0.40);
      // Ginger hair top + thick ginger chin-strap beard & bushy brows
      ctx.fillStyle = '#E87320';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, headY - 2, S * 0.43, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill(); ctx.stroke();
      // Ginger full beard framing jaw
      ctx.beginPath();
      ctx.arc(0, headY + 1, S * 0.43, 0.12, Math.PI - 0.12);
      ctx.lineTo(S * 0.28, headY + 2);
      ctx.arc(0, headY + 1, S * 0.26, Math.PI - 0.3, 0.3, true);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawEyesFront(ctx, 0, headY - 0.5, 4.0, 1.6, '#C4530C', true);
    } else {
      // SIDE profile head + protruding ginger beard & nose
      drawSkinHead(ctx, 1, headY, S * 0.40, S * 0.39);
      ctx.fillStyle = '#E87320';
      ctx.beginPath();
      ctx.arc(-1, headY - 1, S * 0.41, Math.PI * 0.65, Math.PI * 1.85);
      ctx.fill(); ctx.stroke();
      // Sideburn + chin beard
      ctx.beginPath();
      ctx.ellipse(3.5, headY + 5.5, 6.2, 4.2, 0.2, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      drawEyeSide(ctx, 4.2, headY - 1, 1.6, '#C4530C');
    }

    if (view === 'FRONT') {
      drawFistArm(-1, false);
      drawFistArm(1, false);
    } else if (view === 'SIDE') {
      drawFistArm(1, false);
    }

    ctx.restore();
  }

  // 2. KNIGHT (騎士): Chainmail & steel chestplate, team cape/sash, GOLDEN HANDLEBAR MUSTACHE, Longsword!
  function drawKnight(ctx, st) {
    const { view, flip, walkPhase, moving, windup, strike, pal } = st;
    const S = 16.5;
    ctx.save();
    ctx.scale(flip, 1);

    const sway = moving ? Math.sin(walkPhase) * 2.5 : 0;
    if (view === 'FRONT') drawFlowingCape(ctx, pal, S * 1.15, -S * 0.42, S * 0.62, sway, false);

    drawBoots(ctx, view, walkPhase, moving, S * 0.30, S * 0.68, S * 0.30, S * 0.24, '#64748B', '#334155');

    // Steel breastplate + team tabard
    const ag = ctx.createLinearGradient(-S * 0.5, -S * 0.5, S * 0.5, S * 0.5);
    ag.addColorStop(0, '#F1F5F9');
    ag.addColorStop(0.5, '#94A3B8');
    ag.addColorStop(1, '#475569');
    ctx.fillStyle = ag;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    const tw = view === 'SIDE' ? S * 0.82 : S * 1.05;
    rr(ctx, -tw * 0.5, -S * 0.45, tw, S * 0.92, 6);
    ctx.fill(); ctx.stroke();

    // Team shoulder pauldrons & sash
    ctx.fillStyle = pal.main;
    if (view !== 'SIDE') {
      ell(ctx, -tw * 0.52, -S * 0.32, 4.8, 4.0); ctx.fill(); ctx.stroke();
      ell(ctx, tw * 0.52, -S * 0.32, 4.8, 4.0); ctx.fill(); ctx.stroke();
      // Diagonal sash on chest
      if (view === 'FRONT') {
        ctx.beginPath();
        ctx.moveTo(-tw * 0.42, -S * 0.40);
        ctx.lineTo(-tw * 0.12, -S * 0.40);
        ctx.lineTo(tw * 0.42, S * 0.38);
        ctx.lineTo(tw * 0.12, S * 0.38);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    }

    if (view === 'BACK') {
      // Flowing team cape prominently visible from behind!
      drawFlowingCape(ctx, pal, S * 1.22, -S * 0.38, S * 0.68, sway, true);
    }

    // Sword arm & Longsword animation (windup raises sword, strike cleaves down!)
    const swordAngle = view === 'BACK'
      ? (-0.35 - windup * 0.85 + strike * 1.55)
      : (view === 'SIDE'
        ? (0.45 - windup * 1.25 + strike * 1.85)
        : (0.55 - windup * 1.15 + strike * 1.75));
    const handX = view === 'SIDE' ? S * 0.25 : S * 0.58;
    const handY = -S * 0.10 - windup * 4 + strike * 3;

    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(swordAngle);
    drawSwordBlade(ctx, S * 1.48, 3.6, false);
    ctx.fillStyle = '#F2B88B';
    ell(ctx, 0, -1, 3.4, 3.4); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Open-face Steel Nasal Helmet + Iconic Golden Handlebar Mustache!
    const hy = -S * 0.68;
    if (view === 'BACK') {
      const hg = ctx.createRadialGradient(-2, hy - 3, 1, 0, hy, S * 0.48);
      hg.addColorStop(0, '#E2E8F0');
      hg.addColorStop(0.65, '#94A3B8');
      hg.addColorStop(1, '#475569');
      ctx.fillStyle = hg;
      ell(ctx, 0, hy, S * 0.44, S * 0.42);
      ctx.fill(); ctx.stroke();
      // Chainmail neck coif rim + team plume
      ctx.fillStyle = '#64748B';
      rr(ctx, -S * 0.38, hy + S * 0.24, S * 0.76, 4.5, 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = pal.plume;
      ell(ctx, 0, hy - S * 0.42, 3.5, 5.2); ctx.fill(); ctx.stroke();
    } else if (view === 'FRONT') {
      drawSkinHead(ctx, 0, hy + 1, S * 0.39, S * 0.38);
      // Steel dome helmet
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.arc(0, hy - 1, S * 0.43, Math.PI, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawEyesFront(ctx, 0, hy + 1, 3.4, 1.4, '#854D0E', true);
      // Iconic Golden Handlebar Mustache!
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, hy + 4.2);
      ctx.quadraticCurveTo(-5, hy + 2.5, -8.5, hy + 6.5);
      ctx.quadraticCurveTo(-4, hy + 8.2, 0, hy + 5.8);
      ctx.quadraticCurveTo(4, hy + 8.2, 8.5, hy + 6.5);
      ctx.quadraticCurveTo(5, hy + 2.5, 0, hy + 4.2);
      ctx.fill(); ctx.stroke();
    } else {
      drawSkinHead(ctx, 1, hy + 1, S * 0.38, S * 0.37);
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.arc(-0.5, hy, S * 0.42, Math.PI * 0.78, Math.PI * 1.98);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawEyeSide(ctx, 3.8, hy + 0.5, 1.4, '#854D0E');
      // Profile handlebar mustache curling forward!
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.ellipse(5.8, hy + 5.2, 5.2, 2.4, -0.2, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  // 3. ARCHERS & TOWER PRINCESS (弓箭手 / 皇家塔公主): Pink bob hair, team cape, quiver, BOWSTRING PULL & RELEASE!
  function drawArcher(ctx, st, isPrincess = false) {
    const { view, flip, walkPhase, moving, drawPull, strike, pal } = st;
    const S = isPrincess ? 14.5 : 14.8;
    ctx.save();
    ctx.scale(flip, 1);

    const sway = moving ? Math.sin(walkPhase) * 2.2 : 0;
    if (view === 'FRONT') drawFlowingCape(ctx, pal, S * 1.05, -S * 0.38, S * 0.55, sway, false);

    drawBoots(ctx, view, walkPhase, moving, S * 0.26, S * 0.66, S * 0.25, S * 0.22, '#92400E', '#451A03');

    // Tunic dress (emerald-teal / royal blue-red trim)
    const dg = ctx.createLinearGradient(0, -S * 0.42, 0, S * 0.48);
    dg.addColorStop(0, pal.main);
    dg.addColorStop(1, pal.dark);
    ctx.fillStyle = dg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    const tw = view === 'SIDE' ? S * 0.72 : S * 0.90;
    rr(ctx, -tw * 0.5, -S * 0.40, tw, S * 0.88, 5);
    ctx.fill(); ctx.stroke();

    // Brown leather belt
    ctx.fillStyle = '#78350F';
    rr(ctx, -tw * 0.52, S * 0.08, tw * 1.04, 4, 1.5);
    ctx.fill(); ctx.stroke();

    if (view === 'BACK') {
      drawFlowingCape(ctx, pal, S * 1.12, -S * 0.36, S * 0.58, sway, true);
      // Leather quiver with white-feathered arrows peeking over shoulder!
      ctx.save();
      ctx.translate(-3.5, -2);
      ctx.rotate(-0.35);
      ctx.fillStyle = '#78350F';
      rr(ctx, -3.2, -7, 6.4, 14, 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ell(ctx, -1.5, -8.5, 1.6, 2.5); ctx.fill();
      ell(ctx, 1.5, -8.5, 1.6, 2.5); ctx.fill();
      ctx.restore();
    }

    // Articulated Recurve Bow + Bowstring Tension + Nocked Arrow!
    const pull = strike > 0 ? Math.max(0, 1 - strike * 2.5) : drawPull;
    const bowX = view === 'SIDE' ? S * 0.58 : (view === 'BACK' ? S * 0.48 : S * 0.52);
    const bowY = view === 'BACK' ? -S * 0.32 : -S * 0.06;
    const bowRot = view === 'BACK' ? -0.95 : (view === 'FRONT' ? 0.85 : 0);

    ctx.save();
    ctx.translate(bowX, bowY);
    ctx.rotate(bowRot);

    // Curved wood-and-gold bow limb
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(-3, 0, S * 0.68, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(-3, 0, S * 0.68, -0.22, 0.22);
    ctx.stroke();

    // Taut white bowstring bending back by pull!
    const tipX = -3 + Math.cos(Math.PI * 0.42) * S * 0.68;
    const tipY = Math.sin(Math.PI * 0.42) * S * 0.68;
    const pullX = tipX - pull * 7.5;
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(tipX, -tipY);
    ctx.lineTo(pullX, 0);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    // Nocked arrow while pulling bowstring!
    if (pull > 0.08) {
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(pullX, 0);
      ctx.lineTo(pullX + 13, 0);
      ctx.stroke();
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.moveTo(pullX + 15, 0);
      ctx.lineTo(pullX + 11.5, -2.2);
      ctx.lineTo(pullX + 11.5, 2.2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ell(ctx, pullX + 1, 0, 2.2, 1.5); ctx.fill();
    }
    ctx.restore();

    // Head + Signature Bright Magenta-Pink Hair (or dark hair + gold tiara for Princess)
    const hy = -S * 0.68;
    const hairMain = isPrincess ? '#2E1A12' : '#EC4899';
    const hairLight = isPrincess ? '#5C3A28' : '#F9A8D4';
    const hairDark = isPrincess ? '#170C08' : '#9D174D';

    if (view === 'BACK') {
      const hg = ctx.createRadialGradient(-2, hy - 3, 1, 0, hy, S * 0.48);
      hg.addColorStop(0, hairLight);
      hg.addColorStop(0.65, hairMain);
      hg.addColorStop(1, hairDark);
      ctx.fillStyle = hg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ell(ctx, 0, hy, S * 0.44, S * 0.43);
      ctx.fill(); ctx.stroke();
    } else if (view === 'FRONT') {
      drawSkinHead(ctx, 0, hy + 1, S * 0.38, S * 0.37);
      ctx.fillStyle = hairMain;
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.arc(0, hy, S * 0.42, Math.PI * 0.88, Math.PI * 0.12);
      ctx.lineTo(S * 0.36, hy + 4);
      ctx.lineTo(S * 0.22, hy - 3);
      ctx.lineTo(-S * 0.22, hy - 3);
      ctx.lineTo(-S * 0.36, hy + 4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawEyesFront(ctx, 0, hy + 1.5, 3.1, 1.35, hairDark, false);
    } else {
      drawSkinHead(ctx, 1, hy + 1, S * 0.36, S * 0.36);
      ctx.fillStyle = hairMain;
      ctx.beginPath();
      ctx.arc(-1, hy, S * 0.41, Math.PI * 0.62, Math.PI * 1.92);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawEyeSide(ctx, 3.6, hy + 1, 1.35, hairDark);
    }

    if (isPrincess) {
      // Golden Princess Tiara!
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-4.5, hy - S * 0.32);
      ctx.lineTo(-2.5, hy - S * 0.56);
      ctx.lineTo(0, hy - S * 0.38);
      ctx.lineTo(2.5, hy - S * 0.56);
      ctx.lineTo(4.5, hy - S * 0.32);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  // 4. MUSKETEER (火槍手): Steel dome helmet + goggles, purple hair curls, LONG MUSKET + FLASH + SMOKE + RECOIL!
  function drawMusketeer(ctx, st) {
    const { view, flip, walkPhase, moving, strike, muzzleActive, pal } = st;
    const S = 16.2;
    const recoil = muzzleActive > 0 ? muzzleActive : (strike > 0.35 ? strike * 0.85 : 0);
    // Crisp backward RECOIL displacement opposite firing direction!
    const rx = view === 'SIDE' ? -recoil * 4.8 : 0;
    const ry = view === 'BACK' ? recoil * 4.5 : (view === 'FRONT' ? -recoil * 4.5 : 0);

    ctx.save();
    ctx.scale(flip, 1);

    drawBoots(ctx, view, walkPhase, moving, S * 0.28, S * 0.68, S * 0.27, S * 0.23, '#78350F', '#451A03');

    ctx.translate(rx, ry);

    // Royal musketeer coat
    const cg = ctx.createLinearGradient(0, -S * 0.42, 0, S * 0.48);
    cg.addColorStop(0, pal.light);
    cg.addColorStop(0.35, pal.main);
    cg.addColorStop(1, pal.dark);
    ctx.fillStyle = cg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    const tw = view === 'SIDE' ? S * 0.78 : S * 0.96;
    rr(ctx, -tw * 0.5, -S * 0.42, tw, S * 0.90, 5.5);
    ctx.fill(); ctx.stroke();

    // Gold buttons / cross-bandolier
    ctx.fillStyle = '#FACC15';
    if (view === 'FRONT') {
      ell(ctx, -2.5, -3, 1.4, 1.4); ctx.fill();
      ell(ctx, 2.5, -3, 1.4, 1.4); ctx.fill();
      ell(ctx, -2.5, 2, 1.4, 1.4); ctx.fill();
      ell(ctx, 2.5, 2, 1.4, 1.4); ctx.fill();
    } else if (view === 'BACK') {
      // Powder horn strap on back
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-tw * 0.36, -S * 0.36);
      ctx.lineTo(tw * 0.36, S * 0.32);
      ctx.stroke();
    }

    // Long Brass-Banded Musket + Muzzle Flash + Gunpowder Smoke Puff!
    const drawGun = () => {
      ctx.save();
      const gx = view === 'SIDE' ? S * 0.20 : S * 0.38;
      const gy = -S * 0.05;
      const gRot = view === 'BACK'
        ? (-Math.PI * 0.5 + recoil * 0.16)
        : (view === 'FRONT'
          ? (Math.PI * 0.5 - recoil * 0.16)
          : (-recoil * 0.22));
      ctx.translate(gx, gy);
      ctx.rotate(gRot);

      // Wooden stock
      ctx.fillStyle = '#92400E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      rr(ctx, -5, -2.6, 9, 5.2, 1.5);
      ctx.fill(); ctx.stroke();

      // Long flared steel barrel (+X in local space)
      const bg = ctx.createLinearGradient(0, -3, 0, 3);
      bg.addColorStop(0, '#E2E8F0');
      bg.addColorStop(0.5, '#64748B');
      bg.addColorStop(1, '#1E293B');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(3, -2.2);
      ctx.lineTo(19, -2.6);
      ctx.lineTo(22.5, -4.0);
      ctx.lineTo(22.5, 4.0);
      ctx.lineTo(19, 2.6);
      ctx.lineTo(3, 2.2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Brass barrel band
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(11, -2.4, 2.2, 4.8);

      // Bright Muzzle Flash + White/Grey Smoke Puff on shot!
      if (recoil > 0.12) {
        const mz = 24;
        // Smoke puff
        ctx.fillStyle = `rgba(226, 232, 240, ${(recoil * 0.78).toFixed(2)})`;
        ell(ctx, mz + 5 + (1 - recoil) * 5, -2, 6.5, 5.2); ctx.fill();
        ell(ctx, mz + 8 + (1 - recoil) * 6, 2, 5.0, 4.2); ctx.fill();
        // Orange-white starburst muzzle flash
        ctx.fillStyle = '#FF7B00';
        ctx.beginPath();
        ctx.moveTo(mz, -2);
        ctx.lineTo(mz + 10 * recoil, -6 * recoil);
        ctx.lineTo(mz + 6 * recoil, 0);
        ctx.lineTo(mz + 12 * recoil, 0);
        ctx.lineTo(mz + 6 * recoil, 2);
        ctx.lineTo(mz + 9 * recoil, 6 * recoil);
        ctx.lineTo(mz, 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFFBEB';
        ell(ctx, mz + 3, 0, 4 * recoil, 2.4 * recoil); ctx.fill();
      }
      ctx.restore();
    };

    if (view === 'BACK') drawGun();

    // Head: Purple Hair Curls + Rounded Steel Helmet with Brass Rim!
    const hy = -S * 0.68;
    // Purple curls peeking under helmet
    ctx.fillStyle = '#9333EA';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    if (view === 'BACK') {
      ell(ctx, 0, hy + 3.5, S * 0.45, S * 0.30); ctx.fill(); ctx.stroke();
    } else {
      ell(ctx, -S * 0.34, hy + 3, 4.2, 4.2); ctx.fill(); ctx.stroke();
      if (view === 'FRONT') { ell(ctx, S * 0.34, hy + 3, 4.2, 4.2); ctx.fill(); ctx.stroke(); }
    }

    if (view !== 'BACK') {
      drawSkinHead(ctx, view === 'SIDE' ? 1.2 : 0, hy + 1.5, S * 0.37, S * 0.36);
      if (view === 'FRONT') drawEyesFront(ctx, 0, hy + 2.2, 3.2, 1.35, '#581C87', false);
      else drawEyeSide(ctx, 3.8, hy + 2.0, 1.35, '#581C87');
    }

    // Steel dome helmet + gold band & crest
    const hg = ctx.createRadialGradient(-2, hy - 5, 1, 0, hy - 1, S * 0.48);
    hg.addColorStop(0, '#F8FAFC');
    hg.addColorStop(0.6, '#94A3B8');
    hg.addColorStop(1, '#475569');
    ctx.fillStyle = hg;
    ctx.beginPath();
    if (view === 'BACK') {
      ctx.ellipse(0, hy - 0.5, S * 0.44, S * 0.40, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(0, hy, S * 0.44, Math.PI * 0.96, Math.PI * 0.04);
      ctx.closePath();
    }
    ctx.fill(); ctx.stroke();

    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-S * 0.43, hy + (view === 'BACK' ? 3 : 0));
    ctx.lineTo(S * 0.43, hy + (view === 'BACK' ? 3 : 0));
    ctx.stroke();

    if (view !== 'BACK') drawGun();
    ctx.restore();
  }

  // 5. MINI P.E.K.K.A (迷你皮卡): Dark blue-steel horned robot armor, glowing cyan eye visor, heavy cleaver!
  function drawMiniPekka(ctx, st) {
    const { view, flip, walkPhase, moving, windup, strike, pal } = st;
    const S = 16.8;
    ctx.save();
    ctx.scale(flip, 1);

    drawBoots(ctx, view, walkPhase, moving, S * 0.30, S * 0.66, S * 0.30, S * 0.24, '#334155', '#0F172A');

    // Heavy dark-steel armored chassis
    const ag = ctx.createLinearGradient(-S * 0.5, -S * 0.45, S * 0.5, S * 0.48);
    ag.addColorStop(0, '#475569');
    ag.addColorStop(0.5, '#1E293B');
    ag.addColorStop(1, '#0F172A');
    ctx.fillStyle = ag;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    const tw = view === 'SIDE' ? S * 0.86 : S * 1.08;
    rr(ctx, -tw * 0.5, -S * 0.45, tw, S * 0.92, 6);
    ctx.fill(); ctx.stroke();

    // Glowing cyan/team armor trim & back reactor spine!
    if (view === 'BACK') {
      ctx.fillStyle = '#38BDF8';
      rr(ctx, -3, -S * 0.32, 6, S * 0.56, 2.5);
      ctx.fill();
      ctx.fillStyle = pal.main;
      ell(ctx, -tw * 0.52, -S * 0.26, 4.8, 4.2); ctx.fill(); ctx.stroke();
      ell(ctx, tw * 0.52, -S * 0.26, 4.8, 4.2); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = pal.main;
      rr(ctx, -tw * 0.42, S * 0.08, tw * 0.84, 4.5, 2);
      ctx.fill(); ctx.stroke();
    }

    // Heavy Cleaver Sword (raises high overhead on windup, slams down with cyan gleam!)
    const swAng = view === 'BACK'
      ? (-0.25 - windup * 0.95 + strike * 1.65)
      : (0.45 - windup * 1.35 + strike * 1.95);
    ctx.save();
    ctx.translate(view === 'SIDE' ? S * 0.28 : S * 0.58, -S * 0.12 - windup * 5 + strike * 4);
    ctx.rotate(swAng);
    drawSwordBlade(ctx, S * 1.52, 4.6, true);
    ctx.restore();

    // Horned Steel Helmet + Glowing Cyan Visor Eye!
    const hy = -S * 0.66;
    // Curved blue-cyan metallic horns!
    const hornCol = teamPalette('BLUE').light;
    ctx.fillStyle = pal.team === 'RED' ? '#FB7185' : '#38BDF8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    if (view !== 'SIDE') {
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sgn * S * 0.32, hy - 2);
        ctx.quadraticCurveTo(sgn * S * 0.72, hy - S * 0.28, sgn * S * 0.62, hy - S * 0.68);
        ctx.quadraticCurveTo(sgn * S * 0.42, hy - S * 0.38, sgn * S * 0.20, hy - S * 0.26);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(0, hy - 3);
      ctx.quadraticCurveTo(-S * 0.45, hy - S * 0.48, S * 0.18, hy - S * 0.72);
      ctx.quadraticCurveTo(S * 0.20, hy - S * 0.35, S * 0.18, hy - 3);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    // Armored head dome
    ctx.fillStyle = ag;
    ell(ctx, 0, hy, S * 0.44, S * 0.40);
    ctx.fill(); ctx.stroke();

    if (view === 'FRONT') {
      // Iconic Glowing Cyan Cyclops Visor!
      ctx.fillStyle = '#0EA5E9';
      rr(ctx, -6.5, hy - 2.8, 13, 5.6, 2.8);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E0F2FE';
      ell(ctx, 0, hy, 4.2, 2.2); ctx.fill();
    } else if (view === 'SIDE') {
      ctx.fillStyle = '#38BDF8';
      rr(ctx, 2, hy - 2.5, 6.5, 5.0, 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ell(ctx, 6, hy, 2, 1.8); ctx.fill();
    } else {
      // Back of helmet rivet plate
      ctx.fillStyle = '#64748B';
      rr(ctx, -5, hy - 2, 10, 5, 2);
      ctx.fill(); ctx.stroke();
    }
    void hornCol;
    ctx.restore();
  }

  // 6. HOG RIDER (野豬騎士): Muscular brown boar with tusks + Black Mohawk rider + Warhammer smash!
  function drawHogRider(ctx, st) {
    const { view, flip, walkPhase, moving, windup, strike, pal } = st;
    const S = 18.5;
    ctx.save();
    ctx.scale(flip, 1);

    const gallop = moving ? Math.sin(walkPhase * 1.25) : 0;

    // 1. BOAR MOUNT
    drawBoots(ctx, view, walkPhase * 1.3, moving, S * 0.32, S * 0.72, S * 0.24, S * 0.22, '#78350F', '#3B1806');

    const bg = ctx.createRadialGradient(-2, S * 0.22, 2, 0, S * 0.28, S * 0.72);
    bg.addColorStop(0, '#B4693E');
    bg.addColorStop(0.7, '#854621');
    bg.addColorStop(1, '#4E260E');
    ctx.fillStyle = bg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;

    if (view === 'SIDE') {
      ell(ctx, 0, S * 0.28 + Math.abs(gallop) * -2, S * 0.72, S * 0.42);
      ctx.fill(); ctx.stroke();
      // Boar snout + white curved tusk on front (+X)
      ell(ctx, S * 0.62, S * 0.22, S * 0.32, S * 0.28);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.moveTo(S * 0.76, S * 0.32);
      ctx.quadraticCurveTo(S * 1.02, S * 0.16, S * 0.88, S * 0.02);
      ctx.quadraticCurveTo(S * 0.86, S * 0.22, S * 0.68, S * 0.30);
      ctx.fill(); ctx.stroke();
      drawEyeSide(ctx, S * 0.64, S * 0.14, 1.2, '#3B1806');
    } else if (view === 'FRONT') {
      ell(ctx, 0, S * 0.28, S * 0.56, S * 0.44);
      ctx.fill(); ctx.stroke();
      // Piggy snout + twin white tusks!
      ctx.fillStyle = '#FFFBEB';
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sgn * 6, S * 0.42);
        ctx.quadraticCurveTo(sgn * 12, S * 0.24, sgn * 9.5, S * 0.12);
        ctx.lineTo(sgn * 5, S * 0.34);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#E08E79';
      ell(ctx, 0, S * 0.38, 6.2, 4.4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4A1D12';
      ell(ctx, -2, S * 0.38, 1.2, 1.6); ctx.fill();
      ell(ctx, 2, S * 0.38, 1.2, 1.6); ctx.fill();
    } else {
      // BACK of boar + curly tail!
      ell(ctx, 0, S * 0.26, S * 0.55, S * 0.44);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(0, S * 0.45);
      ctx.quadraticCurveTo(5, S * 0.55, 2, S * 0.62);
      ctx.stroke();
    }

    // Team saddle blanket
    ctx.fillStyle = pal.main;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    rr(ctx, -S * 0.42, -S * 0.02, S * 0.84, S * 0.24, 3);
    ctx.fill(); ctx.stroke();

    // 2. RIDER (Dark bronze muscular torso, red/blue wristbands, black Mohawk & Beard + Heavy Warhammer!)
    const riderBob = Math.abs(gallop) * -2.5;
    ctx.save();
    ctx.translate(0, riderBob);

    const rg = ctx.createLinearGradient(0, -S * 0.58, 0, S * 0.05);
    rg.addColorStop(0, '#BA7A4E');
    rg.addColorStop(1, '#7C4A27');
    ctx.fillStyle = rg;
    const rtw = view === 'SIDE' ? S * 0.62 : S * 0.78;
    rr(ctx, -rtw * 0.5, -S * 0.52, rtw, S * 0.58, 5);
    ctx.fill(); ctx.stroke();

    // Red/Blue leather vest straps on back/front
    ctx.fillStyle = pal.main;
    rr(ctx, -rtw * 0.48, -S * 0.05, rtw * 0.96, 4.2, 1.5);
    ctx.fill(); ctx.stroke();

    // Heavy Iron Warhammer on wooden shaft!
    const hmAng = view === 'BACK'
      ? (-0.4 - windup * 0.95 + strike * 1.6)
      : (0.4 - windup * 1.25 + strike * 1.9);
    ctx.save();
    ctx.translate(view === 'SIDE' ? S * 0.22 : S * 0.45, -S * 0.34 - windup * 4 + strike * 4);
    ctx.rotate(hmAng);
    ctx.fillStyle = '#92400E';
    rr(ctx, -1.8, -S * 0.95, 3.6, S * 1.05, 1.2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#94A3B8';
    rr(ctx, -7.5, -S * 1.12, 15, 8.5, 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // Rider Head + Iconic Tall Black Mohawk!
    const hy = -S * 0.78;
    drawSkinHead(ctx, 0, hy, S * 0.33, S * 0.33, '#C9885B', '#8C522B');
    if (view === 'FRONT') {
      // Dark chin beard + eyes
      ctx.fillStyle = '#18181B';
      ctx.beginPath();
      ctx.arc(0, hy + 1, S * 0.34, 0.15, Math.PI - 0.15);
      ctx.fill();
      drawEyesFront(ctx, 0, hy - 0.5, 2.8, 1.3, '#18181B', true);
    } else if (view === 'SIDE') {
      ctx.fillStyle = '#18181B';
      ell(ctx, 3, hy + 4.2, 4.2, 3.0); ctx.fill();
      drawEyeSide(ctx, 3.4, hy - 0.5, 1.3, '#18181B');
    }
    // Tall Black Mohawk Strip (visible from FRONT, SIDE, and BACK!)
    ctx.fillStyle = '#18181B';
    ctx.strokeStyle = INK;
    if (view === 'SIDE') {
      ctx.beginPath();
      ctx.ellipse(-1, hy - S * 0.28, S * 0.36, 4.8, -0.15, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else {
      rr(ctx, -2.8, hy - S * 0.54, 5.6, S * 0.52, 2.5);
      ctx.fill(); ctx.stroke();
    }

    ctx.restore();
    ctx.restore();
  }

  // 7. VALKYRIE (瓦基麗武神): Fiery orange hair, fur-trimmed war bodice, 360° WHIRLWIND DOUBLE-AXE SPIN!
  function drawValkyrie(ctx, st) {
    let { view, flip, walkPhase, moving, strikeLinear, pal } = st;
    const S = 16.8;

    // During 360° whirlwind spin, cycle dynamically through all views!
    let spinOffset = 0;
    if (strikeLinear > 0.02) {
      const spinAng = strikeLinear * Math.PI * 2;
      spinOffset = spinAng;
      const sv = Math.sin(spinAng);
      const cv = Math.cos(spinAng);
      view = sv > 0.38 ? 'BACK' : (sv < -0.38 ? 'FRONT' : 'SIDE');
      flip = cv < 0 ? -1 : 1;
    }

    ctx.save();
    ctx.scale(flip, 1);

    drawBoots(ctx, view, walkPhase, moving, S * 0.28, S * 0.68, S * 0.26, S * 0.23, '#78350F', '#451A03');

    // Fur-trimmed leather & team skirt/bodice
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    const tw = view === 'SIDE' ? S * 0.78 : S * 0.96;
    rr(ctx, -tw * 0.5, -S * 0.42, tw, S * 0.88, 5);
    ctx.fill(); ctx.stroke();

    // White fur collar
    ctx.fillStyle = '#F1F5F9';
    ell(ctx, 0, -S * 0.38, tw * 0.56, 4.2);
    ctx.fill(); ctx.stroke();

    if (view === 'BACK') {
      drawFlowingCape(ctx, pal, S * 1.12, -S * 0.32, S * 0.52, Math.sin(walkPhase) * 2.5, true);
    }

    // Giant Double-Bladed Battleaxe!
    ctx.save();
    const axeAng = spinOffset > 0 ? 1.35 : (view === 'BACK' ? -0.55 : 0.65);
    ctx.translate(S * 0.52, -S * 0.05);
    ctx.rotate(axeAng);
    ctx.fillStyle = '#78350F';
    rr(ctx, -1.8, -S * 1.25, 3.6, S * 1.55, 1.2);
    ctx.fill(); ctx.stroke();
    // Twin crescent steel blades!
    ctx.fillStyle = '#E2E8F0';
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, -S * 0.95);
      ctx.quadraticCurveTo(sgn * 11, -S * 1.28, sgn * 10, -S * 0.65);
      ctx.quadraticCurveTo(sgn * 5, -S * 0.75, 0, -S * 0.80);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    // Flowing Orange Hair + Fierce Eyes
    const hy = -S * 0.68;
    if (view === 'BACK') {
      ctx.fillStyle = '#EA580C';
      ell(ctx, 0, hy + 1, S * 0.46, S * 0.45);
      ctx.fill(); ctx.stroke();
    } else if (view === 'FRONT') {
      drawSkinHead(ctx, 0, hy + 1, S * 0.38, S * 0.37);
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.arc(0, hy, S * 0.44, Math.PI * 0.82, Math.PI * 0.18);
      ctx.lineTo(S * 0.44, hy + 6);
      ctx.lineTo(S * 0.24, hy - 3);
      ctx.lineTo(-S * 0.24, hy - 3);
      ctx.lineTo(-S * 0.44, hy + 6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawEyesFront(ctx, 0, hy + 1.5, 3.2, 1.35, '#9A3412', true);
    } else {
      drawSkinHead(ctx, 1, hy + 1, S * 0.37, S * 0.36);
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.arc(-1.5, hy, S * 0.43, Math.PI * 0.58, Math.PI * 1.92);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawEyeSide(ctx, 3.6, hy + 1, 1.35, '#9A3412');
    }

    ctx.restore();
  }

  // 8. BARBARIANS (野蠻人): Blond crop hair, big yellow horseshoe mustache, bare chest + kilt + broadsword!
  function drawBarbarian(ctx, st) {
    const { view, flip, walkPhase, moving, windup, strike, pal } = st;
    const S = 15.8;
    ctx.save();
    ctx.scale(flip, 1);

    drawBoots(ctx, view, walkPhase, moving, S * 0.28, S * 0.66, S * 0.26, S * 0.22, '#92400E', '#451A03');

    // Bare muscular torso + leather belt & kilt
    const sg = ctx.createLinearGradient(0, -S * 0.45, 0, S * 0.32);
    sg.addColorStop(0, '#FFD4AD');
    sg.addColorStop(1, '#E09E6D');
    ctx.fillStyle = sg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    const tw = view === 'SIDE' ? S * 0.80 : S * 1.02;
    rr(ctx, -tw * 0.5, -S * 0.44, tw, S * 0.86, 5.5);
    ctx.fill(); ctx.stroke();

    // Leather kilt + team sash
    ctx.fillStyle = '#78350F';
    rr(ctx, -tw * 0.52, S * 0.12, tw * 1.04, S * 0.32, 3);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = pal.main;
    rr(ctx, -tw * 0.50, S * 0.08, tw * 1.0, 4.5, 1.5);
    ctx.fill(); ctx.stroke();

    if (view === 'BACK') {
      // Leather shoulder strap across muscular back
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-tw * 0.36, -S * 0.40);
      ctx.lineTo(tw * 0.36, S * 0.08);
      ctx.stroke();
    }

    // Broadsword slash
    ctx.save();
    ctx.translate(view === 'SIDE' ? S * 0.24 : S * 0.54, -S * 0.10 - windup * 3.5 + strike * 3.5);
    ctx.rotate(view === 'BACK' ? (-0.35 - windup * 0.8 + strike * 1.45) : (0.5 - windup * 1.1 + strike * 1.7));
    drawSwordBlade(ctx, S * 1.32, 3.5, false);
    ctx.restore();

    // Head + Bright Yellow Blond Hair & Horseshoe Mustache!
    const hy = -S * 0.66;
    if (view === 'BACK') {
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ell(ctx, 0, hy, S * 0.43, S * 0.40);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = pal.main;
      rr(ctx, -S * 0.42, hy + 1, S * 0.84, 3.2, 1.5);
      ctx.fill(); ctx.stroke();
    } else if (view === 'FRONT') {
      drawSkinHead(ctx, 0, hy + 1, S * 0.39, S * 0.37);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, hy - 1, S * 0.42, Math.PI * 0.95, Math.PI * 0.05);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawEyesFront(ctx, 0, hy + 1, 3.2, 1.35, '#CA8A04', true);
      // Big blond horseshoe mustache!
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, hy + 6, 5.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
    } else {
      drawSkinHead(ctx, 1, hy + 1, S * 0.37, S * 0.36);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(-0.5, hy - 1, S * 0.41, Math.PI * 0.72, Math.PI * 1.95);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawEyeSide(ctx, 3.6, hy + 0.8, 1.35, '#CA8A04');
      ctx.fillStyle = '#FACC15';
      ell(ctx, 4.8, hy + 5.2, 4.2, 2.4, 0.25); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  // 9. BATTLE RAM (野蠻人攻城槌): Twin Barbarians carrying massive iron-capped timber battering ram!
  function drawBattleRam(ctx, st) {
    const { view, flip, walkPhase, moving, charging } = st;
    const S = 20;
    ctx.save();
    ctx.scale(flip, 1);

    // Draw two carrying Barbarians on left/right (or front/back in SIDE view)
    const subSt = { ...st, S: 13.5, windup: 0, strike: 0 };
    if (view === 'SIDE') {
      ctx.save(); ctx.translate(-8, 2); ctx.scale(0.78, 0.78); drawBarbarian(ctx, subSt); ctx.restore();
      ctx.save(); ctx.translate(7, 2); ctx.scale(0.78, 0.78); drawBarbarian(ctx, subSt); ctx.restore();
      // Horizontal timber log + brass ram nosecone pointing +X
      const lg = ctx.createLinearGradient(0, -8, 0, 4);
      lg.addColorStop(0, '#C28552'); lg.addColorStop(1, '#6E3F1D');
      ctx.fillStyle = lg; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      rr(ctx, -S * 0.95, -8, S * 1.75, 11, 4.5);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(S * 0.75, -9);
      ctx.lineTo(S * 1.18, -2.5);
      ctx.lineTo(S * 0.75, 4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else {
      ctx.save(); ctx.translate(-9.5, 2); ctx.scale(0.78, 0.78); drawBarbarian(ctx, subSt); ctx.restore();
      ctx.save(); ctx.translate(9.5, 2); ctx.scale(0.78, 0.78); drawBarbarian(ctx, subSt); ctx.restore();

      const bob = moving ? Math.abs(Math.sin(walkPhase)) * -2.2 : 0;
      ctx.translate(0, bob);
      // Foreshortened timber log between them!
      const lg = ctx.createLinearGradient(-7, 0, 7, 0);
      lg.addColorStop(0, '#C28552'); lg.addColorStop(0.5, '#9A5F33'); lg.addColorStop(1, '#5C3316');
      ctx.fillStyle = lg; ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
      rr(ctx, -6.5, -S * 0.85, 13, S * 1.55, 5.5);
      ctx.fill(); ctx.stroke();

      if (view === 'BACK') {
        // Iron nosecone at top (-Y) & flat wood rings at bottom (+Y)!
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.moveTo(-7, -S * 0.72);
        ctx.lineTo(0, -S * 1.12);
        ctx.lineTo(7, -S * 0.72);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#E6B88A';
        ell(ctx, 0, S * 0.62, 6.2, 4.2); ctx.fill(); ctx.stroke();
      } else {
        // Iron nosecone pointing DOWN (+Y) toward camera!
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.moveTo(-7.2, S * 0.55);
        ctx.lineTo(0, S * 1.02);
        ctx.lineTo(7.2, S * 0.55);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    }

    if (charging) {
      ctx.strokeStyle = 'rgba(255, 230, 102, 0.85)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, 0, S * 1.05, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 10. GOBLINS / SPEAR GOBLINS / GOBLIN BRAWLER (哥布林 / 投矛手 / 硬漢哥布林)
  function drawGoblinVariant(ctx, st, variant) {
    const { view, flip, walkPhase, moving, windup, strike, drawPull, pal } = st;
    const isBrawler = variant === 'brawler';
    const isSpear = variant === 'spear';
    const S = isBrawler ? 17.8 : 13.0;
    ctx.save();
    ctx.scale(flip, 1);

    drawBoots(ctx, view, walkPhase, moving, S * 0.28, S * 0.66, S * 0.26, S * 0.22, '#78350F', '#3B1806');

    // Green goblin skin gradient
    const gg = ctx.createRadialGradient(-2, -4, 2, 0, 0, S);
    gg.addColorStop(0, '#A3E635');
    gg.addColorStop(0.65, '#65A30D');
    gg.addColorStop(1, '#3F6212');

    ctx.strokeStyle = INK;
    ctx.lineWidth = isBrawler ? 1.8 : 1.5;

    const tw = view === 'SIDE' ? S * (isBrawler ? 0.92 : 0.75) : S * (isBrawler ? 1.18 : 0.88);
    ctx.fillStyle = isBrawler ? gg : '#78350F';
    rr(ctx, -tw * 0.5, -S * 0.42, tw, S * 0.86, isBrawler ? 7 : 4.5);
    ctx.fill(); ctx.stroke();

    if (isBrawler) {
      // Tattered team shorts + massive taped brawler fists!
      ctx.fillStyle = pal.main;
      rr(ctx, -tw * 0.48, S * 0.14, tw * 0.96, S * 0.30, 3);
      ctx.fill(); ctx.stroke();

      const punch = strike * 8 - windup * 4;
      for (const sgn of (view === 'SIDE' ? [1] : [-1, 1])) {
        const fx = view === 'SIDE' ? S * 0.55 + punch : sgn * S * 0.65;
        const fy = view === 'BACK' ? -S * 0.15 - punch * 0.6 : S * 0.05 + (sgn > 0 ? punch * 0.6 : 0);
        ctx.fillStyle = '#84CC16';
        ell(ctx, fx, fy, 6.2, 5.5); ctx.fill(); ctx.stroke();
        // White knuckle tape
        ctx.fillStyle = '#F8FAFC';
        rr(ctx, fx - 5, fy - 2, 10, 3.5, 1); ctx.fill();
      }
    } else if (isSpear) {
      // Quiver on back + Javelin throw!
      if (view === 'BACK') {
        ctx.fillStyle = '#92400E';
        rr(ctx, -4, -S * 0.30, 5.5, 10, 1.5); ctx.fill(); ctx.stroke();
      }
      const pull = drawPull * 4 - strike * 6;
      ctx.save();
      ctx.translate(S * 0.46, -S * 0.15 + pull * 0.4);
      ctx.rotate(view === 'BACK' ? -0.15 : (view === 'SIDE' ? 1.25 : 2.65));
      ctx.strokeStyle = '#92400E'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -12); ctx.stroke();
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(-2.5, -10); ctx.lineTo(2.5, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else {
      // Melee Goblin: burlap loot sack on BACK + sharp iron dagger!
      if (view === 'BACK') {
        ctx.fillStyle = '#D6B384';
        ell(ctx, -2, -1, 6.2, 6.8); ctx.fill(); ctx.stroke();
      }
      ctx.save();
      ctx.translate(S * 0.48, -S * 0.08);
      ctx.rotate(view === 'BACK' ? (-0.3 - windup * 0.7 + strike * 1.4) : (0.6 - windup * 0.9 + strike * 1.5));
      drawSwordBlade(ctx, S * 0.95, 2.8, false);
      ctx.restore();
    }

    // Goblin Head + Long Pointy Ears!
    const hy = -S * 0.66;
    ctx.fillStyle = gg;
    if (view !== 'SIDE') {
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sgn * S * 0.32, hy - 2);
        ctx.lineTo(sgn * S * 0.85, hy - 5);
        ctx.lineTo(sgn * S * 0.36, hy + 4);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(-2, hy - 1);
      ctx.lineTo(-S * 0.78, hy - 5);
      ctx.lineTo(-1, hy + 4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    ell(ctx, 0, hy, S * 0.40, S * 0.38);
    ctx.fill(); ctx.stroke();

    if (isSpear) {
      // Team headband!
      ctx.fillStyle = pal.main;
      rr(ctx, -S * 0.41, hy - S * 0.24, S * 0.82, 3.8, 1.5);
      ctx.fill(); ctx.stroke();
    }

    if (view === 'FRONT') {
      drawEyesFront(ctx, 0, hy + 0.5, 2.8, 1.3, '#1A2E05', true);
    } else if (view === 'SIDE') {
      drawEyeSide(ctx, 3.2, hy + 0.5, 1.3, '#1A2E05');
    }

    ctx.restore();
  }

  // 11. SKELETONS & BOMBER (骷髏兵 / 炸彈兵)
  function drawSkeletonOrBomber(ctx, st, isBomber) {
    const { view, flip, walkPhase, moving, windup, strike, drawPull, pal } = st;
    const S = isBomber ? 14.8 : 12.2;
    ctx.save();
    ctx.scale(flip, 1);

    drawBoots(ctx, view, walkPhase, moving, S * 0.24, S * 0.64, S * 0.20, S * 0.18, '#E2E8F0', '#94A3B8');

    // Bony ribcage / spine
    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    rr(ctx, -3.5, -S * 0.40, 7, S * 0.72, 2.5);
    ctx.fill(); ctx.stroke();
    if (view === 'FRONT') {
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-3, -3); ctx.lineTo(3, -3);
      ctx.moveTo(-3, 0); ctx.lineTo(3, 0);
      ctx.stroke();
    }

    const hy = -S * 0.66;
    drawSkullHead(ctx, view, 0, hy, S * 0.42);

    if (isBomber) {
      // Aviator cap + Brass Goggles on forehead!
      ctx.fillStyle = pal.main;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, hy - 1, S * 0.44, Math.PI, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      if (view !== 'BACK') {
        ctx.fillStyle = '#FACC15';
        ell(ctx, -2.6, hy - 2.5, 2.6, 2.2); ctx.fill(); ctx.stroke();
        if (view === 'FRONT') { ell(ctx, 2.6, hy - 2.5, 2.6, 2.2); ctx.fill(); ctx.stroke(); }
      }

      // Hoists round lit black bomb overhead during windup / carries at side!
      const hoist = Math.max(drawPull, windup);
      const bx = hoist > 0.15 ? 0 : S * 0.52;
      const by = hoist > 0.15 ? (hy - S * 0.62) : -S * 0.05;
      const bg = ctx.createRadialGradient(bx - 2, by - 2, 1, bx, by, 6.5);
      bg.addColorStop(0, '#475569');
      bg.addColorStop(1, '#0F172A');
      ctx.fillStyle = bg;
      ell(ctx, bx, by, 5.8, 5.8);
      ctx.fill(); ctx.stroke();
      // Sizzling yellow spark fuse!
      ctx.fillStyle = '#FACC15';
      ell(ctx, bx + 2, by - 6.5, 2.2, 2.2); ctx.fill();
    } else {
      // Skeleton short sword!
      ctx.save();
      ctx.translate(S * 0.46, -S * 0.08);
      ctx.rotate(view === 'BACK' ? (-0.3 - windup * 0.8 + strike * 1.5) : (0.5 - windup * 1.0 + strike * 1.6));
      drawSwordBlade(ctx, S * 1.05, 2.6, false);
      ctx.restore();
    }

    ctx.restore();
  }

  // 12. WIZARD (法師): Hooded royal battle robe + glowing dual-hand fireballs!
  function drawWizard(ctx, st) {
    const { view, flip, walkPhase, moving, drawPull, strike, pal, nowMs } = st;
    const S = 16.2;
    ctx.save();
    ctx.scale(flip, 1);

    drawBoots(ctx, view, walkPhase, moving, S * 0.26, S * 0.68, S * 0.25, S * 0.22, '#78350F', '#451A03');

    // Hooded Wizard Coat with gold trim
    const wg = ctx.createLinearGradient(0, -S * 0.45, 0, S * 0.58);
    wg.addColorStop(0, pal.light);
    wg.addColorStop(0.4, pal.main);
    wg.addColorStop(1, pal.dark);
    ctx.fillStyle = wg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    const tw = view === 'SIDE' ? S * 0.80 : S * 1.04;
    rr(ctx, -tw * 0.5, -S * 0.42, tw, S * 0.98, 6);
    ctx.fill(); ctx.stroke();

    // Gold collar trim
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.0;
    ctx.strokeRect(-tw * 0.42, S * 0.42, tw * 0.84, 2);

    const hy = -S * 0.68;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    if (view === 'BACK') {
      // Pointed Wizard Hood from behind!
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(-S * 0.48, hy + 5);
      ctx.quadraticCurveTo(-S * 0.44, hy - S * 0.55, 0, hy - S * 0.62);
      ctx.quadraticCurveTo(S * 0.44, hy - S * 0.55, S * 0.48, hy + 5);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (view === 'FRONT') {
      ctx.fillStyle = pal.dark;
      ell(ctx, 0, hy, S * 0.46, S * 0.45); ctx.fill(); ctx.stroke();
      drawSkinHead(ctx, 0, hy + 1.5, S * 0.34, S * 0.34);
      // Dark goatee + glowing yellow-white arcane eyes!
      ctx.fillStyle = '#1E1B18';
      ell(ctx, 0, hy + 5.5, 4.5, 2.8); ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ell(ctx, -3, hy + 0.5, 1.8, 1.5); ctx.fill();
      ell(ctx, 3, hy + 0.5, 1.8, 1.5); ctx.fill();
    } else {
      ctx.fillStyle = wg;
      ell(ctx, -1, hy, S * 0.44, S * 0.43); ctx.fill(); ctx.stroke();
      drawSkinHead(ctx, 2, hy + 1.5, S * 0.30, S * 0.32);
      drawEyeSide(ctx, 4.0, hy + 0.8, 1.4, '#1E1B18');
    }

    // Blazing Fire Orbs in hands!
    const flameScale = 0.75 + 0.45 * Math.max(drawPull, strike) + Math.sin(nowMs * 0.02) * 0.12;
    const fx = view === 'SIDE' ? S * 0.56 + strike * 5 : S * 0.58;
    const fy = view === 'BACK' ? -S * 0.25 - strike * 5 : -S * 0.05 + strike * 4;
    for (const sgn of (view === 'SIDE' ? [1] : [-1, 1])) {
      const px = view === 'SIDE' ? fx : sgn * fx;
      ctx.fillStyle = '#FF6A00';
      ell(ctx, px, fy, 5.2 * flameScale, 5.2 * flameScale); ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ell(ctx, px, fy - 1, 2.8 * flameScale, 2.8 * flameScale); ctx.fill();
    }

    ctx.restore();
  }

  // 13. SPIRITS (烈焰精靈 / 閃電精靈): Bouncy elemental sprites with flame/lightning aura!
  function drawSpirit(ctx, st, isElectro) {
    const { view, flip, walkPhase, moving, nowMs } = st;
    const S = 11.5;
    const bounce = moving ? Math.abs(Math.sin(walkPhase * 1.4)) * -3.5 : Math.sin(nowMs * 0.012) * 1.5;
    ctx.save();
    ctx.scale(flip, 1);
    ctx.translate(0, bounce);

    drawBoots(ctx, view, walkPhase * 1.5, moving, 3.8, S * 0.62, 3.2, 2.6, '#334155', '#0F172A');

    const g = ctx.createRadialGradient(-2, -2, 1, 0, 0, S * 0.78);
    if (isElectro) {
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.45, '#38BDF8');
      g.addColorStop(1, '#0284C7');
    } else {
      g.addColorStop(0, '#FFFBEB');
      g.addColorStop(0.45, '#FB923C');
      g.addColorStop(1, '#DC2626');
    }
    ctx.fillStyle = g;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;

    // Flame / electric crown tufts
    ctx.beginPath();
    ctx.arc(0, 0, S * 0.62, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-5, -S * 0.45);
    ctx.lineTo(-2, -S * 0.95);
    ctx.lineTo(1, -S * 0.55);
    ctx.lineTo(4, -S * 0.88);
    ctx.lineTo(6, -S * 0.40);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    if (view !== 'BACK') {
      drawEyesFront(ctx, view === 'SIDE' ? 2.5 : 0, -0.5, 2.8, 1.25, INK, true);
      if (isElectro && view === 'FRONT') {
        // Golden lightning mustache!
        ctx.fillStyle = '#FACC15';
        rr(ctx, -4.5, 2.5, 9, 2.4, 1); ctx.fill();
      }
    }
    ctx.restore();
  }

  // 14. FLYING TROOPS (亡靈 / 重甲亡靈 / 蝙蝠 / 骷髏飛龍 / 亡靈巨人 / 飛行器)
  function drawArticulatedWings(ctx, span, wingH, flap, colTop, colBot, boneRibs = false) {
    for (const sgn of [-1, 1]) {
      ctx.save();
      ctx.translate(sgn * 5, -4);
      ctx.rotate(sgn * flap);
      const wg = ctx.createLinearGradient(0, -wingH, sgn * span, wingH);
      wg.addColorStop(0, colTop);
      wg.addColorStop(1, colBot);
      ctx.fillStyle = wg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(sgn * span * 0.55, -wingH * 1.15, sgn * span, -wingH * 0.35);
      ctx.quadraticCurveTo(sgn * span * 0.68, wingH * 0.35, sgn * span * 0.42, wingH * 0.55);
      ctx.quadraticCurveTo(sgn * span * 0.22, wingH * 0.20, 0, 3);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      if (boneRibs) {
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(sgn * span * 0.92, -wingH * 0.32);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawFlyingUnit(ctx, st, cardId) {
    const { view, flip, strike, muzzleActive, pal, nowMs, unitId } = st;
    ctx.save();
    ctx.scale(flip, 1);

    if (cardId === 'flying_machine') {
      // Wooden barrel helicopter with cannon snout & high-speed spinning top rotor!
      const S = 16.5;
      const recoil = muzzleActive > 0 ? muzzleActive * 3.5 : 0;
      ctx.translate(view === 'SIDE' ? -recoil : 0, view === 'BACK' ? recoil : (view === 'FRONT' ? -recoil : 0));

      const bg = ctx.createLinearGradient(0, -S * 0.5, 0, S * 0.5);
      bg.addColorStop(0, '#D99B66');
      bg.addColorStop(0.55, '#9A5F33');
      bg.addColorStop(1, '#5C3316');
      ctx.fillStyle = bg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ell(ctx, 0, 0, view === 'SIDE' ? S * 0.88 : S * 0.68, S * 0.56);
      ctx.fill(); ctx.stroke();

      // Team tail fins / bands
      ctx.fillStyle = pal.main;
      rr(ctx, -S * 0.52, -3, S * 1.04, 5.5, 2);
      ctx.fill(); ctx.stroke();

      // Cannon snout aimed forward!
      ctx.fillStyle = '#475569';
      if (view === 'SIDE') {
        rr(ctx, S * 0.55, -3.5, 11, 7, 2); ctx.fill(); ctx.stroke();
      } else if (view === 'FRONT') {
        ell(ctx, 0, S * 0.48, 5.5, 5.5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0F172A'; ell(ctx, 0, S * 0.48, 3.0, 3.0); ctx.fill();
      } else {
        // Brass exhaust propeller on BACK!
        rr(ctx, -3.5, -S * 0.72, 7, 6, 1.5); ctx.fill(); ctx.stroke();
      }

      // Spinning Top Helicopter Rotor Blades!
      const rot = nowMs * 0.026 + unitId;
      ctx.save();
      ctx.translate(0, -S * 0.58);
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.55)';
      ctx.lineWidth = 2.2;
      ell(ctx, 0, 0, S * 1.15, S * 0.36); ctx.stroke();
      for (let k = 0; k < 2; k++) {
        const a = rot + k * Math.PI * 0.5;
        const bx = Math.cos(a) * S * 1.12;
        const by = Math.sin(a) * S * 0.34;
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-bx, -by); ctx.lineTo(bx, by); ctx.stroke();
      }
      ctx.fillStyle = '#FACC15';
      ell(ctx, 0, 0, 3.5, 2.5); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.restore();
      return;
    }

    const isBat = cardId === 'bats';
    const isMega = cardId === 'mega_minion';
    const isDragon = cardId === 'skeleton_dragons';
    const isGiantMinion = cardId === 'minion_giant';

    const S = isGiantMinion ? 21.5 : (isMega || isDragon ? 16.2 : (isBat ? 10.5 : 13.5));
    const freq = isBat ? 0.032 : (isMega || isGiantMinion ? 0.015 : 0.024);
    const flap = Math.sin(nowMs * freq + unitId * 1.7) * 0.52;

    if (isDragon) {
      drawArticulatedWings(ctx, S * 1.45, S * 0.75, flap, '#CBD5E1', '#64748B', true);
      // Bony rib body + tail + horned dragon skull!
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ell(ctx, 0, 2, S * 0.45, S * 0.55); ctx.fill(); ctx.stroke();
      // Segmented bony tail
      if (view === 'BACK') {
        rr(ctx, -2.5, S * 0.42, 5, 9, 2); ctx.fill(); ctx.stroke();
      }
      drawSkullHead(ctx, view, view === 'SIDE' ? S * 0.35 : 0, -S * 0.45, S * 0.42);
      // Team collar crest + fire breath glow on attack!
      ctx.fillStyle = pal.main;
      ell(ctx, 0, -S * 0.12, 5.5, 2.8); ctx.fill(); ctx.stroke();
      if (strike > 0.2) {
        ctx.fillStyle = '#FF7B00';
        ell(ctx, view === 'SIDE' ? S * 0.85 : 0, view === 'BACK' ? -S * 0.92 : S * 0.15, 5, 5); ctx.fill();
      }
      ctx.restore();
      return;
    }

    // Bat / Minion / Mega Minion / Minion Giant
    const wingTop = isBat ? '#A855F7' : (isMega ? '#64748B' : '#38BDF8');
    const wingBot = isBat ? '#581C87' : (isMega ? '#1E293B' : '#1D4ED8');
    drawArticulatedWings(ctx, S * 1.38, S * 0.72, flap, wingTop, wingBot, false);

    // Body
    const mg = ctx.createRadialGradient(-2, -2, 1, 0, 0, S * 0.75);
    if (isBat) {
      mg.addColorStop(0, '#C084FC'); mg.addColorStop(1, '#4C1D95');
    } else if (isMega) {
      mg.addColorStop(0, '#CBD5E1'); mg.addColorStop(0.6, '#475569'); mg.addColorStop(1, '#0F172A');
    } else {
      mg.addColorStop(0, '#7DD3FC'); mg.addColorStop(0.65, '#0284C7'); mg.addColorStop(1, '#1E3A8A');
    }
    ctx.fillStyle = mg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ell(ctx, 0, 2, S * 0.54, S * 0.56);
    ctx.fill(); ctx.stroke();

    // Team shoulder armor / sash
    ctx.fillStyle = pal.main;
    rr(ctx, -S * 0.45, 0, S * 0.90, 4.2, 2);
    ctx.fill(); ctx.stroke();

    // Head + Horns + Glowing Yellow/Pink Gargoyle Eyes!
    const hy = -S * 0.46;
    ctx.fillStyle = mg;
    ell(ctx, 0, hy, S * 0.44, S * 0.40);
    ctx.fill(); ctx.stroke();

    // Curved gargoyle horns / bat ears
    ctx.fillStyle = isBat ? '#7E22CE' : '#FACC15';
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sgn * S * 0.25, hy - 3);
      ctx.lineTo(sgn * S * 0.55, hy - S * 0.55);
      ctx.lineTo(sgn * S * 0.12, hy - S * 0.35);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    if (view !== 'BACK') {
      ctx.fillStyle = isMega ? '#38BDF8' : '#FEF08A';
      if (view === 'FRONT') {
        ell(ctx, -3.2, hy + 0.5, 2.0, 1.8); ctx.fill();
        ell(ctx, 3.2, hy + 0.5, 2.0, 1.8); ctx.fill();
      } else {
        ell(ctx, 3.5, hy + 0.5, 2.0, 1.8); ctx.fill();
      }
    }

    // Claw swipe on attack!
    if (strike > 0.15) {
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(view === 'SIDE' ? S * 0.5 : 0, view === 'BACK' ? -S * 0.65 : S * 0.45, S * 0.45, -0.7, 0.7);
      ctx.stroke();
    }

    ctx.restore();
  }

  // =========================================================================
  // ARENA 6 & ARENA 7 NEW 2.5D CHARACTER MODELS (13 NEW CHARACTERS)
  // =========================================================================

  // 15. GUARDS (骷髏守衛): Steel barbute helmet + team plume, wood-iron kite shield (breaks!), long spear!
  function drawGuards(ctx, st) {
    const { view, flip, walkPhase, moving, windup, strike, hasShield, pal } = st;
    const S = 13.8;
    ctx.save();
    ctx.scale(flip, 1);

    drawBoots(ctx, view, walkPhase, moving, S * 0.24, S * 0.66, S * 0.22, S * 0.19, '#CBD5E1', '#64748B');

    // Bony ribcage + steel collar
    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    rr(ctx, -3.8, -S * 0.42, 7.6, S * 0.76, 2.5);
    ctx.fill(); ctx.stroke();

    // Long Spear thrust!
    const thrust = strike * 7 - windup * 3;
    ctx.save();
    ctx.translate(view === 'SIDE' ? S * 0.35 : S * 0.48, -S * 0.06);
    ctx.rotate(view === 'BACK' ? -0.05 : (view === 'SIDE' ? Math.PI * 0.5 : Math.PI * 0.92));
    ctx.translate(0, -thrust);
    ctx.fillStyle = '#92400E';
    rr(ctx, -1.4, -S * 1.15, 2.8, S * 1.65, 1); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FACC15';
    rr(ctx, -2.5, -S * 1.18, 5, 3, 1); ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(0, -S * 1.62); ctx.lineTo(-3.2, -S * 1.16); ctx.lineTo(3.2, -S * 1.16); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // Skull + Dark-Steel Barbute Helmet + Team Plume
    const hy = -S * 0.68;
    drawSkullHead(ctx, view, 0, hy + 1, S * 0.38);
    const hg = ctx.createLinearGradient(-6, hy - 6, 6, hy + 4);
    hg.addColorStop(0, '#94A3B8'); hg.addColorStop(0.5, '#475569'); hg.addColorStop(1, '#1E293B');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(0, hy, S * 0.44, Math.PI * 0.95, Math.PI * 0.05);
    if (view === 'BACK') ctx.arc(0, hy, S * 0.44, 0, Math.PI);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = pal.plume;
    ell(ctx, 0, hy - S * 0.48, 3.0, 4.6); ctx.fill(); ctx.stroke();

    // Heavy Wood & Iron Kite Shield (ONLY visible while shieldHp > 0!)
    if (hasShield) {
      const shX = view === 'SIDE' ? S * 0.25 : (view === 'BACK' ? -S * 0.46 : -S * 0.44);
      const shY = S * 0.02;
      ctx.save();
      ctx.translate(shX, shY);
      ctx.fillStyle = '#78350F';
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-5.5, -7); ctx.lineTo(5.5, -7); ctx.lineTo(4.5, 4); ctx.lineTo(0, 8.5); ctx.lineTo(-4.5, 4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ell(ctx, 0, -1, 2.2, 2.8); ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // 16. BABY DRAGON (飛龍寶寶): Plump emerald-green dragon, flapping wings, blue horns, fiery breath!
  function drawBabyDragon(ctx, st) {
    const { view, flip, strike, drawPull, nowMs, unitId } = st;
    const S = 16.5;
    const flap = Math.sin(nowMs * 0.025 + unitId * 1.5) * 0.50;
    ctx.save();
    ctx.scale(flip, 1);

    drawArticulatedWings(ctx, S * 1.28, S * 0.68, flap, '#34D399', '#059669', false);

    // Chubby emerald-green dragon belly & tail
    const bg = ctx.createRadialGradient(-2, -2, 2, 0, 2, S * 0.72);
    bg.addColorStop(0, '#86EFAC');
    bg.addColorStop(0.55, '#22C55E');
    bg.addColorStop(1, '#15803D');
    ctx.fillStyle = bg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;

    if (view === 'BACK') {
      // Cute curled dragon tail pointing south!
      ctx.beginPath();
      ctx.moveTo(-4, S * 0.35);
      ctx.quadraticCurveTo(0, S * 0.95, 5, S * 0.72);
      ctx.quadraticCurveTo(3, S * 0.42, 4, S * 0.35);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ell(ctx, 0, 3, S * 0.52, S * 0.54);
    ctx.fill(); ctx.stroke();

    if (view === 'FRONT') {
      ctx.fillStyle = '#BBF7D0';
      ell(ctx, 0, 5, S * 0.32, S * 0.34); ctx.fill();
    }

    // Dragon Head + Sky-Blue Horns + Fireball Breath Glow!
    const hy = -S * 0.44;
    ctx.fillStyle = bg;
    ell(ctx, view === 'SIDE' ? 2.5 : 0, hy, S * 0.46, S * 0.42);
    ctx.fill(); ctx.stroke();

    // Sky-blue horns
    ctx.fillStyle = '#38BDF8';
    for (const sgn of (view === 'SIDE' ? [-1] : [-1, 1])) {
      ctx.beginPath();
      ctx.moveTo(sgn * 4, hy - 4);
      ctx.lineTo(sgn * 9, hy - 11);
      ctx.lineTo(sgn * 1.5, hy - 6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    if (view !== 'BACK') {
      const sx = view === 'SIDE' ? 6.5 : 0;
      // Snout + open glowing fire maw when attacking!
      if (strike > 0.1 || drawPull > 0.45) {
        ctx.fillStyle = '#EA580C';
        ell(ctx, sx, hy + 4.5, 5.2, 3.8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FEF08A';
        ell(ctx, sx, hy + 4.5, 3.0, 2.2); ctx.fill();
      } else {
        // Cute blue tongue / nostrils
        ctx.fillStyle = '#38BDF8';
        ell(ctx, sx, hy + 5.2, 2.6, 1.8); ctx.fill();
      }
      if (view === 'FRONT') drawEyesFront(ctx, 0, hy - 1, 3.6, 1.5, '#14532D', false);
      else drawEyeSide(ctx, 4.5, hy - 1, 1.5, '#14532D');
    } else {
      // Back ridge spikes
      ctx.fillStyle = '#38BDF8';
      ell(ctx, 0, hy + 4, 2.2, 3.5); ctx.fill();
      ell(ctx, 0, 2, 2.2, 3.5); ctx.fill();
    }

    ctx.restore();
  }

  // 17. WITCH (女巫): Mystic purple-magenta hooded gown, glowing pink eyes, horned ram-skull staff + necromancy aura!
  function drawWitch(ctx, st) {
    const { view, flip, walkPhase, moving, drawPull, strike, summonActive, pal, nowMs } = st;
    const S = 16.2;
    ctx.save();
    ctx.scale(flip, 1);

    // Necromantic purple ground swirl during skeleton summon!
    if (summonActive > 0.05) {
      ctx.strokeStyle = `rgba(232, 121, 249, ${(summonActive * 0.9).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ell(ctx, 0, S * 0.55, S * (0.85 + (1 - summonActive) * 0.5), S * 0.42);
      ctx.stroke();
    }

    // Flared purple-magenta Witch skirt (floats smoothly!)
    const sway = moving ? Math.sin(walkPhase) * 2.4 : Math.sin(nowMs * 0.004) * 1.2;
    const rg = ctx.createLinearGradient(0, -S * 0.4, 0, S * 0.72);
    rg.addColorStop(0, '#A855F7');
    rg.addColorStop(0.55, '#7E22CE');
    rg.addColorStop(1, '#4C1D95');
    ctx.fillStyle = rg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-S * 0.36, -S * 0.38);
    ctx.lineTo(S * 0.36, -S * 0.38);
    ctx.lineTo(S * 0.56 + sway, S * 0.68);
    ctx.lineTo(0 + sway * 0.8, S * 0.56);
    ctx.lineTo(-S * 0.56 + sway, S * 0.68);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Team shoulder sash & gold clasp
    ctx.fillStyle = pal.main;
    rr(ctx, -S * 0.38, -S * 0.36, S * 0.76, 4.8, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ell(ctx, -S * 0.25, -S * 0.32, 3.2, 2.5); ctx.fill(); ctx.stroke();

    // Horned Ram-Skull Staff! (Raised high when summoning or glowing magenta when casting!)
    const staffLift = summonActive > 0 ? -summonActive * 7 : -strike * 3;
    ctx.save();
    ctx.translate(view === 'SIDE' ? S * 0.42 : S * 0.56, -S * 0.05 + staffLift);
    ctx.rotate(view === 'SIDE' ? 0.22 : 0.12);
    ctx.fillStyle = '#78350F';
    rr(ctx, -1.6, -S * 0.85, 3.2, S * 1.45, 1.2); ctx.fill(); ctx.stroke();
    // Ram Skull ornament on top
    ctx.fillStyle = '#F8FAFC';
    ell(ctx, 0, -S * 0.92, 4.6, 4.2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#D97706'; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(-4.5, -S * 0.92, 3.0, Math.PI * 0.6, Math.PI * 1.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4.5, -S * 0.92, 3.0, -Math.PI * 0.8, Math.PI * 0.4);
    ctx.stroke();
    if (strike > 0.1 || drawPull > 0.35 || summonActive > 0.05) {
      ctx.fillStyle = 'rgba(244, 114, 182, 0.85)';
      ell(ctx, 0, -S * 0.96, 6.5, 6.5); ctx.fill();
    }
    ctx.restore();

    // Angular Purple Witch Cowl + Glowing Pink Arcane Eyes!
    const hy = -S * 0.68;
    ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
    ctx.fillStyle = rg;
    rr(ctx, -S * 0.44, hy - S * 0.42, S * 0.88, S * 0.82, 5);
    ctx.fill(); ctx.stroke();

    if (view !== 'BACK') {
      drawSkinHead(ctx, view === 'SIDE' ? 2 : 0, hy + 1.5, S * 0.32, S * 0.32);
      // Glowing hot-pink eyes!
      ctx.fillStyle = '#F472B6';
      if (view === 'FRONT') {
        ell(ctx, -2.8, hy + 1, 2.1, 1.5); ctx.fill();
        ell(ctx, 2.8, hy + 1, 2.1, 1.5); ctx.fill();
      } else {
        ell(ctx, 3.8, hy + 1, 2.1, 1.5); ctx.fill();
      }
    }

    ctx.restore();
  }

  // 18. P.E.K.K.A (皮卡超人): Massive obsidian-indigo samurai robot, twin magenta horns & shoulder spikes, colossal greatsword!
  function drawPekka(ctx, st) {
    const { view, flip, walkPhase, moving, windup, strike, pal } = st;
    const S = 22.5;
    ctx.save();
    ctx.scale(flip, 1);

    drawBoots(ctx, view, walkPhase, moving, S * 0.36, S * 0.68, S * 0.34, S * 0.25, '#312E81', '#0F172A');

    // Colossal dark-indigo & obsidian samurai armor plates
    const ag = ctx.createLinearGradient(-S * 0.65, -S * 0.5, S * 0.65, S * 0.5);
    ag.addColorStop(0, '#4F46E5');
    ag.addColorStop(0.35, '#312E81');
    ag.addColorStop(1, '#0F172A');
    ctx.fillStyle = ag;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    const tw = view === 'SIDE' ? S * 1.02 : S * 1.32;
    rr(ctx, -tw * 0.5, -S * 0.48, tw, S * 0.98, 8);
    ctx.fill(); ctx.stroke();

    // Team belt core & glowing magenta-pink back crystal!
    ctx.fillStyle = pal.main;
    rr(ctx, -tw * 0.46, S * 0.14, tw * 0.92, 5.5, 2); ctx.fill(); ctx.stroke();
    if (view === 'BACK') {
      ctx.fillStyle = '#F472B6';
      rr(ctx, -3.8, -S * 0.34, 7.6, S * 0.44, 3); ctx.fill(); ctx.stroke();
    }

    // Spiked Pauldrons with Magenta Crystal Spikes!
    if (view !== 'SIDE') {
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = '#1E1B4B';
        ell(ctx, sgn * tw * 0.54, -S * 0.28, 7.5, 6.2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#EC4899';
        ctx.beginPath();
        ctx.moveTo(sgn * tw * 0.50, -S * 0.38);
        ctx.lineTo(sgn * tw * 0.78, -S * 0.68);
        ctx.lineTo(sgn * tw * 0.64, -S * 0.22);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    }

    // Colossal Samurai Greatsword (raises high overhead, cleaves with magenta energy!)
    const swAng = view === 'BACK'
      ? (-0.25 - windup * 1.05 + strike * 1.75)
      : (0.42 - windup * 1.40 + strike * 2.05);
    ctx.save();
    ctx.translate(view === 'SIDE' ? S * 0.35 : S * 0.68, -S * 0.10 - windup * 6 + strike * 5);
    ctx.rotate(swAng);
    drawSwordBlade(ctx, S * 1.62, 5.4, false);
    ctx.restore();

    // Horned Fortress Helmet + Glowing Hot-Pink Eyes!
    const hy = -S * 0.68;
    ctx.fillStyle = '#EC4899';
    for (const sgn of (view === 'SIDE' ? [-1] : [-1, 1])) {
      ctx.beginPath();
      ctx.moveTo(sgn * S * 0.30, hy - 3);
      ctx.quadraticCurveTo(sgn * S * 0.86, hy - S * 0.32, sgn * S * 0.76, hy - S * 0.82);
      ctx.quadraticCurveTo(sgn * S * 0.48, hy - S * 0.44, sgn * S * 0.16, hy - S * 0.28);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = ag;
    rr(ctx, -S * 0.44, hy - S * 0.36, S * 0.88, S * 0.72, 6);
    ctx.fill(); ctx.stroke();

    if (view === 'FRONT') {
      // Dark nose slit + twin glowing hot-pink eyes!
      ctx.fillStyle = '#090D16';
      rr(ctx, -1.5, hy - 1, 3, 8, 1); ctx.fill();
      ctx.fillStyle = '#F472B6';
      ell(ctx, -4.6, hy - 2, 2.8, 1.9); ctx.fill();
      ell(ctx, 4.6, hy - 2, 2.8, 1.9); ctx.fill();
    } else if (view === 'SIDE') {
      ctx.fillStyle = '#F472B6';
      ell(ctx, 5.5, hy - 2, 2.8, 1.9); ctx.fill();
    }

    ctx.restore();
  }

  // 19. ROYAL RECRUITS (皇家衛隊): Wooden bucket helmet + plume, steel breastplate, plank shield (breaks!), long pike!
  function drawRoyalRecruit(ctx, st) {
    const { view, flip, walkPhase, moving, windup, strike, hasShield, pal } = st;
    const S = 15.6;
    ctx.save();
    ctx.scale(flip, 1);

    drawBoots(ctx, view, walkPhase, moving, S * 0.26, S * 0.66, S * 0.25, S * 0.22, '#78350F', '#3B1806');

    // Steel breastplate over team tunic & chainmail skirt
    ctx.fillStyle = '#94A3B8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    const tw = view === 'SIDE' ? S * 0.80 : S * 0.98;
    rr(ctx, -tw * 0.5, -S * 0.42, tw, S * 0.88, 5);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = pal.main;
    rr(ctx, -tw * 0.52, S * 0.14, tw * 1.04, 4.5, 1.5); ctx.fill(); ctx.stroke();

    // Long Pike Spear thrust
    const thrust = strike * 7.5 - windup * 3;
    ctx.save();
    ctx.translate(view === 'SIDE' ? S * 0.34 : S * 0.52, -S * 0.05);
    ctx.rotate(view === 'BACK' ? -0.05 : (view === 'SIDE' ? Math.PI * 0.5 : Math.PI * 0.94));
    ctx.translate(0, -thrust);
    ctx.fillStyle = '#92400E';
    rr(ctx, -1.6, -S * 1.18, 3.2, S * 1.70, 1); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(0, -S * 1.65); ctx.lineTo(-3.6, -S * 1.16); ctx.lineTo(3.6, -S * 1.16); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // Iconic Wooden Bucket Helmet with Iron Bands & Team Plume!
    const hy = -S * 0.66;
    const wg = ctx.createLinearGradient(-7, hy, 7, hy);
    wg.addColorStop(0, '#D99B66'); wg.addColorStop(0.5, '#B4693E'); wg.addColorStop(1, '#7C431E');
    ctx.fillStyle = wg;
    rr(ctx, -S * 0.42, hy - S * 0.42, S * 0.84, S * 0.80, 3);
    ctx.fill(); ctx.stroke();
    // Iron bucket hoops
    ctx.fillStyle = '#64748B';
    rr(ctx, -S * 0.44, hy - S * 0.38, S * 0.88, 3.2, 1); ctx.fill(); ctx.stroke();
    rr(ctx, -S * 0.44, hy + S * 0.22, S * 0.88, 3.2, 1); ctx.fill(); ctx.stroke();
    if (view !== 'BACK') {
      // Eye slit + poking nose!
      ctx.fillStyle = '#0F172A';
      rr(ctx, view === 'SIDE' ? 1 : -4.5, hy - 2.2, view === 'SIDE' ? 5.5 : 9, 2.4, 1); ctx.fill();
      ctx.fillStyle = '#F2B88B';
      ell(ctx, view === 'SIDE' ? 6.8 : 0, hy + 1.5, 2.6, 2.0); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = pal.plume;
    ell(ctx, 0, hy - S * 0.54, 3.6, 5.2); ctx.fill(); ctx.stroke();

    // Rectangular Wooden Plank Shield (ONLY visible while shieldHp > 0!)
    if (hasShield) {
      const shX = view === 'SIDE' ? S * 0.26 : -S * 0.48;
      ctx.save();
      ctx.translate(shX, S * 0.04);
      ctx.fillStyle = '#9A5F33';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.2;
      rr(ctx, -6, -8.5, 12, 17, 2.5);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // 20. ROYAL GIANT (皇家巨人): Blond bearded crowned giant carrying massive black hand-cannon + recoil!
  function drawRoyalGiant(ctx, st) {
    const { view, flip, walkPhase, moving, strike, muzzleActive, pal } = st;
    const S = 22.0;
    const recoil = muzzleActive > 0 ? muzzleActive : (strike > 0.35 ? strike * 0.8 : 0);
    const rx = view === 'SIDE' ? -recoil * 4.5 : 0;
    const ry = view === 'BACK' ? recoil * 4.2 : (view === 'FRONT' ? -recoil * 4.2 : 0);

    ctx.save();
    ctx.scale(flip, 1);
    drawBoots(ctx, view, walkPhase, moving, S * 0.36, S * 0.68, S * 0.34, S * 0.25, '#475569', '#1E293B');
    ctx.translate(rx, ry);

    // Dark-navy & chainmail armored tunic
    const tg = ctx.createLinearGradient(0, -S * 0.55, 0, S * 0.48);
    tg.addColorStop(0, '#334155');
    tg.addColorStop(0.6, '#1E293B');
    tg.addColorStop(1, '#0F172A');
    ctx.fillStyle = tg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    const tw = view === 'SIDE' ? S * 0.98 : S * 1.26;
    rr(ctx, -tw * 0.5, -S * 0.50, tw, S * 0.98, 8);
    ctx.fill(); ctx.stroke();

    // Team shoulder trim & gold belt buckle
    ctx.fillStyle = pal.main;
    rr(ctx, -tw * 0.52, S * 0.16, tw * 1.04, 5.5, 2); ctx.fill(); ctx.stroke();
    if (view === 'BACK') {
      drawFlowingCape(ctx, pal, S * 1.15, -S * 0.42, S * 0.48, moving ? Math.sin(walkPhase) * 2 : 0, true);
    }

    // Massive Black Cast-Iron Hand-Cannon on Right Arm!
    const drawHandCannon = () => {
      ctx.save();
      const cx = view === 'SIDE' ? S * 0.28 : S * 0.64;
      const cy = -S * 0.04;
      const rot = view === 'BACK' ? -Math.PI * 0.5 : (view === 'FRONT' ? Math.PI * 0.5 : 0);
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      const cg = ctx.createLinearGradient(0, -6, 0, 6);
      cg.addColorStop(0, '#94A3B8'); cg.addColorStop(0.45, '#334155'); cg.addColorStop(1, '#0F172A');
      ctx.fillStyle = cg;
      rr(ctx, -6, -5.8, 22, 11.6, 3.5);
      ctx.fill(); ctx.stroke();
      // Gold band & flared muzzle
      ctx.fillStyle = '#FACC15';
      rr(ctx, 2, -6.2, 4, 12.4, 1); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1E293B';
      rr(ctx, 13, -7, 4.5, 14, 1.5); ctx.fill(); ctx.stroke();
      if (recoil > 0.15) {
        ctx.fillStyle = '#FF7B00';
        ell(ctx, 23, 0, 8 * recoil, 5.5 * recoil); ctx.fill();
        ctx.fillStyle = '#FFFBEB';
        ell(ctx, 20, 0, 4.5 * recoil, 3 * recoil); ctx.fill();
      }
      ctx.restore();
    };

    if (view === 'BACK') drawHandCannon();

    // Head: Golden Blond Beard & Mustache + Small Golden Crown!
    const hy = -S * 0.68;
    if (view === 'BACK') {
      ctx.fillStyle = '#FACC15';
      ell(ctx, 0, hy, S * 0.43, S * 0.40); ctx.fill(); ctx.stroke();
    } else if (view === 'FRONT') {
      drawSkinHead(ctx, 0, hy, S * 0.41, S * 0.39);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, hy + 2, S * 0.42, 0.08, Math.PI - 0.08);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawEyesFront(ctx, 0, hy - 1.5, 3.8, 1.5, '#CA8A04', true);
    } else {
      drawSkinHead(ctx, 1, hy, S * 0.39, S * 0.38);
      ctx.fillStyle = '#FACC15';
      ell(ctx, 4.2, hy + 5.2, 6.2, 4.2, 0.2); ctx.fill(); ctx.stroke();
      drawEyeSide(ctx, 4.0, hy - 1.5, 1.5, '#CA8A04');
    }
    // Small Tilted Gold Crown!
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.moveTo(-5.5, hy - S * 0.32);
    ctx.lineTo(-6.5, hy - S * 0.56);
    ctx.lineTo(-2, hy - S * 0.42);
    ctx.lineTo(0, hy - S * 0.60);
    ctx.lineTo(2, hy - S * 0.42);
    ctx.lineTo(6.5, hy - S * 0.56);
    ctx.lineTo(5.5, hy - S * 0.32);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    if (view !== 'BACK') drawHandCannon();
    ctx.restore();
  }

  // 21. ROYAL HOGS (皇家野豬): Fast pink hog wearing slotted dark-steel knight helmet & team plume!
  function drawRoyalHog(ctx, st) {
    const { view, flip, walkPhase, moving, strike, pal } = st;
    const S = 13.6;
    const gallop = moving ? Math.sin(walkPhase * 1.35) : 0;
    ctx.save();
    ctx.scale(flip, 1);

    drawBoots(ctx, view, walkPhase * 1.4, moving, S * 0.30, S * 0.64, S * 0.22, S * 0.20, '#9D174D', '#500724');

    const pg = ctx.createRadialGradient(-2, 0, 1, 0, 2, S * 0.68);
    pg.addColorStop(0, '#FBCFE8');
    pg.addColorStop(0.6, '#F472B6');
    pg.addColorStop(1, '#DB2777');
    ctx.fillStyle = pg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;

    const headBump = strike * 3.5;
    if (view === 'SIDE') {
      ell(ctx, headBump * 0.5, 2 - Math.abs(gallop) * 1.8, S * 0.68, S * 0.46);
      ctx.fill(); ctx.stroke();
      // Slotted steel helmet on front of head (+X)
      ctx.fillStyle = '#475569';
      ell(ctx, S * 0.42 + headBump, -3, S * 0.42, S * 0.38); ctx.fill(); ctx.stroke();
      // Pink snout & white tusk poking out!
      ctx.fillStyle = '#F9A8D4';
      ell(ctx, S * 0.78 + headBump, 1, 4.0, 3.2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFBEB';
      ell(ctx, S * 0.72 + headBump, 3.5, 3.5, 1.6, -0.4); ctx.fill(); ctx.stroke();
    } else if (view === 'FRONT') {
      ell(ctx, 0, 2, S * 0.56, S * 0.50); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.beginPath(); ctx.arc(0, -1, S * 0.48, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFBEB';
      ell(ctx, -5.5, 4.5, 2.8, 1.6, 0.4); ctx.fill(); ctx.stroke();
      ell(ctx, 5.5, 4.5, 2.8, 1.6, -0.4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F9A8D4';
      ell(ctx, 0, 4.5, 4.8, 3.4); ctx.fill(); ctx.stroke();
    } else {
      // BACK view: curly pink tail + back of steel helmet!
      ell(ctx, 0, 2, S * 0.55, S * 0.50); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#475569';
      ell(ctx, 0, -S * 0.34, S * 0.46, S * 0.34); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = pal.plume;
    ell(ctx, 0, -S * 0.64, 3.2, 4.6); ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  // 22. PRINCE & DARK PRINCE (王子 / 黑暗王子): Armored warhorse + Golden Lance Prince OR Shielded Spiked-Mace Dark Prince!
  function drawMountedPrince(ctx, st, isDark) {
    const { view, flip, walkPhase, moving, windup, strike, charging, hasShield, pal } = st;
    const S = 18.8;
    const gallop = moving ? Math.sin(walkPhase * 1.3) : 0;
    ctx.save();
    ctx.scale(flip, 1);

    // 1. WARHORSE MOUNT (Chestnut brown steed with blond mane & team barding!)
    drawBoots(ctx, view, walkPhase * 1.35, moving, S * 0.32, S * 0.74, S * 0.23, S * 0.21, '#451A03', '#1C0A00');
    const hg = ctx.createRadialGradient(-2, S * 0.24, 2, 0, S * 0.28, S * 0.72);
    hg.addColorStop(0, isDark ? '#78350F' : '#B45309');
    hg.addColorStop(1, isDark ? '#3B1806' : '#6B2F08');
    ctx.fillStyle = hg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;

    if (view === 'SIDE') {
      ell(ctx, 0, S * 0.28 - Math.abs(gallop) * 2, S * 0.72, S * 0.40); ctx.fill(); ctx.stroke();
      // Horse neck & head (+X) + blond forelock
      ell(ctx, S * 0.58, S * 0.08, S * 0.30, S * 0.26, 0.3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FDE047';
      ell(ctx, S * 0.56, -S * 0.08, 4.5, 2.8); ctx.fill(); ctx.stroke();
    } else {
      ell(ctx, 0, S * 0.28, S * 0.54, S * 0.44); ctx.fill(); ctx.stroke();
      if (view === 'FRONT') {
        ell(ctx, 0, S * 0.32, S * 0.28, S * 0.32); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FDE047';
        ell(ctx, 0, S * 0.08, 4.5, 3.0); ctx.fill(); ctx.stroke();
      } else {
        // Horse tail from behind
        ctx.fillStyle = '#FDE047';
        ell(ctx, 0, S * 0.54, 3.6, 6.2); ctx.fill(); ctx.stroke();
      }
    }

    // 2. KNIGHT RIDER (Golden Plate Prince vs Dark-Iron Bucket-Helm Dark Prince)
    const bob = Math.abs(gallop) * -2.5;
    ctx.save();
    ctx.translate(0, bob);

    const ag = ctx.createLinearGradient(-8, -S * 0.55, 8, 0);
    if (isDark) {
      ag.addColorStop(0, '#94A3B8'); ag.addColorStop(0.5, '#334155'); ag.addColorStop(1, '#0F172A');
    } else {
      ag.addColorStop(0, '#FEF08A'); ag.addColorStop(0.5, '#EAB308'); ag.addColorStop(1, '#A16207');
    }
    ctx.fillStyle = ag;
    const rtw = view === 'SIDE' ? S * 0.64 : S * 0.82;
    rr(ctx, -rtw * 0.5, -S * 0.52, rtw, S * 0.58, 5);
    ctx.fill(); ctx.stroke();

    if (view === 'BACK') {
      drawFlowingCape(ctx, pal, S * 0.92, -S * 0.46, S * 0.18, gallop * 2, true);
    }

    // Weapon: Prince's Striped Jousting Lance OR Dark Prince's Spiked Heavy Mace + Shield!
    if (!isDark) {
      // Iconic Blue/Red-and-White Striped Jousting Lance!
      ctx.save();
      const lanceX = view === 'SIDE' ? S * 0.28 : S * 0.48;
      const lanceY = -S * 0.22;
      const lanceRot = charging
        ? (view === 'BACK' ? 0 : (view === 'FRONT' ? Math.PI : Math.PI * 0.5))
        : (view === 'BACK' ? (-0.15 + strike * 0.25) : (view === 'SIDE' ? (0.45 + strike * 0.95) : (2.7 - strike * 0.35)));
      ctx.translate(lanceX, lanceY);
      ctx.rotate(lanceRot);
      // Striped conical lance pointing UP (-Y in local space)
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(-4.2, 2); ctx.lineTo(0, -S * 1.65); ctx.lineTo(4.2, 2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Diagonal team stripes along lance!
      ctx.fillStyle = pal.main;
      for (const ly of [-6, -15, -24]) {
        const w = (1 - Math.abs(ly) / (S * 1.7)) * 3.8;
        rr(ctx, -w, ly, w * 2, 3.6, 1); ctx.fill();
      }
      // Hand guard bell
      ctx.fillStyle = pal.light;
      ell(ctx, 0, 2, 5.2, 3.0); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else {
      // Dark Prince Spiked Heavy Iron Mace!
      ctx.save();
      ctx.translate(view === 'SIDE' ? S * 0.28 : S * 0.48, -S * 0.26);
      ctx.rotate(view === 'BACK' ? (-0.3 - windup * 0.8 + strike * 1.5) : (0.5 - windup * 1.1 + strike * 1.8));
      ctx.fillStyle = '#475569';
      rr(ctx, -1.8, -S * 0.85, 3.6, S * 0.95, 1.2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#94A3B8';
      ell(ctx, 0, -S * 0.96, 6.2, 6.2); ctx.fill(); ctx.stroke();
      // Steel spikes on mace head
      ctx.fillStyle = '#FFFFFF';
      for (const [sx, sy] of [[-6.5, -S * 0.96], [6.5, -S * 0.96], [0, -S * 0.96 - 6.5]]) {
        ell(ctx, sx, sy, 1.8, 1.8); ctx.fill();
      }
      ctx.restore();

      // Dark Prince Shield (disappears when broken!)
      if (hasShield) {
        ctx.save();
        ctx.translate(view === 'SIDE' ? S * 0.16 : -S * 0.48, -S * 0.20);
        ctx.fillStyle = '#78350F';
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 2.2;
        rr(ctx, -5.5, -7, 11, 14, 3); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }

    // Rider Helmet & Plume
    const hy = -S * 0.78;
    if (isDark) {
      ctx.fillStyle = ag;
      rr(ctx, -S * 0.36, hy - S * 0.36, S * 0.72, S * 0.70, 3);
      ctx.fill(); ctx.stroke();
      if (view !== 'BACK') {
        ctx.fillStyle = '#0F172A';
        rr(ctx, view === 'SIDE' ? 1 : -4.2, hy - 1.5, view === 'SIDE' ? 5 : 8.4, 2.4, 1); ctx.fill();
      }
    } else {
      if (view !== 'BACK') drawSkinHead(ctx, view === 'SIDE' ? 1.2 : 0, hy + 1, S * 0.33, S * 0.33);
      if (view === 'FRONT') {
        // Royal mustache & goatee
        ctx.fillStyle = '#271911';
        rr(ctx, -4.5, hy + 3, 9, 2.2, 1); ctx.fill();
        drawEyesFront(ctx, 0, hy + 0.5, 2.8, 1.25, '#271911', true);
      }
      ctx.fillStyle = ag;
      ctx.beginPath();
      if (view === 'BACK') ctx.ellipse(0, hy, S * 0.38, S * 0.36, 0, 0, Math.PI * 2);
      else ctx.arc(0, hy - 1, S * 0.38, Math.PI, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = pal.plume;
    ell(ctx, 0, hy - S * 0.48, 3.6, 5.2); ctx.fill(); ctx.stroke();

    // Charge Wind-Stream Lines!
    if (charging) {
      ctx.strokeStyle = 'rgba(255, 250, 220, 0.85)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, -S * 0.1, S * 1.05, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();
  }

  // 23. BALLOON (氣球兵): Grand team-colored patchwork hot-air balloon + burner flame + wicker basket + Skeleton Bomber!
  function drawBalloon(ctx, st) {
    const { view, flip, strike, pal, nowMs, unitId } = st;
    const S = 22.0;
    const sway = Math.sin(nowMs * 0.004 + unitId) * 0.04;
    ctx.save();
    ctx.scale(flip, 1);
    ctx.rotate(sway);

    // 1. Wicker Basket & Sandbags at bottom
    ctx.fillStyle = '#92400E';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    rr(ctx, -S * 0.32, S * 0.24, S * 0.64, S * 0.44, 3.5);
    ctx.fill(); ctx.stroke();
    // Sandbags hanging on basket corners
    ctx.fillStyle = '#B47B48';
    ell(ctx, -S * 0.34, S * 0.48, 3.2, 4.2); ctx.fill(); ctx.stroke();
    ell(ctx, S * 0.34, S * 0.48, 3.2, 4.2); ctx.fill(); ctx.stroke();

    // Aviator Skeleton Pilot inside basket holding black iron bomb!
    drawSkullHead(ctx, view, 0, S * 0.14, 5.2);
    ctx.fillStyle = pal.main;
    ctx.beginPath(); ctx.arc(0, S * 0.13, 5.4, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (strike < 0.5) {
      ctx.fillStyle = '#1E293B';
      ell(ctx, S * 0.24, S * 0.28 + strike * 6, 4.5, 4.5); ctx.fill(); ctx.stroke();
    }

    // Rigging ropes connecting basket to balloon envelope
    ctx.strokeStyle = '#D99B66';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-S * 0.28, S * 0.24); ctx.lineTo(-S * 0.52, -S * 0.28);
    ctx.moveTo(S * 0.28, S * 0.24); ctx.lineTo(S * 0.52, -S * 0.28);
    ctx.stroke();

    // Glowing Burner Flame under envelope mouth!
    const fl = 0.88 + Math.sin(nowMs * 0.025) * 0.15;
    ctx.fillStyle = '#FF7B00';
    ell(ctx, 0, -S * 0.08, 4.8 * fl, 6.2 * fl); ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ell(ctx, 0, -S * 0.08, 2.5 * fl, 3.6 * fl); ctx.fill();

    // 2. Large Patchwork Hot-Air Balloon Envelope!
    const eg = ctx.createRadialGradient(-S * 0.28, -S * 0.95, 3, 0, -S * 0.72, S * 0.95);
    eg.addColorStop(0, pal.light);
    eg.addColorStop(0.55, pal.main);
    eg.addColorStop(1, pal.dark);
    ctx.fillStyle = eg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ell(ctx, 0, -S * 0.76, S * 0.80, S * 0.78);
    ctx.fill(); ctx.stroke();

    // Rope netting bands across balloon dome
    ctx.strokeStyle = '#E6B88A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, -S * 0.76, S * 0.36, S * 0.77, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-S * 0.78, -S * 0.76);
    ctx.quadraticCurveTo(0, -S * 0.58, S * 0.78, -S * 0.76);
    ctx.stroke();

    ctx.restore();
  }

  // 24. MEGA KNIGHT (超級騎士): Charcoal-black heavy armor, horned helmet, massive spiked mace gauntlets, crouch charge & jump!
  function drawMegaKnight(ctx, st) {
    const { view, flip, walkPhase, moving, windup, strike, mkCharging, mkAltHand, pal, nowMs } = st;
    const S = 22.0;
    const crouchY = mkCharging ? (4.5 + Math.sin(nowMs * 0.04) * 1.4) : 0;
    ctx.save();
    ctx.scale(flip, 1);

    if (mkCharging) {
      ctx.strokeStyle = pal.light;
      ctx.lineWidth = 2.4;
      ell(ctx, 0, S * 0.52, S * 1.05, S * 0.48);
      ctx.stroke();
    }

    drawBoots(ctx, view, walkPhase, moving, S * 0.36, S * 0.68, S * 0.34, S * 0.25, '#334155', '#0F172A');
    ctx.translate(0, crouchY);

    // Massive Spiked Black-Iron Mace Gauntlets (bigger than his head!)
    const drawMaceGauntlet = (sgn) => {
      const isActive = (mkAltHand === 0 && sgn > 0) || (mkAltHand === 1 && sgn < 0);
      const swingFwd = isActive ? (strike * 10 - windup * 6) : 0;
      const gx = view === 'SIDE' ? (sgn > 0 ? S * 0.56 + swingFwd : -S * 0.15) : sgn * S * 0.78;
      const gy = mkCharging ? -S * 0.05 : (view === 'BACK' ? (-S * 0.10 - swingFwd * 0.6) : (S * 0.12 + swingFwd * 0.6));
      const mg = ctx.createRadialGradient(gx - 2, gy - 2, 1.5, gx, gy, 9.5);
      mg.addColorStop(0, '#64748B'); mg.addColorStop(0.55, '#1E293B'); mg.addColorStop(1, '#090D16');
      ctx.fillStyle = mg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ell(ctx, gx, gy, 8.8, 8.4);
      ctx.fill(); ctx.stroke();
      // Silver-grey spikes on mace sphere!
      ctx.fillStyle = '#CBD5E1';
      for (const [ox, oy] of [[-7, -3], [7, -3], [0, -8], [0, 7]]) {
        ctx.beginPath();
        ctx.moveTo(gx + ox * 0.6, gy + oy * 0.6);
        ctx.lineTo(gx + ox * 1.25, gy + oy * 1.25);
        ctx.lineTo(gx + ox * 0.6 + 2.2, gy + oy * 0.6 + 2.2);
        ctx.closePath();
        ctx.fill();
      }
    };

    if (view === 'BACK') { drawMaceGauntlet(-1); drawMaceGauntlet(1); }
    else if (view === 'SIDE') drawMaceGauntlet(-1);

    // Charcoal-black heavy breastplate + chainmail skirt + team belt & gold buckle
    const ag = ctx.createLinearGradient(-S * 0.6, -S * 0.5, S * 0.6, S * 0.5);
    ag.addColorStop(0, '#475569'); ag.addColorStop(0.5, '#1E293B'); ag.addColorStop(1, '#0F172A');
    ctx.fillStyle = ag;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    const tw = view === 'SIDE' ? S * 1.0 : S * 1.28;
    rr(ctx, -tw * 0.5, -S * 0.48, tw, S * 0.96, 8);
    ctx.fill(); ctx.stroke();

    // Team belt + big square gold buckle!
    ctx.fillStyle = pal.main;
    rr(ctx, -tw * 0.52, S * 0.14, tw * 1.04, 6.2, 2); ctx.fill(); ctx.stroke();
    if (view !== 'BACK') {
      ctx.fillStyle = '#FACC15';
      rr(ctx, view === 'SIDE' ? tw * 0.25 : -6.5, S * 0.11, 13, 9.5, 2); ctx.fill(); ctx.stroke();
    } else {
      drawFlowingCape(ctx, pal, S * 1.05, -S * 0.38, S * 0.45, moving ? Math.sin(walkPhase) * 2 : 0, true);
    }

    // Dark-Iron Horned Bucket Helmet + Angry Blue-Lit Eyes!
    const hy = -S * 0.68;
    ctx.fillStyle = '#334155';
    for (const sgn of (view === 'SIDE' ? [-1] : [-1, 1])) {
      ctx.beginPath();
      ctx.moveTo(sgn * S * 0.34, hy - 2);
      ctx.lineTo(sgn * S * 0.70, hy - S * 0.42);
      ctx.lineTo(sgn * S * 0.26, hy - S * 0.28);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = ag;
    rr(ctx, -S * 0.44, hy - S * 0.38, S * 0.88, S * 0.74, 5);
    ctx.fill(); ctx.stroke();

    if (view !== 'BACK') {
      // Visor slit revealing fierce eyes!
      ctx.fillStyle = '#090D16';
      rr(ctx, view === 'SIDE' ? 0 : -6.5, hy - 3, view === 'SIDE' ? 8.5 : 13, 5.2, 1.5); ctx.fill();
      if (view === 'FRONT') drawEyesFront(ctx, 0, hy - 0.5, 3.2, 1.35, '#0F172A', true);
      else drawEyeSide(ctx, 4.8, hy - 0.5, 1.35, '#0F172A');
    }

    if (view === 'FRONT') { drawMaceGauntlet(-1); drawMaceGauntlet(1); }
    else if (view === 'SIDE') drawMaceGauntlet(1);
    ctx.restore();
  }

  // 25. MEGA P.E.K.K.A (極巨皮卡 — Overlord Blueprint 1:1): Spiked crown + jagged purple horns, cracked purple greatsword, back Reactor Core!
  function drawMegaPekka(ctx, st) {
    const { view, flip, walkPhase, moving, windup, strike, pal, nowMs } = st;
    const S = 24.0;
    ctx.save();
    ctx.scale(flip, 1);

    drawBoots(ctx, view, walkPhase, moving, S * 0.38, S * 0.70, S * 0.36, S * 0.26, '#1E1B4B', '#090D16');

    // Abyssal Obsidian-Black Heavy Overlord Armor
    const ag = ctx.createLinearGradient(-S * 0.7, -S * 0.55, S * 0.7, S * 0.55);
    ag.addColorStop(0, '#3B2F63'); ag.addColorStop(0.45, '#1E1B3A'); ag.addColorStop(1, '#090915');
    ctx.fillStyle = ag;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    const tw = view === 'SIDE' ? S * 1.06 : S * 1.38;
    rr(ctx, -tw * 0.5, -S * 0.50, tw, S * 1.02, 8);
    ctx.fill(); ctx.stroke();

    // Glowing Magenta-Purple Chest Energy Fissure (FRONT) OR 3-Exhaust Reactor Core (BACK)!
    if (view === 'BACK') {
      // Iconic 3-exhaust Reactor Core puffing purple energy smoke!
      ctx.fillStyle = '#1E1B3A';
      rr(ctx, -S * 0.42, -S * 0.32, S * 0.84, S * 0.62, 5); ctx.fill(); ctx.stroke();
      const glow = 0.75 + Math.sin(nowMs * 0.014) * 0.25;
      ctx.fillStyle = `rgba(232, 121, 249, ${glow.toFixed(2)})`;
      for (const rx of [-5.5, 0, 5.5]) {
        rr(ctx, rx - 1.8, -S * 0.22, 3.6, S * 0.42, 1.5); ctx.fill();
        // 3 exhaust pipes + rising violet smoke wisps!
        ctx.fillStyle = '#334155';
        rr(ctx, rx - 2.0, -S * 0.52, 4.0, 6.5, 1.2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(217, 70, 239, 0.55)';
        const drift = ((nowMs * 0.018 + rx * 4) % 10);
        ell(ctx, rx + Math.sin(nowMs * 0.008 + rx) * 2, -S * 0.58 - drift, 3.6, 3.0); ctx.fill();
        ctx.fillStyle = `rgba(232, 121, 249, ${glow.toFixed(2)})`;
      }
    } else {
      // Glowing magenta-pink chest energy crack!
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -S * 0.22); ctx.lineTo(-3, 0); ctx.lineTo(2, S * 0.16);
      ctx.moveTo(-6, -2); ctx.lineTo(6, -2);
      ctx.stroke();
    }

    // Team accent belt
    ctx.fillStyle = pal.main;
    rr(ctx, -tw * 0.48, S * 0.20, tw * 0.96, 5.2, 2); ctx.fill(); ctx.stroke();

    // Giant Spiked Overlord Pauldrons with purple runes
    if (view !== 'SIDE') {
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = '#1E1B3A';
        ell(ctx, sgn * tw * 0.56, -S * 0.28, 8.5, 7.0); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#D946EF';
        ctx.beginPath();
        ctx.moveTo(sgn * tw * 0.52, -S * 0.40);
        ctx.lineTo(sgn * tw * 0.88, -S * 0.78);
        ctx.lineTo(sgn * tw * 0.68, -S * 0.22);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    }

    // Colossal Dark Greatsword with Glowing Purple Lightning Cracks!
    const swAng = view === 'BACK'
      ? (-0.25 - windup * 1.05 + strike * 1.8)
      : (0.42 - windup * 1.45 + strike * 2.1);
    ctx.save();
    ctx.translate(view === 'SIDE' ? S * 0.36 : S * 0.74, -S * 0.08 - windup * 6 + strike * 5);
    ctx.rotate(swAng);
    ctx.fillStyle = '#1E1B3A';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    rr(ctx, -6, -3, 12, 4.5, 1.5); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4.8, -3); ctx.lineTo(-5.5, -S * 1.45); ctx.lineTo(0, -S * 1.85); ctx.lineTo(5.5, -S * 1.45); ctx.lineTo(4.8, -3);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Glowing fractured purple lightning core down the blade!
    ctx.strokeStyle = '#F0ABFC';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, -5); ctx.lineTo(-2.5, -S * 0.55); ctx.lineTo(2.5, -S * 1.05); ctx.lineTo(0, -S * 1.65);
    ctx.stroke();
    ctx.restore();

    // Jagged Overlord Horns + Spiked Crown + Blazing Pink-Magenta T-Visor Eyes!
    const hy = -S * 0.70;
    ctx.fillStyle = '#C026D3';
    for (const sgn of (view === 'SIDE' ? [-1] : [-1, 1])) {
      ctx.beginPath();
      ctx.moveTo(sgn * S * 0.30, hy - 3);
      ctx.quadraticCurveTo(sgn * S * 0.96, hy - S * 0.32, sgn * S * 0.88, hy - S * 0.92);
      ctx.quadraticCurveTo(sgn * S * 0.52, hy - S * 0.46, sgn * S * 0.16, hy - S * 0.28);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = ag;
    rr(ctx, -S * 0.46, hy - S * 0.38, S * 0.92, S * 0.76, 6);
    ctx.fill(); ctx.stroke();

    // Spiked Obsidian Crown atop helmet!
    ctx.fillStyle = '#3B2F63';
    ctx.beginPath();
    ctx.moveTo(-7, hy - S * 0.36);
    ctx.lineTo(-6, hy - S * 0.64);
    ctx.lineTo(-2.5, hy - S * 0.46);
    ctx.lineTo(0, hy - S * 0.74);
    ctx.lineTo(2.5, hy - S * 0.46);
    ctx.lineTo(6, hy - S * 0.64);
    ctx.lineTo(7, hy - S * 0.36);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    if (view === 'FRONT') {
      ctx.fillStyle = '#090D16';
      rr(ctx, -1.8, hy - 1, 3.6, 9, 1); ctx.fill();
      ctx.fillStyle = '#F472B6';
      ell(ctx, -5.0, hy - 2.5, 3.2, 2.2); ctx.fill();
      ell(ctx, 5.0, hy - 2.5, 3.2, 2.2); ctx.fill();
    } else if (view === 'SIDE') {
      ctx.fillStyle = '#F472B6';
      ell(ctx, 5.8, hy - 2.5, 3.2, 2.2); ctx.fill();
    }

    ctx.restore();
  }

  // =========================================================================
  // MASTER UNIT DISPATCHER
  // =========================================================================
  function drawUnit(ctx, opts) {
    const {
      cardId, team, sx, sy, scalePx = 1,
      facingAngle = Math.PI * 0.5,
      walkPhase = 0, moving = false, isAttacking = false,
      attackTimer = 1, hitSpeed = 1.2,
      swingTimer = 0, swingDuration = 0.32,
      muzzleFlash = 0, charging = false,
      hasShield = false, summonAnim = 0,
      mkCharging = false, mkAltHand = 0,
      flashMode = null, nowMs = 0, unitId = 1, alpha = 1
    } = opts;

    const dir = resolveFacing(facingAngle);
    const pal = teamPalette(team);

    // Pure visual wind-up & bow-pull scaled to unit's true hitSpeed (read-only, never blocks cooldown!)
    const effHit = Math.max(0.4, hitSpeed || 1.2);
    const windWindow = Math.min(0.48, Math.max(0.20, effHit * 0.42));
    const windup = (isAttacking && swingTimer <= 0 && attackTimer > 0 && attackTimer < windWindow)
      ? clamp(1 - attackTimer / windWindow, 0, 1)
      : 0;
    const strikeLinear = (swingTimer > 0 && swingDuration > 0)
      ? clamp(1 - swingTimer / swingDuration, 0, 1)
      : 0;
    const strike = strikeLinear > 0 ? Math.sin(strikeLinear * Math.PI) : 0;
    const pullWindow = Math.min(0.55, Math.max(0.22, effHit * 0.52));
    const drawPull = (isAttacking && swingTimer <= 0 && attackTimer > 0 && attackTimer < pullWindow)
      ? clamp(1 - attackTimer / pullWindow, 0, 1)
      : 0;
    const muzzleActive = muzzleFlash > 0 ? clamp(muzzleFlash / 0.14, 0, 1) : 0;

    const st = {
      view: dir.view,
      flip: dir.flip,
      cos: dir.cos,
      sin: dir.sin,
      walkPhase,
      moving,
      windup,
      strike,
      strikeLinear,
      drawPull,
      muzzleActive,
      charging,
      hasShield,
      mkCharging,
      mkAltHand,
      summonActive: summonAnim > 0 ? clamp(summonAnim / 0.48, 0, 1) : 0,
      pal,
      nowMs,
      unitId
    };

    const renderBody = (c) => {
      c.save();
      c.scale(scalePx, scalePx);
      switch (cardId) {
        case 'giant': drawGiant(c, st); break;
        case 'royal_giant': drawRoyalGiant(c, st); break;
        case 'knight': drawKnight(c, st); break;
        case 'archers': drawArcher(c, st, false); break;
        case 'tower_princess': drawArcher(c, st, true); break;
        case 'musketeer':
        case 'three_musketeers': drawMusketeer(c, st); break;
        case 'mini_pekka': drawMiniPekka(c, st); break;
        case 'pekka': drawPekka(c, st); break;
        case 'mega_knight': drawMegaKnight(c, st); break;
        case 'mega_pekka': drawMegaPekka(c, st); break;
        case 'hog_rider': drawHogRider(c, st); break;
        case 'royal_hogs': drawRoyalHog(c, st); break;
        case 'prince': drawMountedPrince(c, st, false); break;
        case 'dark_prince': drawMountedPrince(c, st, true); break;
        case 'valkyrie': drawValkyrie(c, st); break;
        case 'barbarians': drawBarbarian(c, st); break;
        case 'battle_ram': drawBattleRam(c, st); break;
        case 'goblins': drawGoblinVariant(c, st, 'melee'); break;
        case 'spear_goblins': drawGoblinVariant(c, st, 'spear'); break;
        case 'goblin_brawler': drawGoblinVariant(c, st, 'brawler'); break;
        case 'skeletons':
        case 'skeleton_army': drawSkeletonOrBomber(c, st, false); break;
        case 'guards': drawGuards(c, st); break;
        case 'royal_recruits': drawRoyalRecruit(c, st); break;
        case 'bomber': drawSkeletonOrBomber(c, st, true); break;
        case 'wizard': drawWizard(c, st); break;
        case 'witch': drawWitch(c, st); break;
        case 'baby_dragon': drawBabyDragon(c, st); break;
        case 'balloon': drawBalloon(c, st); break;
        case 'fire_spirit': drawSpirit(c, st, false); break;
        case 'electro_spirit': drawSpirit(c, st, true); break;
        case 'minions':
        case 'mega_minion':
        case 'bats':
        case 'skeleton_dragons':
        case 'minion_giant':
        case 'flying_machine':
          drawFlyingUnit(c, st, cardId);
          break;
        default:
          drawKnight(c, st);
          break;
      }
      c.restore();
    };

    ctx.save();
    if (alpha < 0.999) ctx.globalAlpha *= alpha;
    withFlashFilter(ctx, sx, sy, 36 * scalePx, flashMode, nowMs, renderBody);
    ctx.restore();
  }

  // =========================================================================
  // 2.5D BUILDINGS WITH INDEPENDENT ROTATING TURRETS (7 BUILDINGS)
  // =========================================================================
  function drawBuilding(ctx, opts) {
    const {
      cardId, team, sx, sy, tile = 20,
      aimAngle = (team === 'BLUE' ? Math.PI * 0.5 : -Math.PI * 0.5),
      recoilTimer = 0, infernoTime = 0, dormant = false,
      flashMode = null, nowMs = 0, alpha = 1
    } = opts;

    const pal = teamPalette(team);
    const bm = computeBuildingMetrics(tile);
    const S = bm.bUnit;
    const recoil = recoilTimer > 0 ? clamp(recoilTimer / 0.24, 0, 1) : 0;

    const renderBldg = (c) => {
      c.strokeStyle = INK;
      c.lineWidth = 1.9;

      if (cardId === 'cannon') {
        // 4-legged oak & iron turntable platform
        const wg = c.createLinearGradient(0, -S * 0.3, 0, S * 0.6);
        wg.addColorStop(0, '#D49A64');
        wg.addColorStop(1, '#7C4922');
        c.fillStyle = wg;
        // 4 splayed timber legs
        for (const [lx, ly] of [[-S * 0.68, S * 0.38], [S * 0.68, S * 0.38], [-S * 0.55, -S * 0.18], [S * 0.55, -S * 0.18]]) {
          rr(c, lx - 5, ly - 4, 10, 8, 2); c.fill(); c.stroke();
        }
        rr(c, -S * 0.58, -S * 0.18, S * 1.16, S * 0.58, 5);
        c.fill(); c.stroke();
        // Iron turntable ring
        c.fillStyle = '#64748B';
        ell(c, 0, S * 0.04, S * 0.46, S * 0.28); c.fill(); c.stroke();

        // INDEPENDENTLY ROTATING HEAVY IRON CANNON BARREL!
        c.save();
        c.translate(0, -S * 0.08);
        // Convert world angle (+Y up) to screen canvas angle (+Y down => -aimAngle)
        c.rotate(-aimAngle);
        const kick = -recoil * 5.5;
        c.translate(kick, 0);

        const cg = c.createLinearGradient(0, -S * 0.34, 0, S * 0.34);
        cg.addColorStop(0, '#94A3B8');
        cg.addColorStop(0.45, '#334155');
        cg.addColorStop(1, '#0F172A');
        c.fillStyle = cg;
        c.beginPath();
        c.moveTo(-S * 0.38, -S * 0.26);
        c.lineTo(S * 0.56, -S * 0.32);
        c.lineTo(S * 0.68, -S * 0.38);
        c.lineTo(S * 0.68, S * 0.38);
        c.lineTo(S * 0.56, S * 0.32);
        c.lineTo(-S * 0.38, S * 0.26);
        c.closePath();
        c.fill(); c.stroke();
        // Breech knob
        ell(c, -S * 0.42, 0, 4.5, 4.5); c.fill(); c.stroke();
        // Team stripe band around barrel!
        c.fillStyle = pal.main;
        rr(c, -S * 0.12, -S * 0.28, 6, S * 0.56, 1.5); c.fill(); c.stroke();
        // Dark bore hole at muzzle
        c.fillStyle = '#090D16';
        ell(c, S * 0.66, 0, 3.2, S * 0.24); c.fill();
        if (recoil > 0.2) {
          c.fillStyle = '#FF8800';
          ell(c, S * 0.85, 0, 7 * recoil, 4.5 * recoil); c.fill();
        }
        c.restore();
        return;
      }

      if (cardId === 'mortar') {
        // Stone & timber fortified pit base + rotating wide-bore skyward mortar!
        c.fillStyle = '#64748B';
        ell(c, 0, S * 0.18, S * 0.82, S * 0.50); c.fill(); c.stroke();
        c.fillStyle = '#92400E';
        rr(c, -S * 0.64, -S * 0.08, S * 1.28, S * 0.45, 5); c.fill(); c.stroke();

        c.save();
        c.translate(0, -S * 0.06);
        c.rotate(-aimAngle * 0.65); // Angled high upward while tracking target azimuth!
        const kick = recoil * 4.5;
        c.translate(0, kick);
        const mg = c.createLinearGradient(-S * 0.42, 0, S * 0.42, 0);
        mg.addColorStop(0, '#94A3B8');
        mg.addColorStop(0.5, '#334155');
        mg.addColorStop(1, '#0F172A');
        c.fillStyle = mg;
        rr(c, -S * 0.42, -S * 0.58, S * 0.84, S * 0.72, 6);
        c.fill(); c.stroke();
        c.fillStyle = pal.main;
        rr(c, -S * 0.44, -S * 0.22, S * 0.88, 5, 1.5); c.fill(); c.stroke();
        // Wide dark mortar mouth
        c.fillStyle = '#090D16';
        ell(c, 0, -S * 0.52, S * 0.34, S * 0.18); c.fill(); c.stroke();
        c.restore();
        return;
      }

      if (cardId === 'bomb_tower') {
        // 2.5D Timber & Stone Watchtower + Directional Skeleton Bomber on top!
        const sg = c.createLinearGradient(-S * 0.6, 0, S * 0.6, 0);
        sg.addColorStop(0, '#B47B48'); sg.addColorStop(0.5, '#854D22'); sg.addColorStop(1, '#4E2A10');
        c.fillStyle = sg;
        rr(c, -S * 0.60, -S * 0.52, S * 1.20, S * 1.05, 6);
        c.fill(); c.stroke();
        // Stone top parapet
        c.fillStyle = '#94A3B8';
        rr(c, -S * 0.68, -S * 0.68, S * 1.36, S * 0.32, 4);
        c.fill(); c.stroke();
        c.fillStyle = pal.main;
        rr(c, -S * 0.25, -S * 0.12, S * 0.50, S * 0.42, 3); c.fill(); c.stroke();

        // Skeleton Bomber perched on top rotating to face aimAngle!
        const dir = resolveFacing(aimAngle);
        c.save();
        c.translate(0, -S * 0.78);
        c.scale(0.82, 0.82);
        drawSkeletonOrBomber(c, {
          view: dir.view, flip: dir.flip, walkPhase: 0, moving: false,
          windup: recoil, strike: 0, drawPull: recoil, pal, nowMs, unitId: 1
        }, true);
        c.restore();
        return;
      }

      if (cardId === 'inferno_tower') {
        // Dark obsidian spire over glowing lava grate + 3-stage blazing Inferno Ocular Crystal!
        c.fillStyle = '#451A03';
        ell(c, 0, S * 0.38, S * 0.72, S * 0.38); c.fill(); c.stroke();
        c.fillStyle = '#FF5500';
        ell(c, 0, S * 0.38, S * 0.52, S * 0.24); c.fill();

        const ig = c.createLinearGradient(-S * 0.45, 0, S * 0.45, 0);
        ig.addColorStop(0, '#475569'); ig.addColorStop(0.5, '#1E293B'); ig.addColorStop(1, '#0F172A');
        c.fillStyle = ig;
        c.beginPath();
        c.moveTo(-S * 0.52, S * 0.36);
        c.lineTo(-S * 0.26, -S * 0.82);
        c.lineTo(S * 0.26, -S * 0.82);
        c.lineTo(S * 0.52, S * 0.36);
        c.closePath();
        c.fill(); c.stroke();

        const stage = infernoTime >= 4 ? 3 : (infernoTime >= 2 ? 2 : (infernoTime > 0.05 ? 1 : 0));
        const glowR = S * (0.28 + stage * 0.08) + Math.sin(nowMs * 0.015) * 1.5;
        const og = c.createRadialGradient(0, -S * 0.88, 1, 0, -S * 0.88, glowR * 1.6);
        og.addColorStop(0, '#FFFFFF');
        og.addColorStop(0.4, stage >= 2 ? '#FEF08A' : '#FB923C');
        og.addColorStop(1, 'rgba(234, 88, 12, 0)');
        c.fillStyle = og;
        ell(c, 0, -S * 0.88, glowR * 1.5, glowR * 1.5); c.fill();
        c.fillStyle = stage >= 3 ? '#FFFFFF' : '#FF6A00';
        ell(c, 0, -S * 0.88, glowR * 0.72, glowR * 0.72); c.fill(); c.stroke();
        return;
      }

      if (cardId === 'goblin_cage') {
        // Iron-barred wooden cage with Goblin Brawler shaking inside!
        const shake = Math.sin(nowMs * 0.018) * 1.6;
        c.fillStyle = '#64748B';
        ell(c, 0, S * 0.38, S * 0.74, S * 0.36); c.fill(); c.stroke();

        // Brawler peeking inside cage!
        c.save();
        c.translate(shake, -S * 0.05);
        c.scale(0.68, 0.68);
        drawGoblinVariant(c, {
          view: team === 'BLUE' ? 'BACK' : 'FRONT', flip: 1,
          walkPhase: 0, moving: false, windup: 0, strike: 0, drawPull: 0, pal, nowMs, unitId: 1
        }, 'brawler');
        c.restore();

        // Cage iron bars & timber frame around him!
        c.strokeStyle = '#334155';
        c.lineWidth = 2.4;
        for (const bx of [-S * 0.38, -S * 0.13, S * 0.13, S * 0.38]) {
          c.beginPath(); c.moveTo(bx + shake * 0.4, -S * 0.55); c.lineTo(bx, S * 0.34); c.stroke();
        }
        c.fillStyle = '#92400E';
        c.strokeStyle = INK;
        c.lineWidth = 1.8;
        rr(c, -S * 0.58 + shake * 0.4, -S * 0.64, S * 1.16, 7, 2); c.fill(); c.stroke();
        rr(c, -S * 0.58, S * 0.28, S * 1.16, 7, 2); c.fill(); c.stroke();
        return;
      }

      if (cardId === 'goblin_hut') {
        // Conical straw-thatched hut + team banner + warm glowing doorway!
        c.fillStyle = '#78350F';
        rr(c, -S * 0.56, -S * 0.18, S * 1.12, S * 0.62, 5); c.fill(); c.stroke();
        // Doorway
        c.fillStyle = dormant ? '#1E1B18' : '#F59E0B';
        rr(c, -S * 0.20, S * 0.02, S * 0.40, S * 0.42, 4); c.fill(); c.stroke();
        // Conical golden straw roof!
        const rg = c.createLinearGradient(0, -S * 0.92, 0, -S * 0.05);
        rg.addColorStop(0, '#FDE047'); rg.addColorStop(0.65, '#CA8A04'); rg.addColorStop(1, '#854D0E');
        c.fillStyle = rg;
        c.beginPath();
        c.moveTo(-S * 0.74, -S * 0.08);
        c.lineTo(0, -S * 0.92);
        c.lineTo(S * 0.74, -S * 0.08);
        c.closePath();
        c.fill(); c.stroke();
        c.fillStyle = pal.main;
        rr(c, -S * 0.32, -S * 0.36, S * 0.64, 5, 2); c.fill(); c.stroke();
        return;
      }

      // Tombstone ('tombstone')
      c.fillStyle = '#57534E';
      ell(c, 0, S * 0.34, S * 0.68, S * 0.32); c.fill(); c.stroke();
      const tg = c.createLinearGradient(-S * 0.45, -S * 0.7, S * 0.45, S * 0.3);
      tg.addColorStop(0, '#E2E8F0'); tg.addColorStop(0.6, '#94A3B8'); tg.addColorStop(1, '#475569');
      c.fillStyle = tg;
      c.beginPath();
      c.moveTo(-S * 0.44, S * 0.32);
      c.lineTo(-S * 0.44, -S * 0.32);
      c.arc(0, -S * 0.32, S * 0.44, Math.PI, 0);
      c.lineTo(S * 0.44, S * 0.32);
      c.closePath();
      c.fill(); c.stroke();
      // Carved cross / skull emblem + team ribbon
      drawSkullHead(c, 'FRONT', 0, -S * 0.22, S * 0.22);
      c.fillStyle = pal.main;
      rr(c, -S * 0.36, S * 0.14, S * 0.72, 4.5, 1.5); c.fill(); c.stroke();
    };

    ctx.save();
    if (alpha < 0.999) ctx.globalAlpha *= alpha;
    withFlashFilter(ctx, sx, sy, S * 2.1, flashMode, nowMs, renderBldg);
    ctx.restore();
  }

  // =========================================================================
  // 2.5D PRINCESS TOWER & KING TOWER (WITH DIRECTIONAL ARCHER & KING CANNON)
  // =========================================================================
  function drawTower(ctx, opts) {
    const {
      kind, team, sx, sy, tile = 20, alive = true,
      state = 'ACTIVE', hasTarget = false,
      aimAngle = (team === 'BLUE' ? Math.PI * 0.5 : -Math.PI * 0.5),
      attackTimer = 0.8, hitSpeed = 0.8, recoilAnim = 0, activateTimer = 0,
      flashMode = null, nowMs = 0
    } = opts;

    const isKing = kind === 'KING';
    // Refined sleek tower visual scale (~17% slimmer than before; collision & range 100% unchanged!)
    const S = tile * (isKing ? 1.66 : 1.24);
    const pal = teamPalette(team);

    if (!alive) {
      // Crumbled stone rubble pile!
      ctx.save();
      ctx.translate(sx, sy);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.fillStyle = '#475569';
      ell(ctx, 0, 4, S * 0.88, S * 0.56); ctx.fill(); ctx.stroke();
      for (const [rx, ry, rw, rh, col] of [
        [-S * 0.38, -2, 13, 9, '#94A3B8'],
        [S * 0.26, 2, 14, 10, '#64748B'],
        [-4, 5, 15, 9, '#CBD5E1'],
        [4, -6, 11, 8, pal.dark]
      ]) {
        ctx.fillStyle = col;
        rr(ctx, rx - rw * 0.5, ry - rh * 0.5, rw, rh, 2.5);
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const renderTower = (c) => {
      c.strokeStyle = INK;
      c.lineWidth = 2.0;

      // 1. Dark iron-stone plinth base with gold corner studs (matching authentic Clash Royale!)
      c.fillStyle = '#1E2430';
      rr(c, -S * 0.86, S * 0.16, S * 1.72, S * 0.48, 5);
      c.fill(); c.stroke();
      c.fillStyle = '#FACC15';
      rr(c, -S * 0.74, S * 0.28, 7, 7, 1.5); c.fill(); c.stroke();
      rr(c, S * 0.74 - 7, S * 0.28, 7, 7, 1.5); c.fill(); c.stroke();

      // 2. Beveled 2.5D Stone Keep Body
      const sg = c.createLinearGradient(-S * 0.75, -S * 0.65, S * 0.75, S * 0.25);
      sg.addColorStop(0, '#CBD5E1');
      sg.addColorStop(0.5, '#94A3B8');
      sg.addColorStop(1, '#64748B');
      c.fillStyle = sg;
      rr(c, -S * 0.74, -S * 0.54, S * 1.48, S * 0.78, 5);
      c.fill(); c.stroke();

      // Side Team Banners!
      c.fillStyle = pal.main;
      rr(c, -S * 0.88, -S * 0.36, S * 0.18, S * 0.52, 2.5); c.fill(); c.stroke();
      rr(c, S * 0.70, -S * 0.36, S * 0.18, S * 0.52, 2.5); c.fill(); c.stroke();

      // Front Golden Crown Relief!
      c.fillStyle = '#FACC15';
      c.beginPath();
      c.moveTo(-8, S * 0.10);
      c.lineTo(-9, -S * 0.14);
      c.lineTo(-4, -S * 0.04);
      c.lineTo(0, -S * 0.18);
      c.lineTo(4, -S * 0.04);
      c.lineTo(9, -S * 0.14);
      c.lineTo(8, S * 0.10);
      c.closePath();
      c.fill(); c.stroke();

      // 3. Top Team Carpet Platform + Stone Crenellations
      c.fillStyle = pal.main;
      ell(c, 0, -S * 0.52, S * 0.62, S * 0.30);
      c.fill(); c.stroke();

      if (!isKing) {
        // PRINCESS ARCHER ON TOP — dynamically turns BACK / SIDE / FRONT toward aimAngle & pulls bow!
        const dir = resolveFacing(aimAngle);
        const pull = (hasTarget && recoilAnim <= 0) ? clamp(1 - attackTimer / Math.max(0.25, hitSpeed * 0.65), 0, 1) : 0;
        const strike = recoilAnim > 0 ? clamp(recoilAnim / 0.2, 0, 1) : 0;
        c.save();
        c.translate(0, -S * 0.72);
        c.scale(tile / 22.0, tile / 22.0);
        drawArcher(c, {
          view: dir.view, flip: dir.flip,
          walkPhase: 0, moving: false,
          windup: 0, strike, strikeLinear: strike, drawPull: pull,
          muzzleActive: 0, charging: false, pal, nowMs, unitId: 1
        }, true);
        c.restore();
      } else {
        // KING ON KING TOWER + AWAKENING CANNON!
        const ky = -S * 0.74;
        const kView = team === 'BLUE' ? 'BACK' : 'FRONT';
        // Royal robe shoulders
        c.fillStyle = pal.dark;
        rr(c, -11, ky - 2, 22, 13, 4); c.fill(); c.stroke();
        if (kView === 'FRONT') {
          drawSkinHead(c, 0, ky - 6, 8.5, 8.0);
          // Dark royal beard
          c.fillStyle = '#271911';
          c.beginPath(); c.arc(0, ky - 4, 8.5, 0.1, Math.PI - 0.1); c.fill(); c.stroke();
          drawEyesFront(c, 0, ky - 7, 3.2, 1.3, '#271911', true);
        } else {
          // King seen from BACK (royal velvet cape + hair back, NO eyes staring backward!)
          c.fillStyle = pal.main;
          rr(c, -11, ky - 2, 22, 13, 4); c.fill(); c.stroke();
          c.fillStyle = '#271911';
          ell(c, 0, ky - 6, 8.5, 7.8); c.fill(); c.stroke();
        }
        // Golden King Crown!
        c.fillStyle = '#FACC15';
        c.beginPath();
        c.moveTo(-7.5, ky - 11);
        c.lineTo(-8.5, ky - 18);
        c.lineTo(-3.5, ky - 14);
        c.lineTo(0, ky - 19.5);
        c.lineTo(3.5, ky - 14);
        c.lineTo(8.5, ky - 18);
        c.lineTo(7.5, ky - 11);
        c.closePath();
        c.fill(); c.stroke();

        // Awakened Rotating Royal Cannon!
        if (state !== 'DORMANT') {
          const rise = state === 'ACTIVATING' ? clamp(1 - activateTimer, 0.15, 1) : 1;
          const kick = recoilAnim > 0 ? -4.5 * clamp(recoilAnim / 0.2, 0, 1) : 0;
          c.save();
          c.translate(0, -S * 0.42);
          c.rotate(-aimAngle);
          c.scale(rise, rise);
          c.translate(kick, 0);
          c.fillStyle = '#334155';
          rr(c, -6, -6.5, S * 0.68, 13, 3.5);
          c.fill(); c.stroke();
          c.fillStyle = '#FACC15';
          rr(c, S * 0.42, -7.5, 5, 15, 1.5);
          c.fill(); c.stroke();
          c.restore();
        }
      }
    };

    withFlashFilter(ctx, sx, sy, S * 2.2, flashMode, nowMs, renderTower);
  }

  return {
    DEFAULT_USER_SCALE,
    MIN_USER_SCALE,
    MAX_USER_SCALE,
    getUserScale,
    setUserScale,
    getUnitTierScale,
    computeUnitMetrics,
    computeBuildingMetrics,
    resolveFacing,
    drawUnit,
    drawBuilding,
    drawTower
  };
})();
