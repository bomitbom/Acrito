/* ==================== ACRITO AAA TAROT RESONANCE 3D VFX ENGINE v81 ====================
 * All 6 Tuned Tarot Series x 3 Evolution Stages — Baked from Approved WebGPU+TSL Studio Presets
 * 100% Custom GLSL ES 1.00 ShaderMaterial + InstancedMesh @ 60 FPS, 0 NaN (Three.js r128 WebGL)
 *
 *  1. olympian_sovereigns (眾神王權): Golden Sanctum Arch, Solar Pillars, Sovereign Waves
 *  2. warriors_hunters    (征戰獵殺): Forged Damascus-Steel War Spears, Crimson Cracks & Converging Blast
 *  3. four_symbols        (四象天陣): 3D Shuimo Ink-Wash Cel-Shading + Calligraphy Ink Outlines +
 *                                     4-Act Sequential Choreography (玄武踏地→青龍昇起→鳳凰展翅→白虎紅黑爪撕裂)
 *  4. passion_craft       (神火熾心): Pulsing Molten Heart + Forged Reliquary Cage + Fire Pillars & Waterfalls
 *  5. life_nature         (萬象生息): Braided World Tree, 3D Blooming Spirit Lotuses & Cascading Life Waterfalls
 *  6. monster_beasts      (荒野魔潮): Central Singularity Implosion->Explosion, Tidal Waves, Horned Beasts & Dark Lightning
 * ====================================================================================== */
