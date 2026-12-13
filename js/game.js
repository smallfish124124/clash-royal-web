'use strict';

  /* =========================================================================
   * 4. PROCEDURAL CARD PORTRAIT RENDERER (MATCHES BATTLEFIELD CHARACTER ART)
   * ========================================================================= */
  const portraitCache = {};

  function renderCardPortraitToCanvas(cardId, canvas) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Phase 4: Official Tower Princess shield portrait + 33-card auto frame-trimmed 3:4 full-bleed cover fit!
    if (window.CR_ASSETS) {
      if (cardId === 'tower_princess' && CR_ASSETS.drawTowerPrincessAvatar(ctx, w, h)) {
        return;
      }
      const cardImg = CR_ASSETS.getCardImage(cardId);
      if (cardImg && cardImg.naturalWidth > 0) {
        ctx.fillStyle = '#182236';
        ctx.fillRect(0, 0, w, h);
        const iw = cardImg.naturalWidth;
        const ih = cardImg.naturalHeight;
        const frameless = CR_ASSETS.isFramelessCard(cardId);

        // Trim thick built-in outer border & shadow (plus custom square glow crop for Three Musketeers!)
        let sx, sy, sw, sh;
        if (cardId === 'three_musketeers') {
          sx = iw * 0.255; sy = ih * 0.195; sw = iw * 0.490; sh = ih * 0.610;
        } else if (cardId === 'mega_knight' || cardId === 'mega_pekka') {
          sx = iw * 0.14; sy = ih * 0.16; sw = iw * 0.72; sh = ih * 0.68;
        } else if (frameless) {
          sx = iw * 0.02; sy = ih * 0.02; sw = iw * 0.96; sh = ih * 0.95;
        } else {
          sx = iw * 0.13; sy = ih * 0.105; sw = iw * 0.74; sh = ih * 0.735;
        }

        const scale = Math.max(w / sw, h / sh);
        const dw = sw * scale;
        const dh = sh * scale;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(cardImg, sx, sy, sw, sh, (w - dw) * 0.5, (h - dh) * 0.48, dw, dh);
        return;
      }
    }

    const bgMap = {
      knight: ['#5297E8', '#224A87', '#13264A'],
      archers: ['#8C52C4', '#4B2578', '#22103B'],
      minions: ['#3669A8', '#1A3463', '#0C1730'],
      arrows: ['#6EC2FA', '#2E72BA', '#163D6E'],
      musketeer: ['#E08238', '#873A12', '#3D1705'],
      mini_pekka: ['#4B739E', '#203854', '#0F1A29'],
      fireball: ['#FF8800', '#C42B00', '#4A0800'],
      giant: ['#D48436', '#7A3E12', '#381A06'],
      spear_goblins: ['#5DA832', '#2C6318', '#14300A'],
      goblins: ['#4B9E38', '#22591A', '#0F2B0C'],
      goblin_cage: ['#8F6030', '#4E3114', '#261708'],
      goblin_hut: ['#D9A438', '#7D5116', '#3B2308'],
      bomber: ['#4A7AC7', '#213B6E', '#0F1C36'],
      skeletons: ['#64748B', '#334155', '#151E2E'],
      tombstone: ['#3B8A7A', '#1B4B44', '#0B2421'],
      valkyrie: ['#E87722', '#8F360A', '#3D1504'],
      cannon: ['#7A6855', '#42362B', '#1F1812'],
      barbarians: ['#E09A28', '#8A520B', '#3E2204'],
      mega_minion: ['#4B5E78', '#222F42', '#0E1520'],
      battle_ram: ['#A86E3B', '#5C381A', '#29170A'],
      fire_spirit: ['#FF6A00', '#A82000', '#3D0800'],
      bomb_tower: ['#C76B28', '#6B330E', '#2E1304'],
      inferno_tower: ['#E84A1A', '#7A160A', '#2B0704'],
      wizard: ['#2B72D6', '#163D80', '#0A1C40'],
      electro_spirit: ['#8B3DFF', '#45189E', '#1C084A'],
      skeleton_dragons: ['#4A8AC7', '#1E4678', '#0D203B'],
      zap: ['#2BC4FF', '#1264B8', '#082754'],
      mortar: ['#5E758F', '#2C3B4D', '#131A24'],
      bats: ['#6D3BB8', '#331863', '#15092E'],
      rocket: ['#D94A1E', '#751D08', '#2E0A03'],
      minion_giant: ['#2EA8E6', '#15548A', '#0A2642'],
      flying_machine: ['#B57B42', '#66401B', '#2E1A0A'],
      hog_rider: ['#C96E4B', '#73341E', '#33140A']
    };
    const [c1, c2, c3] = bgMap[cardId] || ['#4A5D80', '#25324A', '#131A29'];
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, c1);
    grad.addColorStop(0.65, c2);
    grad.addColorStop(1, c3);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Top-right warm backlight halo
    const rad = ctx.createRadialGradient(w * 0.52, h * 0.36, 4, w * 0.52, h * 0.38, w * 0.72);
    rad.addColorStop(0, 'rgba(255,250,220,0.38)');
    rad.addColorStop(0.55, 'rgba(255,255,255,0.08)');
    rad.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    const s = Math.min(w, h) / 100;
    ctx.scale(s, s);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const skinGrad = (cx, cy, r) => {
      const g = ctx.createRadialGradient(cx + r * 0.25, cy - r * 0.28, r * 0.1, cx, cy, r);
      g.addColorStop(0, '#FFE2C4');
      g.addColorStop(0.6, '#F7BE92');
      g.addColorStop(1, '#C98357');
      return g;
    };

    if (cardId === 'knight') {
      // Raised silver broadsword with diagonal shine
      ctx.save();
      ctx.rotate(-0.42);
      const swg = ctx.createLinearGradient(-7, -50, 7, -10);
      swg.addColorStop(0, '#FFFFFF'); swg.addColorStop(0.5, '#C4D2E4'); swg.addColorStop(1, '#687A91');
      ctx.fillStyle = swg; ctx.strokeStyle = '#1B2433'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(-6, -10); ctx.lineTo(-6, -45); ctx.lineTo(0, -56); ctx.lineTo(6, -45); ctx.lineTo(6, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E8B923'; ctx.fillRect(-15, -13, 30, 7); ctx.strokeRect(-15, -13, 30, 7);
      ctx.restore();
      // Royal blue tunic & breastplate
      ctx.fillStyle = '#2B88FF'; ctx.strokeStyle = '#1B2433'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(0, 34, 34, 21, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const armG = ctx.createLinearGradient(-22, 18, 22, 42);
      armG.addColorStop(0, '#E4ECF5'); armG.addColorStop(1, '#79889E');
      ctx.fillStyle = armG;
      ctx.beginPath(); ctx.ellipse(0, 30, 26, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Chainmail hood & shaded face
      ctx.fillStyle = '#566478';
      ctx.beginPath(); ctx.arc(0, -2, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = skinGrad(0, 0, 20);
      ctx.beginPath(); ctx.arc(0, 0, 19.5, 0, Math.PI * 2); ctx.fill();
      // Brows, eyes, pink nose
      ctx.fillStyle = '#FFD43B'; ctx.strokeStyle = '#7A4D00'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(-15, -12, 12, 5, 2); ctx.roundRect(3, -12, 12, 5, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath(); ctx.arc(-8, -4, 2.8, 0, Math.PI * 2); ctx.arc(8, -4, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E89372'; ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 4, 0, 0, Math.PI * 2); ctx.fill();
      // Iconic golden sculpted mustache
      const mg = ctx.createLinearGradient(0, 1, 0, 16);
      mg.addColorStop(0, '#FFF08A'); mg.addColorStop(0.5, '#F8C630'); mg.addColorStop(1, '#C48400');
      ctx.fillStyle = mg; ctx.strokeStyle = '#6B4200'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 3); ctx.quadraticCurveTo(-18, -3, -29, 10); ctx.quadraticCurveTo(-14, 18, 0, 10);
      ctx.quadraticCurveTo(14, 18, 29, 10); ctx.quadraticCurveTo(18, -3, 0, 3);
      ctx.fill(); ctx.stroke();

    } else if (cardId === 'archers') {
      ctx.fillStyle = '#3B8A2E'; ctx.strokeStyle = '#1A3B14'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, 34, 30, 19, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Vivid magenta-pink bob hair with specular sheen
      const hg = ctx.createRadialGradient(8, -14, 4, 0, -4, 28);
      hg.addColorStop(0, '#FF8AE2'); hg.addColorStop(0.5, '#E32B96'); hg.addColorStop(1, '#7A0E4D');
      ctx.fillStyle = hg; ctx.strokeStyle = '#3D0726'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, -4, 25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = skinGrad(0, 2, 18);
      ctx.beginPath(); ctx.arc(0, 2, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.arc(0, -8, 21, Math.PI, Math.PI * 2);
      ctx.lineTo(20, 8); ctx.lineTo(10, -4); ctx.lineTo(0, 0); ctx.lineTo(-10, -4); ctx.lineTo(-20, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath(); ctx.arc(-6, 3, 2.7, 0, Math.PI * 2); ctx.arc(6, 3, 2.7, 0, Math.PI * 2); ctx.fill();
      // Wooden bow & golden arrow
      ctx.strokeStyle = '#8C5220'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(17, 6, 22, -Math.PI * 0.42, Math.PI * 0.42); ctx.stroke();
      ctx.strokeStyle = '#FFF4D6'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(23, -14); ctx.lineTo(23, 26); ctx.stroke();

    } else if (cardId === 'minions') {
      // Black-boned white-membrane wings
      ctx.fillStyle = '#DCE6F2'; ctx.strokeStyle = '#141D2E'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-12, 2); ctx.lineTo(-44, -20); ctx.lineTo(-36, 14); ctx.lineTo(-14, 15); ctx.closePath();
      ctx.moveTo(12, 2); ctx.lineTo(44, -20); ctx.lineTo(36, 14); ctx.lineTo(14, 15); ctx.closePath();
      ctx.fill(); ctx.stroke();
      const bg = ctx.createRadialGradient(6, -12, 4, 0, -2, 26);
      bg.addColorStop(0, '#8AD8FF'); bg.addColorStop(0.55, '#42A4E8'); bg.addColorStop(1, '#1B558C');
      ctx.fillStyle = bg; ctx.strokeStyle = '#122640'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-11, -15); ctx.lineTo(-22, -40); ctx.lineTo(-2, -21); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(11, -15); ctx.lineTo(22, -40); ctx.lineTo(2, -21); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 26, 22, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -4, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6A3B7A';
      ctx.beginPath(); ctx.arc(-22, 22, 9, 0, Math.PI * 2); ctx.arc(22, 22, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(-7, -6, 3.8, 0, Math.PI * 2); ctx.arc(7, -6, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(0, 6, 10, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#FFF'; ctx.fillRect(-6, 6, 3, 4); ctx.fillRect(3, 6, 3, 4);

    } else if (cardId === 'arrows') {
      [[-22, -12], [0, -20], [22, -8], [-12, 14], [14, 16]].forEach(([ax, ay]) => {
        ctx.save(); ctx.translate(ax, ay); ctx.rotate(0.65);
        ctx.strokeStyle = '#6B3812'; ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, 18); ctx.stroke();
        ctx.fillStyle = '#E83535'; ctx.strokeStyle = '#5C0F0F'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(-10, -11); ctx.lineTo(0, -15); ctx.lineTo(10, -11); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#EFF6FF'; ctx.strokeStyle = '#334155';
        ctx.beginPath(); ctx.moveTo(0, 25); ctx.lineTo(-6.5, 13); ctx.lineTo(6.5, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      });

    } else if (cardId === 'musketeer') {
      const pg = ctx.createRadialGradient(-18, 4, 2, -18, 6, 12);
      pg.addColorStop(0, '#EA80FC'); pg.addColorStop(1, '#7B1FA2');
      ctx.fillStyle = pg; ctx.strokeStyle = '#3B0852'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-20, 6, 11, 0, Math.PI * 2); ctx.arc(20, 6, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = skinGrad(0, 4, 18);
      ctx.beginPath(); ctx.arc(0, 4, 17.5, 0, Math.PI * 2); ctx.fill();
      const hmg = ctx.createRadialGradient(8, -14, 3, 0, -5, 25);
      hmg.addColorStop(0, '#FFFFFF'); hmg.addColorStop(0.45, '#9FB2CC'); hmg.addColorStop(1, '#475870');
      ctx.fillStyle = hmg; ctx.strokeStyle = '#1B2433'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, -5, 22.5, Math.PI, Math.PI * 2); ctx.lineTo(25, 0); ctx.lineTo(-25, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B88FF';
      ctx.beginPath(); ctx.ellipse(22, -18, 6, 13, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath(); ctx.arc(-6, 5, 2.5, 0, Math.PI * 2); ctx.arc(6, 5, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7A4820'; ctx.fillRect(-20, 21, 18, 10);
      ctx.fillStyle = '#283242'; ctx.fillRect(-6, 19, 34, 12); ctx.strokeRect(-6, 19, 34, 12);

    } else if (cardId === 'mini_pekka') {
      const stg = ctx.createRadialGradient(8, -10, 4, 0, 0, 32);
      stg.addColorStop(0, '#8FA6C4'); stg.addColorStop(0.5, '#465D7A'); stg.addColorStop(1, '#1A2436');
      ctx.fillStyle = stg; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(0, 28, 30, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#42F5FF'; ctx.strokeStyle = '#0C4A6E'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-18, -14); ctx.lineTo(-36, -28); ctx.lineTo(-20, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18, -14); ctx.lineTo(36, -28); ctx.lineTo(20, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = stg; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.roundRect(-22, -24, 44, 38, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0B111E'; ctx.fillRect(-16, -8, 32, 11);
      ctx.fillStyle = '#5CF7FF'; ctx.shadowColor = '#3CF0FF'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.ellipse(0, -2.5, 9.5, 4.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

    } else if (cardId === 'fireball') {
      const tg = ctx.createLinearGradient(32, -34, -22, 14);
      tg.addColorStop(0, '#FF2A00'); tg.addColorStop(0.6, '#FF7B00'); tg.addColorStop(1, '#FFE066');
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.moveTo(30, -34); ctx.quadraticCurveTo(8, -12, -28, 8); ctx.quadraticCurveTo(6, 26, 34, -22); ctx.fill();
      const fg = ctx.createRadialGradient(-4, 6, 3, -4, 6, 28);
      fg.addColorStop(0, '#FFFFFF'); fg.addColorStop(0.32, '#FFF280'); fg.addColorStop(0.68, '#FF8800'); fg.addColorStop(1, 'rgba(220,20,0,0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(-4, 6, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF5B8';
      [[18, 18, 3.2], [-24, -14, 2.5], [14, -22, 3.2], [-16, 26, 2.2]].forEach(([x,y,r]) => {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      });

    } else if (cardId === 'giant') {
      ctx.fillStyle = '#6B4226'; ctx.strokeStyle = '#2A170A'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(0, 34, 36, 21, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3E2210'; ctx.fillRect(-26, 28, 52, 9);
      ctx.fillStyle = '#F0C429'; ctx.fillRect(-8, 26, 16, 13); ctx.strokeRect(-8, 26, 16, 13);
      ctx.fillStyle = skinGrad(0, -4, 24);
      ctx.beginPath(); ctx.arc(0, -2, 23.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const og = ctx.createLinearGradient(0, -14, 0, 26);
      og.addColorStop(0, '#FFA02B'); og.addColorStop(1, '#C44E00');
      ctx.fillStyle = og; ctx.strokeStyle = '#6B2800'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 6, 22.5, 0.14 * Math.PI, 0.86 * Math.PI); ctx.lineTo(-19, -4); ctx.lineTo(-22, 6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-16, -13, 13, 5.5, 2); ctx.roundRect(3, -13, 13, 5.5, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1D4ED8';
      ctx.beginPath(); ctx.arc(-8, -4, 2.8, 0, Math.PI * 2); ctx.arc(8, -4, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4A1D0A'; ctx.beginPath(); ctx.arc(0, 7, 8, 0, Math.PI); ctx.fill();
    } else if (cardId === 'tower_princess') {
      // Tower Princess portrait for Shield Card Frame
      ctx.fillStyle = '#2B88FF'; ctx.strokeStyle = '#1B2433'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, 34, 30, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B1E1B';
      ctx.beginPath(); ctx.arc(0, -4, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = skinGrad(0, 2, 18);
      ctx.beginPath(); ctx.arc(0, 2, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2B1E1B';
      ctx.beginPath(); ctx.arc(0, -8, 20, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E8F2FF'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-14, -18); ctx.lineTo(-10, -34); ctx.lineTo(0, -24); ctx.lineTo(10, -34); ctx.lineTo(14, -18); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath(); ctx.arc(-6, 3, 2.6, 0, Math.PI * 2); ctx.arc(6, 3, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8C5220'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(17, 6, 21, -Math.PI * 0.42, Math.PI * 0.42); ctx.stroke();
    } else if (cardId === 'spear_goblins') {
      // Spear behind
      ctx.strokeStyle = '#7A461C'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(-26, 36); ctx.lineTo(-22, -32); ctx.stroke();
      ctx.fillStyle = '#CBD5E1'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-22, -46); ctx.lineTo(-30, -26); ctx.lineTo(-14, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Pointed green ears
      ctx.fillStyle = '#78C824'; ctx.strokeStyle = '#244A0A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-16, -4); ctx.lineTo(-36, -12); ctx.lineTo(-18, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, -4); ctx.lineTo(36, -12); ctx.lineTo(18, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Green goblin face & body
      const gg = ctx.createRadialGradient(5, -10, 4, 0, 0, 24);
      gg.addColorStop(0, '#B4F042'); gg.addColorStop(0.6, '#76C222'); gg.addColorStop(1, '#3B6E0E');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.ellipse(0, 30, 24, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -2, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Blue headband
      ctx.fillStyle = '#2B88FF'; ctx.strokeStyle = '#123A7A'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-20, -16, 40, 10, 3); ctx.fill(); ctx.stroke();
      // Yellow eyes & grin
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(-7, -2, 3.2, 0, Math.PI * 2); ctx.arc(7, -2, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(0, 8, 9, 0, Math.PI); ctx.fill();

    } else if (cardId === 'goblins') {
      // Dagger
      ctx.fillStyle = '#E2E8F0'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(26, -26); ctx.lineTo(18, 6); ctx.lineTo(30, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Ears
      ctx.fillStyle = '#78C824'; ctx.strokeStyle = '#244A0A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-16, -6); ctx.lineTo(-38, -14); ctx.lineTo(-18, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, -6); ctx.lineTo(38, -14); ctx.lineTo(18, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      const gg = ctx.createRadialGradient(5, -10, 4, 0, 0, 24);
      gg.addColorStop(0, '#B4F042'); gg.addColorStop(0.6, '#76C222'); gg.addColorStop(1, '#3B6E0E');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.ellipse(0, 30, 25, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Blue suspenders
      ctx.fillStyle = '#2B88FF';
      ctx.fillRect(-15, 16, 6, 22); ctx.fillRect(9, 16, 6, 22);
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(0, -2, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(-7, -4, 3.3, 0, Math.PI * 2); ctx.arc(7, -4, 3.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.arc(0, 7, 8, 0, Math.PI); ctx.fill();

    } else if (cardId === 'goblin_cage') {
      // Wooden cage frame behind
      ctx.fillStyle = '#7A4920'; ctx.strokeStyle = '#2E1808'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-34, -34, 68, 72, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#26180E'; ctx.fillRect(-26, -24, 52, 54);
      // Brawler green face peeking inside cage
      const gg = ctx.createRadialGradient(4, -4, 4, 0, 2, 22);
      gg.addColorStop(0, '#BAFA48'); gg.addColorStop(0.6, '#76C222'); gg.addColorStop(1, '#3B6E0E');
      ctx.fillStyle = gg; ctx.strokeStyle = '#1D3B06'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 4, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(-7, -2, 3.6, 0, Math.PI * 2); ctx.arc(7, -2, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.roundRect(-11, 7, 22, 9, 3); ctx.fill();
      // Iron bars & big gray padlock at top
      ctx.fillStyle = '#94A3B8'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.6;
      ctx.fillRect(-22, -24, 5, 54); ctx.fillRect(17, -24, 5, 54);
      ctx.fillStyle = '#CBD5E1'; ctx.beginPath(); ctx.roundRect(-10, -40, 20, 16, 3); ctx.fill(); ctx.stroke();

    } else if (cardId === 'goblin_hut') {
      // Hut body & dark doorway
      ctx.fillStyle = '#7A4920'; ctx.strokeStyle = '#2E1808'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-30, -8, 60, 46, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1A120B'; ctx.fillRect(-13, 6, 26, 32);
      // Tiny green goblin in doorway
      ctx.fillStyle = '#82D426'; ctx.beginPath(); ctx.arc(0, 20, 8, 0, Math.PI * 2); ctx.fill();
      // White bull horns on roof sides
      ctx.fillStyle = '#F8F4E6'; ctx.strokeStyle = '#52493A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-26, -16, 12, 0.7 * Math.PI, 1.8 * Math.PI); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(26, -16, 12, 1.2 * Math.PI, 2.3 * Math.PI); ctx.fill(); ctx.stroke();
      // Golden thatched roof
      const rg = ctx.createLinearGradient(0, -38, 0, 4);
      rg.addColorStop(0, '#FFE47A'); rg.addColorStop(0.55, '#E0A82E'); rg.addColorStop(1, '#9E6814');
      ctx.fillStyle = rg; ctx.strokeStyle = '#4A2C08'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(-38, 0); ctx.lineTo(38, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Front giant spears
      ctx.strokeStyle = '#6B3D16'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-28, 38); ctx.lineTo(-32, -8); ctx.moveTo(28, 38); ctx.lineTo(32, -8); ctx.stroke();
    } else if (cardId === 'bomber') {
      // Goggled flight-cap skeleton holding lit black bomb (PDF p.2-3)
      ctx.fillStyle = '#2B88FF'; ctx.strokeStyle = '#122E63'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, -10, 26, Math.PI * 0.92, Math.PI * 2.08); ctx.lineTo(24, 4); ctx.lineTo(-24, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F1F5F9'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 6, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.roundRect(-10, 14, 20, 7, 2); ctx.fill();
      ctx.fillStyle = '#FFF'; ctx.fillRect(-7, 15, 3, 5); ctx.fillRect(-1.5, 15, 3, 5); ctx.fillRect(4, 15, 3, 5);
      // Big gold-rimmed pilot goggles
      ctx.fillStyle = '#E8A81A'; ctx.strokeStyle = '#5C3800'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(-10, -4, 10, 0, Math.PI * 2); ctx.arc(10, -4, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFF8CC';
      ctx.beginPath(); ctx.arc(-10, -4, 6.2, 0, Math.PI * 2); ctx.arc(10, -4, 6.2, 0, Math.PI * 2); ctx.fill();
      // Lit black round bomb in foreground
      const bg = ctx.createRadialGradient(-20, 18, 3, -16, 24, 18);
      bg.addColorStop(0, '#64748B'); bg.addColorStop(0.5, '#1E293B'); bg.addColorStop(1, '#090D16');
      ctx.fillStyle = bg; ctx.strokeStyle = '#0B0F1A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-16, 26, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#D9A066'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-24, 10); ctx.quadraticCurveTo(-28, 2, -22, -2); ctx.stroke();
      ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.arc(-22, -2, 5, 0, Math.PI * 2); ctx.fill();

    } else if (cardId === 'skeletons') {
      // Detailed 3D white skull with dark eye sockets, nose cavity, teeth + raised silver sword (PDF p.4-5)
      ctx.save(); ctx.translate(22, -4); ctx.rotate(0.28);
      ctx.fillStyle = '#E2E8F0'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-4, 18); ctx.lineTo(-4, -22); ctx.lineTo(0, -30); ctx.lineTo(4, -22); ctx.lineTo(4, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8C5828'; ctx.fillRect(-9, 14, 18, 5);
      ctx.restore();
      // Ribcage
      ctx.fillStyle = '#DCE4EF'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-14, 18, 28, 22, 6); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-10, 25); ctx.lineTo(10, 25); ctx.moveTo(-10, 32); ctx.lineTo(10, 32); ctx.stroke();
      // Skull cranium & jaw
      const sg = ctx.createRadialGradient(6, -12, 4, 0, -4, 26);
      sg.addColorStop(0, '#FFFFFF'); sg.addColorStop(0.65, '#E2E8F0'); sg.addColorStop(1, '#94A3B8');
      ctx.fillStyle = sg; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, -6, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-12, 8, 24, 13, 4); ctx.fill(); ctx.stroke();
      // Eye sockets, nose, teeth
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.ellipse(-8, -4, 5.5, 6.5, -0.15, 0, Math.PI * 2); ctx.ellipse(8, -4, 5.5, 6.5, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(-3, 7); ctx.lineTo(3, 7); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-6, 12); ctx.lineTo(-6, 20); ctx.moveTo(0, 12); ctx.lineTo(0, 20); ctx.moveTo(6, 12); ctx.lineTo(6, 20); ctx.stroke();

    } else if (cardId === 'tombstone') {
      // Carved stone headstone + glowing cyan portal + skeletal hand rising (PDF p.6-7)
      const tg = ctx.createLinearGradient(-24, -36, 24, 34);
      tg.addColorStop(0, '#9AA8B8'); tg.addColorStop(1, '#475569');
      ctx.fillStyle = tg; ctx.strokeStyle = '#1B2433'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(-26, -34, 52, 70, [24, 24, 4, 4]); ctx.fill(); ctx.stroke();
      // Glowing cyan ghostly mist portal
      const cg = ctx.createRadialGradient(0, 8, 4, 0, 8, 26);
      cg.addColorStop(0, '#C8FFF8'); cg.addColorStop(0.55, '#38E8D8'); cg.addColorStop(1, 'rgba(18, 120, 120, 0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 8, 26, 0, Math.PI * 2); ctx.fill();
      // Skeletal hand reaching up
      ctx.fillStyle = '#E8FFF9'; ctx.strokeStyle = '#134E4A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-8, 4, 16, 28, 4); ctx.fill(); ctx.stroke();
      [-12, -5, 2, 9].forEach((fx, i) => {
        ctx.beginPath(); ctx.roundRect(fx, -14 + (i % 2) * 3, 5.5, 20, 3); ctx.fill(); ctx.stroke();
      });

    } else if (cardId === 'valkyrie') {
      // Layered bright orange bob hair, fierce brows, blue armor strap & giant twin-bladed silver battleaxe (PDF p.8-9)
      ctx.save(); ctx.translate(22, 6); ctx.rotate(0.25);
      ctx.fillStyle = '#8C5828'; ctx.fillRect(-3, -32, 6, 60);
      const axg = ctx.createLinearGradient(-16, -24, 16, 6);
      axg.addColorStop(0, '#FFFFFF'); axg.addColorStop(0.5, '#CBD5E1'); axg.addColorStop(1, '#64748B');
      ctx.fillStyle = axg; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(-20, -26, -18, 4); ctx.quadraticCurveTo(-8, -2, 0, -2);
      ctx.quadraticCurveTo(8, -2, 18, 4); ctx.quadraticCurveTo(20, -26, 0, -10); ctx.fill(); ctx.stroke();
      ctx.restore();
      // Layered bright orange hair back
      const oh = ctx.createRadialGradient(4, -14, 4, 0, -2, 30);
      oh.addColorStop(0, '#FFA838'); oh.addColorStop(0.55, '#E85C10'); oh.addColorStop(1, '#8A2B04');
      ctx.fillStyle = oh; ctx.strokeStyle = '#4A1502'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-28, 16); ctx.quadraticCurveTo(-30, -28, 0, -28); ctx.quadraticCurveTo(30, -28, 28, 16); ctx.quadraticCurveTo(18, 24, 0, 20); ctx.quadraticCurveTo(-18, 24, -28, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B88FF'; ctx.strokeStyle = '#122E63';
      ctx.beginPath(); ctx.ellipse(0, 34, 24, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = skinGrad(0, 2, 18); ctx.beginPath(); ctx.arc(0, 2, 16.5, 0, Math.PI * 2); ctx.fill();
      // Fierce brows, eyes & yelling mouth
      ctx.strokeStyle = '#8A2B04'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-12, -5); ctx.lineTo(-3, -2); ctx.moveTo(12, -5); ctx.lineTo(3, -2); ctx.stroke();
      ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.arc(-6, 1, 2.5, 0, Math.PI * 2); ctx.arc(6, 1, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7F1D1D'; ctx.beginPath(); ctx.arc(0, 10, 6.5, 0, Math.PI * 2); ctx.fill();

    } else if (cardId === 'cannon') {
      // Sleek horizontal iron cannon barrel with 2 blue metallic bands on wooden carriage & rope base (PDF p.11-12)
      ctx.fillStyle = '#C49A52'; ctx.strokeStyle = '#5C3A12'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(0, 34, 34, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9E6230'; ctx.strokeStyle = '#3B200A'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-28, 12, 56, 20, 5); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.rotate(-0.32);
      const cg = ctx.createLinearGradient(0, -24, 0, 10);
      cg.addColorStop(0, '#94A3B8'); cg.addColorStop(0.45, '#475569'); cg.addColorStop(1, '#1E293B');
      ctx.fillStyle = cg; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(-28, -22, 58, 30, 10); ctx.fill(); ctx.stroke();
      // Two bright blue metallic bands
      ctx.fillStyle = '#2B88FF'; ctx.strokeStyle = '#123A7A'; ctx.lineWidth = 1.6;
      ctx.fillRect(-14, -23, 8, 32); ctx.strokeRect(-14, -23, 8, 32);
      ctx.fillRect(4, -23, 8, 32); ctx.strokeRect(4, -23, 8, 32);
      // Dark cannon bore
      ctx.fillStyle = '#090D16'; ctx.beginPath(); ctx.ellipse(26, -7, 7, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

    } else if (cardId === 'barbarians') {
      // Square bright golden hair, fierce brows, inverted-U giant yellow mustache, yelling mouth & bare muscular shoulders (PDF p.13-14)
      ctx.fillStyle = skinGrad(0, 32, 32); ctx.strokeStyle = '#5C3216'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, 34, 34, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = skinGrad(0, 2, 22);
      ctx.beginPath(); ctx.roundRect(-20, -18, 40, 40, 12); ctx.fill(); ctx.stroke();
      // Square golden helmet-cut hair
      const gh = ctx.createLinearGradient(0, -32, 0, -8);
      gh.addColorStop(0, '#FFF08A'); gh.addColorStop(0.6, '#F8C630'); gh.addColorStop(1, '#C48400');
      ctx.fillStyle = gh; ctx.strokeStyle = '#6B4200'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(-23, -32, 46, 20, 5); ctx.fill(); ctx.stroke();
      // Angry brows & eyes
      ctx.fillRect(-17, -10, 13, 5); ctx.fillRect(4, -10, 13, 5);
      ctx.fillStyle = '#1D4ED8'; ctx.beginPath(); ctx.arc(-9, -3, 3, 0, Math.PI * 2); ctx.arc(9, -3, 3, 0, Math.PI * 2); ctx.fill();
      // Yelling open mouth
      ctx.fillStyle = '#5C1111'; ctx.beginPath(); ctx.roundRect(-11, 6, 22, 14, 5); ctx.fill();
      ctx.fillStyle = '#FFF'; ctx.fillRect(-8, 6, 16, 4);
      // Iconic giant inverted-U golden mustache
      ctx.fillStyle = gh; ctx.strokeStyle = '#6B4200'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-24, 22); ctx.lineTo(-16, 2); ctx.lineTo(16, 2); ctx.lineTo(24, 22);
      ctx.lineTo(14, 24); ctx.lineTo(10, 10); ctx.lineTo(-10, 10); ctx.lineTo(-14, 24);
      ctx.closePath(); ctx.fill(); ctx.stroke();

    } else if (cardId === 'mega_minion') {
      // Heavy steel knight helmet with slotted visor, glowing cyan eyes, twin dark-blue horns, dark-red pauldrons & purple bat wings (PDF p.15-16)
      ctx.fillStyle = '#4C1D95'; ctx.strokeStyle = '#1E1B4B'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-44, -18); ctx.lineTo(-34, 14); ctx.closePath();
      ctx.moveTo(16, 0); ctx.lineTo(44, -18); ctx.lineTo(34, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Dark-red heavy pauldrons
      ctx.fillStyle = '#7F2B34'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(-24, 22, 16, 14, -0.3, 0, Math.PI * 2); ctx.ellipse(24, 22, 16, 14, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Twin dark-blue horns
      ctx.fillStyle = '#3B6FD9'; ctx.strokeStyle = '#122654'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-14, -16); ctx.lineTo(-24, -40); ctx.lineTo(-4, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, -16); ctx.lineTo(24, -40); ctx.lineTo(4, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Slotted silver-gray helmet
      const hg = ctx.createRadialGradient(6, -10, 4, 0, 0, 28);
      hg.addColorStop(0, '#CBD5E1'); hg.addColorStop(0.55, '#5B6B82'); hg.addColorStop(1, '#1E293B');
      ctx.fillStyle = hg; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(-22, -22, 44, 42, 14); ctx.fill(); ctx.stroke();
      // Vertical visor grill & glowing cyan eyes
      ctx.fillStyle = '#0B111E'; ctx.fillRect(-15, -6, 30, 9);
      ctx.fillStyle = '#4FF3FF'; ctx.shadowColor = '#3CF0FF'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(-8, -1.5, 4, 0, Math.PI * 2); ctx.arc(8, -1.5, 4, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-7, 6); ctx.lineTo(-7, 17); ctx.moveTo(0, 6); ctx.lineTo(0, 18); ctx.moveTo(7, 6); ctx.lineTo(7, 17); ctx.stroke();

    } else if (cardId === 'battle_ram') {
      // Thick brown log + hexagonal iron ram head with iron rings + 2 carrying barbarians' arms & golden heads (PDF p.17-18)
      ctx.fillStyle = skinGrad(-14, 24, 14); ctx.strokeStyle = '#5C3216'; ctx.lineWidth = 2;
      ctx.fillRect(-20, 6, 10, 26); ctx.strokeRect(-20, 6, 10, 26);
      ctx.fillRect(10, 6, 10, 26); ctx.strokeRect(10, 6, 10, 26);
      ctx.save(); ctx.rotate(-0.32);
      const lg = ctx.createLinearGradient(0, -18, 0, 16);
      lg.addColorStop(0, '#D49A64'); lg.addColorStop(0.5, '#9C5E28'); lg.addColorStop(1, '#542E0E');
      ctx.fillStyle = lg; ctx.strokeStyle = '#2B1606'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(-36, -16, 56, 30, 8); ctx.fill(); ctx.stroke();
      // Hexagonal heavy iron ram head
      const ig = ctx.createLinearGradient(8, -22, 36, 20);
      ig.addColorStop(0, '#CBD5E1'); ig.addColorStop(0.5, '#64748B'); ig.addColorStop(1, '#1E293B');
      ctx.fillStyle = ig; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(10, -21); ctx.lineTo(28, -21); ctx.lineTo(38, -2); ctx.lineTo(28, 19); ctx.lineTo(10, 19); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(14, 10, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

    } else if (cardId === 'fire_spirit') {
      // Charred black coal cube body, bright glowing orange-yellow eyes & leaping flame crest (PDF2 p.2-3)
      const fl = ctx.createLinearGradient(0, -44, 0, 0);
      fl.addColorStop(0, '#FFF59D'); fl.addColorStop(0.45, '#FF8800'); fl.addColorStop(1, '#D92600');
      ctx.fillStyle = fl;
      ctx.beginPath(); ctx.moveTo(-22, -4); ctx.quadraticCurveTo(-26, -30, -8, -42); ctx.lineTo(0, -28); ctx.lineTo(10, -44); ctx.quadraticCurveTo(26, -28, 22, -4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2B201C'; ctx.strokeStyle = '#FF7B00'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(-20, -10, 40, 38, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFF59D'; ctx.shadowColor = '#FF9800'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.ellipse(-8, 6, 5.5, 7, 0, 0, Math.PI * 2); ctx.ellipse(8, 6, 5.5, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

    } else if (cardId === 'bomb_tower') {
      // Spiked stone base + roped wooden tower + goggled skeleton bomber + giant lit black bomb (PDF2 p.4-5)
      ctx.fillStyle = '#94A3B8'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(-30, 16, 60, 22, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#B57B42'; ctx.strokeStyle = '#4A280E'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-24, -12, 48, 32, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B88FF'; ctx.fillRect(-6, -12, 12, 32);
      // Skeleton bomber on top-left
      ctx.fillStyle = '#F1F5F9'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(-12, -22, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFD43B'; ctx.beginPath(); ctx.arc(-16, -24, 4.5, 0, Math.PI * 2); ctx.arc(-8, -24, 4.5, 0, Math.PI * 2); ctx.fill();
      // Giant black lit bomb
      const bg = ctx.createRadialGradient(10, -14, 3, 14, -8, 19);
      bg.addColorStop(0, '#64748B'); bg.addColorStop(0.55, '#1E293B'); bg.addColorStop(1, '#090D16');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(14, -8, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.arc(24, -26, 6, 0, Math.PI * 2); ctx.fill();

    } else if (cardId === 'inferno_tower') {
      // Lava-cracked base + iron tower + twin blue wing-plates + blazing white-yellow-orange core orb + beam (PDF2 p.6-7)
      ctx.fillStyle = '#332C3B'; ctx.strokeStyle = '#120E18'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-14, -2, 28, 42, 4); ctx.fill(); ctx.stroke();
      // Twin wing-plates gripping the fiery orb
      ctx.fillStyle = '#4A6FA5'; ctx.strokeStyle = '#1B2433'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-14, 14); ctx.lineTo(-28, -14); ctx.lineTo(-14, -22); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, 14); ctx.lineTo(28, -14); ctx.lineTo(14, -22); ctx.lineTo(8, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Blazing core orb & laser flare
      ctx.strokeStyle = '#FF6A00'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(-36, -34); ctx.stroke();
      ctx.strokeStyle = '#FFF5B8'; ctx.lineWidth = 3; ctx.stroke();
      const ig = ctx.createRadialGradient(0, -18, 3, 0, -18, 18);
      ig.addColorStop(0, '#FFFFFF'); ig.addColorStop(0.45, '#FFE066'); ig.addColorStop(0.85, '#FF5500'); ig.addColorStop(1, 'rgba(255,40,0,0)');
      ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(0, -18, 18, 0, Math.PI * 2); ctx.fill();

    } else if (cardId === 'wizard') {
      // Hooded blue robe, sculpted brown beard & eyebrows, and blazing fireball in palm (PDF2 p.8-9)
      const rbg = ctx.createLinearGradient(-28, -28, 28, 38);
      rbg.addColorStop(0, '#4AB3FF'); rbg.addColorStop(0.55, '#1D5FD1'); rbg.addColorStop(1, '#0E2E6E');
      ctx.fillStyle = rbg; ctx.strokeStyle = '#0D1E42'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-30, 38); ctx.quadraticCurveTo(-32, -32, 0, -34); ctx.quadraticCurveTo(32, -32, 30, 38); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Hood opening + face + brown goatee/beard
      ctx.fillStyle = skinGrad(0, 0, 18); ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5C341A'; ctx.strokeStyle = '#2B160A'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 4, 17, 0.1 * Math.PI, 0.9 * Math.PI); ctx.lineTo(-10, 6); ctx.lineTo(0, 12); ctx.lineTo(10, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillRect(-13, -10, 10, 4.5); ctx.fillRect(3, -10, 10, 4.5);
      ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.arc(-7, -3, 2.5, 0, Math.PI * 2); ctx.arc(7, -3, 2.5, 0, Math.PI * 2); ctx.fill();
      // Blazing fireball in hand
      const fg = ctx.createRadialGradient(22, 16, 2, 22, 16, 15);
      fg.addColorStop(0, '#FFFFFF'); fg.addColorStop(0.45, '#FFE066'); fg.addColorStop(0.85, '#FF6A00'); fg.addColorStop(1, 'rgba(255,40,0,0)');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(22, 16, 15, 0, Math.PI * 2); ctx.fill();

    } else if (cardId === 'electro_spirit') {
      // Glowing deep-purple orb, pink glowing eyes, jagged white lightning mustache & electric arcs (PDF2 p.10-11)
      ctx.strokeStyle = '#7DF9FF'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-30, -18); ctx.lineTo(-18, -6); ctx.lineTo(-28, 12); ctx.moveTo(30, -14); ctx.lineTo(18, 0); ctx.lineTo(28, 16); ctx.stroke();
      const eg = ctx.createRadialGradient(6, -8, 4, 0, 2, 26);
      eg.addColorStop(0, '#C084FC'); eg.addColorStop(0.55, '#6D28D9'); eg.addColorStop(1, '#2E1065');
      ctx.fillStyle = eg; ctx.strokeStyle = '#E9D5FF'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 2, 23, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F472B6'; ctx.beginPath(); ctx.arc(-8, -5, 4.5, 0, Math.PI * 2); ctx.arc(8, -5, 4.5, 0, Math.PI * 2); ctx.fill();
      // Jagged white lightning handlebar mustache
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(-10, 8); ctx.lineTo(0, 4); ctx.lineTo(10, 8); ctx.lineTo(24, 2); ctx.lineTo(14, 13); ctx.lineTo(0, 9); ctx.lineTo(-14, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1E1B4B'; ctx.beginPath(); ctx.arc(0, 14, 8, 0, Math.PI); ctx.fill();

    } else if (cardId === 'skeleton_dragons') {
      // 3D white dragon skull with open fanged jaws + blue membrane wings (PDF2 p.12-13)
      ctx.fillStyle = '#3B82F6'; ctx.strokeStyle = '#1E3A8A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-12, -2); ctx.lineTo(-42, -26); ctx.lineTo(-30, 10); ctx.closePath();
      ctx.moveTo(12, -2); ctx.lineTo(42, -26); ctx.lineTo(30, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Upper skull & open lower jaw with fangs
      ctx.fillStyle = '#F1F5F9'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-22, -22, 44, 26, 10); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-16, 10, 32, 16, 6); ctx.fill(); ctx.stroke();
      // Dark eye sockets & fangs
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.ellipse(-9, -10, 5, 6, 0, 0, Math.PI * 2); ctx.ellipse(9, -10, 5, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      [-10, 0, 10].forEach(tx => { ctx.beginPath(); ctx.moveTo(tx - 3, 4); ctx.lineTo(tx, 12); ctx.lineTo(tx + 3, 4); ctx.closePath(); ctx.fill(); });

    } else if (cardId === 'zap') {
      // Corked glass potion bottle with glowing electric-blue liquid + sharp jagged lightning arcs (PDF3 p.2-3)
      ctx.strokeStyle = '#7DF9FF'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-32, -22); ctx.lineTo(-14, -4); ctx.lineTo(-28, 16); ctx.moveTo(32, -16); ctx.lineTo(14, 2); ctx.lineTo(30, 22); ctx.stroke();
      ctx.fillStyle = '#A86E3B'; ctx.strokeStyle = '#4A280E'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-9, -36, 18, 11, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(220, 245, 255, 0.35)'; ctx.strokeStyle = '#E0F2FE'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-13, -25, 26, 56, 8); ctx.fill(); ctx.stroke();
      const lg = ctx.createLinearGradient(0, -2, 0, 30);
      lg.addColorStop(0, '#5CF7FF'); lg.addColorStop(1, '#1D4ED8');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.roundRect(-10, -2, 20, 30, 5); ctx.fill();

    } else if (cardId === 'mortar') {
      // Stubby upturned giant dark-gray mortar tube with bright blue collar ring + orange timber frame & rivets (PDF3 p.4-5)
      ctx.fillStyle = '#E07A22'; ctx.strokeStyle = '#5C2B06'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-30, 12, 60, 24, 6); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.rotate(-0.55);
      const mg = ctx.createLinearGradient(-22, 0, 22, 0);
      mg.addColorStop(0, '#94A3B8'); mg.addColorStop(0.5, '#475569'); mg.addColorStop(1, '#1E293B');
      ctx.fillStyle = mg; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.roundRect(-21, -28, 42, 48, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B88FF'; ctx.strokeStyle = '#123A7A'; ctx.lineWidth = 2;
      ctx.fillRect(-23, -16, 46, 14); ctx.strokeRect(-23, -16, 46, 14);
      ctx.fillStyle = '#090D16'; ctx.beginPath(); ctx.ellipse(0, -26, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

    } else if (cardId === 'bats') {
      // Dark-purple bat with pointed ears, pink inner wings, bright cyan eyes & pink nose (PDF3 p.6-7)
      ctx.fillStyle = '#4C1D95'; ctx.strokeStyle = '#1E1B4B'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-44, -24); ctx.lineTo(-32, 14); ctx.closePath();
      ctx.moveTo(10, 0); ctx.lineTo(44, -24); ctx.lineTo(32, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F472B6';
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-36, -16); ctx.lineTo(-28, 8); ctx.closePath();
      ctx.moveTo(14, 0); ctx.lineTo(36, -16); ctx.lineTo(28, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6D28D9'; ctx.strokeStyle = '#1E1B4B';
      ctx.beginPath(); ctx.moveTo(-14, -10); ctx.lineTo(-20, -32); ctx.lineTo(-4, -16); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, -10); ctx.lineTo(20, -32); ctx.lineTo(4, -16); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 4, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38F9FF'; ctx.beginPath(); ctx.arc(-7, 0, 4.2, 0, Math.PI * 2); ctx.arc(7, 0, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F472B6'; ctx.beginPath(); ctx.ellipse(0, 6, 5, 3, 0, 0, Math.PI * 2); ctx.fill();

    } else if (cardId === 'rocket') {
      // Dark wood-iron banded rocket with white skull emblem, silver cone nose & blazing exhaust plume (PDF3 p.8-9)
      ctx.save(); ctx.rotate(0.45);
      const fl = ctx.createRadialGradient(0, 32, 3, 0, 32, 22);
      fl.addColorStop(0, '#FFFFFF'); fl.addColorStop(0.45, '#FFE066'); fl.addColorStop(0.85, '#FF6A00'); fl.addColorStop(1, 'rgba(255,40,0,0)');
      ctx.fillStyle = fl; ctx.beginPath(); ctx.arc(0, 32, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3B322C'; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(-17, -24, 34, 46, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath(); ctx.moveTo(-17, -24); ctx.lineTo(0, -44); ctx.lineTo(17, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
      // White skull emblem on rocket body
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, -3, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.arc(-3.5, -4, 2.2, 0, Math.PI * 2); ctx.arc(3.5, -4, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

    } else if (cardId === 'minion_giant') {
      // Huge round sky-blue Minion Giant with purple spiked collar, horns, wings & neon green venom mouth (PDF3 p.10-11)
      ctx.fillStyle = '#1E3A8A'; ctx.strokeStyle = '#0B172A'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-18, -8); ctx.lineTo(-42, -26); ctx.lineTo(-34, 4); ctx.closePath();
      ctx.moveTo(18, -8); ctx.lineTo(42, -26); ctx.lineTo(34, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      const mg = ctx.createRadialGradient(6, -6, 6, 0, 8, 34);
      mg.addColorStop(0, '#8AD8FF'); mg.addColorStop(0.55, '#38A2E6'); mg.addColorStop(1, '#144B80');
      ctx.fillStyle = mg; ctx.strokeStyle = '#0F2640'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, 14, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#A3E635'; ctx.beginPath(); ctx.arc(10, 20, 5, 0, Math.PI * 2); ctx.arc(-10, 26, 3.5, 0, Math.PI * 2); ctx.fill();
      // Purple spiked collar
      ctx.fillStyle = '#9333EA'; ctx.strokeStyle = '#3B0764'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-24, -2, 48, 11, 5); ctx.fill(); ctx.stroke();
      // Head + horns + glowing green venom jaw
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(0, -14, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.arc(-7, -16, 3.5, 0, Math.PI * 2); ctx.arc(7, -16, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#A3E635'; ctx.beginPath(); ctx.arc(0, -4, 11, 0, Math.PI); ctx.fill();

    } else if (cardId === 'flying_machine') {
      // Iron-hooped wooden barrel, black cannon barrel poking front, spinning wooden propeller blades on top (PDF3 p.12-13)
      ctx.fillStyle = '#D49A64'; ctx.strokeStyle = '#4A280E'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(-40, -32, 80, 9, 4); ctx.fill(); ctx.stroke();
      const bg = ctx.createLinearGradient(-24, 0, 24, 0);
      bg.addColorStop(0, '#C98B52'); bg.addColorStop(0.5, '#8F5624'); bg.addColorStop(1, '#4A280E');
      ctx.fillStyle = bg; ctx.strokeStyle = '#2B1606'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(-24, -18, 48, 48, 16); ctx.fill(); ctx.stroke();
      // Iron riveted hoops
      ctx.fillStyle = '#94A3B8'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.8;
      ctx.fillRect(-24, -14, 48, 7); ctx.strokeRect(-24, -14, 48, 7);
      ctx.fillRect(-24, 16, 48, 7); ctx.strokeRect(-24, 16, 48, 7);
      // Black cannon barrel sticking out
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(14, 4, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#090D16'; ctx.beginPath(); ctx.arc(16, 4, 7, 0, Math.PI * 2); ctx.fill();

    } else if (cardId === 'hog_rider') {
      // Pink hog with curved white tusks + dark-skinned Mohawk warrior with thick beard, gold bracers & raised silver hammer (PDF3 p.14-15)
      // Pink hog beneath
      ctx.fillStyle = '#F29EA6'; ctx.strokeStyle = '#7A3840'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(0, 28, 32, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Curved white hog tusks
      ctx.fillStyle = '#FFFDF0'; ctx.strokeStyle = '#6B5A42'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-24, 26); ctx.quadraticCurveTo(-36, 18, -32, 8); ctx.quadraticCurveTo(-24, 16, -20, 24); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(24, 26); ctx.quadraticCurveTo(36, 18, 32, 8); ctx.quadraticCurveTo(24, 16, 20, 24); ctx.fill(); ctx.stroke();
      // Raised heavy silver warhammer
      ctx.fillStyle = '#8C5828'; ctx.fillRect(22, -22, 6, 36);
      ctx.fillStyle = '#CBD5E1'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(14, -34, 22, 16, 4); ctx.fill(); ctx.stroke();
      // Dark-skinned rider head, Mohawk & thick beard
      const hg = ctx.createRadialGradient(4, -10, 4, 0, -4, 20);
      hg.addColorStop(0, '#A86644'); hg.addColorStop(0.65, '#6B381E'); hg.addColorStop(1, '#3B1B0C');
      ctx.fillStyle = hg; ctx.strokeStyle = '#241006'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, -4, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Mohawk crest & beard
      ctx.fillStyle = '#1A110C';
      ctx.beginPath(); ctx.roundRect(-6, -34, 12, 18, 4); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 2, 18, 0.1 * Math.PI, 0.9 * Math.PI); ctx.fill();
      // Eyes & big yelling grin
      ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(-7, -7, 3, 0, Math.PI * 2); ctx.arc(7, -7, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.arc(-7, -7, 1.5, 0, Math.PI * 2); ctx.arc(7, -7, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7F1D1D'; ctx.beginPath(); ctx.arc(0, 4, 8, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#FFF'; ctx.fillRect(-6, 4, 12, 3);
    }
    ctx.restore();
  }

  function getPortraitCanvas(cardId) {
    if (!portraitCache[cardId]) {
      const c = document.createElement('canvas');
      c.width = 116;
      c.height = 140;
      renderCardPortraitToCanvas(cardId, c);
      portraitCache[cardId] = c;
    }
    return portraitCache[cardId];
  }

  /* =========================================================================
   * 5. CORE DETERMINISTIC GAME STATE & ENGINE
   * ========================================================================= */
  let nextEntityId = 1;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function isPerspectiveFlipped() {
    return !!(window.CR_MP && CR_MP.isFlipped());
  }

  function getLocalTeam() {
    return (window.CR_MP && CR_MP.getLocalTeam) ? CR_MP.getLocalTeam() : 'BLUE';
  }

  function getVisualTeam(logicalTeam) {
    return isPerspectiveFlipped() ? (logicalTeam === 'RED' ? 'BLUE' : 'RED') : logicalTeam;
  }

  function createPlayerState(team) {
    const PRO_AI_DECKS = [
      { id: 'giant_wiz',         name: '巨人法師推進',     cards: ['giant', 'wizard', 'mini_pekka', 'mega_minion', 'tombstone', 'goblins', 'fireball', 'zap'] },
      { id: 'hog_26',            name: '2.6 概念速轉野豬', cards: ['hog_rider', 'musketeer', 'valkyrie', 'cannon', 'skeletons', 'electro_spirit', 'fireball', 'zap'] },
      { id: 'mortar_rocket',     name: '迫擊炮火箭自閉',   cards: ['mortar', 'knight', 'archers', 'bats', 'goblins', 'fire_spirit', 'rocket', 'arrows'] },
      { id: 'ram_bridgespam',    name: '雙路攻城槌橋頭壓制', cards: ['battle_ram', 'valkyrie', 'flying_machine', 'mega_minion', 'goblin_cage', 'bomber', 'fireball', 'zap'] },
      { id: 'minion_giant_air',  name: '亡靈巨人空中推進', cards: ['minion_giant', 'skeleton_dragons', 'flying_machine', 'minions', 'bats', 'inferno_tower', 'arrows', 'zap'] },
      { id: 'dual_hut_bait',     name: '雙建築人海拉扯',   cards: ['hog_rider', 'goblin_hut', 'goblin_cage', 'spear_goblins', 'goblins', 'bats', 'fireball', 'arrows'] },
      { id: 'bomb_hog_counter',  name: '炸彈塔防反野豬',   cards: ['hog_rider', 'bomb_tower', 'valkyrie', 'musketeer', 'skeleton_dragons', 'skeletons', 'fireball', 'zap'] },
      { id: 'inferno_rocket',    name: '地獄塔大火箭控場', cards: ['giant', 'inferno_tower', 'wizard', 'barbarians', 'archers', 'electro_spirit', 'rocket', 'arrows'] },
      { id: 'pekka_witch_barrel',name: '大皮卡女巫飛桶',   cards: ['giant', 'pekka', 'witch', 'baby_dragon', 'guards', 'goblin_barrel', 'fireball', 'zap'], arenaMin: 6 },
      { id: 'royal_giant_prince',name: '皇家巨雙王子推進', cards: ['hog_rider', 'royal_giant', 'prince', 'dark_prince', 'balloon', 'musketeer', 'arrows', 'zap'], arenaMin: 7 }
    ];
    let sourceDeck;
    if (window.CR_MP && CR_MP.isActive()) {
      const mpDeck = team === 'BLUE' ? CR_MP.state.hostDeck : CR_MP.state.guestDeck;
      sourceDeck = (Array.isArray(mpDeck) && mpDeck.length === 8) ? mpDeck.slice() : getActiveBattleDeckIds();
    } else if (team === 'BLUE' && typeof getActiveBattleDeckIds === 'function') {
      sourceDeck = getActiveBattleDeckIds();
    } else {
      let lastId = window.__lastAiDeckId || null;
      try { if (!lastId) lastId = localStorage.getItem('cr_last_ai_deck'); } catch (_) {}
      const curArena = (typeof LOBBY !== 'undefined' && LOBBY.selectedArena) ? LOBBY.selectedArena : 0;
      const themed = PRO_AI_DECKS.filter(d => d.arenaMin && curArena >= d.arenaMin && d.id !== lastId);
      const pool = themed.length > 0 ? themed : PRO_AI_DECKS.filter(d => (!d.arenaMin || curArena >= d.arenaMin) && d.id !== lastId);
      const chosenAiMeta = pool[Math.floor(Math.random() * pool.length)] || PRO_AI_DECKS[0];
      window.__lastAiDeckId = chosenAiMeta.id;
      window.__currentAiDeckName = chosenAiMeta.name;
      try { localStorage.setItem('cr_last_ai_deck', chosenAiMeta.id); } catch (_) {}
      sourceDeck = chosenAiMeta.cards;
    }
    const deckIds = (window.CR_MP && CR_MP.isActive()) ? sourceDeck.slice() : shuffle(sourceDeck);
    return {
      team,
      elixir: 5.0,
      hand: deckIds.slice(0, 4),
      handRefillTimers: [0, 0, 0, 0],
      nextCard: deckIds[4],
      queue: deckIds.slice(5),
      crowns: 0,
      cardsPlayed: 0
    };
  }

  function createTowers() {
    const makePrincess = (team, lane, x, y) => ({
      id: nextEntityId++,
      team,
      kind: 'PRINCESS',
      lane,
      isTower: true,
      isCrownTower: true,
      x, y, prevX: x, prevY: y,
      minX: x - 1.5, maxX: x + 1.5, minY: y - 1.5, maxY: y + 1.5,
      radius: 1.5,
      hp: CONFIG.towerTroop.stats.hp,
      displayHp: CONFIG.towerTroop.stats.hp,
      hpLagTimer: 0,
      maxHp: CONFIG.towerTroop.stats.hp,
      damage: CONFIG.towerTroop.stats.damage,
      hitSpeed: CONFIG.towerTroop.stats.hitSpeed,
      firstHitDelay: CONFIG.towerTroop.stats.firstHitDelay,
      range: CONFIG.towerTroop.stats.range,
      projectileSpeed: CONFIG.towerTroop.stats.projectileSpeed,
      targetFilter: 'AIR_AND_GROUND',
      state: 'ACTIVE',
      activateTimer: 0,
      targetId: null,
      attackTimer: 0,
      aimAngle: team === 'BLUE' ? Math.PI / 2 : -Math.PI / 2,
      prevAimAngle: team === 'BLUE' ? Math.PI / 2 : -Math.PI / 2,
      recoilAnim: 0,
      hitFlash: 0,
      alive: true
    });

    const makeKing = (team, x, y) => ({
      id: nextEntityId++,
      team,
      kind: 'KING',
      lane: 'CENTER',
      isTower: true,
      isCrownTower: true,
      x, y, prevX: x, prevY: y,
      minX: x - 2.0, maxX: x + 2.0, minY: y - 2.0, maxY: y + 2.0,
      radius: 2.0,
      hp: CONFIG.kingTower.hp,
      displayHp: CONFIG.kingTower.hp,
      hpLagTimer: 0,
      maxHp: CONFIG.kingTower.hp,
      damage: CONFIG.kingTower.damage,
      hitSpeed: CONFIG.kingTower.hitSpeed,
      firstHitDelay: CONFIG.kingTower.firstHitDelay,
      range: CONFIG.kingTower.range,
      projectileSpeed: CONFIG.kingTower.projectileSpeed,
      targetFilter: 'AIR_AND_GROUND',
      state: 'DORMANT',
      activateTimer: 0,
      targetId: null,
      attackTimer: 0,
      aimAngle: team === 'BLUE' ? Math.PI / 2 : -Math.PI / 2,
      prevAimAngle: team === 'BLUE' ? Math.PI / 2 : -Math.PI / 2,
      recoilAnim: 0,
      hitFlash: 0,
      alive: true
    });

    return [
      makeKing('BLUE', 9.0, 3.0),
      makePrincess('BLUE', 'LEFT', 3.5, 6.5),
      makePrincess('BLUE', 'RIGHT', 14.5, 6.5),
      makePrincess('RED', 'LEFT', 3.5, 25.5),
      makePrincess('RED', 'RIGHT', 14.5, 25.5),
      makeKing('RED', 9.0, 29.0)
    ];
  }

  let G = null;

  function resetGame(autoStart = false) {
    nextEntityId = 1;
    accumulator = 0;
    lastTs = 0;
    G = {
      running: autoStart,
      paused: false,
      ended: false,
      winner: null,
      elapsed: -3.5,
      phase: 0,
      introDealtCount: 0,
      introStage: 0,
      prevIntElixir: 5,
      elixirMultiplier: 0,
      players: {
        BLUE: createPlayerState('BLUE'),
        RED: createPlayerState('RED')
      },
      towers: createTowers(),
      buildings: [], // Phase 6: Player-deployed buildings (Goblin Cage, Goblin Hut)
      units: [],
      pendingCasts: [],
      pendingSpells: [], // Phase 3: 0.6s hidden spell cast delay (NO clock shown!)
      projectiles: [],
      spellZones: [],
      particles: [],
      scorchMarks: [],
      slashArcs: [],
      deathBombs: [],     // Bomb Tower 3.0s countdown death bombs
      chainLightnings: [], // Electro Spirit chain jumps (0.1s interval, up to 9 targets)
      lightningBolts: [],  // Visual electric arcs (Zap & Electro Spirit)
      flyingCrowns: [],
      floatTexts: [],
      emotes: [],
      screenShake: 0,
      aiTimer: 0.7,
      aiMem: {
        strategyState: 'OPENING_WAIT',
        estimatedPlayerElixir: 5.0,
        perceptionQueue: [],
        observedPlayerCards: [],
        lastPlayerHeavyLane: null,
        lastPlayerHeavyTime: -99,
        playerLaneSpend: { LEFT: 0, RIGHT: 0 },
        lastPlayerBuildingTime: -99,
        lastPlayerSpellTime: -99,
        playerCardsSinceBuilding: 4,
        punishCooldown: 0,
        pushCooldown: 0,
        activePush: null,
        mortarProtectUntil: -99,
        mortarLane: null
      },
      selectedSlot: null,
      dragging: false,
      dragSlot: null,
      dragPointerId: null,
      dragWorldX: 9,
      dragWorldY: 10,
      dragOverArena: false,
      hoverWorldX: 9,
      hoverWorldY: 10,
      hoverOverArena: false,
      tickCount: 0,
      announcedDouble: false,
      announcedOT: false,
      announcedTriple: false,
      announcedTiebreaker: false
    };

    hideModal();
    resetIntroOverlay(autoStart);
    if (autoStart) {
      SFX.playBanner();
    } else {
      showStartModal();
    }
    const oppStatusEl = document.getElementById('opp-status');
    if (oppStatusEl && window.__currentAiDeckName) {
      oppStatusEl.textContent = `流派：${window.__currentAiDeckName} • 11級`;
    }
    const vsRedClan = document.querySelector('#vs-banner-red .vs-clan');
    if (vsRedClan && window.__currentAiDeckName) {
      vsRedClan.textContent = `流派：${window.__currentAiDeckName}`;
    }
    rebuildHandUI();
    updateHUD();
    if (window.RENDER) RENDER.resetMatch();
  }

  /* =========================================================================
   * 6. GEOMETRY, DEPLOYMENT & SMART CLAMPING (AUTO-SNAP TO NEAREST VALID TILE)
   * ========================================================================= */
  function getTower(team, kind, lane = null) {
    return G.towers.find(t => t.team === team && t.kind === kind && (lane ? t.lane === lane : true));
  }

  function isTileValidForDeploy(team, card, x, y) {
    if (x < 0.2 || x > 17.8 || y < 0.2 || y > 31.8) return false;
    if (card.deployScope === 'ANYWHERE') return true;

    // River & Bridges (Y in [15, 17]) are forbidden for deployment
    if (y >= 15.0 && y <= 17.0) return false;

    // Living tower & building footprints are forbidden
    const pad = card.category === 'BUILDING' ? 0.9 : 0.12;
    for (const t of G.towers) {
      if (!t.alive) continue;
      if (x >= t.minX - pad && x <= t.maxX + pad && y >= t.minY - pad && y <= t.maxY + pad) {
        return false;
      }
    }
    for (const b of G.buildings) {
      if (!b.alive) continue;
      if (x >= b.minX - pad && x <= b.maxX + pad && y >= b.minY - pad && y <= b.maxY + pad) {
        return false;
      }
    }

    if (team === 'BLUE') {
      if (y >= 0.0 && y < 15.0) return true;
      if (y >= 17.0 && y < 21.0) {
        const redLeft = getTower('RED', 'PRINCESS', 'LEFT');
        const redRight = getTower('RED', 'PRINCESS', 'RIGHT');
        if (x < 9.0 && redLeft && !redLeft.alive) return true;
        if (x >= 9.0 && redRight && !redRight.alive) return true;
      }
      return false;
    } else {
      if (y > 17.0 && y <= 32.0) return true;
      if (y >= 11.0 && y < 15.0) {
        const blueLeft = getTower('BLUE', 'PRINCESS', 'LEFT');
        const blueRight = getTower('BLUE', 'PRINCESS', 'RIGHT');
        if (x < 9.0 && blueLeft && !blueLeft.alive) return true;
        if (x >= 9.0 && blueRight && !blueRight.alive) return true;
      }
      return false;
    }
  }

  function snapCoord(v, max) {
    return Math.max(0.5, Math.min(max - 0.5, Math.floor(v) + 0.5));
  }

  // Smart Clamping: always snaps pointer in forbidden zones to the closest valid tile
  function clampToNearestValidTile(targetX, targetY, team, card) {
    const cx = Math.max(0.5, Math.min(17.5, targetX));
    const cy = Math.max(0.5, Math.min(31.5, targetY));

    if (card.deployScope === 'ANYWHERE') {
      return { x: cx, y: cy };
    }

    const sx = snapCoord(cx, 18);
    const sy = snapCoord(cy, 32);
    if (isTileValidForDeploy(team, card, sx, sy)) {
      return { x: sx, y: sy };
    }

    // Exact nearest valid grid tile search across all 18x32 cells
    let bestX = team === 'BLUE' ? 9.5 : 9.5;
    let bestY = team === 'BLUE' ? 14.5 : 17.5;
    let bestD2 = Infinity;

    for (let gx = 0; gx < CONFIG.gridW; gx++) {
      const tx = gx + 0.5;
      const dx = tx - cx;
      const dx2 = dx * dx;
      if (dx2 > bestD2) continue;
      for (let gy = 0; gy < CONFIG.gridH; gy++) {
        const ty = gy + 0.5;
        if (!isTileValidForDeploy(team, card, tx, ty)) continue;
        const dy = ty - cy;
        const d2 = dx2 + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          bestX = tx;
          bestY = ty;
        }
      }
    }
    return { x: bestX, y: bestY };
  }

  /* =========================================================================
   * 7. CARD PLAYING, CYCLE & DEPLOYMENT PIPELINE
   * ========================================================================= */
  function playCard(team, slotIndex, rawX, rawY, fromRemote = false, explicitCardId = null) {
    if (!G.running || G.paused || G.ended || G.phase === 0 || G.phase === 4) return false;
    const p = G.players[team];
    const localTeam = getLocalTeam();

    // NEVER trust slotIndex alone in multiplayer: always resolve explicitCardId first!
    let resolvedSlot = slotIndex;
    let cardId = (explicitCardId && CARD_MAP[explicitCardId]) ? explicitCardId : p.hand[slotIndex];
    if (explicitCardId && CARD_MAP[explicitCardId]) {
      const exactIdx = p.hand.indexOf(explicitCardId);
      if (exactIdx !== -1) resolvedSlot = exactIdx;
    }
    if (resolvedSlot < 0 || resolvedSlot > 3) resolvedSlot = 0;
    if (!fromRemote && p.handRefillTimers[resolvedSlot] > 0) return false;

    const card = CARD_MAP[cardId];
    if (!card) return false;

    if (!fromRemote && p.elixir < card.elixirCost - 1e-6) {
      if (team === localTeam) {
        showWarnToast('聖水不足！');
        SFX.playError();
      }
      return false;
    }

    // Guest sends explicit cardId + canonical coords to authoritative Host
    if (window.CR_MP && CR_MP.isGuest() && team === 'RED' && !fromRemote) {
      const clamped = clampToNearestValidTile(rawX, rawY, 'RED', card);
      CR_MP.sendGuestCardRequest(cardId, resolvedSlot, clamped.x, clamped.y);
      SFX.playDeploy();
      G.selectedSlot = null;
      rebuildHandUI();
      return true;
    }

    // Smart Clamping guarantees troop cards ALWAYS snap to the nearest valid tile
    const clamped = clampToNearestValidTile(rawX, rawY, team, card);
    const x = clamped.x;
    const y = clamped.y;

    // Deduct integer elixir while preserving fractional progress
    p.elixir = Math.max(0, p.elixir - card.elixirCost);
    p.cardsPlayed++;

    // FIFO 8-Card Cycle (keeps exact cardId matched)
    const incomingNext = p.nextCard;
    p.nextCard = p.queue.shift();
    p.queue.push(cardId);
    p.hand[resolvedSlot] = incomingNext;
    p.handRefillTimers[resolvedSlot] = 0.9; // ~1s Next-card countdown before sliding in

    if (window.CR_MP && CR_MP.isHost()) {
      CR_MP.broadcastCardPlay(team, cardId, resolvedSlot, x, y, G.tickCount);
    }

    if (team === 'BLUE' && G.aiMem && !(window.CR_MP && CR_MP.isActive())) {
      const diff = (typeof LOBBY !== 'undefined' && LOBBY.aiDifficulty) ? LOBBY.aiDifficulty : 'medium';
      const reactDelay = diff === 'hard'
        ? (0.45 + Math.random() * 0.20)
        : (diff === 'medium' ? (0.85 + Math.random() * 0.35) : (1.40 + Math.random() * 0.50));
      G.aiMem.perceptionQueue.push({
        cardId: card.cardId,
        category: card.category,
        elixirCost: card.elixirCost,
        x, y,
        castTime: G.elapsed,
        visibleAt: G.elapsed + reactDelay
      });
    }

    if (team === localTeam) {
      if (typeof recordCardUsage === 'function') recordCardUsage(cardId);
      SFX.playDeploy();
      G.selectedSlot = null;
      // Pop purple elixir cost floating text at landing point
      G.floatTexts.push({
        x, y: y + 0.5,
        text: `💧${card.elixirCost}`,
        color: '#F37BFF',
        isElixirPop: true,
        life: 0.75, maxLife: 0.75
      });
      rebuildHandUI();
    }

    if (card.category === 'SPELL') {
      // Guest lets Host's instant projectile sync drive spells so IDs & timing are 100% unified
      if (window.CR_MP && CR_MP.isGuest()) {
        const king = getTower(team, 'KING');
        if (king) spawnBurst(king.x, king.y + 0.8, '#FFE066', 10, 0.25);
        return true;
      }
      // Phase 3: 0.6s hidden cast delay before firing from King Tower (NO clock/ring displayed!)
      G.pendingSpells.push({
        team,
        card,
        x, y,
        timer: 1.0
      });
    } else {
      // Stage 1: 0.5s sync delay (shows translucent ghost silhouette, NO clock yet)
      G.pendingCasts.push({
        team,
        card,
        x, y,
        timer: CONFIG.castDelay,
        maxTimer: CONFIG.castDelay,
        visualOnly: !!(window.CR_MP && CR_MP.isGuest())
      });
    }
    return true;
  }

  // Phase 7.1 Bulletproof AABB Ejection: instantly teleports any ground unit trapped INSIDE a tower/building box to the nearest outer edge!
  function pushOutOfAABB(u, syncPrev = false) {
    if (u.movementLayer === 'AIR' || u.state === 'JUMPING_RIVER' || u.state === 'LEAPING') return;
    const obstacles = [...G.towers, ...G.buildings];
    for (let iter = 0; iter < 4; iter++) {
      let moved = false;
      for (const obs of obstacles) {
        if (!obs.alive) continue;
        const inside = (u.x >= obs.minX && u.x <= obs.maxX && u.y >= obs.minY && u.y <= obs.maxY);
        if (inside) {
          // Center is INSIDE rectangle -> teleport directly outside nearest edge by radius + 0.12!
          const dL = u.x - obs.minX;
          const dR = obs.maxX - u.x;
          const dB = u.y - obs.minY;
          const dT = obs.maxY - u.y;
          const m = Math.min(dL, dR, dB, dT);
          const margin = u.radius + 0.12;
          if (m === dL) u.x = obs.minX - margin;
          else if (m === dR) u.x = obs.maxX + margin;
          else if (m === dB) u.y = obs.minY - margin;
          else u.y = obs.maxY + margin;
          moved = true;
        } else {
          const cx = Math.max(obs.minX, Math.min(obs.maxX, u.x));
          const cy = Math.max(obs.minY, Math.min(obs.maxY, u.y));
          const dx = u.x - cx;
          const dy = u.y - cy;
          const d = Math.hypot(dx, dy);
          const minClear = u.radius + 0.05;
          if (d < minClear && d > 0.0001) {
            const push = minClear - d + 0.02;
            u.x += (dx / d) * push;
            u.y += (dy / d) * push;
            moved = true;
          }
        }
      }
      u.x = Math.max(u.radius, Math.min(18 - u.radius, u.x));
      u.y = Math.max(u.radius, Math.min(32 - u.radius, u.y));
      if (!moved) break;
    }
    if (syncPrev) { u.prevX = u.x; u.prevY = u.y; }
  }

  function resolveTowerOverlap(u) { pushOutOfAABB(u, true); }

  function spawnSingleUnit(team, unitCardId, unitName, st, ux, uy, deployTime = 1.0) {
    const lane = ux < 9.0 ? 'LEFT' : 'RIGHT';
    const initFacing = team === 'BLUE' ? Math.PI / 2 : -Math.PI / 2;
    const u = {
      id: nextEntityId++,
      team,
      cardId: unitCardId,
      name: unitName,
      isTower: false,
      isBuilding: false,
      isCrownTower: false,
      lane,
      x: ux, y: uy,
      prevX: ux, prevY: uy,
      hp: st.hp,
      displayHp: st.hp,
      hpLagTimer: 0,
      maxHp: st.hp,
      shieldHp: st.shieldHp || 0,
      maxShieldHp: st.shieldHp || 0,
      displayShieldHp: st.shieldHp || 0,
      damage: st.damage,
      meleeDamage: st.meleeDamage || 0,
      meleeRange: st.meleeRange || 0,
      meleeSplashRadius: st.meleeSplashRadius || 0,
      summonUnitId: st.summonUnitId || null,
      summonCount: st.summonCount || 0,
      summonInterval: st.summonInterval || 0,
      summonTimer: st.firstSummonDelay || 1.0,
      summonAnim: 0,
      deathBombDamage: st.deathBombDamage || 0,
      deathBombCrownDamage: st.deathBombCrownDamage || 0,
      deathBombDelay: st.deathBombDelay || 3.0,
      deathBombRadius: st.deathBombRadius || 2.8,
      deathBombAirAndGround: !!st.deathBombAirAndGround,
      spawnDamage: st.spawnDamage || 0,
      spawnRadius: st.spawnRadius || 2.5,
      spawnKnockback: st.spawnKnockback || 0,
      jumpDamage: st.jumpDamage || 0,
      jumpRadius: st.jumpRadius || 2.5,
      jumpMinRange: st.jumpMinRange || 3.5,
      jumpMaxRange: st.jumpMaxRange || 5.0,
      jumpChargeTime: st.jumpChargeTime || 0.8,
      jumpDuration: st.jumpDuration || 0.5,
      mkChargeTimer: 0,
      mkJumpT: 0,
      mkJumpDur: st.jumpDuration || 0.5,
      mkSX: ux, mkSY: uy, mkTX: ux, mkTY: uy,
      mkTargetId: null,
      mkAltHand: 0,
      hitSpeed: st.hitSpeed,
      firstHitDelay: st.firstHitDelay,
      range: st.range,
      sightRange: st.sightRange,
      moveSpeed: st.moveSpeed,
      movementLayer: st.movementLayer,
      targetFilter: st.targetFilter,
      projectileSpeed: st.projectileSpeed || 0,
      radius: st.collisionRadius,
      mass: st.mass,
      knockbackImmune: !!st.knockbackImmune,
      state: deployTime > 0 ? 'SPAWNING' : 'MOVING',
      deployTimer: deployTime,
      maxDeployTimer: Math.max(0.1, deployTime),
      targetId: null,
      attackTimer: st.firstHitDelay,
      swingTimer: 0,
      swingDuration: 0.34,
      muzzleFlash: 0,
      walkPhase: Math.random() * Math.PI * 2,
      prevWalkPhase: 0,
      facing: initFacing,
      prevFacing: initFacing,
      hitFlash: 0,
      kbStartX: ux, kbStartY: uy, kbEndX: ux, kbEndY: uy, kbElapsed: 0, kbDuration: 0.25,
      stunTimer: 0,
      splashRadius: st.splashRadius || 0,
      whirlwindRadius: st.whirlwindRadius || 0,
      suicideLeap: !!st.suicideLeap,
      chainMax: st.chainMax || 0,
      chainRange: st.chainRange || 4.0,
      stunDuration: st.stunDuration || 0,
      chargeDist: 0,
      charging: false,
      chargeDamage: st.chargeDamage || 0,
      chargeSpeed: st.chargeSpeed || st.moveSpeed,
      chargeDistNeeded: st.chargeDistNeeded || 0,
      deathSpawn: st.deathSpawn || null,
      leapTargetId: null, leapT: 0, leapDur: 0.28, leapSX: ux, leapSY: uy, leapTX: ux, leapTY: uy,
      jumpTimer: 0, jumpDur: 0.48, jumpSX: ux, jumpSY: uy, jumpTX: ux, jumpTY: uy,
      stuckTimer: 0, stuckRefX: ux, stuckRefY: uy,
      spawnTime: G.elapsed,
      aiVisibleAt: team === 'BLUE' ? (G.elapsed + ((typeof LOBBY !== 'undefined' && LOBBY.aiDifficulty === 'hard') ? (0.45 + Math.random() * 0.15) : ((typeof LOBBY !== 'undefined' && LOBBY.aiDifficulty === 'easy') ? (1.40 + Math.random() * 0.50) : (0.85 + Math.random() * 0.35)))) : 0,
      alive: true
    };
    resolveTowerOverlap(u);
    G.units.push(u);
    // Mega Knight Spawn Slam: 430 ground AOE + 1.5-tile radial knockback + dust ring on drop!
    if (st.spawnDamage > 0) {
      SFX.playFireballBoom();
      G.screenShake = Math.max(G.screenShake, 0.10);
      spawnBurst(u.x, u.y, '#D6C4A0', 18, 0.42);
      G.particles.push({ ring: true, x: u.x, y: u.y, radius: st.spawnRadius || 2.5, color: '#FDE68A', life: 0.34, maxLife: 0.34 });
      applySplashDamage(team, u.x, u.y, st.spawnRadius || 2.5, st.spawnDamage, 'GROUND_ONLY', null, st.spawnKnockback || 1.5, 0.25);
    }
    return u;
  }

  function materializeTroops(team, card, cx, cy) {
    if (card.category === 'BUILDING') {
      const st = card.stats;
      const half = 1.5;
      const bx = Math.max(half, Math.min(18 - half, cx));
      const by = Math.max(half, Math.min(32 - half, cy));
      G.buildings.push({
        id: nextEntityId++,
        team,
        cardId: card.cardId,
        name: card.name,
        isTower: true,       // Targeted by BUILDINGS_ONLY (Giant!)
        isBuilding: true,
        isCrownTower: false, // Takes FULL spell damage!
        x: bx, y: by, prevX: bx, prevY: by,
        minX: bx - half, maxX: bx + half, minY: by - half, maxY: by + half,
        radius: st.radius || 1.35,
        hp: st.hp,
        displayHp: st.hp,
        hpLagTimer: 0,
        maxHp: st.hp,
        lifetime: st.lifetime,
        remainingLife: st.lifetime,
        deployTimer: card.deployTime,
        maxDeployTimer: card.deployTime,
        state: 'SPAWNING', // SPAWNING | DORMANT | ACTIVE | DEAD
        triggerRange: st.triggerRange || 0,
        spawnSpeed: st.spawnSpeed || 0,
        firstSpawnDelay: st.firstSpawnDelay || 0.5,
        spawnTimer: st.firstSpawnDelay || 0.5,
        damage: st.damage || 0,
        midDamage: st.midDamage || 0,
        maxDamage: st.maxDamage || 0,
        hitSpeed: st.hitSpeed || 1.0,
        firstHitDelay: st.firstHitDelay || 0.4,
        range: st.range || 0,
        minRange: st.minRange || 0,
        targetFilter: st.targetFilter || 'NONE',
        projectileSpeed: st.projectileSpeed || 0,
        splashRadius: st.splashRadius || 0,
        infernoBeam: !!st.infernoBeam,
        infernoTime: 0,
        targetId: null,
        attackTimer: st.firstHitDelay || 0.4,
        aimAngle: team === 'BLUE' ? Math.PI / 2 : -Math.PI / 2,
        stunTimer: 0,
        spawnCountPerWave: st.spawnCountPerWave || 1,
        spawnUnitId: st.spawnUnitId || 'spear_goblins',
        deathBombDamage: st.deathBombDamage || 0,
        deathBombDelay: st.deathBombDelay || 3.0,
        deathBombRadius: st.deathBombRadius || 3.0,
        deathSpawn: st.deathSpawn || null,
        aiVisibleAt: team === 'BLUE' ? (G.elapsed + ((typeof LOBBY !== 'undefined' && LOBBY.aiDifficulty === 'hard') ? (0.45 + Math.random() * 0.20) : ((typeof LOBBY !== 'undefined' && LOBBY.aiDifficulty === 'easy') ? (1.40 + Math.random() * 0.50) : (0.85 + Math.random() * 0.35)))) : 0,
        hitFlash: 0,
        alive: true
      });
      spawnBurst(bx, by, '#E2E8F0', 12, 0.4);
      G.particles.push({ ring: true, x: bx, y: by, radius: 1.5, color: 'rgba(255,255,255,0.85)', life: 0.3, maxLife: 0.3 });
      return;
    }

    const flipY = team === 'RED' ? -1 : 1;
    const st = card.stats;
    const baseCx = card.cardId === 'royal_recruits' ? Math.max(7.2, Math.min(10.8, cx)) : cx;
    for (let idx = 0; idx < card.formation.length; idx++) {
      const [ox, oy] = card.formation[idx];
      let ux = Math.max(st.collisionRadius, Math.min(18 - st.collisionRadius, baseCx + ox));
      let uy = Math.max(st.collisionRadius, Math.min(32 - st.collisionRadius, cy + oy * flipY));
      if (st.movementLayer !== 'AIR' && uy > 14.7 && uy < 17.3) {
        uy = team === 'BLUE' ? 14.5 : 17.5;
      }
      const stagger = card.formation.length > 1 ? (idx * 0.1) : 0;
      spawnSingleUnit(team, card.cardId, card.name, st, ux, uy, card.deployTime + stagger);
    }
    spawnBurst(cx, cy, '#F1F5F9', 9, 0.36);
    G.particles.push({ ring: true, x: cx, y: cy, radius: 0.95, color: 'rgba(255,255,255,0.85)', life: 0.28, maxLife: 0.28 });
  }

  function applyStun(entity, dur) {
    if (!entity || !entity.alive) return;
    entity.stunTimer = Math.max(entity.stunTimer || 0, dur);
    entity.targetId = null; // Force Retarget!
    if (entity.firstHitDelay) entity.attackTimer = entity.firstHitDelay;
    if (entity.infernoBeam) entity.infernoTime = 0; // Reset Inferno Tower ramp-up!
    if (entity.charging) { entity.charging = false; entity.chargeDist = 0; } // Break charge!
    if (entity.state === 'MK_CHARGING') { entity.state = 'MOVING'; entity.mkChargeTimer = 0; entity.mkTargetId = null; } // Interrupt Mega Knight jump charge!
  }

  function applySplashDamage(team, cx, cy, radius, dmg, targetFilter = 'AIR_AND_GROUND', crownDmg = null, kbDist = 0, kbDur = 0.25, stunDur = 0) {
    for (const u of G.units) {
      if (!u.alive || u.team === team) continue;
      if (targetFilter === 'GROUND_ONLY' && u.movementLayer === 'AIR') continue;
      if (Math.hypot(u.x - cx, u.y - cy) <= radius + u.radius) {
        applyDamage(u, dmg);
        if (stunDur > 0 && u.alive) applyStun(u, stunDur);
        if (kbDist > 0 && u.alive && !u.knockbackImmune) {
          let dx = u.x - cx, dy = u.y - cy, d = Math.hypot(dx, dy);
          if (d < 0.01) { dx = 0; dy = u.team === 'BLUE' ? -1 : 1; d = 1; }
          u.kbStartX = u.x; u.kbStartY = u.y;
          u.kbEndX = Math.max(u.radius, Math.min(18 - u.radius, u.x + (dx / d) * kbDist));
          u.kbEndY = Math.max(u.radius, Math.min(32 - u.radius, u.y + (dy / d) * kbDist));
          u.kbElapsed = 0; u.kbDuration = kbDur;
          u.state = 'KNOCKBACK'; u.targetId = null;
          if (u.charging) { u.charging = false; u.chargeDist = 0; }
        }
      }
    }
    for (const b of G.buildings) {
      if (!b.alive || b.team === team) continue;
      if (Math.hypot(b.x - cx, b.y - cy) <= radius + b.radius) {
        applyDamage(b, dmg);
        if (stunDur > 0 && b.alive) applyStun(b, stunDur);
      }
    }
    for (const t of G.towers) {
      if (!t.alive || t.team === team) continue;
      if (Math.hypot(t.x - cx, t.y - cy) <= radius + t.radius) {
        applyDamage(t, crownDmg !== null ? crownDmg : dmg);
        if (stunDur > 0 && t.alive) applyStun(t, stunDur);
      }
    }
  }

  function launchSpell(team, card, tx, ty) {
    // Zap strikes instantaneously from the sky after its 0.5s hidden delay!
    if (card.cardId === 'zap') {
      SFX.playSword(true);
      G.screenShake = Math.max(G.screenShake, 0.11);
      // Multiple jagged white-blue bolts striking down inside the target circle
      for (let k = 0; k < 5; k++) {
        const ang = (k / 5) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        const rad = k === 0 ? 0 : (0.55 + Math.random() * (card.stats.radius * 0.65));
        const bx = tx + Math.cos(ang) * rad;
        const by = ty + Math.sin(ang) * rad;
        G.lightningBolts.push({ sx: bx + (Math.random() - 0.5) * 1.4, sy: by + 6.5, tx: bx, ty: by, life: 0.30, maxLife: 0.30 });
      }
      // Dual pink-purple & bright-cyan electric ground flash rings
      G.particles.push({ ring: true, x: tx, y: ty, radius: card.stats.radius, color: '#E879F9', life: 0.32, maxLife: 0.32 });
      G.particles.push({ ring: true, x: tx, y: ty, radius: card.stats.radius * 0.78, color: '#38F9FF', life: 0.26, maxLife: 0.26 });
      spawnBurst(tx, ty, '#F0ABFC', 12, 0.32);
      spawnBurst(tx, ty, '#7DF9FF', 14, 0.34);
      applySplashDamage(team, tx, ty, card.stats.radius, card.stats.damage, 'AIR_AND_GROUND', card.stats.crownTowerDamage, 0, 0, card.stats.stunDuration);
      return;
    }

    const king = getTower(team, 'KING');
    const sx = king ? king.x : 9.0;
    const sy = king ? king.y : (team === 'BLUE' ? 3.0 : 29.0);
    const dist = Math.hypot(tx - sx, ty - sy);
    const flightTime = Math.max(0.25, dist / card.stats.projectileSpeed);
    const kind = card.cardId === 'rocket' ? 'ROCKET'
      : (card.cardId === 'fireball' ? 'FIREBALL'
      : (card.cardId === 'goblin_barrel' ? 'GOBLIN_BARREL' : 'ARROWS_VOLLEY'));

    G.projectiles.push({
      id: nextEntityId++,
      team, kind, card,
      sx, sy, x: sx, y: sy, prevX: sx, prevY: sy,
      tx, ty, t: 0, prevT: 0,
      duration: flightTime,
      arcHeight: kind === 'ROCKET' ? 5.6 : (kind === 'GOBLIN_BARREL' ? 4.9 : (kind === 'FIREBALL' ? 4.4 : 3.1)),
      radius: card.stats.radius,
      trail: []
    });
  }

  /* =========================================================================
   * 8. DETERMINISTIC 20 TPS SIMULATION STEP
   * ========================================================================= */
  function simStep(dt) {
    if (!G.running || G.paused || G.ended) return;

    G.tickCount++;
    G.elapsed += dt;
    if (G.screenShake > 0) G.screenShake = Math.max(0, G.screenShake - dt);

    // Save previous state for 60 FPS linear interpolation
    for (const u of G.units) {
      u.prevX = u.x;
      u.prevY = u.y;
      u.prevFacing = u.facing;
      u.prevWalkPhase = u.walkPhase;
    }
    for (const t of G.towers) {
      t.prevAimAngle = t.aimAngle;
    }
    for (const p of G.projectiles) {
      p.prevX = p.x;
      p.prevY = p.y;
      p.prevT = p.t;
    }

    updateTimeline(dt);

    // Hand refill timers
    const localTeam = getLocalTeam();
    for (const team of ['BLUE', 'RED']) {
      const pl = G.players[team];
      for (let i = 0; i < 4; i++) {
        if (pl.handRefillTimers[i] > 0) {
          pl.handRefillTimers[i] = Math.max(0, pl.handRefillTimers[i] - dt);
          if (pl.handRefillTimers[i] === 0 && team === localTeam) {
            rebuildHandUI(i);
          }
        }
      }
    }

    if (G.phase === 0) {
      updateIntroSequence();
      return;
    }

    // Phase 4: Tiebreaker
    if (G.phase === 4) {
      const drain = 240 * dt;
      let blueDown = false;
      let redDown = false;
      for (const t of G.towers) {
        if (!t.alive) continue;
        t.hp = Math.max(0, t.hp - drain);
        t.displayHp = t.hp;
        t.hitFlash = 0.08;
        if (t.hp <= 0) {
          t.alive = false;
          t.state = 'DEAD';
          if (t.team === 'BLUE') blueDown = true;
          if (t.team === 'RED') redDown = true;
          spawnTowerExplosion(t);
        }
      }
      if (blueDown && redDown) {
        endMatch('DRAW');
      } else if (redDown) {
        G.players.BLUE.crowns = Math.min(3, G.players.BLUE.crowns + 1);
        endMatch('BLUE');
      } else if (blueDown) {
        G.players.RED.crowns = Math.min(3, G.players.RED.crowns + 1);
        endMatch('RED');
      }
      updateVisualFX(dt);
      return;
    }

    // Elixir regeneration
    const elixirRate = G.elixirMultiplier === 1 ? (1 / 2.8)
                     : G.elixirMultiplier === 2 ? (1 / 1.4)
                     : (1 / 0.933333);
    for (const team of ['BLUE', 'RED']) {
      const pl = G.players[team];
      pl.elixir = Math.min(10.0, pl.elixir + elixirRate * dt);
      if (pl.team === 'RED' && G.aiMem) {
        G.aiMem.estimatedPlayerElixir = Math.min(10.0, G.aiMem.estimatedPlayerElixir + elixirRate * dt);
      }
    }

    // Pending troop casts (Stage 1: 0.5s sync delay -> materialize with landing dust + 1.0s clock)
    for (let i = G.pendingCasts.length - 1; i >= 0; i--) {
      const c = G.pendingCasts[i];
      c.timer -= dt;
      if (c.timer <= 0) {
        if (!c.visualOnly) {
          materializeTroops(c.team, c.card, c.x, c.y);
          if (window.CR_MP && CR_MP.isHost()) CR_MP.broadcastStateSnapshot(G);
        }
        G.pendingCasts.splice(i, 1);
      }
    }

    // Pending spells (Phase 3: 0.6s hidden delay -> launch flash from King Tower)
    for (let i = G.pendingSpells.length - 1; i >= 0; i--) {
      const sp = G.pendingSpells[i];
      sp.timer -= dt;
      if (sp.timer <= 0) {
        const king = getTower(sp.team, 'KING');
        if (king) spawnBurst(king.x, king.y + 0.8, '#FFE066', 10, 0.25);
        launchSpell(sp.team, sp.card, sp.x, sp.y);
        if (window.CR_MP && CR_MP.isHost()) CR_MP.broadcastStateSnapshot(G);
        G.pendingSpells.splice(i, 1);
      }
    }

    // In multiplayer Guest mode, Host's authoritative snapshots drive units/towers/buildings/projectiles
    if (window.CR_MP && CR_MP.isGuest()) {
      for (const p of G.projectiles) {
        p.t = Math.min(p.duration, p.t + dt);
        const u = p.duration > 0 ? Math.min(1, p.t / p.duration) : 1;
        p.x = p.sx + (p.tx - p.sx) * u;
        p.y = p.sy + (p.ty - p.sy) * u;
      }
      for (const u of G.units) {
        if (u.swingTimer > 0) u.swingTimer = Math.max(0, u.swingTimer - dt);
        if (u.muzzleFlash > 0) u.muzzleFlash = Math.max(0, u.muzzleFlash - dt);
        if (u.hitFlash > 0) u.hitFlash = Math.max(0, u.hitFlash - dt);
        if (u.displayHp > u.hp) u.displayHp = Math.max(u.hp, u.displayHp - (u.maxHp * 0.85) * dt);
      }
      for (const tw of G.towers) {
        if (tw.recoilAnim > 0) tw.recoilAnim = Math.max(0, tw.recoilAnim - dt);
        if (tw.hitFlash > 0) tw.hitFlash = Math.max(0, tw.hitFlash - dt);
        if (tw.displayHp > tw.hp) tw.displayHp = Math.max(tw.hp, tw.displayHp - (tw.maxHp * 0.65) * dt);
      }
      for (const b of G.buildings) {
        if (b.recoilTimer > 0) b.recoilTimer = Math.max(0, b.recoilTimer - dt);
        if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
        if (b.displayHp > b.hp) b.displayHp = Math.max(b.hp, b.displayHp - (b.maxHp * 0.85) * dt);
      }
      updateVisualFX(dt);
      return;
    }

    if (!(window.CR_MP && CR_MP.isActive())) {
      updateRedAI(dt);
    }
    updateTowers(dt);
    updateBuildings(dt);
    updateUnits(dt);
    resolveCollisions();
    updateProjectiles(dt);
    updateSpellZones(dt);

    G.units = G.units.filter(u => u.alive);
    G.buildings = G.buildings.filter(b => b.alive);
    updateVisualFX(dt);

    // Authoritative Host broadcasts compact 10Hz state snapshot (every 2 ticks)
    if (window.CR_MP && CR_MP.isHost() && (G.tickCount % 2 === 0)) {
      CR_MP.broadcastStateSnapshot(G);
    }
  }

  function updateTimeline(dt) {
    const t = G.elapsed;
    if (t < 0) {
      G.phase = 0;
      G.elixirMultiplier = 0;
    } else if (t < 120) {
      if (G.phase === 0) {
        G.introDealtCount = 4;
        introOverlayEl.classList.remove('active');
        rebuildHandUI();
      }
      G.phase = 1;
      G.elixirMultiplier = 1;
    } else if (t < 180) {
      G.phase = 2;
      G.elixirMultiplier = 2;
      if (!G.announcedDouble) {
        G.announcedDouble = true;
        showBanner('雙倍聖水！', '聖水回復速度提升至 2x', 2.2);
        SFX.playBanner();
      }
    } else if (t < 300) {
      if (!G.announcedOT) {
        if (G.players.BLUE.crowns > G.players.RED.crowns) {
          endMatch('BLUE'); return;
        } else if (G.players.RED.crowns > G.players.BLUE.crowns) {
          endMatch('RED'); return;
        }
        G.announcedOT = true;
        showBanner('加時驟死戰！', '率先摧毀對手任一座塔即刻獲勝', 2.4);
        SFX.playBanner();
      }
      G.phase = 3;
      if (t < 240) {
        G.elixirMultiplier = 2;
      } else {
        G.elixirMultiplier = 3;
        if (!G.announcedTriple) {
          G.announcedTriple = true;
          showBanner('三倍聖水！', '最後 60 秒火力全開', 2.2);
          SFX.playBanner();
        }
      }
    } else {
      G.phase = 4;
      G.elixirMultiplier = 0;
      if (!G.announcedTiebreaker) {
        G.announcedTiebreaker = true;
        G.selectedSlot = null;
        G.dragging = false;
        showBanner('決勝時刻！', '殘存防禦塔同時高速扣血', 2.2);
        SFX.playBanner();
      }
    }
  }

  const introOverlayEl = document.getElementById('intro-overlay');
  const introVeilEl = document.getElementById('intro-veil');
  const vsBannerRedEl = document.getElementById('vs-banner-red');
  const vsBannerBlueEl = document.getElementById('vs-banner-blue');
  const vsBadgeEl = document.getElementById('vs-badge');
  const vsFlashEl = document.getElementById('vs-flash');
  const fightTextEl = document.getElementById('fight-text');

  function resetIntroOverlay(active) {
    introOverlayEl.classList.toggle('active', !!active);
    introVeilEl.style.opacity = '0';
    vsBannerRedEl.className = 'vs-banner red';
    vsBannerBlueEl.className = 'vs-banner blue';
    vsBadgeEl.className = '';
    vsFlashEl.className = '';
    fightTextEl.className = '';
  }

  function updateIntroSequence() {
    const t = G.elapsed + 3.5; // 0.0s -> 3.5s

    // Stage 1: 0.0s - 0.5s Red/Blue gradient veil fade-in
    if (t >= 0.02 && G.introStage < 1) {
      G.introStage = 1;
      introVeilEl.style.opacity = '1';
    }

    // Stage 2: 0.5s - 2.2s VS Banners slide in + VS badge bounce + flash/shake
    if (t >= 0.5 && G.introStage < 2) {
      G.introStage = 2;
      vsBannerRedEl.classList.add('in');
      vsBannerBlueEl.classList.add('in');
      vsBadgeEl.classList.add('in');
      vsFlashEl.classList.add('pop');
      G.screenShake = 0.16;
      SFX.playSword(true);
      setTimeout(() => vsFlashEl.classList.remove('pop'), 260);
    }

    // Stage 3: 2.2s - 2.8s Clear veil & banners, pop bold "開戰！"
    if (t >= 2.2 && G.introStage < 3) {
      G.introStage = 3;
      introVeilEl.style.opacity = '0';
      vsBannerRedEl.classList.remove('in');
      vsBannerRedEl.classList.add('out');
      vsBannerBlueEl.classList.remove('in');
      vsBannerBlueEl.classList.add('out');
      vsBadgeEl.classList.remove('in');
      vsBadgeEl.classList.add('out');
      fightTextEl.classList.add('in');
      SFX.playBanner();
    }

    // Stage 4: 2.5s - 3.5s Deal 4 hand cards sequentially (0.12s apart) + fade "開戰！" at 2.8s
    if (t >= 2.8 && G.introStage < 4) {
      G.introStage = 4;
      fightTextEl.classList.remove('in');
      fightTextEl.classList.add('out');
    }

    if (t >= 2.5) {
      const targetDealt = Math.min(4, Math.floor((t - 2.5) / 0.12) + 1);
      if (targetDealt > G.introDealtCount) {
        G.introDealtCount = targetDealt;
        SFX.playDeploy();
        rebuildHandUI(targetDealt - 1);
      }
    }

    if (t >= 3.45 && G.introStage < 5) {
      G.introStage = 5;
      introOverlayEl.classList.remove('active');
    }
  }

  /* =========================================================================
   * 9. TARGETING, SMOOTH TOWER ICE-SLIDING & COMBAT
   * ========================================================================= */
  function isTargetValid(attacker, target) {
    if (!target || !target.alive) return false;
    if (target.team === attacker.team) return false;
    // Airborne jumping Mega Knight cannot be targeted by ground melee/ranged troops (towers & air still can!)
    if (target.state === 'MK_JUMPING' && !attacker.isTower && attacker.movementLayer !== 'AIR') return false;
    const f = attacker.targetFilter;
    if (f === 'BUILDINGS_ONLY') return target.isTower;
    if (f === 'GROUND_ONLY') return target.isTower || target.movementLayer !== 'AIR';
    return true;
  }

  function edgeDist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y) - a.radius - b.radius;
  }

  function findEntityById(id) {
    if (!id) return null;
    for (const u of G.units) if (u.id === id && u.alive) return u;
    for (const b of G.buildings) if (b.id === id && b.alive) return b;
    for (const t of G.towers) if (t.id === id && t.alive) return t;
    return null;
  }

  function findNearestValidTarget(attacker, maxRange, useEdgeDist = false) {
    let best = null;
    let bestD = Infinity;
    const check = (cand) => {
      if (!isTargetValid(attacker, cand)) return;
      const d = useEdgeDist ? edgeDist(attacker, cand) : Math.hypot(attacker.x - cand.x, attacker.y - cand.y);
      if (d <= maxRange && d < bestD) {
        bestD = d;
        best = cand;
      }
    };
    for (const u of G.units) check(u);
    for (const b of G.buildings) check(b);
    for (const t of G.towers) check(t);
    return best;
  }

  function getDefaultLaneTower(unit) {
    const enemyTeam = unit.team === 'BLUE' ? 'RED' : 'BLUE';
    const lane = unit.x < 9.0 ? 'LEFT' : 'RIGHT';
    const pTower = getTower(enemyTeam, 'PRINCESS', lane);
    if (pTower && pTower.alive) return pTower;
    return getTower(enemyTeam, 'KING');
  }

  // Phase 6 Layer-3 Fix: Intelligent Tower-Bypass Intermediate Waypoint + Smooth Bridge Cornering
  function getMoveWaypoint(unit, goal) {
    if (unit.movementLayer === 'AIR') {
      return { x: goal.x, y: goal.y };
    }

    // Check if a friendly Princess Tower or King Tower sits directly in front of the unit along its path
    const headingUp = goal.y > unit.y + 0.5;
    const headingDown = goal.y < unit.y - 0.5;
    for (const t of G.towers) {
      if (!t.alive || t.id === goal.id) continue;
      const inTowerX = unit.x >= t.minX - unit.radius - 0.25 && unit.x <= t.maxX + unit.radius + 0.25;
      if (!inTowerX) continue;
      const behindSouth = headingUp && unit.y < t.maxY + 0.15 && goal.y > t.maxY + 0.5;
      const behindNorth = headingDown && unit.y > t.minY - 0.15 && goal.y < t.minY - 0.5;
      if (behindSouth || behindNorth) {
        // Choose nearer outer edge (if exactly centered, bias toward arena center X = 9.0)
        const goRight = Math.abs(unit.x - t.x) < 0.08 ? (t.x < 9.0) : (unit.x > t.x);
        const bypassX = goRight ? (t.maxX + unit.radius + 0.55) : (t.minX - unit.radius - 0.55);
        const bypassY = behindSouth ? (t.maxY + unit.radius + 0.35) : (t.minY - unit.radius - 0.35);
        return { x: Math.max(0.6, Math.min(17.4, bypassX)), y: bypassY };
      }
    }

    const needsCrossUp = unit.y < 15.0 && goal.y > 16.5;
    const needsCrossDown = unit.y > 17.0 && goal.y < 15.5;
    if (needsCrossUp || needsCrossDown) {
      const bridgeX = unit.x < 9.0 ? 3.5 : 14.5;
      const minBX = bridgeX - 0.95;
      const maxBX = bridgeX + 0.95;
      const targetBridgeX = Math.max(minBX, Math.min(maxBX, unit.x));
      const bankY = needsCrossUp ? 15.0 : 17.0;
      const distToBank = Math.abs(bankY - unit.y);
      if (distToBank <= 1.5) {
        if (unit.x < minBX || unit.x > maxBX) {
          const blendY = needsCrossUp ? Math.min(14.65, unit.y + 0.35) : Math.max(17.35, unit.y - 0.35);
          return { x: bridgeX, y: blendY };
        }
        return { x: targetBridgeX, y: needsCrossUp ? 17.6 : 14.4 };
      }
      return { x: bridgeX, y: needsCrossUp ? 14.8 : 17.2 };
    }

    if (unit.y >= 14.75 && unit.y <= 17.25) {
      const bridgeX = unit.x < 9.0 ? 3.5 : 14.5;
      const minBX = bridgeX - 1.0;
      const maxBX = bridgeX + 1.0;
      if (unit.x < minBX || unit.x > maxBX) {
        return { x: bridgeX, y: goal.y > unit.y ? unit.y + 0.6 : unit.y - 0.6 };
      }
    }
    return { x: goal.x, y: goal.y };
  }

  // Phase 6 Layer-2 Fix: Non-Zero Tangent Escape + 105% Full-Speed Sliding around Towers & Buildings
  function moveGroundUnitWithTowerSlide(u, dirX, dirY, speed, dt, goal) {
    let vx = dirX * speed;
    let vy = dirY * speed;
    let nextX = u.x + vx * dt;
    let nextY = u.y + vy * dt;
    let slidingObs = false;

    const obstacles = [...G.towers, ...G.buildings];
    for (const obs of obstacles) {
      if (!obs.alive) continue;
      const cx = Math.max(obs.minX, Math.min(obs.maxX, nextX));
      const cy = Math.max(obs.minY, Math.min(obs.maxY, nextY));
      const dx = nextX - cx;
      const dy = nextY - cy;
      const dist = Math.hypot(dx, dy);
      const padRadius = u.radius + 0.04;

      if (dist < padRadius) {
        slidingObs = true;
        let nx, ny;
        if (dist > 0.0001) {
          nx = dx / dist;
          ny = dy / dist;
        } else {
          const dL = Math.abs(nextX - obs.minX);
          const dR = Math.abs(obs.maxX - nextX);
          const dB = Math.abs(nextY - obs.minY);
          const dT = Math.abs(obs.maxY - nextY);
          const m = Math.min(dL, dR, dB, dT);
          if (m === dL) { nx = -1; ny = 0; }
          else if (m === dR) { nx = 1; ny = 0; }
          else if (m === dB) { nx = 0; ny = -1; }
          else { nx = 0; ny = 1; }
        }

        const push = padRadius - dist + 0.01;
        u.x += nx * push;
        u.y += ny * push;

        // Compute tangent vector; enforce Non-Zero Tangent Escape if |dot(dir, tangent)| < 0.25!
        let tx = -ny;
        let ty = nx;
        const proj = dirX * tx + dirY * ty;
        if (Math.abs(proj) < 0.25) {
          if (Math.abs(ny) >= Math.abs(nx)) {
            const sideDir = Math.abs(u.x - obs.x) < 0.05
              ? (obs.x < 9.0 ? 1 : -1)
              : (u.x >= obs.x ? 1 : -1);
            tx = sideDir; ty = 0;
          } else {
            tx = 0; ty = (goal && goal.y >= u.y) ? 1 : -1;
          }
        } else {
          if (proj < 0) { tx = -tx; ty = -ty; }
        }
        const tLen = Math.hypot(tx, ty) || 1;
        const slideSpeed = speed * 1.05;
        vx = (tx / tLen) * slideSpeed;
        vy = (ty / tLen) * slideSpeed;
        nextX = u.x + vx * dt;
        nextY = u.y + vy * dt;
      }
    }

    if (!slidingObs) {
      const onLeftBridge = nextX >= 2.25 && nextX <= 4.75;
      const onRightBridge = nextX >= 13.25 && nextX <= 15.75;
      if (!onLeftBridge && !onRightBridge && u.state !== 'JUMPING_RIVER') {
        const hitSouthBank = nextY > 15.0 - u.radius && u.y <= 15.05 && vy > 0;
        const hitNorthBank = nextY < 17.0 + u.radius && u.y >= 16.95 && vy < 0;
        if (hitSouthBank || hitNorthBank) {
          const bridgeX = u.x < 9.0 ? 3.5 : 14.5;
          const slideDirX = bridgeX >= u.x ? 1 : -1;
          vx = slideDirX * speed * 1.02;
          vy = 0;
          nextX = u.x + vx * dt;
          nextY = hitSouthBank ? (15.0 - u.radius) : (17.0 + u.radius);
        }
      }
    }

    u.x = nextX;
    u.y = nextY;
    u.facing = Math.atan2(vy, vx);
  }

  function onBuildingDestroyed(b) {
    spawnDeathEffect(b);
    if (b.deathBombDamage > 0) {
      G.deathBombs.push({
        team: b.team, x: b.x, y: b.y,
        timer: b.deathBombDelay, maxTimer: b.deathBombDelay,
        damage: b.deathBombDamage, radius: b.deathBombRadius
      });
    }
    if (b.deathSpawn) {
      if (b.deathSpawn.unitId === 'goblin_brawler') {
        spawnSingleUnit(b.team, 'goblin_brawler', b.deathSpawn.name, b.deathSpawn.stats, b.x, b.y, 0.3);
        G.floatTexts.push({ x: b.x, y: b.y + 1.2, text: '破籠而出！', color: '#B4F042', life: 0.9, maxLife: 0.9 });
      } else if (b.deathSpawn.unitId === 'spear_goblins') {
        spawnSingleUnit(b.team, 'spear_goblins', '哥布林投矛手', CARD_MAP['spear_goblins'].stats, b.x, b.y, 0.25);
      } else if (b.deathSpawn.unitId === 'skeletons') {
        const skSt = CARD_MAP['skeletons'].stats;
        const offs = [[-0.45, 0.35], [0.45, 0.35], [-0.45, -0.35], [0.45, -0.35]];
        for (let i = 0; i < (b.deathSpawn.count || 4); i++) {
          const [ox, oy] = offs[i % offs.length];
          spawnSingleUnit(b.team, 'skeletons', '骷髏兵', skSt, b.x + ox, b.y + oy, 0.2);
        }
      }
    }
  }

  function findBuildingTarget(b) {
    let best = null, bestD = Infinity;
    const minR = b.minRange || 0;
    const check = (cand) => {
      if (!isTargetValid(b, cand)) return;
      const d = edgeDist(b, cand);
      if (d <= b.range && d >= minR && d < bestD) {
        bestD = d; best = cand;
      }
    };
    for (const u of G.units) check(u);
    for (const ob of G.buildings) check(ob);
    for (const t of G.towers) check(t);
    return best;
  }

  function updateBuildings(dt) {
    for (const b of G.buildings) {
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
      if (b.recoilTimer > 0) b.recoilTimer = Math.max(0, b.recoilTimer - dt);
      updateHpLag(b, dt);
      if (!b.alive) continue;

      if (b.state === 'SPAWNING') {
        b.deployTimer -= dt;
        if (b.deployTimer <= 0) {
          b.state = b.cardId === 'goblin_hut' ? 'DORMANT' : 'ACTIVE';
        }
        continue;
      }

      // Natural Lifetime Decay
      b.remainingLife = Math.max(0, b.remainingLife - dt);
      b.hp -= (b.maxHp / b.lifetime) * dt;
      if (b.hp <= 0 || b.remainingLife <= 0) {
        b.hp = 0; b.alive = false; b.state = 'DEAD';
        onBuildingDestroyed(b);
        continue;
      }

      // Stunned pause (resets Inferno ramp-up)
      if (b.stunTimer > 0) {
        b.stunTimer = Math.max(0, b.stunTimer - dt);
        if (b.infernoBeam) b.infernoTime = 0;
        continue;
      }

      // 1. Passive Triggered Spawner: Goblin Hut
      if (b.cardId === 'goblin_hut') {
        let enemyInRange = false;
        for (const u of G.units) {
          if (u.alive && u.team !== b.team && Math.hypot(u.x - b.x, u.y - b.y) <= b.triggerRange) {
            enemyInRange = true; break;
          }
        }
        if (enemyInRange) {
          if (b.state === 'DORMANT') { b.state = 'ACTIVE'; b.spawnTimer = b.firstSpawnDelay; }
          b.spawnTimer -= dt;
          if (b.spawnTimer <= 0) {
            b.spawnTimer = b.spawnSpeed;
            const doorY = b.team === 'BLUE' ? b.maxY + 0.45 : b.minY - 0.45;
            spawnSingleUnit(b.team, 'spear_goblins', '哥布林投矛手', CARD_MAP['spear_goblins'].stats, b.x, doorY, 0.25);
            spawnBurst(b.x, doorY, '#B4F042', 5, 0.22);
          }
        } else {
          b.state = 'DORMANT'; b.spawnTimer = b.firstSpawnDelay;
        }
        continue;
      }

      // 2. Continuous Spawner: Tombstone (2 Skeletons every 4.0s)
      if (b.cardId === 'tombstone') {
        b.spawnTimer -= dt;
        if (b.spawnTimer <= 0) {
          b.spawnTimer = b.spawnSpeed;
          const doorY = b.team === 'BLUE' ? b.maxY + 0.4 : b.minY - 0.4;
          const skSt = CARD_MAP['skeletons'].stats;
          spawnSingleUnit(b.team, 'skeletons', '骷髏兵', skSt, b.x - 0.35, doorY, 0.2);
          spawnSingleUnit(b.team, 'skeletons', '骷髏兵', skSt, b.x + 0.35, doorY, 0.2);
        }
        continue;
      }

      // 3. Offensive Buildings: Cannon, Bomb Tower, Inferno Tower (3-stage beam), Mortar (blind spot)
      if (b.range > 0 && b.targetFilter !== 'NONE') {
        let tgt = findEntityById(b.targetId);
        if (!tgt || !isTargetValid(b, tgt) || edgeDist(b, tgt) > b.range || edgeDist(b, tgt) < (b.minRange || 0)) {
          tgt = findBuildingTarget(b);
          b.targetId = tgt ? tgt.id : null;
          if (b.infernoBeam) b.infernoTime = 0;
          // Preserve remaining hitSpeed cooldown when switching targets (never machine-gun!)
          if (tgt) b.attackTimer = Math.max(b.attackTimer, b.firstHitDelay);
        }

        if (tgt) {
          b.aimAngle = Math.atan2(tgt.y - b.y, tgt.x - b.x);
          if (b.infernoBeam) {
            b.infernoTime += dt;
            b.attackTimer -= dt;
            if (b.attackTimer <= 1e-6) {
              b.attackTimer += b.hitSpeed;
              const dmg = b.infernoTime >= 4.0 ? b.maxDamage : (b.infernoTime >= 2.0 ? b.midDamage : b.damage);
              applyDamage(tgt, dmg);
            }
          } else {
            b.attackTimer -= dt;
            if (b.attackTimer <= 1e-6) {
              b.attackTimer += b.hitSpeed;
              b.recoilTimer = 0.24;
              if (b.cardId === 'cannon' || b.cardId === 'mortar') {
                const mx = b.x + Math.cos(b.aimAngle || 0) * 0.72;
                const my = b.y + Math.sin(b.aimAngle || 0) * 0.72;
                spawnBurst(mx, my, '#F1F5F9', 6, 0.26);
              }
              const dist = Math.hypot(tgt.x - b.x, tgt.y - b.y);
              const pKind = b.cardId === 'mortar' ? 'MORTAR_SHELL' : (b.cardId === 'bomb_tower' ? 'BOMB' : 'CANNONBALL');
              G.projectiles.push({
                id: nextEntityId++, team: b.team, kind: pKind,
                sx: b.x, sy: b.y + 0.5, x: b.x, y: b.y + 0.5, prevX: b.x, prevY: b.y + 0.5,
                targetId: b.splashRadius > 0 ? null : tgt.id,
                tx: tgt.x, ty: tgt.y,
                damage: b.damage, splashRadius: b.splashRadius || 0, targetFilter: b.targetFilter,
                t: 0, prevT: 0,
                duration: Math.max(0.14, dist / b.projectileSpeed),
                arcHeight: pKind === 'MORTAR_SHELL' ? 5.2 : (pKind === 'BOMB' ? 2.2 : 1.0),
                trail: []
              });
              SFX.playMusket();
            }
          }
        } else {
          if (b.infernoBeam) b.infernoTime = 0;
          b.attackTimer = Math.max(0, b.attackTimer - dt);
        }
      }
    }

    // Update Death Bombs (Bomb Tower, Balloon, Mega P.E.K.K.A Overload!)
    for (let i = G.deathBombs.length - 1; i >= 0; i--) {
      const db = G.deathBombs[i];
      db.timer -= dt;
      if (db.timer <= 0) {
        SFX.playFireballBoom();
        if (db.isOverload) G.screenShake = Math.max(G.screenShake, 0.12);
        spawnBurst(db.x, db.y, db.isOverload ? '#E879F9' : '#FF7B00', db.isOverload ? 26 : 18, 0.48);
        G.particles.push({ ring: true, x: db.x, y: db.y, radius: db.radius, color: db.isOverload ? '#D946EF' : '#FF6A00', life: 0.34, maxLife: 0.34 });
        applySplashDamage(db.team, db.x, db.y, db.radius, db.damage, db.targetFilter || 'GROUND_ONLY', db.crownDamage || null);
        G.deathBombs.splice(i, 1);
      }
    }

    // Update Electro Spirit Chain Lightning Jumps (0.1s per jump, up to 9 targets)
    for (let i = G.chainLightnings.length - 1; i >= 0; i--) {
      const cl = G.chainLightnings[i];
      cl.timer -= dt;
      if (cl.timer <= 0) {
        cl.timer = 0.1;
        let nextTgt = null, bestD = Infinity;
        const scan = (cand) => {
          if (!cand.alive || cand.team === cl.team || cl.hitIds.has(cand.id)) return;
          const d = Math.hypot(cand.x - cl.x, cand.y - cl.y);
          if (d <= cl.chainRange && d < bestD) { bestD = d; nextTgt = cand; }
        };
        for (const u of G.units) scan(u);
        for (const b of G.buildings) scan(b);
        for (const t of G.towers) scan(t);

        if (nextTgt && cl.jumpsLeft > 0) {
          cl.hitIds.add(nextTgt.id);
          cl.jumpsLeft--;
          G.lightningBolts.push({ sx: cl.x, sy: cl.y, tx: nextTgt.x, ty: nextTgt.y, life: 0.18, maxLife: 0.18 });
          applyDamage(nextTgt, cl.damage);
          applyStun(nextTgt, cl.stunDuration);
          cl.x = nextTgt.x; cl.y = nextTgt.y;
        } else {
          G.chainLightnings.splice(i, 1);
        }
      }
    }
  }

  function applyDamage(target, amount) {
    if (!target || !target.alive || amount <= 0) return;

    // Independent Shield Mechanic (Guards, Royal Recruits, Dark Prince):
    // Absorbs full single-hit overflow without spilling ANY excess damage to base HP!
    if (target.shieldHp && target.shieldHp > 0) {
      target.shieldHp -= amount;
      target.hpLagTimer = 0.22;
      target.hitFlash = 0.10;
      if (target.shieldHp <= 0) {
        target.shieldHp = 0;
        target.displayShieldHp = 0;
        spawnBurst(target.x, target.y, '#CBD5E1', 9, 0.30);
        G.particles.push({ ring: true, x: target.x, y: target.y, radius: 0.72, color: '#E2E8F0', life: 0.22, maxLife: 0.22 });
      } else if (Math.random() < 0.75) {
        spawnBurst(target.x, target.y, '#E2E8F0', 3, 0.16);
      }
      return;
    }

    target.hp -= amount;
    target.hpLagTimer = 0.22; // Brief white trailing bar lag
    target.hitFlash = 0.09;
    if (!target.isTower && Math.random() < 0.75) {
      spawnBurst(target.x, target.y, '#FFF8D6', 3, 0.16);
    }

    if (target.isTower && target.kind === 'KING' && target.state === 'DORMANT') {
      activateKingTower(target.team);
    }

    if (target.hp <= 0) {
      target.hp = 0;
      target.alive = false;
      target.state = 'DEAD';
      if (target.isBuilding) {
        onBuildingDestroyed(target);
      } else if (target.isTower) {
        onTowerDestroyed(target);
      } else {
        spawnDeathEffect(target);
        if (target.deathBombDamage > 0) {
          G.deathBombs.push({
            team: target.team, x: target.x, y: target.y,
            timer: target.deathBombDelay || 3.0, maxTimer: target.deathBombDelay || 3.0,
            damage: target.deathBombDamage,
            crownDamage: target.deathBombCrownDamage || null,
            radius: target.deathBombRadius || 2.8,
            targetFilter: target.deathBombAirAndGround ? 'AIR_AND_GROUND' : 'GROUND_ONLY',
            isOverload: target.cardId === 'mega_pekka'
          });
        }
        if (target.deathSpawn && target.deathSpawn.unitId === 'barbarians') {
          const bSt = CARD_MAP['barbarians'].stats;
          spawnSingleUnit(target.team, 'barbarians', '野蠻人', bSt, target.x - 0.4, target.y, 0.25);
          spawnSingleUnit(target.team, 'barbarians', '野蠻人', bSt, target.x + 0.4, target.y, 0.25);
          spawnBurst(target.x, target.y, '#D9A066', 12, 0.45);
        }
      }
    }
  }

  function activateKingTower(team) {
    const king = getTower(team, 'KING');
    if (king && king.alive && king.state === 'DORMANT') {
      king.state = 'ACTIVATING';
      king.activateTimer = 1.0;
      G.floatTexts.push({
        x: king.x, y: king.y + 1.8, text: '國王覺醒！',
        color: '#FFE066', life: 1.1, maxLife: 1.1
      });
    }
  }

  // Strictly ONLY the 4 standard events on Princess Tower destruction (never spawns any unit!)
  function onTowerDestroyed(tower) {
    SFX.playTowerFall();
    G.screenShake = 0.28;
    spawnTowerExplosion(tower);

    const attackerTeam = tower.team === 'BLUE' ? 'RED' : 'BLUE';

    if (tower.kind === 'KING') {
      for (const t of G.towers) {
        if (t.team === tower.team && t.alive) {
          t.alive = false;
          t.hp = 0;
          t.state = 'DEAD';
          spawnTowerExplosion(t);
        }
      }
      G.players[attackerTeam].crowns = 3;
      triggerCrownFlyEffect(tower, attackerTeam);
      endMatch(attackerTeam);
      return;
    }

    // Standard 4 events for Princess Tower destruction:
    // (1) Attacker Crown +1 & crown fly-in VFX
    G.players[attackerTeam].crowns = Math.min(3, G.players[attackerTeam].crowns + 1);
    triggerCrownFlyEffect(tower, attackerTeam);
    // (2) Explosion & rubble (already marked alive=false, rubble drawn automatically)
    // (3) Activate dormant enemy King Tower immediately
    activateKingTower(tower.team);
    // (4) Unlock enemy side Pocket (automatically active in isTileValidForDeploy)
    G.floatTexts.push({
      x: tower.x, y: tower.y + 1.2,
      text: attackerTeam === 'BLUE' ? '破塔！解鎖口袋位' : '防禦塔淪陷！',
      color: '#FFE066', life: 1.5, maxLife: 1.5
    });

    if (G.phase === 3) {
      endMatch(attackerTeam);
    }
  }

  let crownBannerTimeout = null;
  function showCrownScoreBanner(attackerTeam, crownsCount) {
    const banner = document.getElementById('crown-banner');
    const title = document.getElementById('cb-title');
    const slots = document.getElementById('cb-slots').children;
    title.textContent = attackerTeam === 'BLUE' ? '我方' : '對手';
    const fillCls = attackerTeam === 'BLUE' ? 'filled-blue' : 'filled-red';
    for (let i = 0; i < 3; i++) {
      const s = slots[i];
      s.className = 'cb-slot';
      s.textContent = '';
      if (i < crownsCount) {
        s.classList.add(fillCls);
        s.textContent = '👑';
        if (i === crownsCount - 1) s.classList.add('newly-earned');
      }
    }
    banner.classList.add('show');
    clearTimeout(crownBannerTimeout);
    crownBannerTimeout = setTimeout(() => banner.classList.remove('show'), 2000);
  }

  function triggerCrownFlyEffect(tower, attackerTeam) {
    G.flyingCrowns.push({
      sx: tower.x,
      sy: tower.y,
      tx: 17.1,
      ty: attackerTeam === 'BLUE' ? 14.5 : 17.5,
      t: 0,
      duration: 0.72,
      team: attackerTeam
    });
    showCrownScoreBanner(attackerTeam, G.players[attackerTeam].crowns);
    const pill = document.getElementById(attackerTeam === 'BLUE' ? 'blue-crown-pill' : 'red-crown-pill');
    if (pill) {
      pill.classList.remove('pop');
      void pill.offsetWidth;
      pill.classList.add('pop');
      setTimeout(() => pill.classList.remove('pop'), 320);
    }
  }

  function updateHpLag(entity, dt) {
    if (entity.hpLagTimer > 0) {
      entity.hpLagTimer -= dt;
    } else {
      if (entity.displayHp > entity.hp) {
        const rate = Math.max(entity.maxHp * 0.75, (entity.displayHp - entity.hp) * 6.5);
        entity.displayHp = Math.max(entity.hp, entity.displayHp - rate * dt);
      } else {
        entity.displayHp = entity.hp;
      }
      if (entity.maxShieldHp > 0) {
        if (entity.displayShieldHp > entity.shieldHp) {
          const sRate = Math.max(entity.maxShieldHp * 0.85, (entity.displayShieldHp - entity.shieldHp) * 6.5);
          entity.displayShieldHp = Math.max(entity.shieldHp, entity.displayShieldHp - sRate * dt);
        } else {
          entity.displayShieldHp = entity.shieldHp;
        }
      }
    }
  }

  function updateTowers(dt) {
    for (const t of G.towers) {
      if (t.hitFlash > 0) t.hitFlash = Math.max(0, t.hitFlash - dt);
      if (t.recoilAnim > 0) t.recoilAnim = Math.max(0, t.recoilAnim - dt);
      updateHpLag(t, dt);
      if (!t.alive) continue;

      if (t.state === 'DORMANT') continue;
      if (t.state === 'ACTIVATING') {
        t.activateTimer -= dt;
        if (t.activateTimer <= 0) {
          t.state = 'ACTIVE';
          t.attackTimer = t.firstHitDelay;
        }
        continue;
      }

      let target = findEntityById(t.targetId);
      if (!target || edgeDist(t, target) > t.range) {
        target = findNearestValidTarget(t, t.range, true);
        t.targetId = target ? target.id : null;
        // Preserve remaining hitSpeed cooldown on target switch (0.8s Princess / 1.0s King)
        if (target) t.attackTimer = Math.max(t.attackTimer, t.firstHitDelay);
      }

      if (target) {
        t.aimAngle = Math.atan2(target.y - t.y, target.x - t.x);
        t.attackTimer -= dt;
        if (t.attackTimer <= 1e-6) {
          t.attackTimer += t.hitSpeed;
          t.recoilAnim = Math.min(0.2, t.hitSpeed * 0.25);
          const dist = Math.hypot(target.x - t.x, target.y - t.y);
          G.projectiles.push({
            id: nextEntityId++,
            team: t.team,
            kind: t.kind === 'KING' ? 'CANNONBALL' : 'ARROW',
            sx: t.x, sy: t.y + 0.65,
            x: t.x, y: t.y + 0.65,
            prevX: t.x, prevY: t.y + 0.65,
            targetId: target.id,
            tx: target.x, ty: target.y,
            damage: t.damage,
            t: 0,
            prevT: 0,
            duration: Math.max(0.08, dist / t.projectileSpeed),
            arcHeight: t.kind === 'KING' ? 1.5 : 0.85,
            trail: []
          });
          SFX.playArrow();
        }
      } else {
        t.attackTimer = Math.max(0, t.attackTimer - dt);
      }
    }
  }

  function updateUnits(dt) {
    for (const u of G.units) {
      if (u.hitFlash > 0) u.hitFlash = Math.max(0, u.hitFlash - dt);
      if (u.swingTimer > 0) u.swingTimer = Math.max(0, u.swingTimer - dt);
      if (u.muzzleFlash > 0) u.muzzleFlash = Math.max(0, u.muzzleFlash - dt);
      if (u.summonAnim > 0) u.summonAnim = Math.max(0, u.summonAnim - dt);
      updateHpLag(u, dt);
      if (!u.alive) continue;

      if (u.state === 'SPAWNING') {
        u.deployTimer -= dt;
        if (u.deployTimer <= 0) u.state = 'MOVING';
        continue;
      }

      // Stunned pause (0.5s from Zap / Electro Spirit)
      if (u.stunTimer > 0) {
        u.stunTimer = Math.max(0, u.stunTimer - dt);
        continue;
      }

      // Periodic Summoner Mechanic (Witch: summons 4 Skeletons around her every 7.0s!)
      if (u.summonUnitId && CARD_MAP[u.summonUnitId]) {
        u.summonTimer -= dt;
        if (u.summonTimer <= 0) {
          u.summonTimer = u.summonInterval || 7.0;
          u.summonAnim = 0.48;
          const skCard = CARD_MAP[u.summonUnitId];
          const flipY = u.team === 'RED' ? -1 : 1;
          const ringOffs = [[-0.62, 0.15], [0.62, 0.15], [-0.32, 0.62 * flipY], [0.32, -0.52 * flipY]];
          for (let k = 0; k < (u.summonCount || 4); k++) {
            const [ox, oy] = ringOffs[k % ringOffs.length];
            const sx = Math.max(0.5, Math.min(17.5, u.x + ox));
            let sy = Math.max(0.5, Math.min(31.5, u.y + oy));
            if (sy > 14.7 && sy < 17.3) sy = u.y < 16 ? 14.5 : 17.5;
            spawnSingleUnit(u.team, skCard.cardId, skCard.name, skCard.stats, sx, sy, 0.25);
          }
          spawnBurst(u.x, u.y, '#D946EF', 10, 0.34);
          G.particles.push({ ring: true, x: u.x, y: u.y, radius: 1.15, color: '#E879F9', life: 0.28, maxLife: 0.28 });
        }
      }

      // Suicide Spirit Parabolic Leap (untargetable jump onto enemy!)
      if (u.state === 'LEAPING') {
        u.leapT += dt;
        const p = Math.min(1, u.leapT / u.leapDur);
        const tgt = findEntityById(u.leapTargetId);
        if (tgt) { u.leapTX = tgt.x; u.leapTY = tgt.y; }
        u.x = lerp(u.leapSX, u.leapTX, p);
        u.y = lerp(u.leapSY, u.leapTY, p);
        if (p >= 1) {
          u.alive = false; u.hp = 0; u.state = 'DEAD'; spawnDeathEffect(u);
          if (u.cardId === 'fire_spirit') {
            SFX.playFireballBoom();
            spawnBurst(u.x, u.y, '#FF7B00', 14, 0.36);
            G.particles.push({ ring: true, x: u.x, y: u.y, radius: u.splashRadius, color: '#FF7700', life: 0.28, maxLife: 0.28 });
            applySplashDamage(u.team, u.x, u.y, u.splashRadius, u.damage, 'AIR_AND_GROUND');
          } else if (u.cardId === 'electro_spirit') {
            SFX.playSword(true);
            spawnBurst(u.x, u.y, '#7DF9FF', 10, 0.28);
            const firstTgt = findEntityById(u.leapTargetId);
            const hitIds = new Set();
            if (firstTgt && firstTgt.alive) {
              hitIds.add(firstTgt.id);
              G.lightningBolts.push({ sx: u.x, sy: u.y + 0.8, tx: firstTgt.x, ty: firstTgt.y, life: 0.2, maxLife: 0.2 });
              applyDamage(firstTgt, u.damage);
              applyStun(firstTgt, u.stunDuration);
            }
            G.chainLightnings.push({
              team: u.team, x: u.x, y: u.y, damage: u.damage,
              stunDuration: u.stunDuration, chainRange: u.chainRange,
              jumpsLeft: u.chainMax - hitIds.size, hitIds, timer: 0.1
            });
          }
        }
        continue;
      }

      // Mega Knight Jump Charge (0.8s crouch) -> Parabolic Jump Slam (0.5s airborne, 537 AOE, 1.7s post-landing CD!)
      if (u.state === 'MK_CHARGING') {
        const tgt = findEntityById(u.mkTargetId);
        if (!tgt || !isTargetValid(u, tgt)) {
          u.state = 'MOVING';
          u.mkChargeTimer = 0;
          u.mkTargetId = null;
        } else {
          u.facing = Math.atan2(tgt.y - u.y, tgt.x - u.x);
          u.mkChargeTimer -= dt;
          if (u.mkChargeTimer <= 1e-6) {
            u.state = 'MK_JUMPING';
            u.mkJumpT = 0;
            u.mkJumpDur = u.jumpDuration || 0.5;
            u.mkSX = u.x; u.mkSY = u.y;
            u.mkTX = tgt.x; u.mkTY = tgt.y;
            spawnBurst(u.x, u.y, '#F8FAFC', 9, 0.30);
          }
          continue;
        }
      }
      if (u.state === 'MK_JUMPING') {
        u.mkJumpT += dt;
        const p = Math.min(1, u.mkJumpT / (u.mkJumpDur || 0.5));
        const tgt = findEntityById(u.mkTargetId);
        if (tgt && tgt.alive) { u.mkTX = tgt.x; u.mkTY = tgt.y; }
        u.x = lerp(u.mkSX, u.mkTX, p);
        u.y = lerp(u.mkSY, u.mkTY, p);
        u.facing = Math.atan2(u.mkTY - u.mkSY, u.mkTX - u.mkSX);
        if (p >= 1) {
          SFX.playFireballBoom();
          G.screenShake = Math.max(G.screenShake, 0.10);
          spawnBurst(u.x, u.y, '#D6C4A0', 18, 0.42);
          G.particles.push({ ring: true, x: u.x, y: u.y, radius: u.jumpRadius || 2.5, color: '#FDE68A', life: 0.34, maxLife: 0.34 });
          applySplashDamage(u.team, u.x, u.y, u.jumpRadius || 2.5, u.jumpDamage, 'GROUND_ONLY', null, 1.2, 0.22);
          u.state = 'MOVING';
          u.mkTargetId = null;
          u.attackTimer = u.hitSpeed; // Full 1.7s post-landing cooldown!
          pushOutOfAABB(u, false);
        }
        continue;
      }

      // Hog Rider RIVER_JUMP parabolic leap directly across river!
      if (u.state === 'JUMPING_RIVER') {
        u.jumpTimer += dt;
        const p = Math.min(1, u.jumpTimer / u.jumpDur);
        u.x = lerp(u.jumpSX, u.jumpTX, p);
        u.y = lerp(u.jumpSY, u.jumpTY, p);
        if (p >= 1) u.state = 'MOVING';
        continue;
      }

      // Eased easeOutQuad Knockback displacement (immediately interrupts Prince / Dark Prince / Ram charge!)
      if (u.state === 'KNOCKBACK') {
        if (u.charging) { u.charging = false; u.chargeDist = 0; }
        u.kbElapsed += dt;
        const p = Math.min(1, u.kbElapsed / u.kbDuration);
        const eased = easeOutQuad(p);
        u.x = lerp(u.kbStartX, u.kbEndX, eased);
        u.y = lerp(u.kbStartY, u.kbEndY, eased);
        if (p >= 1) {
          u.state = 'MOVING';
          u.targetId = null; // Force Retarget
          u.attackTimer = u.firstHitDelay;
        }
        continue;
      }

      let target = findEntityById(u.targetId);
      if (target && !isTargetValid(u, target)) target = null;

      if (u.state === 'ATTACKING') {
        if (!target) {
          u.state = 'MOVING';
          u.targetId = null;
          // Keep remaining cooldown ticking down naturally instead of resetting to firstHitDelay!
          u.attackTimer = Math.max(0, u.attackTimer - dt);
        } else {
          const d = edgeDist(u, target);
          if (d > u.range + 0.15) {
            u.state = 'CHASING';
            u.attackTimer = Math.max(0, u.attackTimer - dt);
          } else {
            u.facing = Math.atan2(target.y - u.y, target.x - u.x);
            u.attackTimer -= dt;
            if (u.attackTimer <= 1e-6) {
              performUnitAttack(u, target);
              u.attackTimer += u.hitSpeed;
            }
            continue;
          }
        }
      } else {
        // Cooldown naturally recovers while moving/chasing so idle units still get fast firstHitDelay!
        u.attackTimer = Math.max(0, u.attackTimer - dt);
      }

      const seen = findNearestValidTarget(u, u.sightRange, false);
      if (seen) {
        if (!target || u.state !== 'ATTACKING') {
          target = seen;
          u.targetId = target.id;
          u.state = 'CHASING';
        }
      } else if (u.state === 'CHASING') {
        if (!target || Math.hypot(target.x - u.x, target.y - u.y) > u.sightRange + 1.5) {
          target = null;
          u.targetId = null;
          u.state = 'MOVING';
        }
      }

      const goal = target || getDefaultLaneTower(u);
      if (!goal) continue;

      if (isTargetValid(u, goal) && edgeDist(u, goal) <= u.range) {
        u.targetId = goal.id;
        u.state = 'ATTACKING';
        u.attackTimer = u.charging ? 0.04 : Math.max(u.attackTimer, u.firstHitDelay);
        u.facing = Math.atan2(goal.y - u.y, goal.x - u.x);
        continue;
      }

      // Mega Knight Jump Trigger (3.5 - 5.0 tiles to ground target!)
      if (u.jumpDamage > 0 && isTargetValid(u, goal) && (!goal.movementLayer || goal.movementLayer !== 'AIR')) {
        const jDist = edgeDist(u, goal);
        if (jDist >= u.jumpMinRange && jDist <= u.jumpMaxRange) {
          u.state = 'MK_CHARGING';
          u.mkChargeTimer = u.jumpChargeTime || 0.8;
          u.mkTargetId = goal.id;
          u.facing = Math.atan2(goal.y - u.y, goal.x - u.x);
          continue;
        }
      }

      // Hog Rider RIVER_JUMP trigger when approaching river facing across
      if (u.movementLayer === 'RIVER_JUMP') {
        const wantUp = u.y >= 13.8 && u.y <= 15.1 && goal.y > 16.8;
        const wantDown = u.y >= 16.9 && u.y <= 18.2 && goal.y < 15.2;
        if (wantUp || wantDown) {
          u.state = 'JUMPING_RIVER';
          G.particles.push({ ring: true, x: u.x, y: u.y, radius: 1.05, color: 'rgba(241,245,249,0.9)', life: 0.34, maxLife: 0.34 });
          spawnBurst(u.x, u.y, '#F8FAFC', 8, 0.32);
          u.jumpTimer = 0;
          u.jumpSX = u.x; u.jumpSY = u.y;
          u.jumpTX = u.x; u.jumpTY = wantUp ? 17.45 : 14.55;
          spawnBurst(u.x, u.y, '#E2E8F0', 6, 0.25);
          continue;
        }
      }

      const wp = u.movementLayer === 'RIVER_JUMP' ? { x: goal.x, y: goal.y } : getMoveWaypoint(u, goal);
      const dx = wp.x - u.x;
      const dy = wp.y - u.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.01) {
        const dirX = dx / dist;
        const dirY = dy / dist;
        const effSpeed = u.charging ? u.chargeSpeed : u.moveSpeed;
        if (u.chargeDistNeeded > 0 && !u.charging) {
          u.chargeDist += effSpeed * dt;
          if (u.chargeDist >= u.chargeDistNeeded) u.charging = true;
        }
        if (u.movementLayer === 'GROUND' || u.movementLayer === 'RIVER_JUMP') {
          moveGroundUnitWithTowerSlide(u, dirX, dirY, effSpeed, dt, goal);
        } else {
          const step = Math.min(dist, effSpeed * dt);
          u.x += dirX * step;
          u.y += dirY * step;
          u.facing = Math.atan2(dy, dx);
        }
        // Step frequency scales naturally with moveSpeed
        u.walkPhase += dt * (u.moveSpeed * 5.6);
        // Phase 7.1 Stuck Watchdog: if MOVING ground unit moves < 0.15 tiles in 0.5s, escape laterally!
        if (u.state === 'MOVING' && u.movementLayer !== 'AIR') {
          u.stuckTimer += dt;
          if (u.stuckTimer >= 0.5) {
            const movedDist = Math.hypot(u.x - u.stuckRefX, u.y - u.stuckRefY);
            if (movedDist < 0.15) {
              const escapeDir = u.x < 9.0 ? 1 : -1;
              u.x = Math.max(u.radius, Math.min(18 - u.radius, u.x + escapeDir * 0.45));
              pushOutOfAABB(u, false);
            }
            u.stuckTimer = 0;
            u.stuckRefX = u.x;
            u.stuckRefY = u.y;
          }
        } else {
          u.stuckTimer = 0;
          u.stuckRefX = u.x;
          u.stuckRefY = u.y;
        }
        if (u.cardId === 'giant' && Math.random() < 0.16) {
          G.particles.push({
            x: u.x + (Math.random() - 0.5) * 0.5, y: u.y - 0.3,
            vx: (Math.random() - 0.5) * 0.4, vy: -0.2,
            size: 0.22, color: 'rgba(220, 210, 185, 0.65)', life: 0.32, maxLife: 0.32
          });
        }
      }
    }
  }

  function performUnitAttack(u, target) {
    // 1. Suicide Leap Spirits (Fire Spirit / Electro Spirit)
    if (u.suicideLeap) {
      u.state = 'LEAPING';
      u.leapTargetId = target.id;
      u.leapT = 0; u.leapSX = u.x; u.leapSY = u.y;
      u.leapTX = target.x; u.leapTY = target.y;
      return;
    }

    // 2. Battle Ram impact (Charge 573 or Normal 286, then breaks into 2 Barbarians!)
    if (u.cardId === 'battle_ram') {
      const hitDmg = u.charging ? u.chargeDamage : u.damage;
      applyDamage(target, hitDmg);
      SFX.playTowerFall();
      u.hp = 0; u.alive = false; u.state = 'DEAD';
      const bSt = CARD_MAP['barbarians'].stats;
      spawnSingleUnit(u.team, 'barbarians', '野蠻人', bSt, u.x - 0.4, u.y, 0.25);
      spawnSingleUnit(u.team, 'barbarians', '野蠻人', bSt, u.x + 0.4, u.y, 0.25);
      spawnBurst(u.x, u.y, '#D9A066', 14, 0.45);
      return;
    }

    // Pure visual swing duration scaled cleanly to hitSpeed (NEVER blocks attack cooldown!)
    const baseSwing = u.cardId === 'pekka' ? 0.42 : (u.cardId === 'mini_pekka' ? 0.36 : 0.30);
    u.swingDuration = Math.min(baseSwing, Math.max(0.18, (u.hitSpeed || 1.0) * 0.42));
    u.swingTimer = u.swingDuration;

    // 3. Valkyrie 360° Whirlwind Axe Slash (2.4-tile full circle ground AoE!)
    if (u.whirlwindRadius > 0) {
      SFX.playSword(true);
      G.particles.push({ ring: true, x: u.x, y: u.y, radius: u.whirlwindRadius, color: '#FFA500', life: 0.26, maxLife: 0.26 });
      applySplashDamage(u.team, u.x, u.y, u.whirlwindRadius, u.damage, 'GROUND_ONLY');
      return;
    }

    // 3B. Three Musketeers Bayonet Close-Quarters Strike (314 melee damage when ground enemy <= 1.6 tiles!)
    if (u.meleeDamage > 0 && target.movementLayer !== 'AIR' && edgeDist(u, target) <= (u.meleeRange || 1.6)) {
      applyDamage(target, u.meleeDamage);
      SFX.playSword(false);
      spawnBurst(target.x, target.y, '#FFF4C2', 7, 0.22);
      G.slashArcs.push({ x: u.x, y: u.y, angle: u.facing, radius: u.radius + 0.9, color: '#FFFFFF', life: 0.20, maxLife: 0.20 });
      return;
    }

    // 4. Ranged Projectiles (Single or Splash)
    if (u.projectileSpeed > 0) {
      const dist = Math.hypot(target.x - u.x, target.y - u.y);
      let pKind = 'ARROW';
      if (u.cardId === 'musketeer' || u.cardId === 'three_musketeers' || u.cardId === 'flying_machine') {
        pKind = 'BULLET';
        u.muzzleFlash = 0.14;
        SFX.playMusket();
      } else if (u.cardId === 'royal_giant') {
        pKind = 'CANNONBALL';
        u.muzzleFlash = 0.18;
        SFX.playMusket();
      } else if (u.cardId === 'bomber') {
        pKind = 'BOMB'; SFX.playArrow();
      } else if (u.cardId === 'wizard' || u.cardId === 'skeleton_dragons' || u.cardId === 'baby_dragon') {
        pKind = 'FIRE_ORB'; SFX.playArrow();
      } else if (u.cardId === 'witch') {
        pKind = 'DARK_ORB'; SFX.playArrow();
      } else if (u.cardId === 'minion_giant') {
        pKind = 'VENOM_ORB'; SFX.playArrow();
      } else if (u.cardId === 'minions') {
        pKind = 'DARK_ORB'; SFX.playArrow();
      } else {
        SFX.playArrow();
      }
      G.projectiles.push({
        id: nextEntityId++, team: u.team, kind: pKind,
        sx: u.x, sy: u.y, x: u.x, y: u.y, prevX: u.x, prevY: u.y,
        targetId: u.splashRadius > 0 ? null : target.id,
        tx: target.x, ty: target.y,
        damage: u.damage, splashRadius: u.splashRadius || 0, targetFilter: u.targetFilter,
        t: 0, prevT: 0,
        duration: Math.max(0.06, dist / u.projectileSpeed),
        arcHeight: pKind === 'BOMB' ? 1.8 : ((pKind === 'BULLET' || pKind === 'CANNONBALL') ? 0.16 : 0.72),
        trail: []
      });
    } else {
      const wasCharging = Boolean(u.charging);
      if (wasCharging) { u.charging = false; u.chargeDist = 0; }
      const hitDmg = (wasCharging && u.chargeDamage > 0) ? u.chargeDamage : u.damage;

      if (u.cardId === 'balloon') {
        applyDamage(target, hitDmg);
        SFX.playFireballBoom();
        G.screenShake = Math.max(G.screenShake, 0.10);
        spawnBurst(target.x, target.y, '#FF7B00', 14, 0.34);
        G.particles.push({ ring: true, x: target.x, y: target.y, radius: 1.45, color: '#FF8800', life: 0.24, maxLife: 0.24 });
        return;
      }

      if (u.meleeSplashRadius > 0) {
        // Dark Prince & Mega Knight frontal/cleave ground splash!
        if (u.cardId === 'mega_knight') u.mkAltHand = 1 - (u.mkAltHand || 0);
        const cx = (wasCharging && u.cardId === 'dark_prince') ? u.x : target.x;
        const cy = (wasCharging && u.cardId === 'dark_prince') ? u.y : target.y;
        SFX.playSword(true);
        applySplashDamage(u.team, cx, cy, u.meleeSplashRadius, hitDmg, 'GROUND_ONLY', null, wasCharging ? 0.85 : 0, 0.20);
        spawnBurst(cx, cy, u.cardId === 'mega_knight' ? '#FDBA74' : (wasCharging ? '#FDE047' : '#CBD5E1'), 12, 0.28);
        G.particles.push({ ring: true, x: cx, y: cy, radius: u.meleeSplashRadius, color: u.cardId === 'mega_knight' ? '#FB923C' : (wasCharging ? '#FACC15' : '#94A3B8'), life: 0.24, maxLife: 0.24 });
        G.slashArcs.push({ x: u.x, y: u.y, angle: u.facing, radius: u.radius + 1.05, color: u.cardId === 'mega_knight' ? '#FDBA74' : '#E2E8F0', life: 0.22, maxLife: 0.22 });
        return;
      }

      applyDamage(target, hitDmg);
      const isHeavy = u.cardId === 'mega_pekka' || u.cardId === 'pekka' || u.cardId === 'mini_pekka' || u.cardId === 'hog_rider' || (u.cardId === 'prince' && wasCharging);
      SFX.playSword(isHeavy);
      // Screen Shake Rule: ONLY Mega P.E.K.K.A (restrained weighty shake) — normal P.E.K.K.A does NOT shake!
      if (u.cardId === 'mega_pekka') {
        G.screenShake = Math.max(G.screenShake, 0.065);
      }
      const burstCol = u.cardId === 'mega_pekka' ? '#E879F9' : (u.cardId === 'pekka' ? '#F472B6' : (u.cardId === 'prince' ? '#FEF08A' : (isHeavy ? '#7CF7FF' : '#FFF4C2')));
      spawnBurst(target.x, target.y, burstCol, u.cardId === 'mega_pekka' ? 16 : (isHeavy ? 12 : 6), 0.26);
      if (u.cardId === 'knight' || u.cardId === 'mini_pekka' || u.cardId === 'pekka' || u.cardId === 'mega_pekka' || u.cardId === 'prince') {
        G.slashArcs.push({
          x: u.x, y: u.y, angle: u.facing,
          radius: u.radius + (u.cardId === 'mega_pekka' ? 1.35 : (u.cardId === 'pekka' ? 1.15 : (isHeavy ? 0.98 : 0.85))),
          color: u.cardId === 'mega_pekka' ? '#D946EF' : (u.cardId === 'pekka' ? '#E879F9' : (u.cardId === 'mini_pekka' ? '#6CF7FF' : (u.cardId === 'prince' ? '#FDE047' : '#FFFFFF'))),
          life: 0.26, maxLife: 0.26
        });
      }
    }
  }

  function resolveCollisions() {
    const units = G.units;
    const n = units.length;

    // 1. Same-layer Unit-to-Unit mass-weighted separation
    for (let i = 0; i < n; i++) {
      const a = units[i];
      if (!a.alive) continue;
      for (let j = i + 1; j < n; j++) {
        const b = units[j];
        if (!b.alive) continue;
        if ((a.movementLayer === 'AIR') !== (b.movementLayer === 'AIR')) continue;

        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let dist = Math.hypot(dx, dy);
        const minDist = a.radius + b.radius;
        if (dist < minDist) {
          if (dist < 0.0001) { dx = 0.01; dy = 0; dist = 0.01; }
          const overlap = (minDist - dist) * 0.78;
          const nx = dx / dist;
          const ny = dy / dist;
          const totalMass = a.mass + b.mass;
          a.x -= nx * overlap * (b.mass / totalMass);
          a.y -= ny * overlap * (b.mass / totalMass);
          b.x += nx * overlap * (a.mass / totalMass);
          b.y += ny * overlap * (a.mass / totalMass);
        }
      }
    }

    // 2. Ground unit vs Living Towers (safety push-out) + River & Arena bounds
    for (const u of units) {
      if (!u.alive) continue;

      if (u.movementLayer !== 'AIR') {
        pushOutOfAABB(u, false);

        const onLeftBridge = u.x >= 2.15 && u.x <= 4.85;
        const onRightBridge = u.x >= 13.15 && u.x <= 15.85;
        if (!onLeftBridge && !onRightBridge) {
          if (u.y > 15.0 - u.radius && u.y < 16.0) {
            u.y = 15.0 - u.radius;
          } else if (u.y >= 16.0 && u.y < 17.0 + u.radius) {
            u.y = 17.0 + u.radius;
          }
        }
      }

      u.x = Math.max(u.radius, Math.min(18 - u.radius, u.x));
      u.y = Math.max(u.radius, Math.min(32 - u.radius, u.y));
    }
  }

  function updateProjectiles(dt) {
    for (let i = G.projectiles.length - 1; i >= 0; i--) {
      const p = G.projectiles[i];
      p.t += dt;
      const u = Math.min(1, p.t / p.duration);

      if (p.targetId) {
        const tgt = findEntityById(p.targetId);
        if (tgt) { p.tx = tgt.x; p.ty = tgt.y; }
      }

      p.x = p.sx + (p.tx - p.sx) * u;
      p.y = p.sy + (p.ty - p.sy) * u;
      const arcZ = 4 * (p.arcHeight || 0.8) * u * (1 - u);

      // Record smooth quadratic Bezier trail points
      p.trail.push({ x: p.x, y: p.y + arcZ * 0.45 });
      const maxTrail = p.kind === 'FIREBALL' ? 9 : (p.kind === 'BULLET' ? 5 : 6);
      if (p.trail.length > maxTrail) p.trail.shift();

      if (p.kind === 'FIREBALL' && Math.random() < 0.85) {
        G.particles.push({
          x: p.x + (Math.random() - 0.5) * 0.3,
          y: p.y + arcZ * 0.45,
          vx: (Math.random() - 0.5) * 0.8,
          vy: (Math.random() - 0.5) * 0.8,
          size: 0.25 + Math.random() * 0.2,
          color: Math.random() < 0.5 ? '#FF9800' : '#FFE066',
          life: 0.22, maxLife: 0.22
        });
      }

      if (u >= 1) {
        if (p.kind === 'FIREBALL' || p.kind === 'ROCKET') {
          detonateFireball(p);
          if (p.kind === 'ROCKET') G.screenShake = 0.26;
        } else if (p.kind === 'GOBLIN_BARREL') {
          SFX.playDeploy();
          spawnBurst(p.tx, p.ty, '#B4693E', 14, 0.38);
          G.particles.push({ ring: true, x: p.tx, y: p.ty, radius: p.radius || 1.5, color: '#FDE68A', life: 0.28, maxLife: 0.28 });
          const gbCard = CARD_MAP['goblins'];
          if (gbCard) {
            const flipY = p.team === 'RED' ? -1 : 1;
            const form = (p.card && p.card.stats && p.card.stats.spawnFormation) || [[0, 0.95], [-0.85, -0.55], [0.85, -0.55]];
            const depT = (p.card && p.card.stats && p.card.stats.spawnDeployTime) || 0.15;
            for (let gIdx = 0; gIdx < form.length; gIdx++) {
              const [ox, oy] = form[gIdx];
              const gx = Math.max(0.5, Math.min(17.5, p.tx + ox));
              let gy = Math.max(0.5, Math.min(31.5, p.ty + oy * flipY));
              if (gy > 14.7 && gy < 17.3) gy = p.ty < 16 ? 14.5 : 17.5;
              const gob = spawnSingleUnit(p.team, 'goblins', gbCard.name, gbCard.stats, gx, gy, depT + gIdx * 0.08);
              gob.hideDeployClock = true;
              gob.attackTimer = gob.firstHitDelay;
            }
          }
        } else if (p.kind === 'ARROWS_VOLLEY') {
          startArrowsZone(p);
        } else if (p.splashRadius > 0) {
          spawnBurst(p.tx, p.ty, p.kind === 'BOMB' || p.kind === 'MORTAR_SHELL' ? '#FF7B00' : '#FFA500', 10, 0.3);
          G.particles.push({ ring: true, x: p.tx, y: p.ty, radius: p.splashRadius, color: '#FF8800', life: 0.22, maxLife: 0.22 });
          applySplashDamage(p.team, p.tx, p.ty, p.splashRadius, p.damage, p.targetFilter || 'AIR_AND_GROUND');
        } else {
          const tgt = findEntityById(p.targetId);
          if (tgt) applyDamage(tgt, p.damage);
        }
        G.projectiles.splice(i, 1);
      }
    }
  }

  function detonateFireball(p) {
    SFX.playFireballBoom();
    G.screenShake = Math.max(G.screenShake, 0.14);
    const st = p.card.stats;
    spawnBurst(p.tx, p.ty, '#FF6A00', 22, 0.45);
    spawnBurst(p.tx, p.ty, '#FFE066', 12, 0.3);

    spawnBurst(p.tx, p.ty, '#2B2623', 14, 0.65); // Rolling black smoke
    G.scorchMarks.push({ x: p.tx, y: p.ty, radius: st.radius * 0.72, life: 2.6, maxLife: 2.6 });
    G.particles.push({
      ring: true,
      x: p.tx, y: p.ty,
      radius: st.radius,
      color: '#FF6A00',
      life: 0.34, maxLife: 0.34
    });

    for (const u of G.units) {
      if (!u.alive || u.team === p.team) continue;
      const dist = Math.hypot(u.x - p.tx, u.y - p.ty);
      if (dist <= st.radius + u.radius) {
        applyDamage(u, st.damage);
        if (u.alive && !u.knockbackImmune && st.knockbackDistance > 0) {
          let dx = u.x - p.tx;
          let dy = u.y - p.ty;
          let d = Math.hypot(dx, dy);
          if (d < 0.01) { dx = 0; dy = u.team === 'BLUE' ? -1 : 1; d = 1; }
          u.kbStartX = u.x;
          u.kbStartY = u.y;
          u.kbEndX = Math.max(u.radius, Math.min(18 - u.radius, u.x + (dx / d) * st.knockbackDistance));
          u.kbEndY = Math.max(u.radius, Math.min(32 - u.radius, u.y + (dy / d) * st.knockbackDistance));
          u.kbElapsed = 0;
          u.kbDuration = st.knockbackDuration;
          u.state = 'KNOCKBACK';
          u.targetId = null; // Force Retarget
        }
      }
    }

    for (const b of G.buildings) {
      if (!b.alive || b.team === p.team) continue;
      if (Math.hypot(b.x - p.tx, b.y - p.ty) <= st.radius + b.radius) {
        applyDamage(b, st.damage);
      }
    }
    for (const t of G.towers) {
      if (!t.alive || t.team === p.team) continue;
      if (Math.hypot(t.x - p.tx, t.y - p.ty) <= st.radius + t.radius) {
        applyDamage(t, st.crownTowerDamage);
      }
    }
  }

  function startArrowsZone(p) {
    G.spellZones.push({
      team: p.team,
      x: p.tx, y: p.ty,
      radius: p.card.stats.radius,
      damagePerWave: p.card.stats.damagePerWave,
      towerDamagePerWave: p.card.stats.crownTowerDamagePerWave,
      wavesLeft: p.card.stats.waves,
      waveInterval: p.card.stats.waveInterval,
      timer: 0,
      sticks: []
    });
  }

  function updateSpellZones(dt) {
    for (let i = G.spellZones.length - 1; i >= 0; i--) {
      const z = G.spellZones[i];
      z.timer -= dt;
      if (z.wavesLeft > 0 && z.timer <= 0) {
        z.wavesLeft--;
        z.timer = z.waveInterval;
        SFX.playArrowsWave();

        for (let k = 0; k < 14; k++) {
          const ang = Math.random() * Math.PI * 2;
          const rad = Math.sqrt(Math.random()) * z.radius;
          z.sticks.push({
            x: z.x + Math.cos(ang) * rad,
            y: z.y + Math.sin(ang) * rad,
            life: 0.45
          });
        }

        for (const u of G.units) {
          if (!u.alive || u.team === z.team) continue;
          if (Math.hypot(u.x - z.x, u.y - z.y) <= z.radius + u.radius) {
            applyDamage(u, z.damagePerWave);
          }
        }
        for (const b of G.buildings) {
          if (!b.alive || b.team === z.team) continue;
          if (Math.hypot(b.x - z.x, b.y - z.y) <= z.radius + b.radius) {
            applyDamage(b, z.damagePerWave);
          }
        }
        for (const t of G.towers) {
          if (!t.alive || t.team === z.team) continue;
          if (Math.hypot(t.x - z.x, t.y - z.y) <= z.radius + t.radius) {
            applyDamage(t, z.towerDamagePerWave);
          }
        }
      }

      for (const s of z.sticks) s.life -= dt;
      z.sticks = z.sticks.filter(s => s.life > 0);

      if (z.wavesLeft <= 0 && z.sticks.length === 0) {
        G.spellZones.splice(i, 1);
      }
    }
  }

  /* =========================================================================
   * 11. VISUAL EFFECTS & PARTICLES
   * ========================================================================= */
  function spawnBurst(x, y, color, count, life) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * 2.8;
      G.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 0.14 + Math.random() * 0.16,
        color,
        life, maxLife: life
      });
    }
  }

  function spawnDeathEffect(ent) {
    if (!ent) return;
    const x = ent.x, y = ent.y;
    const isBldg = !!ent.isBuilding || ent.cardId === 'battle_ram';
    const cid = ent.cardId || '';
    SFX.playDeathPop(isBldg);

    // Stage 1: Crisp 70ms white flash pop-out
    G.particles.push({ pop: true, x, y, radius: isBldg ? 1.15 : 0.68, color: '#FFFFFF', life: 0.09, maxLife: 0.09 });

    // Stage 2: Classic white smoke ring + 6-8 gravity elixir droplets + rising team soul puff
    G.particles.push({ ring: true, x, y, radius: isBldg ? 1.95 : 1.05, color: 'rgba(248, 250, 252, 0.92)', life: 0.34, maxLife: 0.34 });
    const dropCount = isBldg ? 8 : 6;
    for (let i = 0; i < dropCount; i++) {
      const ang = (i / dropCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const spd = 1.6 + Math.random() * 2.2;
      G.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd + 1.2,
        gravity: -4.2,
        size: 0.15 + Math.random() * 0.10,
        color: i % 2 === 0 ? '#E879F9' : '#C026D3',
        life: 0.44, maxLife: 0.44
      });
    }
    G.particles.push({
      soul: true, x, y: y + 0.1,
      vx: (Math.random() - 0.5) * 0.3, vy: 2.1,
      size: isBldg ? 0.55 : 0.38,
      color: ent.team === 'BLUE' ? 'rgba(96, 165, 250, 0.85)' : 'rgba(248, 113, 113, 0.85)',
      life: 0.58, maxLife: 0.58
    });

    // Stage 3: Category-specific debris particles
    if (['skeletons', 'bomber', 'skeleton_dragons'].includes(cid)) {
      for (let i = 0; i < 5; i++) {
        const a = Math.random() * Math.PI * 2;
        G.particles.push({
          shape: 'bone', x, y,
          vx: Math.cos(a) * (1.8 + Math.random() * 2.0),
          vy: Math.sin(a) * (1.8 + Math.random() * 2.0) + 1.4,
          gravity: -4.5, rot: Math.random() * 6.28, vrot: (Math.random() - 0.5) * 14,
          size: 0.24, color: '#F8FAFC', life: 0.52, maxLife: 0.52
        });
      }
    } else if (['mini_pekka', 'knight', 'mega_minion', 'flying_machine'].includes(cid)) {
      for (let i = 0; i < 7; i++) {
        const a = Math.random() * Math.PI * 2;
        G.particles.push({
          shape: 'shard', x, y,
          vx: Math.cos(a) * (2.2 + Math.random() * 2.6),
          vy: Math.sin(a) * (2.2 + Math.random() * 2.6) + 1.1,
          gravity: -4.0, rot: Math.random() * 6.28, vrot: (Math.random() - 0.5) * 16,
          size: 0.20, color: i < 3 ? '#FDE047' : '#64748B', life: 0.46, maxLife: 0.46
        });
      }
    } else if (isBldg) {
      for (let i = 0; i < 9; i++) {
        const a = Math.random() * Math.PI * 2;
        G.particles.push({
          shape: i % 2 === 0 ? 'plank' : 'shard', x, y,
          vx: Math.cos(a) * (1.8 + Math.random() * 2.8),
          vy: Math.sin(a) * (1.8 + Math.random() * 2.8) + 1.6,
          gravity: -5.0, rot: Math.random() * 6.28, vrot: (Math.random() - 0.5) * 12,
          size: 0.30, color: i % 2 === 0 ? '#9C6230' : '#94A3B8', life: 0.58, maxLife: 0.58
        });
      }
    } else if (cid === 'fire_spirit') {
      G.particles.push({ ring: true, x, y, radius: 2.3, color: '#FF6A00', life: 0.34, maxLife: 0.34 });
      spawnBurst(x, y, '#FFE066', 10, 0.36);
    } else if (cid === 'electro_spirit') {
      G.particles.push({ ring: true, x, y, radius: 2.3, color: '#38F9FF', life: 0.34, maxLife: 0.34 });
      spawnBurst(x, y, '#E0F2FE', 10, 0.36);
    }
  }

  function spawnTowerExplosion(tower) {
    spawnBurst(tower.x, tower.y, '#FF8C00', 24, 0.58);
    spawnBurst(tower.x, tower.y, '#FFE066', 16, 0.42);
    spawnBurst(tower.x, tower.y, '#E2E8F0', 20, 0.82); // White smoke clouds
    spawnBurst(tower.x, tower.y, '#78716C', 22, 0.9);  // Flying stone rubble
    G.particles.push({ ring: true, x: tower.x, y: tower.y, radius: 2.6, color: '#FFA500', life: 0.36, maxLife: 0.36 });
  }

  function updateVisualFX(dt) {
    for (const p of G.particles) {
      if (!p.ring && !p.pop) {
        p.x += (p.vx || 0) * dt;
        p.y += (p.vy || 0) * dt;
        if (p.gravity) p.vy += p.gravity * dt;
        p.vx = (p.vx || 0) * 0.93;
        if (!p.soul) p.vy = (p.vy || 0) * 0.94;
        if (p.vrot) p.rot = (p.rot || 0) + p.vrot * dt;
      }
      p.life -= dt;
    }
    G.particles = G.particles.filter(p => p.life > 0);

    for (const sm of G.scorchMarks) sm.life -= dt;
    G.scorchMarks = G.scorchMarks.filter(sm => sm.life > 0);
    for (const lb of G.lightningBolts) lb.life -= dt;
    G.lightningBolts = G.lightningBolts.filter(lb => lb.life > 0);
    for (const sa of G.slashArcs) sa.life -= dt;
    G.slashArcs = G.slashArcs.filter(sa => sa.life > 0);
    for (const fc of G.flyingCrowns) fc.t += dt;
    G.flyingCrowns = G.flyingCrowns.filter(fc => fc.t < fc.duration);

    for (const ft of G.floatTexts) {
      ft.y += 1.1 * dt;
      ft.life -= dt;
    }
    G.floatTexts = G.floatTexts.filter(ft => ft.life > 0);

    for (const em of G.emotes) em.life -= dt;
    G.emotes = G.emotes.filter(em => em.life > 0);
  }

  function endMatch(winner) {
    if (G.ended) return;
    G.ended = true;
    G.winner = winner;
    G.running = false;
    if (window.CR_MP && CR_MP.isHost()) {
      CR_MP.broadcastMatchEnd(winner, G.players.BLUE.crowns, G.players.RED.crowns);
    }
    SFX.playVictory(winner === getLocalTeam());
    updateHUD();
    setTimeout(() => showResultModal(), 650);
  }

  /* =========================================================================
   * 12. 2.5D CANVAS RENDERER (HIGH DPI, 60 FPS INTERPOLATED, HIGH-DETAIL UNITS)
   * ========================================================================= */
  const canvas = document.getElementById('arena-canvas');
  const ctx = canvas.getContext('2d');
  const arenaWrap = document.getElementById('arena-wrap');

  let view = { w: 360, h: 640, tile: 20, ox: 0, oy: 0, dpr: 1 };
  let bakedArenaCanvas = null;

  function resizeCanvas() {
    const rect = arenaWrap.getBoundingClientRect();
    const dpr = Math.max(2.25, Math.min(window.devicePixelRatio || 2.25, 3));
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const tile = Math.min(rect.width / CONFIG.gridW, rect.height / CONFIG.gridH);
    const ox = (rect.width - tile * CONFIG.gridW) * 0.5;
    const oy = (rect.height - tile * CONFIG.gridH) * 0.5;
    view = { w: rect.width, h: rect.height, tile, ox, oy, dpr };
    bakeArenaBackground();
    if (window.RENDER) RENDER.resize(view);
  }

  // Offscreen Canvas Texture Baking: renders stone stadium walls, pine woods, banners, textured grass, dirt paths, and earthen riverbanks ONCE!
  function bakeArenaBackground() {
    const bc = document.createElement('canvas');
    bc.width = canvas.width;
    bc.height = canvas.height;
    const b = bc.getContext('2d');
    b.scale(view.dpr, view.dpr);

    const t = view.tile;
    const ox = view.ox;
    const oy = view.oy;
    const arenaW = CONFIG.gridW * t;
    const arenaH = CONFIG.gridH * t;

    // 1. Stadium Stone Courtyard & Outer Forest Flanks (replaces flat dark green border!)
    const bgGrad = b.createLinearGradient(0, 0, view.w, 0);
    bgGrad.addColorStop(0, '#2B3440');
    bgGrad.addColorStop(0.15, '#3E4958');
    bgGrad.addColorStop(0.5, '#333C4A');
    bgGrad.addColorStop(0.85, '#3E4958');
    bgGrad.addColorStop(1, '#2B3440');
    b.fillStyle = bgGrad;
    b.fillRect(0, 0, view.w, view.h);

    // Paved stone tile grid on flanks
    b.strokeStyle = 'rgba(15, 20, 30, 0.28)';
    b.lineWidth = 1;
    for (let y = 0; y < view.h; y += t * 1.4) {
      b.beginPath(); b.moveTo(0, y); b.lineTo(view.w, y); b.stroke();
    }

    const isGoblinStadium = (typeof LOBBY !== 'undefined' && LOBBY.selectedArena === 1);
    // Layered Pine Trees (Training Camp) OR Wooden Stadium Bleachers & Palisade Fence (Goblin Stadium!)
    if (isGoblinStadium && ox > 6) {
      // Tiered wooden bleachers & pointed log palisades on left/right flanks
      const drawBleachers = (startX, width) => {
        b.fillStyle = '#5C3A1E';
        b.fillRect(startX, oy, width, arenaH);
        for (let row = 0; row < 3; row++) {
          const rx = startX + row * (width / 3);
          b.fillStyle = row % 2 === 0 ? '#7D4E28' : '#6A4020';
          b.fillRect(rx, oy, width / 3 - 1, arenaH);
        }
        // Horizontal bench steps
        b.strokeStyle = 'rgba(28, 14, 4, 0.45)'; b.lineWidth = 1.5;
        for (let y = oy; y < oy + arenaH; y += t * 1.6) {
          b.beginPath(); b.moveTo(startX, y); b.lineTo(startX + width, y); b.stroke();
        }
      };
      drawBleachers(0, ox);
      drawBleachers(ox + arenaW, view.w - (ox + arenaW));
    }
    // Layered Pine Trees along Left & Right Stadium Edges
    const drawPine = (px, py, pr) => {
      b.fillStyle = 'rgba(12, 22, 10, 0.42)';
      b.beginPath(); b.ellipse(px - pr * 0.25, py + pr * 0.45, pr * 0.95, pr * 0.65, 0, 0, Math.PI * 2); b.fill();
      const pg1 = b.createRadialGradient(px + pr * 0.25, py - pr * 0.25, pr * 0.1, px, py, pr);
      pg1.addColorStop(0, '#5FA832'); pg1.addColorStop(0.65, '#356E1E'); pg1.addColorStop(1, '#1E4212');
      b.fillStyle = pg1; b.strokeStyle = '#193610'; b.lineWidth = 1.4;
      b.beginPath(); b.arc(px, py, pr, 0, Math.PI * 2); b.fill(); b.stroke();
      b.fillStyle = 'rgba(165, 230, 90, 0.26)';
      b.beginPath(); b.arc(px + pr * 0.22, py - pr * 0.22, pr * 0.45, 0, Math.PI * 2); b.fill();
    };
    const treeRows = [2, 5.5, 9.5, 13, 19, 22.5, 26.5, 30];
    treeRows.forEach((gy, idx) => {
      const py = oy + gy * t;
      const r = t * (0.95 + (idx % 2) * 0.22);
      if (ox > 8 && !isGoblinStadium) {
        drawPine(ox * 0.42, py, r);
        drawPine(view.w - ox * 0.42, py, r);
      }
    });

    // Stone Arena Retaining Wall & Hanging Team Banners (Red top half, Blue bottom half)
    const wallW = Math.max(6, t * 0.45);
    b.fillStyle = '#737F91';
    b.strokeStyle = '#242C38'; b.lineWidth = 1.6;
    b.fillRect(ox - wallW, oy - 3, wallW, arenaH + 6);
    b.strokeRect(ox - wallW, oy - 3, wallW, arenaH + 6);
    b.fillRect(ox + arenaW, oy - 3, wallW, arenaH + 6);
    b.strokeRect(ox + arenaW, oy - 3, wallW, arenaH + 6);

    [4.5, 10.5, 21.5, 27.5].forEach(gy => {
      const by = oy + gy * t;
      const isTop = gy < 16;
      b.fillStyle = isTop ? '#E83535' : '#2B88FF';
      b.strokeStyle = '#1B2433'; b.lineWidth = 1.2;
      b.fillRect(ox - wallW - 2, by - t * 0.65, wallW + 3, t * 1.3);
      b.strokeRect(ox - wallW - 2, by - t * 0.65, wallW + 3, t * 1.3);
      b.fillRect(ox + arenaW - 1, by - t * 0.65, wallW + 3, t * 1.3);
      b.strokeRect(ox + arenaW - 1, by - t * 0.65, wallW + 3, t * 1.3);
    });

    // 2. Textured 18x32 Checkerboard Grass (#7DC23B / #72B634) + subtle blades & tufts
    let seed = 4219;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    for (let gx = 0; gx < CONFIG.gridW; gx++) {
      for (let gy = 0; gy < CONFIG.gridH; gy++) {
        const sx = ox + gx * t;
        const sy = oy + (CONFIG.gridH - 1 - gy) * t;
        const aId = (typeof LOBBY !== 'undefined') ? LOBBY.selectedArena : 0;
        const grassPalettes = [
          ['#7DC23B', '#72B634'], // 0 Training Camp
          ['#7DC23B', '#72B634'], // 1 Goblin Stadium
          ['#D9B675', '#CCA764'], // 2 Bone Pit (Desert Sand!)
          ['#78C438', '#6CB82E'], // 3 Barbarian Bowl
          ['#3B7A7A', '#316B6B'], // 4 Spell Valley (Mystic Teal!)
          ['#8C929C', '#7F8691']  // 5 Builder's Workshop (Stone/Wood!)
        ];
        const gp = grassPalettes[aId] || grassPalettes[0];
        b.fillStyle = (gx + gy) % 2 === 0 ? gp[0] : gp[1];
        b.fillRect(sx, sy, t + 0.5, t + 0.5);

        // Subtle organic grass blades & light variation
        if (rand() < 0.45) {
          const bx = sx + rand() * t * 0.8 + t * 0.1;
          const by = sy + rand() * t * 0.8 + t * 0.1;
          b.strokeStyle = rand() < 0.5 ? 'rgba(180, 238, 100, 0.34)' : 'rgba(62, 118, 22, 0.25)';
          b.lineWidth = 1.1;
          b.beginPath();
          b.moveTo(bx, by); b.lineTo(bx - 2, by - 4);
          b.moveTo(bx, by); b.lineTo(bx + 2, by - 3.5);
          b.stroke();
        }
      }
    }

    // 3. Soft-Edged Warm Tan Dirt Paths & Sandy Tower Foundations with Fine Sand Speckles
    const drawDirtRect = (rx, ry, rw, rh) => {
      b.fillStyle = 'rgba(110, 92, 42, 0.22)';
      b.fillRect(rx - 1.5, ry - 1.5, rw + 3, rh + 3);
      const dg = b.createLinearGradient(rx, ry, rx + rw, ry);
      dg.addColorStop(0, '#C9B172'); dg.addColorStop(0.5, '#DEC88A'); dg.addColorStop(1, '#C9B172');
      b.fillStyle = dg;
      b.fillRect(rx, ry, rw, rh);
    };
    drawDirtRect(ox + 2.85 * t, oy + 5.5 * t, 1.3 * t, 21.0 * t);
    drawDirtRect(ox + 13.85 * t, oy + 5.5 * t, 1.3 * t, 21.0 * t);
    drawDirtRect(ox + 3.2 * t, oy + 5.7 * t, 11.6 * t, 1.25 * t);
    drawDirtRect(ox + 3.2 * t, oy + 25.05 * t, 11.6 * t, 1.25 * t);

    // Sandy foundations under all 6 tower sites
    const towerCoords = [[9, 3, 2], [3.5, 6.5, 1.5], [14.5, 6.5, 1.5], [3.5, 25.5, 1.5], [14.5, 25.5, 1.5], [9, 29, 2]];
    for (const [tx, ty, rad] of towerCoords) {
      const sx = ox + tx * t;
      const sy = oy + (CONFIG.gridH - ty) * t;
      const pad = (rad + 0.38) * 2 * t;
      b.fillStyle = 'rgba(90, 72, 34, 0.25)';
      b.beginPath(); b.roundRect(sx - pad * 0.5 - 1, sy - pad * 0.5 + 2, pad + 2, pad + 2, 6); b.fill();
      b.fillStyle = '#D9C386';
      b.beginPath(); b.roundRect(sx - pad * 0.5, sy - pad * 0.5, pad, pad, 5); b.fill();
    }

    // Fine sand speckles on paths
    for (let k = 0; k < 120; k++) {
      const px = ox + (rand() < 0.5 ? (2.9 + rand() * 1.2) : (13.9 + rand() * 1.2)) * t;
      const py = oy + (5.6 + rand() * 20.8) * t;
      b.fillStyle = rand() < 0.5 ? 'rgba(130, 102, 52, 0.32)' : 'rgba(255, 245, 210, 0.38)';
      b.fillRect(px, py, 1.8, 1.8);
    }

    // 4. 2.5D River Trench: Jagged Grass Overhang + Vertical Dirt Bank Cliff + Multi-layer Water Base
    const riverY = oy + (CONFIG.gridH - 17) * t;
    const riverH = 2 * t;
    const cliffH = Math.max(5, t * 0.36);

    // Vertical earthen cliff wall along North bank (gives real 2.5D trench depth!)
    const cliffGrad = b.createLinearGradient(0, riverY, 0, riverY + cliffH);
    cliffGrad.addColorStop(0, '#966F47'); cliffGrad.addColorStop(1, '#5E3F22');
    b.fillStyle = cliffGrad;
    b.fillRect(ox, riverY, arenaW, cliffH + 2);

    // Deep multi-layer river water gradient
    const rGrad = b.createLinearGradient(0, riverY + cliffH, 0, riverY + riverH);
    const aIdR = (typeof LOBBY !== 'undefined') ? LOBBY.selectedArena : 0;
    if (aIdR === 4) {
      rGrad.addColorStop(0, '#6B1294'); rGrad.addColorStop(0.5, '#D633FF'); rGrad.addColorStop(1, '#7A16A8');
    } else if (aIdR === 2) {
      rGrad.addColorStop(0, '#2B2118'); rGrad.addColorStop(0.5, '#473626'); rGrad.addColorStop(1, '#1F1710');
    } else {
      rGrad.addColorStop(0, '#0D5E96'); rGrad.addColorStop(0.22, '#1692D6'); rGrad.addColorStop(0.65, '#20B2F5'); rGrad.addColorStop(1, '#127EC2');
    }
    b.fillStyle = rGrad;
    b.fillRect(ox, riverY + cliffH, arenaW, riverH - cliffH);

    // Bank water AO shadow
    b.fillStyle = 'rgba(8, 34, 62, 0.32)';
    b.fillRect(ox, riverY + cliffH, arenaW, 4);
    b.fillRect(ox, riverY + riverH - 3, arenaW, 3);

    // Jagged overhanging grass blades along North & South river edges
    b.fillStyle = '#6DB331';
    for (let x = ox; x < ox + arenaW; x += 6) {
      const h1 = 2.5 + (Math.sin(x * 0.4) + 1) * 1.8;
      b.fillRect(x, riverY - 1, 5, h1);
      b.fillRect(x, riverY + riverH - h1 + 1, 5, h1);
    }

    // Goblin Stadium Pitch Markings (subtle white sidelines & center circle + gray stone riverbanks)
    if (isGoblinStadium) {
      b.save();
      b.strokeStyle = 'rgba(255, 255, 255, 0.24)';
      b.lineWidth = 2;
      b.strokeRect(ox + t * 0.5, oy + t * 0.5, arenaW - t, arenaH - t);
      b.beginPath();
      b.arc(ox + arenaW * 0.5, oy + arenaH * 0.5, t * 2.8, 0, Math.PI * 2);
      b.stroke();
      // Irregular gray embankment boulders along riverbanks
      for (let gx = 0; gx < CONFIG.gridW; gx += 1.4) {
        if ((gx >= 1.6 && gx <= 5.2) || (gx >= 12.6 && gx <= 16.2)) continue;
        const rx = ox + gx * t;
        b.fillStyle = '#7E8794'; b.strokeStyle = '#38404D'; b.lineWidth = 1.2;
        b.beginPath(); b.ellipse(rx + t * 0.4, riverY + 2, t * 0.46, t * 0.24, 0, 0, Math.PI * 2); b.fill(); b.stroke();
        b.beginPath(); b.ellipse(rx + t * 0.6, riverY + riverH - 1, t * 0.44, t * 0.22, 0, 0, Math.PI * 2); b.fill(); b.stroke();
      }
      b.restore();
    }

    // Inner arena edge shadow
    b.strokeStyle = 'rgba(18, 28, 12, 0.45)';
    b.lineWidth = 3;
    b.strokeRect(ox + 1, oy + 1, arenaW - 2, arenaH - 2);

    bakedArenaCanvas = bc;
  }

  function worldToScreen(wx, wy) {
    const flipped = isPerspectiveFlipped();
    const dx = flipped ? (CONFIG.gridW - wx) : wx;
    const dy = flipped ? (CONFIG.gridH - wy) : wy;
    return {
      sx: view.ox + dx * view.tile,
      sy: view.oy + (CONFIG.gridH - dy) * view.tile
    };
  }

  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;
    const rawWx = (lx - view.ox) / view.tile;
    const rawWy = CONFIG.gridH - (ly - view.oy) / view.tile;
    const flipped = isPerspectiveFlipped();
    return {
      wx: flipped ? (CONFIG.gridW - rawWx) : rawWx,
      wy: flipped ? (CONFIG.gridH - rawWy) : rawWy,
      inside: lx >= view.ox && lx <= view.ox + CONFIG.gridW * view.tile &&
              ly >= view.oy && ly <= view.oy + CONFIG.gridH * view.tile
    };
  }

  function renderOverlayOnly(alpha) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(view.dpr, view.dpr);

    const localTeam = getLocalTeam();
    const activeSlot = G.dragging ? G.dragSlot : G.selectedSlot;
    G.spellHighlight = null;
    if (activeSlot !== null && G.running && !G.ended && G.phase > 0 && G.phase < 4) {
      const activeCard = CARD_MAP[G.players[localTeam].hand[activeSlot]];
      const showPreview = (G.dragging && G.dragOverArena) || (!G.dragging && G.selectedSlot !== null && G.hoverOverArena);
      if (activeCard && activeCard.category === 'SPELL' && showPreview) {
        const rawX = G.dragging ? G.dragWorldX : G.hoverWorldX;
        const rawY = G.dragging ? G.dragWorldY : G.hoverWorldY;
        const clamped = clampToNearestValidTile(rawX, rawY, localTeam, activeCard);
        G.spellHighlight = { x: clamped.x, y: clamped.y, radius: activeCard.stats.radius };
      }
      if (activeCard) drawDeployOverlay(activeCard);
    }

    for (const c of G.pendingCasts) drawPendingCastClock(c);

    for (const b of G.buildings) {
      if (b.alive && b.state === 'SPAWNING') {
        const pt = worldToScreen(b.x, b.y);
        const prog = Math.max(0, Math.min(1, 1 - b.deployTimer / b.maxDeployTimer));
        drawDeployClockAtFeet(pt.sx, pt.sy + view.tile * 0.76, getVisualTeam(b.team), prog);
      }
    }
    for (const u of G.units) {
      if (u.alive && u.state === 'SPAWNING' && !u.hideDeployClock) {
        const ix = lerp(u.prevX, u.x, alpha);
        const iy = lerp(u.prevY, u.y, alpha);
        const pt = worldToScreen(ix, iy);
        const prog = Math.max(0, Math.min(1, 1 - u.deployTimer / u.maxDeployTimer));
        drawDeployClockAtFeet(pt.sx, pt.sy + u.radius * view.tile * 0.5, getVisualTeam(u.team), prog);
      }
    }

    ctx.restore();
  }

  function renderFrame(alpha) {
    ctx.save();
    ctx.scale(view.dpr, view.dpr);

    ctx.fillStyle = '#334E1F';
    ctx.fillRect(0, 0, view.w, view.h);

    if (G.screenShake > 0) {
      const mag = G.screenShake * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    drawArenaTerrain();

    // Compute active spell preview target highlight zone (for towers & units)
    const activeSlot = G.dragging ? G.dragSlot : G.selectedSlot;
    let activeCard = null;
    G.spellHighlight = null;
    if (activeSlot !== null && G.running && !G.ended && G.phase > 0 && G.phase < 4) {
      activeCard = CARD_MAP[G.players.BLUE.hand[activeSlot]];
      const showPreview = (G.dragging && G.dragOverArena) || (!G.dragging && G.selectedSlot !== null && G.hoverOverArena);
      if (activeCard && activeCard.category === 'SPELL' && showPreview) {
        const rawX = G.dragging ? G.dragWorldX : G.hoverWorldX;
        const rawY = G.dragging ? G.dragWorldY : G.hoverWorldY;
        const clamped = clampToNearestValidTile(rawX, rawY, 'BLUE', activeCard);
        G.spellHighlight = { x: clamped.x, y: clamped.y, radius: activeCard.stats.radius };
      }
      if (activeCard) drawDeployOverlay(activeCard);
    }

    // Spell arrival warning rings
    for (const p of G.projectiles) {
      if (p.kind === 'FIREBALL' || p.kind === 'ARROWS_VOLLEY') {
        const pt = worldToScreen(p.tx, p.ty);
        const r = p.radius * view.tile;
        const prog = Math.min(1, lerp(p.prevT, p.t, alpha) / p.duration);
        ctx.save();
        ctx.strokeStyle = p.team === 'BLUE' ? 'rgba(90, 180, 255, 0.85)' : 'rgba(255, 75, 75, 0.9)';
        ctx.fillStyle = p.team === 'BLUE' ? 'rgba(90, 180, 255, 0.14)' : 'rgba(255, 75, 75, 0.16)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(pt.sx, pt.sy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(pt.sx, pt.sy, r * prog, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }

    // Active Arrow sticks
    for (const z of G.spellZones) {
      for (const s of z.sticks) {
        const pt = worldToScreen(s.x, s.y);
        ctx.save();
        ctx.globalAlpha = Math.min(1, s.life * 2.5);
        ctx.strokeStyle = '#5C3210';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(pt.sx, pt.sy); ctx.lineTo(pt.sx + 5, pt.sy - 10); ctx.stroke();
        ctx.fillStyle = z.team === 'BLUE' ? '#2B88FF' : '#E83535';
        ctx.beginPath(); ctx.arc(pt.sx + 5, pt.sy - 10, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    for (const c of G.pendingCasts) drawPendingCastClock(c);
    for (const t of G.towers) if (!t.alive) drawTowerRubble(t);

    // Air Unit Ground Shadows (exact logical position + team aura ring)
    for (const u of G.units) {
      if (u.alive && u.movementLayer === 'AIR') {
        const ix = lerp(u.prevX, u.x, alpha);
        const iy = lerp(u.prevY, u.y, alpha);
        const pt = worldToScreen(ix, iy);
        const r = u.radius * view.tile;
        ctx.save();
        // Separated dark ground shadow tailored to each flying unit
        ctx.fillStyle = 'rgba(18, 35, 10, 0.40)';
        ctx.beginPath();
        if (u.cardId === 'flying_machine') {
          ctx.ellipse(pt.sx - 2, pt.sy + 2, r * 1.15, r * 0.78, 0, 0, Math.PI * 2);
        } else if (u.cardId === 'minion_giant') {
          ctx.ellipse(pt.sx - 3, pt.sy + 3, r * 1.38, r * 0.92, 0, 0, Math.PI * 2);
        } else {
          ctx.ellipse(pt.sx, pt.sy, r * 0.68, r * 0.52, 0, 0, Math.PI * 2);
          ctx.moveTo(pt.sx - r * 0.4, pt.sy); ctx.lineTo(pt.sx - r * 1.45, pt.sy - r * 0.32); ctx.lineTo(pt.sx - r * 1.15, pt.sy + r * 0.36); ctx.closePath();
          ctx.moveTo(pt.sx + r * 0.4, pt.sy); ctx.lineTo(pt.sx + r * 1.45, pt.sy - r * 0.32); ctx.lineTo(pt.sx + r * 1.15, pt.sy + r * 0.36); ctx.closePath();
        }
        ctx.fill();
        ctx.strokeStyle = u.team === 'BLUE' ? 'rgba(43, 136, 255, 0.55)' : 'rgba(232, 53, 53, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(pt.sx, pt.sy, r * 1.05, r * 0.62, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Y-SORTED GROUND LAYER
    const groundDrawables = [];
    for (const t of G.towers) {
      if (t.alive) groundDrawables.push({ sortY: t.y, type: 'TOWER', obj: t });
    }
    for (const b of G.buildings) {
      if (b.alive) groundDrawables.push({ sortY: b.y, type: 'BUILDING', obj: b });
    }
    for (const u of G.units) {
      if (u.alive && u.movementLayer !== 'AIR') {
        const iy = lerp(u.prevY, u.y, alpha);
        groundDrawables.push({ sortY: iy, type: 'UNIT', obj: u });
      }
    }
    groundDrawables.sort((a, b) => b.sortY - a.sortY);

    for (const item of groundDrawables) {
      if (item.type === 'TOWER') drawTower(item.obj, alpha);
      else if (item.type === 'BUILDING') drawBuilding(item.obj);
      else drawUnit(item.obj, alpha);
    }

    // AIR LAYER
    const airUnits = G.units.filter(u => u.alive && u.movementLayer === 'AIR');
    airUnits.sort((a, b) => b.y - a.y);
    for (const u of airUnits) drawUnit(u, alpha);

    // Weapon Slash Arc Trails (Knight & Mini P.E.K.K.A)
    for (const sa of G.slashArcs) {
      const sp = worldToScreen(sa.x, sa.y);
      const frac = Math.max(0, sa.life / sa.maxLife);
      ctx.save();
      ctx.translate(sp.sx, sp.sy);
      ctx.rotate(-sa.angle);
      ctx.strokeStyle = sa.color;
      ctx.globalAlpha = frac * 0.85;
      ctx.lineWidth = 5 * frac;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, sa.radius * view.tile, -0.95, 0.95);
      ctx.stroke();
      ctx.restore();
    }

    // Inferno Tower 3-Stage Ramping Laser Beams with fiery core & target flare
    for (const b of G.buildings) {
      if (b.alive && b.infernoBeam && b.targetId && b.stunTimer <= 0) {
        const tgt = findEntityById(b.targetId);
        if (tgt) {
          const sp = worldToScreen(b.x, b.y + 0.72);
          const ep = worldToScreen(tgt.x, tgt.y + (tgt.movementLayer === 'AIR' ? 1.6 : 0));
          const stage = b.infernoTime >= 4.0 ? 3 : (b.infernoTime >= 2.0 ? 2 : 1);
          const pulse = 1 + Math.sin(performance.now() * 0.04) * 0.14;
          ctx.save();
          ctx.lineCap = 'round';
          ctx.strokeStyle = stage === 3 ? 'rgba(255,45,0,0.45)' : 'rgba(255,120,0,0.35)';
          ctx.lineWidth = (stage === 3 ? 15 : (stage === 2 ? 9.5 : 5.5)) * pulse;
          ctx.beginPath(); ctx.moveTo(sp.sx, sp.sy); ctx.lineTo(ep.sx, ep.sy); ctx.stroke();
          ctx.strokeStyle = stage === 3 ? '#FF4500' : '#FF8C00';
          ctx.lineWidth = (stage === 3 ? 8.5 : (stage === 2 ? 5.2 : 3.0)) * pulse;
          ctx.stroke();
          ctx.strokeStyle = '#FFFDE0';
          ctx.lineWidth = (stage === 3 ? 3.8 : (stage === 2 ? 2.2 : 1.3)) * pulse;
          ctx.stroke();
          // Impact flare on locked target
          const fr = (stage === 3 ? 11 : (stage === 2 ? 7.5 : 4.8)) * pulse;
          const fg = ctx.createRadialGradient(ep.sx, ep.sy, 1, ep.sx, ep.sy, fr);
          fg.addColorStop(0, '#FFFFFF'); fg.addColorStop(0.45, '#FFE066'); fg.addColorStop(1, 'rgba(255,60,0,0)');
          ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(ep.sx, ep.sy, fr, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }
    }

    // Bomb Tower 3.0s Sizzling Death Bombs
    for (const db of G.deathBombs) {
      const sp = worldToScreen(db.x, db.y);
      ctx.save();
      ctx.fillStyle = '#1E293B'; ctx.strokeStyle = '#FF7B00'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(sp.sx, sp.sy, view.tile * 0.52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#FFE066';
      ctx.fillText(Math.ceil(db.timer), sp.sx, sp.sy + 4);
      ctx.restore();
    }

    // Multi-segment Jagged Electric Lightning Bolts (Zap & Electro Spirit)
    for (const lb of G.lightningBolts) {
      const s = worldToScreen(lb.sx, lb.sy), e = worldToScreen(lb.tx, lb.ty);
      const pts = [{ x: s.sx, y: s.sy }];
      const segs = 4;
      for (let i = 1; i < segs; i++) {
        const f = i / segs;
        pts.push({
          x: lerp(s.sx, e.sx, f) + (Math.random() - 0.5) * 20,
          y: lerp(s.sy, e.sy, f) + (Math.random() - 0.5) * 14
        });
      }
      pts.push({ x: e.sx, y: e.sy });
      ctx.save();
      ctx.globalAlpha = Math.max(0, lb.life / lb.maxLife);
      ctx.lineJoin = 'miter'; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 6.5; ctx.stroke();
      ctx.strokeStyle = '#E0F2FE'; ctx.lineWidth = 3.2; ctx.stroke();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.restore();
    }

    // Projectiles & Trails
    for (const p of G.projectiles) drawProjectile(p, alpha);

    // Particles (Enhanced 3-stage death pop, rising soul puff, bone/plank/shard debris, elixir drops)
    for (const pt of G.particles) {
      const sp = worldToScreen(pt.x, pt.y);
      const frac = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = frac;
      if (pt.pop) {
        const sc = Math.sin(frac * Math.PI);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(sp.sx, sp.sy, pt.radius * view.tile * (0.4 + 0.8 * sc), 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.ring) {
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 4.2 * frac;
        ctx.beginPath();
        ctx.arc(sp.sx, sp.sy, pt.radius * view.tile * (0.35 + 0.72 * (1 - frac)), 0, Math.PI * 2);
        ctx.stroke();
      } else if (pt.soul) {
        const sr = pt.size * view.tile * (0.75 + 0.35 * (1 - frac));
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(sp.sx, sp.sy, sr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.arc(sp.sx - sr * 0.28, sp.sy - sr * 0.1, sr * 0.18, 0, Math.PI * 2); ctx.arc(sp.sx + sr * 0.28, sp.sy - sr * 0.1, sr * 0.18, 0, Math.PI * 2); ctx.fill();
      } else if (pt.shape === 'bone') {
        ctx.translate(sp.sx, sp.sy); ctx.rotate(pt.rot || 0);
        const s = pt.size * view.tile;
        ctx.fillStyle = pt.color; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1;
        ctx.fillRect(-s, -s * 0.28, s * 2, s * 0.56);
        ctx.beginPath(); ctx.arc(-s, 0, s * 0.42, 0, Math.PI * 2); ctx.arc(s, 0, s * 0.42, 0, Math.PI * 2); ctx.fill();
      } else if (pt.shape === 'plank') {
        ctx.translate(sp.sx, sp.sy); ctx.rotate(pt.rot || 0);
        const s = pt.size * view.tile;
        ctx.fillStyle = pt.color; ctx.strokeStyle = '#3B1E08'; ctx.lineWidth = 1.2;
        ctx.fillRect(-s * 1.1, -s * 0.35, s * 2.2, s * 0.70);
        ctx.strokeRect(-s * 1.1, -s * 0.35, s * 2.2, s * 0.70);
      } else if (pt.shape === 'shard') {
        ctx.translate(sp.sx, sp.sy); ctx.rotate(pt.rot || 0);
        const s = pt.size * view.tile;
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.85, s * 0.6); ctx.lineTo(-s * 0.85, s * 0.6); ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(sp.sx, sp.sy, pt.size * view.tile * Math.max(0.25, frac), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Flying Golden Crowns on Tower Destruction
    for (const fc of G.flyingCrowns) {
      const p = easeOutQuad(Math.min(1, fc.t / fc.duration));
      const wx = lerp(fc.sx, fc.tx, p);
      const wy = lerp(fc.sy, fc.ty, p) + Math.sin(p * Math.PI) * 3.0;
      const sp = worldToScreen(wx, wy);
      ctx.save();
      ctx.font = `${Math.round(22 + Math.sin(p * Math.PI) * 14)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('👑', sp.sx, sp.sy);
      ctx.restore();
    }

    // Floating Texts
    for (const ft of G.floatTexts) {
      const sp = worldToScreen(ft.x, ft.y);
      ctx.save();
      ctx.globalAlpha = Math.min(1, (ft.life / ft.maxLife) * 1.6);
      ctx.font = `900 ${Math.max(12, Math.round(view.tile * 0.72))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3.5;
      ctx.strokeText(ft.text, sp.sx, sp.sy);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, sp.sx, sp.sy);
      ctx.restore();
    }

    // Emote Bubbles
    for (const em of G.emotes) {
      const sp = worldToScreen(em.x, em.y);
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#2B3A55';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(sp.sx - 20, sp.sy - 26, 40, 34, 10);
      ctx.fill(); ctx.stroke();
      ctx.font = '21px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(em.emoji, sp.sx, sp.sy - 8);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawArenaTerrain() {
    const t = view.tile;
    const ox = view.ox;
    const oy = view.oy;

    // 1. Blit pre-baked high-detail static arena (60 FPS zero overhead!)
    if (bakedArenaCanvas) {
      ctx.drawImage(bakedArenaCanvas, 0, 0, view.w, view.h);
    }

    // 2. Live animated water ripples & sunlight glints in the river
    const riverY = oy + (CONFIG.gridH - 17) * t;
    const riverH = 2 * t;
    const cliffH = Math.max(5, t * 0.36);
    const waterTop = riverY + cliffH;
    const waterH = riverH - cliffH;
    const waveShift = (performance.now() * 0.022) % (t * 3);

    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, waterTop, CONFIG.gridW * t, waterH);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = 1.6;
    for (let i = -1; i < 7; i++) {
      const wx = ox + i * t * 3 + waveShift;
      ctx.beginPath();
      ctx.moveTo(wx, waterTop + waterH * 0.32);
      ctx.quadraticCurveTo(wx + t * 0.6, waterTop + waterH * 0.2, wx + t * 1.2, waterTop + waterH * 0.32);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wx + t * 1.2, waterTop + waterH * 0.72);
      ctx.quadraticCurveTo(wx + t * 1.8, waterTop + waterH * 0.84, wx + t * 2.4, waterTop + waterH * 0.72);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Detailed 3-Plank Wooden Arch Bridges (drawn above water ripples so water flows underneath!)
    [2.0, 13.0].forEach(bx => {
      const sx = ox + bx * t;
      const bw = 3.0 * t;
      const by = riverY - 0.16 * t;
      const bh = riverH + 0.34 * t;
      const plankGap = 2.4;
      const plankW = (bw - plankGap * 2) / 3;

      // Deep dark bridge reflection/shadow onto river
      ctx.fillStyle = 'rgba(10, 26, 44, 0.42)';
      ctx.beginPath(); ctx.roundRect(sx - 2, by + 6, bw + 2, bh + 2, 3); ctx.fill();

      for (let p = 0; p < 3; p++) {
        const px = sx + p * (plankW + plankGap);
        const pg = ctx.createLinearGradient(px, by, px, by + bh);
        pg.addColorStop(0, '#DFAF86');
        pg.addColorStop(0.45, '#CA9265');
        pg.addColorStop(0.88, '#A97045');
        pg.addColorStop(1, '#7A4C28');
        ctx.fillStyle = pg;
        ctx.strokeStyle = '#4A2C14';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        // Slight natural wood notch at bottom end of plank (matching 6a075d63.jpeg!)
        ctx.moveTo(px + 1, by);
        ctx.lineTo(px + plankW - 1, by);
        ctx.lineTo(px + plankW, by + bh - 2);
        ctx.lineTo(px + plankW * 0.62, by + bh);
        ctx.lineTo(px + plankW * 0.5, by + bh - 4);
        ctx.lineTo(px + plankW * 0.38, by + bh);
        ctx.lineTo(px, by + bh - 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Wood grain lines & iron nail heads
        ctx.strokeStyle = 'rgba(92, 52, 22, 0.36)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px + plankW * 0.32, by + 3); ctx.lineTo(px + plankW * 0.32, by + bh - 6);
        ctx.moveTo(px + plankW * 0.7, by + 5); ctx.lineTo(px + plankW * 0.7, by + bh - 5);
        ctx.stroke();
        ctx.fillStyle = '#3B2F2F';
        ctx.beginPath();
        ctx.arc(px + plankW * 0.5, by + 5, 1.3, 0, Math.PI * 2);
        ctx.arc(px + plankW * 0.5, by + bh - 7, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 4. Brief scorched ground craters from Fireball impacts
    for (const sm of G.scorchMarks) {
      const pt = worldToScreen(sm.x, sm.y);
      const frac = Math.min(1, sm.life / sm.maxLife);
      const sg = ctx.createRadialGradient(pt.sx, pt.sy, 2, pt.sx, pt.sy, sm.radius * t);
      sg.addColorStop(0, `rgba(22, 16, 12, ${0.58 * frac})`);
      sg.addColorStop(0.6, `rgba(46, 30, 18, ${0.32 * frac})`);
      sg.addColorStop(1, 'rgba(20, 14, 10, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(pt.sx, pt.sy, sm.radius * t, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawFloatingDeployLabel(sx, sy, title, sub, elixirNote = '') {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (elixirNote) {
      ctx.font = '900 13px "Noto Sans TC", sans-serif';
      ctx.strokeStyle = '#180826';
      ctx.lineWidth = 3.6;
      ctx.strokeText(elixirNote, sx, sy - 23);
      ctx.fillStyle = '#FF8CFF';
      ctx.fillText(elixirNote, sx, sy - 23);
    }
    ctx.font = '900 13px "Noto Sans TC", sans-serif';
    ctx.strokeStyle = '#0B1220';
    ctx.lineWidth = 3.8;
    ctx.strokeText(title, sx, sy - 7);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(title, sx, sy - 7);

    ctx.font = '900 11px "Noto Sans TC", sans-serif';
    ctx.strokeText(sub, sx, sy + 7);
    ctx.fillStyle = '#FFE066';
    ctx.fillText(sub, sx, sy + 7);
    ctx.restore();
  }

  // Draw crisp solid red border along the enemy forbidden frontier ONLY (never boxes the river strip!)
  function drawForbiddenRedBorder() {
    const redLeft = getTower('RED', 'PRINCESS', 'LEFT');
    const redRight = getTower('RED', 'PRINCESS', 'RIGHT');
    const leftUnlocked = redLeft && !redLeft.alive;
    const rightUnlocked = redRight && !redRight.alive;

    const p = (wx, wy) => worldToScreen(wx, wy);
    ctx.save();
    ctx.strokeStyle = '#FF2A2A';
    ctx.lineWidth = 2.6;
    ctx.beginPath();

    if (!leftUnlocked && !rightUnlocked) {
      const a = p(0, 15), b = p(18, 15);
      ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy);
    } else if (leftUnlocked && !rightUnlocked) {
      const pts = [p(0, 21), p(9, 21), p(9, 15), p(18, 15)];
      ctx.moveTo(pts[0].sx, pts[0].sy);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].sx, pts[i].sy);
    } else if (!leftUnlocked && rightUnlocked) {
      const pts = [p(0, 15), p(9, 15), p(9, 21), p(18, 21)];
      ctx.moveTo(pts[0].sx, pts[0].sy);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].sx, pts[i].sy);
    } else {
      const a = p(0, 21), b = p(18, 21);
      ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawDeployOverlay(card) {
    const t = view.tile;
    const ox = view.ox;
    const oy = view.oy;
    const isSpell = card.category === 'SPELL';

    const localTeam = getLocalTeam();
    const enemyTeam = localTeam === 'BLUE' ? 'RED' : 'BLUE';
    const flipped = isPerspectiveFlipped();

    ctx.save();
    if (!isSpell) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 0.8;
      for (let x = 0; x <= CONFIG.gridW; x++) {
        ctx.beginPath(); ctx.moveTo(ox + x * t, oy); ctx.lineTo(ox + x * t, oy + CONFIG.gridH * t); ctx.stroke();
      }
      for (let y = 0; y <= CONFIG.gridH; y++) {
        ctx.beginPath(); ctx.moveTo(ox, oy + y * t); ctx.lineTo(ox + CONFIG.gridW * t, oy + y * t); ctx.stroke();
      }

      const enemyLeftT = getTower(enemyTeam, 'PRINCESS', 'LEFT');
      const enemyRightT = getTower(enemyTeam, 'PRINCESS', 'RIGHT');
      const leftPocketOpen = enemyLeftT && !enemyLeftT.alive;
      const rightPocketOpen = enemyRightT && !enemyRightT.alive;

      ctx.fillStyle = 'rgba(232, 36, 36, 0.34)';
      for (let gx = 0; gx < CONFIG.gridW; gx++) {
        for (let gy = 0; gy < CONFIG.gridH; gy++) {
          // Keep river strip clean/uncolored on unlocked pocket side (Smart Clamping still snaps to nearest bank!)
          if (gy === 15 || gy === 16) {
            if ((gx < 9 && leftPocketOpen) || (gx >= 9 && rightPocketOpen)) continue;
          }
          if (!isTileValidForDeploy(localTeam, card, gx + 0.5, gy + 0.5)) {
            const dispGx = flipped ? (CONFIG.gridW - 1 - gx) : gx;
            const dispGy = flipped ? (CONFIG.gridH - 1 - gy) : gy;
            const sy = oy + (CONFIG.gridH - 1 - dispGy) * t;
            ctx.fillRect(ox + dispGx * t, sy, t, t);
          }
        }
      }
      if (!flipped) drawForbiddenRedBorder();
    }

    const showPreview = (G.dragging && G.dragOverArena) || (!G.dragging && G.selectedSlot !== null && G.hoverOverArena);
    if (showPreview) {
      const rawX = G.dragging ? G.dragWorldX : G.hoverWorldX;
      const rawY = G.dragging ? G.dragWorldY : G.hoverWorldY;
      const clamped = clampToNearestValidTile(rawX, rawY, localTeam, card);
      const pt = worldToScreen(clamped.x, clamped.y);
      const curElixir = Math.floor(G.players[localTeam].elixir + 1e-6);
      const elixirNote = curElixir < card.elixirCost ? `${curElixir}/${card.elixirCost} 💧` : '';

      if (isSpell) {
        const radPx = card.stats.radius * t;
        ctx.fillStyle = 'rgba(96, 185, 255, 0.20)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, radPx, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner pulsing target ring + HD spell icon preview!
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.75)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, radPx * 0.55, 0, Math.PI * 2);
        ctx.stroke();

        if (window.CR_ASSETS) {
          const spellSpr = (card.cardId === 'fireball') ? CR_ASSETS.getBattleSprite('fireball_proj')
            : (card.cardId === 'rocket') ? CR_ASSETS.getBattleSprite('rocket_proj')
            : CR_ASSETS.getCardImage(card.cardId);
          if (spellSpr && spellSpr.naturalWidth > 0) {
            ctx.save();
            ctx.globalAlpha = 0.76;
            const iconSz = t * 2.6;
            ctx.beginPath();
            ctx.arc(pt.sx, pt.sy, iconSz * 0.5, 0, Math.PI * 2);
            ctx.clip();
            ctx.drawImage(spellSpr, pt.sx - iconSz * 0.5, pt.sy - iconSz * 0.5, iconSz, iconSz);
            ctx.restore();
          }
        }

        const spellElixirNote = curElixir < card.elixirCost
          ? `${curElixir}/${card.elixirCost} 💧`
          : `${card.elixirCost}/${card.elixirCost} 💧`;
        drawFloatingDeployLabel(pt.sx, pt.sy - radPx - 14, card.name, '11級', spellElixirNote);
      } else {
        // White snap tile box
        ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.2;
        ctx.fillRect(pt.sx - t * 0.5, pt.sy - t * 0.5, t, t);
        ctx.strokeRect(pt.sx - t * 0.5, pt.sy - t * 0.5, t, t);

        // Goblin Hut displays its 6.0-tile passive trigger range dashed circle on deploy!
        if (card.cardId === 'goblin_hut' && card.stats.triggerRange) {
          ctx.setLineDash([6, 4]);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
          ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, card.stats.triggerRange * t, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);
        }
        if (card.cardId === 'mortar') {
          ctx.setLineDash([6, 4]);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(pt.sx, pt.sy, card.stats.range * t, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 80, 80, 0.9)';
          ctx.fillStyle = 'rgba(255, 50, 50, 0.14)';
          ctx.beginPath(); ctx.arc(pt.sx, pt.sy, card.stats.minRange * t, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.setLineDash([]);
        }
        // Building 3x3 footprint preview box
        if (card.category === 'BUILDING') {
          ctx.fillStyle = 'rgba(43, 136, 255, 0.28)';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.fillRect(pt.sx - t * 1.5, pt.sy - t * 1.5, t * 3, t * 3);
          ctx.strokeRect(pt.sx - t * 1.5, pt.sy - t * 1.5, t * 3, t * 3);
        }

        // Unified HD 3D Ghost Preview (72% opacity + placement aura ring, 100% matching spawned unit/building!)
        drawHDGhostPreview(card, clamped.x, clamped.y, 'BLUE', 0.72);

        const labelOffsetY = card.stats.movementLayer === 'AIR' ? (t * 2.95) : (t * 2.15);
        drawFloatingDeployLabel(pt.sx, pt.sy - labelOffsetY, card.name, '11級', elixirNote);
      }
    }
    ctx.restore();
  }

  // Unified HD 2.5D Multi-Directional Ghost Preview for BOTH drag-placement AND Stage 1 (1.0s) cast delay!
  function drawHDGhostPreview(card, wx, wy, team, alphaVal = 0.72) {
    if (!card) return;
    const t = view.tile;
    const isBlue = team === 'BLUE';
    const auraFill = isBlue ? 'rgba(56, 189, 248, 0.24)' : 'rgba(248, 113, 113, 0.24)';
    const auraStroke = isBlue ? 'rgba(125, 211, 252, 0.92)' : 'rgba(252, 165, 165, 0.92)';
    const nowMs = performance.now();

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (card.category === 'BUILDING') {
      const pt = worldToScreen(wx, wy);
      const bm = window.CR_CHAR_25D ? CR_CHAR_25D.computeBuildingMetrics(t) : { auraRx: t * 1.45, auraRy: t * 0.78, bUnit: t * 1.2 };
      ctx.fillStyle = auraFill;
      ctx.strokeStyle = auraStroke;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(pt.sx, pt.sy + bm.bUnit * 0.36, bm.auraRx, bm.auraRy, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      if (window.CR_CHAR_25D) {
        CR_CHAR_25D.drawBuilding(ctx, {
          cardId: card.cardId,
          team,
          sx: pt.sx,
          sy: pt.sy,
          tile: t,
          aimAngle: isBlue ? Math.PI * 0.5 : -Math.PI * 0.5,
          nowMs,
          alpha: alphaVal
        });
      }
      ctx.restore();
      return;
    }

    const formation = card.formation || [[0, 0]];
    const flipY = team === 'RED' ? -1 : 1;
    const isAir = card.stats.movementLayer === 'AIR';
    const um = window.CR_CHAR_25D
      ? CR_CHAR_25D.computeUnitMetrics(card.cardId, card.stats.collisionRadius || 0.45, t, 1)
      : { scalePx: t / 22, footRad: 12, bodyLift: 3 };
    const scalePx = um.scalePx;
    const footRad = um.footRad;
    const defaultFacing = isBlue ? Math.PI * 0.5 : -Math.PI * 0.5;

    const baseWx = card.cardId === 'royal_recruits' ? Math.max(7.2, Math.min(10.8, wx)) : wx;
    for (let idx = 0; idx < formation.length; idx++) {
      const [fx, fy] = formation[idx];
      const ux = Math.max(0.5, Math.min(17.5, baseWx + fx));
      const uy = wy + fy * flipY;
      const groundPt = worldToScreen(ux, uy);
      const pt = worldToScreen(ux, uy + (isAir ? 1.55 : 0));

      // Glowing placement ground aura ring (100% synced with live battlefield footRad!)
      ctx.globalAlpha = Math.min(1, alphaVal + 0.14);
      ctx.fillStyle = auraFill;
      ctx.strokeStyle = auraStroke;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(groundPt.sx, groundPt.sy + (isAir ? 0 : footRad * 0.32), footRad * 1.36, footRad * 0.66, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Exact 1:1 2.5D Multi-Directional Ghost Unit (BACK view for Blue north push, FRONT for Red!)
      ctx.globalAlpha = 1;
      if (window.CR_CHAR_25D) {
        CR_CHAR_25D.drawUnit(ctx, {
          cardId: card.cardId,
          team,
          sx: pt.sx,
          sy: pt.sy - um.bodyLift,
          scalePx,
          facingAngle: defaultFacing,
          walkPhase: 0,
          moving: false,
          isAttacking: false,
          hasShield: Boolean(card.stats && card.stats.shieldHp),
          nowMs,
          unitId: idx + 1,
          alpha: alphaVal
        });
      }
    }
    ctx.restore();
  }

  // Stage 1 (1.0s sync delay): renders the exact HD 3D ghost preview on ground (zero old grey pawns!)
  function drawPendingCastClock(c) {
    if (!c.card) return;
    drawHDGhostPreview(c.card, c.x, c.y, getVisualTeam(c.team), 0.65);
  }

  // Stage 2 (1.0s deploy clock): Blue/Red gold-bordered circular clock with clockwise white sector under unit's feet
  function drawDeployClockAtFeet(sx, sy, team, progress) {
    const r = Math.max(7.5, view.tile * 0.46);
    ctx.save();
    ctx.fillStyle = team === 'BLUE' ? '#1A56C4' : '#B81D1D';
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();

    // Clockwise sweeping white pie
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.arc(sx, sy, r - 2, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
    ctx.closePath();
    ctx.fill();

    // Gold metallic clock bezel
    ctx.strokeStyle = '#FFD43B';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawTowerRubble(tower) {
    const pt = worldToScreen(tower.x, tower.y);
    const sz = tower.radius * 2 * view.tile;
    ctx.save();
    // Scorched dark crater
    ctx.fillStyle = 'rgba(28, 22, 18, 0.78)';
    ctx.beginPath();
    ctx.roundRect(pt.sx - sz * 0.46, pt.sy - sz * 0.44, sz * 0.92, sz * 0.88, 9);
    ctx.fill();
    // Broken bricks & wood splinters
    ctx.fillStyle = '#6B645C';
    ctx.fillRect(pt.sx - sz * 0.32, pt.sy - sz * 0.24, sz * 0.25, sz * 0.16);
    ctx.fillRect(pt.sx + sz * 0.08, pt.sy + sz * 0.04, sz * 0.24, sz * 0.18);
    ctx.fillStyle = '#4B453F';
    ctx.fillRect(pt.sx - sz * 0.12, pt.sy + sz * 0.12, sz * 0.22, sz * 0.15);
    ctx.fillStyle = '#8C5B32';
    ctx.fillRect(pt.sx + sz * 0.05, pt.sy - sz * 0.22, sz * 0.2, sz * 0.08);
    ctx.restore();
  }

  // Helper: 3D Golden Crown Level 11 Crest (matching 82156.jpg!)
  function drawGoldenCrownBadge(cx, cy, size = 15) {
    ctx.save();
    ctx.translate(cx, cy);
    const hs = size * 0.5;
    ctx.fillStyle = '#FFD43B';
    ctx.strokeStyle = '#5C3A00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-hs, hs * 0.85);
    ctx.lineTo(-hs * 1.08, -hs * 0.75);
    ctx.lineTo(-hs * 0.42, -hs * 0.25);
    ctx.lineTo(0, -hs * 0.95);
    ctx.lineTo(hs * 0.42, -hs * 0.25);
    ctx.lineTo(hs * 1.08, -hs * 0.75);
    ctx.lineTo(hs, hs * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.font = '900 9.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#3B2200';
    ctx.lineWidth = 2.4;
    ctx.strokeText('11', 0, 2);
    ctx.fillStyle = '#FFFCE6';
    ctx.fillText('11', 0, 2);
    ctx.restore();
  }

  // Helper: 1:1 Clash Royale Tower HP Bar (Golden Crown 11 + Two-Tone Split Bar + Bold White Number)
  function drawTowerHpBar(tower, pt, w, h) {
    const isBlue = tower.team === 'BLUE';
    // Dormant King Tower hides HP bar and only displays the golden 11 crown badge below the tower!
    if (tower.kind === 'KING' && tower.state === 'DORMANT') {
      const badgeY = isBlue ? (pt.sy + h * 0.56) : (pt.sy - h * 0.58);
      drawGoldenCrownBadge(pt.sx, badgeY, 17);
      return;
    }

    const t = view.tile;
    const barW = tower.kind === 'KING' ? t * 3.1 : t * 2.55;
    const barH = 10;
    const bx = pt.sx - barW * 0.5 + 5;
    const by = Math.max(view.oy + 14, pt.sy - h * 0.72);
    const ratio = Math.max(0, tower.hp / tower.maxHp);
    const dispRatio = Math.max(ratio, tower.displayHp / tower.maxHp);

    // Outer dark navy frame
    ctx.fillStyle = '#0D1526';
    ctx.beginPath(); ctx.roundRect(bx - 1.5, by - 1.5, barW + 3, barH + 3, 4); ctx.fill();

    // Delayed white damage bar
    if (dispRatio > ratio + 0.002) {
      ctx.fillStyle = '#FFF5D6';
      ctx.beginPath(); ctx.roundRect(bx, by, barW * dispRatio, barH, 3); ctx.fill();
    }

    // Two-tone split HP fill (bright top half, deep bottom half)
    const fillW = barW * ratio;
    if (fillW > 0.5) {
      ctx.save();
      ctx.beginPath(); ctx.roundRect(bx, by, fillW, barH, 3); ctx.clip();
      ctx.fillStyle = isBlue ? '#4DB8FF' : '#FF6666';
      ctx.fillRect(bx, by, fillW, barH * 0.5);
      ctx.fillStyle = isBlue ? '#0E73E0' : '#D91E1E';
      ctx.fillRect(bx, by + barH * 0.5, fillW, barH * 0.5);
      ctx.restore();
    }

    // Left 3D Golden Crown 11 Badge
    drawGoldenCrownBadge(bx - 5, by + barH * 0.5, 16);

    // Bold white-text dark-outline HP number
    ctx.font = '900 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#0B162C';
    ctx.lineWidth = 3.2;
    ctx.strokeText(Math.ceil(tower.hp), bx + barW * 0.48, by + barH * 0.55);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(Math.ceil(tower.hp), bx + barW * 0.48, by + barH * 0.55);
  }

  function drawTower(tower, alpha) {
    const pt = worldToScreen(tower.x, tower.y);
    const t = view.tile;
    const w = tower.radius * 2 * t;
    const h = tower.radius * 2 * t;
    const isBlue = tower.team === 'BLUE';
    const teamColor = isBlue ? '#2B88FF' : '#E83535';
    const teamDark = isBlue ? '#1550A6' : '#961919';
    const aim = lerpAngle(tower.prevAimAngle, tower.aimAngle, alpha);

    ctx.save();
    // Bottom-left cast shadow
    ctx.fillStyle = 'rgba(18, 35, 10, 0.36)';
    ctx.beginPath();
    ctx.roundRect(pt.sx - w * 0.52 - 3, pt.sy - h * 0.4 + 6, w * 0.98, h * 0.94, 7);
    ctx.fill();

    // Stone tower walls (#9AA4B2)
    ctx.fillStyle = '#9AA4B2';
    ctx.strokeStyle = '#434E5E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pt.sx - w * 0.46, pt.sy - h * 0.54, w * 0.92, h * 0.96, 5);
    ctx.fill(); ctx.stroke();

    // Side team drapes hanging down left & right sides (matching 82156.jpg!)
    ctx.fillStyle = teamColor;
    ctx.fillRect(pt.sx - w * 0.49, pt.sy - h * 0.22, w * 0.14, h * 0.42);
    ctx.fillRect(pt.sx + w * 0.35, pt.sy - h * 0.22, w * 0.14, h * 0.42);
    ctx.fillStyle = teamDark;
    ctx.fillRect(pt.sx - w * 0.24, pt.sy + h * 0.08, w * 0.48, h * 0.28);

    // Wooden ladder leaning on rear wall of Princess Tower (matching 82156.jpg!)
    if (tower.kind === 'PRINCESS') {
      const lx = pt.sx - w * 0.12;
      const ly = isBlue ? (pt.sy + h * 0.14) : (pt.sy - h * 0.52);
      const lh = h * 0.34;
      ctx.fillStyle = '#A67B4B';
      ctx.fillRect(lx, ly, 3.5, lh);
      ctx.fillRect(lx + w * 0.2, ly, 3.5, lh);
      ctx.fillStyle = '#C49A6C';
      ctx.fillRect(lx, ly + lh * 0.28, w * 0.23, 2.5);
      ctx.fillRect(lx, ly + lh * 0.65, w * 0.23, 2.5);
    }

    // Light stone top platform + 4 raised corner merlons (#EEF2F6)
    ctx.fillStyle = '#CBD3DE';
    ctx.beginPath();
    ctx.roundRect(pt.sx - w * 0.42, pt.sy - h * 0.56, w * 0.84, h * 0.62, 4);
    ctx.fill();
    ctx.strokeStyle = '#5C697D'; ctx.lineWidth = 1.4; ctx.stroke();

    const merlon = w * 0.22;
    ctx.fillStyle = '#EEF2F6';
    ctx.strokeStyle = '#6B778C'; ctx.lineWidth = 1.2;
    [
      [pt.sx - w * 0.47, pt.sy - h * 0.60],
      [pt.sx + w * 0.47 - merlon, pt.sy - h * 0.60],
      [pt.sx - w * 0.47, pt.sy - h * 0.12],
      [pt.sx + w * 0.47 - merlon, pt.sy - h * 0.12]
    ].forEach(([mx, my]) => {
      ctx.beginPath(); ctx.roundRect(mx, my, merlon, merlon * 0.85, 2.5); ctx.fill(); ctx.stroke();
    });

    if (tower.kind === 'PRINCESS') {
      // Tower Princess: dark black-brown hair, silver-white small crown, team dress, rotating wooden bow
      const py = pt.sy - h * 0.31;
      ctx.fillStyle = teamColor;
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(pt.sx, py + 4, t * 0.46, t * 0.34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Black-brown hair
      ctx.fillStyle = '#2B1E1B';
      ctx.beginPath(); ctx.arc(pt.sx, py - 2, t * 0.38, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FCD4B4';
      ctx.beginPath(); ctx.arc(pt.sx, py - 1, t * 0.25, 0, Math.PI * 2); ctx.fill();
      // Silver-white small crown (matching 82156.jpg!)
      ctx.fillStyle = '#E8F2FF';
      ctx.strokeStyle = '#5A6D8A'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pt.sx - 5.5, py - 5); ctx.lineTo(pt.sx - 3.5, py - 10.5); ctx.lineTo(pt.sx, py - 7.5);
      ctx.lineTo(pt.sx + 3.5, py - 10.5); ctx.lineTo(pt.sx + 5.5, py - 5); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Rotating wooden bow
      const pull = tower.recoilAnim > 0 ? -3 : 0;
      ctx.save();
      ctx.translate(pt.sx, py);
      ctx.rotate(-aim);
      ctx.strokeStyle = '#8C5220'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(t * 0.36, 0, t * 0.42, -0.95, 0.95); ctx.stroke();
      ctx.strokeStyle = '#F5E6CA'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(t * 0.56, -t * 0.33); ctx.lineTo(t * 0.38 + pull, 0); ctx.lineTo(t * 0.56, t * 0.33); ctx.stroke();
      ctx.restore();
    } else {
      const py = pt.sy - h * 0.28;
      // Team-colored cannon hatch lid on King Tower
      ctx.fillStyle = teamColor;
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(pt.sx, py + 2, t * 0.72, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      if (tower.state === 'DORMANT') {
        ctx.fillStyle = '#F9C9A2';
        ctx.beginPath(); ctx.arc(pt.sx, py - 2, t * 0.38, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFD43B';
        ctx.strokeStyle = '#8F5B00'; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(pt.sx - 9, py - 6); ctx.lineTo(pt.sx - 6, py - 15); ctx.lineTo(pt.sx, py - 10);
        ctx.lineTo(pt.sx + 6, py - 15); ctx.lineTo(pt.sx + 9, py - 6); ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else {
        // Raised dark steel cannon
        const rise = tower.state === 'ACTIVATING' ? (1 - tower.activateTimer) : 1;
        ctx.save();
        ctx.translate(pt.sx, py - rise * 4);
        ctx.rotate(-aim);
        ctx.fillStyle = '#242D3B';
        ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(-t * 0.42, -t * 0.32, t * 1.2, t * 0.64, 5); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }

    // Spell Target Highlight & Hit Flash
    let spellTargetLit = false;
    if (G.spellHighlight && tower.team === 'RED' && tower.alive) {
      if (Math.hypot(tower.x - G.spellHighlight.x, tower.y - G.spellHighlight.y) <= G.spellHighlight.radius + tower.radius) {
        spellTargetLit = true;
      }
    }
    if (tower.hitFlash > 0 || spellTargetLit) {
      const pulse = spellTargetLit ? (0.42 + 0.34 * Math.sin(performance.now() * 0.016)) : ((tower.hitFlash / 0.09) * 0.55);
      ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
      ctx.beginPath();
      ctx.roundRect(pt.sx - w * 0.46, pt.sy - h * 0.58, w * 0.92, h * 1.0, 6);
      ctx.fill();
      if (spellTargetLit) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      }
    }

    // Draw unified Golden Crown 11 + Two-Tone Split HP Bar
    drawTowerHpBar(tower, pt, w, h);
    ctx.restore();
  }

  const BUILDING_RENDERERS = {
    cannon(ctx, b, pt, sz, isBlue, teamColor, teamDark) {
      // Cross-shaped timber carriage exposing green grass in all 4 corners!
      const recoil = b.recoilTimer > 0 ? Math.sin((b.recoilTimer / 0.24) * Math.PI) * (sz * 0.12) : 0;
      ctx.save();
      ctx.translate(pt.sx, pt.sy);
      // Cast shadow matching cross carriage
      ctx.fillStyle = 'rgba(18, 35, 10, 0.34)';
      ctx.beginPath(); ctx.ellipse(-4, 6, sz * 0.44, sz * 0.32, 0, 0, Math.PI * 2); ctx.fill();
      // Diagonal wooden X-legs (exposing green grass around!)
      for (const ang of [Math.PI * 0.25, -Math.PI * 0.25]) {
        ctx.save(); ctx.rotate(ang);
        ctx.fillStyle = '#9E622E'; ctx.strokeStyle = '#3B1E08'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(-sz * 0.46, -sz * 0.11, sz * 0.92, sz * 0.22, 4); ctx.fill(); ctx.stroke();
        // Rope bindings at ends
        ctx.fillStyle = '#D9B67A';
        ctx.fillRect(-sz * 0.42, -sz * 0.11, sz * 0.10, sz * 0.22);
        ctx.fillRect(sz * 0.32, -sz * 0.11, sz * 0.10, sz * 0.22);
        ctx.restore();
      }
      // Central wooden turntable hub
      ctx.fillStyle = '#B8763C'; ctx.strokeStyle = '#3B1E08'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, sz * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // 360-degree rotating thick dark-iron cannon barrel + twin team rings
      ctx.save();
      ctx.rotate(-(b.aimAngle !== undefined ? b.aimAngle : (isBlue ? Math.PI / 2 : -Math.PI / 2)));
      ctx.translate(-recoil, 0);
      // Barrel shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
      ctx.beginPath(); ctx.roundRect(-sz * 0.32, -sz * 0.14 + 4, sz * 0.78, sz * 0.32, 6); ctx.fill();
      // Main cylindrical barrel with metallic gradient
      const bg = ctx.createLinearGradient(0, -sz * 0.17, 0, sz * 0.17);
      bg.addColorStop(0, '#64748B'); bg.addColorStop(0.32, '#94A3B8'); bg.addColorStop(0.7, '#334155'); bg.addColorStop(1, '#1E293B');
      ctx.fillStyle = bg; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.roundRect(-sz * 0.30, -sz * 0.16, sz * 0.72, sz * 0.32, 7); ctx.fill(); ctx.stroke();
      // Breech knob
      ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.arc(-sz * 0.32, 0, sz * 0.09, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Two bright team-colored metallic rings
      ctx.fillStyle = teamColor; ctx.strokeStyle = teamDark; ctx.lineWidth = 1.2;
      ctx.fillRect(-sz * 0.16, -sz * 0.17, sz * 0.10, sz * 0.34); ctx.strokeRect(-sz * 0.16, -sz * 0.17, sz * 0.10, sz * 0.34);
      ctx.fillRect(sz * 0.08, -sz * 0.17, sz * 0.10, sz * 0.34); ctx.strokeRect(sz * 0.08, -sz * 0.17, sz * 0.10, sz * 0.34);
      // Flared muzzle rim & dark hollow bore
      ctx.fillStyle = '#475569'; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(sz * 0.36, -sz * 0.20, sz * 0.13, sz * 0.40, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#090D16';
      ctx.beginPath(); ctx.ellipse(sz * 0.48, 0, sz * 0.05, sz * 0.13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.restore();
    },

    mortar(ctx, b, pt, sz, isBlue, teamColor, teamDark) {
      // Bright orange-wood angled frame + silver iron brackets + huge stubby wide black-bore barrel with thick team collar!
      const recoil = b.recoilTimer > 0 ? Math.sin((b.recoilTimer / 0.24) * Math.PI) * (sz * 0.08) : 0;
      ctx.save();
      ctx.translate(pt.sx, pt.sy);
      // Compact ground cast shadow (grass exposed all around)
      ctx.fillStyle = 'rgba(18, 35, 10, 0.36)';
      ctx.beginPath(); ctx.ellipse(-4, 6, sz * 0.46, sz * 0.38, 0, 0, Math.PI * 2); ctx.fill();

      // Bright orange timber side supports & silver iron cleats
      ctx.fillStyle = '#E67E22'; ctx.strokeStyle = '#5A2D0C'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-sz * 0.44, -sz * 0.18, sz * 0.18, sz * 0.48, 4); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(sz * 0.26, -sz * 0.18, sz * 0.18, sz * 0.48, 4); ctx.fill(); ctx.stroke();
      // Silver-gray iron straps & loops
      ctx.fillStyle = '#94A3B8'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.5;
      ctx.fillRect(-sz * 0.46, -sz * 0.02, sz * 0.22, sz * 0.12); ctx.strokeRect(-sz * 0.46, -sz * 0.02, sz * 0.22, sz * 0.12);
      ctx.fillRect(sz * 0.24, -sz * 0.02, sz * 0.22, sz * 0.12); ctx.strokeRect(sz * 0.24, -sz * 0.02, sz * 0.22, sz * 0.12);
      // Lower wooden crossbeam
      ctx.fillStyle = '#C96A1B';
      ctx.fillRect(-sz * 0.32, sz * 0.18, sz * 0.64, sz * 0.14); ctx.strokeRect(-sz * 0.32, sz * 0.18, sz * 0.64, sz * 0.14);

      // Huge chunky wide Mortar pot aimed toward target (stubby & gaping, completely distinct from Cannon!)
      const ang = b.aimAngle !== undefined ? b.aimAngle : (isBlue ? Math.PI / 2 : -Math.PI / 2);
      const aimOffX = Math.cos(ang) * (sz * 0.09 - recoil);
      const aimOffY = -Math.sin(ang) * (sz * 0.09 - recoil);
      // Lower steel barrel body
      ctx.fillStyle = '#475569'; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, sz * 0.04, sz * 0.33, sz * 0.30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Thick bright team-colored beveled collar ring
      ctx.fillStyle = teamColor; ctx.strokeStyle = teamDark; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(aimOffX, -sz * 0.08 + aimOffY, sz * 0.34, sz * 0.27, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Thick silver outer muzzle lip
      ctx.fillStyle = '#CBD5E1'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(aimOffX, -sz * 0.14 + aimOffY, sz * 0.29, sz * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Giant dark black gaping bore!
      ctx.fillStyle = '#090D16';
      ctx.beginPath(); ctx.ellipse(aimOffX, -sz * 0.14 + aimOffY, sz * 0.21, sz * 0.15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    },

    bomb_tower(ctx, b, pt, sz, isBlue, teamColor, teamDark) {
      // Octagonal spiked gray stone foundation + wooden tower with hemp ropes + skeleton bomber with aviator cap, gold goggles & lit black bomb!
      ctx.save();
      ctx.translate(pt.sx, pt.sy);
      // Octagonal cast shadow
      ctx.fillStyle = 'rgba(18, 35, 10, 0.36)';
      ctx.beginPath(); ctx.ellipse(-4, 7, sz * 0.50, sz * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      // Octagonal gray stone base with outward stone spikes
      ctx.fillStyle = '#94A3B8'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const rx = Math.cos(a) * sz * 0.48, ry = Math.sin(a) * sz * 0.44 + sz * 0.05;
        if (i === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Stone spikes at 4 corners
      ctx.fillStyle = '#CBD5E1';
      for (const [sx, sy] of [[-0.45, -0.25], [0.45, -0.25], [-0.45, 0.32], [0.45, 0.32]]) {
        ctx.beginPath(); ctx.arc(sx * sz, sy * sz, sz * 0.09, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // Mid-tier thick coiled hemp rope collar
      ctx.fillStyle = '#D6B278'; ctx.strokeStyle = '#6B4C24'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-sz * 0.34, -sz * 0.10, sz * 0.68, sz * 0.36, 8); ctx.fill(); ctx.stroke();
      // Elevated dark-brown wooden watch platform
      ctx.fillStyle = '#9C6230'; ctx.strokeStyle = '#3B1E08'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-sz * 0.30, -sz * 0.34, sz * 0.60, sz * 0.46, 5); ctx.fill(); ctx.stroke();
      // Team-colored cloth stripe across front of platform
      ctx.fillStyle = teamColor; ctx.strokeStyle = teamDark; ctx.lineWidth = 1.2;
      ctx.fillRect(-sz * 0.09, -sz * 0.33, sz * 0.18, sz * 0.44);

      // Bomber skeleton perched on top holding big lit black bomb!
      // Skeleton head + aviator cap
      ctx.fillStyle = '#F8FAFC'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(-sz * 0.05, -sz * 0.20, sz * 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = teamColor;
      ctx.beginPath(); ctx.arc(-sz * 0.05, -sz * 0.24, sz * 0.15, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Two bright golden round goggles
      ctx.fillStyle = '#FFD43B'; ctx.strokeStyle = '#7A4D00'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(-sz * 0.11, -sz * 0.20, sz * 0.065, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(sz * 0.01, -sz * 0.20, sz * 0.065, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Big black round bomb with burning spark fuse
      ctx.fillStyle = '#1E293B'; ctx.strokeStyle = '#090D16'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(sz * 0.18, -sz * 0.12, sz * 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#64748B'; ctx.beginPath(); ctx.arc(sz * 0.14, -sz * 0.16, sz * 0.04, 0, Math.PI * 2); ctx.fill();
      // Sizzling fuse spark
      const spk = 0.8 + Math.sin(performance.now() * 0.03) * 0.3;
      ctx.fillStyle = '#FF7B00'; ctx.beginPath(); ctx.arc(sz * 0.26, -sz * 0.26, sz * 0.07 * spk, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF9C4'; ctx.beginPath(); ctx.arc(sz * 0.26, -sz * 0.26, sz * 0.035 * spk, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    },

    inferno_tower(ctx, b, pt, sz, isBlue, teamColor, teamDark) {
      // Circular cracked volcanic black rock pit with glowing lava + slender dark stone pillar + twin team-colored wing prongs + pulsing white-yellow-orange fireball!
      const pulse = 1 + Math.sin(performance.now() * 0.012) * 0.12;
      ctx.save();
      ctx.translate(pt.sx, pt.sy);
      // Circular shadow (exposes green grass cleanly!)
      ctx.fillStyle = 'rgba(18, 35, 10, 0.36)';
      ctx.beginPath(); ctx.ellipse(-3, 6, sz * 0.46, sz * 0.38, 0, 0, Math.PI * 2); ctx.fill();
      // Circular cracked black obsidian rock ring
      ctx.fillStyle = '#3B3442'; ctx.strokeStyle = '#14101A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, sz * 0.12, sz * 0.42, sz * 0.32, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Glowing molten lava pit & cracks inside base
      const lg = ctx.createRadialGradient(0, sz * 0.12, 2, 0, sz * 0.12, sz * 0.30);
      lg.addColorStop(0, '#FFF59D'); lg.addColorStop(0.5, '#FF6A00'); lg.addColorStop(1, 'rgba(180, 20, 0, 0.3)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.ellipse(0, sz * 0.12, sz * 0.29, sz * 0.21, 0, 0, Math.PI * 2); ctx.fill();
      // Slender dark stone spire
      ctx.fillStyle = '#4A4458'; ctx.strokeStyle = '#181422'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-sz * 0.14, sz * 0.14); ctx.lineTo(-sz * 0.10, -sz * 0.28);
      ctx.lineTo(sz * 0.10, -sz * 0.28); ctx.lineTo(sz * 0.14, sz * 0.14);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Twin team-colored winged metal clamps at top
      ctx.fillStyle = teamColor; ctx.strokeStyle = teamDark; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-sz * 0.10, -sz * 0.16); ctx.lineTo(-sz * 0.30, -sz * 0.38); ctx.lineTo(-sz * 0.16, -sz * 0.44); ctx.lineTo(-sz * 0.06, -sz * 0.26); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sz * 0.10, -sz * 0.16); ctx.lineTo(sz * 0.30, -sz * 0.38); ctx.lineTo(sz * 0.16, -sz * 0.44); ctx.lineTo(sz * 0.06, -sz * 0.26); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Pulsing hovering white-yellow-orange fireball eye
      const fbR = sz * 0.24 * pulse;
      const fg = ctx.createRadialGradient(0, -sz * 0.34, 1, 0, -sz * 0.34, fbR);
      fg.addColorStop(0, '#FFFFFF'); fg.addColorStop(0.38, '#FFE066'); fg.addColorStop(0.72, '#FF6A00'); fg.addColorStop(1, 'rgba(255,40,0,0)');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, -sz * 0.34, fbR, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    },

    tombstone(ctx, b, pt, sz, isBlue, teamColor, teamDark) {
      // Cracked pale-gray arched gravestone with carved white skull + glowing cyan-blue spectral pit & open wooden trapdoors!
      const glow = 0.78 + Math.sin(performance.now() * 0.009) * 0.22;
      ctx.save();
      ctx.translate(pt.sx, pt.sy);
      // Soft ground shadow
      ctx.fillStyle = 'rgba(18, 35, 10, 0.34)';
      ctx.beginPath(); ctx.ellipse(-3, 6, sz * 0.44, sz * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      // Glowing cyan-blue spectral pit in lower half
      ctx.fillStyle = '#475569'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-sz * 0.32, -sz * 0.02, sz * 0.64, sz * 0.42, 6); ctx.fill(); ctx.stroke();
      const pg = ctx.createRadialGradient(0, sz * 0.18, 2, 0, sz * 0.18, sz * 0.28);
      pg.addColorStop(0, `rgba(224, 247, 255, ${glow})`);
      pg.addColorStop(0.55, `rgba(56, 189, 248, ${glow})`);
      pg.addColorStop(1, '#0369A1');
      ctx.fillStyle = pg;
      ctx.fillRect(-sz * 0.24, sz * 0.04, sz * 0.48, sz * 0.30);
      // Two opened brown wooden trapdoors flanking the pit
      ctx.fillStyle = '#8C5220'; ctx.strokeStyle = '#3B1E08'; ctx.lineWidth = 1.4;
      ctx.fillRect(-sz * 0.39, sz * 0.02, sz * 0.13, sz * 0.34); ctx.strokeRect(-sz * 0.39, sz * 0.02, sz * 0.13, sz * 0.34);
      ctx.fillRect(sz * 0.26, sz * 0.02, sz * 0.13, sz * 0.34); ctx.strokeRect(sz * 0.26, sz * 0.02, sz * 0.13, sz * 0.34);
      // Cracked pale-gray arched stone slab standing behind pit
      ctx.fillStyle = '#CBD5E1'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-sz * 0.30, -sz * 0.46, sz * 0.60, sz * 0.50, [16, 16, 3, 3]);
      ctx.fill(); ctx.stroke();
      // Team accent trim bar at base of stone
      ctx.fillStyle = teamColor;
      ctx.fillRect(-sz * 0.28, -sz * 0.04, sz * 0.56, sz * 0.07);
      // Crack line
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(sz * 0.14, -sz * 0.42); ctx.lineTo(sz * 0.08, -sz * 0.28); ctx.lineTo(sz * 0.18, -sz * 0.22); ctx.stroke();
      // Carved white mini skull on gravestone front
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(0, -sz * 0.24, sz * 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath(); ctx.arc(-sz * 0.045, -sz * 0.25, sz * 0.028, 0, Math.PI * 2); ctx.arc(sz * 0.045, -sz * 0.25, sz * 0.028, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    },

    goblin_cage(ctx, b, pt, sz, isBlue, teamColor, teamDark) {
      // 4 thick wooden corner posts + vertical silver-gray iron bars + muscular green Goblin Brawler swaying inside + big silver padlock on top!
      const swayX = Math.sin(performance.now() * 0.006 + b.id) * (sz * 0.05);
      ctx.save();
      ctx.translate(pt.sx, pt.sy);
      // Ground shadow
      ctx.fillStyle = 'rgba(18, 35, 10, 0.36)';
      ctx.beginPath(); ctx.roundRect(-sz * 0.44 - 4, -sz * 0.38 + 6, sz * 0.88, sz * 0.82, 6); ctx.fill();
      // Dark interior cage floor
      ctx.fillStyle = '#2A1D12'; ctx.strokeStyle = '#3B1E08'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-sz * 0.38, -sz * 0.34, sz * 0.76, sz * 0.72, 5); ctx.fill(); ctx.stroke();
      // Muscular green Goblin Brawler visible inside!
      ctx.fillStyle = '#78C824'; ctx.strokeStyle = '#1F3E06'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(swayX, sz * 0.06, sz * 0.24, sz * 0.20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#92E632';
      ctx.beginPath(); ctx.arc(swayX, -sz * 0.06, sz * 0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Brawler glowing yellow eyes & angry grin
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath(); ctx.arc(swayX - sz * 0.05, -sz * 0.08, 2.2, 0, Math.PI * 2); ctx.arc(swayX + sz * 0.05, -sz * 0.08, 2.2, 0, Math.PI * 2); ctx.fill();
      // Vertical silver-gray iron bars across cage front
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2.6;
      for (const bx of [-0.24, -0.08, 0.08, 0.24]) {
        ctx.beginPath(); ctx.moveTo(bx * sz, -sz * 0.36); ctx.lineTo(bx * sz, sz * 0.36); ctx.stroke();
      }
      // 4 thick wooden corner posts & top wooden rim
      ctx.strokeStyle = '#8C5220'; ctx.lineWidth = 4.2;
      ctx.strokeRect(-sz * 0.38, -sz * 0.36, sz * 0.76, sz * 0.74);
      ctx.fillStyle = '#B8763C'; ctx.strokeStyle = '#3B1E08'; ctx.lineWidth = 1.5;
      for (const [cx, cy] of [[-0.38, -0.36], [0.38, -0.36], [-0.38, 0.38], [0.38, 0.38]]) {
        ctx.beginPath(); ctx.arc(cx * sz, cy * sz, sz * 0.09, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // Team band on top beam + prominent silver padlock right on top center
      ctx.fillStyle = teamColor;
      ctx.fillRect(-sz * 0.32, -sz * 0.40, sz * 0.64, sz * 0.09);
      ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, -sz * 0.44, sz * 0.09, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#E2E8F0'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-sz * 0.12, -sz * 0.45, sz * 0.24, sz * 0.20, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.arc(0, -sz * 0.35, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    },

    goblin_hut(ctx, b, pt, sz, isBlue, teamColor, teamDark) {
      // Golden layered thatched straw roof + twin curved white bull horns + twin diagonal stone-tipped spears flanking doorway!
      ctx.save();
      ctx.translate(pt.sx, pt.sy);
      // Ground cast shadow
      ctx.fillStyle = 'rgba(18, 35, 10, 0.36)';
      ctx.beginPath(); ctx.ellipse(-4, 6, sz * 0.50, sz * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      // Wooden hut lower walls + front dark doorway
      ctx.fillStyle = '#7A4920'; ctx.strokeStyle = '#2E1808'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-sz * 0.38, -sz * 0.20, sz * 0.76, sz * 0.56, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#140E08';
      ctx.fillRect(-sz * 0.15, sz * 0.06, sz * 0.30, sz * 0.30);
      // Two big diagonal stone-tipped spears planted on left & right of doorway
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * sz * 0.36, sz * 0.10);
        ctx.rotate(side * 0.32);
        ctx.strokeStyle = '#8C5220'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, sz * 0.24); ctx.lineTo(0, -sz * 0.34); ctx.stroke();
        ctx.fillStyle = '#CBD5E1'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(0, -sz * 0.50); ctx.lineTo(-sz * 0.09, -sz * 0.28); ctx.lineTo(sz * 0.09, -sz * 0.28); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      // Twin prominent curved white bull horns sticking out from roof sides
      ctx.fillStyle = '#F8F4E6'; ctx.strokeStyle = '#4A4032'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-sz * 0.32, -sz * 0.18); ctx.quadraticCurveTo(-sz * 0.58, -sz * 0.32, -sz * 0.44, -sz * 0.48); ctx.quadraticCurveTo(-sz * 0.38, -sz * 0.28, -sz * 0.24, -sz * 0.28); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sz * 0.32, -sz * 0.18); ctx.quadraticCurveTo(sz * 0.58, -sz * 0.32, sz * 0.44, -sz * 0.48); ctx.quadraticCurveTo(sz * 0.38, -sz * 0.28, sz * 0.24, -sz * 0.28); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Golden layered thatched straw sloped roof
      const rg = ctx.createRadialGradient(4, -sz * 0.22, 3, 0, -sz * 0.12, sz * 0.48);
      rg.addColorStop(0, '#FFE885'); rg.addColorStop(0.6, '#E2A428'); rg.addColorStop(1, '#9A6310');
      ctx.fillStyle = rg; ctx.strokeStyle = '#4A2C08'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-sz * 0.44, -sz * 0.42, sz * 0.88, sz * 0.56, 10); ctx.fill(); ctx.stroke();
      // Straw shingle lines
      ctx.strokeStyle = 'rgba(110, 62, 12, 0.55)'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-sz * 0.40, -sz * 0.14); ctx.lineTo(sz * 0.40, -sz * 0.14); ctx.moveTo(-sz * 0.38, -sz * 0.28); ctx.lineTo(sz * 0.38, -sz * 0.28); ctx.stroke();
      // Team crest on roof ridge
      ctx.fillStyle = teamColor; ctx.strokeStyle = teamDark; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(-sz * 0.14, -sz * 0.36, sz * 0.28, sz * 0.14, 3); ctx.fill(); ctx.stroke();
      // Passive Dormant "Zzz" bubble
      if (b.state === 'DORMANT') {
        const floatZ = Math.sin(performance.now() * 0.005) * 3;
        ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center';
        ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2.6;
        ctx.strokeText('Zzz', sz * 0.34, -sz * 0.54 + floatZ);
        ctx.fillStyle = '#DCEEFF';
        ctx.fillText('Zzz', sz * 0.34, -sz * 0.54 + floatZ);
      }
      ctx.restore();
    }
  };

  function drawBuilding(b) {
    const pt = worldToScreen(b.x, b.y);
    const t = view.tile;
    const sz = t * 2.72;
    const isBlue = b.team === 'BLUE';
    const teamColor = isBlue ? '#2B88FF' : '#E83535';
    const teamDark = isBlue ? '#13499E' : '#8F1515';

    ctx.save();
    const renderer = BUILDING_RENDERERS[b.cardId];
    if (renderer) renderer(ctx, b, pt, sz, isBlue, teamColor, teamDark);

    // Spell Target Highlight & Hit Flash
    let bSpellLit = false;
    if (G.spellHighlight && b.team === 'RED' && b.alive) {
      if (Math.hypot(b.x - G.spellHighlight.x, b.y - G.spellHighlight.y) <= G.spellHighlight.radius + b.radius) bSpellLit = true;
    }
    if (b.hitFlash > 0 || bSpellLit) {
      const pulse = bSpellLit ? (0.40 + 0.32 * Math.sin(performance.now() * 0.016)) : 0.55;
      ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
      ctx.beginPath(); ctx.arc(pt.sx, pt.sy, sz * 0.44, 0, Math.PI * 2); ctx.fill();
    }

    // Deploy clock if still spawning
    if (b.state === 'SPAWNING') {
      const prog = Math.max(0, Math.min(1, 1 - b.deployTimer / b.maxDeployTimer));
      drawDeployClockAtFeet(pt.sx, pt.sy + sz * 0.28, b.team, prog);
    }

    // Building HP Bar + White Lifetime Progress Bar beneath it
    const bw = t * 2.15;
    const bh = 6;
    const bx = pt.sx - bw * 0.5;
    const by = pt.sy - sz * 0.64;
    const ratio = Math.max(0, b.hp / b.maxHp);
    const dispRatio = Math.max(ratio, b.displayHp / b.maxHp);
    ctx.fillStyle = 'rgba(10, 14, 24, 0.86)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 5);
    if (dispRatio > ratio + 0.004) {
      ctx.fillStyle = '#FFF5D6';
      ctx.fillRect(bx, by, bw * dispRatio, bh);
    }
    ctx.fillStyle = isBlue ? '#3CA4FF' : '#FF4D4D';
    ctx.fillRect(bx, by, bw * ratio, bh);
    const lifeRatio = Math.max(0, b.remainingLife / b.lifetime);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(bx, by + bh + 1, bw * lifeRatio, 2);
    ctx.restore();
  }

  function drawUnit(u, alpha) {
    const ix = lerp(u.prevX, u.x, alpha);
    const iy = lerp(u.prevY, u.y, alpha);
    const facing = lerpAngle(u.prevFacing, u.facing, alpha);
    const walkPhase = lerp(u.prevWalkPhase, u.walkPhase, alpha);
    const jumpArc = (u.state === 'JUMPING_RIVER' && u.jumpDur > 0)
      ? Math.sin(Math.min(1, u.jumpTimer / u.jumpDur) * Math.PI) * 1.45
      : 0;
    const airOffset = (u.movementLayer === 'AIR' ? 1.6 : 0) + jumpArc;
    const pt = worldToScreen(ix, iy + airOffset);
    const t = view.tile;

    const jumpScale = 1 + jumpArc * 0.22;
    const scaleBoost = u.cardId === 'giant' || u.cardId === 'minion_giant' ? 1.66
      : (u.cardId === 'hog_rider' || u.cardId === 'battle_ram' || u.cardId === 'flying_machine' || u.cardId === 'mega_minion' ? 1.46
      : (u.cardId === 'mini_pekka' || u.cardId === 'knight' || u.cardId === 'valkyrie' || u.cardId === 'wizard' ? 1.42 : 1.36));
    const r = u.radius * t * scaleBoost * jumpScale;
    const isBlue = u.team === 'BLUE';
    const teamColor = isBlue ? '#2B88FF' : '#E83535';
    const teamDark = isBlue ? '#13499E' : '#8F1515';

    const moving = u.state === 'MOVING' || u.state === 'CHASING';
    const bob = moving ? Math.abs(Math.sin(walkPhase)) * (u.cardId === 'giant' ? 2.4 : 3.2) : 0;
    const sway = moving ? Math.sin(walkPhase) * 0.08 : 0;
    const swingProg = u.swingTimer > 0 ? (1 - u.swingTimer / u.swingDuration) : 0;
    const swingVal = evalMeleeSwing(swingProg);

    ctx.save();
    ctx.translate(pt.sx, pt.sy - bob);

    // Unified bottom-left angled ground silhouette shadow + subtle team aura ring
    if (u.movementLayer !== 'AIR') {
      ctx.fillStyle = 'rgba(18, 35, 10, 0.36)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.32, bob + r * 0.58, r * 0.92, r * 0.48, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isBlue ? 'rgba(43, 136, 255, 0.55)' : 'rgba(232, 53, 53, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, bob + r * 0.48, r * 0.88, r * 0.44, 0, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.rotate(sway);

    // 1:1 TOP-DOWN 2.5D CHARACTER MODELS (MATCHING THE 7 CLOSE-UP SCREENSHOTS!)
    if (u.cardId === 'archers') {
      // 82142.jpg: Bright magenta-pink bob hair, flowing team-colored cape, dark green tunic hem, wooden bow + gold-tipped arrow
      ctx.fillStyle = '#2E6B2E';
      ctx.beginPath(); ctx.ellipse(0, r * 0.16, r * 0.72, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      // Flowing team cape behind
      ctx.fillStyle = teamColor;
      ctx.strokeStyle = teamDark; ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-r * 0.48, -r * 0.1);
      ctx.lineTo(r * 0.48, -r * 0.1);
      ctx.lineTo(r * 0.65, r * 0.82);
      ctx.lineTo(0, r * 0.65);
      ctx.lineTo(-r * 0.65, r * 0.82);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Wooden bow + golden-tipped arrow aimed forward
      ctx.save();
      ctx.rotate(-facing);
      ctx.strokeStyle = '#A8622A'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(r * 0.42, 0, r * 0.66, -0.95, 0.95); ctx.stroke();
      ctx.strokeStyle = '#F5E6CA'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(r * 0.78, -r * 0.52); ctx.lineTo(r * 0.42, 0); ctx.lineTo(r * 0.78, r * 0.52); ctx.stroke();
      // Golden arrowhead
      ctx.fillStyle = '#FFD43B';
      ctx.beginPath(); ctx.moveTo(r * 1.32, 0); ctx.lineTo(r * 0.96, -3.5); ctx.lineTo(r * 0.96, 3.5); ctx.closePath(); ctx.fill();
      ctx.restore();
      // Rounded bright magenta-pink short hair
      ctx.fillStyle = '#DF2C9A';
      ctx.strokeStyle = '#7A1150'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0, -r * 0.24, r * 0.64, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FF6AD0';
      ctx.beginPath(); ctx.ellipse(-r * 0.14, -r * 0.36, r * 0.28, r * 0.18, -0.3, 0, Math.PI * 2); ctx.fill();

    } else if (u.cardId === 'minions') {
      // 82144.jpg: Sky-blue imp torso, twin dark-tipped horns, black-boned WHITE-membrane bat wings, glowing blue claws
      const flap = Math.sin(performance.now() * 0.028 + u.id * 1.7) * (r * 0.52);
      // Black-boned white-membrane bat wings
      ctx.fillStyle = '#E6EEF8';
      ctx.strokeStyle = '#1E2430'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, -r * 0.05); ctx.lineTo(-r * 1.55, -r * 0.62 + flap); ctx.lineTo(-r * 1.28, r * 0.48 + flap * 0.3); ctx.lineTo(-r * 0.28, r * 0.25); ctx.closePath();
      ctx.moveTo(r * 0.22, -r * 0.05); ctx.lineTo(r * 1.55, -r * 0.62 + flap); ctx.lineTo(r * 1.28, r * 0.48 + flap * 0.3); ctx.lineTo(r * 0.28, r * 0.25); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Sky-blue body
      ctx.fillStyle = isBlue ? '#5EA8E6' : '#E85A94';
      ctx.strokeStyle = '#1A3454'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(0, r * 0.06, r * 0.66, r * 0.82, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Twin dark-tipped horns
      ctx.fillStyle = '#1E293B';
      ctx.beginPath(); ctx.arc(-r * 0.32, -r * 0.58, r * 0.22, 0, Math.PI * 2); ctx.arc(r * 0.32, -r * 0.58, r * 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isBlue ? '#38B6FF' : '#FF78B4';
      ctx.beginPath(); ctx.arc(-r * 0.48, -r * 0.72, r * 0.14, 0, Math.PI * 2); ctx.arc(r * 0.48, -r * 0.72, r * 0.14, 0, Math.PI * 2); ctx.fill();
      // Glowing blue claws
      ctx.fillStyle = isBlue ? '#38B6FF' : '#FF5C8D';
      ctx.beginPath(); ctx.arc(-r * 0.66, r * 0.36, r * 0.24, 0, Math.PI * 2); ctx.arc(r * 0.66, r * 0.36, r * 0.24, 0, Math.PI * 2); ctx.fill();

    } else if (u.cardId === 'knight') {
      // 82146.jpg: Brown boots, dark charcoal sleeves, thick chunky team-colored scarf/collar, silver-gray helmet, golden mustache peeking front, gold-guard silver broadsword
      // Brown boots
      ctx.fillStyle = '#9E5624';
      ctx.beginPath(); ctx.ellipse(-r * 0.24, r * 0.65, r * 0.24, r * 0.32, 0.1, 0, Math.PI * 2); ctx.fill();
      // Dark charcoal sleeve/torso
      ctx.fillStyle = '#3A3F4B';
      ctx.beginPath(); ctx.ellipse(0, r * 0.18, r * 0.8, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
      // Thick chunky team scarf/collar
      ctx.fillStyle = teamColor;
      ctx.strokeStyle = teamDark; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, -r * 0.02, r * 0.84, r * 0.56, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Gold-guard silver broadsword extended forward
      ctx.save();
      ctx.rotate(-facing + swingVal * 0.95);
      ctx.fillStyle = '#D9E4F0';
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(r * 0.5, -3); ctx.lineTo(r * 1.68, -2.2); ctx.lineTo(r * 1.85, 0);
      ctx.lineTo(r * 1.68, 2.2); ctx.lineTo(r * 0.5, 3); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Gold crossguard
      ctx.fillStyle = '#E8B923';
      ctx.strokeStyle = '#7A5200'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(r * 0.45, 0, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      // Bright yellow mustache peeking front of helmet
      ctx.fillStyle = '#FFD43B';
      ctx.beginPath(); ctx.ellipse(r * 0.15, -r * 0.58, r * 0.46, r * 0.2, 0.25, 0, Math.PI * 2); ctx.fill();
      // Silver-gray dome helmet with highlight
      ctx.fillStyle = '#7E8A9A';
      ctx.strokeStyle = '#2B3442'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -r * 0.34, r * 0.58, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#C6D2E0';
      ctx.beginPath(); ctx.ellipse(-r * 0.14, -r * 0.44, r * 0.26, r * 0.18, -0.3, 0, Math.PI * 2); ctx.fill();

    } else if (u.cardId === 'giant') {
      // 82150.jpg: Bare feet & muscular peach arms, dark brown coarse vest with team-colored stitched shoulder patches, bald peach top ringed by thick vibrant orange hair/beard
      const stride = Math.sin(walkPhase) * (r * 0.22);
      // Muscular bare legs & feet
      ctx.fillStyle = '#F7C299';
      ctx.strokeStyle = '#9E6B47'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(-r * 0.42, r * 0.62 + stride, r * 0.28, r * 0.36, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(r * 0.42, r * 0.62 - stride, r * 0.28, r * 0.36, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Dark brown coarse-cloth vest
      ctx.fillStyle = '#6B4A3E';
      ctx.strokeStyle = '#2E1B14'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, r * 0.04, r * 0.94, r * 0.72, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Team-colored stitched shoulder patches!
      ctx.fillStyle = teamColor;
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.roundRect(-r * 0.76, -r * 0.32, r * 0.32, r * 0.4, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(r * 0.44, -r * 0.26, r * 0.34, r * 0.42, 3); ctx.fill(); ctx.stroke();
      // Muscular punching fists
      const punchReach = r * 0.84 + swingVal * (r * 0.38);
      const perpX = -Math.sin(facing) * (r * 0.48);
      const perpY = -Math.cos(facing) * (r * 0.48);
      const fwdX = Math.cos(facing) * punchReach;
      const fwdY = -Math.sin(facing) * punchReach;
      ctx.fillStyle = '#F7C299';
      ctx.strokeStyle = '#8F5A38'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(fwdX + perpX, fwdY + perpY, r * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(fwdX - perpX, fwdY - perpY, r * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Vibrant orange outer beard & side hair ring
      ctx.fillStyle = '#F58216';
      ctx.strokeStyle = '#9E4600'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(0, -r * 0.46, r * 0.58, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Peach bald crown on top
      ctx.fillStyle = '#FBD0B0';
      ctx.beginPath(); ctx.ellipse(0, -r * 0.52, r * 0.42, r * 0.36, 0, 0, Math.PI * 2); ctx.fill();

    } else if (u.cardId === 'mini_pekka') {
      // 82152.jpg: Dark navy-black cylindrical heavy armor, glowing cyan horns on helmet sides, cyan gauntlet spikes, chunky dark metallic broadsword
      ctx.fillStyle = '#2A3447';
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(0, r * 0.14, r * 0.78, r * 0.72, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Team accent trim
      ctx.fillStyle = teamColor;
      ctx.fillRect(-r * 0.58, r * 0.36, r * 1.16, r * 0.22);
      // Heavy dark metallic broadsword + cyan gauntlet spike
      ctx.save();
      ctx.rotate(-facing + swingVal * 1.15);
      ctx.fillStyle = '#242D3C';
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(r * 0.42, -4.2); ctx.lineTo(r * 1.72, -3.5); ctx.lineTo(r * 1.92, 0);
      ctx.lineTo(r * 1.72, 3.5); ctx.lineTo(r * 0.42, 4.2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Cyan gauntlet spike
      ctx.fillStyle = isBlue ? '#3CF0FF' : '#FF4D4D';
      ctx.beginPath(); ctx.moveTo(r * 0.48, 4); ctx.lineTo(r * 0.65, 9.5); ctx.lineTo(r * 0.8, 4); ctx.fill();
      ctx.restore();
      // Cylindrical steel helmet + cool blue-gray top highlight
      ctx.fillStyle = '#3B4A66';
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-r * 0.62, -r * 0.68, r * 1.24, r * 0.96, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6E84A8';
      ctx.beginPath(); ctx.ellipse(0, -r * 0.38, r * 0.42, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
      // Glowing cyan side horns (or crimson for Red team)
      const hornCol = isBlue ? '#3CF0FF' : '#FF4757';
      ctx.fillStyle = hornCol;
      ctx.shadowColor = hornCol; ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.moveTo(-r * 0.56, -r * 0.32); ctx.lineTo(-r * 1.08, -r * 0.52); ctx.lineTo(-r * 0.56, -r * 0.06); ctx.fill();
      ctx.beginPath(); ctx.moveTo(r * 0.56, -r * 0.32); ctx.lineTo(r * 1.08, -r * 0.52); ctx.lineTo(r * 0.56, -r * 0.06); ctx.fill();
      ctx.shadowBlur = 0;

    } else if (u.cardId === 'musketeer') {
      // 82154.jpg: Dark moss-green tunic, brown leather hip satchel, thick dark metallic musket barrel, vivid purple curly hair rim, round silver-blue steel helmet + team feather
      ctx.fillStyle = '#345920';
      ctx.strokeStyle = '#182E0D'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, r * 0.22, r * 0.74, r * 0.58, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Brown leather satchel on hip
      ctx.fillStyle = '#8B4E24';
      ctx.strokeStyle = '#4A250C'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(r * 0.42, r * 0.14, r * 0.34, r * 0.56, 3); ctx.fill(); ctx.stroke();
      // Thick dark metallic musket barrel extending forward + muzzle flash
      ctx.save();
      ctx.rotate(-facing);
      ctx.fillStyle = '#242C38';
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1.1;
      ctx.fillRect(r * 0.25, -3.4, r * 1.38, 6.8);
      ctx.strokeRect(r * 0.25, -3.4, r * 1.38, 6.8);
      if (u.muzzleFlash > 0) {
        const mf = u.muzzleFlash / 0.14;
        ctx.fillStyle = '#FF7B00';
        ctx.beginPath(); ctx.arc(r * 1.72, 0, 7.5 * mf, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF9D6';
        ctx.beginPath(); ctx.arc(r * 1.68, 0, 4.2 * mf, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // Ring of bright vivid purple curly hair around helmet rim
      ctx.fillStyle = '#C82DFF';
      ctx.strokeStyle = '#6B0F91'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, -r * 0.16, r * 0.72, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Round silver-blue steel helmet
      ctx.fillStyle = '#8FA8C8';
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -r * 0.28, r * 0.62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#DCE8F8';
      ctx.beginPath(); ctx.ellipse(-r * 0.12, -r * 0.4, r * 0.26, r * 0.16, -0.35, 0, Math.PI * 2); ctx.fill();
      // Small team-colored feather on helmet side
      ctx.fillStyle = teamColor;
      ctx.beginPath(); ctx.ellipse(-r * 0.44, -r * 0.42, r * 0.14, r * 0.34, -0.5, 0, Math.PI * 2); ctx.fill();

    } else if (u.cardId === 'spear_goblins') {
      // Bright green skin, pointed ears, team headband, back quiver, wooden spear
      ctx.fillStyle = '#6B4226';
      ctx.beginPath(); ctx.ellipse(0, r * 0.28, r * 0.56, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      // Pointed ears
      ctx.fillStyle = '#78C824'; ctx.strokeStyle = '#244A0A'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.15); ctx.lineTo(-r * 1.15, -r * 0.35); ctx.lineTo(-r * 0.45, r * 0.12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.5, -r * 0.15); ctx.lineTo(r * 1.15, -r * 0.35); ctx.lineTo(r * 0.45, r * 0.12); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Green head & team headband
      ctx.beginPath(); ctx.arc(0, -r * 0.12, r * 0.66, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = teamColor;
      ctx.fillRect(-r * 0.64, -r * 0.42, r * 1.28, r * 0.28);
      // Wooden spear
      ctx.save();
      ctx.rotate(-facing);
      ctx.strokeStyle = '#8C5220'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-r * 0.2, 0); ctx.lineTo(r * 1.55, 0); ctx.stroke();
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath(); ctx.moveTo(r * 1.85, 0); ctx.lineTo(r * 1.4, -3.2); ctx.lineTo(r * 1.4, 3.2); ctx.closePath(); ctx.fill();
      ctx.restore();

    } else if (u.cardId === 'goblins') {
      // Bright green skin, pointed ears, team suspenders, fast stabbing dagger
      ctx.fillStyle = '#78C824'; ctx.strokeStyle = '#244A0A'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.18); ctx.lineTo(-r * 1.18, -r * 0.38); ctx.lineTo(-r * 0.45, r * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.5, -r * 0.18); ctx.lineTo(r * 1.18, -r * 0.38); ctx.lineTo(r * 0.45, r * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, r * 0.16, r * 0.72, r * 0.56, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Team suspenders
      ctx.fillStyle = teamColor;
      ctx.fillRect(-r * 0.42, -r * 0.1, r * 0.24, r * 0.64);
      ctx.fillRect(r * 0.18, -r * 0.1, r * 0.24, r * 0.64);
      // Green head
      ctx.fillStyle = '#8CE030';
      ctx.beginPath(); ctx.arc(0, -r * 0.22, r * 0.62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Short stabbing dagger
      ctx.save();
      ctx.rotate(-facing + swingVal * 0.9);
      ctx.fillStyle = '#E2E8F0'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(r * 0.45, -2.5); ctx.lineTo(r * 1.35, 0); ctx.lineTo(r * 0.45, 2.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();

    } else if (u.cardId === 'goblin_brawler') {
      // Buff muscular green Goblin Brawler (larger, team suspenders, heavy double fist punches!)
      ctx.fillStyle = '#6DBE1E'; ctx.strokeStyle = '#1F3E06'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, r * 0.08, r * 0.92, r * 0.72, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = teamColor;
      ctx.fillRect(-r * 0.52, -r * 0.2, r * 0.28, r * 0.74);
      ctx.fillRect(r * 0.24, -r * 0.2, r * 0.28, r * 0.74);
      // Muscular punching fists
      const punchReach = r * 0.78 + swingVal * (r * 0.35);
      const perpX = -Math.sin(facing) * (r * 0.44);
      const perpY = -Math.cos(facing) * (r * 0.44);
      const fwdX = Math.cos(facing) * punchReach;
      const fwdY = -Math.sin(facing) * punchReach;
      ctx.fillStyle = '#86DB2C';
      ctx.beginPath(); ctx.arc(fwdX + perpX, fwdY + perpY, r * 0.28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(fwdX - perpX, fwdY - perpY, r * 0.28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Pointed ears & big green head
      ctx.fillStyle = '#8CE030';
      ctx.beginPath(); ctx.arc(0, -r * 0.34, r * 0.58, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (u.cardId === 'bomber') {
      // Petite white skeleton + bright team aviator cap + 2 big bright yellow round goggles + black bomb with burning spark fuse!
      ctx.fillStyle = '#F1F5F9'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, r * 0.24, r * 0.48, r * 0.44, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // White skull
      ctx.beginPath(); ctx.arc(0, -r * 0.16, r * 0.58, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Bright team-colored round aviator cap
      ctx.fillStyle = teamColor; ctx.strokeStyle = teamDark; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -r * 0.26, r * 0.60, Math.PI * 0.92, Math.PI * 2.08); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Two huge bright golden-yellow round goggles
      ctx.fillStyle = '#FFD43B'; ctx.strokeStyle = '#7A4D00'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(-r * 0.24, -r * 0.20, r * 0.24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(r * 0.24, -r * 0.20, r * 0.24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFF9C4';
      ctx.beginPath(); ctx.arc(-r * 0.28, -r * 0.24, r * 0.08, 0, Math.PI * 2); ctx.arc(r * 0.20, -r * 0.24, r * 0.08, 0, Math.PI * 2); ctx.fill();
      // Big black round bomb held in front with burning spark fuse
      ctx.save(); ctx.rotate(-facing);
      ctx.fillStyle = '#1E293B'; ctx.strokeStyle = '#090D16'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(r * 0.72, 0, r * 0.42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#64748B'; ctx.beginPath(); ctx.arc(r * 0.62, -r * 0.12, r * 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FF7B00'; ctx.beginPath(); ctx.arc(r * 1.12, -r * 0.24, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF59D'; ctx.beginPath(); ctx.arc(r * 1.12, -r * 0.24, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

    } else if (u.cardId === 'skeletons') {
      // Crisp pure-white skull with 2 black eye sockets + thin bone arms + mini silver short sword
      ctx.save(); ctx.rotate(-facing + swingVal * 0.9);
      ctx.fillStyle = '#E2E8F0'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(r * 0.35, -2); ctx.lineTo(r * 1.28, -1.5); ctx.lineTo(r * 1.44, 0); ctx.lineTo(r * 1.28, 1.5); ctx.lineTo(r * 0.35, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#E2E8F0'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, r * 0.28, r * 0.42, r * 0.34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(0, -r * 0.12, r * 0.62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Two clear dark eye sockets
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(-r * 0.22, -r * 0.14, r * 0.16, 0, Math.PI * 2); ctx.arc(r * 0.22, -r * 0.14, r * 0.16, 0, Math.PI * 2); ctx.fill();

    } else if (u.cardId === 'valkyrie') {
      // 360-degree whirlwind axe-blur ring during attack!
      if (u.swingTimer > 0) {
        const wf = u.swingTimer / u.swingDuration;
        ctx.save();
        ctx.rotate(performance.now() * 0.045);
        ctx.strokeStyle = `rgba(226, 232, 240, ${0.78 * wf})`;
        ctx.lineWidth = r * 0.48;
        ctx.beginPath(); ctx.arc(0, 0, r * 1.65, 0, Math.PI * 1.75); ctx.stroke();
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.9 * wf})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, r * 1.85, 0.3, Math.PI * 1.9); ctx.stroke();
        ctx.restore();
      }
      // Team armored tunic & shoulders
      ctx.fillStyle = teamColor; ctx.strokeStyle = teamDark; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, r * 0.16, r * 0.84, r * 0.58, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Double-bladed silver battle axe held horizontally (spins 360 on swing!)
      ctx.save(); ctx.rotate(-facing + swingVal * Math.PI * 2);
      ctx.strokeStyle = '#7A461C'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-r * 0.55, 0); ctx.lineTo(r * 1.25, 0); ctx.stroke();
      ctx.fillStyle = '#CBD5E1'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(r * 0.96, -r * 0.42, r * 0.34, r * 0.40, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(r * 0.96, r * 0.42, r * 0.34, r * 0.40, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      // Bright vibrant fluffy orange-ginger hair
      ctx.fillStyle = '#F97316'; ctx.strokeStyle = '#7C2D12'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, -r * 0.20, r * 0.66, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FB923C';
      ctx.beginPath(); ctx.ellipse(-r * 0.44, -r * 0.04, r * 0.28, r * 0.40, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.44, -r * 0.04, r * 0.28, r * 0.40, -0.4, 0, Math.PI * 2); ctx.fill();

    } else if (u.cardId === 'barbarians') {
      // Wide bare muscular peach shoulders + brown bracers + team belt + square golden hair + golden inverted-U handlebar mustache + angled silver broadsword!
      ctx.fillStyle = '#F5BA8C'; ctx.strokeStyle = '#5C3216'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, r * 0.14, r * 0.92, r * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Team belt
      ctx.fillStyle = teamColor; ctx.strokeStyle = teamDark; ctx.lineWidth = 1.1;
      ctx.fillRect(-r * 0.56, r * 0.24, r * 1.12, r * 0.22);
      // Angled silver broadsword in right hand
      ctx.save(); ctx.rotate(-facing + swingVal * 1.0);
      ctx.fillStyle = '#E2E8F0'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(r * 0.40, -3.2); ctx.lineTo(r * 1.56, -2.5); ctx.lineTo(r * 1.76, 0); ctx.lineTo(r * 1.56, 2.5); ctx.lineTo(r * 0.40, 3.2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7A461C'; ctx.fillRect(r * 0.34, -5.5, 4, 11);
      ctx.restore();
      // Prominent inverted-U golden handlebar mustache
      ctx.fillStyle = '#FACC15'; ctx.strokeStyle = '#854D0E'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, -r * 0.04, r * 0.44, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(r * 0.46, r * 0.16); ctx.lineTo(r * 0.22, r * 0.12); ctx.lineTo(-r * 0.22, r * 0.12); ctx.lineTo(-r * 0.46, r * 0.16); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Square bright golden-yellow hair
      ctx.fillStyle = '#FDE047'; ctx.strokeStyle = '#854D0E'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(-r * 0.54, -r * 0.64, r * 1.08, r * 0.72, 4); ctx.fill(); ctx.stroke();

    } else if (u.cardId === 'mega_minion') {
      // Heavy silver-gray knight full-face helmet + twin prominent dark-blue curved horns + dark crimson shoulder pauldrons + flapping dark-purple bat wings!
      const flap = Math.sin(performance.now() * 0.022 + u.id) * (r * 0.46);
      // Dark purple bat wings behind
      ctx.fillStyle = '#4C1D95'; ctx.strokeStyle = '#1E1B4B'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-r * 0.35, 0); ctx.lineTo(-r * 1.58, -r * 0.55 + flap); ctx.lineTo(-r * 1.18, r * 0.46 + flap * 0.3); ctx.closePath();
      ctx.moveTo(r * 0.35, 0); ctx.lineTo(r * 1.58, -r * 0.55 + flap); ctx.lineTo(r * 1.18, r * 0.46 + flap * 0.3); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Dark crimson armored shoulder pauldrons
      ctx.fillStyle = '#7F1D1D'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(-r * 0.66, r * 0.10, r * 0.36, r * 0.46, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(r * 0.66, r * 0.10, r * 0.36, r * 0.46, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Heavy silver-gray full-face knight helmet
      const hg = ctx.createRadialGradient(-r * 0.15, -r * 0.25, 2, 0, 0, r * 0.80);
      hg.addColorStop(0, '#E2E8F0'); hg.addColorStop(0.55, '#64748B'); hg.addColorStop(1, '#1E293B');
      ctx.fillStyle = hg; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.roundRect(-r * 0.64, -r * 0.62, r * 1.28, r * 1.18, 9); ctx.fill(); ctx.stroke();
      // Visor slit + glowing eyes
      ctx.fillStyle = '#090D16'; ctx.fillRect(-r * 0.44, -r * 0.18, r * 0.88, r * 0.24);
      ctx.fillStyle = isBlue ? '#38F9FF' : '#FF5252';
      ctx.fillRect(-r * 0.34, -r * 0.12, r * 0.24, r * 0.12);
      ctx.fillRect(r * 0.10, -r * 0.12, r * 0.24, r * 0.12);
      // Twin prominent dark-blue curved horns rising from helmet top
      ctx.fillStyle = isBlue ? '#2563EB' : '#DC2626'; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-r * 0.36, -r * 0.56); ctx.quadraticCurveTo(-r * 0.88, -r * 1.05, -r * 0.44, -r * 1.24); ctx.lineTo(-r * 0.20, -r * 0.60); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.36, -r * 0.56); ctx.quadraticCurveTo(r * 0.88, -r * 1.05, r * 0.44, -r * 1.24); ctx.lineTo(r * 0.20, -r * 0.60); ctx.closePath(); ctx.fill(); ctx.stroke();

    } else if (u.cardId === 'battle_ram') {
      // Extra-long (~1.6 tiles) brown wooden log + faceted silver hexagonal iron ram head + 2 running Barbarians' golden heads & legs underneath + charging wind streaks!
      const stride = Math.sin(walkPhase) * (r * 0.26);
      ctx.save(); ctx.rotate(-facing);
      // Two running Barbarians peeking from left & right sides of the log
      for (const side of [-1, 1]) {
        // Running feet
        ctx.fillStyle = '#7A461C';
        ctx.beginPath(); ctx.ellipse(-r * 0.35 + side * stride, side * r * 0.62, r * 0.22, r * 0.16, 0, 0, Math.PI * 2); ctx.fill();
        // Muscular peach shoulders + bright golden hair
        ctx.fillStyle = '#F5BA8C'; ctx.strokeStyle = '#5C3216'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(-r * 0.15, side * r * 0.54, r * 0.34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FDE047'; ctx.strokeStyle = '#854D0E'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(-r * 0.38, side * r * 0.38 - r * 0.14, r * 0.44, r * 0.34, 3); ctx.fill(); ctx.stroke();
      }
      // Extra-long brown timber ram log (~1.6 tiles long!)
      const logLen = t * 1.62;
      ctx.fillStyle = '#9C6230'; ctx.strokeStyle = '#3B1E08'; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.roundRect(-logLen * 0.52, -r * 0.38, logLen * 0.82, r * 0.76, 6); ctx.fill(); ctx.stroke();
      // Iron band & team stripe on log
      ctx.fillStyle = teamColor; ctx.fillRect(-logLen * 0.22, -r * 0.38, logLen * 0.12, r * 0.76);
      ctx.fillStyle = '#64748B'; ctx.fillRect(-logLen * 0.44, -r * 0.40, logLen * 0.09, r * 0.80);
      // Faceted silver-gray hexagonal iron ram tip
      ctx.fillStyle = '#CBD5E1'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(logLen * 0.22, -r * 0.46); ctx.lineTo(logLen * 0.48, -r * 0.34);
      ctx.lineTo(logLen * 0.62, 0);
      ctx.lineTo(logLen * 0.48, r * 0.34); ctx.lineTo(logLen * 0.22, r * 0.46);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Charging white wind-shearing airflow chevron!
      if (u.charging) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(logLen * 0.36, -r * 0.74); ctx.lineTo(logLen * 0.76, 0); ctx.lineTo(logLen * 0.36, r * 0.74);
        ctx.stroke();
      }
      ctx.restore();

    } else if (u.cardId === 'fire_spirit') {
      // Rolling charcoal-black ember cube body + 2 big glowing orange-yellow eyes + flickering multi-layer top flames!
      const flick = Math.sin(performance.now() * 0.035 + u.id) * 3;
      // Outer orange flame aura
      ctx.fillStyle = '#FF5500';
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, 0); ctx.quadraticCurveTo(-r * 0.65, -r * 1.45 + flick, 0, -r * 1.55 - flick);
      ctx.quadraticCurveTo(r * 0.65, -r * 1.45 - flick, r * 0.85, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFD43B';
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, 0); ctx.quadraticCurveTo(0, -r * 1.25 + flick, r * 0.55, 0); ctx.closePath(); ctx.fill();
      // Charcoal-black rounded cube body
      ctx.fillStyle = '#271E1B'; ctx.strokeStyle = '#FF7B00'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-r * 0.72, -r * 0.56, r * 1.44, r * 1.24, 5); ctx.fill(); ctx.stroke();
      // Two big glowing orange-yellow eyes
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.ellipse(-r * 0.28, -r * 0.06, r * 0.22, r * 0.26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.28, -r * 0.06, r * 0.22, r * 0.26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(-r * 0.28, -r * 0.10, r * 0.09, 0, Math.PI * 2); ctx.arc(r * 0.28, -r * 0.10, r * 0.09, 0, Math.PI * 2); ctx.fill();

    } else if (u.cardId === 'electro_spirit') {
      // Bouncing glowing deep-purple sphere + iconic white lightning-bolt handlebar mustache + crackling cyan-white electric arcs!
      const hop = Math.abs(Math.sin(walkPhase * 1.4)) * 3.5;
      ctx.save(); ctx.translate(0, -hop);
      // Crackling electric arc halo
      const a0 = performance.now() * 0.02 + u.id;
      ctx.strokeStyle = '#7DF9FF'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a0) * r * 1.15, Math.sin(a0) * r * 1.15);
      ctx.lineTo(Math.cos(a0 + 0.5) * r * 0.85, Math.sin(a0 + 0.5) * r * 0.85);
      ctx.lineTo(Math.cos(a0 + 1.1) * r * 1.22, Math.sin(a0 + 1.1) * r * 1.22);
      ctx.stroke();
      // Glowing deep-purple spherical body
      const eg = ctx.createRadialGradient(-r * 0.2, -r * 0.25, 1, 0, 0, r * 0.92);
      eg.addColorStop(0, '#C084FC'); eg.addColorStop(0.55, '#7C3AED'); eg.addColorStop(1, '#3B0764');
      ctx.fillStyle = eg; ctx.strokeStyle = '#7DF9FF'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Glowing eyes
      ctx.fillStyle = '#F5D0FE';
      ctx.beginPath(); ctx.arc(-r * 0.28, -r * 0.20, r * 0.18, 0, Math.PI * 2); ctx.arc(r * 0.28, -r * 0.20, r * 0.18, 0, Math.PI * 2); ctx.fill();
      // Iconic white jagged lightning-bolt mustache!
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.82, r * 0.02); ctx.lineTo(-r * 0.36, r * 0.18); ctx.lineTo(0, r * 0.04);
      ctx.lineTo(r * 0.36, r * 0.18); ctx.lineTo(r * 0.82, r * 0.02);
      ctx.stroke();
      ctx.restore();

    } else if (u.cardId === 'wizard') {
      // Pointed team-colored triangular hood & robe + brown beard & face + flickering orange-yellow fireballs in hands!
      ctx.fillStyle = teamColor; ctx.strokeStyle = teamDark; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(0, r * 0.18, r * 0.84, r * 0.64, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Triangular pointed hood
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.92); ctx.lineTo(r * 0.72, r * 0.16); ctx.lineTo(-r * 0.72, r * 0.16);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Face & neat brown beard peeking front
      ctx.fillStyle = '#F7C299';
      ctx.beginPath(); ctx.arc(0, -r * 0.14, r * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5A3218';
      ctx.beginPath(); ctx.arc(0, -r * 0.02, r * 0.36, 0.15 * Math.PI, 0.85 * Math.PI); ctx.fill();
      // Flickering orange-yellow firelight held forward in hands
      ctx.save(); ctx.rotate(-facing);
      const fp = 0.85 + Math.sin(performance.now() * 0.025 + u.id) * 0.2;
      const fg = ctx.createRadialGradient(r * 0.85, 0, 1, r * 0.85, 0, r * 0.48 * fp);
      fg.addColorStop(0, '#FFFFFF'); fg.addColorStop(0.45, '#FFE066'); fg.addColorStop(1, 'rgba(255, 85, 0, 0)');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(r * 0.85, 0, r * 0.48 * fp, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

    } else if (u.cardId === 'skeleton_dragons') {
      // Elongated white dragon skull with dark nostrils/jaw + segmented white spine/ribs + flapping team-colored blue/red membrane wings!
      const flap = Math.sin(performance.now() * 0.024 + u.id * 1.9) * (r * 0.55);
      ctx.save(); ctx.rotate(-facing + Math.PI / 2);
      // Team-colored thin-membrane dragon wings
      ctx.fillStyle = teamColor; ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-r * 0.25, -r * 0.05); ctx.lineTo(-r * 1.62, -r * 0.58 + flap); ctx.lineTo(-r * 1.28, r * 0.48 + flap * 0.3); ctx.lineTo(-r * 0.28, r * 0.28); ctx.closePath();
      ctx.moveTo(r * 0.25, -r * 0.05); ctx.lineTo(r * 1.62, -r * 0.58 + flap); ctx.lineTo(r * 1.28, r * 0.48 + flap * 0.3); ctx.lineTo(r * 0.28, r * 0.28); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Segmented white bone spine & ribcage torso
      ctx.fillStyle = '#F1F5F9'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.4;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath(); ctx.ellipse(0, r * (0.15 + k * 0.28), r * (0.44 - k * 0.09), r * 0.16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // Elongated white dragon skull with dark nostrils & eye sockets
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-r * 0.44, -r * 1.05, r * 0.88, r * 1.02, [10, 10, 5, 5]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(-r * 0.20, -r * 0.42, r * 0.13, 0, Math.PI * 2); ctx.arc(r * 0.20, -r * 0.42, r * 0.13, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-r * 0.14, -r * 0.82, r * 0.07, 0, Math.PI * 2); ctx.arc(r * 0.14, -r * 0.82, r * 0.07, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

    } else if (u.cardId === 'bats') {
      // Compact sharp dark-purple body + 2 high-frequency flapping pointed wings with bright pink inner membranes + glowing cyan eyes!
      const flap = Math.sin(performance.now() * 0.042 + u.id * 2.1) * (r * 0.56);
      // Pointed bat wings with bright pink inner membrane
      ctx.fillStyle = '#3B0764'; ctx.strokeStyle = '#1E1B4B'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-2, 0); ctx.lineTo(-r * 1.68, -r * 0.55 + flap); ctx.lineTo(-r * 1.05, r * 0.48 + flap * 0.3); ctx.closePath();
      ctx.moveTo(2, 0); ctx.lineTo(r * 1.68, -r * 0.55 + flap); ctx.lineTo(r * 1.05, r * 0.48 + flap * 0.3); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.moveTo(-3, 0); ctx.lineTo(-r * 1.32, -r * 0.32 + flap); ctx.lineTo(-r * 0.85, r * 0.28 + flap * 0.3); ctx.closePath();
      ctx.moveTo(3, 0); ctx.lineTo(r * 1.32, -r * 0.32 + flap); ctx.lineTo(r * 0.85, r * 0.28 + flap * 0.3); ctx.closePath();
      ctx.fill();
      // Pointed ears + dark purple tiny body
      ctx.fillStyle = '#581C87'; ctx.strokeStyle = '#1E1B4B'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.3); ctx.lineTo(-r * 0.65, -r * 0.92); ctx.lineTo(-r * 0.08, -r * 0.48); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.4, -r * 0.3); ctx.lineTo(r * 0.65, -r * 0.92); ctx.lineTo(r * 0.08, -r * 0.48); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Glowing cyan eyes
      ctx.fillStyle = '#38F9FF';
      ctx.beginPath(); ctx.arc(-r * 0.22, -r * 0.12, 1.9, 0, Math.PI * 2); ctx.arc(r * 0.22, -r * 0.12, 1.9, 0, Math.PI * 2); ctx.fill();

    } else if (u.cardId === 'minion_giant') {
      // Huge chubby bright sky-blue body with neon-green venom spots + purple spiked studded collar + flapping blue demon wings + purple armored clawed wrists!
      const flap = Math.sin(performance.now() * 0.016 + u.id) * (r * 0.38);
      // Flapping blue demon bat wings
      ctx.fillStyle = isBlue ? '#1D4ED8' : '#BE185D'; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, -r * 0.10); ctx.lineTo(-r * 1.56, -r * 0.68 + flap); ctx.lineTo(-r * 1.24, r * 0.38 + flap * 0.3); ctx.lineTo(-r * 0.48, r * 0.26); ctx.closePath();
      ctx.moveTo(r * 0.45, -r * 0.10); ctx.lineTo(r * 1.56, -r * 0.68 + flap); ctx.lineTo(r * 1.24, r * 0.38 + flap * 0.3); ctx.lineTo(r * 0.48, r * 0.26); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Purple-armored clawed arms
      ctx.fillStyle = '#9333EA'; ctx.strokeStyle = '#3B0764'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(-r * 0.88, r * 0.12, r * 0.30, r * 0.42, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(r * 0.88, r * 0.12, r * 0.30, r * 0.42, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Huge chubby round bright-blue body
      const mg = ctx.createRadialGradient(-r * 0.2, -r * 0.1, 2, 0, r * 0.1, r * 0.96);
      mg.addColorStop(0, isBlue ? '#7DD3FC' : '#F9A8D4'); mg.addColorStop(0.65, isBlue ? '#38BDF8' : '#EC4899'); mg.addColorStop(1, isBlue ? '#0369A1' : '#9D174D');
      ctx.fillStyle = mg; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, r * 0.10, r * 0.92, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Neon-green venom spots on back & belly
      ctx.fillStyle = '#A3E635'; ctx.strokeStyle = '#3F6212'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(-r * 0.32, r * 0.34, r * 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(r * 0.28, r * 0.18, r * 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, r * 0.56, r * 0.12, 0, Math.PI * 2); ctx.fill();
      // Magenta-purple spiked studded collar
      ctx.fillStyle = '#A21CAF'; ctx.strokeStyle = '#4A044E'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-r * 0.68, -r * 0.38, r * 1.36, r * 0.28, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F8FAFC';
      for (const sx of [-0.46, -0.16, 0.16, 0.46]) {
        ctx.beginPath(); ctx.arc(sx * r, -r * 0.24, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      // Horned head
      ctx.fillStyle = isBlue ? '#38BDF8' : '#EC4899'; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, -r * 0.52, r * 0.46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1E3A8A';
      ctx.beginPath(); ctx.moveTo(-r * 0.32, -r * 0.80); ctx.lineTo(-r * 0.62, -r * 1.12); ctx.lineTo(-r * 0.12, -r * 0.88); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(r * 0.32, -r * 0.80); ctx.lineTo(r * 0.62, -r * 1.12); ctx.lineTo(r * 0.12, -r * 0.88); ctx.closePath(); ctx.fill();

    } else if (u.cardId === 'flying_machine') {
      // Deep-brown wooden stave barrel + silver iron hoops + front black mini-cannon barrel + high-speed spinning crossed wooden propeller with white motion-blur ring!
      ctx.save(); ctx.rotate(-facing + Math.PI / 2);
      // Side team-colored stabilizer wings
      ctx.fillStyle = teamColor; ctx.strokeStyle = teamDark; ctx.lineWidth = 1.4;
      ctx.fillRect(-r * 1.16, -r * 0.16, r * 2.32, r * 0.32); ctx.strokeRect(-r * 1.16, -r * 0.16, r * 2.32, r * 0.32);
      // Front protruding black mini-cannon barrel
      ctx.fillStyle = '#1E293B'; ctx.strokeStyle = '#090D16'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-r * 0.24, -r * 1.16, r * 0.48, r * 0.56, 3); ctx.fill(); ctx.stroke();
      if (u.muzzleFlash > 0) {
        ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.arc(0, -r * 1.24, 5.5, 0, Math.PI * 2); ctx.fill();
      }
      // Deep-brown wooden stave barrel body
      ctx.fillStyle = '#8C5220'; ctx.strokeStyle = '#3B1E08'; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.roundRect(-r * 0.64, -r * 0.72, r * 1.28, r * 1.44, 10); ctx.fill(); ctx.stroke();
      // Silver-gray iron hoops with rivets
      ctx.fillStyle = '#94A3B8'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.3;
      ctx.fillRect(-r * 0.66, -r * 0.46, r * 1.32, r * 0.20); ctx.strokeRect(-r * 0.66, -r * 0.46, r * 1.32, r * 0.20);
      ctx.fillRect(-r * 0.66, r * 0.26, r * 1.32, r * 0.20); ctx.strokeRect(-r * 0.66, r * 0.26, r * 1.32, r * 0.20);
      // High-speed spinning translucent white motion-blur ring + crossed wooden propellers!
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.46)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, r * 1.28, 0, Math.PI * 2); ctx.stroke();
      ctx.save(); ctx.rotate(performance.now() * 0.036 + u.id);
      ctx.fillStyle = '#E6C280'; ctx.strokeStyle = '#5C3210'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.roundRect(-r * 1.32, -r * 0.14, r * 2.64, r * 0.28, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-r * 0.14, -r * 1.32, r * 0.28, r * 2.64, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#CBD5E1'; ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.restore();

    } else if (u.cardId === 'hog_rider') {
      // Long pink hog with pointed ears, twin white curved tusks & animated running legs + dark-brown Mohawk rider with black beard, team belt & raised long-handled silver warhammer!
      const legStride = Math.sin(walkPhase * 1.6) * (r * 0.24);
      ctx.save(); ctx.rotate(-facing + Math.PI / 2);
      // Animated short pink hog legs
      ctx.fillStyle = '#D97B85'; ctx.strokeStyle = '#6B2D35'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(-r * 0.56, -r * 0.42 + legStride, r * 0.18, r * 0.24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(r * 0.56, -r * 0.42 - legStride, r * 0.18, r * 0.24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-r * 0.56, r * 0.48 - legStride, r * 0.18, r * 0.24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(r * 0.56, r * 0.48 + legStride, r * 0.18, r * 0.24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Long pink hog body + snout + pointed ears
      ctx.fillStyle = '#F49EA8'; ctx.strokeStyle = '#7A323B'; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.66, r * 1.05, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Pointed ears
      ctx.beginPath(); ctx.moveTo(-r * 0.42, -r * 0.58); ctx.lineTo(-r * 0.78, -r * 0.80); ctx.lineTo(-r * 0.24, -r * 0.76); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.42, -r * 0.58); ctx.lineTo(r * 0.78, -r * 0.80); ctx.lineTo(r * 0.24, -r * 0.76); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Twin prominent curved white tusks at snout
      ctx.fillStyle = '#FFFDF2'; ctx.strokeStyle = '#6B5A42'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-r * 0.34, -r * 0.88); ctx.quadraticCurveTo(-r * 0.68, -r * 1.12, -r * 0.46, -r * 1.24); ctx.lineTo(-r * 0.24, -r * 0.96); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.34, -r * 0.88); ctx.quadraticCurveTo(r * 0.68, -r * 1.12, r * 0.46, -r * 1.24); ctx.lineTo(r * 0.24, -r * 0.96); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Dark-brown muscular rider torso + team belt
      ctx.fillStyle = '#6B381E'; ctx.strokeStyle = '#241006'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, r * 0.08, r * 0.58, r * 0.46, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = teamColor; ctx.fillRect(-r * 0.44, r * 0.16, r * 0.88, r * 0.22);
      // Rider head + thick black beard + prominent black Mohawk strip
      ctx.fillStyle = '#6B381E'; ctx.beginPath(); ctx.arc(0, -r * 0.20, r * 0.44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#140E0A';
      ctx.beginPath(); ctx.arc(0, -r * 0.36, r * 0.36, Math.PI * 1.1, Math.PI * 1.9); ctx.fill();
      ctx.fillRect(-3.0, -r * 0.66, 6.0, r * 0.72);
      // Raised long-handled heavy silver-gray iron warhammer in right hand
      ctx.save(); ctx.translate(r * 0.58, -r * 0.12); ctx.rotate(swingVal * 1.35);
      ctx.fillStyle = '#8C5220'; ctx.strokeStyle = '#3B1E08'; ctx.lineWidth = 1.1;
      ctx.fillRect(-2, -r * 0.78, 4, r * 1.02); ctx.strokeRect(-2, -r * 0.78, 4, r * 1.02);
      ctx.fillStyle = '#CBD5E1'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(-7.5, -r * 0.98, 15, 9, 2.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#94A3B8'; ctx.fillRect(-7, -r * 0.96, 14, 3);
      ctx.restore();
      ctx.restore();
    }
    if (u.stunTimer > 0) {
      ctx.strokeStyle = '#5CF7FF'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2); ctx.stroke();
    }

    // Spell Target Highlight & Eased Hit Flash
    let unitSpellLit = false;
    if (G.spellHighlight && u.team === 'RED' && u.alive) {
      if (Math.hypot(u.x - G.spellHighlight.x, u.y - G.spellHighlight.y) <= G.spellHighlight.radius + u.radius) {
        unitSpellLit = true;
      }
    }
    if (u.hitFlash > 0 || unitSpellLit) {
      const pulse = unitSpellLit ? (0.46 + 0.34 * Math.sin(performance.now() * 0.016)) : ((u.hitFlash / 0.09) * 0.78);
      ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2); ctx.fill();
      if (unitSpellLit) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
    }

    ctx.restore();

    // Stage 2: 1.0s Deploy Clock at unit's feet (hidden for Goblin Barrel pop-out!)
    if (u.state === 'SPAWNING' && !u.hideDeployClock) {
      const prog = Math.max(0, Math.min(1, 1 - u.deployTimer / u.maxDeployTimer));
      const feetPt = worldToScreen(ix, iy);
      drawDeployClockAtFeet(feetPt.sx, feetPt.sy + r * 0.35, u.team, prog);
    }

    // Unit HP Bar (Hidden when full HP; two-tone + white delayed trailing bar when damaged!)
    if (u.hp < u.maxHp || u.displayHp < u.maxHp) {
      const bw = Math.max(22, r * 2.0);
      const bh = 5;
      const bx = pt.sx - bw * 0.5;
      const by = pt.sy - bob - r - 10;
      const ratio = Math.max(0, u.hp / u.maxHp);
      const dispRatio = Math.max(ratio, u.displayHp / u.maxHp);

      ctx.fillStyle = 'rgba(0,0,0,0.82)';
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      if (dispRatio > ratio + 0.005) {
        ctx.fillStyle = '#FFF5D6';
        ctx.fillRect(bx, by, bw * dispRatio, bh);
      }
      ctx.fillStyle = isBlue ? '#3CA4FF' : '#FF4D4D';
      ctx.fillRect(bx, by, bw * ratio, bh);
    }
  }

  function drawProjectile(p, alpha) {
    const ix = lerp(p.prevX, p.x, alpha);
    const iy = lerp(p.prevY, p.y, alpha);
    const it = lerp(p.prevT, p.t, alpha);
    const u = Math.min(1, it / p.duration);
    const arcZ = 4 * (p.arcHeight || 0.8) * u * (1 - u);
    const pt = worldToScreen(ix, iy + arcZ * 0.45);
    const t = view.tile;

    ctx.save();
    // Fading motion trail
    if (p.trail && p.trail.length > 1) {
      for (let i = 1; i < p.trail.length; i++) {
        const a = worldToScreen(p.trail[i - 1].x, p.trail[i - 1].y);
        const b = worldToScreen(p.trail[i].x, p.trail[i].y);
        const frac = i / p.trail.length;
        ctx.strokeStyle = p.kind === 'FIREBALL'
          ? `rgba(255, 130, 0, ${frac * 0.65})`
          : p.kind === 'BULLET'
          ? `rgba(255, 230, 110, ${frac * 0.7})`
          : p.kind === 'DARK_ORB'
          ? `rgba(200, 75, 255, ${frac * 0.55})`
          : `rgba(255, 255, 255, ${frac * 0.42})`;
        ctx.lineWidth = (p.kind === 'FIREBALL' ? 9 : 3) * frac;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
      }
    }

    if (p.kind === 'ROCKET') {
      const ang = Math.atan2(p.ty - p.sy, p.tx - p.sx);
      // Thick billowing dark-gray/black exhaust smoke clouds along trail
      if (p.trail && p.trail.length > 1) {
        for (let i = 0; i < p.trail.length; i++) {
          const sp = worldToScreen(p.trail[i].x, p.trail[i].y);
          const frac = (i + 1) / p.trail.length;
          ctx.fillStyle = `rgba(55, 48, 44, ${frac * 0.62})`;
          ctx.beginPath(); ctx.arc(sp.sx, sp.sy, (1 - frac * 0.4) * 11, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.translate(pt.sx, pt.sy); ctx.rotate(-ang);
      // Blazing orange-white tail flame cone
      const fl = 0.85 + Math.sin(performance.now() * 0.05) * 0.25;
      ctx.fillStyle = '#FF5500'; ctx.beginPath(); ctx.ellipse(-15, 0, 14 * fl, 7.5 * fl, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.ellipse(-12, 0, 9 * fl, 4.5 * fl, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(-10, 0, 5 * fl, 2.5 * fl, 0, 0, Math.PI * 2); ctx.fill();
      // Tail stabilizer fins
      ctx.fillStyle = '#64748B'; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-10, -7); ctx.lineTo(-15, -11); ctx.lineTo(-4, -7); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, 7); ctx.lineTo(-15, 11); ctx.lineTo(-4, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Dark wood-and-iron missile barrel
      ctx.fillStyle = '#4A382C'; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(-10, -7.5, 20, 15, 3); ctx.fill(); ctx.stroke();
      // Iron bands
      ctx.fillStyle = '#94A3B8'; ctx.fillRect(-9, -7.5, 3, 15); ctx.fillRect(6, -7.5, 3, 15);
      // Metallic nosecone
      ctx.fillStyle = '#CBD5E1'; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(10, -7.5); ctx.lineTo(20, 0); ctx.lineTo(10, 7.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Crisp white skull emblem on the missile body!
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(1.2, -1.4, 1.1, 0, Math.PI * 2); ctx.arc(1.2, 1.4, 1.1, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'VENOM_ORB') {
      ctx.fillStyle = '#A3E635'; ctx.shadowColor = '#65A30D'; ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.arc(pt.sx, pt.sy, 5.2, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'BOMB' || p.kind === 'MORTAR_SHELL') {
      ctx.fillStyle = '#1E293B'; ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(pt.sx, pt.sy, p.kind === 'MORTAR_SHELL' ? 6.5 : 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (p.kind === 'FIRE_ORB') {
      ctx.fillStyle = '#FF8800'; ctx.beginPath(); ctx.arc(pt.sx, pt.sy, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF5B8'; ctx.beginPath(); ctx.arc(pt.sx, pt.sy, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'FIREBALL') {
      const gr = ctx.createRadialGradient(pt.sx, pt.sy, 2, pt.sx, pt.sy, t * 1.15);
      gr.addColorStop(0, '#FFFFFF');
      gr.addColorStop(0.28, '#FFF066');
      gr.addColorStop(0.58, '#FF7B00');
      gr.addColorStop(0.84, 'rgba(195, 24, 0, 0.72)');
      gr.addColorStop(1, 'rgba(140, 10, 0, 0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(pt.sx, pt.sy, t * 1.15, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'ARROWS_VOLLEY') {
      const ang = Math.atan2(p.ty - p.sy, p.tx - p.sx);
      ctx.translate(pt.sx, pt.sy);
      ctx.rotate(-ang);
      for (let k = -2; k <= 2; k++) {
        ctx.strokeStyle = '#6B3D16';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-10, k * 4); ctx.lineTo(8, k * 4); ctx.stroke();
        ctx.fillStyle = p.team === 'BLUE' ? '#2B88FF' : '#E83535';
        ctx.fillRect(-12, k * 4 - 2, 4, 4);
      }
    } else if (p.kind === 'BULLET') {
      ctx.fillStyle = '#FFE066';
      ctx.shadowColor = '#FFA500'; ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.arc(pt.sx, pt.sy, 3.4, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'DARK_ORB') {
      ctx.fillStyle = '#C84BFF';
      ctx.beginPath(); ctx.arc(pt.sx, pt.sy, 3.8, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'CANNONBALL') {
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(pt.sx, pt.sy, 5.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      const ang = Math.atan2(p.ty - p.sy, p.tx - p.sx);
      ctx.translate(pt.sx, pt.sy);
      ctx.rotate(-ang);
      ctx.strokeStyle = '#F5E6CA'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.stroke();
      ctx.fillStyle = p.team === 'BLUE' ? '#2B88FF' : '#E83535';
      ctx.fillRect(-8, -2, 3, 4);
    }
    ctx.restore();
  }

  /* =========================================================================
   * 13. DOM HUD, HAND CARDS & DUAL POINTER INPUT (DRAG & DROP + TAP & PLACE)
   * ========================================================================= */
  const handSlotsEl = document.getElementById('hand-slots');
  const nextCardCanvas = document.getElementById('next-card-canvas');
  const nextCardCostEl = document.getElementById('next-card-cost');
  const dragGhostEl = document.getElementById('drag-ghost');
  const dragGhostCanvas = document.getElementById('drag-ghost-canvas');
  const timerBoxEl = document.getElementById('timer-box');
  const timerValEl = document.getElementById('timer-value');
  const phaseLabelEl = document.getElementById('phase-label');
  const blueCrownsEl = document.getElementById('blue-crowns');
  const redCrownsEl = document.getElementById('red-crowns');
  const elixirNumEl = document.getElementById('elixir-drop-num');
  const elixirFillEl = document.getElementById('elixir-fill');
  const elixirTrackEl = document.getElementById('elixir-bar-track');
  const elixirRateEl = document.getElementById('elixir-rate-tag');
  const bottomHudEl = document.getElementById('bottom-hud');

  const elixirTickSpans = Array.from(document.querySelectorAll('#elixir-ticks span'));
  let prevAffordable = [false, false, false, false];
  let persistentSlotEls = [];

  // Create 4 persistent card slot DOM elements ONCE so mobile touch pointer capture is NEVER broken by innerHTML wipes!
  function initPersistentHandSlots() {
    if (persistentSlotEls.length === 4) return;
    handSlotsEl.innerHTML = '';
    persistentSlotEls = [];
    for (let i = 0; i < 4; i++) {
      const slot = document.createElement('div');
      slot.className = 'card-slot';
      slot.dataset.slot = String(i);

      const artCanvas = document.createElement('canvas');
      artCanvas.className = 'card-art';
      artCanvas.width = 116;
      artCanvas.height = 140;

      const mask = document.createElement('div');
      mask.className = 'card-charge-mask';

      const cost = document.createElement('div');
      cost.className = 'card-cost';

      const nameBar = document.createElement('div');
      nameBar.className = 'card-name-bar';

      slot.appendChild(artCanvas);
      slot.appendChild(mask);
      slot.appendChild(cost);
      slot.appendChild(nameBar);

      slot.addEventListener('pointerdown', (e) => onCardPointerDown(e, i));
      handSlotsEl.appendChild(slot);
      persistentSlotEls.push({ slot, artCanvas, mask, cost, nameBar, lastCardId: null });
    }
  }

  function rebuildHandUI(animateSlotIndex = -1) {
    initPersistentHandSlots();
    const blue = G.players[getLocalTeam()];

    for (let i = 0; i < 4; i++) {
      const item = persistentSlotEls[i];
      const card = CARD_MAP[blue.hand[i]];
      const isIntroEmpty = G.running && G.phase === 0 && i >= G.introDealtCount;
      const isDraggedOut = G.dragging && G.dragSlot === i;
      const isRefilling = blue.handRefillTimers[i] > 0;
      const isEmpty = isIntroEmpty || isDraggedOut || isRefilling;

      if (item.lastCardId !== card.cardId) {
        const actx = item.artCanvas.getContext('2d');
        actx.clearRect(0, 0, item.artCanvas.width, item.artCanvas.height);
        actx.drawImage(getPortraitCanvas(card.cardId), 0, 0, item.artCanvas.width, item.artCanvas.height);
        item.cost.textContent = card.elixirCost;
        item.nameBar.textContent = card.name;
        item.lastCardId = card.cardId;
      }

      item.slot.classList.toggle('rare', card.rarity === 'RARE');
      item.slot.classList.toggle('epic', card.rarity === 'EPIC');
      item.slot.classList.toggle('legendary', card.rarity === 'LEGENDARY');
      item.slot.classList.toggle('selected', !isEmpty && G.selectedSlot === i);
      item.slot.classList.toggle('empty-slot', isEmpty);

      if (!isEmpty && animateSlotIndex === i) {
        item.slot.classList.remove('deal-in');
        void item.slot.offsetWidth;
        item.slot.classList.add('deal-in');
      } else if (isEmpty) {
        item.slot.classList.remove('deal-in');
      }
    }

    const nextCard = CARD_MAP[blue.nextCard];
    const nctx = nextCardCanvas.getContext('2d');
    nctx.clearRect(0, 0, nextCardCanvas.width, nextCardCanvas.height);
    if (nextCard && (!G.running || G.phase > 0 || G.introDealtCount >= 4)) {
      nctx.drawImage(getPortraitCanvas(nextCard.cardId), 0, 0, nextCardCanvas.width, nextCardCanvas.height);
      nextCardCostEl.textContent = nextCard.elixirCost;
      nextCardCostEl.style.opacity = '1';
    } else {
      nextCardCostEl.style.opacity = '0';
    }
  }

  function triggerElixirGainPulse(newInt) {
    // 1. Left elixir droplet elastic scale pulse (1.0 -> 1.35 -> 1.0, 220ms)
    elixirNumEl.classList.remove('gain-pulse');
    void elixirNumEl.offsetWidth;
    elixirNumEl.classList.add('gain-pulse');

    // 2. Flash the newly filled segment in the 10-segment bar
    const segIdx = newInt - 1;
    if (segIdx >= 0 && segIdx < elixirTickSpans.length) {
      const sp = elixirTickSpans[segIdx];
      sp.classList.remove('seg-flash');
      void sp.offsetWidth;
      sp.classList.add('seg-flash');
    }
  }

  function updateHUD() {
    if (!G) return;
    const localTeam = getLocalTeam();
    const enemyTeam = localTeam === 'BLUE' ? 'RED' : 'BLUE';
    const blue = G.players[localTeam];
    const red = G.players[enemyTeam];

    blueCrownsEl.textContent = blue.crowns;
    redCrownsEl.textContent = red.crowns;

    let rem = 180;
    let label = '常規時間';
    if (G.phase === 0) {
      rem = 180; label = '準備中';
    } else if (G.phase === 1) {
      rem = Math.max(0, 180 - G.elapsed); label = '常規時間 1x';
    } else if (G.phase === 2) {
      rem = Math.max(0, 180 - G.elapsed); label = '雙倍聖水 2x';
    } else if (G.phase === 3) {
      rem = Math.max(0, 300 - G.elapsed); label = G.elixirMultiplier === 3 ? '驟死戰 3x' : '驟死戰 2x';
    } else {
      rem = 0; label = '決勝時刻';
    }

    const mins = Math.floor(rem / 60);
    const secs = Math.floor(rem % 60);
    timerValEl.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
    phaseLabelEl.textContent = label;
    timerBoxEl.classList.toggle('urgent', (G.phase === 2 || G.phase === 3) && rem <= 10 && rem > 0);

    const intElixir = Math.floor(blue.elixir + 1e-6);
    if (G.phase > 0 && G.phase < 4 && intElixir > G.prevIntElixir) {
      triggerElixirGainPulse(intElixir);
    }
    G.prevIntElixir = intElixir;

    elixirNumEl.textContent = intElixir;
    elixirFillEl.style.width = `${(blue.elixir / 10) * 100}%`;
    elixirRateEl.textContent = G.elixirMultiplier > 0 ? `${G.elixirMultiplier}x` : '—';
    elixirTrackEl.classList.toggle('double-elixir', G.elixirMultiplier >= 2);
    elixirTrackEl.classList.toggle('full-leak', blue.elixir >= 9.99 && G.phase > 0 && G.phase < 4);

    for (let i = 0; i < persistentSlotEls.length; i++) {
      const item = persistentSlotEls[i];
      const card = CARD_MAP[blue.hand[i]];
      if (!card) continue;
      const canAfford = blue.elixir >= card.elixirCost - 1e-6;
      item.slot.classList.toggle('unaffordable', !canAfford);
      if (canAfford && !prevAffordable[i] && G.phase > 0) {
        item.slot.classList.remove('ready-pop');
        void item.slot.offsetWidth;
        item.slot.classList.add('ready-pop');
      }
      prevAffordable[i] = canAfford;

      item.mask.style.height = canAfford ? '0%' : `${Math.max(0, Math.min(100, (blue.elixir / card.elixirCost) * 100))}%`;
    }

    // Show "1秒" dark countdown overlay on Next card while any hand slot is refilling
    const maxRefill = Math.max(...blue.handRefillTimers);
    const nextTimerEl = document.getElementById('next-card-timer');
    if (nextTimerEl) {
      if (maxRefill > 0.01 && G.phase > 0) {
        nextTimerEl.classList.add('show');
        nextTimerEl.textContent = `${Math.ceil(maxRefill)}秒`;
      } else {
        nextTimerEl.classList.remove('show');
      }
    }
  }

  // Unified Mobile-Safe Pointer Events State Machine (Persistent DOM + Global Window Tracking)
  let pointerStart = { x: 0, y: 0 };

  function isPointerOverArenaCanvas(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
  }

  function isPointerOverHandBar(clientY) {
    const r = bottomHudEl.getBoundingClientRect();
    return clientY >= r.top;
  }

  function clearDragState() {
    if (!G) return;
    G.dragSlot = null;
    G.dragPointerId = null;
    G.dragging = false;
    G.dragOverArena = false;
    G.selectedSlot = null;
    G.hoverOverArena = false;
    G.spellHighlight = null;
    dragGhostEl.style.display = 'none';
    rebuildHandUI();
  }

  function onCardPointerDown(e, slotIndex) {
    SFX.init();
    if (!G.running || G.paused || G.ended || G.phase === 0 || G.phase === 4) return;
    const localPl = G.players[getLocalTeam()];
    if (localPl.handRefillTimers[slotIndex] > 0) return;

    const card = CARD_MAP[localPl.hand[slotIndex]];
    if (!card) return;

    // Standard mobile UX: block dragging onto arena when elixir is insufficient!
    if (localPl.elixir < card.elixirCost - 1e-6) {
      e.preventDefault();
      SFX.playError();
      showWarnToast('聖水不足！');
      const slotItem = persistentSlotEls[slotIndex];
      if (slotItem && slotItem.slot) {
        slotItem.slot.classList.remove('unaffordable-shake');
        void slotItem.slot.offsetWidth;
        slotItem.slot.classList.add('unaffordable-shake');
      }
      clearDragState();
      return;
    }

    e.preventDefault();
    pointerStart = { x: e.clientX, y: e.clientY };
    G.dragSlot = slotIndex;
    G.dragPointerId = e.pointerId;
    G.dragging = false;
    G.dragOverArena = false;

    const gctx = dragGhostCanvas.getContext('2d');
    gctx.clearRect(0, 0, dragGhostCanvas.width, dragGhostCanvas.height);
    gctx.drawImage(getPortraitCanvas(card.cardId), 0, 0, dragGhostCanvas.width, dragGhostCanvas.height);
  }

  window.addEventListener('pointermove', (e) => {
    if (!G) return;

    // Desktop hover preview when a card is tap-selected
    if (G.selectedSlot !== null && !G.dragging) {
      const hw = screenToWorld(e.clientX, e.clientY);
      G.hoverWorldX = hw.wx;
      G.hoverWorldY = hw.wy;
      G.hoverOverArena = isPointerOverArenaCanvas(e.clientX, e.clientY);
    }

    if (G.dragSlot === null || e.pointerId !== G.dragPointerId) return;
    e.preventDefault();

    const dist = Math.hypot(e.clientX - pointerStart.x, e.clientY - pointerStart.y);
    if (!G.dragging && dist > 8) {
      G.dragging = true;
      G.selectedSlot = G.dragSlot;
      // Toggle class in-place on persistent DOM node (never destroys touch target!)
      rebuildHandUI();
    }

    if (G.dragging) {
      const inArena = isPointerOverArenaCanvas(e.clientX, e.clientY);
      const w = screenToWorld(e.clientX, e.clientY);
      G.dragWorldX = w.wx;
      G.dragWorldY = w.wy;
      G.dragOverArena = inArena;

      // Seamless switch: hide floating card ghost once finger enters arena canvas
      if (inArena) {
        dragGhostEl.style.display = 'none';
      } else {
        dragGhostEl.style.display = 'block';
        dragGhostEl.style.left = `${e.clientX}px`;
        dragGhostEl.style.top = `${e.clientY}px`;
      }
    }
  }, { passive: false });

  window.addEventListener('pointerup', (e) => {
    if (!G || G.dragSlot === null || e.pointerId !== G.dragPointerId) return;
    const slot = G.dragSlot;
    const wasDragging = G.dragging;
    const inArena = isPointerOverArenaCanvas(e.clientX, e.clientY);
    const overHand = isPointerOverHandBar(e.clientY);

    // Unconditionally clear drag state first to prevent any ghost locking
    G.dragSlot = null;
    G.dragPointerId = null;
    G.dragging = false;
    G.dragOverArena = false;
    dragGhostEl.style.display = 'none';

    if (wasDragging) {
      if (overHand || !inArena) {
        G.selectedSlot = null;
        G.hoverOverArena = false;
        G.spellHighlight = null;
        rebuildHandUI();
      } else {
        const w = screenToWorld(e.clientX, e.clientY);
        if (!playCard(getLocalTeam(), slot, w.wx, w.wy)) {
          // Immediately clear selection & ghost preview on failed play (e.g. insufficient elixir)
          G.selectedSlot = null;
          G.hoverOverArena = false;
          G.spellHighlight = null;
          rebuildHandUI();
        }
      }
    } else {
      // Tap & Place toggle
      G.selectedSlot = G.selectedSlot === slot ? null : slot;
      rebuildHandUI();
    }
  });

  window.addEventListener('pointercancel', clearDragState);
  window.addEventListener('blur', clearDragState);

  // Mode B (Phase 8.2): Tap card to select -> Press & Drag on Arena to aim -> Deploy ONLY on pointerup!
  canvas.addEventListener('pointerdown', (e) => {
    SFX.init();
    if (!G || !G.running || G.paused || G.ended || G.phase === 0 || G.phase === 4) return;
    if (G.selectedSlot === null || G.dragging) return;
    const slot = G.selectedSlot;
    const localPl = G.players[getLocalTeam()];
    const cid = localPl.hand[slot];
    const card = CARD_MAP[cid];
    if (!card || localPl.handRefillTimers[slot] > 0) return;
    e.preventDefault();
    const w = screenToWorld(e.clientX, e.clientY);
    G.dragSlot = slot;
    G.dragPointerId = e.pointerId;
    G.dragStartX = e.clientX;
    G.dragStartY = e.clientY;
    G.dragging = true;
    G.dragOverArena = true;
    G.dragWorldX = w.wx;
    G.dragWorldY = w.wy;
    dragGhostEl.style.display = 'none';
    const dctx = dragGhostCanvas.getContext('2d');
    dctx.clearRect(0, 0, dragGhostCanvas.width, dragGhostCanvas.height);
    dctx.drawImage(getPortraitCanvas(cid), 0, 0, dragGhostCanvas.width, dragGhostCanvas.height);
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  });

  /* =========================================================================
   * 14. BANNERS, TOASTS, EMOTES & MODALS
   * ========================================================================= */
  let bannerTimeout = null;
  function showBanner(title, sub, durationSec = 2.0) {
    const el = document.getElementById('center-banner');
    document.getElementById('banner-title').textContent = title;
    document.getElementById('banner-sub').textContent = sub;
    el.classList.add('show');
    clearTimeout(bannerTimeout);
    bannerTimeout = setTimeout(() => el.classList.remove('show'), durationSec * 1000);
  }

  let toastTimeout = null;
  function showWarnToast(msg) {
    const el = document.getElementById('warn-toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => el.classList.remove('show'), 1100);
  }

  const modalOverlay = document.getElementById('modal-overlay');
  const modalTitle = document.getElementById('modal-title');
  const modalSub = document.getElementById('modal-sub');
  const modalDeck = document.getElementById('modal-deck');
  const modalCrowns = document.getElementById('modal-crowns');
  const modalStats = document.getElementById('modal-stats');
  const modalBtn = document.getElementById('modal-action-btn');

  function hideModal() { modalOverlay.classList.add('hidden'); }

  function showStartModal() {
    modalTitle.textContent = '皇室戰爭 1v1 競技場';
    modalSub.innerHTML = 'Level 11 錦標賽標準 • 20 TPS 確定性引擎 • 18×32 精確網格<br />支援拖曳投放與點選部署（含貼邊吸附與防禦塔滑行繞路）';
    modalDeck.style.display = 'grid';
    modalCrowns.style.display = 'none';
    modalStats.style.display = 'none';
    modalBtn.textContent = '開始 1v1 對戰';
    modalBtn.onclick = () => {
      SFX.init();
      resetGame(true);
    };
    modalOverlay.classList.remove('hidden');
  }

  function showPauseModal() {
    if (window.CR_MP && CR_MP.isActive()) return;
    G.paused = true;
    modalTitle.textContent = '對戰已暫停';
    modalSub.textContent = '你可以繼續目前對局，或重新開局測試。';
    modalDeck.style.display = 'none';
    modalCrowns.style.display = 'flex';
    modalStats.style.display = 'none';
    document.getElementById('res-blue').textContent = G.players.BLUE.crowns;
    document.getElementById('res-red').textContent = G.players.RED.crowns;
    modalBtn.textContent = '繼續對戰';
    modalBtn.onclick = () => {
      G.paused = false;
      hideModal();
    };
    modalOverlay.classList.remove('hidden');
  }

  function showResultModal() {
    const localTeam = getLocalTeam();
    const enemyTeam = localTeam === 'BLUE' ? 'RED' : 'BLUE';
    const win = G.winner === localTeam;
    const draw = G.winner === 'DRAW';
    modalTitle.textContent = draw ? '平局！' : (win ? '勝利！Victory' : '敗北！Defeat');
    modalSub.textContent = draw
      ? '雙方殘存防禦塔同時歸零，勢均力敵！'
      : (win ? '精彩的推進與防守微操，成功擊潰敵方防線！' : '對手攻勢猛烈，調整出牌節奏再戰一局！');
    modalDeck.style.display = 'none';
    modalCrowns.style.display = 'flex';
    modalStats.style.display = 'grid';
    document.getElementById('res-blue').textContent = G.players[localTeam].crowns;
    document.getElementById('res-red').textContent = G.players[enemyTeam].crowns;
    const dur = Math.max(0, Math.floor(G.elapsed));
    document.getElementById('res-time').textContent = `${Math.floor(dur / 60)}:${(dur % 60).toString().padStart(2, '0')}`;
    document.getElementById('res-cards').textContent = G.players[localTeam].cardsPlayed;
    const crownGold = G.players[localTeam].crowns * 10000;
    G.pendingCrownGold = crownGold;
    const goldCellEl = document.getElementById('res-gold-cell');
    const goldEarnedEl = document.getElementById('res-gold-earned');
    if (goldCellEl && goldEarnedEl) {
      goldCellEl.style.display = 'block';
      goldEarnedEl.textContent = `+${crownGold.toLocaleString('en-US')} 金幣（${G.players[localTeam].crowns} 皇冠）`;
    }
    modalBtn.textContent = '確定（返回大廳）';
    modalBtn.onclick = () => {
      SFX.init();
      SFX.playClick();
      exitBattleToLobby();
    };
    modalOverlay.classList.remove('hidden');
  }

  document.getElementById('btn-mute').addEventListener('click', (e) => {
    SFX.init();
    SFX.muted = !SFX.muted;
    e.currentTarget.textContent = SFX.muted ? '🔇' : '🔊';
  });

  document.getElementById('btn-pause').addEventListener('click', () => {
    if (window.CR_MP && CR_MP.isActive()) return;
    if (!G.running || G.ended) return;
    if (G.paused) {
      G.paused = false;
      hideModal();
    } else {
      showPauseModal();
    }
  });

  const emotePicker = document.getElementById('emote-picker');
  document.getElementById('emote-btn').addEventListener('click', () => {
    SFX.init();
    emotePicker.classList.toggle('open');
  });

  emotePicker.querySelectorAll('.emote-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      const emoji = btn.dataset.emote;
      const king = getTower('BLUE', 'KING');
      G.emotes.push({ x: king ? king.x : 9, y: king ? king.y + 3.2 : 6, emoji, life: 2.2 });
      SFX.playDeploy();
      emotePicker.classList.remove('open');
    });
  });

  /* =========================================================================
   * 15. MAIN FIXED-TIMESTEP LOOP (20 TPS LOGIC + 60 FPS INTERPOLATED RENDER)
   * ========================================================================= */
  let lastTs = 0;
  let accumulator = 0;

  function mainLoop(ts) {
    if (!lastTs) lastTs = ts;
    const rawDt = Math.min(0.1, (ts - lastTs) / 1000);
    lastTs = ts;

    if (G && G.running && !G.paused && !G.ended) {
      accumulator += rawDt;
      while (accumulator >= CONFIG.tickDt) {
        simStep(CONFIG.tickDt);
        accumulator -= CONFIG.tickDt;
      }
      updateHUD();
    }

    if (G) {
      const alpha = Math.max(0, Math.min(1, accumulator / CONFIG.tickDt));
      renderFrame(alpha);
    }
    requestAnimationFrame(mainLoop);
  }

  /* =========================================================================
   * 16. PHASE 5: LOBBY, HORIZONTAL SWIPE, TRAINING CAMP & DECK/COLLECTION
   * ========================================================================= */
  const lobbyViewEl = document.getElementById('lobby-view');
  const battleViewEl = document.getElementById('battle-view');
  const swipeViewportEl = document.getElementById('swipe-viewport');
  const swipeTrackEl = document.getElementById('swipe-track');
  const navTabShopEl = document.getElementById('nav-tab-shop');
  const navTabDeckEl = document.getElementById('nav-tab-deck');
  const navTabBattleEl = document.getElementById('nav-tab-battle');
  const navTabSocialEl = document.getElementById('nav-tab-social');
  const tcModalEl = document.getElementById('training-camp-modal');
  const ciModalEl = document.getElementById('card-info-modal');
  const mmVeilEl = document.getElementById('matchmaking-transition');
  const lobbyToastEl = document.getElementById('lobby-toast');

  const ALL_CARD_IDS = CONFIG.starterDeck.map(c => c.cardId);

  const LOBBY = {
    inBattle: false,
    page: 2, // 0 = Shop/Market, 1 = Deck/Collection, 2 = Battle Lobby
    subTab: 'deck', // 'deck' | 'collection'
    gold: (() => {
      try {
        const raw = localStorage.getItem('cr_player_gold');
        if (raw !== null) {
          const v = parseInt(raw, 10);
          if (Number.isFinite(v)) return v;
        }
        const initGold = 120000 + Math.floor(Math.random() * 40001);
        localStorage.setItem('cr_player_gold', String(initGold));
        return initGold;
      } catch (_) {
        return 140000;
      }
    })(),
    gems: (() => {
      try {
        const raw = localStorage.getItem('cr_player_gems');
        if (raw !== null) {
          const v = parseInt(raw, 10);
          if (Number.isFinite(v)) return v;
        }
        localStorage.setItem('cr_player_gems', '709');
        return 709;
      } catch (_) {
        return 709;
      }
    })(),
    unlockedCards: (() => {
      try {
        const raw = localStorage.getItem('cr_unlocked_cards_v1');
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) return arr.filter(id => !!CARD_MAP[id]);
        }
      } catch (_) {}
      return [];
    })(),
    bgmEnabled: (() => { try { return localStorage.getItem('cr_bgm_enabled') !== '0'; } catch (_) { return true; } })(),
    activeDeckIdx: (() => { try { const v = parseInt(localStorage.getItem('cr_active_deck_idx') || '0', 10); return (v >= 0 && v < 10) ? v : 0; } catch (_) { return 0; } })(),
    selectedArena: 0, // 0..7 (Training Camp -> Arena 7 Royal Arena)
    aiDifficulty: (() => { try { return localStorage.getItem('cr_ai_diff') || 'medium'; } catch (_) { return 'medium'; } })(),
    decks: (() => {
      const defaults = [
        ALL_CARD_IDS.slice(0, 8),
        ['spear_goblins', 'goblins', 'goblin_cage', 'goblin_hut', 'giant', 'musketeer', 'fireball', 'arrows'],
        ['hog_rider', 'valkyrie', 'wizard', 'inferno_tower', 'electro_spirit', 'skeletons', 'zap', 'fireball'],
        ['minion_giant', 'flying_machine', 'mortar', 'battle_ram', 'bats', 'bomb_tower', 'zap', 'rocket'],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null]
      ];
      try {
        const raw = localStorage.getItem('cr_player_decks_v2');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length === 10) {
            return parsed.map((d, idx) => (Array.isArray(d) && d.length === 8) ? d.map(id => (id && CARD_MAP[id] ? id : null)) : defaults[idx]);
          }
        }
      } catch (_) {}
      return defaults;
    })(),
    sortMode: 'elixir', // 'elixir' | 'rarity'
    focusedKey: null, // e.g. 'deck-2' or 'bench-knight' or 'col-fireball'
    swapCardId: null, // cardId waiting to be placed into active deck
    trophies: (() => { try { const v = parseInt(localStorage.getItem('cr_player_trophies') || '0', 10); return Number.isFinite(v) ? v : 0; } catch (_) { return 0; } })(),
    stats: (() => {
      const def = { wins: 0, threeCrownWins: 0, highestTrophies: 0, cardUsage: {}, favoriteCard: 'knight' };
      try {
        const raw = localStorage.getItem('cr_player_stats_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            return {
              wins: Number.isFinite(parsed.wins) ? parsed.wins : 0,
              threeCrownWins: Number.isFinite(parsed.threeCrownWins) ? parsed.threeCrownWins : 0,
              highestTrophies: Number.isFinite(parsed.highestTrophies) ? parsed.highestTrophies : 0,
              cardUsage: (parsed.cardUsage && typeof parsed.cardUsage === 'object') ? parsed.cardUsage : {},
              favoriteCard: (parsed.favoriteCard && CARD_MAP[parsed.favoriteCard]) ? parsed.favoriteCard : 'knight'
            };
          }
        }
      } catch (_) {}
      return def;
    })()
  };

  function savePlayerStats() {
    try {
      localStorage.setItem('cr_player_trophies', String(LOBBY.trophies));
      localStorage.setItem('cr_player_stats_v1', JSON.stringify(LOBBY.stats));
    } catch (_) {}
  }

  function recordCardUsage(cardId) {
    if (!CARD_MAP[cardId]) return;
    LOBBY.stats.cardUsage[cardId] = (LOBBY.stats.cardUsage[cardId] || 0) + 1;
    let bestId = LOBBY.stats.favoriteCard || cardId;
    let bestCnt = LOBBY.stats.cardUsage[bestId] || 0;
    for (const [cid, cnt] of Object.entries(LOBBY.stats.cardUsage)) {
      if (cnt > bestCnt && CARD_MAP[cid]) {
        bestCnt = cnt;
        bestId = cid;
      }
    }
    LOBBY.stats.favoriteCard = bestId;
    savePlayerStats();
  }

  function isCardUnlocked(cardId) {
    const c = CARD_MAP[cardId];
    if (!c) return false;
    return !c.lockedByDefault || LOBBY.unlockedCards.includes(cardId);
  }

  function unlockCard(cardId) {
    if (!CARD_MAP[cardId]) return;
    if (!LOBBY.unlockedCards.includes(cardId)) {
      LOBBY.unlockedCards.push(cardId);
      try { localStorage.setItem('cr_unlocked_cards_v1', JSON.stringify(LOBBY.unlockedCards)); } catch (_) {}
    }
    renderDeckAndCollection(false);
    renderShopUI();
    if (window.CR_AUTH) CR_AUTH.syncProfile();
  }

  function cardRarityClass(rarity) {
    if (rarity === 'LEGENDARY') return ' legendary';
    if (rarity === 'EPIC') return ' epic';
    if (rarity === 'RARE') return ' rare';
    return '';
  }

  function saveDecksToStorage() {
    try {
      localStorage.setItem('cr_player_decks_v2', JSON.stringify(LOBBY.decks));
      localStorage.setItem('cr_active_deck_idx', String(LOBBY.activeDeckIdx));
    } catch (_) {}
    if (window.CR_AUTH) CR_AUTH.syncProfile();
  }

  function getActiveBattleDeckIds() {
    const d = LOBBY.decks[LOBBY.activeDeckIdx].filter(id => id && isCardUnlocked(id));
    return d.length === 8 ? d : ALL_CARD_IDS.slice(0, 8);
  }

  let lobbyToastTimer = null;
  function showLobbyToast(msg) {
    lobbyToastEl.textContent = msg;
    lobbyToastEl.classList.add('show');
    clearTimeout(lobbyToastTimer);
    lobbyToastTimer = setTimeout(() => lobbyToastEl.classList.remove('show'), 1400);
  }

  // --- Horizontal Swipe Navigation (4 Pages: [0] Shop | [1] Deck | [2] Battle | [3] Social) ---
  function setLobbyPage(pageIdx, animate = true) {
    LOBBY.page = Math.max(0, Math.min(3, pageIdx));
    swipeTrackEl.classList.toggle('snapping', animate);
    swipeTrackEl.style.transform = `translate3d(${-LOBBY.page * 25}%, 0, 0)`;
    if (navTabShopEl) navTabShopEl.classList.toggle('active', LOBBY.page === 0);
    navTabDeckEl.classList.toggle('active', LOBBY.page === 1);
    navTabBattleEl.classList.toggle('active', LOBBY.page === 2);
    if (navTabSocialEl) navTabSocialEl.classList.toggle('active', LOBBY.page === 3);
    if (LOBBY.page !== 1) {
      LOBBY.focusedKey = null;
      LOBBY.swapCardId = null;
      renderDeckAndCollection();
    }
    if (LOBBY.page === 3 && window.CR_SOCIAL) {
      CR_SOCIAL.loadFriendsAndRequests();
    }
  }

  let sw = { active: false, locked: null, pid: null, startX: 0, startY: 0, lastX: 0, startTime: 0, dx: 0 };
  swipeViewportEl.addEventListener('pointerdown', (e) => {
    if (LOBBY.inBattle || tcModalEl.classList.contains('open') || ciModalEl.classList.contains('open')) return;
    if (e.target.closest('button')) return;
    sw = { active: true, locked: null, pid: e.pointerId, startX: e.clientX, startY: e.clientY, lastX: e.clientX, startTime: performance.now(), dx: 0 };
  });

  window.addEventListener('pointermove', (e) => {
    if (!sw.active || e.pointerId !== sw.pid) return;
    const dx = e.clientX - sw.startX;
    const dy = e.clientY - sw.startY;
    if (!sw.locked && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
      sw.locked = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
      if (sw.locked === 'h') swipeTrackEl.classList.remove('snapping');
    }
    if (sw.locked === 'h') {
      sw.dx = dx;
      sw.lastX = e.clientX;
      const vw = swipeViewportEl.getBoundingClientRect().width || 360;
      const basePx = -LOBBY.page * vw;
      let targetPx = basePx + dx;
      // Rubber-banding beyond 4-page boundaries
      if (targetPx > 0) targetPx = targetPx * 0.28;
      if (targetPx < -vw * 3) targetPx = -vw * 3 + (targetPx + vw * 3) * 0.28;
      swipeTrackEl.style.transform = `translate3d(${targetPx}px, 0, 0)`;
    }
  });

  function finishSwipe() {
    if (!sw.active) return;
    const wasH = sw.locked === 'h';
    const dx = sw.dx;
    const dt = Math.max(1, performance.now() - sw.startTime);
    sw.active = false;
    sw.locked = null;
    if (!wasH) return;
    const vw = swipeViewportEl.getBoundingClientRect().width || 360;
    const velocity = Math.abs(dx) / dt;
    let nextPage = LOBBY.page;
    if (dx > vw * 0.25 || (dx > 36 && velocity > 0.45)) nextPage = Math.max(0, LOBBY.page - 1);
    else if (dx < -vw * 0.25 || (dx < -36 && velocity > 0.45)) nextPage = Math.min(3, LOBBY.page + 1);
    if (nextPage !== LOBBY.page) SFX.playClick();
    setLobbyPage(nextPage, true);
  }
  window.addEventListener('pointerup', finishSwipe);
  window.addEventListener('pointercancel', finishSwipe);

  if (navTabShopEl) navTabShopEl.addEventListener('click', () => { SFX.init(); SFX.playClick(); setLobbyPage(0, true); });
  navTabDeckEl.addEventListener('click', () => { SFX.init(); SFX.playClick(); setLobbyPage(1, true); });
  navTabBattleEl.addEventListener('click', () => { SFX.init(); SFX.playClick(); setLobbyPage(2, true); });
  if (navTabSocialEl) navTabSocialEl.addEventListener('click', () => { SFX.init(); SFX.playClick(); setLobbyPage(3, true); });
  document.getElementById('mini-deck-btn').addEventListener('click', () => { SFX.init(); SFX.playClick(); setLobbyPage(1, true); });

  // --- Procedural 3D Floating Training Camp Island Renderer ---
  const lobbyIslandCanvas = document.getElementById('lobby-island-canvas');
  const tcIslandCanvas = document.getElementById('tc-island-canvas');

  function drawGoblinStadiumIsland(targetCanvas, timeSec) {
    if (!targetCanvas) return;
    const c = targetCanvas.getContext('2d');
    const w = targetCanvas.width, h = targetCanvas.height;
    c.clearRect(0, 0, w, h);
    const bob = Math.sin(timeSec * 1.9) * 7;
    c.save();
    c.translate(w * 0.5, h * 0.52 + bob);

    // Dark stone pedestal
    const rg = c.createLinearGradient(0, -10, 0, 120);
    rg.addColorStop(0, '#5A6270'); rg.addColorStop(1, '#1F2530');
    c.fillStyle = rg; c.strokeStyle = '#141921'; c.lineWidth = 4;
    c.beginPath(); c.roundRect(-168, -24, 336, 128, [26, 26, 52, 52]); c.fill(); c.stroke();

    // Turquoise moat + lush arena grass inside palisade
    c.fillStyle = '#22B8CF';
    c.beginPath(); c.roundRect(-162, -112, 324, 174, 24); c.fill(); c.stroke();
    c.fillStyle = '#7DC23B';
    c.beginPath(); c.roundRect(-130, -90, 260, 134, 16); c.fill();

    // Central stream & twin wooden bridges
    c.fillStyle = '#1AA3E8'; c.fillRect(-160, -28, 320, 20);
    [-68, 36].forEach(bx => {
      c.fillStyle = '#C99060'; c.strokeStyle = '#4A280E'; c.lineWidth = 2.4;
      c.beginPath(); c.roundRect(bx, -34, 36, 32, 3); c.fill(); c.stroke();
    });

    // Pointed Wooden Log Palisade Ring & Bleachers (matching 82201.jpg!)
    c.fillStyle = '#8C582B'; c.strokeStyle = '#3B200A'; c.lineWidth = 2.4;
    [[-138,-68],[-138,-22],[-138,24],[-98,42],[98,42],[138,24],[138,-22],[138,-68]].forEach(([px, py]) => {
      c.beginPath(); c.roundRect(px - 14, py - 24, 28, 44, 6); c.fill(); c.stroke();
    });

    // Giant Wooden Waterwheel at top center
    c.fillStyle = '#9E6232'; c.strokeStyle = '#3B200A'; c.lineWidth = 2.6;
    c.beginPath(); c.roundRect(-30, -138, 60, 56, 10); c.fill(); c.stroke();
    for (let y = -128; y <= -92; y += 12) {
      c.beginPath(); c.moveTo(-28, y); c.lineTo(28, y); c.stroke();
    }

    // Red & Blue Goblin Stadium Cloth Awning on right
    c.fillStyle = '#E83535'; c.strokeStyle = '#4A1212'; c.lineWidth = 2.2;
    c.beginPath(); c.roundRect(96, -104, 62, 54, 5); c.fill(); c.stroke();
    c.fillStyle = '#2B88FF';
    c.beginPath(); c.roundRect(104, -50, 54, 24, 4); c.fill(); c.stroke();

    c.restore();
  }

  function drawFloatingIsland(targetCanvas, timeSec) {
    if (!targetCanvas) return;
    // Phase 3: Render official assets/arena/*.png thumbnail with floating hover bob
    if (window.CR_ASSETS) {
      const arenaInfo = CR_ASSETS.getArenaInfo(LOBBY.selectedArena);
      const aImg = arenaInfo ? CR_ASSETS.getLoadedImage(arenaInfo.img) : null;
      if (aImg && aImg.naturalWidth > 0) {
        const c = targetCanvas.getContext('2d');
        const w = targetCanvas.width;
        const h = targetCanvas.height;
        c.clearRect(0, 0, w, h);
        const bob = Math.sin(timeSec * 1.9) * 6;
        const isHeroModal = targetCanvas.id === 'tc-island-canvas';
        const padFactor = isHeroModal ? 0.98 : 0.90;
        const fitScale = Math.min((w * padFactor) / aImg.naturalWidth, (h * padFactor) / aImg.naturalHeight);
        const dw = aImg.naturalWidth * fitScale;
        const dh = aImg.naturalHeight * fitScale;
        const dx = (w - dw) * 0.5;
        const dy = (h - dh) * 0.5 + bob;

        c.save();
        // Soft radial glow beneath floating official arena island
        const glow = c.createRadialGradient(w * 0.5, h * 0.80, 12, w * 0.5, h * 0.80, dw * 0.46);
        glow.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c.fillStyle = glow;
        c.beginPath(); c.ellipse(w * 0.5, h * 0.84, dw * 0.44, dh * 0.14, 0, 0, Math.PI * 2); c.fill();

        c.shadowColor = 'rgba(0, 0, 0, 0.48)';
        c.shadowBlur = 18;
        c.shadowOffsetY = 9;
        c.drawImage(aImg, dx, dy, dw, dh);
        c.restore();
        return;
      }
    }
    if (LOBBY.selectedArena >= 1) {
      drawGoblinStadiumIsland(targetCanvas, timeSec);
      if (LOBBY.selectedArena >= 2) {
        const c = targetCanvas.getContext('2d');
        const tints = { 2: 'rgba(215, 168, 92, 0.42)', 3: 'rgba(65, 165, 40, 0.2)', 4: 'rgba(195, 50, 255, 0.34)', 5: 'rgba(130, 140, 155, 0.38)' };
        c.fillStyle = tints[LOBBY.selectedArena] || 'transparent';
        c.beginPath(); c.roundRect(targetCanvas.width * 0.5 - 160, targetCanvas.height * 0.52 - 110 + Math.sin(timeSec * 1.9) * 7, 320, 170, 24); c.fill();
      }
      return;
    }
    if (!targetCanvas) return;
    const c = targetCanvas.getContext('2d');
    const w = targetCanvas.width;
    const h = targetCanvas.height;
    c.clearRect(0, 0, w, h);

    const bob = Math.sin(timeSec * 1.9) * 7;
    c.save();
    c.translate(w * 0.5, h * 0.52 + bob);

    // Floating dark-gray rounded rock underside
    const rockGrad = c.createLinearGradient(0, -10, 0, 118);
    rockGrad.addColorStop(0, '#5D6675');
    rockGrad.addColorStop(0.55, '#3E4654');
    rockGrad.addColorStop(1, '#232934');
    c.fillStyle = rockGrad;
    c.strokeStyle = '#181D26';
    c.lineWidth = 4;
    c.beginPath();
    c.roundRect(-165, -24, 330, 126, [28, 28, 54, 54]);
    c.fill(); c.stroke();

    // Lush 2.5D Grass Plateau
    const grassGrad = c.createLinearGradient(0, -120, 0, 72);
    grassGrad.addColorStop(0, '#8CD647');
    grassGrad.addColorStop(0.65, '#72BA32');
    grassGrad.addColorStop(1, '#589424');
    c.fillStyle = grassGrad;
    c.strokeStyle = '#386314';
    c.lineWidth = 4;
    c.beginPath();
    c.roundRect(-168, -118, 336, 178, 28);
    c.fill(); c.stroke();

    // Central Stream & Twin Wooden Bridges
    c.fillStyle = '#1AA3E8';
    c.fillRect(-164, -36, 328, 24);
    c.fillStyle = 'rgba(255,255,255,0.34)';
    c.fillRect(-130, -28, 52, 4);
    c.fillRect(42, -22, 64, 4);

    [-88, 52].forEach(bx => {
      c.fillStyle = '#C78E5E';
      c.strokeStyle = '#5C3415'; c.lineWidth = 2.5;
      c.beginPath(); c.roundRect(bx, -42, 42, 36, 4); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(bx + 14, -42); c.lineTo(bx + 14, -6); c.moveTo(bx + 28, -42); c.lineTo(bx + 28, -6); c.stroke();
    });

    // Fallen wooden log (top-left)
    c.fillStyle = '#8F582C'; c.strokeStyle = '#4A280E'; c.lineWidth = 2.5;
    c.beginPath(); c.roundRect(-132, -96, 66, 20, 9); c.fill(); c.stroke();
    c.fillStyle = '#D9A778';
    c.beginPath(); c.ellipse(-66, -86, 7, 10, 0, 0, Math.PI * 2); c.fill(); c.stroke();

    // Red-and-White Archery Target (top-right)
    c.save();
    c.translate(106, -82);
    c.fillStyle = '#E83535'; c.strokeStyle = '#4A1212'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(0, 0, 22, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#E83535'; c.beginPath(); c.arc(0, 0, 7, 0, Math.PI * 2); c.fill();
    c.restore();

    // Round stylized oak trees (bottom-left & bottom-right)
    [[-122, 16, 30], [122, 14, 28]].forEach(([tx, ty, tr]) => {
      c.fillStyle = 'rgba(18, 38, 10, 0.35)';
      c.beginPath(); c.ellipse(tx - 6, ty + 18, tr, tr * 0.55, 0, 0, Math.PI * 2); c.fill();
      const tg = c.createRadialGradient(tx + 8, ty - 8, 4, tx, ty, tr);
      tg.addColorStop(0, '#72C93B'); tg.addColorStop(0.7, '#3D821E'); tg.addColorStop(1, '#235210');
      c.fillStyle = tg; c.strokeStyle = '#1B3B0C'; c.lineWidth = 2.5;
      c.beginPath(); c.arc(tx, ty, tr, 0, Math.PI * 2); c.fill(); c.stroke();
    });

    // Wooden fence posts along front edge
    c.fillStyle = '#A86E3B'; c.strokeStyle = '#4A280E'; c.lineWidth = 2;
    c.fillRect(-74, 34, 148, 8); c.strokeRect(-74, 34, 148, 8);
    [-68, -22, 22, 68].forEach(fx => {
      c.fillRect(fx - 5, 24, 10, 24); c.strokeRect(fx - 5, 24, 10, 24);
    });

    // Subtle rising golden light motes
    for (let i = 0; i < 6; i++) {
      const mx = Math.sin(i * 1.9 + timeSec * 0.8) * 125;
      const my = -100 - ((timeSec * 24 + i * 28) % 65);
      const ma = 1 - Math.abs(my + 132) / 35;
      c.fillStyle = `rgba(255, 240, 170, ${Math.max(0, ma * 0.75)})`;
      c.beginPath(); c.arc(mx, my, 3, 0, Math.PI * 2); c.fill();
    }

    c.restore();
  }

  // --- Level 11 Card Detail Info Modal ---
  function openCardInfoModal(cardId) {
    SFX.playClick();
    const isTP = cardId === 'tower_princess';
    const card = isTP ? CONFIG.towerTroop : CARD_MAP[cardId];
    if (!card) return;

    const artBox = document.getElementById('ci-art-box');
    artBox.className = 'ci-art-box' + (!isTP ? cardRarityClass(card.rarity) : '');
    const c = document.getElementById('ci-art-canvas');
    c.getContext('2d').clearRect(0, 0, c.width, c.height);
    c.getContext('2d').drawImage(getPortraitCanvas(cardId), 0, 0);

    const costEl = document.getElementById('ci-cost');
    costEl.style.display = isTP ? 'none' : 'flex';
    if (!isTP) costEl.textContent = card.elixirCost;

    document.getElementById('ci-name').textContent = card.name;
    document.getElementById('ci-rarity').textContent = isTP
      ? '防禦塔部隊'
      : (card.rarity === 'LEGENDARY' ? '傳奇' : (card.rarity === 'EPIC' ? '史詩' : (card.rarity === 'RARE' ? '稀有' : '普通')));
    document.getElementById('ci-type').textContent = isTP ? '皇家塔' : (card.category === 'SPELL' ? '法術' : '軍隊');

    const st = card.stats;
    const rows = [];
    if (isTP) {
      rows.push(['生命值', st.hp], ['傷害', st.damage], ['每秒傷害', Math.round(st.damage / st.hitSpeed)], ['攻擊速度', st.hitSpeed + ' 秒'], ['射程', st.range + ' 格'], ['目標', '空中和地面']);
    } else if (card.category === 'BUILDING') {
      rows.push(['生命值', st.hp], ['持續時間', st.lifetime + ' 秒']);
      if (card.cardId === 'goblin_cage') {
        rows.push(['亡語生成', '硬漢哥布林 ×1'], ['硬漢生命值', st.deathSpawn.stats.hp], ['硬漢傷害', st.deathSpawn.stats.damage], ['硬漢移速', '快']);
      } else {
        rows.push(['出兵速度', st.spawnSpeed + ' 秒'], ['警戒射程', st.triggerRange + ' 格'], ['目標', '空中和地面'], ['亡語生成', '投矛手 ×1']);
      }
    } else if (card.category === 'SPELL') {
      if (st.spawnUnitId === 'goblins') {
        rows.push(['生成兵種', '哥布林 ×3'], ['哥布林生命值', 202], ['哥布林傷害', 125], ['作用半徑', st.radius + ' 格'], ['施放範圍', '全圖任意位置'], ['部署時間', st.spawnDeployTime + ' 秒']);
      } else if (st.waves > 1) {
        rows.push(['範圍傷害', `${st.damagePerWave} × ${st.waves}`], ['對皇家塔傷害', `${st.crownTowerDamagePerWave} × ${st.waves}`], ['半徑', st.radius + ' 格'], ['目標', '空中和地面']);
      } else {
        rows.push(['範圍傷害', st.damage], ['對皇家塔傷害', st.crownTowerDamage], ['半徑', st.radius + ' 格'], ['擊退距離', st.knockbackDistance + ' 格']);
      }
    } else {
      const spdLbl = st.moveSpeed <= 0.9 ? '極慢' : (st.moveSpeed <= 1.1 ? '慢' : (st.moveSpeed >= 2.4 ? '極快' : (st.moveSpeed >= 1.9 ? '快' : '中等')));
      const tgtLbl = st.targetFilter === 'BUILDINGS_ONLY' ? '建築' : (st.targetFilter === 'GROUND_ONLY' ? '地面目標' : '空中和地面');
      rows.push(['生命值', st.hp]);
      if (st.shieldHp) rows.push(['護盾生命值', st.shieldHp]);
      rows.push(['傷害', st.damage]);
      if (st.spawnDamage) rows.push(['登場落地傷害', st.spawnDamage]);
      if (st.jumpDamage) rows.push(['躍擊重砸傷害', st.jumpDamage], ['躍擊範圍', `${st.jumpMinRange}–${st.jumpMaxRange} 格`]);
      if (st.chargeDamage) rows.push(['衝鋒傷害', st.chargeDamage]);
      if (st.meleeDamage) rows.push(['近戰傷害', st.meleeDamage]);
      if (st.deathBombDamage) {
        if (st.deathBombCrownTowerDamage) {
          rows.push(['亡語過載傷害', `${st.deathBombDamage}（塔 ${st.deathBombCrownTowerDamage}）`]);
        } else {
          rows.push(['死亡附加傷害', st.deathBombDamage]);
        }
      }
      rows.push(['每秒傷害', Math.round(st.damage / st.hitSpeed)], ['攻擊速度', st.hitSpeed + ' 秒']);
      if (st.summonInterval) rows.push(['出兵速度', `${st.summonInterval} 秒 (×${st.summonCount})`]);
      rows.push(['移動速度', spdLbl], ['射程', st.range + ' 格'], ['目標', tgtLbl], ['數量', card.spawnCount]);
    }

    const grid = document.getElementById('ci-stats-grid');
    grid.innerHTML = rows.map(([k, v]) => `<div class="ci-stat"><span class="k">${k}</span><span class="v">${v}</span></div>`).join('');

    // Phase 4: Native Tower Princess Hero Showcase (NEVER paste raw phone screenshot!) vs Card Detail Gallery
    const tpHeroWrap = document.getElementById('ci-tp-hero-wrap');
    const tpHeroCanvas = document.getElementById('ci-tp-hero-canvas');
    const galleryEl = document.getElementById('ci-detail-gallery');
    const mainImgEl = document.getElementById('ci-detail-main-img');
    const thumbsEl = document.getElementById('ci-detail-thumbs');

    if (isTP) {
      if (galleryEl) galleryEl.classList.remove('has-images');
      if (tpHeroWrap && tpHeroCanvas && window.CR_ASSETS) {
        tpHeroWrap.classList.add('show');
        CR_ASSETS.drawTowerPrincessHero(tpHeroCanvas);
      }
    } else {
      if (tpHeroWrap) tpHeroWrap.classList.remove('show');
      if (galleryEl && mainImgEl && thumbsEl && window.CR_ASSETS) {
        const detailList = CR_ASSETS.getDetailImages(cardId);
        if (detailList.length > 0) {
          galleryEl.classList.add('has-images');
          mainImgEl.src = encodeURI(detailList[0]);
          thumbsEl.innerHTML = '';
          detailList.forEach((url, idx) => {
            const btn = document.createElement('button');
            btn.className = 'ci-detail-thumb' + (idx === 0 ? ' active' : '');
            btn.innerHTML = `<img src="${encodeURI(url)}" alt="${card.name} 預覽 ${idx + 1}" />`;
            btn.addEventListener('click', () => {
              mainImgEl.src = encodeURI(url);
              thumbsEl.querySelectorAll('.ci-detail-thumb').forEach(el => el.classList.remove('active'));
              btn.classList.add('active');
            });
            thumbsEl.appendChild(btn);
          });
        } else {
          galleryEl.classList.remove('has-images');
        }
      }
    }

    ciModalEl.classList.add('open');
  }

  document.getElementById('btn-ci-close').addEventListener('click', () => { SFX.playClick(); ciModalEl.classList.remove('open'); });
  ciModalEl.addEventListener('click', (e) => { if (e.target === ciModalEl) ciModalEl.classList.remove('open'); });

  // --- Training Camp / Arena Detail Modal ---
  function openTrainingCampModal() {
    SFX.init();
    SFX.playClick();
    const meta = ARENA_META[LOBBY.selectedArena] || ARENA_META[0];
    const cleanTitle = meta.name.includes('：') ? meta.name.split('：')[1] : meta.name;
    const reqTrophies = [0, 0, 300, 600, 1000, 1300, 1600, 2000][LOBBY.selectedArena] || 0;

    const titleEl = document.getElementById('tc-arena-title');
    if (titleEl) titleEl.textContent = cleanTitle;
    const bannerEl = document.getElementById('tc-hex-banner');
    if (bannerEl) {
      if (LOBBY.selectedArena === 0) {
        bannerEl.innerHTML = `<span class="tc-rank-left"><span class="tc-crown-lvl">👑</span><span>新手訓練營</span></span><span class="tc-trophy-right">🏆 0</span>`;
      } else {
        bannerEl.innerHTML = `<span class="tc-rank-left"><span class="tc-crown-lvl">👑 ${LOBBY.selectedArena}</span><span>${LOBBY.selectedArena}階競技場</span></span><span class="tc-trophy-right">🏆 ${reqTrophies}</span>`;
      }
    }

    const grid = document.getElementById('tc-unlock-grid');
    grid.innerHTML = '';

    const showIds = meta.cards;
    showIds.forEach(cid => {
      const card = CARD_MAP[cid];
      const div = document.createElement('div');
      div.className = 'deck-card' + cardRarityClass(card.rarity);
      const cv = document.createElement('canvas');
      cv.width = 116; cv.height = 140;
      cv.getContext('2d').drawImage(getPortraitCanvas(cid), 0, 0);
      div.innerHTML = `<span class="dc-cost">${card.elixirCost}</span><div class="dc-lvl"><span class="dc-name">${card.name}</span><span class="dc-sub">11級</span></div>`;
      div.prepend(cv);
      div.addEventListener('click', () => openCardInfoModal(cid));
      grid.appendChild(div);
    });

    // Tower Princess info strip rendered neatly below compact unlock cards
    const extraEl = document.getElementById('tc-tower-extra');
    if (extraEl) {
      extraEl.innerHTML = '';
      if (LOBBY.selectedArena === 0) {
        const tpWrap = document.createElement('div');
        tpWrap.style.cssText = 'display:flex; align-items:center; gap:10px; padding:6px 10px; background:rgba(14,34,74,0.78); border:1.5px solid #4F82D6; border-radius:10px; cursor:pointer;';
        const sh = document.createElement('div');
        sh.className = 'tower-shield-card';
        const shc = document.createElement('canvas');
        shc.width = 116; shc.height = 140;
        shc.getContext('2d').drawImage(getPortraitCanvas('tower_princess'), 0, 0);
        sh.appendChild(shc);
        sh.insertAdjacentHTML('beforeend', '<div class="dc-lvl">11級</div>');
        tpWrap.appendChild(sh);
        tpWrap.insertAdjacentHTML('beforeend', '<div><div style="font-size:13px;font-weight:900;color:#FFF;">皇家塔公主（防禦塔部隊）</div><div style="font-size:11px;color:#A8CCFF;">點擊檢視 11 級詳細數值</div></div>');
        tpWrap.addEventListener('click', () => openCardInfoModal('tower_princess'));
        extraEl.appendChild(tpWrap);
      }
    }

    tcModalEl.classList.add('open');
  }

  const ARENA_META = [
    { name: '訓練營', full: '訓練營', cap: 50, cards: ALL_CARD_IDS.slice(0, 8) },
    { name: '1階：哥布林體育場', full: '一階哥布林體育場', cap: 300, cards: ['spear_goblins', 'goblins', 'goblin_cage', 'goblin_hut'] },
    { name: '2階：埋骨深淵', full: '二階埋骨深淵', cap: 600, cards: ['bomber', 'skeletons', 'tombstone', 'valkyrie'] },
    { name: '3階：野蠻人擂臺', full: '三階野蠻人擂臺', cap: 1000, cards: ['cannon', 'barbarians', 'mega_minion', 'battle_ram'] },
    { name: '4階：法術幽谷', full: '四階法術幽谷', cap: 1300, cards: ['fire_spirit', 'bomb_tower', 'inferno_tower', 'wizard', 'electro_spirit', 'skeleton_dragons'] },
    { name: '5階：建築工人工坊', full: '五階建築工人工坊', cap: 1600, cards: ['zap', 'mortar', 'bats', 'rocket', 'minion_giant', 'flying_machine', 'hog_rider'] },
    { name: '6階：皮卡超人樂園', full: '六階皮卡超人樂園', cap: 2000, cards: ['goblin_barrel', 'guards', 'baby_dragon', 'skeleton_army', 'witch', 'pekka'] },
    { name: '7階：皇家競技場', full: '七階皇家競技場', cap: 2300, cards: ['royal_recruits', 'royal_giant', 'royal_hogs', 'three_musketeers', 'dark_prince', 'prince', 'balloon'] }
  ];

  function syncArenaLabels() {
    const meta = ARENA_META[LOBBY.selectedArena] || ARENA_META[0];
    document.getElementById('lobby-arena-pill').textContent = meta.name;
    document.querySelector('.np-tag').textContent = `錦標賽 11 級 • ${meta.full}`;
    const pct = Math.min(100, (LOBBY.trophies / meta.cap) * 100);
    document.getElementById('trophy-road-fill').style.width = `${pct}%`;
    document.getElementById('trophy-road-label').textContent = `🏆 ${LOBBY.trophies} / ${meta.cap}`;
    document.querySelector('.mm-title').textContent = `進入${meta.name}`;
    const diffLabel = LOBBY.aiDifficulty === 'easy' ? '新手' : (LOBBY.aiDifficulty === 'hard' ? '大師' : '中等');
    document.querySelector('.opp-name').textContent = `${meta.full} (${diffLabel} AI)`;
  }

  // Bind 3-Tier AI Difficulty buttons
  function syncAiDiffUI() {
    document.querySelectorAll('.ai-diff-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.diff === LOBBY.aiDifficulty);
    });
    syncArenaLabels();
  }
  document.querySelectorAll('.ai-diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      SFX.init(); SFX.playClick();
      LOBBY.aiDifficulty = btn.dataset.diff;
      try { localStorage.setItem('cr_ai_diff', LOBBY.aiDifficulty); } catch (_) {}
      syncAiDiffUI();
    });
  });

  document.getElementById('btn-arena-prev').addEventListener('click', (e) => {
    e.stopPropagation(); SFX.init(); SFX.playClick();
    LOBBY.selectedArena = (LOBBY.selectedArena + ARENA_META.length - 1) % ARENA_META.length;
    syncArenaLabels();
  });
  document.getElementById('btn-arena-next').addEventListener('click', (e) => {
    e.stopPropagation(); SFX.init(); SFX.playClick();
    LOBBY.selectedArena = (LOBBY.selectedArena + 1) % ARENA_META.length;
    syncArenaLabels();
  });
  document.getElementById('island-stage').addEventListener('click', () => {
    openTrainingCampModal();
  });
  document.getElementById('btn-tc-close').addEventListener('click', () => { SFX.playClick(); tcModalEl.classList.remove('open'); });

  // --- Deck & Collection Rendering & Interactive Swap/Remove ---
  function renderDeckAndCollection(flipAnim = false) {
    const deck = LOBBY.decks[LOBBY.activeDeckIdx];
    const validIds = deck.filter(Boolean);
    const avg = validIds.length > 0
      ? (validIds.reduce((s, id) => s + CARD_MAP[id].elixirCost, 0) / validIds.length).toFixed(1)
      : '0.0';
    document.getElementById('avg-elixir-val').textContent = avg;

    // Update Lobby mini deck preview
    const firstId = validIds[0] || 'knight';
    const mctx = document.getElementById('mini-deck-canvas').getContext('2d');
    mctx.clearRect(0, 0, 116, 140);
    mctx.drawImage(getPortraitCanvas(firstId), 0, 0);
    document.getElementById('mini-deck-num').textContent = String(LOBBY.activeDeckIdx + 1);

    // Update Tower Princess preview canvas in Deck tab
    const tpCtx = document.getElementById('deck-tp-canvas').getContext('2d');
    tpCtx.clearRect(0, 0, 116, 140);
    tpCtx.drawImage(getPortraitCanvas('tower_princess'), 0, 0);

    // Swap mode banner
    const swapBanner = document.getElementById('swap-banner');
    swapBanner.classList.toggle('show', !!LOBBY.swapCardId);
    if (LOBBY.swapCardId) {
      document.getElementById('swap-banner-text').textContent = `點選上方牌組格替換為「${CARD_MAP[LOBBY.swapCardId].name}」`;
    }

    // 1. Render 8 Active Deck Slots
    const deckGrid = document.getElementById('active-deck-grid');
    deckGrid.innerHTML = '';
    for (let i = 0; i < 8; i++) {
      const cid = deck[i];
      const wrap = document.createElement('div');
      wrap.className = 'deck-card-wrap';

      if (!cid) {
        const empty = document.createElement('div');
        empty.className = 'deck-card empty-deck-slot' + (LOBBY.swapCardId ? ' wiggling' : '');
        empty.textContent = LOBBY.swapCardId ? '點擊放入' : '空槽';
        empty.addEventListener('click', (e) => {
          e.stopPropagation();
          if (LOBBY.swapCardId) {
            SFX.playDeploy();
            deck[i] = LOBBY.swapCardId;
            LOBBY.swapCardId = null;
            saveDecksToStorage();
            LOBBY.focusedKey = null;
            renderDeckAndCollection(true);
          }
        });
        wrap.appendChild(empty);
        deckGrid.appendChild(wrap);
        continue;
      }

      const card = CARD_MAP[cid];
      const key = `deck-${i}`;
      const isFocused = LOBBY.focusedKey === key;
      if (card.rarity === 'LEGENDARY') wrap.classList.add('legendary-wrap');
      const el = document.createElement('div');
      el.className = 'deck-card' +
        cardRarityClass(card.rarity) +
        (isFocused ? ' active-focus' : '') +
        (LOBBY.swapCardId ? ' wiggling' : '') +
        (flipAnim ? ' deck-flip' : '');

      const cv = document.createElement('canvas');
      cv.width = 116; cv.height = 140;
      cv.getContext('2d').drawImage(getPortraitCanvas(cid), 0, 0);
      el.appendChild(cv);
      el.insertAdjacentHTML('beforeend', `<span class="dc-cost">${card.elixirCost}</span><div class="dc-lvl"><span class="dc-name">${card.name}</span><span class="dc-sub">11級</span></div>`);

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        SFX.init();
        if (LOBBY.swapCardId) {
          SFX.playDeploy();
          deck[i] = LOBBY.swapCardId;
          LOBBY.swapCardId = null;
          saveDecksToStorage();
          LOBBY.focusedKey = null;
          renderDeckAndCollection(true);
        } else {
          SFX.playClick();
          LOBBY.focusedKey = isFocused ? null : key;
          renderDeckAndCollection(false);
        }
      });
      wrap.appendChild(el);

      if (isFocused && !LOBBY.swapCardId) {
        const menu = document.createElement('div');
        menu.className = 'card-pop-menu';
        const bInfo = document.createElement('button');
        bInfo.className = 'pop-btn info';
        bInfo.textContent = '資訊';
        bInfo.addEventListener('click', (e) => { e.stopPropagation(); openCardInfoModal(cid); });

        const bRem = document.createElement('button');
        bRem.className = 'pop-btn remove';
        bRem.textContent = '移除';
        bRem.addEventListener('click', (e) => {
          e.stopPropagation();
          SFX.playClick();
          deck[i] = null;
          LOBBY.focusedKey = null;
          saveDecksToStorage();
          renderDeckAndCollection(false);
        });
        menu.appendChild(bInfo);
        menu.appendChild(bRem);
        wrap.appendChild(menu);
      }
      deckGrid.appendChild(wrap);
    }

    // 2. Render Bench (unlocked cards not in active deck)
    const benchIds = ALL_CARD_IDS.filter(id => isCardUnlocked(id) && !deck.includes(id));
    document.getElementById('deck-bench-count').textContent = benchIds.length > 0 ? `可換入：${benchIds.length} 張` : '全部已出戰';
    const benchGrid = document.getElementById('deck-bench-grid');
    benchGrid.innerHTML = '';
    if (benchIds.length === 0) {
      benchGrid.innerHTML = '<div style="grid-column:span 4;text-align:center;font-size:11.5px;color:#8EB2EB;padding:10px 4px;">點選上方任一卡牌可檢視資訊或「移除」回牌庫</div>';
    } else {
      benchIds.forEach(cid => {
        const card = CARD_MAP[cid];
        const key = `bench-${cid}`;
        const isFocused = LOBBY.focusedKey === key;
        const wrap = document.createElement('div');
        wrap.className = 'deck-card-wrap' + (card.rarity === 'LEGENDARY' ? ' legendary-wrap' : '');
        const el = document.createElement('div');
        el.className = 'deck-card' + cardRarityClass(card.rarity) + (isFocused ? ' active-focus' : '');
        const cv = document.createElement('canvas');
        cv.width = 116; cv.height = 140;
        cv.getContext('2d').drawImage(getPortraitCanvas(cid), 0, 0);
        el.appendChild(cv);
        el.insertAdjacentHTML('beforeend', `<span class="dc-cost">${card.elixirCost}</span><div class="dc-lvl"><span class="dc-name">${card.name}</span><span class="dc-sub">11級</span></div>`);
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          SFX.init(); SFX.playClick();
          LOBBY.focusedKey = isFocused ? null : key;
          renderDeckAndCollection(false);
        });
        wrap.appendChild(el);

        if (isFocused) {
          const menu = document.createElement('div');
          menu.className = 'card-pop-menu';
          const bInfo = document.createElement('button');
          bInfo.className = 'pop-btn info';
          bInfo.textContent = '資訊';
          bInfo.addEventListener('click', (e) => { e.stopPropagation(); openCardInfoModal(cid); });

          const bUse = document.createElement('button');
          bUse.className = 'pop-btn use';
          bUse.textContent = '使用';
          bUse.addEventListener('click', (e) => {
            e.stopPropagation();
            const emptyIdx = deck.indexOf(null);
            if (emptyIdx !== -1) {
              SFX.playDeploy();
              deck[emptyIdx] = cid;
              LOBBY.swapCardId = null;
              LOBBY.focusedKey = null;
              saveDecksToStorage();
              renderDeckAndCollection(true);
            } else {
              SFX.playClick();
              LOBBY.swapCardId = cid;
              LOBBY.focusedKey = null;
              document.getElementById('deck-scroll-body').scrollTo({ top: 0, behavior: 'smooth' });
              renderDeckAndCollection(false);
            }
          });
          menu.appendChild(bInfo);
          menu.appendChild(bUse);
          wrap.appendChild(menu);
        }
        benchGrid.appendChild(wrap);
      });
    }

    // 3. Render Collection Sub-Tab (unlocked cards sorted by Elixir or Rarity) + Locked "尚未獲得" Sections
    const unlockedIds = ALL_CARD_IDS.filter(id => isCardUnlocked(id));
    const lockedIds = ALL_CARD_IDS.filter(id => !isCardUnlocked(id));
    const colCountEl = document.getElementById('collection-count-title');
    if (colCountEl) colCountEl.textContent = `我的牌庫（已收集：${unlockedIds.length}/${ALL_CARD_IDS.length}）`;

    const rarityRank = { LEGENDARY: 3, EPIC: 2, RARE: 1, COMMON: 0 };
    const sorted = unlockedIds.slice().sort((a, b) => {
      const ca = CARD_MAP[a], cb = CARD_MAP[b];
      if (LOBBY.sortMode === 'elixir') return ca.elixirCost - cb.elixirCost;
      const rA = rarityRank[ca.rarity] || 0;
      const rB = rarityRank[cb.rarity] || 0;
      return rB - rA || ca.elixirCost - cb.elixirCost;
    });
    const colGrid = document.getElementById('collection-grid');
    colGrid.innerHTML = '';
    sorted.forEach(cid => {
      const card = CARD_MAP[cid];
      const wrap = document.createElement('div');
      wrap.className = 'deck-card-wrap' + (card.rarity === 'LEGENDARY' ? ' legendary-wrap' : '');
      const el = document.createElement('div');
      el.className = 'deck-card' + cardRarityClass(card.rarity);
      const cv = document.createElement('canvas');
      cv.width = 116; cv.height = 140;
      cv.getContext('2d').drawImage(getPortraitCanvas(cid), 0, 0);
      el.appendChild(cv);
      el.insertAdjacentHTML('beforeend', `<span class="dc-cost">${card.elixirCost}</span><div class="dc-lvl"><span class="dc-name">${card.name}</span><span class="dc-sub">11級</span></div>`);
      el.addEventListener('click', () => openCardInfoModal(cid));
      wrap.appendChild(el);
      colGrid.appendChild(wrap);
    });

    // Render "尚未獲得" grayscale locked cards in both Deck & Collection tabs
    const renderUnownedGrid = (secId, gridId) => {
      const sec = document.getElementById(secId);
      const grd = document.getElementById(gridId);
      if (!sec || !grd) return;
      if (lockedIds.length === 0) {
        sec.style.display = 'none';
        grd.innerHTML = '';
        return;
      }
      sec.style.display = 'block';
      grd.innerHTML = '';
      lockedIds.forEach(cid => {
        const card = CARD_MAP[cid];
        const wrap = document.createElement('div');
        wrap.className = 'deck-card-wrap locked-wrap';
        const el = document.createElement('div');
        el.className = 'deck-card locked' + cardRarityClass(card.rarity);
        const cv = document.createElement('canvas');
        cv.width = 116; cv.height = 140;
        cv.getContext('2d').drawImage(getPortraitCanvas(cid), 0, 0);
        el.appendChild(cv);
        el.insertAdjacentHTML('beforeend', `<span class="dc-cost">${card.elixirCost}</span><div class="dc-lvl"><span class="dc-name">${card.name}</span><span class="dc-sub">尚未獲得</span></div>`);
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          openCardInfoModal(cid);
        });
        wrap.appendChild(el);
        wrap.insertAdjacentHTML('beforeend', '<span class="unowned-caption">尚未獲得</span>');
        grd.appendChild(wrap);
      });
    };
    renderUnownedGrid('deck-unowned-section', 'deck-unowned-grid');
    renderUnownedGrid('collection-unowned-section', 'collection-unowned-grid');
  }

  // Deck Sub-tabs, Slot switcher, Sort button, Swap cancel & Outside click dismiss
  document.getElementById('subtab-deck').addEventListener('click', () => {
    SFX.init(); SFX.playClick();
    LOBBY.subTab = 'deck';
    document.getElementById('subtab-deck').classList.add('active');
    document.getElementById('subtab-collection').classList.remove('active');
    document.getElementById('view-deck-tab').style.display = 'block';
    document.getElementById('view-collection-tab').style.display = 'none';
  });
  document.getElementById('subtab-collection').addEventListener('click', () => {
    SFX.init(); SFX.playClick();
    LOBBY.subTab = 'collection';
    document.getElementById('subtab-collection').classList.add('active');
    document.getElementById('subtab-deck').classList.remove('active');
    document.getElementById('view-deck-tab').style.display = 'none';
    document.getElementById('view-collection-tab').style.display = 'block';
  });
  document.querySelectorAll('.deck-num-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      SFX.init(); SFX.playClick();
      LOBBY.activeDeckIdx = Number(btn.dataset.deck);
      saveDecksToStorage();
      LOBBY.focusedKey = null;
      LOBBY.swapCardId = null;
      document.querySelectorAll('.deck-num-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderDeckAndCollection(true);
    });
  });
  document.getElementById('btn-sort-collection').addEventListener('click', (e) => {
    SFX.init(); SFX.playClick();
    LOBBY.sortMode = LOBBY.sortMode === 'elixir' ? 'rarity' : 'elixir';
    e.currentTarget.textContent = LOBBY.sortMode === 'elixir' ? '按聖水費用排列' : '按稀有度排列';
    renderDeckAndCollection(false);
  });
  document.getElementById('swap-cancel-btn').addEventListener('click', () => {
    SFX.playClick();
    LOBBY.swapCardId = null;
    renderDeckAndCollection(false);
  });
  document.getElementById('deck-tower-princess-card').addEventListener('click', () => openCardInfoModal('tower_princess'));
  document.getElementById('deck-scroll-body').addEventListener('click', () => {
    if (LOBBY.focusedKey) {
      LOBBY.focusedKey = null;
      renderDeckAndCollection(false);
    }
  });

  // --- Seamless Lobby <-> Battle Transitions ---
  function startBattleFromLobby() {
    SFX.init();
    const activeCards = LOBBY.decks[LOBBY.activeDeckIdx].filter(Boolean);
    if (activeCards.length < 8) {
      SFX.playError();
      showLobbyToast('請先組滿 8 張出戰卡牌！');
      setLobbyPage(1, true);
      return;
    }
    SFX.playClick();
    mmVeilEl.classList.add('show');
    setTimeout(() => {
      LOBBY.inBattle = true;
      lobbyViewEl.classList.add('hidden');
      battleViewEl.classList.add('active');
      resizeCanvas();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (window.RENDER) RENDER.init(view);
      resetGame(true);

      // Wait until Phaser 2.5D scene renders its first frame before lifting transition veil (0 flash!)
      const waitStart = performance.now();
      const revealWhenReady = () => {
        if (!LOBBY.inBattle) { mmVeilEl.classList.remove('show'); return; }
        const ready = !window.RENDER || RENDER.backend === 'canvas2d' || (typeof RENDER.isReady === 'function' && RENDER.isReady());
        if (ready || (performance.now() - waitStart) > 1200) {
          if (window.RENDER && typeof RENDER.isReady === 'function' && RENDER.isReady()) {
            RENDER.frame(0, view, 0.016, performance.now());
          }
          mmVeilEl.classList.remove('show');
        } else {
          requestAnimationFrame(revealWhenReady);
        }
      };
      requestAnimationFrame(revealWhenReady);
    }, 350);
  }

  function exitBattleToLobby() {
    const rewardGold = (G && G.pendingCrownGold > 0) ? G.pendingCrownGold : 0;
    if (G) G.pendingCrownGold = 0;
    const localTeam = getLocalTeam();

    if (G && G.winner === localTeam) {
      LOBBY.trophies += 30;
      LOBBY.stats.wins = (LOBBY.stats.wins || 0) + 1;
      if (G.players[localTeam] && G.players[localTeam].crowns >= 3) {
        LOBBY.stats.threeCrownWins = (LOBBY.stats.threeCrownWins || 0) + 1;
      }
      LOBBY.stats.highestTrophies = Math.max(LOBBY.stats.highestTrophies || 0, LOBBY.trophies);
      savePlayerStats();
    } else if (G && G.winner && G.winner !== 'DRAW' && G.winner !== localTeam) {
      LOBBY.trophies = Math.max(0, LOBBY.trophies - 15);
      savePlayerStats();
    }
    if (window.CR_AUTH) CR_AUTH.syncProfileNow();
    if (window.CR_MP && CR_MP.isActive()) {
      CR_MP.leaveRoom(true);
    }
    stopMpBackgroundTicker();
    const pingHud = document.getElementById('mp-ping-badge');
    if (pingHud) pingHud.style.display = 'none';
    const pauseBtn = document.getElementById('btn-pause');
    if (pauseBtn) pauseBtn.style.display = '';
    document.getElementById('lobby-trophies').textContent = LOBBY.trophies;
    syncArenaLabels();
    LOBBY.inBattle = false;
    if (G) { G.running = false; G.paused = false; G.ended = true; }
    clearTimeout(bannerTimeout);
    clearTimeout(toastTimeout);
    clearTimeout(crownBannerTimeout);
    document.getElementById('center-banner').classList.remove('show');
    document.getElementById('crown-banner').classList.remove('show');
    resetIntroOverlay(false);
    hideModal();
    if (window.RENDER) RENDER.destroy();
    battleViewEl.classList.remove('active');
    lobbyViewEl.classList.remove('hidden');
    setLobbyPage(2, false);

    if (rewardGold > 0) {
      playGoldFlyInAnimation(rewardGold);
    }
  }

  function playGoldFlyInAnimation(rewardGold) {
    const startGold = LOBBY.gold;
    const targetGold = startGold + rewardGold;
    LOBBY.gold = targetGold;
    try { localStorage.setItem('cr_player_gold', String(targetGold)); } catch (_) {}

    const goldValEl = document.getElementById('res-gold-val');
    const goldPillEl = document.getElementById('res-gold-pill');
    if (!goldValEl || !goldPillEl) {
      syncResourceUI();
      return;
    }

    // Keep displayed text at startGold until coins start arriving
    goldValEl.textContent = startGold.toLocaleString('en-US');

    const pillRect = goldPillEl.getBoundingClientRect();
    const endX = pillRect.left + pillRect.width * 0.35;
    const endY = pillRect.top + pillRect.height * 0.5;
    const startX = window.innerWidth * 0.5;
    const startY = window.innerHeight * 0.52;

    const coinCount = Math.min(20, Math.max(12, Math.round(rewardGold / 1500)));
    let arrived = 0;

    for (let i = 0; i < coinCount; i++) {
      const coin = document.createElement('div');
      coin.className = 'flying-gold-coin';
      coin.textContent = '★';
      const jitterX = (Math.random() - 0.5) * 90;
      const jitterY = (Math.random() - 0.5) * 60;
      const sx = startX + jitterX;
      const sy = startY + jitterY;
      // Parabolic arc control point
      const ctrlX = (sx + endX) * 0.5 + (Math.random() - 0.5) * 140;
      const ctrlY = Math.min(sy, endY) - 40 - Math.random() * 90;
      const delay = 140 + i * 55;
      const duration = 640 + Math.random() * 140;

      coin.style.left = `${sx}px`;
      coin.style.top = `${sy}px`;
      coin.style.opacity = '0';
      document.body.appendChild(coin);

      const t0 = performance.now() + delay;
      const stepCoin = (now) => {
        if (now < t0) {
          requestAnimationFrame(stepCoin);
          return;
        }
        const p = Math.min(1, (now - t0) / duration);
        // Ease-in-out cubic
        const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        const inv = 1 - ease;
        const cx = inv * inv * sx + 2 * inv * ease * ctrlX + ease * ease * endX;
        const cy = inv * inv * sy + 2 * inv * ease * ctrlY + ease * ease * endY;
        const sc = 0.75 + Math.sin(p * Math.PI) * 0.45;
        coin.style.left = `${cx}px`;
        coin.style.top = `${cy}px`;
        coin.style.opacity = p < 0.92 ? '1' : String(Math.max(0, (1 - p) / 0.08));
        coin.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(2)}) rotate(${Math.round(p * 360)}deg)`;

        if (p < 1) {
          requestAnimationFrame(stepCoin);
        } else {
          coin.remove();
          arrived++;
          const curDisplay = Math.round(startGold + rewardGold * (arrived / coinCount));
          goldValEl.textContent = curDisplay.toLocaleString('en-US');
          goldPillEl.classList.remove('gold-bump');
          void goldPillEl.offsetWidth;
          goldPillEl.classList.add('gold-bump');
          if (arrived % 3 === 1 && window.SFX) SFX.playClick();
          if (arrived === coinCount) {
            syncResourceUI();
            showLobbyToast(`🪙 獲得皇冠獎勵 +${rewardGold.toLocaleString('en-US')} 金幣！`);
          }
        }
      };
      requestAnimationFrame(stepCoin);
    }
  }

  function playGemsFlyInAnimation(rewardGems) {
    const startGems = LOBBY.gems;
    const targetGems = startGems + rewardGems;
    LOBBY.gems = targetGems;
    try { localStorage.setItem('cr_player_gems', String(targetGems)); } catch (_) {}

    const gemsValEl = document.getElementById('res-gems-val');
    const gemsPillEl = document.getElementById('res-gems-pill');
    if (!gemsValEl || !gemsPillEl) {
      syncResourceUI();
      return;
    }

    gemsValEl.textContent = startGems.toLocaleString('en-US');
    const pillRect = gemsPillEl.getBoundingClientRect();
    const endX = pillRect.left + pillRect.width * 0.4;
    const endY = pillRect.top + pillRect.height * 0.5;
    const startX = window.innerWidth * 0.5;
    const startY = window.innerHeight * 0.52;

    const gemCount = 14;
    let arrived = 0;

    for (let i = 0; i < gemCount; i++) {
      const gem = document.createElement('div');
      gem.className = 'flying-gem-icon';
      gem.textContent = '💎';
      const sx = startX + (Math.random() - 0.5) * 90;
      const sy = startY + (Math.random() - 0.5) * 60;
      const ctrlX = (sx + endX) * 0.5 + (Math.random() - 0.5) * 140;
      const ctrlY = Math.min(sy, endY) - 40 - Math.random() * 90;
      const delay = 140 + i * 55;
      const duration = 640 + Math.random() * 140;

      gem.style.left = `${sx}px`;
      gem.style.top = `${sy}px`;
      gem.style.opacity = '0';
      document.body.appendChild(gem);

      const t0 = performance.now() + delay;
      const stepGem = (now) => {
        if (now < t0) { requestAnimationFrame(stepGem); return; }
        const p = Math.min(1, (now - t0) / duration);
        const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        const inv = 1 - ease;
        const cx = inv * inv * sx + 2 * inv * ease * ctrlX + ease * ease * endX;
        const cy = inv * inv * sy + 2 * inv * ease * ctrlY + ease * ease * endY;
        const sc = 0.75 + Math.sin(p * Math.PI) * 0.45;
        gem.style.left = `${cx}px`;
        gem.style.top = `${cy}px`;
        gem.style.opacity = p < 0.92 ? '1' : String(Math.max(0, (1 - p) / 0.08));
        gem.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(2)})`;

        if (p < 1) {
          requestAnimationFrame(stepGem);
        } else {
          gem.remove();
          arrived++;
          const curDisplay = Math.round(startGems + rewardGems * (arrived / gemCount));
          gemsValEl.textContent = curDisplay.toLocaleString('en-US');
          gemsPillEl.classList.remove('gem-bump');
          void gemsPillEl.offsetWidth;
          gemsPillEl.classList.add('gem-bump');
          if (arrived % 3 === 1 && window.SFX) SFX.playClick();
          if (arrived === gemCount) {
            syncResourceUI();
            if (window.SFX) SFX.playVictory(true);
            showLobbyToast(`💎 首次登入 Google 獎勵：+${rewardGems} 寶石！`);
          }
        }
      };
      requestAnimationFrame(stepGem);
    }
  }

  document.getElementById('btn-lobby-battle').addEventListener('click', startBattleFromLobby);

  // Red Exit (✕) Button in Battle Top HUD with Confirmation Modal
  const exitConfirmModalEl = document.getElementById('exit-confirm-modal');
  const btnExitBattle = document.getElementById('btn-exit-battle');
  const btnExitCancel = document.getElementById('btn-exit-cancel');
  const btnExitOk = document.getElementById('btn-exit-ok');
  if (btnExitBattle && exitConfirmModalEl) {
    btnExitBattle.addEventListener('click', () => {
      SFX.playClick();
      if (G && G.running && !G.ended) G.paused = true;
      exitConfirmModalEl.classList.add('open');
    });
    if (btnExitCancel) {
      btnExitCancel.addEventListener('click', () => {
        SFX.playClick();
        exitConfirmModalEl.classList.remove('open');
        if (G && G.running && !G.ended) G.paused = false;
      });
    }
    if (btnExitOk) {
      btnExitOk.addEventListener('click', () => {
        SFX.playClick();
        exitConfirmModalEl.classList.remove('open');
        exitBattleToLobby();
      });
    }
    exitConfirmModalEl.addEventListener('click', (e) => {
      if (e.target === exitConfirmModalEl) {
        exitConfirmModalEl.classList.remove('open');
        if (G && G.running && !G.ended) G.paused = false;
      }
    });
  }

  // Unified Lobby + Battle Animation Loop
  let lobbyAnimTs = 0;
  function masterLoop(ts) {
    if (!lastTs) lastTs = ts;
    const rawDt = Math.min(0.1, (ts - lastTs) / 1000);
    lastTs = ts;
    lobbyAnimTs = ts / 1000;

    if (LOBBY.inBattle) {
      if (G && G.running && !G.paused && !G.ended) {
        accumulator += rawDt;
        while (accumulator >= CONFIG.tickDt) {
          simStep(CONFIG.tickDt);
          accumulator -= CONFIG.tickDt;
        }
        updateHUD();
      }
      if (G) {
        const alpha = Math.max(0, Math.min(1, accumulator / CONFIG.tickDt));
        if (window.RENDER && RENDER.frame(alpha, view, rawDt, ts)) {
          renderOverlayOnly(alpha);
        } else if (!window.RENDER || RENDER.backend === 'canvas2d') {
          renderFrame(alpha);
        }
      }
    } else {
      if (LOBBY.page === 2) drawFloatingIsland(lobbyIslandCanvas, lobbyAnimTs);
      if (tcModalEl.classList.contains('open')) drawFloatingIsland(tcIslandCanvas, lobbyAnimTs);
    }
    requestAnimationFrame(masterLoop);
  }

  window.addEventListener('resize', () => {
    if (LOBBY.inBattle) resizeCanvas();
  });
  window.addEventListener('load', () => {
    const bootEl = document.getElementById('boot-loading-screen');
    const fillEl = document.getElementById('boot-progress-fill');
    const textEl = document.getElementById('boot-progress-text');

    const finishBoot = () => {
      if (bootEl && !bootEl.classList.contains('fade-out')) {
        if (fillEl) fillEl.style.width = '100%';
        if (textEl) textEl.textContent = '載入完成！';
        setTimeout(() => bootEl.classList.add('fade-out'), 220);
      }
    };

    if (window.CR_ASSETS) {
      CR_ASSETS.onCardsReady(() => {
        // Clear procedural cache & force redraw of all persistent hand slots
        for (const k of Object.keys(portraitCache)) delete portraitCache[k];
        for (const p of persistentSlotEls) p.lastCardId = null;
        renderDeckAndCollection(false);
        renderShopUI();
        if (LOBBY.inBattle && G) rebuildHandUI();
        drawFloatingIsland(lobbyIslandCanvas, 0);
      });
      CR_ASSETS.preloadCore((ratio) => {
        const pct = Math.min(100, Math.round(ratio * 100));
        if (fillEl) fillEl.style.width = `${Math.max(8, pct)}%`;
        if (textEl) textEl.textContent = `正在載入官方素材... ${pct}%`;
      }).then(finishBoot);
      // Safety timeout so loading screen never blocks entry
      setTimeout(finishBoot, 2400);
    } else {
      finishBoot();
    }

    renderDeckAndCollection(false);
    renderShopUI();
    initShopPurchaseHandlers();
    initMultiplayerUI();
    syncAiDiffUI();
    syncResourceUI();
    initLobbyMenuAndSettings();
    document.getElementById('lobby-trophies').textContent = LOBBY.trophies;
    if (window.CR_SOCIAL) {
      CR_SOCIAL.init({
        getOwnProfile: () => ({
          uid: (window.CR_AUTH && CR_AUTH.state.uid) || '000000000',
          display_name: (window.CR_AUTH && CR_AUTH.state.displayName) || '皇家挑戰者',
          avatar_url: (window.CR_AUTH && CR_AUTH.state.avatarUrl) || '',
          trophies: LOBBY.trophies,
          highest_trophies: Math.max(LOBBY.stats.highestTrophies || 0, LOBBY.trophies),
          wins: LOBBY.stats.wins || 0,
          three_crown_wins: LOBBY.stats.threeCrownWins || 0,
          favorite_card: LOBBY.stats.favoriteCard || 'knight',
          activeDeck: getActiveBattleDeckIds(),
          collectedCount: ALL_CARD_IDS.filter(id => isCardUnlocked(id)).length,
          unlocked_cards: LOBBY.unlockedCards
        }),
        getActiveDeck: () => getActiveBattleDeckIds(),
        getSelectedArena: () => LOBBY.selectedArena,
        getPortraitCanvas: (cid) => getPortraitCanvas(cid),
        getCardMeta: (cid) => CARD_MAP[cid] || null,
        isCardUnlocked: (cid) => isCardUnlocked(cid),
        getTotalCardCount: () => ALL_CARD_IDS.length,
        openSocialTab: () => setLobbyPage(3, true),
        copyDeckToActiveSlot: (cards) => {
          const targetDeck = LOBBY.decks[LOBBY.activeDeckIdx];
          const skipped = [];
          const nextDeck = targetDeck.slice();
          const used = new Set();
          for (let i = 0; i < 8; i++) {
            const cid = cards[i];
            if (cid && CARD_MAP[cid] && isCardUnlocked(cid) && !used.has(cid)) {
              nextDeck[i] = cid;
              used.add(cid);
            } else if (cid && CARD_MAP[cid] && !isCardUnlocked(cid)) {
              skipped.push(CARD_MAP[cid].name);
              if (nextDeck[i] && used.has(nextDeck[i])) nextDeck[i] = null;
              else if (nextDeck[i]) used.add(nextDeck[i]);
            }
          }
          LOBBY.decks[LOBBY.activeDeckIdx] = nextDeck;
          saveDecksToStorage();
          renderDeckAndCollection(true);
          const pm = document.getElementById('player-profile-modal');
          if (pm) pm.classList.remove('open');
          if (skipped.length > 0) {
            showLobbyToast(`📋 已複製牌組（略過未解鎖：${skipped.join('、')}）`);
          } else {
            showLobbyToast(`📋 已將牌組複製至第 ${LOBBY.activeDeckIdx + 1} 號牌組！`);
          }
        },
        onToast: (msg) => showLobbyToast(msg)
      });
    }
    if (window.CR_AUTH) {
      CR_AUTH.init({
        getProgress: () => ({
          gold: LOBBY.gold,
          gems: LOBBY.gems,
          level: 11,
          trophies: LOBBY.trophies,
          highestTrophies: Math.max(LOBBY.stats.highestTrophies || 0, LOBBY.trophies),
          wins: LOBBY.stats.wins || 0,
          threeCrownWins: LOBBY.stats.threeCrownWins || 0,
          favoriteCard: LOBBY.stats.favoriteCard || 'knight',
          decks: LOBBY.decks,
          unlockedCards: LOBBY.unlockedCards
        }),
        applyProgress: (p) => {
          if (!p) return;
          if (Number.isFinite(p.gold)) LOBBY.gold = p.gold;
          if (Number.isFinite(p.gems)) LOBBY.gems = p.gems;
          if (Number.isFinite(p.trophies)) {
            LOBBY.trophies = p.trophies;
            const trEl = document.getElementById('lobby-trophies');
            if (trEl) trEl.textContent = LOBBY.trophies;
          }
          if (Number.isFinite(p.wins)) LOBBY.stats.wins = p.wins;
          if (Number.isFinite(p.threeCrownWins)) LOBBY.stats.threeCrownWins = p.threeCrownWins;
          if (Number.isFinite(p.highestTrophies)) LOBBY.stats.highestTrophies = Math.max(LOBBY.stats.highestTrophies || 0, p.highestTrophies);
          if (p.favoriteCard && CARD_MAP[p.favoriteCard]) LOBBY.stats.favoriteCard = p.favoriteCard;
          savePlayerStats();
          if (Array.isArray(p.decks) && p.decks.length === 10) {
            LOBBY.decks = p.decks.map(d => Array.isArray(d) && d.length === 8 ? d.map(id => (id && CARD_MAP[id] ? id : null)) : [null, null, null, null, null, null, null, null]);
            try { localStorage.setItem('cr_player_decks_v2', JSON.stringify(LOBBY.decks)); } catch (_) {}
          }
          if (Array.isArray(p.unlockedCards)) {
            LOBBY.unlockedCards = p.unlockedCards.filter(id => !!CARD_MAP[id]);
            try { localStorage.setItem('cr_unlocked_cards_v1', JSON.stringify(LOBBY.unlockedCards)); } catch (_) {}
          }
          syncResourceUI();
          syncArenaLabels();
          renderDeckAndCollection(false);
          renderShopUI();
        },
        onGoogleGemsReward: (amt) => playGemsFlyInAnimation(amt),
        onProfileReady: () => {
          if (window.CR_SOCIAL) CR_SOCIAL.onAuthReady();
        },
        onToast: (msg) => showLobbyToast(msg)
      });
    }
    updateShopCountdown();
    setInterval(updateShopCountdown, 30000);
    setLobbyPage(2, false);
    drawFloatingIsland(lobbyIslandCanvas, 0);
    requestAnimationFrame(masterLoop);
  });

  // --- Phase 4: Persistent Gold/Gems, Hamburger Menu, Settings & '唐軒話' Gift Code ---
  function syncResourceUI() {
    const gEl = document.getElementById('res-gold-val');
    const jEl = document.getElementById('res-gems-val');
    if (gEl) gEl.textContent = LOBBY.gold.toLocaleString('en-US');
    if (jEl) jEl.textContent = LOBBY.gems.toLocaleString('en-US');
    try {
      localStorage.setItem('cr_player_gold', String(LOBBY.gold));
      localStorage.setItem('cr_player_gems', String(LOBBY.gems));
    } catch (_) {}
    if (window.CR_AUTH) CR_AUTH.syncProfile();
  }

  function applyRemoteStateSync(snap) {
    if (!G || !snap || !window.CR_MP || !CR_MP.isGuest()) return;
    if (Math.abs(G.elapsed - snap.el) > 0.20) G.elapsed = snap.el;
    G.phase = snap.ph;
    G.elixirMultiplier = snap.em;

    // 1. Reconcile Towers (HP, alive, state, aimAngle, attackTimer, recoilAnim, targetId)
    if (Array.isArray(snap.tw)) {
      for (const row of snap.tw) {
        const [tid, hp, maxHp, alive, st, aimAngle, attackTimer, recoilAnim, hasTgt] = row;
        const tw = G.towers.find(t => t.id === tid);
        if (tw) {
          if (hp < tw.hp) tw.hitFlash = 0.12;
          tw.hp = hp;
          tw.maxHp = maxHp;
          tw.alive = !!alive;
          tw.state = st;
          if (aimAngle !== undefined) {
            tw.prevAimAngle = tw.aimAngle !== undefined ? tw.aimAngle : aimAngle;
            tw.aimAngle = aimAngle;
          }
          if (attackTimer !== undefined) tw.attackTimer = attackTimer;
          if (recoilAnim !== undefined) tw.recoilAnim = recoilAnim;
          tw.targetId = hasTgt ? 1 : null;
        }
      }
    }

    // 2. Reconcile Players (elixir, crowns, RED hand/nextCard)
    if (snap.pl) {
      if (snap.pl.BLUE) {
        G.players.BLUE.elixir = snap.pl.BLUE.e;
        G.players.BLUE.crowns = snap.pl.BLUE.c;
        G.players.BLUE.cardsPlayed = snap.pl.BLUE.cp;
      }
      if (snap.pl.RED) {
        G.players.RED.elixir = snap.pl.RED.e;
        G.players.RED.crowns = snap.pl.RED.c;
        G.players.RED.cardsPlayed = snap.pl.RED.cp;
        if (Array.isArray(snap.pl.RED.h) && snap.pl.RED.h.length === 4) {
          const changed = snap.pl.RED.h.some((id, idx) => G.players.RED.hand[idx] !== id);
          G.players.RED.hand = snap.pl.RED.h.slice();
          G.players.RED.nextCard = snap.pl.RED.n;
          if (changed) rebuildHandUI();
        }
      }
    }

    // 3. Reconcile Units by exact uid + cardId (AUTO-CREATE any missing uid from global CARD_MAP!)
    if (Array.isArray(snap.u)) {
      const seenIds = new Set();
      for (const row of snap.u) {
        const [uid, cardId, tIdx, ux, uy, hp, maxHp, shieldHp, st, facing, depT, mkJT, swingT, swingD, walkP, mFlash, chg] = row;
        seenIds.add(uid);
        const team = tIdx === 0 ? 'BLUE' : 'RED';
        let existing = G.units.find(u => u.id === uid);

        if (existing && existing.cardId !== cardId) {
          existing.alive = false;
          existing = null;
        }

        if (!existing) {
          const cardDef = CARD_MAP[cardId] || (cardId === 'goblin_brawler' ? CARD_MAP.goblin_cage.stats.deathSpawn : null);
          if (cardDef && cardDef.stats) {
            const spawned = spawnSingleUnit(team, cardId, cardDef.name || cardId, cardDef.stats, ux, uy, depT || 0);
            spawned.id = uid;
            spawned.prevX = ux;
            spawned.prevY = uy;
            existing = spawned;
          }
        }

        if (existing) {
          existing.prevX = existing.x;
          existing.prevY = existing.y;
          const dist = Math.hypot(ux - existing.x, uy - existing.y);
          if (dist > 1.8) {
            existing.x = ux; existing.y = uy;
            existing.prevX = ux; existing.prevY = uy;
          } else {
            existing.x += (ux - existing.x) * 0.55;
            existing.y += (uy - existing.y) * 0.55;
          }
          if (hp < existing.hp) existing.hitFlash = 0.12;
          existing.hp = hp;
          existing.maxHp = maxHp;
          existing.shieldHp = shieldHp;
          existing.state = st;
          existing.prevFacing = existing.facing !== undefined ? existing.facing : facing;
          existing.facing = facing;
          existing.deployTimer = depT;
          existing.mkJumpT = mkJT;
          if (swingT !== undefined) existing.swingTimer = swingT;
          if (swingD !== undefined) existing.swingDuration = swingD;
          if (walkP !== undefined) {
            existing.prevWalkPhase = existing.walkPhase !== undefined ? existing.walkPhase : walkP;
            existing.walkPhase = walkP;
          }
          if (mFlash !== undefined) existing.muzzleFlash = mFlash;
          existing.charging = !!chg;
          existing.alive = true;
        }
      }
      G.units = G.units.filter(u => u.alive && seenIds.has(u.id));
    }

    // 4. Reconcile Buildings by exact bid + cardId (AUTO-CREATE missing buildings!)
    if (Array.isArray(snap.b)) {
      const seenB = new Set();
      for (const row of snap.b) {
        const [bid, cardId, tIdx, bx, by, hp, maxHp, st, remLife, aimA, recT, infT] = row;
        seenB.add(bid);
        const team = tIdx === 0 ? 'BLUE' : 'RED';
        let existing = G.buildings.find(b => b.id === bid);

        if (!existing && CARD_MAP[cardId]) {
          const card = CARD_MAP[cardId];
          const bSt = card.stats;
          const half = 1.5;
          existing = {
            id: bid, team, cardId, name: card.name,
            isTower: true, isBuilding: true, isCrownTower: false,
            x: bx, y: by, prevX: bx, prevY: by,
            minX: bx - half, maxX: bx + half, minY: by - half, maxY: by + half,
            radius: bSt.radius || 1.35, hp, displayHp: hp, maxHp,
            lifetime: bSt.lifetime || 30, remainingLife: remLife,
            deployTimer: 0, maxDeployTimer: card.deployTime || 1,
            state: st, aimAngle: aimA || 0, recoilTimer: recT || 0, infernoTime: infT || 0,
            infernoBeam: !!bSt.infernoBeam, hitFlash: 0, alive: true
          };
          G.buildings.push(existing);
        }

        if (existing) {
          if (hp < existing.hp) existing.hitFlash = 0.12;
          existing.hp = hp;
          existing.maxHp = maxHp;
          existing.state = st;
          existing.remainingLife = remLife;
          if (aimA !== undefined) existing.aimAngle = aimA;
          if (recT !== undefined) existing.recoilTimer = recT;
          if (infT !== undefined) existing.infernoTime = infT;
          existing.alive = true;
        }
      }
      G.buildings = G.buildings.filter(b => b.alive && seenB.has(b.id));
    }

    // 5. Reconcile Projectiles (Fireballs, Arrows, Tower Arrows, Cannonballs, Rockets, Goblin Barrel!)
    if (Array.isArray(snap.pr)) {
      const seenPr = new Set();
      for (const row of snap.pr) {
        const [pid, kind, tIdx, px, py, sx, sy, tx, ty, pt, dur, arcH, rad] = row;
        seenPr.add(pid);
        const team = tIdx === 0 ? 'BLUE' : 'RED';
        let existing = G.projectiles.find(p => p.id === pid);
        if (!existing) {
          existing = {
            id: pid, kind, team,
            x: px, y: py, prevX: px, prevY: py,
            sx, sy, tx, ty, t: pt, prevT: pt,
            duration: dur || 0.4, arcHeight: arcH || 0.8, radius: rad || 0,
            trail: []
          };
          G.projectiles.push(existing);
        } else {
          existing.prevX = existing.x;
          existing.prevY = existing.y;
          existing.x = px;
          existing.y = py;
          existing.prevT = existing.t;
          existing.t = pt;
        }
      }
      G.projectiles = G.projectiles.filter(p => seenPr.has(p.id));
    }

    if (snap.end && !G.ended && snap.win) {
      endMatch(snap.win);
    }
  }

  let mpBgTicker = null;
  function stopMpBackgroundTicker() {
    if (mpBgTicker) {
      clearInterval(mpBgTicker);
      mpBgTicker = null;
    }
  }
  function startMpBackgroundTicker() {
    stopMpBackgroundTicker();
    mpBgTicker = setInterval(() => {
      if (!document.hidden || !LOBBY.inBattle || !G || !G.running || G.ended) return;
      if (window.CR_MP && CR_MP.isActive()) {
        simStep(CONFIG.tickDt);
        updateHUD();
      }
    }, 50);
  }

  window.addEventListener('keydown', (e) => {
    if (window.CR_MP && CR_MP.isActive() && LOBBY.inBattle) {
      if (e.code === 'Space' || e.code === 'KeyP' || e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  });

  function startOnlineBattleFromMP(info) {
    const mpModal = document.getElementById('mp-modal');
    if (mpModal) mpModal.classList.remove('open');
    if (Number.isFinite(info.arenaIdx)) {
      LOBBY.selectedArena = info.arenaIdx;
      syncArenaLabels();
    }
    const oppNameEl = document.querySelector('.opp-name');
    if (oppNameEl) {
      oppNameEl.textContent = `好友聯機 • 房號 ${info.roomCode}`;
    }
    const pingHud = document.getElementById('mp-ping-badge');
    if (pingHud) pingHud.style.display = 'inline-flex';
    const pauseBtn = document.getElementById('btn-pause');
    if (pauseBtn) pauseBtn.style.display = 'none';
    startMpBackgroundTicker();
    startBattleFromLobby();
  }

  function initMultiplayerUI() {
    if (!window.CR_MP) return;
    const btnOpen = document.getElementById('btn-lobby-mp');
    const modal = document.getElementById('mp-modal');
    const btnClose = document.getElementById('btn-mp-close');
    const btnCreate = document.getElementById('btn-mp-create');
    const codeBox = document.getElementById('mp-room-code-box');
    const codeVal = document.getElementById('mp-room-code-val');
    const btnCopy = document.getElementById('btn-mp-copy');
    const joinInput = document.getElementById('mp-join-input');
    const btnJoin = document.getElementById('btn-mp-join');
    const btnQM = document.getElementById('btn-mp-quickmatch');
    const statusText = document.getElementById('mp-status-text');
    const statusBar = statusText ? statusText.parentElement : null;
    const modalPing = document.getElementById('mp-modal-ping');
    const hudPing = document.getElementById('mp-ping-badge');

    const updatePingDisplay = (ms) => {
      const txt = ms !== null ? `📶 ${ms}ms` : '📶 --ms';
      if (modalPing) modalPing.textContent = txt;
      if (hudPing) {
        hudPing.textContent = txt;
        hudPing.classList.remove('med', 'high');
        if (ms !== null) {
          if (ms >= 140) hudPing.classList.add('high');
          else if (ms >= 75) hudPing.classList.add('med');
        }
      }
    };

    CR_MP.setCallbacks({
      onStatus: (msg, isErr) => {
        if (statusText) statusText.textContent = msg;
        if (statusBar) statusBar.classList.toggle('err', !!isErr);
      },
      onPing: updatePingDisplay,
      onMatchStart: (info) => {
        if (btnQM) {
          btnQM.classList.remove('searching');
          btnQM.textContent = '開始快速配對';
        }
        startOnlineBattleFromMP(info);
      },
      onGuestCardReq: (payload) => {
        if (!G || !G.running || G.ended) return;
        playCard('RED', payload.slot, payload.wx, payload.wy, true, payload.cardId);
      },
      onCardPlay: (payload) => {
        if (!G || !G.running || G.ended) return;
        playCard(payload.team, payload.slot, payload.wx, payload.wy, true, payload.cardId);
      },
      onStateSync: applyRemoteStateSync,
      onMatchEnd: (payload) => {
        if (!G || G.ended) return;
        if (Number.isFinite(payload.blueCrowns)) G.players.BLUE.crowns = payload.blueCrowns;
        if (Number.isFinite(payload.redCrowns)) G.players.RED.crowns = payload.redCrowns;
        endMatch(payload.winner);
      },
      onOpponentLeft: () => {
        if (G && !G.ended) {
          showBanner('對手已斷線', '判定為我方勝利！', 2.2);
          endMatch(getLocalTeam());
        }
      }
    });

    const resetModalUI = () => {
      if (codeBox) codeBox.style.display = 'none';
      if (btnQM) {
        btnQM.classList.remove('searching');
        btnQM.textContent = '開始快速配對';
      }
      if (statusText) statusText.textContent = '選擇建立房號、加入好友或快速配對';
      if (statusBar) statusBar.classList.remove('err');
      updatePingDisplay(null);
    };

    if (btnOpen && modal) {
      btnOpen.addEventListener('click', () => {
        SFX.init();
        const activeCards = LOBBY.decks[LOBBY.activeDeckIdx].filter(Boolean);
        if (activeCards.length < 8) {
          SFX.playError();
          showLobbyToast('請先組滿 8 張出戰卡牌！');
          setLobbyPage(1, true);
          return;
        }
        SFX.playClick();
        resetModalUI();
        modal.classList.add('open');
      });
    }

    const closeModal = () => {
      SFX.playClick();
      if (!CR_MP.isActive()) CR_MP.leaveRoom(false);
      if (modal) modal.classList.remove('open');
    };
    if (btnClose) btnClose.addEventListener('click', closeModal);
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    if (btnCreate) {
      btnCreate.addEventListener('click', () => {
        SFX.init(); SFX.playClick();
        const deck = getActiveBattleDeckIds();
        const code = CR_MP.createRoom(deck, LOBBY.selectedArena);
        if (code && codeBox && codeVal) {
          codeVal.textContent = code;
          codeBox.style.display = 'flex';
        }
      });
    }

    if (btnCopy && codeVal) {
      btnCopy.addEventListener('click', () => {
        SFX.playClick();
        const code = codeVal.textContent.trim();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).catch(() => {});
        }
        showLobbyToast(`📋 已複製房號：${code}`);
      });
    }

    if (btnJoin && joinInput) {
      const doJoin = () => {
        SFX.init(); SFX.playClick();
        const deck = getActiveBattleDeckIds();
        CR_MP.joinRoom(joinInput.value, deck);
      };
      btnJoin.addEventListener('click', doJoin);
      joinInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doJoin(); });
    }

    if (btnQM) {
      btnQM.addEventListener('click', () => {
        SFX.init(); SFX.playClick();
        if (CR_MP.state.qmSearching) {
          CR_MP.stopQuickMatch();
          btnQM.classList.remove('searching');
          btnQM.textContent = '開始快速配對';
          if (statusText) statusText.textContent = '已取消快速配對';
        } else {
          if (codeBox) codeBox.style.display = 'none';
          const ok = CR_MP.startQuickMatch(getActiveBattleDeckIds(), LOBBY.selectedArena);
          if (ok) {
            btnQM.classList.add('searching');
            btnQM.textContent = '取消配對...';
          }
        }
      });
    }
  }

  function updateShopCountdown() {
    const el = document.getElementById('shop-countdown-text');
    if (!el) return;
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    const diffMin = Math.max(1, Math.floor((midnight - now) / 60000));
    const hrs = Math.floor(diffMin / 60);
    const mins = diffMin % 60;
    el.textContent = `卡牌刷新倒數計時 ${hrs}小時 ${mins}分鐘`;
  }

  let pendingShopAction = null;
  function openShopPurchaseModal(cardId, title, desc, okText, onConfirm) {
    const modal = document.getElementById('shop-purchase-modal');
    if (!modal) return;
    document.getElementById('shop-confirm-title').textContent = title;
    document.getElementById('shop-confirm-desc').textContent = desc;
    document.getElementById('btn-shop-ok').textContent = okText;
    const cv = document.getElementById('shop-confirm-canvas');
    if (cv) {
      const ctx2 = cv.getContext('2d');
      ctx2.clearRect(0, 0, cv.width, cv.height);
      ctx2.drawImage(getPortraitCanvas(cardId), 0, 0, cv.width, cv.height);
    }
    pendingShopAction = onConfirm;
    modal.classList.add('open');
  }

  function renderShopUI() {
    const grid = document.getElementById('shop-shelf-grid');
    if (grid) {
      grid.innerHTML = '';

      // Slot 1: 超級騎士 (Mega Knight) - 200,000 Gold
      const mkOwned = isCardUnlocked('mega_knight');
      const offer = document.createElement('div');
      offer.className = 'shop-offer-card';
      offer.innerHTML = `<div class="shop-offer-title">超級騎士</div>`;

      const pWrap = document.createElement('div');
      pWrap.className = 'deck-card-wrap legendary-wrap shop-offer-portrait';
      const pCard = document.createElement('div');
      pCard.className = 'deck-card legendary';
      const cv = document.createElement('canvas');
      cv.width = 116; cv.height = 140;
      cv.getContext('2d').drawImage(getPortraitCanvas('mega_knight'), 0, 0);
      pCard.appendChild(cv);
      pCard.insertAdjacentHTML('beforeend', `<span class="dc-cost">7</span><div class="dc-lvl"><span class="dc-sub">傳奇</span></div>`);
      pCard.addEventListener('click', () => openCardInfoModal('mega_knight'));
      pWrap.appendChild(pCard);
      offer.appendChild(pWrap);

      const buyBtn = document.createElement('button');
      buyBtn.type = 'button';
      buyBtn.id = 'btn-buy-mega-knight';
      buyBtn.className = 'shop-gold-btn' + (mkOwned ? ' owned' : '');
      buyBtn.textContent = mkOwned ? '已擁有' : '🪙 200,000';
      buyBtn.addEventListener('click', () => {
        SFX.init();
        if (isCardUnlocked('mega_knight')) return;
        if (LOBBY.gold < 200000) {
          SFX.playError();
          showLobbyToast('金幣不足！購買「超級騎士」需要 200,000 金幣');
          return;
        }
        SFX.playClick();
        openShopPurchaseModal(
          'mega_knight',
          '購買傳奇卡牌：超級騎士',
          '確定花費 200,000 金幣解鎖「超級騎士」嗎？',
          '🪙 200,000 購買',
          () => {
            if (LOBBY.gold < 200000 || isCardUnlocked('mega_knight')) return;
            LOBBY.gold -= 200000;
            syncResourceUI();
            unlockCard('mega_knight');
            SFX.playVictory(true);
            showLobbyToast('🎉 已解鎖傳奇卡牌「超級騎士」！');
          }
        );
      });
      offer.appendChild(buyBtn);
      grid.appendChild(offer);

      // Remaining 5 daily shop slots
      for (let i = 2; i <= 6; i++) {
        const empty = document.createElement('div');
        empty.className = 'shop-slot-empty';
        empty.innerHTML = `<span>預留商品位 ${i}</span>`;
        grid.appendChild(empty);
      }
    }

    // Legendary Market: 極巨皮卡 (Mega P.E.K.K.A) - HK$118.00
    const mpBtn = document.getElementById('btn-buy-mega-pekka');
    if (mpBtn) {
      const mpOwned = isCardUnlocked('mega_pekka');
      mpBtn.textContent = mpOwned ? '已擁有' : 'HK$118.00';
      mpBtn.classList.toggle('owned', mpOwned);
    }
  }

  function initShopPurchaseHandlers() {
    const modal = document.getElementById('shop-purchase-modal');
    const btnCancel = document.getElementById('btn-shop-cancel');
    const btnOk = document.getElementById('btn-shop-ok');
    const mpBtn = document.getElementById('btn-buy-mega-pekka');
    const mpImg = document.querySelector('#lm-mega-pekka-card .lm-banner-img');

    if (mpImg) {
      mpImg.addEventListener('click', () => openCardInfoModal('mega_pekka'));
    }
    if (mpBtn) {
      mpBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        SFX.init();
        if (isCardUnlocked('mega_pekka')) {
          SFX.playClick();
          openCardInfoModal('mega_pekka');
          return;
        }
        SFX.playClick();
        openShopPurchaseModal(
          'mega_pekka',
          '傳奇市集：極巨皮卡',
          '確定以 HK$118.00 解鎖傳奇卡牌「極巨皮卡」？（模擬購買，不扣除實際費用）',
          '確認解鎖',
          () => {
            unlockCard('mega_pekka');
            SFX.playVictory(true);
            showLobbyToast('🎉 已解鎖傳奇卡牌「極巨皮卡」！');
          }
        );
      });
    }
    if (btnCancel && modal) {
      btnCancel.addEventListener('click', () => {
        SFX.playClick();
        pendingShopAction = null;
        modal.classList.remove('open');
      });
    }
    if (btnOk && modal) {
      btnOk.addEventListener('click', () => {
        const fn = pendingShopAction;
        pendingShopAction = null;
        modal.classList.remove('open');
        if (typeof fn === 'function') fn();
      });
    }
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          pendingShopAction = null;
          modal.classList.remove('open');
        }
      });
    }
  }

  function initLobbyMenuAndSettings() {
    const btnMenu = document.getElementById('btn-lobby-menu');
    const menuModal = document.getElementById('lobby-menu-modal');
    const settingsModal = document.getElementById('settings-modal');
    const btnSettingsClose = document.getElementById('btn-settings-close');
    const toggleSfx = document.getElementById('toggle-sfx-btn');
    const toggleBgm = document.getElementById('toggle-bgm-btn');
    const scaleSlider = document.getElementById('unit-scale-slider');
    const scaleValEl = document.getElementById('unit-scale-val');
    const btnScaleReset = document.getElementById('btn-unit-scale-reset');
    const giftInput = document.getElementById('gift-code-input');
    const btnRedeem = document.getElementById('btn-redeem-code');
    const giftMsg = document.getElementById('gift-code-msg');

    const syncUnitScaleUI = () => {
      if (!window.CR_CHAR_25D) return;
      const cur = CR_CHAR_25D.getUserScale();
      if (scaleSlider) scaleSlider.value = cur.toFixed(2);
      if (scaleValEl) scaleValEl.textContent = `${cur.toFixed(2)}x`;
    };
    syncUnitScaleUI();

    if (scaleSlider) {
      scaleSlider.addEventListener('input', () => {
        if (!window.CR_CHAR_25D) return;
        CR_CHAR_25D.setUserScale(scaleSlider.value);
        syncUnitScaleUI();
      });
    }
    if (btnScaleReset) {
      btnScaleReset.addEventListener('click', () => {
        SFX.init(); SFX.playClick();
        if (!window.CR_CHAR_25D) return;
        CR_CHAR_25D.setUserScale(CR_CHAR_25D.DEFAULT_USER_SCALE);
        syncUnitScaleUI();
      });
    }

    const syncTogglePills = () => {
      if (toggleSfx) {
        const sfxOn = !SFX.muted;
        toggleSfx.textContent = sfxOn ? '開啟' : '關閉';
        toggleSfx.classList.toggle('off', !sfxOn);
      }
      if (toggleBgm) {
        toggleBgm.textContent = LOBBY.bgmEnabled ? '開啟' : '關閉';
        toggleBgm.classList.toggle('off', !LOBBY.bgmEnabled);
      }
    };
    syncTogglePills();

    if (btnMenu && menuModal) {
      btnMenu.addEventListener('click', () => {
        SFX.init(); SFX.playClick();
        menuModal.classList.add('open');
      });
      menuModal.addEventListener('click', (e) => {
        if (e.target === menuModal) menuModal.classList.remove('open');
      });
      menuModal.querySelectorAll('.cr-menu-blue-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          SFX.playClick();
          const act = btn.dataset.menu;
          menuModal.classList.remove('open');
          if (act === 'settings' && settingsModal) {
            syncTogglePills();
            syncUnitScaleUI();
            if (giftMsg) { giftMsg.textContent = ''; giftMsg.classList.remove('err'); }
            settingsModal.classList.add('open');
          } else if (act === 'training') {
            openTrainingCampModal();
          } else if (act === 'history') {
            showLobbyToast('對戰記錄：目前尚無歷史紀錄');
          } else if (act === 'leaderboard') {
            showLobbyToast(`目前獎盃：🏆 ${LOBBY.trophies}（錦標賽 11 級）`);
          }
        });
      });
    }

    if (settingsModal) {
      if (btnSettingsClose) btnSettingsClose.addEventListener('click', () => { SFX.playClick(); settingsModal.classList.remove('open'); });
      settingsModal.addEventListener('click', (e) => { if (e.target === settingsModal) settingsModal.classList.remove('open'); });
    }

    if (toggleSfx) {
      toggleSfx.addEventListener('click', () => {
        SFX.muted = !SFX.muted;
        const muteBtn = document.getElementById('btn-mute');
        if (muteBtn) muteBtn.textContent = SFX.muted ? '🔇' : '🔊';
        if (!SFX.muted) SFX.playClick();
        syncTogglePills();
      });
    }

    if (toggleBgm) {
      toggleBgm.addEventListener('click', () => {
        SFX.playClick();
        LOBBY.bgmEnabled = !LOBBY.bgmEnabled;
        try { localStorage.setItem('cr_bgm_enabled', LOBBY.bgmEnabled ? '1' : '0'); } catch (_) {}
        syncTogglePills();
      });
    }

    if (btnRedeem && giftInput && giftMsg) {
      const doRedeem = () => {
        SFX.init();
        const code = giftInput.value.trim();
        if (!code) {
          giftMsg.textContent = '請先輸入兌換碼！';
          giftMsg.classList.add('err');
          SFX.playError();
          return;
        }
        if (code === '唐軒話') {
          let already = false;
          try { already = localStorage.getItem('cr_redeem_tangxuanhua') === '1'; } catch (_) {}
          if (already) {
            giftMsg.textContent = '此兌換碼「唐軒話」已兌換過，每個帳號僅限領取一次！';
            giftMsg.classList.add('err');
            SFX.playError();
            return;
          }
          try { localStorage.setItem('cr_redeem_tangxuanhua', '1'); } catch (_) {}
          LOBBY.gold += 100000;
          LOBBY.gems += 200;
          syncResourceUI();
          SFX.playVictory(true);
          giftInput.value = '';
          giftMsg.textContent = '🎉 兌換成功！已發放 100,000 金幣與 200 寶石！';
          giftMsg.classList.remove('err');
          showLobbyToast('🎉 已領取 100,000 金幣 + 200 寶石！');
        } else {
          giftMsg.textContent = '無效的禮品兌換碼，請檢查後重試。';
          giftMsg.classList.add('err');
          SFX.playError();
        }
      };
      btnRedeem.addEventListener('click', doRedeem);
      giftInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doRedeem(); });
    }
  }
