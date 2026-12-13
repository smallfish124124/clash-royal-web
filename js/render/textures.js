/* =========================================================================
 * HIGH-DEFINITION 3D BATTLEFIELD TEXTURE COMPOSITOR (js/render/textures.js)
 * Abolishes primitive geometric circles! Composites genuine alpha-transparent
 * Supercell 3D character, building, Crown Tower, Princess Tower & spell
 * renders with multi-part team banners/accents and specular details.
 * ========================================================================= */
'use strict';

window.CR_TEXTURES = (() => {
  const TEAM_PAL = {
    BLUE: { main: '#2B88FF', light: '#6EC1FF', dark: '#124696', rim: 'rgba(56, 189, 248, 0.92)' },
    RED:  { main: '#E83535', light: '#FF7A7A', dark: '#8E1414', rim: 'rgba(255, 82, 82, 0.92)' }
  };

  function makeCanvasTex(scene, key, w, h, drawFn, forceReplace = false) {
    if (scene.textures.exists(key)) {
      if (!forceReplace) return key;
      scene.textures.remove(key);
    }
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    drawFn(ctx, w, h);
    scene.textures.addCanvas(key, c);
    return key;
  }

  function ensureParticleTextures(scene) {
    makeCanvasTex(scene, 'fx_dot', 24, 24, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.9)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); ctx.fill();
    });

    makeCanvasTex(scene, 'fx_smoke', 44, 44, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(255,255,255,0.9)');
      g.addColorStop(0.52, 'rgba(240,225,250,0.52)');
      g.addColorStop(1, 'rgba(240,225,250,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); ctx.fill();
    });

    makeCanvasTex(scene, 'fx_spark', 24, 24, (ctx, w, h) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(w / 2, 1); ctx.lineTo(w * 0.72, h / 2);
      ctx.lineTo(w / 2, h - 1); ctx.lineTo(w * 0.28, h / 2);
      ctx.closePath();
      ctx.fill();
    });

    makeCanvasTex(scene, 'fx_debris', 16, 16, (ctx, w, h) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(3, 2); ctx.lineTo(13, 4); ctx.lineTo(14, 13); ctx.lineTo(2, 12);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    });
  }

  function ensureProjectileTextures(scene, forceReplace = false) {
    makeCanvasTex(scene, 'proj_fireball', 192, 192, (ctx, w, h) => {
      const spr = window.CR_ASSETS ? CR_ASSETS.getBattleSprite('fireball_proj') : null;
      if (spr) {
        ctx.drawImage(spr, 6, 6, w - 12, h - 12);
      } else {
        const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w * 0.45);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.4, '#FACC15'); g.addColorStop(0.8, '#EA580C'); g.addColorStop(1, 'rgba(234,88,12,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.45, 0, Math.PI * 2); ctx.fill();
      }
    }, forceReplace);

    makeCanvasTex(scene, 'proj_rocket', 224, 224, (ctx, w, h) => {
      const spr = window.CR_ASSETS ? CR_ASSETS.getBattleSprite('rocket_proj') : null;
      if (spr) {
        ctx.drawImage(spr, 6, 6, w - 12, h - 12);
      } else {
        ctx.fillStyle = '#475569';
        ctx.beginPath(); ctx.roundRect(w * 0.25, h * 0.35, w * 0.5, h * 0.3, 8); ctx.fill();
      }
    }, forceReplace);
  }

  function ensureWaterTextures(scene) {
    makeCanvasTex(scene, 'bg_water_tile', 128, 64, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#1284CB');
      grad.addColorStop(0.20, '#1DA8F0');
      grad.addColorStop(0.50, '#2BBBF8');
      grad.addColorStop(0.80, '#19A0E8');
      grad.addColorStop(1, '#1179BD');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(220, 248, 255, 0.38)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      for (const row of [14, 30, 48]) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const y = row + Math.sin((x / w) * Math.PI * 2 + row) * 2.0;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    });

    makeCanvasTex(scene, 'bg_lava_tile', 128, 64, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#EA580C');
      grad.addColorStop(0.22, '#FF7B00');
      grad.addColorStop(0.50, '#FFD000');
      grad.addColorStop(0.78, '#FF7B00');
      grad.addColorStop(1, '#C2410C');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255, 252, 190, 0.65)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      for (const row of [15, 32, 49]) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const y = row + Math.sin((x / w) * Math.PI * 2 + row) * 2.2;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    });

    makeCanvasTex(scene, 'bg_river_neutral', 128, 64, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#B8B8B8');
      grad.addColorStop(0.22, '#E8E8E8');
      grad.addColorStop(0.50, '#FFFFFF');
      grad.addColorStop(0.78, '#E4E4E4');
      grad.addColorStop(1, '#B0B0B0');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });

    makeCanvasTex(scene, 'bg_water_ripple', 128, 64, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.30)';
      for (const [x, y, rx, ry] of [[18, 18, 20, 2.5], [82, 16, 24, 2.5], [46, 34, 26, 3], [92, 48, 20, 2.5]]) {
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      }
    });
  }

  function ensureTowerTextures(scene, forceReplace = false) {
    const towerSpr = window.CR_ASSETS ? CR_ASSETS.getBattleSprite('crown_tower') : null;
    const princessSpr = window.CR_ASSETS ? CR_ASSETS.getBattleSprite('tower_princess') : null;

    for (const team of ['BLUE', 'RED']) {
      const pal = TEAM_PAL[team];

      // Princess Tower (352x352 Retina HD): Official 3D stone Crown Tower + Team cloth drapes + 3D Princess Archer atop!
      makeCanvasTex(scene, `tower_PRINCESS_${team}`, 352, 352, (ctx, w, h) => {
        ctx.scale(2, 2);
        const cx = 88, cy = 88;

        if (towerSpr) {
          ctx.drawImage(towerSpr, cx - 58, cy - 22, 116, 110);
        } else {
          ctx.fillStyle = '#94A3B8';
          ctx.fillRect(cx - 46, cy - 20, 92, 92);
        }

        // Royal team banner drapes on left/right battlements
        ctx.fillStyle = pal.main;
        ctx.strokeStyle = pal.dark;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(cx - 56, cy + 8, 14, 38, 3); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(cx + 42, cy + 8, 14, 38, 3); ctx.fill(); ctx.stroke();

        // Top deck team carpet
        ctx.fillStyle = pal.main;
        ctx.beginPath(); ctx.ellipse(cx, cy - 12, 30, 12, 0, 0, Math.PI * 2); ctx.fill();

        // Official 3D Princess Tower Troop standing atop the battlements!
        if (princessSpr) {
          ctx.save();
          if (team === 'RED') {
            ctx.translate(cx, cy - 34);
            ctx.scale(-1, 1);
            ctx.drawImage(princessSpr, -38, -38, 76, 76);
          } else {
            ctx.drawImage(princessSpr, cx - 38, cy - 72, 76, 76);
          }
          ctx.restore();
        }
      }, forceReplace);

      // King Tower (416x416 Retina HD): Heavy 3D Fortress + Royal Team Roof + King Figure with Gold Crown!
      makeCanvasTex(scene, `tower_KING_${team}`, 416, 416, (ctx, w, h) => {
        ctx.scale(2, 2);
        const cx = 104, cy = 104;

        if (towerSpr) {
          ctx.drawImage(towerSpr, cx - 76, cy - 32, 152, 144);
        } else {
          ctx.fillStyle = '#94A3B8';
          ctx.fillRect(cx - 64, cy - 28, 128, 120);
        }

        // Royal team banners & center crest
        ctx.fillStyle = pal.main;
        ctx.strokeStyle = '#FFD43B';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(cx - 74, cy + 4, 18, 52, 4); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(cx + 56, cy + 4, 18, 52, 4); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(cx - 38, cy - 32, 76, 36, 8); ctx.fill(); ctx.stroke();

        // Royal King character perched on throne deck
        const ky = cy - 32;
        ctx.fillStyle = pal.dark;
        ctx.beginPath(); ctx.ellipse(cx, ky + 12, 22, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FCD4B4';
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, ky - 2, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3B2314';
        ctx.beginPath(); ctx.ellipse(cx, ky + 5, 13, 6.5, 0, 0, Math.PI * 2); ctx.fill();
        // Gleaming 3D Gold Crown
        const cg = ctx.createLinearGradient(cx, ky - 28, cx, ky - 8);
        cg.addColorStop(0, '#FFFBEB'); cg.addColorStop(0.45, '#FFD43B'); cg.addColorStop(1, '#B45309');
        ctx.fillStyle = cg;
        ctx.strokeStyle = '#5C3A00'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 14, ky - 8); ctx.lineTo(cx - 16, ky - 24); ctx.lineTo(cx - 6, ky - 16);
        ctx.lineTo(cx, ky - 27); ctx.lineTo(cx + 6, ky - 16); ctx.lineTo(cx + 16, ky - 24);
        ctx.lineTo(cx + 14, ky - 8); ctx.closePath();
        ctx.fill(); ctx.stroke();
      }, forceReplace);
    }

    // Scorched Stone Rubble
    for (const kind of ['PRINCESS', 'KING']) {
      const sz = kind === 'KING' ? 156 : 124;
      makeCanvasTex(scene, `rubble_${kind}`, sz, sz, (ctx, w, h) => {
        const cx = w / 2, cy = h / 2, r = w * 0.44;
        const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
        g.addColorStop(0, 'rgba(32, 24, 18, 0.86)');
        g.addColorStop(0.72, 'rgba(54, 44, 34, 0.65)');
        g.addColorStop(1, 'rgba(54, 44, 34, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

        const stones = [
          [-26, -18, 22, 15, '#94A3B8'], [10, 6, 22, 16, '#78716C'],
          [-14, 12, 20, 13, '#64748B'], [8, -20, 20, 9, '#A16207'],
          [-28, 4, 15, 11, '#CBD5E1'], [20, -8, 14, 13, '#57534E']
        ];
        for (const [dx, dy, sw, sh, col] of stones) {
          ctx.fillStyle = col; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.4;
          ctx.fillRect(cx + dx, cy + dy, sw, sh);
          ctx.strokeRect(cx + dx, cy + dy, sw, sh);
        }
      });
    }
  }

  function drawDetailedMortar(ctx, cx, cy, pal) {
    // Multi-layered 3D iron & timber siege Mortar (since Mortar had no transparent Fan Kit PNG)
    // Heavy oak base timber legs
    ctx.fillStyle = '#78350F'; ctx.strokeStyle = '#291507'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(cx - 48, cy + 4, 96, 34, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#A16207';
    ctx.fillRect(cx - 44, cy + 7, 88, 8);
    // Steel side trunnion brackets + gold rings
    ctx.fillStyle = '#64748B'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(cx - 44, cy - 14, 22, 48, 5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(cx + 22, cy - 14, 22, 48, 5); ctx.fill(); ctx.stroke();
    // Massive angled iron mortar tube + team band + dark bore mouth
    const bg = ctx.createLinearGradient(cx - 34, cy - 46, cx + 34, cy + 20);
    bg.addColorStop(0, '#CBD5E1'); bg.addColorStop(0.5, '#64748B'); bg.addColorStop(1, '#334155');
    ctx.fillStyle = bg; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy - 10, 34, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Team colored collar band
    ctx.strokeStyle = pal.main; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(cx, cy - 6, 31, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    // Beveled muzzle rim & deep dark bore
    ctx.fillStyle = '#E2E8F0'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy - 26, 28, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#090D16';
    ctx.beginPath(); ctx.ellipse(cx, cy - 26, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
  }

  function ensureBuildingTextures(scene, forceReplace = false) {
    const bIds = ['cannon', 'tombstone', 'goblin_cage', 'goblin_hut', 'bomb_tower', 'mortar', 'inferno_tower'];
    for (const cid of bIds) {
      for (const team of ['BLUE', 'RED']) {
        const pal = TEAM_PAL[team];
        makeCanvasTex(scene, `bldg_${cid}_${team}`, 352, 352, (ctx, w, h) => {
          const cx = w / 2, cy = h / 2;

          // Subtle grounded earthen/stone foundation plinth with team banner trim
          ctx.fillStyle = 'rgba(30, 41, 59, 0.45)';
          ctx.beginPath(); ctx.ellipse(cx, cy + 88, 112, 48, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = pal.main;
          ctx.lineWidth = 6.5;
          ctx.beginPath(); ctx.ellipse(cx, cy + 88, 108, 44, 0, 0, Math.PI * 2); ctx.stroke();

          if (cid === 'mortar') {
            ctx.save();
            ctx.scale(2, 2);
            drawDetailedMortar(ctx, 88, 94, pal);
            ctx.restore();
            return;
          }

          const spr = window.CR_ASSETS ? CR_ASSETS.getBattleSprite(cid, team) : null;
          if (spr && spr.naturalWidth > 0) {
            ctx.save();
            ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
            ctx.shadowBlur = 9;
            ctx.shadowOffsetY = 5;
            ctx.drawImage(spr, 20, 14, w - 40, h - 36);
            ctx.restore();
          } else {
            ctx.save();
            ctx.scale(2, 2);
            drawDetailedMortar(ctx, 88, 94, pal);
            ctx.restore();
          }
        }, forceReplace);
      }
    }
  }

  function ensureUnitTextures(scene, forceReplace = false) {
    const ids = CONFIG.starterDeck.filter(c => c.category === 'TROOP').map(c => c.cardId);
    if (!ids.includes('goblin_brawler')) ids.push('goblin_brawler');

    for (const cid of ids) {
      const sz = (cid === 'giant' || cid === 'minion_giant') ? 416 : 352;
      for (const team of ['BLUE', 'RED']) {
        const pal = TEAM_PAL[team];
        makeCanvasTex(scene, `unit_${cid}_${team}`, sz, sz, (ctx, w, h) => {
          const spr = window.CR_ASSETS ? CR_ASSETS.getBattleSprite(cid, team) : null;
          if (spr && spr.naturalWidth > 0) {
            ctx.save();
            ctx.shadowColor = 'rgba(10, 16, 28, 0.72)';
            ctx.shadowBlur = 7;
            ctx.shadowOffsetY = 3;
            const pad = w * 0.05;
            ctx.drawImage(spr, pad, pad, w - pad * 2, h - pad * 2);
            ctx.restore();
          }
        }, forceReplace);
      }
    }
  }

  function ensureAll(scene) {
    ensureParticleTextures(scene);
    ensureWaterTextures(scene);
    ensureProjectileTextures(scene, false);
    ensureTowerTextures(scene, false);
    ensureBuildingTextures(scene, false);
    ensureUnitTextures(scene, false);
  }

  function refreshOfficial(scene) {
    if (!scene || !scene.textures) return;
    ensureProjectileTextures(scene, true);
    ensureTowerTextures(scene, true);
    ensureBuildingTextures(scene, true);
    ensureUnitTextures(scene, true);
  }

  return {
    ensureAll,
    refreshOfficial,
    getUnitKey: (cid, team) => `unit_${cid}_${team}`,
    getBuildingKey: (cid, team) => `bldg_${cid}_${team}`,
    getTowerKey: (kind, team) => `tower_${kind}_${team}`,
    getRubbleKey: (kind) => `rubble_${kind}`
  };
})();
