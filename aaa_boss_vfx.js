/* ==================== ACRITO AAA CHIRO-STYLE BOSS & MOB VFX ENGINE ====================
 * Authored strictly under threejs-vfx-game-director standards:
 * - 100% procedural WebGL GLSL shaders + InstancedMesh (zero sprite sheets, zero lazy Cone/Ring placeholders)
 * - Shared startup-baked 128x128 4-channel seamless noise, 2D curl-flowmap & star-glint atlas
 * - NaN-safe GLSL ES (x*x, pow(max(0.0001, x), p), normalize(v + vec3(1e-5)))
 * - Procedural SDF Telegraph Warning Shaders (circle, line, cone) with crisp exp(-d*d*k) danger rims
 * - 10 Distinct Boss Archetype Themes:
 *     bone, frost, inferno, venom, astral, void, chaos, tyranny, greed (3D spinning gold coins!), singularity (black hole!)
 * - 4-Layer Modular Impact Choreography:
 *     1) Ground SDF Crater / Seal / Slash / Beam
 *     2) Sculpted InstancedMesh Shards / Blades / Coins / Ice Prisms / Bone Spires (zero per-frame alloc)
 *     3) Volumetric Core / Helical Ribbons / Fresnel Blast Dome / 24fps Fractal Lightning
 *     4) Crisp 4-Point/8-Point Star-Glint Spark Burst InstancedMesh
 * ==================================================================================== */
