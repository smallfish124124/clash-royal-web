  /* =========================================================================
   * 1. LEVEL 11 TOURNAMENT STANDARD CONFIGURATION (JSON SCHEMA)
   * ========================================================================= */
  const CONFIG = {
    gridW: 18,
    gridH: 32,
    tickRate: 20,
    tickDt: 0.05, // 50ms deterministic step
    castDelay: 1.0, // Official Phase 1 Server/Cast sync delay (1.0s)
    kingTower: {
      hp: 4824,
      damage: 109,
      hitSpeed: 1.0,
      firstHitDelay: 0.3,
      range: 7.0,
      projectileSpeed: 18.0,
      targetFilter: 'AIR_AND_GROUND',
      radius: 2.0
    },
    towerTroop: {
      cardId: 'tower_princess',
      name: '皇家塔公主',
      level: 11,
      stats: {
        hp: 3052,
        damage: 109,
        hitSpeed: 0.8,
        firstHitDelay: 0.2,
        range: 7.5,
        targetFilter: 'AIR_AND_GROUND',
        projectileSpeed: 18.0,
        radius: 1.5
      }
    },
    starterDeck: [
      {
        cardId: 'knight',
        name: '騎士',
        level: 11,
        elixirCost: 3,
        rarity: 'COMMON',
        category: 'TROOP',
        deployScope: 'OWN_TERRITORY',
        deployTime: 1.0,
        spawnCount: 1,
        formation: [[0, 0]],
        stats: {
          hp: 1766, damage: 202, hitSpeed: 1.2, firstHitDelay: 0.4,
          range: 1.2, sightRange: 5.5, moveSpeed: 1.5,
          movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
          collisionRadius: 0.5, mass: 6, knockbackImmune: false
        }
      },
      {
        cardId: 'archers',
        name: '弓箭手',
        level: 11,
        elixirCost: 3,
        rarity: 'COMMON',
        category: 'TROOP',
        deployScope: 'OWN_TERRITORY',
        deployTime: 1.0,
        spawnCount: 2,
        formation: [[-0.5, 0], [0.5, 0]],
        stats: {
          hp: 304, damage: 112, hitSpeed: 0.9, firstHitDelay: 0.3,
          range: 5.0, sightRange: 5.5, moveSpeed: 1.5,
          movementLayer: 'GROUND', targetFilter: 'AIR_AND_GROUND',
          projectileSpeed: 18.0, collisionRadius: 0.4, mass: 3, knockbackImmune: false
        }
      },
      {
        cardId: 'minions',
        name: '亡靈',
        level: 11,
        elixirCost: 3,
        rarity: 'COMMON',
        category: 'TROOP',
        deployScope: 'OWN_TERRITORY',
        deployTime: 1.0,
        spawnCount: 3,
        formation: [[0, 0.45], [-0.45, -0.35], [0.45, -0.35]],
        stats: {
          hp: 230, damage: 107, hitSpeed: 1.2, firstHitDelay: 0.4,
          range: 2.5, sightRange: 5.5, moveSpeed: 2.0,
          movementLayer: 'AIR', targetFilter: 'AIR_AND_GROUND',
          projectileSpeed: 15.0, collisionRadius: 0.4, mass: 2, knockbackImmune: false
        }
      },
      {
        cardId: 'arrows',
        name: '萬箭齊發',
        level: 11,
        elixirCost: 3,
        rarity: 'COMMON',
        category: 'SPELL',
        deployScope: 'ANYWHERE',
        stats: {
          damagePerWave: 122, crownTowerDamagePerWave: 25,
          waves: 3, waveInterval: 0.2, radius: 3.5,
          projectileSpeed: 18.0, targetFilter: 'AIR_AND_GROUND', knockbackDistance: 0.0
        }
      },
      {
        cardId: 'musketeer',
        name: '火槍手',
        level: 11,
        elixirCost: 4,
        rarity: 'RARE',
        category: 'TROOP',
        deployScope: 'OWN_TERRITORY',
        deployTime: 1.0,
        spawnCount: 1,
        formation: [[0, 0]],
        stats: {
          hp: 721, damage: 217, hitSpeed: 1.0, firstHitDelay: 0.4,
          range: 6.0, sightRange: 6.0, moveSpeed: 1.5,
          movementLayer: 'GROUND', targetFilter: 'AIR_AND_GROUND',
          projectileSpeed: 22.0, collisionRadius: 0.45, mass: 4, knockbackImmune: false
        }
      },
      {
        cardId: 'mini_pekka',
        name: '迷你皮卡',
        level: 11,
        elixirCost: 4,
        rarity: 'RARE',
        category: 'TROOP',
        deployScope: 'OWN_TERRITORY',
        deployTime: 1.0,
        spawnCount: 1,
        formation: [[0, 0]],
        stats: {
          hp: 1390, damage: 755, hitSpeed: 1.6, firstHitDelay: 0.5,
          range: 0.8, sightRange: 5.5, moveSpeed: 2.0,
          movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
          collisionRadius: 0.5, mass: 6, knockbackImmune: false
        }
      },
      {
        cardId: 'fireball',
        name: '火球',
        level: 11,
        elixirCost: 4,
        rarity: 'RARE',
        category: 'SPELL',
        deployScope: 'ANYWHERE',
        stats: {
          damage: 688, crownTowerDamage: 159, waves: 1, radius: 2.5,
          projectileSpeed: 12.0, targetFilter: 'AIR_AND_GROUND',
          knockbackDistance: 1.5, knockbackDuration: 0.25
        }
      },
      {
        cardId: 'giant',
        name: '巨人',
        level: 11,
        elixirCost: 5,
        rarity: 'RARE',
        category: 'TROOP',
        deployScope: 'OWN_TERRITORY',
        deployTime: 1.0,
        spawnCount: 1,
        formation: [[0, 0]],
        stats: {
          hp: 3968, damage: 253, hitSpeed: 1.5, firstHitDelay: 0.5,
          range: 1.2, sightRange: 7.5, moveSpeed: 1.0,
          movementLayer: 'GROUND', targetFilter: 'BUILDINGS_ONLY',
          collisionRadius: 0.75, mass: 18, knockbackImmune: true
        }
      },
      {
        cardId: 'spear_goblins',
        name: '哥布林投矛手',
        arena: 1,
        level: 11,
        elixirCost: 2,
        rarity: 'COMMON',
        category: 'TROOP',
        deployScope: 'OWN_TERRITORY',
        deployTime: 1.0,
        spawnCount: 3,
        formation: [[0, 0.45], [-0.45, -0.35], [0.45, -0.35]],
        stats: {
          hp: 133, damage: 81, hitSpeed: 1.6, firstHitDelay: 0.4,
          range: 5.0, sightRange: 5.5, moveSpeed: 2.5,
          movementLayer: 'GROUND', targetFilter: 'AIR_AND_GROUND',
          projectileSpeed: 18.0, collisionRadius: 0.35, mass: 2, knockbackImmune: false
        }
      },
      {
        cardId: 'goblins',
        name: '哥布林',
        arena: 1,
        level: 11,
        elixirCost: 2,
        rarity: 'COMMON',
        category: 'TROOP',
        deployScope: 'OWN_TERRITORY',
        deployTime: 1.0,
        spawnCount: 4,
        formation: [[-0.4, 0.4], [0.4, 0.4], [-0.4, -0.4], [0.4, -0.4]],
        stats: {
          hp: 202, damage: 125, hitSpeed: 1.1, firstHitDelay: 0.4,
          range: 0.8, sightRange: 5.5, moveSpeed: 2.5,
          movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
          collisionRadius: 0.35, mass: 2, knockbackImmune: false
        }
      },
      {
        cardId: 'goblin_cage',
        name: '哥布林牢籠',
        arena: 1,
        level: 11,
        elixirCost: 4,
        rarity: 'RARE',
        category: 'BUILDING',
        deployScope: 'OWN_TERRITORY',
        deployTime: 1.0,
        footprint: [3, 3],
        stats: {
          hp: 780, lifetime: 20.0, range: 0, targetFilter: 'NONE',
          radius: 1.35,
          deathSpawn: {
            unitId: 'goblin_brawler',
            name: '硬漢哥布林',
            count: 1,
            stats: {
              hp: 1121, damage: 337, hitSpeed: 1.1, firstHitDelay: 0.4,
              range: 0.8, sightRange: 5.5, moveSpeed: 2.0,
              movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
              collisionRadius: 0.5, mass: 6, knockbackImmune: false
            }
          }
        }
      },
      {
        cardId: 'goblin_hut',
        name: '哥布林小屋',
        arena: 1,
        level: 11,
        elixirCost: 4,
        rarity: 'RARE',
        category: 'BUILDING',
        deployScope: 'OWN_TERRITORY',
        deployTime: 1.0,
        footprint: [3, 3],
        stats: {
          hp: 1180, lifetime: 30.0,
          triggerRange: 6.0, triggerTargetFilter: 'AIR_AND_GROUND',
          spawnSpeed: 2.2, firstSpawnDelay: 0.5,
          radius: 1.35,
          spawnUnitId: 'spear_goblins',
          deathSpawn: { unitId: 'spear_goblins', count: 1 }
        }
      },
      /* === ARENA 2: BONE PIT (4 CARDS) === */
      {
        cardId: 'bomber', name: '炸彈兵', arena: 2, level: 11, elixirCost: 2, rarity: 'COMMON',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 304, damage: 212, hitSpeed: 1.8, firstHitDelay: 0.4, range: 4.5, sightRange: 5.5,
          moveSpeed: 1.5, movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
          projectileSpeed: 13.0, splashRadius: 1.5, collisionRadius: 0.4, mass: 3, knockbackImmune: false
        }
      },
      {
        cardId: 'skeletons', name: '骷髏兵', arena: 2, level: 11, elixirCost: 1, rarity: 'COMMON',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 3,
        formation: [[0, 0.4], [-0.4, -0.35], [0.4, -0.35]],
        stats: {
          hp: 81, damage: 81, hitSpeed: 1.1, firstHitDelay: 0.3, range: 0.8, sightRange: 5.5,
          moveSpeed: 2.0, movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
          collisionRadius: 0.3, mass: 1, knockbackImmune: false
        }
      },
      {
        cardId: 'tombstone', name: '骷髏墓碑', arena: 2, level: 11, elixirCost: 3, rarity: 'RARE',
        category: 'BUILDING', deployScope: 'OWN_TERRITORY', deployTime: 1.0, footprint: [3, 3],
        stats: {
          hp: 529, lifetime: 30.0, radius: 1.35, targetFilter: 'NONE',
          spawnSpeed: 4.0, firstSpawnDelay: 1.0, spawnCountPerWave: 2, spawnUnitId: 'skeletons',
          deathSpawn: { unitId: 'skeletons', count: 4 }
        }
      },
      {
        cardId: 'valkyrie', name: '瓦基麗武神', arena: 2, level: 11, elixirCost: 4, rarity: 'RARE',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 1907, damage: 266, hitSpeed: 1.5, firstHitDelay: 0.3, range: 1.2, sightRange: 5.5,
          moveSpeed: 1.5, movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
          whirlwindRadius: 2.4, collisionRadius: 0.55, mass: 8, knockbackImmune: false
        }
      },
      /* === ARENA 3: BARBARIAN BOWL (4 CARDS) === */
      {
        cardId: 'cannon', name: '加農炮', arena: 3, level: 11, elixirCost: 3, rarity: 'COMMON',
        category: 'BUILDING', deployScope: 'OWN_TERRITORY', deployTime: 1.0, footprint: [3, 3],
        stats: {
          hp: 824, lifetime: 30.0, radius: 1.35, damage: 202, hitSpeed: 1.0, firstHitDelay: 0.3,
          range: 5.5, targetFilter: 'GROUND_ONLY', projectileSpeed: 20.0
        }
      },
      {
        cardId: 'barbarians', name: '野蠻人', arena: 3, level: 11, elixirCost: 5, rarity: 'COMMON',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 5,
        formation: [[0, 0.55], [-0.55, 0.1], [0.55, 0.1], [-0.35, -0.5], [0.35, -0.5]],
        stats: {
          hp: 716, damage: 192, hitSpeed: 1.4, firstHitDelay: 0.4, range: 0.8, sightRange: 5.5,
          moveSpeed: 1.5, movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
          collisionRadius: 0.45, mass: 5, knockbackImmune: false
        }
      },
      {
        cardId: 'mega_minion', name: '重甲亡靈', arena: 3, level: 11, elixirCost: 3, rarity: 'RARE',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 837, damage: 312, hitSpeed: 1.5, firstHitDelay: 0.4, range: 1.6, sightRange: 5.5,
          moveSpeed: 1.5, movementLayer: 'AIR', targetFilter: 'AIR_AND_GROUND',
          collisionRadius: 0.5, mass: 5, knockbackImmune: false
        }
      },
      {
        cardId: 'battle_ram', name: '野蠻人攻城槌', arena: 3, level: 11, elixirCost: 4, rarity: 'RARE',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 967, damage: 286, chargeDamage: 573, hitSpeed: 1.0, firstHitDelay: 0.2, range: 0.8, sightRange: 7.5,
          moveSpeed: 1.5, chargeSpeed: 2.5, chargeDistNeeded: 3.0,
          movementLayer: 'GROUND', targetFilter: 'BUILDINGS_ONLY',
          collisionRadius: 0.6, mass: 8, knockbackImmune: false,
          deathSpawn: { unitId: 'barbarians', count: 2 }
        }
      },
      /* === ARENA 4: SPELL VALLEY (6 CARDS) === */
      {
        cardId: 'fire_spirit', name: '烈焰精靈', arena: 4, level: 11, elixirCost: 1, rarity: 'COMMON',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 215, damage: 215, hitSpeed: 1.0, firstHitDelay: 0.1, range: 2.5, sightRange: 5.5,
          moveSpeed: 2.5, movementLayer: 'GROUND', targetFilter: 'AIR_AND_GROUND',
          suicideLeap: true, splashRadius: 2.3, collisionRadius: 0.35, mass: 2, knockbackImmune: false
        }
      },
      {
        cardId: 'bomb_tower', name: '炸彈塔', arena: 4, level: 11, elixirCost: 4, rarity: 'RARE',
        category: 'BUILDING', deployScope: 'OWN_TERRITORY', deployTime: 1.0, footprint: [3, 3],
        stats: {
          hp: 1356, lifetime: 30.0, radius: 1.35, damage: 222, hitSpeed: 1.8, firstHitDelay: 0.4,
          range: 6.0, targetFilter: 'GROUND_ONLY', projectileSpeed: 13.0, splashRadius: 1.5,
          deathBombDamage: 222, deathBombDelay: 3.0, deathBombRadius: 3.0
        }
      },
      {
        cardId: 'inferno_tower', name: '地獄之塔', arena: 4, level: 11, elixirCost: 5, rarity: 'RARE',
        category: 'BUILDING', deployScope: 'OWN_TERRITORY', deployTime: 1.0, footprint: [3, 3],
        stats: {
          hp: 1748, lifetime: 30.0, radius: 1.35,
          damage: 43, midDamage: 160, maxDamage: 847, hitSpeed: 0.4, firstHitDelay: 0.4,
          range: 6.0, targetFilter: 'AIR_AND_GROUND', infernoBeam: true
        }
      },
      {
        cardId: 'wizard', name: '法師', arena: 4, level: 11, elixirCost: 5, rarity: 'RARE',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 755, damage: 304, hitSpeed: 1.4, firstHitDelay: 0.4, range: 5.5, sightRange: 5.5,
          moveSpeed: 1.5, movementLayer: 'GROUND', targetFilter: 'AIR_AND_GROUND',
          projectileSpeed: 16.0, splashRadius: 1.5, collisionRadius: 0.45, mass: 4, knockbackImmune: false
        }
      },
      {
        cardId: 'electro_spirit', name: '閃電精靈', arena: 4, level: 11, elixirCost: 1, rarity: 'COMMON',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 215, damage: 99, hitSpeed: 1.0, firstHitDelay: 0.1, range: 2.5, sightRange: 5.5,
          moveSpeed: 2.5, movementLayer: 'GROUND', targetFilter: 'AIR_AND_GROUND',
          suicideLeap: true, chainMax: 9, chainRange: 4.0, stunDuration: 0.5,
          collisionRadius: 0.35, mass: 2, knockbackImmune: false
        }
      },
      {
        cardId: 'skeleton_dragons', name: '骷髏飛龍', arena: 4, level: 11, elixirCost: 4, rarity: 'COMMON',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 2,
        formation: [[-0.6, 0], [0.6, 0]],
        stats: {
          hp: 560, damage: 151, hitSpeed: 2.0, firstHitDelay: 0.4, range: 3.5, sightRange: 5.5,
          moveSpeed: 2.0, movementLayer: 'AIR', targetFilter: 'AIR_AND_GROUND',
          projectileSpeed: 15.0, splashRadius: 1.2, collisionRadius: 0.45, mass: 3, knockbackImmune: false
        }
      },
      /* === ARENA 5: BUILDER'S WORKSHOP (7 CARDS) === */
      {
        cardId: 'zap', name: '電擊法術', arena: 5, level: 11, elixirCost: 2, rarity: 'COMMON',
        category: 'SPELL', deployScope: 'ANYWHERE',
        stats: {
          damage: 192, crownTowerDamage: 48, waves: 1, radius: 2.5, instant: true,
          stunDuration: 0.5, targetFilter: 'AIR_AND_GROUND', knockbackDistance: 0.0
        }
      },
      {
        cardId: 'mortar', name: '迫擊炮', arena: 5, level: 11, elixirCost: 4, rarity: 'COMMON',
        category: 'BUILDING', deployScope: 'OWN_TERRITORY', deployTime: 3.5, footprint: [3, 3],
        stats: {
          hp: 1369, lifetime: 30.0, radius: 1.35, damage: 266, hitSpeed: 4.7, firstHitDelay: 0.5,
          range: 11.5, minRange: 3.5, targetFilter: 'GROUND_ONLY', projectileSpeed: 9.5, splashRadius: 2.0
        }
      },
      {
        cardId: 'bats', name: '蝙蝠', arena: 5, level: 11, elixirCost: 2, rarity: 'COMMON',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 5,
        formation: [[0, 0.5], [-0.55, 0.1], [0.55, 0.1], [-0.35, -0.45], [0.35, -0.45]],
        stats: {
          hp: 81, damage: 81, hitSpeed: 1.2, firstHitDelay: 0.3, range: 1.2, sightRange: 5.5,
          moveSpeed: 2.5, movementLayer: 'AIR', targetFilter: 'AIR_AND_GROUND',
          collisionRadius: 0.3, mass: 1, knockbackImmune: false
        }
      },
      {
        cardId: 'rocket', name: '火箭', arena: 5, level: 11, elixirCost: 6, rarity: 'RARE',
        category: 'SPELL', deployScope: 'ANYWHERE',
        stats: {
          damage: 1484, crownTowerDamage: 342, waves: 1, radius: 2.0,
          projectileSpeed: 7.5, targetFilter: 'AIR_AND_GROUND',
          knockbackDistance: 1.8, knockbackDuration: 0.28
        }
      },
      {
        cardId: 'minion_giant', name: '亡靈巨人', arena: 5, level: 11, elixirCost: 4, rarity: 'RARE',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 1817, damage: 153, hitSpeed: 1.7, firstHitDelay: 0.5, range: 4.0, sightRange: 7.5,
          moveSpeed: 1.5, movementLayer: 'AIR', targetFilter: 'BUILDINGS_ONLY',
          projectileSpeed: 14.0, collisionRadius: 0.72, mass: 16, knockbackImmune: true
        }
      },
      {
        cardId: 'flying_machine', name: '飛行器', arena: 5, level: 11, elixirCost: 4, rarity: 'RARE',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 614, damage: 179, hitSpeed: 1.1, firstHitDelay: 0.4, range: 6.0, sightRange: 6.0,
          moveSpeed: 2.0, movementLayer: 'AIR', targetFilter: 'AIR_AND_GROUND',
          projectileSpeed: 20.0, collisionRadius: 0.48, mass: 4, knockbackImmune: false
        }
      },
      {
        cardId: 'hog_rider', name: '野豬騎士', arena: 5, level: 11, elixirCost: 4, rarity: 'RARE',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 1697, damage: 317, hitSpeed: 1.6, firstHitDelay: 0.4, range: 0.8, sightRange: 7.5,
          moveSpeed: 2.5, movementLayer: 'RIVER_JUMP', targetFilter: 'BUILDINGS_ONLY',
          collisionRadius: 0.55, mass: 9, knockbackImmune: false
        }
      },
      /* === ARENA 6: P.E.K.K.A'S PLAYHOUSE (1600 TROPHIES — 6 CARDS) === */
      {
        cardId: 'goblin_barrel', name: '哥布林飛桶', arena: 6, level: 11, elixirCost: 3, rarity: 'EPIC',
        category: 'SPELL', deployScope: 'ANYWHERE',
        stats: {
          damage: 0, crownTowerDamage: 0, waves: 1, radius: 1.5,
          projectileSpeed: 12.0, targetFilter: 'GROUND_ONLY', knockbackDistance: 0.0,
          spawnUnitId: 'goblins', spawnCount: 3, spawnDeployTime: 0.15,
          spawnFormation: [[0, 0.95], [-0.85, -0.55], [0.85, -0.55]]
        }
      },
      {
        cardId: 'guards', name: '骷髏守衛', arena: 6, level: 11, elixirCost: 3, rarity: 'EPIC',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 3,
        formation: [[0, 0.48], [-0.52, -0.36], [0.52, -0.36]],
        stats: {
          hp: 81, shieldHp: 256, damage: 119, hitSpeed: 1.0, firstHitDelay: 0.4,
          range: 1.6, sightRange: 5.5, moveSpeed: 2.0,
          movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
          collisionRadius: 0.38, mass: 3, knockbackImmune: false
        }
      },
      {
        cardId: 'baby_dragon', name: '飛龍寶寶', arena: 6, level: 11, elixirCost: 4, rarity: 'EPIC',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 1152, damage: 160, hitSpeed: 1.5, firstHitDelay: 0.3,
          range: 3.5, sightRange: 5.5, moveSpeed: 2.0,
          movementLayer: 'AIR', targetFilter: 'AIR_AND_GROUND',
          projectileSpeed: 15.0, splashRadius: 1.5, collisionRadius: 0.52, mass: 5, knockbackImmune: false
        }
      },
      {
        cardId: 'skeleton_army', name: '骷髏軍團', arena: 6, level: 11, elixirCost: 3, rarity: 'EPIC',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 15,
        formation: [
          [0, 0],
          [0, 0.52], [-0.48, 0.24], [0.48, 0.24], [-0.42, -0.36], [0.42, -0.36],
          [0, 1.02], [-0.88, 0.56], [0.88, 0.56], [-1.02, -0.05], [1.02, -0.05],
          [-0.78, -0.68], [0.78, -0.68], [-0.28, -0.95], [0.28, -0.95]
        ],
        stats: {
          hp: 81, damage: 81, hitSpeed: 1.1, firstHitDelay: 0.3,
          range: 0.8, sightRange: 5.5, moveSpeed: 2.0,
          movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
          collisionRadius: 0.28, mass: 1, knockbackImmune: false
        }
      },
      {
        cardId: 'witch', name: '女巫', arena: 6, level: 11, elixirCost: 5, rarity: 'EPIC',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 838, damage: 134, hitSpeed: 1.1, firstHitDelay: 0.4,
          range: 5.5, sightRange: 5.5, moveSpeed: 1.5,
          movementLayer: 'GROUND', targetFilter: 'AIR_AND_GROUND',
          projectileSpeed: 16.0, splashRadius: 1.0, collisionRadius: 0.45, mass: 4, knockbackImmune: false,
          summonUnitId: 'skeletons', summonCount: 4, summonInterval: 7.0, firstSummonDelay: 1.0
        }
      },
      {
        cardId: 'pekka', name: '皮卡超人', arena: 6, level: 11, elixirCost: 7, rarity: 'EPIC',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 3760, damage: 816, hitSpeed: 1.8, firstHitDelay: 0.5,
          range: 1.2, sightRange: 5.5, moveSpeed: 1.0,
          movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
          collisionRadius: 0.72, mass: 20, knockbackImmune: true
        }
      },
      /* === ARENA 7: ROYAL ARENA (2000 TROPHIES — 7 CARDS) === */
      {
        cardId: 'royal_recruits', name: '皇家衛隊', arena: 7, level: 11, elixirCost: 7, rarity: 'COMMON',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 6,
        formation: [[-6.2, 0], [-3.7, 0], [-1.2, 0], [1.2, 0], [3.7, 0], [6.2, 0]],
        stats: {
          hp: 547, shieldHp: 240, damage: 133, hitSpeed: 1.3, firstHitDelay: 0.4,
          range: 1.6, sightRange: 5.5, moveSpeed: 1.5,
          movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
          collisionRadius: 0.42, mass: 5, knockbackImmune: false
        }
      },
      {
        cardId: 'royal_giant', name: '皇家巨人', arena: 7, level: 11, elixirCost: 6, rarity: 'COMMON',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 3164, damage: 307, hitSpeed: 1.7, firstHitDelay: 0.6,
          range: 5.0, sightRange: 7.5, moveSpeed: 1.0,
          movementLayer: 'GROUND', targetFilter: 'BUILDINGS_ONLY',
          projectileSpeed: 18.0, collisionRadius: 0.72, mass: 18, knockbackImmune: true
        }
      },
      {
        cardId: 'royal_hogs', name: '皇家野豬', arena: 7, level: 11, elixirCost: 5, rarity: 'RARE',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 4,
        formation: [[-1.35, 0], [-0.45, 0], [0.45, 0], [1.35, 0]],
        stats: {
          hp: 837, damage: 76, hitSpeed: 1.2, firstHitDelay: 0.3,
          range: 0.8, sightRange: 7.5, moveSpeed: 2.5,
          movementLayer: 'RIVER_JUMP', targetFilter: 'BUILDINGS_ONLY',
          collisionRadius: 0.42, mass: 4, knockbackImmune: false
        }
      },
      {
        cardId: 'three_musketeers', name: '三個火槍手', arena: 7, level: 11, elixirCost: 9, rarity: 'RARE',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 3,
        formation: [[0, 0.55], [-0.85, -0.45], [0.85, -0.45]],
        stats: {
          hp: 721, damage: 217, hitSpeed: 1.0, firstHitDelay: 0.4,
          range: 6.0, sightRange: 6.0, moveSpeed: 1.5,
          movementLayer: 'GROUND', targetFilter: 'AIR_AND_GROUND',
          projectileSpeed: 22.0, collisionRadius: 0.45, mass: 4, knockbackImmune: false
        }
      },
      {
        cardId: 'dark_prince', name: '黑暗王子', arena: 7, level: 11, elixirCost: 4, rarity: 'EPIC',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 1200, shieldHp: 240, damage: 248, chargeDamage: 496, hitSpeed: 1.3, firstHitDelay: 0.4,
          range: 1.2, sightRange: 5.5, moveSpeed: 1.5, chargeSpeed: 2.5, chargeDistNeeded: 3.0,
          meleeSplashRadius: 1.5,
          movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
          collisionRadius: 0.55, mass: 9, knockbackImmune: false
        }
      },
      {
        cardId: 'prince', name: '王子', arena: 7, level: 11, elixirCost: 5, rarity: 'EPIC',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 1920, damage: 392, chargeDamage: 784, hitSpeed: 1.4, firstHitDelay: 0.4,
          range: 1.6, sightRange: 5.5, moveSpeed: 1.5, chargeSpeed: 2.5, chargeDistNeeded: 3.0,
          movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
          collisionRadius: 0.55, mass: 10, knockbackImmune: false
        }
      },
      {
        cardId: 'balloon', name: '氣球兵', arena: 7, level: 11, elixirCost: 5, rarity: 'EPIC',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        stats: {
          hp: 1680, damage: 640, hitSpeed: 2.0, firstHitDelay: 0.2,
          range: 0.8, sightRange: 7.5, moveSpeed: 1.5,
          movementLayer: 'AIR', targetFilter: 'BUILDINGS_ONLY',
          collisionRadius: 0.62, mass: 10, knockbackImmune: false,
          deathBombDamage: 240, deathBombDelay: 3.0, deathBombRadius: 3.0
        }
      },
      /* === LEGENDARY CARDS (UNLOCKED VIA MARKET / LEGENDARY STORE) === */
      {
        cardId: 'mega_knight', name: '超級騎士', arena: 7, level: 11, elixirCost: 7, rarity: 'LEGENDARY',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        lockedByDefault: true,
        stats: {
          hp: 3993, damage: 268, hitSpeed: 1.7, firstHitDelay: 0.5,
          range: 1.2, sightRange: 6.0, moveSpeed: 1.5,
          movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
          collisionRadius: 0.68, mass: 18, knockbackImmune: true,
          spawnDamage: 430, spawnRadius: 2.5, spawnKnockback: 1.5,
          jumpDamage: 537, jumpRadius: 2.5, jumpMinRange: 3.5, jumpMaxRange: 5.0,
          jumpChargeTime: 0.8, jumpDuration: 0.5, meleeSplashRadius: 1.3
        }
      },
      {
        cardId: 'mega_pekka', name: '極巨皮卡', arena: 7, level: 11, elixirCost: 9, rarity: 'LEGENDARY',
        category: 'TROOP', deployScope: 'OWN_TERRITORY', deployTime: 1.0, spawnCount: 1, formation: [[0, 0]],
        lockedByDefault: true,
        stats: {
          hp: 5800, damage: 1320, hitSpeed: 2.0, firstHitDelay: 0.5,
          range: 1.2, sightRange: 5.5, moveSpeed: 0.85,
          movementLayer: 'GROUND', targetFilter: 'GROUND_ONLY',
          collisionRadius: 0.78, mass: 24, knockbackImmune: true,
          deathBombDamage: 1100, deathBombCrownDamage: 550,
          deathBombDelay: 1.5, deathBombRadius: 3.0, deathBombAirAndGround: true
        }
      }
    ]
  };

  const CARD_MAP = Object.fromEntries(CONFIG.starterDeck.map(c => [c.cardId, c]));

  /* =========================================================================
   * 2. MATH & EASING HELPERS
   * ========================================================================= */
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpAngle(a, b, t) {
    let diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    return a + diff * t;
  }
  function easeOutQuad(t) { return 1 - (1 - t) * (1 - t); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  // 3-phase melee swing curve: windup -> fast strike -> cushioned recovery
  function evalMeleeSwing(progress) {
    if (progress <= 0 || progress >= 1) return 0;
    if (progress < 0.28) {
      // Wind-up back
      return -0.55 * easeOutQuad(progress / 0.28);
    } else if (progress < 0.54) {
      // Fast slash forward
      const p = (progress - 0.28) / 0.26;
      return lerp(-0.55, 1.25, easeOutCubic(p));
    } else {
      // Cushioned return
      const p = (progress - 0.54) / 0.46;
      return lerp(1.25, 0, easeOutQuad(p));
    }
  }

