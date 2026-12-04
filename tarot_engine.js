/* ==================== ACRITO GREEK PANTHEON TAROT ORACLE ENGINE ====================
 * - 12-Slot (3 Rows x 4 Columns) Tarot Altar with exquisite CSS 3D flip transitions
 * - Row-to-QWER Binding:
 *     Row 1 (slots 0-3) -> [Q] Tarot Skill
 *     Row 2 (slots 4-7) -> [W] Tarot Skill
 *     Row 3 (slots 8-11)-> [E] Tarot Skill
 *     Grand Resonance (2+ active rows or any Tier III) -> [R] Ultimate Pantheon Convergence
 * - Chained Escalating 3-Phase AAA 3D VFX (each Tier chains directly from previous Tier!):
 *     0-3★  => Tier I   (Phase 1: 4-Card Astrolabe Burst)
 *     4-6★  => Tier II  (Phase 1 -> Phase 2: 8-Card Twin Halo + 8 Celestial Lances + Shock Dome)
 *     7-9★+ => Tier III (Phase 1 -> Phase 2 -> Phase 3: 12-Card Zodiac Crown + Triple Sky Pillars + Supernova)
 * - Card Bag + Duplicate Fusion Star-Up (0★ -> 3★ max, low-probability)
 * - Series Collection Compendium (extensible via registerSeries)
 * =================================================================================== */
