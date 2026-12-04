/* Main 60 FPS Three.js 2.5D HD-2D Pixel PoE-Like ARPG Engine */
(function () {
  'use strict';

  const EQ = window.MedievalEquipmentSystem;
  const W = window.PoEWorld;
  const ASSETS = window.POE_ASSETS;

  const SAVE_KEY = 'poe_pixel_arpg_save_v2';
  const SAVE_SLOTS_KEY = 'poe_pixel_arpg_slots_v3';
  const MAX_SAVE_SLOTS = 3;
  const ADVANCE_LEVEL = 5;
  const ADVANCE_LEVEL_T3 = 10;

  const JOB_BRANCHES = {
    novice_swordsman: ['frost_knight', 'heavy_knight'],
    novice_mage: ['dark_mage', 'elemental_mage'],
    novice_hunter: ['windrider', 'spellbreaker'],
    frost_knight: ['white_jade_immortal'],
    heavy_knight: ['swordbreaker']
  };
  function getAdvanceReqLevel(classId) {
    const meta = CLASS_META[classId];
    return (meta && meta.tier === 2) ? ADVANCE_LEVEL_T3 : ADVANCE_LEVEL;
  }

  /* ==================== CLASS & SKILL DEFINITIONS ==================== */
  const CLASS_META = {
    novice_swordsman: {
      baseHp: 168, baseMp: 95, str: 15, dex: 12, int: 6, moveSpd: 224, starterWeapon: 'broadsword', starterArmor: 'scout_leather',
      tier: 1, summary: '純物理近戰劍士，具備突進與擊退劍技；達 Lv.5 可二轉為寒霜戰士或重甲戰士。',
      skills: [
        { cd: 0.50, mp: 0, mult: 0.68, range: 114, radius: 94,  anim: 'attack_1',      sfx: 'slash', melee: true, meleeStyle: 'slash',  flash: 0xE6EEF8, tags: ['攻擊', '近戰', '物理', '範圍'], desc: '順逆雙段鋼刃橫斬，純粹物理近戰斬擊，攻速俐落。' },
        { cd: 2.50, mp: 9, mult: 4.80, range: 170, radius: 60,  anim: 'attack_thrust', sfx: 'slash', melee: true, meleeStyle: 'thrust', dashDist: 105, kb: 42, critBonus: 20, flash: 0xF5F8FF, tags: ['攻擊', '近戰', '物理', '位移'], desc: '高速向前突進並直線貫穿突刺，擊退敵人並附帶 +20% 暴擊率。' },
        { cd: 4.40, mp: 14, mult: 9.20, range: 124, radius: 146, anim: 'attack_spin',   sfx: 'slash', melee: true, meleeStyle: 'spin',   dashDist: 48,  kb: 64, followCaster: true, flash: 0xDCE6F2, tags: ['攻擊', '近戰', '物理', '範圍', '持續'], desc: '踏步突進切入敵陣後 360° 迴旋重斬，橫掃並擊退周身敵群。' },
        { cd: 6.80, mp: 20, mult: 17.50, range: 126, radius: 126, anim: 'attack_2',      sfx: 'heavy', melee: true, meleeStyle: 'slam',   dashDist: 65,  kb: 98, flash: 0xFFBC7A, tags: ['攻擊', '近戰', '物理', '範圍'], desc: '高躍突進雙手舉劍垂直劈落，震裂前方地面並強力擊退敵人。' }
      ]
    },
    frost_knight: {
      baseHp: 205, baseMp: 115, str: 19, dex: 14, int: 15, moveSpd: 224, starterWeapon: 'frost_blade', starterArmor: 'chainmail',
      tier: 2, summary: '冰霜魔劍士，保留近戰寒霜普攻，並以遠程冰刃與 3、4 技大範圍冰霜遠攻控場。',
      skills: [
        { cd: 0.54, mp: 0, mult: 0.84, range: 120, radius: 98,  anim: 'attack_1', sfx: 'slash', melee: true, meleeStyle: 'slash', chill: true, flash: 0x63E2FF, tags: ['攻擊', '近戰', '寒冰', '範圍'], desc: '近戰寒霜弧光斬擊，命中使敵人緩速。' },
        { cd: 2.80, mp: 12, mult: 6.30, range: 380, radius: 58,  anim: 'attack_1', sfx: 'magic', projSpd: 580, pierce: 4, flash: 0x8CF4FF, tags: ['攻擊', '法術', '投射物', '寒冰', '穿透'], desc: '揮出穿透極光冰刃，直線切割遠處敵群。' },
        { cd: 5.00, mp: 18, mult: 12.20, range: 320, radius: 138, anim: 'attack_2', sfx: 'heavy', spell: true, chill: true, flash: 0x4EC9FF, tags: ['法術', '範圍', '寒冰'], stagedHits: [0.16, 0.46, 0.80], stageWeights: [0.22, 0.34, 0.48], desc: '遠程範圍冰刺：於指定區域分 3 階段遞增爆出凜冬冰刺群，大範圍緩速貫穿。' },
        { cd: 8.60, mp: 28, mult: 24.50, range: 345, radius: 185, anim: 'attack_2', sfx: 'heavy', spell: true, chill: true, flash: 0x9CF7FF, tags: ['法術', '範圍', '寒冰', '持續'], stagedHits: [0.32, 0.70, 1.12, 1.55], stageWeights: [0.16, 0.22, 0.28, 0.42], desc: '遠程範圍奧義：於目標區域降臨永凍霜龍，隨動畫分 4 階段爆裂毀滅大範圍敵群。' }
      ]
    },
    heavy_knight: {
      baseHp: 248, baseMp: 95, str: 25, dex: 11, int: 8, moveSpd: 214, starterWeapon: 'executioner_axe', starterArmor: 'bronze_plate',
      tier: 2, summary: '重裝近戰戰神，結合紅光近戰斬擊、旋風衝鋒、霸王戰吼與審判天槍陣。',
      skills: [
        { cd: 0.60, mp: 0, mult: 0.96, range: 122, radius: 102, anim: 'attack_1',    sfx: 'heavy', melee: true, meleeStyle: 'slash', dashDist: 28,  kb: 38,  exec: 1.5, flash: 0xFF2228, tags: ['攻擊', '近戰', '物理', '範圍'], desc: '踏前揮出熾熱紅光近戰十字斬，對 35% 血量以下敵人造成 1.5 倍處刑傷。' },
        { cd: 3.60, mp: 14, mult: 1.08, range: 136, radius: 148, anim: 'attack_spin', sfx: 'slash', melee: true, dashDist: 112, kb: 55, dur: 1.8, tick: 0.24, followCaster: true, flash: 0xFF8C36, tags: ['攻擊', '近戰', '物理', '範圍', '持續', '位移'], desc: '重裝衝鋒突進並展開 1.8 秒 360° 鋼刃旋風斬，持續擊退割草。' },
        { cd: 6.20, mp: 16, mult: 12.40, range: 0,   radius: 175, anim: 'attack_2',    sfx: 'heavy', kb: 115, buff: 'warlord', flash: 0xFFD452, tags: ['戰吼', '範圍', '增益'], desc: '發出霸王戰吼黃金聲波，擊退周圍敵人並於 5 秒內 +20% 傷害與 +30% 護甲。' },
        { cd: 8.80, mp: 26, mult: 25.80, range: 295, radius: 175, anim: 'attack_2',    sfx: 'heavy', spell: true, flash: 0xFFE075, tags: ['法術', '範圍', '物理'], stagedHits: [0.22, 0.56, 0.92, 1.32], stageWeights: [0.16, 0.23, 0.29, 0.40], desc: '召喚審判天槍陣分 4 階段遞增傾瀉貫穿，終段審判爆發毀滅全場。' }
      ]
    },
    novice_mage: {
      baseHp: 136, baseMp: 140, str: 6, dex: 11, int: 16, moveSpd: 220, starterWeapon: 'novice_staff', starterArmor: 'linen_robe',
      tier: 1, summary: '遠程奧術學徒，達 Lv.5 可二轉為黑魔法師或元素法師。',
      skills: [
        { cd: 0.54, mp: 0, mult: 0.72, range: 375, radius: 46,  anim: 'attack_1', sfx: 'magic', projSpd: 600, pierce: 2, spell: true, flash: 0xB58CFF, tags: ['法術', '投射物', '秘法', '穿透'], desc: '發射可穿透 2 名敵人的奧術魔力彈，攻速俐落。' },
        { cd: 2.60, mp: 10, mult: 4.85, range: 300, radius: 116, anim: 'attack_1', sfx: 'magic', spell: true, flash: 0xD2B0FF, tags: ['法術', '範圍', '秘法'], stagedHits: [0.12, 0.38], stageWeights: [0.38, 0.66], desc: '於目標位置引爆兩段遞增微光星爆，造成範圍奧術爆發傷害。' },
        { cd: 6.50, mp: 14, mult: 0.00, range: 0,   radius: 0,   anim: 'attack_2', sfx: 'magic', shield: 0.38, spell: true, flash: 0x70E8FF, tags: ['法術', '護盾', '增益'], desc: '展開學徒魔力護盾泡，吸收相當於 38% 最大生命的傷害。' },
        { cd: 6.80, mp: 20, mult: 16.80, range: 280, radius: 162, anim: 'attack_2', sfx: 'heavy', spell: true, flash: 0xC49BFF, tags: ['法術', '範圍', '秘法'], stagedHits: [0.20, 0.54, 0.92], stageWeights: [0.22, 0.34, 0.48], desc: '於地面刻印魔光陣分 3 階段遞增轟擊，大範圍奧術爆發。' }
      ]
    },
    dark_mage: {
      baseHp: 152, baseMp: 165, str: 8, dex: 12, int: 23, moveSpd: 216, starterWeapon: 'amethyst_staff', starterArmor: 'astral_vestment',
      tier: 2, summary: '暗影混沌術士，擅長穿透暗影箭、厄運詛咒、黑洞聚怪與深淵魔柱處刑。',
      skills: [
        { cd: 0.58, mp: 0, mult: 0.88, range: 395, radius: 48,  anim: 'attack_1', sfx: 'magic', projSpd: 580, pierce: 3, spell: true, flash: 0xB84DFF, tags: ['法術', '投射物', '混沌', '穿透'], desc: '直線穿透的噬魂暗影箭，洞穿多個敵人。' },
        { cd: 3.80, mp: 14, mult: 8.20, range: 300, radius: 126, anim: 'attack_1', sfx: 'magic', hex: true, spell: true, flash: 0xD866FF, tags: ['法術', '範圍', '混沌', '詛咒'], stagedHits: [0.15, 0.46], stageWeights: [0.38, 0.66], desc: '施放厄運詛咒印記兩段遞增爆發，減緩敵人並附加易傷。' },
        { cd: 6.60, mp: 20, mult: 1.82, range: 280, radius: 162, anim: 'attack_2', sfx: 'magic', dur: 3.0, tick: 0.34, pull: true, spell: true, flash: 0x8F2BFF, tags: ['法術', '範圍', '混沌', '持續'], desc: '召喚虛空引力黑洞持續 3 秒，將敵群拉向中心並持續傷害。' },
        { cd: 9.00, mp: 28, mult: 25.50, range: 280, radius: 168, anim: 'attack_2', sfx: 'heavy', hexSynergy: 1.38, spell: true, flash: 0xE280FF, tags: ['法術', '範圍', '混沌'], stagedHits: [0.22, 0.58, 0.96, 1.36], stageWeights: [0.16, 0.23, 0.29, 0.40], desc: '召喚深淵災厄魔柱分 4 階段遞增處刑，對厄運目標觸發 1.38 倍增傷。' }
      ]
    },
    elemental_mage: {
      baseHp: 148, baseMp: 170, str: 8, dex: 13, int: 23, moveSpd: 218, starterWeapon: 'arcane_staff', starterArmor: 'astral_vestment',
      tier: 2, summary: '星穹元素法師，精通星輝穿透矢、天穹減抗法陣、連鎖閃電與三元星墜審判。',
      skills: [
        { cd: 0.56, mp: 0, mult: 0.86, range: 405, radius: 46,  anim: 'attack_1', sfx: 'magic', projSpd: 620, pierce: 3, spell: true, flash: 0x63E2FF, tags: ['法術', '投射物', '閃電', '穿透'], desc: '高速星輝穿雲矢，直線穿透敵群。' },
        { cd: 5.80, mp: 18, mult: 1.56, range: 270, radius: 160, anim: 'attack_2', sfx: 'magic', dur: 3.6, tick: 0.38, expose: true, spell: true, flash: 0x70C4FF, tags: ['法術', '範圍', '閃電', '持續'], desc: '展開天穹星環法陣 3.6 秒，持續傷害並施加元素減抗。' },
        { cd: 3.80, mp: 15, mult: 9.20, range: 320, radius: 225, anim: 'attack_1', sfx: 'crit', chain: 4, shock: true, spell: true, flash: 0xFFE866, tags: ['法術', '閃電', '連鎖'], desc: '瞬發蒼穹連鎖電弧，在敵群間彈跳最多 4 次並附加感電。' },
        { cd: 9.20, mp: 30, mult: 26.20, range: 290, radius: 174, anim: 'attack_2', sfx: 'heavy', elemSynergy: 1.40, spell: true, flash: 0xFFF099, tags: ['法術', '範圍', '火焰', '寒冰', '閃電'], stagedHits: [0.24, 0.60, 0.98, 1.40], stageWeights: [0.16, 0.22, 0.28, 0.42], desc: '三元星墜審判分 4 階段遞增轟炸，對感電或減抗目標觸發 1.40 倍共鳴爆發。' }
      ]
    },
    novice_hunter: {
      baseHp: 148, baseMp: 112, str: 9, dex: 17, int: 8, moveSpd: 234, starterWeapon: 'hunting_bow', starterArmor: 'scout_leather',
      tier: 1, summary: '敏捷遠程弓手，精通穿透羽箭、分裂散射與箭雨壓制；達 Lv.5 可二轉為馭風者（弓）或破魔者（弩）。',
      skills: [
        { cd: 0.46, mp: 0, mult: 0.64, range: 420, radius: 44,  anim: 'attack_1', sfx: 'slash', projSpd: 680, pierce: 2, flash: 0x7CFF96, tags: ['攻擊', '投射物', '物理', '穿透'], desc: '高速射出疾羽長箭，穿透 2 名敵人，攻速輕快俐落。' },
        { cd: 2.50, mp: 10, mult: 4.60, range: 400, radius: 46,  anim: 'attack_1', sfx: 'slash', projSpd: 640, projectileCount: 3, spreadAngle: 14, pierce: 2, flash: 0xA8FF78, tags: ['攻擊', '投射物', '物理', '範圍'], desc: '一次拉弦齊射 3 支扇形分裂箭，清剿前方敵群。' },
        { cd: 5.00, mp: 15, mult: 1.50, range: 320, radius: 136, anim: 'attack_2', sfx: 'magic', dur: 2.6, tick: 0.35, chill: true, flash: 0x4CE67A, tags: ['攻擊', '範圍', '物理', '持續'], desc: '於目標區域射下荊棘獵網箭陣，持續 2.6 秒刺傷並緩速敵群。' },
        { cd: 7.40, mp: 22, mult: 18.20, range: 360, radius: 170, anim: 'attack_2', sfx: 'heavy', flash: 0xFFE070, tags: ['攻擊', '投射物', '範圍', '物理', '持續'], stagedHits: [0.24, 0.58, 0.94, 1.32], stageWeights: [0.16, 0.22, 0.28, 0.40], desc: '對目標區域降下 4 波穿林箭雨，大範圍覆蓋貫穿打擊。' }
      ]
    },
    windrider: {
      baseHp: 176, baseMp: 135, str: 12, dex: 25, int: 12, moveSpd: 248, starterWeapon: 'gale_longbow', starterArmor: 'scout_leather',
      tier: 2, summary: '極速疾風弓手，擅長雙重御風連矢、乘風疾掠齊射、蒼穹風眼聚怪與千嵐天穹箭陣。',
      skills: [
        { cd: 0.44, mp: 0, mult: 0.64, range: 440, radius: 44,  anim: 'attack_1', sfx: 'slash', projSpd: 750, projectileCount: 2, spreadAngle: 6, pierce: 3, shock: true, flash: 0x5CEEFF, tags: ['攻擊', '投射物', '閃電', '穿透'], desc: '瞬發雙重青金御風連矢，極速穿透敵群並附加感電。' },
        { cd: 3.00, mp: 13, mult: 6.40, range: 410, radius: 52,  anim: 'attack_thrust', sfx: 'slash', dashAndProj: true, dashDist: 145, projSpd: 700, projectileCount: 5, spreadAngle: 12, pierce: 2, flash: 0x62F5FF, tags: ['攻擊', '投射物', '位移', '範圍'], desc: '御風高速突進 145 碼，同時釋放 5 矢扇形疾風箭爆。' },
        { cd: 5.80, mp: 18, mult: 1.42, range: 340, radius: 162, anim: 'attack_2', sfx: 'magic', dur: 3.0, tick: 0.30, pull: true, shock: true, spell: true, flash: 0x38E4FF, tags: ['法術', '範圍', '閃電', '持續'], desc: '召喚蒼穹風眼龍捲持續 3 秒，牽引敵群至風暴中心並持續感電撕裂。' },
        { cd: 8.60, mp: 28, mult: 24.00, range: 390, radius: 192, anim: 'attack_2', sfx: 'heavy', shock: true, flash: 0xFFE27A, tags: ['攻擊', '投射物', '範圍', '閃電', '持續'], stagedHits: [0.26, 0.64, 1.06, 1.50], stageWeights: [0.15, 0.22, 0.29, 0.42], desc: '展開千嵐天穹風印，分 4 波降下百支靈羽光箭與風雷終結爆破。' }
      ]
    },
    spellbreaker: {
      baseHp: 186, baseMp: 145, str: 14, dex: 22, int: 17, moveSpd: 232, starterWeapon: 'runed_crossbow', starterArmor: 'chainmail',
      tier: 2, summary: '暗黑破魔重弩手，以高貫穿符文重弩、封魔減抗連射、斷法結界與滅魔重弩砲處刑強敵。',
      skills: [
        { cd: 0.52, mp: 0, mult: 0.82, range: 445, radius: 48,  anim: 'attack_1', sfx: 'heavy', projSpd: 780, pierce: 4, flash: 0xC678FF, tags: ['攻擊', '投射物', '混沌', '穿透'], desc: '發射高動能銀紫破魔重弩箭，強力洞穿 4 名敵人。' },
        { cd: 3.20, mp: 14, mult: 7.20, range: 420, radius: 50,  anim: 'attack_1', sfx: 'magic', projSpd: 740, projectileCount: 3, spreadAngle: 10, pierce: 3, hex: true, expose: true, flash: 0xFF4D88, tags: ['攻擊', '投射物', '混沌', '詛咒'], desc: '齊射 3 發紅銀封魔重弩，附加厄運詛咒並削減 25% 元素抗性。' },
        { cd: 6.00, mp: 19, mult: 1.72, range: 330, radius: 164, anim: 'attack_2', sfx: 'magic', dur: 3.2, tick: 0.34, hex: true, expose: true, spell: true, flash: 0xB86BFF, tags: ['法術', '範圍', '混沌', '詛咒', '持續'], desc: '部署六芒斷法審判結界持續 3.2 秒，禁錮削抗並持續混沌轟擊。' },
        { cd: 9.00, mp: 28, mult: 26.20, range: 400, radius: 184, anim: 'attack_2', sfx: 'heavy', hexSynergy: 1.45, flash: 0xFF3E6C, tags: ['攻擊', '投射物', '範圍', '混沌'], stagedHits: [0.28, 0.72, 1.22], stageWeights: [0.22, 0.34, 0.52], desc: '具現滅魔重弩砲陣三段貫界炮擊，對受詛咒或減抗敵人觸發 1.45 倍處刑傷。' }
      ]
    },
    white_jade_immortal: {
      baseHp: 245, baseMp: 160, str: 24, dex: 20, int: 24, moveSpd: 238, starterWeapon: 'white_jade_sword', starterArmor: 'astral_vestment',
      tier: 3, summary: '寒霜劍士三轉巔峰：白玉龍劍御氣斬殺、御劍凌空斬、太虛八卦劍陣與終極奧義【萬劍歸宗・白玉龍淵】。',
      skills: [
        { cd: 0.50, mp: 0, mult: 0.94, range: 138, radius: 118, anim: 'attack_1', sfx: 'slash', melee: true, meleeStyle: 'slash', chill: true, flash: 0x9CF7EC, tags: ['攻擊', '近戰', '寒冰', '範圍'], desc: '揮斬白玉流光半月劍氣，大弧度橫掃敵群並附加極寒緩速。' },
        { cd: 3.20, mp: 15, mult: 7.40, range: 380, radius: 175, anim: 'attack_2', sfx: 'slash', jadeSwordFlight: true, chill: true, spell: true, flash: 0x5EEAE1, tags: ['攻擊', '近戰', '位移', '寒冰', '範圍'], desc: '【御劍凌空斬】踏上白玉巨劍凌空飛向目標，落地激起劍氣衝擊並揮出 240° 橫斬虛空撕開空間裂縫！' },
        { cd: 5.40, mp: 20, mult: 1.56, range: 340, radius: 172, anim: 'attack_2', sfx: 'magic', dur: 3.4, tick: 0.32, chill: true, expose: true, spell: true, flash: 0xFFE075, tags: ['法術', '範圍', '寒冰', '持續'], desc: '展開太虛八卦白玉劍陣持續 3.4 秒，12 柄靈劍輪番鎮壓並削弱抗性。' },
        { cd: 9.60, mp: 32, mult: 34.50, range: 380, radius: 225, anim: 'attack_2', sfx: 'heavy', spell: true, chill: true, flash: 0x9CF7EC, tags: ['法術', '範圍', '寒冰', '持續'], stagedHits: [0.42, 1.05, 1.80, 2.62], stageWeights: [0.14, 0.21, 0.28, 0.45], desc: '三轉絕學【萬劍歸宗】：召喚千柄白玉流光飛劍匯聚成龍淵劍蓮，分 4 階段毀滅全場敵群！' }
      ]
    },
    swordbreaker: {
      baseHp: 310, baseMp: 120, str: 34, dex: 15, int: 11, moveSpd: 224, starterWeapon: 'swordbreaker_blade', starterArmor: 'bronze_plate',
      tier: 3, summary: '重甲劍士三轉巔峰：熔岩破刃裂甲斬、崩山衝鋒、碎兵霸王領域與【斷界天裂・萬刃崩滅】。',
      skills: [
        { cd: 0.56, mp: 0, mult: 1.08, range: 140, radius: 122, anim: 'attack_1', sfx: 'heavy', melee: true, meleeStyle: 'slash', dashDist: 34, kb: 52, exec: 1.6, expose: true, burn: true, flash: 0xFF551A, tags: ['攻擊', '近戰', '物理', '火焰', '範圍'], desc: '揮舞破劍重巨刃裂甲重斬，燃燒削抗並對 35% 血量以下目標造成 1.6 倍處刑傷。' },
        { cd: 3.00, mp: 14, mult: 8.60, range: 175, radius: 134, anim: 'attack_thrust', sfx: 'heavy', melee: true, meleeStyle: 'slash', dashDist: 155, kb: 96, burn: true, flash: 0xFF7B24, tags: ['攻擊', '近戰', '物理', '火焰', '位移', '範圍'], desc: '重裝崩山衝鋒 155 碼，撞碎敵陣並留下炙熱熔岩裂痕。' },
        { cd: 6.00, mp: 18, mult: 14.80, range: 0,   radius: 195, anim: 'attack_2', sfx: 'heavy', kb: 125, buff: 'warlord', expose: true, burn: true, flash: 0xFFD25A, tags: ['戰吼', '範圍', '火焰', '增益'], desc: '震地喚出 16 柄黑曜巨劍碑環繞自身，擊退削抗並於 5 秒內 +20% 傷害與 +30% 護甲。' },
        { cd: 9.40, mp: 30, mult: 34.20, range: 320, radius: 210, anim: 'attack_2', sfx: 'heavy', burn: true, exec: 1.5, flash: 0xFF6B1A, tags: ['攻擊', '範圍', '物理', '火焰', '持續'], stagedHits: [0.32, 0.74, 1.18, 1.66], stageWeights: [0.15, 0.22, 0.28, 0.43], desc: '三轉絕學【斷界天裂】：具現擎天黑曜熔岩巨劍垂直劈落，分 4 階段撕裂大地引爆火山破滅！' }
      ]
    }
  };

  const MONSTER_MODS = [
    { id: 'swift',    name: '迅捷', spdMult: 1.28 },
    { id: 'tough',    name: '堅韌', hpMult: 1.32 },
    { id: 'frenzied', name: '狂暴', dmgMult: 1.28 },
    { id: 'chilling', name: '冰霜', dmgMult: 1.15, chill: true },
    { id: 'arcane',   name: '秘能', hpMult: 1.18, dmgMult: 1.18 }
  ];

  /* ==================== SUPPORT GEMS CATALOG (VENDOR vs MONSTER-DROP EXCLUSIVE) ==================== */
  const SUPPORT_GEMS = [
    // 5 Vendor-Exclusive Support Gems (sold by Town Gem Merchant, never dropped by monsters)
    { id: 'gem_aoe_basic',  name: '擴大範圍輔助',   cat: '技能範圍', color: '#45E6FF', source: 'merchant', price: 180, reqTags: ['範圍'],                  desc: '技能範圍面積 +18%（限【範圍】標籤技能）',     mods: { aoePct: 18 } },
    { id: 'gem_spd_basic',  name: '快速攻擊輔助',   cat: '攻速',     color: '#62FF8E', source: 'merchant', price: 200, reqTags: ['攻擊', '法術'],          desc: '攻擊與施放速度 +18%（限【攻擊/法術】）',     mods: { atkSpdPct: 18 } },
    { id: 'gem_proj_basic', name: '分裂投射輔助',   cat: '投射物',   color: '#7CEEFF', source: 'merchant', price: 240, reqTags: ['投射物'],                desc: '投射物數量 +1（限【投射物】標籤技能）',       mods: { projAdd: 1 } },
    { id: 'gem_dmg_basic',  name: '增幅傷害輔助',   cat: '技能傷害', color: '#FF6B5A', source: 'merchant', price: 220, reqTags: ['攻擊', '法術'],          desc: '技能傷害 +20%（限【攻擊/法術】）',           mods: { dmgPct: 20 } },
    { id: 'gem_cdr_basic',  name: '迅捷冷卻輔助',   cat: '技能冷卻', color: '#FFD966', source: 'merchant', price: 220, reqTags: ['法術', '戰吼', '位移', '範圍', '持續', '連鎖'], minCd: 1.0, desc: '技能冷卻縮短 14%（限冷卻技）', mods: { cdrPct: 14 } },
    // 5 Monster-Drop-Exclusive Support Gems (ONLY dropped by dungeon monsters & Bosses!)
    { id: 'gem_aoe_drop',   name: '覺醒廣域輔助',   cat: '技能範圍', color: '#B87BFF', source: 'drop',     price: 0,   reqTags: ['範圍'],                  desc: '技能範圍面積 +32%、技能傷害 +10%（限【範圍】）', mods: { aoePct: 32, dmgPct: 10 } },
    { id: 'gem_spd_drop',   name: '狂熱連擊輔助',   cat: '攻速',     color: '#5CFFAE', source: 'drop',     price: 0,   reqTags: ['攻擊', '法術'],          desc: '攻速 +32%、暴擊率 +6%（限【攻擊/法術】）',   mods: { atkSpdPct: 32, critBonus: 6 } },
    { id: 'gem_proj_drop',  name: '高階多重投射輔助', cat: '投射物', color: '#5CC8FF', source: 'drop',     price: 0,   reqTags: ['投射物'],                desc: '投射物數量 +2（限【投射物】標籤技能）',       mods: { projAdd: 2 } },
    { id: 'gem_dmg_drop',   name: '毀滅專注輔助',   cat: '技能傷害', color: '#FF4D8D', source: 'drop',     price: 0,   reqTags: ['攻擊', '法術'],          desc: '技能傷害 +38%、暴擊率 +8%（限【攻擊/法術】）',mods: { dmgPct: 38, critBonus: 8 } },
    { id: 'gem_cdr_drop',   name: '時空回響輔助',   cat: '技能冷卻', color: '#FFE066', source: 'drop',     price: 0,   reqTags: ['法術', '戰吼', '位移', '範圍', '持續', '連鎖'], minCd: 1.0, desc: '冷卻縮短 26%、魔耗 -15%（限冷卻技）', mods: { cdrPct: 26, mpReducePct: 15 } }
  ];
  const SUPPORT_GEM_MAP = Object.fromEntries(SUPPORT_GEMS.map(g => [g.id, g]));

  function canSupportSkill(gDef, sk) {
    if (!gDef || !sk) return { ok: false, reason: '無效的技能或寶石' };
    const tags = Array.isArray(sk.tags) ? sk.tags : [];
    const req = Array.isArray(gDef.reqTags) ? gDef.reqTags : [];
    if (req.length > 0 && !req.some(t => tags.includes(t))) {
      return { ok: false, reason: `缺少標籤【${req.join(' / ')}】` };
    }
    if (gDef.minCd && (sk.cd || 0) < gDef.minCd) {
      return { ok: false, reason: '僅支援冷卻時間 1 秒以上技能' };
    }
    return { ok: true, reason: '' };
  }
  let _gemUidSeq = 1;
  let _pickingSocket = null; // { skillId, slotIdx }

  /* ==================== GLOBAL STATE ==================== */
  const state = {
    started: false,
    activeSaveSlot: 0,
    paused: false,
    selectedCreateClass: 'novice_swordsman',
    elapsedSec: 0,
    logFilter: 'all',
    logs: [],
    activeModal: null,
    selectedItemUid: null,
    craftTargetUid: null,

    player: {
      name: '',
      classId: 'novice_swordsman',
      level: 1,
      exp: 0,
      expNext: 260,
      gold: 240,
      flasks: {
        hp: { cur: 60, max: 60, cost: 20, cd: 0, restorePct: 0.45 },
        mp: { cur: 60, max: 60, cost: 20, cd: 0, restorePct: 0.50 }
      },
      gemBag: [],
      skillSockets: {},
      talents: new Set(),
      hp: 135,
      maxHp: 135,
      mp: 75,
      maxMp: 75,
      shield: 0,
      maxEs: 0,
      x: 720,
      y: 620,
      facing: 1,
      rotY: 0,
      moveTarget: null,
      targetMonsterId: null,
      pendingInteract: null,
      pendingLootId: null,
      animState: '',
      animLock: 0,
      hitFlash: 0,
      attackCount: 0,
      soulStacks: 0,
      soulTimer: 0,
      warlordTimer: 0, tarotCds: [0, 0, 0, 0], tarotMaxCds: [11, 11, 11, 18], tarotBuffTimer: 0, tarotBuffDmgPct: 0, tarot: null,
      evadeBoost: false,
      ragnarokTimer: 0,
      skillCds: [0, 0, 0, 0, 0],
      skillMaxCds: [1, 1, 1, 1, 1],
      skillMods: {},
      equipped: {},
      bag: [],
      orbs: {
        transmute: 3, augment: 2, alteration: 3, scouring: 2,
        alchemy: 2, regal: 1, chaos: 1, annul: 1, exalted: 0, divine: 0
      },
      stats: {}
    },

    mapId: 'town',
    monsters: [],
    loots: [],
    projectiles: [],
    groundEffects: [],
    stagedSkills: [],
    vfxInstances: [],
    floatTexts: [],
    interactMeshes: [],
    animatedProps: [],
    bossTelegraphs: [],
    joyX: 0,
    joyY: 0,
    joyActive: false,
    flashLights: [],
    shaderFxList: [],
    weather: null,
    autoSkill: false,

    // 2.5D Camera & Input
    camX: 720,
    camY: 620,
    camOffsetX: 0,
    camOffsetY: 0,
    zoom: 1.0,
    shakeTime: 0,
    shakeMag: 0,
    hitStop: 0,
    keys: {},
    mouseDownLeft: false,
    mouseDownPan: false,
    panLastX: 0,
    panLastY: 0,
    mouseWorldX: 720,
    mouseWorldY: 620,
    mouseClientX: 0,
    mouseClientY: 0,
    hasMouseAim: false
  };

  /* ==================== THREE.JS 2.5D HD-2D SCENE & LIGHTS ==================== */
  let renderer, scene, camera, raycaster, groundMathPlane;
  let worldGroup, player3DGroup, playerShadowMesh, moveRingMesh, shieldMesh, aimPreview;
  let sunLight, hemiLight, playerLantern, spellFlashPool = [];
  let playerAnim = null;
  let currentMapCanvas = null, minimapBgCanvas = null;

  const texCache = { char: {}, vfx: {}, monster: {} };

  function loadDataUriTexture(uri) {
    const img = new Image();
    const tex = new THREE.Texture(img);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.encoding = THREE.sRGBEncoding;
    img.onload = () => { tex.needsUpdate = true; };
    img.src = uri;
    if (img.complete && img.naturalWidth > 0) tex.needsUpdate = true;
    return tex;
  }

  function preloadAssets() {
    // 100% 3D characters, NPCs, monsters & VFX — zero 2D sprite sheets uploaded to WebGL!
  }

  function makeCircleRingTexture(colorHex, innerAlpha) {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.beginPath();
    ctx.arc(32, 32, 26, 0, Math.PI * 2);
    if (innerAlpha) { ctx.fillStyle = innerAlpha; ctx.fill(); }
    ctx.lineWidth = 4;
    ctx.strokeStyle = colorHex;
    ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    return tex;
  }

  function makeShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 48; c.height = 48;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(24, 24, 4, 24, 24, 22);
    g.addColorStop(0, 'rgba(0,0,0,0.52)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 48, 48);
    return new THREE.CanvasTexture(c);
  }

  function makeLabelTexture(text, colorHex, bgColor) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 42;
    const ctx = c.getContext('2d');
    ctx.font = 'bold 19px "Noto Sans TC", "PingFang TC", sans-serif';
    const tw = Math.min(244, ctx.measureText(text).width + 20);
    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect((256 - tw) / 2, 6, tw, 30);
      ctx.strokeStyle = colorHex;
      ctx.lineWidth = 2;
      ctx.strokeRect((256 - tw) / 2, 6, tw, 30);
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#000';
    ctx.fillText(text, 129, 22);
    ctx.fillStyle = colorHex;
    ctx.fillText(text, 128, 21);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    return tex;
  }

  /* ==================== INIT THREE.JS 2.5D HD-2D ==================== */
  function initThree() {
    const canvas = document.getElementById('gameCanvas');
    const isMobileDev = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || window.innerWidth <= 980;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    const _baseMaxDpr = Math.min(window.devicePixelRatio || 1, isMobileDev ? 1.5 : 1.75);
    state._drsMaxDpr = _baseMaxDpr;
    state._drsMinDpr = isMobileDev ? 0.85 : 1.0;
    state._drsCurDpr = _baseMaxDpr;
    state._drsEmaMs = 16.6;
    state._drsAccum = 0;
    renderer.setPixelRatio(_baseMaxDpr);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = true;
    renderer.outputEncoding = THREE.sRGBEncoding;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(38, 16 / 9, 20, 3400);
    raycaster = new THREE.Raycaster();
    groundMathPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    // Dynamic Lighting Rig
    hemiLight = new THREE.HemisphereLight(0x8FA3BF, 0x3D2E22, 0.72);
    scene.add(hemiLight);

    sunLight = new THREE.DirectionalLight(0xFFD9A6, 1.15);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 512;
    sunLight.shadow.mapSize.height = 512;
    sunLight.shadow.camera.near = 50;
    sunLight.shadow.camera.far = 1800;
    const d = 460;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0008;
    scene.add(sunLight);
    scene.add(sunLight.target);

    // Warm player lantern point light illuminating surrounding dungeon tiles & pillars
    playerLantern = new THREE.PointLight(0xFFE0A8, 1.0, 340, 1.4);
    scene.add(playerLantern);
    spellFlashPool = [0, 1].map(() => {
      const pl = new THREE.PointLight(0xFFE28A, 0, 360, 1.5);
      pl.position.set(0, -500, 0);
      scene.add(pl);
      return { light: pl, rem: 0, maxDur: 0.32, baseInt: 0 };
    });

    worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Move target ring flat on ground
    const ringMat = new THREE.MeshBasicMaterial({ map: makeCircleRingTexture('#F0C446', 'rgba(240,196,70,0.14)'), transparent: true, depthWrite: false });
    moveRingMesh = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), ringMat);
    moveRingMesh.rotation.x = -Math.PI / 2;
    moveRingMesh.position.y = 1.6;
    moveRingMesh.visible = false;
    scene.add(moveRingMesh);

    // Player ground shadow & upright 2.5D billboard sprite
    const shMat = new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false });
    playerShadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(60, 44), shMat);
    playerShadowMesh.rotation.x = -Math.PI / 2;
    playerShadowMesh.position.y = 1.2;
    playerShadowMesh.visible = false;
    scene.add(playerShadowMesh);


    player3DGroup = new THREE.Group();
    player3DGroup.visible = false;
    scene.add(player3DGroup);

    const sMat = new THREE.MeshBasicMaterial({ map: makeCircleRingTexture('#63E2FF', 'rgba(99,226,255,0.2)'), transparent: true, depthWrite: false });
    shieldMesh = new THREE.Mesh(new THREE.PlaneGeometry(86, 86), sMat);
    shieldMesh.rotation.x = -Math.PI / 2;
    shieldMesh.visible = false;
    scene.add(shieldMesh);
    aimPreview = window.PoESkillVFX.createAimPreviewRing();
    scene.add(aimPreview.mesh);

    resizeViewport();
    window.addEventListener('resize', resizeViewport);
    window.addEventListener('orientationchange', () => {
      setTimeout(resizeViewport, 120);
      setTimeout(resizeViewport, 340);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', resizeViewport);
    }
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    }, false);
    canvas.addEventListener('webglcontextrestored', () => {
      resizeViewport();
    }, false);
  }

  function resizeViewport() {
    const vp = document.getElementById('viewportZone');
    if (!vp || !renderer || !camera) return;
    const w = Math.max(320, vp.clientWidth);
    const h = Math.max(240, vp.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = (w < h) ? 46 : 38;
    camera.updateProjectionMatrix();
  }

  /* ==================== STATS & EQUIPMENT AGGREGATION ==================== */
  function recomputeStats(keepRatio) {
    const p = state.player;
    const cm = CLASS_META[p.classId];
    const eqSum = {};
    const uniqueIds = new Set();

    for (const slot of EQ.SLOTS) {
      const it = p.equipped[slot];
      if (!it) continue;
      if (it.uniqueId) uniqueIds.add(it.uniqueId);
      const ts = EQ.calculateTotalStats(it);
      for (const k in ts) eqSum[k] = (eqSum[k] || 0) + ts[k];
    }

    const tb = (window.PoETalentTree && p.talents) ? window.PoETalentTree.getComputedBonuses(p.talents) : {};
    p.talentAoePct = tb.aoePct || 0;
    p.talentBonuses = tb;

    const lvl = p.level;
    const str = cm.str + (lvl - 1) * 2 + (eqSum.strength || 0) + (tb.str || 0);
    const dex = cm.dex + (lvl - 1) * 2 + (eqSum.dexterity || 0) + (tb.dex || 0);
    const intel = cm.int + (lvl - 1) * 2 + (eqSum.intelligence || 0) + (tb.intel || 0);

    let maxHp = (cm.baseHp + (lvl - 1) * 18 + str * 2 + (eqSum.maxHp || 0) + (tb.maxHp || 0)) * Math.max(0.5, 1 + (tb.maxHpPct || 0) / 100);
    if (uniqueIds.has('legendary_colossus_girdle')) maxHp += Math.floor(str / 10) * 4;
    const maxMp = (cm.baseMp + (lvl - 1) * 10 + intel * 2 + (eqSum.maxMp || 0) + (tb.maxMp || 0)) * Math.max(0.5, 1 + (tb.maxMpPct || 0) / 100);
    const maxEs = ((eqSum.energyShield || 0) + (tb.es || 0)) * Math.max(0.5, 1 + ((eqSum.esPct || 0) + (tb.esPct || 0)) / 100);

    let armor = ((eqSum.armor || 0) + (tb.armor || 0)) * Math.max(0.3, 1 + ((eqSum.armorPct || 0) + (tb.armorPct || 0)) / 100);
    if (p.warlordTimer > 0) armor *= 1.3;
    const evasion = Math.max(0, ((eqSum.evasion || 0) + dex * 2 + (tb.evasion || 0)) * Math.max(0.25, 1 + ((eqSum.evasionPct || 0) + (tb.evasionPct || 0)) / 100));

    const tarB = window.AcritoTarot ? window.AcritoTarot.computeTarotBonus(p) : {};
    const tarBuffPct = (p.tarotBuffTimer > 0 ? (p.tarotBuffDmgPct || 0) : 0);
    const baseMin = (eqSum.minDamage || 8) + (lvl - 1) * 2 + (eqSum.physicalDamageFlat || 0) + (tarB.physDmgFlat || 0);
    const baseMax = (eqSum.maxDamage || 16) + (lvl - 1) * 3 + (eqSum.physicalDamageFlat || 0) + (tarB.physDmgFlat || 0);
    const physPct = (eqSum.physicalDamagePct || 0) + str * 1.2 + (p.warlordTimer > 0 ? 20 : 0) + p.soulStacks * 2 + (tarB.dmgPct || 0) + tarBuffPct + (tb.physPct || 0) + (tb.dmgPct || 0);
    const spellPct = (eqSum.spellDamagePct || 0) + intel * 1.6 + (p.warlordTimer > 0 ? 20 : 0) + p.soulStacks * 2 + (tb.spellPct || 0) + (tb.dmgPct || 0);
    const critChance = Math.min(88, Math.max(2, (eqSum.critChance || 5) + (eqSum.critChancePct || 0) + dex * 0.25 + (tb.critPct || 0)));
    const atkSpdPct = (eqSum.attackSpeedPct || 0) + (tb.atkSpdPct || 0);
    let moveSpd = cm.moveSpd * Math.max(0.65, 1 + ((eqSum.moveSpeedPct || 0) + (tb.moveSpdPct || 0)) / 100);
    if (uniqueIds.has('legendary_windchaser_boots')) moveSpd *= 1.15;

    const cdr = Math.min(0.60, (uniqueIds.has('mythic_astral_coronet') ? 0.18 : 0) + Math.max(0, ((eqSum.cdr || 0) + (tb.cdrPct || 0)) / 100));
    const lifeRegen = 1.6 + (eqSum.lifeRegen || 0) + (tb.lifeRegen || 0) + (uniqueIds.has('mythic_yggdrasil_root_belt') ? maxHp * 0.02 : 0);
    const mpRegen = 4.8 + intel * 0.25 + (eqSum.manaRegen || 0) + (uniqueIds.has('mythic_yggdrasil_root_belt') ? maxMp * 0.02 : 0);
    const itemRarityPct = (eqSum.itemRarityPct || 0) + (tb.iirPct || 0) + (uniqueIds.has('mythic_heart_of_chaos') ? 60 : 0);

    const hpPct = p.maxHp > 0 ? p.hp / p.maxHp : 1;
    const mpPct = p.maxMp > 0 ? p.mp / p.maxMp : 1;

    p.maxHp = Math.round(maxHp);
    p.maxMp = Math.round(maxMp);
    p.maxEs = Math.round(maxEs);
    if (keepRatio) {
      p.hp = Math.min(p.maxHp, Math.max(1, Math.round(p.maxHp * hpPct)));
      p.mp = Math.min(p.maxMp, Math.round(p.maxMp * mpPct));
    } else {
      p.hp = p.maxHp;
      p.mp = p.maxMp;
    }

    p.stats = {
      str, dex, intel,
      armor: Math.round(armor),
      evasion: Math.round(evasion),
      minDmg: Math.round(baseMin),
      maxDmg: Math.round(baseMax),
      physPct: Math.round(physPct),
      spellPct: Math.round(spellPct),
      chaosPct: Math.round((eqSum.chaosDamagePct || 0) + (tb.chaosPct || 0) + (tb.dmgPct || 0)),
      critChance: Math.round(critChance * 10) / 10,
      critMult: Math.round(eqSum.critMult || 0),
      lifeSteal: Math.round((eqSum.lifeSteal || 0) * 10) / 10,
      atkSpdPct: Math.round(atkSpdPct),
      moveSpd: Math.round(moveSpd),
      fireRes: Math.min(75, (eqSum.fireResist || 0) + (eqSum.allResist || 0) + (tarB.allResist || 0) + (tb.allResist || 0)),
      coldRes: Math.min(75, (eqSum.coldResist || 0) + (eqSum.allResist || 0) + (tarB.allResist || 0) + (tb.allResist || 0)),
      lightRes: Math.min(75, (eqSum.lightningResist || 0) + (eqSum.allResist || 0) + (tarB.allResist || 0) + (tb.allResist || 0)),
      chaosRes: Math.min(75, (eqSum.chaosResist || 0) + Math.floor(((eqSum.allResist || 0) + (tarB.allResist || 0) + (tb.allResist || 0)) * 0.5)),
      lifeRegen: Math.round(lifeRegen * 10) / 10,
      mpRegen: Math.round(mpRegen * 10) / 10,
      itemRarityPct: Math.round(itemRarityPct),
      skillAoePct: Math.round(eqSum.skillAoePct || 0),
      cdr,
      uniqueIds
    };
  }

  /* ==================== 3D RIGGED CHARACTER CONTROLLER (ALL 6 CLASSES + PROCEDURAL ATTACK) ==================== */
  /* ==================== DYNAMIC PER-STAGE / PER-CLASS LAZY LOADER (ZERO CORS ON file://) ==================== */
  /* ==================== SEAMLESS LOOPING FANTASY BGM CONTROLLER ==================== */
  const BGM = {
    tracks: {},
    currentKey: 'field',
    started: false,
    baseVol: 0.36,
    bossVol: 0.42,
    _fadeTimer: null,
    _getUri(key) {
      if (key === 'boss_stage') return window.ACRITO_BGM_BOSS_STAGE_URI || null;
      if (key === 'boss_endgame') return window.ACRITO_BGM_BOSS_ENDGAME_URI || null;
      return window.ACRITO_BGM_DATA_URI || null;
    },
    _ensureTrack(key) {
      if (this.tracks[key]) return this.tracks[key];
      const uri = this._getUri(key);
      if (!uri) return null;
      const a = new Audio(uri);
      a.loop = true;
      a.volume = key === 'field' ? this.baseVol : this.bossVol;
      a.preload = 'auto';
      a.muted = !!(W && W.SFX && W.SFX.muted);
      this.tracks[key] = a;
      return a;
    },
    ensure() {
      return this._ensureTrack(this.currentKey);
    },
    setTrack(key) {
      const targetKey = key || 'field';
      if (targetKey === this.currentKey && this.tracks[targetKey]) {
        this.play();
        return;
      }
      const prevKey = this.currentKey;
      this.currentKey = targetKey;
      const startTarget = () => {
        if (this.currentKey !== targetKey) return;
        const prevAudio = this.tracks[prevKey];
        const nextAudio = this._ensureTrack(targetKey);
        if (!nextAudio) return;
        const targetVol = targetKey === 'field' ? this.baseVol : this.bossVol;
        const muted = !!(W && W.SFX && W.SFX.muted);
        nextAudio.muted = muted;
        if (prevAudio && prevAudio !== nextAudio) {
          try { prevAudio.pause(); prevAudio.currentTime = 0; } catch (e) {}
        }
        if (muted) return;
        nextAudio.currentTime = 0;
        nextAudio.volume = 0.04;
        const pr = nextAudio.play();
        if (pr && pr.then) pr.then(() => { this.started = true; }).catch(() => {});
        else this.started = true;
        clearInterval(this._fadeTimer);
        let step = 0;
        this._fadeTimer = setInterval(() => {
          step++;
          if (this.currentKey !== targetKey) { clearInterval(this._fadeTimer); return; }
          nextAudio.volume = Math.min(targetVol, 0.04 + (targetVol - 0.04) * (step / 12));
          if (step >= 12) clearInterval(this._fadeTimer);
        }, 40);
      };

      if (!this._getUri(targetKey)) {
        const scriptPath = targetKey === 'boss_stage'
          ? 'bgm_boss_stage_bundle.js?v=68'
          : (targetKey === 'boss_endgame' ? 'bgm_boss_endgame_bundle.js?v=68' : null);
        if (scriptPath && typeof AssetLoader !== 'undefined') {
          AssetLoader.loadScript(scriptPath).then(startTarget);
          return;
        }
      }
      startTarget();
    },
    play() {
      const a = this.ensure();
      if (!a) return;
      a.muted = !!(W && W.SFX && W.SFX.muted);
      if (a.muted) return;
      if (a.paused) {
        const pr = a.play();
        if (pr && pr.then) pr.then(() => { this.started = true; }).catch(() => {});
        else this.started = true;
      }
    },
    syncMute() {
      const muted = !!(W && W.SFX && W.SFX.muted);
      for (const k in this.tracks) {
        const a = this.tracks[k];
        if (!a) continue;
        a.muted = muted;
        if (muted) { try { a.pause(); } catch (e) {} }
      }
      if (!muted) this.play();
    }
  };

  const AssetLoader = {
    loaded: {},
    pending: {},
    loadScript(src) {
      if (this.loaded[src]) return Promise.resolve();
      if (this.pending[src]) return this.pending[src];
      const p = new Promise((resolve) => {
        let done = false;
        const finish = (ok) => {
          if (done) return;
          done = true;
          if (ok) this.loaded[src] = true;
          delete this.pending[src];
          resolve();
        };
        const timer = setTimeout(() => finish(false), 3000);
        const s = document.createElement('script');
        s.src = src; // No ?v= query string so iOS Files / QuickLook file:// loads reliably!
        s.async = true;
        s.onload = () => { clearTimeout(timer); finish(true); };
        s.onerror = () => { clearTimeout(timer); finish(false); };
        document.head.appendChild(s);
      });
      this.pending[src] = p;
      return p;
    },
    ensureClass(classId) {
      if (window.CHAR_GLB_BUNDLE && window.CHAR_GLB_BUNDLE[classId]) return Promise.resolve();
      return this.loadScript('char_' + classId + '.js');
    },
    ensureStageMobs(mapId) {
      const mDef = (window.PoEWorld && window.PoEWorld.MAPS && window.PoEWorld.MAPS[mapId]) || null;
      const stageKey = (mDef && mDef.parentStage) ? mDef.parentStage : mapId;
      const stageIds = ['wasteland', 'frost_ridge', 'ashen_sanctum', 'emerald_abyss', 'astral_citadel', 'void_throne', 'endgame'];
      if (!stageIds.includes(stageKey)) return Promise.resolve();
      return this.loadScript('mob_' + stageKey + '.js');
    },
    async preloadAllAtTitle(onProgress) {
      const classes = ['novice_swordsman', 'novice_mage', 'novice_hunter', 'frost_knight', 'heavy_knight', 'dark_mage', 'elemental_mage', 'windrider', 'spellbreaker', 'white_jade_immortal', 'swordbreaker'];
      const stages = ['wasteland', 'frost_ridge', 'ashen_sanctum', 'emerald_abyss', 'astral_citadel', 'void_throne'];
      const total = classes.length + stages.length + 1;
      let done = 0;
      const report = (label) => {
        if (onProgress) onProgress(Math.min(100, Math.round((done / total) * 100)), label);
      };
      report('正在預載入 3D 場景模型…');
      await new Promise((resolve) => {
        let settled = false;
        const t = setTimeout(() => { if (!settled) { settled = true; resolve(); } }, 3500);
        if (W && W.EnvModelLibrary && W.EnvModelLibrary.whenReady) {
          W.EnvModelLibrary.whenReady(() => { if (!settled) { settled = true; clearTimeout(t); resolve(); } });
        } else { clearTimeout(t); resolve(); }
      });
      done++; report('正在預載入職業 3D 模型…');

      for (const cid of classes) {
        await this.ensureClass(cid);
        done++;
        report(`正在預載入職業模型 (${done - 1}/${classes.length})…`);
        await new Promise(r => setTimeout(r, 16));
      }
      for (let i = 0; i < stages.length; i++) {
        await this.ensureStageMobs(stages[i]);
        done++;
        report(`正在預載入秘境怪物資源 (${i + 1}/${stages.length})…`);
        await new Promise(r => setTimeout(r, 16));
      }
      report('資源預載入完成');
    }
  };

  const Char3D = {
    cache: {},
    loading: {},
    activeClassId: null,
    activeEntry: null,
    currentActionName: null,
    swingType: null,
    swingElapsed: 0,
    swingDur: 0.36,

    b64ToBuf(b64) {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return bytes.buffer;
    },

    _attachHeroWeapon(classId, bones) {
      const rHand = bones['mixamorigrighthand'] || bones['righthand'];
      const lHand = bones['mixamoriglefthand'] || bones['lefthand'];

      // 1. Exclusive Tripo 3D GLB Swords for Tier-3 Swordsmen
      const glbWepMap = {
        white_jade_immortal: { key: 'white_jade_dragon_sword', scale: 0.78, yOff: 0.24 },
        swordbreaker:        { key: 'swordbreaker_greatsword', scale: 0.88, yOff: 0.26 }
      };
      const gCfg = glbWepMap[classId];
      if (gCfg && rHand && window.WEAPON_GLB_BUNDLE && window.WEAPON_GLB_BUNDLE[gCfg.key]) {
        const wLoader = new THREE.GLTFLoader();
        try {
          const wBuf = this.b64ToBuf(window.WEAPON_GLB_BUNDLE[gCfg.key]);
          wLoader.parse(wBuf, '', (wGltf) => {
            const wRoot = wGltf.scene || (wGltf.scenes && wGltf.scenes[0]);
            if (!wRoot) return;
            wRoot.traverse((ch) => {
              if (ch.isMesh) {
                ch.castShadow = true;
                ch.frustumCulled = false;
                const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
                for (const m of mats) {
                  if (!m) continue;
                  if (m.map) { m.map.encoding = THREE.sRGBEncoding; m.map.needsUpdate = true; }
                  m.roughness = Math.max(0.32, m.roughness !== undefined ? m.roughness : 0.45);
                  m.metalness = Math.min(0.65, m.metalness !== undefined ? m.metalness : 0.35);
                }
              }
            });
            const holder = new THREE.Group();
            // GLB sword is vertical (+Y tip); shift handle to origin, then tilt forward (+Z) in character space
            wRoot.scale.set(gCfg.scale, gCfg.scale, gCfg.scale);
            wRoot.position.set(0, gCfg.yOff, 0);
            const pivot = new THREE.Group();
            pivot.add(wRoot);
            pivot.rotation.x = Math.PI * 0.38; // blade points forward & slightly upward
            holder.add(pivot);

            const qHand = new THREE.Quaternion();
            rHand.getWorldQuaternion(qHand);
            holder.quaternion.copy(qHand.clone().invert());
            rHand.add(holder);
          });
        } catch (e) {}
        return;
      }

      // Hunter Bow/Crossbow hands remain cleanly empty until real Tripo 3D Bow/Crossbow GLBs are provided.
    },

    ensureLoaded(classId) {
      if (!player3DGroup || typeof THREE === 'undefined' || !THREE.GLTFLoader) return;
      if (this.activeClassId === classId && this.activeEntry) return;
      if (this.cache[classId]) { this._activate(classId, this.cache[classId]); return; }
      if (!window.CHAR_GLB_BUNDLE || !window.CHAR_GLB_BUNDLE[classId]) {
        if (this.loading[classId]) return;
        this.loading[classId] = true;
        AssetLoader.ensureClass(classId).then(() => {
          this.loading[classId] = false;
          if (window.CHAR_GLB_BUNDLE && window.CHAR_GLB_BUNDLE[classId]) this.ensureLoaded(classId);
        });
        return;
      }
      if (this.activeClassId === classId && this.activeEntry) return;
      if (this.cache[classId]) {
        this._activate(classId, this.cache[classId]);
        return;
      }
      if (this.loading[classId]) return;
      this.loading[classId] = true;

      const loader = new THREE.GLTFLoader();
      try {
        const buf = this.b64ToBuf(window.CHAR_GLB_BUNDLE[classId]);
        loader.parse(buf, '', (gltf) => {
          this.loading[classId] = false;
          const root = gltf.scene || (gltf.scenes && gltf.scenes[0]);
          if (!root) return;

          // Uniformly scale all 6 Mixamo chibi models (~0.98m) to 86 world units tall
          root.scale.set(88, 88, 88);
          root.position.set(0, 0, 0);

          const bones = {};
          const meshes = [];
          root.traverse((ch) => {
            if (ch.isBone || (ch.name && ch.name.toLowerCase().includes('mixamorig'))) {
              const norm = (ch.name || '').replace(/[^a-z0-9]/gi, '').toLowerCase();
              bones[norm] = ch;
            }
            if (ch.isMesh) {
              ch.castShadow = true;
              ch.receiveShadow = true;
              ch.frustumCulled = false;
              meshes.push(ch);
              const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
              for (const m of mats) {
                if (!m) continue;
                if (m.map) { m.map.encoding = THREE.sRGBEncoding; m.map.anisotropy = 4; m.map.needsUpdate = true; }
                m.roughness = Math.max(0.72, m.roughness !== undefined ? m.roughness : 0.8);
                m.metalness = Math.min(0.18, m.metalness || 0.05);
              }
            }
          });

          const mixer = new THREE.AnimationMixer(root);
          const actions = {};
          for (const clip of (gltf.animations || [])) {
            const nm = (clip.name || '').toLowerCase();
            const act = mixer.clipAction(clip);
            if (nm.includes('idle') || nm.includes('wait')) {
              actions.idle = act;
            } else if (nm.includes('run') || nm.includes('walk')) {
              act.timeScale = 2.05;
              actions.walk = act;
            } else if (nm.includes('fall') || nm.includes('die') || nm.includes('down')) {
              act.setLoop(THREE.LoopOnce, 1);
              act.clampWhenFinished = true;
              actions.down = act;
            }
          }
          if (!actions.idle && gltf.animations && gltf.animations[0]) {
            actions.idle = mixer.clipAction(gltf.animations[0]);
          }

          // Evaluate frame 0 of idle pose so we can mount 3D GLB / procedural weapons cleanly on hand bones!
          if (actions.idle) { actions.idle.play(); mixer.update(0.01); }
          root.updateMatrixWorld(true);
          this._attachHeroWeapon(classId, bones);

          const entry = {
            root, mixer, actions, meshes,
            rightArm: bones['mixamorigrightarm'] || bones['rightarm'] || null,
            rightForeArm: bones['mixamorigrightforearm'] || bones['rightforearm'] || null,
            leftArm: bones['mixamorigleftarm'] || bones['leftarm'] || null,
            spine: bones['mixamorigspine2'] || bones['mixamorigspine1'] || bones['mixamorigspine'] || bones['spine'] || null
          };
          this.cache[classId] = entry;
          if (state.player.classId === classId) {
            this._activate(classId, entry);
          }
        }, () => { this.loading[classId] = false; });
      } catch (e) {
        this.loading[classId] = false;
      }
    },

    _activate(classId, entry) {
      while (player3DGroup.children.length > 0) player3DGroup.remove(player3DGroup.children[0]);
      player3DGroup.add(entry.root);
      player3DGroup.visible = true;
      if (playerShadowMesh) playerShadowMesh.visible = false;
      this.activeClassId = classId;
      this.activeEntry = entry;
      this.currentActionName = null;
      this.setAnim(state.player.animState || 'idle');
    },

    setAnim(animId) {
      if (!this.activeEntry) return;
      if (animId === 'attack_1' || animId === 'attack_2' || animId === 'attack_thrust' || animId === 'attack_spin') {
        this.swingType = animId;
        this.swingElapsed = 0;
        if (animId === 'attack_1') {
          this.slashAlt = !this.slashAlt;
          this.swingDur = 0.28;
        } else if (animId === 'attack_thrust') {
          this.swingDur = 0.32;
        } else if (animId === 'attack_spin') {
          this.swingDur = 0.46;
        } else {
          this.swingDur = 0.44;
        }
        // Keep base pose grounded during procedural slash/cast
        this._playClip('idle');
        return;
      }
      if (animId === 'walk') this._playClip('walk');
      else if (animId === 'down') this._playClip('down');
      else this._playClip('idle');
    },

    _playClip(name) {
      const e = this.activeEntry;
      if (!e) return;
      const target = e.actions[name] || e.actions.idle;
      if (!target) return;
      if (this.currentActionName === name) return;
      const prev = this.currentActionName ? e.actions[this.currentActionName] : null;
      if (prev && prev !== target) prev.fadeOut(0.14);
      target.reset().fadeIn(0.14).play();
      this.currentActionName = name;
    },

    update(dt) {
      const p = state.player;
      if (this.activeClassId !== p.classId) {
        this.ensureLoaded(p.classId);
      }
      const e = this.activeEntry;
      if (!e) return;

      // Sync 3D hero run cadence tightly to actual ground movement speed (eliminates foot-sliding)
      if (this.currentActionName === 'walk' && e.actions.walk) {
        const curSpd = p.actualMoveSpd || (p.stats && p.stats.moveSpd) || 220;
        e.actions.walk.timeScale = Math.max(1.25, Math.min(2.85, curSpd / 106));
      }
      e.mixer.update(dt);

      // Procedural 3D Attack / Sword-Slash / Heavy-Cleave / Staff-Cast Bone + Body Lunge Overlay
      e.root.position.set(0, 0, 0);
      e.root.rotation.set(0, 0, 0);
      if (this.swingType) {
        this.swingElapsed += dt;
        const k = Math.min(1, this.swingElapsed / this.swingDur);
        const isMage = p.classId.includes('mage');
        const env = k < 0.22 ? (k / 0.22) : (k < 0.68 ? 1.0 : Math.max(0, 1 - (k - 0.68) / 0.32));
        const sweep = k < 0.24 ? (-1.15 * (k / 0.24)) : (-1.15 + 2.95 * Math.min(1, (k - 0.24) / 0.38));

        if (!isMage) {
          if (this.swingType === 'attack_1') {
            // Crisp Forehand / Backhand Alternating Horizontal Sword Slash
            const altSign = this.slashAlt ? -1 : 1;
            const sw = sweep * altSign;
            e.root.position.z = Math.sin(k * Math.PI) * 15;
            e.root.rotation.y = sw * 0.55 * env;
            e.root.rotation.x = 0.22 * env;
            if (e.rightArm) { e.rightArm.rotation.x -= 1.50 * env; e.rightArm.rotation.y += sw * 1.25; e.rightArm.rotation.z += 0.48 * env; }
            if (e.rightForeArm) { e.rightForeArm.rotation.y += 0.60 * env; }
            if (e.spine) { e.spine.rotation.y += sw * 0.62; e.spine.rotation.x += 0.24 * env; }
          } else if (this.swingType === 'attack_thrust') {
            // Deep Fencer Forward Lunge Thrust
            const thrustP = k < 0.28 ? (k / 0.28) : Math.max(0, 1 - (k - 0.28) / 0.72);
            e.root.position.z = thrustP * 26;
            e.root.rotation.x = thrustP * 0.36;
            e.root.rotation.y = -thrustP * 0.42;
            if (e.rightArm) { e.rightArm.rotation.x -= 1.62 * thrustP; e.rightArm.rotation.y -= 0.15 * thrustP; }
            if (e.leftArm) { e.leftArm.rotation.x += 0.65 * thrustP; e.leftArm.rotation.z += 0.35 * thrustP; }
            if (e.spine) { e.spine.rotation.y -= 0.45 * thrustP; e.spine.rotation.x += 0.28 * thrustP; }
          } else if (this.swingType === 'attack_spin') {
            // Full 360-Degree Physical Whirlwind Body Spin
            e.root.rotation.y = k * Math.PI * 2;
            e.root.rotation.x = 0.18 * env;
            e.root.position.y = Math.sin(k * Math.PI) * 7;
            if (e.rightArm) { e.rightArm.rotation.x -= 1.45 * env; e.rightArm.rotation.z += 0.95 * env; }
            if (e.leftArm) { e.leftArm.rotation.z -= 0.75 * env; }
            if (e.spine) { e.spine.rotation.x += 0.22 * env; }
          } else {
            // Dramatic Overhead Leap + Heavy Two-Handed Vertical Chop Slam
            const cleave = k < 0.34 ? (-2.05 * (k / 0.34)) : (-2.05 + 3.65 * Math.min(1, (k - 0.34) / 0.32));
            e.root.position.y = Math.sin(Math.min(1, k * 1.4) * Math.PI) * 22;
            e.root.position.z = Math.sin(k * Math.PI) * 20;
            e.root.rotation.x = cleave > 0 ? 0.36 * env : -0.22 * env;
            if (e.rightArm) { e.rightArm.rotation.x += cleave; }
            if (e.leftArm) { e.leftArm.rotation.x += cleave * 0.85; }
            if (e.spine) { e.spine.rotation.x += (cleave > 0 ? 0.44 : -0.24) * env; }
          }
        } else {
          if (this.swingType === 'attack_1') {
            e.root.position.z = Math.sin(k * Math.PI) * 8;
            e.root.rotation.y = -0.32 * env;
            if (e.rightArm) { e.rightArm.rotation.x -= 1.55 * env; e.rightArm.rotation.y += 0.38 * env; }
            if (e.spine) { e.spine.rotation.y -= 0.35 * env; }
          } else {
            e.root.position.y = Math.sin(k * Math.PI) * 10;
            e.root.rotation.x = -0.16 * env;
            if (e.rightArm) { e.rightArm.rotation.x -= 1.75 * env; e.rightArm.rotation.z -= 0.42 * env; }
            if (e.leftArm) { e.leftArm.rotation.x -= 1.75 * env; e.leftArm.rotation.z += 0.42 * env; }
          }
        }
        if (this.swingElapsed >= this.swingDur) {
          this.swingType = null;
          e.root.position.set(0, 0, 0);
          e.root.rotation.set(0, 0, 0);
        }
      }

      // Hit flash red emissive tint
      const flashHex = p.hitFlash > 0 ? 0x771818 : 0x000000;
      for (const msh of e.meshes) {
        const mats = Array.isArray(msh.material) ? msh.material : [msh.material];
        for (const m of mats) {
          if (m && m.emissive) m.emissive.setHex(flashHex);
        }
      }

      player3DGroup.position.set(p.x, p.flightY || 0, p.y);
      // Smooth 360-degree 3D rotation
      let diff = p.rotY - player3DGroup.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      player3DGroup.rotation.y += diff * Math.min(1, dt * 16);
    }
  };


  /* ==================== 3D RIGGED MONSTER LIBRARY + HAND-BONE LOW-POLY WEAPONS ==================== */
  function cloneSkinnedScene(source) {
    const sourceLookup = new Map();
    const cloneLookup = new Map();
    const clone = source.clone(true);

    const parallelTraverse = (a, b, cb) => {
      cb(a, b);
      for (let i = 0; i < a.children.length; i++) {
        if (b.children[i]) parallelTraverse(a.children[i], b.children[i], cb);
      }
    };
    parallelTraverse(source, clone, (sNode, cNode) => {
      sourceLookup.set(cNode, sNode);
      cloneLookup.set(sNode, cNode);
    });

    clone.traverse((node) => {
      if (!node.isSkinnedMesh) return;
      const srcMesh = sourceLookup.get(node);
      if (!srcMesh || !srcMesh.skeleton) return;
      const newBones = srcMesh.skeleton.bones.map(b => cloneLookup.get(b) || b);
      node.bind(new THREE.Skeleton(newBones, srcMesh.skeleton.boneInverses.map(m => m.clone())), srcMesh.bindMatrix.clone());
    });
    return clone;
  }

  function makeLowPolyMobWeapon(mobType) {
    // Canonical weapon-local space: handle centered at origin, blade extends along +Z (forward),
    // sharp edge along +/-Y (vertical plane), flat sides along +/-X. Shield front face points along +Z.
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x6E7885, roughness: 0.52, metalness: 0.48 });
    const rustMat = new THREE.MeshStandardMaterial({ color: 0x7A4A2E, roughness: 0.85, metalness: 0.25 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5C3A21, roughness: 0.9, metalness: 0.05 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xC9983A, roughness: 0.38, metalness: 0.65 });
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xFF6B26 });

    if (mobType === 'goblin') {
      // Chunky jagged rusty iron dagger pointing along +Z
      const g = new THREE.Group();
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.11, 5), woodMat);
      handle.rotation.x = Math.PI / 2; handle.position.z = 0.02; g.add(handle);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.085, 0.022), rustMat);
      guard.position.z = 0.075; g.add(guard);
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.23, 4), ironMat);
      blade.rotation.x = Math.PI / 2;
      blade.scale.set(0.38, 1.0, 1.0);
      blade.position.z = 0.195; g.add(blade);
      return { right: g, left: null };
    }
    if (mobType === 'skeleton') {
      // Right: weathered short sword pointing along +Z; Left: iron-rimmed buckler shield facing +Z
      const sw = new THREE.Group();
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.13, 5), woodMat);
      handle.rotation.x = Math.PI / 2; handle.position.z = 0.02; sw.add(handle);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.125, 0.025), rustMat);
      guard.position.z = 0.085; sw.add(guard);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.056, 0.32), ironMat);
      blade.position.z = 0.255; sw.add(blade);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.095, 4), ironMat);
      tip.rotation.x = Math.PI / 2;
      tip.scale.set(0.38, 1.0, 1.0);
      tip.position.z = 0.46; sw.add(tip);

      const sh = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.032, 8), ironMat);
      rim.rotation.x = Math.PI / 2; sh.add(rim);
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.038, 8), woodMat);
      face.rotation.x = Math.PI / 2; sh.add(face);
      const boss = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.06, 6), rustMat);
      boss.rotation.x = Math.PI / 2; boss.position.z = 0.032; sh.add(boss);
      return { right: sw, left: sh };
    }
    if (mobType === 'wasteland_boss') {
      // Massive dark-iron & glowing fiery-orange Runed Greatsword pointing along +Z
      const gs = new THREE.Group();
      const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.034, 0), goldMat);
      pommel.position.z = -0.05; gs.add(pommel);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.18, 6), woodMat);
      handle.rotation.x = Math.PI / 2; handle.position.z = 0.04; gs.add(handle);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.24, 0.042), goldMat);
      guard.position.z = 0.135; gs.add(guard);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.105, 0.56), ironMat);
      blade.position.z = 0.43; gs.add(blade);
      const rune = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.03, 0.44), emberMat);
      rune.position.z = 0.42; gs.add(rune);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 4), ironMat);
      tip.rotation.x = Math.PI / 2;
      tip.scale.set(0.38, 1.0, 1.0);
      tip.position.z = 0.79; gs.add(tip);
      return { right: gs, left: null };
    }
    const makeStaff = (orbHex, shaftHex) => {
      const st = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.019, 0.72, 6), new THREE.MeshStandardMaterial({ color: shaftHex || 0x3D281A, roughness: 0.85 }));
      shaft.rotation.x = Math.PI / 2; shaft.position.z = 0.24; st.add(shaft);
      const crown = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 6, 8), goldMat);
      crown.position.z = 0.62; st.add(crown);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), new THREE.MeshBasicMaterial({ color: orbHex }));
      orb.position.z = 0.62; st.add(orb);
      return st;
    };
    const makeBlade = (bladeHex, glowHex, len, width) => {
      const b = new THREE.Group();
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.16, 6), woodMat);
      handle.rotation.x = Math.PI / 2; handle.position.z = 0.03; b.add(handle);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.045, width * 2.2, 0.032), goldMat);
      guard.position.z = 0.11; b.add(guard);
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.022, width, len), new THREE.MeshStandardMaterial({ color: bladeHex, roughness: 0.4, metalness: 0.55 }));
      core.position.z = 0.12 + len * 0.5; b.add(core);
      if (glowHex) {
        const edge = new THREE.Mesh(new THREE.BoxGeometry(0.028, width * 0.32, len * 0.82), new THREE.MeshBasicMaterial({ color: glowHex }));
        edge.position.z = 0.12 + len * 0.48; b.add(edge);
      }
      const tip = new THREE.Mesh(new THREE.ConeGeometry(width * 0.72, 0.12, 4), new THREE.MeshStandardMaterial({ color: bladeHex, roughness: 0.4, metalness: 0.55 }));
      tip.rotation.x = Math.PI / 2; tip.scale.set(0.38, 1, 1); tip.position.z = 0.12 + len + 0.06; b.add(tip);
      return b;
    };
    if (mobType === 'cultist')       return { right: makeStaff(0xFF7B29, 0x3D1924), left: null };
    if (mobType === 'abyss_knight')  return { right: makeBlade(0x2E2A36, 0xFF3E3E, 0.46, 0.075), left: null };
    if (mobType === 'ashen_boss')    return { right: makeBlade(0x2B1618, 0xFF7B1A, 0.68, 0.12),  left: null };
    if (mobType === 'venom_stalker') return { right: makeBlade(0x24472F, 0x7BFF4D, 0.28, 0.052), left: makeBlade(0x24472F, 0x7BFF4D, 0.28, 0.052) };
    if (mobType === 'plague_druid')  return { right: makeStaff(0x88FF4D, 0x3A2D1E), left: null };
    if (mobType === 'star_sentinel') return { right: makeBlade(0x3B4285, 0x66F0FF, 0.48, 0.08),  left: null };
    if (mobType === 'void_weaver')   return { right: makeStaff(0x8CF4FF, 0x2B2452), left: null };
    if (mobType === 'astral_boss')   return { right: makeBlade(0x32347A, 0xFFE678, 0.70, 0.12),  left: null };
    if (mobType === 'rift_reaver')   return { right: makeBlade(0x2B1538, 0xFF4DF0, 0.36, 0.065), left: makeBlade(0x2B1538, 0xFF4DF0, 0.36, 0.065) };
    if (mobType === 'chaos_lord')    return { right: makeStaff(0xFF4DF0, 0x240E30), left: null };
    if (mobType === 'void_boss')     return { right: makeBlade(0x260F38, 0xE64DFF, 0.74, 0.13),  left: null };
    return { right: null, left: null };
  }

  const Mob3D = {
    templates: {},
    loading: {},
    callbacks: {},
    baseScale: {
      goblin: 72,
      skeleton: 80,
      wolf: 66,
      wasteland_boss: 128,
      // Stage 2
      golem: 96,
      cultist: 86,
      frost_boss: 138,
      // Stage 3
      abyss_knight: 98,
      ashen_boss: 146,
      // Stage 4
      venom_stalker: 92,
      plague_druid: 90,
      venom_boss: 144,
      // Stage 5
      star_sentinel: 98,
      void_weaver: 92,
      astral_boss: 146,
      // Stage 6
      rift_reaver: 96,
      chaos_lord: 94,
      void_boss: 150,
      slime: 68,
      mushroom: 82,
      three_eyed_lord: 152,
      void_dragon: 176,
      endgame_chaos: 192,
      endgame_tyranny: 204,
      endgame_greed: 198,
      endgame_void: 208
    },
    b64ToBuf(b64) {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return bytes.buffer;
    },
    hasType(type) {
      return !!(this.templates[type] || (window.MOB_GLB_BUNDLE && window.MOB_GLB_BUNDLE[type]));
    },
    preloadTypes(types) {
      const uniq = Array.from(new Set(types || []));
      const promises = uniq.map(t => new Promise((resolve) => {
        if (!this.hasType(t)) { resolve(); return; }
        this.ensureType(t, () => resolve());
      }));
      return Promise.all(promises);
    },
    disposeUnused(keepTypes) {
      const keep = new Set(keepTypes || []);
      for (const k of Object.keys(this.templates)) {
        if (keep.has(k)) continue;
        const tpl = this.templates[k];
        if (tpl && tpl.root) {
          tpl.root.traverse((ch) => {
            if (ch.isMesh) {
              if (ch.geometry) ch.geometry.dispose();
              const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
              for (const mt of mats) {
                if (!mt) continue;
                if (mt.map) mt.map.dispose();
                mt.dispose();
              }
            }
          });
        }
        delete this.templates[k];
      }
    },
    ensureType(type, cb) {
      if (!this.hasType(type) || typeof THREE === 'undefined' || !THREE.GLTFLoader) return;
      if (this.templates[type]) { if (cb) cb(this.templates[type]); return; }
      if (!this.callbacks[type]) this.callbacks[type] = [];
      if (cb) this.callbacks[type].push(cb);
      if (this.loading[type]) return;
      this.loading[type] = true;

      const loader = new THREE.GLTFLoader();
      try {
        const buf = this.b64ToBuf(window.MOB_GLB_BUNDLE[type]);
        loader.parse(buf, '', (gltf) => {
          this.loading[type] = false;
          const root = gltf.scene || (gltf.scenes && gltf.scenes[0]);
          if (!root) return;
          root.traverse((ch) => {
            if (ch.isMesh) {
              ch.castShadow = (type.endsWith('_boss') || type === 'three_eyed_lord' || type === 'void_dragon' || type.startsWith('endgame_'));
              ch.receiveShadow = true;
              ch.frustumCulled = false;
              const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
              for (const m of mats) {
                if (!m) continue;
                if (m.map) { m.map.encoding = THREE.sRGBEncoding; m.map.anisotropy = 4; m.map.needsUpdate = true; }
                m.roughness = Math.max(0.75, m.roughness !== undefined ? m.roughness : 0.85);
                m.metalness = Math.min(0.22, m.metalness || 0.06);
              }
            }
          });
          const tpl = { root, animations: gltf.animations || [] };
          this.templates[type] = tpl;
          const list = this.callbacks[type].splice(0);
          for (const fn of list) { try { fn(tpl); } catch (e) {} }
        }, () => {
          this.loading[type] = false;
          const list = (this.callbacks[type] || []).splice(0);
          for (const fn of list) { try { fn(null); } catch (e) {} }
        });
      } catch (e) {
        this.loading[type] = false;
        const list = (this.callbacks[type] || []).splice(0);
        for (const fn of list) { try { fn(null); } catch (e2) {} }
      }
    },
    attachToMonster(m) {
      if (!this.hasType(m.type)) return;
      this.ensureType(m.type, (tpl) => {
        if (!m.alive) return;
        const wrap = new THREE.Group();
        const cloned = cloneSkinnedScene(tpl.root);
        const rarityBoost = m.isBoss ? 1.0 : (m.rarity === 'rare' ? 1.18 : (m.rarity === 'magic' ? 1.08 : 1.0));
        const sc = (this.baseScale[m.type] || 76) * rarityBoost;
        cloned.scale.set(sc, sc, sc);
        wrap.add(cloned);
        if (m.type === 'endgame_greed') {
          const hRing = new THREE.Mesh(
            new THREE.TorusGeometry(62, 3.2, 8, 36),
            new THREE.MeshBasicMaterial({ color: 0xFFE066, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false })
          );
          hRing.position.set(0, 122, -16);
          wrap.add(hRing);
          m._greedHalo = hRing;
        }

        const bones = {};
        const meshes = [];
        cloned.traverse((ch) => {
          if (ch.isBone || (ch.name && (ch.name.toLowerCase().includes('mixamorig') || ch.name.toLowerCase().includes('tripo')))) {
            const norm = (ch.name || '').replace(/[^a-z0-9]/gi, '').toLowerCase();
            bones[norm] = ch;
          }
          if (ch.isMesh) {
            // Clone materials lightly only for Boss or unique hit flash isolation? Share base materials & tint via emissive on flash!
            meshes.push(ch);
          }
        });

        const mixer = new THREE.AnimationMixer(cloned);
        const actions = {};
        for (const clip of tpl.animations) {
          const nm = (clip.name || '').toLowerCase();
          const act = mixer.clipAction(clip);
          if (nm.includes('idle') || nm.includes('wait') || nm.includes('look_around') || nm.includes('standing') || nm.includes('swagger') || nm.includes('levitat') || nm.includes('hover')) actions.idle = act;
          else if (nm.includes('angry') || nm.includes('attack') || nm.includes('roar') || nm.includes('kick') || nm.includes('刺擊')) { act.timeScale = 1.15; actions.attack = act; }
          else if (nm.includes('run')) { act.timeScale = 1.2; actions.run = act; }
          else if (nm.includes('walk')) { act.timeScale = 1.05; actions.walk = act; }
        }
        if (!actions.run && actions.walk) actions.run = actions.walk;
        if (!actions.idle) actions.idle = actions.walk || actions.run || (tpl.animations[0] ? mixer.clipAction(tpl.animations[0]) : null);
        if (actions.idle) {
          actions.idle.play();
          if (m.type === 'wolf') actions.idle.timeScale = 0.0; // stand still until moving
        }

        // Evaluate frame 0 of idle pose so we can compute exact world-to-hand-bone orientation!
        mixer.update(0.01);
        wrap.updateMatrixWorld(true);

        // Attach low-poly 3D weapons aligned cleanly to character-root forward (+Z) & outward (+X)
        const weps = makeLowPolyMobWeapon(m.type);
        const rHand = bones['mixamorigrighthand'] || bones['righthand'];
        const lHand = bones['mixamoriglefthand'] || bones['lefthand'];
        if (weps.right && rHand) {
          const qHand = new THREE.Quaternion();
          rHand.getWorldQuaternion(qHand);
          // Point blade forward (+Z) and angled ~24 deg upward (+Y) in character-root space
          const qDesired = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.42, 0.08, 0));
          weps.right.quaternion.copy(qHand.clone().invert().multiply(qDesired));
          rHand.add(weps.right);
        }
        if (weps.left && lHand) {
          const qHand = new THREE.Quaternion();
          lHand.getWorldQuaternion(qHand);
          // Point shield front outward-left (+X) & slightly forward (+Z)
          const qDesired = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI * 0.36, 0));
          const qInv = qHand.clone().invert();
          weps.left.quaternion.copy(qInv.clone().multiply(qDesired));
          // Offset shield slightly outward along character's +X so it never clips into torso
          const outVec = new THREE.Vector3(0.055, 0.01, 0.025).applyQuaternion(qInv);
          weps.left.position.copy(outVec);
          lHand.add(weps.left);
        }

        wrap.position.set(m.x, 0, m.y);
        worldGroup.add(wrap);
        if (m.isBoss && m.shadow) m.shadow.visible = false; // Boss casts real 3D shadow
        m.model3D = {
          wrap, root: cloned, mixer, actions, curAct: 'idle', meshes,
          rightArm: bones['mixamorigrightarm'] || bones['rightarm'] || null,
          spine: bones['mixamorigspine2'] || bones['mixamorigspine1'] || bones['mixamorigspine'] || null,
          atkSwing: 0
        };
      });
    }
  };

  /* ==================== PLAYER ANIMATION CONTROL ==================== */
  let playerRenderH = 92;
  function setPlayerAnim(animId, lockDur) {
    const p = state.player;
    const isAtk = (animId === 'attack_1' || animId === 'attack_2' || animId === 'attack_thrust' || animId === 'attack_spin' || animId === 'hit');
    if (p.animState === animId && !isAtk) return;
    p.animState = animId;
    Char3D.setAnim(animId);
    if (lockDur) p.animLock = lockDur;
  }

  /* ==================== WORLD LOADING, 3D ENVIRONMENT & CAMPS ==================== */
  const _floatMeshPool = [];
  const _dmgTexCache = new Map();
  const MAX_TEX_CACHE = 64;

  function getCachedFloatTex(key, factory) {
    if (_dmgTexCache.has(key)) {
      const t = _dmgTexCache.get(key);
      _dmgTexCache.delete(key);
      _dmgTexCache.set(key, t);
      return t;
    }
    const t = factory();
    if (_dmgTexCache.size >= MAX_TEX_CACHE) {
      const oldestKey = _dmgTexCache.keys().next().value;
      const oldTex = _dmgTexCache.get(oldestKey);
      _dmgTexCache.delete(oldestKey);
      if (oldTex && oldTex !== _critBannerTex) { try { oldTex.dispose(); } catch (e) {} }
    }
    _dmgTexCache.set(key, t);
    return t;
  }

  function acquireFloatMesh(geo, tex, renderOrder) {
    let mesh = _floatMeshPool.pop();
    if (mesh) {
      mesh.geometry = geo;
      mesh.material.map = tex;
      mesh.material.opacity = 1;
      mesh.material.needsUpdate = true;
      mesh.visible = true;
      mesh.renderOrder = renderOrder || 0;
    } else {
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
      mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = -0.35;
      mesh.renderOrder = renderOrder || 0;
    }
    return mesh;
  }

  function disposeFloatTextEntry(ft) {
    if (!ft || !ft.mesh) return;
    if (ft.mesh.parent) ft.mesh.parent.remove(ft.mesh);
    ft.mesh.visible = false;
    if (_floatMeshPool.length < 28) {
      _floatMeshPool.push(ft.mesh);
    } else if (ft.mesh.material) {
      try { ft.mesh.material.dispose(); } catch (e) {}
    }
  }

  function clearWorldObjects() {
    for (const v of state.vfxInstances) {
      try { if (v && v.fx && v.fx.dispose) v.fx.dispose(); } catch (e) {}
    }
    for (const ft of state.floatTexts) disposeFloatTextEntry(ft);
    if (state.weather && state.weather.pts) {
      try { state.weather.pts.geometry.dispose(); state.weather.pts.material.dispose(); } catch (e) {}
    }
    if (state._groundMesh) {
      try {
        if (state._groundMesh.geometry) state._groundMesh.geometry.dispose();
        if (state._groundMesh.material) {
          if (state._groundMesh.material.map) state._groundMesh.material.map.dispose();
          state._groundMesh.material.dispose();
        }
      } catch (e) {}
      state._groundMesh = null;
    }
    if (state.bossTelegraphs) {
      for (const bt of state.bossTelegraphs) {
        if (bt.vfx && bt.vfx.dispose) { try { bt.vfx.dispose(); } catch (e) {} continue; }
        if (bt.group) {
          bt.group.traverse(o => {
            if (o.geometry) try { o.geometry.dispose(); } catch (e) {}
            if (o.material) try { o.material.dispose(); } catch (e) {}
          });
          worldGroup.remove(bt.group);
        }
      }
      state.bossTelegraphs = [];
    }
    for (const sfx of state.shaderFxList) {
      if (sfx.fx && sfx.fx.dispose) try { sfx.fx.dispose(); } catch (e) {}
      if (sfx.ring) {
        if (sfx.ring.parent) sfx.ring.parent.remove(sfx.ring);
        try { sfx.ring.geometry.dispose(); sfx.ring.material.dispose(); } catch (e) {}
      }
    }
    while (worldGroup.children.length > 0) worldGroup.remove(worldGroup.children[0]);
    state.monsters = [];
    state.loots = [];
    state.projectiles = [];
    state.groundEffects = [];
    state.stagedSkills = [];
    if (state.player) { state.player.swordFlight = null; state.player.flightY = 0; }
    state.vfxInstances = [];
    state.floatTexts = [];
    state.interactMeshes = [];
    if (typeof Npc3D !== 'undefined') Npc3D.mixers = [];
    state.animatedProps = [];
    state.flashLights = [];
    for (const slot of spellFlashPool) { slot.rem = 0; slot.light.intensity = 0; }
    state.shaderFxList = [];
    state.weather = null;
    if (typeof window !== 'undefined') window._acritoSpatialChunks = [];
    state._shadowForce = true;
  }


  /* ==================== RETURN-TO-TOWN 3D PORTAL CAST SEQUENCE ==================== */
  let _portaling = false;
  function castTownPortal() {
    if (state.mapId === 'town' || _portaling) {
      if (state.mapId !== 'town' && !_portaling) loadMap('town');
      return;
    }
    _portaling = true;
    const p = state.player;
    p.moveTarget = null;
    p.pendingInteract = null;
    moveRingMesh.visible = false;

    W.SFX.portal();
    spawnFloatText(p.x, p.y - 36, '開啟回城傳送門...', '#7CEEFF');
    addLog('system', '正在開啟返回暮光石城的傳送門...');

    // Spawn our redesigned 3D GLSL Swirling Arcane Portal right beside the player inside the dungeon!
    const px = p.x + p.facing * 58;
    const py = p.y - 14;
    const built = W.build3DInteractable({ kind: 'portal', x: px, y: py, label: '暮光石城傳送門' });
    built.group.scale.set(0.05, 0.05, 0.05);
    worldGroup.add(built.group);

    // Rising arcane teleport circle under player's feet
    const footRing = new THREE.Mesh(
      new THREE.RingGeometry(24, 38, 32),
      new THREE.MeshBasicMaterial({ color: 0x70F0FF, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    footRing.rotation.x = -Math.PI / 2;
    footRing.position.set(p.x, 3.5, p.y);
    worldGroup.add(footRing);
    spawnSpellFlash(px, py, 0x5CE6FF, 3.2, 1.3);

    const fxObj = {
      elapsed: 0,
      dur: 1.35,
      finished: false,
      update(dt) {
        this.elapsed += dt;
        const k = Math.min(1, this.elapsed / this.dur);
        const s = 0.05 + Math.sin(Math.min(1, k * 1.4) * Math.PI * 0.5) * 0.98;
        built.group.scale.set(s, s, s);
        footRing.rotation.z += dt * 3.8;
        footRing.position.set(p.x, 3.5 + k * 48, p.y);
        footRing.material.opacity = Math.max(0, 1 - k * 0.65);
        if (built.portalFx) {
          built.portalFx.vortexUniforms.uTime.value += dt * 2.4;
          built.portalFx.outerHalo.rotation.z += dt * 1.8;
          built.portalFx.innerRing.rotation.z -= dt * 3.0;
        }
        if (this.elapsed >= this.dur) {
          this.finished = true;
          _portaling = false;
          loadMap('town');
        }
      },
      dispose() {
        worldGroup.remove(built.group);
        worldGroup.remove(footRing);
        footRing.geometry.dispose();
        footRing.material.dispose();
      }
    };
    state.shaderFxList.push({ fx: fxObj });
  }

  function loadMap(mapId) {
    const mapDef = W.MAPS[mapId];
    if (!mapDef) return;
    clearWorldObjects();
    state.mapId = mapId;

    if (mapId.indexOf('endgame_') === 0) BGM.setTrack('boss_endgame');
    else if (mapId.endsWith('_boss')) BGM.setTrack('boss_stage');
    else BGM.setTrack('field');

    // 1. Atmosphere: Fog + Directional & Hemisphere Lighting
    renderer.setClearColor(mapDef.fogColor, 1);
    scene.fog = new THREE.FogExp2(mapDef.fogColor, mapDef.fogDensity);
    sunLight.color.setHex(mapDef.sunColor);
    sunLight.intensity = mapDef.sunIntensity;
    hemiLight.color.setHex(mapDef.hemiSky);
    hemiLight.groundColor.setHex(mapDef.hemiGround);

    // 2. 3D Ground Plane with Pixel-Art Map + BumpMap receiving Real Shadows
    const { tex, bumpTex, canvas } = W.createMapTexture(mapDef);
    currentMapCanvas = canvas;
    // Pre-bake static minimap background ONCE per map load (eliminates 20fps 1440x1080 downscale stalls!)
    minimapBgCanvas = document.createElement('canvas');
    const _mmEl = document.getElementById('minimapCanvas');
    minimapBgCanvas.width = _mmEl ? _mmEl.width : 160;
    minimapBgCanvas.height = _mmEl ? _mmEl.height : 120;
    const _mctx = minimapBgCanvas.getContext('2d');
    _mctx.imageSmoothingEnabled = false;
    _mctx.drawImage(canvas, 0, 0, minimapBgCanvas.width, minimapBgCanvas.height);
    _mctx.fillStyle = 'rgba(10, 8, 6, 0.28)';
    _mctx.fillRect(0, 0, minimapBgCanvas.width, minimapBgCanvas.height);
    _mctx.fillStyle = 'rgba(20, 16, 13, 0.78)';
    const _msx = minimapBgCanvas.width / mapDef.width, _msy = minimapBgCanvas.height / mapDef.height;
    for (const ob of mapDef.obstacles) {
      _mctx.fillRect(ob.x * _msx, ob.y * _msy, Math.max(2, ob.w * _msx), Math.max(2, ob.h * _msy));
    }
    const gGeo = new THREE.PlaneGeometry(mapDef.width, mapDef.height);
    const gMat = new THREE.MeshStandardMaterial({
      map: tex, roughness: 0.94, metalness: 0.0
    });
    const ground = new THREE.Mesh(gGeo, gMat);
    state._groundMesh = ground;
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(mapDef.width / 2, 0, mapDef.height / 2);
    ground.receiveShadow = true;
    worldGroup.add(ground);

    // 3. Build Real 3D Buildings / Ruins / Frost Spires / Obsidian Monoliths / Braziers
    state.animatedProps = W.build3DEnvironment(worldGroup, mapDef);

    // 4. 3D Weather / Atmospheric Particles
    state.weather = W.createWeatherParticles(mapDef);
    worldGroup.add(state.weather.pts);

    // 5. Spawn Player
    const p = state.player;
    p.x = mapDef.spawn.x;
    p.y = mapDef.spawn.y;
    p.moveTarget = null;
    p.targetMonsterId = null;
    updateTargetBar(null);
    if (window.AAATarotVFX && window.AAATarotVFX.warmUp) window.AAATarotVFX.warmUp();
    if (window.AAABossVFX && window.AAABossVFX.warmUp) window.AAABossVFX.warmUp();
    p.pendingInteract = null;
    p.pendingLootId = null;
    state.camX = p.x;
    state.camY = p.y;
    state.camOffsetX = 0;
    state.camOffsetY = 0;
    moveRingMesh.visible = false;

    if (mapDef.isTown) {
      p.hp = p.maxHp;
      p.mp = p.maxMp;
      if (p.flasks) { p.flasks.hp.cur = p.flasks.hp.max; p.flasks.mp.cur = p.flasks.mp.max; }
      Mob3D.disposeUnused([]);
      for (const inter of mapDef.interactables) addInteractable(inter);
      if (renderer && scene && camera) { try { renderer.compile(scene, camera); } catch (e) {} }
    } else {
      if (mapDef.returnPortal) {
        addInteractable({
          id: 'return_town', kind: 'portal', label: mapDef.returnPortal.label,
          x: mapDef.returnPortal.x, y: mapDef.returnPortal.y, action: 'town'
        });
      }
      if (mapDef.bossPortal) {
        addInteractable({
          id: 'boss_portal', kind: 'portal', label: mapDef.bossPortal.label,
          x: mapDef.bossPortal.x, y: mapDef.bossPortal.y, action: 'goto:' + mapDef.bossPortal.targetMap
        });
      }
      const stageTypes = [];
      for (const c of mapDef.camps) {
        if (c.type) stageTypes.push(c.type);
        if (c.types) stageTypes.push(...c.types);
        if (c.bossType) stageTypes.push(c.bossType);
      }
      Mob3D.disposeUnused(stageTypes);
      const loadToken = (state._mapLoadToken = (state._mapLoadToken || 0) + 1);
      AssetLoader.ensureStageMobs(mapId).then(() => {
        if (state._mapLoadToken !== loadToken || state.mapId !== mapId) return;
        spawnDungeonCamps(mapDef);
        if (renderer && scene && camera) { try { renderer.compile(scene, camera); } catch (e) {} }
        addLog('system', `踏入 ${mapDef.name}（${mapDef.subtitle}），共偵測到 ${state.monsters.length} 隻敵對目標。`);
      });
    }

    W.SFX.portal();
    addLog('system', `進入【${mapDef.name}】(${mapDef.subtitle})`);
    updateZoneHud();
    showZoneBanner(mapDef);
  }

  const Npc3D = {
    mixers: [],
    templates: {},
    loading: {},
    callbacks: {},
    b64ToBuf(b64) {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return bytes.buffer;
    },
    ensureTemplate(npcKey, cb) {
      if (this.templates[npcKey]) { if (cb) cb(this.templates[npcKey]); return; }
      if (!window.NPC_GLB_BUNDLE || !window.NPC_GLB_BUNDLE[npcKey] || typeof THREE === 'undefined' || !THREE.GLTFLoader) return;
      if (!this.callbacks[npcKey]) this.callbacks[npcKey] = [];
      if (cb) this.callbacks[npcKey].push(cb);
      if (this.loading[npcKey]) return;
      this.loading[npcKey] = true;
      const loader = new THREE.GLTFLoader();
      try {
        const buf = this.b64ToBuf(window.NPC_GLB_BUNDLE[npcKey]);
        loader.parse(buf, '', (gltf) => {
          this.loading[npcKey] = false;
          const root = gltf.scene || (gltf.scenes && gltf.scenes[0]);
          if (!root) return;
          root.traverse((ch) => {
            if (ch.isMesh) {
              ch.castShadow = true;
              ch.receiveShadow = true;
              ch.frustumCulled = false;
              const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
              for (const m of mats) {
                if (!m) continue;
                if (m.map) { m.map.encoding = THREE.sRGBEncoding; m.map.anisotropy = 4; m.map.needsUpdate = true; }
                m.roughness = Math.max(0.72, m.roughness !== undefined ? m.roughness : 0.82);
              }
            }
          });
          const tpl = { root, animations: gltf.animations || [] };
          this.templates[npcKey] = tpl;
          const list = (this.callbacks[npcKey] || []).splice(0);
          for (const fn of list) { try { fn(tpl); } catch (e) {} }
        }, () => { this.loading[npcKey] = false; });
      } catch (e) { this.loading[npcKey] = false; }
    },
    attach(npcKey, parentGroup, offsetPos, scaleVal, rotY, animSpeed) {
      this.ensureTemplate(npcKey, (tpl) => {
        if (!tpl || !parentGroup || !parentGroup.parent) return;
        const cloned = cloneSkinnedScene(tpl.root);
        cloned.scale.set(scaleVal, scaleVal, scaleVal);
        cloned.position.set(offsetPos[0], offsetPos[1], offsetPos[2]);
        cloned.rotation.y = rotY || 0;
        parentGroup.add(cloned);
        if (tpl.animations && tpl.animations.length) {
          const mixer = new THREE.AnimationMixer(cloned);
          const idleClip = tpl.animations.find(a => /idle|wait/i.test(a.name)) || tpl.animations[0];
          const act = mixer.clipAction(idleClip);
          act.timeScale = animSpeed || 0.9;
          act.play();
          this.mixers.push({ mixer, group: parentGroup });
        }
      });
    }
  };

  function addInteractable(inter) {
    const built = W.build3DInteractable(inter);
    worldGroup.add(built.group);

    const townCenterX = 720, townCenterY = 580;
    const faceCenterRot = Math.atan2(townCenterX - inter.x, townCenterY - inter.y);
    if (inter.id === 'npc_forge') {
      Npc3D.attach('blacksmith', built.group, [0, 0, 0], 90, faceCenterRot, 0.85);
    } else if (inter.id === 'npc_merchant') {
      Npc3D.attach('merchant', built.group, [0, 0, 0], 88, faceCenterRot, 0.55);
    } else if (inter.id === 'npc_shrine') {
      Npc3D.attach('leon', built.group, [0, 0, 0], 98, faceCenterRot, 0.85);
    }

    const lblCol = inter.kind === 'shrine' ? '#FFE27A' : (inter.kind === 'portal' ? '#8CF0FF' : '#F5E6C8');
    const lblMat = new THREE.MeshBasicMaterial({ map: makeLabelTexture(inter.label, lblCol, 'rgba(18,14,10,0.82)'), transparent: true, depthWrite: false });
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(132, 22), lblMat);
    lbl.position.set(inter.x, 104, inter.y);
    lbl.rotation.x = -0.35;
    worldGroup.add(lbl);

    state.interactMeshes.push({ data: inter, group: built.group, spinMesh: built.spinMesh, portalFx: built.portalFx || null, lbl });
  }

  let _mobSeq = 1;
  function spawnDungeonCamps(mapDef) {
    for (const camp of mapDef.camps) {
      for (let i = 0; i < camp.count; i++) {
        const ang = (Math.PI * 2 * i) / camp.count + (Math.random() - 0.5) * 0.5;
        const dist = 38 + Math.random() * (camp.radius - 38);
        let mx = Math.max(70, Math.min(mapDef.width - 70, camp.x + Math.cos(ang) * dist));
        let my = Math.max(70, Math.min(mapDef.height - 70, camp.y + Math.sin(ang) * dist));
        let freePt = findNearestFreeSpot(mx, my);
        // Ensure clean clearance from already-spawned monsters in same camp
        for (let tries = 0; tries < 6; tries++) {
          const tooClose = state.monsters.some(om => Math.hypot(om.x - freePt.x, om.y - freePt.y) < 58);
          if (!tooClose) break;
          const ra = Math.random() * Math.PI * 2;
          freePt = findNearestFreeSpot(freePt.x + Math.cos(ra) * 64, freePt.y + Math.sin(ra) * 64);
        }
        mx = freePt.x; my = freePt.y;
        const mType = camp.types[Math.floor(Math.random() * camp.types.length)];
        const roll = Math.random();
        const rarity = roll < 0.12 ? 'rare' : (roll < 0.38 ? 'magic' : 'normal');
        createMonster(mType, mx, my, camp, camp.level, rarity, null);
      }
      if (camp.isBoss && camp.bossType) {
        createMonster(camp.bossType, camp.x, camp.y, camp, camp.level, 'legendary', camp.bossName);
      }
    }
  }

  function createMonster(type, x, y, camp, level, rarity, customName) {
    const cfg = W.MONSTER_PALETTES[type] || W.MONSTER_PALETTES.goblin;
    const isBoss = !!cfg.boss;
    const isEndgameBoss = !!cfg.endgame;
    const lvScale = 1 + (level - 1) * 0.24;

    let hpMult = 1, dmgMult = 1, spdMult = 1, expMult = 1;
    const mods = [];
    if (rarity === 'magic') {
      hpMult = 1.48; dmgMult = 1.25; expMult = 1.65;
      mods.push(MONSTER_MODS[Math.floor(Math.random() * MONSTER_MODS.length)]);
    } else if (rarity === 'rare') {
      hpMult = 2.25; dmgMult = 1.55; expMult = 2.8;
      const pool = MONSTER_MODS.slice().sort(() => Math.random() - 0.5);
      mods.push(pool[0], pool[1]);
    } else if (rarity === 'legendary') {
      hpMult = 1.35; dmgMult = 1.25; expMult = 3.2;
      mods.push(MONSTER_MODS[1], MONSTER_MODS[2]);
    }
    for (const m of mods) {
      if (m.hpMult) hpMult *= m.hpMult;
      if (m.dmgMult) dmgMult *= m.dmgMult;
      if (m.spdMult) spdMult *= m.spdMult;
    }

    const maxHp = Math.round(cfg.hp * lvScale * hpMult);
    const dmg = Math.round(cfg.dmg * lvScale * dmgMult);
    const spd = Math.round(cfg.spd * spdMult);
    const exp = Math.round(cfg.exp * lvScale * expMult);

    const size = isBoss ? 128 : (rarity === 'rare' ? 88 : 76);
    const mesh = null; // 100% 3D monsters only — zero 2D monster billboards!

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(size * 0.72, size * 0.52),
      new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(x, 1.1, y);
    worldGroup.add(shadow);

    let auraMesh = null;
    if (rarity !== 'normal') {
      const auraCol = EQ.RARITY_CONFIG[rarity].color;
      const aMat = new THREE.MeshBasicMaterial({ map: makeCircleRingTexture(auraCol, 'rgba(0,0,0,0.14)'), transparent: true, depthWrite: false });
      auraMesh = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.88, size * 0.88), aMat);
      auraMesh.rotation.x = -Math.PI / 2;
      auraMesh.position.set(x, 1.4, y);
      worldGroup.add(auraMesh);
    }

    const barW = isBoss ? 78 : 48;
    const hpBg = new THREE.Mesh(new THREE.PlaneGeometry(barW + 2, 6), new THREE.MeshBasicMaterial({ color: 0x140D0A, depthWrite: false }));
    const hpFill = new THREE.Mesh(
      new THREE.PlaneGeometry(barW, 4),
      new THREE.MeshBasicMaterial({ color: rarity === 'rare' ? 0xF0C446 : (rarity === 'magic' ? 0x6699FF : (isBoss ? 0xD97724 : 0xCC3B2E)), depthWrite: false })
    );
    hpBg.rotation.x = -0.35;
    hpFill.rotation.x = -0.35;
    hpBg.position.set(x, size * 0.96, y);
    hpFill.position.set(x, size * 0.96, y + 0.5);
    worldGroup.add(hpBg);
    worldGroup.add(hpFill);

    const prefix = rarity === 'magic' ? '魔法・' : (rarity === 'rare' ? '稀有・' : (isBoss ? '首領・' : ''));
    const mobObj = {
      id: 'm_' + (_mobSeq++),
      type,
      name: customName || (prefix + cfg.name),
      level, rarity, isBoss, isEndgameBoss, ranged: !!cfg.ranged, mods,
      x, y, homeX: camp.x, homeY: camp.y, campId: camp.id,
      hp: maxHp, maxHp, dmg, spd, range: cfg.range, exp,
      atkCd: 0.4 + Math.random() * 0.5,
      hitFlash: 0, chillTimer: 0, hexTimer: 0, exposeTimer: 0, witherTimer: 0, shockTimer: 0, bleedTimer: 0, bleedTick: 0,
      burnTimer: 0, burnTick: 0, burnDmg: 0,
      elemRes: {
        fire:  (state.mapId === 'ashen_sanctum' || state.mapId === 'ashen_sanctum_boss' || type === 'endgame_tyranny') ? 25 : 0,
        cold:  (state.mapId === 'frost_ridge' || state.mapId === 'frost_ridge_boss') ? 25 : 0,
        lightning: (state.mapId === 'astral_citadel' || state.mapId === 'astral_citadel_boss') ? 25 : 0,
        chaos: (type === 'endgame_chaos' ? 35 : (type === 'chaos_lord' ? 25 : (state.mapId === 'void_throne' ? 15 : 0)))
      },
      facing: -1, size, mesh, shadow, auraMesh, hpBg, hpFill, hpBarW: barW,
      anim: null,
      aggroTimer: 0,
      leashing: false,
      stuckTimer: 0,
      lastCheckX: x,
      lastCheckY: y,
      detourTimer: 0,
      detourDir: Math.random() < 0.5 ? 1 : -1,
      wanderTimer: 1.5 + Math.random() * 3.5,
      wanderX: x,
      wanderY: y,
      bossSkillCd: isBoss ? 1.0 : 0,
      bossSkillIdx: 0,
      rotY: 0,
      model3D: null,
      alive: true
    };
    state.monsters.push(mobObj);
    Mob3D.attachToMonster(mobObj);
  }

  /* ==================== COLLISION ==================== */
  function isBlocked(x, y) {
    const mapDef = W.MAPS[state.mapId];
    if (!mapDef) return true;
    const pad = 48;
    if (x < pad || y < pad || x > mapDef.width - pad || y > mapDef.height - pad) return true;
    for (const ob of mapDef.obstacles) {
      if (x > ob.x - 18 && x < ob.x + ob.w + 18 && y > ob.y - 18 && y < ob.y + ob.h + 18) return true;
    }
    return false;
  }

  /* ==================== COMBAT, SKILLS, DYNAMIC LIGHTS & VFX ==================== */
  function getClassSkills() {
    const p = state.player;
    const vfxList = ASSETS.vfx[p.classId] || [];
    const metaList = CLASS_META[p.classId].skills;
    const res = metaList.map((m, i) => {
      const merged = Object.assign({}, m, vfxList[i] || {});
      if (m.nameOverride) merged.name = m.nameOverride;
      // Aggregate up to 2 socketed Support Gems on this skill
      const sockets = (p.skillSockets && p.skillSockets[merged.id]) || [null, null];
      let gemAoePct = 0, gemAtkSpdPct = 0, gemProjAdd = 0, gemDmgPct = 0, gemCdrPct = 0, gemCritBonus = 0, gemMpRedPct = 0;
      for (const sGem of sockets) {
        if (!sGem) continue;
        const gDef = SUPPORT_GEM_MAP[sGem.gemId];
        if (!gDef || !gDef.mods || !canSupportSkill(gDef, merged).ok) continue;
        gemAoePct += gDef.mods.aoePct || 0;
        gemAtkSpdPct += gDef.mods.atkSpdPct || 0;
        gemProjAdd += gDef.mods.projAdd || 0;
        gemDmgPct += gDef.mods.dmgPct || 0;
        gemCdrPct += gDef.mods.cdrPct || 0;
        gemCritBonus += gDef.mods.critBonus || 0;
        gemMpRedPct += gDef.mods.mpReducePct || 0;
      }
      merged.sockets = sockets;
      merged.gemAtkSpdPct = gemAtkSpdPct;
      merged.gemCdrPct = gemCdrPct;
      merged.gemDmgPct = gemDmgPct;
      merged.gemAoePct = gemAoePct;
      merged.gemProjAdd = gemProjAdd;
      merged.baseMult = m.mult || 1.0;
      merged.mult = merged.baseMult * (1 + gemDmgPct / 100);
      merged.cd = Math.max(0.28, (merged.cd || 1.0) * Math.max(0.35, 1 - gemCdrPct / 100));
      merged.mp = Math.max(0, Math.round((merged.mp || 0) * Math.max(0.5, 1 - gemMpRedPct / 100)));
      merged.critBonus = (merged.critBonus || 0) + gemCritBonus;

      const totalAoePct = ((p.stats && p.stats.skillAoePct) || 0) + (p.talentAoePct || 0) + gemAoePct;
      const calcAoeScale = Math.max(0.85, Math.min(1.38, Math.sqrt(Math.max(0.72, 1.0 + (totalAoePct * 0.45) / 100))));
      merged.totalAoePct = totalAoePct;
      const baseVars = {
        projectileCount: m.projSpd ? ((m.projectileCount || 1) + gemProjAdd + ((p.talentBonuses && p.talentBonuses.projAdd) || 0)) : 0,
        spreadAngle: m.spreadAngle || 16,
        pierce: m.pierce || 1,
        aoeRadius: m.radius || 80,
        aoeScale: calcAoeScale,
        range: m.range || 160,
        projSpeed: m.projSpd || 560,
        chainCount: m.chain || 0,
        duration: m.dur || 0,
        vfxSpeed: 1.0,
        glowIntensity: 1.0
      };
      const mod = (p.skillMods && p.skillMods[merged.id]) || {};
      merged.vars = window.PoESkillVFX.normalizeSkillOptions(baseVars, mod);
      if (!m.projSpd) merged.vars.projectileCount = 0;
      if (!merged.tags) merged.tags = m.isHyperMeteor ? ['攻擊', '投射物', '範圍', '火焰'] : ['攻擊'];
      merged.effectiveRadius = Math.round(merged.vars.aoeRadius * merged.vars.aoeScale);
      return merged;
    });
    const hmMod = (p.skillMods && p.skillMods['hyperdimensional_meteor_arrow']) || {};
    const hmAoeScale = Math.max(0.6, Math.min(1.8, hmMod.aoeScale || 1.0));
    const hmQty = Math.max(12, Math.min(60, Math.round(hmMod.projectileCount || 36)));
    const hmBaseRad = 135;
    // Reserved for upcoming Mage 3rd-Job Advancement (kept in code, hidden from Lv.1-2nd job bar)
    const UNLOCK_HYPER_METEOR_3RD_JOB = false;
    if (UNLOCK_HYPER_METEOR_3RD_JOB) res.push({
      id: 'hyperdimensional_meteor_arrow',
      name: '超時空流星箭',
      cd: 16.0, mp: 30, mult: 0.95, range: 360, radius: hmBaseRad,
      anim: 'attack_2', sfx: 'heavy', flash: 0xFF7B14, spell: true,
      targeting: 'cursor_or_forward_ground_aoe',
      isHyperMeteor: true,
      vars: {
        projectileCount: hmQty, spreadAngle: 0, pierce: 1,
        aoeRadius: hmBaseRad, aoeScale: hmAoeScale, range: 360,
        projSpeed: 0, chainCount: 0, duration: 7.5, vfxSpeed: 1.15, glowIntensity: 1.0
      },
      effectiveRadius: Math.round(hmBaseRad * hmAoeScale),
      desc: '開啟 7 座星雲裂隙傳送門，傾瀉 3D 炙焰流星箭覆蓋轟炸目標區域（已依人物比例校準大小）。'
    });
    return res;
  }

  let _flashPoolIdx = 0;
  function spawnSpellFlash(x, y, colorHex, intensity, dur) {
    if (!spellFlashPool.length) return;
    const slot = spellFlashPool[_flashPoolIdx % spellFlashPool.length];
    _flashPoolIdx++;
    slot.light.color.setHex(colorHex || 0xFFE28A);
    slot.light.position.set(x, 62, y);
    slot.baseInt = intensity || 2.8;
    slot.maxDur = dur || 0.28;
    slot.rem = slot.maxDur;
    slot.light.intensity = slot.baseInt;
  }

  // Standby Ultimate Skill: 萬劍歸宗 (紅蓮劍獄 Preset: 0.70x, trail 1.15, glow 1.30, rad 2.80, explode)
  window.castTenThousandSwords = function (tx, ty, opts) {
    if (!window.TenThousandSwordsVFX || !worldGroup) return null;
    const p = state.player;
    const cx = (typeof tx === 'number') ? tx : p.x;
    const cy = (typeof ty === 'number') ? ty : p.y;
    const cfg = Object.assign({
      palette: 'crimsonAmber',
      swordCount: 1600,
      speed: 0.70,
      trailLength: 1.15,
      glowIntensity: 1.30,
      convergenceRadius: 2.80,
      finaleMode: 'explode',
      radius: 270
    }, opts || {});
    const fx = window.TenThousandSwordsVFX.create(cfg);
    fx.group.position.set(cx, 0, cy);
    worldGroup.add(fx.group);
    state.vfxInstances.push({ fx, mesh: fx.group, followCaster: false, ox: 0, oy: 0 });
    spawnSpellFlash(cx, cy, 0xFF5A36, 4.8, 1.1);
    triggerShake(0.32, 10);
    if (!W.MAPS[state.mapId].isTown && !(opts && opts.visualOnly)) {
      const skBase = { id: 'ten_thousand_swords', name: '萬劍歸宗・紅蓮劍獄', mult: 3.6, spell: true, kb: 68 };
      applyAreaDamage(cx, cy, cfg.radius, skBase, 0, 0);
      setTimeout(() => {
        if (!state.started || state.paused || p.hp <= 0) return;
        applyAreaDamage(cx, cy, cfg.radius * 1.12, Object.assign({}, skBase, { mult: 5.2, kb: 105 }), 0, 0);
        spawnSpellFlash(cx, cy, 0xFFB84D, 6.4, 1.15);
        triggerShake(0.46, 16);
      }, Math.round((cfg.duration || 5.2) / Math.max(0.15, cfg.speed) * 720));
    }
    addLog('combat', '發動備用奧義【萬劍歸宗・紅蓮劍獄】！');
    return fx;
  };

  function castTarotSkill(qwerIdx) {
    const p = state.player;
    if (state.paused || p.hp <= 0 || !window.AcritoTarot) return;
    const mapDef = W.MAPS[state.mapId];
    if (mapDef.isTown) { showToast('主城為安全區域，請進入副本施放塔羅神韻技能'); return; }
    const tarot = window.AcritoTarot.ensureTarotState(p);
    const res = window.AcritoTarot.evaluateResonance(tarot);
    if (!p.tarotCds) p.tarotCds = [0, 0, 0, 0];
    if (!p.tarotMaxCds) p.tarotMaxCds = [11, 11, 11, 18];

    let slotIdx = qwerIdx;
    if (slotIdx === undefined || slotIdx === null) {
      const ready = res.qwerSlots.filter(s => s.active && (p.tarotCds[s.idx] || 0) <= 0).sort((a, b) => b.tier - a.tier);
      const anyActive = res.qwerSlots.filter(s => s.active).sort((a, b) => b.tier - a.tier);
      if (ready.length) slotIdx = ready[0].idx;
      else if (anyActive.length) slotIdx = anyActive[0].idx;
      else slotIdx = 0;
    }

    const qSlot = res.qwerSlots[slotIdx];
    if (!qSlot || !qSlot.active || !qSlot.skill) {
      const keyLbl = (window.AcritoTarot.ROW_KEYS && window.AcritoTarot.ROW_KEYS[slotIdx]) || 'Q';
      showToast(slotIdx === 3
        ? '[R] 需激活 2 排以上套裝（或任一排達三階神韻）解鎖'
        : `[${keyLbl}] 未激活：請在塔羅第 ${slotIdx + 1} 排放入 4 張同系列不重複卡牌`);
      return;
    }
    if ((p.tarotCds[slotIdx] || 0) > 0) {
      showToast(`[${qSlot.key}] ${qSlot.skill.shortName} 冷卻中（${p.tarotCds[slotIdx].toFixed(1)} 秒）`);
      return;
    }

    const sk = qSlot.skill;
    const cdVal = Math.max(4.0, sk.cd * (1 - (p.stats.cdr || 0)));
    p.tarotCds[slotIdx] = cdVal;
    p.tarotMaxCds[slotIdx] = cdVal;

    let tx, ty;
    if (state.hasMouseAim) {
      const liveW = screenToWorld(state.mouseClientX, state.mouseClientY);
      state.mouseWorldX = liveW.x; state.mouseWorldY = liveW.y;
      const mdx = liveW.x - p.x, mdy = liveW.y - p.y;
      const md = Math.hypot(mdx, mdy) || 1;
      const reach = Math.min(md, 420);
      tx = p.x + (mdx / md) * reach;
      ty = p.y + (mdy / md) * reach;
    } else {
      const near = findNearestMonster(p.x, p.y, 360);
      tx = near ? near.x : p.x + Math.sin(p.rotY || 0) * 110;
      ty = near ? near.y : p.y + Math.cos(p.rotY || 0) * 110;
    }
    const dx = tx - p.x, dy = ty - p.y;
    const d = Math.hypot(dx, dy) || 1;
    p.rotY = Math.atan2(dx / d, dy / d);
    if (player3DGroup) player3DGroup.rotation.y = p.rotY;

    setPlayerAnim('attack_2', 0.44);
    if (W.SFX.advance) W.SFX.advance(); else if (W.SFX.heavy) W.SFX.heavy();

    window.AcritoTarot.showCastCutIn(qSlot.tier, qSlot.series, sk.leadCardId, sk.name);

    const fx = window.AcritoTarot.createResonanceVFX(qSlot.tier, {
      radius: sk.radius,
      seriesId: qSlot.series ? qSlot.series.id : 'olympian_sovereigns',
      accentHex: qSlot.series ? qSlot.series.accentHex : 0xF5D06B,
      secondaryHex: qSlot.series ? qSlot.series.secondaryHex : 0x5CE6FF,
      cardIds: (sk.cardIds && sk.cardIds.length) ? sk.cardIds : (sk.leadCardId ? [sk.leadCardId] : []),
      rotY: p.rotY
    });
    fx.group.position.set(tx, 0, ty);
    worldGroup.add(fx.group);
    state.vfxInstances.push({ fx, mesh: fx.group, followCaster: false, ox: 0, oy: 0 });

    const fxDur = (fx && fx.totalDur) ? fx.totalDur : (qSlot.tier === 3 ? 3.2 : (qSlot.tier === 2 ? 2.4 : 1.85));
    const accentFlash = qSlot.series ? qSlot.series.accentHex : 0xF5D06B;
    const dmgSkill = {
      id: 'tarot_resonance_t' + qSlot.tier,
      name: sk.name,
      mult: sk.mult,
      spell: true,
      kb: qSlot.tier === 3 ? 92 : (qSlot.tier === 2 ? 74 : 58),
      flash: accentFlash
    };
    let stageTimes, stageWeights;
    if (qSlot.tier >= 3) {
      stageTimes   = [0.12, fxDur * 0.27, fxDur * 0.46, fxDur * 0.66, fxDur * 0.86];
      stageWeights = [0.22, 0.24, 0.26, 0.30, 1.08];
    } else if (qSlot.tier === 2) {
      stageTimes   = [0.12, fxDur * 0.36, fxDur * 0.62, fxDur * 0.86];
      stageWeights = [0.25, 0.25, 0.30, 0.75];
    } else {
      stageTimes   = [0.12, fxDur * 0.48, fxDur * 0.86];
      stageWeights = [0.25, 0.30, 0.65];
    }
    state.stagedSkills.push({
      sk: dmgSkill,
      x: tx,
      y: ty,
      radius: sk.radius * (qSlot.tier === 3 ? 1.10 : 1.0),
      dirX: dx / d,
      dirY: dy / d,
      elapsed: 0,
      idx: 0,
      times: stageTimes,
      weights: stageWeights
    });
    spawnSpellFlash(tx, ty, accentFlash, 3.6, 0.55);

    if (sk.buffDur > 0 && sk.buffDmgPct > 0) {
      p.tarotBuffTimer = sk.buffDur;
      p.tarotBuffDmgPct = sk.buffDmgPct;
      recomputeStats(true);
      spawnFloatText(p.x, p.y - 18, `神諭祝福 +${sk.buffDmgPct}%`, '#FFE48A');
    }
    addLog('combat', `[${qSlot.key}] 發動【${sk.name}】！（${qSlot.series ? qSlot.series.name : ''} ${qSlot.totalStars}★）`);
  }

  function castSkill(slotIdx, targetX, targetY) {
    const p = state.player;
    if (state.paused || p.hp <= 0) return;
    const mapDef = W.MAPS[state.mapId];
    if (mapDef.isTown) { showToast('主城為安全區域，請由秘境傳送陣進入副本'); return; }

    const skills = getClassSkills();
    const sk = skills[slotIdx];
    if (!sk || p.skillCds[slotIdx] > 0) return;

    const freeMp = p.stats.uniqueIds && p.stats.uniqueIds.has('legendary_eye_of_eternity') && Math.random() < 0.2;
    if (!freeMp && p.mp < sk.mp) { showToast('魔力不足'); return; }

    if (!freeMp) p.mp = Math.max(0, p.mp - sk.mp);
    const cdVal = Math.max(0.25, sk.cd * (1 - (p.stats.cdr || 0)) / (1 + ((p.stats.atkSpdPct || 0) + (sk.gemAtkSpdPct || 0)) / 140));
    p.skillCds[slotIdx] = cdVal;
    p.skillMaxCds[slotIdx] = cdVal;

    let ax = targetX, ay = targetY;
    if (ax === undefined || ay === undefined) {
      if (state.hasMouseAim) {
        const liveW = screenToWorld(state.mouseClientX, state.mouseClientY);
        state.mouseWorldX = liveW.x;
        state.mouseWorldY = liveW.y;
        ax = liveW.x;
        ay = liveW.y;
      } else {
        const tMob = state.monsters.find(m => m.alive && m.id === p.targetMonsterId);
        const tDist = tMob ? Math.hypot(tMob.x - p.x, tMob.y - p.y) : Infinity;
        const aimReach = Math.max(260, (sk.range || 160) + 180);
        if (tMob && tDist <= aimReach) {
          ax = tMob.x; ay = tMob.y;
        } else {
          const near = findNearestMonster(p.x, p.y, aimReach);
          if (near) {
            ax = near.x; ay = near.y;
          } else {
            ax = p.x + Math.sin(p.rotY || 0) * 140;
            ay = p.y + Math.cos(p.rotY || 0) * 140;
          }
        }
      }
    }

    let dx = ax - p.x, dy = ay - p.y;
    let dist = Math.hypot(dx, dy);
    if (dist < 1) {
      dx = Math.sin(p.rotY || 0);
      dy = Math.cos(p.rotY || 0);
      dist = 1;
    }
    const dirX = dx / dist, dirY = dy / dist;
    p.facing = dirX >= 0 ? 1 : -1;
    // Immediately snap 3D hero facing toward target for ALL attacks (melee & ranged)
    p.rotY = Math.atan2(dirX, dirY);
    if (player3DGroup) player3DGroup.rotation.y = p.rotY;

    setPlayerAnim(sk.anim || 'attack_1', 0.34);
    if (W.SFX[sk.sfx]) W.SFX[sk.sfx]();

    const slotEl = document.querySelector(`.skill-slot[data-slot="${slotIdx}"]`);
    if (slotEl) {
      slotEl.classList.add('active-cast');
      setTimeout(() => slotEl.classList.remove('active-cast'), 180);
    }

    const effRad = sk.effectiveRadius || sk.radius || 80;

    if (sk.isHyperMeteor && typeof window.createHyperMeteorVFX === 'function') {
      const reachM = Math.min(dist, sk.vars.range);
      const tx = p.x + dirX * reachM;
      const ty = p.y + dirY * reachM;
      const fxScale = 24 * (sk.vars.aoeScale || 1.0);
      const fx = window.createHyperMeteorVFX({
        size: fxScale, speed: 1.15,
        quantity: sk.vars.projectileCount || 36,
        arrowSize: 0.92, blastSize: 0.92, blastGlow: 1.0
      });
      if (fx) {
        fx.group.position.set(tx - 1.2 * fxScale, 0, ty - 1.8 * fxScale);
        worldGroup.add(fx.group);
        fx.seek(0.01);
        // 1:1 ground hitbox ring around actual meteor impact zone
        const rMat = new THREE.MeshBasicMaterial({
          map: makeCircleRingTexture('#FF7B14', 'rgba(217,70,239,0.12)'),
          transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending
        });
        const ring = new THREE.Mesh(new THREE.PlaneGeometry(effRad * 2, effRad * 2), rMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(tx, 2.0, ty);
        worldGroup.add(ring);

        state.shaderFxList.push({ fx, ring, x: tx, y: ty, radius: effRad, sk, nextWave: 1.55, wavesLeft: 12 });
        spawnSpellFlash(tx, ty, 0xD946EF, 3.6, 0.7);
        spawnFloatText(tx, ty, '超時空流星箭', '#FF9436');
        triggerShake(0.22, 6);
      }
      return;
    }

    if (sk.shield) {
      p.shield = Math.round(p.maxHp * sk.shield);
      spawnVfx(sk, p.x, p.y, p.facing, true, 1.0, false, false);
      spawnSpellFlash(p.x, p.y, sk.flash, 2.8, 0.45);
      spawnFloatText(p.x, p.y, `+${p.shield} 護盾`, '#70E8FF');
      return;
    }

    const doMeleeDash = (dAmt, durSec) => {
      if (!dAmt || dAmt <= 0) return;
      p.moveTarget = null;
      if (moveRingMesh) moveRingMesh.visible = false;
      const dur = durSec || 0.14;
      p.dashRem = dur;
      p.dashVx = (dirX * dAmt) / dur;
      p.dashVy = (dirY * dAmt) / dur;
      p.rotY = Math.atan2(dirX, dirY);
      if (player3DGroup) player3DGroup.rotation.y = p.rotY;
    };

    if (sk.jadeSwordFlight) {
      const maxReach = Math.min(Math.max(dist, 90), sk.vars.range || 380);
      let tx = p.x, ty = p.y;
      const steps = 16;
      for (let s = 1; s <= steps; s++) {
        const cx = p.x + dirX * (maxReach * (s / steps));
        const cy = p.y + dirY * (maxReach * (s / steps));
        if (!isBlocked(cx, cy)) { tx = cx; ty = cy; } else break;
      }
      p.rotY = Math.atan2(dirX, dirY);
      if (Math.abs(dirX) > 0.05) p.facing = dirX >= 0 ? 1 : -1;
      setPlayerAnim('attack_1', 0.85);
      const flightDur = 1.95 / 1.50; // matches user preset speed: 1.50
      if (window.AAAHunterTier3VFX && window.AAAHunterTier3VFX.createSwordFlightVFX) {
        const fx = window.AAAHunterTier3VFX.createSwordFlightVFX({
          sx: p.x, sy: p.y, tx, ty, radius: effRad, duration: flightDur
        });
        worldGroup.add(fx.group);
        state.vfxInstances.push({ fx, mesh: fx.group, followCaster: false, ox: 0, oy: 0 });
      }
      p.swordFlight = {
        sx: p.x, sy: p.y, tx, ty, dirX, dirY,
        elapsed: 0, dur: flightDur,
        landDone: false, slashDone: false,
        sk, radius: effRad
      };
      if (W.SFX && W.SFX.magic) W.SFX.magic();
      spawnSpellFlash(p.x, p.y, 0x5EEAE1, 3.2, 0.45);
      return;
    }

    if (sk.buff === 'warlord') {
      if (sk.dashDist) doMeleeDash(sk.dashDist);
      p.warlordTimer = 5.0;
      recomputeStats(true);
      spawnVfx(sk, p.x, p.y, p.facing, true, 0.65, false, false);
      applyAreaDamage(p.x, p.y, effRad, sk, dirX, dirY);
      triggerShake(0.22, 9.5);
      spawnFloatText(p.x, p.y, '霸王戰意', '#F0C446');
      return;
    }

    if (sk.stagedHits && sk.stagedHits.length) {
      const reach = Math.min(dist, sk.vars.range);
      const tx = p.x + dirX * reach;
      const ty = p.y + dirY * reach;
      setPlayerAnim(sk.anim || 'attack_2', 0.56);
      state.stagedSkills.push({
        sk, x: tx, y: ty, radius: effRad, dirX, dirY,
        elapsed: 0, idx: 0,
        times: sk.stagedHits,
        weights: sk.stageWeights || sk.stagedHits.map(() => 1 / sk.stagedHits.length)
      });
      spawnVfx(sk, tx, ty, p.facing, false, 1.65, false, false);
      spawnSpellFlash(tx, ty, sk.flash, 3.6, 1.65);
      return;
    }

    if (sk.dur) {
      if (sk.melee && sk.dashDist) doMeleeDash(sk.dashDist);
      const gx = sk.followCaster ? p.x : p.x + dirX * Math.min(dist, sk.vars.range);
      const gy = sk.followCaster ? p.y : p.y + dirY * Math.min(dist, sk.vars.range);
      const vfxObj = spawnVfx(sk, gx, gy, p.facing, sk.followCaster, sk.dur, true, false);
      if (!sk.melee) spawnSpellFlash(gx, gy, sk.flash, 3.2, sk.dur);
      state.groundEffects.push({
        sk, x: gx, y: gy, radius: effRad, rem: sk.dur, tickCd: 0.05, tickInt: sk.tick || 0.3,
        followCaster: !!sk.followCaster, pull: !!sk.pull, expose: !!sk.expose, vfxObj
      });
      return;
    }

    if (sk.dashAndProj && sk.dashDist) {
      doMeleeDash(sk.dashDist, 0.16);
      spawnVfx(sk, p.x, p.y, p.facing, false, 0.42, false, false, Math.atan2(dirY, dirX));
    }
    if (sk.projSpd) {
      const count = Math.max(1, sk.vars.projectileCount || 1);
      const spreadRad = (sk.vars.spreadAngle || 16) * Math.PI / 180;
      const baseAng = Math.atan2(dirY, dirX);
      for (let pi = 0; pi < count; pi++) {
        const offsetAng = count === 1 ? 0 : (pi - (count - 1) / 2) * spreadRad;
        const pDirX = Math.cos(baseAng + offsetAng);
        const pDirY = Math.sin(baseAng + offsetAng);
        const sx = p.x + pDirX * 38;
        const sy = p.y + pDirY * 38;
        const vfxObj = spawnVfx(sk, sx, sy, pDirX >= 0 ? 1 : -1, false, 1.15, true, true, baseAng + offsetAng);
        state.projectiles.push({
          sk, x: sx, y: sy, radius: effRad,
          vx: pDirX * sk.vars.projSpeed, vy: pDirY * sk.vars.projSpeed,
          rem: 0.95, pierce: sk.vars.pierce || 1, hitIds: new Set(), vfxObj
        });
      }
      spawnSpellFlash(p.x + dirX * 38, p.y + dirY * 38, sk.flash, 2.2, 0.22);
      return;
    }

    if (sk.chain) {
      let currX = p.x, currY = p.y;
      const hitSet = new Set();
      const maxChain = sk.vars.chainCount || sk.chain;
      for (let c = 0; c < maxChain; c++) {
        const next = findNearestMonster(currX, currY, c === 0 ? sk.vars.range : effRad, hitSet);
        if (!next) break;
        hitSet.add(next.id);
        spawnVfx(sk, (currX + next.x) / 2, (currY + next.y) / 2, next.x >= currX ? 1 : -1, false, 0.42, false, false, undefined, { x: currX, y: currY }, { x: next.x, y: next.y });
        spawnSpellFlash(next.x, next.y, sk.flash, 3.2, 0.25);
        damageMonster(next, sk, 0, 0);
        if (sk.shock) next.shockTimer = 4.5;
        currX = next.x; currY = next.y;
      }
      if (hitSet.size === 0) spawnVfx(sk, p.x + dirX * 90, p.y + dirY * 90, p.facing, false, 0.42, false, false, undefined, { x: p.x, y: p.y }, { x: p.x + dirX * 180, y: p.y + dirY * 180 });
      return;
    }

    const isMelee = !!sk.melee || (!sk.spell && !sk.projSpd && !(sk.targeting && sk.targeting.includes('ground')));
    const meleeAng = Math.atan2(dirY, dirX);
    if (isMelee) {
      // Snap 3D hero facing cleanly toward attack aim
      p.rotY = Math.atan2(dirX, dirY);
    }

    // Specialized Pure Physical Melee Execution (Novice Swordsman, Heavy Knight, Frost Knight Basic)
    if (sk.meleeStyle === 'slash') {
      doMeleeDash(sk.dashDist || 12);
      spawnVfx(sk, p.x, p.y, p.facing, true, null, false, false, meleeAng, undefined, undefined, !!Char3D.slashAlt);
      let hits = 0;
      for (const m of state.monsters) {
        if (!m.alive) continue;
        const mdx = m.x - p.x, mdy = m.y - p.y;
        const md = Math.hypot(mdx, mdy);
        if (md <= effRad + m.size * 0.28) {
          const angDiff = Math.abs(Math.atan2(Math.sin(Math.atan2(mdy, mdx) - meleeAng), Math.cos(Math.atan2(mdy, mdx) - meleeAng)));
          if (md < 42 || angDiff <= 1.28) {
            damageMonster(m, sk, dirX, dirY);
            hits++;
          }
        }
      }
      if (hits > 0) triggerShake(0.06, 2.5);
      return;
    }

    if (sk.meleeStyle === 'thrust') {
      // Physical forward dash lunge (smooth 0.15s forward displacement) + piercing hitbox along full lunge path
      const startX = p.x, startY = p.y;
      const dashTotal = sk.dashDist || 105;
      doMeleeDash(dashTotal, 0.15);
      const endX = startX + dirX * (dashTotal + 78), endY = startY + dirY * (dashTotal + 78);
      spawnVfx(sk, startX, startY, p.facing, false, null, false, false, meleeAng);
      const segDx = endX - startX, segDy = endY - startY;
      const segLenSq = Math.max(1, segDx * segDx + segDy * segDy);
      let hits = 0;
      for (const m of state.monsters) {
        if (!m.alive) continue;
        const t = Math.max(0, Math.min(1, ((m.x - startX) * segDx + (m.y - startY) * segDy) / segLenSq));
        const px = startX + segDx * t, py = startY + segDy * t;
        if (Math.hypot(m.x - px, m.y - py) <= effRad + m.size * 0.25) {
          damageMonster(m, sk, dirX, dirY);
          hits++;
        }
      }
      if (hits > 0) { state.hitStop = 0.015; triggerShake(0.12, 5); }
      return;
    }

    if (sk.meleeStyle === 'spin') {
      if (sk.dashDist) doMeleeDash(sk.dashDist);
      spawnVfx(sk, p.x, p.y, p.facing, true, null, false, false, meleeAng);
      applyAreaDamage(p.x, p.y, effRad, sk, dirX, dirY);
      triggerShake(0.15, 6);
      return;
    }

    if (sk.meleeStyle === 'slam') {
      doMeleeDash(sk.dashDist || 36);
      const slamX = p.x + dirX * 52, slamY = p.y + dirY * 52;
      spawnVfx(sk, slamX, slamY, p.facing, false, null, false, false, meleeAng);
      applyAreaDamage(slamX, slamY, effRad, sk, dirX, dirY);
      state.hitStop = 0.022;
      triggerShake(0.24, 10);
      return;
    }

    let reach = sk.targeting && sk.targeting.includes('ground') ? Math.min(dist, sk.vars.range) : Math.min(dist, sk.vars.range * 0.72);
    if (isMelee) {
      if (sk.targeting === 'self_360_single' || sk.targeting === 'self_360_dot') {
        reach = 0;
      } else {
        reach = Math.min(64, sk.range * 0.44);
        if (sk.critBonus || sk.kb) {
          const stepX = p.x + dirX * 26, stepY = p.y + dirY * 26;
          if (!isBlocked(stepX, stepY)) { p.x = stepX; p.y = stepY; }
        }
      }
    }
    const cx = (sk.targeting === 'self_360_single' || reach === 0) ? p.x : p.x + dirX * reach;
    const cy = (sk.targeting === 'self_360_single' || reach === 0) ? p.y : p.y + dirY * reach;
    spawnVfx(sk, cx, cy, p.facing, !!sk.followCaster, null, false, false, isMelee ? meleeAng : undefined);
    spawnSpellFlash(cx, cy, sk.flash, sk.mult >= 2.5 ? 4.4 : 2.6, sk.mult >= 2.5 ? 0.5 : 0.28);
    applyAreaDamage(cx, cy, effRad, sk, dirX, dirY);
    if (sk.mult >= 2.5) triggerShake(0.22, 9);
  }

  function spawnVfx(sk, x, y, facing, followCaster, forcedDur, loop, isProjectile, angle, startPos, endPos, slashAlt) {
    const baseTex = texCache.vfx[sk.id];
    const fx = window.PoESkillVFX.createSkillVFX(sk, baseTex, {
      facing, forcedDur, loop, isProjectile, angle, startPos, endPos, slashAlt
    });
    fx.group.position.set(x, 0, y);
    worldGroup.add(fx.group);
    const obj = { fx, mesh: fx.group, followCaster: !!followCaster, ox: x - state.player.x, oy: y - state.player.y };
    state.vfxInstances.push(obj);
    return obj;
  }

  function applyAreaDamage(cx, cy, radius, sk, dirX, dirY) {
    let hitCount = 0;
    for (const m of state.monsters) {
      if (!m.alive) continue;
      if (Math.hypot(m.x - cx, m.y - cy) <= radius + m.size * 0.22) {
        damageMonster(m, sk, dirX, dirY);
        hitCount++;
      }
    }
    if (hitCount > 0 && sk.mult >= 2.0) state.hitStop = 0.016;
  }

  function damageMonster(m, sk, dirX, dirY) {
    const p = state.player;
    const st = p.stats;
    p.attackCount++;

    const skTags = Array.isArray(sk.tags) ? sk.tags : [];
    const hasFire = skTags.includes('火焰');
    const hasCold = skTags.includes('寒冰') || !!sk.chill;
    const hasLight = skTags.includes('閃電') || !!sk.shock;
    const hasChaos = skTags.includes('混沌');

    let raw = st.minDmg + Math.random() * Math.max(1, st.maxDmg - st.minDmg);
    const baseTypePct = sk.spell ? (st.spellPct || 0) : (st.physPct || 0);
    const chaosTypePct = hasChaos ? (st.chaosPct || 0) : 0;
    const dmgBonus = 1 + (baseTypePct + chaosTypePct) / 100;
    raw *= dmgBonus * (sk.mult || 1.0);

    if (sk.exec && m.hp / m.maxHp <= 0.35) raw *= sk.exec;
    if (sk.hexSynergy && m.hexTimer > 0) raw *= sk.hexSynergy;
    if (sk.elemSynergy && (m.shockTimer > 0 || m.exposeTimer > 0)) raw *= sk.elemSynergy;
    if (hasChaos && m.witherTimer > 0) raw *= 1.12;
    if (m.shockTimer > 0) raw *= 1.18;
    if (m.exposeTimer > 0) raw *= 1.15;
    if (st.uniqueIds.has('legendary_crown_of_condemnation') && m.hp / m.maxHp < 0.35) raw *= 1.25;
    if (p.evadeBoost) { raw *= 1.3; p.evadeBoost = false; }

    let isCrit = Math.random() * 100 < (st.critChance + (sk.critBonus || 0));
    if (st.uniqueIds.has('mythic_dawnbreaker_starblade') && p.attackCount % 3 === 0) isCrit = true;
    const tbDmg = p.talentBonuses || {};
    if (tbDmg.lowHpDmgPct && p.hp / Math.max(1, p.maxHp) < 0.45) raw *= (1 + tbDmg.lowHpDmgPct / 100);
    if (isCrit) raw *= (1.75 + ((st.critMult || 0) + (tbDmg.critDmgPct || 0)) / 100);
    else if (tbDmg.nonCritPct) raw *= Math.max(0.5, 1 + tbDmg.nonCritPct / 100);

    let resPct = 0;
    if (m.elemRes) {
      if (hasFire) resPct = Math.max(resPct, m.elemRes.fire || 0);
      if (hasCold) resPct = Math.max(resPct, m.elemRes.cold || 0);
      if (hasLight) resPct = Math.max(resPct, m.elemRes.lightning || 0);
      if (hasChaos) resPct = Math.max(resPct, m.elemRes.chaos || 0);
      if ((hasFire || hasCold || hasLight) && m.exposeTimer > 0) resPct = Math.max(-20, resPct - 25);
      if (hasChaos && (m.hexTimer > 0 || m.witherTimer > 0)) resPct = Math.max(-15, resPct - 15);
    }
    const finalDmg = Math.max(1, Math.round(raw * (1 - resPct / 100)));
    m.hp -= finalDmg;
    m.hitFlash = 0.14;
    m.aggroTimer = 9.0;
    m.leashing = false;
    if (hasCold) m.chillTimer = 3.2;
    if (hasLight) m.shockTimer = Math.max(m.shockTimer || 0, 4.0);
    if (hasChaos) m.witherTimer = Math.max(m.witherTimer || 0, 4.0);
    if (hasFire) {
      m.burnTimer = 4.0;
      m.burnDmg = Math.max(m.burnDmg || 0, Math.max(5, Math.round(finalDmg * 0.14)));
      if (m.burnTick <= 0) m.burnTick = 0.5;
    }
    if (sk.hex) m.hexTimer = 5.0;
    if (sk.expose) m.exposeTimer = 4.5;
    if (st.uniqueIds.has('legendary_bloodoath_gauntlets') && Math.random() < 0.2) m.bleedTimer = 4.0;

    if (sk.kb) {
      const kd = Math.hypot(m.x - p.x, m.y - p.y) || 1;
      const nx = m.x + ((m.x - p.x) / kd) * sk.kb;
      const ny = m.y + ((m.y - p.y) / kd) * sk.kb;
      if (!isBlocked(nx, ny)) { m.x = nx; m.y = ny; }
    }

    if (st.lifeSteal > 0 && p.hp < p.maxHp) {
      const leech = Math.max(1, Math.round(finalDmg * (st.lifeSteal / 100)));
      p.hp = Math.min(p.maxHp, p.hp + leech);
    }

    if (isCrit) W.SFX.crit(); else W.SFX.hit();
    const fxX = m.x + (Math.random() - 0.5) * 26;
    const dmgCol = hasFire ? '#FF8A3D' : (hasCold ? '#70E8FF' : (hasLight ? '#FFE666' : (skTags.includes('混沌') ? '#D878FF' : '#FFFDF5')));
    spawnDamageText(fxX, m.y, `${finalDmg}`, isCrit, dmgCol);
    if (isCrit) spawnCritBanner(fxX, m.y);

    p.targetMonsterId = m.id;
    updateTargetBar(m);

    if (m.hp <= 0) killMonster(m);
  }

  function killMonster(m) {
    m.alive = false;
    if (m.mesh) worldGroup.remove(m.mesh);
    if (m.model3D && m.model3D.wrap) worldGroup.remove(m.model3D.wrap);
    worldGroup.remove(m.shadow);
    if (m.auraMesh) worldGroup.remove(m.auraMesh);
    worldGroup.remove(m.hpBg);
    worldGroup.remove(m.hpFill);

    const p = state.player;
    if (p.stats.uniqueIds.has('legendary_soul_devourer')) {
      p.soulStacks = Math.min(10, p.soulStacks + 1);
      p.soulTimer = 12;
      recomputeStats(true);
    }

    const expBonus = p.stats.uniqueIds.has('mythic_sigh_of_ragnarok') ? 1.2 : 1.0;
    // Global monster EXP * 1.3 + Level-difference scaling:
    // Higher-level monsters grant +10% to +50% bonus EXP; lower-level monsters decay -10% to -70%!
    const lvDiff = m.level - p.level;
    let lvMult = 1.0;
    let lvTag = '';
    if (lvDiff > 0) {
      const pct = Math.min(50, lvDiff * 10);
      lvMult = 1 + pct / 100;
      lvTag = `（越級 +${pct}%）`;
    } else if (lvDiff < 0) {
      const under = -lvDiff;
      const pen = under === 1 ? 10 : Math.min(70, 10 + (under - 1) * 15);
      lvMult = Math.max(0.30, 1 - pen / 100);
      lvTag = `（低等 -${pen}%）`;
    }
    const gainExp = Math.max(6, Math.round(m.exp * 1.3 * expBonus * lvMult));
    const gainGold = Math.round((5 + m.level * 3.5) * (m.isBoss ? 9 : (m.rarity === 'rare' ? 3.2 : (m.rarity === 'magic' ? 1.7 : 1))));
    p.gold += gainGold;
    gainExperience(gainExp);
    addLog('combat', `擊殺【${m.name}】獲得 ${gainExp} 經驗${lvTag}、${gainGold} 金幣`);

    // Tightened loot drop rates: drastically fewer white/blue trash drops, slightly fewer rare drops (clean floor!)
    const dropChance = m.isBoss ? 1.0 : (m.rarity === 'rare' ? 0.36 : (m.rarity === 'magic' ? 0.14 : 0.06));
    const dropCount = m.isBoss ? 2 : 1;
    for (let i = 0; i < dropCount; i++) {
      if (Math.random() <= dropChance) {
        const rarityBonus = (p.stats.itemRarityPct || 0) + (m.isBoss ? 160 : (m.rarity === 'rare' ? 42 : (m.rarity === 'magic' ? 14 : 0)));
        const item = EQ.generateEquipment({ itemLevel: m.level, rarityBonusPct: rarityBonus, allowMythic: m.isBoss });
        // Suppress excess white/blue clutter by converting most white/blue rolls into gold
        if (!m.isBoss && item.rarity === 'normal' && Math.random() < 0.78) {
          p.gold += Math.round(4 + m.level * 2);
          continue;
        }
        if (!m.isBoss && item.rarity === 'magic' && Math.random() < 0.58) {
          p.gold += Math.round(8 + m.level * 3);
          continue;
        }
        if (m.isBoss && (item.rarity === 'normal' || item.rarity === 'magic')) {
          const upgraded = EQ.generateEquipment({ itemLevel: m.level, rarityBonusPct: rarityBonus + 600, allowMythic: true });
          if (upgraded && upgraded.rarity !== 'normal' && upgraded.rarity !== 'magic') {
            spawnLootDrop(m.x + (Math.random() - 0.5) * 48, m.y + (Math.random() - 0.5) * 38, upgraded);
            continue;
          }
        }
        spawnLootDrop(m.x + (Math.random() - 0.5) * 48, m.y + (Math.random() - 0.5) * 38, item);
      }
    }

    // Recharge HP & MP flasks on kill (PoE-style) + Talent killHealPct
    const tbKill = p.talentBonuses || {};
    if (tbKill.killHealPct && p.hp > 0) {
      p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * tbKill.killHealPct / 100));
    }
    if (p.flasks) {
      const baseGain = m.isBoss ? 40 : (m.rarity === 'rare' ? 16 : (m.rarity === 'magic' ? 10 : 6));
      const chargeGain = baseGain * (1 + (tbKill.flaskPct || 0) / 100);
      p.flasks.hp.cur = Math.min(p.flasks.hp.max, p.flasks.hp.cur + chargeGain);
      p.flasks.mp.cur = Math.min(p.flasks.mp.max, p.flasks.mp.cur + chargeGain);
    }

    // High-Tier Drop-Exclusive Support Gems ONLY drop from Bosses at low probability (16%)!
    if (m.isBoss && Math.random() < 0.16) {
      const dropPool = SUPPORT_GEMS.filter(g => g.source === 'drop');
      const gDef = dropPool[Math.floor(Math.random() * dropPool.length)];
      if (gDef) {
        p.gemBag.push({ uid: 'gem_' + (_gemUidSeq++), gemId: gDef.id });
        addLog('loot', `掉落專屬輔助寶石【${gDef.name}】（${gDef.desc}）`);
        spawnFloatText(m.x, m.y - 26, `+輔助寶石 ${gDef.name}`, '#E4A8FF');
        W.SFX.loot('legendary');
      }
    }


    // Tiered Tarot Card Drops: Normal/Dungeon Boss -> R/SR only; Endgame 4 Pinnacle Bosses -> exclusive low-chance SSR/UR!
    if (window.AcritoTarot) {
      const isEG = !!m.isEndgameBoss;
      const tarotChance = isEG ? 1.0 : (m.isBoss ? 0.42 : (m.rarity === 'rare' ? 0.11 : (m.rarity === 'magic' ? 0.042 : 0.014)));
      if (Math.random() < tarotChance) {
        const tarotState = window.AcritoTarot.ensureTarotState(p);
        const dropCardId = window.AcritoTarot.rollDropCardId(isEG ? 'endgame' : 'normal', m.type === 'endgame_greed');
        window.AcritoTarot.addCardToState(tarotState, dropCardId, 0);
        const cDef = window.AcritoTarot.CARD_MAP[dropCardId];
        const sDef = cDef ? window.AcritoTarot.SERIES_MAP[cDef.series] : null;
        const rCol = (cDef && window.AcritoTarot.RARITY_META && window.AcritoTarot.RARITY_META[cDef.rarity]) ? window.AcritoTarot.RARITY_META[cDef.rarity].color : '#FFE07D';
        if (cDef) {
          addLog('loot', `掉落 [${cDef.rarity}] 塔羅卡【${cDef.name}・${cDef.title}】（${sDef ? sDef.name : ''}）！已收入卡背包`);
          spawnFloatText(m.x, m.y - 36, `[${cDef.rarity}] 塔羅・${cDef.name}`, rCol);
          W.SFX.loot('legendary');
        }
      }
    }

    const droppedOrbs = EQ.rollCurrencyDrop
      ? EQ.rollCurrencyDrop(m.rarity, m.isBoss, m.level || p.level, p.stats.itemRarityPct || 0)
      : [];
    for (let oi = 0; oi < droppedOrbs.length; oi++) {
      const orbDef = droppedOrbs[oi];
      p.orbs[orbDef.id] = (p.orbs[orbDef.id] || 0) + 1;
      const tierLbl = (EQ.CURRENCY_TIER_LABELS && EQ.CURRENCY_TIER_LABELS[orbDef.tier]) || '';
      const isHighTier = orbDef.tier === 'mythic' || orbDef.tier === 'rare';
      addLog('loot', `拾獲${isHighTier ? `[${tierLbl}] ` : ''}鍛造材料【${orbDef.name}】×1`);
      spawnFloatText(m.x + (oi * 18 - 9), m.y - (oi * 18), `+${orbDef.name}`, orbDef.color || '#F0C446');
      if (isHighTier) W.SFX.loot('legendary');
    }

    if (p.targetMonsterId === m.id) { p.targetMonsterId = null; updateTargetBar(null); }
  }

  let _lootSeq = 1;
  function spawnLootDrop(x, y, item) {
    const g = new THREE.Group();
    const colHex = parseInt(item.color.replace('#', ''), 16);
    const box = new THREE.Mesh(
      new THREE.OctahedronGeometry(10, 0),
      new THREE.MeshStandardMaterial({ color: colHex, emissive: colHex, emissiveIntensity: 0.45, roughness: 0.2 })
    );
    box.position.y = 14;
    g.add(box);
    // Legendary/Mythic/Rare light beam pillar!
    if (item.rarity === 'rare' || item.rarity === 'legendary' || item.rarity === 'mythic') {
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(3, 10, item.rarity === 'rare' ? 90 : 165, 8, 1, true),
        new THREE.MeshBasicMaterial({ color: colHex, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
      );
      beam.position.y = item.rarity === 'rare' ? 45 : 82;
      g.add(beam);
    }
    g.position.set(x, 0, y);
    worldGroup.add(g);

    const lblMat = new THREE.MeshBasicMaterial({ map: makeLabelTexture(item.name, item.color, 'rgba(18,14,10,0.9)'), transparent: true, depthWrite: false });
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(132, 22), lblMat);
    lbl.position.set(x, 42, y);
    lbl.rotation.x = -0.35;
    worldGroup.add(lbl);

    W.SFX.loot(item.rarity);
    state.loots.push({ id: 'l_' + (_lootSeq++), x, y, item, group: g, box, lbl });
  }

  function pickupLoot(loot) {
    const p = state.player;
    if (p.bag.length >= EQ.BAG_CAPACITY) { showToast('行囊已滿（100/100）'); return; }
    p.bag.push(loot.item);
    worldGroup.remove(loot.group);
    worldGroup.remove(loot.lbl);
    state.loots = state.loots.filter(l => l.id !== loot.id);
    W.SFX.loot(loot.item.rarity);
    addLog('loot', `拾取裝備 `, loot.item);
    spawnFloatText(p.x, p.y, loot.item.name, loot.item.color);
  }

  function canAdvanceJob() {
    const p = state.player;
    return !!JOB_BRANCHES[p.classId] && p.level >= getAdvanceReqLevel(p.classId);
  }

  function calcExpNext(lv) {
    const l = Math.max(1, lv || 1);
    if (l <= 5) return Math.round(260 * Math.pow(l, 1.48));
    return Math.round(420 * Math.pow(l, 1.46));
  }

  function gainExperience(amount) {
    const p = state.player;
    p.exp += amount;
    while (p.exp >= p.expNext) {
      p.exp -= p.expNext;
      p.level++;
      p.expNext = calcExpNext(p.level);
      recomputeStats(false);
      W.SFX.levelUp();
      spawnSpellFlash(p.x, p.y, 0xFFE27A, 4.0, 0.7);
      spawnFloatText(p.x, p.y, `升級 Lv.${p.level}`, '#F0C446');
      addLog('system', `角色提升至 Lv.${p.level}，獲得 +1 天賦點，生命與魔力完全恢復`);
      updateTalentBadge();
      if (JOB_BRANCHES[p.classId] && p.level === getAdvanceReqLevel(p.classId)) {
        const nextTier = (CLASS_META[p.classId] && CLASS_META[p.classId].tier === 2) ? '三轉' : '二轉';
        showToast(`已達 Lv.${p.level}！請返回暮光石城找【轉職祭壇】進行${nextTier}`);
        addLog('system', `已解鎖${nextTier}資格！請點擊【轉職】或主城【轉職祭壇】晉升進階職業`);
      }
    }
  }

  function performJobAdvance(newClassId) {
    const p = state.player;
    const allowed = JOB_BRANCHES[p.classId];
    const reqLv = getAdvanceReqLevel(p.classId);
    if (!allowed || !allowed.includes(newClassId) || p.level < reqLv) return;

    p.classId = newClassId;
    p.skillCds = [0, 0, 0, 0, 0];
    // Grant exclusive signature weapon for the advanced class (automatically equipped if higher/rare!)
    const cm = CLASS_META[newClassId];
    if (cm && cm.starterWeapon && EQ && EQ.generateEquipment) {
      const sigRarity = cm.tier >= 3 ? 'rare' : 'magic';
      const sigWep = EQ.generateEquipment({ baseId: cm.starterWeapon, rarity: sigRarity, itemLevel: Math.max(p.level, reqLv) });
      if (sigWep) {
        if (p.equipped.weapon) p.bag.push(p.equipped.weapon);
        p.equipped.weapon = sigWep;
      }
    }
    recomputeStats(false);
    Char3D.ensureLoaded(state.player.classId);
    setPlayerAnim('idle');
    buildSkillBar();
    closeModal();
    W.SFX.advance();
    spawnSpellFlash(p.x, p.y, 0xFFE878, 5.5, 1.1);
    const ch = ASSETS.characters[newClassId];
    const tierLbl = (cm && cm.tier >= 3) ? '三轉' : '二轉';
    spawnFloatText(p.x, p.y, `${tierLbl}・${ch.name}`, '#F0C446');
    addLog('system', `完成${tierLbl}晉升為【${ch.name}】，解鎖全部 4 個專屬技能與進階武器！`);
    showToast(`晉升為 ${ch.name}！`);
    updateHud();
  }

  function resolveIncomingElement(bossOrMob, skill) {
    const t = (bossOrMob && bossOrMob.type) || '';
    const sid = (skill && skill.id) || '';
    const mods = (bossOrMob && bossOrMob.mods) || [];
    if (skill && skill.chill) return 'cold';
    if (t === 'frost_boss' || t === 'golem' || sid.indexOf('frost') >= 0 || sid.indexOf('glacial') >= 0 || mods.some(x => x.id === 'chilling')) return 'cold';
    if (t === 'ashen_boss' || t === 'cultist' || t === 'endgame_tyranny' || sid.indexOf('infernal') >= 0 || sid.indexOf('ember') >= 0 || sid.indexOf('tyranny') >= 0) return 'fire';
    if (t === 'endgame_chaos' || t === 'chaos_lord' || sid.indexOf('chaos') >= 0) return 'chaos';
    if (t === 'astral_boss' || t === 'three_eyed_lord' || t === 'star_sentinel' || sid.indexOf('star') >= 0 || sid.indexOf('galaxy') >= 0 || mods.some(x => x.id === 'arcane')) return 'lightning';
    return 'physical';
  }

  function damagePlayer(amount, dmgType) {
    const p = state.player;
    if (p.hp <= 0) return;
    const elem = dmgType || 'physical';
    const evadeChance = Math.min(42, (p.stats.evasion || 0) / ((p.stats.evasion || 0) + 180) * 100);
    if (Math.random() * 100 < evadeChance) {
      spawnFloatText(p.x, p.y, '閃避', '#8CE8FF');
      if (p.stats.uniqueIds.has('mythic_starstep_greaves')) p.evadeBoost = true;
      return;
    }
    let dmg = amount;
    let txtColor = '#FF6B5C';
    let suffix = '';
    if (elem === 'fire') {
      const res = Math.min(75, p.stats.fireRes || 0);
      dmg = Math.max(1, Math.round(amount * (1 - res / 100)));
      txtColor = '#FF8A3D';
    } else if (elem === 'cold') {
      const res = Math.min(75, p.stats.coldRes || 0);
      dmg = Math.max(1, Math.round(amount * (1 - res / 100)));
      txtColor = '#70E8FF';
    } else if (elem === 'lightning') {
      const res = Math.min(75, p.stats.lightRes || 0);
      dmg = Math.max(1, Math.round(amount * (1 - res / 100)));
      txtColor = '#FFE666';
    } else if (elem === 'chaos') {
      const res = Math.min(75, p.stats.chaosRes || 0);
      dmg = Math.max(1, Math.round(amount * (1 - res / 100)));
      txtColor = '#D878FF';
    } else {
      const armorRed = (p.stats.armor || 0) / ((p.stats.armor || 0) + 140);
      dmg = Math.max(1, Math.round(amount * (1 - armorRed * 0.65)));
    }

    if (p.shield > 0) {
      const maxShieldAbsorb = (elem === 'chaos') ? Math.floor(dmg * 0.5) : dmg;
      const abs = Math.min(p.shield, maxShieldAbsorb);
      p.shield -= abs;
      dmg -= abs;
    }
    if (dmg <= 0) return;

    p.hp -= dmg;
    p.hitFlash = 0.16;
    spawnFloatText(p.x, p.y, `-${dmg}`, txtColor);

    if (p.hp <= 0) {
      if (p.stats.uniqueIds.has('legendary_lament_of_the_undead') && Math.random() < 0.25) {
        p.hp = 1;
        p.shield = Math.round(p.maxHp * 0.35);
        spawnFloatText(p.x, p.y, '亡靈護盾', '#D97724');
        return;
      }
      p.hp = 0;
      p.targetMonsterId = null;
      updateTargetBar(null);
      setPlayerAnim('down', 1.4);
      addLog('combat', '角色重傷倒下，已自動傳送回主城休整');
      showToast('重傷返回主城');
      setTimeout(() => {
        p.hp = p.maxHp;
        p.mp = p.maxMp;
        loadMap('town');
        setPlayerAnim('idle');
      }, 1300);
    }
  }

  let _floatGeo = null, _dmgGeo = null, _dmgCritGeo = null, _critBannerGeo = null, _critBannerTex = null;
  function ensureFloatGeos() {
    if (!_floatGeo) {
      _floatGeo = new THREE.PlaneGeometry(148, 28);
      _dmgGeo = new THREE.PlaneGeometry(135, 44);
      _dmgCritGeo = new THREE.PlaneGeometry(155, 52);
      _critBannerGeo = new THREE.PlaneGeometry(176, 62);
    }
  }
  function pushFloatText(entry) {
    if (state.floatTexts.length >= 24) {
      disposeFloatTextEntry(state.floatTexts.shift());
    }
    state.floatTexts.push(entry);
  }
  function spawnFloatText(x, y, text, color) {
    ensureFloatGeos();
    const tex = getCachedFloatTex('lbl|' + text + '|' + (color || ''), () => makeLabelTexture(text, color, null));
    const mesh = acquireFloatMesh(_floatGeo, tex, 28);
    mesh.position.set(x, 88, y + 6);
    worldGroup.add(mesh);
    pushFloatText({ mesh, vy: 46, rem: 0.88 });
  }

  function makeDamageTex(text, isCrit, isCritWord, customColor) {
    const c = document.createElement('canvas');
    c.width = isCritWord ? 260 : 220;
    c.height = isCritWord ? 92 : 76;
    const ctx = c.getContext('2d');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cx = c.width / 2, cy = c.height / 2;

    if (isCritWord) {
      ctx.font = 'italic 900 50px Georgia, "Palatino Linotype", "Times New Roman", serif';
      ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(255, 110, 20, 0.92)';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#2B0904';
      ctx.strokeText(text, cx, cy);
      const grad = ctx.createLinearGradient(0, cy - 26, 0, cy + 26);
      grad.addColorStop(0.0, '#FFFBE0');
      grad.addColorStop(0.42, '#FFD24D');
      grad.addColorStop(0.85, '#FF6A1A');
      grad.addColorStop(1.0, '#D92626');
      ctx.fillStyle = grad;
      ctx.fillText(text, cx, cy);
    } else if (isCrit) {
      ctx.font = '900 44px Georgia, "Trebuchet MS", sans-serif';
      ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(255, 170, 30, 0.78)';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#240E02';
      ctx.strokeText(text, cx, cy);
      const grad = ctx.createLinearGradient(0, cy - 20, 0, cy + 20);
      grad.addColorStop(0, '#FFF8CC');
      grad.addColorStop(0.55, '#FFD34E');
      grad.addColorStop(1, '#FF8C1A');
      ctx.fillStyle = grad;
      ctx.fillText(text, cx, cy);
    } else {
      ctx.font = '800 34px "Trebuchet MS", "Microsoft JhengHei", sans-serif';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(12, 8, 6, 0.95)';
      ctx.strokeText(text, cx, cy);
      ctx.fillStyle = customColor || '#FFFDF5';
      ctx.fillText(text, cx, cy);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function spawnDamageText(x, y, text, isCrit, elemColor) {
    ensureFloatGeos();
    const key = (isCrit ? 'dc|' : 'dn|') + (elemColor || '') + '|' + text;
    const tex = getCachedFloatTex(key, () => makeDamageTex(text, isCrit, false, elemColor));
    const mesh = acquireFloatMesh(isCrit ? _dmgCritGeo : _dmgGeo, tex, 30);
    mesh.position.set(x, 86, y + 6);
    worldGroup.add(mesh);
    pushFloatText({ mesh, vy: isCrit ? 56 : 48, rem: isCrit ? 0.95 : 0.82 });
  }

  function spawnCritBanner(x, y) {
    ensureFloatGeos();
    if (!_critBannerTex) _critBannerTex = makeDamageTex('CRIT!', true, true);
    const mesh = acquireFloatMesh(_critBannerGeo, _critBannerTex, 32);
    mesh.position.set(x, 126, y + 4);
    worldGroup.add(mesh);
    pushFloatText({ mesh, vy: 64, rem: 0.92 });
  }

  function triggerShake(dur, mag) {
    state.shakeTime = Math.max(state.shakeTime, dur);
    state.shakeMag = Math.max(state.shakeMag, mag);
  }

  function findNearestMonster(x, y, maxDist, excludeSet) {
    let best = null, bestD = maxDist;
    for (const m of state.monsters) {
      if (!m.alive) continue;
      if (excludeSet && excludeSet.has(m.id)) continue;
      const d = Math.hypot(m.x - x, m.y - y);
      if (d < bestD) { bestD = d; best = m; }
    }
    return best;
  }

  /* ==================== MAIN 60 FPS UPDATE LOOP ==================== */
  let lastTs = 0, hudAccum = 0, minimapAccum = 0;

  function gameLoop(ts) {
    requestAnimationFrame(gameLoop);
    if (!lastTs) lastTs = ts;
    const rawDt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (!state.started || state.paused) {
      if (!state._pausedRendered && renderer && scene && camera) {
        renderer.render(scene, camera);
        state._pausedRendered = true;
      }
      return;
    }
    state._pausedRendered = false;

    if (state.hitStop > 0) {
      state.hitStop -= rawDt;
      renderer.render(scene, camera);
      return;
    }

    const dt = rawDt;
    state.elapsedSec += dt;
    state._frameTick = (state._frameTick || 0) + 1;

    // Mechanism 3: Programmatic Dynamic Resolution Scaling (DRS) — preserves all graphics, auto-adapts DPR only under load
    const frameMs = Math.min(80, rawDt * 1000);
    state._drsEmaMs = (state._drsEmaMs || 16.6) * 0.90 + frameMs * 0.10;
    state._drsAccum = (state._drsAccum || 0) + dt;
    if (state._drsAccum >= 0.65 && renderer) {
      state._drsAccum = 0;
      const cur = state._drsCurDpr || 1.25;
      const maxD = state._drsMaxDpr || 1.5;
      const minD = state._drsMinDpr || 0.9;
      let next = cur;
      if (state._drsEmaMs > 23.5 && cur > minD) next = Math.max(minD, +(cur - 0.12).toFixed(2));
      else if (state._drsEmaMs < 18.2 && cur < maxD) next = Math.min(maxD, +(cur + 0.08).toFixed(2));
      if (next !== cur) {
        state._drsCurDpr = next;
        renderer.setPixelRatio(next);
      }
    }

    const _perfT0 = state._perfVisible ? performance.now() : 0;
    updatePlayer(dt);
    // Mechanism 4b: Distance-culled 30Hz NPC skinning (halves 57k-tri NPC CPU overhead in Town)
    if (Npc3D && Npc3D.mixers.length && (state._frameTick & 1) === 0) {
      const dt2 = dt * 2;
      const camX = state.camX, camY = state.camY;
      for (const entry of Npc3D.mixers) {
        const g = entry.group;
        if (g && (Math.abs(g.position.x - camX) > 780 || Math.abs(g.position.z - camY) > 660)) continue;
        (entry.mixer || entry).update(dt2);
      }
    }
    updateMonsters(dt);
    updateBossTelegraphs(dt);
    updateProjectilesAndEffects(dt);
    updateVfxAndEnvironment(dt);
    updateCamera(dt);

    renderer.render(scene, camera);

    if (state._perfVisible) {
      const jsMs = performance.now() - _perfT0;
      state._perfJsEma = (state._perfJsEma || jsMs) * 0.88 + jsMs * 0.12;
      state._perfAccum = (state._perfAccum || 0) + dt;
      if (state._perfAccum >= 0.25) {
        state._perfAccum = 0;
        const ov = document.getElementById('perfOverlay');
        if (ov && renderer && renderer.info) {
          const fps = Math.round(1000 / Math.max(1, state._drsEmaMs || 16.6));
          const calls = renderer.info.render.calls;
          const tris = renderer.info.render.triangles;
          const dpr = (state._drsCurDpr || 1).toFixed(2);
          const col = fps >= 50 ? '#5CE89A' : (fps >= 35 ? '#FFD466' : '#FF6B5A');
          ov.innerHTML = `<span style="color:${col};font-weight:800">${fps} FPS</span> · JS ${state._perfJsEma.toFixed(1)}ms · Draw ${calls} · Tri ${(tris/1000).toFixed(1)}k · DPR ${dpr}`;
        }
      }
    }

    hudAccum += dt;
    if (hudAccum >= 0.10) { hudAccum = 0; updateHud(); syncMobileSkillPad(); }
    minimapAccum += dt;
    if (minimapAccum >= 0.12) { minimapAccum = 0; renderMinimap(); }
  }

  function useFlask(kind) {
    const p = state.player;
    if (!state.started || state.paused || p.hp <= 0 || !p.flasks) return;
    const fl = p.flasks[kind];
    if (!fl || fl.cd > 0) return;
    if (fl.cur < fl.cost) {
      showToast(`${kind === 'hp' ? '生命藥劑' : '魔力藥劑'}能量不足（需 ${fl.cost}，目前 ${Math.floor(fl.cur)}）`);
      return;
    }
    if (kind === 'hp' && p.hp >= p.maxHp - 1) { showToast('生命已滿'); return; }
    if (kind === 'mp' && p.mp >= p.maxMp - 1) { showToast('魔力已滿'); return; }

    fl.cur = Math.max(0, fl.cur - fl.cost);
    fl.cd = 0.5;
    if (kind === 'hp') {
      const heal = Math.max(15, Math.round(p.maxHp * fl.restorePct));
      p.hp = Math.min(p.maxHp, p.hp + heal);
      spawnFloatText(p.x, p.y - 24, `+${heal} 生命`, '#5CFF8A');
      addLog('system', `飲用生命藥劑，回復 ${heal} 點生命（剩餘能量 ${Math.floor(fl.cur)}/${fl.max}）`);
    } else {
      const mana = Math.max(12, Math.round(p.maxMp * fl.restorePct));
      p.mp = Math.min(p.maxMp, p.mp + mana);
      spawnFloatText(p.x, p.y - 24, `+${mana} 魔力`, '#66CCFF');
      addLog('system', `飲用魔力藥劑，回復 ${mana} 點魔力（剩餘能量 ${Math.floor(fl.cur)}/${fl.max}）`);
    }
    if (W.SFX && W.SFX.levelup) W.SFX.levelup();
    updateFlaskHUD();
  }

  function updateFlaskHUD() {
    const p = state.player;
    if (!p.flasks) return;
    for (const [k, btnId, fillId, usesId] of [
      ['hp', 'flaskHpBtn', 'flaskHpFill', 'flaskHpUses'],
      ['mp', 'flaskMpBtn', 'flaskMpFill', 'flaskMpUses']
    ]) {
      const fl = p.flasks[k];
      const btn = document.getElementById(btnId);
      const fill = document.getElementById(fillId);
      const uses = document.getElementById(usesId);
      if (!btn || !fill || !uses) continue;
      const pct = Math.max(0, Math.min(100, (fl.cur / fl.max) * 100));
      fill.style.height = pct.toFixed(1) + '%';
      const curUses = Math.floor(fl.cur / fl.cost);
      const maxUses = Math.floor(fl.max / fl.cost);
      uses.textContent = `${curUses}/${maxUses}`;
      btn.classList.toggle('empty', curUses <= 0);
      btn.title = `${k === 'hp' ? '生命藥劑 [D]' : '魔力藥劑 [F]'}｜能量 ${Math.floor(fl.cur)}/${fl.max}（每 ${fl.cost} 能量可使用 1 次）`;
    }
  }

  function updatePlayer(dt) {
    const p = state.player;
    const mapDef = W.MAPS[state.mapId];

    for (let i = 0; i < 5; i++) {
      if (p.skillCds[i] > 0) p.skillCds[i] = Math.max(0, p.skillCds[i] - dt);
    }
    if (p.warlordTimer > 0) {
      p.warlordTimer = Math.max(0, p.warlordTimer - dt);
      if (p.warlordTimer === 0) recomputeStats(true);
    }
    if (p.tarotCds) { for (let ti = 0; ti < 4; ti++) if (p.tarotCds[ti] > 0) p.tarotCds[ti] = Math.max(0, p.tarotCds[ti] - dt); }
    if (p.tarotBuffTimer > 0) {
      p.tarotBuffTimer = Math.max(0, p.tarotBuffTimer - dt);
      if (p.tarotBuffTimer === 0) { p.tarotBuffDmgPct = 0; recomputeStats(true); }
    }
    if (p.soulTimer > 0) {
      p.soulTimer = Math.max(0, p.soulTimer - dt);
      if (p.soulTimer === 0 && p.soulStacks > 0) { p.soulStacks = 0; recomputeStats(true); }
    }
    if (p.stats.uniqueIds.has('mythic_sigh_of_ragnarok')) {
      p.ragnarokTimer += dt;
      if (p.ragnarokTimer >= 10) { p.ragnarokTimer = 0; p.shield = Math.max(p.shield, Math.round(p.maxHp * 0.15)); }
    }

    if (p.hp > 0) {
      const townMult = mapDef.isTown ? 6 : 1;
      p.hp = Math.min(p.maxHp, p.hp + p.stats.lifeRegen * townMult * dt);
      p.mp = Math.min(p.maxMp, p.mp + p.stats.mpRegen * townMult * dt);
    }

    // Passive Flask Energy Recharge (+1.5/s in dungeons, full refill in Town)
    if (p.flasks) {
      for (const fk of ['hp', 'mp']) {
        const fl = p.flasks[fk];
        if (fl.cd > 0) fl.cd = Math.max(0, fl.cd - dt);
        if (mapDef.isTown) fl.cur = fl.max;
        else if (p.hp > 0 && fl.cur < fl.max) fl.cur = Math.min(fl.max, fl.cur + 1.5 * dt);
      }
      updateFlaskHUD();
    }

    let vx = 0, vy = 0;
    if (state.keys['ArrowUp']) vy -= 1;
    if (state.keys['ArrowDown']) vy += 1;
    if (state.keys['ArrowLeft']) vx -= 1;
    if (state.keys['ArrowRight']) vx += 1;
    if (state.joyActive && (Math.abs(state.joyX) > 0.08 || Math.abs(state.joyY) > 0.08)) {
      vx = state.joyX;
      vy = state.joyY;
    }

    if (vx !== 0 || vy !== 0) {
      p.moveTarget = null;
      p.pendingInteract = null;
      p.pendingLootId = null;
      moveRingMesh.visible = false;
      const len = Math.hypot(vx, vy);
      vx /= len; vy /= len;
    } else if (state.mouseDownLeft && !state.activeModal) {
      p.moveTarget = { x: state.mouseWorldX, y: state.mouseWorldY };
    }

    if (p.hp > 0 && vx === 0 && vy === 0 && p.moveTarget) {
      const dx = p.moveTarget.x - p.x;
      const dy = p.moveTarget.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > 10) { vx = dx / d; vy = dy / d; }
      else { p.moveTarget = null; moveRingMesh.visible = false; }
    }

    const prevPx = p.x, prevPy = p.y;
    let dashing = false;
    if (p.hp > 0 && p.dashRem > 0) {
      dashing = true;
      const stepDt = Math.min(dt, p.dashRem);
      p.dashRem = Math.max(0, p.dashRem - dt);
      const dnx = p.x + (p.dashVx || 0) * stepDt;
      const dny = p.y + (p.dashVy || 0) * stepDt;
      if (!isBlocked(dnx, p.y)) p.x = dnx;
      if (!isBlocked(p.x, dny)) p.y = dny;
    }
    if (p.swordFlight && p.hp > 0) {
      const sf = p.swordFlight;
      sf.elapsed += dt;
      const t = Math.min(1.0, sf.elapsed / sf.dur);
      if (t < 0.56) {
        const p2 = t / 0.56;
        const fly = p2 < 0.5 ? 2 * p2 * p2 : 1 - Math.pow(-2 * p2 + 2, 2) / 2;
        const nx = sf.sx + (sf.tx - sf.sx) * fly;
        const ny = sf.sy + (sf.ty - sf.sy) * fly;
        if (!isBlocked(nx, p.y)) p.x = nx;
        if (!isBlocked(p.x, ny)) p.y = ny;
        p.flightY = 26 + Math.sin(p2 * Math.PI) * 44;
        p.rotY = Math.atan2(sf.dirX, sf.dirY);
      } else {
        p.flightY = 0;
        if (!sf.landDone) {
          sf.landDone = true;
          setPlayerAnim('attack_2', 0.48);
          applyAreaDamage(p.x, p.y, sf.radius * 0.85, Object.assign({}, sf.sk, { mult: (sf.sk.mult || 2.85) * 0.35, kb: 48 }), sf.dirX, sf.dirY);
          if (W.SFX && W.SFX.slash) W.SFX.slash();
          triggerShake(0.16, 6);
          spawnSpellFlash(p.x, p.y, 0x5EEAE1, 3.4, 0.32);
        }
        if (t >= 0.68 && !sf.slashDone) {
          sf.slashDone = true;
          const sxHit = p.x + sf.dirX * 42, syHit = p.y + sf.dirY * 42;
          applyAreaDamage(sxHit, syHit, sf.radius * 1.15, Object.assign({}, sf.sk, { mult: (sf.sk.mult || 2.85) * 0.85, kb: 96 }), sf.dirX, sf.dirY);
          if (W.SFX && W.SFX.heavy) W.SFX.heavy();
          triggerShake(0.34, 14);
          spawnSpellFlash(sxHit, syHit, 0xFDEB8A, 5.4, 0.52);
        }
      }
      if (t >= 1.0) { p.swordFlight = null; p.flightY = 0; }
    } else if (p.flightY) {
      p.flightY = 0;
    }
    const moving = p.hp > 0 && !dashing && !p.swordFlight && (vx !== 0 || vy !== 0);
    if (moving) {
      const spd = p.stats.moveSpd || 210;
      const nx = p.x + vx * spd * dt;
      const ny = p.y + vy * spd * dt;
      if (!isBlocked(nx, p.y)) p.x = nx;
      if (!isBlocked(p.x, ny)) p.y = ny;
      if (Math.abs(vx) > 0.05) p.facing = vx >= 0 ? 1 : -1;
      // Preserve attack facing during swing lock so hero never turns away from target mid-attack!
      if (p.animLock <= 0) p.rotY = Math.atan2(vx, vy);
      state.camOffsetX *= Math.pow(0.15, dt);
      state.camOffsetY *= Math.pow(0.15, dt);
    }
    const instPlayerSpd = Math.hypot(p.x - prevPx, p.y - prevPy) / Math.max(0.001, dt);
    p.actualMoveSpd = (p.actualMoveSpd || 0) * 0.65 + instPlayerSpd * 0.35;

    if (p.pendingInteract) {
      if (Math.hypot(p.pendingInteract.x - p.x, p.pendingInteract.y - p.y) < 88) {
        const act = p.pendingInteract.action;
        p.pendingInteract = null;
        p.moveTarget = null;
        moveRingMesh.visible = false;
        if (act === 'town') castTownPortal();
        else if (act && act.startsWith('goto:')) loadMap(act.slice(5));
        else openModal(act);
      }
    }

    for (const loot of state.loots.slice()) {
      const d = Math.hypot(loot.x - p.x, loot.y - p.y);
      if (d < 56 || (p.pendingLootId === loot.id && d < 72)) {
        pickupLoot(loot);
        if (p.pendingLootId === loot.id) { p.pendingLootId = null; p.moveTarget = null; }
      }
    }

    if (state.autoSkill && !mapDef.isTown && p.hp > 0) {
      const near = findNearestMonster(p.x, p.y, 270);
      if (near) {
        const skills = getClassSkills();
        for (let i = 3; i >= 0; i--) {
          if (p.skillCds[i] <= 0 && p.mp >= skills[i].mp) { castSkill(i, near.x, near.y); break; }
        }
      }
    }

    if (p.animLock > 0) p.animLock = Math.max(0, p.animLock - dt);
    else if (p.hp > 0) setPlayerAnim(moving ? 'walk' : 'idle');

    if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
    Char3D.update(dt);
    playerShadowMesh.position.set(p.x, 1.2, p.y);
    playerLantern.position.set(p.x, 78, p.y + 18);
    shieldMesh.visible = p.shield > 0;
    shieldMesh.position.set(p.x, 1.8, p.y);
  }

  function findNearestFreeSpot(x, y) {
    const mapDef = W.MAPS[state.mapId];
    const clampX = v => Math.max(55, Math.min(mapDef.width - 55, v));
    const clampY = v => Math.max(55, Math.min(mapDef.height - 55, v));
    x = clampX(x); y = clampY(y);
    if (!isBlocked(x, y)) return { x, y };
    for (let rad = 24; rad <= 180; rad += 24) {
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        const tx = clampX(x + Math.cos(ang) * rad);
        const ty = clampY(y + Math.sin(ang) * rad);
        if (!isBlocked(tx, ty)) return { x: tx, y: ty };
      }
    }
    return { x, y };
  }

  function moveMonsterSmart(m, tx, ty, spd, dt, allowDetour) {
    const canDetour = allowDetour !== false;
    const dx0 = tx - m.x;
    const dy0 = ty - m.y;
    const dist = Math.hypot(dx0, dy0);
    if (dist < 3) return false;

    // Immediate unstick if ever trapped inside an obstacle
    if (isBlocked(m.x, m.y)) {
      const free = findNearestFreeSpot(m.x, m.y);
      m.x = free.x; m.y = free.y;
    }

    const baseAng = Math.atan2(dy0, dx0);
    const step = Math.min(dist, spd * dt);
    const tryMove = (ang, mul) => {
      const nx = m.x + Math.cos(ang) * step * (mul || 1);
      const ny = m.y + Math.sin(ang) * step * (mul || 1);
      if (!isBlocked(nx, ny)) {
        m.x = nx; m.y = ny;
        return true;
      }
      return false;
    };

    let moved = false;
    if (canDetour && m.detourTimer > 0) {
      m.detourTimer = Math.max(0, m.detourTimer - dt);
      const dAng = baseAng + m.detourDir * (Math.PI * 0.40);
      moved = tryMove(dAng, 1.0) || tryMove(baseAng + m.detourDir * (Math.PI * 0.62), 0.92) || tryMove(baseAng, 1.0);
    } else {
      moved = tryMove(baseAng, 1.0);
      if (!moved && !canDetour) {
        // During camp wander, never grind/slide against trees or rocks — simply pause and pick a fresh spot later!
        m.wanderX = m.x;
        m.wanderY = m.y;
        m.wanderTimer = 2.2 + Math.random() * 2.5;
        return false;
      }
      if (!moved) {
        const nx = m.x + (dx0 / dist) * step;
        const ny = m.y + (dy0 / dist) * step;
        if (!isBlocked(nx, m.y) && Math.abs(nx - m.x) > 0.35) { m.x = nx; moved = true; }
        else if (!isBlocked(m.x, ny) && Math.abs(ny - m.y) > 0.35) { m.y = ny; moved = true; }
      }
      if (!moved && canDetour) {
        const offsets = m.detourDir > 0 ? [0.72, -0.72, 1.32, -1.32] : [-0.72, 0.72, -1.32, 1.32];
        for (const off of offsets) {
          if (tryMove(baseAng + off, 0.95)) {
            m.detourDir = off >= 0 ? 1 : -1;
            m.detourTimer = 0.45;
            moved = true;
            break;
          }
        }
      }
    }

    if (canDetour && spd >= 55) {
      m.stuckTimer += dt;
      if (m.stuckTimer >= 0.55) {
        const prog = Math.hypot(m.x - m.lastCheckX, m.y - m.lastCheckY);
        m.lastCheckX = m.x;
        m.lastCheckY = m.y;
        m.stuckTimer = 0;
        if (prog < 8) {
          m.detourDir = -m.detourDir;
          m.detourTimer = 0.65;
        }
      }
    } else {
      m.stuckTimer = 0;
      m.detourTimer = 0;
    }

    if (Math.abs(dx0) > 4) m.facing = dx0 >= 0 ? 1 : -1;
    return moved;
  }

  /* ==================== BOSS SIGNATURE SKILLS & TELEGRAPH WARNINGS ==================== */
  const BOSS_SKILL_TABLE = {
    wasteland_boss: [
      { id: 'bone_slam',   name: '骸骨重擊',   shape: 'circle',       radius: 150, windup: 1.25, dmgMult: 1.85, color: 0xFF3E2E, edge: 0xFFAA44 },
      { id: 'necro_spike', name: '死靈骨刺陣', shape: 'multi_circle', radius: 92,  count: 3, windup: 1.38, dmgMult: 1.55, color: 0xB83DFF, edge: 0xFF66EE }
    ],
    frost_boss: [
      { id: 'frost_nova',     name: '極寒冰環', shape: 'circle', radius: 195, windup: 1.35, dmgMult: 1.75, color: 0x38C6FF, edge: 0xFF5566, chill: true },
      { id: 'glacial_fissure',name: '冰川裂隙', shape: 'line',   length: 330, width: 92, windup: 1.30, dmgMult: 1.95, color: 0x5CE6FF, edge: 0xFF4D5E, chill: true }
    ],
    ashen_boss: [
      { id: 'infernal_meteor', name: '煉獄隕石雨', shape: 'multi_circle', radius: 108, count: 4, windup: 1.45, dmgMult: 1.75, color: 0xFF4D1A, edge: 0xFFD24D },
      { id: 'abyssal_cleave',  name: '深淵毀滅斬', shape: 'cone',         radius: 235, angle: 1.75, windup: 1.25, dmgMult: 2.10, color: 0xFF2E3B, edge: 0xFF9D3B }
    ],
    venom_boss: [
      { id: 'spore_barrage',   name: '劇毒孢子雨', shape: 'multi_circle', radius: 105, count: 4, windup: 1.38, dmgMult: 1.75, color: 0x42FF6B, edge: 0xCCFF4D },
      { id: 'corrosive_wave',  name: '腐蝕毒浪',   shape: 'cone',         radius: 240, angle: 1.80, windup: 1.28, dmgMult: 2.00, color: 0x26D95A, edge: 0xA8FF4D }
    ],
    astral_boss: [
      { id: 'star_judgment',   name: '星辰審判柱', shape: 'multi_circle', radius: 112, count: 4, windup: 1.40, dmgMult: 1.85, color: 0x8C7BFF, edge: 0xFFE680 },
      { id: 'galaxy_beam',     name: '銀河貫穿射線',shape: 'line',        length: 380, width: 96, windup: 1.25, dmgMult: 2.15, color: 0x70E0FF, edge: 0xFFE875 }
    ],
    void_boss: [
      { id: 'void_annihilate', name: '虛空湮滅環', shape: 'circle',       radius: 220, windup: 1.35, dmgMult: 2.15, color: 0xD83BFF, edge: 0xFF52B8 },
      { id: 'oblivion_cleave', name: '終焉裂隙斬', shape: 'cone',         radius: 260, angle: 1.95, windup: 1.25, dmgMult: 2.25, color: 0xFF2ED8, edge: 0xFFE866 }
    ],
    three_eyed_lord: [
      { id: 'third_eye_beam',  name: '三眼星淵凝視', shape: 'line',         length: 420, width: 105, windup: 1.25, dmgMult: 2.15, color: 0xB85CFF, edge: 0xFFE678 },
      { id: 'astral_tribunal', name: '星界審判陣',   shape: 'multi_circle', radius: 108, count: 4,   windup: 1.40, dmgMult: 1.80, color: 0x9E4DFF, edge: 0xFFD966 },
      { id: 'amethyst_nova',   name: '紫晶超新星',   shape: 'circle',       radius: 215, windup: 1.32, dmgMult: 2.05, color: 0xC94DFF, edge: 0xFF8CE6 }
    ],
    void_dragon: [
      { id: 'void_breath',     name: '虛空滅世龍息', shape: 'cone',         radius: 300, angle: 1.75, windup: 1.28, dmgMult: 2.35, color: 0xD83BFF, edge: 0xFF66CC },
      { id: 'dragon_meteor',   name: '星隕龍炎陣',   shape: 'multi_circle', radius: 112, count: 4,    windup: 1.42, dmgMult: 1.90, color: 0xB53BFF, edge: 0xFFE866 },
      { id: 'abyss_wing_slam', name: '龍翼深淵震波', shape: 'circle',       radius: 235, windup: 1.35, dmgMult: 2.20, color: 0xFF2ED8, edge: 0xFFE878 }
    ],
    endgame_chaos: [
      { id: 'chaos_rift_beam',  name: '雙相裂界死光', shape: 'line',         length: 520, width: 120, windup: 1.25, dmgMult: 2.40, color: 0x4CE8FF, edge: 0xFF4DE6 },
      { id: 'chaos_matrix',     name: '混沌星爆矩陣', shape: 'multi_circle', radius: 125, count: 5,   windup: 1.42, dmgMult: 2.05, color: 0xE64DFF, edge: 0x5CE8FF },
      { id: 'chaos_collapse',   name: '維度撕裂環',   shape: 'circle',       radius: 280, windup: 1.35, dmgMult: 2.35, color: 0xFF4DD8, edge: 0x66F0FF }
    ],
    endgame_tyranny: [
      { id: 'tyranny_quake',    name: '血燼滅地連砸', shape: 'circle',       radius: 295, windup: 1.30, dmgMult: 2.50, color: 0xFF3E1A, edge: 0xFFCC4D },
      { id: 'tyranny_cleave',   name: '暴君熔岩扇斬', shape: 'cone',         radius: 340, angle: 1.95, windup: 1.25, dmgMult: 2.55, color: 0xFF551A, edge: 0xFFE066 },
      { id: 'tyranny_eruption', name: '焚獄火柱陣',   shape: 'multi_circle', radius: 130, count: 5,   windup: 1.40, dmgMult: 2.15, color: 0xFF2E2E, edge: 0xFFB84D }
    ],
    endgame_greed: [
      { id: 'greed_coin_rain',  name: '黃金流星雨',   shape: 'multi_circle', radius: 125, count: 6,   windup: 1.45, dmgMult: 2.10, color: 0xFFD24D, edge: 0x4CE896 },
      { id: 'greed_vault_beam', name: '貪欲聖庫金光', shape: 'line',         length: 540, width: 118, windup: 1.25, dmgMult: 2.40, color: 0xFFE066, edge: 0x5CE8A8 },
      { id: 'greed_curse_nova', name: '萬金詛咒震爆', shape: 'circle',       radius: 285, windup: 1.35, dmgMult: 2.30, color: 0xFFB838, edge: 0x62FFAE }
    ],
    endgame_void: [
      { id: 'void_eclipse_ray', name: '終焉日蝕死光', shape: 'line',         length: 580, width: 130, windup: 1.22, dmgMult: 2.65, color: 0xC8A8FF, edge: 0xFFFFFF },
      { id: 'void_singularity', name: '黑洞奇點湮滅', shape: 'circle',       radius: 310, windup: 1.38, dmgMult: 2.60, color: 0x8C5CFF, edge: 0xE8F7FF },
      { id: 'void_star_shatter',name: '星淵崩解矩陣', shape: 'multi_circle', radius: 132, count: 6,   windup: 1.44, dmgMult: 2.25, color: 0xA86BFF, edge: 0xD8F2FF }
    ]
  };

  // Non-Boss Monster Telegraphed Skills with Visible Ground Wind-Up (前搖)
  const MOB_SKILL_TABLE = {
    slime:         { id: 'slime_slam',     name: '果凍重壓',   shape: 'circle', radius: 76,  windup: 0.92, dmgMult: 1.45, color: 0x4CE88A, edge: 0xE8FF66, range: 210, cd: 6.2 },
    mushroom:      { id: 'spore_burst',    name: '劇毒孢子爆', shape: 'circle', radius: 108, windup: 0.98, dmgMult: 1.55, color: 0x3CE8A8, edge: 0xC8FF52, range: 175, cd: 6.0, selfCenter: true },
    golem:         { id: 'frost_quaker',   name: '冰晶裂地拳', shape: 'circle', radius: 98,  windup: 1.02, dmgMult: 1.60, color: 0x5CE0FF, edge: 0xCCF7FF, range: 160, cd: 6.8, selfCenter: true },
    cultist:       { id: 'ember_pillar',   name: '秘法火柱',   shape: 'circle', radius: 82,  windup: 1.05, dmgMult: 1.50, color: 0xFF5A2E, edge: 0xFFD966, range: 310, cd: 6.6 },
    abyss_knight:  { id: 'abyss_cleave',   name: '深淵重劈',   shape: 'cone',   radius: 130, angle: 1.45, windup: 0.95, dmgMult: 1.65, color: 0xFF3E3E, edge: 0xFFAA44, range: 155, cd: 6.4 },
    plague_druid:  { id: 'plague_ring',    name: '瘟疫毒環',   shape: 'circle', radius: 92,  windup: 1.04, dmgMult: 1.52, color: 0x6BFF4D, edge: 0xD8FF66, range: 310, cd: 6.5 },
    star_sentinel: { id: 'astral_thrust',  name: '星槍貫穿',   shape: 'line',   length: 205, width: 58,   windup: 0.96, dmgMult: 1.60, color: 0x62E6FF, edge: 0xFFE878, range: 215, cd: 6.5 },
    void_weaver:   { id: 'void_orb_burst', name: '星淵秘爆',   shape: 'circle', radius: 88,  windup: 1.05, dmgMult: 1.55, color: 0xB85CFF, edge: 0xFF99F0, range: 320, cd: 6.4 },
    rift_reaver:   { id: 'rift_slash',     name: '裂隙橫斬',   shape: 'cone',   radius: 138, angle: 1.55, windup: 0.92, dmgMult: 1.68, color: 0xFF4DF0, edge: 0xFFE27A, range: 165, cd: 6.0 },
    chaos_lord:    { id: 'chaos_starfall', name: '混沌星墜',   shape: 'circle', radius: 96,  windup: 1.06, dmgMult: 1.62, color: 0xD84DFF, edge: 0xFFE866, range: 330, cd: 6.4 }
  };

  function triggerMobSkill(mob) {
    const sk = MOB_SKILL_TABLE[mob.type];
    if (!sk) return;
    mob.mobSkillCd = sk.cd + Math.random() * 2.2;
    mob.castWindup = sk.windup;
    if (mob.model3D) mob.model3D.atkSwing = Math.max(mob.model3D.atkSwing || 0, 0.48);
    const p = state.player;
    const ang = Math.atan2(p.y - mob.y, p.x - mob.x);
    mob.rotY = Math.atan2(p.x - mob.x, p.y - mob.y);
    spawnFloatText(mob.x, mob.y - 24, `${sk.name}!`, '#FFD466');
    if (sk.shape === 'circle') {
      const tx = sk.selfCenter ? mob.x : p.x;
      const ty = sk.selfCenter ? mob.y : p.y;
      createSingleTelegraph(mob, sk, tx, ty, 0);
    } else if (sk.shape === 'line' || sk.shape === 'cone') {
      createSingleTelegraph(mob, sk, mob.x, mob.y, ang);
    }
  }

  function createSingleTelegraph(boss, skill, x, y, rotAngle) {
    if (window.AAABossVFX && typeof window.AAABossVFX.createTelegraph === 'function') {
      const vfx = window.AAABossVFX.createTelegraph(boss, skill, x, y, rotAngle);
      worldGroup.add(vfx.group);
      state.bossTelegraphs.push({
        boss, skill, x, y, rotAngle: rotAngle || 0,
        group: vfx.group, vfx, progMesh: null, edgeMat: null,
        elapsed: 0, windup: skill.windup
      });
      return;
    }
    const g = new THREE.Group();
    const fillMat = new THREE.MeshBasicMaterial({
      color: skill.color, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false
    });
    const progMat = new THREE.MeshBasicMaterial({
      color: skill.edge || skill.color, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const edgeMat = new THREE.MeshBasicMaterial({
      color: skill.edge || 0xFF5544, transparent: true, opacity: 0.94, side: THREE.DoubleSide, depthWrite: false
    });

    let progMesh = null;
    if (skill.shape === 'circle' || skill.shape === 'multi_circle') {
      const r = skill.radius;
      const base = new THREE.Mesh(new THREE.CircleGeometry(r, 36), fillMat);
      base.rotation.x = -Math.PI / 2; g.add(base);
      const border = new THREE.Mesh(new THREE.RingGeometry(r - 4.5, r, 36), edgeMat);
      border.rotation.x = -Math.PI / 2; border.position.y = 0.2; g.add(border);
      progMesh = new THREE.Mesh(new THREE.CircleGeometry(r, 36), progMat);
      progMesh.rotation.x = -Math.PI / 2; progMesh.position.y = 0.35;
      progMesh.scale.set(0.02, 0.02, 1);
      g.add(progMesh);
      g.renderOrder = 15;
      g.position.set(x, 4.5, y);
    } else if (skill.shape === 'line') {
      const len = skill.length, w = skill.width;
      const base = new THREE.Mesh(new THREE.PlaneGeometry(len, w), fillMat);
      base.rotation.x = -Math.PI / 2; base.position.x = len / 2; g.add(base);
      const bGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(len, w));
      const border = new THREE.LineSegments(bGeo, new THREE.LineBasicMaterial({ color: skill.edge || 0xFF5544 }));
      border.rotation.x = -Math.PI / 2; border.position.set(len / 2, 0.3, 0); g.add(border);
      progMesh = new THREE.Mesh(new THREE.PlaneGeometry(len, w), progMat);
      progMesh.rotation.x = -Math.PI / 2; progMesh.position.set(0, 0.4, 0);
      progMesh.scale.set(0.02, 1, 1);
      g.add(progMesh);
      g.renderOrder = 15;
      g.position.set(x, 4.5, y);
      g.rotation.y = -rotAngle;
    } else if (skill.shape === 'cone') {
      const r = skill.radius, ang = skill.angle;
      const baseGeo = new THREE.CircleGeometry(r, 28, -ang / 2, ang);
      const base = new THREE.Mesh(baseGeo, fillMat);
      base.rotation.x = -Math.PI / 2; g.add(base);
      const borderGeo = new THREE.RingGeometry(r - 5, r, 28, 1, -ang / 2, ang);
      const border = new THREE.Mesh(borderGeo, edgeMat);
      border.rotation.x = -Math.PI / 2; border.position.y = 0.25; g.add(border);
      progMesh = new THREE.Mesh(baseGeo.clone(), progMat);
      progMesh.rotation.x = -Math.PI / 2; progMesh.position.y = 0.4;
      progMesh.scale.set(0.02, 0.02, 1);
      g.add(progMesh);
      g.renderOrder = 15;
      g.position.set(x, 4.5, y);
      g.rotation.y = -rotAngle;
    }

    worldGroup.add(g);
    state.bossTelegraphs.push({
      boss, skill, x, y, rotAngle: rotAngle || 0,
      group: g, progMesh, edgeMat,
      elapsed: 0, windup: skill.windup
    });
  }

  function triggerBossSkill(boss) {
    const list = BOSS_SKILL_TABLE[boss.type] || BOSS_SKILL_TABLE.wasteland_boss;
    const sk = list[boss.bossSkillIdx % list.length];
    boss.bossSkillIdx++;
    boss.bossSkillCd = 3.2 + Math.random() * 0.7;
    boss.castWindup = sk.windup || 1.2;
    if (boss.model3D) {
      boss.model3D.atkSwing = 0.55;
      if (boss.model3D.actions && boss.model3D.actions.attack) {
        boss.model3D.actions.attack.reset().setLoop(THREE.LoopOnce, 1).play();
      }
    }

    const p = state.player;
    const ang = Math.atan2(p.y - boss.y, p.x - boss.x);
    W.SFX.bossWarn();
    spawnFloatText(boss.x, boss.y - 34, `【${sk.name}】`, '#FF6B4A');
    addLog('combat', `${boss.name} 正在蓄力施放【${sk.name}】，注意閃避紅圈範圍！`);

    if (sk.shape === 'circle') {
      const tx = sk.id === 'frost_nova' ? boss.x : p.x;
      const ty = sk.id === 'frost_nova' ? boss.y : p.y;
      createSingleTelegraph(boss, sk, tx, ty, 0);
    } else if (sk.shape === 'multi_circle') {
      const cnt = sk.count || 3;
      createSingleTelegraph(boss, sk, p.x, p.y, 0);
      for (let i = 1; i < cnt; i++) {
        const a = (i / (cnt - 1)) * Math.PI * 2 + Math.random() * 0.9;
        const d = 105 + Math.random() * 95;
        const pt = findNearestFreeSpot(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d);
        createSingleTelegraph(boss, sk, pt.x, pt.y, 0);
      }
    } else if (sk.shape === 'line' || sk.shape === 'cone') {
      createSingleTelegraph(boss, sk, boss.x, boss.y, ang);
    }
  }

  function spawnBossImpactVfx(bt) {
    if (window.AAABossVFX && typeof window.AAABossVFX.createImpact === 'function') {
      const fx = window.AAABossVFX.createImpact(bt);
      worldGroup.add(fx.group);
      triggerShake(bt.boss && bt.boss.isBoss ? 0.28 : 0.14, bt.boss && bt.boss.isBoss ? 10 : 5);
      spawnSpellFlash(bt.x, bt.y, (bt.skill && bt.skill.color) || 0xFF4D2E, 3.2, 0.36);
      state.shaderFxList.push({ fx });
      return;
    }
    const sk = bt.skill;
    const g = new THREE.Group();
    // Anchor group origin at exact telegraph center (bt.x, 0, bt.y) so scaling expands dead-center with ZERO world-offset drift!
    g.position.set(bt.x, 0, bt.y);
    if (sk.shape === 'line' || sk.shape === 'cone') {
      g.rotation.y = -bt.rotAngle;
    }

    const col = sk.color;
    const edge = sk.edge || 0xFFAA44;
    const hotMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
    const mainMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.88, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const edgeMat = new THREE.MeshBasicMaterial({ color: edge, transparent: true, opacity: 0.92, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });

    if (sk.shape === 'line') {
      // Local +X matches telegraph's exact line geometry (0 -> sk.length)
      const trail = new THREE.Mesh(new THREE.PlaneGeometry(sk.length, sk.width), mainMat.clone());
      trail.rotation.x = -Math.PI / 2;
      trail.position.set(sk.length / 2, 5, 0);
      g.add(trail);
      const steps = 7;
      for (let i = 0; i < steps; i++) {
        const dist = (i + 0.5) * (sk.length / steps);
        const h = 88 + (i % 2) * 34;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(sk.width * 0.28, h, 5), mainMat.clone());
        spike.position.set(dist, h * 0.45, (i % 2 === 0 ? 1 : -1) * sk.width * 0.14);
        spike.rotation.z = (i % 2 === 0 ? 0.14 : -0.14);
        g.add(spike);
        const core = new THREE.Mesh(new THREE.ConeGeometry(sk.width * 0.12, h * 0.85, 4), hotMat.clone());
        core.position.set(dist, h * 0.4, 0);
        g.add(core);
      }
    } else if (sk.shape === 'cone') {
      // Local +X sector matches telegraph's exact CircleGeometry(r, 28, -ang/2, ang)
      const r = sk.radius || 220;
      const ang = sk.angle || 1.75;
      const arc = new THREE.Mesh(new THREE.RingGeometry(r * 0.18, r, 28, 1, -ang / 2, ang), edgeMat.clone());
      arc.rotation.x = -Math.PI / 2;
      arc.position.set(0, 6.5, 0);
      g.add(arc);
      const fill = new THREE.Mesh(new THREE.CircleGeometry(r, 28, -ang / 2, ang), mainMat.clone());
      fill.rotation.x = -Math.PI / 2;
      fill.position.set(0, 5.0, 0);
      g.add(fill);
      for (let i = 0; i < 6; i++) {
        const a = -ang * 0.42 + (i / 5) * ang * 0.84;
        const dist = r * (0.45 + (i % 2) * 0.35);
        const blade = new THREE.Mesh(new THREE.ConeGeometry(18, 110, 5), mainMat.clone());
        blade.position.set(Math.cos(a) * dist, 55, Math.sin(a) * dist);
        g.add(blade);
      }
    } else {
      // Local (0, 0) matches telegraph's exact circle center (bt.x, bt.y) & radius r!
      const r = sk.radius || 130;
      const ring1 = new THREE.Mesh(new THREE.RingGeometry(r * 0.58, r, 36), edgeMat.clone());
      ring1.rotation.x = -Math.PI / 2;
      ring1.position.set(0, 6.0, 0);
      g.add(ring1);

      const disc = new THREE.Mesh(new THREE.CircleGeometry(r * 0.96, 36), mainMat.clone());
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(0, 4.8, 0);
      g.add(disc);

      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.22, r * 0.45, 165, 12, 1, true), mainMat.clone());
      pillar.position.set(0, 82, 0);
      g.add(pillar);

      const corePillar = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.1, r * 0.2, 180, 10, 1, true), hotMat.clone());
      corePillar.position.set(0, 90, 0);
      g.add(corePillar);

      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const sp = new THREE.Mesh(new THREE.ConeGeometry(15, 76 + (i % 2) * 28, 5), edgeMat.clone());
        sp.position.set(Math.cos(a) * r * 0.68, 38, Math.sin(a) * r * 0.68);
        sp.rotation.z = -Math.cos(a) * 0.25;
        sp.rotation.x = Math.sin(a) * 0.25;
        g.add(sp);
      }
    }

    worldGroup.add(g);
    triggerShake(0.24, 9);
    spawnSpellFlash(bt.x, bt.y, col, 3.0, 0.34);

    const fxObj = {
      group: g,
      elapsed: 0,
      dur: 0.72,
      finished: false,
      update(dt) {
        this.elapsed += dt;
        const k = Math.min(1, this.elapsed / this.dur);
        const fade = Math.max(0, 1 - k * k);
        g.traverse(ch => {
          if (ch.isMesh && ch.material) ch.material.opacity = fade * 0.92;
        });
        // Scale strictly around local origin (bt.x, bt.y) -> 1:1 aligned with telegraph!
        const grow = 0.92 + Math.sin(Math.min(1, k * 2.5) * Math.PI * 0.5) * 0.08;
        if (sk.shape === 'line') g.scale.set(1.0, 1.0 - k * 0.2, grow);
        else g.scale.set(grow, 1.0 - k * 0.2, grow);
        if (this.elapsed >= this.dur) this.finished = true;
      },
      dispose() {
        worldGroup.remove(g);
        g.traverse(ch => {
          if (ch.geometry) ch.geometry.dispose();
          if (ch.material) ch.material.dispose();
        });
      }
    };
    state.shaderFxList.push({ fx: fxObj });
  }

  function updateBossTelegraphs(dt) {
    const p = state.player;
    const castBanner = document.getElementById('bossCastBanner');
    if (castBanner) {
      if (state.bossTelegraphs.length > 0) {
        const activeBt = state.bossTelegraphs[0];
        const pctHud = Math.min(100, (activeBt.elapsed / activeBt.windup) * 100);
        castBanner.style.display = 'flex';
        const nm = document.getElementById('bossCastName');
        const fl = document.getElementById('bossCastFill');
        if (nm) nm.textContent = `${activeBt.boss.name} 施放【${activeBt.skill.name}】`;
        if (fl) fl.style.width = pctHud.toFixed(1) + '%';
      } else {
        castBanner.style.display = 'none';
      }
    }
    for (let i = state.bossTelegraphs.length - 1; i >= 0; i--) {
      const bt = state.bossTelegraphs[i];
      if (!bt.boss || !bt.boss.alive) {
        if (bt.vfx && bt.vfx.dispose) bt.vfx.dispose();
        else worldGroup.remove(bt.group);
        state.bossTelegraphs.splice(i, 1);
        continue;
      }
      bt.elapsed += dt;
      const pct = Math.min(1, bt.elapsed / bt.windup);
      if (bt.vfx && bt.vfx.update) bt.vfx.update(bt.elapsed, bt.windup);
      if (bt.progMesh) {
        if (bt.skill.shape === 'line') {
          bt.progMesh.scale.set(Math.max(0.02, pct), 1, 1);
          bt.progMesh.position.x = (bt.skill.length * pct) / 2;
        } else {
          const s = Math.max(0.02, pct);
          bt.progMesh.scale.set(s, s, 1);
        }
      }
      if (bt.edgeMat) {
        bt.edgeMat.opacity = 0.65 + Math.sin(bt.elapsed * 18) * 0.3;
      }

      if (bt.elapsed >= bt.windup) {
        if (bt.vfx && bt.vfx.dispose) bt.vfx.dispose();
        else worldGroup.remove(bt.group);
        state.bossTelegraphs.splice(i, 1);
        W.SFX.bossImpact();
        spawnBossImpactVfx(bt);

        let hit = false;
        const sk = bt.skill;
        if (sk.shape === 'circle' || sk.shape === 'multi_circle') {
          hit = Math.hypot(p.x - bt.x, p.y - bt.y) <= sk.radius + 12;
        } else if (sk.shape === 'line') {
          const dx = p.x - bt.x, dy = p.y - bt.y;
          const cos = Math.cos(bt.rotAngle), sin = Math.sin(bt.rotAngle);
          const along = dx * cos + dy * sin;
          const perp = Math.abs(-dx * sin + dy * cos);
          hit = along >= -10 && along <= sk.length + 10 && perp <= sk.width * 0.5 + 12;
        } else if (sk.shape === 'cone') {
          const dx = p.x - bt.x, dy = p.y - bt.y;
          const d = Math.hypot(dx, dy);
          if (d <= sk.radius + 12) {
            let diff = Math.atan2(dy, dx) - bt.rotAngle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            hit = Math.abs(diff) <= sk.angle * 0.5 + 0.08;
          }
        }
        if (hit && p.hp > 0) {
          const dmg = Math.round(bt.boss.dmg * (sk.dmgMult || 1.7));
          damagePlayer(dmg, resolveIncomingElement(bt.boss, sk));
          spawnFloatText(p.x, p.y - 26, `${sk.name}命中!`, '#FF5242');
        }
      }
    }
  }

  function updateMonsters(dt) {
    const p = state.player;
    if (W.MAPS[state.mapId].isTown) return;

    const aliveList = state.monsters;
    const camX = state.camX, camY = state.camY;
    for (let idx = 0; idx < aliveList.length; idx++) {
      const m = aliveList[idx];
      if (!m.alive) continue;
      // Viewport visibility & off-screen SkinnedMesh culling (toggle 3D wrap, NEVER re-show 2D fallback m.mesh!)
      const inView = (Math.abs(m.x - camX) < 780 && Math.abs(m.y - camY) < 640);
      if (m.model3D && m.model3D.wrap) {
        m.model3D.wrap.visible = inView;
      }
      if (m.hpBg) m.hpBg.visible = inView;
      if (m.hpFill) m.hpFill.visible = inView;
      if (m.shadow) m.shadow.visible = inView;
      if (m.auraMesh) m.auraMesh.visible = inView;
      if (!inView && m.aggroTimer <= 0 && m.bleedTimer <= 0) continue;
      if (m.chillTimer > 0) m.chillTimer = Math.max(0, m.chillTimer - dt);
      if (m.burnTimer > 0) {
        m.burnTimer = Math.max(0, m.burnTimer - dt);
        m.burnTick -= dt;
        if (m.burnTick <= 0 && m.alive) {
          m.burnTick = 0.5;
          const bDmg = Math.max(3, m.burnDmg || 5);
          m.hp -= bDmg;
          spawnFloatText(m.x + (Math.random() - 0.5) * 18, m.y - 12, `-${bDmg}`, '#FF8A3D');
          if (m.hp <= 0) killMonster(m);
        }
      }
      if (m.hexTimer > 0) m.hexTimer = Math.max(0, m.hexTimer - dt);
      if (m.exposeTimer > 0) m.exposeTimer = Math.max(0, m.exposeTimer - dt);
      if (m.witherTimer > 0) m.witherTimer = Math.max(0, m.witherTimer - dt);
      if (m.shockTimer > 0) m.shockTimer = Math.max(0, m.shockTimer - dt);
      if (m.aggroTimer > 0) m.aggroTimer = Math.max(0, m.aggroTimer - dt);
      if (m.bleedTimer > 0) {
        m.bleedTimer = Math.max(0, m.bleedTimer - dt);
        m.bleedTick -= dt;
        if (m.bleedTick <= 0) {
          m.bleedTick = 0.7;
          const bDmg = Math.max(2, Math.round(p.stats.maxDmg * 0.35));
          m.hp -= bDmg;
          spawnFloatText(m.x, m.y, `-${bDmg}`, '#D9483B');
          if (m.hp <= 0) { killMonster(m); continue; }
        }
      }

      const dPlayer = Math.hypot(p.x - m.x, p.y - m.y);
      const dHome = Math.hypot(m.x - m.homeX, m.y - m.homeY);
      const spd = m.spd * (m.chillTimer > 0 ? 0.62 : 1.0);

      if (dHome > 640) m.leashing = true;
      else if (m.leashing && (dHome < 160 || (dPlayer < 200 && dHome < 420))) m.leashing = false;

      const prevX = m.x, prevY = m.y;
      let didIntentionalMove = false;
      let isWandering = false;
      const isAggro = p.hp > 0 && !m.leashing && (dPlayer < 380 || m.aggroTimer > 0);
      if (m.castWindup > 0) m.castWindup = Math.max(0, m.castWindup - dt);
      if (isAggro) {
        if (m.isBoss && dPlayer < 560 && !(m.castWindup > 0)) {
          m.bossSkillCd -= dt;
          if (m.bossSkillCd <= 0) triggerBossSkill(m);
        } else if (!m.isBoss && MOB_SKILL_TABLE[m.type] && !(m.castWindup > 0)) {
          if (m.mobSkillCd === undefined) m.mobSkillCd = 2.4 + Math.random() * 3.2;
          m.mobSkillCd -= dt;
          if (m.mobSkillCd <= 0 && dPlayer < MOB_SKILL_TABLE[m.type].range && state.bossTelegraphs.length < 8) {
            triggerMobSkill(m);
          }
        }
        // Melee-range hysteresis eliminates run<->idle oscillation at attack boundary
        if (dPlayer <= m.range) m.inMelee = true;
        else if (dPlayer > m.range + 24) m.inMelee = false;

        if (m.castWindup > 0) {
          m.facing = p.x >= m.x ? 1 : -1;
          m.rotY = Math.atan2(p.x - m.x, p.y - m.y);
        } else if (!m.inMelee) {
          didIntentionalMove = moveMonsterSmart(m, p.x, p.y, spd, dt, true);
        } else {
          m.facing = p.x >= m.x ? 1 : -1;
          m.atkCd -= dt;
          if (m.atkCd <= 0) {
            m.atkCd = m.isBoss ? 1.15 : 1.35;
            if (m.model3D) {
              m.model3D.atkSwing = 0.44;
              if (m.model3D.actions && m.model3D.actions.attack) {
                m.model3D.actions.attack.reset().setLoop(THREE.LoopOnce, 1).play();
              }
            }
            damagePlayer(m.dmg, resolveIncomingElement(m, null));
          }
        }
      } else {
        m.inMelee = false;
        if (m.leashing || dHome > 120) {
          didIntentionalMove = moveMonsterSmart(m, m.homeX, m.homeY, spd * 0.85, dt, true);
        } else {
          m.wanderTimer -= dt;
          if (m.wanderTimer <= 0) {
            m.wanderTimer = 3.5 + Math.random() * 4.0;
            const a = Math.random() * Math.PI * 2;
            const r = 18 + Math.random() * 52;
            const pt = findNearestFreeSpot(m.homeX + Math.cos(a) * r, m.homeY + Math.sin(a) * r);
            m.wanderX = pt.x; m.wanderY = pt.y;
          }
          if (Math.hypot(m.wanderX - m.x, m.wanderY - m.y) > 16) {
            didIntentionalMove = moveMonsterSmart(m, m.wanderX, m.wanderY, spd * 0.36, dt, false);
            isWandering = didIntentionalMove;
          }
        }
      }

      // Measure intentional displacement STRICTLY BEFORE separation push so separation never triggers run-in-place!
      const moveDx = m.x - prevX, moveDy = m.y - prevY;
      const moveDist = Math.hypot(moveDx, moveDy);
      const instSpd = didIntentionalMove ? (moveDist / Math.max(0.001, dt)) : 0;
      m.smoothMoveSpd = didIntentionalMove
        ? ((m.smoothMoveSpd || 0) * 0.72 + instSpd * 0.28)
        : ((m.smoothMoveSpd || 0) * 0.45);
      if (m.inMelee && isAggro) {
        m.rotY = Math.atan2(p.x - m.x, p.y - m.y);
      } else if (didIntentionalMove && moveDist > 0.35) {
        m.rotY = Math.atan2(moveDx, moveDy);
      }

      // Ultra-soft separation ONLY when actively chasing (never push idle/wandering/melee monsters!)
      if (isAggro && !m.inMelee && didIntentionalMove) {
        for (let j = idx + 1; j < aliveList.length; j++) {
          const o = aliveList[j];
          const sx = m.x - o.x, sy = m.y - o.y;
          const sd = Math.hypot(sx, sy);
          const minSep = (m.size + o.size) * 0.18;
          if (sd > 1.0 && sd < minSep) {
            const push = Math.min(0.65, (minSep - sd) * 0.06);
            const ux = sx / sd, uy = sy / sd;
            if (!isBlocked(m.x + ux * push, m.y + uy * push)) { m.x += ux * push; m.y += uy * push; }
          }
        }
      }

      if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt);
      m.shadow.position.set(m.x, 1.1, m.y);

      if (m.model3D) {
        const md = m.model3D;
        // Smooth visual position damping eliminates micro-jitter on obstacle slides
        if (md.visX === undefined || Math.hypot(m.x - md.visX, m.y - md.visZ) > 120) {
          md.visX = m.x; md.visZ = m.y;
        } else {
          const posAlpha = 1 - Math.exp(-16 * dt);
          md.visX += (m.x - md.visX) * posAlpha;
          md.visZ += (m.y - md.visZ) * posAlpha;
        }
        md.wrap.position.set(md.visX, 0, md.visZ);

        let rDiff = m.rotY - md.wrap.rotation.y;
        while (rDiff > Math.PI) rDiff -= Math.PI * 2;
        while (rDiff < -Math.PI) rDiff += Math.PI * 2;
        if (Math.abs(rDiff) > 0.035) {
          md.wrap.rotation.y += rDiff * Math.min(1, dt * 8.5);
        }

        // Distance-culled skeletal animation state machine (true idle / walk / run with clean crossFadeTo)
        if (dPlayer < 920) {
          const isMovingMob = didIntentionalMove && !m.inMelee && moveDist > 0.18;
          let wantAct = 'idle';
          if (isMovingMob) {
            wantAct = (isWandering && md.actions.walk) ? 'walk' : 'run';
          }
          if (m.type === 'wolf' && md.actions.idle) {
            md.actions.idle.timeScale = isMovingMob ? Math.min(1.6, Math.max(0.75, m.smoothMoveSpd / 92)) : 0.0;
          } else {
            const targetAct = md.actions[wantAct] || md.actions.idle;
            if (targetAct && md.curAct !== wantAct) {
              const prevAct = md.actions[md.curAct];
              targetAct.enabled = true;
              targetAct.reset();
              targetAct.setEffectiveWeight(1.0);
              targetAct.play();
              if (prevAct && prevAct !== targetAct) {
                prevAct.crossFadeTo(targetAct, 0.15, false);
              }
              md.curAct = wantAct;
            }
            // Match monster walk/run playback speed to actual ground speed
            if (wantAct === 'run' && md.actions.run) {
              md.actions.run.timeScale = Math.max(0.75, Math.min(1.9, (m.smoothMoveSpd || spd) / 96));
            } else if (wantAct === 'walk' && md.actions.walk) {
              md.actions.walk.timeScale = Math.max(0.7, Math.min(1.5, (m.smoothMoveSpd || 40) / 52));
            } else if (wantAct === 'idle' && md.actions.idle) {
              md.actions.idle.timeScale = 1.0;
            }
          }
          if (inView) {
            if (m.isBoss || dPlayer < 380) md.mixer.update(dt);
            else if (((state._frameTick + idx) & 1) === 0) md.mixer.update(dt * 2);
          }

          // Procedural 3D monster attack choreography + Slime Squash&Stretch + Wind-Up Cast Posture
          md.root.position.set(0, 0, 0);
          md.root.rotation.set(0, 0, 0);
          if (md.baseScaleVec === undefined) md.baseScaleVec = md.root.scale.clone();
          const bs = md.baseScaleVec;
          md.root.scale.copy(bs);

          if (m._greedHalo) {
            m._greedHalo.rotation.z += dt * (m.castWindup > 0 ? 4.2 : 1.4);
            m._greedHalo.scale.setScalar(m.castWindup > 0 ? (1.18 + Math.sin(state.elapsedSec * 16) * 0.08) : 1.0);
          }
          if (m.type === 'endgame_greed') {
            const hv = Math.sin(state.elapsedSec * 2.6) * 14;
            md.root.position.y = 26 + hv + (m.castWindup > 0 ? 22 : 0);
            md.root.rotation.x = didIntentionalMove ? 0.14 : (m.castWindup > 0 ? -0.15 : 0);
            const br = Math.sin(state.elapsedSec * 3.4) * 0.035;
            md.root.scale.set(bs.x * (1 + br), bs.y * (1 - br * 0.5), bs.z * (1 + br));
          } else if (m.type === 'slime') {
            const tPhase = state.elapsedSec * 4.2 + (m.x * 0.03);
            if (m.castWindup > 0) {
              const pulse = Math.sin(state.elapsedSec * 22) * 0.08;
              md.root.scale.set(bs.x * (1.22 + pulse), bs.y * (0.72 - pulse), bs.z * (1.22 + pulse));
            } else if (didIntentionalMove) {
              const hop = Math.abs(Math.sin(tPhase * 1.55));
              md.root.position.y = hop * 22;
              const stretch = 1 + (hop - 0.35) * 0.34;
              const widen = 1 / Math.sqrt(Math.max(0.5, stretch));
              md.root.scale.set(bs.x * widen, bs.y * stretch, bs.z * widen);
            } else {
              const br = Math.sin(tPhase) * 0.07;
              md.root.scale.set(bs.x * (1 - br * 0.6), bs.y * (1 + br), bs.z * (1 - br * 0.6));
            }
          } else if (m.castWindup > 0) {
            const wPulse = Math.sin(state.elapsedSec * 18) * 0.05;
            md.root.position.y = (m.type === 'void_dragon' ? 14 : 4) + Math.abs(wPulse) * 45;
            md.root.rotation.x = -0.18 + wPulse;
            md.root.scale.set(bs.x * (1 + wPulse * 0.7), bs.y * (1 + wPulse * 0.9), bs.z * (1 + wPulse * 0.7));
          }

          if (md.atkSwing > 0) {
            md.atkSwing = Math.max(0, md.atkSwing - dt);
            const k = 1 - md.atkSwing / 0.44;
            if (k < 0.32) {
              const w = k / 0.32;
              md.root.position.z = -w * 10;
              md.root.rotation.x = -w * 0.24;
              if (m.type === 'slime') md.root.scale.set(bs.x * 1.22, bs.y * 0.74, bs.z * 1.22);
              if (md.rightArm) md.rightArm.rotation.x += w * 0.75;
            } else {
              const s = Math.sin(((k - 0.32) / 0.68) * Math.PI);
              md.root.position.z = s * (m.type === 'void_dragon' ? 28 : 19);
              md.root.position.y += s * (m.type === 'slime' ? 18 : (m.type === 'void_dragon' ? 16 : 6));
              md.root.rotation.x = s * 0.32;
              if (m.type === 'slime') md.root.scale.set(bs.x * (1 - s * 0.16), bs.y * (1 + s * 0.28), bs.z * (1 + s * 0.22));
              if (md.rightArm) md.rightArm.rotation.x -= s * 1.85;
              if (md.spine) md.spine.rotation.x += s * 0.36;
            }
          }
        }
      }
      if (m.auraMesh) {
        m.auraMesh.position.set(m.x, 1.4, m.y);
        m.auraMesh.rotation.z += dt * 1.4;
      }
      m.hpBg.position.set(m.x, m.size * 0.96, m.y);
      const ratio = Math.max(0, m.hp / m.maxHp);
      m.hpFill.scale.x = Math.max(0.001, ratio);
      m.hpFill.position.set(m.x - (1 - ratio) * (m.hpBarW / 2), m.size * 0.96, m.y + 0.5);
    }
  }

  function updateProjectilesAndEffects(dt) {
    const p = state.player;
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const pr = state.projectiles[i];
      pr.rem -= dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      if (pr.vfxObj) {
        pr.vfxObj.mesh.position.x = pr.x;
        pr.vfxObj.mesh.position.z = pr.y;
      }
      let remove = pr.rem <= 0 || isBlocked(pr.x, pr.y);
      if (!remove) {
        for (const m of state.monsters) {
          if (!m.alive || pr.hitIds.has(m.id)) continue;
          if (Math.hypot(m.x - pr.x, m.y - pr.y) <= (pr.radius || pr.sk.radius || 46) + m.size * 0.22) {
            pr.hitIds.add(m.id);
            damageMonster(m, pr.sk, pr.vx, pr.vy);
            if (pr.hitIds.size >= pr.pierce) { remove = true; break; }
          }
        }
      }
      if (remove) {
        if (pr.vfxObj && pr.vfxObj.fx) pr.vfxObj.fx.dispose();
        state.projectiles.splice(i, 1);
      }
    }

    for (let i = state.stagedSkills.length - 1; i >= 0; i--) {
      const ss = state.stagedSkills[i];
      ss.elapsed += dt;
      while (ss.idx < ss.times.length && ss.elapsed >= ss.times[ss.idx]) {
        const w = ss.weights[ss.idx] || 0.25;
        const stageSk = Object.assign({}, ss.sk, { mult: (ss.sk.mult || 1.0) * w });
        applyAreaDamage(ss.x, ss.y, ss.radius, stageSk, ss.dirX, ss.dirY);
        const isFinal = ss.idx === ss.times.length - 1;
        const stageRatio = (ss.idx + 1) / Math.max(1, ss.times.length);
        if (W.SFX) {
          if (isFinal && W.SFX.heavy) W.SFX.heavy();
          else if (W.SFX.slash) W.SFX.slash();
        }
        triggerShake(isFinal ? 0.34 : (0.10 + stageRatio * 0.10), isFinal ? 13 : Math.round(4 + stageRatio * 5));
        spawnSpellFlash(ss.x, ss.y, ss.sk.flash, isFinal ? 4.8 : (2.2 + stageRatio * 1.4), isFinal ? 0.52 : 0.24);
        ss.idx++;
      }
      if (ss.idx >= ss.times.length) {
        state.stagedSkills.splice(i, 1);
      }
    }

    for (let i = state.groundEffects.length - 1; i >= 0; i--) {
      const ge = state.groundEffects[i];
      ge.rem -= dt;
      if (ge.followCaster) { ge.x = p.x; ge.y = p.y; }
      if (ge.pull) {
        for (const m of state.monsters) {
          if (!m.alive) continue;
          const d = Math.hypot(ge.x - m.x, ge.y - m.y);
          if (d > 14 && d <= ge.sk.radius + 36) {
            const nx = m.x + ((ge.x - m.x) / d) * 115 * dt;
            const ny = m.y + ((ge.y - m.y) / d) * 115 * dt;
            if (!isBlocked(nx, ny)) { m.x = nx; m.y = ny; }
          }
        }
      }
      ge.tickCd -= dt;
      if (ge.tickCd <= 0) {
        ge.tickCd = ge.tickInt;
        applyAreaDamage(ge.x, ge.y, ge.radius || ge.sk.effectiveRadius || ge.sk.radius, ge.sk, 0, 0);
      }
      if (ge.rem <= 0) {
        if (ge.vfxObj && ge.vfxObj.fx) ge.vfxObj.fx.dispose();
        state.groundEffects.splice(i, 1);
      }
    }
  }

  function updateVfxAndEnvironment(dt) {
    const p = state.player;
    const t = state.elapsedSec;

    // Flickering 3D Braziers (with off-screen PointLight culling so unseen lights don't waste PBR shading)
    const cxL = state.camX, cyL = state.camY;
    for (const ap of state.animatedProps) {
      if (ap.type === 'brazier') {
        const near = (ap.x === undefined) || (Math.abs(ap.x - cxL) < 820 && Math.abs(ap.z - cyL) < 680);
        if (ap.light) ap.light.visible = near;
        if (!near) continue;
        ap.flame.rotation.y += dt * 3.5;
        const flick = 0.85 + Math.sin(t * 11 + ap.phase) * 0.12 + Math.sin(t * 23 + ap.phase) * 0.08;
        ap.flame.scale.set(1, flick * 1.15, 1);
        if (ap.light) ap.light.intensity = ap.baseInt * flick;
        if (ap.halo) ap.halo.material.opacity = 0.22 + flick * 0.14;
      } else if (ap.type === 'water' && ap.mesh) {
        ap.mesh.position.y = ap.baseY + Math.sin(t * 2.2) * 0.45;
        ap.mesh.material.emissiveIntensity = 0.28 + Math.sin(t * 3.1) * 0.1;
      }
    }

    // Rotating 3D Portal Arcane Stargate & Job Shrine Crystal
    for (const im of state.interactMeshes) {
      if (im.spinMesh) {
        im.spinMesh.rotation.y += dt * 1.8;
      }
      if (im.portalFx) {
        const pf = im.portalFx;
        pf.vortexUniforms.uTime.value = t;
        pf.outerHalo.rotation.z += dt * 0.55;
        pf.innerRing.rotation.z -= dt * 1.15;
        pf.floorRing.rotation.z += dt * 0.4;
        pf.light.intensity = 2.0 + Math.sin(t * 4.2) * 0.45;
        for (const mt of pf.motes) {
          mt.angle += dt * mt.speed;
          const h = ((mt.heightOff + t * 24) % 92) + 16;
          mt.mesh.position.set(Math.cos(mt.angle) * mt.radius, h, Math.sin(mt.angle) * 14);
          mt.mesh.rotation.y += dt * 3.0;
        }
      }
    }

    // Floating Loot Crystals
    for (const l of state.loots) {
      l.box.rotation.y += dt * 2.4;
      l.box.position.y = 14 + Math.sin(t * 4 + l.x) * 4;
    }

    // Pooled Spell Impact PointLights (zero WebGL shader recompiles!)
    for (const fl of spellFlashPool) {
      if (fl.rem > 0) {
        fl.rem = Math.max(0, fl.rem - dt);
        fl.light.intensity = (fl.rem / fl.maxDur) * fl.baseInt;
      }
    }

    // 3D Weather Particles
    if (state.weather) {
      const attr = state.weather.pts.geometry.attributes.position;
      const arr = attr.array;
      const th = state.weather.theme;
      for (let i = 0; i < arr.length; i += 3) {
        if (th === 'frost') {
          arr[i] += Math.sin(t + i) * 14 * dt;
          arr[i + 1] -= 52 * dt;
          if (arr[i + 1] < 4) arr[i + 1] = 280;
        } else if (th === 'ashen') {
          arr[i] += Math.sin(t * 1.5 + i) * 16 * dt;
          arr[i + 1] += 36 * dt;
          if (arr[i + 1] > 280) arr[i + 1] = 8;
        } else {
          arr[i] += Math.sin(t * 0.8 + i) * 12 * dt;
          arr[i + 1] += Math.cos(t * 0.9 + i) * 8 * dt;
          if (arr[i + 1] < 12) arr[i + 1] = 220;
          if (arr[i + 1] > 260) arr[i + 1] = 20;
        }
      }
      attr.needsUpdate = true;
    }

    // Modular 3D Skill VFX Modules
    for (let i = state.vfxInstances.length - 1; i >= 0; i--) {
      const v = state.vfxInstances[i];
      v.fx.update(dt);
      if (v.followCaster) {
        v.mesh.position.x = p.x + v.ox;
        v.mesh.position.z = p.y + v.oy;
      }
      if (v.fx.finished) {
        v.fx.dispose();
        state.vfxInstances.splice(i, 1);
      }
    }

    // 3D Shader VFX (超時空流星箭)
    for (let i = state.shaderFxList.length - 1; i >= 0; i--) {
      const item = state.shaderFxList[i];
      item.fx.update(dt);
      if (item.ring) item.ring.rotation.z += dt * 0.8;
      if (item.wavesLeft > 0 && item.fx.elapsed >= item.nextWave) {
        item.wavesLeft--;
        item.nextWave += 0.34;
        applyAreaDamage(item.x, item.y, item.radius, item.sk, 0, 0);
        spawnSpellFlash(item.x + (Math.random() - 0.5) * item.radius, item.y + (Math.random() - 0.5) * item.radius, 0xFF7B14, 3.2, 0.22);
        W.SFX.heavy();
        triggerShake(0.12, 5);
      }
      if (item.fx.finished) {
        item.fx.dispose();
        if (item.ring) { worldGroup.remove(item.ring); item.ring.geometry.dispose(); item.ring.material.dispose(); }
        state.shaderFxList.splice(i, 1);
      }
    }

    // Floating Damage Numbers
    for (let i = state.floatTexts.length - 1; i >= 0; i--) {
      const ft = state.floatTexts[i];
      ft.rem -= dt;
      ft.mesh.position.y += ft.vy * dt;
      ft.mesh.material.opacity = Math.min(1, ft.rem * 2);
      if (ft.rem <= 0) {
        disposeFloatTextEntry(ft);
        state.floatTexts.splice(i, 1);
      }
    }
  }

  function updateCamera(dt) {
    const p = state.player;
    const mapDef = W.MAPS[state.mapId];
    const targetX = p.x + state.camOffsetX;
    const targetY = p.y + state.camOffsetY;

    state.camX += (targetX - state.camX) * Math.min(1, dt * 8);
    state.camY += (targetY - state.camY) * Math.min(1, dt * 8);

    const cx = Math.max(120, Math.min(mapDef.width - 120, state.camX));
    const cz = Math.max(120, Math.min(mapDef.height - 120, state.camY));

    let sx = 0, sz = 0;
    if (state.shakeTime > 0) {
      state.shakeTime = Math.max(0, state.shakeTime - dt);
      sx = (Math.random() - 0.5) * 2 * state.shakeMag;
      sz = (Math.random() - 0.5) * 2 * state.shakeMag;
    }

    const camH = 510 / state.zoom;
    const camBack = 500 / state.zoom;
    camera.position.set(cx + sx, camH, cz + camBack + sz);
    camera.lookAt(cx + sx, 16, cz + sz);

    // Mechanism 1: Spatial Grid Chunk Culling (skips off-screen instanced trees/rocks/buildings cleanly!)
    const chunks = window._acritoSpatialChunks;
    if (chunks && chunks.length) {
      for (let i = 0; i < chunks.length; i++) {
        const ch = chunks[i];
        ch.mesh.visible = (Math.abs(ch.cx - cx) < 1020 && Math.abs(ch.cz - cz) < 860);
      }
    }

    // Smooth Texel-Snapped Dynamic Shadow Frustum (follows player/NPCs/monsters at 60Hz with zero shadow-edge shimmer!)
    const shadowTexel = (460 * 2) / 512;
    const scx = Math.round(cx / shadowTexel) * shadowTexel;
    const scz = Math.round(cz / shadowTexel) * shadowTexel;
    sunLight.position.set(scx + 260, 560, scz + 220);
    sunLight.target.position.set(scx, 0, scz);
    sunLight.target.updateMatrixWorld();
  }

  /* ==================== TOP-RIGHT MINIMAP ==================== */
  function renderMinimap() {
    const mm = document.getElementById('minimapCanvas');
    if (!mm || !currentMapCanvas) return;
    const ctx = mm.getContext('2d');
    const mapDef = W.MAPS[state.mapId];
    const mw = mm.width, mh = mm.height;
    const sx = mw / mapDef.width;
    const sy = mh / mapDef.height;

    ctx.imageSmoothingEnabled = false;
    if (minimapBgCanvas) {
      ctx.drawImage(minimapBgCanvas, 0, 0, mw, mh);
    } else {
      ctx.drawImage(currentMapCanvas, 0, 0, mw, mh);
    }

    // Portals & Stations
    for (const im of state.interactMeshes) {
      ctx.fillStyle = im.data.kind === 'portal' ? '#57E2FF' : '#F0C446';
      ctx.fillRect(Math.round(im.data.x * sx) - 2, Math.round(im.data.y * sy) - 2, 5, 5);
    }

    // Monsters by Rarity
    for (const m of state.monsters) {
      if (!m.alive) continue;
      const mx = Math.round(m.x * sx), my = Math.round(m.y * sy);
      if (m.isBoss) {
        ctx.fillStyle = '#FF5A26';
        ctx.fillRect(mx - 3, my - 3, 7, 7);
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 1;
        ctx.strokeRect(mx - 3, my - 3, 7, 7);
      } else {
        ctx.fillStyle = m.rarity === 'rare' ? '#F0C446' : (m.rarity === 'magic' ? '#6699FF' : '#D9534F');
        ctx.fillRect(mx - 1, my - 1, 3, 3);
      }
    }

    for (const l of state.loots) {
      ctx.fillStyle = l.item.color;
      ctx.fillRect(Math.round(l.x * sx) - 1, Math.round(l.y * sy) - 1, 2, 2);
    }

    // Player Current Position
    const px = Math.round(state.player.x * sx);
    const py = Math.round(state.player.y * sy);
    ctx.fillStyle = '#14100C'; ctx.fillRect(px - 4, py - 4, 9, 9);
    ctx.fillStyle = '#5FD182'; ctx.fillRect(px - 3, py - 3, 7, 7);
    ctx.fillStyle = '#FFF';    ctx.fillRect(px - 1, py - 1, 3, 3);

    const coordEl = document.getElementById('minimapCoords');
    if (coordEl) coordEl.textContent = `${Math.round(state.player.x)}, ${Math.round(state.player.y)}`;
  }

  /* ==================== 3D RAYCAST INPUT HANDLERS ==================== */
  function screenToWorld(clientX, clientY) {
    const canvas = document.getElementById('gameCanvas');
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -(((clientY - rect.top) / rect.height) * 2 - 1)
    );
    raycaster.setFromCamera(ndc, camera);
    const hit = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(groundMathPlane, hit)) {
      return { x: hit.x, y: hit.z };
    }
    return { x: state.player.x, y: state.player.y };
  }

  function bindInputs() {
    const canvas = document.getElementById('gameCanvas');
    canvas.addEventListener('contextmenu', e => e.preventDefault());

    canvas.addEventListener('pointerdown', e => {
      if (!state.started || state.activeModal) return;
      W.SFX.init();
      const w = screenToWorld(e.clientX, e.clientY);
      state.mouseWorldX = w.x;
      state.mouseWorldY = w.y;
      if (e.pointerType !== 'touch') {
        state.mouseClientX = e.clientX;
        state.mouseClientY = e.clientY;
        state.hasMouseAim = true;
      }

      if (e.button === 2 || e.button === 1) {
        state.mouseDownPan = true;
        state.panLastX = e.clientX;
        state.panLastY = e.clientY;
        return;
      }

      if (e.button === 0) {
        for (const im of state.interactMeshes) {
          if (Math.hypot(im.data.x - w.x, im.data.y - w.y) < 62) {
            state.player.pendingInteract = im.data;
            state.player.moveTarget = { x: im.data.x, y: im.data.y };
            showMoveRing(im.data.x, im.data.y);
            return;
          }
        }
        for (const loot of state.loots) {
          if (Math.hypot(loot.x - w.x, loot.y - w.y) < 52) {
            state.player.pendingLootId = loot.id;
            state.player.moveTarget = { x: loot.x, y: loot.y };
            showMoveRing(loot.x, loot.y);
            return;
          }
        }
        const clickedMob = findNearestMonster(w.x, w.y, 66);
        if (clickedMob) {
          state.player.targetMonsterId = clickedMob.id;
          updateTargetBar(clickedMob);
          const sk0 = getClassSkills()[0];
          if (Math.hypot(clickedMob.x - state.player.x, clickedMob.y - state.player.y) <= sk0.range + 35) {
            castSkill(0, clickedMob.x, clickedMob.y);
            return;
          }
        }
        state.mouseDownLeft = true;
        state.player.pendingInteract = null;
        state.player.pendingLootId = null;
        state.player.moveTarget = { x: w.x, y: w.y };
        showMoveRing(w.x, w.y);
      }
    });

    window.addEventListener('pointermove', e => {
      if (!state.started) return;
      if (state.mouseDownPan) {
        const dx = (e.clientX - state.panLastX) * 1.15 / state.zoom;
        const dy = (e.clientY - state.panLastY) * 1.35 / state.zoom;
        state.panLastX = e.clientX;
        state.panLastY = e.clientY;
        state.camOffsetX = Math.max(-760, Math.min(760, state.camOffsetX - dx));
        state.camOffsetY = Math.max(-620, Math.min(620, state.camOffsetY - dy));
        return;
      }
      const w = screenToWorld(e.clientX, e.clientY);
      state.mouseWorldX = w.x;
      state.mouseWorldY = w.y;
      if (e.pointerType !== 'touch') {
        state.mouseClientX = e.clientX;
        state.mouseClientY = e.clientY;
        state.hasMouseAim = true;
      }
      if (state.mouseDownLeft) {
        state.player.moveTarget = { x: w.x, y: w.y };
        showMoveRing(w.x, w.y);
      }
    });

    window.addEventListener('pointerup', () => {
      state.mouseDownLeft = false;
      state.mouseDownPan = false;
    });

    canvas.addEventListener('wheel', e => {
      if (!state.started || state.activeModal) return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      state.zoom = Math.max(0.72, Math.min(1.45, Math.round((state.zoom + delta) * 100) / 100));
    }, { passive: false });

    const mm = document.getElementById('minimapCanvas');
    mm.addEventListener('pointerdown', e => {
      if (!state.started || state.activeModal) return;
      const rect = mm.getBoundingClientRect();
      const mapDef = W.MAPS[state.mapId];
      const wx = ((e.clientX - rect.left) / rect.width) * mapDef.width;
      const wy = ((e.clientY - rect.top) / rect.height) * mapDef.height;
      state.player.moveTarget = { x: wx, y: wy };
      showMoveRing(wx, wy);
    });

    window.addEventListener('keydown', e => {
      if (!state.started) return;
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
      state.keys[e.code] = true;
      if (e.code === 'Digit1') castSkill(0);
      if (e.code === 'Digit2') castSkill(1);
      if (e.code === 'Digit3') castSkill(2);
      if (e.code === 'Digit4') castSkill(3);
      if (e.code === 'KeyQ') castTarotSkill(0);
      if (e.code === 'KeyW') castTarotSkill(1);
      if (e.code === 'KeyE') castTarotSkill(2);
      if (e.code === 'KeyR') castTarotSkill(3);
      if (e.code === 'KeyD') useFlask('hp');
      if (e.code === 'KeyF') useFlask('mp');
      if (e.code === 'Space') { state.camOffsetX = 0; state.camOffsetY = 0; }
      if (e.code === 'KeyI') toggleModal('equip');
      if (e.code === 'KeyC') toggleModal('craft');
      if (e.code === 'KeyM') toggleModal('map');
      if (e.code === 'KeyP') toggleModal('char');
      if (e.code === 'KeyK') toggleModal('talents');
      if (e.code === 'KeyU') toggleModal('tarot');
      if (e.code === 'Escape') closeModal();
    });

    window.addEventListener('keyup', e => { state.keys[e.code] = false; });
    const fHp = document.getElementById('flaskHpBtn');
    const fMp = document.getElementById('flaskMpBtn');
    if (fHp) fHp.addEventListener('click', () => useFlask('hp'));
    if (fMp) fMp.addEventListener('click', () => useFlask('mp'));
  }

  function showMoveRing(x, y) {
    moveRingMesh.position.set(x, 1.6, y);
    moveRingMesh.visible = true;
  }

  /* ==================== HUD & SKILL BAR ==================== */
  const _skillIconImgCache = {};
  function drawSkillIcon(c, sk) {
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 48, 48);
    const bundleUri = (window.SKILL_ICONS_BUNDLE && sk && sk.id && window.SKILL_ICONS_BUNDLE[sk.id]) || null;
    if (bundleUri) {
      ctx.imageSmoothingEnabled = true;
      let img = _skillIconImgCache[sk.id];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, 0, 0, 48, 48);
        return;
      }
      if (!img) {
        img = new Image();
        _skillIconImgCache[sk.id] = img;
        img.src = bundleUri;
      }
      img.addEventListener('load', () => {
        ctx.clearRect(0, 0, 48, 48);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(img, 0, 0, 48, 48);
      });
      return;
    }
    ctx.imageSmoothingEnabled = false;
    if (sk.uri) {
      const img = new Image();
      img.onload = () => {
        const f = sk.frames || 4, mid = Math.min(f - 1, Math.floor(f / 2));
        const fw = img.width / f, fh = img.height;
        const sc = Math.min(44 / fw, 44 / fh);
        ctx.clearRect(0, 0, 48, 48);
        ctx.drawImage(img, mid * fw, 0, fw, fh, (48 - fw * sc) / 2, (48 - fh * sc) / 2, fw * sc, fh * sc);
      };
      img.src = sk.uri;
    } else {
      // Crisp pixel-styled galaxy rift + flaming meteor arrow icon
      const g = ctx.createRadialGradient(20, 14, 2, 20, 14, 18);
      g.addColorStop(0, '#9CF7FF');
      g.addColorStop(0.45, '#D946EF');
      g.addColorStop(1, 'rgba(27,61,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(20, 14, 17, 9, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FF7B14'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(14, 14); ctx.lineTo(38, 38); ctx.stroke();
      ctx.strokeStyle = '#FFF2A6'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(16, 16); ctx.lineTo(39, 39); ctx.stroke();
      ctx.fillStyle = '#FFE866';
      ctx.beginPath(); ctx.moveTo(41, 41); ctx.lineTo(31, 38); ctx.lineTo(38, 31); ctx.closePath(); ctx.fill();
    }
  }

  function buildSkillBar() {
    const bar = document.getElementById('skillBar');
    bar.innerHTML = '';
    const skills = getClassSkills();
    skills.forEach((sk, idx) => {
      const btn = document.createElement('button');
      btn.className = 'skill-slot';
      btn.dataset.slot = idx;
      btn.title = `${sk.name} (MP ${sk.mp} / CD ${sk.cd}s)`;
      btn.innerHTML = `
        <canvas class="skill-icon-canvas" width="48" height="48"></canvas>
        <span class="skill-key-badge">${idx + 1}</span>
        ${sk.mp > 0 ? `<span class="skill-mp-badge">${sk.mp}</span>` : ''}
        <div class="skill-cd-sweep"></div>
        <div class="skill-cd-text"></div>
      `;
      btn.addEventListener('click', () => castSkill(idx));
      btn.addEventListener('mouseenter', () => {
        if (!aimPreview || W.MAPS[state.mapId].isTown) return;
        const curSk = getClassSkills()[idx];
        if (!curSk) return;
        const rad = curSk.effectiveRadius || curSk.radius || 80;
        const p = state.player;
        const tx = (curSk.targeting && curSk.targeting.includes('self')) ? p.x : p.x + p.facing * Math.min(130, curSk.vars.range * 0.6);
        aimPreview.show(tx, p.y, rad, curSk.flash || 0xF0C446);
      });
      btn.addEventListener('mouseleave', () => { if (aimPreview) aimPreview.hide(); });
      bar.appendChild(btn);

      const c = btn.querySelector('canvas');
      drawSkillIcon(c, sk);
    });

    buildTarotQwerBar();
  }

  function buildTarotQwerBar() {
    state._tarotResCache = null;
    const host = document.getElementById('tarotQwerBar');
    if (!host || !window.AcritoTarot) return;
    const tState = window.AcritoTarot.ensureTarotState(state.player);
    const tRes = window.AcritoTarot.evaluateResonance(tState);
    const backArt = (window.ACRITO_TAROT_ART && window.ACRITO_TAROT_ART.back) || '';
    host.innerHTML = '';
    tRes.qwerSlots.forEach((qs) => {
      const btn = document.createElement('button');
      btn.className = 'tarot-qwer-slot ' + (qs.active ? 'active' : 'locked');
      btn.dataset.qwer = qs.idx;
      if (qs.active && qs.series) btn.style.borderColor = qs.series.color;
      btn.title = qs.active
        ? `[${qs.key}] ${qs.skill.name}（${qs.series.name} ${qs.totalStars}★）\n${qs.skill.desc}`
        : (qs.key === 'R' ? '[R] 激活 2 排以上套裝或任一排達 3 階解鎖' : `[${qs.key}] 塔羅第 ${qs.idx + 1} 排湊齊 4 張同系列解鎖`);
      const leadId = (qs.active && qs.skill && qs.skill.leadCardId) || '';
      if (leadId && window.ensureTarotArtLoaded && !(window.ACRITO_TAROT_ART && window.ACRITO_TAROT_ART[leadId])) {
        window.ensureTarotArtLoaded([leadId]);
      }
      const artUri = (leadId && window.ACRITO_TAROT_ART && window.ACRITO_TAROT_ART[leadId]) || backArt;
      btn.innerHTML = `
        <img class="tarot-slot-art" src="${artUri}" ${leadId ? `data-tarot-art="${leadId}"` : ''} alt="${qs.key}"/>
        <span class="tarot-qwer-key">${qs.key}</span>
        ${qs.active ? `<span class="tarot-tier-tag">${qs.tier}階</span>` : '<span class="tarot-tier-tag locked">鎖</span>'}
        <div class="tarot-cd-sweep"></div>
        <span class="tarot-cd-text"></span>
      `;
      btn.addEventListener('click', () => castTarotSkill(qs.idx));
      host.appendChild(btn);
    });
  }

  function updateTalentBadge() {
    const b = document.getElementById('talentNavBadge');
    if (!b || !state.player) return;
    const rem = Math.max(0, Math.min(51, state.player.level) - (state.player.talents ? state.player.talents.size : 0));
    b.textContent = rem;
    b.style.display = rem > 0 ? 'inline-block' : 'none';
  }

  function updateHud() {
    updateTalentBadge();
    const p = state.player;
    const chDef = ASSETS.characters[p.classId];
    document.getElementById('hudName').textContent = p.name;
    document.getElementById('hudClass').textContent = chDef.name;
    document.getElementById('hudLv').textContent = `Lv.${p.level}`;
    document.getElementById('hudGold').textContent = `${p.gold} G`;

    const advBtn = document.getElementById('advanceHudBtn');
    if (advBtn) advBtn.classList.toggle('ready', canAdvanceJob());

    document.getElementById('expFill').style.width = Math.min(100, (p.exp / p.expNext) * 100).toFixed(1) + '%';
    document.getElementById('hpFill').style.width = Math.max(0, (p.hp / p.maxHp) * 100).toFixed(1) + '%';
    document.getElementById('hpText').textContent = p.shield > 0
      ? `${Math.ceil(p.hp)} (+${Math.ceil(p.shield)}) / ${p.maxHp}`
      : `${Math.ceil(p.hp)} / ${p.maxHp}`;
    document.getElementById('esFill').style.width = p.shield > 0 ? Math.min(100, (p.shield / p.maxHp) * 100).toFixed(1) + '%' : '0%';
    document.getElementById('mpFill').style.width = Math.max(0, (p.mp / p.maxMp) * 100).toFixed(1) + '%';
    document.getElementById('mpText').textContent = `${Math.floor(p.mp)} / ${p.maxMp}`;

    const skills = getClassSkills();
    document.querySelectorAll('.skill-slot[data-slot]').forEach((el, i) => {
      const rem = p.skillCds[i] || 0;
      const max = p.skillMaxCds[i] || 1;
      const sw = el.querySelector('.skill-cd-sweep');
      const tx = el.querySelector('.skill-cd-text');
      if (sw) sw.style.height = rem > 0.01 ? Math.min(100, (rem / max) * 100).toFixed(1) + '%' : '0%';
      if (tx) tx.textContent = rem > 0.01 ? rem.toFixed(1) : '';
      el.classList.toggle('no-mp', p.mp < (skills[i] ? skills[i].mp : 0));
    });
    document.querySelectorAll('.tarot-qwer-slot').forEach((el) => {
      const qi = parseInt(el.dataset.qwer, 10);
      const rem = (p.tarotCds && p.tarotCds[qi]) || 0;
      const max = (p.tarotMaxCds && p.tarotMaxCds[qi]) || 12;
      const sw = el.querySelector('.tarot-cd-sweep');
      const tx = el.querySelector('.tarot-cd-text');
      if (sw) sw.style.height = rem > 0.01 ? Math.min(100, (rem / max) * 100).toFixed(1) + '%' : '0%';
      if (tx) tx.textContent = rem > 0.01 ? rem.toFixed(1) : '';
    });
    const mobTarotBtn = document.getElementById('mobTarotBtn');
    if (mobTarotBtn && window.AcritoTarot) {
      const tRes = state._tarotResCache || (state._tarotResCache = window.AcritoTarot.evaluateResonance(window.AcritoTarot.ensureTarotState(p)));
      const activeList = tRes.qwerSlots.filter(s => s.active);
      const readyList = activeList.filter(s => ((p.tarotCds && p.tarotCds[s.idx]) || 0) <= 0);
      const bestSlot = readyList[0] || activeList[0] || null;
      const bestCd = bestSlot ? ((p.tarotCds && p.tarotCds[bestSlot.idx]) || 0) : 0;
      mobTarotBtn.classList.toggle('ready', !!bestSlot && bestCd <= 0);
      mobTarotBtn.classList.toggle('locked', !bestSlot);
      const cdSp = mobTarotBtn.querySelector('.mob-sk-cd');
      if (cdSp) cdSp.textContent = bestCd > 0 ? bestCd.toFixed(1) : (bestSlot ? `${bestSlot.key}・${bestSlot.tier}階` : '神韻');
    }

    const s = Math.floor(state.elapsedSec);
    document.getElementById('sessionTimer').textContent =
      `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

    const mapDef = W.MAPS[state.mapId];
    const aliveMobs = state.monsters.filter(m => m.alive).length;
    document.getElementById('parchmentStatus').textContent = mapDef.isTown
      ? `${mapDef.name}｜行囊 ${p.bag.length}/${EQ.BAG_CAPACITY}`
      : `${mapDef.name}｜剩餘怪物 ${aliveMobs}｜行囊 ${p.bag.length}/${EQ.BAG_CAPACITY}`;

    if (p.targetMonsterId) {
      const tm = state.monsters.find(m => m.alive && m.id === p.targetMonsterId);
      if (!tm) p.targetMonsterId = null;
      updateTargetBar(tm || null);
    } else {
      updateTargetBar(null);
    }
    updateGrandBossBar();
  }

  function syncMobileSkillPad() {
    const pad = document.getElementById('mobileActionPad');
    if (!pad || !state.started) return;
    const skills = getClassSkills();
    const p = state.player;
    pad.querySelectorAll('.mob-sk-btn').forEach(btn => {
      const idx = parseInt(btn.dataset.sk, 10);
      const sk = skills[idx];
      if (!sk) return;
      const cvs = btn.querySelector('canvas');
      if (cvs && cvs.dataset.drawnKey !== (p.classId + '_' + sk.id)) {
        cvs.dataset.drawnKey = p.classId + '_' + sk.id;
        drawSkillIcon(cvs, sk);
      }
      const cdEl = btn.querySelector('.mob-sk-cd');
      const rem = p.skillCds[idx] || 0;
      if (cdEl) {
        if (rem > 0.05) { cdEl.style.display = 'flex'; cdEl.textContent = rem.toFixed(1); }
        else { cdEl.style.display = 'none'; }
      }
      btn.classList.toggle('no-mp', p.mp < (sk.mp || 0));
    });
  }

  function updateZoneHud() {
    const mapDef = W.MAPS[state.mapId];
    document.getElementById('mapPillTop').textContent = `${mapDef.name}・${mapDef.subtitle}`;
    document.getElementById('zoneActionPill').textContent = mapDef.isTown ? '進入副本' : '返回主城';
  }

  let _grandBossShown = false;
  function updateGrandBossBar() {
    const wrap = document.getElementById('grandBossBarWrap');
    if (!wrap) return;
    const mapDef = W.MAPS[state.mapId];
    const boss = (mapDef && mapDef.isBossArena) ? state.monsters.find(m => m.alive && m.isBoss) : null;
    if (!boss || state.player.hp <= 0) {
      if (_grandBossShown || wrap.classList.contains('visible')) {
        wrap.classList.remove('visible');
        _grandBossShown = false;
      }
      return;
    }
    _grandBossShown = true;
    wrap.classList.add('visible');
    const pct = Math.max(0, Math.min(100, (boss.hp / Math.max(1, boss.maxHp)) * 100));
    const fill = document.getElementById('grandBossFill');
    const nameEl = document.getElementById('grandBossName');
    const hpEl = document.getElementById('grandBossHpText');
    if (fill) fill.style.width = pct.toFixed(2) + '%';
    if (nameEl) nameEl.textContent = boss.name + (boss.isEndgameBoss ? '・終局古神' : '');
    if (hpEl) hpEl.textContent = `Lv.${boss.level}  ·  ${Math.ceil(boss.hp).toLocaleString()} / ${Math.ceil(boss.maxHp).toLocaleString()} (${pct.toFixed(1)}%)`;
  }

  let _targetBarShown = false;
  function updateTargetBar(mob) {
    const wrap = document.getElementById('targetBarWrap');
    if (!wrap) return;
    if (!mob || !mob.alive) {
      if (_targetBarShown || wrap.classList.contains('visible')) {
        wrap.classList.remove('visible');
        _targetBarShown = false;
      }
      return;
    }
    if (mob.isBoss && W.MAPS[state.mapId] && W.MAPS[state.mapId].isBossArena) {
      if (_targetBarShown || wrap.classList.contains('visible')) { wrap.classList.remove('visible'); _targetBarShown = false; }
      updateGrandBossBar();
      return;
    }
    _targetBarShown = true;
    wrap.classList.add('visible');
    document.getElementById('targetName').textContent = mob.name;
    document.getElementById('targetName').style.color = EQ.RARITY_CONFIG[mob.rarity].color;
    document.getElementById('targetLv').textContent = `Lv.${mob.level}`;
    document.getElementById('targetMods').textContent = mob.mods.length ? mob.mods.map(x => x.name).join('・') : '';
    document.getElementById('targetHpFill').style.width = Math.max(0, (mob.hp / mob.maxHp) * 100).toFixed(1) + '%';
  }

  /* ==================== PARCHMENT LOG ==================== */
  function addLog(cat, text, item) {
    const d = new Date();
    const ts = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
    state.logs.push({ cat, ts, text, item });
    if (state.logs.length > 90) state.logs.shift();
    renderLog();
  }

  function renderLog() {
    const box = document.getElementById('chatLog');
    const list = state.logFilter === 'all' ? state.logs : state.logs.filter(l => l.cat === state.logFilter);
    box.innerHTML = list.map(l => {
      const itemHtml = l.item ? `<span class="log-item-link ${l.item.rarity}" data-uid="${l.item.uid}">[${l.item.name}]</span>` : '';
      return `<div class="log-line"><span class="log-time">[${l.ts}]</span>${l.text}${itemHtml}</div>`;
    }).join('');
    box.scrollTop = box.scrollHeight;
  }

  function itemThumbStyle(item) {
    if (!item || !item.sheet || !ASSETS.equipSheets[item.sheet]) return '';
    return `background-image:url('${ASSETS.equipSheets[item.sheet]}');background-size:400% 400%;background-position:${(item.col / 3) * 100}% ${(item.row / 3) * 100}%;`;
  }

  /* ==================== MODALS (CHAR / EQUIP / CRAFT / SKILLS / MAP / ADVANCE) ==================== */
  let _modalCloseTimer = null;
  function toggleModal(type) { if (state.activeModal === type) closeModal(); else openModal(type); }
  function openModal(type) {
    if (type === 'merchant' && !W.MAPS[state.mapId].isTown) {
      showToast('請先返回暮光石城找寶石商人交易');
      return;
    }
    if (_modalCloseTimer) { clearTimeout(_modalCloseTimer); _modalCloseTimer = null; }
    _pickingSocket = null;
    const wasOpen = !!state.activeModal;
    state.activeModal = type;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.modal === type));
    const bd = document.getElementById('modalBackdrop');
    const mw = document.querySelector('.modal-window');
    if (mw) {
      mw.classList.toggle('wide', type === 'equip' || type === 'tarot' || type === 'craft');
      mw.classList.toggle('craft-ornate', type === 'craft');
      mw.classList.toggle('fullscreen-tree', type === 'talents');
      mw.classList.toggle('fullscreen-scroll', type === 'map');
      if (wasOpen) {
        mw.classList.remove('modal-pop-in');
        void mw.offsetWidth;
        mw.classList.add('modal-pop-in');
      } else {
        mw.classList.remove('modal-pop-in');
      }
    }
    if (bd) {
      bd.classList.remove('closing');
      bd.classList.add('open');
    }
    renderModalContent();
  }
  function closeModal() {
    hideCharStatTooltip();
    if (window.PoETalentTree) window.PoETalentTree.unmount();
    state.activeModal = null;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    const bd = document.getElementById('modalBackdrop');
    const mw = document.querySelector('.modal-window');
    if (!bd || !bd.classList.contains('open')) {
      if (mw) { mw.classList.remove('fullscreen-tree', 'fullscreen-scroll', 'craft-ornate', 'modal-pop-in'); }
      return;
    }
    bd.classList.add('closing');
    if (_modalCloseTimer) clearTimeout(_modalCloseTimer);
    _modalCloseTimer = setTimeout(() => {
      _modalCloseTimer = null;
      if (state.activeModal) return;
      bd.classList.remove('open', 'closing');
      if (mw) { mw.classList.remove('fullscreen-tree', 'fullscreen-scroll', 'craft-ornate', 'modal-pop-in'); }
    }, 175);
  }

  function renderModalContent() {
    const titleEl = document.getElementById('modalTitle');
    const bodyEl = document.getElementById('modalBody');
    const t = state.activeModal;
    if (t === 'equip') { titleEl.textContent = '裝備與行囊'; renderEquipModal(bodyEl); }
    else if (t === 'craft') { titleEl.textContent = '神聖鍛造台'; renderCraftModal(bodyEl); }
    else if (t === 'char') { titleEl.textContent = '角色屬性'; renderCharModal(bodyEl); }
    else if (t === 'tarot') {
      titleEl.textContent = '希臘塔羅神諭盤';
      if (window.AcritoTarot) {
        window.AcritoTarot.renderModal(bodyEl, state.player, {
          onChange: () => { recomputeStats(true); buildSkillBar(); updateHud(); saveGame(); },
          showToast,
          playSfx: (k) => { if (W.SFX && W.SFX[k]) W.SFX[k](); }
        });
      }
    }
    else if (t === 'skills') { titleEl.textContent = '職業技能與輔助寶石'; renderSkillsModal(bodyEl); }
    else if (t === 'talents') {
      titleEl.textContent = '神諭天賦星盤';
      if (window.PoETalentTree) {
        window.PoETalentTree.mount(bodyEl, {
          getMaxPoints: () => Math.min(51, state.player.level),
          allocatedSet: state.player.talents,
          onChange: () => { recomputeStats(true); updateHud(); updateTalentBadge(); },
          onToast: (msg) => showToast(msg),
          onClose: () => closeModal()
        });
      }
    }
    else if (t === 'merchant') { titleEl.textContent = '寶石商人・巴爾'; renderMerchantModal(bodyEl); }
    else if (t === 'map') { titleEl.textContent = '秘境傳送陣'; renderMapModal(bodyEl); }
    else if (t === 'advance') { titleEl.textContent = '轉職祭壇・職業二轉'; renderAdvanceModal(bodyEl); }
  }

  function renderAdvanceModal(bodyEl) {
    const p = state.player;
    const branches = JOB_BRANCHES[p.classId];
    const curMeta = CLASS_META[p.classId] || { tier: 1 };
    if (!branches) {
      const ch = ASSETS.characters[p.classId];
      const doneLbl = curMeta.tier >= 3 ? '三轉巔峰' : '二轉';
      bodyEl.innerHTML = `<div style="padding:18px;text-align:center;color:var(--text-light);font-size:13.5px;">目前已完成${doneLbl}：<strong style="color:#F0C446">${ch.name}</strong></div>`;
      return;
    }
    const reqLv = getAdvanceReqLevel(p.classId);
    const tierLbl = curMeta.tier === 2 ? '三轉' : '二轉';
    const unlocked = p.level >= reqLv;
    bodyEl.innerHTML = `
      <div style="margin-bottom:10px;font-size:12.5px;color:${unlocked ? '#F0C446' : 'var(--text-muted)'};">
        ${unlocked ? `已達成 Lv.${reqLv} 轉職條件，請選擇永久${tierLbl}分支：` : `目前等級 Lv.${p.level}，需達 Lv.${reqLv} 方可開啟職業${tierLbl}。`}
      </div>
      <div class="advance-grid">
        ${branches.map(cid => {
          const ch = ASSETS.characters[cid];
          const meta = CLASS_META[cid];
          const vfx = ASSETS.vfx[cid] || [];
          return `
            <div class="advance-card">
              <div class="class-preview-box"><canvas class="adv-canvas" data-cid="${cid}" width="96" height="90"></canvas></div>
              <div class="class-name">${ch.name}</div>
              <div style="font-size:11px;color:var(--text-muted);text-align:center;">${meta.summary}</div>
              <div class="class-skills-mini" style="width:100%">
                ${vfx.slice(0, 4).map(s => `<span>${s.name}</span>`).join('')}
              </div>
              <button class="btn-bronze" data-adv="${cid}" ${unlocked ? '' : 'disabled'}>轉職為 ${ch.name}</button>
            </div>
          `;
        }).join('')}
      </div>
    `;

    bodyEl.querySelectorAll('canvas.adv-canvas').forEach(c => {
      const cid = c.dataset.cid;
      const idleDef = ASSETS.characters[cid].anims.idle;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      const img = new Image();
      img.onload = () => {
        const fw = img.width / idleDef.frames, fh = img.height;
        const sc = Math.min(84 / fw, 82 / fh);
        ctx.drawImage(img, 0, 0, fw, fh, (96 - fw * sc) / 2, 86 - fh * sc, fw * sc, fh * sc);
      };
      img.src = idleDef.uri;
    });

    bodyEl.querySelectorAll('[data-adv]').forEach(btn => {
      btn.addEventListener('click', () => performJobAdvance(btn.dataset.adv));
    });
  }

  function findItemByUid(uid) {
    const p = state.player;
    for (const s of EQ.SLOTS) {
      if (p.equipped[s] && p.equipped[s].uid === uid) return { item: p.equipped[s], where: 'equipped', slot: s };
    }
    const idx = p.bag.findIndex(x => x.uid === uid);
    if (idx >= 0) return { item: p.bag[idx], where: 'bag', idx };
    return null;
  }

  function buildStatDiffHtml(newItem, curItem) {
    const ns = EQ.calculateTotalStats(newItem);
    const os = curItem ? EQ.calculateTotalStats(curItem) : {};
    const keys = Array.from(new Set([...Object.keys(ns), ...Object.keys(os)]));
    const diffs = [];
    for (const k of keys) {
      const d = Math.round(((ns[k] || 0) - (os[k] || 0)) * 10) / 10;
      if (d === 0) continue;
      diffs.push(`<span class="${d > 0 ? 'diff-up' : 'diff-dn'}">${statName(k)} ${d > 0 ? '+' + d : d}</span>`);
    }
    return diffs.length ? `<div class="diff-row">${diffs.join('')}</div>` : '';
  }

  function renderEquipModal(bodyEl) {
    const p = state.player;
    const st = p.stats || {};
    const ch = ASSETS.characters[p.classId] || { name: '' };
    if (!state.bagFilter) state.bagFilter = 'all';

    const rarityRank = { normal: 0, magic: 1, rare: 2, legendary: 3, mythic: 4 };
    const filteredBag = p.bag.filter(it => {
      if (state.bagFilter === 'rare') return (rarityRank[it.rarity] || 0) >= 2;
      if (state.bagFilter === 'legend') return (rarityRank[it.rarity] || 0) >= 3;
      return true;
    });

    const renderDollSlot = (slot, areaCls) => {
      const it = p.equipped[slot];
      const sel = it && state.selectedItemUid === it.uid ? 'selected' : '';
      const col = it ? it.color : 'rgba(180,148,96,0.28)';
      const glow = it ? `box-shadow:inset 0 0 16px ${col}33, 0 0 10px ${col}28;` : '';
      return `
        <div class="doll-slot ${areaCls} ${it ? 'occupied' : 'empty'} ${sel}" data-uid="${it ? it.uid : ''}" style="border-color:${col};${glow}" title="${it ? it.name : EQ.SLOT_LABELS[slot]}">
          <span class="doll-slot-tag">${EQ.SLOT_LABELS[slot]}</span>
          ${it ? `<span class="doll-slot-ilvl">i${it.itemLevel}</span>` : ''}
          ${it ? `<div class="doll-slot-icon" style="${itemThumbStyle(it)}"></div>` : `<div class="doll-slot-empty-mark">◇</div>`}
          <div class="doll-slot-name" style="color:${it ? it.color : '#6E6254'}">${it ? it.name : '空'}</div>
        </div>`;
    };

    const totalGridSlots = Math.max(EQ.BAG_CAPACITY, filteredBag.length);
    const bagCellsHtml = [];
    for (let i = 0; i < totalGridSlots; i++) {
      const it = filteredBag[i];
      if (it) {
        const sel = state.selectedItemUid === it.uid ? 'selected' : '';
        bagCellsHtml.push(`
          <div class="eq-bag-cell occupied ${sel}" data-uid="${it.uid}" style="border-color:${it.color};box-shadow:inset 0 0 12px ${it.color}30;" title="${it.name}">
            <div class="eq-bag-icon" style="${itemThumbStyle(it)}"></div>
            <span class="eq-bag-ilvl">${it.itemLevel}</span>
          </div>`);
      } else {
        bagCellsHtml.push(`<div class="eq-bag-cell empty"></div>`);
      }
    }

    const found = state.selectedItemUid ? findItemByUid(state.selectedItemUid) : null;
    let centerHtml = `
      <div class="eq-inspector-empty">
        <div class="eq-empty-crest">✦</div>
        <div style="font-size:13px;color:#C8B89A;font-weight:700;">尚未選取裝備</div>
      </div>`;
    if (found) {
      if (found.where === 'bag') {
        const curEquipped = p.equipped[found.item.slot];
        const diffHtml = buildStatDiffHtml(found.item, curEquipped);
        centerHtml = `
          <div class="eq-compare-stack">
            ${buildInspectorHtml(found.item, 'bag')}
            ${diffHtml}
            ${curEquipped ? `<div class="eq-cur-sublabel">已穿戴・${EQ.SLOT_LABELS[found.item.slot]}</div>${buildInspectorHtml(curEquipped, 'compare_cur')}` : ''}
          </div>`;
      } else {
        centerHtml = `<div class="eq-compare-stack">${buildInspectorHtml(found.item, 'equipped')}</div>`;
      }
    }

    bodyEl.innerHTML = `
      <div class="eq-redesign-shell">
        <div class="eq-pane eq-paperdoll-pane">
          <div class="eq-pane-head">
            <span class="eq-hero-title">${p.name} <small>Lv.${p.level} ${ch.name}</small></span>
          </div>
          <div class="eq-mini-stats">
            <span>攻 <b>${st.minDmg || 0}-${st.maxDmg || 0}</b></span>
            <span>甲 <b>${st.armor || 0}</b></span>
            <span>暴 <b>${st.critChance || 0}%</b></span>
            <span class="res-f">火 <b>${st.fireRes || 0}%</b></span>
            <span class="res-c">冰 <b>${st.coldRes || 0}%</b></span>
            <span class="res-l">雷 <b>${st.lightRes || 0}%</b></span>
          </div>
          <div class="eq-doll-stage">
            <div class="eq-doll-aura"></div>
            <div class="eq-doll-grid">
              ${renderDollSlot('helmet', 'area-helm')}
              ${renderDollSlot('weapon', 'area-weap')}
              ${renderDollSlot('armor', 'area-arm')}
              ${renderDollSlot('accessory', 'area-acc')}
              ${renderDollSlot('gloves', 'area-glv')}
              ${renderDollSlot('belt', 'area-belt')}
              ${renderDollSlot('boots', 'area-boot')}
            </div>
          </div>
        </div>

        <div class="eq-pane eq-inspector-pane" id="itemInspector">
          <div class="eq-pane-head">
            <span>裝備檢視</span>
            <span class="eq-gold-badge">◈ ${p.gold} G</span>
          </div>
          <div class="eq-inspector-scroll">${centerHtml}</div>
        </div>

        <div class="eq-pane eq-bag-pane">
          <div class="eq-pane-head">
            <span>行囊 <b>${p.bag.length}/${EQ.BAG_CAPACITY}</b></span>
            <button class="mini-btn danger" id="modalBulkSellBtn">清白藍</button>
          </div>
          <div class="eq-filter-bar">
            <button class="eq-filter-pill ${state.bagFilter === 'all' ? 'active' : ''}" data-bfilt="all">全部</button>
            <button class="eq-filter-pill ${state.bagFilter === 'rare' ? 'active' : ''}" data-bfilt="rare">稀有+</button>
            <button class="eq-filter-pill ${state.bagFilter === 'legend' ? 'active' : ''}" data-bfilt="legend">傳奇+</button>
          </div>
          <div class="eq-bag-grid-wrap">
            <div class="eq-bag-grid">${bagCellsHtml.join('')}</div>
          </div>
        </div>
      </div>
    `;

    bodyEl.querySelectorAll('.eq-bag-cell.occupied, .doll-slot.occupied').forEach(el => {
      el.addEventListener('click', () => {
        if (el.dataset.uid) { state.selectedItemUid = el.dataset.uid; renderModalContent(); }
      });
    });
    bodyEl.querySelectorAll('[data-bfilt]').forEach(btn => {
      btn.addEventListener('click', () => { state.bagFilter = btn.dataset.bfilt; renderModalContent(); });
    });
    const bs = bodyEl.querySelector('#modalBulkSellBtn');
    if (bs) bs.addEventListener('click', bulkSellLowRarity);
    bindInspectorButtons(bodyEl);
  }

  function buildInspectorHtml(item, where) {
    const baseLines = Object.entries(item.baseStats || {}).map(([k, v]) => `<div class="poe-base-line">${statName(k)} <b>+${v}</b></div>`).join('');
    const counts = EQ.getAffixCounts
      ? EQ.getAffixCounts(item)
      : {
          prefixes: (item.affixes || []).filter(a => a.type === 'prefix'),
          suffixes: (item.affixes || []).filter(a => a.type === 'suffix'),
          pCount: (item.affixes || []).filter(a => a.type === 'prefix').length,
          sCount: (item.affixes || []).filter(a => a.type === 'suffix').length,
          maxP: item.rarity === 'magic' ? 1 : (item.rarity === 'rare' ? 3 : 0),
          maxS: item.rarity === 'magic' ? 1 : (item.rarity === 'rare' ? 3 : 0)
        };
    const renderAffixRow = (a) => {
      const tCls = 'poe-tier-' + String(a.tier || 'T4').toLowerCase();
      const rangeStr = (a.min != null && a.max != null) ? `<span class="poe-affix-range">[${a.min}–${a.max}]</span>` : '';
      return `<div class="poe-affix-line">
        <span class="poe-tier-tag ${tCls}">${a.tier || 'T4'}</span>
        <span class="poe-affix-lbl">${a.label}</span>
        ${rangeStr}
        <b>+${a.val}${a.isPct ? '%' : ''}</b>
      </div>`;
    };
    const price = EQ.getSellPrice(item);
    const canCraft = item.rarity !== 'legendary' && item.rarity !== 'mythic';
    const showSlotBar = canCraft && (item.rarity === 'magic' || item.rarity === 'rare' || where === 'craft');

    let affixBlock = '';
    if ((item.affixes || []).length > 0 || (where === 'craft' && canCraft)) {
      const pRows = counts.prefixes.map(renderAffixRow).join('');
      const sRows = counts.suffixes.map(renderAffixRow).join('');
      const openP = (where === 'craft' && counts.maxP > counts.pCount)
        ? `<div class="poe-affix-open">＋ 空餘前綴槽位（尚可刻印 ${counts.maxP - counts.pCount} 條）</div>` : '';
      const openS = (where === 'craft' && counts.maxS > counts.sCount)
        ? `<div class="poe-affix-open">＋ 空餘後綴槽位（尚可刻印 ${counts.maxS - counts.sCount} 條）</div>` : '';
      affixBlock = `<div class="poe-sec-affix">
        ${showSlotBar ? `<div class="poe-affix-slot-bar">
          <span class="poe-slot-pill prefix">前綴 ${counts.pCount}/${counts.maxP}</span>
          <span class="poe-slot-pill suffix">後綴 ${counts.sCount}/${counts.maxS}</span>
        </div>` : ''}
        ${(pRows || openP) ? `<div class="poe-affix-group"><div class="poe-affix-group-hdr prefix">前綴詞綴</div>${pRows}${openP}</div>` : ''}
        ${(sRows || openS) ? `<div class="poe-affix-group"><div class="poe-affix-group-hdr suffix">後綴詞綴</div>${sRows}${openS}</div>` : ''}
        ${(!pRows && !sRows && !openP && !openS) ? '<div class="poe-no-affix">普通基底 · 尚未刻印詞綴（可用喚靈微塵或煉金秘核啟靈）</div>' : ''}
      </div>`;
    } else {
      affixBlock = '<div class="poe-no-affix">無附加詞綴</div>';
    }

    return `
      <div class="poe-item-card" style="border-color:${item.color};box-shadow:0 0 18px ${item.color}22;">
        <div class="poe-item-header" style="background:linear-gradient(180deg, ${item.color}28 0%, rgba(16,18,26,0.95) 100%);border-bottom:1px solid ${item.color}66;">
          <div class="poe-item-icon-box" style="border-color:${item.color};${itemThumbStyle(item)}"></div>
          <div class="poe-item-title-col">
            <div class="poe-item-name" style="color:${item.color}">${item.name}</div>
            <div class="poe-item-sub">${item.rarityLabel} ${item.slotLabel} · iLvl ${item.itemLevel}</div>
          </div>
        </div>
        <div class="poe-item-body">
          ${baseLines ? `<div class="poe-sec-base">${baseLines}</div>` : ''}
          ${affixBlock}
          ${item.uniqueEffect ? `<div class="poe-sec-unique">✦ ${item.uniqueEffect}</div>` : ''}
        </div>
        ${where !== 'compare_cur' && where !== 'craft' ? `
        <div class="poe-item-actions">
          ${where === 'bag' ? `<button class="mini-btn gold" data-act="equip" data-uid="${item.uid}">穿戴</button>` : ''}
          ${where === 'equipped' ? `<button class="mini-btn" data-act="unequip" data-uid="${item.uid}">卸下</button>` : ''}
          ${canCraft ? `<button class="mini-btn" data-act="toCraft" data-uid="${item.uid}">鍛造</button>` : ''}
          ${where === 'bag' ? `<button class="mini-btn danger" data-act="sell" data-uid="${item.uid}">出售 +${price}G</button>` : ''}
        </div>` : ''}
      </div>
    `;
  }

  function bindInspectorButtons(root) {
    root.querySelectorAll('[data-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        const found = findItemByUid(btn.dataset.uid);
        if (!found) return;
        const p = state.player;
        if (act === 'equip' && found.where === 'bag') {
          const prev = p.equipped[found.item.slot];
          p.bag.splice(found.idx, 1);
          if (prev) p.bag.push(prev);
          p.equipped[found.item.slot] = found.item;
          recomputeStats(true); W.SFX.forge();
        } else if (act === 'unequip' && found.where === 'equipped') {
          if (p.bag.length >= EQ.BAG_CAPACITY) { showToast('行囊已滿'); return; }
          p.bag.push(found.item); delete p.equipped[found.slot]; recomputeStats(true);
        } else if (act === 'sell' && found.where === 'bag') {
          const g = EQ.getSellPrice(found.item);
          p.bag.splice(found.idx, 1); p.gold += g; state.selectedItemUid = null;
          addLog('system', `出售【${found.item.name}】獲得 ${g} 金幣`);
        } else if (act === 'toCraft') {
          state.craftTargetUid = found.item.uid; openModal('craft'); return;
        }
        renderModalContent(); updateHud();
      });
    });
  }

  function bulkSellLowRarity() {
    const p = state.player;
    let soldCount = 0, totalGold = 0;
    const kept = [];
    for (const it of p.bag) {
      if (it.rarity === 'normal' || it.rarity === 'magic') { soldCount++; totalGold += EQ.getSellPrice(it); }
      else kept.push(it);
    }
    if (soldCount === 0) { showToast('行囊中無普通或魔法裝備'); return; }
    p.bag = kept; p.gold += totalGold; W.SFX.loot('rare');
    addLog('system', `批量出售 ${soldCount} 件白藍裝備，獲得 ${totalGold} 金幣`);
    showToast(`已售出 ${soldCount} 件 (+${totalGold} G)`);
    if (state.activeModal === 'equip') renderModalContent();
    updateHud();
  }

  function getCurrencyIconHtml(c) {
    const icons = window.UI_ICONS_BUNDLE || {};
    const iconUri = icons['orb_' + c.id] || '';
    if (iconUri) return `<img class="craft-orb-icon" src="${iconUri}" alt="${c.name}">`;
    if (c.id === 'annul') {
      return `<span class="craft-orb-svg" style="color:${c.color || '#FF7A9E'}"><svg viewBox="0 0 32 32" width="28" height="28" fill="none"><defs><radialGradient id="gAnn" cx="50%" cy="40%" r="55%"><stop offset="0%" stop-color="#FFD4E2"/><stop offset="55%" stop-color="#D9487B"/><stop offset="100%" stop-color="#4A0F28"/></radialGradient></defs><polygon points="16,3 25,13 16,29 7,13" fill="url(#gAnn)" stroke="#FFB3CA" stroke-width="1.4"/><path d="M11 11 L21 21 M21 11 L11 21" stroke="#FFF0F5" stroke-width="1.6" stroke-linecap="round"/></svg></span>`;
    }
    if (c.id === 'divine') {
      return `<span class="craft-orb-svg" style="color:${c.color || '#FFE88A'}"><svg viewBox="0 0 32 32" width="28" height="28" fill="none"><defs><radialGradient id="gDiv" cx="50%" cy="35%" r="60%"><stop offset="0%" stop-color="#FFFDF0"/><stop offset="55%" stop-color="#F2C85B"/><stop offset="100%" stop-color="#6B4710"/></radialGradient></defs><circle cx="16" cy="16" r="12" fill="url(#gDiv)" stroke="#FFF2B2" stroke-width="1.4"/><path d="M16 6 V24 M9 11 H23 M9 11 L6.5 17 H11.5 Z M23 11 L20.5 17 H25.5 Z M12 24 H20" stroke="#3B2506" stroke-width="1.5" stroke-linejoin="round"/></svg></span>`;
    }
    return `<span class="craft-orb-svg" style="color:${c.color || '#F0C446'}">✦</span>`;
  }

  function renderCraftModal(bodyEl) {
    const p = state.player;
    if (!state.craftFilter) state.craftFilter = 'all';
    if (!Array.isArray(state.craftLogs)) state.craftLogs = [];

    const allCraftables = [];
    for (const s of EQ.SLOTS) {
      const it = p.equipped[s];
      if (it && it.rarity !== 'legendary' && it.rarity !== 'mythic') allCraftables.push({ item: it, equipped: true });
    }
    for (const it of p.bag) {
      if (it.rarity !== 'legendary' && it.rarity !== 'mythic') allCraftables.push({ item: it, equipped: false });
    }
    const filtered = allCraftables.filter(c =>
      state.craftFilter === 'all' ? true : (state.craftFilter === 'equipped' ? c.equipped : !c.equipped)
    );
    if (!allCraftables.some(c => c.item.uid === state.craftTargetUid)) {
      state.craftTargetUid = filtered.length ? filtered[0].item.uid : (allCraftables.length ? allCraftables[0].item.uid : null);
    }
    const target = allCraftables.find(c => c.item.uid === state.craftTargetUid);

    const shelfHtml = filtered.length
      ? filtered.map(c => {
          const it = c.item;
          const isSel = it.uid === state.craftTargetUid;
          const cnts = EQ.getAffixCounts ? EQ.getAffixCounts(it) : { pCount: 0, sCount: 0 };
          return `<div class="craft-shelf-row ${isSel ? 'selected' : ''}" data-craft-uid="${it.uid}" style="--rcol:${it.color};">
            <div class="craft-shelf-thumb" style="border-color:${it.color};${itemThumbStyle(it)}">
              ${c.equipped ? '<span class="craft-eq-badge">裝</span>' : ''}
            </div>
            <div class="craft-shelf-meta">
              <div class="craft-shelf-name" style="color:${it.color}">${it.name}</div>
              <div class="craft-shelf-sub">${it.slotLabel} · iLvl ${it.itemLevel} · <span class="craft-ps-mini">前${cnts.pCount} 後${cnts.sCount}</span></div>
            </div>
          </div>`;
        }).join('')
      : '<div class="craft-empty-hint">此分類無可鍛造裝備（僅普通／魔法／稀有可鍛造）</div>';

    const groups = EQ.CURRENCY_GROUPS || [
      { id: 'basic', label: '基礎塑形', desc: '普通與魔法基底改造' },
      { id: 'rare', label: '稀有鍛造', desc: '稀有升階與詞綴重鑄' },
      { id: 'divine', label: '神聖刻印', desc: '終局精鍛與數值天衡' }
    ];
    const tierLabels = EQ.CURRENCY_TIER_LABELS || { common: '普通', uncommon: '精良', rare: '稀有', mythic: '神話' };

    const groupsHtml = groups.map(grp => {
      const list = EQ.CURRENCIES.filter(c => (c.group || 'basic') === grp.id);
      const chips = list.map(c => {
        const cnt = p.orbs[c.id] || 0;
        const chk = target && EQ.canApplyOrb ? EQ.canApplyOrb(target.item, c.id) : { ok: false, reason: '請先選擇裝備' };
        const usable = !!target && cnt > 0 && chk.ok;
        const cls = [
          'craft-orb-card',
          'tier-' + (c.tier || 'common'),
          usable ? 'compatible' : 'incompatible',
          cnt <= 0 ? 'empty' : ''
        ].join(' ');
        return `<button class="${cls}" data-orb="${c.id}" data-reason="${chk.ok ? c.desc : chk.reason}" ${!usable ? 'data-disabled="1"' : ''}>
          ${getCurrencyIconHtml(c)}
          <div class="craft-orb-text">
            <div class="craft-orb-name" style="color:${c.color || '#F5E6C8'}">${c.name}</div>
            <div class="craft-orb-meta"><span class="craft-orb-tier">${tierLabels[c.tier] || ''}</span><span class="craft-orb-cnt">×${cnt}</span></div>
          </div>
        </button>`;
      }).join('');
      return `<div class="craft-orb-group">
        <div class="craft-orb-group-hdr"><span>${grp.label}</span><small>${grp.desc}</small></div>
        <div class="craft-orb-grid">${chips}</div>
      </div>`;
    }).join('');

    const recentLogs = state.craftLogs.slice(0, 3);
    const logsHtml = recentLogs.length
      ? recentLogs.map(l => `<div class="craft-log-line ${l.ok ? 'ok' : 'warn'}"><span class="craft-log-tag">${l.orb}</span><span>${l.msg}</span></div>`).join('')
      : '<div class="craft-log-empty">選擇右側鍛造材料，立即為鐵砧上的裝備刻印詞綴。</div>';

    const shouldFlash = state.craftLastFlash && (Date.now() - state.craftLastFlash < 650);

    bodyEl.innerHTML = `
      <div class="craft-workbench">
        <div class="craft-col craft-col-shelf">
          <div class="craft-col-hdr">
            <span>鍛造裝備架</span>
            <span class="craft-col-count">${allCraftables.length} 件</span>
          </div>
          <div class="craft-filter-tabs">
            <button class="craft-ftab ${state.craftFilter === 'all' ? 'active' : ''}" data-cfilter="all">全部</button>
            <button class="craft-ftab ${state.craftFilter === 'equipped' ? 'active' : ''}" data-cfilter="equipped">已穿戴</button>
            <button class="craft-ftab ${state.craftFilter === 'bag' ? 'active' : ''}" data-cfilter="bag">行囊</button>
          </div>
          <div class="craft-shelf-list">${shelfHtml}</div>
        </div>

        <div class="craft-col craft-col-anvil">
          <div class="craft-anvil-banner">
            <span class="craft-anvil-rune">❖</span>
            <span class="craft-anvil-title">${target ? (target.equipped ? '已穿戴裝備 · 鐵砧就緒' : '行囊裝備 · 鐵砧就緒') : '神聖鍛造鐵砧'}</span>
            <span class="craft-anvil-rune">❖</span>
          </div>
          <div class="craft-anvil-stage ${shouldFlash ? 'forging-flash' : ''}" id="craftAnvilStage">
            ${target
              ? buildInspectorHtml(target.item, 'craft')
              : '<div class="craft-anvil-empty"><div class="craft-anvil-crest">⚒</div><div>尚未選取可鍛造裝備</div><small>請先拾取普通、魔法或稀有裝備</small></div>'}
          </div>
          <div class="craft-log-panel">
            <div class="craft-log-hdr">鍛造紀錄</div>
            <div class="craft-log-body">${logsHtml}</div>
          </div>
        </div>

        <div class="craft-col craft-col-vault">
          <div class="craft-col-hdr">
            <span>鍛造材料匣</span>
            <span class="craft-col-count">POE 詞綴規則</span>
          </div>
          <div class="craft-vault-scroll">${groupsHtml}</div>
          <div class="craft-orb-preview" id="craftOrbPreview">
            <div class="craft-preview-title">懸停材料查看效果與相容條件</div>
            <div class="craft-preview-desc">金色邊框代表可立即施用於當前裝備；灰暗代表條件不符或庫存不足。</div>
          </div>
        </div>
      </div>
    `;

    bodyEl.querySelectorAll('[data-cfilter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.craftFilter = btn.dataset.cfilter;
        renderModalContent();
      });
    });

    bodyEl.querySelectorAll('[data-craft-uid]').forEach(row => {
      row.addEventListener('click', () => {
        state.craftTargetUid = row.dataset.craftUid;
        state.craftLastFlash = 0;
        renderModalContent();
      });
    });

    const previewEl = bodyEl.querySelector('#craftOrbPreview');
    const updatePreview = (orbId) => {
      if (!previewEl) return;
      const c = EQ.getCurrency ? EQ.getCurrency(orbId) : EQ.CURRENCIES.find(x => x.id === orbId);
      if (!c) return;
      const cnt = p.orbs[c.id] || 0;
      const chk = target && EQ.canApplyOrb ? EQ.canApplyOrb(target.item, c.id) : { ok: false, reason: '未選擇裝備' };
      const statusHtml = cnt <= 0
        ? '<span class="craft-prev-bad">庫存不足（撃殺魔物與首領極低機率掉落）</span>'
        : (chk.ok
          ? '<span class="craft-prev-ok">✦ 可立即鍛造（點擊施用）</span>'
          : `<span class="craft-prev-bad">✕ ${chk.reason}</span>`);
      previewEl.innerHTML = `
        <div class="craft-preview-title" style="color:${c.color || '#FFE082'}">${c.name} <span class="craft-prev-tier">[${tierLabels[c.tier] || ''}]</span></div>
        <div class="craft-preview-desc">${c.desc}</div>
        <div class="craft-preview-status">${statusHtml}</div>
      `;
    };

    bodyEl.querySelectorAll('.craft-orb-card').forEach(btn => {
      const orbId = btn.dataset.orb;
      btn.addEventListener('mouseenter', () => updatePreview(orbId));
      btn.addEventListener('focus', () => updatePreview(orbId));
      btn.addEventListener('click', () => {
        const c = EQ.getCurrency ? EQ.getCurrency(orbId) : EQ.CURRENCIES.find(x => x.id === orbId);
        if (!target) { showToast('請先選擇一件可鍛造裝備'); return; }
        if ((p.orbs[orbId] || 0) <= 0) { showToast(`【${c ? c.name : orbId}】庫存不足`); updatePreview(orbId); return; }
        const res = EQ.applyOrb(target.item, orbId);
        if (res.ok) {
          p.orbs[orbId]--;
          state.craftLastFlash = Date.now();
          state.craftLogs.unshift({ orb: c ? c.name : orbId, msg: res.msg, ok: true });
          if (state.craftLogs.length > 8) state.craftLogs.length = 8;
          W.SFX.forge();
          recomputeStats(true);
          addLog('system', res.msg);
          showToast(res.msg);
          renderModalContent();
          updateHud();
        } else {
          state.craftLogs.unshift({ orb: c ? c.name : orbId, msg: res.msg, ok: false });
          if (state.craftLogs.length > 8) state.craftLogs.length = 8;
          showToast(res.msg);
          updatePreview(orbId);
        }
      });
    });
  }

  function getCharStatTooltipEl() {
    let tip = document.getElementById('charStatTooltip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'charStatTooltip';
      tip.className = 'char-stat-tooltip';
      document.body.appendChild(tip);
    }
    return tip;
  }

  function hideCharStatTooltip() {
    const tip = document.getElementById('charStatTooltip');
    if (tip) tip.classList.remove('show');
  }

  function renderCharModal(bodyEl) {
    const p = state.player;
    const s = p.stats;
    const ch = ASSETS.characters[p.classId];
    const evadePct = Math.min(42, (s.evasion || 0) / ((s.evasion || 0) + 180) * 100);
    const armorRedPct = ((s.armor || 0) / ((s.armor || 0) + 160)) * 100;
    const cdrPct = Math.round((s.cdr || 0) * 100);
    const lifeReg = (s.lifeRegen || 0).toFixed(1);
    const mpReg = (s.mpRegen || 0).toFixed(1);

    const rows = [
      { k: '角色名稱', v: p.name, tip: '目前旅人的稱號與冒險檔案名稱。', src: '創建角色時設定' },
      { k: '職業', v: ch.name, tip: '決定專屬 4 個職業技能、基礎三圍成長與武器專精方向。', src: `達 Lv.${ADVANCE_LEVEL} 可於主城【轉職祭壇】二轉` },
      { k: '等級', v: `Lv.${p.level} (${p.exp}/${p.expNext})`, tip: '每次升級提供：力量 +2、敏捷 +2、智慧 +2、最大生命 +18、最大魔力 +10、基礎傷害提升，並獲得 1 點天賦星盤點數（上限 51 點）。', src: '擊殺副本怪物與首領獲取經驗值' },
      { k: '最大生命 / 回血', v: `${p.maxHp} (${lifeReg}/秒)`, tip: `角色可承受的生命上限（歸零將重傷返回主城），目前每秒自然回復 ${lifeReg} 生命。`, src: '來源：角色等級、力量（每點 +2）、裝備、天賦星盤、塔羅' },
      { k: '最大魔力 / 回魔', v: `${p.maxMp} (${mpReg}/秒)`, tip: `施放職業技能消耗的能量池，目前每秒自然回復 ${mpReg} 魔力。`, src: '來源：角色等級、智慧（每點 +2 魔力 / +0.25 回魔）、裝備、天賦' },
      { k: '能量護盾', v: `${p.maxEs || 0}`, tip: '額外防護層，受擊時優先於生命值吸收傷害。', src: '來源：法系防具、天賦星盤（奧羅倫星域）' },
      { k: '力量（STR）', v: `${s.str}`, tip: `每點力量提供【最大生命 +2】與【物理增傷 +1.2%】。\n目前力量共提供：最大生命 +${s.str * 2}、物理增傷 +${(s.str * 1.2).toFixed(1)}%。`, src: '來源：升級、裝備詞綴、天賦星盤（凱爾戈斯）' },
      { k: '敏捷（DEX）', v: `${s.dex}`, tip: `每點敏捷提供【閃避值 +2】與【暴擊率 +0.25%】。\n目前敏捷共提供：閃避值 +${s.dex * 2}、暴擊率 +${(s.dex * 0.25).toFixed(1)}%。`, src: '來源：升級、裝備詞綴、天賦星盤（維絲拉）' },
      { k: '智慧（INT）', v: `${s.intel}`, tip: `每點智慧提供【最大魔力 +2】、【法術增傷 +1.6%】與【每秒回魔 +0.25】。\n目前智慧共提供：最大魔力 +${s.intel * 2}、法術增傷 +${(s.intel * 1.6).toFixed(1)}%、回魔 +${(s.intel * 0.25).toFixed(1)}/秒。`, src: '來源：升級、裝備詞綴、天賦星盤（奧羅倫）' },
      { k: '基礎傷害', v: `${s.minDmg} - ${s.maxDmg}`, tip: '所有普攻、職業技能與塔羅神韻的傷害計算基底，會再乘上物理／法術增傷與技能倍率。', src: '來源：武器攻擊力、角色等級、裝備與塔羅固定傷害' },
      { k: '物理增傷', v: `+${s.physPct}%`, tip: '按百分比放大所有物理斬擊、重擊與近戰技能傷害。', src: '來源：力量、武器與飾品詞綴、天賦星盤、塔羅共鳴祝福' },
      { k: '法術增傷', v: `+${s.spellPct}%`, tip: '按百分比放大所有元素、暗影法術以及塔羅神韻共鳴技能傷害。', src: '來源：智慧、法杖與裝備詞綴、天賦星盤、塔羅神韻' },
      { k: '混沌增傷', v: `+${s.chaosPct || 0}%`, tip: '額外放大所有【混沌】標籤技能傷害；混沌命中還會附加 4 秒「凋零」（混沌易傷 +12%、混沌抗性 -15%）。', src: '來源：武器／手套／飾品混沌詞綴、天賦星盤' },
      { k: '暴擊率', v: `${s.critChance}%`, tip: '攻擊與法術觸發暴擊（造成高額倍數傷害並顯示金紅 CRIT!）的機率，實戰上限為 88%。', src: '來源：敏捷、武器／飾品暴擊詞綴、天賦星盤、輔助寶石' },
      { k: '攻擊與施放速度', v: `+${s.atkSpdPct}%`, tip: '加快普攻與技能施放節奏，縮短出招硬直，提升單位時間總輸出（DPS）。', src: '來源：武器與手套詞綴、天賦星盤、快速攻擊／狂熱連擊寶石' },
      { k: '護甲值', v: `${s.armor}`, tip: `降低敵人攻擊造成的傷害，目前護甲預估提供約 ${armorRedPct.toFixed(1)}% 減傷緩衝。`, src: '來源：頭盔／胸甲／手套／靴子護甲值與百分比詞綴、天賦星盤' },
      { k: '閃避值', v: `${s.evasion}`, tip: `受擊時有機率完全免傷並觸發「閃避」。目前實戰閃避機率約 ${evadePct.toFixed(1)}%（上限 42%）。`, src: '來源：敏捷、輕甲／靴子詞綴、天賦星盤（維絲拉）' },
      { k: '火焰抗性', v: `${s.fireRes}%`, tip: '減免火焰屬性怪物、灰燼深淵首領與火球類攻擊的傷害，上限 75%。', src: '來源：防具／飾品抗性詞綴、天賦星盤、塔羅全抗加成' },
      { k: '冰霜抗性', v: `${s.coldRes}%`, tip: '減免冰霜屬性怪物、永凍雪脊首領與寒冰法術的傷害，上限 75%。', src: '來源：防具／飾品抗性詞綴、天賦星盤、塔羅全抗加成' },
      { k: '閃電抗性', v: `${s.lightRes}%`, tip: '減免閃電與秘能屬性敵人、雷擊首領技能的傷害，上限 75%。', src: '來源：防具／飾品抗性詞綴、天賦星盤、塔羅全抗加成' },
      { k: '混沌抗性', v: `${s.chaosRes || 0}%`, tip: '減免混沌魔導與終局混沌裂界主宰的混沌傷害（混沌傷會穿透 50% 能量護盾），上限 75%。', src: '來源：防具／飾品混沌抗性詞綴（全元素抗性提供 50% 折算）' },
      { k: '技能冷卻縮短', v: `${cdrPct}%`, tip: '縮短職業技能與塔羅技能的冷卻時間，讓核心大招更頻繁施放（上限 60%）。', src: '來源：天賦星盤、迅捷冷卻／時空回響寶石、傳奇裝備、塔羅' },
      { k: '移動速度', v: `${s.moveSpd}`, tip: '決定角色跑圖與戰鬥走位速度，更容易避開首領地面紅圈預警技能。', src: '來源：靴子移速詞綴、天賦星盤、塔羅加成' },
      { k: '物品稀有度加成', v: `+${s.itemRarityPct}%`, tip: '提高擊殺怪物與首領時掉落魔法（藍）、稀有（金）與傳奇（橙）高品質裝備的機率。', src: '來源：飾品／頭盔稀有度詞綴、天賦星盤（星海詭步）、神話飾品' },
      { k: '技能範圍加成', v: `+${s.skillAoePct || 0}%`, tip: '以面積平方根曲線提升範圍技能半徑：半徑縮放 = √(1 + 範圍% × 0.45)，最高 1.38×，避免特效過度覆蓋畫面。', src: '來源：天賦星盤、擴大範圍／覺醒廣域輔助寶石' }
    ];

    const advBar = JOB_BRANCHES[p.classId]
      ? `<div style="margin-top:10px;background:#18130E;border:1px solid var(--bronze-dark);border-radius:5px;padding:8px 10px;font-size:11.5px;color:#D8C9AD;">
           職業二轉（需 Lv.${ADVANCE_LEVEL}）：請前往暮光石城點擊【轉職祭壇】進行轉職。
         </div>` : '';

    bodyEl.innerHTML = `
      <div class="char-stat-hint">✦ 將滑鼠懸停（或點擊）任意能力項目，即可查看詳細影響與公式</div>
      <div class="stats-grid">
        ${rows.map((r, i) => `
          <div class="stat-row stat-hoverable" data-sidx="${i}">
            <span class="stat-label">${r.k} <i class="stat-q">?</i></span>
            <span class="stat-val">${r.v}</span>
          </div>
        `).join('')}
      </div>${advBar}`;

    const tipEl = getCharStatTooltipEl();
    const posTip = (ev) => {
      const pad = 14;
      const tw = tipEl.offsetWidth || 270;
      const th = tipEl.offsetHeight || 110;
      let x = (ev.clientX || 0) + 16;
      let y = (ev.clientY || 0) + 16;
      if (x + tw + pad > window.innerWidth) x = Math.max(pad, (ev.clientX || 0) - tw - 16);
      if (y + th + pad > window.innerHeight) y = Math.max(pad, (ev.clientY || 0) - th - 14);
      tipEl.style.left = x + 'px';
      tipEl.style.top = y + 'px';
    };
    const showTipFor = (idx, ev) => {
      const r = rows[idx];
      if (!r) return;
      tipEl.innerHTML = `
        <div class="cst-head">
          <span class="cst-title">${r.k}</span>
          <span class="cst-val">${r.v}</span>
        </div>
        <div class="cst-body">${r.tip.replace(/\n/g, '<br>')}</div>
        <div class="cst-src">${r.src}</div>`;
      tipEl.classList.add('show');
      posTip(ev);
    };

    bodyEl.querySelectorAll('.stat-hoverable').forEach((el) => {
      const idx = parseInt(el.dataset.sidx, 10);
      el.addEventListener('mouseenter', (ev) => showTipFor(idx, ev));
      el.addEventListener('mousemove', posTip);
      el.addEventListener('mouseleave', hideCharStatTooltip);
      el.addEventListener('click', (ev) => { ev.stopPropagation(); showTipFor(idx, ev); });
    });
  }

  function renderSkillsModal(bodyEl) {
    const p = state.player;
    const skills = getClassSkills();
    if (!state.skillsTab) state.skillsTab = 'skills';
    const bagCount = (p.gemBag || []).length;

    const renderTagPills = (tags) => (tags || []).map(t => `<span class="skill-tag-pill">${t}</span>`).join('');

    const tabsHtml = `
      <div class="skills-subtabs">
        <button class="skills-subtab-btn ${state.skillsTab === 'skills' ? 'active' : ''}" data-sktab="skills">技能與雙孔鑲嵌</button>
        <button class="skills-subtab-btn ${state.skillsTab === 'bag' ? 'active' : ''}" data-sktab="bag">寶石背包（${bagCount}）</button>
      </div>`;

    if (state.skillsTab === 'bag') {
      const groupedHtml = bagCount
        ? `<div class="gem-bag-grid">${p.gemBag.map((item) => {
            const gDef = SUPPORT_GEM_MAP[item.gemId];
            if (!gDef) return '';
            const reqText = (gDef.reqTags && gDef.reqTags.length) ? `限標籤：${gDef.reqTags.join(' / ')}` : '全技能通用';
            return `<div class="gem-card source-${gDef.source}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span style="font-size:13px;font-weight:700;color:${gDef.color};">◆ ${gDef.name}</span>
                <span class="gem-tag ${gDef.source}">${gDef.source === 'drop' ? '刷怪專屬' : '商人販售'}</span>
              </div>
              <div style="font-size:11px;color:#FFD98E;margin-top:2px;">${reqText}</div>
              <div style="font-size:11.5px;color:#E6D8C0;">類別：${gDef.cat}｜${gDef.desc}</div>
            </div>`;
          }).join('')}</div>`
        : `<div style="font-size:12.5px;color:var(--text-muted);padding:16px 6px;">寶石背包目前是空的。可到暮光石城找【寶石商人】購買輔助寶石，或在副本刷怪／首領取得專屬掉落寶石。</div>`;

      bodyEl.innerHTML = tabsHtml + `

        ${groupedHtml}`;
      bodyEl.querySelectorAll('[data-sktab]').forEach(btn => {
        btn.addEventListener('click', () => { state.skillsTab = btn.dataset.sktab; _pickingSocket = null; renderModalContent(); });
      });
      return;
    }

    const computeSkillDps = (sk) => {
      const st = p.stats || {};
      const tb = p.talentBonuses || {};
      const tags = Array.isArray(sk.tags) ? sk.tags : [];
      const isChaos = tags.includes('混沌');
      const isFire = tags.includes('火焰');
      const isCold = tags.includes('寒冰') || !!sk.chill;
      const isLight = tags.includes('閃電') || !!sk.shock;
      const elemName = isChaos ? '混沌' : (isFire ? '火焰' : (isCold ? '寒冰' : (isLight ? '閃電' : '物理')));
      const elemCol = isChaos ? '#D878FF' : (isFire ? '#FF8A3D' : (isCold ? '#70E8FF' : (isLight ? '#FFE666' : '#E8DCC4')));

      const baseAvg = ((st.minDmg || 8) + (st.maxDmg || 16)) / 2;
      const baseTypePct = sk.spell ? (st.spellPct || 0) : (st.physPct || 0);
      const chaosBonusPct = isChaos ? (st.chaosPct || 0) : 0;
      const incTotalPct = baseTypePct + chaosBonusPct;
      const typeLabel = sk.spell
        ? (isChaos ? `法術 ${baseTypePct}% + 混沌 ${chaosBonusPct}%` : `法術 ${baseTypePct}%`)
        : (isChaos ? `物理 ${baseTypePct}% + 混沌 ${chaosBonusPct}%` : `物理 ${baseTypePct}%`);

      const baseMult = sk.baseMult != null ? sk.baseMult : (sk.mult != null ? sk.mult : 1.0);
      const isUtilityOnly = baseMult <= 0;
      const gemDmgPct = sk.gemDmgPct || 0;
      const gemDmgMult = 1 + gemDmgPct / 100;

      const critChance = Math.min(100, (st.critChance || 5) + (sk.critBonus || 0));
      const critMult = 1.75 + ((st.critMult || 0) + (tb.critDmgPct || 0)) / 100;
      const critExp = 1 + (critChance / 100) * (critMult - 1);

      const avgHit = isUtilityOnly ? 0 : baseAvg * (1 + incTotalPct / 100) * baseMult * gemDmgMult * critExp;

      let hitsPerCast = 1;
      let hitModeNote = '';
      if (sk.jadeSwordFlight) {
        hitsPerCast = 1.20;
        hitModeNote = ' × 落地+橫斬 1.20';
      } else if (Array.isArray(sk.stageWeights) && sk.stageWeights.length) {
        hitsPerCast = sk.stageWeights.reduce((a, b) => a + b, 0);
        hitModeNote = ` × ${sk.stageWeights.length}段總權重 ${hitsPerCast.toFixed(2)}`;
      } else if (sk.dur && sk.tick) {
        hitsPerCast = Math.max(1, Math.round(sk.dur / sk.tick));
        hitModeNote = ` × 持續 ${hitsPerCast}跳`;
      }

      const effCd = Math.max(0.25, sk.cd * (1 - (st.cdr || 0)) / (1 + ((st.atkSpdPct || 0) + (sk.gemAtkSpdPct || 0)) / 140));
      const totalCastDmg = avgHit * hitsPerCast;
      const dps = isUtilityOnly ? 0 : Math.round(totalCastDmg / effCd);

      return {
        elemName, elemCol, baseAvg, typeLabel, incTotalPct, baseMult, gemDmgPct,
        critChance, critMult, critExp, avgHit, hitsPerCast, hitModeNote, effCd, dps, isUtilityOnly
      };
    };

    const skillCardsHtml = skills.map((sk, i) => {
      const v = sk.vars;
      const hasProj = !!sk.projSpd || !!sk.isHyperMeteor;
      const dpsInfo = computeSkillDps(sk);
      const sockets = (p.skillSockets && p.skillSockets[sk.id]) || [null, null];
      const socketsHtml = [0, 1].map((slotIdx) => {
        const sGem = sockets[slotIdx];
        if (sGem) {
          const gDef = SUPPORT_GEM_MAP[sGem.gemId];
          const cls = gDef && gDef.source === 'drop' ? 'filled-drop' : 'filled-merchant';
          return `<button class="gem-socket-btn ${cls}" data-pick-sk="${sk.id}" data-pick-slot="${slotIdx}" title="點擊開啟視窗更換或卸下寶石">
            <span class="gem-dot" style="background:${gDef ? gDef.color : '#fff'}"></span>
            <span>${gDef ? gDef.name : '未知寶石'}</span>
            <span style="opacity:0.75;font-size:10px;">▾</span>
          </button>`;
        }
        return `<button class="gem-socket-btn" data-pick-sk="${sk.id}" data-pick-slot="${slotIdx}">
          <span class="gem-dot" style="border:1px dashed #8B7B65;background:transparent;"></span>
          <span>空寶石槽 ${slotIdx + 1}</span>
        </button>`;
      }).join('');

      return `
      <div class="skill-detail-card" style="flex-direction:column;align-items:stretch;gap:7px;">
        <div style="display:flex;gap:10px;align-items:center;">
          <canvas class="skill-icon-canvas" width="48" height="48" data-skidx="${i}" style="background:#14100C;border:1px solid var(--bronze);border-radius:4px;"></canvas>
          <div style="flex:1">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;">
              <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
                <span style="font-size:13.5px;font-weight:700;color:#F5E6C8;">[${i + 1}] ${sk.name}</span>
                <span class="skill-elem-pill" style="border-color:${dpsInfo.elemCol};color:${dpsInfo.elemCol};">${dpsInfo.elemName}傷</span>
                <span class="skill-tags-row">${renderTagPills(sk.tags)}</span>
              </div>
              <span class="skill-dps-badge" title="${dpsInfo.isUtilityOnly ? '純輔助／護盾技能（無直接傷害）' : '依角色面板、裝備、天賦與輔助寶石即時計算的期望每秒傷害'}">${dpsInfo.isUtilityOnly ? '護盾增益' : `DPS ${dpsInfo.dps.toLocaleString()}`}</span>
            </div>
            <div style="font-size:11px;color:#F0C446;margin:3px 0;">實際冷卻 ${dpsInfo.effCd.toFixed(2)}s（基礎 ${sk.cd.toFixed(2)}s）｜魔耗 ${sk.mp}｜倍率 ${Math.round((sk.mult || 0) * 100)}%｜半徑 ${sk.effectiveRadius}px（×${(v.aoeScale || 1).toFixed(2)}）${hasProj ? `｜投射物 ${v.projectileCount}` : ''}</div>
            <div style="font-size:11.5px;color:var(--text-muted)">${sk.desc}</div>
            ${dpsInfo.isUtilityOnly
              ? `<div class="skill-dps-box"><div class="sdb-row"><span class="sdb-lbl">技能定位</span><span class="sdb-val">純防禦／護盾增益技能（吸收 <b>${Math.round((sk.shield || 0) * 100)}%</b> 最大生命傷害，不計入傷害 DPS）</span></div></div>`
              : `<div class="skill-dps-box">
              <div class="sdb-row"><span class="sdb-lbl">傷害公式</span><span class="sdb-val">均傷 ${dpsInfo.baseAvg.toFixed(1)} × (1 + ${dpsInfo.typeLabel}) × 技能 ${Math.round(dpsInfo.baseMult * 100)}%${dpsInfo.gemDmgPct ? ` × 寶石 +${dpsInfo.gemDmgPct}%` : ''} × 暴擊期望 ×${dpsInfo.critExp.toFixed(2)} <small>(${dpsInfo.critChance.toFixed(1)}% / ${Math.round(dpsInfo.critMult * 100)}%暴傷)</small></span></div>
              <div class="sdb-row"><span class="sdb-lbl">DPS 換算</span><span class="sdb-val">單擊均傷 <b>${Math.round(dpsInfo.avgHit).toLocaleString()}</b>${dpsInfo.hitModeNote} ÷ 冷卻 <b>${dpsInfo.effCd.toFixed(2)}s</b> ＝ <b class="sdb-total">${dpsInfo.dps.toLocaleString()} DPS</b></span></div>
            </div>`}
          </div>
        </div>
        <div class="gem-sockets-row">
          <span style="font-size:11px;color:#B8A88A;font-weight:700;">輔助寶石（2 孔）：</span>
          ${socketsHtml}
        </div>
      </div>`;
    }).join('');

    let popupHtml = '';
    if (_pickingSocket) {
      const targetSk = skills.find(s => s.id === _pickingSocket.skillId);
      const curSockets = (p.skillSockets && p.skillSockets[_pickingSocket.skillId]) || [null, null];
      const curEquipped = curSockets[_pickingSocket.slotIdx];
      const otherEquipped = curSockets[_pickingSocket.slotIdx === 0 ? 1 : 0];
      const curDef = curEquipped ? SUPPORT_GEM_MAP[curEquipped.gemId] : null;

      const curBlock = curDef ? `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;margin-bottom:8px;border-radius:6px;background:rgba(46,32,20,0.9);border:1px solid #C89B54;">
          <div>
            <div style="font-size:12.5px;font-weight:700;color:${curDef.color};">目前鑲嵌：◆ ${curDef.name}</div>
            <div style="font-size:11px;color:#DFD4BE;">${curDef.desc}</div>
          </div>
          <button class="mini-btn" id="unsocketCurGemBtn" style="border-color:#FF7B6B;color:#FFB4A8;">卸下寶石</button>
        </div>` : '';

      const bagPickCards = bagCount
        ? `<div class="gem-bag-grid" style="max-height:46vh;overflow-y:auto;padding-right:4px;">${p.gemBag.map((item) => {
            const gDef = SUPPORT_GEM_MAP[item.gemId];
            if (!gDef) return '';
            const compat = canSupportSkill(gDef, targetSk);
            const dup = otherEquipped && otherEquipped.gemId === item.gemId;
            const ok = compat.ok && !dup;
            const failMsg = dup ? '此技能已鑲嵌相同寶石' : compat.reason;
            return `<div class="gem-card source-${gDef.source} ${ok ? '' : 'gem-incompat'}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span style="font-size:12.5px;font-weight:700;color:${gDef.color};">◆ ${gDef.name}</span>
                <span class="gem-tag ${gDef.source}">${gDef.source === 'drop' ? '刷怪專屬' : '商人販售'}</span>
              </div>
              <div style="font-size:11px;color:#E6D8C0;">${gDef.cat}｜${gDef.desc}</div>
              ${ok
                ? `<button class="mini-btn" style="margin-top:5px;align-self:flex-start;border-color:#5CE09A;color:#A8FFD0;" data-equip-gem="${item.uid}">鑲嵌到此槽位</button>`
                : `<div class="gem-incompat-reason">✕ 無法鑲嵌：${failMsg}</div>`}
            </div>`;
          }).join('')}</div>`
        : `<div style="font-size:12.5px;color:var(--text-muted);padding:14px 4px;">寶石背包目前無可用輔助寶石，可至主城【寶石商人】購買或副本刷怪取得。</div>`;

      popupHtml = `
        <div class="tarot-popup-overlay" id="gemPopupOverlay">
          <div class="tarot-popup-dialog">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid rgba(235,200,120,0.28);">
              <div>
                <div style="font-size:14.5px;font-weight:700;color:#FFE28A;">選擇輔助寶石・${targetSk ? targetSk.name : ''}（第 ${_pickingSocket.slotIdx + 1} 孔）</div>
                <div style="margin-top:4px;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                  <span style="font-size:11px;color:#B8A88A;">技能標籤：</span>${targetSk ? renderTagPills(targetSk.tags) : ''}
                </div>
              </div>
              <button class="mini-btn" id="cancelPickGemBtn">關閉</button>
            </div>
            ${curBlock}
            ${bagPickCards}
          </div>
        </div>`;
    }

    bodyEl.innerHTML = tabsHtml + skillCardsHtml + popupHtml;

    bodyEl.querySelectorAll('[data-sktab]').forEach(btn => {
      btn.addEventListener('click', () => { state.skillsTab = btn.dataset.sktab; _pickingSocket = null; renderModalContent(); });
    });

    bodyEl.querySelectorAll('canvas[data-skidx]').forEach(c => {
      drawSkillIcon(c, skills[Number(c.dataset.skidx)]);
    });

    bodyEl.querySelectorAll('[data-pick-sk]').forEach(btn => {
      btn.addEventListener('click', () => {
        _pickingSocket = { skillId: btn.dataset.pickSk, slotIdx: Number(btn.dataset.pickSlot) };
        renderModalContent();
      });
    });

    const popOv = bodyEl.querySelector('#gemPopupOverlay');
    if (popOv) {
      popOv.addEventListener('click', (e) => {
        if (e.target === popOv) { _pickingSocket = null; renderModalContent(); }
      });
    }
    const cancelBtn = bodyEl.querySelector('#cancelPickGemBtn');
    if (cancelBtn) cancelBtn.addEventListener('click', () => { _pickingSocket = null; renderModalContent(); });

    const unsocketCurBtn = bodyEl.querySelector('#unsocketCurGemBtn');
    if (unsocketCurBtn && _pickingSocket) {
      unsocketCurBtn.addEventListener('click', () => {
        const sid = _pickingSocket.skillId;
        const slotIdx = _pickingSocket.slotIdx;
        if (p.skillSockets[sid] && p.skillSockets[sid][slotIdx]) {
          const removed = p.skillSockets[sid][slotIdx];
          p.skillSockets[sid][slotIdx] = null;
          p.gemBag.push(removed);
          showToast(`已卸下【${SUPPORT_GEM_MAP[removed.gemId].name}】`);
        }
        _pickingSocket = null;
        renderModalContent();
      });
    }

    bodyEl.querySelectorAll('[data-equip-gem]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!_pickingSocket) return;
        const uid = btn.dataset.equipGem;
        const idx = p.gemBag.findIndex(x => x.uid === uid);
        if (idx < 0) return;
        const gemObj = p.gemBag[idx];
        const gDef = SUPPORT_GEM_MAP[gemObj.gemId];
        const targetSk = skills.find(s => s.id === _pickingSocket.skillId);
        const compat = canSupportSkill(gDef, targetSk);
        if (!compat.ok) {
          showToast(`無法鑲嵌：${compat.reason}`);
          return;
        }
        const sid = _pickingSocket.skillId;
        const slotIdx = _pickingSocket.slotIdx;
        if (!p.skillSockets[sid]) p.skillSockets[sid] = [null, null];
        const other = p.skillSockets[sid][slotIdx === 0 ? 1 : 0];
        if (other && other.gemId === gemObj.gemId) {
          showToast('同一招技能不能重複鑲嵌相同輔助寶石');
          return;
        }
        const prev = p.skillSockets[sid][slotIdx];
        p.gemBag.splice(idx, 1);
        if (prev) p.gemBag.push(prev);
        p.skillSockets[sid][slotIdx] = gemObj;
        _pickingSocket = null;
        if (W.SFX && W.SFX.forge) W.SFX.forge();
        showToast(`已鑲嵌【${gDef.name}】`);
        renderModalContent();
      });
    });
  }

  function renderMerchantModal(bodyEl) {
    const p = state.player;
    const vendorGems = SUPPORT_GEMS.filter(g => g.source === 'merchant');
    const trashCount = (p.bag || []).filter(it => it.rarity === 'normal' || it.rarity === 'magic').length;

    bodyEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:8px 10px;background:rgba(24,18,12,0.85);border:1px solid var(--bronze-dark);border-radius:6px;margin-bottom:10px;">
        <div style="font-size:12.5px;color:#F5E6C8;">持有金幣：<strong style="color:#F0C446;font-family:var(--font-num);font-size:14px;">${p.gold}</strong>｜寶石背包：<strong style="color:#8CF0FF;">${p.gemBag.length}</strong> 顆</div>
        <button class="mini-btn" id="merchantSellTrashBtn" ${trashCount === 0 ? 'disabled style="opacity:0.45;"' : ''}>一鍵出售普通／魔法裝備（${trashCount} 件）</button>
      </div>
      <div style="font-size:12.5px;font-weight:700;color:#FFD97D;margin-bottom:6px;">販售中的輔助寶石（購買後可於「技能」視窗鑲嵌）</div>
      <div class="gem-bag-grid">
        ${vendorGems.map(g => {
          const owned = (p.gemBag || []).filter(x => x.gemId === g.id).length;
          return `<div class="gem-card source-merchant">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:13px;font-weight:700;color:${g.color};">◆ ${g.name}</span>
              <span class="gem-tag merchant">${g.cat}</span>
            </div>
            <div style="font-size:11.5px;color:#E8DBC4;">${g.desc}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
              <span style="font-size:11px;color:#F0C446;font-family:var(--font-num);">${g.price} 金幣（背包 ${owned}）</span>
              <button class="mini-btn" data-buy-gem="${g.id}">購買</button>
            </div>
          </div>`;
        }).join('')}
      </div>
    `;

    bodyEl.querySelectorAll('[data-buy-gem]').forEach(btn => {
      btn.addEventListener('click', () => {
        const gDef = SUPPORT_GEM_MAP[btn.dataset.buyGem];
        if (!gDef) return;
        if (p.gold < gDef.price) { showToast(`金幣不足（需要 ${gDef.price} 金幣）`); return; }
        p.gold -= gDef.price;
        p.gemBag.push({ uid: 'gem_' + (_gemUidSeq++), gemId: gDef.id });
        if (W.SFX && W.SFX.loot) W.SFX.loot('rare');
        addLog('system', `向寶石商人購買【${gDef.name}】（-${gDef.price} 金幣）`);
        showToast(`已購買【${gDef.name}】，可於「技能」視窗鑲嵌`);
        renderModalContent();
      });
    });

    const sellBtn = bodyEl.querySelector('#merchantSellTrashBtn');
    if (sellBtn) {
      sellBtn.addEventListener('click', () => {
        let soldCount = 0, totalGold = 0;
        p.bag = (p.bag || []).filter(it => {
          if (it.rarity === 'normal' || it.rarity === 'magic') {
            soldCount++;
            totalGold += Math.max(8, Math.round((it.itemLevel || 1) * (it.rarity === 'magic' ? 10 : 5)));
            return false;
          }
          return true;
        });
        if (soldCount > 0) {
          p.gold += totalGold;
          if (W.SFX && W.SFX.loot) W.SFX.loot('normal');
          addLog('system', `向寶石商人出售 ${soldCount} 件普通／魔法裝備，獲得 ${totalGold} 金幣`);
          showToast(`出售 ${soldCount} 件裝備，獲得 +${totalGold} 金幣`);
          renderModalContent();
        }
      });
    }
  }

  function renderMapModal(bodyEl) {
    // Coordinates (%) calibrated directly onto the cropped 1280x712 hand-painted ivory parchment world map
    const regions = [
      { id: 'town',           x: 16.2, y: 28.0, tag: '安全主城',  biome: '城邦河谷', accent: '#B88424', lore: '暮光庇護之城，鐵匠鍛造、寶石交易與轉職引導所在。' },
      { id: 'wasteland',      x: 27.0, y: 61.5, tag: 'Lv.1 - 5',  biome: '裂谷荒原', accent: '#9E6E2E', lore: '枯萎峽谷與古老亂葬崗，哥布林與骸骨遊蕩其間。' },
      { id: 'frost_ridge',    x: 44.2, y: 27.5, tag: 'Lv.6 - 12', biome: '極寒雪峰', accent: '#367AA6', lore: '終年暴雪覆蓋的高海拔冰川山脊與霜岩巨像領地。' },
      { id: 'ashen_sanctum',  x: 49.0, y: 71.0, tag: 'Lv.13 - 20',biome: '熔岩火山', accent: '#C43E1C', lore: '熔岩河縱橫的焦黑火山口，深淵騎士鎮守灰燼聖殿。' },
      { id: 'emerald_abyss',  x: 66.2, y: 52.0, tag: 'Lv.21 - 28',biome: '毒瘴沼林', accent: '#2E7D4A', lore: '濃霧籠罩的翡翠沼澤密林，劇毒孢子與瘟疫德魯伊潛伏。' },
      { id: 'astral_citadel', x: 79.8, y: 22.0, tag: 'Lv.29 - 36',biome: '浮空星域', accent: '#6248AD', lore: '重力崩壞的星界浮空廢墟，星辰哨兵與虛織者盤踞。' },
      { id: 'void_throne',    x: 86.2, y: 53.5, tag: 'Lv.37 - 45',biome: '虛空裂隙', accent: '#8E2258', lore: '大陸最東端撕裂天穹的黑曜石深淵，混沌王座所在。' }
    ];

    let selectedId = state.mapId || 'town';

    const buildInfoBar = (id) => {
      const m = W.MAPS[id];
      const r = regions.find(x => x.id === id) || regions[0];
      const isCur = state.mapId === id;
      const metaTxt = m.isTown
        ? '安全庇護主城・鐵匠鍛造・寶石商人・轉職引導'
        : `${r.biome}地形・地圖規模 ${m.width}×${m.height}・${m.camps.length} 個固定據點（含區域首領）`;
      const btnText = isCur && !m.isTown ? '重置副本' : (isCur ? '目前所在地' : '展開傳送');
      return `
        <div class="scroll-info-left">
          <div class="scroll-info-badge" style="border-color:${r.accent};color:${r.accent}">${r.tag}</div>
          <div class="scroll-info-texts">
            <div class="scroll-info-title">${m.name} <span class="scroll-info-biome">・${r.biome}</span></div>
            <div class="scroll-info-meta">${metaTxt}</div>
            <div class="scroll-info-lore">${r.lore}</div>
          </div>
        </div>
        <div class="scroll-info-actions">
          <button class="scroll-travel-btn ${isCur && m.isTown ? 'is-here' : ''}" id="scrollTravelBtn" data-goto="${id}">${btnText}</button>
        </div>
      `;
    };

    const pinsHtml = regions.map((r, idx) => {
      const m = W.MAPS[r.id];
      const isCur = state.mapId === r.id;
      const isSel = selectedId === r.id;
      const numLabel = r.id === 'town' ? '城' : `${idx}`;
      return `
        <button type="button" class="map-pin-node ${isCur ? 'is-current' : ''} ${isSel ? 'is-selected' : ''}" data-region="${r.id}" style="left:${r.x}%;top:${r.y}%;--pin-accent:${r.accent}">
          ${isCur ? '<span class="pin-here-badge">▼ 目前位置</span>' : ''}
          <span class="pin-medallion">${numLabel}</span>
          <span class="pin-plate">
            <span class="pin-name">${m.name}</span>
            <span class="pin-lv">${r.tag}</span>
          </span>
        </button>
      `;
    }).join('');

    const mapBgUrl = window.ACRITO_WORLD_MAP_ART || '';

    bodyEl.innerHTML = `
      <div class="acrito-scroll-stage">
        <div class="scroll-rod scroll-rod-left">
          <div class="rod-cap rod-cap-top"></div>
          <div class="rod-shaft"></div>
          <div class="rod-cap rod-cap-bot"></div>
        </div>

        <div class="scroll-parchment-wrap ivory-parchment">
          <div class="scroll-parchment-inner ivory-inner">
            <div class="scroll-art-canvas">
              <img class="scroll-art-img" src="${mapBgUrl}" alt="ACRITO 秘境地形圖" draggable="false"/>
              <div class="scroll-top-overlay">
                <div class="scroll-cartouche-title">
                  <span class="scroll-title-emblem">✦</span>
                  <span>ACRITO ・ 秘境地形全圖</span>
                  <span class="scroll-title-emblem">✦</span>
                </div>
                <button class="scroll-close-seal" id="scrollCloseBtn" title="捲起地圖 (ESC)">×</button>
              </div>
              <div class="scroll-pins-layer">
                ${pinsHtml}
              </div>
            </div>

            <div class="endgame-pinnacle-strip">
              <div class="eg-strip-head">✦ 終局古神試煉（3000×3000 專屬王房・低機率掉落 <span style="color:#FFB347">SSR 聖獸</span> / <span style="color:#FF6B9D">UR 希臘塔羅</span>）</div>
              <div class="eg-boss-btns">
                <button type="button" class="eg-boss-btn" data-eggoto="endgame_chaos"   style="--eg-col:#5CE8FF"><b>混沌</b><span>Lv.50 混沌裂界主宰</span></button>
                <button type="button" class="eg-boss-btn" data-eggoto="endgame_tyranny" style="--eg-col:#FF6B3D"><b>暴虐</b><span>Lv.52 暴虐血燼暴君</span></button>
                <button type="button" class="eg-boss-btn" data-eggoto="endgame_greed"   style="--eg-col:#FFE066"><b>貪欲</b><span>Lv.54 貪欲黃金魔君</span></button>
                <button type="button" class="eg-boss-btn" data-eggoto="endgame_void"    style="--eg-col:#B88CFF"><b>虛無</b><span>Lv.58 虛無終焉古神</span></button>
              </div>
            </div>
            <div class="scroll-bottom-bar ivory-bottom-bar" id="scrollBottomBar">
              ${buildInfoBar(selectedId)}
            </div>
          </div>
        </div>

        <div class="scroll-rod scroll-rod-right">
          <div class="rod-cap rod-cap-top"></div>
          <div class="rod-shaft"></div>
          <div class="rod-cap rod-cap-bot"></div>
        </div>
      </div>
    `;

    const doTeleport = (id) => {
      closeModal();
      if (id === 'town' && state.mapId !== 'town') castTownPortal();
      else loadMap(id);
    };

    bodyEl.querySelectorAll('.eg-boss-btn').forEach((btn) => {
      btn.addEventListener('click', () => { doTeleport(btn.dataset.eggoto); });
    });
    const bindTravelBtn = () => {
      const btn = bodyEl.querySelector('#scrollTravelBtn');
      if (btn) btn.addEventListener('click', () => doTeleport(btn.dataset.goto));
    };
    bindTravelBtn();

    const closeBtn = bodyEl.querySelector('#scrollCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', () => closeModal());

    bodyEl.querySelectorAll('.map-pin-node').forEach(node => {
      node.addEventListener('click', () => {
        const rid = node.dataset.region;
        if (selectedId === rid) {
          doTeleport(rid);
          return;
        }
        selectedId = rid;
        bodyEl.querySelectorAll('.map-pin-node').forEach(n => n.classList.toggle('is-selected', n.dataset.region === rid));
        const bar = bodyEl.querySelector('#scrollBottomBar');
        if (bar) {
          bar.innerHTML = buildInfoBar(rid);
          bindTravelBtn();
        }
      });
    });
  }

  function statName(k) {
    const map = {
      armor: '護甲', armorPct: '護甲加成%',
      evasion: '閃避', evasionPct: '閃避加成%',
      energyShield: '能量護盾', esPct: '護盾加成%',
      maxHp: '最大生命', maxMp: '最大魔力',
      lifeRegen: '每秒回血', manaRegen: '每秒回魔',
      minDamage: '最小傷害', maxDamage: '最大傷害',
      physicalDamageFlat: '物理傷害', physicalDamagePct: '物理增傷%',
      spellDamagePct: '法術增傷%', chaosDamagePct: '混沌增傷%', skillAoePct: '技能範圍%',
      attackSpeed: '基礎攻速', attackSpeedPct: '攻速加成%',
      critChance: '基礎暴擊%', critChancePct: '暴擊加成%', critMult: '暴擊傷害%',
      moveSpeedPct: '移動速度%', itemRarityPct: '掉寶稀有度%',
      cdr: '冷卻縮減%', lifeSteal: '生命偷取%',
      strength: '力量', dexterity: '敏捷', intelligence: '智慧',
      fireResist: '火焰抗性%', coldResist: '冰霜抗性%', lightningResist: '閃電抗性%', chaosResist: '混沌抗性%', allResist: '全元素抗性%'
    };
    return map[k] || k;
  }

  let zoneBannerTimer = null;
  function showZoneBanner(mapDef) {
    if (!mapDef) return;
    let el = document.getElementById('zoneTitleBanner');
    if (!el) {
      el = document.createElement('div');
      el.id = 'zoneTitleBanner';
      el.className = 'zone-title-banner';
      el.innerHTML = '<div class="ztb-line"></div><div class="ztb-name" id="ztbName"></div><div class="ztb-sub" id="ztbSub"></div><div class="ztb-line"></div>';
      document.body.appendChild(el);
    }
    const nm = el.querySelector('#ztbName');
    const sb = el.querySelector('#ztbSub');
    if (nm) nm.textContent = mapDef.name || '';
    if (sb) sb.textContent = mapDef.subtitle || '';
    el.classList.remove('show');
    void el.offsetWidth; // trigger CSS replay
    el.classList.add('show');
    clearTimeout(zoneBannerTimer);
    zoneBannerTimer = setTimeout(() => { el.classList.remove('show'); }, 2600);
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toastMsg');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function readAllSaveSlots() {
    let slots = [null, null, null];
    try {
      const raw = localStorage.getItem(SAVE_SLOTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (let i = 0; i < MAX_SAVE_SLOTS; i++) slots[i] = parsed[i] || null;
        }
      } else {
        const leg = localStorage.getItem(SAVE_KEY);
        if (leg) {
          const parsedLeg = JSON.parse(leg);
          if (parsedLeg && parsedLeg.name) {
            slots[0] = parsedLeg;
            localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(slots));
          }
        }
      }
    } catch (e) {}
    return slots;
  }

  function writeAllSaveSlots(slots) {
    localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(slots));
    if (slots[state.activeSaveSlot]) {
      localStorage.setItem(SAVE_KEY, JSON.stringify(slots[state.activeSaveSlot]));
    }
  }

  function buildSavePayload() {
    const p = state.player;
    return {
      name: p.name, classId: p.classId, level: p.level, exp: p.exp, expNext: p.expNext,
      gold: p.gold, equipped: p.equipped, bag: p.bag, orbs: p.orbs, tarot: p.tarot,
      gemBag: p.gemBag || [], skillSockets: p.skillSockets || {},
      talents: Array.from(p.talents || []),
      elapsedSec: state.elapsedSec,
      savedAt: new Date().toLocaleString('zh-Hant', { hour12: false })
    };
  }

  function saveGame(slotIdx, silent) {
    try {
      const idx = (typeof slotIdx === 'number' && slotIdx >= 0 && slotIdx < MAX_SAVE_SLOTS) ? slotIdx : state.activeSaveSlot;
      const slots = readAllSaveSlots();
      slots[idx] = buildSavePayload();
      state.activeSaveSlot = idx;
      writeAllSaveSlots(slots);
      if (!silent) showToast(`已儲存至【存檔欄位 ${idx + 1}】`);
    } catch (e) { showToast('無法寫入本機存檔'); }
  }

  function readSavedGame() {
    const slots = readAllSaveSlots();
    return slots.find(s => s && s.name && s.classId) || null;
  }

  function openSaveSlotModal(mode, onLoaded) {
    const ov = document.getElementById('saveSlotOverlay');
    const titleEl = document.getElementById('saveSlotModalTitle');
    const listEl = document.getElementById('saveSlotList');
    const closeBtn = document.getElementById('saveSlotCloseBtn');
    if (!ov || !listEl) return;

    const isManage = mode === 'manage';
    if (titleEl) titleEl.textContent = isManage ? '存檔管理・選擇存檔欄位' : '載入存檔・選擇存檔欄位';

    const renderSlots = () => {
      const slots = readAllSaveSlots();
      listEl.innerHTML = slots.map((s, idx) => {
        const isActive = isManage && state.activeSaveSlot === idx;
        if (!s || !s.name) {
          return `<div class="save-slot-card empty-slot">
            <div>
              <div style="font-size:13.5px;font-weight:700;color:#B8A88A;">存檔欄位 ${idx + 1}（空欄位）</div>
              <div style="font-size:11.5px;color:var(--text-muted);">尚未儲存任何冒險進度</div>
            </div>
            <div class="save-slot-actions">
              ${isManage ? `<button class="mini-btn" style="border-color:#5CE09A;color:#A8FFD0;" data-slot-save="${idx}">儲存至此欄位</button>` : `<span style="font-size:11px;color:#7B7060;">無存檔</span>`}
            </div>
          </div>`;
        }
        const clsName = (ASSETS.characters[s.classId] && ASSETS.characters[s.classId].name) || s.classId;
        return `<div class="save-slot-card ${isActive ? 'active-slot' : ''}">
          <div>
            <div style="font-size:13.5px;font-weight:700;color:#FFE28A;">存檔欄位 ${idx + 1}${isActive ? '（目前欄位）' : ''}・${s.name}</div>
            <div style="font-size:11.5px;color:#E6D8C0;margin-top:2px;">Lv.${s.level || 1} ${clsName}｜金幣 ${s.gold || 0} G</div>
            <div style="font-size:10.5px;color:#A89B84;margin-top:2px;">儲存時間：${s.savedAt || '舊版自動遷移存檔'}</div>
          </div>
          <div class="save-slot-actions">
            ${isManage ? `<button class="mini-btn" style="border-color:#5CE09A;color:#A8FFD0;" data-slot-save="${idx}">覆蓋儲存</button>` : ''}
            <button class="mini-btn" style="border-color:#63B3FF;color:#B4DBFF;" data-slot-load="${idx}">載入</button>
            <button class="mini-btn" style="border-color:#FF7B6B;color:#FFB4A8;" data-slot-del="${idx}">刪除</button>
          </div>
        </div>`;
      }).join('');

      listEl.querySelectorAll('[data-slot-save]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.slotSave);
          saveGame(idx, false);
          renderSlots();
        });
      });
      listEl.querySelectorAll('[data-slot-load]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.slotLoad);
          const curSlots = readAllSaveSlots();
          const chosen = curSlots[idx];
          if (!chosen) return;
          state.activeSaveSlot = idx;
          ov.style.display = 'none';
          if (onLoaded) onLoaded(chosen, idx);
          else {
            showToast(`已切換至【存檔欄位 ${idx + 1}】${chosen.name}`);
            startGame(chosen);
          }
        });
      });
      listEl.querySelectorAll('[data-slot-del]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.slotDel);
          const curSlots = readAllSaveSlots();
          curSlots[idx] = null;
          writeAllSaveSlots(curSlots);
          showToast(`已刪除【存檔欄位 ${idx + 1}】`);
          const introBtn = document.getElementById('introLoadGameBtn');
          if (introBtn) {
            const cnt = readAllSaveSlots().filter(x => x && x.name && x.classId).length;
            introBtn.textContent = `載入存檔（${cnt} / ${MAX_SAVE_SLOTS} 欄）`;
          }
          renderSlots();
        });
      });
    };

    renderSlots();
    ov.style.display = 'flex';
    const closeFn = () => { ov.style.display = 'none'; };
    if (closeBtn) closeBtn.onclick = closeFn;
    ov.onclick = (e) => { if (e.target === ov) closeFn(); };
  }

  /* ==================== CHARACTER CREATION (2 STARTER CLASSES ONLY) ==================== */
  const previewLoops = [];

  function initCreateScreen() {
    const grid = document.getElementById('classGrid');
    const starterClasses = ['novice_swordsman', 'novice_mage', 'novice_hunter'];
    grid.innerHTML = '';

    starterClasses.forEach(cid => {
      const ch = ASSETS.characters[cid];
      const vfx = ASSETS.vfx[cid] || [];
      const branches = JOB_BRANCHES[cid];
      const card = document.createElement('div');
      card.className = 'class-card' + (cid === state.selectedCreateClass ? ' selected' : '');
      card.dataset.cid = cid;
      card.innerHTML = `
        <div class="class-preview-box"><canvas class="class-preview-canvas" width="104" height="96"></canvas></div>
        <div class="class-name-row">
          <span class="class-name">${ch.name}</span>
          <span class="class-tag">${ch.archetype === 'melee' ? '近戰起始' : (ch.archetype === 'ranged' ? '獵人起始' : '法師起始')}</span>
        </div>
        <div class="class-skills-mini">
          ${vfx.slice(0, 4).map(s => `<span>${s.name}</span>`).join('')}
        </div>
        <div class="branch-preview">
          <div class="branch-title">Lv.${ADVANCE_LEVEL} 二轉分支</div>
          <div class="branch-row">
            ${branches.map(bid => `<div class="branch-pill">${ASSETS.characters[bid].name}</div>`).join('')}
          </div>
        </div>
      `;
      card.addEventListener('click', () => {
        state.selectedCreateClass = cid;
        grid.querySelectorAll('.class-card').forEach(c => c.classList.toggle('selected', c.dataset.cid === cid));
      });
      grid.appendChild(card);

      const canvas = card.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      const idleDef = ch.anims.idle;
      const img = new Image();
      img.src = idleDef.uri;
      previewLoops.push({ ctx, img, frames: idleDef.frames, fps: idleDef.fps, acc: 0, frame: 0 });
    });

    // Character creation screen intentionally keeps only the single '進入世界' button.


  /* ==================== ACRITO CINEMATIC PROLOGUE (3 WIDESCREEN ILLUSTRATED SCENES) ==================== */
  function playPrologueCinematic(onComplete) {
    const overlay = document.getElementById('prologueOverlay');
    const cvs = document.getElementById('prologueCanvas');
    const titleEl = document.getElementById('prologueChapterTitle');
    const subEl = document.getElementById('prologueSubtitle');
    const skipBtn = document.getElementById('prologueSkipBtn');
    if (!overlay || !cvs) { if (onComplete) onComplete(); return; }

    W.SFX.init();
    overlay.classList.add('active');
    const ctx = cvs.getContext('2d');
    let rafId = 0;
    let done = false;
    const startTs = performance.now();

    const scenes = [
      {
        dur: 7.4,
        title: '萬神星海・太初盟約',
        text: '阿克里托（ACRITO）漂浮於「萬神星海」中央。太初之際，萬神共立盟約，由三位創世古神——燼鐵戰神「凱爾戈斯」、裂風渡影「維絲拉」與織星秘主「奧羅倫」——劃定塑界、流轉與真知三大星域，維繫諸界平衡。',
        accent: '#FFD479',
        panX0: -0.02, panX1: 0.025, panY0: 0.01, panY1: -0.015, z0: 1.03, z1: 1.13
      },
      {
        dur: 7.4,
        title: '魔潮侵蝕與眾神沉眠',
        text: '直到外域魔潮撕裂星海，三位太初古神為鎮壓裂隙而陷入沉眠，化作一百八十顆守護星辰高懸天穹；失卻神光的疆域相繼墜入永凍、灰燼與虛空，唯有峽谷深處的暮光石城仍守著最後燈火。',
        accent: '#FF9E5E',
        panX0: 0.025, panX1: -0.02, panY0: -0.01, panY1: 0.015, z0: 1.04, z1: 1.14
      },
      {
        dur: 7.2,
        title: '喚星者與萬神塔羅',
        text: '半天使半惡魔的引導者「萊昂」守望在星界傳送門前，靜候能點亮萬神星盤的「喚星者」。握緊兵刃與法杖，以星門塔羅喚醒諸界萬神英靈——阿克里托的命運，將由你親手重鑄。',
        accent: '#78ECFF',
        panX0: -0.015, panX1: 0.02, panY0: 0.015, panY1: -0.01, z0: 1.03, z1: 1.13
      }
    ];
    const totalDur = scenes.reduce((a, s) => a + s.dur, 0);
    let lastIdx = -1;

    const imgs = (window.PROLOGUE_ART_BUNDLE || []).map(uri => {
      const im = new Image();
      im.src = uri;
      return im;
    });

    const sparks = Array.from({ length: 55 }, () => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 0.02, vy: -0.015 - Math.random() * 0.035,
      r: 1.2 + Math.random() * 2.6, p: Math.random() * 6.28
    }));

    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(rafId);
      overlay.classList.remove('active');
      if (onComplete) onComplete();
    };
    if (skipBtn) skipBtn.onclick = finish;

    const tick = (now) => {
      if (done) return;
      const elapsed = (now - startTs) / 1000;
      if (elapsed >= totalDur) { finish(); return; }

      let acc = 0, sIdx = 0, localT = 0;
      for (let i = 0; i < scenes.length; i++) {
        if (elapsed < acc + scenes[i].dur) { sIdx = i; localT = elapsed - acc; break; }
        acc += scenes[i].dur;
      }
      const sc = scenes[sIdx];
      const u = Math.min(1, localT / sc.dur);
      const fade = localT < 0.9 ? (localT / 0.9) : (localT > sc.dur - 0.9 ? Math.max(0, (sc.dur - localT) / 0.9) : 1);

      if (sIdx !== lastIdx) {
        lastIdx = sIdx;
        if (titleEl) titleEl.textContent = sc.title;
        if (subEl) subEl.textContent = sc.text;
        if (W.SFX && W.SFX.prologueChord) W.SFX.prologueChord(sIdx);
      }

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = cvs.clientWidth || window.innerWidth;
      const ch = cvs.clientHeight || window.innerHeight;
      if (cvs.width !== Math.round(cw * dpr) || cvs.height !== Math.round(ch * dpr)) {
        cvs.width = Math.round(cw * dpr); cvs.height = Math.round(ch * dpr);
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = '#050508';
      ctx.fillRect(0, 0, cw, ch);

      const im = imgs[sIdx];
      if (im && im.complete && im.naturalWidth > 0) {
        const zoom = sc.z0 + (sc.z1 - sc.z0) * u;
        const panX = (sc.panX0 + (sc.panX1 - sc.panX0) * u) * cw;
        const panY = (sc.panY0 + (sc.panY1 - sc.panY0) * u) * ch;
        const cover = Math.max(cw / im.naturalWidth, ch / im.naturalHeight) * zoom;
        const dw = im.naturalWidth * cover, dh = im.naturalHeight * cover;
        const dx = (cw - dw) / 2 + panX;
        const dy = (ch - dh) / 2 + panY;
        ctx.drawImage(im, dx, dy, dw, dh);
      }

      // Rich cinematic vignette + subtle bottom gradient for crystal-clear subtitle readability
      const vig = ctx.createRadialGradient(cw * 0.5, ch * 0.45, ch * 0.25, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(4,4,8,0.68)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, cw, ch);

      const botG = ctx.createLinearGradient(0, ch * 0.62, 0, ch);
      botG.addColorStop(0, 'rgba(0,0,0,0)');
      botG.addColorStop(1, 'rgba(5,4,8,0.88)');
      ctx.fillStyle = botG;
      ctx.fillRect(0, ch * 0.62, cw, ch * 0.38);

      // Gentle drifting embers
      for (const sp of sparks) {
        sp.x = (sp.x + sp.vx * 0.016 + 1) % 1;
        sp.y = (sp.y + sp.vy * 0.016 + 1) % 1;
        ctx.fillStyle = sc.accent;
        ctx.globalAlpha = (0.32 + Math.sin(elapsed * 3.5 + sp.p) * 0.25) * fade;
        ctx.beginPath(); ctx.arc(sp.x * cw, sp.y * ch, sp.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Smooth fade black between scenes
      if (fade < 0.999) {
        ctx.fillStyle = `rgba(0,0,0,${(1 - fade).toFixed(3)})`;
        ctx.fillRect(0, 0, cw, ch);
      }
      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  /* ==================== ACRITO TITLE INTRO SCREEN (NEW GAME / LOAD GAME) ==================== */
  function initAcritoIntro() {
    const screen = document.getElementById('acritoIntroScreen');
    const cvs = document.getElementById('acritoIntroCanvas');
    const btnsWrap = document.getElementById('acritoMenuBtns');
    const newBtn = document.getElementById('introNewGameBtn');
    const loadBtn = document.getElementById('introLoadGameBtn');
    if (!screen || !cvs) return;

    const refreshIntroLoadBtn = () => {
      const slotsNow = readAllSaveSlots();
      const cnt = slotsNow.filter(s => s && s.name && s.classId).length;
      loadBtn.textContent = cnt > 0 ? `載入存檔（${cnt} / ${MAX_SAVE_SLOTS} 欄）` : '載入存檔（0 / 3 欄）';
      loadBtn.disabled = false;
    };
    refreshIntroLoadBtn();

    let active = true;
    let rafId = 0;
    const ctx = cvs.getContext('2d');
    const embers = Array.from({ length: 75 }, () => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 0.012, vy: -0.012 - Math.random() * 0.03,
      r: 1.0 + Math.random() * 2.4, ph: Math.random() * 6.28
    }));

    const drawIntroBg = (now) => {
      if (!active) return;
      rafId = requestAnimationFrame(drawIntroBg);
      const t = now * 0.001;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = window.innerWidth, ch = window.innerHeight;
      if (cvs.width !== Math.round(cw * dpr) || cvs.height !== Math.round(ch * dpr)) {
        cvs.width = Math.round(cw * dpr); cvs.height = Math.round(ch * dpr);
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cw, ch);

      // Subtle rotating engraved cosmic astrolabe rings behind ACRITO logo
      const cx = cw * 0.5, cy = ch * 0.37;
      const baseR = Math.min(cw, ch) * 0.28;
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate(t * (i % 2 === 0 ? 0.08 : -0.06) * (i + 1));
        ctx.beginPath();
        ctx.arc(0, 0, baseR * (0.72 + i * 0.28), 0, Math.PI * 2);
        ctx.strokeStyle = i === 1 ? 'rgba(229, 189, 103, 0.16)' : 'rgba(229, 189, 103, 0.09)';
        ctx.lineWidth = i === 1 ? 1.8 : 1.1;
        ctx.setLineDash(i === 2 ? [10, 14] : []);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // Drifting golden embers
      for (const em of embers) {
        em.x = (em.x + em.vx * 0.016 + 1) % 1;
        em.y = (em.y + em.vy * 0.016 + 1) % 1;
        const a = 0.22 + 0.35 * Math.sin(t * 2.5 + em.ph);
        ctx.fillStyle = `rgba(245, 206, 118, ${a.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(em.x * cw, em.y * ch, em.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    };
    rafId = requestAnimationFrame(drawIntroBg);

    // Preload 3D world, classes & stage monsters TOGETHER with the ACRITO Title Intro (before showing menu buttons!)
    let preloadEl = document.getElementById('acritoPreloadWrap');
    if (!preloadEl && btnsWrap && btnsWrap.parentElement) {
      preloadEl = document.createElement('div');
      preloadEl.id = 'acritoPreloadWrap';
      preloadEl.className = 'acrito-preload-wrap';
      preloadEl.innerHTML = '<div class="acrito-preload-label" id="acritoPreloadLabel">正在預載入 3D 世界資源… 0%</div><div class="acrito-preload-track"><div class="acrito-preload-fill" id="acritoPreloadFill"></div></div>';
      btnsWrap.parentElement.insertBefore(preloadEl, btnsWrap);
    }
    const pLabel = document.getElementById('acritoPreloadLabel');
    const pFill = document.getElementById('acritoPreloadFill');
    let titleAnimDone = false;
    let assetsReady = false;
    const tryRevealBtns = () => {
      if (!titleAnimDone || !assetsReady) return;
      if (preloadEl) preloadEl.classList.add('done');
      if (btnsWrap) btnsWrap.classList.add('ready');
    };
    const revealTimer = setTimeout(() => { titleAnimDone = true; tryRevealBtns(); }, 2000);
    screen.addEventListener('click', (e) => {
      if (e.target.tagName !== 'BUTTON' && assetsReady) { clearTimeout(revealTimer); titleAnimDone = true; tryRevealBtns(); }
    });
    AssetLoader.preloadAllAtTitle((pct, txt) => {
      if (pLabel) pLabel.textContent = `${txt} ${pct}%`;
      if (pFill) pFill.style.width = `${pct}%`;
    }).then(() => {
      assetsReady = true;
      if (pLabel) pLabel.textContent = '資源預載入完成 100%';
      if (pFill) pFill.style.width = '100%';
      tryRevealBtns();
    });

    const closeIntro = () => {
      active = false;
      cancelAnimationFrame(rafId);
      screen.classList.add('hidden');
      setTimeout(() => { screen.style.display = 'none'; }, 680);
    };

    newBtn.addEventListener('click', () => {
      W.SFX.init();
      BGM.play();
      if (W.SFX.prologueChord) W.SFX.prologueChord(0);
      closeIntro();
    });

    loadBtn.addEventListener('click', () => {
      W.SFX.init();
      BGM.play();
      openSaveSlotModal('load', (chosen, idx) => {
        state.activeSaveSlot = idx;
        closeIntro();
        startGame(chosen);
      });
    });
  }

    const replayBtn = document.getElementById('replayPrologueBtn');
    if (replayBtn) replayBtn.addEventListener('click', () => playPrologueCinematic(null));

    document.getElementById('startGameBtn').addEventListener('click', () => {
      const nameInput = document.getElementById('playerNameInput');
      const rawName = (nameInput.value || '').trim();
      if (!rawName) { nameInput.focus(); showToast('請輸入角色名稱'); return; }
      const newSave = { name: rawName.slice(0, 14), classId: state.selectedCreateClass, level: 1, exp: 0, expNext: 260, gold: 80 };
      playPrologueCinematic(() => startGame(newSave));
    });

    let pLast = 0;
    function previewTick(ts) {
      if (state.started) return;
      requestAnimationFrame(previewTick);
      if (!pLast) pLast = ts;
      const dt = Math.min(0.05, (ts - pLast) / 1000);
      pLast = ts;
      for (const pl of previewLoops) {
        if (!pl.img.complete || pl.img.naturalWidth === 0) continue;
        pl.acc += dt;
        if (pl.acc >= 1 / pl.fps) { pl.acc = 0; pl.frame = (pl.frame + 1) % pl.frames; }
        const fw = pl.img.width / pl.frames, fh = pl.img.height;
        const sc = Math.min(92 / fw, 88 / fh);
        pl.ctx.clearRect(0, 0, 104, 96);
        pl.ctx.drawImage(pl.img, pl.frame * fw, 0, fw, fh, (104 - fw * sc) / 2, 92 - fh * sc, fw * sc, fh * sc);
      }
    }
    requestAnimationFrame(previewTick);
    initAcritoIntro();
  }

  function startGame(profile) {
    W.SFX.init();
    BGM.play();
    const p = state.player;
    p.name = profile.name;
    p.classId = profile.classId;
    p.level = profile.level || 1;
    p.exp = profile.exp || 0;
    p.expNext = Math.min(profile.expNext || calcExpNext(p.level), calcExpNext(p.level));
    p.gold = profile.gold !== undefined ? profile.gold : 80;
    p.tarot = profile.tarot || null;
    if (window.AcritoTarot) window.AcritoTarot.ensureTarotState(p);
    state.elapsedSec = profile.elapsedSec || 0;

    if (profile.equipped && Object.keys(profile.equipped).length > 0) {
      p.equipped = profile.equipped;
      p.bag = profile.bag || [];
      p.orbs = profile.orbs || p.orbs;
      p.gemBag = profile.gemBag || [];
      p.skillSockets = profile.skillSockets || {};
      p.talents = new Set(profile.talents || []);
    } else {
      const cm = CLASS_META[p.classId];
      p.equipped = {
        weapon: EQ.generateEquipment({ baseId: cm.starterWeapon, rarity: 'normal', itemLevel: 1 }),
        armor:  EQ.generateEquipment({ baseId: cm.starterArmor,  rarity: 'normal', itemLevel: 1 }),
        boots:  EQ.generateEquipment({ baseId: 'traveler_boots', rarity: 'normal', itemLevel: 1 })
      };
      p.bag = [
        EQ.generateEquipment({ slot: 'helmet', rarity: 'magic', itemLevel: 1 }),
        EQ.generateEquipment({ slot: 'accessory', rarity: 'normal', itemLevel: 1 })
      ];
    }

    recomputeStats(false);
    document.getElementById('createScreen').classList.add('hidden');
    const firstBoot = !state.started;
    state.started = true;

    if (firstBoot) {
      initThree();
      bindInputs();
    } else {
      Char3D.ensureLoaded(state.player.classId);
    }
    buildSkillBar();
    setPlayerAnim('idle');
    loadMap('town');
    updateHud();
    if (firstBoot) requestAnimationFrame(gameLoop);
  }

  function bindUiControls() {
    document.querySelectorAll('.nav-btn').forEach(btn => btn.addEventListener('click', () => toggleModal(btn.dataset.modal)));
    document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
    document.getElementById('modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') closeModal(); });

    const _advHudEl = document.getElementById('advanceHudBtn');
    if (_advHudEl) _advHudEl.addEventListener('click', () => openModal('advance'));
    if (window.UI_ICONS_BUNDLE) {
      const _hpImg = document.getElementById('flaskHpImg');
      const _mpImg = document.getElementById('flaskMpImg');
      if (_hpImg && window.UI_ICONS_BUNDLE.flask_hp) _hpImg.src = window.UI_ICONS_BUNDLE.flask_hp;
      if (_mpImg && window.UI_ICONS_BUNDLE.flask_mp) _mpImg.src = window.UI_ICONS_BUNDLE.flask_mp;
    }
    document.getElementById('mapPillTop').addEventListener('click', () => openModal('map'));
    document.getElementById('zoneActionPill').addEventListener('click', () => {
      if (state.mapId === 'town') openModal('map'); else castTownPortal();
    });

    document.getElementById('btnPause').addEventListener('click', e => {
      state.paused = !state.paused;
      e.currentTarget.textContent = state.paused ? '▶' : 'II';
    });
    function togglePerfOverlay() {
      state._perfVisible = !state._perfVisible;
      const ov = document.getElementById('perfOverlay');
      const bt = document.getElementById('btnPerf');
      if (ov) ov.style.display = state._perfVisible ? 'block' : 'none';
      if (bt) bt.classList.toggle('active', !!state._perfVisible);
    }
    const _btnPerf = document.getElementById('btnPerf');
    if (_btnPerf) _btnPerf.addEventListener('click', togglePerfOverlay);
    window.addEventListener('keydown', (e) => { if (e.key === 'F8') { e.preventDefault(); togglePerfOverlay(); } });
    document.getElementById('btnMute').addEventListener('click', e => {
      W.SFX.muted = !W.SFX.muted;
      e.currentTarget.textContent = W.SFX.muted ? '靜' : '音';
      BGM.syncMute();
    });
    document.getElementById('btnRecenter').addEventListener('click', () => { state.camOffsetX = 0; state.camOffsetY = 0; });

    document.querySelectorAll('.ribbon-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        state.logFilter = tab.dataset.cat;
        document.querySelectorAll('.ribbon-tab').forEach(t => t.classList.toggle('active', t === tab));
        renderLog();
      });
    });

    document.getElementById('chatLog').addEventListener('click', e => {
      const link = e.target.closest('.log-item-link');
      if (link && link.dataset.uid) { state.selectedItemUid = link.dataset.uid; openModal('equip'); }
    });

    document.getElementById('btnAutoSkill').addEventListener('click', e => {
      state.autoSkill = !state.autoSkill;
      e.currentTarget.textContent = state.autoSkill ? '自動技：開' : '自動技：關';
    });
    document.getElementById('btnQuickSell').addEventListener('click', bulkSellLowRarity);
    document.getElementById('btnSave').addEventListener('click', () => openSaveSlotModal('manage'));
  }


  /* ==================== iPHONE / MOBILE TOUCH JOYSTICK, ACTION PAD & iOS AUDIO UNLOCK ==================== */
  function initMobileControls() {
    const unlockIOS = () => { W.SFX.init(); if (state.started) BGM.play(); };
    window.addEventListener('touchstart', unlockIOS, { passive: true, once: true });
    window.addEventListener('pointerdown', unlockIOS, { passive: true, once: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && state.started) {
        try { W.SFX.init(); } catch (_) {}
        setTimeout(resizeViewport, 120);
      }
    });

    document.addEventListener('click', (e) => {
      if (e.target.closest('button')) W.SFX.uiClick();
    });

    const joyZone = document.getElementById('mobileJoyZone');
    const _joyParent = joyZone ? joyZone.parentElement : null;
    const _isTouchLike = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || window.innerWidth <= 980;
    if (_joyParent && _isTouchLike) {
      const _fb = document.querySelector('.flask-bar');
      const _tb = document.querySelector('.tarot-qwer-bar');
      if (_fb) { _fb.classList.add('mob-stage-docked'); _joyParent.appendChild(_fb); }
      if (_tb) { _tb.classList.add('mob-stage-docked'); _joyParent.appendChild(_tb); }
    }
    const joyThumb = document.getElementById('mobileJoyThumb');
    if (joyZone && joyThumb) {
      let joyTouchId = null;
      const updateJoy = (clientX, clientY) => {
        const rect = joyZone.getBoundingClientRect();
        const maxR = Math.max(32, Math.round((rect.width || 112) * 0.37));
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const d = Math.hypot(dx, dy);
        if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
        joyThumb.style.transform = `translate(${dx}px, ${dy}px)`;
        state.joyX = dx / maxR;
        state.joyY = dy / maxR;
        state.joyActive = true;
      };
      const resetJoy = () => {
        joyTouchId = null;
        joyThumb.style.transform = 'translate(0px, 0px)';
        state.joyX = 0; state.joyY = 0; state.joyActive = false;
      };
      joyZone.addEventListener('touchstart', (e) => {
        e.preventDefault(); e.stopPropagation();
        W.SFX.init();
        if (joyTouchId === null && e.changedTouches.length > 0) {
          const t = e.changedTouches[0];
          joyTouchId = t.identifier;
          updateJoy(t.clientX, t.clientY);
        }
      }, { passive: false });
      joyZone.addEventListener('touchmove', (e) => {
        e.preventDefault(); e.stopPropagation();
        for (const t of e.changedTouches) {
          if (t.identifier === joyTouchId) { updateJoy(t.clientX, t.clientY); break; }
        }
      }, { passive: false });
      joyZone.addEventListener('touchend', (e) => {
        for (const t of e.changedTouches) { if (t.identifier === joyTouchId) { resetJoy(); break; } }
      });
      joyZone.addEventListener('touchcancel', resetJoy);
    }

    const atkBtn = (document.getElementById('mobTarotBtn') && document.getElementById('mobTarotBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); W.SFX.init(); castTarotSkill(); }), document.getElementById('mobBtnAtk'));
    if (atkBtn) {
      const doAtk = (e) => {
        e.preventDefault(); e.stopPropagation();
        W.SFX.init();
        if (!state.started || state.activeModal) return;
        const p = state.player;
        for (const im of state.interactMeshes) {
          if (Math.hypot(im.data.x - p.x, im.data.y - p.y) < 120) {
            if (im.data.action === 'town') loadMap('town');
            else if (im.data.action && im.data.action.startsWith('goto:')) loadMap(im.data.action.slice(5));
            else openModal(im.data.action);
            return;
          }
        }
        const near = findNearestMonster(p.x, p.y, 440);
        if (near) {
          p.targetMonsterId = near.id;
          updateTargetBar(near);
          castSkill(0, near.x, near.y);
        } else {
          castSkill(0, p.x + Math.sin(p.rotY || 0) * 120, p.y + Math.cos(p.rotY || 0) * 120);
        }
      };
      atkBtn.addEventListener('touchstart', doAtk, { passive: false });
      atkBtn.addEventListener('click', doAtk);
    }

    document.querySelectorAll('.mob-sk-btn').forEach(btn => {
      const idx = parseInt(btn.dataset.sk, 10);
      const fire = (e) => {
        e.preventDefault(); e.stopPropagation();
        W.SFX.init();
        if (!state.started || state.activeModal) return;
        const p = state.player;
        const near = findNearestMonster(p.x, p.y, 480);
        if (near) castSkill(idx, near.x, near.y);
        else castSkill(idx, p.x + Math.sin(p.rotY || 0) * 140, p.y + Math.cos(p.rotY || 0) * 140);
      };
      btn.addEventListener('touchstart', fire, { passive: false });
      btn.addEventListener('click', fire);
    });

    const mobSaveBtn = document.getElementById('mobSaveBtn');
    if (mobSaveBtn) {
      mobSaveBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        W.SFX.init();
        openSaveSlotModal('manage');
      });
    }
    const mobAutoBtn = document.getElementById('mobAutoBtn');
    const deskAutoBtn = document.getElementById('btnAutoSkill');
    if (mobAutoBtn) {
      const syncMobAuto = () => {
        mobAutoBtn.classList.toggle('active', !!state.autoSkill);
        mobAutoBtn.textContent = state.autoSkill ? '自動:開' : '自動';
      };
      mobAutoBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        W.SFX.init();
        if (deskAutoBtn) deskAutoBtn.click();
        else state.autoSkill = !state.autoSkill;
        syncMobAuto();
      });
      if (deskAutoBtn) deskAutoBtn.addEventListener('click', () => setTimeout(syncMobAuto, 0));
      syncMobAuto();
    }

    const logToggle = document.getElementById('mobLogToggle');
    const parchPanel = document.querySelector('.parchment-panel');
    if (logToggle && parchPanel) {
      logToggle.addEventListener('click', () => {
        parchPanel.classList.toggle('mob-open');
        logToggle.textContent = parchPanel.classList.contains('mob-open') ? '收起' : '日誌';
      });
    }

    const cvs = document.getElementById('gameCanvas');
    if (cvs) {
      let pinchDist = 0;
      cvs.addEventListener('touchstart', (e) => {
        if (e.touches.length === 2) {
          pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          state.mouseDownLeft = false;
        }
      }, { passive: true });
      cvs.addEventListener('touchmove', (e) => {
        if (e.touches.length === 2 && pinchDist > 0) {
          e.preventDefault();
          const nd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          const ratio = nd / pinchDist;
          pinchDist = nd;
          state.zoom = Math.max(0.68, Math.min(1.45, state.zoom * ratio));
        }
      }, { passive: false });
      cvs.addEventListener('touchend', () => { pinchDist = 0; });
    }
  }

  window.addEventListener('load', () => {
    initMobileControls();
    preloadAssets();
    bindUiControls();
    initCreateScreen();
  });
})();