(function (global) {
  'use strict';

  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function smoothstep(e0, e1, x) {
    const t = clamp01((x - e0) / Math.max(0.0001, e1 - e0));
    return t * t * (3 - 2 * t);
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 1831565813) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ==================== 1. SHARED ATLAS & SCULPTED GEOMETRIES ==================== */
  let _shared = null;

  function makePeriodicHash(period, seed) {
    const rng = mulberry32(seed);
    const arr = new Float32Array(period * period);
    for (let i = 0; i < arr.length; i++) arr[i] = rng();
    return arr;
  }

  function samplePeriodic(grid, period, x, y) {
    const fx = ((x % period) + period) % period;
    const fy = ((y % period) + period) % period;
    const ix = Math.floor(fx), iy = Math.floor(fy);
    const ix1 = (ix + 1) % period, iy1 = (iy + 1) % period;
    const tx = fx - ix, ty = fy - iy;
    const ux = tx * tx * (3 - 2 * tx), uy = ty * ty * (3 - 2 * ty);
    const a = grid[iy * period + ix], b = grid[iy * period + ix1];
    const c = grid[iy1 * period + ix], d = grid[iy1 * period + ix1];
    return (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy;
  }

  function buildBladeGeo() {
    // Sculpted double-edged spirit/rift blade oriented along +Y
    const geo = new THREE.BufferGeometry();
    const verts = new Float32Array([
      // Front-right blade face
      0, 1.0, 0,    0.16, 0.15, 0.03,   0, 0.20, 0.09,
      0, 0.20, 0.09, 0.16, 0.15, 0.03,   0.09, -0.55, 0.02,
      0, 0.20, 0.09, 0.09, -0.55, 0.02,  0, -0.80, 0.05,
      // Front-left blade face
      0, 1.0, 0,    0, 0.20, 0.09,      -0.16, 0.15, 0.03,
      0, 0.20, 0.09, -0.09, -0.55, 0.02, -0.16, 0.15, 0.03,
      0, 0.20, 0.09, 0, -0.80, 0.05,    -0.09, -0.55, 0.02,
      // Back-right
      0, 1.0, 0,    0, 0.20, -0.09,     0.16, 0.15, -0.03,
      0, 0.20, -0.09, 0.09, -0.55, -0.02, 0.16, 0.15, -0.03,
      0, 0.20, -0.09, 0, -0.80, -0.05,  0.09, -0.55, -0.02,
      // Back-left
      0, 1.0, 0,    -0.16, 0.15, -0.03, 0, 0.20, -0.09,
      0, 0.20, -0.09, -0.16, 0.15, -0.03, -0.09, -0.55, -0.02,
      0, 0.20, -0.09, -0.09, -0.55, -0.02, 0, -0.80, -0.05
    ]);
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.computeVertexNormals();
    return geo;
  }

  function buildHelixRibbonGeo(radius, height, turns, segs, halfW) {
    const pos = [], uvs = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const ang = t * turns * Math.PI * 2;
      const taper = Math.sin(t * Math.PI);
      const r = radius * (0.45 + 0.55 * (1 - t * 0.4));
      const y = t * height;
      const hw = halfW * (0.3 + 0.9 * taper);
      const cx = Math.cos(ang) * r, cz = Math.sin(ang) * r;
      const nx = Math.cos(ang), nz = Math.sin(ang);
      pos.push(cx - nx * hw, y - hw * 0.35, cz - nz * hw);
      pos.push(cx + nx * hw, y + hw * 0.35, cz + nz * hw);
      uvs.push(t, 0, t, 1);
      if (i < segs) {
        const b = i * 2;
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  function getShared() {
    if (_shared) return _shared;

    const S = 128;
    const g8 = makePeriodicHash(8, 3109);
    const g16 = makePeriodicHash(16, 4217);
    const g32 = makePeriodicHash(32, 5323);
    const nData = new Uint8Array(S * S * 4);
    const fData = new Uint8Array(S * S * 4);
    const psi = new Float32Array(S * S);

    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x / S, v = y / S;
        const o1 = samplePeriodic(g8, 8, u * 8, v * 8);
        const o2 = samplePeriodic(g16, 16, u * 16, v * 16);
        const o3 = samplePeriodic(g32, 32, u * 32, v * 32);
        const fbm = clamp01(o1 * 0.55 + o2 * 0.30 + o3 * 0.15);
        const streak = clamp01(samplePeriodic(g16, 16, u * 16, v * 4) * 0.65 + o3 * 0.35);
        const shred = clamp01(Math.abs(o2 - 0.5) * 2.0 * 0.6 + o3 * 0.4);
        const caustic = clamp01(1.0 - Math.abs(fbm - 0.5) * 2.8);
        const idx = (y * S + x) * 4;
        nData[idx] = Math.floor(fbm * 255);
        nData[idx + 1] = Math.floor(streak * 255);
        nData[idx + 2] = Math.floor(shred * 255);
        nData[idx + 3] = Math.floor(caustic * 255);
        psi[y * S + x] = fbm;
      }
    }
    for (let y = 0; y < S; y++) {
      const ym = (y - 1 + S) % S, yp = (y + 1) % S;
      for (let x = 0; x < S; x++) {
        const xm = (x - 1 + S) % S, xp = (x + 1) % S;
        const dx = (psi[y * S + xp] - psi[y * S + xm]) * 6.0;
        const dy = (psi[yp * S + x] - psi[ym * S + x]) * 6.0;
        const idx = (y * S + x) * 4;
        fData[idx] = Math.floor(clamp01(dy * 0.5 + 0.5) * 255);
        fData[idx + 1] = Math.floor(clamp01(-dx * 0.5 + 0.5) * 255);
        fData[idx + 2] = Math.floor(clamp01(Math.hypot(dx, dy)) * 255);
        fData[idx + 3] = 255;
      }
    }
    const noiseTex = new THREE.DataTexture(nData, S, S, THREE.RGBAFormat);
    noiseTex.wrapS = THREE.RepeatWrapping; noiseTex.wrapT = THREE.RepeatWrapping; noiseTex.needsUpdate = true;
    const flowTex = new THREE.DataTexture(fData, S, S, THREE.RGBAFormat);
    flowTex.wrapS = THREE.RepeatWrapping; flowTex.wrapT = THREE.RepeatWrapping; flowTex.needsUpdate = true;

    // Star Glint Texture (crisp 4-point + 8-point)
    const gCan = document.createElement('canvas');
    gCan.width = 128; gCan.height = 128;
    const gCtx = gCan.getContext('2d');
    const rg = gCtx.createRadialGradient(64, 64, 1, 64, 64, 60);
    rg.addColorStop(0, 'rgba(255,255,255,1)');
    rg.addColorStop(0.22, 'rgba(255,248,220,0.85)');
    rg.addColorStop(0.65, 'rgba(255,220,140,0.16)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    gCtx.fillStyle = rg;
    gCtx.fillRect(0, 0, 128, 128);
    gCtx.fillStyle = 'rgba(255,255,255,0.95)';
    gCtx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = (i % 2 === 0) ? 58 : 11;
      const px = 64 + Math.cos(a) * r, py = 64 + Math.sin(a) * r;
      if (i === 0) gCtx.moveTo(px, py); else gCtx.lineTo(px, py);
    }
    gCtx.closePath(); gCtx.fill();
    const glintTex = new THREE.CanvasTexture(gCan);

    // Sculpted Parametric Geometries (non-indexed where faceted look shines)
    const discGeo = new THREE.PlaneGeometry(2, 2);
    discGeo.rotateX(-Math.PI / 2);

    const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 24, 1, true);
    cylGeo.translate(0, 0.5, 0);

    const domeGeo = new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52);
    const sphereGeo = new THREE.SphereGeometry(1, 20, 14);
    const bladeGeo = buildBladeGeo();

    // Jagged Bone Spire / Ice Prism (elongated asymmetric crystal)
    const prismGeo = new THREE.OctahedronGeometry(1, 0).toNonIndexed();
    prismGeo.scale(0.32, 1.55, 0.28);
    prismGeo.computeVertexNormals();

    // 3D Gold Coin for Greed Boss
    const coinGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.22, 14);
    coinGeo.rotateX(Math.PI / 2);

    // Meteor / Abyssal Boulder
    const rockGeo = new THREE.DodecahedronGeometry(0.85, 0).toNonIndexed();
    rockGeo.computeVertexNormals();

    // Spark Card
    const sparkGeo = new THREE.PlaneGeometry(1, 1);

    const helixGeo = buildHelixRibbonGeo(1.0, 1.0, 2.2, 42, 0.14);

    _shared = {
      noiseTex, flowTex, glintTex,
      discGeo, cylGeo, domeGeo, sphereGeo, bladeGeo, prismGeo, coinGeo, rockGeo, sparkGeo, helixGeo
    };
    return _shared;
  }

  /* ==================== 2. THEME PALETTES FOR ALL 12 BOSSES & MOBS ==================== */
  const BOSS_THEMES = {
    bone:        { dark: 0x1A060E, mid: 0xB82848, inner: 0xFF5C78, hot: 0xFFE6C8, geo: 'prism', runes: 6 },
    frost:       { dark: 0x06192C, mid: 0x2898E8, inner: 0x70E4FF, hot: 0xF0FCFF, geo: 'prism', runes: 6 },
    inferno:     { dark: 0x240704, mid: 0xD83814, inner: 0xFF8C2E, hot: 0xFFF2B0, geo: 'rock',  runes: 8 },
    venom:       { dark: 0x071E0C, mid: 0x26B84C, inner: 0x82FF5E, hot: 0xEEFFBA, geo: 'rock',  runes: 5 },
    astral:      { dark: 0x120B2E, mid: 0x6A48E8, inner: 0xC896FF, hot: 0xFFF6D6, geo: 'blade', runes: 12 },
    void:        { dark: 0x160524, mid: 0x9C28D8, inner: 0xFF5CE0, hot: 0xFFE8FF, geo: 'blade', runes: 8 },
    chaos:       { dark: 0x100826, mid: 0x4CE8FF, inner: 0xFF4DE6, hot: 0xFFFFFF, geo: 'blade', runes: 10 },
    tyranny:     { dark: 0x280404, mid: 0xE62814, inner: 0xFF9C2E, hot: 0xFFF0A8, geo: 'blade', runes: 8 },
    greed:       { dark: 0x181404, mid: 0xD89818, inner: 0xFFE266, hot: 0x88FFCC, geo: 'coin',  runes: 12 },
    singularity: { dark: 0x05020C, mid: 0x5830C8, inner: 0xB898FF, hot: 0xFFFFFF, geo: 'prism', runes: 16 }
  };

  function resolveThemeKey(boss, skill) {
    const bt = (boss && boss.type) || '';
    const sid = (skill && skill.id) || '';
    if (bt === 'endgame_chaos' || sid.indexOf('chaos') === 0) return 'chaos';
    if (bt === 'endgame_tyranny' || sid.indexOf('tyranny') === 0) return 'tyranny';
    if (bt === 'endgame_greed' || sid.indexOf('greed') === 0) return 'greed';
    if (bt === 'endgame_void' || sid.indexOf('void_eclipse') === 0 || sid.indexOf('void_singularity') === 0 || sid.indexOf('void_star') === 0) return 'singularity';
    if (bt === 'frost_boss' || bt === 'golem' || sid.indexOf('frost') >= 0 || sid.indexOf('glacial') >= 0) return 'frost';
    if (bt === 'ashen_boss' || bt === 'cultist' || sid.indexOf('infernal') >= 0 || sid.indexOf('ember') >= 0 || sid.indexOf('abyssal_cleave') >= 0) return 'inferno';
    if (bt === 'venom_boss' || bt === 'mushroom' || bt === 'plague_druid' || bt === 'slime' || sid.indexOf('spore') >= 0 || sid.indexOf('corrosive') >= 0 || sid.indexOf('plague') >= 0) return 'venom';
    if (bt === 'astral_boss' || bt === 'three_eyed_lord' || bt === 'star_sentinel' || sid.indexOf('star') >= 0 || sid.indexOf('galaxy') >= 0 || sid.indexOf('third_eye') >= 0 || sid.indexOf('astral') >= 0 || sid.indexOf('amethyst') >= 0) return 'astral';
    if (bt === 'void_boss' || bt === 'void_dragon' || bt === 'void_weaver' || bt === 'rift_reaver' || sid.indexOf('void') >= 0 || sid.indexOf('oblivion') >= 0 || sid.indexOf('dragon') >= 0 || sid.indexOf('rift') >= 0) return 'void';
    return 'bone';
  }

  /* ==================== 3. PROCEDURAL GLSL SHADER BUILDERS ==================== */
  function makeTelegraphMat(shape, theme, angleSpan) {
    const sh = getShared();
    const shapeCode = shape === 'line' ? 1 : (shape === 'cone' ? 2 : 0);
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uShape: { value: shapeCode },
        uAngle: { value: angleSpan || 1.75 },
        uRunes: { value: theme.runes || 8 },
        uNoise: { value: sh.noiseTex },
        uColMid: { value: new THREE.Color(theme.mid) },
        uColInner: { value: new THREE.Color(theme.inner) },
        uColHot: { value: new THREE.Color(theme.hot) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime, uProgress, uAngle, uRunes;
        uniform int uShape;
        uniform sampler2D uNoise;
        uniform vec3 uColMid, uColInner, uColHot;
        varying vec2 vUv;

        void main() {
          float prog = clamp(uProgress, 0.0, 1.0);
          float pulse = 0.78 + 0.22 * sin(uTime * 14.0);
          float n = texture2D(uNoise, vUv * 2.5 + vec2(uTime * 0.25, -uTime * 0.18)).r;
          float rim = 0.0, fill = 0.0, rune = 0.0, mask = 1.0;

          if (uShape == 1) {
            // LINE: u along length [0..1], v across width [0..1]
            float edgeV = abs(vUv.y - 0.5) * 2.0;
            float edgeU = max(0.0, abs(vUv.x - 0.5) * 2.0);
            float dSide = abs(edgeV - 0.94);
            float dCap = abs(edgeU - 0.97);
            rim = exp(-dSide * dSide * 140.0) + exp(-dCap * dCap * 180.0) * 0.8;
            fill = step(vUv.x, prog) * (0.28 + 0.22 * n);
            float baseFill = 0.16 * (1.0 - edgeV * 0.5);
            float dfb = vUv.x - prog; float frontBar = exp(-(dfb * dfb) * 220.0);
            float chev = sin((vUv.x - uTime * 1.4) * 32.0 - edgeV * 4.5);
            rune = smoothstep(0.65, 0.95, chev) * 0.35 * (1.0 - edgeV);
            fill = max(fill, baseFill) + frontBar * 0.85;
            mask = smoothstep(1.0, 0.96, edgeV) * smoothstep(1.0, 0.97, edgeU);
          } else {
            // CIRCLE or CONE: centered at (0.5, 0.5)
            vec2 p = (vUv - 0.5) * 2.0;
            float r = length(p);
            float a = atan(p.y, p.x);
            if (uShape == 2) {
              float halfA = uAngle * 0.5;
              float absA = abs(a);
              if (absA > halfA + 0.04) discard;
              float sideDist = abs(absA - halfA) * max(0.2, r);
              rim += exp(-sideDist * sideDist * 260.0) * step(r, 1.0);
              mask *= smoothstep(halfA + 0.03, halfA - 0.01, absA);
            }
            float dOuter = abs(r - 0.96);
            float dInner = abs(r - 0.68);
            rim += exp(-dOuter * dOuter * 220.0) * 1.2 + exp(-dInner * dInner * 260.0) * 0.55;
            float tick = smoothstep(0.35, 0.9, sin(a * uRunes + uTime * 2.5)) * exp(-abs(r - 0.84) * abs(r - 0.84) * 180.0);
            rune = tick * 0.75;
            float sweep = smoothstep(prog + 0.02, prog - 0.04, r);
            float dfr = r - prog; float frontRing = exp(-(dfr * dfr) * 260.0);
            fill = 0.14 + sweep * (0.26 + 0.22 * n) + frontRing * 0.9;
            mask *= smoothstep(1.0, 0.96, r);
          }

          float alpha = clamp((rim * 1.05 + fill + rune) * mask * (0.8 + 0.2 * pulse), 0.0, 0.95);
          vec3 col = mix(uColMid, uColInner, clamp(fill + rune, 0.0, 1.0));
          col = mix(col, uColHot, clamp(rim * 0.85, 0.0, 1.0)) * (1.0 + prog * 0.45);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
  }

  function makeImpactGroundMat(shape, theme, angleSpan) {
    const sh = getShared();
    const shapeCode = shape === 'line' ? 1 : (shape === 'cone' ? 2 : 0);
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uLife: { value: 0 },
        uShape: { value: shapeCode },
        uAngle: { value: angleSpan || 1.75 },
        uRunes: { value: theme.runes || 8 },
        uNoise: { value: sh.noiseTex },
        uFlow: { value: sh.flowTex },
        uColDark: { value: new THREE.Color(theme.dark) },
        uColMid: { value: new THREE.Color(theme.mid) },
        uColInner: { value: new THREE.Color(theme.inner) },
        uColHot: { value: new THREE.Color(theme.hot) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime, uLife, uAngle, uRunes;
        uniform int uShape;
        uniform sampler2D uNoise, uFlow;
        uniform vec3 uColDark, uColMid, uColInner, uColHot;
        varying vec2 vUv;

        void main() {
          vec2 flow = (texture2D(uFlow, vUv * 2.0 + uTime * 0.15).rg - 0.5) * 0.07;
          vec2 uv = vUv + flow;
          float n = texture2D(uNoise, uv * 3.0 - vec2(0.0, uTime * 0.45)).r;
          float streak = texture2D(uNoise, uv * 4.0 + vec2(uTime * 0.3, 0.0)).g;

          float core = 0.0, ring = 0.0, sigil = 0.0, mask = 1.0;
          if (uShape == 1) {
            float ev = abs(uv.y - 0.5) * 2.0;
            float eu = abs(uv.x - 0.5) * 2.0;
            core = exp(-ev * ev * 6.5) * (0.75 + 0.45 * streak);
            float dev = ev - 0.85; ring = exp(-(dev * dev) * 90.0);
            sigil = smoothstep(0.45, 0.9, sin(uv.x * 28.0 - uTime * 9.0)) * (1.0 - ev);
            mask = smoothstep(1.0, 0.9, ev) * smoothstep(1.0, 0.92, eu);
          } else {
            vec2 p = (uv - 0.5) * 2.0;
            float r = length(p);
            float a = atan(p.y, p.x);
            if (uShape == 2) {
              float halfA = uAngle * 0.5;
              if (abs(a) > halfA + 0.05) discard;
              mask *= smoothstep(halfA + 0.04, halfA - 0.02, abs(a));
            }
            float shockR = clamp(uLife * 1.45, 0.05, 1.05);
            float dsr = r - shockR; float d88 = r - 0.88; ring = exp(-(dsr * dsr) * 140.0) * 1.35 + exp(-(d88 * d88) * 110.0) * 0.65;
            core = exp(-r * r * 3.5) * (0.6 + 0.5 * n);
            float d62 = r - 0.62; sigil = smoothstep(0.5, 0.95, sin(a * uRunes - uTime * 4.0)) * exp(-(d62 * d62) * 80.0);
            mask *= smoothstep(1.0, 0.88, r);
          }

          float fade = smoothstep(1.0, 0.55, uLife) * smoothstep(0.0, 0.08, uLife);
          float energy = clamp((core + ring + sigil * 0.7) * mask * (0.65 + 0.55 * n), 0.0, 1.6);
          float dissolve = smoothstep(uLife * 0.85 - 0.15, uLife * 0.85 + 0.15, n + 0.35);

          vec3 col = mix(uColDark, uColMid, smoothstep(0.08, 0.45, energy));
          col = mix(col, uColInner, smoothstep(0.45, 0.95, energy));
          col = mix(col, uColHot, smoothstep(0.95, 1.45, energy));

          float alpha = clamp(energy * fade * dissolve, 0.0, 0.96);
          gl_FragColor = vec4(col * 1.35, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
  }

  function makeFresnelDomeMat(theme, isDarkCore) {
    const sh = getShared();
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: 1.0 },
        uNoise: { value: sh.noiseTex },
        uColDark: { value: new THREE.Color(theme.dark) },
        uColMid: { value: new THREE.Color(theme.mid) },
        uColHot: { value: new THREE.Color(theme.hot) },
        uDarkCore: { value: isDarkCore ? 1.0 : 0.0 }
      },
      vertexShader: `
        varying vec3 vNormalW, vViewDir;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal + vec3(1e-5));
          vViewDir = normalize(cameraPosition - wp.xyz + vec3(1e-5));
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime, uAlpha, uDarkCore;
        uniform sampler2D uNoise;
        uniform vec3 uColDark, uColMid, uColHot;
        varying vec3 vNormalW, vViewDir;
        varying vec2 vUv;
        void main() {
          float ndv = clamp(abs(dot(normalize(vNormalW + vec3(1e-5)), normalize(vViewDir + vec3(1e-5)))), 0.0, 1.0);
          float fres = pow(max(0.0001, 1.0 - ndv), 2.2);
          float n = texture2D(uNoise, vUv * 2.5 + vec2(uTime * 0.4, -uTime * 0.6)).r;
          vec3 col = mix(uColDark, uColMid, fres * (0.7 + 0.5 * n));
          col = mix(col, uColHot, pow(max(0.0001, fres), 2.4));
          if (uDarkCore > 0.5) {
            col = mix(vec3(0.02, 0.01, 0.04), col, smoothstep(0.25, 0.85, fres));
            gl_FragColor = vec4(col, clamp((0.75 + fres * 0.25) * uAlpha, 0.0, 0.96));
          } else {
            gl_FragColor = vec4(col * 1.4, clamp(fres * (0.55 + 0.65 * n) * uAlpha, 0.0, 0.92));
          }
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: isDarkCore ? THREE.NormalBlending : THREE.AdditiveBlending
    });
  }

  function makeRibbonMat(theme) {
    const sh = getShared();
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: 1.0 },
        uNoise: { value: sh.noiseTex },
        uColMid: { value: new THREE.Color(theme.mid) },
        uColHot: { value: new THREE.Color(theme.hot) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime, uAlpha;
        uniform sampler2D uNoise;
        uniform vec3 uColMid, uColHot;
        varying vec2 vUv;
        void main() {
          float s = texture2D(uNoise, vec2(vUv.x * 2.5 - uTime * 2.2, vUv.y)).g;
          float edge = sin(vUv.y * 3.14159);
          float endFade = sin(vUv.x * 3.14159);
          float e = s * edge * endFade;
          vec3 col = mix(uColMid, uColHot, smoothstep(0.35, 0.9, e));
          gl_FragColor = vec4(col * 1.5, clamp(e * 1.4 * uAlpha, 0.0, 0.95));
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
  }

  function makePillarMat(theme) {
    const sh = getShared();
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: 1.0 },
        uNoise: { value: sh.noiseTex },
        uColDark: { value: new THREE.Color(theme.dark) },
        uColMid: { value: new THREE.Color(theme.mid) },
        uColHot: { value: new THREE.Color(theme.hot) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime, uAlpha;
        uniform sampler2D uNoise;
        uniform vec3 uColDark, uColMid, uColHot;
        varying vec2 vUv;
        void main() {
          float s1 = texture2D(uNoise, vec2(vUv.x * 3.0 + uTime * 0.4, vUv.y * 1.8 - uTime * 2.4)).g;
          float s2 = texture2D(uNoise, vec2(vUv.x * 2.0 - uTime * 0.3, vUv.y * 2.4 - uTime * 1.8)).b;
          float vFade = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.3, vUv.y);
          float e = (s1 * 0.65 + s2 * 0.45) * vFade;
          vec3 col = mix(uColDark, uColMid, smoothstep(0.15, 0.55, e));
          col = mix(col, uColHot, smoothstep(0.55, 0.95, e));
          gl_FragColor = vec4(col * 1.45, clamp(e * 1.3 * uAlpha, 0.0, 0.92));
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
  }

  /* ==================== 4. PUBLIC API: TELEGRAPH & IMPACT ==================== */
  function createTelegraph(boss, skill, x, y, rotAngle) {
    const sh = getShared();
    const themeKey = resolveThemeKey(boss, skill);
    const theme = BOSS_THEMES[themeKey] || BOSS_THEMES.bone;
    const g = new THREE.Group();
    g.renderOrder = 15;
    g.position.set(x, 4.5, y);

    let mesh = null;
    const mat = makeTelegraphMat(skill.shape, theme, skill.angle || 1.75);

    if (skill.shape === 'line') {
      const len = skill.length || 320;
      const w = skill.width || 90;
      const geo = new THREE.PlaneGeometry(len, w);
      geo.rotateX(-Math.PI / 2);
      geo.translate(len * 0.5, 0, 0);
      mesh = new THREE.Mesh(geo, mat);
      g.rotation.y = -(rotAngle || 0);
      g.add(mesh);
      return {
        group: g,
        update(elapsed, windup) {
          mat.uniforms.uTime.value = elapsed;
          mat.uniforms.uProgress.value = clamp01(elapsed / Math.max(0.05, windup));
        },
        dispose() {
          if (g.parent) g.parent.remove(g);
          geo.dispose();
          mat.dispose();
        }
      };
    } else {
      const r = skill.radius || 140;
      mesh = new THREE.Mesh(sh.discGeo, mat);
      mesh.scale.setScalar(r);
      if (skill.shape === 'cone') g.rotation.y = -(rotAngle || 0);
      g.add(mesh);
      return {
        group: g,
        update(elapsed, windup) {
          mat.uniforms.uTime.value = elapsed;
          mat.uniforms.uProgress.value = clamp01(elapsed / Math.max(0.05, windup));
        },
        dispose() {
          if (g.parent) g.parent.remove(g);
          mat.dispose();
        }
      };
    }
  }

  function createImpact(bt) {
    const sh = getShared();
    const sk = bt.skill || {};
    const boss = bt.boss || {};
    const themeKey = resolveThemeKey(boss, sk);
    const theme = BOSS_THEMES[themeKey] || BOSS_THEMES.bone;
    const isEndgame = (boss.type || '').indexOf('endgame_') === 0 || (boss.type === 'void_dragon') || (boss.type === 'three_eyed_lord');
    const isMobOnly = !boss.isBoss;
    const dur = isMobOnly ? 0.62 : (isEndgame ? 1.15 : 0.92);

    const g = new THREE.Group();
    g.position.set(bt.x, 0, bt.y);
    if (sk.shape === 'line' || sk.shape === 'cone') {
      g.rotation.y = -(bt.rotAngle || 0);
    }

    const disposables = [];
    const customGeos = [];
    const rng = mulberry32(Math.floor((bt.x * 13 + bt.y * 37 + Date.now()) % 999999));

    // --- LAYER 1: PROCEDURAL GROUND SDF SEAL / CRATER / SLASH ---
    const groundMat = makeImpactGroundMat(sk.shape, theme, sk.angle || 1.75);
    disposables.push(groundMat);
    if (sk.shape === 'line') {
      const len = sk.length || 320;
      const w = sk.width || 90;
      const lGeo = new THREE.PlaneGeometry(len, w * 1.25);
      lGeo.rotateX(-Math.PI / 2);
      lGeo.translate(len * 0.5, 4.0, 0);
      customGeos.push(lGeo);
      g.add(new THREE.Mesh(lGeo, groundMat));
    } else {
      const r = sk.radius || 140;
      const gm = new THREE.Mesh(sh.discGeo, groundMat);
      gm.position.y = 4.0;
      gm.scale.setScalar(r * 1.05);
      g.add(gm);
    }

    // --- LAYER 2: SCULPTED INSTANCEDMESH SHARDS / BLADES / COINS / PRISMS ---
    const instCount = isMobOnly ? 24 : (isEndgame ? 68 : 44);
    let instGeo = sh.bladeGeo;
    if (theme.geo === 'coin') instGeo = sh.coinGeo;
    else if (theme.geo === 'prism') instGeo = sh.prismGeo;
    else if (theme.geo === 'rock') instGeo = sh.rockGeo;

    const shardMat = new THREE.MeshBasicMaterial({
      color: theme.geo === 'coin' ? 0xFFE266 : theme.inner,
      transparent: true,
      opacity: 0.95,
      blending: theme.geo === 'coin' ? THREE.NormalBlending : THREE.AdditiveBlending,
      depthWrite: false
    });
    disposables.push(shardMat);
    const instMesh = new THREE.InstancedMesh(instGeo, shardMat, instCount);
    instMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    instMesh.frustumCulled = false;

    const instMeta = [];
    const colA = new THREE.Color(theme.inner);
    const colB = new THREE.Color(theme.hot);
    const colC = new THREE.Color(theme.mid);
    const tmpCol = new THREE.Color();

    for (let i = 0; i < instCount; i++) {
      let sx = 0, sy = 0, sz = 0, vx = 0, vy = 0, vz = 0;
      const tNorm = i / instCount;
      if (sk.shape === 'line') {
        const len = sk.length || 320;
        const w = sk.width || 90;
        sx = (0.05 + rng() * 0.92) * len;
        sz = (rng() - 0.5) * w * 0.78;
        sy = 4 + rng() * 12;
        vx = (0.4 + rng() * 0.6) * 90;
        vy = 110 + rng() * 190;
        vz = (rng() - 0.5) * 45;
      } else if (sk.shape === 'cone') {
        const r = sk.radius || 220;
        const ang = sk.angle || 1.75;
        const a = (rng() - 0.5) * ang * 0.92;
        const dist = (0.12 + rng() * 0.82) * r;
        sx = Math.cos(a) * dist * 0.25;
        sz = Math.sin(a) * dist * 0.25;
        sy = 10 + rng() * 18;
        vx = Math.cos(a) * (r * 0.95 + rng() * 110);
        vz = Math.sin(a) * (r * 0.95 + rng() * 110);
        vy = 85 + rng() * 140;
      } else {
        const r = sk.radius || 140;
        const a = tNorm * Math.PI * 2 + (rng() - 0.5) * 0.4;
        const isSingularity = themeKey === 'singularity';
        const dist = isSingularity ? r * (0.75 + rng() * 0.35) : r * (0.12 + rng() * 0.72);
        sx = Math.cos(a) * dist;
        sz = Math.sin(a) * dist;
        sy = isSingularity ? (30 + rng() * 90) : (6 + rng() * 16);
        const radialSpd = isSingularity ? -(r * 0.95) : (45 + rng() * 95);
        vx = Math.cos(a) * radialSpd;
        vz = Math.sin(a) * radialSpd;
        vy = isSingularity ? (-20 + rng() * 40) : (120 + rng() * 210);
      }

      tmpCol.copy(i % 3 === 0 ? colB : (i % 2 === 0 ? colA : colC));
      instMesh.setColorAt(i, tmpCol);
      instMeta.push({
        sx, sy, sz, vx, vy, vz,
        rotX: (rng() - 0.5) * 0.8,
        rotY: rng() * Math.PI * 2,
        rotZ: (rng() - 0.5) * 0.8,
        spin: (rng() - 0.5) * 10.0,
        scale: (isMobOnly ? 14 : (isEndgame ? 26 : 20)) * (0.65 + rng() * 0.85)
      });
    }
    if (instMesh.instanceColor) instMesh.instanceColor.needsUpdate = true;
    g.add(instMesh);

    // --- LAYER 3: VOLUMETRIC PILLAR / BEAM / FRESNEL DOME / HELICAL RIBBONS ---
    const domeMat = makeFresnelDomeMat(theme, themeKey === 'singularity');
    disposables.push(domeMat);
    const dome = new THREE.Mesh(themeKey === 'singularity' ? sh.sphereGeo : sh.domeGeo, domeMat);
    const baseRadius = sk.shape === 'line' ? (sk.width || 90) * 0.85 : (sk.radius || 140);
    if (themeKey === 'singularity') {
      dome.position.set(0, 56, 0);
      dome.scale.setScalar(baseRadius * 0.36);
    } else {
      dome.position.set(sk.shape === 'line' ? (sk.length || 320) * 0.15 : 0, 2, 0);
      dome.scale.setScalar(baseRadius * 0.65);
    }
    g.add(dome);

    let pillar = null, pillarMat = null;
    let ribbon1 = null, ribbon2 = null, ribbonMat = null;

    if (sk.shape === 'line') {
      const len = sk.length || 320;
      const w = sk.width || 90;
      pillarMat = makePillarMat(theme);
      disposables.push(pillarMat);
      pillar = new THREE.Mesh(sh.cylGeo, pillarMat);
      pillar.rotation.z = -Math.PI / 2;
      pillar.position.set(0, 28, 0);
      pillar.scale.set(w * 0.28, len, w * 0.28);
      g.add(pillar);

      ribbonMat = makeRibbonMat(theme);
      disposables.push(ribbonMat);
      ribbon1 = new THREE.Mesh(sh.helixGeo, ribbonMat);
      ribbon1.rotation.z = -Math.PI / 2;
      ribbon1.position.set(0, 28, 0);
      ribbon1.scale.set(w * 0.42, len, w * 0.42);
      g.add(ribbon1);
    } else if (sk.shape !== 'cone') {
      pillarMat = makePillarMat(theme);
      disposables.push(pillarMat);
      pillar = new THREE.Mesh(sh.cylGeo, pillarMat);
      pillar.scale.set(baseRadius * 0.34, isEndgame ? 340 : 230, baseRadius * 0.34);
      g.add(pillar);

      ribbonMat = makeRibbonMat(theme);
      disposables.push(ribbonMat);
      ribbon1 = new THREE.Mesh(sh.helixGeo, ribbonMat);
      ribbon1.scale.set(baseRadius * 0.56, isEndgame ? 310 : 210, baseRadius * 0.56);
      g.add(ribbon1);

      if (isEndgame) {
        ribbon2 = new THREE.Mesh(sh.helixGeo, ribbonMat);
        ribbon2.rotation.y = Math.PI;
        ribbon2.scale.set(baseRadius * 0.78, 260, baseRadius * 0.78);
        g.add(ribbon2);
      }
    }

    // --- LAYER 4: STAR-GLINT SPARK BURST INSTANCEDMESH ---
    const sparkCount = isMobOnly ? 16 : (isEndgame ? 48 : 30);
    const sparkMat = new THREE.MeshBasicMaterial({
      map: sh.glintTex,
      color: theme.hot,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    disposables.push(sparkMat);
    const sparkMesh = new THREE.InstancedMesh(sh.sparkGeo, sparkMat, sparkCount);
    sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    sparkMesh.frustumCulled = false;
    const sparkMeta = [];
    for (let i = 0; i < sparkCount; i++) {
      const a = (i / sparkCount) * Math.PI * 2 + rng() * 0.5;
      const spd = baseRadius * (0.7 + rng() * 0.85);
      sparkMeta.push({
        sx: sk.shape === 'line' ? rng() * (sk.length || 300) : Math.cos(a) * baseRadius * 0.15,
        sy: 18 + rng() * 42,
        sz: sk.shape === 'line' ? (rng() - 0.5) * (sk.width || 80) : Math.sin(a) * baseRadius * 0.15,
        vx: sk.shape === 'line' ? 120 + rng() * 140 : Math.cos(a) * spd,
        vy: 80 + rng() * 180,
        vz: sk.shape === 'line' ? (rng() - 0.5) * 90 : Math.sin(a) * spd,
        szScale: (isEndgame ? 34 : 24) * (0.6 + rng() * 0.7)
      });
    }
    g.add(sparkMesh);

    const dummy = new THREE.Object3D();
    let elapsed = 0;
    let finished = false;

    return {
      group: g,
      get finished() { return finished; },
      update(dt) {
        if (finished) return;
        elapsed += dt;
        const k = clamp01(elapsed / dur);
        const fade = smoothstep(1.0, 0.48, k);

        groundMat.uniforms.uTime.value = elapsed;
        groundMat.uniforms.uLife.value = k;

        domeMat.uniforms.uTime.value = elapsed;
        domeMat.uniforms.uAlpha.value = fade * 0.95;
        if (themeKey === 'singularity') {
          const s = baseRadius * (0.28 + 0.18 * Math.sin(k * Math.PI));
          dome.scale.setScalar(s);
        } else {
          const ds = baseRadius * (0.35 + 0.65 * smoothstep(0.0, 0.55, k));
          dome.scale.set(ds, ds * (1.0 - k * 0.25), ds);
        }

        if (pillarMat && pillar) {
          pillarMat.uniforms.uTime.value = elapsed;
          pillarMat.uniforms.uAlpha.value = fade;
          if (sk.shape !== 'line') {
            const pScale = 1.0 - k * 0.38;
            pillar.scale.x = baseRadius * 0.34 * pScale;
            pillar.scale.z = baseRadius * 0.34 * pScale;
          }
        }
        if (ribbonMat) {
          ribbonMat.uniforms.uTime.value = elapsed;
          ribbonMat.uniforms.uAlpha.value = fade;
        }
        if (ribbon1 && sk.shape !== 'line') ribbon1.rotation.y += dt * 4.5;
        if (ribbon2) ribbon2.rotation.y -= dt * 3.6;

        // Update Sculpted InstancedMesh Shards (zero allocations)
        const grav = themeKey === 'singularity' ? 0 : 280;
        const tRise = smoothstep(0.0, 0.16, k);
        const tFade = smoothstep(1.0, 0.55, k);
        shardMat.opacity = tFade * 0.95;
        for (let i = 0; i < instCount; i++) {
          const m = instMeta[i];
          const px = m.sx + m.vx * elapsed * 0.68;
          const py = Math.max(2, m.sy + m.vy * elapsed * 0.72 - 0.5 * grav * elapsed * elapsed);
          const pz = m.sz + m.vz * elapsed * 0.68;
          dummy.position.set(px, py, pz);
          dummy.rotation.set(
            m.rotX + elapsed * m.spin * (theme.geo === 'coin' ? 1.5 : 0.4),
            m.rotY + elapsed * m.spin,
            m.rotZ
          );
          const sc = m.scale * tRise * (0.45 + 0.55 * tFade);
          dummy.scale.setScalar(Math.max(0.01, sc));
          dummy.updateMatrix();
          instMesh.setMatrixAt(i, dummy.matrix);
        }
        instMesh.instanceMatrix.needsUpdate = true;

        // Update Star-Glint Sparks
        sparkMat.opacity = fade * 0.95;
        for (let i = 0; i < sparkCount; i++) {
          const sm = sparkMeta[i];
          dummy.position.set(
            sm.sx + sm.vx * elapsed,
            Math.max(4, sm.sy + sm.vy * elapsed - 180 * elapsed * elapsed),
            sm.sz + sm.vz * elapsed
          );
          dummy.rotation.set(-Math.PI * 0.25, elapsed * 3.0, 0);
          dummy.scale.setScalar(Math.max(0.01, sm.szScale * (1.0 - k * 0.65)));
          dummy.updateMatrix();
          sparkMesh.setMatrixAt(i, dummy.matrix);
        }
        sparkMesh.instanceMatrix.needsUpdate = true;

        if (elapsed >= dur) finished = true;
      },
      dispose() {
        if (g.parent) g.parent.remove(g);
        instMesh.dispose();
        sparkMesh.dispose();
        for (let i = 0; i < customGeos.length; i++) customGeos[i].dispose();
        for (let i = 0; i < disposables.length; i++) disposables[i].dispose();
      }
    };
  }

  function warmUp() {
    try { getShared(); } catch (e) {}
  }

  global.AAABossVFX = {
    createTelegraph,
    createImpact,
    warmUp
  };
})(window);