(function (global) {
  'use strict';

  const MAX_STARS = 3;
  const FUSION_RATES = [0.35, 0.22, 0.12]; // 0->1: 35%, 1->2: 22%, 2->3: 12%
  const STAR_STAT_MULT = [1.0, 1.35, 1.75, 2.25];
  const ROW_KEYS = ['Q', 'W', 'E', 'R'];

  const RARITY_META = {
    R:   { code: 'R',   enName: 'Rare',               label: 'R 稀有',      color: '#5CE09A', bg: 'rgba(26, 86, 56, 0.94)',  border: '#5CE09A', source: '普通副本與祈願掉落' },
    SR:  { code: 'SR',  enName: 'Super Rare',         label: 'SR 超稀有',   color: '#63B3FF', bg: 'rgba(22, 58, 114, 0.95)', border: '#63B3FF', source: '普通副本與祈願掉落' },
    SSR: { code: 'SSR', enName: 'Super Special Rare', label: 'SSR 特級稀有',color: '#FFB347', bg: 'rgba(120, 58, 14, 0.96)', border: '#FFB347', source: '終局四大首領專屬掉落（低機率）' },
    UR:  { code: 'UR',  enName: 'Ultra Rare',         label: 'UR 究極稀有', color: '#FF6B9D', bg: 'rgba(128, 20, 54, 0.97)', border: '#FFE07D', source: '終局四大首領專屬掉落（極低機率）' }
  };

  const TAROT_SERIES = [
    {
      id: 'olympian_sovereigns',
      name: '奧林匹斯主神',
      enName: 'Olympian Sovereigns',
      rarity: 'UR',
      color: '#F2C96B',
      accentHex: 0xF5D06B,
      secondaryHex: 0x5CE6FF,
      skillPrefix: '眾神王權',
      setBonusText: '【UR套裝】全傷害 +16%・最大生命 +12%',
      setStats: { dmgPct: 16, maxHpPct: 12 }
    },
    {
      id: 'warriors_hunters',
      name: '戰神與狩獵者',
      enName: 'Warriors & Hunters',
      rarity: 'UR',
      color: '#FF7B54',
      accentHex: 0xFF6B3D,
      secondaryHex: 0xFFE27A,
      skillPrefix: '征戰獵殺',
      setBonusText: '【UR套裝】暴擊率 +11%・攻速 +14%',
      setStats: { critChance: 11, atkSpdPct: 14 }
    },
    {
      id: 'four_symbols',
      name: '東方四象',
      enName: 'Four Symbols Tarot',
      rarity: 'SSR',
      color: '#FF9E3D',
      accentHex: 0xFF5A36,
      secondaryHex: 0x4CE6D8,
      skillPrefix: '四象天陣',
      setBonusText: '【SSR套裝】全傷害 +13%・暴擊率 +8%',
      setStats: { dmgPct: 13, critChance: 8 }
    },
    {
      id: 'passion_craft',
      name: '熾情與神匠',
      enName: 'Passion & Craft',
      rarity: 'SR',
      color: '#E66BE0',
      accentHex: 0xE85CE0,
      secondaryHex: 0xFF9C4A,
      skillPrefix: '神火熾心',
      setBonusText: '【SR套裝】護甲 +14%・冷卻縮減 +7%',
      setStats: { armorPct: 14, cdrPct: 7 }
    },
    {
      id: 'life_nature',
      name: '生命與自然',
      enName: 'Life & Nature',
      rarity: 'SR',
      color: '#63B3FF',
      accentHex: 0x4CE896,
      secondaryHex: 0xD8FF8C,
      skillPrefix: '萬象生息',
      setBonusText: '【SR套裝】最大生命 +11%・移速 +8%',
      setStats: { maxHpPct: 11, moveSpdPct: 8 }
    },
    {
      id: 'monster_beasts',
      name: '荒野魔物',
      enName: 'Monster Tarot Series',
      rarity: 'R',
      color: '#5CE09A',
      accentHex: 0x4CE6B0,
      secondaryHex: 0xFFD466,
      skillPrefix: '荒野魔潮',
      setBonusText: '【R套裝】最大生命 +8%・護甲 +10%',
      setStats: { maxHpPct: 8, armorPct: 10 }
    },
    {
      id: 'norse_gods',
      name: '阿斯加德諸神',
      enName: 'Asgardian Gods',
      rarity: 'UR',
      color: '#7DD3FC',
      accentHex: 0x38BDF8,
      secondaryHex: 0xFDE047,
      skillPrefix: '諸神黃昏',
      pendingVfx: true,
      setBonusText: '【UR套裝】全傷害 +15%・暴擊率 +9%',
      setStats: { dmgPct: 15, critChance: 9 }
    },
    {
      id: 'egyptian_gods',
      name: '尼羅九柱古神',
      enName: 'Ennead of the Nile',
      rarity: 'SSR',
      color: '#FBBF24',
      accentHex: 0xF59E0B,
      secondaryHex: 0x2DD4BF,
      skillPrefix: '日輪冥審',
      pendingVfx: true,
      setBonusText: '【SSR套裝】法術增傷 +14%・冷卻縮減 +8%',
      setStats: { spellDmgPct: 14, cdrPct: 8 }
    },
    {
      id: 'mythical_beasts',
      name: '太古神話幻獸',
      enName: 'Primordial Mythic Beasts',
      rarity: 'SSR',
      color: '#F97316',
      accentHex: 0xFB923C,
      secondaryHex: 0x38BDF8,
      skillPrefix: '太古獸域',
      pendingVfx: true,
      setBonusText: '【SSR套裝】全傷害 +12%・最大生命 +12%',
      setStats: { dmgPct: 12, maxHpPct: 12 }
    },
    {
      id: 'dark_monsters',
      name: '永夜深淵魔物',
      enName: 'Abyssal Nightmares',
      rarity: 'SR',
      color: '#C084FC',
      accentHex: 0xA855F7,
      secondaryHex: 0xF43F5E,
      skillPrefix: '血月魔潮',
      pendingVfx: true,
      setBonusText: '【SR套裝】吸血 +3%・暴擊率 +7%',
      setStats: { lifeSteal: 3, critChance: 7 }
    },
    {
      id: 'takamagahara_gods',
      name: '高天原諸神',
      enName: 'Takamagahara Divine Realm',
      rarity: 'SSR',
      color: '#FBBF24',
      accentHex: 0xF59E0B,
      secondaryHex: 0x38BDF8,
      skillPrefix: '天照神域',
      pendingVfx: true,
      setBonusText: '【SSR套裝】全傷害 +13%・全抗性 +10%',
      setStats: { dmgPct: 13, allResist: 10 }
    },
    {
      id: 'mesopotamian_primordial',
      name: '美索原初諸神',
      enName: 'Mesopotamian Primordials',
      rarity: 'SSR',
      color: '#F59E0B',
      accentHex: 0xEAB308,
      secondaryHex: 0x22D3EE,
      skillPrefix: '原初神諭',
      pendingVfx: true,
      setBonusText: '【SSR套裝】法術增傷 +14%・最大生命 +11%',
      setStats: { spellDmgPct: 14, maxHpPct: 11 }
    },
    {
      id: 'indian_divine_realm',
      name: '梵天三界諸神',
      enName: 'Vedic Divine Realm',
      rarity: 'SSR',
      color: '#FB923C',
      accentHex: 0xF97316,
      secondaryHex: 0xC084FC,
      skillPrefix: '梵音輪迴',
      pendingVfx: true,
      setBonusText: '【SSR套裝】暴擊率 +9%・冷卻縮減 +8%',
      setStats: { critChance: 9, cdrPct: 8 }
    },
    {
      id: 'elite_monsters',
      name: '秘境精銳魔物',
      enName: 'Elite Realm Monsters',
      rarity: 'SR',
      color: '#60A5FA',
      accentHex: 0x3B82F6,
      secondaryHex: 0xFB7185,
      skillPrefix: '魔將狂襲',
      pendingVfx: true,
      setBonusText: '【SR套裝】全傷害 +10%・攻速 +9%',
      setStats: { dmgPct: 10, atkSpdPct: 9 }
    },
    {
      id: 'guardian_spirits',
      name: '聖林守護精靈',
      enName: 'Sanctuary Guardian Spirits',
      rarity: 'SR',
      color: '#34D399',
      accentHex: 0x10B981,
      secondaryHex: 0x7DD3FC,
      skillPrefix: '靈域庇護',
      pendingVfx: true,
      setBonusText: '【SR套裝】最大生命 +11%・護甲 +12%',
      setStats: { maxHpPct: 11, armorPct: 12 }
    },
    {
      id: 'lowtier_monsters',
      name: '幽穴魔窟群魔',
      enName: 'Cavern Horde Monsters',
      rarity: 'R',
      color: '#5CE09A',
      accentHex: 0x4ADE80,
      secondaryHex: 0xFACC15,
      skillPrefix: '魔窟突襲',
      pendingVfx: true,
      setBonusText: '【R套裝】攻速 +7%・移速 +7%',
      setStats: { atkSpdPct: 7, moveSpdPct: 7 }
    },
    {
      id: 'elements_undead',
      name: '元素與亡靈',
      enName: 'Elements & Undead',
      rarity: 'R',
      color: '#4CE6D8',
      accentHex: 0x2DD4BF,
      secondaryHex: 0xF97316,
      skillPrefix: '幽冥元素',
      pendingVfx: true,
      setBonusText: '【R套裝】法術增傷 +8%・冷卻縮減 +5%',
      setStats: { spellDmgPct: 8, cdrPct: 5 }
    }
  ];

  // Rebalanced Single-Card Stats strictly tiered: R < SR < SSR < UR
  const TAROT_CARDS = [
    // UR — 01_Olympian_Sovereigns (Endgame Boss Exclusive)
    { id: 'zeus',       numeral: 'I',    name: '宙斯',       title: '眾神之王',   series: 'olympian_sovereigns', rarity: 'UR',  stats: { dmgPct: 11, critChance: 5 },       desc: '執掌天罰雷霆的奧林匹斯主神（終局首領專屬掉落）。' },
    { id: 'hera',       numeral: 'II',   name: '赫拉',       title: '天后神諭',   series: 'olympian_sovereigns', rarity: 'UR',  stats: { maxHp: 78, allResist: 9 },         desc: '庇護王者血脈的至高天后（終局首領專屬掉落）。' },
    { id: 'poseidon',   numeral: 'XIII', name: '波賽頓',     title: '海淵之主',   series: 'olympian_sovereigns', rarity: 'UR',  stats: { spellDmgPct: 12, maxMp: 44 },      desc: '以三叉戟撼動深海與大地的海皇（終局首領專屬掉落）。' },
    { id: 'hades',      numeral: 'XV',   name: '哈迪斯',     title: '冥界之王',   series: 'olympian_sovereigns', rarity: 'UR',  stats: { dmgPct: 10, lifeSteal: 3 },        desc: '主宰幽冥靈魂與無盡財富的冥王（終局首領專屬掉落）。' },

    // UR — 02_Warriors_Hunters (Endgame Boss Exclusive)
    { id: 'ares',       numeral: 'VII',  name: '阿瑞斯',     title: '狂戰之神',   series: 'warriors_hunters',    rarity: 'UR',  stats: { physDmgFlat: 16, dmgPct: 9 },      desc: '燃燒戰場血性的無畏戰神（終局首領專屬掉落）。' },
    { id: 'athena',     numeral: 'II',   name: '雅典娜',     title: '智慧戰神',   series: 'warriors_hunters',    rarity: 'UR',  stats: { armor: 52, critChance: 6 },        desc: '兼具策略與無雙槍術的智慧女神（終局首領專屬掉落）。' },
    { id: 'artemis',    numeral: 'XVIII',name: '阿耳忒彌斯', title: '月影獵神',   series: 'warriors_hunters',    rarity: 'UR',  stats: { atkSpdPct: 11, moveSpdPct: 8 },    desc: '銀月之下百發百中的狩獵女神（終局首領專屬掉落）。' },
    { id: 'apollo',     numeral: 'XIX',  name: '阿波羅',     title: '光明預言神', series: 'warriors_hunters',    rarity: 'UR',  stats: { spellDmgPct: 11, critChance: 6 },  desc: '以日冕金箭驅散黑暗的光明之神（終局首領專屬掉落）。' },

    // SSR — 06_Four_Symbols_Tarot (Endgame Boss Exclusive)
    { id: 'qinglong',   numeral: 'I',    name: '青龍',       title: '東方蒼龍',   series: 'four_symbols',        rarity: 'SSR', stats: { spellDmgPct: 9, atkSpdPct: 8 },    desc: '司掌東方木德與雷雲生息的神聖蒼龍（終局首領專屬掉落）。' },
    { id: 'xuanwu',     numeral: 'II',   name: '玄武',       title: '北方玄龜',   series: 'four_symbols',        rarity: 'SSR', stats: { armor: 44, maxHp: 62 },            desc: '鎮守北方極淵與玄水堅盾的靈龜神獸（終局首領專屬掉落）。' },
    { id: 'zhuque',     numeral: 'III',  name: '朱雀',       title: '南方離火',   series: 'four_symbols',        rarity: 'SSR', stats: { dmgPct: 8, critChance: 5 },        desc: '浴火重生燃盡天穹的南方朱炎聖鳥（終局首領專屬掉落）。' },
    { id: 'baihu',      numeral: 'IV',   name: '白虎',       title: '西方庚金',   series: 'four_symbols',        rarity: 'SSR', stats: { physDmgFlat: 12, critChance: 5 },  desc: '執掌西方肅殺與銳金破甲的聖潔白虎（終局首領專屬掉落）。' },

    // SR — 03_Passion_Craft (Normal Dungeon Drops)
    { id: 'aphrodite',  numeral: 'III',  name: '阿佛洛狄忒', title: '愛與美神',   series: 'passion_craft',       rarity: 'SR',  stats: { maxMp: 28, cdrPct: 4 },            desc: '誕生於愛琴海浪花的魅惑女神。' },
    { id: 'eros',       numeral: 'VI',   name: '厄洛斯',     title: '命運愛神',   series: 'passion_craft',       rarity: 'SR',  stats: { critChance: 4, atkSpdPct: 5 },     desc: '以金箭牽引命運紅線的羽翼之神。' },
    { id: 'dionysus',   numeral: 'XII',  name: '狄俄尼索斯', title: '狂歡酒神',   series: 'passion_craft',       rarity: 'SR',  stats: { maxHp: 38, dmgPct: 5 },            desc: '令凡人忘卻恐懼的狂喜酒神。' },
    { id: 'hephaestus', numeral: 'IV',   name: '赫菲斯托斯', title: '神火鍛匠',   series: 'passion_craft',       rarity: 'SR',  stats: { armor: 30, physDmgFlat: 7 },       desc: '於火山爐心鍛造神兵的天界工匠。' },

    // SR — 04_Life_Nature (Normal Dungeon Drops)
    { id: 'demeter',    numeral: 'X',    name: '德墨忒爾',   title: '豐饒女神',   series: 'life_nature',         rarity: 'SR',  stats: { maxHp: 44, lifeRegen: 4 },         desc: '賜予大地生機與豐收的慈愛女神。' },
    { id: 'persephone', numeral: 'IX',   name: '珀耳塞福涅', title: '冥后春神',   series: 'life_nature',         rarity: 'SR',  stats: { spellDmgPct: 6, maxHp: 28 },       desc: '往返春光與冥土之間的雙界女神。' },
    { id: 'hermes',     numeral: 'I',    name: '赫耳墨斯',   title: '疾風神使',   series: 'life_nature',         rarity: 'SR',  stats: { moveSpdPct: 6, atkSpdPct: 6 },     desc: '足踏飛翼鞋的諸神迅捷信使。' },
    { id: 'prometheus', numeral: 'VIII', name: '普羅米修斯', title: '盜火先知',   series: 'life_nature',         rarity: 'SR',  stats: { spellDmgPct: 6, cdrPct: 4 },       desc: '為凡人盜取天火的先覺泰坦。' },

    // R — 05_Monster_Tarot_Series (Normal Dungeon Drops)
    { id: 'slime',      numeral: 'I',    name: '史萊姆',     title: '原生軟泥',   series: 'monster_beasts',      rarity: 'R',   stats: { maxHp: 30, allResist: 3 },         desc: '蘊含魔力晶核的原生翠綠軟泥魔物。' },
    { id: 'gray_wolf',  numeral: 'II',   name: '灰狼',       title: '月影獵手',   series: 'monster_beasts',      rarity: 'R',   stats: { atkSpdPct: 5, critChance: 2 },     desc: '馳騁於月下荒嶺的銀灰疾風野狼。' },
    { id: 'skeleton',   numeral: 'III',  name: '骷髏',       title: '不朽骸骨',   series: 'monster_beasts',      rarity: 'R',   stats: { physDmgFlat: 5, lifeSteal: 1 },    desc: '雙目燃燒幽藍魂火的遠古骸骨劍士。' },
    { id: 'treant',     numeral: 'IV',   name: '樹人',       title: '遠古巨木',   series: 'monster_beasts',      rarity: 'R',   stats: { armor: 22, lifeRegen: 3 },         desc: '盤根錯節守護聖林的原生巨木精靈。' },

    // UR — 07_Norse_Gods (Endgame Boss Exclusive — Pending Custom VFX)
    { id: 'odin',       numeral: 'I',    name: '奧丁',       title: '眾神之父',   series: 'norse_gods',          rarity: 'UR',  stats: { spellDmgPct: 11, allResist: 8 },   desc: '執掌永恆之槍與盧恩智慧的阿斯加德神王（終局首領專屬掉落）。' },
    { id: 'thor',       numeral: 'II',   name: '索爾',       title: '雷霆戰神',   series: 'norse_gods',          rarity: 'UR',  stats: { physDmgFlat: 15, critChance: 6 },  desc: '揮舞雷神之錘劈裂蒼穹的北歐守護神（終局首領專屬掉落）。' },
    { id: 'loki',       numeral: 'III',  name: '洛基',       title: '詭計幻神',   series: 'norse_gods',          rarity: 'UR',  stats: { atkSpdPct: 10, cdrPct: 6 },        desc: '操弄幻火與命運詭計的混沌之神（終局首領專屬掉落）。' },
    { id: 'freya',      numeral: 'IV',   name: '芙蕾雅',     title: '女武神之王', series: 'norse_gods',          rarity: 'UR',  stats: { dmgPct: 10, maxHp: 64 },           desc: '統御英靈殿與賽德秘法的黃金女神（終局首領專屬掉落）。' },

    // SSR — 08_Egyptian_Gods (Endgame Boss Exclusive — Pending Custom VFX)
    { id: 'anubis',     numeral: 'I',    name: '阿努比斯',   title: '冥界引路神', series: 'egyptian_gods',       rarity: 'SSR', stats: { dmgPct: 8, lifeSteal: 2 },         desc: '以真理之秤審判亡魂的胡狼首冥神（終局首領專屬掉落）。' },
    { id: 'bastet',     numeral: 'II',   name: '芭絲特',     title: '月影貓神',   series: 'egyptian_gods',       rarity: 'SSR', stats: { atkSpdPct: 9, moveSpdPct: 7 },     desc: '守護聖殿與黑夜迅捷之力的貓首女神（終局首領專屬掉落）。' },
    { id: 'ra',         numeral: 'III',  name: '拉',         title: '太陽神王',   series: 'egyptian_gods',       rarity: 'SSR', stats: { spellDmgPct: 10, critChance: 5 },  desc: '駕馭日輪聖船普照大地的至尊太陽神（終局首領專屬掉落）。' },
    { id: 'isis',       numeral: 'IV',   name: '伊西斯',     title: '秘法女神',   series: 'egyptian_gods',       rarity: 'SSR', stats: { maxMp: 38, cdrPct: 5 },            desc: '以羽翼與神聖咒言重塑生機的魔法女神（終局首領專屬掉落）。' },

    // SSR — 09_Mythical_Beasts (Endgame Boss Exclusive — Pending Custom VFX)
    { id: 'dragon',     numeral: 'I',    name: '遠古巨龍',   title: '蒼穹霸主',   series: 'mythical_beasts',     rarity: 'SSR', stats: { dmgPct: 9, armor: 38 },            desc: '吐息焚天、鱗甲如玄鐵的太古龍皇（終局首領專屬掉落）。' },
    { id: 'phoenix',    numeral: 'II',   name: '不死鳳凰',   title: '涅槃聖炎',   series: 'mythical_beasts',     rarity: 'SSR', stats: { spellDmgPct: 9, lifeRegen: 6 },    desc: '於灰燼中浴火重生的永恆聖炎神鳥（終局首領專屬掉落）。' },
    { id: 'griffin',    numeral: 'III',  name: '獅鷲',       title: '聖空守衛',   series: 'mythical_beasts',     rarity: 'SSR', stats: { atkSpdPct: 8, critChance: 5 },     desc: '兼具雄獅之力與蒼鷹雙翼的天空聖獸（終局首領專屬掉落）。' },
    { id: 'hydra',      numeral: 'IV',   name: '九頭蛇',     title: '深淵毒龍',   series: 'mythical_beasts',     rarity: 'SSR', stats: { maxHp: 66, lifeSteal: 2 },         desc: '斷首再生、毒霧噬魂的遠古多頭巨獸（終局首領專屬掉落）。' },

    // SR — 10_Dark_Monsters (Normal Dungeon Drops — Pending Custom VFX)
    { id: 'werewolf',   numeral: 'I',    name: '狼人',       title: '血月狂獸',   series: 'dark_monsters',       rarity: 'SR',  stats: { atkSpdPct: 7, physDmgFlat: 8 },    desc: '在赤紅滿月下狂暴撕裂獵物的暗夜狼魔。' },
    { id: 'vampire',    numeral: 'II',   name: '吸血鬼',     title: '緋紅夜爵',   series: 'dark_monsters',       rarity: 'SR',  stats: { dmgPct: 6, lifeSteal: 2 },         desc: '啜飲鮮血、操弄猩紅夜霧的永夜貴族。' },
    { id: 'demon_lord', numeral: 'III',  name: '惡魔領主',   title: '煉獄君王',   series: 'dark_monsters',       rarity: 'SR',  stats: { spellDmgPct: 7, critChance: 4 },   desc: '統率深淵烈焰與魔軍的墮落煉獄君主。' },
    { id: 'chimera',    numeral: 'IV',   name: '奇美拉',     title: '混沌縫合獸', series: 'dark_monsters',       rarity: 'SR',  stats: { maxHp: 42, armor: 28 },            desc: '融合獅首、羊角與毒蛇之尾的災厄魔獸。' },

    // SSR — 11_Takamagahara_Gods (Endgame Boss Exclusive — Pending Custom VFX)
    { id: 'amaterasu',  numeral: 'I',    name: '天照大神',   title: '高天日輪',   series: 'takamagahara_gods',       rarity: 'SSR', stats: { spellDmgPct: 10, critChance: 5 },  desc: '執掌高天原太陽神輝與八咫神鏡的至高女神（終局首領專屬掉落）。' },
    { id: 'susanoo',    numeral: 'II',   name: '須佐之男',   title: '暴風劍神',   series: 'takamagahara_gods',       rarity: 'SSR', stats: { physDmgFlat: 13, atkSpdPct: 8 },   desc: '手持十拳神劍斬滅八岐大蛇的狂嵐武神（終局首領專屬掉落）。' },
    { id: 'tsukuyomi',  numeral: 'III',  name: '月讀命',     title: '銀夜司月',   series: 'takamagahara_gods',       rarity: 'SSR', stats: { cdrPct: 6, maxMp: 38 },            desc: '司掌夜空秩序與幽月潮汐的清冷神祇（終局首領專屬掉落）。' },
    { id: 'izanami',    numeral: 'IV',   name: '伊邪那美',   title: '黃泉母神',   series: 'takamagahara_gods',       rarity: 'SSR', stats: { dmgPct: 8, lifeSteal: 2 },         desc: '統御黃泉比良坂生死輪迴的創世冥母（終局首領專屬掉落）。' },

    // SSR — 12_Mesopotamian_Primordial (Endgame Boss Exclusive — Pending Custom VFX)
    { id: 'marduk',     numeral: 'I',    name: '馬爾杜克',   title: '巴比倫主神', series: 'mesopotamian_primordial', rarity: 'SSR', stats: { dmgPct: 9, armor: 36 },            desc: '以雷霆網羅混沌、建立天穹秩序的巴比倫眾神之王（終局首領專屬掉落）。' },
    { id: 'ishtar',     numeral: 'II',   name: '伊絲塔',     title: '戰火愛神',   series: 'mesopotamian_primordial', rarity: 'SSR', stats: { critChance: 6, atkSpdPct: 8 },     desc: '兼具愛慾與征伐權柄的晨星女王（終局首領專屬掉落）。' },
    { id: 'enlil',      numeral: 'III',  name: '恩利爾',     title: '蒼穹嵐王',   series: 'mesopotamian_primordial', rarity: 'SSR', stats: { spellDmgPct: 10, moveSpdPct: 7 },  desc: '執掌命運泥板與狂飆颶風的蘇美爾大氣之王（終局首領專屬掉落）。' },
    { id: 'tiamat',     numeral: 'IV',   name: '提亞馬特',   title: '混沌母龍',   series: 'mesopotamian_primordial', rarity: 'SSR', stats: { maxHp: 68, allResist: 7 },         desc: '孕育原初鹹水與太古魔獸的混沌龍母（終局首領專屬掉落）。' },

    // SSR — 13_Indian_Divine_Realm (Endgame Boss Exclusive — Pending Custom VFX)
    { id: 'shiva',      numeral: 'I',    name: '濕婆',       title: '毀滅舞王',   series: 'indian_divine_realm',     rarity: 'SSR', stats: { dmgPct: 10, critChance: 5 },       desc: '以三叉戟與滅世神舞重啟宇宙輪迴的大自在天（終局首領專屬掉落）。' },
    { id: 'kali',       numeral: 'II',   name: '迦梨',       title: '漆黑戰母',   series: 'indian_divine_realm',     rarity: 'SSR', stats: { physDmgFlat: 13, lifeSteal: 2 },   desc: '以時間與狂怒斬斷諸魔的漆黑神母（終局首領專屬掉落）。' },
    { id: 'vishnu',     numeral: 'III',  name: '毗濕奴',     title: '護世聖主',   series: 'indian_divine_realm',     rarity: 'SSR', stats: { maxHp: 64, armor: 40 },            desc: '手持法輪與法螺守護三界平衡的至高護世神（終局首領專屬掉落）。' },
    { id: 'lakshmi',    numeral: 'IV',   name: '拉克什米',   title: '蓮華福神',   series: 'indian_divine_realm',     rarity: 'SSR', stats: { spellDmgPct: 9, lifeRegen: 6 },    desc: '踏蓮而生、賜予無盡祝福與生機的吉祥天女（終局首領專屬掉落）。' },

    // SR — 14_Elite_Monsters (Normal Dungeon Drops — Pending Custom VFX)
    { id: 'hobgoblin_captain', numeral: 'I',  name: '大地精隊長', title: '鐵血戰酋', series: 'elite_monsters', rarity: 'SR', stats: { physDmgFlat: 8, armor: 26 },   desc: '身披重甲號令魔窟軍團的精銳大地精戰酋。' },
    { id: 'ogre',              numeral: 'II', name: '食人魔',     title: '碎岩巨煞', series: 'elite_monsters', rarity: 'SR', stats: { maxHp: 46, physDmgFlat: 7 },   desc: '揮舞巨棒撼動山谷的蠻荒食人巨怪。' },
    { id: 'harpy',             numeral: 'III',name: '鷹身女妖',   title: '裂風妖翼', series: 'elite_monsters', rarity: 'SR', stats: { atkSpdPct: 7, moveSpdPct: 6 }, desc: '自峭壁俯衝撕裂獵物的狂風翼妖。' },
    { id: 'basilisk',          numeral: 'IV', name: '石化蛇怪',   title: '毒瞳邪蜥', series: 'elite_monsters', rarity: 'SR', stats: { critChance: 4, allResist: 5 }, desc: '雙瞳凝視即可令生靈化為焦石的劇毒魔蜥。' },

    // SR — 15_Guardian_Spirits (Normal Dungeon Drops — Pending Custom VFX)
    { id: 'river_nymph',       numeral: 'I',  name: '河畔水精',   title: '碧波靈女', series: 'guardian_spirits', rarity: 'SR', stats: { maxMp: 30, lifeRegen: 4 },   desc: '棲息於聖泉清流、以水紋治癒萬物的精靈。' },
    { id: 'forest_dryad',      numeral: 'II', name: '森之樹精',   title: '翠蔭靈木', series: 'guardian_spirits', rarity: 'SR', stats: { maxHp: 42, cdrPct: 4 },      desc: '與古林共生、喚起藤蔓守護聖域的樹靈。' },
    { id: 'stone_golem',       numeral: 'III',name: '岩石魔像',   title: '磐石巨衛', series: 'guardian_spirits', rarity: 'SR', stats: { armor: 34, allResist: 5 },   desc: '刻滿遠古符文、巋然不動的聖殿巨岩守衛。' },
    { id: 'wind_sprite',       numeral: 'IV', name: '疾風精靈',   title: '蒼嵐微靈', series: 'guardian_spirits', rarity: 'SR', stats: { moveSpdPct: 7, atkSpdPct: 6 },desc: '乘風穿梭於林梢雲海之間的靈動風精。' },

    // R — 16_Lowtier_Monsters (Normal Dungeon Drops — Pending Custom VFX)
    { id: 'goblin_scout',      numeral: 'I',  name: '哥布林斥候', title: '暗影游兵', series: 'lowtier_monsters', rarity: 'R', stats: { moveSpdPct: 5, critChance: 2 },desc: '潛伏於幽暗地穴、擅長突襲的狡猾斥候。' },
    { id: 'orc_warrior',       numeral: 'II', name: '獸人戰士',   title: '蠻斧先鋒', series: 'lowtier_monsters', rarity: 'R', stats: { physDmgFlat: 6, maxHp: 24 },   desc: '怒吼衝鋒於魔軍前列的粗獷獸人戰士。' },
    { id: 'imp',               numeral: 'III',name: '小惡魔',     title: '硫磺頑魔', series: 'lowtier_monsters', rarity: 'R', stats: { spellDmgPct: 4, cdrPct: 3 },   desc: '戲耍炙熱火星與惡作劇詛咒的低階炎魔。' },
    { id: 'cave_spider',       numeral: 'IV', name: '洞穴毒蛛',   title: '幽網獵手', series: 'lowtier_monsters', rarity: 'R', stats: { atkSpdPct: 5, lifeSteal: 1 },  desc: '於漆黑溶洞編織劇毒蛛網的潛伏魔蛛。' },

    // R — 17_Elements_Undead (Normal Dungeon Drops — Pending Custom VFX)
    { id: 'fire_elemental',    numeral: 'I',  name: '火焰元素',   title: '熾炎初靈', series: 'elements_undead',  rarity: 'R', stats: { spellDmgPct: 5, critChance: 2 },desc: '由純粹熾熱魔火凝聚而成的狂躁元素體。' },
    { id: 'ice_elemental',     numeral: 'II', name: '寒冰元素',   title: '霜華初靈', series: 'elements_undead',  rarity: 'R', stats: { armor: 20, maxMp: 22 },        desc: '散發極寒冰霧的結晶霜靈。' },
    { id: 'skeleton_archer',   numeral: 'III',name: '骷髏弓手',   title: '枯骨冷箭', series: 'elements_undead',  rarity: 'R', stats: { atkSpdPct: 5, physDmgFlat: 5 },desc: '於古戰場甦醒、拉響亡靈短弓的骸骨射手。' },
    { id: 'wraith',            numeral: 'IV', name: '怨靈',       title: '幽冥游魂', series: 'elements_undead',  rarity: 'R', stats: { lifeSteal: 1, moveSpdPct: 5 }, desc: '徘徊於墓穴寒霧中汲取生機的無形幽魂。' }
  ];

  function rarityBadgeHtml(rarityCode) {
    const rm = RARITY_META[rarityCode || 'R'] || RARITY_META.R;
    return `<span class="tarot-rarity-pill rarity-${rm.code}" style="background:${rm.bg};border-color:${rm.border};color:${rm.color}">${rm.code}</span>`;
  }

  function rollDropCardId(source, isGreedBoss) {
    const byRarity = (r) => TAROT_CARDS.filter(c => (c.rarity || 'R') === r);
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)].id;
    const roll = Math.random();
    if (source === 'endgame') {
      const urChance = isGreedBoss ? 0.12 : 0.08;
      const ssrChance = isGreedBoss ? 0.24 : 0.18;
      if (roll < urChance) return pick(byRarity('UR'));
      if (roll < urChance + ssrChance) return pick(byRarity('SSR'));
      if (roll < urChance + ssrChance + 0.44) return pick(byRarity('SR'));
      return pick(byRarity('R'));
    }
    return roll < 0.72 ? pick(byRarity('R')) : pick(byRarity('SR'));
  }

  const CARD_MAP = {};
  const SERIES_MAP = {};
  TAROT_SERIES.forEach(s => { SERIES_MAP[s.id] = s; });
  TAROT_CARDS.forEach(c => { CARD_MAP[c.id] = c; });

  const TIER_SKILL_META = {
    1: {
      tier: 1,
      stageName: '一階・星諭初啟',
      cd: 11.0,
      mult: 2.75,
      radius: 175,
      buffDur: 0,
      buffDmgPct: 0,
      desc: '【第 1 段】金色星盤展開，4 張 3D 塔羅牌環繞收束引爆星諭衝擊（2.75× 傷）。'
    },
    2: {
      tier: 2,
      stageName: '二階・雙環聖槍',
      cd: 13.0,
      mult: 4.25,
      radius: 220,
      buffDur: 4.5,
      buffDmgPct: 24,
      desc: '【第 1→2 段連攜】星諭衝擊後進階展開 8 牌雙層星陣並傾瀉 8 道黃金聖槍（4.25× 傷＋4.5 秒 +24% 增傷）。'
    },
    3: {
      tier: 3,
      stageName: '三階・天罰超新星',
      cd: 15.0,
      mult: 6.50,
      radius: 275,
      buffDur: 6.5,
      buffDmgPct: 40,
      desc: '【第 1→2→3 段終極連攜】12 牌天穹王冠降臨＋聖槍齊射＋三道神罰天柱引爆全域超新星（6.50× 傷＋6.5 秒 +40% 增傷）。'
    }
  };

  let _uidSeq = 1;
  function genUid() {
    return 'tc_' + Date.now().toString(36) + '_' + (_uidSeq++);
  }

  function createEmptyTarotState(grantStarter) {
    const t = { slots: new Array(12).fill(null), bag: [], collection: {}, starterGranted: false };
    if (grantStarter) grantStarterPack(t);
    return t;
  }

  function ensureTarotState(player) {
    if (!player) return null;
    if (!player.tarot || !Array.isArray(player.tarot.slots)) {
      player.tarot = createEmptyTarotState(true);
    }
    while (player.tarot.slots.length < 12) player.tarot.slots.push(null);
    if (!Array.isArray(player.tarot.bag)) player.tarot.bag = [];
    if (!player.tarot.collection) player.tarot.collection = {};
    if (!player.tarot.starterGranted) grantStarterPack(player.tarot);
    return player.tarot;
  }

  function addCardToState(tarot, cardId, stars) {
    if (!CARD_MAP[cardId]) return null;
    const st = Math.max(0, Math.min(MAX_STARS, stars || 0));
    const entry = { uid: genUid(), cardId, stars: st };
    tarot.bag.push(entry);
    const col = tarot.collection[cardId] || { owned: true, maxStars: 0, count: 0 };
    col.owned = true;
    col.maxStars = Math.max(col.maxStars || 0, st);
    col.count = (col.count || 0) + 1;
    tarot.collection[cardId] = col;
    return entry;
  }

  function grantStarterPack(tarot) {
    if (tarot.starterGranted) return;
    tarot.starterGranted = true;
    ['zeus', 'hera', 'poseidon', 'hades', 'zeus'].forEach(cid => addCardToState(tarot, cid, 0));
  }

  function starString(stars) {
    const s = Math.max(0, Math.min(MAX_STARS, stars || 0));
    if (s === 0) return '☆☆☆';
    return '★'.repeat(s) + '☆'.repeat(MAX_STARS - s);
  }

  function formatCardStats(cardId, stars) {
    const c = CARD_MAP[cardId];
    if (!c) return '';
    const mult = STAR_STAT_MULT[Math.max(0, Math.min(MAX_STARS, stars || 0))];
    const labels = {
      dmgPct: ['全傷害', '%'], spellDmgPct: ['法術增傷', '%'], physDmgFlat: ['物理傷害', ''],
      critChance: ['暴擊率', '%'], atkSpdPct: ['攻速', '%'], moveSpdPct: ['移速', '%'],
      maxHp: ['生命', ''], maxMp: ['魔力', ''], armor: ['護甲', ''],
      allResist: ['全抗性', '%'], lifeSteal: ['吸血', '%'], lifeRegen: ['回血/秒', ''], cdrPct: ['冷卻縮減', '%']
    };
    return Object.entries(c.stats).map(([k, v]) => {
      const [lbl, suf] = labels[k] || [k, ''];
      return `${lbl} +${Math.round(v * mult)}${suf}`;
    }).join('・');
  }

  /* ==================== ROW RESONANCE (Q / W / E / R MAPPING) ==================== */
  function evaluateResonance(tarot) {
    const rows = [];
    let bestTier = 0;
    let bestRow = null;
    let activeCount = 0;

    for (let r = 0; r < 3; r++) {
      const slice = tarot.slots.slice(r * 4, r * 4 + 4);
      const filled = slice.filter(Boolean);
      let activeSeries = null;
      let totalStars = 0;
      let tier = 0;
      if (filled.length === 4) {
        const s0 = CARD_MAP[filled[0].cardId] && CARD_MAP[filled[0].cardId].series;
        const uniqIds = new Set(filled.map(x => x.cardId));
        if (s0 && uniqIds.size === 4 && filled.every(x => CARD_MAP[x.cardId] && CARD_MAP[x.cardId].series === s0)) {
          activeSeries = SERIES_MAP[s0];
          totalStars = filled.reduce((acc, x) => acc + (x.stars || 0), 0);
          if (totalStars <= 3) tier = 1;
          else if (totalStars <= 6) tier = 2;
          else tier = 3;
          activeCount++;
        }
      }
      const baseMeta = tier > 0 ? TIER_SKILL_META[tier] : null;
      const skill = (activeSeries && baseMeta) ? Object.assign({}, baseMeta, {
        key: ROW_KEYS[r],
        name: `${activeSeries.skillPrefix}・${baseMeta.stageName}`,
        shortName: `${activeSeries.skillPrefix}`,
        leadCardId: filled[0].cardId,
        cardIds: filled.map(x => x.cardId),
        series: activeSeries
      }) : null;

      const rowInfo = { rowIdx: r, key: ROW_KEYS[r], filledCount: filled.length, activeSeries, totalStars, tier, cards: slice, skill };
      rows.push(rowInfo);
      if (tier > bestTier) { bestTier = tier; bestRow = rowInfo; }
    }

    // Slot 3 ([R]): Grand Convergence unlocks when >= 2 rows are active (or any row reaches Tier 3)!
    const rUnlocked = (activeCount >= 2 || bestTier >= 3) && !!bestRow;
    const rTier = activeCount >= 3 ? 3 : (bestTier >= 3 ? 3 : 2);
    const rSkill = rUnlocked ? Object.assign({}, TIER_SKILL_META[rTier], {
      key: 'R',
      cd: 18.0,
      mult: rTier === 3 ? 7.8 : 5.2,
      radius: 290,
      name: `終極共鳴・萬神天罰 (${rTier}階)`,
      shortName: '萬神天罰',
      leadCardId: bestRow.cards[0].cardId,
      cardIds: rows.filter(r => r.skill).reduce((arr, r) => arr.concat(r.cards.filter(Boolean).map(c => c.cardId)), []),
      series: bestRow.activeSeries,
      desc: '匯聚神諭盤多重星陣之力，連貫釋放最高階段神罰超新星！'
    }) : null;

    // 4-slot Q/W/E/R descriptor array
    const qwerSlots = [
      { idx: 0, key: 'Q', rowIdx: 0, active: !!rows[0].skill, tier: rows[0].tier, totalStars: rows[0].totalStars, series: rows[0].activeSeries, skill: rows[0].skill },
      { idx: 1, key: 'W', rowIdx: 1, active: !!rows[1].skill, tier: rows[1].tier, totalStars: rows[1].totalStars, series: rows[1].activeSeries, skill: rows[1].skill },
      { idx: 2, key: 'E', rowIdx: 2, active: !!rows[2].skill, tier: rows[2].tier, totalStars: rows[2].totalStars, series: rows[2].activeSeries, skill: rows[2].skill },
      { idx: 3, key: 'R', rowIdx: -1, active: !!rSkill,       tier: rSkill ? rTier : 0, totalStars: bestRow ? bestRow.totalStars : 0, series: bestRow ? bestRow.activeSeries : null, skill: rSkill }
    ];

    return { rows, qwerSlots, activeCount, bestTier, bestRow, activeSkill: bestRow ? bestRow.skill : null };
  }

  function computeTarotBonus(player) {
    const bonus = {
      dmgPct: 0, spellDmgPct: 0, physDmgFlat: 0, critChance: 0, atkSpdPct: 0,
      moveSpdPct: 0, maxHp: 0, maxHpPct: 0, maxMp: 0, armor: 0, armorPct: 0,
      allResist: 0, lifeSteal: 0, lifeRegen: 0, cdrPct: 0
    };
    const tarot = ensureTarotState(player);
    if (!tarot) return bonus;
    for (const slot of tarot.slots) {
      if (!slot || !CARD_MAP[slot.cardId]) continue;
      const mult = STAR_STAT_MULT[Math.max(0, Math.min(MAX_STARS, slot.stars || 0))];
      const st = CARD_MAP[slot.cardId].stats;
      for (const k in st) {
        if (bonus[k] !== undefined) bonus[k] += Math.round(st[k] * mult);
      }
    }
    const res = evaluateResonance(tarot);
    for (const row of res.rows) {
      if (row.activeSeries && row.activeSeries.setStats) {
        const tierMul = row.tier === 3 ? 1.8 : (row.tier === 2 ? 1.35 : 1.0);
        for (const k in row.activeSeries.setStats) {
          if (bonus[k] !== undefined) bonus[k] += Math.round(row.activeSeries.setStats[k] * tierMul);
        }
      }
    }
    return bonus;
  }

  function fuseCard(player, mainUid) {
    const tarot = ensureTarotState(player);
    const mainIdx = tarot.bag.findIndex(c => c.uid === mainUid);
    if (mainIdx < 0) return { ok: false, msg: '找不到主卡' };
    const mainCard = tarot.bag[mainIdx];
    if (mainCard.stars >= MAX_STARS) return { ok: false, msg: '該塔羅卡已達最高 3 星！' };

    const dupes = tarot.bag
      .map((c, idx) => ({ c, idx }))
      .filter(x => x.c.uid !== mainUid && x.c.cardId === mainCard.cardId)
      .sort((a, b) => (a.c.stars || 0) - (b.c.stars || 0));
    if (!dupes.length) return { ok: false, msg: '背包中沒有相同卡牌可供融合' };

    const fodder = dupes[0];
    tarot.bag.splice(fodder.idx, 1);

    const rate = FUSION_RATES[mainCard.stars] || 0.12;
    const success = Math.random() < rate;
    const def = CARD_MAP[mainCard.cardId];
    if (success) {
      mainCard.stars++;
      const col = tarot.collection[mainCard.cardId] || { owned: true, maxStars: 0, count: 1 };
      col.maxStars = Math.max(col.maxStars || 0, mainCard.stars);
      tarot.collection[mainCard.cardId] = col;
      return {
        ok: true, upgraded: true, newStars: mainCard.stars, cardId: mainCard.cardId,
        msg: `融合成功！【${def.name}】升星至 ${mainCard.stars}★（成功率 ${Math.round(rate * 100)}%）`
      };
    } else {
      return {
        ok: true, upgraded: false, newStars: mainCard.stars, cardId: mainCard.cardId,
        msg: `融合未成功（成功率 ${Math.round(rate * 100)}%），消耗 1 張重複【${def.name}】，主卡已保留。`
      };
    }
  }

  /* ==================== INTERACTIVE TAROT MODAL UI (3×4 ALTAR / BAG / COLLECTION) ==================== */
  let _activeTab = 'altar';
  let _pickingSlot = null;
  let _inspectSlot = null;
  let _lastFlipSlot = -1;
  let _lastFlipDir = 'in';

  let _lastActivatedRow = -1;
  function getArt(key) {
    const map = global.ACRITO_TAROT_ART || {};
    if (key && map[key]) return map[key];
    if (key && key !== 'back' && typeof global.ensureTarotArtLoaded === 'function') {
      global.ensureTarotArtLoaded([key]);
    }
    return map.back || '';
  }
  function rarityBadgeHtml(rarity) {
    const r = rarity || 'R';
    return `<span class="tarot-rarity-badge r-${r}">${r}</span>`;
  }

  function renderModal(bodyEl, player, hooks) {
    const tarot = ensureTarotState(player);
    const res = evaluateResonance(tarot);
    const ownedCount = TAROT_CARDS.filter(c => tarot.collection[c.id] && tarot.collection[c.id].owned).length;
    const backArt = getArt('back');
    if (_activeTab === 'collection' && typeof global.preloadAllTarotArt === 'function') {
      global.preloadAllTarotArt();
    } else if (typeof global.ensureTarotArtLoaded === 'function') {
      const ids = [];
      (tarot.slots || []).forEach(s => { if (s && s.cardId) ids.push(s.cardId); });
      (tarot.bag || []).forEach(b => { if (b && b.cardId) ids.push(b.cardId); });
      if (ids.length) global.ensureTarotArtLoaded(ids);
    }

    const notifyChange = () => { if (hooks && hooks.onChange) hooks.onChange(); };
    const toast = (msg) => { if (hooks && hooks.showToast) hooks.showToast(msg); };
    const sfx = (kind) => { if (hooks && hooks.playSfx) hooks.playSfx(kind); };

    const tabBarHtml = `
      <div class="tarot-top-tabs">
        <div class="tarot-tabs-left">
          <button class="tarot-tab-btn ${_activeTab === 'altar' ? 'active' : ''}" data-ttab="altar">✦ 神諭盤 (12格)</button>
          <button class="tarot-tab-btn ${_activeTab === 'bag' ? 'active' : ''}" data-ttab="bag">卡背包 (${tarot.bag.length})</button>
          <button class="tarot-tab-btn ${_activeTab === 'collection' ? 'active' : ''}" data-ttab="collection">收集圖鑑 (${ownedCount}/${TAROT_CARDS.length})</button>
        </div>
        <div class="tarot-tabs-right">
          <span class="tarot-gold-pill">金幣：${player.gold || 0} G</span>
          <button class="tarot-wish-btn" id="tarotWishBtn">✦ 神諭祈願 (120 G)</button>
        </div>
      </div>
    `;

    let contentHtml = '';
    if (_activeTab === 'altar') {
      const qwerSummary = res.qwerSlots.map(qs => {
        const lbl = qs.active ? `${qs.skill.shortName} (${qs.tier}階)` : (qs.key === 'R' ? '雙排/三階解鎖' : '未激活');
        return `<span class="tsb-qwer-chip ${qs.active ? 'on' : ''}"><b>[${qs.key}]</b> ${lbl}</span>`;
      }).join('');

      const skillBannerHtml = `
        <div class="tarot-skill-banner ${res.activeCount > 0 ? 'active' : ''}">
          <div class="tsb-left">
            <span class="tsb-tier-pill ${res.activeCount > 0 ? '' : 'locked'}">Q / W / E / R 塔羅神韻列</span>
            <div class="tsb-qwer-row">${qwerSummary}</div>
          </div>

        </div>
      `;

      const rowsHtml = res.rows.map((row) => {
        const rowBadge = row.activeSeries
          ? `<span class="tarot-row-badge active" style="border-color:${row.activeSeries.color};color:${row.activeSeries.color}">[${row.key}] ✦ ${row.activeSeries.name}・${row.totalStars}★ → ${row.tier} 階段連攜神韻已激活</span>`
          : `<span class="tarot-row-badge">[${row.key}] 第 ${row.rowIdx + 1} 排神諭陣列（已放 ${row.filledCount}/4）</span>`;

        const slotsHtml = row.cards.map((slot, cIdx) => {
          const sIdx = row.rowIdx * 4 + cIdx;
          const isEquipped = !!slot;
          const def = isEquipped ? CARD_MAP[slot.cardId] : null;
          const ser = def ? SERIES_MAP[def.series] : null;
          const isPicking = _pickingSlot === sIdx;
          const isInspecting = _inspectSlot === sIdx;
          const flipAnimClass = (_lastFlipSlot === sIdx) ? (_lastFlipDir === 'in' ? 'flip-in' : 'flip-out') : '';
          const rMeta = def ? (RARITY_META[def.rarity] || RARITY_META.R) : null;
          const rCol = rMeta ? rMeta.color : (ser ? ser.color : '#B88B44');
          return `
            <div class="tarot-slot-cell ${isEquipped ? 'has-card' : 'is-empty'} ${isPicking || isInspecting ? 'selected' : ''}" data-slot="${sIdx}" ${def ? `data-rarity="${def.rarity}" style="--card-rcol:${rCol}"` : ''}>
              <div class="tarot-card-3d ${isEquipped ? 'show-front' : 'show-back'} ${flipAnimClass}">
                <div class="tarot-face tarot-face-back">
                  <img src="${backArt}" alt="卡背" draggable="false"/>
                  <div class="tarot-empty-hint">+ 放入塔羅</div>
                </div>
                <div class="tarot-face tarot-face-front" ${def ? `style="box-shadow:0 0 16px ${rCol}48, inset 0 0 14px ${rCol}22;border-color:${rCol}"` : ''}>
                  ${isEquipped ? `<img src="${getArt(slot.cardId)}" data-tarot-art="${slot.cardId}" alt="${def.name}" draggable="false"/>` : ''}
                  ${isEquipped ? rarityBadgeHtml(def.rarity) : ''}
                  ${isEquipped ? `<div class="tarot-card-stars">${starString(slot.stars)}</div>` : ''}
                  ${isEquipped ? `<div class="tarot-card-foot"><span class="tcf-name" style="color:${rCol}">${def.name}</span><span class="tcf-ser" style="color:${ser.color}">${ser.name}</span></div>` : ''}
                </div>
              </div>
            </div>
          `;
        }).join('');

        const justAct = (_lastActivatedRow === row.rowIdx && row.activeSeries) ? 'just-activated' : '';
        return `
          <div class="tarot-row-block ${row.activeSeries ? 'row-active' : ''} ${justAct}" ${row.activeSeries ? `style="--altar-col:${row.activeSeries.color}"` : ''}>
            <div class="tarot-row-head">${rowBadge}</div>
            <div class="tarot-row-grid">${slotsHtml}</div>
          </div>
        `;
      }).join('');

      let drawerHtml = '';
      if (_pickingSlot !== null) {
        const sortedBag = tarot.bag.slice().sort((a, b) => (CARD_MAP[a.cardId].series.localeCompare(CARD_MAP[b.cardId].series)) || (b.stars - a.stars));
        const bagPicks = sortedBag.length
          ? sortedBag.map(item => {
              const def = CARD_MAP[item.cardId];
              const ser = SERIES_MAP[def.series];
              const rCol = (RARITY_META[def.rarity] && RARITY_META[def.rarity].color) || ser.color;
              return `
                <button class="tarot-pick-item" data-equip-uid="${item.uid}" data-rarity="${def.rarity}" style="--card-rcol:${rCol}">
                  <div class="tpi-thumb-wrap">
                    <img src="${getArt(item.cardId)}" data-tarot-art="${item.cardId}" alt="${def.name}" style="border-color:${rCol}"/>
                    ${rarityBadgeHtml(def.rarity)}
                  </div>
                  <div class="tpi-info">
                    <div class="tpi-name" style="color:${rCol}">${def.name} <span class="tpi-stars">${starString(item.stars)}</span></div>
                    <div class="tpi-ser" style="color:${ser.color}">${ser.name}</div>
                    <div class="tpi-stat">${formatCardStats(item.cardId, item.stars)}</div>
                  </div>
                </button>
              `;
            }).join('')
          : '<div class="tarot-empty-msg">卡背包目前為空，可點擊右上角「神諭祈願」或擊殺副本怪物／首領取得塔羅卡！</div>';
        drawerHtml = `
          <div class="tarot-popup-overlay" id="tarotPopupOverlay">
            <div class="tarot-popup-dialog">
              <div class="tarot-drawer-head">
                <span>✦ 選擇要放入【第 ${_pickingSlot + 1} 槽位】的塔羅卡</span>
                <button class="tarot-mini-btn" id="tarotCloseDrawer">×</button>
              </div>
              <div class="tarot-pick-grid">${bagPicks}</div>
            </div>
          </div>
        `;
      } else if (_inspectSlot !== null && tarot.slots[_inspectSlot]) {
        const eq = tarot.slots[_inspectSlot];
        const def = CARD_MAP[eq.cardId];
        const ser = SERIES_MAP[def.series];
        drawerHtml = `
          <div class="tarot-popup-overlay" id="tarotPopupOverlay">
            <div class="tarot-popup-dialog inspect-dialog">
              <div class="tarot-drawer-head">
                <span>✦ 已裝備塔羅詳情（第 ${_inspectSlot + 1} 槽位）</span>
                <button class="tarot-mini-btn" id="tarotCloseDrawer">×</button>
              </div>
              <div class="tarot-inspect-wrap">
                <div class="tarot-inspect-img-wrap">
                  <img class="tarot-inspect-img" src="${getArt(eq.cardId)}" data-tarot-art="${eq.cardId}" alt="${def.name}" style="border-color:${(RARITY_META[def.rarity] && RARITY_META[def.rarity].color) || ser.color}"/>
                  ${rarityBadgeHtml(def.rarity)}
                </div>
                <div class="tarot-inspect-meta">
                  <div class="tim-title" style="color:${(RARITY_META[def.rarity] && RARITY_META[def.rarity].color) || '#FFF0CC'}">${def.name}・${def.title} <span class="tpi-stars">${starString(eq.stars)}</span></div>
                  <div class="tim-ser" style="color:${ser.color}">系列：${ser.name}（${ser.enName}）</div>
                  <div class="tim-stat">${formatCardStats(eq.cardId, eq.stars)}</div>
                  <div class="tim-desc">${def.desc}</div>
                  <div class="tim-actions">
                    <button class="btn-bronze" id="tarotUnequipBtn" data-unequip-slot="${_inspectSlot}">翻牌取回背包</button>
                    <button class="tarot-mini-btn" id="tarotSwapBtn" data-swap-slot="${_inspectSlot}">更換卡牌</button>
                    <button class="tarot-mini-btn" id="tarotCloseDrawer">關閉</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
      }

      contentHtml = `${skillBannerHtml}<div class="tarot-altar-layout"><div class="tarot-rows-wrap">${rowsHtml}</div>${drawerHtml}</div>`;
    } else if (_activeTab === 'bag') {
      const countMap = {};
      tarot.bag.forEach(c => { countMap[c.cardId] = (countMap[c.cardId] || 0) + 1; });
      const sorted = tarot.bag.slice().sort((a, b) => (b.stars - a.stars) || CARD_MAP[a.cardId].series.localeCompare(CARD_MAP[b.cardId].series));

      const cardsHtml = sorted.length
        ? sorted.map(item => {
            const def = CARD_MAP[item.cardId];
            const ser = SERIES_MAP[def.series];
            const copies = countMap[item.cardId] || 1;
            const canFuse = copies >= 2 && item.stars < MAX_STARS;
            const ratePct = item.stars < MAX_STARS ? Math.round((FUSION_RATES[item.stars] || 0.12) * 100) : 0;
            const rCol = (RARITY_META[def.rarity] && RARITY_META[def.rarity].color) || ser.color;
            return `
              <div class="tarot-bag-card" data-rarity="${def.rarity}" style="--card-rcol:${rCol}">
                <div class="tbc-img-wrap" style="border-color:${rCol};box-shadow:0 0 12px ${rCol}38">
                  <img src="${getArt(item.cardId)}" data-tarot-art="${item.cardId}" alt="${def.name}"/>
                  ${rarityBadgeHtml(def.rarity)}
                  <div class="tarot-card-stars">${starString(item.stars)}</div>
                </div>
                <div class="tbc-body">
                  <div class="tbc-name" style="color:${rCol}">${def.name}</div>
                  <div class="tbc-ser" style="color:${ser.color}">${ser.name}</div>
                  <div class="tbc-stat">${formatCardStats(item.cardId, item.stars)}</div>
                  <div class="tbc-btns">
                    <button class="tarot-mini-btn gold" data-quick-equip="${item.uid}">放入空槽</button>
                    ${item.stars >= MAX_STARS
                      ? '<span class="tbc-max-tag">已滿星 3★</span>'
                      : `<button class="tarot-mini-btn fuse ${canFuse ? '' : 'disabled'}" data-fuse-uid="${item.uid}" ${canFuse ? '' : 'disabled'}>融合升星 (${ratePct}%)</button>`}
                  </div>
                </div>
              </div>
            `;
          }).join('')
        : '<div class="tarot-empty-msg">卡背包目前沒有未裝備的卡牌。可透過「神諭祈願」或擊殺怪物取得更多塔羅卡。</div>';

      contentHtml = `
        <div class="tarot-bag-tip">同 ID 相同卡牌可進行<strong>融合升星</strong>（最高 3★；0→1★ 35%、1→2★ 22%、2→3★ 12%，失敗僅消耗材料卡）。</div>
        <div class="tarot-bag-grid">${cardsHtml}</div>
      `;
    } else {
      const seriesBlocks = TAROT_SERIES.map(ser => {
        const sCards = TAROT_CARDS.filter(c => c.series === ser.id);
        const sOwned = sCards.filter(c => tarot.collection[c.id] && tarot.collection[c.id].owned).length;
        const grid = sCards.map(c => {
          const rec = tarot.collection[c.id];
          const unlocked = !!(rec && rec.owned);
          const rCol = (RARITY_META[c.rarity] && RARITY_META[c.rarity].color) || ser.color;
          return `
            <div class="tarot-col-card ${unlocked ? 'unlocked' : 'locked'}" data-rarity="${c.rarity}" style="--card-rcol:${rCol}">
              <div class="tcc-frame" style="border-color:${unlocked ? rCol : '#44382E'};${unlocked ? `box-shadow:0 0 12px ${rCol}35` : ''}">
                <img src="${unlocked ? getArt(c.id) : backArt}" ${unlocked ? `data-tarot-art="${c.id}"` : ''} alt="${c.name}"/>
                ${rarityBadgeHtml(c.rarity)}
                ${unlocked ? `<div class="tarot-card-stars">${starString(rec.maxStars || 0)}</div>` : '<div class="tcc-lock-badge">未獲得</div>'}
              </div>
              <div class="tcc-name" ${unlocked ? `style="color:${rCol}"` : ''}>${c.name}・${c.title}</div>
              <div class="tcc-meta">${unlocked ? `最高 ${rec.maxStars || 0}★・累計取得 ${rec.count || 1} 張` : '擊殺副本怪物／神諭祈願獲得'}</div>
            </div>
          `;
        }).join('');
        return `
          <div class="tarot-col-series">
            <div class="tcs-head">
              <span class="tcs-name" style="color:${ser.color}">✦ ${ser.name}（${ser.enName}）</span>
              <span class="tcs-count">收集進度：${sOwned} / ${sCards.length}｜套裝效果：${ser.setBonusText}</span>
            </div>
            <div class="tarot-col-grid">${grid}</div>
          </div>
        `;
      }).join('');
      contentHtml = `<div class="tarot-col-wrap">${seriesBlocks}</div>`;
    }

    bodyEl.innerHTML = `<div class="tarot-modal-root">${tabBarHtml}${contentHtml}</div>`;
    _lastFlipSlot = -1;
    _lastActivatedRow = -1;

    bodyEl.querySelectorAll('[data-ttab]').forEach(btn => {
      btn.addEventListener('click', () => {
        _activeTab = btn.dataset.ttab;
        _pickingSlot = null; _inspectSlot = null;
        renderModal(bodyEl, player, hooks);
      });
    });

    const wishBtn = bodyEl.querySelector('#tarotWishBtn');
    if (wishBtn) {
      wishBtn.addEventListener('click', () => {
        if ((player.gold || 0) < 120) { toast('金幣不足（需要 120 G）'); return; }
        player.gold -= 120;
        const pickId = rollDropCardId('normal', false);
        const pick = CARD_MAP[pickId];
        addCardToState(tarot, pick.id, 0);
        sfx('loot');
        toast(`神諭祈願獲得 [${pick.rarity}]【${pick.name}・${pick.title}】（${SERIES_MAP[pick.series].name}）！`);
        notifyChange();
        renderModal(bodyEl, player, hooks);
      });
    }

    bodyEl.querySelectorAll('.tarot-slot-cell').forEach(cell => {
      cell.addEventListener('click', () => {
        const sIdx = parseInt(cell.dataset.slot, 10);
        if (tarot.slots[sIdx]) {
          _pickingSlot = null;
          _inspectSlot = (_inspectSlot === sIdx) ? null : sIdx;
        } else {
          _inspectSlot = null;
          _pickingSlot = (_pickingSlot === sIdx) ? null : sIdx;
        }
        renderModal(bodyEl, player, hooks);
      });
    });

    const closeDrawer = bodyEl.querySelector('#tarotCloseDrawer');
    if (closeDrawer) closeDrawer.addEventListener('click', () => { _pickingSlot = null; _inspectSlot = null; renderModal(bodyEl, player, hooks); });
    const popOv = bodyEl.querySelector('#tarotPopupOverlay');
    if (popOv) popOv.addEventListener('click', (e) => { if (e.target === popOv) { _pickingSlot = null; _inspectSlot = null; renderModal(bodyEl, player, hooks); } });

    bodyEl.querySelectorAll('[data-equip-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (_pickingSlot === null) return;
        const uid = btn.dataset.equipUid;
        const bIdx = tarot.bag.findIndex(c => c.uid === uid);
        if (bIdx < 0) return;
        const targetRowIdx = Math.floor(_pickingSlot / 4);
        const beforeRes = evaluateResonance(tarot).rows[targetRowIdx];
        const cardObj = tarot.bag.splice(bIdx, 1)[0];
        if (tarot.slots[_pickingSlot]) tarot.bag.push(tarot.slots[_pickingSlot]);
        tarot.slots[_pickingSlot] = cardObj;
        const afterRes = evaluateResonance(tarot).rows[targetRowIdx];
        const activatedNow = !!(afterRes && afterRes.activeSeries && (!beforeRes || !beforeRes.activeSeries || afterRes.tier > beforeRes.tier));
        _lastFlipSlot = _pickingSlot; _lastFlipDir = 'in';
        _lastActivatedRow = activatedNow ? targetRowIdx : -1;
        _pickingSlot = null; _inspectSlot = null;
        if (activatedNow) {
          sfx('levelUp');
          toast(`✦ 祭壇共鳴激活！【${afterRes.activeSeries.name}】${afterRes.tier} 階神韻已覺醒！`);
        } else {
          sfx('magic');
        }
        notifyChange();
        renderModal(bodyEl, player, hooks);
      });
    });

    const unequipBtn = bodyEl.querySelector('#tarotUnequipBtn');
    if (unequipBtn) {
      unequipBtn.addEventListener('click', () => {
        const sIdx = parseInt(unequipBtn.dataset.unequipSlot, 10);
        const eq = tarot.slots[sIdx];
        if (!eq) return;
        const cardEl = bodyEl.querySelector(`.tarot-slot-cell[data-slot="${sIdx}"] .tarot-card-3d`);
        sfx('uiClick');
        const finalize = () => {
          tarot.slots[sIdx] = null;
          tarot.bag.push(eq);
          _inspectSlot = null; _lastFlipSlot = sIdx; _lastFlipDir = 'out';
          notifyChange();
          renderModal(bodyEl, player, hooks);
        };
        const ov = bodyEl.querySelector('#tarotPopupOverlay');
        if (ov) ov.remove();
        if (cardEl) {
          cardEl.classList.remove('show-front', 'flip-in');
          cardEl.classList.add('show-back', 'flip-out');
          setTimeout(finalize, 460);
        } else finalize();
      });
    }

    const swapBtn = bodyEl.querySelector('#tarotSwapBtn');
    if (swapBtn) {
      swapBtn.addEventListener('click', () => {
        const sIdx = parseInt(swapBtn.dataset.swapSlot, 10);
        _inspectSlot = null; _pickingSlot = sIdx;
        renderModal(bodyEl, player, hooks);
      });
    }

    bodyEl.querySelectorAll('[data-quick-equip]').forEach(btn => {
      btn.addEventListener('click', () => {
        const emptyIdx = tarot.slots.findIndex(s => !s);
        if (emptyIdx < 0) { toast('神諭盤 12 個槽位已滿，請先取回或更換卡牌'); return; }
        const uid = btn.dataset.quickEquip;
        const bIdx = tarot.bag.findIndex(c => c.uid === uid);
        if (bIdx < 0) return;
        const targetRowIdx = Math.floor(emptyIdx / 4);
        const beforeRes = evaluateResonance(tarot).rows[targetRowIdx];
        tarot.slots[emptyIdx] = tarot.bag.splice(bIdx, 1)[0];
        const afterRes = evaluateResonance(tarot).rows[targetRowIdx];
        const activatedNow = !!(afterRes && afterRes.activeSeries && (!beforeRes || !beforeRes.activeSeries || afterRes.tier > beforeRes.tier));
        _activeTab = 'altar'; _lastFlipSlot = emptyIdx; _lastFlipDir = 'in';
        _lastActivatedRow = activatedNow ? targetRowIdx : -1;
        if (activatedNow) {
          sfx('levelUp');
          toast(`✦ 祭壇共鳴激活！【${afterRes.activeSeries.name}】${afterRes.tier} 階神韻已覺醒！`);
        } else {
          sfx('magic');
        }
        notifyChange();
        renderModal(bodyEl, player, hooks);
      });
    });

    bodyEl.querySelectorAll('[data-fuse-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        const resF = fuseCard(player, btn.dataset.fuseUid);
        toast(resF.msg);
        sfx(resF.upgraded ? 'levelUp' : 'forge');
        notifyChange();
        renderModal(bodyEl, player, hooks);
      });
    });
  }

  /* ==================== HUD 3D CARD-FLIP CUT-IN ON CAST ==================== */
  let _cutInTimer = null;
  function showCastCutIn(tier, seriesDef, leadCardId, skillName) {
    let el = document.getElementById('tarotCastCutIn');
    if (!el) {
      el = document.createElement('div');
      el.id = 'tarotCastCutIn';
      el.className = 'tarot-cast-cutin';
      el.innerHTML = `
        <div class="tci-card-stage">
          <div class="tci-card-3d" id="tciCard3D">
            <div class="tci-face tci-back"><img id="tciBackImg" alt=""/></div>
            <div class="tci-face tci-front"><img id="tciFrontImg" alt=""/></div>
          </div>
        </div>
        <div class="tci-text">
          <div class="tci-tier" id="tciTier"></div>
          <div class="tci-title" id="tciTitle"></div>
        </div>
      `;
      document.body.appendChild(el);
    }
    const backImg = el.querySelector('#tciBackImg');
    const frontImg = el.querySelector('#tciFrontImg');
    const c3d = el.querySelector('#tciCard3D');
    const tierEl = el.querySelector('#tciTier');
    const titleEl = el.querySelector('#tciTitle');
    if (backImg) backImg.src = getArt('back');
    if (frontImg) frontImg.src = getArt(leadCardId || 'zeus');
    if (tierEl) tierEl.textContent = `✦ ${seriesDef ? seriesDef.name : '希臘眾神'}・${tier} 階段連攜神韻 ✦`;
    if (titleEl) titleEl.textContent = skillName || (TIER_SKILL_META[tier] && TIER_SKILL_META[tier].stageName) || '神諭裁決';

    el.classList.remove('show');
    if (c3d) c3d.classList.remove('flipped');
    void el.offsetWidth;
    el.classList.add('show');
    setTimeout(() => { if (c3d) c3d.classList.add('flipped'); }, 80);
    clearTimeout(_cutInTimer);
    _cutInTimer = setTimeout(() => { el.classList.remove('show'); }, 1750);
  }

  /* ==================== CHAINED ESCALATING 3-PHASE AAA 3D VFX ====================
   * Tier 1 (1.30s): Phase 1 [0.00 -> 1.30] (4-card orbit -> golden astrolabe burst)
   * Tier 2 (2.15s): Phase 1 [0.00 -> 0.85] -> CHAINS INTO Phase 2 [0.75 -> 2.15] (8-card twin halo + 8 sky lances + secondary shock dome!)
   * Tier 3 (3.00s): Phase 1 [0.00 -> 0.80] -> Phase 2 [0.72 -> 1.65] -> CHAINS INTO Phase 3 [1.55 -> 3.00] (12-card sky crown + triple god pillars + massive supernova!)
   * ================================================================================ */
  let _vfxCache = null;
  function getVfxShared() {
    if (_vfxCache) return _vfxCache;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.translate(128, 128);
    const rg = ctx.createRadialGradient(0, 0, 10, 0, 0, 124);
    rg.addColorStop(0, 'rgba(255, 244, 196, 0.55)');
    rg.addColorStop(0.55, 'rgba(218, 165, 58, 0.28)');
    rg.addColorStop(0.88, 'rgba(245, 206, 102, 0.82)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(0, 0, 124, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FFF0B8';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(0, 0, 114, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 38, Math.sin(a) * 38);
      ctx.lineTo(Math.cos(a) * 114, Math.sin(a) * 114);
      ctx.stroke();
    }
    const sealTex = new THREE.CanvasTexture(c);
    _vfxCache = {
      sealTex,
      cardGeo: new THREE.BoxGeometry(20, 32, 1.6),
      lanceGeo: new THREE.ConeGeometry(8.5, 105, 6),
      shardGeo: new THREE.OctahedronGeometry(1, 0),
      domeGeo: new THREE.SphereGeometry(1, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      cylGeo: new THREE.CylinderGeometry(1, 1, 1, 20, 1, true),
      torusGeo: new THREE.TorusGeometry(1, 0.045, 8, 36),
      discGeo: new THREE.PlaneGeometry(2, 2)
    };
    _vfxCache.discGeo.rotateX(-Math.PI / 2);
    _vfxCache.cylGeo.translate(0, 0.5, 0);
    return _vfxCache;
  }

  function createResonanceVFX(tier, options) {
    if (typeof window !== 'undefined' && window.AAATarotVFX && typeof window.AAATarotVFX.create === 'function') {
      return window.AAATarotVFX.create(tier, options);
    }
    const sh = getVfxShared();
    const tLevel = Math.max(1, Math.min(3, tier || 1));
    const opts = options || {};
    const R = opts.radius || (tLevel === 3 ? 275 : (tLevel === 2 ? 220 : 175));
    const accent = opts.accentHex || 0xF5D06B;
    const secondary = opts.secondaryHex || 0x5CE6FF;
    const duration = tLevel === 3 ? 2.95 : (tLevel === 2 ? 2.15 : 1.30);

    const group = new THREE.Group();
    group.name = 'tarot_chained_t' + tLevel;
    const disposables = [];
    const track = (obj) => {
      if (obj && obj.material) disposables.push(obj.material);
      return obj;
    };

    // --- PHASE 1 ASSETS (ALL TIERS 1, 2, 3) ---
    const seal1Mat = new THREE.MeshBasicMaterial({
      map: sh.sealTex, color: accent, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const seal1 = track(new THREE.Mesh(sh.discGeo, seal1Mat));
    seal1.scale.setScalar(R * 0.85); seal1.position.y = 2.4;
    group.add(seal1);

    const p1CardMat = new THREE.MeshBasicMaterial({ color: 0xFFE89E, transparent: true, opacity: 0.96 });
    const p1Cards = [];
    for (let i = 0; i < 4; i++) {
      const cm = track(new THREE.Mesh(sh.cardGeo, p1CardMat));
      group.add(cm);
      p1Cards.push({ m: cm, a0: (i / 4) * Math.PI * 2 });
    }

    const p1DomeMat = new THREE.MeshBasicMaterial({
      color: accent, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const p1Dome = track(new THREE.Mesh(sh.domeGeo, p1DomeMat));
    p1Dome.visible = false;
    group.add(p1Dome);

    const p1ShardMat = new THREE.MeshBasicMaterial({ color: 0xFFF3BF, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const p1Shards = [];
    for (let i = 0; i < 12; i++) {
      const sm = track(new THREE.Mesh(sh.shardGeo, p1ShardMat));
      sm.scale.set(6, 12, 6); sm.visible = false;
      group.add(sm);
      const a = (i / 12) * Math.PI * 2;
      p1Shards.push({ m: sm, vx: Math.cos(a) * 165, vy: 145 + (i % 3) * 45, vz: Math.sin(a) * 165 });
    }

    // --- PHASE 2 ASSETS (TIERS 2 & 3 — CHAINS RIGHT AFTER PHASE 1 CLIMAX!) ---
    let seal2 = null, seal2Mat = null, p2Cards = [], p2CardMat = null, p2Lances = [], p2LanceMat = null, p2Ring = null, p2RingMat = null;
    if (tLevel >= 2) {
      seal2Mat = new THREE.MeshBasicMaterial({
        map: sh.sealTex, color: secondary, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      seal2 = track(new THREE.Mesh(sh.discGeo, seal2Mat));
      seal2.scale.setScalar(R * 1.12); seal2.position.y = 3.2; seal2.visible = false;
      group.add(seal2);

      p2CardMat = new THREE.MeshBasicMaterial({ color: secondary, transparent: true, opacity: 0 });
      for (let i = 0; i < 8; i++) {
        const cm = track(new THREE.Mesh(sh.cardGeo, p2CardMat));
        cm.visible = false;
        group.add(cm);
        p2Cards.push({ m: cm, a0: (i / 8) * Math.PI * 2, layer: i % 2 });
      }

      p2LanceMat = new THREE.MeshBasicMaterial({ color: 0xFFF6C8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      for (let i = 0; i < 8; i++) {
        const lm = track(new THREE.Mesh(sh.lanceGeo, p2LanceMat));
        lm.rotation.x = Math.PI; lm.visible = false;
        group.add(lm);
        const a = (i / 8) * Math.PI * 2 + 0.25;
        const rad = R * (0.34 + (i % 2) * 0.34);
        p2Lances.push({ m: lm, tx: Math.cos(a) * rad, tz: Math.sin(a) * rad, delay: (i % 4) * 0.05 });
      }

      p2RingMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      p2Ring = track(new THREE.Mesh(sh.torusGeo, p2RingMat));
      p2Ring.rotation.x = Math.PI / 2; p2Ring.position.y = 18; p2Ring.visible = false;
      group.add(p2Ring);
    }

    // --- PHASE 3 ASSETS (TIER 3 ONLY — CHAINS RIGHT AFTER PHASE 2 INTO GODLIKE SUPERNOVA!) ---
    let p3Cards = [], p3CardMat = null, p3Pillars = [], p3PillarMat = null, p3SuperDome = null, p3SuperDomeMat = null, p3Shards = [], p3ShardMat = null;
    if (tLevel >= 3) {
      p3CardMat = new THREE.MeshBasicMaterial({ color: 0xFFF2B2, transparent: true, opacity: 0 });
      for (let i = 0; i < 12; i++) {
        const cm = track(new THREE.Mesh(sh.cardGeo, p3CardMat));
        cm.scale.setScalar(1.35); cm.visible = false;
        group.add(cm);
        p3Cards.push({ m: cm, a0: (i / 12) * Math.PI * 2 });
      }

      p3PillarMat = new THREE.MeshBasicMaterial({ color: 0xFFF6CC, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      // Central colossal Pantheon pillar + 3 orbiting secondary pillars
      for (let i = 0; i < 4; i++) {
        const pm = track(new THREE.Mesh(sh.cylGeo, p3PillarMat));
        pm.visible = false;
        group.add(pm);
        p3Pillars.push({ m: pm, isCenter: i === 0, a0: ((i - 1) / 3) * Math.PI * 2 });
      }

      p3SuperDomeMat = new THREE.MeshBasicMaterial({ color: secondary, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      p3SuperDome = track(new THREE.Mesh(sh.domeGeo, p3SuperDomeMat));
      p3SuperDome.visible = false;
      group.add(p3SuperDome);

      p3ShardMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      for (let i = 0; i < 28; i++) {
        const sm = track(new THREE.Mesh(sh.shardGeo, p3ShardMat));
        sm.scale.set(8, 16, 8); sm.visible = false;
        group.add(sm);
        const a = (i / 28) * Math.PI * 2;
        const sp = 180 + (i % 4) * 58;
        p3Shards.push({ m: sm, vx: Math.cos(a) * sp, vy: 180 + (i % 3) * 65, vz: Math.sin(a) * sp });
      }
    }

    let elapsed = 0;
    let disposed = false;
    return {
      group,
      duration,
      effectiveRadius: R,
      get elapsed() { return elapsed; },
      get finished() { return disposed || elapsed >= duration; },
      update(dt) {
        if (disposed) return false;
        elapsed += dt;
        const endFade = elapsed > duration - 0.35 ? Math.max(0, (duration - elapsed) / 0.35) : 1;

        // === PHASE 1 (0.00s -> 1.15s) ===
        seal1.rotation.y = elapsed * 1.15;
        seal1Mat.opacity = Math.min(1, elapsed / 0.18) * endFade * 0.85;

        const p1Conv = elapsed < 0.35 ? 0 : Math.min(1, (elapsed - 0.35) / 0.22);
        const p1Fade = elapsed > 0.72 ? Math.max(0, 1 - (elapsed - 0.72) / 0.26) : 1;
        p1CardMat.opacity = p1Fade * 0.96;
        for (const c of p1Cards) {
          c.m.visible = p1Fade > 0.02;
          const rad = R * (0.72 - p1Conv * 0.52);
          const a = c.a0 + elapsed * 3.0;
          c.m.position.set(Math.cos(a) * rad, 44 + Math.sin(elapsed * 6 + c.a0) * 8, Math.sin(a) * rad);
          c.m.rotation.set(0.15, -a + Math.PI * 0.5, 0);
        }
        if (elapsed >= 0.42 && elapsed <= 1.25) {
          const iu = Math.min(1, (elapsed - 0.42) / 0.65);
          p1Dome.visible = iu < 0.85;
          p1Dome.scale.setScalar(R * (0.18 + Math.pow(Math.max(0.0001, iu), 0.45) * 0.88));
          p1DomeMat.opacity = Math.max(0, (1 - iu) * 0.55);
          p1ShardMat.opacity = Math.max(0, (1 - iu) * 0.92);
          const it = elapsed - 0.42;
          for (const s of p1Shards) {
            s.m.visible = iu < 0.95;
            s.m.position.set(s.vx * it, Math.max(5, 22 + s.vy * it - 420 * it * it), s.vz * it);
            s.m.rotation.x += dt * 9;
          }
        } else {
          p1Dome.visible = false;
          for (const s of p1Shards) s.m.visible = false;
        }

        // === PHASE 2 (CHAINS AT 0.72s -> 2.15s for TIER 2 & 3!) ===
        if (tLevel >= 2 && elapsed >= 0.72) {
          const t2 = elapsed - 0.72;
          const p2Fade = tLevel === 2 ? endFade : (t2 > 1.15 ? Math.max(0, 1 - (t2 - 1.15) / 0.35) : 1);
          seal2.visible = true;
          seal2.rotation.y = -elapsed * 1.45;
          seal2Mat.opacity = Math.min(1, t2 / 0.22) * endFade * 0.82;

          p2CardMat.opacity = Math.min(1, t2 / 0.18) * p2Fade * 0.95;
          for (const c of p2Cards) {
            c.m.visible = p2Fade > 0.02;
            const a = c.a0 - elapsed * 2.6;
            const rad = R * (0.88 - c.layer * 0.24);
            c.m.position.set(Math.cos(a) * rad, 64 + c.layer * 38 + Math.sin(elapsed * 5 + c.a0) * 10, Math.sin(a) * rad);
            c.m.rotation.set(0.22, -a + Math.PI * 0.5, 0);
          }

          p2LanceMat.opacity = p2Fade * 0.95;
          for (const l of p2Lances) {
            const lu = Math.max(0, Math.min(1, (t2 - l.delay) / 0.22));
            l.m.visible = lu > 0 && p2Fade > 0.02;
            l.m.position.set(l.tx, 330 * (1 - lu) + 48, l.tz);
          }

          if (t2 >= 0.24) {
            const ru = Math.min(1, (t2 - 0.24) / 0.65);
            p2Ring.visible = ru < 0.95;
            p2Ring.scale.setScalar(R * (0.25 + ru * 1.05));
            p2RingMat.opacity = Math.max(0, (1 - ru) * 0.9);
          }
        }

        // === PHASE 3 (CHAINS AT 1.50s -> 2.95s for TIER 3 ONLY!) ===
        if (tLevel >= 3 && elapsed >= 1.50) {
          const t3 = elapsed - 1.50;
          const p3In = Math.min(1, t3 / 0.22);
          p3CardMat.opacity = p3In * endFade * 0.98;
          for (const c of p3Cards) {
            c.m.visible = endFade > 0.02;
            const a = c.a0 + elapsed * 3.4;
            const rad = R * 0.96;
            c.m.position.set(Math.cos(a) * rad, 138 + Math.sin(elapsed * 7 + c.a0) * 14, Math.sin(a) * rad);
            c.m.rotation.set(0.32, -a + Math.PI * 0.5, 0);
          }

          p3PillarMat.opacity = p3In * endFade * 0.85;
          for (const pl of p3Pillars) {
            pl.m.visible = endFade > 0.02;
            if (pl.isCenter) {
              const s = R * (0.42 + (1 - endFade) * 0.35);
              pl.m.scale.set(s, 420, s);
              pl.m.position.set(0, 0, 0);
            } else {
              const a = pl.a0 + elapsed * 2.8;
              const rad = R * 0.56 * Math.max(0.25, 1 - t3 * 0.35);
              pl.m.scale.set(R * 0.18, 380, R * 0.18);
              pl.m.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad);
            }
          }

          const du = Math.min(1, t3 / 0.85);
          p3SuperDome.visible = du < 0.95;
          p3SuperDome.scale.setScalar(R * (0.25 + Math.pow(Math.max(0.0001, du), 0.42) * 1.25));
          p3SuperDomeMat.opacity = Math.max(0, (1 - du) * 0.65);

          p3ShardMat.opacity = endFade * 0.95;
          for (const s of p3Shards) {
            s.m.visible = endFade > 0.02;
            s.m.position.set(s.vx * t3, Math.max(6, 36 + s.vy * t3 - 380 * t3 * t3), s.vz * t3);
            s.m.rotation.x += dt * 11; s.m.rotation.y += dt * 8;
          }
        }

        return !this.finished;
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        if (group.parent) group.parent.remove(group);
        for (let i = 0; i < disposables.length; i++) {
          try { disposables[i].dispose(); } catch (e) {}
        }
        disposables.length = 0;
      }
    };
  }

  function registerSeries(seriesDef, cardList) {
    if (seriesDef && !SERIES_MAP[seriesDef.id]) {
      TAROT_SERIES.push(seriesDef);
      SERIES_MAP[seriesDef.id] = seriesDef;
    }
    if (Array.isArray(cardList)) {
      for (const c of cardList) {
        if (c && !CARD_MAP[c.id]) {
          TAROT_CARDS.push(c);
          CARD_MAP[c.id] = c;
        }
      }
    }
  }

  global.AcritoTarot = {
    TAROT_SERIES,
    TAROT_CARDS,
    CARD_MAP,
    SERIES_MAP,
    TIER_SKILL_META,
    ROW_KEYS,
    MAX_STARS,
    FUSION_RATES,
    ensureTarotState,
    addCardToState,
    evaluateResonance,
    computeTarotBonus,
    fuseCard,
    renderModal,
    showCastCutIn,
    createResonanceVFX,
    registerSeries,
    RARITY_META,
    rollDropCardId,
    randomCardId(source, isGreedBoss) {
      return rollDropCardId(source || 'normal', !!isGreedBoss);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
