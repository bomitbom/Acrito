/* Three.js 2.5D HD-2D World Builder, 3D Architecture, Weather Particles, High-Detail 64x64/96x96 Pixel Monsters & SFX */
(function (global) {
  'use strict';

  /* ==================== CLASSIC RPG WEB AUDIO SYNTHESIZER (iOS SAFARI READY) ==================== */
  const SFX = {
    ctx: null,
    muted: false,
    _noiseBuf: null,
    _unlocked: false,
    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.ctx && !this._noiseBuf) {
        const len = Math.floor(this.ctx.sampleRate * 0.6);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        this._noiseBuf = buf;
      }
      if (this.ctx && !this._unlocked) {
        this._unlocked = true;
        try {
          const b = this.ctx.createBuffer(1, 1, 22050);
          const s = this.ctx.createBufferSource();
          s.buffer = b; s.connect(this.ctx.destination); s.start(0);
        } catch (e) {}
      }
    },
    // Soft musical bell/chime/harp partial with smooth ADSR
    note(freq, dur, type, vol, delay, slideTo, lpFreq) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const t0 = this.ctx.currentTime + (delay || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(Math.max(25, freq), t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(25, slideTo), t0 + dur);
      const v = vol || 0.08;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(v, t0 + Math.min(0.014, dur * 0.18));
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      if (lpFreq) {
        const flt = this.ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(lpFreq, t0);
        osc.connect(flt); flt.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    },
    // Filtered noise burst for sword whoosh, footsteps, impact, wind
    noise(dur, filterType, freqStart, freqEnd, vol, delay, qVal) {
      if (this.muted) return;
      this.init();
      if (!this.ctx || !this._noiseBuf) return;
      const t0 = this.ctx.currentTime + (delay || 0);
      const src = this.ctx.createBufferSource();
      src.buffer = this._noiseBuf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = filterType || 'bandpass';
      flt.Q.setValueAtTime(qVal || 1.6, t0);
      flt.frequency.setValueAtTime(Math.max(40, freqStart), t0);
      if (freqEnd) flt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + dur);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol || 0.08, t0 + Math.min(0.012, dur * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      src.connect(flt); flt.connect(gain); gain.connect(this.ctx.destination);
      src.start(t0);
      src.stop(t0 + dur + 0.02);
    },
    // Classic JRPG / ARPG UI wooden-chime click
    uiClick() {
      this.note(680, 0.055, 'triangle', 0.055, 0, 520, 2400);
      this.note(1360, 0.04, 'sine', 0.028, 0.006, 1180);
    },
    // Crisp steel sword whoosh + subtle blade ring
    slash() {
      this.noise(0.11, 'bandpass', 2400, 480, 0.085, 0, 1.4);
      this.note(520, 0.075, 'triangle', 0.04, 0, 190, 1800);
    },
    // Shimmering arcane celesta/harp cast
    magic() {
      this.note(587.33, 0.16, 'sine', 0.055, 0, 620);      // D5
      this.note(880.00, 0.19, 'sine', 0.048, 0.032, 920);  // A5
      this.note(1174.66, 0.22, 'triangle', 0.032, 0.065);  // D6
      this.noise(0.16, 'highpass', 3200, 5400, 0.025, 0, 1.0);
    },
    // Heavy steel / shield slam
    heavy() {
      this.note(135, 0.22, 'sine', 0.12, 0, 42);
      this.noise(0.16, 'lowpass', 900, 180, 0.11, 0, 1.2);
      this.note(260, 0.12, 'triangle', 0.05, 0.01, 110, 900);
    },
    // Punchy RPG impact thud
    hit() {
      this.note(165, 0.085, 'sine', 0.075, 0, 58);
      this.noise(0.055, 'bandpass', 1400, 420, 0.06, 0, 1.3);
    },
    // Crisp RPG critical hit (punch + metallic spark chime)
    crit() {
      this.note(185, 0.11, 'sine', 0.095, 0, 52);
      this.noise(0.07, 'bandpass', 2200, 700, 0.075, 0, 1.5);
      this.note(1046.5, 0.14, 'triangle', 0.065, 0.01, 1318.5);
      this.note(2093.0, 0.16, 'sine', 0.035, 0.02);
    },
    // Classic ARPG Loot Drop: Coin clink / Rare chime / Legendary heavenly bell chord
    loot(rarity) {
      if (rarity === 'legendary' || rarity === 'mythic') {
        this.note(523.25, 0.42, 'triangle', 0.09, 0, null, 2800);  // C5
        this.note(783.99, 0.46, 'sine', 0.085, 0.06);              // G5
        this.note(1046.5, 0.55, 'sine', 0.08, 0.12);               // C6
        this.note(1318.5, 0.62, 'sine', 0.055, 0.18);              // E6
      } else if (rarity === 'rare') {
        this.note(880, 0.18, 'sine', 0.065, 0);
        this.note(1318.5, 0.28, 'sine', 0.07, 0.065);
      } else {
        // Warm RPG gold coin clink
        this.note(1568, 0.09, 'sine', 0.048, 0);
        this.note(2093, 0.14, 'sine', 0.042, 0.045);
      }
    },
    // Blacksmith Anvil Metallic Clang
    forge() {
      this.noise(0.05, 'highpass', 2600, 1800, 0.065, 0, 1.5);
      this.note(1180, 0.24, 'triangle', 0.075, 0, 1140);
      this.note(1765, 0.20, 'sine', 0.055, 0.008, 1730);
      this.note(2640, 0.15, 'sine', 0.032, 0.015);
    },
    // Classic RPG Level-Up Brass/Bell Fanfare
    levelUp() {
      const seq = [
        [523.25, 0.16, 0.00], [659.25, 0.16, 0.09],
        [783.99, 0.18, 0.18], [1046.5, 0.48, 0.27]
      ];
      seq.forEach(([f, d, dl]) => {
        this.note(f, d, 'triangle', 0.08, dl, null, 3200);
        this.note(f * 2, d * 0.85, 'sine', 0.035, dl + 0.01);
      });
    },
    // Heroic Job Advancement Fanfare
    advance() {
      const seq = [
        [440.00, 0.18, 0.00], [554.37, 0.18, 0.09], [659.25, 0.18, 0.18],
        [880.00, 0.26, 0.27], [1108.73, 0.55, 0.38]
      ];
      seq.forEach(([f, d, dl]) => {
        this.note(f, d, 'triangle', 0.085, dl, null, 3400);
        this.note(f * 1.5, d * 0.8, 'sine', 0.032, dl + 0.02);
      });
    },
    // Ethereal Arcane Portal Swell
    portal() {
      this.noise(0.36, 'bandpass', 600, 2600, 0.055, 0, 2.2);
      this.note(392.0, 0.34, 'sine', 0.065, 0, 784.0);
      this.note(587.3, 0.36, 'triangle', 0.045, 0.05, 1174.6, 2600);
    },
    // Ominous RPG Boss Skill Telegraph Warning Horn/Bell
    bossWarn() {
      this.note(220, 0.32, 'triangle', 0.085, 0, 196, 1100);
      this.note(311.13, 0.28, 'sine', 0.055, 0.05, 293.66); // minor/diminished tension
    },
    // Deep Cinematic Boss Skill Impact Boom
    bossImpact() {
      this.note(95, 0.38, 'sine', 0.15, 0, 32);
      this.noise(0.30, 'lowpass', 720, 110, 0.14, 0, 1.1);
      this.note(190, 0.22, 'triangle', 0.06, 0.02, 65, 800);
    }
  };

  /* ==================== MAP DEFINITIONS ==================== */
  const MAPS = {
    town: {
      id: 'town',
      name: '暮光石城',
      subtitle: '安全主城',
      isTown: true,
      levelRange: [1, 1],
      width: 2040,
      height: 1580,
      spawn: { x: 1020, y: 840 },
      theme: 'town',
      fogColor: 0x2B3B2E,
      fogDensity: 0.00032,
      sunColor: 0xFFE8BA,
      sunIntensity: 1.38,
      hemiSky: 0xBCE0F5,
      hemiGround: 0x5C6E3D,
      obstacles: [
        // 精簡為 3 棟外圍建築，保留開闊舒朗的草地視野
        { x: 240,  y: 175,  w: 280, h: 170, kind: 'guild_hall' },
        { x: 1520, y: 175,  w: 280, h: 170, kind: 'guild_hall' },
        { x: 220,  y: 1185, w: 250, h: 150, kind: 'cottage' }
      ],
      interactables: [
        { id: 'npc_portal',   kind: 'portal',   label: '秘境傳送陣',     x: 1020, y: 390,  action: 'map' },
        { id: 'npc_forge',    kind: 'anvil',    label: '鐵匠・布隆',     x: 640,  y: 800,  action: 'craft' },
        { id: 'npc_merchant', kind: 'merchant', label: '寶石商人・巴爾', x: 640,  y: 995,  action: 'merchant' },
        { id: 'npc_stash',    kind: 'chest',    label: '行囊儲物箱',     x: 1400, y: 800,  action: 'equip' },
        { id: 'npc_shrine',   kind: 'shrine',   label: '萊昂・轉職引導', x: 1020, y: 1210, action: 'advance' }
      ],
      camps: []
    },
    wasteland: {
      id: 'wasteland',
      name: '幽暗荒原',
      subtitle: 'Lv.1 - 5 副本',
      isTown: false,
      levelRange: [1, 5],
      width: 2880,
      height: 2160,
      spawn: { x: 260, y: 1840 },
      returnPortal: { x: 180, y: 1920, label: '返回主城' },
      theme: 'wasteland',
      fogColor: 0x233025,
      fogDensity: 0.00048,
      sunColor: 0xE6F0C8,
      sunIntensity: 1.18,
      hemiSky: 0x8FB398,
      hemiGround: 0x3D4C2D,
      obstacles: [
        { x: 580,  y: 1460, w: 230, h: 140, kind: 'ruin' },
        { x: 1120, y: 1620, w: 260, h: 140, kind: 'ruin' },
        { x: 880,  y: 1020, w: 250, h: 170, kind: 'ruin' },
        { x: 1680, y: 1320, w: 260, h: 150, kind: 'ruin' },
        { x: 480,  y: 620,  w: 230, h: 150, kind: 'ruin' },
        { x: 1420, y: 640,  w: 250, h: 140, kind: 'ruin' },
        { x: 2160, y: 980,  w: 210, h: 170, kind: 'ruin' }
      ],
      bossPortal: { x: 2480, y: 380, targetMap: 'wasteland_boss', label: '首領密室・荒原骸骨領主' },
      camps: [
        { id: 'w1', x: 640,  y: 1780, radius: 130, count: 5, types: ['slime', 'goblin'],      level: 1 },
        { id: 'w2', x: 1060, y: 1420, radius: 140, count: 5, types: ['slime', 'skeleton'],    level: 2 },
        { id: 'w3', x: 540,  y: 1120, radius: 140, count: 5, types: ['goblin', 'wolf'],       level: 2 },
        { id: 'w4', x: 1520, y: 1680, radius: 150, count: 6, types: ['slime', 'goblin', 'wolf'], level: 3 },
        { id: 'w5', x: 1280, y: 980,  radius: 150, count: 6, types: ['skeleton', 'wolf'],     level: 3 },
        { id: 'w6', x: 1960, y: 1480, radius: 150, count: 6, types: ['slime', 'skeleton', 'goblin'], level: 4 },
        { id: 'w7', x: 1840, y: 740,  radius: 150, count: 6, types: ['wolf', 'skeleton'],     level: 4 }
      ]
    },
    frost_ridge: {
      id: 'frost_ridge',
      name: '永凍雪脊',
      subtitle: 'Lv.6 - 12 副本',
      isTown: false,
      levelRange: [6, 12],
      width: 2880,
      height: 2160,
      spawn: { x: 260, y: 1080 },
      returnPortal: { x: 180, y: 1080, label: '返回主城' },
      theme: 'frost',
      fogColor: 0x1A2938,
      fogDensity: 0.00062,
      sunColor: 0xBEE6FF,
      sunIntensity: 1.05,
      hemiSky: 0x7BA9D1,
      hemiGround: 0x223344,
      obstacles: [
        { x: 660,  y: 740,  w: 220, h: 150, kind: 'ice_pillar' },
        { x: 680,  y: 1320, w: 230, h: 150, kind: 'ice_pillar' },
        { x: 1340, y: 960,  w: 260, h: 180, kind: 'ice_pillar' },
        { x: 1280, y: 380,  w: 230, h: 140, kind: 'ice_pillar' },
        { x: 1360, y: 1640, w: 250, h: 140, kind: 'ice_pillar' },
        { x: 2040, y: 660,  w: 210, h: 160, kind: 'ice_pillar' },
        { x: 2060, y: 1380, w: 210, h: 160, kind: 'ice_pillar' }
      ],
      bossPortal: { x: 2540, y: 1080, targetMap: 'frost_ridge_boss', label: '首領密室・永凍冰晶巨像王' },
      camps: [
        { id: 'f1', x: 640,  y: 1080, radius: 135, count: 5, types: ['wolf', 'golem'],             level: 6 },
        { id: 'f2', x: 1020, y: 660,  radius: 140, count: 5, types: ['wolf', 'cultist'],           level: 7 },
        { id: 'f3', x: 1040, y: 1540, radius: 140, count: 5, types: ['golem', 'wolf'],             level: 7 },
        { id: 'f4', x: 1680, y: 540,  radius: 150, count: 6, types: ['golem', 'cultist'],          level: 8 },
        { id: 'f5', x: 1760, y: 1100, radius: 150, count: 6, types: ['golem', 'cultist', 'wolf'],  level: 9 },
        { id: 'f6', x: 1720, y: 1680, radius: 150, count: 6, types: ['wolf', 'golem'],             level: 9 },
        { id: 'f7', x: 2320, y: 460,  radius: 140, count: 6, types: ['golem', 'cultist'],          level: 10 },
        { id: 'f8', x: 2340, y: 1700, radius: 140, count: 6, types: ['cultist', 'golem'],          level: 11 }
      ]
    },
    ashen_sanctum: {
      id: 'ashen_sanctum',
      name: '灰燼聖殿',
      subtitle: 'Lv.13 - 20 副本',
      isTown: false,
      levelRange: [13, 20],
      width: 2880,
      height: 2160,
      spawn: { x: 1440, y: 1920 },
      returnPortal: { x: 1440, y: 2010, label: '返回主城' },
      theme: 'ashen',
      fogColor: 0x1D1112,
      fogDensity: 0.00066,
      sunColor: 0xFFA26B,
      sunIntensity: 0.98,
      hemiSky: 0x7A423B,
      hemiGround: 0x1F1211,
      obstacles: [
        { x: 960,  y: 1520, w: 220, h: 150, kind: 'obsidian' },
        { x: 1700, y: 1520, w: 220, h: 150, kind: 'obsidian' },
        { x: 520,  y: 1120, w: 250, h: 150, kind: 'obsidian' },
        { x: 2100, y: 1120, w: 250, h: 150, kind: 'obsidian' },
        { x: 1260, y: 1040, w: 350, h: 150, kind: 'obsidian' },
        { x: 820,  y: 580,  w: 230, h: 140, kind: 'obsidian' },
        { x: 1820, y: 580,  w: 230, h: 140, kind: 'obsidian' }
      ],
      bossPortal: { x: 1440, y: 340, targetMap: 'ashen_sanctum_boss', label: '首領密室・灰燼深淵魔王' },
      camps: [
        { id: 'a1', x: 1020, y: 1820, radius: 140, count: 5, types: ['cultist', 'skeleton'],      level: 13 },
        { id: 'a2', x: 1860, y: 1820, radius: 140, count: 5, types: ['cultist', 'abyss_knight'],  level: 13 },
        { id: 'a3', x: 540,  y: 1480, radius: 150, count: 6, types: ['abyss_knight', 'skeleton'], level: 14 },
        { id: 'a4', x: 2340, y: 1480, radius: 150, count: 6, types: ['abyss_knight', 'cultist'],  level: 15 },
        { id: 'a5', x: 1440, y: 1420, radius: 150, count: 6, types: ['cultist', 'abyss_knight'],  level: 15 },
        { id: 'a6', x: 920,  y: 960,  radius: 150, count: 6, types: ['abyss_knight', 'skeleton'], level: 16 },
        { id: 'a7', x: 1960, y: 960,  radius: 150, count: 6, types: ['abyss_knight', 'cultist'],  level: 17 },
        { id: 'a8', x: 480,  y: 580,  radius: 150, count: 6, types: ['cultist', 'abyss_knight'],  level: 18 },
        { id: 'a9', x: 2400, y: 580,  radius: 150, count: 6, types: ['cultist', 'abyss_knight'],  level: 19 }
      ]
    },
    emerald_abyss: {
      id: 'emerald_abyss',
      name: '翡翠毒瘴林',
      subtitle: 'Lv.21 - 28 副本',
      isTown: false,
      levelRange: [21, 28],
      width: 2880,
      height: 2160,
      spawn: { x: 260, y: 1860 },
      returnPortal: { x: 180, y: 1940, label: '返回主城' },
      theme: 'venom',
      fogColor: 0x0F241B,
      fogDensity: 0.00055,
      sunColor: 0xB8FFB8,
      sunIntensity: 1.08,
      hemiSky: 0x5FB886,
      hemiGround: 0x162E20,
      obstacles: [
        { x: 640,  y: 1480, w: 230, h: 150, kind: 'ruin' },
        { x: 1180, y: 1640, w: 250, h: 140, kind: 'ruin' },
        { x: 920,  y: 1020, w: 260, h: 170, kind: 'ruin' },
        { x: 1720, y: 1320, w: 250, h: 150, kind: 'ruin' },
        { x: 520,  y: 640,  w: 230, h: 150, kind: 'ruin' },
        { x: 1480, y: 620,  w: 250, h: 140, kind: 'ruin' },
        { x: 2180, y: 980,  w: 220, h: 160, kind: 'ruin' }
      ],
      bossPortal: { x: 2480, y: 380, targetMap: 'emerald_abyss_boss', label: '首領密室・翡翠劇毒古樹王' },
      camps: [
        { id: 'v1', x: 620,  y: 1780, radius: 140, count: 5, types: ['slime', 'mushroom'],                     level: 21 },
        { id: 'v2', x: 1040, y: 1420, radius: 145, count: 5, types: ['mushroom', 'venom_stalker'],             level: 22 },
        { id: 'v3', x: 560,  y: 1120, radius: 145, count: 6, types: ['slime', 'plague_druid'],                 level: 23 },
        { id: 'v4', x: 1560, y: 1680, radius: 150, count: 6, types: ['mushroom', 'plague_druid'],              level: 24 },
        { id: 'v5', x: 1300, y: 980,  radius: 150, count: 6, types: ['venom_stalker', 'mushroom', 'slime'],    level: 25 },
        { id: 'v6', x: 1980, y: 1480, radius: 150, count: 6, types: ['plague_druid', 'venom_stalker'],         level: 26 },
        { id: 'v7', x: 1860, y: 740,  radius: 150, count: 6, types: ['venom_stalker', 'mushroom', 'plague_druid'], level: 27 }
      ]
    },
    astral_citadel: {
      id: 'astral_citadel',
      name: '星界廢墟',
      subtitle: 'Lv.29 - 36 副本',
      isTown: false,
      levelRange: [29, 36],
      width: 2880,
      height: 2160,
      spawn: { x: 260, y: 1080 },
      returnPortal: { x: 180, y: 1080, label: '返回主城' },
      theme: 'astral',
      fogColor: 0x191533,
      fogDensity: 0.00052,
      sunColor: 0xD4C4FF,
      sunIntensity: 1.15,
      hemiSky: 0x8F88E8,
      hemiGround: 0x241E4A,
      obstacles: [
        { x: 660,  y: 740,  w: 220, h: 150, kind: 'ice_pillar' },
        { x: 680,  y: 1320, w: 230, h: 150, kind: 'ice_pillar' },
        { x: 1340, y: 960,  w: 260, h: 180, kind: 'ice_pillar' },
        { x: 1280, y: 380,  w: 230, h: 140, kind: 'ice_pillar' },
        { x: 1360, y: 1640, w: 250, h: 140, kind: 'ice_pillar' },
        { x: 2040, y: 660,  w: 210, h: 160, kind: 'ice_pillar' },
        { x: 2060, y: 1380, w: 210, h: 160, kind: 'ice_pillar' }
      ],
      bossPortal: { x: 2540, y: 1080, targetMap: 'astral_citadel_boss', label: '首領密室・星淵三眼領主' },
      camps: [
        { id: 's1', x: 640,  y: 1080, radius: 140, count: 5, types: ['mushroom', 'star_sentinel'],         level: 29 },
        { id: 's2', x: 1020, y: 660,  radius: 145, count: 6, types: ['star_sentinel', 'void_weaver'],      level: 30 },
        { id: 's3', x: 1040, y: 1540, radius: 145, count: 6, types: ['mushroom', 'void_weaver'],           level: 31 },
        { id: 's4', x: 1680, y: 540,  radius: 150, count: 6, types: ['star_sentinel', 'void_weaver'],      level: 32 },
        { id: 's5', x: 1760, y: 1100, radius: 150, count: 6, types: ['void_weaver', 'mushroom', 'star_sentinel'], level: 33 },
        { id: 's6', x: 1720, y: 1680, radius: 150, count: 6, types: ['star_sentinel', 'void_weaver'],      level: 34 },
        { id: 's7', x: 2320, y: 480,  radius: 145, count: 6, types: ['void_weaver', 'star_sentinel'],      level: 35 }
      ]
    },
    void_throne: {
      id: 'void_throne',
      name: '虛空王座',
      subtitle: 'Lv.37 - 45 副本',
      isTown: false,
      levelRange: [37, 45],
      width: 2880,
      height: 2160,
      spawn: { x: 1440, y: 1920 },
      returnPortal: { x: 1440, y: 2010, label: '返回主城' },
      theme: 'void',
      fogColor: 0x160B1E,
      fogDensity: 0.00058,
      sunColor: 0xE68CFF,
      sunIntensity: 1.08,
      hemiSky: 0x7A3BA8,
      hemiGround: 0x1C0D26,
      obstacles: [
        { x: 960,  y: 1520, w: 220, h: 150, kind: 'obsidian' },
        { x: 1700, y: 1520, w: 220, h: 150, kind: 'obsidian' },
        { x: 520,  y: 1120, w: 250, h: 150, kind: 'obsidian' },
        { x: 2100, y: 1120, w: 250, h: 150, kind: 'obsidian' },
        { x: 1260, y: 1040, w: 350, h: 150, kind: 'obsidian' },
        { x: 820,  y: 580,  w: 230, h: 140, kind: 'obsidian' },
        { x: 1820, y: 580,  w: 230, h: 140, kind: 'obsidian' }
      ],
      bossPortal: { x: 1440, y: 340, targetMap: 'void_throne_boss', label: '首領密室・終焉虛空魔龍' },
      camps: [
        { id: 'd1', x: 1020, y: 1820, radius: 145, count: 5, types: ['rift_reaver', 'chaos_lord'], level: 37 },
        { id: 'd2', x: 1860, y: 1820, radius: 145, count: 5, types: ['rift_reaver', 'chaos_lord'], level: 38 },
        { id: 'd3', x: 540,  y: 1480, radius: 150, count: 6, types: ['rift_reaver', 'chaos_lord'], level: 39 },
        { id: 'd4', x: 2340, y: 1480, radius: 150, count: 6, types: ['chaos_lord', 'rift_reaver'], level: 40 },
        { id: 'd5', x: 1440, y: 1420, radius: 155, count: 5, types: ['rift_reaver', 'chaos_lord', 'astral_boss'], level: 41 },
        { id: 'd6', x: 920,  y: 960,  radius: 155, count: 6, types: ['chaos_lord', 'rift_reaver'], level: 42 },
        { id: 'd7', x: 1960, y: 960,  radius: 155, count: 6, types: ['rift_reaver', 'chaos_lord'], level: 43 },
        { id: 'd8', x: 520,  y: 580,  radius: 155, count: 5, types: ['chaos_lord', 'rift_reaver', 'astral_boss'], level: 44 }
      ]
    }
  };

  // Dedicated 2200x1600 Grand Boss Sanctum Arenas (Spacious ceremonial hall, ZERO random clutter!)
  [
    { id: 'wasteland_boss',      parent: 'wasteland',      name: '荒原骸骨殿堂', subtitle: 'Lv.5 首領專屬空間',  bossType: 'wasteland_boss',  bossName: '荒原骸骨領主',   lv: 5,  obKind: 'ruin' },
    { id: 'frost_ridge_boss',    parent: 'frost_ridge',    name: '永凍冰晶王座', subtitle: 'Lv.12 首領專屬空間', bossType: 'frost_boss',      bossName: '永凍冰晶巨像王', lv: 12, obKind: 'ice_pillar' },
    { id: 'ashen_sanctum_boss',  parent: 'ashen_sanctum',  name: '灰燼深淵祭壇', subtitle: 'Lv.20 首領專屬空間', bossType: 'ashen_boss',      bossName: '灰燼深淵魔王',   lv: 20, obKind: 'obsidian' },
    { id: 'emerald_abyss_boss',  parent: 'emerald_abyss',  name: '翡翠古樹聖域', subtitle: 'Lv.28 首領專屬空間', bossType: 'venom_boss',      bossName: '翡翠劇毒古樹王', lv: 28, obKind: 'ruin' },
    { id: 'astral_citadel_boss', parent: 'astral_citadel', name: '三眼星淵神殿', subtitle: 'Lv.36 首領專屬空間', bossType: 'three_eyed_lord', bossName: '星淵三眼領主',   lv: 36, obKind: 'ice_pillar' },
    { id: 'void_throne_boss',    parent: 'void_throne',    name: '虛空魔龍深淵', subtitle: 'Lv.45 最終首領空間', bossType: 'void_dragon',     bossName: '終焉虛空魔龍',   lv: 45, obKind: 'obsidian' }
  ].forEach((b) => {
    const pMap = MAPS[b.parent];
    MAPS[b.id] = {
      id: b.id,
      name: b.name,
      subtitle: b.subtitle,
      isTown: false,
      isBossArena: true,
      parentStage: b.parent,
      levelRange: [b.lv, b.lv],
      width: 2200,
      height: 1600,
      spawn: { x: 300, y: 800 },
      returnPortal: { x: 160, y: 800, label: '返回暮光石城' },
      theme: pMap.theme,
      fogColor: pMap.fogColor,
      fogDensity: pMap.fogDensity * 0.72,
      sunColor: pMap.sunColor,
      sunIntensity: pMap.sunIntensity * 1.06,
      hemiSky: pMap.hemiSky,
      hemiGround: pMap.hemiGround,
      obstacles: [],
      camps: [
        { id: b.id + '_camp', x: 1440, y: 800, radius: 195, count: 0, types: [], bossType: b.bossType, bossName: b.bossName, level: b.lv, isBoss: true }
      ]
    };
  });

  // 4 Endgame Pinnacle Boss Arenas (3000x3000, ZERO trash mobs, exclusive SSR Four Symbols & UR Greek Tarot drops!)
  [
    {
      id: 'endgame_chaos', name: '終局・混沌裂界深淵', subtitle: 'Lv.50 終局古神試煉（3000×3000）',
      bossType: 'endgame_chaos', bossName: '混沌裂界主宰', lv: 50, theme: 'astral', obKind: 'ice_pillar',
      fogColor: 0x161229, fogDensity: 0.00038, sunColor: 0xB89EFF, sunIntensity: 1.15, hemiSky: 0x6280E6, hemiGround: 0x201233
    },
    {
      id: 'endgame_tyranny', name: '終局・暴虐血燼熔獄', subtitle: 'Lv.52 終局古神試煉（3000×3000）',
      bossType: 'endgame_tyranny', bossName: '暴虐血燼暴君', lv: 52, theme: 'ashen', obKind: 'obsidian',
      fogColor: 0x220E0C, fogDensity: 0.00038, sunColor: 0xFF8C52, sunIntensity: 1.18, hemiSky: 0xA83A24, hemiGround: 0x24100E
    },
    {
      id: 'endgame_greed', name: '終局・貪欲黃金聖庫', subtitle: 'Lv.54 終局古神試煉（3000×3000）',
      bossType: 'endgame_greed', bossName: '貪欲黃金魔君', lv: 54, theme: 'emerald', obKind: 'ruin',
      fogColor: 0x181C12, fogDensity: 0.00036, sunColor: 0xFFE27A, sunIntensity: 1.22, hemiSky: 0x8CA648, hemiGround: 0x241E0E
    },
    {
      id: 'endgame_void', name: '終局・虛無終焉奇點', subtitle: 'Lv.58 終局古神試煉（3000×3000）',
      bossType: 'endgame_void', bossName: '虛無終焉古神', lv: 58, theme: 'void', obKind: 'obsidian',
      fogColor: 0x0B0814, fogDensity: 0.00040, sunColor: 0xC8A8FF, sunIntensity: 1.12, hemiSky: 0x563899, hemiGround: 0x120A1E
    }
  ].forEach((eg) => {
    MAPS[eg.id] = {
      id: eg.id,
      name: eg.name,
      subtitle: eg.subtitle,
      isTown: false,
      isBossArena: true,
      isEndgameArena: true,
      parentStage: 'endgame',
      levelRange: [eg.lv, eg.lv],
      width: 3000,
      height: 3000,
      spawn: { x: 1500, y: 2560 },
      returnPortal: { x: 1500, y: 2740, label: '返回暮光石城' },
      theme: eg.theme,
      fogColor: eg.fogColor,
      fogDensity: eg.fogDensity,
      sunColor: eg.sunColor,
      sunIntensity: eg.sunIntensity,
      hemiSky: eg.hemiSky,
      hemiGround: eg.hemiGround,
      obstacles: [
        { x: 760,  y: 760,  w: 150, h: 150, kind: eg.obKind },
        { x: 2090, y: 760,  w: 150, h: 150, kind: eg.obKind },
        { x: 760,  y: 2090, w: 150, h: 150, kind: eg.obKind },
        { x: 2090, y: 2090, w: 150, h: 150, kind: eg.obKind }
      ],
      camps: [
        { id: eg.id + '_boss', x: 1500, y: 1220, radius: 200, count: 0, types: [], bossType: eg.bossType, bossName: eg.bossName, level: eg.lv, isBoss: true }
      ]
    };
  });

  /* ==================== HIGH-DETAIL 64x64 & 96x96 PIXEL MONSTERS ==================== */
  const MONSTER_PALETTES = {
    goblin:        { name: '哥布林斥候',   skin: '#6B9E44', skinHi: '#90C462', skinSh: '#3E6325', armor: '#7D5432', armorHi: '#AD7B4E', trim: '#C9A255', eye: '#FFE84D', blade: '#CBD6E2', bladeSh: '#738294', hp: 58,  dmg: 9,  spd: 114, range: 58, exp: 34, boss: false },
    skeleton:      { name: '白骨劍士',     skin: '#E8E0D0', skinHi: '#FFFBF0', skinSh: '#9E9382', armor: '#4E5663', armorHi: '#7D899C', trim: '#B89B5E', eye: '#59E8FF', blade: '#DCE6F0', bladeSh: '#6E7F94', hp: 74,  dmg: 12, spd: 98,  range: 62, exp: 42, boss: false },
    wolf:          { name: '霜牙野狼',     skin: '#7A97B5', skinHi: '#B8D4EE', skinSh: '#3F5670', armor: '#D6ECFF', armorHi: '#FFFFFF', trim: '#53B4E8', eye: '#70F5FF', blade: '#EBF8FF', bladeSh: '#8FB9D9', hp: 92,  dmg: 15, spd: 134, range: 60, exp: 52, boss: false },
    golem:         { name: '冰晶魔像',     skin: '#5587B0', skinHi: '#8EE0FF', skinSh: '#284966', armor: '#385C7D', armorHi: '#75C3F0', trim: '#A8F9FF', eye: '#FFF275', blade: '#B5F6FF', bladeSh: '#4482AB', hp: 155, dmg: 21, spd: 76,  range: 68, exp: 76, boss: false },
    cultist:       { name: '灰燼術士',     skin: '#5E2434', skinHi: '#963D55', skinSh: '#2E0F18', armor: '#3D1924', armorHi: '#782F44', trim: '#E88A38', eye: '#FFD452', blade: '#FF7B29', bladeSh: '#9E2B14', hp: 120, dmg: 25, spd: 96,  range: 195,exp: 84, boss: false, ranged: true },
    abyss_knight:  { name: '深淵騎士',     skin: '#3E3C4A', skinHi: '#73708A', skinSh: '#1E1C26', armor: '#4A2229', armorHi: '#8C3846', trim: '#D9A14A', eye: '#FF4747', blade: '#FF5E42', bladeSh: '#7A1B14', hp: 205, dmg: 31, spd: 94,  range: 70, exp: 112,boss: false },
    wasteland_boss:{ name: '荒原骸骨領主', skin: '#EFE7D8', skinHi: '#FFFFFF', skinSh: '#9E9382', armor: '#42362D', armorHi: '#7D6756', trim: '#E69B3A', eye: '#FF452E', blade: '#FFD36B', bladeSh: '#A8671E', hp: 580, dmg: 34, spd: 90,  range: 82, exp: 320,boss: true },
    frost_boss:    { name: '永凍冰晶巨像王',skin: '#66A8DB', skinHi: '#B8F3FF', skinSh: '#264E70', armor: '#2A4A6B', armorHi: '#62A8DB', trim: '#9DF7FF', eye: '#FFF475', blade: '#C7FBFF', bladeSh: '#4284B5', hp: 1200,dmg: 54, spd: 84,  range: 90, exp: 640,boss: true },
    ashen_boss:    { name: '灰燼深淵魔王', skin: '#3D222D', skinHi: '#784258', skinSh: '#170B10', armor: '#521C1C', armorHi: '#9C3128', trim: '#FF9138', eye: '#FFEA4D', blade: '#FF6F26', bladeSh: '#8F1E0E', hp: 2250,dmg: 82, spd: 94,  range: 98, exp: 1150,boss: true },
    venom_stalker: { name: '劇毒潛行者',   skin: '#3B7D4F', skinHi: '#6EE08A', skinSh: '#1B4229', armor: '#274734', armorHi: '#4C8A61', trim: '#A8FF4D', eye: '#D4FF38', blade: '#7BFF59', bladeSh: '#2B7D24', hp: 260, dmg: 38, spd: 112, range: 68, exp: 165, boss: false },
    plague_druid:  { name: '瘟疫德魯伊',   skin: '#496E4B', skinHi: '#85B882', skinSh: '#223824', armor: '#2A3B28', armorHi: '#53734E', trim: '#B8F046', eye: '#80FF66', blade: '#9BFF4D', bladeSh: '#3A7D1E', hp: 215, dmg: 44, spd: 96,  range: 210,exp: 180, boss: false, ranged: true },
    venom_boss:    { name: '翡翠劇毒古樹王',skin: '#2E633E', skinHi: '#6EE088', skinSh: '#122E1C', armor: '#382B1E', armorHi: '#6B5238', trim: '#9EFF3D', eye: '#D8FF4D', blade: '#6BFF52', bladeSh: '#1E6E24', hp: 3400,dmg: 105,spd: 88,  range: 102,exp: 1850,boss: true },
    star_sentinel: { name: '星界哨兵',     skin: '#C8D4F5', skinHi: '#FFFFFF', skinSh: '#6D7BA8', armor: '#383B73', armorHi: '#6C73C4', trim: '#FFD86B', eye: '#70F0FF', blade: '#8EE8FF', bladeSh: '#3E72B5', hp: 360, dmg: 52, spd: 106, range: 74, exp: 265, boss: false },
    void_weaver:   { name: '織星秘法師',   skin: '#4A3F7A', skinHi: '#8B7CD4', skinSh: '#211B3D', armor: '#2B2452', armorHi: '#5D4FA6', trim: '#FFE07A', eye: '#A8F5FF', blade: '#D49BFF', bladeSh: '#6538A6', hp: 295, dmg: 58, spd: 98,  range: 225,exp: 285, boss: false, ranged: true },
    astral_boss:   { name: '星界審判官',   skin: '#DCE6FF', skinHi: '#FFFFFF', skinSh: '#7B8CC4', armor: '#2D2866', armorHi: '#645CE0', trim: '#FFE275', eye: '#70F7FF', blade: '#FFF2A6', bladeSh: '#B88924', hp: 4900,dmg: 138,spd: 94,  range: 108,exp: 2950,boss: true },
    rift_reaver:   { name: '裂隙收割者',   skin: '#4B285C', skinHi: '#9A54BD', skinSh: '#1F0D29', armor: '#2E1438', armorHi: '#692B80', trim: '#FF5CE6', eye: '#FF4DF0', blade: '#FF66CC', bladeSh: '#8F1B68', hp: 480, dmg: 68, spd: 114, range: 76, exp: 410, boss: false },
    chaos_lord:    { name: '混沌魔導',     skin: '#361A47', skinHi: '#783B9C', skinSh: '#160821', armor: '#240E30', armorHi: '#5A2275', trim: '#FF70B8', eye: '#FFE84D', blade: '#E04DFF', bladeSh: '#6D148F', hp: 390, dmg: 76, spd: 102, range: 235,exp: 440, boss: false, ranged: true },
    void_boss:       { name: '虛空終焉古神', skin: '#321445', skinHi: '#8238B5', skinSh: '#11041A', armor: '#240B33', armorHi: '#611D8C', trim: '#FF5CE6', eye: '#FFE866', blade: '#FF4DD2', bladeSh: '#8C1278', hp: 7200,dmg: 180,spd: 96,  range: 112,exp: 4600,boss: true },
    slime:           { name: '翠晶史萊姆',   skin: '#36C95E', skinHi: '#9BFF7A', skinSh: '#16632E', armor: '#249E48', armorHi: '#6EFF8C', trim: '#D9FF52', eye: '#FFF275', blade: '#8BFF66', bladeSh: '#237A34', hp: 64,  dmg: 10, spd: 96,  range: 56, exp: 38,  boss: false },
    mushroom:        { name: '劇毒蘑菇怪',   skin: '#C93842', skinHi: '#FF6B73', skinSh: '#6E1822', armor: '#6E6B42', armorHi: '#A8A368', trim: '#4DFFBE', eye: '#D8FF52', blade: '#5CE8A8', bladeSh: '#1D7A56', hp: 235, dmg: 36, spd: 88,  range: 68, exp: 175, boss: false },
    three_eyed_lord: { name: '星淵三眼領主', skin: '#B5A8D6', skinHi: '#E8DFFF', skinSh: '#4D3D70', armor: '#2E2654', armorHi: '#6254A8', trim: '#F2C96B', eye: '#FFE266', blade: '#C26BFF', bladeSh: '#592099', hp: 5200,dmg: 142,spd: 92,  range: 112,exp: 3100,boss: true },
    void_dragon:     { name: '終焉虛空魔龍', skin: '#4A2463', skinHi: '#9B5CE0', skinSh: '#1A0B29', armor: '#2D1442', armorHi: '#7038A8', trim: '#FF5CE6', eye: '#FF66D9', blade: '#E04DFF', bladeSh: '#6B1299', hp: 7800,dmg: 188,spd: 104, range: 128,exp: 4900,boss: true },
    endgame_chaos:   { name: '混沌裂界主宰', skin: '#3CE6FF', skinHi: '#FF5CE6', skinSh: '#1C1430', armor: '#2E1F47', armorHi: '#6EE8FF', trim: '#FF4DD8', eye: '#5CE6FF', blade: '#FF5CE6', bladeSh: '#42166E', hp: 14500,dmg: 225,spd: 108, range: 132,exp: 7600,boss: true, endgame: true },
    endgame_tyranny: { name: '暴虐血燼暴君', skin: '#3D2624', skinHi: '#FF7038', skinSh: '#1A0D0C', armor: '#521A14', armorHi: '#FF4D24', trim: '#FFB347', eye: '#FF6A1A', blade: '#FF451A', bladeSh: '#7A160B', hp: 17500,dmg: 250,spd: 112, range: 138,exp: 8400,boss: true, endgame: true },
    endgame_greed:   { name: '貪欲黃金魔君', skin: '#D4A843', skinHi: '#FFF099', skinSh: '#5C3E0E', armor: '#1C5E3E', armorHi: '#42C97E', trim: '#FFE066', eye: '#FFE84D', blade: '#FFD24D', bladeSh: '#8C5E12', hp: 16200,dmg: 235,spd: 102, range: 148,exp: 8900,boss: true, endgame: true },
    endgame_void:    { name: '虛無終焉古神', skin: '#161224', skinHi: '#C8D8FF', skinSh: '#06040D', armor: '#1C1630', armorHi: '#8C7AFF', trim: '#E8F2FF', eye: '#E0F7FF', blade: '#A88CFF', bladeSh: '#2B165C', hp: 21000,dmg: 275,spd: 114, range: 144,exp: 11200,boss: true, endgame: true }
  };

  /* Draws rich 16-bit multi-shaded pixel sprites (64x64 normal, 96x96 boss, 4 frames) with thick #120E0C outlines */
  function makePixelMonsterTexture() { return null; }

  /* ==================== PROCEDURAL PIXEL-ART TEXTURES FOR 3D ARCHITECTURE ==================== */
  function makeWallTexture(kind) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    if (kind === 'guild_hall' || kind === 'cottage') {
      // Medieval stone base + half-timber plaster + warm lit mullioned windows
      ctx.fillStyle = '#4A3F35';
      ctx.fillRect(0, 0, 128, 128);
      // Lower cobblestone masonry
      for (let y = 76; y < 128; y += 13) {
        for (let x = 0; x < 128; x += 22) {
          const ox = (y % 26 === 0) ? 0 : 11;
          ctx.fillStyle = ((x + y) % 3 === 0) ? '#594E43' : '#3E352D';
          ctx.fillRect((x + ox) % 128, y, 20, 11);
          ctx.strokeStyle = '#241E19';
          ctx.strokeRect((x + ox) % 128, y, 20, 11);
        }
      }
      // Upper plaster + dark oak beams
      ctx.fillStyle = '#C9B99B';
      ctx.fillRect(0, 0, 128, 76);
      ctx.fillStyle = '#3D291C';
      ctx.fillRect(0, 0, 128, 8);
      ctx.fillRect(0, 68, 128, 8);
      ctx.fillRect(0, 0, 8, 76);
      ctx.fillRect(120, 0, 8, 76);
      ctx.fillRect(60, 0, 8, 76);
      // Warm glowing windows
      const drawWin = (wx) => {
        ctx.fillStyle = '#2B1D14';
        ctx.fillRect(wx - 2, 20, 28, 32);
        ctx.fillStyle = '#FFB84D';
        ctx.fillRect(wx, 22, 24, 28);
        ctx.fillStyle = '#FFF0A8';
        ctx.fillRect(wx + 2, 24, 20, 12);
        ctx.fillStyle = '#3D291C';
        ctx.fillRect(wx + 11, 22, 2, 28);
        ctx.fillRect(wx, 35, 24, 2);
      };
      drawWin(18);
      drawWin(82);
    } else if (kind === 'ice_pillar') {
      ctx.fillStyle = '#355D82';
      ctx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#5AA3D6' : '#264663';
        ctx.fillRect(i * 8, 0, 8, 128);
      }
      ctx.fillStyle = '#A8F2FF';
      ctx.fillRect(16, 12, 10, 96);
      ctx.fillRect(72, 24, 12, 82);
    } else if (kind === 'obsidian') {
      ctx.fillStyle = '#1E171C';
      ctx.fillRect(0, 0, 128, 128);
      for (let y = 0; y < 128; y += 16) {
        ctx.fillStyle = '#2C2129';
        ctx.fillRect(0, y, 128, 14);
        ctx.fillStyle = '#120D10';
        ctx.fillRect(0, y + 14, 128, 2);
      }
      // Glowing lava runes
      ctx.fillStyle = '#FF5A1F';
      ctx.fillRect(28, 22, 6, 84);
      ctx.fillRect(92, 22, 6, 84);
      ctx.fillStyle = '#FFD166';
      ctx.fillRect(30, 32, 2, 64);
      ctx.fillRect(94, 32, 2, 64);
    } else {
      // Weathered mossy ruin masonry
      ctx.fillStyle = '#3B3833';
      ctx.fillRect(0, 0, 128, 128);
      for (let y = 0; y < 128; y += 16) {
        for (let x = 0; x < 128; x += 32) {
          const ox = (y % 32 === 0) ? 0 : 16;
          ctx.fillStyle = ((x + y) % 48 === 0) ? '#4F4B44' : '#33302B';
          ctx.fillRect((x + ox) % 128, y, 30, 14);
        }
      }
      ctx.fillStyle = '#4A6136'; // Moss patches
      ctx.fillRect(8, 0, 36, 22);
      ctx.fillRect(74, 88, 42, 28);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    return tex;
  }

  function makeRoofTexture(colA, colB) {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = colA;
    ctx.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 8) {
      ctx.fillStyle = (y % 16 === 0) ? colB : colA;
      ctx.fillRect(0, y, 64, 6);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(0, y + 6, 64, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    return tex;
  }

  /* ==================== QUATERNIUS 3D MODEL LIBRARY (GLB IN-MEMORY PARSER) ==================== */
  const EnvModelLibrary = {
    templates: {},
    loading: false,
    ready: false,
    callbacks: [],
    // Calibrated world scale factors (relative to 96-unit player character)
    baseScale: {
      tree_common_1: 25,
      tree_common_2: 21,
      tree_pine_1: 25,
      tree_pine_2: 25,
      tree_dead_1: 20,
      tree_twisted_1: 11.5,
      bush_flower: 27,
      bush_common: 26,
      flower_1: 15,
      flower_2: 14,
      grass_tall: 16,
      rock_1: 25,
      rock_2: 24,
      wagon: 34,
      crate: 28,
      fence: 36,
      wall_arch: 44,
      wall_win: 44,
      wall_door: 44,
      roof_4x4: 46,
      // Auto-normalized custom 3D RPG props (unit height = 1.0 -> baseScale = exact world height)
      demon_altar: 215,
      goddess_statue: 152,
      castle_ruins: 175,
      tower_ruins: 198,
      ice_crystals: 132,
      dark_crystal: 96,
      torch_flame: 88,
      treasure_chest: 46
    },
    b64ToArrayBuffer(b64) {
      const bin = atob(b64);
      const len = bin.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
      return bytes.buffer;
    },
    preload() {
      if (this.loading || this.ready) return;
      if (typeof THREE === 'undefined' || !THREE.GLTFLoader || !window.ENV_GLB_BUNDLE) {
        this.ready = true;
        this._flush();
        return;
      }
      this.loading = true;
      const loader = new THREE.GLTFLoader();
      const keys = Object.keys(window.ENV_GLB_BUNDLE);
      let remaining = keys.length;
      if (remaining === 0) {
        this.ready = true;
        this._flush();
        return;
      }
      const finishOne = () => {
        remaining--;
        if (remaining <= 0) {
          this.ready = true;
          this.loading = false;
          this._flush();
        }
      };
      for (const key of keys) {
        try {
          const buf = this.b64ToArrayBuffer(window.ENV_GLB_BUNDLE[key]);
          loader.parse(buf, '', (gltf) => {
            const root = gltf.scene || (gltf.scenes && gltf.scenes[0]);
            if (root) {
              root.traverse((ch) => {
                if (ch.isMesh) {
                  const isBuilding = key.startsWith('wall_') || key.startsWith('roof_');
                  ch.castShadow = false;
                  ch.receiveShadow = isBuilding;
                  ch.matrixAutoUpdate = false;
                  ch.updateMatrix();
                  const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
                  for (const m of mats) {
                    if (!m) continue;
                    if (m.map) {
                      m.map.encoding = THREE.sRGBEncoding;
                      m.map.anisotropy = 4;
                      m.map.minFilter = THREE.LinearMipmapLinearFilter;
                      m.map.magFilter = THREE.LinearFilter;
                      m.map.needsUpdate = true;
                    }
                    m.roughness = Math.max(0.82, m.roughness !== undefined ? m.roughness : 0.88);
                    m.metalness = 0.0;
                    if (m.transparent || m.alphaMap || key.startsWith('tree_') || key.startsWith('bush_') || key.startsWith('flower_') || key === 'grass_tall') {
                      m.alphaTest = 0.22;
                      m.transparent = false;
                      m.side = THREE.DoubleSide;
                    }
                  }
                }
              });
              const CUSTOM_NORM_KEYS = {
                demon_altar: 1, goddess_statue: 1, castle_ruins: 1, tower_ruins: 1,
                ice_crystals: 1, dark_crystal: 1, torch_flame: 1, treasure_chest: 1
              };
              if (CUSTOM_NORM_KEYS[key]) {
                if (key === 'castle_ruins') {
                  // Hide flat diorama floor slabs that cause black Z-fighting triangles on the game ground!
                  root.traverse((ch) => {
                    if (ch.isMesh && /Box018|Box019|Box021/i.test(ch.name || (ch.parent && ch.parent.name) || '')) {
                      ch.visible = false;
                    }
                  });
                }
                root.updateMatrixWorld(true);
                const box = new THREE.Box3().setFromObject(root);
                const sz = new THREE.Vector3();
                const ctr = new THREE.Vector3();
                box.getSize(sz);
                box.getCenter(ctr);
                const normS = 1.0 / Math.max(0.001, sz.y);
                const wrapper = new THREE.Group();
                root.scale.multiplyScalar(normS);
                root.position.set(-ctr.x * normS, -box.min.y * normS, -ctr.z * normS);
                root.matrixAutoUpdate = false;
                root.updateMatrix();
                wrapper.add(root);
                wrapper.traverse((ch) => {
                  if (ch.isMesh && ch.material) {
                    const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
                    for (const m of mats) {
                      if (!m) continue;
                      if (key === 'ice_crystals') {
                        m.roughness = 0.25; m.metalness = 0.12;
                        m.emissive = new THREE.Color(0x1B6EA8); m.emissiveIntensity = 0.45;
                      } else if (key === 'dark_crystal') {
                        m.color = new THREE.Color(0xFFFFFF);
                        m.roughness = 0.22; m.metalness = 0.22;
                        m.emissive = new THREE.Color(0xFFFFFF); m.emissiveIntensity = 0.42;
                      } else if (key === 'torch_flame') {
                        m.roughness = 0.55;
                        if (m.name && /flame|fire|glow/i.test(m.name)) {
                          m.emissive = new THREE.Color(0xFF7B1A); m.emissiveIntensity = 1.2;
                        }
                      } else if (key === 'treasure_chest') {
                        m.roughness = 0.48; m.metalness = 0.35;
                      } else {
                        m.roughness = 0.78; m.metalness = 0.08;
                      }
                    }
                  }
                });
                wrapper.updateMatrixWorld(true);
                this.templates[key] = wrapper;
              } else {
                this.templates[key] = root;
              }
              try { delete window.ENV_GLB_BUNDLE[key]; } catch (e) {}
            }
            finishOne();
          }, () => finishOne());
        } catch (e) {
          finishOne();
        }
      }
    },
    whenReady(cb) {
      if (this.ready) { cb(); return; }
      this.callbacks.push(cb);
      this.preload();
    },
    _flush() {
      const list = this.callbacks.splice(0, this.callbacks.length);
      for (const cb of list) { try { cb(); } catch (e) {} }
    },
    spawn(key, x, z, scaleMul, rotY, tintHex, yOffset) {
      const tpl = this.templates[key];
      if (!tpl) return null;
      const obj = tpl.clone(true);
      const s = (this.baseScale[key] || 24) * (scaleMul || 1);
      obj.scale.set(s, s, s);
      obj.position.set(x, yOffset || 0, z);
      obj.rotation.y = rotY || 0;
      if (tintHex !== undefined && tintHex !== null) {
        if (!this._tintCache) this._tintCache = {};
        const tintColor = new THREE.Color(tintHex);
        obj.traverse((ch) => {
          if (ch.isMesh && ch.material) {
            const getCached = (m) => {
              const ck = m.uuid + '_' + tintHex;
              if (!this._tintCache[ck]) {
                const c = m.clone();
                c.color.multiply(tintColor);
                if (c.emissive && (c.emissive.r + c.emissive.g + c.emissive.b) > 0.05) c.emissive.multiply(tintColor);
                this._tintCache[ck] = c;
              }
              return this._tintCache[ck];
            };
            ch.material = Array.isArray(ch.material) ? ch.material.map(getCached) : getCached(ch.material);
          }
        });
      }
      obj.matrixAutoUpdate = false;
      obj.updateMatrix();
      return obj;
    },
    buildInstancedBatches(placements, targetGroup) {
      if (!placements || !placements.length) return;
      const CHUNK = 600;
      const chunkList = (typeof window !== 'undefined') ? (window._acritoSpatialChunks || (window._acritoSpatialChunks = [])) : [];
      const groups = new Map();
      for (const p of placements) {
        const gx = Math.floor((p.x || 0) / CHUNK);
        const gz = Math.floor((p.z || 0) / CHUNK);
        const gk = p.key + '|' + (p.tint !== undefined && p.tint !== null ? p.tint : 'none') + '|' + gx + ',' + gz;
        if (!groups.has(gk)) groups.set(gk, { key: p.key, tint: p.tint, gx, gz, items: [] });
        groups.get(gk).items.push(p);
      }
      const dummy = new THREE.Object3D();
      const mat4 = new THREE.Matrix4();
      const localMat = new THREE.Matrix4();
      for (const grp of groups.values()) {
        const tpl = this.templates[grp.key];
        if (!tpl) continue;
        const cx = (grp.gx + 0.5) * CHUNK;
        const cz = (grp.gz + 0.5) * CHUNK;
        // Singletons or animated/unique items spawn normally with frozen matrix + spatial chunk culling
        if (grp.items.length < 2) {
          const p = grp.items[0];
          const inst = this.spawn(p.key, p.x, p.z, p.sMul, p.rotY, p.tint, p.yOff);
          if (inst) {
            inst.traverse(c => { c.updateMatrix(); c.matrixAutoUpdate = false; });
            inst.updateMatrix(); inst.matrixAutoUpdate = false;
            targetGroup.add(inst);
            chunkList.push({ mesh: inst, cx: p.x, cz: p.z });
          }
          continue;
        }
        // True GPU THREE.InstancedMesh batching: 1 draw call per sub-mesh for ALL instances!
        tpl.updateMatrixWorld(true);
        const subMeshes = [];
        tpl.traverse((ch) => {
          if (ch.isMesh && ch.geometry && ch.material && !Array.isArray(ch.material)) {
            subMeshes.push({ geo: ch.geometry, mat: ch.material, matrixWorld: ch.matrixWorld.clone(), castShadow: ch.castShadow, receiveShadow: ch.receiveShadow });
          }
        });
        if (!subMeshes.length) {
          for (const p of grp.items) {
            const inst = this.spawn(p.key, p.x, p.z, p.sMul, p.rotY, p.tint, p.yOff);
            if (inst) { inst.updateMatrix(); inst.matrixAutoUpdate = false; targetGroup.add(inst); }
          }
          continue;
        }
        const bScale = this.baseScale[grp.key] || 24;
        const tintColor = (grp.tint !== undefined && grp.tint !== null) ? new THREE.Color(grp.tint) : null;
        for (const sm of subMeshes) {
          let useMat = sm.mat;
          if (tintColor) {
            if (!this._tintCache) this._tintCache = {};
            const ck = sm.mat.uuid + '_inst_' + grp.tint;
            if (!this._tintCache[ck]) {
              const c = sm.mat.clone();
              c.color.multiply(tintColor);
              if (c.emissive && (c.emissive.r + c.emissive.g + c.emissive.b) > 0.05) c.emissive.multiply(tintColor);
              this._tintCache[ck] = c;
            }
            useMat = this._tintCache[ck];
          }
          const im = new THREE.InstancedMesh(sm.geo, useMat, grp.items.length);
          im.castShadow = sm.castShadow;
          im.receiveShadow = sm.receiveShadow;
          im.frustumCulled = false;
          for (let i = 0; i < grp.items.length; i++) {
            const p = grp.items[i];
            const s = bScale * (p.sMul || 1);
            dummy.position.set(p.x, p.yOff || 0, p.z);
            dummy.rotation.set(0, p.rotY || 0, 0);
            dummy.scale.set(s, s, s);
            dummy.updateMatrix();
            mat4.multiplyMatrices(dummy.matrix, sm.matrixWorld);
            im.setMatrixAt(i, mat4);
          }
          im.instanceMatrix.needsUpdate = true;
          im.updateMatrix();
          im.matrixAutoUpdate = false;
          targetGroup.add(im);
          chunkList.push({ mesh: im, cx, cz });
        }
      }
    }
  };

  // Start decoding 3D models immediately on page load so they are ready before entering Town!
  if (typeof window !== 'undefined') {
    setTimeout(() => EnvModelLibrary.preload(), 20);
  }

  /* ==================== ORGANIC HAND-PAINTED TERRAIN TEXTURE + BUMP MAP ==================== */
  function createMapTexture(mapDef) {
    const div = 2;
    const cw = Math.floor(mapDef.width / div);
    const ch = Math.floor(mapDef.height / div);
    const canvas = document.createElement('canvas');
    canvas.width = cw; canvas.height = ch;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = cw; bumpCanvas.height = ch;
    const bctx = bumpCanvas.getContext('2d');

    // Hand-painted organic palettes (zero harsh dark grid lines!)
    const themes = {
      town: {
        base: '#4A882A', alt1: '#5C9F33', alt2: '#396E1F', sunlit: '#78BA41',
        path: '#A98956', pathInner: '#BD9D68', pathEdge: '#665E35',
        pebble: '#8E7348', moss: '#427A24', water: '#2A9DF4', waterDeep: '#1A75C4', bank: '#A68B55'
      },
      wasteland: {
        base: '#3D6B29', alt1: '#4E8235', alt2: '#2E541E', sunlit: '#659C43',
        path: '#9E8250', pathInner: '#B59862', pathEdge: '#665C33',
        pebble: '#7D6A43', moss: '#366324', water: '#2A7CA8', waterDeep: '#1B5578', bank: '#8C7649'
      },
      frost: {
        base: '#B8D4E8', alt1: '#D2E6F5', alt2: '#95B8D4', sunlit: '#ECF6FF',
        path: '#7A9DB8', pathInner: '#96B8D1', pathEdge: '#5D7F9C',
        pebble: '#6485A1', moss: '#A8CEE8', water: '#4AB8E8', waterDeep: '#2C82B5', bank: '#89A9C2'
      },
      ashen: {
        base: '#2D2120', alt1: '#3B2B29', alt2: '#1F1616', sunlit: '#4A3430',
        path: '#543C36', pathInner: '#6B4C42', pathEdge: '#382521',
        pebble: '#8C3B22', moss: '#422620', water: '#FF551A', waterDeep: '#CC2B0A', bank: '#2E1B18'
      },
      venom: {
        base: '#1E4730', alt1: '#2A6340', alt2: '#143321', sunlit: '#489E5C',
        path: '#4A5C38', pathInner: '#657D4C', pathEdge: '#2E3D23',
        pebble: '#78E060', moss: '#285936', water: '#4DFF66', waterDeep: '#1E9E3B', bank: '#304728'
      },
      astral: {
        base: '#25214F', alt1: '#353070', alt2: '#191638', sunlit: '#5C54AD',
        path: '#4C467A', pathInner: '#6F68A6', pathEdge: '#302B54',
        pebble: '#FFE082', moss: '#3B3573', water: '#66D4FF', waterDeep: '#316BC4', bank: '#463E7A'
      },
      void: {
        base: '#21102E', alt1: '#331947', alt2: '#14081F', sunlit: '#542675',
        path: '#3D224F', pathInner: '#593373', pathEdge: '#261233',
        pebble: '#FF5CE6', moss: '#3A194F', water: '#D84DFF', waterDeep: '#7A14A8', bank: '#2B1238'
      }
    };
    const pal = themes[mapDef.theme] || themes.wasteland;

    let seed = mapDef.id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 17);
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

    // 1. Base painterly fill
    ctx.fillStyle = pal.base;
    ctx.fillRect(0, 0, cw, ch);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, cw, ch);

    // 2. Large organic soft-blended meadow / terrain color patches (painterly dappled light)
    const patchCount = mapDef.isTown ? 260 : 340;
    for (let i = 0; i < patchCount; i++) {
      const px = rand() * cw;
      const py = rand() * ch;
      const rad = 28 + rand() * 88;
      const pick = rand();
      const col = pick < 0.38 ? pal.alt1 : (pick < 0.72 ? pal.alt2 : pal.sunlit);
      const grad = ctx.createRadialGradient(px, py, rad * 0.12, px, py, rad);
      grad.addColorStop(0, col);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.42 + rand() * 0.22;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();

      // Gentle soft bump variation
      const bg = bctx.createRadialGradient(px, py, rad * 0.1, px, py, rad);
      bg.addColorStop(0, pick < 0.5 ? '#969696' : '#6A6A6A');
      bg.addColorStop(1, 'rgba(128,128,128,0)');
      bctx.fillStyle = bg;
      bctx.beginPath();
      bctx.arc(px, py, rad, 0, Math.PI * 2);
      bctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // 3. Hand-painted grass tufts / snow sparkles / ember cracks dabs
    const dabCount = mapDef.isTown ? 3000 : 4200;
    for (let i = 0; i < dabCount; i++) {
      const dx = rand() * cw;
      const dy = rand() * ch;
      const r = rand();
      ctx.globalAlpha = mapDef.isTown ? 0.42 : 0.22;
      if (mapDef.theme === 'ashen') {
        ctx.fillStyle = r < 0.04 ? '#A8421B' : (r < 0.55 ? pal.alt1 : pal.alt2);
        ctx.fillRect(dx, dy, 1.5, 1.5);
      } else if (mapDef.theme === 'frost') {
        ctx.fillStyle = r < 0.18 ? '#D8EEFF' : (r < 0.7 ? pal.alt1 : pal.alt2);
        ctx.fillRect(dx, dy, 1.8, 1.8);
      } else {
        ctx.fillStyle = r < 0.44 ? pal.sunlit : (r < 0.90 ? pal.alt2 : (r < 0.96 ? '#E8D270' : '#D98EA8'));
        ctx.fillRect(dx, dy, 1.6, 1.6);
      }
      ctx.globalAlpha = 1.0;
    }

    // Helper: Organic feathered winding dirt road
    const drawOrganicPath = (points, widthPx) => {
      if (!points || points.length < 2) return;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Soft mossy/earthy outer transition
      ctx.save();
      ctx.strokeStyle = pal.pathEdge;
      ctx.lineWidth = widthPx + 18;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      points.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke();

      // Main warm sandy dirt path
      ctx.globalAlpha = 0.94;
      ctx.strokeStyle = pal.path;
      ctx.lineWidth = widthPx;
      ctx.stroke();

      // Sunlit center highlight
      ctx.globalAlpha = 0.58;
      ctx.strokeStyle = pal.pathInner;
      ctx.lineWidth = widthPx * 0.52;
      ctx.stroke();
      ctx.restore();

      // Bump indentation along path
      bctx.save();
      bctx.lineCap = 'round';
      bctx.lineJoin = 'round';
      bctx.strokeStyle = '#606060';
      bctx.lineWidth = widthPx;
      bctx.beginPath();
      points.forEach((pt, i) => i === 0 ? bctx.moveTo(pt.x, pt.y) : bctx.lineTo(pt.x, pt.y));
      bctx.stroke();
      bctx.restore();
    };

    if (mapDef.isTown) {
      const cx = 1020 / div, cy = 800 / div;
      // Soft earthy-moss contact shadow right beneath the 3D PavingStones150 stonework (zero mismatched yellow patches!)
      ctx.save();
      ctx.strokeStyle = 'rgba(42, 58, 24, 0.48)';
      ctx.lineCap = 'round';
      ctx.lineWidth = 54;
      ctx.beginPath(); ctx.moveTo(cx, 390 / div); ctx.lineTo(cx, 1210 / div); ctx.stroke();
      ctx.lineWidth = 50;
      ctx.beginPath(); ctx.moveTo(620 / div, cy); ctx.lineTo(1420 / div, cy); ctx.stroke();
      ctx.lineWidth = 40;
      ctx.beginPath(); ctx.moveTo(640 / div, cy); ctx.lineTo(640 / div, 1005 / div); ctx.stroke();
      ctx.fillStyle = 'rgba(42, 58, 24, 0.45)';
      ctx.beginPath(); ctx.arc(cx, cy, 118, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, 390 / div, 58, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, 1210 / div, 54, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 3. Scenic Lakeside Pond in Open East Meadow (world 1765, 860)
      const pondX = 1765 / div, pondY = 860 / div;
      ctx.fillStyle = pal.bank;
      ctx.beginPath(); ctx.ellipse(pondX, pondY, 72, 96, 0.14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.water;
      ctx.beginPath(); ctx.ellipse(pondX, pondY, 58, 80, 0.14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.waterDeep;
      ctx.beginPath(); ctx.ellipse(pondX + 6, pondY + 5, 38, 54, 0.14, 0, Math.PI * 2); ctx.fill();
    } else {
      // Dungeon winding natural trails connecting spawn & all camps
      const pts = [mapDef.spawn].concat(mapDef.camps.map(c => ({ x: c.x, y: c.y }))).map(p => ({ x: p.x / div, y: p.y / div }));
      drawOrganicPath(pts, 40);

      // Camp clearings (soft blended dirt/frost/ember arenas)
      for (const camp of mapDef.camps) {
        const cx = camp.x / div, cy = camp.y / div, cr = camp.radius / div;
        const cg = ctx.createRadialGradient(cx, cy, cr * 0.15, cx, cy, cr);
        if (camp.isBoss) {
          cg.addColorStop(0, 'rgba(185, 52, 28, 0.42)');
          cg.addColorStop(0.75, 'rgba(120, 34, 18, 0.22)');
          cg.addColorStop(1, 'rgba(0,0,0,0)');
        } else {
          cg.addColorStop(0, pal.path);
          cg.addColorStop(0.72, pal.pathEdge);
          cg.addColorStop(1, 'rgba(0,0,0,0)');
        }
        ctx.save();
        ctx.globalAlpha = camp.isBoss ? 0.9 : 0.65;
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        if (camp.isBoss) {
          ctx.strokeStyle = 'rgba(235, 96, 56, 0.65)';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(cx, cy, cr * 0.88, 0, Math.PI * 2); ctx.stroke();
        }
      }
    }

    // Scattered warm pebbles along paths for tactile depth
    for (let i = 0; i < (mapDef.isTown ? 420 : 480); i++) {
      ctx.fillStyle = pal.pebble;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(rand() * cw, rand() * ch, 1.5 + rand() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // Baked Static Directional Shadows & Contact AO for Buildings/Obstacles/Trees (0 GPU shadow pass cost, never shimmers!)
    ctx.save();
    const shOffX = -22 / div, shOffY = -18 / div;
    for (const ob of (mapDef.obstacles || [])) {
      const ox = ob.x / div, oy = ob.y / div, ow = ob.w / div, oh = ob.h / div;
      const cxO = ox + ow * 0.5, cyO = oy + oh * 0.5;
      const rad = Math.max(ow, oh) * 0.72;
      // Directional cast shadow opposite sun (+260, +220) -> (-22, -18)
      const gCast = ctx.createRadialGradient(cxO + shOffX, cyO + shOffY, rad * 0.18, cxO + shOffX, cyO + shOffY, rad * 1.08);
      gCast.addColorStop(0, 'rgba(12, 16, 26, 0.36)');
      gCast.addColorStop(0.65, 'rgba(12, 16, 26, 0.20)');
      gCast.addColorStop(1, 'rgba(12, 16, 26, 0)');
      ctx.fillStyle = gCast;
      ctx.beginPath();
      ctx.ellipse(cxO + shOffX, cyO + shOffY, ow * 0.68, oh * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
      // Contact AO right underneath footprint
      const gAo = ctx.createRadialGradient(cxO, cyO, rad * 0.12, cxO, cyO, rad * 0.85);
      gAo.addColorStop(0, 'rgba(8, 10, 18, 0.30)');
      gAo.addColorStop(1, 'rgba(8, 10, 18, 0)');
      ctx.fillStyle = gAo;
      ctx.beginPath();
      ctx.ellipse(cxO, cyO, ow * 0.58, oh * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (mapDef.isTown) {
      const townTreeSpots = [
        [95, 95], [640, 90], [835, 95], [1205, 95], [1400, 90], [1945, 95],
        [92, 420], [90, 940], [95, 1480],
        [1948, 390], [1950, 710], [1945, 1130], [1945, 1485],
        [610, 1485], [820, 1490], [1220, 1490], [1430, 1485],
        [770, 515], [1270, 515], [785, 1065], [1255, 1065],
        [1635, 760], [1865, 760], [1640, 1085]
      ];
      for (const [tx, tz] of townTreeSpots) {
        const sx = (tx - 18) / div, sy = (tz - 14) / div, sr = 64 / div;
        const gt = ctx.createRadialGradient(sx, sy, sr * 0.15, sx, sy, sr);
        gt.addColorStop(0, 'rgba(10, 18, 22, 0.34)');
        gt.addColorStop(0.6, 'rgba(10, 18, 22, 0.16)');
        gt.addColorStop(1, 'rgba(10, 18, 22, 0)');
        ctx.fillStyle = gt;
        ctx.beginPath();
        ctx.ellipse(sx, sy, sr * 1.15, sr * 0.9, -0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = 4;

    const bumpTex = new THREE.CanvasTexture(bumpCanvas);
    bumpTex.magFilter = THREE.LinearFilter;
    bumpTex.minFilter = THREE.LinearMipmapLinearFilter;
    return { tex, bumpTex, canvas };
  }

  /* ==================== REAL 3D QUATERNIUS ARCHITECTURE, NATURE & BRAZIERS ==================== */
  function build3DEnvironment(worldGroup, mapDef) {
    const animatedProps = [];
    const buildToken = (worldGroup.userData.buildToken || 0) + 1;
    worldGroup.userData.buildToken = buildToken;
    worldGroup.userData.cullableProps = [];

    const wallTexCache = {};
    const getWallTex = (k) => { if (!wallTexCache[k]) wallTexCache[k] = makeWallTexture(k); return wallTexCache[k]; };
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6E6459, roughness: 0.92 });
    const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x352E2A, roughness: 0.9 });

    // Helper: 3D Flickering Brazier with PointLight
    const addBrazier = (x, z, colorHex, intensity, dist) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(10, 15, 28, 6), darkStoneMat);
      base.position.y = 14; base.castShadow = false; base.receiveShadow = true;
      g.add(base);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(16, 10, 8, 6), stoneMat);
      bowl.position.y = 30; bowl.castShadow = false;
      g.add(bowl);
      const flame = new THREE.Mesh(
        new THREE.OctahedronGeometry(9, 0),
        new THREE.MeshBasicMaterial({ color: colorHex })
      );
      flame.position.y = 40;
      g.add(flame);
      const halo = new THREE.Mesh(
        new THREE.CircleGeometry(28, 12),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 2.0;
      g.add(halo);
      g.position.set(x, 0, z);
      worldGroup.add(g);
      animatedProps.push({ type: 'brazier', x, z, flame, halo, light: null, baseInt: intensity || 1.4, phase: Math.random() * 6.28 });
    };

    // 1. Keep iconic crystalline/obsidian landmarks & town braziers immediately
    for (const ob of mapDef.obstacles) {
      const cx = ob.x + ob.w / 2;
      const cz = ob.y + ob.h / 2;
      if (ob.kind === 'ice_pillar') {
        const iceMat = new THREE.MeshStandardMaterial({
          map: getWallTex('ice_pillar'), color: 0x9EEBFF, emissive: 0x164466,
          roughness: 0.25, metalness: 0.15
        });
        for (let i = 0; i < 4; i++) {
          const r = 34 + (i % 2) * 16;
          const h = 110 + (i === 0 ? 70 : (i * 22));
          const spire = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), iceMat);
          spire.position.set(cx + (i - 1.5) * 32, h / 2, cz + ((i % 2) - 0.5) * 36);
          spire.rotation.z = (i - 1.5) * 0.08;
          spire.castShadow = false; spire.receiveShadow = true;
          worldGroup.add(spire);
        }
      } else if (ob.kind === 'obsidian') {
        const wall = new THREE.Mesh(
          new THREE.BoxGeometry(ob.w * 0.72, 125, ob.h * 0.65),
          new THREE.MeshStandardMaterial({ map: getWallTex('obsidian'), roughness: 0.65, metalness: 0.25 })
        );
        wall.position.set(cx, 62.5, cz);
        wall.castShadow = false; wall.receiveShadow = true;
        worldGroup.add(wall);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(ob.w * 0.78, 16, ob.h * 0.72), darkStoneMat);
        cap.position.set(cx, 130, cz);
        cap.castShadow = false;
        worldGroup.add(cap);
      }
    }

    // Helper: Seamless Classical Carved Stone Relief Pillar (uses user's uploaded texture + auto-generated bumpMap)
    const _carvedPillarMatCache = {};
    const getCarvedPillarMaterials = (theme) => {
      if (_carvedPillarMatCache[theme]) return _carvedPillarMatCache[theme];
      const tints = {
        wasteland: 0xF0E6D4,
        frost:     0xCBE8FA,
        venom:     0xC4DFC2,
        astral:    0xD6D2FA,
        void:      0xBDA2DE,
        ashen:     0xCFAFA3
      };
      const capTints = {
        wasteland: 0x9C907E,
        frost:     0x7CA4BD,
        venom:     0x6E856C,
        astral:    0x857FAD,
        void:      0x6F5A8A,
        ashen:     0x7A5E56
      };
      const tintHex = tints[theme] || 0xEDE3D2;
      const capHex = capTints[theme] || 0x8F8474;

      let shaftMat;
      if (typeof window !== 'undefined' && window.ACRITO_PILLAR_TEX_DATA) {
        const img = new Image();
        const mapTex = new THREE.Texture(img);
        mapTex.wrapS = THREE.RepeatWrapping;
        mapTex.wrapT = THREE.RepeatWrapping;
        mapTex.repeat.set(2, 1.35);
        mapTex.anisotropy = 4;

        const bumpCanvas = document.createElement('canvas');
        bumpCanvas.width = 512; bumpCanvas.height = 512;
        const bumpTex = new THREE.CanvasTexture(bumpCanvas);
        bumpTex.wrapS = THREE.RepeatWrapping;
        bumpTex.wrapT = THREE.RepeatWrapping;
        bumpTex.repeat.set(2, 1.35);

        img.onload = () => {
          mapTex.needsUpdate = true;
          const bctx = bumpCanvas.getContext('2d');
          bctx.drawImage(img, 0, 0, 512, 512);
          const idata = bctx.getImageData(0, 0, 512, 512);
          const d = idata.data;
          for (let i = 0; i < d.length; i += 4) {
            const lum = Math.min(255, Math.max(0, ((d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) - 128) * 1.45 + 128));
            d[i] = d[i + 1] = d[i + 2] = lum;
          }
          bctx.putImageData(idata, 0, 0);
          bumpTex.needsUpdate = true;
        };
        img.src = window.ACRITO_PILLAR_TEX_DATA;

        shaftMat = new THREE.MeshStandardMaterial({
          map: mapTex,
          bumpMap: bumpTex,
          bumpScale: 3.4,
          color: tintHex,
          roughness: 0.80,
          metalness: 0.08
        });
      } else {
        shaftMat = new THREE.MeshStandardMaterial({ map: getWallTex('ruin'), color: tintHex, roughness: 0.85 });
      }
      const trimMat = new THREE.MeshStandardMaterial({ color: capHex, roughness: 0.86, metalness: 0.06 });
      _carvedPillarMatCache[theme] = { shaftMat, trimMat };
      return _carvedPillarMatCache[theme];
    };

    const addCarvedPillar = (x, z, radius, height, theme, broken) => {
      const { shaftMat, trimMat } = getCarvedPillarMaterials(theme);
      const bronzeRimMat = new THREE.MeshStandardMaterial({ color: 0x9C7D46, roughness: 0.45, metalness: 0.55 });
      const g = new THREE.Group();
      const baseH = 12;
      // Stepped carved octagonal base (no clunky flat square slabs!)
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.38, radius * 1.52, baseH, 8), shaftMat);
      plinth.position.y = baseH / 2;
      plinth.receiveShadow = true;
      g.add(plinth);

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.12, radius * 1.28, 7, 16), trimMat);
      collar.position.y = baseH + 3.5;
      g.add(collar);

      const shaftH = Math.max(48, height - baseH - (broken ? 6 : 22));
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.95, radius * 1.04, shaftH, 20, 1, false), shaftMat);
      shaft.position.y = baseH + 7 + shaftH / 2;
      shaft.receiveShadow = true;
      g.add(shaft);

      if (!broken) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.02, 2.2, 8, 20), bronzeRimMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = baseH + 7 + shaftH + 1;
        g.add(ring);

        const echinus = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.32, radius * 0.98, 10, 16), shaftMat);
        echinus.position.y = baseH + 7 + shaftH + 6;
        g.add(echinus);

        const crown = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.36, radius * 1.32, 6, 8), trimMat);
        crown.position.y = baseH + 7 + shaftH + 13;
        g.add(crown);
      } else {
        const capBroken = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.78, radius * 0.95, 11, 12), shaftMat);
        capBroken.position.y = baseH + 7 + shaftH + 4;
        capBroken.rotation.z = 0.16;
        g.add(capBroken);
      }

      g.position.set(x, 0, z);
      worldGroup.add(g);
    };

    // Helper: AAA Multi-Shard Glowing Crystal Formation (replaces cheap single-shard carrots!)
    const addCrystalCluster = (x, z, scale, colorHex, emissiveHex) => {
      const g = new THREE.Group();
      const rockBaseMat = new THREE.MeshStandardMaterial({ color: 0x262126, roughness: 0.92, metalness: 0.08 });
      const crystalMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: emissiveHex,
        emissiveIntensity: 0.85,
        roughness: 0.14,
        metalness: 0.25,
        transparent: true,
        opacity: 0.92
      });
      // Dark rocky crag mound at base
      const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(26 * scale, 0), rockBaseMat);
      mound.scale.set(1.2, 0.42, 1.15);
      mound.position.y = 7 * scale;
      g.add(mound);

      // 5 angled faceted crystal spires
      const shards = [
        [0, 0, 13, 92, 0.05, 0.04],
        [15, 8, 9.5, 68, 0.28, -0.22],
        [-14, 10, 9.0, 62, -0.26, -0.18],
        [10, -14, 8.5, 56, 0.22, 0.30],
        [-12, -10, 8.0, 50, -0.24, 0.25]
      ];
      shards.forEach(([ox, oz, rad, h, rx, rz]) => {
        const sMesh = new THREE.Mesh(new THREE.ConeGeometry(rad * scale, h * scale, 6), crystalMat);
        sMesh.position.set(ox * scale, (h * scale) * 0.46 + 4, oz * scale);
        sMesh.rotation.set(rx, ox * 0.2, rz);
        g.add(sMesh);
      });

      // Soft additive ground glow pool under the crystal formation
      const glow = new THREE.Mesh(
        new THREE.CircleGeometry(54 * scale, 20),
        new THREE.MeshBasicMaterial({ color: emissiveHex, transparent: true, opacity: 0.26, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })
      );
      glow.rotation.x = -Math.PI / 2;
      glow.position.y = 1.6;
      g.add(glow);

      g.position.set(x, 0, z);
      worldGroup.add(g);
    };

    if (mapDef.isTown) {
      // Seamless Classical Paving Stones (PavingStones150) covering 100% of Plaza, Boulevards, Merchant Lane & Dais Pads!
      if (typeof window !== 'undefined' && window.ACRITO_PAVING_TEX_DATA) {
        const TILE_WORLD = 148;
        const makePaveMat = (repX, repY) => {
          const img = new Image();
          const tex = new THREE.Texture(img);
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(repX, repY);
          tex.anisotropy = 4;
          img.onload = () => { tex.needsUpdate = true; };
          img.src = window.ACRITO_PAVING_TEX_DATA;
          return new THREE.MeshStandardMaterial({
            map: tex,
            color: 0xD6CBB8,
            roughness: 0.86,
            metalness: 0.04,
            polygonOffset: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -2
          });
        };
        const curbMat = new THREE.MeshStandardMaterial({ color: 0x8C7F6A, roughness: 0.90, metalness: 0.05 });
        const goldInlayMat = new THREE.MeshBasicMaterial({ color: 0xE6C87A, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });

        const addPavedCircle = (x, z, r, y) => {
          const curb = new THREE.Mesh(new THREE.RingGeometry(r - 2, r + 6, 48), curbMat);
          curb.rotation.x = -Math.PI / 2; curb.position.set(x, y + 0.08, z);
          worldGroup.add(curb);
          const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 48), makePaveMat((r * 2) / TILE_WORLD, (r * 2) / TILE_WORLD));
          disc.rotation.x = -Math.PI / 2; disc.position.set(x, y, z); disc.receiveShadow = true;
          worldGroup.add(disc);
        };
        const addPavedRect = (x, z, w, h, y) => {
          const rect = new THREE.Mesh(new THREE.PlaneGeometry(w, h), makePaveMat(w / TILE_WORLD, h / TILE_WORLD));
          rect.rotation.x = -Math.PI / 2; rect.position.set(x, y, z); rect.receiveShadow = true;
          worldGroup.add(rect);
        };

        // 1. Connecting Boulevards (exact full spans between circular pads — zero yellow gaps!)
        addPavedRect(1020, 800, 88, 820, 0.55);   // N-S Avenue (Portal 390 <-> Shrine 1210)
        addPavedRect(1020, 800, 800, 84, 0.58);   // E-W Avenue (Forge 620 <-> Stash 1420)
        addPavedRect(640,  905, 64, 210, 0.56);   // West Gem Merchant Branch (800 -> 1005)

        // 2. Circular Stone Plazas & Endcap Pads (covering every NPC & Portal seamlessly!)
        addPavedCircle(1020, 800,  218, 0.72);    // Grand Central Plaza
        addPavedCircle(1020, 390,  106, 0.70);    // Northern Portal Sanctum Pad
        addPavedCircle(1020, 1210, 100, 0.70);    // Southern Ascension Shrine Pad
        addPavedCircle(625,  800,  62,  0.66);    // West Forge Pad
        addPavedCircle(1415, 800,  62,  0.66);    // East Stash Pad
        addPavedCircle(640,  1005, 58,  0.66);    // SW Gem Merchant Pad

        // 3. Subtle Classical Gold Sun-Compass Inlay on Central Plaza
        const ringOuter = new THREE.Mesh(new THREE.RingGeometry(138, 143, 48), goldInlayMat);
        ringOuter.rotation.x = -Math.PI / 2; ringOuter.position.set(1020, 0.92, 800); worldGroup.add(ringOuter);
        const ringInner = new THREE.Mesh(new THREE.RingGeometry(84, 87, 48), goldInlayMat);
        ringInner.rotation.x = -Math.PI / 2; ringInner.position.set(1020, 0.92, 800); worldGroup.add(ringInner);
      }

      // Expanded Sparkling 3D Water Pond surface in East Lakeside Garden (1765, 860)
      const pondGeo = new THREE.CircleGeometry(126, 28);
      const pondMat = new THREE.MeshStandardMaterial({
        color: 0x35B5FF, emissive: 0x0B4A75, emissiveIntensity: 0.35,
        roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.86
      });
      const pondMesh = new THREE.Mesh(pondGeo, pondMat);
      pondMesh.rotation.x = -Math.PI / 2;
      pondMesh.scale.set(0.92, 1.28, 1);
      pondMesh.position.set(1765, 1.5, 860);
      worldGroup.add(pondMesh);
      animatedProps.push({ type: 'water', mesh: pondMesh, baseY: 1.5, phase: 0 });

      // 6 clean symmetrical village braziers (uncluttered!)
      const bzPts = [
        [910, 465], [1130, 465],     // 北區傳送陣兩側
        [865, 650], [1175, 650],     // 中央廣場北側
        [910, 1135], [1130, 1135]    // 南區轉職神殿兩側
      ];
      bzPts.forEach(([bx, bz]) => addBrazier(bx, bz, 0xFF9C3E, 1.3, 380));
    } else {
      const brazierColor = mapDef.theme === 'frost' ? 0x66E0FF : (mapDef.theme === 'ashen' ? 0xFF551A : (mapDef.theme === 'void' ? 0xD466FF : (mapDef.theme === 'venom' ? 0x5CFF7A : 0xFFA238)));

      // Regular Dungeon Landmarks: Flanking Carved Temple Columns cleanly OUTSIDE each ruin/obsidian footprint (zero clipping!)
      if (!mapDef.isBossArena) {
        for (const ob of mapDef.obstacles) {
          const cx = ob.x + ob.w / 2;
          const cz = ob.y + ob.h / 2;
          if (ob.kind === 'ruin') {
            addCarvedPillar(cx - ob.w * 0.52, cz + ob.h * 0.18, 20, 146, mapDef.theme, false);
            addCarvedPillar(cx + ob.w * 0.52, cz - ob.h * 0.15, 19, 102, mapDef.theme, true);
          } else if (ob.kind === 'obsidian') {
            addCarvedPillar(cx - ob.w * 0.46, cz, 21, 152, mapDef.theme, false);
            addCarvedPillar(cx + ob.w * 0.46, cz, 21, 152, mapDef.theme, false);
          }
        }
      }

      // Full Architectural Sanctum Overhaul for Boss Arenas (Stone-Flagged Floor + Perimeter Temple Walls + Glowing Runic Seal + Real Lighting!)
      if (mapDef.isBossArena) {
        const floorTints = {
          ashen:     0x58423D,
          frost:     0x7FA7C4,
          wasteland: 0x7A7366,
          venom:     0x49664E,
          emerald:   0x5A6B4D,
          astral:    0x5A578A,
          void:      0x4A385C
        };
        const fTint = floorTints[mapDef.theme] || 0x6A6358;

        // 1. Real Seamless Stone-Flagged Floor covering the ENTIRE Boss Sanctum (replaces blurry brown polka-dot floor!)
        if (typeof window !== 'undefined' && window.ACRITO_PAVING_TEX_DATA) {
          const fImg = new Image();
          const fTex = new THREE.Texture(fImg);
          fTex.wrapS = THREE.RepeatWrapping;
          fTex.wrapT = THREE.RepeatWrapping;
          fTex.repeat.set(mapDef.width / 165, mapDef.height / 165);
          fTex.anisotropy = 4;
          fImg.onload = () => { fTex.needsUpdate = true; };
          fImg.src = window.ACRITO_PAVING_TEX_DATA;
          const sanctumFloor = new THREE.Mesh(
            new THREE.PlaneGeometry(mapDef.width, mapDef.height),
            new THREE.MeshStandardMaterial({
              map: fTex,
              color: fTint,
              roughness: 0.84,
              metalness: 0.08,
              polygonOffset: true,
              polygonOffsetFactor: -1,
              polygonOffsetUnits: -1
            })
          );
          sanctumFloor.rotation.x = -Math.PI / 2;
          sanctumFloor.position.set(mapDef.width / 2, 0.55, mapDef.height / 2);
          sanctumFloor.receiveShadow = true;
          worldGroup.add(sanctumFloor);
        }

        // 2. Real Carved Stone Perimeter Sanctum Walls (framing all 4 edges so you NEVER see a cheap floating cardboard edge!)
        const { shaftMat: wallCarvedMat, trimMat: wallTrimMat } = getCarvedPillarMaterials(mapDef.theme);
        const wallH = 118, wallT = 46;
        const addBorderWall = (w, d, x, z) => {
          const wall = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), wallCarvedMat);
          wall.position.set(x, wallH / 2, z);
          wall.receiveShadow = true;
          worldGroup.add(wall);
          const coping = new THREE.Mesh(new THREE.BoxGeometry(w + 8, 12, d + 8), wallTrimMat);
          coping.position.set(x, wallH + 6, z);
          worldGroup.add(coping);
        };
        addBorderWall(mapDef.width + wallT, wallT, mapDef.width / 2, 16);
        addBorderWall(mapDef.width + wallT, wallT, mapDef.width / 2, mapDef.height - 16);
        addBorderWall(wallT, mapDef.height, 16, mapDef.height / 2);
        addBorderWall(wallT, mapDef.height, mapDef.width - 16, mapDef.height / 2);
      }

      for (const camp of mapDef.camps) {
        if (camp.isBoss) {
          // 3. Raised Circular Stone Boss Dais + Intricate Glowing Runic Floor Seal
          const daisR = camp.radius + 95;
          const { shaftMat: daisStoneMat, trimMat: daisTrimMat } = getCarvedPillarMaterials(mapDef.theme);
          const daisStep = new THREE.Mesh(new THREE.CylinderGeometry(daisR, daisR + 18, 6, 48), daisTrimMat);
          daisStep.position.set(camp.x, 3, camp.y);
          daisStep.receiveShadow = true;
          worldGroup.add(daisStep);

          const runeCol = new THREE.Color(brazierColor);
          const sealRing1 = new THREE.Mesh(
            new THREE.RingGeometry(daisR - 14, daisR - 6, 64),
            new THREE.MeshBasicMaterial({ color: runeCol, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
          );
          sealRing1.rotation.x = -Math.PI / 2; sealRing1.position.set(camp.x, 6.4, camp.y); worldGroup.add(sealRing1);

          const sealRing2 = new THREE.Mesh(
            new THREE.RingGeometry(camp.radius * 0.65, camp.radius * 0.69, 48),
            new THREE.MeshBasicMaterial({ color: runeCol, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
          );
          sealRing2.rotation.x = -Math.PI / 2; sealRing2.position.set(camp.x, 6.4, camp.y); worldGroup.add(sealRing2);

          // 4. Dramatic Warm/Biome PointLights illuminating the Sanctum Colonnade & Demon King Altar!
          const bossLight = new THREE.PointLight(brazierColor, 2.6, 860, 1.35);
          bossLight.position.set(camp.x, 145, camp.y - 60);
          worldGroup.add(bossLight);
          const altarLight = new THREE.PointLight(brazierColor, 2.2, 620, 1.4);
          altarLight.position.set(camp.x, 125, camp.y - camp.radius - 190);
          worldGroup.add(altarLight);

          // 5. Spacious Grand Temple Colonnade Ring (wide unobstructed combat arena!)
          const R_col = camp.radius + 175;
          const isHorizontalBoss = !mapDef.isEndgameArena;
          for (let i = 0; i < 8; i++) {
            const a = (Math.PI * 2 * i) / 8;
            if (Math.abs(Math.sin(a) + 1) < 0.15) continue; // North gap for Demon King Altar
            if (isHorizontalBoss && Math.abs(Math.cos(a) + 1) < 0.15) continue; // West entrance gap
            if (!isHorizontalBoss && Math.abs(Math.sin(a) - 1) < 0.15) continue; // South entrance gap
            const px = camp.x + Math.cos(a) * R_col;
            const pz = camp.y + Math.sin(a) * R_col;
            addCarvedPillar(px, pz, 24, 178, mapDef.theme, false);
          }

          // 6. Ceremonial Stone Runner & Colonnade leading into Story Boss Arenas (from West Spawn -> East Boss)
          if (isHorizontalBoss) {
            const runner = new THREE.Mesh(
              new THREE.PlaneGeometry(920, 130),
              new THREE.MeshStandardMaterial({ color: mapDef.theme === 'frost' ? 0x264D6B : (mapDef.theme === 'ashen' ? 0x4A1B16 : 0x3A322B), roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
            );
            runner.rotation.x = -Math.PI / 2;
            runner.position.set(740, 0.9, camp.y);
            worldGroup.add(runner);
            const trimN = new THREE.Mesh(new THREE.PlaneGeometry(920, 6), new THREE.MeshBasicMaterial({ color: runeCol, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
            trimN.rotation.x = -Math.PI / 2; trimN.position.set(740, 1.1, camp.y - 62); worldGroup.add(trimN);
            const trimS = trimN.clone(); trimS.position.set(740, 1.1, camp.y + 62); worldGroup.add(trimS);

            [540, 820].forEach((ax) => {
              addCarvedPillar(ax, camp.y - 235, 22, 168, mapDef.theme, false);
              addCarvedPillar(ax, camp.y + 235, 22, 168, mapDef.theme, false);
            });
          }

          // 7. Biome Multi-Shard Glowing Crystal Formations cleanly tucked between outer columns (ZERO floating orange carrots!)
          const cPal = mapDef.theme === 'frost'   ? [0x99F2FF, 0x22C8FF]
                     : mapDef.theme === 'ashen'   ? [0xFF8C42, 0xFF3800]
                     : mapDef.theme === 'void'    ? [0xE08CFF, 0x9E2BFF]
                     : mapDef.theme === 'astral'  ? [0x9CE8FF, 0x3B9EFF]
                     : mapDef.theme === 'venom' || mapDef.theme === 'emerald' ? [0x88FF9E, 0x1EE05A]
                     : [0xFFE082, 0xE69524];
          [-Math.PI * 0.62, -Math.PI * 0.38, Math.PI * 0.38, Math.PI * 0.62].forEach((ca) => {
            addCrystalCluster(
              camp.x + Math.cos(ca) * (R_col + 68),
              camp.y + Math.sin(ca) * (R_col + 68),
              1.15, cPal[0], cPal[1]
            );
          });
        } else {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(4, 5, 84, 5), darkStoneMat);
          pole.position.set(camp.x, 42, camp.y - 34);
          pole.castShadow = false;
          worldGroup.add(pole);
          const banner = new THREE.Mesh(
            new THREE.BoxGeometry(26, 32, 3),
            new THREE.MeshStandardMaterial({ color: mapDef.theme === 'frost' ? 0x2F74B5 : 0x8F2822, roughness: 0.8 })
          );
          banner.position.set(camp.x + 14, 62, camp.y - 34);
          banner.castShadow = false;
          worldGroup.add(banner);
        }
      }
    }

    // 2. Populate Real Quaternius 3D Models (Buildings, Trees, Bushes, Flowers, Rocks, Fences, Wagons)
    const propGroup = new THREE.Group();
    worldGroup.add(propGroup);

    const populateQuaterniusProps = () => {
      if (worldGroup.userData.buildToken !== buildToken) return;
      const hasModels = Object.keys(EnvModelLibrary.templates).length > 0;
      const _batchPlacements = [];
      const addM = (key, x, z, sMul, rotY, tint, yOff) => {
        _batchPlacements.push({ key, x, z, sMul, rotY, tint, yOff });
        return null;
      };

      // Build a complete Quaternius medieval cottage from modular walls + round-tile roof
      const buildMedievalHouse = (ob) => {
        const cx = ob.x + ob.w / 2;
        const cz = ob.y + ob.h / 2;
        if (!hasModels || !EnvModelLibrary.templates.roof_4x4) {
          // Graceful fallback if offline
          const h = ob.kind === 'guild_hall' ? 115 : 88;
          const body = new THREE.Mesh(new THREE.BoxGeometry(ob.w, h, ob.h), new THREE.MeshStandardMaterial({ map: getWallTex(ob.kind), roughness: 0.85 }));
          body.position.set(cx, h / 2, cz); body.castShadow = false; body.receiveShadow = true;
          propGroup.add(body);
          return;
        }
        const isLarge = ob.kind === 'guild_hall';
        const wScale = isLarge ? 1.15 : 1.0;
        const wallSpan = 88 * wScale;
        const halfW = wallSpan;
        const halfD = (ob.h * 0.44);
        const facingSouth = cz < mapDef.height / 2;
        const frontZ = facingSouth ? (cz + halfD) : (cz - halfD);
        const backZ = facingSouth ? (cz - halfD) : (cz + halfD);
        const frontRot = facingSouth ? 0 : Math.PI;
        const backRot = facingSouth ? Math.PI : 0;

        // Front facade: Door + flanking Window walls
        addM('wall_door', cx, frontZ, wScale, frontRot);
        addM('wall_win', cx - halfW * 0.92, frontZ, wScale, frontRot);
        addM('wall_win', cx + halfW * 0.92, frontZ, wScale, frontRot);
        // Back facade
        addM('wall_win', cx - halfW * 0.5, backZ, wScale, backRot);
        addM('wall_win', cx + halfW * 0.5, backZ, wScale, backRot);
        // Side walls
        addM('wall_win', cx - halfW * 1.38, cz, wScale, -Math.PI / 2);
        addM('wall_win', cx + halfW * 1.38, cz, wScale, Math.PI / 2);
        // Warm interior fill box so no light leaks through seams
        const coreH = 128 * wScale;
        const core = new THREE.Mesh(
          new THREE.BoxGeometry(ob.w * 0.92, coreH, ob.h * 0.84),
          new THREE.MeshStandardMaterial({ color: 0xD4C3A3, roughness: 0.92 })
        );
        core.position.set(cx, coreH / 2, cz);
        core.castShadow = false; core.receiveShadow = true;
        propGroup.add(core);
        // Textured Quaternius Round-Tile Roof
        const roof = addM('roof_4x4', cx, cz, isLarge ? 1.18 : 1.04, 0, null, coreH - 6);
        if (roof) roof.scale.z *= 0.78;
      };

      // Deterministic PRNG per map
      let s = mapDef.width * 7 + mapDef.id.charCodeAt(0) * 131;
      const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

      // 2A. Obstacles
      for (const ob of mapDef.obstacles) {
        const cx = ob.x + ob.w / 2;
        const cz = ob.y + ob.h / 2;
        if (ob.kind === 'guild_hall' || ob.kind === 'cottage') {
          buildMedievalHouse(ob);
          // Cozy village details around each house: bushes, flowers, crates, fences
          addM('bush_flower', ob.x - 24, ob.y + ob.h + 10, 0.95, r() * 6.28);
          addM('crate', ob.x + ob.w + 18, ob.y + ob.h - 24, 1.0, 0.35);
          addM('flower_1', ob.x + 28, ob.y + ob.h + 22, 1.0, r() * 6.28);
        } else if (ob.kind === 'ruin') {
          if (hasModels) {
            if (r() < 0.52 && EnvModelLibrary.templates.castle_ruins) {
              addM('castle_ruins', cx, cz, 0.92 + r() * 0.18, r() * 6.28);
            } else if (EnvModelLibrary.templates.tower_ruins) {
              addM('tower_ruins', cx, cz, 0.88 + r() * 0.18, r() * 6.28);
            } else {
              addM('wall_arch', cx - 42, cz, 1.15, 0.15, 0x9E9A8B);
              addM('wall_arch', cx + 42, cz - 14, 1.05, -0.25, 0x8F8C7D);
            }
            addM('rock_1', cx - ob.w * 0.36, cz + ob.h * 0.28, 1.12, r() * 6.28, 0x8A8E7A);
            addM('rock_2', cx + ob.w * 0.34, cz + ob.h * 0.24, 1.02, r() * 6.28, 0x7D826E);
            addM('bush_common', cx, cz + ob.h * 0.32, 1.05, r() * 6.28);
          } else {
            const wall = new THREE.Mesh(new THREE.BoxGeometry(ob.w, 72, ob.h * 0.65), new THREE.MeshStandardMaterial({ map: getWallTex('ruin'), roughness: 0.94 }));
            wall.position.set(cx, 36, cz); wall.castShadow = false; propGroup.add(wall);
          }
        } else if (ob.kind === 'ice_pillar' && hasModels) {
          if (EnvModelLibrary.templates.ice_crystals) {
            addM('ice_crystals', cx, cz, 1.05, r() * 6.28);
            addM('ice_crystals', cx - 56, cz + 30, 0.72, r() * 6.28);
          }
          addM('rock_1', cx - 64, cz + 42, 0.95, r() * 6.28, 0xA8D4F0);
          addM('rock_2', cx + 68, cz - 36, 0.9, r() * 6.28, 0xB8E0FA);
          addM('tree_pine_1', cx + 76, cz + 44, 0.95, r() * 6.28, 0xBFE6FF);
        } else if (ob.kind === 'obsidian' && hasModels) {
          addM('wall_arch', cx, cz + ob.h * 0.35, 1.1, 0, 0x4A3236);
          addM('rock_1', cx - ob.w * 0.38, cz + 20, 1.05, r() * 6.28, 0x422B2B);
          addM('rock_2', cx + ob.w * 0.38, cz - 18, 1.0, r() * 6.28, 0x3A2424);
        }
      }

      // 2B. Town Scenic Lush Capital (2x Area, 4 Redesigned Districts)
      if (mapDef.isTown && hasModels) {
        // Lush perimeter forest & courtyard shade trees (24 trees framing the expanded capital)
        const treeRing = [
          [95, 95, 'tree_common_1', 1.15], [640, 90, 'tree_common_2', 1.08], [835, 95, 'tree_common_1', 1.12],
          [1205, 95, 'tree_common_2', 1.12], [1400, 90, 'tree_common_1', 1.08], [1945, 95, 'tree_common_2', 1.15],
          [92, 420, 'tree_common_2', 1.05], [90, 940, 'tree_common_1', 1.12], [95, 1480, 'tree_common_1', 1.10],
          [1948, 390, 'tree_common_1', 1.10], [1950, 710, 'tree_common_2', 1.06], [1945, 1130, 'tree_common_1', 1.08], [1945, 1485, 'tree_common_2', 1.10],
          [610, 1485, 'tree_common_1', 1.05], [820, 1490, 'tree_common_2', 1.08], [1220, 1490, 'tree_common_1', 1.08], [1430, 1485, 'tree_common_2', 1.05],
          // Inner plaza corner shade trees framing the 4 avenues
          [770, 515, 'tree_common_2', 0.96], [1270, 515, 'tree_common_1', 0.96],
          [785, 1065, 'tree_common_1', 0.95], [1255, 1065, 'tree_common_2', 0.95],
          // Lakeside garden trees
          [1635, 760, 'tree_common_1', 0.94], [1865, 760, 'tree_common_2', 0.98], [1640, 1085, 'tree_common_1', 0.95]
        ];
        treeRing.forEach(([x, z, k, sc]) => addM(k, x, z, sc, r() * 6.28));

        // Rustic Wooden Fences lining the 4 district edges & gardens
        const fences = [
          [580, 260, 0], [655, 260, 0], [730, 260, 0],
          [1310, 260, 0], [1385, 260, 0], [1460, 260, 0],
          [220, 910, 0.06], [295, 915, 0.06], [370, 920, 0.06],
          [560, 1340, 0], [635, 1340, 0], [1405, 1340, 0], [1480, 1340, 0]
        ];
        fences.forEach(([x, z, rot]) => addM('fence', x, z, 1.0, rot));

        // Clean Merchant Wagon & Crates near Forge (640,800) and Stash (1400,800)
        addM('wagon', 495, 735, 1.0, 0.32);
        addM('crate', 555, 745, 0.92, 0.2);
        addM('crate', 580, 760, 0.82, -0.3);
        addM('crate', 1470, 765, 0.92, 0.45);
        addM('crate', 1495, 785, 0.82, 0.12);

        // Scenic Pond Rocks, Wildflowers & Bushes around the Open East Pond (1765, 860)
        const pondProps = [
          ['rock_1', 1650, 785, 0.92], ['rock_2', 1658, 945, 0.88],
          ['rock_1', 1865, 780, 0.95], ['rock_2', 1872, 955, 0.90],
          ['bush_flower', 1645, 860, 1.12], ['bush_flower', 1875, 865, 1.08],
          ['flower_1', 1685, 735, 1.2], ['flower_2', 1695, 995, 1.2],
          ['grass_tall', 1640, 820, 1.15], ['grass_tall', 1645, 905, 1.15],
          ['grass_tall', 1855, 825, 1.12], ['grass_tall', 1860, 915, 1.12]
        ];
        pondProps.forEach(([k, x, z, sc]) => addM(k, x, z, sc, r() * 6.28));

        // Vibrant Flower & Bush Meadows lining the Grand Boulevards & Courtyards
        const gardens = [
          ['bush_flower', 855, 315, 1.05], ['bush_flower', 1185, 315, 1.05],
          ['flower_1', 875, 495, 1.18], ['flower_2', 1165, 495, 1.18],
          ['flower_2', 465, 790, 1.2], ['flower_1', 500, 825, 1.12],
          ['bush_flower', 725, 1185, 1.08], ['bush_flower', 1315, 1185, 1.08],
          ['flower_1', 825, 1275, 1.18], ['flower_2', 1215, 1275, 1.18],
          ['rock_2', 330, 465, 0.88], ['bush_common', 300, 495, 1.05],
          ['rock_1', 1690, 405, 0.85], ['bush_common', 1720, 430, 1.0],
          ['grass_tall', 825, 580, 1.12], ['grass_tall', 1215, 580, 1.12],
          ['grass_tall', 825, 1015, 1.12], ['grass_tall', 1215, 1015, 1.12],
          ['flower_1', 265, 1045, 1.18], ['flower_2', 305, 1075, 1.15],
          ['flower_1', 1380, 920, 1.15], ['flower_2', 1425, 950, 1.15]
        ];
        gardens.forEach(([k, x, z, sc]) => addM(k, x, z, sc, r() * 6.28));

        // Twin Classical Goddess Statues flanking the Northern Portal Sanctum
        if (EnvModelLibrary.templates.goddess_statue) {
          addM('goddess_statue', 865, 360, 1.0, 0.35);
          addM('goddess_statue', 1175, 360, 1.0, -0.35);
        }
        // 3D Flame Torches lining the Grand Central Plaza entrances
        if (EnvModelLibrary.templates.torch_flame) {
          [[955, 585], [1085, 585], [955, 1015], [1085, 1015]].forEach(([tx, tz]) => addM('torch_flame', tx, tz, 0.95, 0));
        }
      }

      // 2B-BOSS. Architectural Grand Boss Arena Setpieces (Spacious, Symmetrical, Zero Clipping!)
      if (!mapDef.isTown && hasModels) {
        for (const camp of mapDef.camps) {
          if (!camp.isBoss) continue;
          const R_col = camp.radius + 170;
          const R_outer = camp.radius + 320;
          // 1. Towering Demon King Altar seated cleanly behind the Northern Colonnade gap
          if (EnvModelLibrary.templates.demon_altar) {
            addM('demon_altar', camp.x, camp.y - R_col - 75, 1.15, 0);
          }
          // 2. Real 3D Flame Torches flanking the Demon Altar, Arena Corners & Approach Hall!
          if (EnvModelLibrary.templates.torch_flame) {
            addM('torch_flame', camp.x - 130, camp.y - R_col - 15, 1.18, 0);
            addM('torch_flame', camp.x + 130, camp.y - R_col - 15, 1.18, 0);
            [-Math.PI * 0.75, -Math.PI * 0.25, Math.PI * 0.25, Math.PI * 0.75].forEach((ta) => {
              addM('torch_flame', camp.x + Math.cos(ta) * (R_col - 48), camp.y + Math.sin(ta) * (R_col - 48), 1.12, 0);
            });
            if (!mapDef.isEndgameArena) {
              [540, 820].forEach((ax) => {
                addM('torch_flame', ax, camp.y - 165, 1.05, 0);
                addM('torch_flame', ax, camp.y + 165, 1.05, 0);
              });
            }
          }
          // 3. 4 Clean Outer-Corner Architectural Monuments (well outside the colonnade, zero floor Z-fighting!)
          const cornerAngles = [-Math.PI * 0.75, -Math.PI * 0.25, Math.PI * 0.25, Math.PI * 0.75];
          if (mapDef.theme === 'frost') {
            cornerAngles.forEach((a, idx) => {
              if (EnvModelLibrary.templates.ice_crystals) {
                addM('ice_crystals', camp.x + Math.cos(a) * R_outer, camp.y + Math.sin(a) * R_outer, 1.38, a + idx);
              }
            });
          } else {
            const ruTint = mapDef.theme === 'ashen' ? 0x8C645A : (mapDef.theme === 'void' ? 0x7A5E96 : null);
            if (EnvModelLibrary.templates.tower_ruins) {
              addM('tower_ruins', camp.x + Math.cos(cornerAngles[0]) * R_outer, camp.y + Math.sin(cornerAngles[0]) * R_outer, 1.12, 0.35, ruTint);
              addM('tower_ruins', camp.x + Math.cos(cornerAngles[1]) * R_outer, camp.y + Math.sin(cornerAngles[1]) * R_outer, 1.12, -0.35, ruTint);
            }
            if (EnvModelLibrary.templates.castle_ruins) {
              addM('castle_ruins', camp.x + Math.cos(cornerAngles[2]) * (R_outer + 30), camp.y + Math.sin(cornerAngles[2]) * (R_outer + 30), 1.05, -0.5, ruTint);
              addM('castle_ruins', camp.x + Math.cos(cornerAngles[3]) * (R_outer + 30), camp.y + Math.sin(cornerAngles[3]) * (R_outer + 30), 1.05, 0.5, ruTint);
            }
          }
        }
      }

      // 2C. Dungeon Biome-Specific Natural Forests, Bushes, Flowers, Grass & Rocks (Skip inside formal Boss Sanctum Arenas!)
      if (!mapDef.isTown && !mapDef.isBossArena) {
        const isClear = (tx, tz, pad) => {
          if (Math.hypot(tx - mapDef.spawn.x, tz - mapDef.spawn.y) < 185) return false;
          if (mapDef.camps.some(c => Math.hypot(tx - c.x, tz - c.y) < c.radius + (pad || 52))) return false;
          if (mapDef.obstacles.some(o => tx > o.x - 45 && tx < o.x + o.w + 45 && tz > o.y - 45 && tz < o.y + o.h + 45)) return false;
          return true;
        };

        const count = hasModels ? 48 : 30;
        for (let i = 0; i < count; i++) {
          const tx = 110 + r() * (mapDef.width - 220);
          const tz = 110 + r() * (mapDef.height - 220);
          const kindRoll = r();
          const isSmallDecor = kindRoll > 0.56;
          if (!isClear(tx, tz, isSmallDecor ? 24 : 58)) continue;

          if (!hasModels) {
            const g = new THREE.Group();
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(7, 11, 46, 5), new THREE.MeshStandardMaterial({ color: 0x3B2A1E }));
            trunk.position.y = 23; trunk.castShadow = false; g.add(trunk);
            const crown = new THREE.Mesh(new THREE.ConeGeometry(34, 78, 6), new THREE.MeshStandardMaterial({ color: mapDef.theme === 'frost' ? 0x4E7D96 : 0x344A2B }));
            crown.position.y = 72; crown.castShadow = false; g.add(crown);
            g.position.set(tx, 0, tz); propGroup.add(g);
            continue;
          }

          const rot = r() * Math.PI * 2;
          const sc = 0.82 + r() * 0.42;
          if (mapDef.theme === 'wasteland') {
            if (kindRoll < 0.24) addM('tree_common_1', tx, tz, sc, rot);
            else if (kindRoll < 0.40) addM('tree_common_2', tx, tz, sc, rot);
            else if (kindRoll < 0.48) addM('tree_dead_1', tx, tz, sc * 0.95, rot);
            else if (kindRoll < 0.56) addM('rock_1', tx, tz, sc * 0.9, rot);
            else if (kindRoll < 0.68) addM('bush_flower', tx, tz, sc, rot);
            else if (kindRoll < 0.78) addM('bush_common', tx, tz, sc, rot);
            else if (kindRoll < 0.87) addM('flower_1', tx, tz, sc * 1.1, rot);
            else if (kindRoll < 0.94) addM('flower_2', tx, tz, sc * 1.1, rot);
            else addM('grass_tall', tx, tz, sc * 1.15, rot);
          } else if (mapDef.theme === 'frost') {
            if (kindRoll < 0.30) addM('tree_pine_1', tx, tz, sc, rot, 0xC4EAFF);
            else if (kindRoll < 0.52) addM('tree_pine_2', tx, tz, sc, rot, 0xD6F2FF);
            else if (kindRoll < 0.72) addM('rock_1', tx, tz, sc * 0.95, rot, 0xA8D4F0);
            else if (kindRoll < 0.86) addM('rock_2', tx, tz, sc * 0.9, rot, 0xBFE4FA);
            else addM('bush_common', tx, tz, sc * 0.9, rot, 0xC4E9FF);
          } else if (mapDef.theme === 'venom') {
            if (kindRoll < 0.26) addM('tree_twisted_1', tx, tz, sc * 0.88, rot, 0x52D97A);
            else if (kindRoll < 0.46) addM('tree_common_1', tx, tz, sc, rot, 0x48C46E);
            else if (kindRoll < 0.68) addM('bush_flower', tx, tz, sc, rot, 0x70FF8C);
            else if (kindRoll < 0.86) addM('rock_1', tx, tz, sc * 0.95, rot, 0x3E7A52);
            else addM('flower_2', tx, tz, sc * 1.2, rot, 0xA8FF66);
          } else if (mapDef.theme === 'astral') {
            if (kindRoll < 0.28) addM('tree_pine_2', tx, tz, sc, rot, 0x9C94FF);
            else if (kindRoll < 0.50) addM('wall_arch', tx, tz, sc * 0.95, rot, 0xB8B0FF);
            else if (kindRoll < 0.76) addM('rock_1', tx, tz, sc * 0.95, rot, 0x7E78C9);
            else addM('flower_1', tx, tz, sc * 1.15, rot, 0xFFE680);
          } else if (mapDef.theme === 'void') {
            if (kindRoll < 0.30) addM('tree_twisted_1', tx, tz, sc * 0.9, rot, 0x9E42CC);
            else if (kindRoll < 0.52) addM('tree_dead_1', tx, tz, sc, rot, 0x6B2D8C);
            else if (kindRoll < 0.78) addM('rock_1', tx, tz, sc * 1.0, rot, 0x4F2466);
            else addM('rock_2', tx, tz, sc * 0.95, rot, 0x3D1B52);
          } else {
            // Ashen Sanctum
            if (kindRoll < 0.28) addM('tree_dead_1', tx, tz, sc, rot, 0x6E514A);
            else if (kindRoll < 0.44) addM('tree_twisted_1', tx, tz, sc * 0.85, rot, 0x593E3A);
            else if (kindRoll < 0.72) addM('rock_1', tx, tz, sc * 1.0, rot, 0x4A3330);
            else addM('rock_2', tx, tz, sc * 0.95, rot, 0x3D2826);
          }
        }

        // Occasional abandoned wooden wagon & crates in Wasteland
        if (mapDef.theme === 'wasteland' && hasModels) {
          addM('wagon', 460, 1740, 1.0, 0.8, 0xC4B49A);
          addM('crate', 515, 1760, 0.95, 0.3, 0xC4B49A);
          addM('fence', 395, 1810, 1.0, 0.2);
        }
      }
      EnvModelLibrary.buildInstancedBatches(_batchPlacements, propGroup);
    };

    EnvModelLibrary.whenReady(populateQuaterniusProps);
    return animatedProps;
  }

  /* ==================== 3D INTERACTABLE STATIONS (PORTAL / FORGE / STASH / SHRINE) ==================== */
  function build3DInteractable(inter) {
    const g = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5C5147, roughness: 0.88 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x7A838F, roughness: 0.4, metalness: 0.7 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xF0C446, roughness: 0.3, metalness: 0.75, emissive: 0x523704 });
    let spinMesh = null;

    let portalFx = null;
    if (inter.kind === 'portal') {
      // Classical Weathered Carved Marble & Antique Gold Sanctuary Portal (matching the Goddess Statues!)
      let carvedMarbleMat;
      if (typeof window !== 'undefined' && window.ACRITO_PILLAR_TEX_DATA) {
        const pImg = new Image();
        const pTex = new THREE.Texture(pImg);
        pTex.wrapS = THREE.RepeatWrapping;
        pTex.wrapT = THREE.RepeatWrapping;
        pTex.repeat.set(1.5, 1.5);
        pTex.anisotropy = 4;
        pImg.onload = () => { pTex.needsUpdate = true; };
        pImg.src = window.ACRITO_PILLAR_TEX_DATA;
        carvedMarbleMat = new THREE.MeshStandardMaterial({
          map: pTex, color: 0xE6DEC9, roughness: 0.74, metalness: 0.08
        });
      } else {
        carvedMarbleMat = new THREE.MeshStandardMaterial({ color: 0xD8CEBA, roughness: 0.76, metalness: 0.06 });
      }
      const weatheredStoneMat = new THREE.MeshStandardMaterial({ color: 0xC4B8A0, roughness: 0.80, metalness: 0.06 });
      const antiqueGoldMat = new THREE.MeshStandardMaterial({ color: 0xD6B15C, roughness: 0.34, metalness: 0.72, emissive: 0x3D2A06, emissiveIntensity: 0.4 });
      const runeCyanMat = new THREE.MeshStandardMaterial({ color: 0x7CEBFF, emissive: 0x1CA8E8, emissiveIntensity: 1.0, roughness: 0.18 });

      // 3-Tier Octagonal Weathered Marble Sanctuary Steps
      const dais1 = new THREE.Mesh(new THREE.CylinderGeometry(64, 72, 7, 16), weatheredStoneMat);
      dais1.position.y = 3.5; dais1.receiveShadow = true; g.add(dais1);
      const dais2 = new THREE.Mesh(new THREE.CylinderGeometry(52, 58, 7, 16), carvedMarbleMat);
      dais2.position.y = 10; dais2.receiveShadow = true; g.add(dais2);
      const daisRim = new THREE.Mesh(new THREE.TorusGeometry(53, 1.6, 8, 36), antiqueGoldMat);
      daisRim.rotation.x = Math.PI / 2; daisRim.position.y = 13.6; g.add(daisRim);

      // Glowing Ground Rune Ring on Pedestal
      const floorRing = new THREE.Mesh(
        new THREE.RingGeometry(36, 44, 36),
        new THREE.MeshBasicMaterial({ color: 0x62E8FF, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      floorRing.rotation.x = -Math.PI / 2;
      floorRing.position.y = 14.2;
      g.add(floorRing);

      // Twin Classical Fluted Marble Columns with Carved Plinths, Molded Capitals & Gold Collars
      [-48, 48].forEach((px) => {
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(24, 14, 24), weatheredStoneMat);
        plinth.position.set(px, 20, 0); plinth.receiveShadow = true; g.add(plinth);
        const colBase = new THREE.Mesh(new THREE.CylinderGeometry(11, 13, 6, 16), antiqueGoldMat);
        colBase.position.set(px, 29, 0); g.add(colBase);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 10.8, 68, 20), carvedMarbleMat);
        shaft.position.set(px, 65, 0); shaft.receiveShadow = true; g.add(shaft);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 10, 9, 16), weatheredStoneMat);
        neck.position.set(px, 101, 0); g.add(neck);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(24, 8, 24), carvedMarbleMat);
        cap.position.set(px, 108, 0); g.add(cap);
        const goldCap = new THREE.Mesh(new THREE.BoxGeometry(25.5, 2.4, 25.5), antiqueGoldMat);
        goldCap.position.set(px, 112.5, 0); g.add(goldCap);
        const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(7.2, 0), runeCyanMat);
        crystal.position.set(px, 122, 0); g.add(crystal);
      });

      // Ornate Carved Marble Archway + Double Antique Gold Trim + Keystone Emblem
      const stoneArch = new THREE.Mesh(new THREE.TorusGeometry(47, 8.2, 14, 36, Math.PI * 1.18), carvedMarbleMat);
      stoneArch.position.set(0, 62, 0);
      stoneArch.rotation.z = -0.09 * Math.PI;
      g.add(stoneArch);
      const archTrimF = new THREE.Mesh(new THREE.TorusGeometry(47, 2.2, 8, 36, Math.PI), antiqueGoldMat);
      archTrimF.position.set(0, 62, 6.8); g.add(archTrimF);
      const archTrimB = new THREE.Mesh(new THREE.TorusGeometry(47, 2.2, 8, 36, Math.PI), antiqueGoldMat);
      archTrimB.position.set(0, 62, -6.8); g.add(archTrimB);
      const keystone = new THREE.Mesh(new THREE.BoxGeometry(16, 18, 18), carvedMarbleMat);
      keystone.position.set(0, 111, 0); g.add(keystone);
      const keystoneGem = new THREE.Mesh(new THREE.OctahedronGeometry(6.5, 0), antiqueGoldMat);
      keystoneGem.position.set(0, 123, 0); g.add(keystoneGem);

      // Outer Ornate Gold-Bronze Runic Halo (Counter-Rotating)
      const outerHalo = new THREE.Mesh(
        new THREE.TorusGeometry(42, 3.2, 8, 32),
        goldMat
      );
      outerHalo.position.set(0, 62, 0);
      g.add(outerHalo);

      // Inner Glowing Cyan Energy Ring
      const innerRing = new THREE.Mesh(
        new THREE.TorusGeometry(36, 2.2, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0x8CF6FF, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending })
      );
      innerRing.position.set(0, 62, 0);
      g.add(innerRing);

      // Custom GLSL Swirling Arcane Galaxy Vortex Shader
      const vortexUniforms = { uTime: { value: 0 } };
      const vortexMat = new THREE.ShaderMaterial({
        uniforms: vortexUniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            vec2 p = vUv * 2.0 - 1.0;
            float r = length(p);
            if (r > 1.0) discard;
            float a = atan(p.y, p.x);
            float swirl1 = sin(a * 5.0 - r * 11.0 + uTime * 3.8) * 0.5 + 0.5;
            float swirl2 = sin(a * 3.0 + r * 8.0 - uTime * 2.6) * 0.5 + 0.5;
            float spiral = pow(swirl1 * 0.65 + swirl2 * 0.35, 1.35);
            float core = smoothstep(0.52, 0.0, r);
            float rim = smoothstep(0.62, 0.94, r) * smoothstep(1.0, 0.90, r);
            vec3 deepCol = vec3(0.14, 0.18, 0.72);
            vec3 midCol  = vec3(0.16, 0.76, 1.00);
            vec3 hotCol  = vec3(0.86, 0.98, 1.00);
            vec3 col = mix(deepCol, midCol, spiral);
            col = mix(col, hotCol, clamp(core * 1.1 + rim * 0.85, 0.0, 1.0));
            float alpha = smoothstep(1.0, 0.74, r) * (0.48 + spiral * 0.42 + core * 0.35 + rim * 0.5);
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.96));
          }
        `
      });
      const vortexMesh = new THREE.Mesh(new THREE.CircleGeometry(37, 32), vortexMat);
      vortexMesh.position.set(0, 62, 0);
      g.add(vortexMesh);

      // Orbiting Rising Arcane Mana Motes
      const motes = [];
      const moteGeo = new THREE.OctahedronGeometry(3.2, 0);
      const moteMat = new THREE.MeshBasicMaterial({ color: 0xA8F6FF, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending });
      for (let i = 0; i < 14; i++) {
        const m = new THREE.Mesh(moteGeo, moteMat);
        g.add(m);
        motes.push({
          mesh: m,
          angle: (i / 14) * Math.PI * 2,
          radius: 34 + (i % 3) * 8,
          heightOff: (i / 14) * 85,
          speed: 1.2 + (i % 4) * 0.35
        });
      }

      const pl = new THREE.PointLight(0x4EE0FF, 2.2, 420, 1.4);
      pl.position.set(0, 66, 18);
      g.add(pl);
      portalFx = { vortexUniforms, outerHalo, innerRing, floorRing, motes, light: pl };
    } else if (inter.kind === 'anvil' || inter.kind === 'merchant' || inter.kind === 'shrine') {
      // Real 3D rigged NPC models stand here — render only a subtle glowing floor rune ring (no blocky placeholders!)
      const ringCol = inter.kind === 'shrine' ? 0xFFE27A : (inter.kind === 'merchant' ? 0x5CE6FF : 0xFF9C4A);
      const outerR = new THREE.Mesh(
        new THREE.RingGeometry(28, 34, 32),
        new THREE.MeshBasicMaterial({ color: ringCol, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      outerR.rotation.x = -Math.PI / 2;
      outerR.position.y = 1.6;
      g.add(outerR);
      const innerDisk = new THREE.Mesh(
        new THREE.CircleGeometry(28, 28),
        new THREE.MeshBasicMaterial({ color: ringCol, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })
      );
      innerDisk.rotation.x = -Math.PI / 2;
      innerDisk.position.y = 1.4;
      g.add(innerDisk);
      // Keep floor ring flat and static — do NOT assign spinMesh (avoids vertical tumbling/bobbing on NPCs)
    } else if (inter.kind === 'chest') {
      const fallbackGroup = new THREE.Group();
      const box = new THREE.Mesh(new THREE.BoxGeometry(40, 26, 28), new THREE.MeshStandardMaterial({ color: 0x6E4728, roughness: 0.85 }));
      box.position.y = 13; box.castShadow = false; box.receiveShadow = true; fallbackGroup.add(box);
      const band = new THREE.Mesh(new THREE.BoxGeometry(42, 6, 30), goldMat);
      band.position.y = 19; fallbackGroup.add(band);
      g.add(fallbackGroup);
      EnvModelLibrary.whenReady(() => {
        const chest3d = EnvModelLibrary.spawn('treasure_chest', 0, 0, 1.0, -0.35);
        if (chest3d) {
          fallbackGroup.visible = false;
          g.add(chest3d);
        }
      });
    }

    g.position.set(inter.x, 0, inter.y);
    return { group: g, spinMesh, portalFx };
  }

  /* ==================== 3D ATMOSPHERIC WEATHER PARTICLES ==================== */
  function createWeatherParticles(mapDef) {
    const count = mapDef.theme === 'frost' ? 360 : (mapDef.theme === 'ashen' ? 300 : 180);
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = Math.random() * mapDef.width;
      pos[i * 3 + 1] = 10 + Math.random() * 280;
      pos[i * 3 + 2] = Math.random() * mapDef.height;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const col = mapDef.theme === 'frost' ? 0xDDF4FF : (mapDef.theme === 'ashen' ? 0xFF7B33 : (mapDef.theme === 'venom' ? 0x7AFF70 : (mapDef.theme === 'astral' ? 0xC4B8FF : (mapDef.theme === 'void' ? 0xFF66EE : (mapDef.isTown ? 0xFFE28A : 0xA8C49A)))));
    const mat = new THREE.PointsMaterial({
      color: col,
      size: mapDef.theme === 'frost' ? 5.5 : 4.5,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    });
    const pts = new THREE.Points(geo, mat);
    return { pts, theme: mapDef.theme, width: mapDef.width, height: mapDef.height };
  }

  /* ==================== SPRITE STRIP ANIMATOR ==================== */
  class SpriteStripAnimator {
    constructor(texture, frames, fps, loop) {
      this.texture = texture;
      this.frames = Math.max(1, frames || 1);
      this.fps = fps || 10;
      this.loop = loop !== false;
      this.elapsed = 0;
      this.frame = 0;
      this.done = false;
      this.facing = 1;
      this.applyUV();
    }
    reset(texture, frames, fps, loop) {
      this.texture = texture;
      this.frames = Math.max(1, frames || 1);
      this.fps = fps || 10;
      this.loop = loop !== false;
      this.elapsed = 0;
      this.frame = 0;
      this.done = false;
      this.applyUV();
    }
    setFacing(dir) {
      const f = dir < 0 ? -1 : 1;
      if (f !== this.facing) { this.facing = f; this.applyUV(); }
    }
    update(dt) {
      if (this.done) return;
      this.elapsed += dt;
      const step = 1 / this.fps;
      while (this.elapsed >= step) {
        this.elapsed -= step;
        this.frame++;
        if (this.frame >= this.frames) {
          if (this.loop) this.frame = 0;
          else { this.frame = this.frames - 1; this.done = true; break; }
        }
      }
      this.applyUV();
    }
    applyUV() {
      if (!this.texture) return;
      const inv = 1 / this.frames;
      this.texture.wrapS = THREE.ClampToEdgeWrapping;
      this.texture.wrapT = THREE.ClampToEdgeWrapping;
      this.texture.repeat.set(inv, 1);
      this.texture.offset.set(this.frame * inv, 0);
    }
  }

  global.PoEWorld = {
    SFX,
    MAPS,
    MONSTER_PALETTES,
    makePixelMonsterTexture,
    createMapTexture,
    build3DEnvironment,
    build3DInteractable,
    createWeatherParticles,
    SpriteStripAnimator,
    EnvModelLibrary
  };
})(window);