(function (global) {
  'use strict';

  const TAROT_VFX_PRESETS = {
    olympian_sovereigns: {
      skillId: 'pantheon_sovereignty', skillName: '眾神王權',
      bloomStrength: 0.45, glow: 0.80, density: 0.90, waveFreq: 0.90, speed: 1.50,
      colors: { c1: 0xd97706, c2: 0xfbbf24, c3: 0xfffbeb }
    },
    warriors_hunters: {
      skillId: 'war_campaign_hunt', skillName: '征戰獵殺',
      bloomStrength: 0.50, glow: 1.20, density: 0.90, crackInt: 1.10, speed: 1.25,
      colors: { c1: 0x880818, c2: 0xe11d41, c3: 0xffd6de }
    },
    four_symbols: {
      skillId: 'four_symbols_array', skillName: '四象天陣',
      style: '3d_shuimo_cel_ink_outline_4act',
      bloomStrength: 0.46, glow: 1.10, inkLine: 1.00, domain: 1.00, density: 1.00, speed: 1.15,
      colors: { c1: 0x06d6d0, c2: 0xf97316, c3: 0xfff5d8, east: 0x06d6d0, west: 0xe11d48, south: 0xf97316, north: 0x2563eb }
    },
    passion_craft: {
      skillId: 'divine_fire_heart', skillName: '神火熾心',
      bloomStrength: 0.48, glow: 1.15, density: 1.00, heatInt: 1.00, speed: 1.20,
      colors: { c1: 0x9a1c07, c2: 0xf97316, c3: 0xfff7d6 }
    },
    life_nature: {
      skillId: 'myriad_life_breath', skillName: '萬象生息',
      bloomStrength: 0.46, glow: 1.15, density: 1.00, growth: 1.00, speed: 1.15,
      colors: { c1: 0x065f46, c2: 0x10b981, c3: 0xfef9c3, cyan: 0x2dd4bf }
    },
    monster_beasts: {
      skillId: 'wilderness_demon_tide', skillName: '荒野魔潮',
      bloomStrength: 0.48, glow: 1.20, density: 1.00, vortexInt: 1.05, speed: 1.20,
      colors: { c1: 0x3b0764, c2: 0xa855f7, c3: 0xf5d0fe, crimson: 0xf43f5e }
    }
  };

  const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const smooth = (a, b, x) => {
    const t = clamp01((x - a) / Math.max(1e-5, b - a));
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ==================== CARD TEXTURES ==================== */
  const _cardTexCache = {};
  let _fallbackTex = null;
  function getFallbackTex() {
    if (_fallbackTex) return _fallbackTex;
    const data = new Uint8Array([255, 220, 140, 255]);
    const t = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
    t.needsUpdate = true;
    _fallbackTex = t;
    return t;
  }
  function getCardTexture(key) {
    if (_cardTexCache[key]) return _cardTexCache[key];
    const bundle = global.TAROT_CARDS_BUNDLE;
    const uri = bundle && (bundle[key] || bundle.card_back);
    if (!uri || typeof Image === 'undefined') return getFallbackTex();
    const img = new Image();
    const tex = new THREE.Texture(img);
    tex.encoding = THREE.sRGBEncoding;
    img.onload = () => { tex.needsUpdate = true; };
    img.src = uri;
    if (img.complete && img.naturalWidth > 0) tex.needsUpdate = true;
    _cardTexCache[key] = tex;
    return tex;
  }

  /* ==================== SCULPTED GEOMETRY BUILDERS ==================== */
  function pushTri(pos, uvs, a, b, c, ua, ub, uc) {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    uvs.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
  }
  function pushQuad(pos, uvs, p0, p1, p2, p3, v0, v1) {
    pushTri(pos, uvs, p0, p1, p2, [0, v0], [1, v0], [1, v1]);
    pushTri(pos, uvs, p0, p2, p3, [0, v0], [1, v1], [0, v1]);
  }
  function finalizeGeo(pos, uvs) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.computeVertexNormals();
    return g;
  }

  // Upgraded Heavy Forged War Spear (broad leaf-blade head + crossguard wings + shaft + bronze butt-spike)
  function buildSpearGeo() {
    const p = [], u = [];
    // Broad sculpted leaf-blade spearhead with central fuller ridge
    const tip = [0, 0, 1.32];
    const midT = [0, 0.085, 0.72], midR = [0.24, 0, 0.68], midB = [0, -0.085, 0.72], midL = [-0.24, 0, 0.68];
    const neckT = [0, 0.055, 0.36], neckR = [0.095, 0, 0.36], neckB = [0, -0.055, 0.36], neckL = [-0.095, 0, 0.36];
    pushTri(p, u, midT, midR, tip, [0.5, 0.72], [1, 0.72], [0.5, 1]);
    pushTri(p, u, midR, midB, tip, [1, 0.72], [0.5, 0.72], [0.5, 1]);
    pushTri(p, u, midB, midL, tip, [0.5, 0.72], [0, 0.72], [0.5, 1]);
    pushTri(p, u, midL, midT, tip, [0, 0.72], [0.5, 0.72], [0.5, 1]);
    pushQuad(p, u, neckT, neckR, midR, midT, 0.56, 0.74);
    pushQuad(p, u, neckR, neckB, midB, midR, 0.56, 0.74);
    pushQuad(p, u, neckB, neckL, midL, midB, 0.56, 0.74);
    pushQuad(p, u, neckL, neckT, midT, midL, 0.56, 0.74);
    // Forged Crossguard wings
    const gL = [-0.30, 0, 0.30], gR = [0.30, 0, 0.30], gF = [0, 0.06, 0.40], gB = [0, -0.06, 0.40];
    pushTri(p, u, neckL, gL, gF, [0.2, 0.52], [0, 0.50], [0.5, 0.55]);
    pushTri(p, u, neckR, gF, gR, [0.8, 0.52], [0.5, 0.55], [1, 0.50]);
    pushTri(p, u, neckL, gB, gL, [0.2, 0.52], [0.5, 0.50], [0, 0.50]);
    pushTri(p, u, neckR, gR, gB, [0.8, 0.52], [1, 0.50], [0.5, 0.50]);
    // Reinforced war-spear shaft + butt spike
    const r = 0.045, s0 = 0.36, s1 = -0.95;
    const fT = [0, r, s0], fR = [r, 0, s0], fB = [0, -r, s0], fL = [-r, 0, s0];
    const bT = [0, r, s1], bR = [r, 0, s1], bB = [0, -r, s1], bL = [-r, 0, s1];
    pushQuad(p, u, bT, bR, fR, fT, 0.08, 0.54);
    pushQuad(p, u, bR, bB, fB, fR, 0.08, 0.54);
    pushQuad(p, u, bB, bL, fL, fB, 0.08, 0.54);
    pushQuad(p, u, bL, bT, fT, fL, 0.08, 0.54);
    const butt = [0, 0, -1.24];
    pushTri(p, u, bR, bT, butt, [1, 0.08], [0.5, 0.08], [0.5, 0]);
    pushTri(p, u, bB, bR, butt, [0.5, 0.08], [1, 0.08], [0.5, 0]);
    pushTri(p, u, bL, bB, butt, [0, 0.08], [0.5, 0.08], [0.5, 0]);
    pushTri(p, u, bT, bL, butt, [0.5, 0.08], [0, 0.08], [0.5, 0]);
    return finalizeGeo(p, u);
  }

  function buildRuneBladeGeo() {
    const p = [], u = [];
    const top = [0, 0, 0.98], bot = [0, 0, -0.58];
    const mT = [0, 0.09, 0.14], mR = [0.24, 0, 0.14], mB = [0, -0.09, 0.14], mL = [-0.24, 0, 0.14];
    pushTri(p, u, mT, mR, top, [0.5, 0.5], [1, 0.5], [0.5, 1]);
    pushTri(p, u, mR, mB, top, [1, 0.5], [0.5, 0.5], [0.5, 1]);
    pushTri(p, u, mB, mL, top, [0.5, 0.5], [0, 0.5], [0.5, 1]);
    pushTri(p, u, mL, mT, top, [0, 0.5], [0.5, 0.5], [0.5, 1]);
    pushTri(p, u, mR, mT, bot, [1, 0.5], [0.5, 0.5], [0.5, 0]);
    pushTri(p, u, mB, mR, bot, [0.5, 0.5], [1, 0.5], [0.5, 0]);
    pushTri(p, u, mL, mB, bot, [0, 0.5], [0.5, 0.5], [0.5, 0]);
    pushTri(p, u, mT, mL, bot, [0.5, 0.5], [0, 0.5], [0.5, 0]);
    return finalizeGeo(p, u);
  }

  function buildHeartGeo() {
    const p = [], u = [];
    const segs = 28, ringPts = [];
    for (let i = 0; i < segs; i++) {
      const t = (i / segs) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3) / 16;
      const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16;
      ringPts.push([x, y, 0]);
    }
    const fC = [0, 0.08, 0.58], bC = [0, 0.08, -0.58];
    for (let i = 0; i < segs; i++) {
      const a = ringPts[i], b = ringPts[(i + 1) % segs];
      pushTri(p, u, a, b, fC, [i / segs, 0.12], [(i + 1) / segs, 0.12], [0.5, 1]);
      pushTri(p, u, b, a, bC, [(i + 1) / segs, 0.12], [i / segs, 0.12], [0.5, 1]);
    }
    return finalizeGeo(p, u);
  }

  function buildTentacleGeo() {
    const p = [], u = [];
    const segs = 12, sides = 6;
    const rings = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const rad = 0.24 * (1 - t * 0.85);
      const y = t * 1.45;
      const cx = Math.sin(t * 4.4) * 0.22 * t;
      const cz = Math.cos(t * 3.4) * 0.18 * t;
      const ring = [];
      for (let j = 0; j < sides; j++) {
        const a = (j / sides) * Math.PI * 2;
        ring.push([cx + Math.cos(a) * rad, y, cz + Math.sin(a) * rad]);
      }
      rings.push(ring);
    }
    for (let i = 0; i < segs; i++) {
      const v0 = i / segs, v1 = (i + 1) / segs;
      for (let j = 0; j < sides; j++) {
        const jn = (j + 1) % sides;
        pushQuad(p, u, rings[i][j], rings[i][jn], rings[i + 1][jn], rings[i + 1][j], v0, v1);
      }
    }
    return finalizeGeo(p, u);
  }

  function buildPetalGeo() {
    const p = [], u = [];
    const a = [0, 0, -0.45], b = [0.34, 0.06, 0.06], c = [0, 0.09, 0.62], d = [-0.34, 0.06, 0.06];
    pushTri(p, u, a, b, c, [0.5, 0], [1, 0.5], [0.5, 1]);
    pushTri(p, u, a, c, d, [0.5, 0], [0.5, 1], [0, 0.5]);
    return finalizeGeo(p, u);
  }

  function buildFlameTongueGeo() {
    const p = [], u = [];
    const bot = [0, -0.42, 0], top = [0, 0.98, 0];
    const m0 = [0.28, 0.08, 0], m1 = [0, 0.08, 0.28], m2 = [-0.28, 0.08, 0], m3 = [0, 0.08, -0.28];
    pushTri(p, u, m0, m1, top, [0, 0.35], [1, 0.35], [0.5, 1]);
    pushTri(p, u, m1, m2, top, [0, 0.35], [1, 0.35], [0.5, 1]);
    pushTri(p, u, m2, m3, top, [0, 0.35], [1, 0.35], [0.5, 1]);
    pushTri(p, u, m3, m0, top, [0, 0.35], [1, 0.35], [0.5, 1]);
    pushTri(p, u, m1, m0, bot, [1, 0.35], [0, 0.35], [0.5, 0]);
    pushTri(p, u, m2, m1, bot, [1, 0.35], [0, 0.35], [0.5, 0]);
    pushTri(p, u, m3, m2, bot, [1, 0.35], [0, 0.35], [0.5, 0]);
    pushTri(p, u, m0, m3, bot, [1, 0.35], [0, 0.35], [0.5, 0]);
    return finalizeGeo(p, u);
  }

  function buildTrailGeo() {
    const p = [], u = [];
    pushQuad(p, u, [-0.14, 0, -1.65], [0.14, 0, -1.65], [0.07, 0, 0.35], [-0.07, 0, 0.35], 0, 1);
    pushQuad(p, u, [0, -0.14, -1.65], [0, 0.14, -1.65], [0, 0.07, 0.35], [0, -0.07, 0.35], 0, 1);
    return finalizeGeo(p, u);
  }

  function buildHelicalRibbonGeo(turns, segs, radius, height, width) {
    const p = [], u = [];
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs, t1 = (i + 1) / segs;
      const a0 = t0 * turns * Math.PI * 2, a1 = t1 * turns * Math.PI * 2;
      const r0 = radius * (0.85 + 0.18 * Math.sin(t0 * Math.PI));
      const r1 = radius * (0.85 + 0.18 * Math.sin(t1 * Math.PI));
      const y0 = t0 * height, y1 = t1 * height;
      const hw = width * 0.5;
      pushQuad(
        p, u,
        [Math.cos(a0) * (r0 - hw), y0 - hw * 0.4, Math.sin(a0) * (r0 - hw)],
        [Math.cos(a0) * (r0 + hw), y0 + hw * 0.4, Math.sin(a0) * (r0 + hw)],
        [Math.cos(a1) * (r1 + hw), y1 + hw * 0.4, Math.sin(a1) * (r1 + hw)],
        [Math.cos(a1) * (r1 - hw), y1 - hw * 0.4, Math.sin(a1) * (r1 - hw)],
        t0, t1
      );
    }
    return finalizeGeo(p, u);
  }

  function buildLightningGeo() {
    const p = [], u = [];
    const segs = 10;
    let cx = 0, cz = 0;
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs, t1 = (i + 1) / segs;
      const nx = Math.sin((i + 1) * 3.7) * 0.24;
      const nz = Math.cos((i + 1) * 5.1) * 0.24;
      const w = 0.08 * (1 - t0 * 0.45);
      pushQuad(p, u, [cx - w, t0, cz], [cx + w, t0, cz], [nx + w, t1, nz], [nx - w, t1, nz], t0, t1);
      pushQuad(p, u, [cx, t0, cz - w], [cx, t0, cz + w], [nx, t1, nz + w], [nx, t1, nz - w], t0, t1);
      cx = nx; cz = nz;
    }
    return finalizeGeo(p, u);
  }

  // Parabolic cascading waterfall ribbon (used by Skill #4 Fire Waterfalls & Skill #5 Life Waterfalls)
  function buildWaterfallGeo() {
    const p = [], u = [];
    const segs = 16;
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs, t1 = (i + 1) / segs;
      const r0 = 0.52 + Math.sin(t0 * Math.PI * 0.5) * 0.58;
      const r1 = 0.52 + Math.sin(t1 * Math.PI * 0.5) * 0.58;
      const y0 = (1.0 - t0 * t0);
      const y1 = (1.0 - t1 * t1);
      const w0 = 0.08 + t0 * 0.14;
      const w1 = 0.08 + t1 * 0.14;
      pushQuad(p, u, [r0, y0, -w0], [r0, y0, w0], [r1, y1, w1], [r1, y1, -w1], t0, t1);
    }
    return finalizeGeo(p, u);
  }

  // Curling Abyssal Tidal Wave Wall (Skill #6)
  function buildTidalWaveGeo() {
    const p = [], u = [];
    const segU = 16, segV = 8;
    const span = Math.PI * 0.58;
    for (let iv = 0; iv < segV; iv++) {
      const v0 = iv / segV, v1 = (iv + 1) / segV;
      const y0 = Math.sin(v0 * Math.PI * 0.65), y1 = Math.sin(v1 * Math.PI * 0.65);
      const c0 = Math.pow(v0, 2.2) * 0.32, c1 = Math.pow(v1, 2.2) * 0.32;
      for (let iu = 0; iu < segU; iu++) {
        const u0 = iu / segU, u1 = (iu + 1) / segU;
        const a0 = (u0 - 0.5) * span, a1 = (u1 - 0.5) * span;
        const t0 = 0.35 + 0.65 * Math.sin(u0 * Math.PI);
        const t1 = 0.35 + 0.65 * Math.sin(u1 * Math.PI);
        const r00 = 1.0 - c0 * t0, r10 = 1.0 - c0 * t1;
        const r01 = 1.0 - c1 * t0, r11 = 1.0 - c1 * t1;
        pushQuad(
          p, u,
          [Math.cos(a0) * r00, y0 * t0, Math.sin(a0) * r00],
          [Math.cos(a1) * r10, y0 * t1, Math.sin(a1) * r10],
          [Math.cos(a1) * r11, y1 * t1, Math.sin(a1) * r11],
          [Math.cos(a0) * r01, y1 * t0, Math.sin(a0) * r01],
          v0, v1
        );
      }
    }
    return finalizeGeo(p, u);
  }

  // Sweeping Curved Claw Slash Arc Ribbon (Skill #3 Act 4 White Tiger Crimson-Black Slash!)
  function buildSlashArcGeo() {
    const p = [], u = [];
    const segs = 20;
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs, t1 = (i + 1) / segs;
      const a0 = (t0 - 0.5) * Math.PI * 0.95;
      const a1 = (t1 - 0.5) * Math.PI * 0.95;
      const w0 = Math.sin(t0 * Math.PI) * 0.26;
      const w1 = Math.sin(t1 * Math.PI) * 0.26;
      pushQuad(
        p, u,
        [Math.cos(a0) * (1.0 - w0), Math.sin(a0) * 0.35, Math.sin(a0) * (1.0 - w0)],
        [Math.cos(a0) * (1.0 + w0), Math.sin(a0) * 0.35 + w0 * 0.4, Math.sin(a0) * (1.0 + w0)],
        [Math.cos(a1) * (1.0 + w1), Math.sin(a1) * 0.35 + w1 * 0.4, Math.sin(a1) * (1.0 + w1)],
        [Math.cos(a1) * (1.0 - w1), Math.sin(a1) * 0.35, Math.sin(a1) * (1.0 - w1)],
        t0, t1
      );
    }
    return finalizeGeo(p, u);
  }

  let _sh = null;
  function getShared() {
    if (_sh) return _sh;
    _sh = {
      spearGeo: buildSpearGeo(),
      runeBladeGeo: buildRuneBladeGeo(),
      heartGeo: buildHeartGeo(),
      tentacleGeo: buildTentacleGeo(),
      petalGeo: buildPetalGeo(),
      flameGeo: buildFlameTongueGeo(),
      trailGeo: buildTrailGeo(),
      ribbonGeo: buildHelicalRibbonGeo(2.5, 48, 1.0, 1.0, 0.17),
      dragonBodyGeo: buildHelicalRibbonGeo(1.6, 40, 0.52, 1.0, 0.24),
      lightningGeo: buildLightningGeo(),
      waterfallGeo: buildWaterfallGeo(),
      tidalWaveGeo: buildTidalWaveGeo(),
      slashArcGeo: buildSlashArcGeo(),
      planeGeo: new THREE.PlaneGeometry(2, 2, 1, 1),
      sparkGeo: new THREE.PlaneGeometry(1, 1, 1, 1),
      beamGeo: new THREE.CylinderGeometry(0.5, 0.5, 1.0, 16, 1, true),
      domeGeo: new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
      sphereGeo: new THREE.SphereGeometry(1, 24, 18),
      coreGeo: new THREE.IcosahedronGeometry(1, 2),
      coneGeo: new THREE.ConeGeometry(1, 1, 7),
      torusGeo: new THREE.TorusGeometry(1.0, 0.08, 10, 36),
      archGeo: new THREE.TorusGeometry(1.0, 0.12, 10, 28, Math.PI),
      cardFaceGeo: new THREE.PlaneGeometry(28, 44, 1, 1)
    };
    return _sh;
  }

  /* ==================== GLSL ES 1.00 SHADERS ==================== */
  function makeCardShaderMat(tex, tintHex) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: true, side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: tex }, uTime: { value: 0 }, uAlpha: { value: 1 },
        uTint: { value: new THREE.Color(tintHex) }
      },
      vertexShader: `
        varying vec2 vUv; varying vec3 vN, vV;
        void main(){
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        precision mediump float;
        varying vec2 vUv; varying vec3 vN, vV;
        uniform sampler2D uMap; uniform float uTime, uAlpha; uniform vec3 uTint;
        void main(){
          vec4 tx = texture2D(uMap, vUv);
          float bdr = max(smoothstep(0.41, 0.48, abs(vUv.x - 0.5)), smoothstep(0.43, 0.49, abs(vUv.y - 0.5)));
          float sweep = exp(-pow(fract((vUv.x * 0.7 + vUv.y * 0.5) - uTime * 0.85) - 0.5, 2.0) * 48.0);
          float fres = pow(1.0 - clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 2.0);
          vec3 col = tx.rgb * (1.06 + 0.22 * sweep) + uTint * (bdr * 0.85 + sweep * 0.40 + fres * 0.45);
          gl_FragColor = vec4(col, tx.a * uAlpha);
        }
      `
    });
  }

  function makeSdfSealMat(modeId, c1Hex, c2Hex, c3Hex, glowMul) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 }, uAlpha: { value: 1 }, uMode: { value: modeId },
        uGlow: { value: glowMul || 1.0 },
        uC1: { value: new THREE.Color(c1Hex) },
        uC2: { value: new THREE.Color(c2Hex) },
        uC3: { value: new THREE.Color(c3Hex) }
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        precision mediump float;
        varying vec2 vUv;
        uniform float uTime, uAlpha, uMode, uGlow;
        uniform vec3 uC1, uC2, uC3;
        float ring(float r, float rad, float w){ return smoothstep(w, 0.0, abs(r - rad)); }
        void main(){
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          if (r > 1.0) discard;
          float a = atan(p.y, p.x);
          float a1 = a + uTime * 0.85;
          float a2 = a - uTime * 1.15;
          float pat = ring(r, 0.94, 0.032) + ring(r, 0.72, 0.024) + ring(r, 0.46, 0.022);
          float ticks = smoothstep(0.62, 0.92, cos(a1 * 24.0)) * ring(r, 0.83, 0.06);
          pat += ticks * 0.78;
          if (uMode < 0.5) {
            float rays = pow(max(0.0, cos(a1 * 12.0)), 6.0) * smoothstep(0.18, 0.92, r);
            float poly = ring(r, 0.60 + 0.07 * cos(a2 * 6.0), 0.030);
            pat += rays * 0.85 + poly;
          } else if (uMode < 1.5) {
            float cross = smoothstep(0.026, 0.0, abs(p.x)) + smoothstep(0.026, 0.0, abs(p.y));
            float cracks = smoothstep(0.65, 0.96, sin(a * 9.0 + r * 16.0 - uTime * 3.0)) * smoothstep(0.15, 0.9, r);
            pat += cross * 0.72 + cracks * 0.95;
          } else if (uMode < 2.5) {
            float oct = ring(r, 0.78 / max(0.75, cos(mod(a1 + 0.3927, 0.7854) - 0.3927)), 0.034);
            float yin = smoothstep(0.32, 0.27, r) * (0.45 + 0.55 * sin(a2 * 2.0 + r * 6.0));
            pat += oct + yin * 0.75;
          } else if (uMode < 3.5) {
            float wave = sin(a1 * 8.0 + r * 12.0 - uTime * 5.0) * 0.5 + 0.5;
            pat += ring(r, 0.58 + 0.08 * sin(a2 * 8.0), 0.04) + wave * smoothstep(0.9, 0.1, r) * 0.55;
          } else if (uMode < 4.5) {
            float lotus = ring(r, 0.54 + 0.16 * abs(cos(a1 * 4.0)), 0.036);
            float vines = smoothstep(0.68, 0.96, sin(a2 * 10.0 + r * 14.0)) * smoothstep(0.2, 0.92, r);
            pat += lotus + vines * 0.68;
          } else {
            float swirl = sin(a * 6.0 + r * 16.0 - uTime * 6.5) * 0.5 + 0.5;
            float crack = smoothstep(0.72, 0.98, sin(a2 * 7.0 + r * 10.0));
            pat += swirl * smoothstep(0.95, 0.12, r) * 0.85 + crack * 0.75;
          }
          float pulse = 0.86 + 0.14 * sin(uTime * 8.0 - r * 10.0);
          float core = exp(-r * r * 7.5);
          vec3 col = mix(uC1, uC2, clamp(r * 0.9 + 0.25 * sin(a1 * 4.0), 0.0, 1.0));
          col = mix(col, uC3, clamp(core + pat * 0.32, 0.0, 1.0));
          float alpha = clamp((pat * 0.86 + core * 0.82) * pulse * smoothstep(1.0, 0.78, r) * uAlpha, 0.0, 1.0);
          gl_FragColor = vec4(col * (1.28 * uGlow), alpha);
        }
      `
    });
  }

  function makeEnergyMat(c1Hex, c2Hex, coreHex, glowMul) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 }, uAlpha: { value: 1 }, uGlow: { value: glowMul || 1.0 },
        uC1: { value: new THREE.Color(c1Hex) },
        uC2: { value: new THREE.Color(c2Hex) },
        uCore: { value: new THREE.Color(coreHex) }
      },
      vertexShader: `
        varying vec2 vUv; varying vec3 vN, vV;
        void main(){
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        precision mediump float;
        varying vec2 vUv; varying vec3 vN, vV;
        uniform float uTime, uAlpha, uGlow;
        uniform vec3 uC1, uC2, uCore;
        void main(){
          float ndv = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
          float fres = pow(1.0 - ndv, 2.2);
          float flow = 0.5 + 0.5 * sin(vUv.y * 16.0 - uTime * 11.0 + vUv.x * 6.283);
          vec3 col = mix(uC1, uC2, clamp(vUv.y * 0.75 + flow * 0.35, 0.0, 1.0));
          col = mix(col, uCore, clamp(fres * 0.88 + flow * 0.25, 0.0, 1.0));
          float alpha = clamp((0.36 + fres * 0.82 + flow * 0.22) * uAlpha, 0.0, 1.0);
          gl_FragColor = vec4(col * (1.38 * uGlow), alpha);
        }
      `
    });
  }

  // Forged Damascus Steel + Glowing Fuller Vein Shader (Skill #2 War Spears & Skill #4 Reliquary / Skill #6 Chitin!)
  function makeForgedMetalMat(baseDarkHex, veinMidHex, veinHotHex, glowMul) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: true, side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 }, uAlpha: { value: 1 }, uGlow: { value: glowMul || 1.1 },
        uBase: { value: new THREE.Color(baseDarkHex) },
        uVein: { value: new THREE.Color(veinMidHex) },
        uHot:  { value: new THREE.Color(veinHotHex) }
      },
      vertexShader: `
        varying vec2 vUv; varying vec3 vN, vV;
        void main(){
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        precision mediump float;
        varying vec2 vUv; varying vec3 vN, vV;
        uniform float uTime, uAlpha, uGlow;
        uniform vec3 uBase, uVein, uHot;
        void main(){
          vec3 N = normalize(vN); vec3 V = normalize(vV);
          vec3 L = normalize(vec3(0.45, 0.85, 0.35));
          float diff = max(dot(N, L), 0.0);
          vec3 H = normalize(L + V);
          float spec = pow(max(dot(N, H), 0.0), 28.0);
          float fres = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.4);
          float vein = smoothstep(0.68, 0.92, sin(vUv.y * 18.0 - uTime * 6.5 + sin(vUv.x * 12.0)) * 0.5 + 0.5);
          float fuller = smoothstep(0.18, 0.0, abs(vUv.x - 0.5)) * smoothstep(0.45, 0.85, vUv.y);
          vec3 metal = uBase * (0.45 + diff * 0.95) + vec3(0.75, 0.82, 0.92) * spec * 0.85;
          vec3 glow = mix(uVein, uHot, clamp(fuller + fres * 0.6, 0.0, 1.0)) * (vein * 0.55 + fuller * 1.35 + fres * 0.75) * uGlow;
          gl_FragColor = vec4(metal + glow, uAlpha);
        }
      `
    });
  }

  // 3D Shuimo Ink-Wash Cel-Shading Shader (Skill #3 Four Symbols!)
  function makeShuimoCelMat(shadowHex, midHex, hiHex, rimHex, glowMul) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: true, side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 }, uAlpha: { value: 1 }, uGlow: { value: glowMul || 1.1 },
        uShadow: { value: new THREE.Color(shadowHex) },
        uMid:    { value: new THREE.Color(midHex) },
        uHi:     { value: new THREE.Color(hiHex) },
        uRim:    { value: new THREE.Color(rimHex) }
      },
      vertexShader: `
        varying vec2 vUv; varying vec3 vN, vV;
        void main(){
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        precision mediump float;
        varying vec2 vUv; varying vec3 vN, vV;
        uniform float uTime, uAlpha, uGlow;
        uniform vec3 uShadow, uMid, uHi, uRim;
        float hash21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main(){
          vec3 N = normalize(vN); vec3 V = normalize(vV);
          float ndl = dot(N, normalize(vec3(0.4, 0.85, 0.35))) * 0.5 + 0.5;
          float brush = hash21(floor(vUv * 42.0)) * 0.14;
          float shade = ndl + brush;
          vec3 col = mix(uShadow, uMid, smoothstep(0.32, 0.42, shade));
          col = mix(col, uHi, smoothstep(0.68, 0.78, shade));
          float ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
          float inkEdge = smoothstep(0.28, 0.12, ndv);
          col = mix(col, vec3(0.04, 0.03, 0.05), inkEdge * 0.88);
          float rim = pow(1.0 - ndv, 2.5) * smoothstep(0.05, 0.35, ndv);
          col += uRim * rim * 0.95 * uGlow;
          // Ink-burn phantom dissolve when uAlpha fades out
          float burn = smoothstep(1.0 - uAlpha - 0.12, 1.0 - uAlpha + 0.08, fract(sin(dot(vUv * 12.0, vec2(19.1, 73.7))) * 43758.5));
          float a = clamp(uAlpha * (0.45 + 0.55 * burn), 0.0, 1.0);
          gl_FragColor = vec4(col, a);
        }
      `
    });
  }

  // Inverted-Hull Calligraphy Black Ink Outline Shader (Skill #3)
  function makeInkOutlineMat(thickness) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.BackSide,
      uniforms: { uAlpha: { value: 1 }, uThick: { value: thickness || 0.045 } },
      vertexShader: `
        uniform float uThick;
        void main(){
          vec3 pos = position + normal * uThick;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        precision mediump float;
        uniform float uAlpha;
        void main(){ gl_FragColor = vec4(0.03, 0.025, 0.04, uAlpha * 0.92); }
      `
    });
  }

  // Pitch-Black Singularity Core with Glowing Rim (Skill #6 Central Abyssal Vortex)
  function makeSingularityMat(midHex, hotHex, glowMul) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: true, side: THREE.FrontSide,
      uniforms: {
        uTime: { value: 0 }, uAlpha: { value: 1 }, uGlow: { value: glowMul || 1.2 },
        uMid: { value: new THREE.Color(midHex) }, uHot: { value: new THREE.Color(hotHex) }
      },
      vertexShader: `
        varying vec3 vN, vV;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        precision mediump float;
        varying vec3 vN, vV;
        uniform float uTime, uAlpha, uGlow;
        uniform vec3 uMid, uHot;
        void main(){
          float ndv = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
          float rim = pow(1.0 - ndv, 2.8);
          vec3 col = mix(uMid, uHot, rim) * rim * 2.8 * uGlow;
          gl_FragColor = vec4(col, uAlpha);
        }
      `
    });
  }

  function makeTrailMat(c1Hex, c2Hex, glowMul) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uAlpha: { value: 1 }, uGlow: { value: glowMul || 1.0 },
        uC1: { value: new THREE.Color(c1Hex) }, uC2: { value: new THREE.Color(c2Hex) }
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        precision mediump float; varying vec2 vUv;
        uniform float uAlpha, uGlow; uniform vec3 uC1, uC2;
        void main(){
          float across = 1.0 - abs(vUv.x * 2.0 - 1.0);
          float along = smoothstep(0.0, 0.85, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
          vec3 col = mix(uC1, uC2, vUv.y * vUv.y);
          gl_FragColor = vec4(col * (1.42 * uGlow), clamp(across * along * uAlpha, 0.0, 1.0));
        }
      `
    });
  }

  function makeRibbonMat(c1Hex, c2Hex, glowMul) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 }, uAlpha: { value: 1 }, uGlow: { value: glowMul || 1.0 },
        uC1: { value: new THREE.Color(c1Hex) }, uC2: { value: new THREE.Color(c2Hex) }
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        precision mediump float; varying vec2 vUv;
        uniform float uTime, uAlpha, uGlow; uniform vec3 uC1, uC2;
        void main(){
          float across = pow(1.0 - abs(vUv.x * 2.0 - 1.0), 1.45);
          float scroll = 0.55 + 0.45 * sin(vUv.y * 28.0 - uTime * 16.0);
          float ends = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
          vec3 col = mix(uC1, uC2, scroll * 0.65 + across * 0.35);
          gl_FragColor = vec4(col * (1.35 * uGlow), clamp(across * scroll * ends * uAlpha, 0.0, 1.0));
        }
      `
    });
  }

  function makeStarSparkMat(coreHex, primaryHex, glowMul) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uAlpha: { value: 1 }, uGlow: { value: glowMul || 1.0 },
        uCore: { value: new THREE.Color(coreHex) }, uPrimary: { value: new THREE.Color(primaryHex) }
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        precision mediump float; varying vec2 vUv;
        uniform float uAlpha, uGlow; uniform vec3 uCore, uPrimary;
        void main(){
          vec2 p = vUv * 2.0 - 1.0;
          float d = length(p);
          if (d > 1.0) discard;
          float core = exp(-d * d * 14.0);
          float spike = exp(-abs(p.x) * 14.0) * exp(-abs(p.y) * 2.4) + exp(-abs(p.y) * 14.0) * exp(-abs(p.x) * 2.4);
          float m = clamp(core + spike * 0.72, 0.0, 1.0) * smoothstep(1.0, 0.5, d);
          vec3 col = mix(uPrimary, uCore, clamp(core * 1.4, 0.0, 1.0));
          gl_FragColor = vec4(col * (1.65 * uGlow), m * uAlpha);
        }
      `
    });
  }

  function makeBeamMat(c1Hex, c2Hex, coreHex, glowMul) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 }, uAlpha: { value: 1 }, uGlow: { value: glowMul || 1.0 },
        uC1: { value: new THREE.Color(c1Hex) },
        uC2: { value: new THREE.Color(c2Hex) },
        uCore: { value: new THREE.Color(coreHex) }
      },
      vertexShader: `
        varying vec2 vUv; varying vec3 vN, vV;
        void main(){
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        precision mediump float; varying vec2 vUv; varying vec3 vN, vV;
        uniform float uTime, uAlpha, uGlow; uniform vec3 uC1, uC2, uCore;
        void main(){
          float ndv = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
          float soft = ndv * ndv;
          float wave = 0.65 + 0.35 * sin(vUv.y * 24.0 - uTime * 20.0 + vUv.x * 12.566);
          float ends = smoothstep(0.0, 0.10, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
          vec3 col = mix(uC1, uC2, wave);
          col = mix(col, uCore, soft * 0.72);
          gl_FragColor = vec4(col * (1.42 * uGlow), clamp(soft * wave * ends * uAlpha, 0.0, 1.0));
        }
      `
    });
  }

  function makeFresnelDomeMat(c1Hex, c2Hex, glowMul) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uAlpha: { value: 1 }, uGlow: { value: glowMul || 1.0 },
        uC1: { value: new THREE.Color(c1Hex) }, uC2: { value: new THREE.Color(c2Hex) }
      },
      vertexShader: `
        varying vec3 vN, vV;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        precision mediump float; varying vec3 vN, vV;
        uniform float uAlpha, uGlow; uniform vec3 uC1, uC2;
        void main(){
          float ndv = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
          float f = 1.0 - ndv; float rim = f * f;
          gl_FragColor = vec4(mix(uC1, uC2, rim) * (1.40 * uGlow), clamp((0.15 + rim * 1.05) * uAlpha, 0.0, 1.0));
        }
      `
    });
  }

  /* ==================== SERIES MODE MAP ==================== */
  const SERIES_MODE = {
    olympian_sovereigns: 0,
    warriors_hunters: 1,
    four_symbols: 2,
    passion_craft: 3,
    life_nature: 4,
    monster_beasts: 5
  };

  function create(tierIn, opts) {
    const sh = getShared();
    const tier = Math.max(1, Math.min(3, tierIn || 1));
    const o = opts || {};
    const seriesId = TAROT_VFX_PRESETS[o.seriesId] ? o.seriesId : 'olympian_sovereigns';
    const preset = TAROT_VFX_PRESETS[seriesId];
    const mode = SERIES_MODE[seriesId];
    const c1 = preset.colors.c1, c2 = preset.colors.c2, c3 = preset.colors.c3;
    const glow = preset.glow || 1.0;
    const spdMul = preset.speed || 1.0;
    const densMul = preset.density || 1.0;

    const rad = o.radius || (tier === 3 ? 275 : (tier === 2 ? 220 : 175));
    const baseDur = tier === 3 ? 3.45 : (tier === 2 ? 2.55 : 1.95);
    const totalDur = baseDur / Math.max(0.75, Math.min(1.45, spdMul * 0.85));

    const group = new THREE.Group();
    const disposables = [];
    const track = (m) => { disposables.push(m); return m; };
    const rng = mulberry32(Math.floor(Math.random() * 99999) + tier * 577);
    const dummy = new THREE.Object3D();

    const sealMat = track(makeSdfSealMat(mode, c1, c2, c3, glow));
    const energyMat = track(makeEnergyMat(c1, c2, c3, glow));
    const trailMat = track(makeTrailMat(c1, c3, glow));
    const ribMatA = track(makeRibbonMat(c1, c3, glow));
    const ribMatB = track(makeRibbonMat(c2, c3, glow));
    const sparkMat = track(makeStarSparkMat(c3, c2, glow));
    const beamMat = track(makeBeamMat(c1, c2, c3, glow));
    const domeMat1 = track(makeFresnelDomeMat(c1, c3, glow));
    const domeMat2 = track(makeFresnelDomeMat(c2, c3, glow));

    /* ---------- LAYER 1: Multi-Ring Animated Procedural SDF Ground Seal ---------- */
    const sealMesh = new THREE.Mesh(sh.planeGeo, sealMat);
    sealMesh.rotation.x = -Math.PI / 2;
    sealMesh.position.y = 2.6;
    sealMesh.scale.set(rad * 1.08, rad * 1.08, 1);
    group.add(sealMesh);

    /* ---------- LAYER 4: Helical Banking Energy Ribbons ---------- */
    const ribN = tier === 3 ? 6 : (tier === 2 ? 4 : 2);
    const ribbons = [];
    for (let k = 0; k < ribN; k++) {
      const rb = new THREE.Mesh(sh.ribbonGeo, k % 2 === 0 ? ribMatA : ribMatB);
      const rScale = rad * (0.48 + (k % 3) * 0.22);
      rb.scale.set(rScale, 175 + tier * 38 + k * 14, rScale);
      rb.rotation.y = (k / ribN) * Math.PI * 2;
      group.add(rb);
      ribbons.push({ mesh: rb, spd: (1.5 + k * 0.35) * spdMul, dir: k % 2 === 0 ? 1 : -1 });
    }

    /* ---------- LAYER 5: Instanced Star-Glint Sparks ---------- */
    const sparkN = Math.max(48, Math.floor((tier === 3 ? 320 : (tier === 2 ? 210 : 120)) * densMul));
    const sparkInst = new THREE.InstancedMesh(sh.sparkGeo, sparkMat, sparkN);
    sparkInst.frustumCulled = false;
    group.add(sparkInst);
    const sparkSeeds = [];
    for (let i = 0; i < sparkN; i++) {
      sparkSeeds.push({
        a: rng() * Math.PI * 2,
        r: rad * (0.14 + Math.pow(rng(), 0.72) * 0.92),
        y0: rng() * 210,
        vy: (65 + rng() * 145) * spdMul,
        spd: (0.8 + rng() * 1.9) * (rng() < 0.5 ? 1 : -1) * spdMul,
        sz: 9 + rng() * 16
      });
    }

    /* ---------- LAYER 2 & 3: Sculpted Hero Swarm + Paired Motion Trails ---------- */
    let swarmGeo = sh.runeBladeGeo;
    let swarmMat = energyMat;
    if (seriesId === 'warriors_hunters') {
      swarmGeo = sh.spearGeo;
      swarmMat = track(makeForgedMetalMat(0x28242c, c2, c3, glow));
    } else if (seriesId === 'passion_craft') {
      swarmGeo = sh.flameGeo;
    } else if (seriesId === 'life_nature') {
      swarmGeo = sh.petalGeo;
    } else if (seriesId === 'monster_beasts') {
      swarmGeo = sh.tentacleGeo;
      swarmMat = track(makeForgedMetalMat(0x160a24, c2, preset.colors.crimson, glow));
    }

    const swarmN = Math.max(12, Math.floor((tier === 3 ? 42 : (tier === 2 ? 26 : 14)) * densMul));
    const swarmInst = new THREE.InstancedMesh(swarmGeo, swarmMat, swarmN);
    const trailInst = new THREE.InstancedMesh(sh.trailGeo, trailMat, swarmN);
    swarmInst.frustumCulled = false;
    trailInst.frustumCulled = false;
    group.add(swarmInst);
    group.add(trailInst);

    const swarmSeeds = [];
    for (let i = 0; i < swarmN; i++) {
      const a = (i / swarmN) * Math.PI * 2 + rng() * 0.45;
      const rr = rad * (0.24 + rng() * 0.72);
      swarmSeeds.push({
        a, r: rr, x: Math.cos(a) * rr, z: Math.sin(a) * rr,
        h0: 190 + rng() * 165,
        sc: (seriesId === 'warriors_hunters' ? 38 : 26) + rng() * 16 + tier * 5,
        spd: (1.0 + rng() * 1.4) * spdMul,
        ph: rng()
      });
    }

    /* ---------- LAYER 6: Double Fresnel Domes, Core & Gilded Floating Tarot Cards ---------- */
    const dome1 = new THREE.Mesh(sh.domeGeo, domeMat1); dome1.position.y = 2; group.add(dome1);
    const dome2 = new THREE.Mesh(sh.domeGeo, domeMat2); dome2.position.y = 2; group.add(dome2);
    const coreMesh = new THREE.Mesh(sh.coreGeo, energyMat); coreMesh.position.y = 72; group.add(coreMesh);

    const cardKeys = Array.isArray(o.cardKeys) && o.cardKeys.length ? o.cardKeys : ['card_back'];
    const cardN = tier === 3 ? 8 : (tier === 2 ? 6 : 4);
    const cards = [], cardMats = [];
    for (let i = 0; i < cardN; i++) {
      const cm = track(makeCardShaderMat(getCardTexture(cardKeys[i % cardKeys.length]), c2));
      cardMats.push(cm);
      const mesh = new THREE.Mesh(sh.cardFaceGeo, cm);
      group.add(mesh);
      cards.push({ mesh, a0: (i / cardN) * Math.PI * 2 });
    }

    /* ==================== BESPOKE SERIES-SPECIFIC AAA ARCHITECTURE ==================== */
    const seriesUpdaters = [];

    if (seriesId === 'olympian_sovereigns') {
      // ① 眾神王權 — Golden Pantheon Sanctum Arch + Solar Halo + Orbiting Pillars
      const halo = new THREE.Mesh(sh.torusGeo, energyMat);
      halo.position.y = 148; halo.rotation.x = Math.PI / 2; group.add(halo);
      const pN = tier === 3 ? 8 : (tier === 2 ? 6 : 4);
      const pils = [];
      for (let i = 0; i < pN; i++) {
        const pil = new THREE.Mesh(sh.beamGeo, beamMat);
        pil.scale.set(22 + tier * 4, 220 + tier * 45, 22 + tier * 4);
        group.add(pil);
        pils.push({ m: pil, a: (i / pN) * Math.PI * 2 });
      }
      let gateGroup = null;
      if (tier >= 3) {
        gateGroup = new THREE.Group();
        const arch = new THREE.Mesh(sh.archGeo, energyMat);
        arch.scale.setScalar(rad * 0.58); arch.position.y = 105; gateGroup.add(arch);
        const cL = new THREE.Mesh(sh.beamGeo, beamMat); cL.scale.set(28, 220, 28); cL.position.set(-rad * 0.58, 110, 0); gateGroup.add(cL);
        const cR = new THREE.Mesh(sh.beamGeo, beamMat); cR.scale.set(28, 220, 28); cR.position.set(rad * 0.58, 110, 0); gateGroup.add(cR);
        group.add(gateGroup);
      }
      seriesUpdaters.push((el, t, fade) => {
        const wf = preset.waveFreq || 0.9;
        halo.rotation.z = el * 1.8 * spdMul;
        halo.scale.setScalar(rad * (0.42 + 0.08 * Math.sin(el * 6 * wf)) * fade);
        for (const p of pils) {
          const a = p.a + el * 0.55 * spdMul;
          p.m.position.set(Math.cos(a) * rad * 0.78, 110 + tier * 18, Math.sin(a) * rad * 0.78);
        }
        if (gateGroup) {
          gateGroup.position.y = 145 * (1 - easeOutCubic(clamp01(t * 2.4)));
          gateGroup.rotation.y = el * 0.42 * spdMul;
        }
      });

    } else if (seriesId === 'four_symbols') {
      // ③ 四象天陣 — 3D Shuimo Cel-Shaded + Calligraphy Ink Outlines + 4-Act Sequential Choreography!
      coreMesh.visible = false;
      const inkMat = track(makeInkOutlineMat(0.065 * (preset.inkLine || 1.0)));

      // Act 1 (0.00–0.27): 玄武 (Black Tortoise + Serpent) stomps ground
      const xuanwuMat = track(makeShuimoCelMat(0x0b1628, 0x1e40af, 0x60a5fa, preset.colors.north, glow));
      const xuanwuGroup = new THREE.Group();
      const shell = new THREE.Mesh(sh.domeGeo, xuanwuMat);
      shell.scale.set(rad * 0.24, rad * 0.16, rad * 0.28);
      xuanwuGroup.add(shell);
      const shellInk = new THREE.Mesh(sh.domeGeo, inkMat);
      shellInk.scale.copy(shell.scale);
      xuanwuGroup.add(shellInk);
      const serpent = new THREE.Mesh(sh.dragonBodyGeo, xuanwuMat);
      serpent.scale.set(rad * 0.20, rad * 0.34, rad * 0.20);
      xuanwuGroup.add(serpent);
      group.add(xuanwuGroup);

      // Act 2 (0.25–0.52): 青龍 (Azure Dragon) rises from Bagua Array
      const dragonMat = track(makeShuimoCelMat(0x052e2b, 0x0d9488, 0x5eead4, preset.colors.east, glow));
      const dragonGroup = new THREE.Group();
      const dBody = new THREE.Mesh(sh.dragonBodyGeo, dragonMat);
      dBody.scale.set(rad * 0.44, rad * 0.92, rad * 0.44);
      dragonGroup.add(dBody);
      const dInk = new THREE.Mesh(sh.dragonBodyGeo, inkMat);
      dInk.scale.copy(dBody.scale);
      dragonGroup.add(dInk);
      group.add(dragonGroup);

      // Act 3 (0.50–0.76): 朱雀 (Vermilion Phoenix) spreads flapping 3D wings overhead
      const phoenixMat = track(makeShuimoCelMat(0x450a0a, 0xea580c, 0xfef08a, preset.colors.south, glow));
      const phoenixGroup = new THREE.Group();
      const pBody = new THREE.Mesh(sh.coneGeo, phoenixMat);
      pBody.rotation.x = Math.PI * 0.5;
      pBody.scale.set(rad * 0.08, rad * 0.32, rad * 0.08);
      phoenixGroup.add(pBody);
      const wingL = new THREE.Group(), wingR = new THREE.Group();
      const wMeshL = new THREE.Mesh(sh.petalGeo, phoenixMat);
      wMeshL.scale.set(rad * 0.52, rad * 0.14, rad * 0.42); wMeshL.position.x = -rad * 0.22;
      wingL.add(wMeshL);
      const wMeshR = new THREE.Mesh(sh.petalGeo, phoenixMat);
      wMeshR.scale.set(rad * 0.52, rad * 0.14, rad * 0.42); wMeshR.position.x = rad * 0.22;
      wingR.add(wMeshR);
      phoenixGroup.add(wingL); phoenixGroup.add(wingR);
      group.add(phoenixGroup);

      // Act 4 (0.74–1.00): 白虎巨爪帶紅黑閃影劃破虛空，將陣撕裂!
      const slashCrimMat = track(makeEnergyMat(0x16030a, preset.colors.west, 0xffd6de, glow * 1.45));
      const slashGroup = new THREE.Group();
      const slashArcs = [];
      for (let i = 0; i < 4; i++) {
        const arc = new THREE.Mesh(sh.slashArcGeo, slashCrimMat);
        arc.scale.set(rad * (0.72 + i * 0.08), rad * 0.65, rad * (0.72 + i * 0.08));
        arc.rotation.set(0.32 + (i - 1.5) * 0.12, i * 0.18, -0.45 + (i - 1.5) * 0.14);
        arc.position.y = 75 + (i - 1.5) * 22;
        slashGroup.add(arc);
        slashArcs.push(arc);
      }
      group.add(slashGroup);

      seriesUpdaters.push((el, t, fade) => {
        // Act 1: Xuanwu Stomp (0.00 - 0.29)
        const a1 = smooth(0.0, 0.06, t) * (1 - smooth(0.22, 0.30, t));
        xuanwuGroup.visible = a1 > 0.01;
        xuanwuGroup.position.y = (1 - easeOutCubic(clamp01(t / 0.10))) * 95;
        xuanwuGroup.rotation.y = el * 0.6;
        xuanwuMat.uniforms.uTime.value = el; xuanwuMat.uniforms.uAlpha.value = a1;

        // Act 2: Azure Dragon Ascent (0.24 - 0.54)
        const a2 = smooth(0.24, 0.31, t) * (1 - smooth(0.47, 0.55, t));
        const p2 = clamp01((t - 0.24) / 0.30);
        dragonGroup.visible = a2 > 0.01;
        dragonGroup.position.y = -45 + p2 * 165;
        dragonGroup.rotation.y = el * 2.4;
        dragonMat.uniforms.uTime.value = el; dragonMat.uniforms.uAlpha.value = a2;

        // Act 3: Vermilion Phoenix Wing Spread (0.49 - 0.78)
        const a3 = smooth(0.49, 0.56, t) * (1 - smooth(0.71, 0.79, t));
        const p3 = clamp01((t - 0.49) / 0.29);
        phoenixGroup.visible = a3 > 0.01;
        phoenixGroup.position.y = 115 + Math.sin(p3 * Math.PI) * 55;
        phoenixGroup.rotation.y = el * 1.1;
        const flap = Math.sin(el * 11.0) * 0.45;
        wingL.rotation.z = flap; wingR.rotation.z = -flap;
        phoenixMat.uniforms.uTime.value = el; phoenixMat.uniforms.uAlpha.value = a3;

        // Act 4: White Tiger Crimson-Black Void Slash Tears Array (0.72 - 1.00)
        const a4 = smooth(0.72, 0.77, t) * (1 - smooth(0.93, 1.0, t));
        const p4 = clamp01((t - 0.72) / 0.28);
        slashGroup.visible = a4 > 0.01;
        slashGroup.rotation.y = -0.8 + easeOutCubic(p4) * 2.1;
        slashCrimMat.uniforms.uTime.value = el * 2.0;
        slashCrimMat.uniforms.uAlpha.value = a4;

        inkMat.uniforms.uAlpha.value = Math.max(a1, a2, a3) * fade;
      });

    } else if (seriesId === 'passion_craft') {
      // ④ 神火熾心 — Pulsing Heart + Forged Reliquary Cage + Towering Fire Pillars & Cascading Fire Waterfalls
      coreMesh.visible = false;
      const heartMat = track(makeEnergyMat(c1, c2, c3, glow * 1.25));
      const cageMat = track(makeForgedMetalMat(0x221410, c2, c3, glow));
      const heartOuter = new THREE.Mesh(sh.heartGeo, heartMat); heartOuter.position.y = 85; group.add(heartOuter);
      const cageRing = new THREE.Mesh(sh.torusGeo, cageMat); cageRing.position.y = 85; cageRing.scale.setScalar(rad * 0.26); group.add(cageRing);
      const ringOrbit = new THREE.Mesh(sh.torusGeo, energyMat); ringOrbit.position.y = 85; ringOrbit.scale.setScalar(rad * 0.48); group.add(ringOrbit);

      const pN = tier === 3 ? 6 : (tier === 2 ? 4 : 2);
      const pils = [], waterfalls = [];
      for (let i = 0; i < pN; i++) {
        const a = (i / pN) * Math.PI * 2;
        const pil = new THREE.Mesh(sh.beamGeo, beamMat);
        pil.scale.set(22 + tier * 5, (180 + tier * 55) * (preset.heatInt || 1), 22 + tier * 5);
        group.add(pil); pils.push({ m: pil, a });
        if (tier >= 3) {
          const wf = new THREE.Mesh(sh.waterfallGeo, ribMatA);
          wf.scale.set(rad * 0.92, 235 * (preset.heatInt || 1), rad * 0.92);
          wf.rotation.y = -a;
          group.add(wf); waterfalls.push(wf);
        }
      }
      seriesUpdaters.push((el, t, fade) => {
        const bp = (el * 1.65 * spdMul) % 1.0;
        const beat = 1.0 + 0.16 * (Math.exp(-Math.pow((bp - 0.12) / 0.06, 2)) + 0.65 * Math.exp(-Math.pow((bp - 0.28) / 0.07, 2)));
        const sc = (32 + tier * 16) * beat * fade;
        heartOuter.scale.setScalar(sc); heartOuter.rotation.y = el * 1.3;
        heartMat.uniforms.uTime.value = el; heartMat.uniforms.uAlpha.value = fade;
        cageMat.uniforms.uTime.value = el; cageMat.uniforms.uAlpha.value = fade;
        cageRing.rotation.y = -el * 1.1; cageRing.rotation.x = Math.sin(el * 2) * 0.35;
        ringOrbit.rotation.x = el * 1.9; ringOrbit.rotation.y = el * 1.4;
        for (const p of pils) {
          const a = p.a + el * 0.35 * spdMul;
          p.m.position.set(Math.cos(a) * rad * 0.68, 95 + tier * 24, Math.sin(a) * rad * 0.68);
        }
        for (const wf of waterfalls) wf.rotation.y -= 0.008 * spdMul;
      });

    } else if (seriesId === 'life_nature') {
      // ⑤ 萬象生息 — Braided World Tree + Ethereal Canopy + 3D Blooming Lotuses + Cascading Life Waterfalls
      const barkMat = track(makeForgedMetalMat(0x0c1c16, c2, preset.colors.cyan, glow));
      const treeGroup = new THREE.Group();
      const trunkCount = tier === 3 ? 6 : (tier === 2 ? 4 : 2);
      for (let i = 0; i < trunkCount; i++) {
        const strand = new THREE.Mesh(sh.dragonBodyGeo, barkMat);
        strand.scale.set(rad * 0.36, rad * 0.82, rad * 0.36);
        strand.rotation.y = (i / trunkCount) * Math.PI * 2;
        treeGroup.add(strand);
      }
      const canopyMat = track(makeFresnelDomeMat(c2, c3, glow));
      const canopy = new THREE.Mesh(sh.domeGeo, canopyMat);
      canopy.position.y = rad * 0.68;
      treeGroup.add(canopy);
      group.add(treeGroup);

      const waterfalls = [];
      if (tier >= 3) {
        for (let i = 0; i < 6; i++) {
          const wf = new THREE.Mesh(sh.waterfallGeo, ribMatB);
          wf.scale.set(rad * 0.88, rad * 0.76, rad * 0.88);
          wf.rotation.y = (i / 6) * Math.PI * 2;
          group.add(wf); waterfalls.push(wf);
        }
      }
      seriesUpdaters.push((el, t, fade) => {
        const grow = easeOutCubic(clamp01(t * 2.3)) * (preset.growth || 1.0);
        treeGroup.visible = tier >= 2;
        treeGroup.scale.set(grow, grow, grow);
        treeGroup.rotation.y = el * 0.25 * spdMul;
        barkMat.uniforms.uTime.value = el; barkMat.uniforms.uAlpha.value = fade;
        canopy.visible = tier >= 3;
        canopy.scale.set(rad * 0.72, rad * 0.36, rad * 0.72);
        canopyMat.uniforms.uAlpha.value = fade * 0.85;
        for (const wf of waterfalls) wf.scale.y = rad * 0.76 * grow;
      });

    } else if (seriesId === 'monster_beasts') {
      // ⑥ 荒野魔潮 — Central Singularity Implode->Explode + Curling Tidal Waves + 6 Horned Beast Silhouettes + Dark Lightning
      coreMesh.visible = false;
      const singMat = track(makeSingularityMat(c2, c3, glow));
      const singMesh = new THREE.Mesh(sh.sphereGeo, singMat);
      singMesh.position.y = 85;
      group.add(singMesh);

      // Curling Abyssal Tidal Wave Walls
      const waveN = tier === 3 ? 6 : (tier === 2 ? 3 : 0);
      const waves = [];
      for (let i = 0; i < waveN; i++) {
        const w = new THREE.Mesh(sh.tidalWaveGeo, ribMatA);
        w.scale.set(rad * 0.88, rad * 0.42 * (preset.vortexInt || 1), rad * 0.88);
        w.rotation.y = (i / waveN) * Math.PI * 2;
        group.add(w); waves.push(w);
      }

      // Dark Lightning Bolts
      const bN = tier === 3 ? 8 : (tier === 2 ? 4 : 2);
      const bolts = [];
      for (let k = 0; k < bN; k++) {
        const a = (k / bN) * Math.PI * 2;
        const bm = new THREE.Mesh(sh.lightningGeo, energyMat);
        bm.scale.set(38 + tier * 8, 225 + tier * 45, 38 + tier * 8);
        bm.position.set(Math.cos(a) * rad * 0.56, 0, Math.sin(a) * rad * 0.56);
        group.add(bm); bolts.push(bm);
      }

      seriesUpdaters.push((el, t, fade) => {
        const impl = t <= 0.62 ? Math.pow(t / 0.62, 1.5) : Math.max(0, 1 - ((t - 0.62) / 0.14));
        const blast = t > 0.62 ? Math.pow(1 - clamp01((t - 0.62) / 0.36), 1.5) : 0;
        const sc = (28 + tier * 14) * (1.0 - impl * 0.25 + blast * 0.65) * fade;
        singMesh.scale.setScalar(Math.max(0.01, sc));
        singMat.uniforms.uTime.value = el; singMat.uniforms.uAlpha.value = fade;
        for (let i = 0; i < waves.length; i++) waves[i].rotation.y += (i % 2 === 0 ? 0.018 : -0.015) * spdMul;
        for (let k = 0; k < bolts.length; k++) {
          bolts[k].visible = ((Math.floor(el * 20) + k) % 3) !== 0;
          bolts[k].rotation.y = Math.floor(el * 12) * 1.1 + k;
        }
      });
    }

    let elapsed = 0, disposed = false;
    return {
      group,
      totalDur,
      get finished() { return disposed || elapsed >= totalDur; },
      update(dt) {
        if (disposed) return false;
        elapsed += dt;
        const t = clamp01(elapsed / totalDur);
        const fade = smooth(0.0, 0.08, t) * (1 - smooth(0.84, 1.0, t));
        const elS = elapsed * spdMul;

        sealMat.uniforms.uTime.value = elS; sealMat.uniforms.uAlpha.value = fade * 0.96;
        energyMat.uniforms.uTime.value = elS; energyMat.uniforms.uAlpha.value = fade;
        if (swarmMat !== energyMat && swarmMat.uniforms) {
          swarmMat.uniforms.uTime.value = elS;
          swarmMat.uniforms.uAlpha.value = fade;
        }
        trailMat.uniforms.uAlpha.value = fade * 0.82;
        ribMatA.uniforms.uTime.value = elS; ribMatA.uniforms.uAlpha.value = fade * 0.88;
        ribMatB.uniforms.uTime.value = elS; ribMatB.uniforms.uAlpha.value = fade * 0.88;
        sparkMat.uniforms.uAlpha.value = fade;
        beamMat.uniforms.uTime.value = elS; beamMat.uniforms.uAlpha.value = fade * 0.90;
        for (const cm of cardMats) { cm.uniforms.uTime.value = elS; cm.uniforms.uAlpha.value = fade; }

        const d1P = clamp01(t * 2.3);
        const d1S = rad * (0.20 + 1.08 * easeOutCubic(d1P));
        dome1.scale.set(d1S, d1S * 0.64, d1S);
        domeMat1.uniforms.uAlpha.value = (1 - d1P) * 0.88;

        const d2P = clamp01((t - 0.58) / 0.42);
        const d2S = rad * (0.18 + 1.28 * easeOutCubic(d2P));
        dome2.scale.set(d2S, d2S * 0.72, d2S);
        domeMat2.uniforms.uAlpha.value = d2P > 0 ? (1 - d2P) * 0.95 : 0;

        if (coreMesh.visible) {
          const cSc = rad * (0.12 + 0.05 * Math.sin(elS * 10)) * fade;
          coreMesh.scale.setScalar(Math.max(0.01, cSc));
          coreMesh.rotation.y += dt * 3.0 * spdMul;
        }

        for (const rb of ribbons) rb.mesh.rotation.y += dt * rb.spd * rb.dir;

        for (let i = 0; i < cards.length; i++) {
          const a = cards[i].a0 + elS * 1.45;
          const rC = rad * (0.44 + 0.14 * Math.sin(elS * 3 + i));
          cards[i].mesh.position.set(Math.cos(a) * rC, 82 + Math.sin(elS * 4 + i) * 24, Math.sin(a) * rC);
          cards[i].mesh.rotation.set(0.18, -a + Math.PI * 0.5, Math.sin(elS * 2 + i) * 0.16);
          cards[i].mesh.scale.setScalar(fade * (0.85 + tier * 0.12));
        }

        for (let i = 0; i < sparkN; i++) {
          const s = sparkSeeds[i];
          const a = s.a + elapsed * s.spd;
          const y = (s.y0 + elapsed * s.vy) % 240;
          dummy.position.set(Math.cos(a) * s.r, y + 6, Math.sin(a) * s.r);
          dummy.rotation.set(-0.65, 0, elS * 4 + i);
          dummy.scale.setScalar(s.sz * fade);
          dummy.updateMatrix();
          sparkInst.setMatrixAt(i, dummy.matrix);
        }
        sparkInst.instanceMatrix.needsUpdate = true;

        for (let i = 0; i < swarmN; i++) {
          const s = swarmSeeds[i];
          const sc = s.sc * fade;
          if (seriesId === 'warriors_hunters') {
            if (tier === 3 && t > 0.60) {
              const ct = easeOutCubic((t - 0.60) / 0.40);
              const r = s.r * (1 - ct);
              dummy.position.set(Math.cos(s.a) * r, 24 + (1 - ct) * 155, Math.sin(s.a) * r);
              dummy.rotation.set(Math.PI * 0.38, -s.a, 0);
            } else {
              const lt = ((t * 1.55 - s.ph) % 0.55 + 0.55) % 0.55 / 0.55;
              dummy.position.set(s.x, Math.max(10, s.h0 * (1 - lt)), s.z);
              dummy.rotation.set(Math.PI / 2, 0, 0);
            }
          } else if (seriesId === 'monster_beasts') {
            const pop = easeOutCubic(clamp01(t * 2.8));
            const pullR = (tier === 3 && t > 0.62)
              ? s.r * (0.40 + 0.92 * easeOutCubic((t - 0.62) / 0.38))
              : s.r * (1.0 - 0.32 * clamp01(t / 0.62));
            dummy.position.set(Math.cos(s.a) * pullR, 0, Math.sin(s.a) * pullR);
            dummy.rotation.set(Math.sin(elS * 3.2 + s.ph * 6) * 0.25, -s.a, Math.cos(elS * 2.8 + s.ph * 6) * 0.25);
            dummy.scale.set(sc * 1.4, sc * 4.2 * pop, sc * 1.4);
            dummy.updateMatrix(); swarmInst.setMatrixAt(i, dummy.matrix);
            dummy.position.y = sc * 2.8 * pop;
            dummy.scale.set(sc * 0.85, sc * 0.85, sc * 1.5);
            dummy.updateMatrix(); trailInst.setMatrixAt(i, dummy.matrix);
            continue;
          } else {
            const a = s.a + elapsed * s.spd;
            const y = ((s.h0 * 0.6 + elapsed * 95 * spdMul) % 230) + 10;
            dummy.position.set(Math.cos(a) * s.r, y, Math.sin(a) * s.r);
            dummy.rotation.set(0.35, -a, elS * 2.5);
          }
          dummy.scale.setScalar(sc); dummy.updateMatrix(); swarmInst.setMatrixAt(i, dummy.matrix);
          dummy.scale.set(sc * 0.88, sc * 0.88, sc * 1.6); dummy.updateMatrix(); trailInst.setMatrixAt(i, dummy.matrix);
        }
        swarmInst.instanceMatrix.needsUpdate = true;
        trailInst.instanceMatrix.needsUpdate = true;

        for (let i = 0; i < seriesUpdaters.length; i++) seriesUpdaters[i](elapsed, t, fade);
        return !this.finished;
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        if (group.parent) group.parent.remove(group);
        for (const m of disposables) { try { m.dispose(); } catch (e) {} }
        disposables.length = 0;
        while (group.children.length) group.remove(group.children[0]);
      }
    };
  }

  function warmUp() { try { getShared(); } catch (e) {} }
  global.AAATarotVFX = { create, warmUp, PRESETS: TAROT_VFX_PRESETS };
})(typeof window !== 'undefined' ? window : globalThis);
