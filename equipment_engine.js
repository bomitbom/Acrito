/* Complete PoE-Style Equipment, Affix & Forging System mapped to POELIKE equipment.json sprite sheets */
(function (global) {
  'use strict';

  const BAG_CAPACITY = 100;

  const SLOTS = ['helmet', 'armor', 'gloves', 'boots', 'belt', 'accessory', 'weapon'];
  const SLOT_LABELS = {
    helmet: '頭盔',
    armor: '護甲',
    gloves: '手套',
    boots: '靴子',
    belt: '腰帶',
    accessory: '飾品',
    weapon: '武器'
  };

  const RARITY_CONFIG = {
    normal:    { key: 'normal',    name: '普通', color: '#EAEAEA', minAffix: 0, maxAffix: 0, maxP: 0, maxS: 0, weight: 550, sellMult: 8,   craftable: true },
    magic:     { key: 'magic',     name: '魔法', color: '#6699FF', minAffix: 1, maxAffix: 2, maxP: 1, maxS: 1, weight: 300, sellMult: 18,  craftable: true },
    rare:      { key: 'rare',      name: '稀有', color: '#F0C446', minAffix: 3, maxAffix: 6, maxP: 3, maxS: 3, weight: 125, sellMult: 42,  craftable: true },
    legendary: { key: 'legendary', name: '傳奇', color: '#D97724', minAffix: 4, maxAffix: 5, maxP: 3, maxS: 3, weight: 8,   sellMult: 150, craftable: false },
    mythic:    { key: 'mythic',    name: '神話', color: '#D866FF', minAffix: 5, maxAffix: 6, maxP: 3, maxS: 3, weight: 0,   sellMult: 450, craftable: false }
  };

  /* 32+ Base items mapped to real 4x4 sprite cells (sheet, row, col) */
  const BASE_ITEMS = [
    // Helmets (heads)
    { id: 'iron_helm',         name: '鐵製頭盔', slot: 'helmet', reqLevel: 1,  sheet: 'heads', row: 0, col: 0, baseStats: { armor: 28 } },
    { id: 'leather_hood',      name: '狩獵皮帽', slot: 'helmet', reqLevel: 5,  sheet: 'heads', row: 1, col: 3, baseStats: { evasion: 34 } },
    { id: 'rune_circlet',      name: '符文星環', slot: 'helmet', reqLevel: 12, sheet: 'heads', row: 2, col: 0, baseStats: { energyShield: 26 } },
    { id: 'darksteel_barbute', name: '黑鋼戰盔', slot: 'helmet', reqLevel: 24, sheet: 'heads', row: 0, col: 2, baseStats: { armor: 82 } },
    // Armors (armors)
    { id: 'scout_leather',        name: '斥候皮甲', slot: 'armor', reqLevel: 1,  sheet: 'armors', row: 1, col: 0, baseStats: { armor: 14, evasion: 38 } },
    { id: 'linen_robe',           name: '亞麻法袍', slot: 'armor', reqLevel: 1,  sheet: 'armors', row: 0, col: 0, baseStats: { armor: 10, energyShield: 32 } },
    { id: 'chainmail',            name: '鎖子戰甲', slot: 'armor', reqLevel: 1,  sheet: 'armors', row: 1, col: 2, baseStats: { armor: 38, evasion: 22 } },
    { id: 'weathered_brigandine', name: '歷戰鱗甲', slot: 'armor', reqLevel: 8,  sheet: 'armors', row: 1, col: 3, baseStats: { evasion: 72 } },
    { id: 'bronze_plate',         name: '青銅重鎧', slot: 'armor', reqLevel: 18, sheet: 'armors', row: 2, col: 3, baseStats: { armor: 135 } },
    { id: 'astral_vestment',      name: '星界法衣', slot: 'armor', reqLevel: 25, sheet: 'armors', row: 3, col: 1, baseStats: { energyShield: 96 } },
    // Gloves (gloves)
    { id: 'wrapped_gloves', name: '裹布手套', slot: 'gloves', reqLevel: 1,  sheet: 'gloves', row: 0, col: 1, baseStats: { evasion: 16 } },
    { id: 'iron_gauntlets', name: '鐵甲護手', slot: 'gloves', reqLevel: 10, sheet: 'gloves', row: 1, col: 2, baseStats: { armor: 42 } },
    { id: 'silk_gloves',    name: '秘銀絲手', slot: 'gloves', reqLevel: 20, sheet: 'gloves', row: 1, col: 3, baseStats: { energyShield: 32 } },
    // Boots (shoes)
    { id: 'traveler_boots',  name: '旅人長靴', slot: 'boots', reqLevel: 1,  sheet: 'shoes', row: 0, col: 0, baseStats: { evasion: 20 } },
    { id: 'steel_greaves',   name: '精鋼脛甲', slot: 'boots', reqLevel: 12, sheet: 'shoes', row: 0, col: 2, baseStats: { armor: 52 } },
    { id: 'arcane_slippers', name: '奧術尖靴', slot: 'boots', reqLevel: 22, sheet: 'shoes', row: 1, col: 3, baseStats: { energyShield: 36 } },
    // Belts
    { id: 'leather_belt', name: '熟皮腰帶', slot: 'belt', reqLevel: 1,  sheet: 'rings', row: 0, col: 0, baseStats: { maxHp: 18 } },
    { id: 'heavy_belt',   name: '重扣戰帶', slot: 'belt', reqLevel: 10, sheet: 'rings', row: 0, col: 1, baseStats: { strength: 12, maxHp: 24 } },
    { id: 'bronze_sash',  name: '青銅秘帶', slot: 'belt', reqLevel: 20, sheet: 'rings', row: 3, col: 0, baseStats: { energyShield: 28, maxMp: 22 } },
    // Accessories (rings)
    { id: 'iron_ring',       name: '銀鑄指環', slot: 'accessory', reqLevel: 1,  sheet: 'rings', row: 0, col: 2, baseStats: { physicalDamageFlat: 3 } },
    { id: 'coral_ring',      name: '赤晶指環', slot: 'accessory', reqLevel: 8,  sheet: 'rings', row: 1, col: 0, baseStats: { maxHp: 28 } },
    { id: 'sapphire_amulet', name: '藍寶魔戒', slot: 'accessory', reqLevel: 12, sheet: 'rings', row: 1, col: 1, baseStats: { maxMp: 26, coldResist: 15 } },
    { id: 'onyx_amulet',     name: '紫寶秘戒', slot: 'accessory', reqLevel: 22, sheet: 'rings', row: 1, col: 3, baseStats: { strength: 10, dexterity: 10, intelligence: 10 } },
    // Weapons (swordsman_weapons & mage_weapons)
    { id: 'broadsword',       name: '銀鋼長劍', slot: 'weapon', weaponType: 'sword',      reqLevel: 1,  sheet: 'swordsman_weapons', row: 0, col: 0, baseStats: { minDamage: 12, maxDamage: 22, attackSpeed: 1.35, critChance: 5 } },
    { id: 'executioner_axe',  name: '黑鋼重劍', slot: 'weapon', weaponType: 'greatsword', reqLevel: 10, sheet: 'swordsman_weapons', row: 0, col: 2, baseStats: { minDamage: 28, maxDamage: 52, attackSpeed: 1.05, critChance: 5 } },
    { id: 'shadow_dagger',    name: '暗影細劍', slot: 'weapon', weaponType: 'sword',      reqLevel: 14, sheet: 'swordsman_weapons', row: 2, col: 2, baseStats: { minDamage: 16, maxDamage: 30, attackSpeed: 1.55, critChance: 7.5 } },
    { id: 'frost_blade',      name: '寒冰紋劍', slot: 'weapon', weaponType: 'sword',      reqLevel: 18, sheet: 'swordsman_weapons', row: 0, col: 3, baseStats: { minDamage: 26, maxDamage: 46, attackSpeed: 1.3, critChance: 6.5 } },
    { id: 'apprentice_staff', name: '冰晶法杖', slot: 'weapon', weaponType: 'staff',      reqLevel: 1,  sheet: 'mage_weapons', row: 0, col: 0, baseStats: { minDamage: 9, maxDamage: 16, spellDamagePct: 14, attackSpeed: 1.2, critChance: 6 } },
    { id: 'novice_staff',     name: '自然之杖', slot: 'weapon', weaponType: 'staff',      reqLevel: 1,  sheet: 'mage_weapons', row: 0, col: 2, baseStats: { minDamage: 10, maxDamage: 19, spellDamagePct: 18, attackSpeed: 1.28, critChance: 7 } },
    { id: 'amethyst_staff',   name: '暗紫晶杖', slot: 'weapon', weaponType: 'staff',      reqLevel: 10, sheet: 'mage_weapons', row: 1, col: 1, baseStats: { minDamage: 14, maxDamage: 25, spellDamagePct: 26, attackSpeed: 1.2, critChance: 6.5 } },
    { id: 'arcane_staff',     name: '藍寶石法杖', slot: 'weapon', weaponType: 'staff',    reqLevel: 18, sheet: 'mage_weapons', row: 1, col: 3, baseStats: { minDamage: 18, maxDamage: 34, spellDamagePct: 38, attackSpeed: 1.15, critChance: 7 } },
    { id: 'solar_staff',      name: '星輝法杖', slot: 'weapon', weaponType: 'staff',      reqLevel: 24, sheet: 'mage_weapons', row: 3, col: 0, baseStats: { minDamage: 22, maxDamage: 42, spellDamagePct: 50, attackSpeed: 1.2, critChance: 7.5 } },
    // Hunter Weapons: Bows & Crossbows + Tier-3 Exclusive Swords
    { id: 'hunting_bow',         name: '獵林木弓',     slot: 'weapon', weaponType: 'bow',        reqLevel: 1,  sheet: 'hunter_weapons', row: 0, col: 0, baseStats: { minDamage: 11, maxDamage: 21, attackSpeed: 1.48, critChance: 7.0 } },
    { id: 'gale_longbow',        name: '疾風長弓',     slot: 'weapon', weaponType: 'bow',        reqLevel: 5,  sheet: 'hunter_weapons', row: 0, col: 1, baseStats: { minDamage: 20, maxDamage: 38, attackSpeed: 1.56, critChance: 8.5 } },
    { id: 'tempest_recurve',     name: '蒼穹反曲弓',   slot: 'weapon', weaponType: 'bow',        reqLevel: 16, sheet: 'hunter_weapons', row: 1, col: 2, baseStats: { minDamage: 30, maxDamage: 56, attackSpeed: 1.62, critChance: 9.5 } },
    { id: 'hunter_crossbow',     name: '精鋼手弩',     slot: 'weapon', weaponType: 'crossbow',   reqLevel: 1,  sheet: 'hunter_weapons', row: 0, col: 2, baseStats: { minDamage: 14, maxDamage: 26, attackSpeed: 1.26, critChance: 7.5 } },
    { id: 'runed_crossbow',      name: '破魔符弩',     slot: 'weapon', weaponType: 'crossbow',   reqLevel: 5,  sheet: 'hunter_weapons', row: 0, col: 3, baseStats: { minDamage: 24, maxDamage: 46, attackSpeed: 1.32, critChance: 9.0 } },
    { id: 'inquisitor_arbalest', name: '審判重連弩',   slot: 'weapon', weaponType: 'crossbow',   reqLevel: 16, sheet: 'hunter_weapons', row: 1, col: 3, baseStats: { minDamage: 36, maxDamage: 68, attackSpeed: 1.36, critChance: 10.0 } },
    { id: 'white_jade_sword',    name: '白玉龍紋仙劍', slot: 'weapon', weaponType: 'sword',      reqLevel: 10, sheet: 'hunter_weapons', row: 1, col: 0, baseStats: { minDamage: 34, maxDamage: 60, spellDamagePct: 36, attackSpeed: 1.44, critChance: 9.0 } },
    { id: 'swordbreaker_blade',  name: '破劍重巨刃',   slot: 'weapon', weaponType: 'greatsword', reqLevel: 10, sheet: 'hunter_weapons', row: 1, col: 1, baseStats: { minDamage: 42, maxDamage: 78, attackSpeed: 1.18, critChance: 8.5 } }
  ];

  /* PoE-Style 4-Tier Weighted Affix Pools (T4 common -> T3 -> T2 -> T1 pinnacle rare) */
  const PREFIXES = [
    { id: 'prefix_life',         group: 'life',       name: '旺盛', stat: 'maxHp',              isPct: false, label: '最大生命', slots: ['helmet','armor','gloves','boots','belt','accessory'], tiers: [{t:'T4',name:'健壯',minIlvl:1,w:46,min:12,max:24},{t:'T3',name:'強健',minIlvl:8,w:32,min:25,max:42},{t:'T2',name:'旺盛',minIlvl:16,w:16,min:43,max:68},{t:'T1',name:'泰坦',minIlvl:24,w:6,min:69,max:105}] },
    { id: 'prefix_mana',         group: 'mana',       name: '深邃', stat: 'maxMp',              isPct: false, label: '最大魔力', slots: ['helmet','armor','accessory','weapon'],               tiers: [{t:'T4',name:'微瀾',minIlvl:1,w:46,min:10,max:20},{t:'T3',name:'清澈',minIlvl:8,w:32,min:21,max:36},{t:'T2',name:'深邃',minIlvl:16,w:16,min:37,max:56},{t:'T1',name:'蒼穹',minIlvl:24,w:6,min:57,max:85}] },
    { id: 'prefix_es_flat',      group: 'es_f',       name: '靈盾', stat: 'energyShield',       isPct: false, label: '能量護盾', slots: ['helmet','armor','gloves','boots','belt','accessory'], tiers: [{t:'T4',name:'微光',minIlvl:1,w:46,min:10,max:22},{t:'T3',name:'星幕',minIlvl:8,w:32,min:23,max:40},{t:'T2',name:'靈盾',minIlvl:16,w:16,min:41,max:65},{t:'T1',name:'天穹',minIlvl:24,w:6,min:66,max:100}] },
    { id: 'prefix_es_pct',       group: 'es_p',       name: '秘護', stat: 'esPct',              isPct: true,  label: '護盾加成', slots: ['helmet','armor','gloves','boots'],                   tiers: [{t:'T4',name:'凝光',minIlvl:1,w:46,min:12,max:24},{t:'T3',name:'秘護',minIlvl:8,w:32,min:25,max:42},{t:'T2',name:'聖壁',minIlvl:16,w:16,min:43,max:64},{t:'T1',name:'不滅',minIlvl:24,w:6,min:65,max:90}] },
    { id: 'prefix_armor_flat',   group: 'armor_f',    name: '堅固', stat: 'armor',              isPct: false, label: '護甲值',   slots: ['helmet','armor','gloves','boots'],                   tiers: [{t:'T4',name:'硬皮',minIlvl:1,w:46,min:12,max:24},{t:'T3',name:'厚實',minIlvl:8,w:32,min:25,max:45},{t:'T2',name:'堅固',minIlvl:16,w:16,min:46,max:72},{t:'T1',name:'鋼鐵',minIlvl:24,w:6,min:73,max:110}] },
    { id: 'prefix_armor_pct',    group: 'armor_p',    name: '鋼鑄', stat: 'armorPct',           isPct: true,  label: '護甲加成', slots: ['helmet','armor','gloves','boots'],                   tiers: [{t:'T4',name:'加固',minIlvl:1,w:46,min:12,max:24},{t:'T3',name:'強化',minIlvl:8,w:32,min:25,max:42},{t:'T2',name:'鋼鑄',minIlvl:16,w:16,min:43,max:64},{t:'T1',name:'不朽',minIlvl:24,w:6,min:65,max:90}] },
    { id: 'prefix_evasion_flat', group: 'evasion_f',  name: '輕靈', stat: 'evasion',            isPct: false, label: '閃避值',   slots: ['helmet','armor','gloves','boots'],                   tiers: [{t:'T4',name:'靈動',minIlvl:1,w:46,min:12,max:24},{t:'T3',name:'敏捷',minIlvl:8,w:32,min:25,max:45},{t:'T2',name:'輕靈',minIlvl:16,w:16,min:46,max:72},{t:'T1',name:'幻影',minIlvl:24,w:6,min:73,max:110}] },
    { id: 'prefix_evasion_pct',  group: 'evasion_p',  name: '踏影', stat: 'evasionPct',         isPct: true,  label: '閃避加成', slots: ['helmet','armor','gloves','boots'],                   tiers: [{t:'T4',name:'微風',minIlvl:1,w:46,min:12,max:24},{t:'T3',name:'掠影',minIlvl:8,w:32,min:25,max:42},{t:'T2',name:'踏影',minIlvl:16,w:16,min:43,max:64},{t:'T1',name:'幽影',minIlvl:24,w:6,min:65,max:90}] },
    { id: 'prefix_phys_flat',    group: 'phys_f',     name: '鋒銳', stat: 'physicalDamageFlat', isPct: false, label: '物理傷害', slots: ['weapon','gloves','accessory'],                       tiers: [{t:'T4',name:'開刃',minIlvl:1,w:46,min:2,max:5},  {t:'T3',name:'微鋒',minIlvl:8,w:32,min:6,max:11}, {t:'T2',name:'鋒銳',minIlvl:16,w:16,min:12,max:18},{t:'T1',name:'無情',minIlvl:24,w:6,min:19,max:28}] },
    { id: 'prefix_phys_pct',     group: 'phys_p',     name: '殘暴', stat: 'physicalDamagePct',  isPct: true,  label: '物理增傷', slots: ['weapon','belt'],                                     tiers: [{t:'T4',name:'沉重',minIlvl:1,w:46,min:15,max:28},{t:'T3',name:'兇狠',minIlvl:8,w:32,min:29,max:48},{t:'T2',name:'殘暴',minIlvl:16,w:16,min:49,max:72},{t:'T1',name:'暴君',minIlvl:24,w:6,min:73,max:105}] },
    { id: 'prefix_spell_pct',    group: 'spell_p',    name: '秘法', stat: 'spellDamagePct',     isPct: true,  label: '法術增傷', slots: ['weapon','helmet','accessory'],                       tiers: [{t:'T4',name:'初階',minIlvl:1,w:46,min:12,max:24},{t:'T3',name:'學徒',minIlvl:8,w:32,min:25,max:42},{t:'T2',name:'秘法',minIlvl:16,w:16,min:43,max:64},{t:'T1',name:'符文',minIlvl:24,w:6,min:65,max:90}] },
    { id: 'prefix_life_steal',   group: 'lifesteal',  name: '嗜血', stat: 'lifeSteal',          isPct: true,  label: '生命偷取', slots: ['weapon','gloves','accessory'],                       tiers: [{t:'T4',name:'飲血',minIlvl:4,w:46,min:1,max:2},  {t:'T3',name:'吸血',minIlvl:12,w:32,min:2,max:3}, {t:'T2',name:'嗜血',minIlvl:18,w:16,min:3,max:5}, {t:'T1',name:'血皇',minIlvl:24,w:6,min:5,max:7}] },
    { id: 'prefix_move_speed',   group: 'move_spd',   name: '疾風', stat: 'moveSpeedPct',       isPct: true,  label: '移動速度', slots: ['boots'],                                             tiers: [{t:'T4',name:'輕步',minIlvl:1,w:46,min:8,max:12}, {t:'T3',name:'快步',minIlvl:8,w:32,min:13,max:18},{t:'T2',name:'疾風',minIlvl:16,w:16,min:19,max:24},{t:'T1',name:'獵豹',minIlvl:24,w:6,min:25,max:32}] },
    { id: 'prefix_chaos_pct',    group: 'chaos_dmg',  name: '虛空', stat: 'chaosDamagePct',     isPct: true,  label: '混沌增傷', slots: ['weapon','gloves','accessory'],                       tiers: [{t:'T4',name:'暗影',minIlvl:1,w:46,min:6,max:11}, {t:'T3',name:'蝕魂',minIlvl:8,w:32,min:12,max:19}, {t:'T2',name:'虛空',minIlvl:16,w:16,min:20,max:29}, {t:'T1',name:'混沌主宰',minIlvl:24,w:6,min:30,max:42}] }
  ];

  const SUFFIXES = [
    { id: 'suffix_strength',      group: 'str',       name: '巨熊', stat: 'strength',       isPct: false, label: '力量',       slots: ['helmet','armor','gloves','belt','accessory','weapon'], tiers: [{t:'T4',name:'壯漢',minIlvl:1,w:46,min:6,max:11}, {t:'T3',name:'蠻牛',minIlvl:8,w:32,min:12,max:18},{t:'T2',name:'巨熊',minIlvl:16,w:16,min:19,max:28},{t:'T1',name:'巨人',minIlvl:24,w:6,min:29,max:42}] },
    { id: 'suffix_dexterity',     group: 'dex',       name: '靈貓', stat: 'dexterity',      isPct: false, label: '敏捷',       slots: ['helmet','armor','gloves','boots','accessory','weapon'],tiers: [{t:'T4',name:'巧手',minIlvl:1,w:46,min:6,max:11}, {t:'T3',name:'狐狸',minIlvl:8,w:32,min:12,max:18},{t:'T2',name:'靈貓',minIlvl:16,w:16,min:19,max:28},{t:'T1',name:'獵鷹',minIlvl:24,w:6,min:29,max:42}] },
    { id: 'suffix_intelligence',  group: 'int',       name: '賢者', stat: 'intelligence',   isPct: false, label: '智慧',       slots: ['helmet','armor','gloves','accessory','weapon'],        tiers: [{t:'T4',name:'博聞',minIlvl:1,w:46,min:6,max:11}, {t:'T3',name:'學者',minIlvl:8,w:32,min:12,max:18},{t:'T2',name:'賢者',minIlvl:16,w:16,min:19,max:28},{t:'T1',name:'先知',minIlvl:24,w:6,min:29,max:42}] },
    { id: 'suffix_fire_res',      group: 'fire_r',    name: '餘燼', stat: 'fireResist',     isPct: true,  label: '火焰抗性',   slots: SLOTS,                                                   tiers: [{t:'T4',name:'微火',minIlvl:1,w:46,min:8,max:14}, {t:'T3',name:'火星',minIlvl:8,w:32,min:15,max:23},{t:'T2',name:'餘燼',minIlvl:16,w:16,min:24,max:33},{t:'T1',name:'烈焰',minIlvl:24,w:6,min:34,max:44}] },
    { id: 'suffix_cold_res',      group: 'cold_r',    name: '霜雪', stat: 'coldResist',     isPct: true,  label: '冰霜抗性',   slots: SLOTS,                                                   tiers: [{t:'T4',name:'涼風',minIlvl:1,w:46,min:8,max:14}, {t:'T3',name:'寒霜',minIlvl:8,w:32,min:15,max:23},{t:'T2',name:'霜雪',minIlvl:16,w:16,min:24,max:33},{t:'T1',name:'極冰',minIlvl:24,w:6,min:34,max:44}] },
    { id: 'suffix_lightning_res', group: 'light_r',   name: '雷鳴', stat: 'lightningResist',isPct: true,  label: '閃電抗性',   slots: SLOTS,                                                   tiers: [{t:'T4',name:'微電',minIlvl:1,w:46,min:8,max:14}, {t:'T3',name:'靜電',minIlvl:8,w:32,min:15,max:23},{t:'T2',name:'雷鳴',minIlvl:16,w:16,min:24,max:33},{t:'T1',name:'風暴',minIlvl:24,w:6,min:34,max:44}] },
    { id: 'suffix_all_res',       group: 'all_r',     name: '虹彩', stat: 'allResist',      isPct: true,  label: '全元素抗性', slots: ['helmet','armor','belt','accessory'],                   tiers: [{t:'T4',name:'三色',minIlvl:6,w:46,min:4,max:7},  {t:'T3',name:'棱光',minIlvl:12,w:32,min:8,max:11}, {t:'T2',name:'虹彩',minIlvl:18,w:16,min:12,max:15},{t:'T1',name:'萬象',minIlvl:24,w:6,min:16,max:20}] },
    { id: 'suffix_attack_speed',  group: 'atk_spd',   name: '迅捷', stat: 'attackSpeedPct', isPct: true,  label: '攻擊速度',   slots: ['weapon','gloves','accessory'],                         tiers: [{t:'T4',name:'輕快',minIlvl:1,w:46,min:4,max:7},  {t:'T3',name:'靈巧',minIlvl:8,w:32,min:8,max:12}, {t:'T2',name:'迅捷',minIlvl:16,w:16,min:13,max:18},{t:'T1',name:'狂襲',minIlvl:24,w:6,min:19,max:25}] },
    { id: 'suffix_crit_chance',   group: 'crit',      name: '精準', stat: 'critChancePct',  isPct: true,  label: '暴擊率',     slots: ['weapon','gloves','helmet','accessory'],                tiers: [{t:'T4',name:'瞄準',minIlvl:1,w:46,min:6,max:11}, {t:'T3',name:'銳眼',minIlvl:8,w:32,min:12,max:18},{t:'T2',name:'精準',minIlvl:16,w:16,min:19,max:26},{t:'T1',name:'必殺',minIlvl:24,w:6,min:27,max:36}] },
    { id: 'suffix_crit_mult',     group: 'crit_m',    name: '毀滅', stat: 'critMult',       isPct: true,  label: '暴擊傷害',   slots: ['weapon','gloves','accessory'],                         tiers: [{t:'T4',name:'痛擊',minIlvl:4,w:46,min:10,max:18},{t:'T3',name:'穿心',minIlvl:12,w:32,min:19,max:28},{t:'T2',name:'毀滅',minIlvl:18,w:16,min:29,max:40},{t:'T1',name:'滅世',minIlvl:24,w:6,min:41,max:55}] },
    { id: 'suffix_life_regen',    group: 'regen',     name: '再生', stat: 'lifeRegen',      isPct: false, label: '每秒回血',   slots: ['armor','helmet','belt','boots'],                       tiers: [{t:'T4',name:'微癒',minIlvl:1,w:46,min:2,max:4},  {t:'T3',name:'生機',minIlvl:8,w:32,min:5,max:9},  {t:'T2',name:'再生',minIlvl:16,w:16,min:10,max:15},{t:'T1',name:'永生',minIlvl:24,w:6,min:16,max:24}] },
    { id: 'suffix_mana_regen',    group: 'mp_regen',  name: '泉湧', stat: 'manaRegen',      isPct: false, label: '每秒回魔',   slots: ['helmet','armor','accessory','weapon'],                 tiers: [{t:'T4',name:'細流',minIlvl:1,w:46,min:1,max:3},  {t:'T3',name:'涓流',minIlvl:8,w:32,min:4,max:6},  {t:'T2',name:'泉湧',minIlvl:16,w:16,min:7,max:10}, {t:'T1',name:'潮汐',minIlvl:24,w:6,min:11,max:16}] },
    { id: 'suffix_cdr',           group: 'cdr',       name: '時律', stat: 'cdr',            isPct: true,  label: '冷卻縮減',   slots: ['helmet','belt','boots','accessory'],                   tiers: [{t:'T4',name:'節奏',minIlvl:6,w:46,min:3,max:5},  {t:'T3',name:'迅念',minIlvl:12,w:32,min:6,max:8},  {t:'T2',name:'時律',minIlvl:18,w:16,min:9,max:12}, {t:'T1',name:'永動',minIlvl:24,w:6,min:13,max:16}] },
    { id: 'suffix_item_rarity',   group: 'iir',       name: '貪婪', stat: 'itemRarityPct',  isPct: true,  label: '物品稀有度', slots: ['helmet','gloves','accessory'],                         tiers: [{t:'T4',name:'拾珍',minIlvl:1,w:46,min:6,max:11}, {t:'T3',name:'尋寶',minIlvl:8,w:32,min:12,max:18},{t:'T2',name:'貪婪',minIlvl:16,w:16,min:19,max:26},{t:'T1',name:'龍藏',minIlvl:24,w:6,min:27,max:36}] },
    { id: 'suffix_skill_aoe',     group: 'aoe_pct',   name: '廣域', stat: 'skillAoePct',    isPct: true,  label: '技能範圍',   slots: ['weapon','gloves','helmet','accessory'],                tiers: [{t:'T4',name:'延展',minIlvl:1,w:46,min:5,max:9},  {t:'T3',name:'擴展',minIlvl:8,w:32,min:10,max:16},{t:'T2',name:'廣域',minIlvl:16,w:16,min:17,max:25},{t:'T1',name:'震天',minIlvl:24,w:6,min:26,max:36}] },
    { id: 'suffix_chaos_res',     group: 'chaos_res', name: '淨魂', stat: 'chaosResist',    isPct: true,  label: '混沌抗性',   slots: ['helmet','armor','belt','boots','accessory'],           tiers: [{t:'T4',name:'抗蝕',minIlvl:1,w:46,min:5,max:9},  {t:'T3',name:'明鏡',minIlvl:8,w:32,min:10,max:16}, {t:'T2',name:'淨魂',minIlvl:16,w:16,min:17,max:24}, {t:'T1',name:'聖潔結界',minIlvl:24,w:6,min:25,max:34}] }
  ];

  const UNIQUE_TEMPLATES = [
    // 7 Legendary
    { id: 'legendary_lament_of_the_undead', rarity: 'legendary', name: '亡靈的哀慟', slot: 'armor', reqLevel: 12, sheet: 'armors', row: 3, col: 0, baseStats: { armor: 95, energyShield: 50 }, fixedAffixes: [{stat:'maxHp',val:75,label:'最大生命',isPct:false},{stat:'coldResist',val:32,label:'冰霜抗性',isPct:true}], uniqueEffect: '致命傷害時有 25% 機率保留 1 點生命並獲得亡靈護盾' },
    { id: 'legendary_crown_of_condemnation',rarity: 'legendary', name: '斷罪者之冠', slot: 'helmet', reqLevel: 10, sheet: 'heads', row: 3, col: 1, baseStats: { armor: 68 }, fixedAffixes: [{stat:'critChancePct',val:18,label:'暴擊率',isPct:true},{stat:'maxHp',val:55,label:'最大生命',isPct:false}], uniqueEffect: '對生命低於 35% 的敵人造成 +25% 額外傷害' },
    { id: 'legendary_bloodoath_gauntlets',  rarity: 'legendary', name: '血誓護手',   slot: 'gloves', reqLevel: 9,  sheet: 'gloves', row: 3, col: 2, baseStats: { armor: 46 }, fixedAffixes: [{stat:'attackSpeedPct',val:14,label:'攻擊速度',isPct:true},{stat:'physicalDamageFlat',val:11,label:'物理傷害',isPct:false}], uniqueEffect: '攻擊時 20% 機率附加流血效果' },
    { id: 'legendary_windchaser_boots',     rarity: 'legendary', name: '逐風者長靴', slot: 'boots',  reqLevel: 8,  sheet: 'shoes', row: 1, col: 2, baseStats: { evasion: 64 }, fixedAffixes: [{stat:'moveSpeedPct',val:22,label:'移動速度',isPct:true},{stat:'dexterity',val:20,label:'敏捷',isPct:false}], uniqueEffect: '移動速度額外 +15%' },
    { id: 'legendary_colossus_girdle',      rarity: 'legendary', name: '巨神束腰',   slot: 'belt',   reqLevel: 11, sheet: 'rings', row: 2, col: 2, baseStats: { maxHp: 60 }, fixedAffixes: [{stat:'strength',val:28,label:'力量',isPct:false},{stat:'fireResist',val:28,label:'火焰抗性',isPct:true}], uniqueEffect: '每 10 點力量額外提供 +4 最大生命' },
    { id: 'legendary_eye_of_eternity',      rarity: 'legendary', name: '永恆之瞳',   slot: 'accessory', reqLevel: 12, sheet: 'rings', row: 2, col: 3, baseStats: { maxMp: 45 }, fixedAffixes: [{stat:'spellDamagePct',val:32,label:'法術增傷',isPct:true},{stat:'intelligence',val:24,label:'智慧',isPct:false}], uniqueEffect: '施放主動技能有 20% 機率不消耗魔力' },
    { id: 'legendary_soul_devourer',        rarity: 'legendary', name: '噬魂長劍',   slot: 'weapon', weaponType: 'sword', reqLevel: 14, sheet: 'swordsman_weapons', row: 3, col: 2, baseStats: { minDamage: 30, maxDamage: 56, attackSpeed: 1.38, critChance: 7 }, fixedAffixes: [{stat:'physicalDamagePct',val:58,label:'物理增傷',isPct:true},{stat:'lifeRegen',val:10,label:'每秒回血',isPct:false}], uniqueEffect: '擊殺敵人疊加靈魂印記（每層 +2% 傷害，最高 10 層）' },
    // 7 Mythic
    { id: 'mythic_sigh_of_ragnarok',        rarity: 'mythic',    name: '諸神黃昏的嘆息', slot: 'armor', reqLevel: 18, sheet: 'armors', row: 3, col: 3, baseStats: { armor: 160, energyShield: 90 }, fixedAffixes: [{stat:'maxHp',val:110,label:'最大生命',isPct:false},{stat:'fireResist',val:35,label:'火焰抗性',isPct:true},{stat:'coldResist',val:35,label:'冰霜抗性',isPct:true}], uniqueEffect: '每 10 秒獲得 15% 最大生命護盾；經驗獲取 +20%' },
    { id: 'mythic_astral_coronet',          rarity: 'mythic',    name: '星穹加冕之冠',   slot: 'helmet', reqLevel: 18, sheet: 'heads', row: 3, col: 0, baseStats: { energyShield: 85 }, fixedAffixes: [{stat:'maxMp',val:75,label:'最大魔力',isPct:false},{stat:'spellDamagePct',val:45,label:'法術增傷',isPct:true}], uniqueEffect: '全部主動技能冷卻時間縮短 18%' },
    { id: 'mythic_voidweaver_grasp',        rarity: 'mythic',    name: '虛空編織者之握', slot: 'gloves', reqLevel: 16, sheet: 'gloves', row: 3, col: 3, baseStats: { evasion: 78, energyShield: 42 }, fixedAffixes: [{stat:'critChancePct',val:24,label:'暴擊率',isPct:true},{stat:'attackSpeedPct',val:18,label:'攻擊速度',isPct:true}], uniqueEffect: '暴擊時有 30% 機率觸發額外虛空斬擊' },
    { id: 'mythic_starstep_greaves',        rarity: 'mythic',    name: '踏星幻影戰靴',   slot: 'boots',  reqLevel: 16, sheet: 'shoes', row: 3, col: 3, baseStats: { evasion: 86 }, fixedAffixes: [{stat:'moveSpeedPct',val:28,label:'移動速度',isPct:true},{stat:'lightningResist',val:35,label:'閃電抗性',isPct:true}], uniqueEffect: '閃避後下一次技能傷害 +30%' },
    { id: 'mythic_yggdrasil_root_belt',     rarity: 'mythic',    name: '世界樹之根腰帶', slot: 'belt',   reqLevel: 17, sheet: 'rings', row: 3, col: 3, baseStats: { maxHp: 90 }, fixedAffixes: [{stat:'lifeRegen',val:18,label:'每秒回血',isPct:false},{stat:'strength',val:30,label:'力量',isPct:false}], uniqueEffect: '每秒額外回復 2% 最大生命與 2% 最大魔力' },
    { id: 'mythic_heart_of_chaos',          rarity: 'mythic',    name: '混沌之心護符',   slot: 'accessory', reqLevel: 18, sheet: 'rings', row: 3, col: 2, baseStats: { maxHp: 65, maxMp: 65 }, fixedAffixes: [{stat:'itemRarityPct',val:45,label:'物品稀有度',isPct:true},{stat:'critChancePct',val:20,label:'暴擊率',isPct:true}], uniqueEffect: '大幅提升稀有、傳奇與神話裝備掉落率' },
    { id: 'mythic_dawnbreaker_starblade',   rarity: 'mythic',    name: '破曉星辰神劍',   slot: 'weapon', weaponType: 'sword', reqLevel: 20, sheet: 'swordsman_weapons', row: 3, col: 3, baseStats: { minDamage: 46, maxDamage: 84, attackSpeed: 1.45, critChance: 9 }, fixedAffixes: [{stat:'physicalDamagePct',val:85,label:'物理增傷',isPct:true},{stat:'spellDamagePct',val:55,label:'法術增傷',isPct:true}], uniqueEffect: '每第 3 次攻擊必定暴擊並釋放 150% 範圍星輝斬' },
    { id: 'legendary_zephyr_sovereign',     rarity: 'legendary', name: '馭風神弓・千嵐', slot: 'weapon', weaponType: 'bow',      reqLevel: 14, sheet: 'hunter_weapons', row: 0, col: 1, baseStats: { minDamage: 30, maxDamage: 54, attackSpeed: 1.64, critChance: 9.5 }, fixedAffixes: [{stat:'physicalDamagePct',val:55,label:'物理增傷',isPct:true},{stat:'attackSpeedPct',val:18,label:'攻擊速度',isPct:true}], uniqueEffect: '箭矢命中附加感電並提升攻速與移動速度' },
    { id: 'legendary_nullbreaker_xbow',     rarity: 'legendary', name: '斷法滅魔重弩',   slot: 'weapon', weaponType: 'crossbow', reqLevel: 14, sheet: 'hunter_weapons', row: 0, col: 3, baseStats: { minDamage: 36, maxDamage: 66, attackSpeed: 1.36, critChance: 10.5 }, fixedAffixes: [{stat:'physicalDamagePct',val:62,label:'物理增傷',isPct:true},{stat:'critChancePct',val:20,label:'暴擊率',isPct:true}], uniqueEffect: '重弩貫穿敵人時額外削減元素抗性並附加厄運易傷' },
    { id: 'mythic_celestial_windbow',       rarity: 'mythic',    name: '太虛貫日神弓',   slot: 'weapon', weaponType: 'bow',      reqLevel: 20, sheet: 'hunter_weapons', row: 1, col: 2, baseStats: { minDamage: 44, maxDamage: 80, attackSpeed: 1.72, critChance: 11.0 }, fixedAffixes: [{stat:'physicalDamagePct',val:82,label:'物理增傷',isPct:true},{stat:'dexterity',val:36,label:'敏捷',isPct:false}], uniqueEffect: '投射物速度與範圍大幅提升，暴擊時釋放疾風連環箭爆' },
    { id: 'mythic_abyss_judicator',         rarity: 'mythic',    name: '終焉破界神弩',   slot: 'weapon', weaponType: 'crossbow', reqLevel: 20, sheet: 'hunter_weapons', row: 1, col: 3, baseStats: { minDamage: 52, maxDamage: 96, attackSpeed: 1.42, critChance: 12.0 }, fixedAffixes: [{stat:'physicalDamagePct',val:90,label:'物理增傷',isPct:true},{stat:'spellDamagePct',val:48,label:'法術增傷',isPct:true}], uniqueEffect: '對詛咒或減抗目標造成額外處刑傷害並觸發破魔震爆' }
  ];

  /* All Crafting Currencies Renamed to Dark-Fantasy Arcane Forging Materials (internal IDs preserved for saves & icons) */
  const CURRENCIES = [
    { id: 'transmute',  tag: '喚靈', name: '喚靈微塵', group: 'basic',  tier: 'common',   color: '#9EC5FF', dropWeight: 260, bossWeight: 140, minIlvl: 1,  desc: '將普通基底喚醒為魔法裝備（隨機 1~2 條詞綴）' },
    { id: 'augment',    tag: '附魔', name: '附魔殘晶', group: 'basic',  tier: 'common',   color: '#88D8FF', dropWeight: 190, bossWeight: 110, minIlvl: 1,  desc: '為僅有 1 條詞綴的魔法裝備額外刻印 1 條詞綴' },
    { id: 'alteration', tag: '異變', name: '異變秘砂', group: 'basic',  tier: 'common',   color: '#79B4FF', dropWeight: 250, bossWeight: 140, minIlvl: 1,  desc: '抹除並重新骰取魔法裝備的全部詞綴' },
    { id: 'scouring',   tag: '歸墟', name: '歸墟淨水', group: 'basic',  tier: 'uncommon', color: '#D4DBE6', dropWeight: 85,  bossWeight: 120, minIlvl: 1,  desc: '洗去所有魔法或稀有詞綴，還原為純淨普通基底' },
    { id: 'alchemy',    tag: '煉金', name: '煉金秘核', group: 'rare',   tier: 'uncommon', color: '#F2C96B', dropWeight: 110, bossWeight: 185, minIlvl: 1,  desc: '將普通基底直接點化為稀有裝備（隨機 3~6 條詞綴）' },
    { id: 'regal',      tag: '王權', name: '王權金印', group: 'rare',   tier: 'rare',     color: '#FFB84D', dropWeight: 28,  bossWeight: 90,  minIlvl: 4,  desc: '將魔法裝備晉升為稀有，完整保留原詞綴並追加 1~2 條新詞綴' },
    { id: 'chaos',      tag: '渾元', name: '深淵渾元', group: 'rare',   tier: 'rare',     color: '#FF9E44', dropWeight: 58,  bossWeight: 145, minIlvl: 1,  desc: '以深淵之力徹底重鑄稀有裝備的全部詞綴（3~6 條）' },
    { id: 'annul',      tag: '剝離', name: '剝離之楔', group: 'rare',   tier: 'rare',     color: '#E07BFF', dropWeight: 11,  bossWeight: 38,  minIlvl: 8,  desc: '精準鑿除魔法或稀有裝備上隨機 1 條現有詞綴' },
    { id: 'exalted',    tag: '神諭', name: '蒼穹神諭石', group: 'divine', tier: 'mythic', color: '#FFE066', dropWeight: 5,   bossWeight: 20,  minIlvl: 12, desc: '極為稀有・為未滿 6 詞綴的稀有裝備額外刻印 1 條全新詞綴' },
    { id: 'divine',     tag: '律法', name: '律法天衡', group: 'divine', tier: 'mythic',   color: '#FFF0A8', dropWeight: 3,   bossWeight: 12,  minIlvl: 15, desc: '極為稀有・保留現有詞綴與階級，重新骰取所有詞綴區間數值' }
  ];

  const CURRENCY_GROUPS = [
    { id: 'basic',  label: '基礎塑形', sub: '基底喚醒與魔法洗鍊' },
    { id: 'rare',   label: '稀有鍛造', sub: '稀有晉升、重鑄與剝離' },
    { id: 'divine', label: '神聖刻印', sub: '終局極品加綴與數值精修' }
  ];

  const CURRENCY_TIER_LABELS = {
    common:   { label: '常規', color: '#9EC5FF' },
    uncommon: { label: '精良', color: '#F2C96B' },
    rare:     { label: '稀有', color: '#FF9E44' },
    mythic:   { label: '神聖', color: '#FFE066' }
  };

  const RARE_PREFIX_NAMES = ['緋紅', '霜寒', '破曉', '永夜', '龍鱗', '星隕', '裂空', '鐵血', '秘紋', '古神', '凜冬', '蒼穹'];
  const RARE_SUFFIX_NAMES = ['戰魂', '誓約', '狂怒', '星印', '斷刃', '鐵壁', '龍裔', '破軍', '審判', '暗影', '聖耀', '霸業'];

  let _uidSeq = 1;
  function randInt(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function pickWeighted(arr, weightFn) {
    let total = 0;
    for (let i = 0; i < arr.length; i++) total += Math.max(0, weightFn(arr[i]));
    if (total <= 0) return arr[0];
    let r = Math.random() * total;
    for (let i = 0; i < arr.length; i++) {
      r -= Math.max(0, weightFn(arr[i]));
      if (r <= 0) return arr[i];
    }
    return arr[arr.length - 1];
  }

  function getCurrency(orbId) {
    return CURRENCIES.find(c => c.id === orbId) || null;
  }

  function findAffixDef(affix) {
    if (!affix) return null;
    const pool = affix.type === 'prefix' ? PREFIXES : SUFFIXES;
    return pool.find(d => d.id === affix.id || (d.group === affix.group && d.stat === affix.stat)) || null;
  }

  function rollAffix(pool, slot, ilvl, usedGroups) {
    const candidates = pool.filter(a => a.slots.includes(slot) && !usedGroups.has(a.group));
    if (!candidates.length) return null;
    const def = pick(candidates);
    const unlocked = def.tiers.filter(t => ilvl >= t.minIlvl);
    const tierPool = unlocked.length ? unlocked : [def.tiers[0]];
    const tier = pickWeighted(tierPool, t => t.w || 20);
    const val = randInt(tier.min, tier.max);
    usedGroups.add(def.group);
    return {
      id: def.id,
      group: def.group,
      type: pool === PREFIXES ? 'prefix' : 'suffix',
      name: tier.name || def.name,
      stat: def.stat,
      label: def.label,
      isPct: def.isPct,
      tier: tier.t,
      min: tier.min,
      max: tier.max,
      val
    };
  }

  function getAffixCounts(item) {
    const rc = RARITY_CONFIG[item && item.rarity] || RARITY_CONFIG.normal;
    const affixes = (item && item.affixes) || [];
    const prefixes = affixes.filter(a => a.type === 'prefix');
    const suffixes = affixes.filter(a => a.type === 'suffix');
    const uniques = affixes.filter(a => a.type === 'unique');
    return {
      prefixes,
      suffixes,
      uniques,
      pCount: prefixes.length,
      sCount: suffixes.length,
      maxP: rc.maxP,
      maxS: rc.maxS
    };
  }

  function buildItemName(baseName, rarity, affixes) {
    if (rarity === 'normal') return baseName;
    const tierRank = (t) => (t === 'T1' ? 1 : (t === 'T2' ? 2 : (t === 'T3' ? 3 : 4)));
    const bestP = (affixes || []).filter(a => a.type === 'prefix').sort((a, b) => tierRank(a.tier) - tierRank(b.tier))[0];
    const bestS = (affixes || []).filter(a => a.type === 'suffix').sort((a, b) => tierRank(a.tier) - tierRank(b.tier))[0];
    if (rarity === 'magic') {
      if (bestP && bestS) return `${bestP.name}的${bestS.name} ${baseName}`;
      if (bestP) return `${bestP.name}的 ${baseName}`;
      if (bestS) return `${bestS.name}的 ${baseName}`;
      return baseName;
    }
    if (rarity === 'rare') {
      const pName = bestP ? bestP.name : pick(RARE_PREFIX_NAMES);
      const sName = bestS ? bestS.name : pick(RARE_SUFFIX_NAMES);
      return `${pName}的${sName} ${baseName}`;
    }
    return baseName;
  }

  function calculateTotalStats(item) {
    const out = {};
    if (!item) return out;
    const bs = item.baseStats || {};
    for (const k in bs) out[k] = (out[k] || 0) + bs[k];
    for (const af of (item.affixes || [])) {
      out[af.stat] = (out[af.stat] || 0) + af.val;
    }
    return out;
  }

  function rollRandomRarity(rarityBonusPct, allowMythic) {
    const bonus = Math.max(0, rarityBonusPct || 0) / 100;
    const wNormal = RARITY_CONFIG.normal.weight;
    const wMagic = Math.round(RARITY_CONFIG.magic.weight * (1 + bonus * 0.4));
    const wRare = Math.round(RARITY_CONFIG.rare.weight * (1 + bonus * 0.9));
    const wLeg = Math.round(RARITY_CONFIG.legendary.weight * (1 + bonus * 1.4));
    const wMyth = allowMythic ? Math.round(3 * (1 + bonus * 1.5)) : 0;
    const total = wNormal + wMagic + wRare + wLeg + wMyth;
    let r = Math.random() * total;
    if ((r -= wMyth) < 0) return 'mythic';
    if ((r -= wLeg) < 0) return 'legendary';
    if ((r -= wRare) < 0) return 'rare';
    if ((r -= wMagic) < 0) return 'magic';
    return 'normal';
  }

  /* Authentic PoE-style Currency Drop Scarcity Curve */
  function rollCurrencyDrop(monsterRarity, isBoss, ilvl, iirPct) {
    const level = Math.max(1, ilvl || 1);
    const iirMult = 1 + Math.min(1.0, Math.max(0, iirPct || 0) / 250);
    const baseChance = isBoss
      ? 0.55
      : (monsterRarity === 'rare' ? 0.125 : (monsterRarity === 'magic' ? 0.042 : 0.014));

    const drops = [];
    const pickOne = () => {
      const pool = CURRENCIES.filter(c => level >= c.minIlvl || isBoss);
      return pickWeighted(pool.length ? pool : CURRENCIES, c => isBoss ? c.bossWeight : c.dropWeight);
    };

    if (Math.random() < Math.min(0.88, baseChance * iirMult)) {
      drops.push(pickOne());
      // Bosses have a small 12% chance for a second independent currency drop
      if (isBoss && Math.random() < 0.12 * Math.min(1.5, iirMult)) {
        drops.push(pickOne());
      }
    }
    return drops;
  }

  function rollAffixSetForRarity(slot, ilvl, targetRarity) {
    const rc = RARITY_CONFIG[targetRarity] || RARITY_CONFIG.normal;
    const affixes = [];
    const usedGroups = new Set();
    const targetCount = rc.maxAffix > 0 ? randInt(rc.minAffix, rc.maxAffix) : 0;
    let pCount = 0, sCount = 0;

    for (let i = 0; i < targetCount; i++) {
      const canP = pCount < rc.maxP;
      const canS = sCount < rc.maxS;
      if (!canP && !canS) break;
      const chooseP = canP && canS ? Math.random() < 0.5 : canP;
      let rolled = rollAffix(chooseP ? PREFIXES : SUFFIXES, slot, ilvl, usedGroups);
      if (rolled) {
        affixes.push(rolled);
        if (chooseP) pCount++; else sCount++;
      } else {
        // Fallback to the opposite pool if one pool is exhausted for this slot
        const fallbackP = !chooseP;
        if ((fallbackP && canP) || (!fallbackP && canS)) {
          rolled = rollAffix(fallbackP ? PREFIXES : SUFFIXES, slot, ilvl, usedGroups);
          if (rolled) {
            affixes.push(rolled);
            if (fallbackP) pCount++; else sCount++;
          }
        }
      }
    }
    return affixes;
  }

  function generateEquipment(opts) {
    const o = opts || {};
    const ilvl = Math.max(1, o.itemLevel || 1);
    const rarity = o.rarity || rollRandomRarity(o.rarityBonusPct || 0, o.allowMythic || false);

    if (rarity === 'legendary' || rarity === 'mythic' || o.uniqueId) {
      let pool = UNIQUE_TEMPLATES.filter(u => o.uniqueId ? u.id === o.uniqueId : u.rarity === rarity);
      if (o.slot) {
        const bySlot = pool.filter(u => u.slot === o.slot);
        if (bySlot.length) pool = bySlot;
      }
      const tmpl = pick(pool.length ? pool : UNIQUE_TEMPLATES);
      const rc = RARITY_CONFIG[tmpl.rarity];
      const item = {
        uid: 'eq_' + Date.now().toString(36) + '_' + (_uidSeq++),
        baseId: tmpl.id,
        uniqueId: tmpl.id,
        name: tmpl.name,
        baseName: tmpl.name,
        slot: tmpl.slot,
        weaponType: tmpl.weaponType || null,
        slotLabel: SLOT_LABELS[tmpl.slot],
        rarity: tmpl.rarity,
        rarityLabel: rc.name,
        color: rc.color,
        itemLevel: Math.max(ilvl, tmpl.reqLevel),
        reqLevel: tmpl.reqLevel,
        sheet: tmpl.sheet,
        row: tmpl.row,
        col: tmpl.col,
        baseStats: Object.assign({}, tmpl.baseStats),
        affixes: tmpl.fixedAffixes.map((a, idx) => ({
          id: 'u_' + idx, group: 'u_' + idx, type: 'unique',
          name: '', stat: a.stat, label: a.label, isPct: a.isPct, tier: '獨特', val: a.val
        })),
        uniqueEffect: tmpl.uniqueEffect
      };
      item.totalStats = calculateTotalStats(item);
      return item;
    }

    let base = null;
    if (o.baseId) {
      base = BASE_ITEMS.find(b => b.id === o.baseId);
    }
    if (!base) {
      let candidates = BASE_ITEMS.filter(b => (!o.slot || b.slot === o.slot) && b.reqLevel <= ilvl + 4);
      if (!candidates.length) candidates = BASE_ITEMS.filter(b => !o.slot || b.slot === o.slot);
      base = pick(candidates);
    }

    const rc = RARITY_CONFIG[rarity] || RARITY_CONFIG.normal;
    const affixes = rollAffixSetForRarity(base.slot, ilvl, rc.key);

    const item = {
      uid: 'eq_' + Date.now().toString(36) + '_' + (_uidSeq++),
      baseId: base.id,
      name: buildItemName(base.name, rarity, affixes),
      baseName: base.name,
      slot: base.slot,
      weaponType: base.weaponType || null,
      slotLabel: SLOT_LABELS[base.slot],
      rarity: rc.key,
      rarityLabel: rc.name,
      color: rc.color,
      itemLevel: ilvl,
      reqLevel: base.reqLevel,
      sheet: base.sheet,
      row: base.row,
      col: base.col,
      baseStats: Object.assign({}, base.baseStats),
      affixes
    };
    item.totalStats = calculateTotalStats(item);
    return item;
  }

  function getSellPrice(item) {
    if (!item) return 0;
    const rc = RARITY_CONFIG[item.rarity] || RARITY_CONFIG.normal;
    return rc.sellMult + (item.itemLevel || 1) * 3;
  }

  function canApplyOrb(item, orbId) {
    const c = getCurrency(orbId);
    if (!c) return { ok: false, reason: '未知鍛造材料' };
    if (!item) return { ok: false, reason: '尚未選擇裝備' };
    if (item.rarity === 'legendary' || item.rarity === 'mythic') {
      return { ok: false, reason: '傳奇與神話裝備無法進行鍛造' };
    }
    const len = (item.affixes || []).length;
    if (orbId === 'transmute')  return item.rarity === 'normal' ? { ok: true } : { ok: false, reason: `僅適用於普通基底裝備` };
    if (orbId === 'augment')    return (item.rarity === 'magic' && len < 2) ? { ok: true } : { ok: false, reason: `僅適用於未滿 2 詞綴的魔法裝備` };
    if (orbId === 'alteration') return item.rarity === 'magic' ? { ok: true } : { ok: false, reason: `僅適用於魔法裝備` };
    if (orbId === 'regal')      return item.rarity === 'magic' ? { ok: true } : { ok: false, reason: `僅適用於魔法裝備` };
    if (orbId === 'alchemy')    return item.rarity === 'normal' ? { ok: true } : { ok: false, reason: `僅適用於普通基底裝備` };
    if (orbId === 'chaos')      return item.rarity === 'rare' ? { ok: true } : { ok: false, reason: `僅適用於稀有裝備` };
    if (orbId === 'exalted')    return (item.rarity === 'rare' && len < 6) ? { ok: true } : { ok: false, reason: `僅適用於未滿 6 詞綴的稀有裝備` };
    if (orbId === 'annul')      return ((item.rarity === 'magic' || item.rarity === 'rare') && len > 0) ? { ok: true } : { ok: false, reason: `需要帶有至少 1 條詞綴的魔法或稀有裝備` };
    if (orbId === 'divine')     return ((item.rarity === 'magic' || item.rarity === 'rare') && len > 0) ? { ok: true } : { ok: false, reason: `需要帶有詞綴的魔法或稀有裝備` };
    if (orbId === 'scouring')   return (item.rarity === 'magic' || item.rarity === 'rare') ? { ok: true } : { ok: false, reason: `僅適用於魔法或稀有裝備` };
    return { ok: false, reason: '無法使用此材料' };
  }

  function applyOrb(item, orbId) {
    const c = getCurrency(orbId);
    const cName = c ? c.name : '未知材料';
    const check = canApplyOrb(item, orbId);
    if (!check.ok) return { ok: false, msg: `${cName}：${check.reason}` };

    const base = BASE_ITEMS.find(b => b.id === item.baseId);
    const baseName = base ? base.name : item.baseName;
    const slot = item.slot;
    const ilvl = item.itemLevel || 1;

    const reroll = (targetRarity) => {
      const rc = RARITY_CONFIG[targetRarity];
      const affixes = rollAffixSetForRarity(slot, ilvl, rc.key);
      item.rarity = rc.key;
      item.rarityLabel = rc.name;
      item.color = rc.color;
      item.affixes = affixes;
      item.name = buildItemName(baseName, rc.key, affixes);
      item.totalStats = calculateTotalStats(item);
    };

    const addOne = (maxP, maxS) => {
      const used = new Set(item.affixes.map(a => a.group));
      const pc = item.affixes.filter(a => a.type === 'prefix').length;
      const sc = item.affixes.filter(a => a.type === 'suffix').length;
      const canP = pc < maxP, canS = sc < maxS;
      if (!canP && !canS) return null;
      const useP = canP && canS ? Math.random() < 0.5 : canP;
      let r = rollAffix(useP ? PREFIXES : SUFFIXES, slot, ilvl, used);
      if (!r && ((useP && canS) || (!useP && canP))) {
        r = rollAffix(useP ? SUFFIXES : PREFIXES, slot, ilvl, used);
      }
      if (!r) return null;
      item.affixes.push(r);
      return r;
    };

    if (orbId === 'transmute') {
      reroll('magic');
      return { ok: true, msg: `【${cName}】已喚醒為魔法裝備：${item.name}` };
    }
    if (orbId === 'augment') {
      const added = addOne(1, 1);
      if (!added) return { ok: false, msg: `${cName}：此部位已無可用詞綴` };
      item.name = buildItemName(baseName, 'magic', item.affixes);
      item.totalStats = calculateTotalStats(item);
      return { ok: true, msg: `【${cName}】新增 ${added.tier} ${added.label} +${added.val}${added.isPct ? '%' : ''}` };
    }
    if (orbId === 'alteration') {
      reroll('magic');
      return { ok: true, msg: `【${cName}】已重新洗鍊魔法詞綴：${item.name}` };
    }
    if (orbId === 'regal') {
      const rc = RARITY_CONFIG.rare;
      item.rarity = 'rare';
      item.rarityLabel = rc.name;
      item.color = rc.color;
      const need = item.affixes.length <= 1 ? 2 : 1;
      const addedList = [];
      for (let i = 0; i < need; i++) {
        const a = addOne(3, 3);
        if (a) addedList.push(`${a.tier} ${a.label}`);
      }
      item.name = buildItemName(baseName, 'rare', item.affixes);
      item.totalStats = calculateTotalStats(item);
      return { ok: true, msg: `【${cName}】晉升稀有！追加 ${addedList.join('、')}` };
    }
    if (orbId === 'alchemy') {
      reroll('rare');
      return { ok: true, msg: `【${cName}】已點化為稀有裝備（${item.affixes.length} 詞綴）：${item.name}` };
    }
    if (orbId === 'chaos') {
      reroll('rare');
      return { ok: true, msg: `【${cName}】已重鑄稀有詞綴（${item.affixes.length} 詞綴）：${item.name}` };
    }
    if (orbId === 'exalted') {
      const added = addOne(3, 3);
      if (!added) return { ok: false, msg: `${cName}：此裝備已達詞綴上限` };
      item.name = buildItemName(baseName, 'rare', item.affixes);
      item.totalStats = calculateTotalStats(item);
      return { ok: true, msg: `【${cName}】刻印全新詞綴：${added.tier} ${added.label} +${added.val}${added.isPct ? '%' : ''}` };
    }
    if (orbId === 'annul') {
      const idx = Math.floor(Math.random() * item.affixes.length);
      const removed = item.affixes.splice(idx, 1)[0];
      item.name = buildItemName(baseName, item.rarity, item.affixes);
      item.totalStats = calculateTotalStats(item);
      return { ok: true, msg: `【${cName}】已剝離詞綴：${removed.tier} ${removed.label} (+${removed.val}${removed.isPct ? '%' : ''})` };
    }
    if (orbId === 'divine') {
      for (const af of item.affixes) {
        let lo = af.min, hi = af.max;
        if (lo == null || hi == null) {
          const def = findAffixDef(af);
          const td = def ? def.tiers.find(t => t.t === af.tier) : null;
          if (td) { lo = td.min; hi = td.max; af.min = lo; af.max = hi; }
        }
        if (lo != null && hi != null) {
          af.val = randInt(lo, hi);
        }
      }
      item.totalStats = calculateTotalStats(item);
      return { ok: true, msg: `【${cName}】已於原階級區間內重骰全詞綴數值！` };
    }
    if (orbId === 'scouring') {
      const rc = RARITY_CONFIG.normal;
      item.rarity = 'normal';
      item.rarityLabel = rc.name;
      item.color = rc.color;
      item.affixes = [];
      item.name = baseName;
      item.totalStats = calculateTotalStats(item);
      return { ok: true, msg: `【${cName}】已洗淨恢復普通基底：${item.name}` };
    }
    return { ok: false, msg: '未知鍛造材料' };
  }

  global.MedievalEquipmentSystem = {
    BAG_CAPACITY,
    SLOTS,
    SLOT_LABELS,
    RARITY_CONFIG,
    BASE_ITEMS,
    PREFIXES,
    SUFFIXES,
    CURRENCIES,
    CURRENCY_GROUPS,
    CURRENCY_TIER_LABELS,
    UNIQUE_TEMPLATES,
    getCurrency,
    getAffixCounts,
    canApplyOrb,
    rollCurrencyDrop,
    generateEquipment,
    calculateTotalStats,
    rollRandomRarity,
    getSellPrice,
    applyOrb
  };
})(window);
