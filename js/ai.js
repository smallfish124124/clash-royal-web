  /* =========================================================================
   * 10. PHASE 10.1 PRO-LEVEL AI ENGINE (EXACT THREAT MODEL, GLOBAL SPELL SCANNER,
   *     ROLE BLACKLISTS, ANTI-LEAK WATCHDOG, BACKLINE CUT & SUPPORT BUDGET LOCK)
   * ========================================================================= */
  const FORBIDDEN_IN_DEFENSE = new Set(['giant', 'minion_giant', 'hog_rider', 'battle_ram']);
  const FORBIDDEN_SOLO_OFFENSE = new Set(['barbarians', 'inferno_tower', 'cannon', 'bomb_tower', 'goblin_cage', 'goblin_hut', 'tombstone']);
  const ARROWS_KILLABLE = new Set(['minions', 'bats', 'archers', 'goblins', 'spear_goblins', 'bomber', 'skeletons', 'fire_spirit', 'electro_spirit']);
  const ZAP_KILLABLE = new Set(['bats', 'skeletons', 'spear_goblins']);

  const AI_CARD_ROLES = {
    giant:            { winCon: 'BEATDOWN', tank: true },
    minion_giant:     { winCon: 'BEATDOWN', tank: true, flying: true },
    hog_rider:        { winCon: 'FAST', riverJumper: true },
    battle_ram:       { winCon: 'BRIDGE', charger: true },
    mortar:           { winCon: 'SIEGE', building: true, puller: true },
    inferno_tower:    { building: true, tankMelter: true, airCounter: true },
    bomb_tower:       { building: true, puller: true, groundSplash: true },
    cannon:           { building: true, puller: true },
    goblin_cage:      { building: true, puller: true },
    tombstone:        { building: true, puller: true },
    goblin_hut:       { building: true, passiveSpawner: true, airCounter: true },
    zap:              { spell: true, interrupt: true, lightSpell: true, airCounter: true },
    electro_spirit:   { interrupt: true, cycle: true, kiter: true, airCounter: true, fastFollow: true },
    arrows:           { spell: true, swarmSpell: true, airCounter: true },
    fireball:         { spell: true, heavySpell: true, airCounter: true },
    rocket:           { spell: true, heavySpell: true, airCounter: true },
    valkyrie:         { backlineAssassin: true, groundSplash: true, counterCore: true, meleeTank: true, anchor: true },
    knight:           { backlineAssassin: true, kiter: true, counterCore: true, meleeTank: true, anchor: true, cycle: true },
    goblin_brawler:   { counterCore: true, meleeTank: true },
    mini_pekka:       { tankKiller: true, backlineAssassin: true, counterCore: true, shredder: true },
    barbarians:       { tankKiller: true, backlineAssassin: true, swarm: true, shredder: true, spellFragile: true },
    wizard:           { rangedSupport: true, airCounter: true, splash: true, counterCore: true, spellFragile: true },
    musketeer:        { rangedSupport: true, airCounter: true, counterCore: true, spellFragile: true },
    flying_machine:   { rangedSupport: true, airCounter: true, flying: true, counterCore: true, spellFragile: true },
    skeleton_dragons: { rangedSupport: true, airCounter: true, splash: true, flying: true, splittable: true, spellFragile: true, cycle: true },
    mega_minion:      { flying: true, airCounter: true, tankKiller: true },
    minions:          { flying: true, airCounter: true, swarm: true },
    bats:             { flying: true, airCounter: true, swarm: true, cycle: true, splittable: true, fastFollow: true },
    archers:          { rangedSupport: true, airCounter: true, splittable: true, spellFragile: true, cycle: true },
    bomber:           { groundSplash: true, rangedSupport: true, spellFragile: true, cycle: true },
    spear_goblins:    { cycle: true, airCounter: true, swarm: true, kiter: true },
    goblins:          { cycle: true, kiter: true, swarm: true, tankKiller: true, shredder: true, fastFollow: true },
    skeletons:        { cycle: true, kiter: true, swarm: true, splittable: true, shredder: true },
    fire_spirit:      { cycle: true, kiter: true, splash: true, airCounter: true, fastFollow: true }
  };

  const AI_PROFILES = {
    easy:   { minCd: 1.70, maxCd: 2.30, maxVisDelay: 1.60, jitter: 1.15, leadSec: 0.0, antiSpellProb: 0.0, synergyDef: false, goldenPull: false, backlineCut: false, predictSpell: false, counterPush: false, punishOpp: false, pocketDrop: false, winConElixir: 8.5, zeroLeak: 9.6 },
    medium: { minCd: 0.85, maxCd: 1.25, maxVisDelay: 1.00, jitter: 0.50, leadSec: 1.4, antiSpellProb: 0.5, synergyDef: true,  goldenPull: true,  backlineCut: false, predictSpell: true,  counterPush: true,  punishOpp: false, pocketDrop: false, winConElixir: 7.5, zeroLeak: 9.5 },
    hard:   { minCd: 0.35, maxCd: 0.45, maxVisDelay: 0.60, jitter: 0.14, leadSec: 1.8, antiSpellProb: 1.0, synergyDef: true,  goldenPull: true,  backlineCut: true,  predictSpell: true,  counterPush: true,  punishOpp: true,  pocketDrop: true,  winConElixir: 6.5, zeroLeak: 9.4 }
  };

  function processAiPerceptionQueue(dt) {
    const mem = G.aiMem;
    if (!mem) return;
    if (mem.playerLaneSpend) {
      mem.playerLaneSpend.LEFT = Math.max(0, mem.playerLaneSpend.LEFT - dt * 0.9);
      mem.playerLaneSpend.RIGHT = Math.max(0, mem.playerLaneSpend.RIGHT - dt * 0.9);
    }
    if (!mem.perceptionQueue || mem.perceptionQueue.length === 0) return;
    const remaining = [];
    for (const ev of mem.perceptionQueue) {
      if (G.elapsed >= ev.visibleAt) {
        mem.estimatedPlayerElixir = Math.max(0, mem.estimatedPlayerElixir - ev.elixirCost);
        mem.observedPlayerCards.push({ cardId: ev.cardId, category: ev.category, time: G.elapsed });
        if (mem.observedPlayerCards.length > 4) mem.observedPlayerCards.shift();
        const lane = ev.x < 9.0 ? 'LEFT' : 'RIGHT';
        if (mem.playerLaneSpend && ev.category !== 'SPELL') {
          mem.playerLaneSpend[lane] = (mem.playerLaneSpend[lane] || 0) + ev.elixirCost;
        }
        if (ev.elixirCost >= 4 && ev.y <= 10.5 && ev.category !== 'SPELL') {
          mem.lastPlayerHeavyLane = lane;
          mem.lastPlayerHeavyTime = G.elapsed;
        }
        if (ev.category === 'BUILDING') {
          mem.lastPlayerBuildingTime = G.elapsed;
          mem.playerCardsSinceBuilding = 0;
        } else {
          mem.playerCardsSinceBuilding++;
        }
        if (ev.category === 'SPELL') mem.lastPlayerSpellTime = G.elapsed;
      } else {
        remaining.push(ev);
      }
    }
    mem.perceptionQueue = remaining;
  }

  function predictUnitPos(u, leadSec) {
    if (!leadSec || leadSec <= 0) return { x: u.x, y: u.y };
    let vx = (u.x - u.prevX) / 0.05;
    let vy = (u.y - u.prevY) / 0.05;
    if (Math.hypot(vx, vy) < 0.05) {
      const mSpd = u.charging ? (u.speed * 1.45) : (u.speed || 1.8);
      const ang = (u.facing !== undefined && u.facing !== null) ? u.facing : (Math.PI / 2);
      vx = Math.cos(ang) * mSpd;
      vy = Math.sin(ang) * mSpd;
    }
    return {
      x: Math.max(1.2, Math.min(16.8, u.x + vx * leadSec)),
      y: Math.max(1.5, Math.min(30.5, u.y + vy * leadSec))
    };
  }

  function predictSpellTargetPos(u, card) {
    const king = getTower('RED', 'KING');
    const sx = king ? king.x : 9.0, sy = king ? king.y : 29.0;
    const dist = Math.hypot(u.x - sx, u.y - sy);
    const spd = card.stats.projectileSpeed || 20;
    const rawDelay = (card.cardId === 'zap' ? 1.0 : (1.0 + dist / spd));
    // Cap straight-line lead so units curving around towers/bridges aren't overshot into empty air!
    const isCurvingBack = u.y < 11.0;
    const maxLead = isCurvingBack ? 0.75 : 1.55;
    const lead = (u.state === 'ATTACKING') ? 0.12 : Math.min(maxLead, rawDelay * 0.72);
    const p = predictUnitPos(u, lead);
    // Keep prediction near the unit's lane corridor when approaching bridge
    if (isCurvingBack) {
      const laneX = u.x < 9.0 ? 3.5 : 14.5;
      p.x = u.x * 0.65 + laneX * 0.35;
    }
    return p;
  }

  function applyAntiSpellSpacing(rawX, rawY, cardId, redUnits, redTowers, prof) {
    if (prof.antiSpellProb <= 0 || Math.random() > prof.antiSpellProb) return { x: rawX, y: rawY };
    const role = AI_CARD_ROLES[cardId] || {};
    const card = CARD_MAP[cardId];
    if (!card || (!role.spellFragile && !role.building)) return { x: rawX, y: rawY };

    const hazards = [];
    for (const t of redTowers) {
      if (t.alive && t.kind === 'PRINCESS') hazards.push({ x: t.x, y: t.y });
    }
    for (const u of redUnits) {
      if (!u.alive) continue;
      const ur = AI_CARD_ROLES[u.cardId] || {};
      const uc = CARD_MAP[u.cardId];
      if (uc && uc.elixirCost >= 3 && (ur.spellFragile || ur.rangedSupport)) {
        hazards.push({ x: u.x, y: u.y });
      }
    }
    const minDistToHazard = (cx, cy) => {
      let m = 999;
      for (const h of hazards) m = Math.min(m, Math.hypot(cx - h.x, cy - h.y));
      return m;
    };
    if (minDistToHazard(rawX, rawY) >= 4.25) return { x: rawX, y: rawY };

    // Keep defender on the SAME lane or center (never drift to opposite lane!)
    const alts = [
      { x: rawX < 9.0 ? 8.2 : 9.8, y: 21.5 },
      { x: rawX < 9.0 ? 7.5 : 10.5, y: 23.2 },
      { x: rawX < 9.0 ? 2.0 : 16.0, y: 20.5 },
      { x: 9.0, y: 22.0 },
      { x: rawX < 9.0 ? 6.5 : 11.5, y: 20.0 }
    ];
    let best = { x: rawX, y: rawY };
    let bestScore = minDistToHazard(rawX, rawY) * 10;
    for (const a of alts) {
      const md = minDistToHazard(a.x, a.y);
      const sc = Math.min(md, 5.2) * 12 - Math.hypot(a.x - rawX, a.y - rawY) * 0.45;
      if (md >= 4.25 && sc > bestScore) { bestScore = sc; best = a; }
    }
    return best;
  }

  function computeInFlightTowerDamage(tower) {
    let dmg = 0;
    for (const p of G.projectiles) {
      if (p.team !== 'RED' || !p.card) continue;
      if (Math.hypot(p.tx - tower.x, p.ty - tower.y) <= (p.radius || 2.0) + tower.radius) {
        dmg += (p.card.stats.crownTowerDamage || 0);
      }
    }
    for (const ps of G.pendingSpells) {
      if (ps.team !== 'RED') continue;
      if (Math.hypot(ps.x - tower.x, ps.y - tower.y) <= (ps.card.stats.radius || 2.0) + tower.radius) {
        dmg += (ps.card.stats.crownTowerDamage || 0);
      }
    }
    return dmg;
  }

  // Exact Phase 10.1 Unit Threat Formula (NEVER ignores low-HP Mini P.E.K.K.A or high-DPS killers!)
  function calcUnitThreat(unit) {
    const c = CARD_MAP[unit.cardId];
    const unitCost = c ? (c.elixirCost / (c.spawnCount || 1)) : 2.0;
    const hpRatio = Math.max(0.45, unit.hp / Math.max(1, unit.maxHp));
    let threat = unitCost * hpRatio;
    const dps = unit.hitSpeed > 0 ? ((unit.damage || 80) / unit.hitSpeed) : (unit.damage || 80);
    if (dps >= 200 || unit.cardId === 'mini_pekka') threat *= 1.8;
    else if (dps >= 130) threat *= 1.3;
    if (unit.targetFilter === 'BUILDINGS_ONLY') threat *= 1.6;
    if (unit.y >= 19.0) threat *= 1.35;
    return threat;
  }

  // Symmetric Left / Right Lane Threat-Budget Evaluator
  function evaluateLaneBudget(lane, blueUnits, redUnits, redBuildings, redTowers) {
    const inLane = (x) => (lane === 'LEFT' ? x < 9.0 : x >= 9.0);
    const threats = blueUnits.filter(u => inLane(u.x) && (u.y >= 14.5 || (u.y >= 14.0 && (u.cardId === 'hog_rider' || u.cardId === 'battle_ram'))));
    let laneThreat = 0, airThreat = 0;
    let hasBuildingTarget = false, hasHighDps = false;
    for (const u of threats) {
      const th = calcUnitThreat(u);
      laneThreat += th;
      if (u.movementLayer === 'AIR') airThreat += th;
      if (u.targetFilter === 'BUILDINGS_ONLY') hasBuildingTarget = true;
      const dps = u.hitSpeed > 0 ? ((u.damage || 80) / u.hitSpeed) : (u.damage || 80);
      if (dps >= 150 || u.cardId === 'mini_pekka') hasHighDps = true;
    }

    const pt = redTowers.find(t => t.alive && t.kind === 'PRINCESS' && t.lane === lane);
    let laneDefense = pt ? 1.5 : 0.6;
    for (const u of redUnits) {
      if (!u.alive || u.y < 14.5) continue;
      if (!inLane(u.x) && Math.abs(u.x - 9.0) > 2.2) continue;
      const c = CARD_MAP[u.cardId];
      const baseVal = c ? (c.elixirCost / (c.spawnCount || 1)) : 2.0;
      laneDefense += baseVal * Math.max(0, u.hp / Math.max(1, u.maxHp));
    }
    for (const b of redBuildings) {
      if (!b.alive || b.y < 17.0) continue;
      const c = CARD_MAP[b.cardId];
      const baseVal = c ? c.elixirCost : 3.5;
      const cov = (Math.abs(b.x - 9.0) <= 2.2) ? 1.0 : (inLane(b.x) ? 1.0 : 0);
      const hpFrac = b.hp / Math.max(1, b.maxHp);
      // Discount nearly-dead or expiring buildings so AI doesn't assume they still hold the lane!
      const lifeFactor = (hpFrac < 0.25 || (b.remainingLife !== undefined && b.remainingLife < 3.0)) ? 0.20 : hpFrac;
      laneDefense += baseVal * cov * lifeFactor;
    }
    for (const pc of G.pendingCasts) {
      if (pc.team !== 'RED' || pc.y < 16.5) continue;
      if (inLane(pc.x) || Math.abs(pc.x - 9.0) <= 2.2) {
        laneDefense += (pc.card ? pc.card.elixirCost : 3.0) * 0.85;
      }
    }

    // Emergency Intercept: Unengaged Mini P.E.K.K.A (damage >= 600) or crossing Musketeer/Wizard in Red's half!
    const unengagedKiller = threats.find(u => {
      const isKiller = (u.damage >= 600 || u.cardId === 'mini_pekka') && u.y >= 15.5 && u.hp > 180;
      const isFreeRanged = (u.cardId === 'musketeer' || u.cardId === 'wizard') && u.y >= 17.5 && u.hp > 160;
      if (!isKiller && !isFreeRanged) return false;
      const hasBlocker = redUnits.some(ru => ru.alive && ru.movementLayer !== 'AIR' && Math.hypot(ru.x - u.x, ru.y - u.y) <= 3.2)
        || G.pendingCasts.some(pc => pc.team === 'RED' && pc.card.category === 'TROOP' && Math.hypot(pc.x - u.x, pc.y - u.y) <= 4.0);
      return !hasBlocker;
    });

    const ignorable = (!hasBuildingTarget && !hasHighDps && !unengagedKiller && laneThreat < 1.0);
    let deficit = ignorable ? 0 : Math.max(0, laneThreat - laneDefense);
    if (unengagedKiller) deficit = Math.max(deficit, 2.5);
    return { lane, threats: threats.sort((a, b) => b.y - a.y), laneThreat, airThreat, laneDefense, deficit, hasBuildingTarget, hasHighDps, unengagedKiller, ignorable };
  }

  // Global High-Value Spell Scanner (runs every 0.4s across ALL 4 spells: Arrows, Zap, Fireball, Rocket!)
  function scanGlobalSpellValue(affordable, blueUnits, blueBuildings, blueTowers, homeSafe, aiElixir, prof) {
    const spells = affordable.filter(s => s.card.category === 'SPELL');
    if (spells.length === 0) return null;

    // 1. Instant Lethal Finisher on any Blue Tower
    for (const t of blueTowers) {
      const incoming = computeInFlightTowerDamage(t);
      if (incoming >= t.hp) continue;
      for (const s of spells) {
        if ((s.card.stats.crownTowerDamage || 0) + incoming >= t.hp) {
          return { slot: s.slot, x: t.x, y: t.y, reason: 'SPELL_LETHAL' };
        }
      }
    }

    // 2. Mandatory Zap Interrupt (Ramping Inferno Tower or Charging Battle Ram)
    const zapSlot = spells.find(s => s.cid === 'zap');
    if (zapSlot && prof.backlineCut) {
      const inf = blueBuildings.find(b => b.cardId === 'inferno_tower' && b.infernoTime >= 1.2);
      if (inf) return { slot: zapSlot.slot, x: inf.x, y: inf.y, reason: 'ZAP_INTERRUPT_INFERNO' };
      const ram = blueUnits.find(u => u.cardId === 'battle_ram' && u.charging && u.y >= 14.5);
      if (ram) {
        const p = predictSpellTargetPos(ram, zapSlot.card);
        return { slot: zapSlot.slot, x: p.x, y: p.y, reason: 'ZAP_INTERRUPT_RAM' };
      }
    }

    // 3. Arrows (r=3.5): fire whenever killable enemies inside circle >= 3.0 elixir!
    const arrowsSlot = spells.find(s => s.cid === 'arrows');
    if (arrowsSlot) {
      const rad = arrowsSlot.card.stats.radius || 3.5;
      let best = null;
      for (const u of blueUnits) {
        if (!ARROWS_KILLABLE.has(u.cardId)) continue;
        const p = prof.predictSpell ? predictSpellTargetPos(u, arrowsSlot.card) : { x: u.x, y: u.y };
        let killVal = 0;
        for (const o of blueUnits) {
          if (!ARROWS_KILLABLE.has(o.cardId)) continue;
          // Don't waste late 3-elixir Arrows on 1-shot dying Minions/Swarms already under Princess Tower!
          if (o.hp <= 115 && o.y >= 20.0) continue;
          const op = prof.predictSpell ? predictSpellTargetPos(o, arrowsSlot.card) : { x: o.x, y: o.y };
          if (Math.hypot(op.x - p.x, op.y - p.y) <= rad + o.radius) {
            const oc = CARD_MAP[o.cardId];
            if (oc) killVal += (oc.elixirCost / (oc.spawnCount || 1)) * Math.min(1, o.hp / Math.max(1, o.maxHp * 0.65));
          }
        }
        if (killVal >= 2.85 && (!best || killVal > best.val)) best = { x: p.x, y: p.y, val: killVal };
      }
      if (best) return { slot: arrowsSlot.slot, x: best.x, y: best.y, reason: 'GLOBAL_ARROWS_VALUE' };
    }

    // 4. Zap (r=2.5): fire whenever killable swarm (Bats/Skeletons/Spear Gobs) >= 2.0 elixir!
    if (zapSlot) {
      const rad = zapSlot.card.stats.radius || 2.5;
      let best = null;
      for (const u of blueUnits) {
        if (!ZAP_KILLABLE.has(u.cardId)) continue;
        const p = prof.predictSpell ? predictSpellTargetPos(u, zapSlot.card) : { x: u.x, y: u.y };
        let killVal = 0;
        for (const o of blueUnits) {
          if (!ZAP_KILLABLE.has(o.cardId)) continue;
          const op = prof.predictSpell ? predictSpellTargetPos(o, zapSlot.card) : { x: o.x, y: o.y };
          if (Math.hypot(op.x - p.x, op.y - p.y) <= rad + o.radius) {
            const oc = CARD_MAP[o.cardId];
            if (oc) killVal += oc.elixirCost / (oc.spawnCount || 1);
          }
        }
        if (killVal >= 1.9 && (!best || killVal > best.val)) best = { x: p.x, y: p.y, val: killVal };
      }
      if (best) return { slot: zapSlot.slot, x: best.x, y: best.y, reason: 'GLOBAL_ZAP_SWARM' };
    }

    // 5. Fireball (r=2.5) & Rocket (r=2.0): High-Value Clusters & Tower Clips!
    for (const sid of ['rocket', 'fireball']) {
      const s = spells.find(x => x.cid === sid);
      if (!s) continue;
      const rad = s.card.stats.radius || (sid === 'rocket' ? 2.0 : 2.5);
      const minCluster = sid === 'rocket' ? 5.0 : 4.0;
      let best = null;

      for (const u of blueUnits) {
        const p = prof.predictSpell ? predictSpellTargetPos(u, s.card) : { x: u.x, y: u.y };
        let tx = p.x, ty = p.y, hitsTower = false;
        // Dual-value clip: check if we can hit BOTH a >= 4-elixir troop & Blue Princess Tower (only when home is safe or high elixir!)
        if (homeSafe || aiElixir >= 8.0) {
          for (const bt of blueTowers) {
            if (bt.kind !== 'PRINCESS') continue;
            const d = Math.hypot(p.x - bt.x, p.y - bt.y);
            if (d <= rad * 1.85 && d > 0.05) {
              tx = (p.x + bt.x) * 0.5;
              ty = (p.y + bt.y) * 0.5;
              hitsTower = true;
              break;
            }
          }
        }
        const spellDmg = s.card.stats.damage || (sid === 'rocket' ? 1484 : 688);
        let effVal = 0, nonTankCount = 0;
        const distinctCards = new Set();
        for (const o of blueUnits) {
          const op = prof.predictSpell ? predictSpellTargetPos(o, s.card) : { x: o.x, y: o.y };
          if (Math.hypot(op.x - tx, op.y - ty) <= rad + o.radius + 0.20) {
            const oc = CARD_MAP[o.cardId];
            if (oc) {
              const unitCost = oc.elixirCost / (oc.spawnCount || 1);
              // ACTUAL DAMAGE-PROPORTIONAL VALUE: kills = 100%, chip on Giant (688/4091) = only 17%!
              const dmgRatio = (o.hp <= spellDmg) ? 1.0 : Math.min(1.0, spellDmg / Math.max(1, o.maxHp));
              effVal += unitCost * dmgRatio;
              if (o.maxHp <= 1500) nonTankCount++;
              distinctCards.add(o.cardId);
            }
          }
        }
        // Strictly FORBID Fireball/Rocket on a solo >1500 HP tank (e.g. Giant) or lone 3-elixir Archers!
        if (nonTankCount === 0) continue;
        const qualifiesCluster = (effVal >= minCluster && distinctCards.size >= 2);
        const qualifiesTowerClip = (hitsTower && effVal >= (sid === 'rocket' ? 4.2 : 3.6) && homeSafe && aiElixir >= (sid === 'rocket' ? 7.5 : 6.0));
        if ((qualifiesCluster || qualifiesTowerClip) && (!best || effVal > best.val)) {
          best = { x: tx, y: ty, val: effVal };
        }
      }
      if (best) return { slot: s.slot, x: best.x, y: best.y, reason: sid === 'rocket' ? 'GLOBAL_ROCKET_VALUE' : 'GLOBAL_FIREBALL_VALUE' };
    }

    // 6. Pro Endgame Rocket Cycling (last 45s or Overtime: <= 684 HP two-Rocket lethal range when home safe & >= 8.5 elixir!)
    const isEndgame45 = (G.phase >= 2) || (G.phase === 1 && G.elapsed >= 135);
    const rocketSlot = spells.find(s => s.cid === 'rocket');
    if (rocketSlot && prof.backlineCut && isEndgame45 && homeSafe && aiElixir >= 8.5) {
      const targetT = blueTowers.find(t => t.kind === 'PRINCESS' && t.hp <= 684);
      if (targetT) return { slot: rocketSlot.slot, x: targetT.x, y: targetT.y, reason: 'ENDGAME_ROCKET_CYCLE' };
    }

    return null;
  }

  function updateRedAI(dt) {
    const diff = (typeof LOBBY !== 'undefined' && LOBBY.aiDifficulty) ? LOBBY.aiDifficulty : 'medium';
    const prof = AI_PROFILES[diff] || AI_PROFILES.medium;
    const ai = G.players.RED;
    const mem = G.aiMem || { strategyState: 'IDLE', estimatedPlayerElixir: 5.0, perceptionQueue: [], observedPlayerCards: [], playerLaneSpend: { LEFT: 0, RIGHT: 0 }, punishCooldown: 0, pushCooldown: 0, activePush: null };

    processAiPerceptionQueue(dt);
    if (mem.punishCooldown > 0) mem.punishCooldown = Math.max(0, mem.punishCooldown - dt);
    if (mem.pushCooldown > 0) mem.pushCooldown = Math.max(0, mem.pushCooldown - dt);

    // Maintain activePush lifecycle
    if (mem.activePush && (G.elapsed - mem.activePush.createdAt > 14.0)) mem.activePush = null;

    const getAffordableSlots = () => {
      const out = [];
      for (let i = 0; i < 4; i++) {
        const cid = ai.hand[i];
        const card = CARD_MAP[cid];
        if (card && ai.handRefillTimers[i] <= 0 && ai.elixir >= card.elixirCost - 1e-6) {
          out.push({ slot: i, cid, card, role: AI_CARD_ROLES[cid] || {} });
        }
      }
      return out;
    };

    G.aiTimer -= dt;
    if (G.aiTimer > 0) return;

    const paceMult = G.elixirMultiplier >= 3 ? 0.65 : (G.elixirMultiplier >= 2 ? 0.80 : 1.0);
    G.aiTimer = (prof.minCd + Math.random() * (prof.maxCd - prof.minCd)) * paceMult;

    const affordable = getAffordableSlots();
    if (affordable.length === 0) return;

    // 0.6s Visibility Failsafe: any Blue unit past Y >= 16.0 alive >= maxVisDelay is ALWAYS visible!
    const blueUnits = G.units.filter(u => {
      if (u.team !== 'BLUE' || !u.alive) return false;
      if (u.y >= 16.0 && (G.elapsed - (u.spawnTime || 0)) >= prof.maxVisDelay) return true;
      return G.elapsed >= (u.aiVisibleAt || 0);
    });
    const blueBuildings = G.buildings.filter(b => b.team === 'BLUE' && b.alive && G.elapsed >= (b.aiVisibleAt || 0));
    const redUnits = G.units.filter(u => u.team === 'RED' && u.alive);
    const redBuildings = G.buildings.filter(b => b.team === 'RED' && b.alive);
    const blueTowers = G.towers.filter(t => t.team === 'BLUE' && t.alive);
    const redTowers = G.towers.filter(t => t.team === 'RED' && t.alive);

    const execPlay = (slot, rawX, rawY, applySpacing, reason) => {
      let fx = rawX, fy = rawY;
      if (applySpacing) {
        const spaced = applyAntiSpellSpacing(fx, fy, ai.hand[slot], redUnits, redTowers, prof);
        fx = spaced.x; fy = spaced.y;
      }
      fx = Math.max(1.0, Math.min(17.0, fx + (Math.random() - 0.5) * 2 * prof.jitter));
      fy = Math.max(1.0, Math.min(31.0, fy + (Math.random() - 0.5) * 2 * prof.jitter));
      mem.strategyState = reason;
      return playCard('RED', slot, fx, fy);
    };

    // Symmetric Independent Left & Right Lane Threat Evaluation
    const leftBudget = evaluateLaneBudget('LEFT', blueUnits, redUnits, redBuildings, redTowers);
    const rightBudget = evaluateLaneBudget('RIGHT', blueUnits, redUnits, redBuildings, redTowers);
    const urgent = leftBudget.deficit >= rightBudget.deficit ? leftBudget : rightBudget;
    const homeSafe = (urgent.deficit <= 0);

    // =========================================================================
    // PRIORITY 1: GLOBAL SPELL VALUE SCANNER (Lethal, Interrupt, Arrows/Zap/Fireball/Rocket!)
    // =========================================================================
    if (diff !== 'easy') {
      const spellHit = scanGlobalSpellValue(affordable, blueUnits, blueBuildings, blueTowers, homeSafe, ai.elixir, prof);
      if (spellHit) {
        execPlay(spellHit.slot, spellHit.x, spellHit.y, false, spellHit.reason);
        return;
      }
    }

    // =========================================================================
    // PRIORITY 2: DEFENSE FIRST (STRICT LOCKOUT + FORBIDDEN_IN_DEFENSE BLACKLIST)
    // =========================================================================
    if (urgent.deficit > 0) {
      const th = urgent.threats[0];
      const thLaneLeft = urgent.lane === 'LEFT';
      const predTh = predictUnitPos(th, prof.leadSec);
      const isAirDominant = (urgent.airThreat >= urgent.laneThreat * 0.5);
      const hasGroundSwarm = urgent.threats.filter(u => u.movementLayer !== 'AIR' && ['barbarians', 'goblins', 'skeletons', 'spear_goblins'].includes(u.cardId)).length >= 2;
      const nearbySplash = blueUnits.some(o => (AI_CARD_ROLES[o.cardId]?.splash || AI_CARD_ROLES[o.cardId]?.groundSplash) && Math.hypot(o.x - th.x, o.y - th.y) <= 3.6);
      const hasActivePullBuilding = redBuildings.some(b => b.alive && b.y >= 18.0) || G.pendingCasts.some(pc => pc.team === 'RED' && pc.card.category === 'BUILDING');
      const tankUnit = urgent.threats.find(u => u.targetFilter === 'BUILDINGS_ONLY');
      const crossingBackliner = urgent.threats.find(u => u.y >= 17.5 && (AI_CARD_ROLES[u.cardId]?.rangedSupport || AI_CARD_ROLES[u.cardId]?.splash) && u.targetFilter !== 'BUILDINGS_ONLY');
      const backlinerPinned = crossingBackliner ? redUnits.some(ru => Math.hypot(ru.x - crossingBackliner.x, ru.y - crossingBackliner.y) <= 2.2) : true;

      // Filter out FORBIDDEN_IN_DEFENSE (Giant, Minion Giant, Hog Rider, Battle Ram NEVER defend!)
      const defSlots = affordable.filter(s => !FORBIDDEN_IN_DEFENSE.has(s.cid) && s.card.category !== 'SPELL');

      if (!prof.synergyDef) {
        const easyPool = defSlots.filter(s => !isAirDominant || s.role.airCounter);
        if (easyPool.length > 0) {
          execPlay(easyPool[0].slot, th.x, Math.min(25.0, Math.max(18.5, th.y + 2.0)), false, 'P2_EASY_DEF');
        }
        return;
      }

      // STEP 1: Golden 4-3 Building Pull vs BUILDINGS_ONLY tanks!
      if (prof.goldenPull && urgent.hasBuildingTarget && !hasActivePullBuilding) {
        const bPref = ['inferno_tower', 'cannon', 'bomb_tower', 'goblin_cage', 'tombstone', 'goblin_hut', 'mortar'];
        for (const bid of bPref) {
          if (bid === 'inferno_tower' && tankUnit && tankUnit.maxHp < 1400) continue;
          const s = defSlots.find(x => x.cid === bid);
          if (s) {
            const bx = bid === 'goblin_hut' ? 9.0 : (thLaneLeft ? 9.5 : 8.5);
            const by = bid === 'goblin_hut' ? 23.0 : 21.0;
            execPlay(s.slot, bx, by, false, 'P2_STEP1_GOLDEN_BUILDING');
            return;
          }
        }
      }

      // STEP 1.5 (Emergency Killer Intercept): Unengaged Mini P.E.K.K.A or crossing Musketeer -> drop cheap swarm/distraction immediately!
      if (urgent.unengagedKiller) {
        const uk = urgent.unengagedKiller;
        const isKiller = (uk.damage >= 600 || uk.cardId === 'mini_pekka');
        const interceptPref = isKiller
          ? ['skeletons', 'goblins', 'spear_goblins', 'bats', 'electro_spirit', 'fire_spirit', 'knight', 'valkyrie', 'barbarians', 'mini_pekka']
          : ['knight', 'valkyrie', 'goblins', 'skeletons', 'mini_pekka', 'barbarians', 'bats', 'minions', 'spear_goblins'];
        for (const cid of interceptPref) {
          const s = defSlots.find(x => x.cid === cid);
          if (!s) continue;
          const pUk = predictUnitPos(uk, Math.min(1.2, prof.leadSec));
          const isKite = isKiller && s.role.kiter && uk.y <= 22.5;
          const ix = isKite ? (thLaneLeft ? 9.5 : 8.5) : pUk.x;
          const iy = isKite ? 21.0 : Math.max(18.0, Math.min(25.2, pUk.y + 0.5));
          execPlay(s.slot, ix, iy, false, 'P2_EMERGENCY_KILLER_INTERCEPT');
          return;
        }
      }

      // STEP 2: Backline Assassination (Valkyrie / Barbarians / Knight / MiniPEKKA / Wizard right on crossing backliner!)
      if (prof.backlineCut && crossingBackliner && !backlinerPinned) {
        for (const cid of ['valkyrie', 'barbarians', 'knight', 'mini_pekka', 'wizard']) {
          const s = defSlots.find(x => x.cid === cid);
          if (s) {
            const dy = cid === 'wizard' ? Math.min(25.5, crossingBackliner.y + 3.0) : Math.min(26.0, crossingBackliner.y + 0.5);
            execPlay(s.slot, crossingBackliner.x, dy, false, 'P2_STEP2_BACKLINE_ASSASSIN');
            return;
          }
        }
      }

      // STEP 3A: Air-Threat Lock (strictly AIR_AND_GROUND counters!)
      if (isAirDominant) {
        const airPref = ['musketeer', 'wizard', 'archers', 'flying_machine', 'skeleton_dragons', 'mega_minion', 'minions', 'bats', 'spear_goblins', 'inferno_tower', 'fire_spirit', 'electro_spirit'];
        for (const cid of airPref) {
          const s = defSlots.find(x => x.cid === cid);
          if (s) {
            const safeX = thLaneLeft ? 7.8 : 10.2;
            execPlay(s.slot, safeX, 23.2, true, 'P2_STEP3_AIR_COUNTER');
            return;
          }
        }
        return; // Wait for air counter; never feed ground melee into air!
      }

      // STEP 3B: Ground Swarm -> Splash clearers
      if (hasGroundSwarm) {
        for (const cid of ['valkyrie', 'bomber', 'wizard', 'bomb_tower', 'skeleton_dragons', 'fire_spirit']) {
          const s = defSlots.find(x => x.cid === cid);
          if (s) {
            execPlay(s.slot, predTh.x, Math.max(18.5, Math.min(25.0, predTh.y + 1.0)), true, 'P2_STEP3_SPLASH_CLEAR');
            return;
          }
        }
      }

      // STEP 3C: High-DPS Tank Shredders vs Tanks & Heavy Hitters (including Mini P.E.K.K.A!)
      if (tankUnit || urgent.hasHighDps) {
        const focus = tankUnit || th;
        const pFoc = predictUnitPos(focus, prof.leadSec);
        const shredPref = ['mini_pekka', 'barbarians', 'goblins', 'skeletons', 'valkyrie', 'knight', 'mega_minion', 'minions', 'bats', 'electro_spirit', 'fire_spirit', 'musketeer', 'wizard', 'archers', 'flying_machine', 'inferno_tower', 'cannon', 'goblin_cage', 'tombstone'];
        for (const cid of shredPref) {
          const s = defSlots.find(x => x.cid === cid);
          if (!s) continue;
          if (prof.backlineCut && s.role.swarm && !s.role.flying && nearbySplash) continue;
          if (s.cid === 'inferno_tower' && focus.maxHp < 1400) continue;
          const isKite = prof.backlineCut && s.role.kiter && focus.targetFilter !== 'BUILDINGS_ONLY' && focus.range <= 2.0 && focus.y >= 16.0 && focus.y <= 22.5;
          const dx = isKite ? (thLaneLeft ? 10.0 : 8.0) : pFoc.x;
          const dy = isKite ? 21.0 : Math.max(18.5, Math.min(24.8, pFoc.y));
          execPlay(s.slot, dx, dy, !s.role.shredder && !isKite, isKite ? 'P2_STEP3_KITE_HEAVY' : 'P2_STEP3_SHRED_HEAVY');
          return;
        }
      }

      // STEP 3D: General Ground Defense
      const defPref = ['valkyrie', 'knight', 'mini_pekka', 'barbarians', 'bomber', 'musketeer', 'wizard', 'mega_minion', 'flying_machine', 'archers', 'goblins', 'skeletons', 'bats', 'minions', 'spear_goblins', 'fire_spirit', 'electro_spirit'];
      for (const cid of defPref) {
        const s = defSlots.find(x => x.cid === cid);
        if (!s) continue;
        if (prof.backlineCut && s.role.swarm && !s.role.flying && nearbySplash) continue;
        const dx = thLaneLeft ? Math.min(8.5, predTh.x + 1.0) : Math.max(9.5, predTh.x - 1.0);
        execPlay(s.slot, dx, Math.max(18.5, Math.min(25.0, predTh.y + 1.5)), true, 'P2_STEP3_DEFEND');
        return;
      }

      return; // STRICT DEFENSE LOCKOUT!
    }

    // Protect Offensive Mortar Blind Spot
    const offMortar = redBuildings.find(b => b.cardId === 'mortar' && b.y <= 19.5);
    if (offMortar) {
      const mortarThreat = blueUnits.find(u => u.movementLayer !== 'AIR' && Math.hypot(u.x - offMortar.x, u.y - offMortar.y) <= 5.2);
      if (mortarThreat) {
        const prot = affordable.find(s => !FORBIDDEN_IN_DEFENSE.has(s.cid) && (s.role.meleeTank || s.role.kiter || s.role.flying));
        if (prot) { execPlay(prot.slot, offMortar.x, 17.5, false, 'P2_PROTECT_MORTAR'); return; }
      }
    }

    // =========================================================================
    // PRIORITY 3: COUNTER-PUSH (TURN SURVIVING DEFENDERS INTO ATTACK!)
    // =========================================================================
    if (prof.counterPush) {
      const survivor = redUnits.find(u => u.y >= 17.0 && u.y <= 21.0 && (u.hp / u.maxHp) > 0.35 && AI_CARD_ROLES[u.cardId]?.counterCore);
      if (survivor) {
        const sLaneLeft = survivor.x < 9.0;
        const sRole = AI_CARD_ROLES[survivor.cardId] || {};
        if (sRole.rangedSupport && ai.elixir >= 4.0) {
          for (const cid of ['giant', 'minion_giant', 'hog_rider', 'battle_ram', 'knight', 'valkyrie']) {
            const s = affordable.find(x => x.cid === cid);
            if (s) {
              const cx = cid === 'hog_rider' ? (sLaneLeft ? 1.8 : 16.2) : (sLaneLeft ? 3.8 : 14.2);
              execPlay(s.slot, cx, 17.8, false, 'P3_COUNTERPUSH_FRONT_TANK');
              return;
            }
          }
        }
        if (sRole.meleeTank && ai.elixir >= 3.0) {
          for (const cid of ['musketeer', 'wizard', 'flying_machine', 'skeleton_dragons', 'bats', 'goblins', 'fire_spirit', 'electro_spirit', 'archers']) {
            const s = affordable.find(x => x.cid === cid);
            if (s) {
              execPlay(s.slot, survivor.x, Math.min(24.5, survivor.y + 2.8), true, 'P3_COUNTERPUSH_SUPPORT');
              return;
            }
          }
        }
      }
    }

    // =========================================================================
    // PRIORITY 4: PROACTIVE WIN-CON OFFENSE + SUPPORT BUDGET LOCK + ANTI-LEAK WATCHDOG
    // =========================================================================
    const leftPT = getTower('BLUE', 'PRINCESS', 'LEFT'), rightPT = getTower('BLUE', 'PRINCESS', 'RIGHT');
    const leftDown = !leftPT || !leftPT.alive;
    const rightDown = !rightPT || !rightPT.alive;
    const bestAttackLane = (!leftDown && !rightDown)
      ? (leftPT.hp <= rightPT.hp ? 'LEFT' : 'RIGHT')
      : (!leftDown ? 'LEFT' : 'RIGHT');
    const atkLeft = bestAttackLane === 'LEFT';

    // 4A. Beatdown Support Budget Lock (NO MORE ORPHAN GIANTS!)
    const marchingTank = redUnits.find(u => (u.cardId === 'giant' || u.cardId === 'minion_giant') && u.y <= 26.5 && u.y >= 10.0);
    if (marchingTank) {
      const hasEscort = redUnits.some(ru => ru.id !== marchingTank.id && AI_CARD_ROLES[ru.cardId]?.rangedSupport && Math.hypot(ru.x - marchingTank.x, ru.y - marchingTank.y) <= 5.5);
      if (!hasEscort) {
        if (marchingTank.y <= 23.0 || ai.elixir >= 5.5) {
          for (const cid of ['wizard', 'musketeer', 'archers', 'skeleton_dragons', 'flying_machine', 'mega_minion', 'bats', 'minions']) {
            const s = affordable.find(x => x.cid === cid);
            if (s) {
              if (mem.activePush) mem.activePush.hasSupport = true;
              execPlay(s.slot, marchingTank.x, Math.min(29.5, marchingTank.y + 2.8), false, 'P4_BEATDOWN_ESCORT');
              return;
            }
          }
        }
        // Hold elixir to escort the marching tank unless close to leaking!
        if (ai.elixir < 9.2) return;
      }
    }

    // Fast Win-Con Follow-up (Spirit / Bats / Goblins right behind Hog / Battle Ram)
    if (mem.activePush && mem.activePush.stage === 'FAST_FOLLOWUP' && (G.elapsed - mem.activePush.createdAt) <= 2.5) {
      const pLeft = mem.activePush.lane === 'LEFT';
      const s = affordable.find(x => x.role.fastFollow);
      if (s) {
        mem.activePush = null;
        execPlay(s.slot, pLeft ? 2.8 : 15.2, 17.5, false, 'P4_FAST_FOLLOWUP');
        return;
      }
    }

    // 4B. Post-Tower-Down Pocket Drop
    if (prof.pocketDrop && (leftDown !== rightDown) && ai.elixir >= 5.5) {
      const pocketX = leftDown ? 7.8 : 10.2;
      for (const cid of ['hog_rider', 'battle_ram', 'giant', 'valkyrie', 'musketeer']) {
        const s = affordable.find(x => x.cid === cid);
        if (s) { execPlay(s.slot, pocketX, 12.2, false, 'P4_POCKET_DROP'); return; }
      }
    }

    // 4C. Opposite-Lane Punish
    if (prof.punishOpp && mem.punishCooldown <= 0 && mem.estimatedPlayerElixir <= 4.5 && mem.lastPlayerHeavyLane && (G.elapsed - mem.lastPlayerHeavyTime) <= 6.0) {
      const oppLeft = mem.lastPlayerHeavyLane === 'RIGHT';
      for (const cid of ['hog_rider', 'battle_ram']) {
        const s = affordable.find(x => x.cid === cid);
        if (s) {
          mem.punishCooldown = 4.5;
          mem.activePush = { lane: oppLeft ? 'LEFT' : 'RIGHT', stage: 'FAST_FOLLOWUP', hasSupport: false, createdAt: G.elapsed };
          execPlay(s.slot, cid === 'hog_rider' ? (oppLeft ? 1.8 : 16.2) : (oppLeft ? 4.0 : 14.0), 17.5, false, 'P4_OPPOSITE_PUNISH');
          return;
        }
      }
    }

    // 4D. Structured Win-Con Push
    const fastThresh = G.elixirMultiplier >= 2 ? 6.0 : prof.winConElixir;
    const beatThresh = G.elixirMultiplier >= 2 ? 6.5 : Math.max(prof.winConElixir, 9.0);
    const siegeThresh = G.elixirMultiplier >= 2 ? 6.0 : 7.5;

    if (mem.pushCooldown <= 0) {
      if (ai.elixir >= fastThresh) {
        for (const cid of ['hog_rider', 'battle_ram']) {
          const s = affordable.find(x => x.cid === cid);
          if (s) {
            mem.pushCooldown = G.elixirMultiplier >= 2 ? 2.0 : 3.5;
            mem.activePush = { lane: bestAttackLane, stage: 'FAST_FOLLOWUP', hasSupport: false, createdAt: G.elapsed };
            execPlay(s.slot, cid === 'hog_rider' ? (atkLeft ? 1.8 : 16.2) : (atkLeft ? 4.0 : 14.0), 17.5, false, 'P4_WINCON_FAST');
            return;
          }
        }
      }
      if (ai.elixir >= siegeThresh && !offMortar) {
        const s = affordable.find(x => x.cid === 'mortar');
        if (s) {
          mem.pushCooldown = 4.0;
          execPlay(s.slot, atkLeft ? 4.5 : 13.5, 18.0, false, 'P4_WINCON_MORTAR');
          return;
        }
      }
      if (ai.elixir >= beatThresh) {
        for (const cid of ['giant', 'minion_giant']) {
          const s = affordable.find(x => x.cid === cid);
          if (s) {
            mem.pushCooldown = G.elixirMultiplier >= 2 ? 2.5 : 4.2;
            mem.activePush = { lane: bestAttackLane, stage: 'BEATDOWN_MARCH', hasSupport: false, createdAt: G.elapsed };
            execPlay(s.slot, atkLeft ? 6.5 : 11.5, 30.5, false, 'P4_WINCON_BEATDOWN');
            return;
          }
        }
      }
    }

    // =========================================================================
    // MANDATORY ANTI-LEAK WATCHDOG (aiElixir >= 9.4 -> MUST PLAY WITHIN 0.5s!)
    // Strictly obeys FORBIDDEN_SOLO_OFFENSE (NEVER sends Barbarians down empty lane!)
    // =========================================================================
    if (ai.elixir >= prof.zeroLeak) {
      // 1. Beatdown tank in back
      const tank = affordable.find(s => s.role.winCon === 'BEATDOWN');
      if (tank) {
        mem.activePush = { lane: bestAttackLane, stage: 'BEATDOWN_MARCH', hasSupport: false, createdAt: G.elapsed };
        execPlay(tank.slot, atkLeft ? 6.5 : 11.5, 30.5, false, 'WATCHDOG_BEATDOWN');
        return;
      }
      // 2. Fast win-con or Mortar
      const fast = affordable.find(s => s.cid === 'hog_rider' || s.cid === 'battle_ram' || (s.cid === 'mortar' && !offMortar));
      if (fast) {
        execPlay(fast.slot, fast.cid === 'hog_rider' ? (atkLeft ? 1.8 : 16.2) : (atkLeft ? 4.5 : 13.5), 17.8, false, 'WATCHDOG_FAST');
        return;
      }
      // 3. Low-cost cycle / split-lane behind King Tower (NEVER FORBIDDEN_SOLO_OFFENSE!)
      const cycle = affordable
        .filter(s => s.card.category === 'TROOP' && !FORBIDDEN_SOLO_OFFENSE.has(s.cid))
        .sort((a, b) => a.card.elixirCost - b.card.elixirCost)[0];
      if (cycle) {
        const cx = cycle.role.splittable ? 9.0 : (atkLeft ? 5.5 : 12.5);
        execPlay(cycle.slot, cx, 30.8, false, 'WATCHDOG_CYCLE');
        return;
      }
      // 4. Final fallback: chip weakest Blue Princess Tower with lowest-cost spell (NEVER stall at 10.0!)
      const cheapSpell = affordable.filter(s => s.card.category === 'SPELL').sort((a, b) => a.card.elixirCost - b.card.elixirCost)[0];
      const targetT = (atkLeft ? leftPT : rightPT) || blueTowers[0];
      if (cheapSpell && targetT) {
        execPlay(cheapSpell.slot, targetT.x, targetT.y, false, 'WATCHDOG_SPELL_CHIP');
        return;
      }
    }
  }

