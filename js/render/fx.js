/* =========================================================================
 * PHASER 3 BATTLE FX (MUZZLE PUFFS, ELIXIR DEATH PUFFS, SPELLS, SHAKE)
 * Strictly read-only on G: detects frame-to-frame state changes to emit
 * authentic Clash Royale recording VFX (pink-magenta elixir death smoke,
 * purple-grey musket/cannon muzzle puffs, spell explosions & camera shake).
 * ========================================================================= */
'use strict';

window.CR_FX = (() => {
  let fireEmitter = null;
  let smokeEmitter = null;
  let elixirEmitter = null;
  let muzzleEmitter = null;
  let sparkEmitter = null;
  let debrisEmitter = null;

  let groundFxGfx = null;
  let combatFxGfx = null;
  let uiTextPool = [];

  let prevHp = new Map();
  let prevTowerAlive = new Map();
  let prevUnitPos = new Map();
  let prevProjectiles = new Map();
  let flashUntil = new Map();
  let flashCooldown = new Map();
  let prevScreenShake = 0;
  let lastBoltCount = 0;

  function w2s(view, wx, wy) {
    const flipped = window.CR_MP && CR_MP.isFlipped();
    const dx = flipped ? (CONFIG.gridW - wx) : wx;
    const dy = flipped ? (CONFIG.gridH - wy) : wy;
    return {
      sx: view.ox + dx * view.tile,
      sy: view.oy + (CONFIG.gridH - dy) * view.tile
    };
  }

  function hexToNum(col) {
    if (typeof col === 'number') return col;
    if (typeof col !== 'string') return 0xFFFFFF;
    if (col.startsWith('#')) return parseInt(col.slice(1, 7), 16) || 0xFFFFFF;
    if (col.startsWith('rgba') || col.startsWith('rgb')) {
      const m = col.match(/\d+/g);
      if (m && m.length >= 3) return ((+m[0]) << 16) | ((+m[1]) << 8) | (+m[2]);
    }
    return 0xFFFFFF;
  }

  function init(scene) {
    destroy();

    groundFxGfx = scene.add.graphics().setDepth(5.5);
    combatFxGfx = scene.add.graphics().setDepth(750);

    fireEmitter = scene.add.particles(0, 0, 'fx_dot', {
      emitting: false,
      speed: { min: 45, max: 185 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.05, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 260, max: 520 },
      tint: [0xFFFDE0, 0xFFE066, 0xFF8C00, 0xEF4444],
      blendMode: 'ADD'
    }).setDepth(760);

    smokeEmitter = scene.add.particles(0, 0, 'fx_smoke', {
      emitting: false,
      speed: { min: 20, max: 95 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.55, end: 1.35 },
      alpha: { start: 0.72, end: 0 },
      lifespan: { min: 420, max: 780 },
      tint: [0xE2E8F0, 0x94A3B8, 0x475569]
    }).setDepth(755);

    // Pink-magenta Elixir Death Puff matching real recording (2:27 & 2:13)!
    elixirEmitter = scene.add.particles(0, 0, 'fx_smoke', {
      emitting: false,
      speed: { min: 18, max: 78 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.45, end: 1.15 },
      alpha: { start: 0.85, end: 0 },
      lifespan: { min: 320, max: 620 },
      tint: [0xF9A8D4, 0xF472B6, 0xE879F9, 0xC026D3]
    }).setDepth(756);

    // Purple-grey Gunpowder Muzzle Puff (Musketeer / Cannon / Flying Machine, recording 2:08!)
    muzzleEmitter = scene.add.particles(0, 0, 'fx_smoke', {
      emitting: false,
      speed: { min: 12, max: 48 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.30, end: 0.72 },
      alpha: { start: 0.78, end: 0 },
      lifespan: { min: 180, max: 340 },
      tint: [0xE2E8F0, 0xC4B5FD, 0x94A3B8]
    }).setDepth(757);

    sparkEmitter = scene.add.particles(0, 0, 'fx_spark', {
      emitting: false,
      speed: { min: 70, max: 210 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.85, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 180, max: 380 },
      tint: [0xFFFFFF, 0x7DF9FF, 0xE879F9],
      blendMode: 'ADD'
    }).setDepth(765);

    debrisEmitter = scene.add.particles(0, 0, 'fx_debris', {
      emitting: false,
      speed: { min: 50, max: 165 },
      angle: { min: 0, max: 360 },
      gravityY: 260,
      rotate: { min: 0, max: 360 },
      scale: { start: 0.9, end: 0.2 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 420, max: 760 },
      tint: [0xA8A29E, 0x78716C, 0x92400E]
    }).setDepth(758);
  }

  function resetTrackers() {
    prevHp.clear();
    prevTowerAlive.clear();
    prevUnitPos.clear();
    prevProjectiles.clear();
    flashUntil.clear();
    flashCooldown.clear();
    prevScreenShake = 0;
    lastBoltCount = 0;
  }

  function destroy() {
    if (fireEmitter) { fireEmitter.destroy(); fireEmitter = null; }
    if (smokeEmitter) { smokeEmitter.destroy(); smokeEmitter = null; }
    if (elixirEmitter) { elixirEmitter.destroy(); elixirEmitter = null; }
    if (muzzleEmitter) { muzzleEmitter.destroy(); muzzleEmitter = null; }
    if (sparkEmitter) { sparkEmitter.destroy(); sparkEmitter = null; }
    if (debrisEmitter) { debrisEmitter.destroy(); debrisEmitter = null; }
    if (groundFxGfx) { groundFxGfx.destroy(); groundFxGfx = null; }
    if (combatFxGfx) { combatFxGfx.destroy(); combatFxGfx = null; }
    for (const t of uiTextPool) t.destroy();
    uiTextPool = [];
    resetTrackers();
  }

  function emitSpellExplosion(kind, sx, sy) {
    if (!fireEmitter) return;
    if (kind === 'FIREBALL') {
      fireEmitter.explode(28, sx, sy);
      smokeEmitter.explode(14, sx, sy);
      debrisEmitter.explode(10, sx, sy);
    } else if (kind === 'ROCKET') {
      fireEmitter.explode(44, sx, sy);
      smokeEmitter.explode(26, sx, sy);
      debrisEmitter.explode(18, sx, sy);
    } else if (kind === 'ARROWS_VOLLEY') {
      smokeEmitter.explode(12, sx, sy);
      debrisEmitter.explode(14, sx, sy);
    } else if (kind === 'GOBLIN_BARREL') {
      smokeEmitter.explode(10, sx, sy);
      debrisEmitter.explode(16, sx, sy);
    }
  }

  function checkHitFlash(id, hp, simHitFlash, nowMs, isBuilding = false) {
    const oldHp = prevHp.get(id);
    prevHp.set(id, hp);
    const dmg = (oldHp !== undefined) ? (oldHp - hp) : 0;

    const realHit = isBuilding
      ? (simHitFlash > 0.02 || dmg >= 15)
      : (dmg > 0 || simHitFlash > 0);

    if (realHit) {
      const cd = flashCooldown.get(id) || 0;
      if (nowMs >= cd) {
        flashUntil.set(id, nowMs + 75);
        flashCooldown.set(id, nowMs + 160);
      }
    }
    return {
      isFlashing: nowMs < (flashUntil.get(id) || 0),
      dmg
    };
  }

  function getPooledText(scene, idx) {
    while (uiTextPool.length <= idx) {
      const txt = scene.add.text(0, 0, '', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '14px',
        fontStyle: '900',
        color: '#FFFFFF',
        stroke: '#000000',
        strokeThickness: 3.5,
        resolution: 3
      }).setOrigin(0.5, 0.5).setDepth(780).setVisible(false);
      uiTextPool.push(txt);
    }
    return uiTextPool[idx];
  }

  function sync(scene, G, view, alpha, nowMs) {
    if (!groundFxGfx || !combatFxGfx) return;

    // 1. Tower destruction & heavy-hit Camera Shake
    const aliveIds = new Set();
    for (const t of G.towers) {
      aliveIds.add(t.id);
      const wasAlive = prevTowerAlive.get(t.id);
      const oldHp = prevHp.get(t.id);
      if (wasAlive === true && !t.alive) {
        scene.cameras.main.shake(450, 0.012);
        scene.cameras.main.flash(180, 255, 220, 140, false);
        const pt = w2s(view, t.x, t.y);
        fireEmitter.explode(36, pt.sx, pt.sy);
        smokeEmitter.explode(22, pt.sx, pt.sy);
        debrisEmitter.explode(24, pt.sx, pt.sy);
      } else if (t.alive && oldHp !== undefined && (oldHp - t.hp) >= 150) {
        scene.cameras.main.shake(90, 0.003);
      }
      prevTowerAlive.set(t.id, t.alive);
    }

    if (G.screenShake > prevScreenShake + 0.05) {
      scene.cameras.main.shake(Math.min(350, Math.round(G.screenShake * 900)), Math.min(0.01, G.screenShake * 0.032));
    }
    prevScreenShake = G.screenShake || 0;

    // 2. Unit Death Pink-Magenta Elixir Smoke Puff (matching real recording!)
    const curUnitIds = new Set();
    for (const u of G.units) {
      if (u.alive) {
        curUnitIds.add(u.id);
        prevUnitPos.set(u.id, { x: u.x, y: u.y + (u.movementLayer === 'AIR' ? 1.5 : 0) });
      }
    }
    for (const [uid, pos] of prevUnitPos.entries()) {
      if (!curUnitIds.has(uid)) {
        const pt = w2s(view, pos.x, pos.y);
        if (elixirEmitter) elixirEmitter.explode(9, pt.sx, pt.sy);
        prevUnitPos.delete(uid);
      }
    }

    // 3. Detect newly spawned gun/cannon projectiles -> Muzzle Puff & disappeared spell projectiles -> Explosion!
    const curProjIds = new Set();
    for (const p of G.projectiles) {
      curProjIds.add(p.id);
      if (!prevProjectiles.has(p.id)) {
        if (p.kind === 'BULLET' || p.kind === 'CANNONBALL' || p.kind === 'MORTAR_SHELL' || p.kind === 'BOMB') {
          const sp = w2s(view, p.sx, p.sy + 0.35);
          if (muzzleEmitter) muzzleEmitter.explode(6, sp.sx, sp.sy);
        }
      }
      prevProjectiles.set(p.id, { kind: p.kind, tx: p.tx, ty: p.ty });
    }
    for (const [pid, info] of prevProjectiles.entries()) {
      if (!curProjIds.has(pid)) {
        if (info.kind === 'FIREBALL' || info.kind === 'ROCKET' || info.kind === 'ARROWS_VOLLEY') {
          const pt = w2s(view, info.tx, info.ty);
          emitSpellExplosion(info.kind, pt.sx, pt.sy);
        }
        prevProjectiles.delete(pid);
      }
    }

    // 4. Electric sparks on new Zap / Electro Spirit bolts
    if (G.lightningBolts.length > lastBoltCount) {
      for (let i = lastBoltCount; i < G.lightningBolts.length; i++) {
        const lb = G.lightningBolts[i];
        const pt = w2s(view, lb.tx, lb.ty);
        sparkEmitter.explode(8, pt.sx, pt.sy);
      }
    }
    lastBoltCount = G.lightningBolts.length;

    // 5. Ground FX: Scorch Marks & Active Arrow Sticks
    groundFxGfx.clear();
    for (const sm of G.scorchMarks) {
      const pt = w2s(view, sm.x, sm.y);
      const frac = Math.max(0, sm.life / sm.maxLife);
      groundFxGfx.fillStyle(0x140E0A, frac * 0.48);
      groundFxGfx.fillCircle(pt.sx, pt.sy, sm.radius * view.tile);
      groundFxGfx.lineStyle(1.5, 0xEA580C, frac * 0.28);
      groundFxGfx.strokeCircle(pt.sx, pt.sy, sm.radius * view.tile * 0.72);
    }

    for (const z of G.spellZones) {
      const visBlue = (window.CR_MP && CR_MP.isFlipped()) ? (z.team === 'RED') : (z.team === 'BLUE');
      const tipCol = visBlue ? 0x2B88FF : 0xE83535;
      for (const s of z.sticks) {
        const pt = w2s(view, s.x, s.y);
        const a = Math.min(1, s.life * 2.5);
        groundFxGfx.lineStyle(2, 0x5C3210, a);
        groundFxGfx.beginPath();
        groundFxGfx.moveTo(pt.sx, pt.sy);
        groundFxGfx.lineTo(pt.sx + 5, pt.sy - 10);
        groundFxGfx.strokePath();
        groundFxGfx.fillStyle(tipCol, a);
        groundFxGfx.fillCircle(pt.sx + 5, pt.sy - 10, 2.2);
      }
    }

    // 6. Combat FX Layer (Specular Weapon Slash Arcs, Inferno Beams, Lightning, Particles)
    combatFxGfx.clear();

    for (const sa of G.slashArcs) {
      const sp = w2s(view, sa.x, sa.y);
      const frac = Math.max(0, sa.life / sa.maxLife);
      const col = hexToNum(sa.color);
      combatFxGfx.lineStyle(7 * frac, col, frac * 0.55);
      combatFxGfx.beginPath();
      combatFxGfx.arc(sp.sx, sp.sy - 6, sa.radius * view.tile, -sa.angle - 1.0, -sa.angle + 1.0, false);
      combatFxGfx.strokePath();
      combatFxGfx.lineStyle(3 * frac, 0xFFFFFF, frac * 0.95);
      combatFxGfx.beginPath();
      combatFxGfx.arc(sp.sx, sp.sy - 6, sa.radius * view.tile, -sa.angle - 0.85, -sa.angle + 0.85, false);
      combatFxGfx.strokePath();
    }

    for (const b of G.buildings) {
      if (b.alive && b.infernoBeam && b.targetId && b.stunTimer <= 0) {
        const tgt = findEntityById(b.targetId);
        if (tgt) {
          const sp = w2s(view, b.x, b.y + 0.95);
          const ep = w2s(view, tgt.x, tgt.y + (tgt.movementLayer === 'AIR' ? 1.55 : 0));
          const stage = b.infernoTime >= 4.0 ? 3 : (b.infernoTime >= 2.0 ? 2 : 1);
          const pulse = 1 + Math.sin(nowMs * 0.04) * 0.14;

          combatFxGfx.lineStyle((stage === 3 ? 15 : (stage === 2 ? 9.5 : 5.5)) * pulse, stage === 3 ? 0xFF2D00 : 0xFF7800, 0.42);
          combatFxGfx.lineBetween(sp.sx, sp.sy, ep.sx, ep.sy);
          combatFxGfx.lineStyle((stage === 3 ? 8.5 : (stage === 2 ? 5.2 : 3.0)) * pulse, stage === 3 ? 0xFF4500 : 0xFF8C00, 0.95);
          combatFxGfx.lineBetween(sp.sx, sp.sy, ep.sx, ep.sy);
          combatFxGfx.lineStyle((stage === 3 ? 3.8 : (stage === 2 ? 2.2 : 1.3)) * pulse, 0xFFFDE0, 1);
          combatFxGfx.lineBetween(sp.sx, sp.sy, ep.sx, ep.sy);

          const fr = (stage === 3 ? 11 : (stage === 2 ? 7.5 : 4.8)) * pulse;
          combatFxGfx.fillStyle(0xFFE066, 0.75);
          combatFxGfx.fillCircle(ep.sx, ep.sy, fr);
          combatFxGfx.fillStyle(0xFFFFFF, 1);
          combatFxGfx.fillCircle(ep.sx, ep.sy, fr * 0.45);
        }
      }
    }

    for (const lb of G.lightningBolts) {
      const s = w2s(view, lb.sx, lb.sy);
      const e = w2s(view, lb.tx, lb.ty);
      const a = Math.max(0, lb.life / lb.maxLife);
      const pts = [{ x: s.sx, y: s.sy }];
      for (let i = 1; i < 4; i++) {
        const f = i / 4;
        pts.push({
          x: lerp(s.sx, e.sx, f) + (Math.random() - 0.5) * 18,
          y: lerp(s.sy, e.sy, f) + (Math.random() - 0.5) * 12
        });
      }
      pts.push({ x: e.sx, y: e.sy });

      const strokeChain = (lw, col, alphaMul) => {
        combatFxGfx.lineStyle(lw, col, a * alphaMul);
        combatFxGfx.beginPath();
        combatFxGfx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) combatFxGfx.lineTo(pts[i].x, pts[i].y);
        combatFxGfx.strokePath();
      };
      strokeChain(6.5, 0x38BDF8, 0.75);
      strokeChain(3.2, 0xE0F2FE, 0.95);
      strokeChain(1.5, 0xFFFFFF, 1.0);
    }

    for (const pt of G.particles) {
      const sp = w2s(view, pt.x, pt.y);
      const frac = Math.max(0, pt.life / pt.maxLife);
      const col = hexToNum(pt.color);

      if (pt.pop) {
        const sc = Math.sin(frac * Math.PI);
        combatFxGfx.fillStyle(col, frac);
        combatFxGfx.fillCircle(sp.sx, sp.sy, pt.radius * view.tile * (0.4 + 0.8 * sc));
      } else if (pt.ring) {
        combatFxGfx.lineStyle(4.2 * frac, col, frac);
        combatFxGfx.strokeCircle(sp.sx, sp.sy, pt.radius * view.tile * (0.35 + 0.72 * (1 - frac)));
      } else if (pt.soul) {
        const sr = pt.size * view.tile * (0.75 + 0.35 * (1 - frac));
        combatFxGfx.fillStyle(col, frac * 0.85);
        combatFxGfx.fillCircle(sp.sx, sp.sy, sr);
        combatFxGfx.fillStyle(0xFFFFFF, frac * 0.9);
        combatFxGfx.fillCircle(sp.sx - sr * 0.28, sp.sy - sr * 0.1, sr * 0.18);
        combatFxGfx.fillCircle(sp.sx + sr * 0.28, sp.sy - sr * 0.1, sr * 0.18);
      } else if (pt.shape === 'bone' || pt.shape === 'plank' || pt.shape === 'shard') {
        const s = pt.size * view.tile;
        combatFxGfx.fillStyle(col, frac);
        combatFxGfx.fillRect(sp.sx - s * 0.8, sp.sy - s * 0.32, s * 1.6, s * 0.64);
      } else {
        combatFxGfx.fillStyle(col, frac);
        combatFxGfx.fillCircle(sp.sx, sp.sy, pt.size * view.tile * Math.max(0.25, frac));
      }
    }

    // 7. Pooled Text Objects
    let txtIdx = 0;
    for (const db of G.deathBombs) {
      const sp = w2s(view, db.x, db.y);
      if (db.isOverload) {
        const pulse = 0.8 + Math.sin(nowMs * 0.03) * 0.25;
        combatFxGfx.fillStyle(0x581C87, 0.32);
        combatFxGfx.lineStyle(2.4, 0xE879F9, 0.85 * pulse);
        combatFxGfx.fillCircle(sp.sx, sp.sy, db.radius * view.tile * (1 - Math.max(0, db.timer / db.maxTimer) * 0.35));
        combatFxGfx.strokeCircle(sp.sx, sp.sy, db.radius * view.tile);
        combatFxGfx.fillStyle(0x1E1B4B, 1);
        combatFxGfx.lineStyle(2.5, 0xF472B6, 1);
        combatFxGfx.fillCircle(sp.sx, sp.sy, view.tile * 0.65 * pulse);
        combatFxGfx.strokeCircle(sp.sx, sp.sy, view.tile * 0.65 * pulse);
      } else {
        combatFxGfx.fillStyle(0x1E293B, 1);
        combatFxGfx.lineStyle(2, 0xFF7B00, 1);
        combatFxGfx.fillCircle(sp.sx, sp.sy, view.tile * 0.52);
        combatFxGfx.strokeCircle(sp.sx, sp.sy, view.tile * 0.52);
      }
      const txt = getPooledText(scene, txtIdx++);
      txt.setPosition(sp.sx, sp.sy).setText(db.isOverload ? db.timer.toFixed(1) : String(Math.ceil(db.timer)))
        .setFontSize(12).setColor(db.isOverload ? '#F9A8D4' : '#FFE066').setAlpha(1).setVisible(true);
    }

    for (const fc of G.flyingCrowns) {
      const p = easeOutQuad(Math.min(1, fc.t / fc.duration));
      const wx = lerp(fc.sx, fc.tx, p);
      const wy = lerp(fc.sy, fc.ty, p) + Math.sin(p * Math.PI) * 3.0;
      const sp = w2s(view, wx, wy);
      const txt = getPooledText(scene, txtIdx++);
      txt.setPosition(sp.sx, sp.sy).setText('👑')
        .setFontSize(Math.round(22 + Math.sin(p * Math.PI) * 14)).setColor('#FFD43B').setAlpha(1).setVisible(true);
    }

    for (const ft of G.floatTexts) {
      const sp = w2s(view, ft.x, ft.y);
      const txt = getPooledText(scene, txtIdx++);
      txt.setPosition(sp.sx, sp.sy).setText(ft.text)
        .setFontSize(Math.max(12, Math.round(view.tile * 0.72)))
        .setColor(ft.color || '#FFFFFF')
        .setAlpha(Math.min(1, (ft.life / ft.maxLife) * 1.6))
        .setVisible(true);
    }

    for (const em of G.emotes) {
      const sp = w2s(view, em.x, em.y);
      combatFxGfx.fillStyle(0xFFFFFF, 1);
      combatFxGfx.lineStyle(2.5, 0x2B3A55, 1);
      combatFxGfx.fillRoundedRect(sp.sx - 20, sp.sy - 26, 40, 34, 10);
      combatFxGfx.strokeRoundedRect(sp.sx - 20, sp.sy - 26, 40, 34, 10);
      const txt = getPooledText(scene, txtIdx++);
      txt.setPosition(sp.sx, sp.sy - 9).setText(em.emoji)
        .setFontSize(20).setColor('#FFFFFF').setAlpha(1).setVisible(true);
    }

    for (let i = txtIdx; i < uiTextPool.length; i++) {
      uiTextPool[i].setVisible(false);
    }

    if (prevHp.size > 160) {
      for (const u of G.units) aliveIds.add(u.id);
      for (const b of G.buildings) aliveIds.add(b.id);
      for (const id of prevHp.keys()) {
        if (!aliveIds.has(id)) {
          prevHp.delete(id);
          flashUntil.delete(id);
          flashCooldown.delete(id);
        }
      }
    }
  }

  return { init, sync, checkHitFlash, resetTrackers, destroy };
})();
