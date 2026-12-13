/* =========================================================================
 * PHASER 3 MULTI-DIRECTIONAL 2.5D ARENA SCENE (RETINA HD + Y-SORTED RIGS)
 * 1. Layer 1 (shadowGfx): ~215° bottom-left soft shadows under towers,
 *    buildings, ground/air units & projectiles + crisp Red/Blue foot rings.
 * 2. Layer 2 (char25d_layer): Retina-HD Y-sorted dynamic 2.5D characters,
 *    rotating building turrets & directional towers (BACK / SIDE / FRONT).
 * 3. Layer 3 (turretGfx / projGfx / CR_FX): Whirlwind/shockwave rings,
 *    projectiles, beams, lightning & particle emitters synced with camera shake.
 * 4. Layer 4 (hpGfx / hpTextPool): Recording-accurate Level 11 square badges
 *    & conditional HP bars at 3x Retina text crispness.
 * ========================================================================= */
'use strict';

window.CR_ARENA_SCENE_FACTORY = function createArenaSceneClass() {
  return class ArenaScene extends Phaser.Scene {
    constructor() {
      super({ key: 'ArenaScene' });
      this.ready = false;
      this.projSprites = new Map();
      this.shadowGfx = null;
      this.charTex = null;
      this.charImg = null;
      this.logicalW = 360;
      this.logicalH = 560;
      this.hdScale = 2.25;
      this.turretGfx = null;
      this.projGfx = null;
      this.hpGfx = null;
      this.hpTextPool = [];
    }

    create() {
      CR_TEXTURES.ensureAll(this);
      this.shadowGfx = this.add.graphics().setDepth(6);
      this.turretGfx = this.add.graphics().setDepth(460);
      this.projGfx = this.add.graphics().setDepth(680);
      this.hpGfx = this.add.graphics().setDepth(700);
      CR_FX.init(this);
      this.ready = true;

      if (window.RENDER && window.RENDER._pendingView) {
        this.applyCameraHD(
          window.RENDER._pendingView.w,
          window.RENDER._pendingView.h,
          window.RENDER.hdScale || 2.25
        );
        this.rebuildBackground(window.RENDER._pendingView);
      } else {
        this.ensureCharLayer(360, 560, 2.25);
      }
    }

    ensureCharLayer(logicalW, logicalH, hdScale) {
      this.logicalW = Math.max(1, Math.round(logicalW));
      this.logicalH = Math.max(1, Math.round(logicalH));
      this.hdScale = hdScale || 2.25;
      const fbW = Math.max(1, Math.round(this.logicalW * this.hdScale));
      const fbH = Math.max(1, Math.round(this.logicalH * this.hdScale));

      if (!this.charTex) {
        if (this.textures.exists('char25d_layer')) {
          this.textures.remove('char25d_layer');
        }
        this.charTex = this.textures.createCanvas('char25d_layer', fbW, fbH);
        this.charImg = this.add.image(0, 0, 'char25d_layer')
          .setOrigin(0, 0)
          .setDisplaySize(this.logicalW, this.logicalH)
          .setDepth(300);
      } else if (this.charTex.width !== fbW || this.charTex.height !== fbH) {
        this.charTex.setSize(fbW, fbH);
        if (this.charImg) {
          this.charImg.setDisplaySize(this.logicalW, this.logicalH);
        }
      }
    }

    applyCameraHD(logicalW, logicalH, hdScale) {
      if (!this.cameras || !this.cameras.main) return;
      const fbW = Math.max(1, Math.round(logicalW * hdScale));
      const fbH = Math.max(1, Math.round(logicalH * hdScale));
      this.cameras.main.setViewport(0, 0, fbW, fbH);
      this.cameras.main.setOrigin(0, 0);
      this.cameras.main.setZoom(hdScale);
      this.cameras.main.setScroll(0, 0);
      this.ensureCharLayer(logicalW, logicalH, hdScale);
    }

    rebuildBackground(view) {
      if (!this.ready || !view) return;
      this.ensureCharLayer(view.w, view.h, window.RENDER ? window.RENDER.hdScale : this.hdScale);
      CR_ARENA_BG.build(this, view);
    }

    clearMatchEntities() {
      for (const s of this.projSprites.values()) s.destroy();
      this.projSprites.clear();
      for (const t of this.hpTextPool) t.setVisible(false);
      if (this.charTex) {
        const c = this.charTex.getContext();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, this.charTex.width, this.charTex.height);
        this.charTex.refresh();
      }
      CR_FX.resetTrackers();
    }

    w2s(view, wx, wy) {
      const flipped = window.CR_MP && CR_MP.isFlipped();
      const dx = flipped ? (CONFIG.gridW - wx) : wx;
      const dy = flipped ? (CONFIG.gridH - wy) : wy;
      return {
        sx: view.ox + dx * view.tile,
        sy: view.oy + (CONFIG.gridH - dy) * view.tile
      };
    }

    getHpText(idx) {
      while (this.hpTextPool.length <= idx) {
        const t = this.add.text(0, 0, '', {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '11px',
          fontStyle: '900',
          color: '#FFFFFF',
          stroke: '#0B1324',
          strokeThickness: 3.2,
          resolution: 3
        }).setOrigin(0.5, 0.5).setDepth(715).setVisible(false);
        this.hpTextPool.push(t);
      }
      return this.hpTextPool[idx];
    }

    resolveFlashMode(isFlashing, spellLit) {
      if (isFlashing) return 'HIT';
      if (spellLit) return 'SPELL';
      return null;
    }

    syncFrame(alpha, view, dt, nowMs) {
      if (!this.ready || typeof G === 'undefined' || !G) return;

      CR_ARENA_BG.update(dt);
      this.shadowGfx.clear();
      this.turretGfx.clear();
      this.projGfx.clear();
      this.hpGfx.clear();

      this.ensureCharLayer(view.w, view.h, window.RENDER ? window.RENDER.hdScale : this.hdScale);
      const charCtx = this.charTex.getContext();
      charCtx.setTransform(1, 0, 0, 1, 0, 0);
      charCtx.clearRect(0, 0, this.charTex.width, this.charTex.height);
      charCtx.setTransform(this.hdScale, 0, 0, this.hdScale, 0, 0);
      charCtx.imageSmoothingEnabled = true;
      charCtx.imageSmoothingQuality = 'high';

      const drawList = [];
      const t = view.tile;
      const flipped = window.CR_MP && CR_MP.isFlipped();
      const localTeam = (window.CR_MP && CR_MP.getLocalTeam) ? CR_MP.getLocalTeam() : 'BLUE';
      const visTeam = (logicalTeam) => (flipped ? (logicalTeam === 'RED' ? 'BLUE' : 'RED') : logicalTeam);
      let hpTxtIdx = 0;

      // -----------------------------------------------------------------
      // 1. CROWN TOWERS & RUBBLE (2.5D Keep + Directional Princess / King)
      // -----------------------------------------------------------------
      for (const tw of G.towers) {
        const pt = this.w2s(view, tw.x, tw.y);
        const sz = tw.radius * 2 * t;

        if (!tw.alive) {
          drawList.push({
            layer: 0,
            sortY: pt.sy,
            draw: (c) => CR_CHAR_25D.drawTower(c, {
              kind: tw.kind, team: visTeam(tw.team), sx: pt.sx, sy: pt.sy, tile: t, alive: false
            })
          });
          continue;
        }

        // Bottom-left (~215°) soft cast shadow (matched to sleeker ~0.83x tower visual scale)
        this.shadowGfx.fillStyle(0x12240A, 0.36);
        this.shadowGfx.fillEllipse(pt.sx - sz * 0.11, pt.sy + sz * 0.21, sz * 0.88, sz * 0.56);

        const flash = CR_FX.checkHitFlash(tw.id, tw.hp, tw.hitFlash, nowMs, false);
        let spellLit = false;
        if (G.spellHighlight && tw.team !== localTeam) {
          if (Math.hypot(tw.x - G.spellHighlight.x, tw.y - G.spellHighlight.y) <= G.spellHighlight.radius + tw.radius) {
            spellLit = true;
          }
        }
        const rawAim = lerpAngle(
          tw.prevAimAngle !== undefined ? tw.prevAimAngle : (tw.team === 'BLUE' ? Math.PI * 0.5 : -Math.PI * 0.5),
          tw.aimAngle !== undefined ? tw.aimAngle : (tw.team === 'BLUE' ? Math.PI * 0.5 : -Math.PI * 0.5),
          alpha
        );
        const aim = flipped ? (rawAim + Math.PI) : rawAim;
        const fMode = this.resolveFlashMode(flash.isFlashing, spellLit);

        drawList.push({
          layer: 1,
          sortY: pt.sy,
          draw: (c) => CR_CHAR_25D.drawTower(c, {
            kind: tw.kind,
            team: visTeam(tw.team),
            sx: pt.sx,
            sy: pt.sy,
            tile: t,
            alive: true,
            state: tw.state,
            hasTarget: Boolean(tw.targetId),
            aimAngle: aim,
            attackTimer: tw.attackTimer,
            hitSpeed: tw.hitSpeed,
            recoilAnim: tw.recoilAnim || 0,
            activateTimer: tw.activateTimer || 0,
            flashMode: fMode,
            nowMs
          })
        });

        // Recording-accurate Tower HP Bar: Self ALWAYS Blue (bottom), Opponent ALWAYS Red (top)!
        const isBlue = visTeam(tw.team) === 'BLUE';
        const isBottomSide = isBlue;
        if (tw.kind === 'KING' && tw.state === 'DORMANT') {
          const badgeY = isBottomSide ? (pt.sy + sz * 0.43) : (pt.sy - sz * 0.52);
          this.drawCrown11Badge(pt.sx, badgeY, hpTxtIdx++);
        } else {
          const barW = tw.kind === 'KING' ? t * 2.85 : t * 2.40;
          const barH = 9.5;
          const bx = pt.sx - barW * 0.5 + 6;
          const by = (tw.kind === 'PRINCESS' && isBottomSide)
            ? (pt.sy + sz * 0.37)
            : Math.max(view.oy + 12, pt.sy - sz * 0.61);
          const ratio = Math.max(0, tw.hp / tw.maxHp);
          const dispRatio = Math.max(ratio, tw.displayHp / tw.maxHp);

          this.hpGfx.fillStyle(0x0B1324, 0.92);
          this.hpGfx.fillRoundedRect(bx - 1.5, by - 1.5, barW + 3, barH + 3, 4);
          if (dispRatio > ratio + 0.002) {
            this.hpGfx.fillStyle(0xFFF5D6, 1);
            this.hpGfx.fillRoundedRect(bx, by, barW * dispRatio, barH, 3);
          }
          const fillW = barW * ratio;
          if (fillW > 0.5) {
            this.hpGfx.fillStyle(isBlue ? 0x4CC3FF : 0xFF5C6C, 1);
            this.hpGfx.fillRect(bx, by, fillW, barH * 0.52);
            this.hpGfx.fillStyle(isBlue ? 0x0E7AE6 : 0xD91E2E, 1);
            this.hpGfx.fillRect(bx, by + barH * 0.52, fillW, barH * 0.48);
          }

          this.drawCrown11Badge(bx - 5, by + barH * 0.5, hpTxtIdx++);
          const hpTxt = this.getHpText(hpTxtIdx++);
          hpTxt.setPosition(bx + barW * 0.48, by + barH * 0.5)
            .setText(String(Math.ceil(tw.hp)))
            .setFontSize(10.5).setColor('#FFFFFF').setVisible(true);
        }
      }

      // -----------------------------------------------------------------
      // 2. BUILDINGS (2.5D Architecture + Independent Rotating Turrets)
      // -----------------------------------------------------------------
      const bMetrics = CR_CHAR_25D.computeBuildingMetrics(t);
      for (const b of G.buildings) {
        if (!b.alive) continue;
        const pt = this.w2s(view, b.x, b.y);

        this.shadowGfx.fillStyle(0x12240A, 0.36);
        this.shadowGfx.fillEllipse(
          pt.sx - bMetrics.bUnit * 0.18,
          pt.sy + bMetrics.bUnit * 0.36,
          bMetrics.shadowW,
          bMetrics.shadowH
        );

        const flash = CR_FX.checkHitFlash(b.id, b.hp, b.hitFlash, nowMs, true);
        let spellLit = false;
        if (G.spellHighlight && b.team !== localTeam) {
          if (Math.hypot(b.x - G.spellHighlight.x, b.y - G.spellHighlight.y) <= G.spellHighlight.radius + b.radius) {
            spellLit = true;
          }
        }
        const fMode = this.resolveFlashMode(flash.isFlashing, spellLit);
        const rawBAim = b.aimAngle !== undefined
          ? b.aimAngle
          : (b.team === 'BLUE' ? Math.PI * 0.5 : -Math.PI * 0.5);
        const aim = flipped ? (rawBAim + Math.PI) : rawBAim;

        drawList.push({
          layer: 1,
          sortY: pt.sy,
          draw: (c) => CR_CHAR_25D.drawBuilding(c, {
            cardId: b.cardId,
            team: visTeam(b.team),
            sx: pt.sx,
            sy: pt.sy,
            tile: t,
            aimAngle: aim,
            recoilTimer: b.recoilTimer || 0,
            infernoTime: b.infernoTime || 0,
            dormant: b.state === 'DORMANT',
            flashMode: fMode,
            nowMs,
            alpha: b.state === 'SPAWNING' ? 0.68 : 1
          })
        });

        if (b.cardId === 'goblin_hut' && b.state === 'DORMANT') {
          const zTxt = this.getHpText(hpTxtIdx++);
          const bob = Math.sin(nowMs * 0.005) * 3;
          zTxt.setPosition(pt.sx + bMetrics.bUnit * 0.65, pt.sy - bMetrics.bUnit * 0.85 + bob)
            .setText('Zzz').setFontSize(11).setColor('#E0F2FE').setVisible(true);
        }

        const isBlue = visTeam(b.team) === 'BLUE';
        const bw = t * 2.15;
        const bh = 5.5;
        const bx = pt.sx - bw * 0.5 + 6;
        const by = pt.sy - bMetrics.hpOffsetY;
        const ratio = Math.max(0, b.hp / b.maxHp);
        const dispRatio = Math.max(ratio, b.displayHp / b.maxHp);

        this.hpGfx.fillStyle(0x0A0F1D, 0.88);
        this.hpGfx.fillRoundedRect(bx - 1, by - 1, bw + 2, bh + 5, 2);
        if (dispRatio > ratio + 0.004) {
          this.hpGfx.fillStyle(0xFFF5D6, 1);
          this.hpGfx.fillRect(bx, by, bw * dispRatio, bh);
        }
        this.hpGfx.fillStyle(isBlue ? 0x38BDF8 : 0xFF4D5E, 1);
        this.hpGfx.fillRect(bx, by, bw * ratio, bh);
        const lifeRatio = Math.max(0, b.remainingLife / b.lifetime);
        this.hpGfx.fillStyle(0xE2E8F0, 0.95);
        this.hpGfx.fillRect(bx, by + bh + 1, bw * lifeRatio, 2);
        this.drawUnitLevelBadge(bx - 8, by + bh * 0.5, isBlue, hpTxtIdx++);
      }

      // -----------------------------------------------------------------
      // 3. MULTI-DIRECTIONAL 2.5D TROOPS (BACK / SIDE / FRONT + LIMB ANIMS)
      // -----------------------------------------------------------------
      for (const u of G.units) {
        if (!u.alive) continue;

        const ix = lerp(u.prevX, u.x, alpha);
        const iy = lerp(u.prevY, u.y, alpha);
        const walkPhase = lerp(u.prevWalkPhase, u.walkPhase, alpha);
        const jumpArc = (u.state === 'JUMPING_RIVER' && u.jumpDur > 0)
          ? Math.sin(Math.min(1, u.jumpTimer / u.jumpDur) * Math.PI) * 1.45
          : 0;
        const leapArc = (u.state === 'LEAPING' && u.leapDur > 0)
          ? Math.sin(Math.min(1, u.leapT / u.leapDur) * Math.PI) * 1.35
          : 0;
        const mkJumpArc = (u.state === 'MK_JUMPING' && u.mkJumpDur > 0)
          ? Math.sin(Math.min(1, u.mkJumpT / u.mkJumpDur) * Math.PI) * 2.35
          : 0;
        const isAir = u.movementLayer === 'AIR';
        const airOffset = (isAir ? 1.55 : 0) + jumpArc + leapArc + mkJumpArc;

        const groundPt = this.w2s(view, ix, iy);
        const pt = { sx: groundPt.sx, sy: groundPt.sy - airOffset * t };

        const jumpScale = 1 + (jumpArc + leapArc) * 0.18 + (mkJumpArc > 0 ? (mkJumpArc / 2.35) * 0.35 : 0);
        const spawnAge = Math.max(0, (G.elapsed || 0) - (u.spawnTime || 0));
        const spawnBounce = spawnAge < 0.26
          ? (0.55 + Math.sin((spawnAge / 0.26) * Math.PI * 0.72) * 0.58)
          : 1.0;

        const um = CR_CHAR_25D.computeUnitMetrics(u.cardId, u.radius, t, jumpScale * spawnBounce);
        const scalePx = um.scalePx;
        const footRad = um.footRad;
        const vTeam = visTeam(u.team);
        const isBlue = vTeam === 'BLUE';

        // LAYER 1: ~215° Bottom-Left Ground Drop-Shadow + Crisp Team Foot Ring
        this.shadowGfx.fillStyle(0x112209, isAir ? 0.34 : 0.40);
        this.shadowGfx.fillEllipse(
          groundPt.sx - footRad * 0.20,
          groundPt.sy + (isAir ? 2 : footRad * 0.36),
          footRad * (isAir ? 1.25 : 1.48),
          footRad * (isAir ? 0.62 : 0.72)
        );
        this.shadowGfx.lineStyle(2.0, isBlue ? 0x2B88FF : 0xE83535, 0.80);
        this.shadowGfx.strokeEllipse(
          groundPt.sx,
          groundPt.sy + (isAir ? 0 : footRad * 0.32),
          footRad * 1.36,
          footRad * 0.66
        );

        const moving = u.state === 'MOVING' || u.state === 'CHASING';
        const bob = isAir
          ? Math.sin(nowMs * 0.008 + u.id) * 3.0
          : (moving ? Math.abs(Math.sin(walkPhase)) * (u.cardId === 'giant' ? 2.2 : 3.2) : 0);

        const swingProg = (u.swingTimer > 0 && u.swingDuration > 0)
          ? Math.sin((1 - u.swingTimer / u.swingDuration) * Math.PI)
          : 0;
        const defaultFacing = u.team === 'BLUE' ? Math.PI * 0.5 : -Math.PI * 0.5;
        const rawFacing = lerpAngle(
          u.prevFacing !== undefined ? u.prevFacing : defaultFacing,
          u.facing !== undefined ? u.facing : defaultFacing,
          alpha
        );
        const facingAngle = flipped ? (rawFacing + Math.PI) : rawFacing;

        // Melee forward lunge (Ranged units stay planted or kick back via recoil!)
        const isRanged = u.projectileSpeed > 0;
        const lungeDist = isRanged ? 0 : (swingProg * t * 0.28);
        const lungeX = Math.cos(facingAngle) * lungeDist;
        const lungeY = -Math.sin(facingAngle) * lungeDist;

        const flash = CR_FX.checkHitFlash(u.id, u.hp + (u.shieldHp || 0), u.hitFlash, nowMs, false);
        let spellLit = false;
        if (G.spellHighlight && u.team !== localTeam) {
          if (Math.hypot(u.x - G.spellHighlight.x, u.y - G.spellHighlight.y) <= G.spellHighlight.radius + u.radius) {
            spellLit = true;
          }
        }
        const fMode = this.resolveFlashMode(flash.isFlashing, spellLit);
        const drawX = pt.sx + lungeX;
        const drawY = pt.sy - um.bodyLift - bob + lungeY;

        drawList.push({
          layer: isAir ? 2 : 1,
          sortY: groundPt.sy,
          draw: (c) => CR_CHAR_25D.drawUnit(c, {
            cardId: u.cardId,
            team: vTeam,
            sx: drawX,
            sy: drawY,
            scalePx,
            facingAngle,
            walkPhase,
            moving,
            isAttacking: u.state === 'ATTACKING',
            attackTimer: u.attackTimer,
            hitSpeed: u.hitSpeed,
            swingTimer: u.swingTimer || 0,
            swingDuration: u.swingDuration || 0.32,
            muzzleFlash: u.muzzleFlash || 0,
            charging: Boolean(u.charging),
            hasShield: (u.shieldHp || 0) > 0,
            summonAnim: u.summonAnim || 0,
            mkCharging: u.state === 'MK_CHARGING',
            mkAltHand: u.mkAltHand || 0,
            flashMode: fMode,
            nowMs,
            unitId: u.id,
            alpha: u.state === 'SPAWNING' ? 0.68 : 1
          })
        });

        // Dynamic Weapon Swing Rings & Charge Aura
        if (u.charging) {
          this.turretGfx.lineStyle(2.5, 0xFFE066, 0.9);
          this.turretGfx.strokeCircle(drawX, drawY, footRad * 1.15);
        }
        if (swingProg > 0.15) {
          if (u.cardId === 'valkyrie') {
            this.turretGfx.lineStyle(5 * swingProg, 0xFF7B00, 0.88 * swingProg);
            this.turretGfx.strokeCircle(drawX, drawY, u.whirlwindRadius * t * 0.85);
            this.turretGfx.lineStyle(2.2 * swingProg, 0xFFFBEB, 0.95 * swingProg);
            this.turretGfx.strokeCircle(drawX, drawY, u.whirlwindRadius * t * 0.78);
          } else if (u.cardId === 'hog_rider' || u.cardId === 'giant' || u.cardId === 'goblin_brawler') {
            this.turretGfx.lineStyle(3.2 * swingProg, 0xFEF08A, 0.82 * swingProg);
            this.turretGfx.strokeCircle(
              drawX + Math.cos(facingAngle) * t * 0.45,
              drawY - Math.sin(facingAngle) * t * 0.45,
              footRad * 0.85
            );
          }
        }

        // Recording-Accurate Level 11 Square Badge + Conditional HP Bar + Silver Shield Bar!
        const headY = drawY - um.headOffset;
        const hasActiveShield = (u.shieldHp || 0) > 0;
        const shieldDamaged = (u.maxShieldHp || 0) > 0 && (u.shieldHp < u.maxShieldHp || u.displayShieldHp < u.maxShieldHp);
        const hpDamaged = (u.hp < u.maxHp || u.displayHp < u.maxHp);
        const showBar = hpDamaged || shieldDamaged;

        if (!showBar) {
          this.drawUnitLevelBadge(drawX, headY, isBlue, hpTxtIdx++);
          if (hasActiveShield) {
            // Crisp silver-white Shield Icon Pip right beside the Level 11 badge!
            this.hpGfx.fillStyle(0xE2E8F0, 0.96);
            this.hpGfx.lineStyle(1.3, 0x090F1E, 0.95);
            this.hpGfx.fillRoundedRect(drawX + 6.5, headY - 4.2, 6.5, 8.4, 2);
            this.hpGfx.strokeRoundedRect(drawX + 6.5, headY - 4.2, 6.5, 8.4, 2);
          }
        } else {
          const bw = Math.max(20, footRad * 1.95);
          const bh = 4.5;
          const totalW = 12 + bw;
          const badgeX = drawX - totalW * 0.5 + 5;
          const bx = badgeX + 7;
          const by = headY - bh * 0.5;
          const ratio = Math.max(0, u.hp / u.maxHp);
          const dispRatio = Math.max(ratio, u.displayHp / u.maxHp);

          this.hpGfx.fillStyle(0x090E1A, 0.88);
          this.hpGfx.fillRoundedRect(bx - 1, by - 1 - (hasActiveShield ? 4.5 : 0), bw + 2, bh + 2 + (hasActiveShield ? 4.5 : 0), 2);
          if (dispRatio > ratio + 0.005) {
            this.hpGfx.fillStyle(0xFFF5D6, 1);
            this.hpGfx.fillRect(bx, by, bw * dispRatio, bh);
          }
          this.hpGfx.fillStyle(isBlue ? 0x38BDF8 : 0xFF4D5E, 1);
          this.hpGfx.fillRect(bx, by, bw * ratio, bh);

          // Silver-White Independent Shield HP Bar right above base HP bar!
          if (hasActiveShield && u.maxShieldHp > 0) {
            const sRatio = Math.max(0, u.shieldHp / u.maxShieldHp);
            const sDisp = Math.max(sRatio, (u.displayShieldHp || u.shieldHp) / u.maxShieldHp);
            if (sDisp > sRatio + 0.005) {
              this.hpGfx.fillStyle(0xFFFFFF, 0.7);
              this.hpGfx.fillRect(bx, by - 4, bw * sDisp, 3.2);
            }
            this.hpGfx.fillStyle(0xE2E8F0, 1);
            this.hpGfx.fillRect(bx, by - 4, bw * sRatio, 3.2);
          }
          this.drawUnitLevelBadge(badgeX, headY, isBlue, hpTxtIdx++);
        }
      }

      // Painter's Algorithm Y-Sort across Rubble -> Ground Towers/Buildings/Units -> Air Units!
      drawList.sort((a, b) => (a.layer - b.layer) || (a.sortY - b.sortY));
      for (let i = 0; i < drawList.length; i++) {
        drawList[i].draw(charCtx);
      }
      this.charTex.refresh();

      for (let i = hpTxtIdx; i < this.hpTextPool.length; i++) {
        this.hpTextPool[i].setVisible(false);
      }

      // -----------------------------------------------------------------
      // 4. PROJECTILES (WITH GROUND DROP-SHADOWS + 3D FIREBALL/ROCKET)
      // -----------------------------------------------------------------
      this.drawProjectiles(view, alpha, nowMs);

      // -----------------------------------------------------------------
      // 5. REACTIVE BATTLE FX (MUZZLE PUFFS, ELIXIR DEATH SMOKE, SHAKE)
      // -----------------------------------------------------------------
      CR_FX.sync(this, G, view, alpha, nowMs);
    }

    drawUnitLevelBadge(cx, cy, isBlue, txtIdx) {
      const s = 11.5;
      this.hpGfx.fillStyle(isBlue ? 0x1A78E8 : 0xDC2626, 0.96);
      this.hpGfx.lineStyle(1.3, 0x090F1E, 0.95);
      this.hpGfx.fillRoundedRect(cx - s * 0.5, cy - s * 0.5, s, s, 2.5);
      this.hpGfx.strokeRoundedRect(cx - s * 0.5, cy - s * 0.5, s, s, 2.5);
      const txt = this.getHpText(txtIdx);
      txt.setPosition(cx, cy + 0.3).setText('11').setFontSize(8.5).setColor('#FFFFFF').setVisible(true);
    }

    drawCrown11Badge(cx, cy, txtIdx) {
      this.hpGfx.fillStyle(0xFACC15, 1);
      this.hpGfx.lineStyle(1.6, 0x451A03, 1);
      this.hpGfx.fillRoundedRect(cx - 8, cy - 7.5, 16, 15, 3);
      this.hpGfx.strokeRoundedRect(cx - 8, cy - 7.5, 16, 15, 3);
      const txt = this.getHpText(txtIdx);
      txt.setPosition(cx, cy + 0.5).setText('11').setFontSize(9).setColor('#FFFCE6').setVisible(true);
    }

    drawProjectiles(view, alpha, nowMs) {
      void nowMs;
      const t = view.tile;
      const flipped = window.CR_MP && CR_MP.isFlipped();
      const visBlue = (logicalTeam) => (flipped ? logicalTeam === 'RED' : logicalTeam === 'BLUE');
      const activeProjIds = new Set();

      for (const p of G.projectiles) {
        activeProjIds.add(p.id);
        const ix = lerp(p.prevX, p.x, alpha);
        const iy = lerp(p.prevY, p.y, alpha);
        const it = lerp(p.prevT, p.t, alpha);
        const u = Math.min(1, it / p.duration);
        const arcZ = 4 * (p.arcHeight || 0.8) * u * (1 - u);
        const groundPt = this.w2s(view, ix, iy);
        const pt = { sx: groundPt.sx, sy: groundPt.sy - arcZ * 0.45 * t };
        const rawAng = Math.atan2(p.ty - p.sy, p.tx - p.sx);
        const ang = flipped ? (rawAng + Math.PI) : rawAng;
        const pIsBlue = visBlue(p.team);

        this.shadowGfx.fillStyle(0x0E1F08, 0.30);
        this.shadowGfx.fillEllipse(
          groundPt.sx - 3,
          groundPt.sy + 3,
          (p.kind === 'FIREBALL' || p.kind === 'ROCKET' || p.kind === 'GOBLIN_BARREL') ? 14 : 7,
          (p.kind === 'FIREBALL' || p.kind === 'ROCKET' || p.kind === 'GOBLIN_BARREL') ? 7 : 3.5
        );

        if (p.kind === 'FIREBALL' || p.kind === 'ARROWS_VOLLEY' || p.kind === 'ROCKET' || p.kind === 'GOBLIN_BARREL') {
          const tp = this.w2s(view, p.tx, p.ty);
          const rad = (p.radius || 1.5) * t;
          const col = pIsBlue ? 0x60B8FF : 0xFF5A78;
          this.projGfx.fillStyle(col, 0.12);
          this.projGfx.lineStyle(2, col, 0.78);
          this.projGfx.fillCircle(tp.sx, tp.sy, rad);
          this.projGfx.strokeCircle(tp.sx, tp.sy, rad);
          this.projGfx.strokeCircle(tp.sx, tp.sy, rad * u);
        }

        if (p.trail && p.trail.length > 1) {
          for (let i = 1; i < p.trail.length; i++) {
            const a = this.w2s(view, p.trail[i - 1].x, p.trail[i - 1].y);
            const b = this.w2s(view, p.trail[i].x, p.trail[i].y);
            const frac = i / p.trail.length;
            const col = p.kind === 'FIREBALL' ? 0xFF8800
              : p.kind === 'ROCKET' ? 0xCBD5E1
              : p.kind === 'BULLET' ? 0xFFE66E
              : p.kind === 'DARK_ORB' ? 0xC84BFF : 0xFFFFFF;
            const lw = (p.kind === 'FIREBALL' || p.kind === 'ROCKET' ? 8 : 2.6) * frac;
            this.projGfx.lineStyle(lw, col, frac * 0.55);
            this.projGfx.lineBetween(a.sx, a.sy, b.sx, b.sy);
          }
        }

        if (p.kind === 'FIREBALL' || p.kind === 'ROCKET') {
          let ps = this.projSprites.get(p.id);
          const key = p.kind === 'FIREBALL' ? 'proj_fireball' : 'proj_rocket';
          if (!ps) {
            ps = this.add.image(pt.sx, pt.sy, key).setDepth(685);
            this.projSprites.set(p.id, ps);
          }
          const sz = p.kind === 'ROCKET' ? t * 2.2 : t * 2.1;
          ps.setPosition(pt.sx, pt.sy)
            .setDisplaySize(sz, sz)
            .setRotation(-ang + (p.kind === 'FIREBALL' ? Math.PI * 0.5 : 0))
            .setVisible(true);
          continue;
        }

        if (p.kind === 'GOBLIN_BARREL') {
          // Tumbling Iron-Banded Wooden Goblin Barrel soaring along high parabolic arc!
          const bRad = Math.max(9, t * 0.54) * (1 + arcZ * 0.08);
          const spin = nowMs * 0.014 + p.id;
          const dx = Math.cos(spin) * bRad * 0.72;
          const dy = Math.sin(spin) * bRad * 0.72;
          this.projGfx.fillStyle(0x9A5F33, 1);
          this.projGfx.lineStyle(2, 0x1E1B18, 1);
          this.projGfx.fillCircle(pt.sx, pt.sy, bRad);
          this.projGfx.strokeCircle(pt.sx, pt.sy, bRad);
          // Iron barrel hoops spinning!
          this.projGfx.lineStyle(2.6, 0x94A3B8, 1);
          this.projGfx.lineBetween(pt.sx - dx, pt.sy - dy, pt.sx + dx, pt.sy + dy);
          this.projGfx.lineStyle(2.0, pIsBlue ? 0x38BDF8 : 0xFF4D5E, 0.95);
          this.projGfx.strokeCircle(pt.sx, pt.sy, bRad * 0.56);
          continue;
        }

        if (p.kind === 'VENOM_ORB') {
          this.projGfx.fillStyle(0xA3E635, 1);
          this.projGfx.fillCircle(pt.sx, pt.sy, 5.2);
        } else if (p.kind === 'BOMB' || p.kind === 'MORTAR_SHELL') {
          const rad = p.kind === 'MORTAR_SHELL' ? 6.8 : 5.2;
          this.projGfx.fillStyle(0x1E293B, 1);
          this.projGfx.lineStyle(1.5, 0x94A3B8, 1);
          this.projGfx.fillCircle(pt.sx, pt.sy, rad);
          this.projGfx.strokeCircle(pt.sx, pt.sy, rad);
          this.projGfx.fillStyle(0xFACC15, 1);
          this.projGfx.fillCircle(pt.sx - 2, pt.sy - rad, 2.2);
        } else if (p.kind === 'FIRE_ORB') {
          this.projGfx.fillStyle(0xFF7B00, 0.95);
          this.projGfx.fillCircle(pt.sx, pt.sy, 5.8);
          this.projGfx.fillStyle(0xFFFBEB, 1);
          this.projGfx.fillCircle(pt.sx, pt.sy, 2.8);
        } else if (p.kind === 'BULLET') {
          this.projGfx.fillStyle(0x475569, 1);
          this.projGfx.fillCircle(pt.sx, pt.sy, 3.6);
          this.projGfx.fillStyle(0xFFE066, 0.9);
          this.projGfx.fillCircle(pt.sx + 1, pt.sy - 1, 1.8);
        } else if (p.kind === 'DARK_ORB') {
          this.projGfx.fillStyle(0x9333EA, 0.95);
          this.projGfx.fillCircle(pt.sx, pt.sy, 4.2);
        } else if (p.kind === 'CANNONBALL') {
          this.projGfx.fillStyle(0x1E293B, 1);
          this.projGfx.lineStyle(1.3, 0xCBD5E1, 0.9);
          this.projGfx.fillCircle(pt.sx, pt.sy, 5.2);
          this.projGfx.strokeCircle(pt.sx, pt.sy, 5.2);
        } else if (p.kind === 'ARROWS_VOLLEY') {
          const tipCol = pIsBlue ? 0x38BDF8 : 0xFF5268;
          const dx = Math.cos(ang) * 9, dy = -Math.sin(ang) * 9;
          for (let k = -2; k <= 2; k++) {
            const ox = -Math.sin(ang) * k * 5, oy = -Math.cos(ang) * k * 5;
            this.projGfx.lineStyle(2, 0x7C4A21, 1);
            this.projGfx.lineBetween(pt.sx + ox - dx, pt.sy + oy - dy, pt.sx + ox + dx, pt.sy + oy + dy);
            this.projGfx.fillStyle(0xE2E8F0, 1);
            this.projGfx.fillCircle(pt.sx + ox + dx, pt.sy + oy + dy, 2.2);
            this.projGfx.fillStyle(tipCol, 1);
            this.projGfx.fillCircle(pt.sx + ox - dx, pt.sy + oy - dy, 2.4);
          }
        } else {
          // Crisp wooden arrow with white feathers & steel tip
          const dx = Math.cos(ang) * 8.0, dy = -Math.sin(ang) * 8.0;
          this.projGfx.lineStyle(2.2, 0x8B5A2B, 1);
          this.projGfx.lineBetween(pt.sx - dx, pt.sy - dy, pt.sx + dx, pt.sy + dy);
          this.projGfx.fillStyle(0xFFFFFF, 0.96);
          this.projGfx.fillCircle(pt.sx - dx, pt.sy - dy, 2.5);
          this.projGfx.fillStyle(0xE2E8F0, 1);
          this.projGfx.fillCircle(pt.sx + dx, pt.sy + dy, 2.1);
        }
      }

      for (const [id, s] of this.projSprites.entries()) {
        if (!activeProjIds.has(id)) {
          s.destroy();
          this.projSprites.delete(id);
        }
      }
    }
  };
};
