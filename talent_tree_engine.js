/* PoE-Style 180-Node Greek Pantheon Talent Constellation (Heracles / Hermes / Athena) */
(function (global) {
  'use strict';

  const GODS = {
    str: { id: 'str', name: '凱爾戈斯', attr: '力', color: '#E84A4A', light: '#FF9B9B', angleDeg: -90 },
    dex: { id: 'dex', name: '維絲拉',   attr: '敏', color: '#38D97C', light: '#8DFFC0', angleDeg: 30  },
    int: { id: 'int', name: '奧羅倫',   attr: '智', color: '#459BFF', light: '#9ACCFF', angleDeg: 150 }
  };

  const MINOR_POOLS = {
    str: [
      { name: '巨力脈動', gain: '力量 +6', stats: { str: 6 } },
      { name: '蠻荒血脈', gain: '最大生命 +28', stats: { maxHp: 28 } },
      { name: '重鋼鍛體', gain: '護甲值 +32', stats: { armor: 32 } },
      { name: '剛猛劈斬', gain: '物理傷害 +8%', stats: { physPct: 8 } },
      { name: '戰神氣魄', gain: '技能範圍 +4%', stats: { aoePct: 4 } },
      { name: '不滅生機', gain: '每秒回血 +4', stats: { lifeRegen: 4 } }
    ],
    dex: [
      { name: '疾風步伐', gain: '敏捷 +6', stats: { dex: 6 } },
      { name: '迅捷反射', gain: '攻速與施速 +5%', stats: { atkSpdPct: 5 } },
      { name: '幻影閃身', gain: '閃避值 +34', stats: { evasion: 34 } },
      { name: '鷹眼弱點', gain: '暴擊率 +4%', stats: { critPct: 4 } },
      { name: '輕盈羽靴', gain: '移動速度 +4%', stats: { moveSpdPct: 4 } },
      { name: '穿透箭勢', gain: '全傷害 +6%、暴擊傷害 +8%', stats: { dmgPct: 6, critDmgPct: 8 } }
    ],
    int: [
      { name: '神聖啟迪', gain: '智力 +6', stats: { intel: 6 } },
      { name: '秘法湧泉', gain: '最大魔力 +24', stats: { maxMp: 24 } },
      { name: '聖盾織紋', gain: '能量護盾 +26', stats: { es: 26 } },
      { name: '奧術共振', gain: '法術傷害 +8%', stats: { spellPct: 8 } },
      { name: '戰術冷靜', gain: '技能冷卻縮短 +4%', stats: { cdrPct: 4 } },
      { name: '神域抗性', gain: '全元素抗性 +5%', stats: { allRes: 5 } }
    ]
  };

  const NOTABLE_POOLS = {
    str: [
      { name: '燼鐵堅甲',   gain: '護甲值 +95、最大生命 +65', stats: { armor: 95, maxHp: 65 } },
      { name: '星核再生', gain: '每秒回血 +14、最大生命 +50', stats: { lifeRegen: 14, maxHp: 50 } },
      { name: '凱爾戈斯重錘', gain: '物理傷害 +22%、力量 +14', stats: { physPct: 22, str: 14 } },
      { name: '裂地衝擊',   gain: '技能範圍 +12%、物理傷害 +14%', stats: { aoePct: 12, physPct: 14 } },
      { name: '熔爐脊骨',   gain: '力量 +20、護甲值 +60', stats: { str: 20, armor: 60 } },
      { name: '狂血沸騰',   gain: '物理傷害 +18%、攻速 +8%', stats: { physPct: 18, atkSpdPct: 8 } },
      { name: '鐵壁誓言',   gain: '護甲值 +110、全元素抗性 +8%', stats: { armor: 110, allRes: 8 } },
      { name: '巨人握力',   gain: '物理傷害 +20%、暴擊傷害 +18%', stats: { physPct: 20, critDmgPct: 18 } },
      { name: '戰魂不滅',   gain: '最大生命 +110、每秒回血 +10', stats: { maxHp: 110, lifeRegen: 10 } },
      { name: '震盪波紋',   gain: '技能範圍 +15%、力量 +12', stats: { aoePct: 15, str: 12 } },
      { name: '鋼鐵意志',   gain: '護甲值 +80、技能冷卻縮短 +6%', stats: { armor: 80, cdrPct: 6 } },
      { name: '太初血統',   gain: '力量 +18、最大生命 +85', stats: { str: 18, maxHp: 85 } }
    ],
    dex: [
      { name: '裂風羽履',   gain: '移動速度 +12%、閃避值 +90', stats: { moveSpdPct: 12, evasion: 90 } },
      { name: '渡影雙閃',   gain: '攻速與施速 +16%、敏捷 +12', stats: { atkSpdPct: 16, dex: 12 } },
      { name: '致命破綻',   gain: '暴擊率 +12%、暴擊傷害 +25%', stats: { critPct: 12, critDmgPct: 25 } },
      { name: '風行者直覺', gain: '閃避值 +115、移動速度 +8%', stats: { evasion: 115, moveSpdPct: 8 } },
      { name: '連環刺擊',   gain: '攻速 +14%、全傷害 +12%', stats: { atkSpdPct: 14, dmgPct: 12 } },
      { name: '星海詭步',   gain: '物品稀有度 +20%、敏捷 +16', stats: { iirPct: 20, dex: 16 } },
      { name: '極速節拍',   gain: '技能冷卻縮短 +10%、攻速 +10%', stats: { cdrPct: 10, atkSpdPct: 10 } },
      { name: '穿透風刃',   gain: '暴擊率 +10%、全傷害 +15%', stats: { critPct: 10, dmgPct: 15 } },
      { name: '銀翼迴避',   gain: '閃避值 +95、全元素抗性 +8%', stats: { evasion: 95, allRes: 8 } },
      { name: '流風斬影',   gain: '攻速 +18%、移動速度 +6%', stats: { atkSpdPct: 18, moveSpdPct: 6 } },
      { name: '維絲拉賜福',   gain: '藥劑充能效率 +20%、敏捷 +14', stats: { flaskPct: 20, dex: 14 } },
      { name: '瞬殺之眼',   gain: '暴擊傷害 +35%、暴擊率 +8%', stats: { critDmgPct: 35, critPct: 8 } }
    ],
    int: [
      { name: '盲眼先知', gain: '智力 +18、暴擊率 +9%', stats: { intel: 18, critPct: 9 } },
      { name: '織星秘火',   gain: '法術傷害 +24%、最大魔力 +50', stats: { spellPct: 24, maxMp: 50 } },
      { name: '神盾編織',   gain: '能量護盾 +95、全元素抗性 +10%', stats: { es: 95, allRes: 10 } },
      { name: '戰略算計',   gain: '技能冷卻縮短 +12%、智力 +14', stats: { cdrPct: 12, intel: 14 } },
      { name: '廣域星陣',   gain: '技能範圍 +14%、法術傷害 +14%', stats: { aoePct: 14, spellPct: 14 } },
      { name: '奧術潮汐',   gain: '最大魔力 +85、法術傷害 +18%', stats: { maxMp: 85, spellPct: 18 } },
      { name: '星海祝福', gain: '全元素抗性 +14%、能量護盾 +65', stats: { allRes: 14, es: 65 } },
      { name: '萬神共鳴',   gain: '全傷害 +16%、技能冷卻縮短 +8%', stats: { dmgPct: 16, cdrPct: 8 } },
      { name: '星淵法典',   gain: '智力 +22、最大魔力 +60', stats: { intel: 22, maxMp: 60 } },
      { name: '秘儀貫穿',   gain: '法術傷害 +22%、暴擊傷害 +20%', stats: { spellPct: 22, critDmgPct: 20 } },
      { name: '神殿結界',   gain: '能量護盾 +115、最大生命 +45', stats: { es: 115, maxHp: 45 } },
      { name: '智慧冠冕',   gain: '智力 +16、技能範圍 +12%', stats: { intel: 16, aoePct: 12 } }
    ]
  };

  // Rebalanced Keystones (strong GAIN, fair playable LOST!)
  const KEYSTONE_POOLS = {
    str: [
      { name: '燼鐵神軀',     gain: '護甲值 +45%、最大生命 +18%',         lost: '移動速度 -6%、閃避值 -25%',  stats: { armorPct: 45, maxHpPct: 18, moveSpdPct: -6, evasionPct: -25 } },
      { name: '熔核試煉・血怒', gain: '物理傷害 +36%、擊殺回血 +4%',         lost: '生命藥劑回復量 -15%',        stats: { physPct: 36, killHealPct: 4, flaskHpPct: -15 } },
      { name: '斷岳巨神',       gain: '技能範圍 +28%、重擊額外擊退',         lost: '攻擊與施放速度 -8%',         stats: { aoePct: 28, atkSpdPct: -8 } },
      { name: '不滅燼王',       gain: '低生命時全傷害 +40%',                 lost: '護甲值 -12%',                stats: { lowHpDmgPct: 40, armorPct: -12 } }
    ],
    dex: [
      { name: '裂風幻步',       gain: '閃避值 +45%、移動速度 +18%',          lost: '護甲值 -18%',                stats: { evasionPct: 45, moveSpdPct: 18, armorPct: -18 } },
      { name: '渡影之刃・連閃',   gain: '攻速與施速 +26%、投射物 +1',          lost: '單次技能傷害 -8%',           stats: { atkSpdPct: 26, projAdd: 1, dmgPct: -8 } },
      { name: '虛空獵眼',       gain: '暴擊率 +20%、暴擊傷害 +30%',          lost: '非暴擊傷害 -15%',            stats: { critPct: 20, critDmgPct: 30, nonCritPct: -15 } },
      { name: '逐星疾行',       gain: '技能冷卻縮短 20%、藥劑充能 +30%',     lost: '技能魔力消耗 +12%',          stats: { cdrPct: 20, flaskPct: 30, mpCostPct: 12 } }
    ],
    int: [
      { name: '蒼穹星盾',     gain: '能量護盾 +55%、全元素抗性 +18%',      lost: '最大生命 -10%',              stats: { esPct: 55, allRes: 18, maxHpPct: -10 } },
      { name: '星軌超載',       gain: '法術傷害 +38%、技能範圍 +20%',        lost: '技能魔力消耗 +15%',          stats: { spellPct: 38, aoePct: 20, mpCostPct: 15 } },
      { name: '萬象推演',       gain: '技能冷卻縮短 18%、護盾 +45',          lost: '物理傷害 -15%',              stats: { cdrPct: 18, es: 45, physPct: -15 } },
      { name: '奧羅倫的凝視',   gain: '暴擊傷害 +35%、暴擊率 +14%',          lost: '全元素抗性 -8%',             stats: { critDmgPct: 35, critPct: 14, allRes: -8 } }
    ]
  };

  // 3 Dual-God Fusion Keystones (unlock when both adjacent gods >= 25; balanced 3rd God's Wrath!)
  const FUSION_DEFS = [
    {
      id: 'fusion_str_int', godA: 'str', godB: 'int', wrathGod: 'dex', angleDeg: -150,
      name: '星鑄神諭・萬神裁決者',
      subtitle: '凱爾戈斯 × 奧羅倫',
      gain: '全技能傷害 +35%、技能範圍 +22%、最大生命與護盾 +18%',
      lost: '【維絲拉的仇視】移動速度 -10%、閃避值 -25%',
      stats: { dmgPct: 35, aoePct: 22, maxHpPct: 18, esPct: 18, moveSpdPct: -10, evasionPct: -25 }
    },
    {
      id: 'fusion_str_dex', godA: 'str', godB: 'dex', wrathGod: 'int', angleDeg: -30,
      name: '燼嵐神諭・裂空戰尊',
      subtitle: '凱爾戈斯 × 維絲拉',
      gain: '物理傷害 +40%、攻速 +20%、暴擊率 +16%',
      lost: '【奧羅倫的仇視】最大魔力 -18%、法術傷害 -20%',
      stats: { physPct: 40, atkSpdPct: 20, critPct: 16, maxMpPct: -18, spellPct: -20 }
    },
    {
      id: 'fusion_int_dex', godA: 'int', godB: 'dex', wrathGod: 'str', angleDeg: 90,
      name: '星影神諭・時空織命者',
      subtitle: '奧羅倫 × 維絲拉',
      gain: '技能冷卻縮短 24%、投射物 +2、法術傷害 +30%',
      lost: '【凱爾戈斯的仇視】護甲值 -22%、最大生命 -10%',
      stats: { cdrPct: 24, projAdd: 2, spellPct: 30, armorPct: -22, maxHpPct: -10 }
    }
  ];

  // Build exact 180-node constellation graph
  const nodes = [];
  const nodeMap = {};
  const edges = [];

  function addNode(n) { nodes.push(n); nodeMap[n.id] = n; return n; }
  function addEdge(a, b, isBridge) { edges.push({ a, b, isBridge: !!isBridge }); }
  function polar(r, deg) {
    const rad = deg * Math.PI / 180;
    return { x: Math.cos(rad) * r, y: Math.sin(rad) * r };
  }

  const sectorAnchors = {};
  for (const gKey of ['str', 'dex', 'int']) {
    const baseA = GODS[gKey].angleDeg;
    const stPos = polar(126, baseA);
    const startNode = addNode({
      id: `${gKey}_start`, god: gKey, tier: 'start', x: stPos.x, y: stPos.y,
      name: gKey === 'str' ? '凱爾戈斯・燼鐵之血' : (gKey === 'dex' ? '維絲拉・裂風之翼' : '奧羅倫・織星之瞳'),
      gain: gKey === 'str' ? '力量 +15、最大生命 +60' : (gKey === 'dex' ? '敏捷 +15、攻速 +10%' : '智力 +15、法術傷害 +15%'),
      lost: null,
      stats: gKey === 'str' ? { str: 15, maxHp: 60 } : (gKey === 'dex' ? { dex: 15, atkSpdPct: 10 } : { intel: 15, spellPct: 15 })
    });

    let mIdx = 0, nIdx = 0, kIdx = 0;
    const nextMinor = () => MINOR_POOLS[gKey][(mIdx++) % MINOR_POOLS[gKey].length];
    const nextNotable = () => NOTABLE_POOLS[gKey][(nIdx++) % NOTABLE_POOLS[gKey].length];
    const nextKeystone = () => KEYSTONE_POOLS[gKey][(kIdx++) % KEYSTONE_POOLS[gKey].length];

    const r1 = [-30, -20, -10, 0, 10, 20, 30].map((off, i) => {
      const isNot = (i === 1 || i === 5);
      const tpl = isNot ? nextNotable() : nextMinor();
      const pos = polar(216 + (i % 2 === 0 ? 0 : 12), baseA + off);
      return addNode({ id: `${gKey}_r1_${i}`, god: gKey, tier: isNot ? 'notable' : 'minor', x: pos.x, y: pos.y, name: tpl.name, gain: tpl.gain, lost: null, stats: tpl.stats });
    });
    addEdge(startNode.id, r1[2].id); addEdge(startNode.id, r1[3].id); addEdge(startNode.id, r1[4].id);
    for (let i = 0; i < r1.length - 1; i++) addEdge(r1[i].id, r1[i + 1].id);

    const r2 = [];
    for (let i = 0; i < 17; i++) {
      const off = -44 + i * 5.5;
      const isNot = (i === 2 || i === 6 || i === 10 || i === 14);
      const tpl = isNot ? nextNotable() : nextMinor();
      const pos = polar(312 + (isNot ? 14 : (i % 2 === 0 ? -6 : 6)), baseA + off);
      r2.push(addNode({ id: `${gKey}_r2_${i}`, god: gKey, tier: isNot ? 'notable' : 'minor', x: pos.x, y: pos.y, name: tpl.name, gain: tpl.gain, lost: null, stats: tpl.stats }));
    }
    for (let i = 0; i < r2.length - 1; i++) addEdge(r2[i].id, r2[i + 1].id);
    [[0, 2], [1, 4], [2, 6], [3, 8], [4, 10], [5, 12], [6, 14]].forEach(([a, b]) => addEdge(r1[a].id, r2[b].id));

    const r3 = [];
    for (let i = 0; i < 20; i++) {
      const off = -47.5 + i * 5.0;
      const isNot = (i === 3 || i === 8 || i === 11 || i === 16);
      const tpl = isNot ? nextNotable() : nextMinor();
      const pos = polar(422 + (isNot ? 16 : (i % 2 === 0 ? -7 : 7)), baseA + off);
      r3.push(addNode({ id: `${gKey}_r3_${i}`, god: gKey, tier: isNot ? 'notable' : 'minor', x: pos.x, y: pos.y, name: tpl.name, gain: tpl.gain, lost: null, stats: tpl.stats }));
    }
    for (let i = 0; i < r3.length - 1; i++) addEdge(r3[i].id, r3[i + 1].id);
    [[0, 1], [2, 3], [4, 5], [6, 8], [8, 9], [8, 10], [10, 11], [12, 14], [14, 16], [16, 18]].forEach(([a, b]) => addEdge(r2[a].id, r3[b].id));

    const r4 = [];
    const r4Layout = [
      { off: -40, rad: 502, tier: 'minor',    parent: 2 },
      { off: -33, rad: 546, tier: 'keystone', parent: 0, pIsR4: true },
      { off: -25, rad: 502, tier: 'minor',    parent: 5 },
      { off: -17, rad: 515, tier: 'notable',  parent: 6 },
      { off: -11, rad: 560, tier: 'keystone', parent: 3, pIsR4: true },
      { off: -5,  rad: 508, tier: 'minor',    parent: 8 },
      { off: 0,   rad: 490, tier: 'minor',    parent: 9 },
      { off: 5,   rad: 508, tier: 'minor',    parent: 11 },
      { off: 11,  rad: 560, tier: 'keystone', parent: 10, pIsR4: true },
      { off: 17,  rad: 515, tier: 'notable',  parent: 13 },
      { off: 25,  rad: 502, tier: 'minor',    parent: 14 },
      { off: 33,  rad: 546, tier: 'keystone', parent: 12, pIsR4: true },
      { off: 40,  rad: 502, tier: 'minor',    parent: 17 },
      { off: 0,   rad: 542, tier: 'minor',    parent: 6, pIsR4: true }
    ];
    r4Layout.forEach((spec, i) => {
      const tpl = spec.tier === 'keystone' ? nextKeystone() : (spec.tier === 'notable' ? nextNotable() : nextMinor());
      const pos = polar(spec.rad, baseA + spec.off);
      r4.push(addNode({ id: `${gKey}_r4_${i}`, god: gKey, tier: spec.tier, x: pos.x, y: pos.y, name: tpl.name, gain: tpl.gain, lost: tpl.lost || null, stats: tpl.stats }));
    });
    r4Layout.forEach((spec, i) => { if (!spec.pIsR4) addEdge(r3[spec.parent].id, r4[i].id); });
    addEdge(r4[0].id, r4[1].id); addEdge(r4[2].id, r4[1].id);
    addEdge(r4[3].id, r4[4].id); addEdge(r4[5].id, r4[4].id);
    addEdge(r4[5].id, r4[6].id); addEdge(r4[6].id, r4[7].id); addEdge(r4[6].id, r4[13].id);
    addEdge(r4[7].id, r4[8].id); addEdge(r4[9].id, r4[8].id);
    addEdge(r4[10].id, r4[11].id); addEdge(r4[12].id, r4[11].id);

    sectorAnchors[gKey] = {
      leftInner: r1[0].id, rightInner: r1[r1.length - 1].id,
      leftMid: r2[0].id, rightMid: r2[r2.length - 1].id,
      leftOuter: r3[0].id, rightOuter: r3[r3.length - 1].id
    };
  }

  addEdge(sectorAnchors.str.rightInner, sectorAnchors.dex.leftInner, true);
  addEdge(sectorAnchors.dex.rightInner, sectorAnchors.int.leftInner, true);
  addEdge(sectorAnchors.int.rightInner, sectorAnchors.str.leftInner, true);

  for (const fd of FUSION_DEFS) {
    const pos = polar(392, fd.angleDeg);
    addNode({
      id: fd.id, god: 'fusion', godA: fd.godA, godB: fd.godB, wrathGod: fd.wrathGod,
      tier: 'fusion', x: pos.x, y: pos.y, name: fd.name, subtitle: fd.subtitle,
      gain: fd.gain, lost: fd.lost, stats: fd.stats
    });
    if (fd.id === 'fusion_str_dex') {
      addEdge(sectorAnchors.str.rightMid, fd.id, true); addEdge(sectorAnchors.str.rightOuter, fd.id, true);
      addEdge(sectorAnchors.dex.leftMid, fd.id, true);  addEdge(sectorAnchors.dex.leftOuter, fd.id, true);
    } else if (fd.id === 'fusion_int_dex') {
      addEdge(sectorAnchors.dex.rightMid, fd.id, true); addEdge(sectorAnchors.dex.rightOuter, fd.id, true);
      addEdge(sectorAnchors.int.leftMid, fd.id, true);  addEdge(sectorAnchors.int.leftOuter, fd.id, true);
    } else if (fd.id === 'fusion_str_int') {
      addEdge(sectorAnchors.int.rightMid, fd.id, true); addEdge(sectorAnchors.int.rightOuter, fd.id, true);
      addEdge(sectorAnchors.str.leftMid, fd.id, true);  addEdge(sectorAnchors.str.leftOuter, fd.id, true);
    }
  }

  const adj = {};
  for (const n of nodes) adj[n.id] = [];
  for (const e of edges) { adj[e.a].push(e.b); adj[e.b].push(e.a); }

  function getGodCounts(allocatedSet) {
    const c = { str: 0, dex: 0, int: 0, fusion: 0 };
    for (const id of allocatedSet) {
      const n = nodeMap[id];
      if (n && c[n.god] !== undefined) c[n.god]++;
    }
    return c;
  }

  function getComputedBonuses(allocatedIds) {
    const out = {};
    for (const id of (allocatedIds || [])) {
      const n = nodeMap[id];
      if (!n || !n.stats) continue;
      for (const k in n.stats) out[k] = (out[k] || 0) + n.stats[k];
    }
    return out;
  }

  /* ==================== ENGRAVED GREEK PANTHEON EMBLEMS (NO SECTOR TEXT LABELS!) ==================== */
  function drawHeraclesEmblem(ctx, x, y, sc) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.strokeStyle = 'rgba(232, 74, 74, 0.28)';
    ctx.fillStyle = 'rgba(232, 74, 74, 0.08)';
    ctx.lineWidth = 2.6;
    // Outer engraved medallion ring
    ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Stylized Nemean Lion Mane Sunburst
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const r = i % 2 === 0 ? 74 : 52;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.stroke();
    // Stylized Geometric Lion Face + Crown
    ctx.beginPath();
    ctx.moveTo(-28, -22); ctx.lineTo(0, -38); ctx.lineTo(28, -22);
    ctx.lineTo(34, 14); ctx.lineTo(0, 40); ctx.lineTo(-34, 14);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Fierce eyes & nose bridge
    ctx.beginPath();
    ctx.moveTo(-20, -6); ctx.lineTo(-7, -2); ctx.moveTo(20, -6); ctx.lineTo(7, -2);
    ctx.moveTo(0, -14); ctx.lineTo(0, 12); ctx.lineTo(-10, 20); ctx.moveTo(0, 12); ctx.lineTo(10, 20);
    ctx.stroke();
    ctx.restore();
  }

  function drawHermesEmblem(ctx, x, y, sc) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.strokeStyle = 'rgba(56, 217, 124, 0.28)';
    ctx.fillStyle = 'rgba(56, 217, 124, 0.08)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Central Caduceus Staff
    ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(0, 62); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -58, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Spread Wings at Top
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 6, -42);
      ctx.quadraticCurveTo(dir * 42, -62, dir * 68, -36);
      ctx.quadraticCurveTo(dir * 46, -24, dir * 10, -24);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(dir * 12, -28); ctx.lineTo(dir * 52, -32);
      ctx.moveTo(dir * 12, -22); ctx.lineTo(dir * 40, -18);
      ctx.stroke();
    }
    // Twin Intertwined Serpents
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, 52);
      ctx.bezierCurveTo(dir * 34, 34, -dir * 34, 14, 0, -4);
      ctx.bezierCurveTo(dir * 28, -18, -dir * 20, -30, dir * 10, -38);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawAthenaEmblem(ctx, x, y, sc) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.strokeStyle = 'rgba(69, 155, 255, 0.28)';
    ctx.fillStyle = 'rgba(69, 155, 255, 0.08)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Owl of Athena + Aegis Crest
    ctx.beginPath();
    ctx.moveTo(-34, -36); ctx.lineTo(-14, -22); ctx.lineTo(14, -22); ctx.lineTo(34, -36);
    ctx.lineTo(42, 6); ctx.quadraticCurveTo(32, 44, 0, 56);
    ctx.quadraticCurveTo(-32, 44, -42, 6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Large Wise Owl Eyes
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.arc(dir * 16, -6, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(dir * 16, -6, 4, 0, Math.PI * 2); ctx.fill();
    }
    // Beak & Feathered Chest Shield
    ctx.beginPath();
    ctx.moveTo(-6, 4); ctx.lineTo(6, 4); ctx.lineTo(0, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-20, 26); ctx.lineTo(0, 38); ctx.lineTo(20, 26);
    ctx.moveTo(-14, 36); ctx.lineTo(0, 46); ctx.lineTo(14, 36);
    ctx.stroke();
    ctx.restore();
  }

  function drawMiniSymbol(ctx, god, r, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.8;
    if (god === 'str') {
      // Sword / Crown spike
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, r * 0.25); ctx.lineTo(-r * 0.35, -r * 0.32);
      ctx.lineTo(0, -r * 0.08); ctx.lineTo(r * 0.35, -r * 0.32);
      ctx.lineTo(r * 0.42, r * 0.25); ctx.closePath(); ctx.stroke();
    } else if (god === 'dex') {
      // Twin Wings
      ctx.beginPath();
      ctx.moveTo(0, r * 0.35); ctx.lineTo(0, -r * 0.38);
      ctx.moveTo(0, -r * 0.12); ctx.quadraticCurveTo(-r * 0.42, -r * 0.38, -r * 0.52, -r * 0.04);
      ctx.moveTo(0, -r * 0.12); ctx.quadraticCurveTo(r * 0.42, -r * 0.38, r * 0.52, -r * 0.04);
      ctx.stroke();
    } else if (god === 'int') {
      // Owl Eye / Star
      ctx.beginPath();
      ctx.moveTo(-r * 0.46, 0); ctx.quadraticCurveTo(0, -r * 0.42, r * 0.46, 0);
      ctx.quadraticCurveTo(0, r * 0.42, -r * 0.46, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* ==================== POE-MINIMALIST FULL-CANVAS MODAL CONTROLLER ==================== */
  let rafId = null;
  let activeCleanup = null;

  function unmount() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (activeCleanup) { activeCleanup(); activeCleanup = null; }
  }

  function mount(containerEl, opts) {
    unmount();
    const getMaxPoints = opts.getMaxPoints;
    const allocatedSet = opts.allocatedSet;
    const onChange = opts.onChange || (() => {});
    const onToast = opts.onToast || (() => {});
    const onClose = opts.onClose || (() => {});

    containerEl.innerHTML = `
      <div class="poe-tree-shell" id="poeTreeShell">
        <canvas id="poeTreeCanvas"></canvas>

        <!-- Minimal PoE Top Floating Bar -->
        <div class="poe-tree-top">
          <div class="poe-pts-crest">
            <span style="color:#B8A88C;font-size:11px;">天賦點</span>
            <strong id="poePtsRemain" style="color:#FFE8A3;font-size:16px;font-family:Georgia,serif;">0</strong>
            <span style="color:#857865;font-size:11px;">/ <span id="poePtsMax">1</span></span>
          </div>
          <div class="poe-god-dots">
            <span style="color:#FF8C8C">● <b id="poeCntStr">0</b></span>
            <span style="color:#78FFB0">● <b id="poeCntDex">0</b></span>
            <span style="color:#82BEFF">● <b id="poeCntInt">0</b></span>
          </div>
          <input type="text" class="poe-search-input" id="poeTreeSearch" placeholder="搜尋天賦（如：暴擊、範圍、融合）">
          <button class="poe-mini-btn" id="poeBtnCenter" title="置中全景">全景</button>
          <button class="poe-mini-btn danger" id="poeBtnReset">重置</button>
          <button class="poe-mini-btn" id="poeBtnClose" title="關閉">×</button>
        </div>

        <!-- Bottom-Left Collapsible Summary Pill (Unobtrusive PoE Style) -->
        <div class="poe-tree-bottom-left">
          <button class="poe-mini-btn" id="poeToggleStats">屬性總覽</button>
          <div class="poe-stats-drawer" id="poeStatsDrawer" style="display:none;"></div>
        </div>

        <!-- Bottom-Right Zoom -->
        <div class="poe-tree-zoom">
          <button class="poe-mini-btn" id="poeZoomOut">−</button>
          <button class="poe-mini-btn" id="poeZoomIn">+</button>
        </div>

        <div class="poe-tree-tooltip" id="poeTreeTooltip"></div>
      </div>
    `;

    const shell = containerEl.querySelector('#poeTreeShell');
    const canvas = containerEl.querySelector('#poeTreeCanvas');
    const ctx = canvas.getContext('2d');
    const tt = containerEl.querySelector('#poeTreeTooltip');
    const searchInput = containerEl.querySelector('#poeTreeSearch');
    const drawer = containerEl.querySelector('#poeStatsDrawer');

    let cw = 800, ch = 560, dpr = 1;
    let camX = 0, camY = -8, camScale = 0.56;
    let targetCamX = 0, targetCamY = -8, targetScale = 0.56;
    let isDragging = false, dragMoved = false, dragSX = 0, dragSY = 0, camSX = 0, camSY = 0;
    let hoveredId = null;
    let searchQuery = '';

    const stars = Array.from({ length: 130 }, () => ({
      x: (Math.random() - 0.5) * 2000, y: (Math.random() - 0.5) * 2000,
      r: 0.7 + Math.random() * 1.4, a: 0.16 + Math.random() * 0.45, ph: Math.random() * 6.28
    }));

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cw = Math.max(320, shell.clientWidth);
      ch = Math.max(260, shell.clientHeight);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
    }
    resize();

    function isFusionUnlocked(n) {
      if (n.tier !== 'fusion') return true;
      const c = getGodCounts(allocatedSet);
      return c[n.godA] >= 25 && c[n.godB] >= 25;
    }
    function canAllocate(id) {
      if (allocatedSet.has(id)) return false;
      if (allocatedSet.size >= getMaxPoints()) return false;
      const n = nodeMap[id];
      if (!n) return false;
      if (n.tier === 'fusion') return isFusionUnlocked(n) && adj[id].some(nb => allocatedSet.has(nb));
      if (allocatedSet.size === 0) return n.tier === 'start';
      if (n.tier === 'start') return true;
      return adj[id].some(nb => allocatedSet.has(nb));
    }
    function canRefund(id) {
      if (!allocatedSet.has(id)) return false;
      if (allocatedSet.size === 1) return true;
      const next = new Set(allocatedSet);
      next.delete(id);
      const c = getGodCounts(next);
      for (const nid of next) {
        const nd = nodeMap[nid];
        if (nd.tier === 'fusion' && (c[nd.godA] < 25 || c[nd.godB] < 25)) return false;
      }
      const starts = [...next].filter(nid => nodeMap[nid].tier === 'start');
      if (!starts.length) return false;
      const vis = new Set(starts), q = [...starts];
      while (q.length) {
        const cur = q.shift();
        for (const nb of adj[cur]) if (next.has(nb) && !vis.has(nb)) { vis.add(nb); q.push(nb); }
      }
      return vis.size === next.size;
    }

    function refreshTopHud() {
      const mx = getMaxPoints();
      const c = getGodCounts(allocatedSet);
      containerEl.querySelector('#poePtsRemain').textContent = Math.max(0, mx - allocatedSet.size);
      containerEl.querySelector('#poePtsMax').textContent = mx;
      containerEl.querySelector('#poeCntStr').textContent = c.str;
      containerEl.querySelector('#poeCntDex').textContent = c.dex;
      containerEl.querySelector('#poeCntInt').textContent = c.int;

      if (drawer.style.display !== 'none') renderStatsDrawer();
    }

    const STAT_LBL = {
      str: ['力量', ''], dex: ['敏捷', ''], intel: ['智力', ''],
      maxHp: ['最大生命', ''], maxHpPct: ['最大生命', '%'],
      maxMp: ['最大魔力', ''], maxMpPct: ['最大魔力', '%'],
      es: ['能量護盾', ''], esPct: ['能量護盾', '%'],
      armor: ['護甲值', ''], armorPct: ['護甲值', '%'],
      evasion: ['閃避值', ''], evasionPct: ['閃避值', '%'],
      physPct: ['物理傷害', '%'], spellPct: ['法術傷害', '%'], dmgPct: ['技能總傷害', '%'],
      atkSpdPct: ['攻速與施速', '%'], critPct: ['暴擊率', '%'], critDmgPct: ['暴擊傷害', '%'],
      aoePct: ['技能範圍', '%'], cdrPct: ['冷卻縮短', '%'],
      moveSpdPct: ['移動速度', '%'], allRes: ['全元素抗性', '%'],
      lifeRegen: ['每秒回血', ''], projAdd: ['投射物', ''],
      flaskPct: ['藥劑充能', '%'], iirPct: ['物品稀有度', '%'],
      mpCostPct: ['技能魔耗', '%'], nonCritPct: ['非暴擊傷害', '%']
    };

    function renderStatsDrawer() {
      const b = getComputedBonuses(allocatedSet);
      const entries = Object.entries(b).filter(([, v]) => v !== 0);
      if (!entries.length) {
        drawer.innerHTML = '<div style="color:#9E927E;font-size:11.5px;">尚未分配天賦點</div>';
        return;
      }
      drawer.innerHTML = entries.map(([k, v]) => {
        const [lbl, suf] = STAT_LBL[k] || [k, ''];
        const isNeg = (k === 'mpCostPct') ? v > 0 : v < 0;
        return `<div style="display:flex;justify-content:space-between;gap:14px;font-size:11.5px;padding:2px 0;">
          <span style="color:#CFC2A8">${lbl}</span>
          <strong style="color:${isNeg ? '#FF7070' : '#63F29B'}">${v > 0 ? '+' : ''}${v}${suf}</strong>
        </div>`;
      }).join('');
    }

    function showTooltip(n, cx, cy) {
      if (!n) { tt.style.display = 'none'; return; }
      const c = getGodCounts(allocatedSet);
      const isAlloc = allocatedSet.has(n.id);
      const badge = n.tier === 'fusion' ? '雙神融合' : (n.tier === 'keystone' ? '核心大點' : (n.tier === 'start' ? '啟程' : (n.tier === 'notable' ? '中點' : '小點')));
      const req = n.tier === 'fusion'
        ? `<div style="font-size:11px;color:#FFD97D;margin-top:5px;">條件：${GODS[n.godA].name} ${c[n.godA]}/25・${GODS[n.godB].name} ${c[n.godB]}/25</div>`
        : '';
      tt.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px;">
          <strong style="color:#FFE8A3;font-size:13.5px;">${n.name}</strong>
          <span style="font-size:10px;padding:1px 5px;border-radius:3px;background:rgba(229,189,103,0.18);color:#FFE299;">${badge}</span>
        </div>
        <div style="font-size:12px;color:#63F29B;line-height:1.45;">✦ ${n.gain}</div>
        ${n.lost ? `<div style="font-size:12px;color:#FF7070;line-height:1.45;margin-top:4px;padding-top:4px;border-top:1px dashed rgba(255,112,112,0.35);">✖ ${n.lost}</div>` : ''}
        ${req}
        <div style="font-size:10.5px;color:#8E826E;margin-top:5px;">${isAlloc ? '點擊收回' : (canAllocate(n.id) ? '點擊分配' : '需先連結前方節點')}</div>
      `;
      tt.style.display = 'block';
      const rect = shell.getBoundingClientRect();
      const lx = Math.min(rect.width - 275, Math.max(10, cx - rect.left + 14));
      const ly = Math.min(rect.height - tt.offsetHeight - 10, Math.max(10, cy - rect.top + 14));
      tt.style.left = lx + 'px';
      tt.style.top = ly + 'px';
    }

    function nodeRadius(n) {
      if (n.tier === 'fusion') return 29;
      if (n.tier === 'start') return 24;
      if (n.tier === 'keystone') return 20;
      if (n.tier === 'notable') return 14;
      return 9;
    }

    function hitTest(sx, sy) {
      const wx = (sx - cw / 2) / camScale + camX;
      const wy = (sy - ch / 2) / camScale + camY;
      let best = null, bestD = Infinity;
      for (const n of nodes) {
        const d = Math.hypot(wx - n.x, wy - n.y);
        if (d <= nodeRadius(n) + 6 && d < bestD) { best = n; bestD = d; }
      }
      return best;
    }

    function matchesSearch(n) {
      if (!searchQuery) return false;
      const hay = (n.name + ' ' + n.gain + ' ' + (n.lost || '') + ' ' + (n.subtitle || '')).toLowerCase();
      return hay.includes(searchQuery);
    }

    function draw(ts) {
      rafId = requestAnimationFrame(draw);
      const t = ts * 0.001;
      camX += (targetCamX - camX) * 0.16;
      camY += (targetCamY - camY) * 0.16;
      camScale += (targetScale - camScale) * 0.16;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cw, ch);
      ctx.translate(cw / 2, ch / 2);
      ctx.scale(camScale, camScale);
      ctx.translate(-camX, -camY);

      // Ambient color aura
      for (const gKey of ['str', 'dex', 'int']) {
        const g = GODS[gKey];
        const p = polar(335, g.angleDeg);
        const rg = ctx.createRadialGradient(p.x, p.y, 18, p.x, p.y, 420);
        rg.addColorStop(0, g.color + '20');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(p.x, p.y, 420, 0, Math.PI * 2); ctx.fill();
      }

      // Stars
      for (const s of stars) {
        ctx.fillStyle = `rgba(245,232,200,${(s.a * (0.65 + 0.35 * Math.sin(t * 1.4 + s.ph))).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }

      // Engraved Astrolabe Rings
      for (const rad of [126, 222, 312, 422, 548]) {
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.strokeStyle = rad === 126 ? 'rgba(229,189,103,0.28)' : 'rgba(229,189,103,0.08)';
        ctx.lineWidth = rad === 126 ? 1.8 : 1.0;
        ctx.stroke();
      }

      // Sculpted Pantheon Emblems on the Starfield (Zero "X之神域" text!)
      const pStr = polar(352, -90);  drawHeraclesEmblem(ctx, pStr.x, pStr.y, 1.35);
      const pDex = polar(352, 30);   drawHermesEmblem(ctx, pDex.x, pDex.y, 1.35);
      const pInt = polar(352, 150);  drawAthenaEmblem(ctx, pInt.x, pInt.y, 1.35);

      // Central Astrolabe Core Seal
      ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(18, 15, 24, 0.9)'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(229,189,103,0.58)'; ctx.stroke();
      ctx.fillStyle = '#E5BD67';
      ctx.font = '800 22px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Ω', 0, 1);

      // Edges
      for (const e of edges) {
        const na = nodeMap[e.a], nb = nodeMap[e.b];
        const bothOn = allocatedSet.has(e.a) && allocatedSet.has(e.b);
        const oneOn = allocatedSet.has(e.a) || allocatedSet.has(e.b);
        ctx.beginPath(); ctx.moveTo(na.x, na.y); ctx.lineTo(nb.x, nb.y);
        if (bothOn) {
          ctx.strokeStyle = (na.god === 'fusion' || nb.god === 'fusion') ? '#FFE484' : GODS[na.god].color;
          ctx.lineWidth = 3.2;
        } else if (oneOn) {
          ctx.strokeStyle = 'rgba(229,189,103,0.45)'; ctx.lineWidth = 1.9;
        } else {
          ctx.strokeStyle = e.isBridge ? 'rgba(229,189,103,0.20)' : 'rgba(128,118,104,0.26)';
          ctx.lineWidth = 1.25;
        }
        ctx.stroke();
      }

      // Nodes
      for (const n of nodes) {
        const r = nodeRadius(n);
        const isAlloc = allocatedSet.has(n.id);
        const isAvail = canAllocate(n.id);
        const isHover = hoveredId === n.id;
        const isSearchHit = matchesSearch(n);
        const col = n.god === 'fusion' ? '#E5BD67' : GODS[n.god].color;

        ctx.save();
        ctx.translate(n.x, n.y);

        if (isSearchHit) {
          const pulse = 1.2 + Math.sin(t * 7) * 0.22;
          ctx.beginPath(); ctx.arc(0, 0, r * 1.9 * pulse, 0, Math.PI * 2);
          ctx.strokeStyle = '#FF4D4D'; ctx.lineWidth = 3.2; ctx.stroke();
        }

        if (isAlloc || isHover || (n.tier === 'fusion' && isFusionUnlocked(n))) {
          const gr = r * 2.0;
          const g = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, gr);
          g.addColorStop(0, isAlloc ? (n.tier === 'fusion' ? 'rgba(255,224,120,0.62)' : col + '80') : 'rgba(255,232,163,0.32)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(0, 0, gr, 0, Math.PI * 2); ctx.fill();
        }

        ctx.beginPath();
        if (n.tier === 'fusion') {
          for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8 + t * 0.12;
            const rr = i % 2 === 0 ? r * 1.16 : r * 0.86;
            if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
            else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
          }
          ctx.closePath();
          const sg = ctx.createLinearGradient(-r, -r, r, r);
          sg.addColorStop(0, isAlloc ? GODS[n.godA].color : '#262030');
          sg.addColorStop(0.5, isAlloc ? '#FFE394' : '#181422');
          sg.addColorStop(1, isAlloc ? GODS[n.godB].color : '#262030');
          ctx.fillStyle = sg; ctx.fill();
          ctx.lineWidth = isAlloc ? 3.2 : (isFusionUnlocked(n) ? 2.5 : 1.6);
          ctx.strokeStyle = isAlloc ? '#FFF2B8' : (isFusionUnlocked(n) ? '#E5BD67' : '#6A5B44');
          ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2);
          ctx.fillStyle = isAlloc ? '#2A1B0A' : '#0E0D14'; ctx.fill();
          ctx.lineWidth = 1.6; ctx.strokeStyle = '#E5BD67'; ctx.stroke();
          ctx.fillStyle = isAlloc ? '#FFF4C4' : '#C8B078';
          ctx.font = '800 12px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('✦', 0, 1);
        } else if (n.tier === 'keystone') {
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            const rr = i % 2 === 0 ? r * 1.16 : r * 0.84;
            if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
            else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
          }
          ctx.closePath();
          ctx.fillStyle = isAlloc ? col : '#171520'; ctx.fill();
          ctx.lineWidth = isAlloc ? 3 : (isAvail ? 2.1 : 1.4);
          ctx.strokeStyle = isAlloc ? '#FFE9A8' : (isAvail ? col : '#665742'); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, r * 0.50, 0, Math.PI * 2);
          ctx.fillStyle = isAlloc ? '#FFF5D6' : '#242030'; ctx.fill();
        } else if (n.tier === 'start') {
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fillStyle = isAlloc ? col : '#1A1724'; ctx.fill();
          ctx.lineWidth = isAlloc ? 3.5 : 2.2;
          ctx.strokeStyle = isAlloc ? '#FFF2C0' : col; ctx.stroke();
          drawMiniSymbol(ctx, n.god, r, isAlloc ? '#FFFFFF' : GODS[n.god].light);
        } else if (n.tier === 'notable') {
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4 + Math.PI / 8;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fillStyle = isAlloc ? col : '#161520'; ctx.fill();
          ctx.lineWidth = isAlloc ? 2.4 : (isAvail ? 1.8 : 1.2);
          ctx.strokeStyle = isAlloc ? '#FFE8A3' : (isAvail ? GODS[n.god].light : '#5A4D3B'); ctx.stroke();
        } else {
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fillStyle = isAlloc ? col : '#14141E'; ctx.fill();
          ctx.lineWidth = isAlloc ? 2.0 : (isAvail ? 1.6 : 1.1);
          ctx.strokeStyle = isAlloc ? '#FFF0C2' : (isAvail ? GODS[n.god].light : '#4A4136'); ctx.stroke();
        }

        if (isHover) {
          ctx.beginPath(); ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
          ctx.lineWidth = 1.6; ctx.strokeStyle = '#FFF5D0'; ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    const onDown = (e) => {
      isDragging = true; dragMoved = false;
      dragSX = e.clientX; dragSY = e.clientY;
      camSX = targetCamX; camSY = targetCamY;
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
      if (isDragging) {
        const dx = e.clientX - dragSX, dy = e.clientY - dragSY;
        if (Math.hypot(dx, dy) > 4) dragMoved = true;
        targetCamX = camSX - dx / camScale;
        targetCamY = camSY - dy / camScale;
        camX = targetCamX; camY = targetCamY;
        showTooltip(null);
        return;
      }
      const hit = hitTest(sx, sy);
      hoveredId = hit ? hit.id : null;
      canvas.style.cursor = hit ? 'pointer' : 'grab';
      showTooltip(hit, e.clientX, e.clientY);
    };
    const onUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (!dragMoved) {
        const rect = canvas.getBoundingClientRect();
        const hit = hitTest(e.clientX - rect.left, e.clientY - rect.top);
        if (hit) {
          if (allocatedSet.has(hit.id)) {
            if (canRefund(hit.id)) { allocatedSet.delete(hit.id); onChange(); }
            else onToast('此節點正支撐後續天賦或融合條件，無法收回');
          } else if (allocatedSet.size >= getMaxPoints()) {
            onToast(`天賦點數不足（目前上限 ${getMaxPoints()} 點）`);
          } else if (hit.tier === 'fusion' && !isFusionUnlocked(hit)) {
            const c = getGodCounts(allocatedSet);
            onToast(`需 ${GODS[hit.godA].name} ≥ 25 (${c[hit.godA]}/25) 且 ${GODS[hit.godB].name} ≥ 25 (${c[hit.godB]}/25)`);
          } else if (canAllocate(hit.id)) {
            allocatedSet.add(hit.id);
            onChange();
          } else if (allocatedSet.size === 0) {
            onToast('請先點選中央三個神殿起始大點之一');
          } else {
            onToast('需沿著已點亮的星線相鄰推進');
          }
          refreshTopHud();
          showTooltip(hit, e.clientX, e.clientY);
        }
      }
    };
    const onWheel = (e) => {
      e.preventDefault();
      targetScale = Math.max(0.42, Math.min(2.0, targetScale * (e.deltaY < 0 ? 1.12 : 0.89)));
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointerleave', () => { hoveredId = null; showTooltip(null); });
    canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', resize);

    searchInput.addEventListener('input', (e) => { searchQuery = (e.target.value || '').trim().toLowerCase(); });
    containerEl.querySelector('#poeBtnCenter').addEventListener('click', () => { targetCamX = 0; targetCamY = -8; targetScale = 0.56; });
    containerEl.querySelector('#poeZoomIn').addEventListener('click', () => { targetScale = Math.min(2.0, targetScale * 1.18); });
    containerEl.querySelector('#poeZoomOut').addEventListener('click', () => { targetScale = Math.max(0.42, targetScale * 0.84); });
    containerEl.querySelector('#poeBtnClose').addEventListener('click', onClose);
    containerEl.querySelector('#poeBtnReset').addEventListener('click', () => {
      allocatedSet.clear(); onChange(); refreshTopHud(); onToast('已重置所有天賦點');
    });
    containerEl.querySelector('#poeToggleStats').addEventListener('click', () => {
      const open = drawer.style.display === 'none';
      drawer.style.display = open ? 'block' : 'none';
      if (open) renderStatsDrawer();
    });

    activeCleanup = () => {
      window.removeEventListener('resize', resize);
    };

    refreshTopHud();
    rafId = requestAnimationFrame(draw);
  }

  global.PoETalentTree = {
    TOTAL_NODES: nodes.length,
    MAX_POINTS: 51,
    GODS,
    nodes,
    nodeMap,
    getGodCounts,
    getComputedBonuses,
    mount,
    unmount
  };
})(window);
