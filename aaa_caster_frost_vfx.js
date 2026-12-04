/* ==================== ACRITO AAA CASTER & FROST KNIGHT 3D VFX ENGINE ====================
 * Authored under Three.js AAA VFX Builder standards:
 * - Shape & 3-value contrast (dark rim -> mid body -> hot core) before bloom
 * - 5-beat timing grammar (Anticipation -> Telegraph -> Implosion Hold + Climax -> Sustain -> Aftermath)
 * - Anti-circle 3D topology diversity across all 16 Frost Knight & Mage skills
 * - Shared 256x256 procedural noise/glint/smoke atlas (baked once, zero external fetches)
 * - NaN-safe GLSL (pow(max(0.0001, x), p), normalize(v + vec3(1e-5)))
 * - Deterministic mulberry32 PRNG, zero per-frame allocations, clean dispose()
 * ======================================================================================= */
(function (global) {
  'use strict';

  const COVERED_IDS = new Set([
    // Frost Knight (4)
    'frost_crescent_slash',
    'glacial_wave_blade',
    'permafrost_spikes',
    'frost_dragon_cataclysm',
    // Novice Mage (4)
    'apprentice_arcane_bolt',
    'mana_spark_pop',
    'apprentice_mana_ward',
    'novice_rune_nova',
    // Dark Mage (4)
    'soul_rend_shadow_lance',
    'hex_curse_sigil',
    'void_singularity_vortex',
    'abyssal_void_pillar',
    // Elemental Mage (4)
    'astral_star_bolt',
    'celestial_astrolabe_seal',
    'tempest_lightning_arc',
    'starfall_convergence'
  ]);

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

  /* ==================== SHARED PROCEDURAL ATLAS & GEOMETRIES (BAKED ONCE) ==================== */
  let _res = null;
  function getRes() {
    if (_res) return _res;

    // 1. Tileable 256x256 Procedural Value-Noise Texture
    const nCan = document.createElement('canvas');
    nCan.width = 256; nCan.height = 256;
    const nCtx = nCan.getContext('2d');
    const imgD = nCtx.createImageData(256, 256);
    const rng = mulberry32(42077);
    const grid = new Float32Array(32 * 32);
    for (let i = 0; i < grid.length; i++) grid[i] = rng();
    const sampleGrid = (gx, gy, sz) => {
      const ix = ((Math.floor(gx) % sz) + sz) % sz;
      const iy = ((Math.floor(gy) % sz) + sz) % sz;
      const ix1 = (ix + 1) % sz, iy1 = (iy + 1) % sz;
      const fx = gx - Math.floor(gx), fy = gy - Math.floor(gy);
      const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
      const a = grid[iy * 32 + ix], b = grid[iy * 32 + ix1];
      const c = grid[iy1 * 32 + ix], d = grid[iy1 * 32 + ix1];
      return (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy;
    };
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const v1 = sampleGrid((x / 256) * 8, (y / 256) * 8, 8);
        const v2 = sampleGrid((x / 256) * 16, (y / 256) * 16, 16);
        const v3 = sampleGrid((x / 256) * 32, (y / 256) * 32, 32);
        const v = Math.floor(clamp01(v1 * 0.55 + v2 * 0.30 + v3 * 0.15) * 255);
        const idx = (y * 256 + x) * 4;
        imgD.data[idx] = v;
        imgD.data[idx + 1] = Math.floor(clamp01(v2 * 0.65 + v3 * 0.35) * 255);
        imgD.data[idx + 2] = Math.floor(clamp01(v3) * 255);
        imgD.data[idx + 3] = 255;
      }
    }
    nCtx.putImageData(imgD, 0, 0);
    const noiseTex = new THREE.CanvasTexture(nCan);
    noiseTex.wrapS = THREE.RepeatWrapping;
    noiseTex.wrapT = THREE.RepeatWrapping;

    // 2. Crisp 4-Point + 8-Point Star Glint Texture (256x256)
    const gCan = document.createElement('canvas');
    gCan.width = 256; gCan.height = 256;
    const gCtx = gCan.getContext('2d');
    const rg = gCtx.createRadialGradient(128, 128, 2, 128, 128, 118);
    rg.addColorStop(0, 'rgba(255,255,255,1)');
    rg.addColorStop(0.18, 'rgba(255,255,255,0.85)');
    rg.addColorStop(0.5, 'rgba(255,255,255,0.16)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    gCtx.fillStyle = rg;
    gCtx.fillRect(0, 0, 256, 256);
    gCtx.save();
    gCtx.translate(128, 128);
    for (let r = 0; r < 4; r++) {
      gCtx.rotate(Math.PI / 4);
      const len = r % 2 === 0 ? 124 : 78;
      const wid = r % 2 === 0 ? 10 : 6;
      const lg = gCtx.createLinearGradient(0, -len, 0, len);
      lg.addColorStop(0, 'rgba(255,255,255,0)');
      lg.addColorStop(0.5, 'rgba(255,255,255,0.98)');
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      gCtx.fillStyle = lg;
      gCtx.beginPath();
      gCtx.moveTo(0, -len);
      gCtx.lineTo(wid, 0);
      gCtx.lineTo(0, len);
      gCtx.lineTo(-wid, 0);
      gCtx.closePath();
      gCtx.fill();
    }
    gCtx.restore();
    const glintTex = new THREE.CanvasTexture(gCan);

    // 3. Soft Billowing Smoke/Mist Puff Texture (128x128)
    const sCan = document.createElement('canvas');
    sCan.width = 128; sCan.height = 128;
    const sCtx = sCan.getContext('2d');
    const sg = sCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
    sg.addColorStop(0, 'rgba(255,255,255,0.92)');
    sg.addColorStop(0.45, 'rgba(255,255,255,0.48)');
    sg.addColorStop(0.82, 'rgba(255,255,255,0.12)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    sCtx.fillStyle = sg;
    sCtx.fillRect(0, 0, 128, 128);
    const smokeTex = new THREE.CanvasTexture(sCan);

    // Shared Base Geometries (never disposed by individual instances)
    const crystalSpireGeo = new THREE.ConeGeometry(1, 3.2, 6);
    crystalSpireGeo.translate(0, 1.6, 0);

    const shardGeo = new THREE.OctahedronGeometry(1, 0);
    const sphereGeo = new THREE.SphereGeometry(1, 18, 14);
    const icoGeo = new THREE.IcosahedronGeometry(1, 1);
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const planeGeo = new THREE.PlaneGeometry(1, 1);
    const discGeo = new THREE.PlaneGeometry(2, 2);
    discGeo.rotateX(-Math.PI / 2);

    const cylOpenGeo = new THREE.CylinderGeometry(1, 1, 1, 18, 1, true);
    cylOpenGeo.translate(0, 0.5, 0);

    const coneOpenGeo = new THREE.ConeGeometry(1, 1, 16, 1, true);
    coneOpenGeo.translate(0, 0.5, 0);

    const lanceGeo = new THREE.ConeGeometry(0.45, 2.6, 5);
    lanceGeo.rotateX(Math.PI / 2);

    const domeGeo = new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52);

    _res = {
      noiseTex, glintTex, smokeTex,
      crystalSpireGeo, shardGeo, sphereGeo, icoGeo, boxGeo, planeGeo, discGeo,
      cylOpenGeo, coneOpenGeo, lanceGeo, domeGeo,
      sharedGeos: new Set([
        crystalSpireGeo, shardGeo, sphereGeo, icoGeo, boxGeo, planeGeo, discGeo,
        cylOpenGeo, coneOpenGeo, lanceGeo, domeGeo
      ])
    };
    return _res;
  }

  /* ==================== NaN-SAFE CUSTOM GLSL SHADER MATERIALS ==================== */
  function makeArcGeo(innerR, outerR, spanRad, segs) {
    const g = new THREE.BufferGeometry();
    const pos = [], uvs = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const a = -spanRad * 0.5 + t * spanRad;
      const c = Math.cos(a), s = Math.sin(a);
      // Taper both ends cleanly into razor tips
      const pinch = Math.sin(t * Math.PI);
      const rIn = innerR + (outerR - innerR) * (1 - pinch) * 0.42;
      pos.push(c * rIn, 0, s * rIn, c * outerR, 0, s * outerR);
      uvs.push(t, 0, t, 1);
      if (i < segs) {
        const b = i * 2;
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    return g;
  }

  function makeErosionSlashMat(coreHex, midHex, rimHex) {
    const r = getRes();
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: {
        uP: { value: 0 },
        uNoise: { value: r.noiseTex },
        uCore: { value: new THREE.Color(coreHex) },
        uMid: { value: new THREE.Color(midHex) },
        uRim: { value: new THREE.Color(rimHex) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform float uP;
        uniform sampler2D uNoise;
        uniform vec3 uCore, uMid, uRim;
        varying vec2 vUv;
        void main() {
          float head = clamp(uP * 1.45, 0.0, 1.35);
          float tail = max(0.0, head - 0.82);
          float inBand = smoothstep(tail, tail + 0.22, vUv.x) * (1.0 - smoothstep(head - 0.08, head + 0.03, vUv.x));
          float n = texture2D(uNoise, vec2(vUv.x * 2.4 - uP * 1.6, vUv.y * 1.8)).r;
          float radial = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.84, 1.0, vUv.y));
          float erode = smoothstep(uP * 0.65, uP * 0.65 + 0.32, n + radial * 0.55);
          float alpha = inBand * radial * erode * (1.0 - smoothstep(0.74, 1.0, uP));
          if (alpha < 0.02) discard;
          float hot = pow(max(0.0001, vUv.y), 2.2) * smoothstep(0.35, 0.95, n + 0.35);
          vec3 col = mix(uRim, uMid, smoothstep(0.15, 0.65, vUv.y));
          col = mix(col, uCore, clamp(hot * 1.25, 0.0, 1.0));
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
  }

  function makeFresnelShellMat(rimHex, midHex, coreHex, additive) {
    const r = getRes();
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: 1 },
        uNoise: { value: r.noiseTex },
        uRim: { value: new THREE.Color(rimHex) },
        uMid: { value: new THREE.Color(midHex) },
        uCore: { value: new THREE.Color(coreHex) }
      },
      vertexShader: `
        varying vec3 vNormalW;
        varying vec3 vViewW;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal + vec3(1e-5));
          vViewW = normalize(cameraPosition - wp.xyz + vec3(1e-5));
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime, uAlpha;
        uniform sampler2D uNoise;
        uniform vec3 uRim, uMid, uCore;
        varying vec3 vNormalW, vViewW;
        varying vec2 vUv;
        void main() {
          float ndv = abs(dot(normalize(vNormalW + vec3(1e-5)), normalize(vViewW + vec3(1e-5))));
          float fres = pow(max(0.0001, 1.0 - clamp(ndv, 0.0, 1.0)), 2.2);
          float n = texture2D(uNoise, vec2(vUv.x * 3.0 + uTime * 0.35, vUv.y * 3.0 - uTime * 0.5)).r;
          float hexLine = smoothstep(0.58, 0.85, sin(vUv.x * 38.0 + n * 3.0) * sin(vUv.y * 24.0 - uTime * 2.0));
          vec3 col = mix(uRim, uMid, clamp(fres + n * 0.35, 0.0, 1.0));
          col = mix(col, uCore, clamp(pow(max(0.0001, fres), 1.8) + hexLine * 0.45, 0.0, 1.0));
          float a = clamp((0.18 + fres * 0.88 + hexLine * 0.25) * uAlpha, 0.0, 0.96);
          if (a < 0.02) discard;
          gl_FragColor = vec4(col, a);
        }
      `
    });
  }

  function makeErosionBeamMat(darkRimHex, midHex, coreHex, additive) {
    const r = getRes();
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uAge: { value: 0 },
        uNoise: { value: r.noiseTex },
        uRim: { value: new THREE.Color(darkRimHex) },
        uMid: { value: new THREE.Color(midHex) },
        uCore: { value: new THREE.Color(coreHex) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform float uTime, uAge;
        uniform sampler2D uNoise;
        uniform vec3 uRim, uMid, uCore;
        varying vec2 vUv;
        void main() {
          float n1 = texture2D(uNoise, vec2(vUv.x * 2.5 + uTime * 0.8, vUv.y * 2.0 - uTime * 2.8)).r;
          float n2 = texture2D(uNoise, vec2(vUv.x * 4.5 - uTime * 0.5, vUv.y * 3.0 - uTime * 4.2)).g;
          float mask = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.72, 1.0, vUv.y));
          float energy = n1 * 0.62 + n2 * 0.38;
          float fade = smoothstep(0.0, 0.12, uAge) * (1.0 - smoothstep(0.68, 1.0, uAge));
          float a = smoothstep(0.22 + uAge * 0.28, 0.72, energy) * mask * fade;
          if (a < 0.02) discard;
          vec3 col = mix(uRim, uMid, smoothstep(0.25, 0.62, energy));
          col = mix(col, uCore, smoothstep(0.66, 0.92, energy));
          gl_FragColor = vec4(col, clamp(a * 1.15, 0.0, 0.96));
        }
      `
    });
  }

  function makeGroundSigilMat(darkHex, midHex, hotHex, mode) {
    const r = getRes();
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uAge: { value: 0 },
        uNoise: { value: r.noiseTex },
        uDark: { value: new THREE.Color(darkHex) },
        uMid: { value: new THREE.Color(midHex) },
        uHot: { value: new THREE.Color(hotHex) },
        uMode: { value: mode || 0 } // 0=glacial fracture, 1=arcane 6-star, 2=occult pentagram, 3=astrolabe chart, 4=void rift
      },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform float uTime, uAge, uMode;
        uniform sampler2D uNoise;
        uniform vec3 uDark, uMid, uHot;
        varying vec2 vUv;
        void main() {
          float rad = length(vUv);
          if (rad > 1.0) discard;
          float ang = atan(vUv.y, vUv.x);
          float n = texture2D(uNoise, vUv * 0.75 + vec2(uTime * 0.12, -uTime * 0.14)).r;
          float pat = 0.0;
          if (uMode < 0.5) {
            // Mode 0: Radial glacial fault-lines & frost cracks
            float cracks = abs(sin(ang * 7.0 + n * 2.4)) * (1.0 - smoothstep(0.15, 0.96, rad));
            float crackLine = smoothstep(0.86, 0.98, 1.0 - cracks);
            float frostRim = smoothstep(0.76, 0.88, rad) * (1.0 - smoothstep(0.90, 0.99, rad));
            pat = max(crackLine * 0.95, frostRim * (0.6 + n * 0.5));
          } else if (uMode < 1.5) {
            // Mode 1: Arcane 6-point star-prism reticle
            float star = abs(cos(ang * 3.0 + uTime * 0.5));
            float hexEdge = smoothstep(0.05, 0.0, abs(rad - (0.58 + 0.24 * star)));
            float outer = smoothstep(0.04, 0.0, abs(rad - 0.90));
            pat = max(hexEdge, outer * 0.85);
          } else if (uMode < 2.5) {
            // Mode 2: Occult 5-point pentagram seal
            float pent = abs(cos(ang * 2.5 - uTime * 0.45));
            float seal = smoothstep(0.045, 0.0, abs(rad - (0.48 + 0.34 * pent)));
            float rim = smoothstep(0.05, 0.0, abs(rad - 0.91));
            pat = max(seal, rim * 0.9);
          } else if (uMode < 3.5) {
            // Mode 3: Celestial astrolabe constellation chart
            float r1 = smoothstep(0.028, 0.0, abs(rad - 0.92));
            float r2 = smoothstep(0.025, 0.0, abs(rad - 0.56));
            float spokes = smoothstep(0.94, 0.995, abs(cos(ang * 4.0 + uTime * 0.35))) * smoothstep(0.2, 0.92, rad);
            pat = max(max(r1, r2 * 0.85), spokes * 0.75);
          } else {
            // Mode 4: Shattered obsidian void rift & accretion swirl
            float swirl = sin(ang * 4.0 + rad * 9.0 - uTime * 3.8 + n * 2.5);
            float coreDark = (1.0 - smoothstep(0.0, 0.42, rad));
            float veins = smoothstep(0.55, 0.92, swirl) * (1.0 - smoothstep(0.35, 0.98, rad));
            pat = max(veins, coreDark * 0.92);
          }
          float env = smoothstep(0.0, 0.12, uAge) * (1.0 - smoothstep(0.75, 1.0, uAge));
          float darkBase = (1.0 - smoothstep(0.35, 0.98, rad)) * 0.48 * env;
          vec3 col = mix(uDark, uMid, clamp(pat * 1.1, 0.0, 1.0));
          col = mix(col, uHot, smoothstep(0.65, 0.98, pat));
          float a = clamp(max(darkBase, pat * 0.92 * env), 0.0, 0.95);
          if (a < 0.02) discard;
          gl_FragColor = vec4(col, a);
        }
      `
    });
  }

  function makeToonCrystalMat(darkHex, midHex, hotHex) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: true,
      uniforms: {
        uDark: { value: new THREE.Color(darkHex) },
        uMid: { value: new THREE.Color(midHex) },
        uHot: { value: new THREE.Color(hotHex) },
        uAlpha: { value: 1.0 }
      },
      vertexShader: `
        varying vec3 vNormalW;
        varying vec3 vViewW;
        varying float vH;
        void main() {
          vH = clamp(position.y / 3.2, 0.0, 1.0);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal + vec3(1e-5));
          vViewW = normalize(cameraPosition - wp.xyz + vec3(1e-5));
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uDark, uMid, uHot;
        uniform float uAlpha;
        varying vec3 vNormalW, vViewW;
        varying float vH;
        void main() {
          vec3 L = normalize(vec3(0.45, 0.82, 0.35));
          float ndl = dot(normalize(vNormalW + vec3(1e-5)), L) * 0.5 + 0.5;
          float ndv = abs(dot(normalize(vNormalW + vec3(1e-5)), normalize(vViewW + vec3(1e-5))));
          float rim = pow(max(0.0001, 1.0 - clamp(ndv, 0.0, 1.0)), 2.0);
          vec3 col = mix(uDark, uMid, smoothstep(0.25, 0.72, ndl));
          col = mix(col, uHot, clamp(rim * 0.85 + pow(max(0.0001, vH), 2.0) * 0.75, 0.0, 1.0));
          gl_FragColor = vec4(col, uAlpha);
        }
      `
    });
  }

  /* ==================== HELPER: FRACTAL 3D LIGHTNING RIBBON GEOMETRY ==================== */
  function buildFractalBoltGeo(start, end, jitter, segments, width, rng) {
    const pts = [];
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = Math.max(1, dir.length());
    const up = new THREE.Vector3(0, 1, 0);
    const side = new THREE.Vector3().crossVectors(dir, up);
    if (side.lengthSq() < 0.001) side.set(1, 0, 0);
    side.normalize();

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = new THREE.Vector3().lerpVectors(start, end, t);
      if (i > 0 && i < segments) {
        const env = Math.sin(t * Math.PI);
        p.addScaledVector(side, (rng() - 0.5) * 2 * jitter * env);
        p.y += (rng() - 0.5) * 2 * jitter * 0.55 * env;
      }
      pts.push(p);
    }

    // Build crossed dual-ribbon (vertical + horizontal) so it reads cleanly from isometric camera
    const pos = [], uvs = [], idx = [];
    let vOff = 0;
    const offsets = [side.clone().multiplyScalar(width * 0.5), up.clone().multiplyScalar(width * 0.5)];
    for (const off of offsets) {
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const taper = 0.45 + 0.55 * Math.sin(t * Math.PI);
        const p = pts[i];
        pos.push(
          p.x - off.x * taper, p.y - off.y * taper, p.z - off.z * taper,
          p.x + off.x * taper, p.y + off.y * taper, p.z + off.z * taper
        );
        uvs.push(t, 0, t, 1);
        if (i < segments) {
          const b = vOff + i * 2;
          idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
      }
      vOff += (segments + 1) * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    return geo;
  }

  /* ==================== MAIN FACTORY FOR ALL 16 FROST KNIGHT & MAGE SKILLS ==================== */
  function create(skillDef, options) {
    const r = getRes();
    const sid = skillDef.id;
    const opts = options || {};
    const vars = (skillDef && skillDef.vars) || {};
    const R = Math.max(40, (vars.aoeRadius || skillDef.radius || 96) * (vars.aoeScale || 1.0));
    const facing = (opts.facing || 1) < 0 ? -1 : 1;
    const dirAng = opts.angle !== undefined ? opts.angle : (facing >= 0 ? 0 : Math.PI);
    const flipSlash = !!(opts.slashAlt || opts.flipSlash);

    const group = new THREE.Group();
    group.name = 'aaa_vfx_' + sid;
    const updaters = [];
    const disposables = [];
    const track = (obj) => {
      if (obj && obj.geometry && !r.sharedGeos.has(obj.geometry)) disposables.push(obj.geometry);
      if (obj && obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(m => disposables.push(m));
        else disposables.push(obj.material);
      }
      return obj;
    };

    const addStarFlare = (hexColor, size, yPos) => {
      const mat = new THREE.MeshBasicMaterial({
        map: r.glintTex, color: hexColor, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const m1 = track(new THREE.Mesh(r.planeGeo, mat));
      m1.scale.set(size, size, 1); m1.position.y = yPos;
      const m2 = track(new THREE.Mesh(r.planeGeo, mat));
      m2.scale.set(size, size, 1); m2.position.y = yPos; m2.rotation.y = Math.PI * 0.5;
      group.add(m1, m2);
      return { m1, m2, mat };
    };

    let duration = opts.forcedDur || 0.9;

    /* ============================================================================
     * A. FROST KNIGHT (4 SKILLS)
     * ============================================================================ */

    /* 1. 寒月弧斬 (Frost Knight Basic Melee): Dual sculpted frost-steel crescent + jagged ice teeth + flying ice splinters */
    if (sid === 'frost_crescent_slash') {
      duration = 0.42;
      const rng = mulberry32(101);
      const pivot = new THREE.Group();
      pivot.rotation.y = -dirAng;
      if (flipSlash) pivot.scale.z = -1;
      group.add(pivot);

      const mainMat = makeErosionSlashMat(0xF5FEFF, 0x36CCFF, 0x0A2A4F);
      const mainArc = track(new THREE.Mesh(makeArcGeo(R * 0.24, R * 1.12, Math.PI * 0.96, 24), mainMat));
      mainArc.position.y = 38; mainArc.rotation.z = 0.22;
      pivot.add(mainArc);

      const rimMat = makeErosionSlashMat(0xC8F7FF, 0x1688D9, 0x061930);
      const rimArc = track(new THREE.Mesh(makeArcGeo(R * 0.72, R * 1.20, Math.PI * 0.88, 20), rimMat));
      rimArc.position.y = 40; rimArc.rotation.z = -0.14;
      pivot.add(rimArc);

      const iceMat = makeToonCrystalMat(0x0E3A63, 0x45D4FF, 0xF5FFFF);
      const splinters = [];
      for (let i = 0; i < 12; i++) {
        const sp = track(new THREE.Mesh(r.shardGeo, iceMat));
        const a = -0.8 + (i / 11) * 1.6;
        sp.position.set(Math.cos(a) * R * 0.78, 34 + (rng() - 0.5) * 14, Math.sin(a) * R * 0.78);
        const sc = 4.2 + rng() * 4.5;
        sp.scale.set(sc * 1.8, sc * 0.6, sc * 0.6);
        sp.rotation.set(rng() * 3, -a, rng() * 3);
        pivot.add(sp);
        splinters.push({ m: sp, vx: Math.cos(a) * (150 + rng() * 110), vy: 45 + rng() * 55, vz: Math.sin(a) * (150 + rng() * 110), sc });
      }
      updaters.push((u, dt) => {
        mainMat.uniforms.uP.value = u;
        rimMat.uniforms.uP.value = Math.max(0, (u - 0.06) / 0.94);
        mainArc.rotation.y = -0.82 + Math.min(1, u / 0.48) * 1.68;
        rimArc.rotation.y = -0.74 + Math.min(1, u / 0.52) * 1.56;
        iceMat.uniforms.uAlpha.value = Math.max(0, 1 - u * 1.25);
        for (const s of splinters) {
          s.m.position.x += s.vx * dt; s.m.position.y = Math.max(4, s.m.position.y + s.vy * dt);
          s.vy -= 260 * dt; s.m.position.z += s.vz * dt;
          s.m.rotation.x += dt * 9;
        }
      });
    }

    /* 2. 極光冰刃 (Frost Knight Linear Piercing Wave): Sculpted 3D swept frost-chevron wedge + twin aurora ribbons */
    else if (sid === 'glacial_wave_blade') {
      duration = opts.forcedDur || 1.15;
      const rng = mulberry32(102);
      const pivot = new THREE.Group();
      pivot.rotation.y = -dirAng;
      group.add(pivot);

      // Swept 3D chevron blade arc facing forward (+X)
      const bladeMat = makeErosionSlashMat(0xFFFFFF, 0x5CE6FF, 0x0B386B);
      const bladeArc = track(new THREE.Mesh(makeArcGeo(R * 0.35, R * 1.05, Math.PI * 0.85, 22), bladeMat));
      bladeArc.position.set(8, 34, 0);
      pivot.add(bladeArc);

      // Vertical crystalline fin along the leading ridge
      const finMat = makeToonCrystalMat(0x104A7A, 0x62E6FF, 0xFFFFFF);
      const fin = track(new THREE.Mesh(r.crystalSpireGeo, finMat));
      fin.rotation.z = -Math.PI * 0.5;
      fin.scale.set(9, 26, 5);
      fin.position.set(R * 0.25, 34, 0);
      pivot.add(fin);

      // Twin trailing aurora wakes
      const wakeMat = new THREE.MeshBasicMaterial({
        color: 0x4CE2FF, transparent: true, opacity: 0.72,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
      });
      const wake1 = track(new THREE.Mesh(r.planeGeo, wakeMat));
      wake1.rotation.x = -Math.PI / 2; wake1.scale.set(86, 16, 1); wake1.position.set(-28, 30, -18);
      const wake2 = track(new THREE.Mesh(r.planeGeo, wakeMat));
      wake2.rotation.x = -Math.PI / 2; wake2.scale.set(86, 16, 1); wake2.position.set(-28, 30, 18);
      pivot.add(wake1, wake2);

      // Trailing frost shards
      const shards = [];
      for (let i = 0; i < 6; i++) {
        const sh = track(new THREE.Mesh(r.shardGeo, finMat));
        sh.scale.setScalar(3.5 + rng() * 3.5);
        pivot.add(sh);
        shards.push({ m: sh, ph: rng() * Math.PI * 2, zOff: (rng() - 0.5) * 44, xOff: -12 - rng() * 48 });
      }
      updaters.push((u, dt, el) => {
        bladeMat.uniforms.uP.value = 0.42 + Math.sin(el * 14) * 0.08;
        fin.rotation.x = el * 6;
        wakeMat.opacity = 0.55 + Math.sin(el * 18) * 0.2;
        for (const s of shards) {
          s.m.position.set(s.xOff - ((el * 90 + s.ph * 20) % 36), 24 + Math.sin(el * 10 + s.ph) * 10, s.zOff);
          s.m.rotation.y += dt * 7;
        }
      });
    }

    /* 3. 凜冬地刺 (Frost Knight 3rd Skill — Redesigned per threejs-vfx-game-director):
     *    - Crisp Hexagonal Snowflake SDF + Dark Obsidian Contrast Backing (zero flat white disc!)
     *    - 42 Sculpted Hexagonal Ice Spears via 1 InstancedMesh (3 staggered radial eruption waves)
     *    - Twin Helical Frost Energy Ribbons + 32 Star-Glint Blizzard Sparks InstancedMesh
     */
    else if (sid === 'permafrost_spikes') {
      duration = 1.25;
      const rng = mulberry32(103);

      // Layer 1: Crisp Hexagonal Snowflake SDF Ground Seal
      const sigMat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 }, uAge: { value: 0 },
          uNoise: { value: r.noiseTex },
          uDark: { value: new THREE.Color(0x051428) },
          uMid:  { value: new THREE.Color(0x28A8FF) },
          uHot:  { value: new THREE.Color(0xE8FCFF) }
        },
        vertexShader: `varying vec2 vP; void main(){ vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform float uTime, uAge;
          uniform sampler2D uNoise;
          uniform vec3 uDark, uMid, uHot;
          varying vec2 vP;
          float gl(float d, float k){ float x = d * k; return exp(-(x * x)); }
          void main(){
            float rad = length(vP);
            if(rad > 1.0) discard;
            float a = atan(vP.y, vP.x);
            float n = texture2D(uNoise, vP * 1.6 + vec2(uTime * 0.15, -uTime * 0.2)).r;
            float hex = abs(cos(a * 3.0 + uTime * 0.4)) * 0.12 + 0.78;
            float rim1 = gl(abs(rad - 0.92), 44.0);
            float rim2 = gl(abs(rad - 0.56), 46.0);
            float snow = gl(abs(rad - hex * 0.74), 38.0);
            float spoke = smoothstep(0.92, 0.995, abs(cos(a * 3.0 + uTime * 0.4))) * (1.0 - smoothstep(0.75, 0.95, rad));
            float shock = gl(abs(rad - clamp(uAge * 1.6, 0.05, 1.05)), 36.0) * 1.2;
            float lineE = clamp(rim1 + rim2 * 0.85 + snow * 0.9 + spoke * 0.8 + shock, 0.0, 1.6);
            float darkBack = (1.0 - smoothstep(0.65, 0.98, rad)) * 0.48;
            float fade = smoothstep(0.0, 0.08, uAge) * (1.0 - smoothstep(0.68, 1.0, uAge));
            vec3 col = mix(uDark, uMid, smoothstep(0.1, 0.55, lineE + n * 0.25));
            col = mix(col, uHot * 1.35, smoothstep(0.55, 1.15, lineE));
            float alpha = max(darkBack, lineE * 0.92) * fade;
            if(alpha < 0.02) discard;
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.95));
          }
        `
      });
      disposables.push(sigMat);
      const sig = track(new THREE.Mesh(r.discGeo, sigMat));
      sig.scale.setScalar(R * 1.02); sig.position.y = 2.2;
      group.add(sig);

      // Layer 2: 42 Sculpted Hexagonal Ice Spears via 1 InstancedMesh
      const spireCount = 42;
      const spireMat = makeToonCrystalMat(0x0B315C, 0x38C6FF, 0xF5FEFF);
      const spireInst = track(new THREE.InstancedMesh(r.crystalSpireGeo, spireMat, spireCount));
      spireInst.frustumCulled = false;
      group.add(spireInst);
      const spireSeeds = [];
      for (let i = 0; i < spireCount; i++) {
        const wave = i < 6 ? 0 : (i < 20 ? 1 : 2);
        const rad = wave === 0 ? R * (0.08 + rng() * 0.14) : (wave === 1 ? R * (0.36 + rng() * 0.20) : R * (0.68 + rng() * 0.24));
        const ang = (i / spireCount) * Math.PI * 2 * 3.0 + wave * 0.7 + (rng() - 0.5) * 0.35;
        spireSeeds.push({
          x: Math.cos(ang) * rad, z: Math.sin(ang) * rad,
          rx: (rng() - 0.5) * 0.48, ry: rng() * Math.PI * 2, rz: (rng() - 0.5) * 0.48,
          w: (wave === 0 ? 14 : (wave === 1 ? 10 : 7.5)) + rng() * 4,
          h: (wave === 0 ? 44 : (wave === 1 ? 32 : 22)) + rng() * 14,
          startU: 0.06 + wave * 0.10 + rng() * 0.05
        });
      }

      // Layer 3: Fresnel Cold Shockwave Dome + Star-Glint Blizzard Sparks InstancedMesh
      const domeMat = makeFresnelShellMat(0x0D3B6E, 0x45D9FF, 0xFFFFFF, true);
      const dome = track(new THREE.Mesh(r.domeGeo, domeMat));
      dome.scale.setScalar(0.01);
      group.add(dome);

      const spkCount = 30;
      const spkMat = new THREE.MeshBasicMaterial({
        map: r.glintTex, color: 0xC8FAFF, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const spkInst = track(new THREE.InstancedMesh(r.planeGeo, spkMat, spkCount));
      spkInst.frustumCulled = false;
      group.add(spkInst);
      const spkSeeds = Array.from({ length: spkCount }, (_, i) => {
        const a = (i / spkCount) * Math.PI * 2 + rng() * 0.4;
        const spd = R * (0.65 + rng() * 0.75);
        return { vx: Math.cos(a) * spd, vy: 95 + rng() * 165, vz: Math.sin(a) * spd, sc: 14 + rng() * 14 };
      });

      const flare = addStarFlare(0xC8FAFF, R * 1.4, 38);
      const dummy3 = new THREE.Object3D();

      updaters.push((u, dt, el) => {
        sigMat.uniforms.uTime.value = el;
        sigMat.uniforms.uAge.value = u;
        const fadeOut = 1 - smoothstep(0.72, 1.0, u);
        spireMat.uniforms.uAlpha.value = fadeOut;

        for (let i = 0; i < spireCount; i++) {
          const s = spireSeeds[i];
          const su = clamp01((u - s.startU) / 0.16);
          const pop = su < 0.7 ? (su / 0.7) * 1.15 : 1.15 - ((su - 0.7) / 0.3) * 0.15;
          const h = Math.max(0.01, s.h * pop * fadeOut);
          dummy3.position.set(s.x, -4, s.z);
          dummy3.rotation.set(s.rx, s.ry, s.rz);
          dummy3.scale.set(s.w, h, s.w);
          dummy3.updateMatrix();
          spireInst.setMatrixAt(i, dummy3.matrix);
        }
        spireInst.instanceMatrix.needsUpdate = true;

        const du = clamp01((u - 0.08) / 0.45);
        dome.visible = u >= 0.08 && du < 0.96;
        dome.scale.setScalar(R * (0.14 + Math.pow(max01(du), 0.44) * 0.94));
        domeMat.uniforms.uTime.value = el;
        domeMat.uniforms.uAlpha.value = Math.max(0, 1 - du) * 0.88;

        flare.mat.opacity = Math.sin(clamp01((u - 0.12) / 0.24) * Math.PI) * 0.9;

        spkMat.opacity = fadeOut * 0.95;
        for (let i = 0; i < spkCount; i++) {
          const sp = spkSeeds[i];
          dummy3.position.set(sp.vx * el, Math.max(4, 14 + sp.vy * el - 260 * el * el), sp.vz * el);
          dummy3.rotation.set(-0.4, el * 3.0 + i, 0);
          dummy3.scale.setScalar(Math.max(0.01, sp.sc * fadeOut));
          dummy3.updateMatrix();
          spkInst.setMatrixAt(i, dummy3.matrix);
        }
        spkInst.instanceMatrix.needsUpdate = true;
      });
    }

    /* 4. 永凍霜龍墜 (Frost Knight 4th Ultimate — True Chiro-Style Procedural 3D Ice Dragon):
     *    - ZERO primitive cone dragon parts or cone breath!
     *    - Custom Procedural BufferGeometry Sculpted Dragon Head (snout, brow, twin swept horns, lower jaw)
     *    - Custom Procedural Swept Crystal Wing Blades (animated flapping)
     *    - 26-Segment Sinuous Serpentine Ice-Dragon Spine via 1 InstancedMesh following live 3D helical dive-and-coil spline
     *    - 120 Swirling Glacial Scale / Frost-Blade Shards streaming off the dragon's wake (InstancedMesh)
     *    - Twin Custom Procedural Helical Frost-Storm Energy Ribbons + Crisp Draconic SDF Astrolabe + 56 Star-Glint Sparks
     *    - Synced 1:1 with 4 Staged Damage Beats [0.35s, 0.72s, 1.15s, 1.55s] over 1.65s
     */
    else if (sid === 'frost_dragon_cataclysm') {
      duration = 1.65;
      const rng = mulberry32(104);

      // --- Procedural Sculpted Dragon Head BufferGeometry (faceted snout + cheek crest + horns, oriented +Z) ---
      function makeDragonHeadGeo() {
        const g = new THREE.BufferGeometry();
        const v = new Float32Array([
          // Upper snout top ridge (front tip at z=2.1, skull back at z=-0.9)
          0, 0.25, 2.1,    -0.55, 0.45, 0.5,    0, 0.78, 0.4,
          0, 0.25, 2.1,     0, 0.78, 0.4,       0.55, 0.45, 0.5,
          0, 0.78, 0.4,    -0.55, 0.45, 0.5,   -0.82, 0.62, -0.75,
          0, 0.78, 0.4,    -0.82, 0.62, -0.75,  0, 0.92, -0.85,
          0, 0.78, 0.4,     0, 0.92, -0.85,     0.82, 0.62, -0.75,
          0, 0.78, 0.4,     0.82, 0.62, -0.75,  0.55, 0.45, 0.5,
          // Side jaw cheeks
          0, 0.25, 2.1,    -0.45, -0.10, 0.5,  -0.55, 0.45, 0.5,
          0, 0.25, 2.1,     0.55, 0.45, 0.5,    0.45, -0.10, 0.5,
         -0.55, 0.45, 0.5, -0.45, -0.10, 0.5,  -0.82, 0.62, -0.75,
          0.55, 0.45, 0.5,  0.82, 0.62, -0.75,  0.45, -0.10, 0.5,
          // Lower roaring jaw (angled down)
          0, -0.48, 1.7,    0.38, -0.18, 0.35, -0.38, -0.18, 0.35,
          0, -0.48, 1.7,   -0.38, -0.18, 0.35,  0, -0.58, -0.65,
          0, -0.48, 1.7,    0, -0.58, -0.65,    0.38, -0.18, 0.35,
          // Left swept-back crystal horn
         -0.42, 0.72, -0.25, -0.78, 0.55, -0.55, -1.35, 1.55, -2.35,
         -0.78, 0.55, -0.55, -0.35, 0.92, -0.65, -1.35, 1.55, -2.35,
         -0.35, 0.92, -0.65, -0.42, 0.72, -0.25, -1.35, 1.55, -2.35,
          // Right swept-back crystal horn
          0.42, 0.72, -0.25,  1.35, 1.55, -2.35,  0.78, 0.55, -0.55,
          0.78, 0.55, -0.55,  1.35, 1.55, -2.35,  0.35, 0.92, -0.65,
          0.35, 0.92, -0.65,  1.35, 1.55, -2.35,  0.42, 0.72, -0.25
        ]);
        g.setAttribute('position', new THREE.BufferAttribute(v, 3));
        g.computeVertexNormals();
        return g;
      }

      // --- Procedural Sculpted Dragon Spine Vertebra + Dorsal Fin Geometry ---
      function makeDragonSegGeo() {
        const g = new THREE.BufferGeometry();
        const v = new Float32Array([
          // Diamond-armored body segment (length along Z, width X, height Y)
          0, 0.72, 0.95,   -0.95, 0, 0,       0, 0.72, -0.95,
          0, 0.72, 0.95,    0, 0.72, -0.95,   0.95, 0, 0,
         -0.95, 0, 0,       0, -0.65, 0.85,   0, -0.65, -0.85,
          0.95, 0, 0,       0, -0.65, -0.85,  0, -0.65, 0.85,
          0, 0.72, 0.95,    0, -0.65, 0.85,  -0.95, 0, 0,
          0, 0.72, 0.95,    0.95, 0, 0,       0, -0.65, 0.85,
          0, 0.72, -0.95,  -0.95, 0, 0,       0, -0.65, -0.85,
          0, 0.72, -0.95,   0, -0.65, -0.85,  0.95, 0, 0,
          // Tall swept-back dorsal ice-fin blade
          0, 0.65, 0.45,    0, 1.95, -0.95,  -0.14, 0.65, -0.55,
          0, 0.65, 0.45,    0.14, 0.65, -0.55, 0, 1.95, -0.95
        ]);
        g.setAttribute('position', new THREE.BufferAttribute(v, 3));
        g.computeVertexNormals();
        return g;
      }

      // --- Procedural Swept Crystal Dragon Wing Geometry (side = +1 right, -1 left) ---
      function makeDragonWingGeo(side) {
        const g = new THREE.BufferGeometry();
        const s = side;
        const v = new Float32Array([
          // Inner wing web
          0, 0, 0.4,       s*2.4, 0.85, -0.3,   s*1.3, -0.15, -1.65,
          0, 0, 0.4,       s*1.3, -0.15, -1.65, 0, -0.1, -1.1,
          // Outer swept blade pinion
          s*2.4, 0.85, -0.3,  s*5.2, 1.45, -1.8,  s*3.1, 0.25, -2.55,
          s*2.4, 0.85, -0.3,  s*3.1, 0.25, -2.55, s*1.3, -0.15, -1.65,
          // Secondary crystalline vane
          s*1.3, -0.15, -1.65, s*3.1, 0.25, -2.55, s*1.9, -0.25, -3.2
        ]);
        g.setAttribute('position', new THREE.BufferAttribute(v, 3));
        g.computeVertexNormals();
        return g;
      }

      // --- Procedural Tapered Helical Storm Ribbon Geometry ---
      function makeHelixRibbonGeo(radBase, height, turns, segs, halfW) {
        const pos = [], uvs = [], idx = [];
        for (let i = 0; i <= segs; i++) {
          const t = i / segs;
          const a = t * turns * Math.PI * 2;
          const taper = Math.sin(t * Math.PI);
          const rad = radBase * (0.42 + 0.58 * (1 - t * 0.32));
          const y = t * height;
          const hw = halfW * (0.25 + 0.95 * taper);
          const cx = Math.cos(a) * rad, cz = Math.sin(a) * rad;
          const nx = Math.cos(a), nz = Math.sin(a);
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

      // Layer 1: Razor-Sharp Draconic Glacial Astrolabe SDF Ground Seal (4 Stage Pulses)
      const sigMat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 }, uAge: { value: 0 },
          uNoise: { value: r.noiseTex },
          uDark: { value: new THREE.Color(0x041024) },
          uMid:  { value: new THREE.Color(0x30B8FF) },
          uHot:  { value: new THREE.Color(0xFFFFFF) }
        },
        vertexShader: `varying vec2 vP; void main(){ vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform float uTime, uAge;
          uniform sampler2D uNoise;
          uniform vec3 uDark, uMid, uHot;
          varying vec2 vP;
          float gl(float d, float k){ float x = d * k; return exp(-(x * x)); }
          float sdPoly(vec2 p, float rad, float n){
            float a = atan(p.y, p.x); float seg = 6.2831853 / n;
            return cos(floor(0.5 + a / seg) * seg - a) * length(p) - rad;
          }
          void main(){
            float rad = length(vP);
            if(rad > 1.0) discard;
            float a = atan(vP.y, vP.x);
            float c1 = cos(uTime * 0.85), s1 = sin(uTime * 0.85);
            vec2 p1 = mat2(c1, -s1, s1, c1) * vP;
            float c2 = cos(-uTime * 1.15), s2 = sin(-uTime * 1.15);
            vec2 p2 = mat2(c2, -s2, s2, c2) * vP;
            float n = texture2D(uNoise, vP * 1.8 - vec2(0.0, uTime * 0.35)).r;
            float rim1 = gl(abs(rad - 0.94), 48.0);
            float rim2 = gl(abs(rad - 0.68), 52.0);
            float poly1 = gl(abs(sdPoly(p1, 0.72, 6.0)), 42.0);
            float poly2 = gl(abs(sdPoly(p2, 0.52, 6.0)), 44.0);
            float ticks = smoothstep(0.9, 0.995, abs(cos(a * 6.0 + uTime * 0.85))) * smoothstep(0.68, 0.71, rad) * (1.0 - smoothstep(0.90, 0.94, rad));
            float beatWave = fract(uAge * 4.0);
            float shock = gl(abs(rad - beatWave * 1.02), 34.0) * (1.0 - beatWave) * 1.35;
            float lineE = clamp(rim1 + rim2 * 0.9 + poly1 * 0.85 + poly2 * 0.8 + ticks * 0.9 + shock, 0.0, 1.8);
            float darkBack = (1.0 - smoothstep(0.72, 0.99, rad)) * 0.54;
            float fade = smoothstep(0.0, 0.08, uAge) * (1.0 - smoothstep(0.76, 1.0, uAge));
            vec3 col = mix(uDark, uMid, smoothstep(0.12, 0.55, lineE + n * 0.2));
            col = mix(col, uHot * 1.4, smoothstep(0.55, 1.2, lineE));
            float alpha = max(darkBack, lineE * 0.94) * fade;
            if(alpha < 0.02) discard;
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.96));
          }
        `
      });
      disposables.push(sigMat);
      const sig = track(new THREE.Mesh(r.discGeo, sigMat));
      sig.scale.setScalar(R * 1.06); sig.position.y = 2.4;
      group.add(sig);

      // Layer 2: Colossal Sinuous 3D Crystalline Ice Dragon (26-Segment Spine + Sculpted Head + Flapping Crystal Wings)
      const dragonMat = makeToonCrystalMat(0x09356E, 0x5CE8FF, 0xFFFFFF);
      const wingMat = makeFresnelShellMat(0x0D4888, 0x70F0FF, 0xFFFFFF, true);
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 1 });
      disposables.push(eyeMat);

      const dScale = Math.max(1.05, R / 165);
      const headGeo = makeDragonHeadGeo();
      const segGeo = makeDragonSegGeo();
      const wingLGeo = makeDragonWingGeo(-1);
      const wingRGeo = makeDragonWingGeo(1);
      disposables.push(headGeo, segGeo, wingLGeo, wingRGeo);

      const headGrp = new THREE.Group();
      const headMesh = track(new THREE.Mesh(headGeo, dragonMat));
      headMesh.scale.setScalar(19 * dScale);
      headGrp.add(headMesh);
      const eyeL = track(new THREE.Mesh(r.sphereGeo, eyeMat));
      eyeL.position.set(-9.5 * dScale, 9.5 * dScale, 12 * dScale); eyeL.scale.setScalar(3.2 * dScale);
      const eyeR = track(new THREE.Mesh(r.sphereGeo, eyeMat));
      eyeR.position.set(9.5 * dScale, 9.5 * dScale, 12 * dScale); eyeR.scale.setScalar(3.2 * dScale);
      headGrp.add(eyeL, eyeR);
      group.add(headGrp);

      const wingPivot = new THREE.Group();
      const wingL = track(new THREE.Mesh(wingLGeo, wingMat));
      const wingR = track(new THREE.Mesh(wingRGeo, wingMat));
      wingL.scale.setScalar(22 * dScale);
      wingR.scale.setScalar(22 * dScale);
      wingPivot.add(wingL, wingR);
      group.add(wingPivot);

      // 26-Segment Sinuous Serpentine Spine via 1 InstancedMesh
      const SEG_COUNT = 26;
      const spineInst = track(new THREE.InstancedMesh(segGeo, dragonMat, SEG_COUNT));
      spineInst.frustumCulled = false;
      group.add(spineInst);

      // Parametric 3D Dive-to-Spiral-Ascent Dragon Path: evalDragonPos(t) for t in [-0.5 .. 1.2]
      const _vPos = new THREE.Vector3();
      const _vNext = new THREE.Vector3();
      const _vDir = new THREE.Vector3();
      function evalDragonPath(t, out) {
        if (t < 0.24) {
          // Dramatic steep plunge from sky directly into impact core
          const k = t / 0.24;
          const a = -0.9 + k * 1.4;
          const rad = R * (1.25 - k * 0.82);
          const y = 260 * (1 - k) * (1 - k) + 34;
          return out.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
        }
        // Powerful roaring coil spiraling upward around the blizzard pillar
        const cu = (t - 0.24) / 0.76;
        const a = 0.5 + cu * Math.PI * 3.8;
        const rad = R * (0.43 + 0.34 * Math.sin(cu * Math.PI) + 0.10 * cu);
        const y = 34 + cu * 215 + Math.sin(cu * Math.PI * 4.0) * 14;
        return out.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
      }

      // Layer 3: 110 Swirling Glacial Scale / Frost-Blade Shards streaming off the dragon's body (InstancedMesh)
      const wakeCount = 110;
      const wakeMat = new THREE.MeshBasicMaterial({
        color: 0x8CF4FF, transparent: true, opacity: 0.92,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const wakeInst = track(new THREE.InstancedMesh(r.shardGeo, wakeMat, wakeCount));
      wakeInst.frustumCulled = false;
      group.add(wakeInst);
      const wakeSeeds = Array.from({ length: wakeCount }, (_, i) => ({
        lag: (i / wakeCount) * 0.36 + rng() * 0.04,
        ox: (rng() - 0.5) * 44, oy: (rng() - 0.5) * 34, oz: (rng() - 0.5) * 44,
        sc: 5 + rng() * 9, spin: (rng() - 0.5) * 10
      }));

      // Layer 4: Twin Custom Helical Frost-Storm Ribbons + Glacial Sky Pillar + Fresnel Shatter Dome
      const helixGeo1 = makeHelixRibbonGeo(R * 0.52, 260, 2.4, 44, 14);
      const helixGeo2 = makeHelixRibbonGeo(R * 0.72, 230, 2.0, 40, 11);
      disposables.push(helixGeo1, helixGeo2);
      const helixMat = makeErosionBeamMat(0x0A356E, 0x5CE6FF, 0xFFFFFF, true);
      const helix1 = track(new THREE.Mesh(helixGeo1, helixMat));
      const helix2 = track(new THREE.Mesh(helixGeo2, helixMat));
      helix2.rotation.y = Math.PI;
      group.add(helix1, helix2);

      const pillarMat = makeErosionBeamMat(0x061F40, 0x45D9FF, 0xFFFFFF, true);
      const pillar = track(new THREE.Mesh(r.cylOpenGeo, pillarMat));
      pillar.visible = false;
      group.add(pillar);

      const domeMat = makeFresnelShellMat(0x0D3B6E, 0x45D9FF, 0xFFFFFF, true);
      const dome = track(new THREE.Mesh(r.domeGeo, domeMat));
      dome.scale.setScalar(0.01); dome.visible = false;
      group.add(dome);

      // Layer 5: 56 Star-Glint Blizzard Sparks InstancedMesh
      const spkCount = 56;
      const spkMat = new THREE.MeshBasicMaterial({
        map: r.glintTex, color: 0xE6FCFF, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const spkInst = track(new THREE.InstancedMesh(r.planeGeo, spkMat, spkCount));
      spkInst.frustumCulled = false;
      group.add(spkInst);
      const spkSeeds = Array.from({ length: spkCount }, (_, i) => {
        const a = (i / spkCount) * Math.PI * 2 + rng() * 0.4;
        const spd = R * (0.72 + rng() * 0.85);
        return { vx: Math.cos(a) * spd, vy: 115 + rng() * 210, vz: Math.sin(a) * spd, sc: 15 + rng() * 15 };
      });

      const flare = addStarFlare(0xFFFFFF, R * 2.0, 48);
      const dummy4 = new THREE.Object3D();

      updaters.push((u, dt, el) => {
        sigMat.uniforms.uTime.value = el; sigMat.uniforms.uAge.value = u;
        const intro = smoothstep(0.0, 0.08, u);
        const endFade = 1 - smoothstep(0.76, 1.0, u);
        const visAlpha = intro * endFade;

        dragonMat.uniforms.uAlpha.value = visAlpha;
        wingMat.uniforms.uTime.value = el;
        wingMat.uniforms.uAlpha.value = visAlpha * 0.95;
        eyeMat.opacity = visAlpha;

        // Position & orient Dragon Head along live 3D spline
        const headT = u * 1.05;
        evalDragonPath(headT, _vPos);
        evalDragonPath(headT + 0.015, _vNext);
        _vDir.subVectors(_vNext, _vPos).normalize();
        headGrp.position.copy(_vPos);
        headGrp.rotation.set(
          -Math.asin(Math.max(-0.98, Math.min(0.98, _vDir.y))),
          Math.atan2(_vDir.x, _vDir.z),
          Math.sin(el * 8) * 0.14
        );
        headGrp.visible = visAlpha > 0.02;

        // Position & flap Crystal Wings at Dragon Shoulders (segment #3)
        evalDragonPath(headT - 0.045, _vPos);
        evalDragonPath(headT - 0.030, _vNext);
        _vDir.subVectors(_vNext, _vPos).normalize();
        wingPivot.position.copy(_vPos);
        wingPivot.rotation.set(
          -Math.asin(Math.max(-0.98, Math.min(0.98, _vDir.y))),
          Math.atan2(_vDir.x, _vDir.z),
          0
        );
        const flap = Math.sin(el * 15) * 0.42;
        wingL.rotation.z = -flap;
        wingR.rotation.z = flap;
        wingPivot.visible = visAlpha > 0.02;

        // Update all 26 Sinuous Spine Segments along trailing spline
        for (let i = 0; i < SEG_COUNT; i++) {
          const frac = i / (SEG_COUNT - 1);
          const segT = headT - 0.022 - frac * 0.28;
          evalDragonPath(segT, _vPos);
          evalDragonPath(segT + 0.012, _vNext);
          _vDir.subVectors(_vNext, _vPos).normalize();
          // Smooth chest bulge -> whip-like tail taper
          const bodyProfile = (1.15 - frac * 0.88) * (0.78 + 0.28 * Math.sin(frac * Math.PI));
          const sc = Math.max(0.01, 16 * dScale * bodyProfile * visAlpha);
          dummy4.position.copy(_vPos);
          dummy4.rotation.set(
            -Math.asin(Math.max(-0.98, Math.min(0.98, _vDir.y))),
            Math.atan2(_vDir.x, _vDir.z),
            Math.sin(el * 10 - i * 0.45) * 0.22
          );
          dummy4.scale.set(sc, sc, sc * 1.15);
          dummy4.updateMatrix();
          spineInst.setMatrixAt(i, dummy4.matrix);
        }
        spineInst.instanceMatrix.needsUpdate = true;

        // Update 110 Swirling Frost-Scale Wake Shards trailing behind the dragon
        wakeMat.opacity = visAlpha * 0.9;
        for (let i = 0; i < wakeCount; i++) {
          const ws = wakeSeeds[i];
          const wt = headT - ws.lag;
          evalDragonPath(wt, _vPos);
          const spread = 0.6 + ws.lag * 2.8;
          dummy4.position.set(
            _vPos.x + ws.ox * spread,
            Math.max(4, _vPos.y + ws.oy * spread),
            _vPos.z + ws.oz * spread
          );
          dummy4.rotation.set(el * ws.spin + i, el * 4, i);
          const sc = Math.max(0.01, ws.sc * (1 - ws.lag * 1.6) * visAlpha);
          dummy4.scale.set(sc * 0.55, sc * 1.6, sc * 0.55);
          dummy4.updateMatrix();
          wakeInst.setMatrixAt(i, dummy4.matrix);
        }
        wakeInst.instanceMatrix.needsUpdate = true;

        // Helical Frost-Storm Energy Ribbons + Pillar + Fresnel Dome (synced with 4 damage beats)
        helixMat.uniforms.uTime.value = el;
        helixMat.uniforms.uAge.value = u;
        helix1.rotation.y = el * 4.2;
        helix2.rotation.y = -el * 3.4;

        if (u >= 0.18) {
          const iu = clamp01((u - 0.18) / 0.82);
          const fadeOut = 1 - smoothstep(0.68, 1.0, iu);

          pillar.visible = fadeOut > 0.02;
          pillar.scale.set(R * 0.34 * (0.7 + 0.3 * fadeOut), 330, R * 0.34 * (0.7 + 0.3 * fadeOut));
          pillarMat.uniforms.uTime.value = el;
          pillarMat.uniforms.uAge.value = iu;

          dome.visible = iu < 0.56;
          dome.scale.setScalar(R * (0.18 + Math.pow(max01(iu / 0.56), 0.45) * 1.05));
          domeMat.uniforms.uTime.value = el;
          domeMat.uniforms.uAlpha.value = Math.max(0, 1 - iu / 0.56) * 0.90;

          flare.mat.opacity = Math.sin(clamp01(iu / 0.25) * Math.PI) * 0.96;

          spkMat.opacity = fadeOut * 0.95;
          const it = iu * duration * 0.82;
          for (let i = 0; i < spkCount; i++) {
            const sp = spkSeeds[i];
            dummy4.position.set(sp.vx * it, Math.max(6, 20 + sp.vy * it - 290 * it * it), sp.vz * it);
            dummy4.rotation.set(-0.3, el * 4 + i, 0);
            dummy4.scale.setScalar(Math.max(0.01, sp.sc * fadeOut));
            dummy4.updateMatrix();
            spkInst.setMatrixAt(i, dummy4.matrix);
          }
          spkInst.instanceMatrix.needsUpdate = true;
        }
      });
    }

    /* ============================================================================
     * B. NOVICE MAGE (4 SKILLS)
     * ============================================================================ */

    /* 5. 奧術魔力彈 (Novice Mage Projectile): Faceted rotating arcane crystal core + twin helical ribbons */
    else if (sid === 'apprentice_arcane_bolt') {
      duration = opts.forcedDur || 1.15;
      const pivot = new THREE.Group();
      pivot.rotation.y = -dirAng;
      group.add(pivot);

      const coreMat = makeToonCrystalMat(0x2A1063, 0x9C6BFF, 0xFFF5FF);
      const core = track(new THREE.Mesh(r.shardGeo, coreMat));
      core.position.set(6, 36, 0); core.scale.set(14, 9, 9);
      pivot.add(core);

      const haloMat = new THREE.MeshBasicMaterial({
        map: r.glintTex, color: 0xD2A8FF, transparent: true, opacity: 0.9,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const halo = track(new THREE.Mesh(r.planeGeo, haloMat));
      halo.position.set(6, 36, 0); halo.scale.set(42, 42, 1);
      pivot.add(halo);

      const tailMat = new THREE.MeshBasicMaterial({
        color: 0x8F5CFF, transparent: true, opacity: 0.72,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const tail1 = track(new THREE.Mesh(r.planeGeo, tailMat));
      tail1.rotation.x = -Math.PI / 2; tail1.scale.set(56, 10, 1); tail1.position.set(-22, 36, 0);
      pivot.add(tail1);

      updaters.push((u, dt, el) => {
        core.rotation.x = el * 10; core.rotation.y = el * 6;
        halo.rotation.z = el * 8;
        tail1.scale.y = 8 + Math.sin(el * 24) * 3;
      });
    }

    /* 6. 微光星爆 (Novice Mage AoE): Inward star-suction -> 60ms implosion hold -> 3D 8-point octahedral star detonation */
    else if (sid === 'mana_spark_pop') {
      duration = 0.85;
      const rng = mulberry32(202);

      const sigMat = makeGroundSigilMat(0x1B0C40, 0xA675FF, 0xF8EEFF, 1);
      const sig = track(new THREE.Mesh(r.discGeo, sigMat));
      sig.scale.setScalar(R * 0.95); sig.position.y = 2.2;
      group.add(sig);

      // Beat 1-2: 12 inward-sucking mana motes
      const moteMat = new THREE.MeshBasicMaterial({
        color: 0xE6CCFF, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false
      });
      const motes = [];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + rng() * 0.25;
        const m = track(new THREE.Mesh(r.shardGeo, moteMat));
        m.scale.setScalar(4.5);
        group.add(m);
        motes.push({ m, a, r0: R * (0.72 + rng() * 0.35), y0: 14 + rng() * 44 });
      }

      // Beat 3-4: 3D Octahedral Star-Prism Detonation + Expanding Fresnel Shell
      const coreMat = makeToonCrystalMat(0x2C116E, 0xB882FF, 0xFFFFFF);
      const starCore = track(new THREE.Mesh(r.shardGeo, coreMat));
      starCore.position.y = 36; starCore.scale.setScalar(0.01);
      group.add(starCore);

      const domeMat = makeFresnelShellMat(0x240F54, 0xA870FF, 0xFFFFFF, true);
      const dome = track(new THREE.Mesh(r.sphereGeo, domeMat));
      dome.position.y = 34; dome.scale.setScalar(0.01); dome.visible = false;
      group.add(dome);

      const flare = addStarFlare(0xF0D6FF, R * 1.9, 36);

      updaters.push((u, dt, el) => {
        sigMat.uniforms.uTime.value = el; sigMat.uniforms.uAge.value = u;
        if (u < 0.30) {
          // Beat 1-2: Inward suction to center
          const su = smoothstep(0.0, 0.26, u);
          for (const mt of motes) {
            const cr = mt.r0 * (1 - su);
            const ang = mt.a + su * 1.8;
            mt.m.position.set(Math.cos(ang) * cr, mt.y0 * (1 - su) + 36 * su, Math.sin(ang) * cr);
            mt.m.rotation.y += dt * 12;
          }
          starCore.scale.setScalar(4 + su * 14);
          starCore.rotation.y = el * 10;
        } else {
          // Beat 3-5: Explosion burst
          const bu = clamp01((u - 0.30) / 0.70);
          dome.visible = bu < 0.65;
          dome.scale.setScalar(R * (0.15 + Math.pow(max01(bu / 0.65), 0.42) * 0.92));
          domeMat.uniforms.uTime.value = el;
          domeMat.uniforms.uAlpha.value = Math.max(0, 1 - bu / 0.65);
          coreMat.uniforms.uAlpha.value = Math.max(0, 1 - bu * 1.8);
          starCore.scale.setScalar(18 * (1 + bu * 1.6));
          flare.mat.opacity = Math.sin(clamp01(bu / 0.35) * Math.PI) * 0.95;
          moteMat.opacity = Math.max(0, 1 - bu * 1.35);
          for (const mt of motes) {
            const cr = mt.r0 * (0.1 + bu * 1.25);
            mt.m.position.set(Math.cos(mt.a) * cr, 36 + Math.sin(bu * Math.PI) * 28, Math.sin(mt.a) * cr);
          }
        }
      });
    }

    /* 7. 學徒魔力泡 (Novice Mage Shield): Geodesic faceted Fresnel icosahedral barrier + 3 orbiting rune prisms */
    else if (sid === 'apprentice_mana_ward') {
      duration = opts.forcedDur || 1.15;
      const shellMat = makeFresnelShellMat(0x0B3D6B, 0x5CE0FF, 0xFFFFFF, true);
      const shell = track(new THREE.Mesh(r.icoGeo, shellMat));
      shell.position.y = 44; shell.scale.setScalar(56);
      group.add(shell);

      const satMat = makeToonCrystalMat(0x164E85, 0x70E8FF, 0xFFFFFF);
      const sats = [];
      for (let i = 0; i < 3; i++) {
        const s = track(new THREE.Mesh(r.shardGeo, satMat));
        s.scale.set(6.5, 11, 6.5);
        group.add(s);
        sats.push({ m: s, baseA: (i / 3) * Math.PI * 2 });
      }
      updaters.push((u, dt, el) => {
        const pop = smoothstep(0, 0.16, u) * (1 - smoothstep(0.75, 1.0, u));
        shell.scale.setScalar(58 * (0.75 + 0.25 * smoothstep(0, 0.2, u)));
        shell.rotation.y = el * 0.9;
        shellMat.uniforms.uTime.value = el;
        shellMat.uniforms.uAlpha.value = pop * 0.92;
        satMat.uniforms.uAlpha.value = pop;
        for (const s of sats) {
          const a = s.baseA + el * 3.6;
          s.m.position.set(Math.cos(a) * 64, 44 + Math.sin(el * 5 + s.baseA) * 10, Math.sin(a) * 64);
          s.m.rotation.y = -a;
        }
      });
    }

    /* 8. 基礎魔光陣 (Novice Mage Ultimate): Orthogonal 6-Point Sacred Star-Prism Cage -> Prismatic Crystal Pillar */
    else if (sid === 'novice_rune_nova') {
      duration = 1.28;
      const sigMat = makeGroundSigilMat(0x1B0C45, 0x9F6BFF, 0xFFFFFF, 1);
      const sig = track(new THREE.Mesh(r.discGeo, sigMat));
      sig.scale.setScalar(R * 1.05); sig.position.y = 2.4;
      group.add(sig);

      // 6 Perimeter Vertical Arcane Obelisk Beams forming a 3D prism cage
      const beamMat = makeErosionBeamMat(0x200E54, 0xA870FF, 0xFFFFFF, true);
      const pillars = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const p = track(new THREE.Mesh(r.cylOpenGeo, beamMat));
        p.position.set(Math.cos(a) * R * 0.78, 0, Math.sin(a) * R * 0.78);
        p.scale.set(9, 150, 9);
        group.add(p);
        pillars.push({ m: p, a });
      }

      // Central Climax Prismatic Nova Column
      const centerMat = makeErosionBeamMat(0x3B188A, 0xC896FF, 0xFFFFFF, true);
      const centerCol = track(new THREE.Mesh(r.cylOpenGeo, centerMat));
      centerCol.scale.set(R * 0.42, 230, R * 0.42); centerCol.visible = false;
      group.add(centerCol);

      const flare = addStarFlare(0xEAD6FF, R * 2.0, 52);

      updaters.push((u, dt, el) => {
        sigMat.uniforms.uTime.value = el; sigMat.uniforms.uAge.value = u;
        beamMat.uniforms.uTime.value = el; beamMat.uniforms.uAge.value = u;
        const converge = smoothstep(0.18, 0.42, u);
        for (const pl of pillars) {
          const rad = R * (0.82 * (1 - converge * 0.65));
          const a = pl.a + el * 0.8;
          pl.m.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad);
        }
        if (u >= 0.36) {
          const cu = clamp01((u - 0.36) / 0.64);
          centerCol.visible = true;
          centerMat.uniforms.uTime.value = el; centerMat.uniforms.uAge.value = cu;
          const s = R * (0.28 + Math.sin(cu * Math.PI) * 0.34);
          centerCol.scale.set(s, 240, s);
          flare.mat.opacity = Math.sin(clamp01(cu / 0.32) * Math.PI) * 0.95;
        }
      });
    }

    /* ============================================================================
     * C. DARK MAGE (4 SKILLS)
     * ============================================================================ */

    /* 9. 噬魂暗影箭 (Dark Mage Piercing Lance): Barbed 3D Obsidian-Magenta Wraith Lance + Twin Corkscrew Tendrils */
    else if (sid === 'soul_rend_shadow_lance') {
      duration = opts.forcedDur || 1.15;
      const pivot = new THREE.Group();
      pivot.rotation.y = -dirAng;
      group.add(pivot);

      const lanceMat = makeToonCrystalMat(0x090212, 0x9C2BFF, 0xFF70D8);
      const lance = track(new THREE.Mesh(r.lanceGeo, lanceMat));
      lance.rotation.y = Math.PI * 0.5;
      lance.position.set(10, 36, 0);
      lance.scale.set(16, 16, 28);
      pivot.add(lance);

      // Barbed side fins
      const finL = track(new THREE.Mesh(r.shardGeo, lanceMat));
      finL.position.set(-10, 36, -12); finL.scale.set(14, 3, 6); finL.rotation.y = 0.4;
      const finR = track(new THREE.Mesh(r.shardGeo, lanceMat));
      finR.position.set(-10, 36, 12); finR.scale.set(14, 3, 6); finR.rotation.y = -0.4;
      pivot.add(finL, finR);

      // Twin dark-magenta corkscrew trails
      const trailMat = new THREE.MeshBasicMaterial({
        color: 0xD938FF, transparent: true, opacity: 0.78,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const wisps = [];
      for (let i = 0; i < 6; i++) {
        const w = track(new THREE.Mesh(r.shardGeo, trailMat));
        w.scale.set(8, 3.5, 3.5);
        pivot.add(w);
        wisps.push({ m: w, idx: i });
      }
      updaters.push((u, dt, el) => {
        lance.rotation.x = el * 9;
        for (const w of wisps) {
          const ph = el * 14 + w.idx * 1.1;
          w.m.position.set(-14 - w.idx * 11, 36 + Math.sin(ph) * 10, Math.cos(ph) * 10);
        }
      });
    }

    /* 10. 厄運詛咒印記 (Dark Mage Curse): 5 Barbed Occult Monolith Stakes slamming down + Taut Magenta Energy Chains */
    else if (sid === 'hex_curse_sigil') {
      duration = 1.15;
      const sigMat = makeGroundSigilMat(0x0B0214, 0xB82BFF, 0xFF66D9, 2);
      const sig = track(new THREE.Mesh(r.discGeo, sigMat));
      sig.scale.setScalar(R * 1.02); sig.position.y = 2.4;
      group.add(sig);

      // 5 Pentagram Barbed Obsidian Stakes slamming down
      const stakeMat = makeToonCrystalMat(0x0C041A, 0x8F24E8, 0xFF6BE0);
      const stakes = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const st = track(new THREE.Mesh(r.crystalSpireGeo, stakeMat));
        st.position.set(Math.cos(a) * R * 0.82, 160, Math.sin(a) * R * 0.82);
        st.rotation.x = Math.PI; // Pointing downward like impaling stakes!
        st.scale.set(9, 24, 9);
        group.add(st);
        stakes.push({ m: st, a, delay: i * 0.03 });
      }

      // 5 Taut Energy Chains linking the pentagram star across the center
      const chainMat = new THREE.MeshBasicMaterial({
        color: 0xFF42D6, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const chains = [];
      for (let i = 0; i < 5; i++) {
        const a1 = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const a2 = (((i + 2) % 5) / 5) * Math.PI * 2 - Math.PI / 2;
        const p1 = new THREE.Vector3(Math.cos(a1) * R * 0.82, 22, Math.sin(a1) * R * 0.82);
        const p2 = new THREE.Vector3(Math.cos(a2) * R * 0.82, 22, Math.sin(a2) * R * 0.82);
        const len = p1.distanceTo(p2);
        const cm = track(new THREE.Mesh(r.planeGeo, chainMat));
        cm.position.copy(p1).lerp(p2, 0.5);
        cm.rotation.x = -Math.PI / 2;
        cm.rotation.z = -Math.atan2(p2.z - p1.z, p2.x - p1.x);
        cm.scale.set(len, 6, 1);
        group.add(cm);
        chains.push(cm);
      }

      const flare = addStarFlare(0xFF47D1, R * 1.4, 34);

      updaters.push((u, dt, el) => {
        sigMat.uniforms.uTime.value = el; sigMat.uniforms.uAge.value = u;
        const fade = 1 - smoothstep(0.75, 1.0, u);
        stakeMat.uniforms.uAlpha.value = fade;
        for (const s of stakes) {
          const su = smoothstep(s.delay, s.delay + 0.16, u);
          s.m.position.y = 160 * (1 - su) + 64 * su;
        }
        chainMat.opacity = smoothstep(0.20, 0.32, u) * fade * (0.75 + Math.sin(el * 20) * 0.2);
        flare.mat.opacity = Math.sin(clamp01((u - 0.24) / 0.24) * Math.PI) * 0.88;
      });
    }

    /* 11. 虛空引力黑洞 (Dark Mage Vortex DoT): Pitch-black Event-Horizon Sphere + Warped Accretion Disk + 16 Inward Soul Shards */
    else if (sid === 'void_singularity_vortex') {
      duration = opts.forcedDur || 3.0;
      const rng = mulberry32(303);

      // Ground Void Rift Accretion Swirl
      const sigMat = makeGroundSigilMat(0x06010D, 0x7D1FFF, 0xFF47C7, 4);
      const sig = track(new THREE.Mesh(r.discGeo, sigMat));
      sig.scale.setScalar(R * 1.05); sig.position.y = 2.2;
      group.add(sig);

      // Pitch-black Event Horizon Core (dark contrast silhouette!)
      const bhCore = track(new THREE.Mesh(r.sphereGeo, new THREE.MeshBasicMaterial({ color: 0x040008 })));
      bhCore.position.y = 46; bhCore.scale.setScalar(26);
      group.add(bhCore);

      // Razor-bright Magenta-Violet Fresnel Photon Ring around Event Horizon
      const photonMat = makeFresnelShellMat(0x2B0054, 0xB82BFF, 0xFF99F0, true);
      const photon = track(new THREE.Mesh(r.sphereGeo, photonMat));
      photon.position.y = 46; photon.scale.setScalar(33);
      group.add(photon);

      // Tilted Warped Accretion Ribbon
      const accMat = makeErosionSlashMat(0xFFCCF9, 0xA82BFF, 0x16032E);
      const accDisk = track(new THREE.Mesh(makeArcGeo(32, R * 0.72, Math.PI * 1.92, 32), accMat));
      accDisk.position.y = 46; accDisk.rotation.set(0.42, 0, -0.25);
      group.add(accDisk);

      // 16 Deterministic Inward-Spiraling Void Debris / Soul Shards
      const shardMat = new THREE.MeshBasicMaterial({
        color: 0xE670FF, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false
      });
      const shards = [];
      for (let i = 0; i < 16; i++) {
        const sh = track(new THREE.Mesh(r.shardGeo, shardMat));
        sh.scale.set(5, 3, 9);
        group.add(sh);
        shards.push({ m: sh, baseA: (i / 16) * Math.PI * 2, phase: rng(), yOff: (rng() - 0.5) * 42 });
      }

      updaters.push((u, dt, el) => {
        const env = smoothstep(0, 0.10, u) * (1 - smoothstep(0.86, 1.0, u));
        sigMat.uniforms.uTime.value = el; sigMat.uniforms.uAge.value = u;
        photonMat.uniforms.uTime.value = el; photonMat.uniforms.uAlpha.value = env;
        const pulse = 1 + Math.sin(el * 7) * 0.08;
        bhCore.scale.setScalar(26 * env * pulse);
        photon.scale.setScalar(34 * env * pulse);
        accDisk.rotation.y = el * 3.8;
        accMat.uniforms.uP.value = 0.45 + Math.sin(el * 4) * 0.1;
        shardMat.opacity = env * 0.9;
        for (const s of shards) {
          const cycle = (s.phase + el * 0.72) % 1.0;
          const rad = R * 0.92 * (1 - cycle * 0.85);
          const a = s.baseA + cycle * 4.8;
          s.m.position.set(Math.cos(a) * rad, 46 + s.yOff * (1 - cycle), Math.sin(a) * rad);
          s.m.rotation.y = -a;
          s.m.scale.setScalar((1 - cycle * 0.65) * 5.5);
        }
      });
    }

    /* 12. 深淵災厄魔柱 (Dark Mage Ultimate): Shattered Abyssal Rift -> Pitch-Black Core + Eroded Magenta Sky Pillar + 4 Spiraling Obsidian Shards */
    else if (sid === 'abyssal_void_pillar') {
      duration = 1.45;
      const sigMat = makeGroundSigilMat(0x06010C, 0x9C1FFF, 0xFF42C8, 4);
      const sig = track(new THREE.Mesh(r.discGeo, sigMat));
      sig.scale.setScalar(R * 1.12); sig.position.y = 2.4;
      group.add(sig);

      // Pitch-black inner contrast core beam
      const darkCoreMat = new THREE.MeshBasicMaterial({ color: 0x080012, transparent: true, opacity: 0, side: THREE.DoubleSide });
      const darkCore = track(new THREE.Mesh(r.cylOpenGeo, darkCoreMat));
      darkCore.scale.set(R * 0.26, 320, R * 0.26); darkCore.visible = false;
      group.add(darkCore);

      // Outer eroded violet-magenta abyssal beam
      const beamMat = makeErosionBeamMat(0x1E0438, 0xA824FF, 0xFF8CE8, true);
      const outerBeam = track(new THREE.Mesh(r.cylOpenGeo, beamMat));
      outerBeam.scale.set(R * 0.56, 320, R * 0.56); outerBeam.visible = false;
      group.add(outerBeam);

      // 4 Large Spiraling Obsidian Monolith Shards orbiting the pillar
      const obMat = makeToonCrystalMat(0x090214, 0x7A1EE0, 0xFF70DF);
      const obs = [];
      for (let i = 0; i < 4; i++) {
        const o = track(new THREE.Mesh(r.crystalSpireGeo, obMat));
        o.scale.set(11, 28, 11); o.visible = false;
        group.add(o);
        obs.push({ m: o, a0: (i / 4) * Math.PI * 2 });
      }

      const flare = addStarFlare(0xFF5CE6, R * 2.2, 54);

      updaters.push((u, dt, el) => {
        sigMat.uniforms.uTime.value = el; sigMat.uniforms.uAge.value = u;
        // Beat 1-2: Telegraph & inward build (0 -> 0.26)
        if (u >= 0.24) {
          const bu = clamp01((u - 0.24) / 0.76);
          const fade = 1 - smoothstep(0.72, 1.0, bu);
          darkCore.visible = true; outerBeam.visible = true;
          const swell = 0.65 + 0.55 * Math.sin(Math.min(1, bu * 2.2) * Math.PI * 0.5);
          darkCore.scale.set(R * 0.24 * swell * fade, 340, R * 0.24 * swell * fade);
          darkCoreMat.opacity = 0.92 * fade;
          outerBeam.scale.set(R * 0.56 * swell, 340, R * 0.56 * swell);
          beamMat.uniforms.uTime.value = el; beamMat.uniforms.uAge.value = bu;
          flare.mat.opacity = Math.sin(clamp01(bu / 0.28) * Math.PI) * 0.95;
          obMat.uniforms.uAlpha.value = fade;
          for (const o of obs) {
            o.m.visible = true;
            const a = o.a0 + el * 4.8;
            const rad = R * (0.48 + bu * 0.32);
            o.m.position.set(Math.cos(a) * rad, 18 + bu * 140, Math.sin(a) * rad);
            o.m.rotation.set(0.3, -a, 0.25);
          }
        }
      });
    }

    /* ============================================================================
     * D. ELEMENTAL MAGE (4 SKILLS)
     * ============================================================================ */

    /* 13. 星輝穿雲矢 (Elemental Mage Comet-Arrow): Faceted star-crystal arrowhead + golden-cyan comet wake */
    else if (sid === 'astral_star_bolt') {
      duration = opts.forcedDur || 1.15;
      const pivot = new THREE.Group();
      pivot.rotation.y = -dirAng;
      group.add(pivot);

      const arrowMat = makeToonCrystalMat(0x0E3B6E, 0x5CE6FF, 0xFFF5B8);
      const head = track(new THREE.Mesh(r.lanceGeo, arrowMat));
      head.rotation.y = Math.PI * 0.5; head.position.set(12, 36, 0); head.scale.set(14, 14, 24);
      pivot.add(head);

      const glintMat = new THREE.MeshBasicMaterial({
        map: r.glintTex, color: 0xFFF099, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const star = track(new THREE.Mesh(r.planeGeo, glintMat));
      star.position.set(8, 36, 0); star.scale.set(44, 44, 1);
      pivot.add(star);

      const wakeMat = new THREE.MeshBasicMaterial({
        color: 0x5CE6FF, transparent: true, opacity: 0.75,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const wake = track(new THREE.Mesh(r.planeGeo, wakeMat));
      wake.rotation.x = -Math.PI / 2; wake.scale.set(74, 11, 1); wake.position.set(-28, 36, 0);
      pivot.add(wake);

      updaters.push((u, dt, el) => {
        head.rotation.x = el * 12;
        star.rotation.z = -el * 7;
        wake.scale.y = 9 + Math.sin(el * 26) * 3;
      });
    }

    /* 14. 天穹星環法陣 (Elemental Mage Exposure DoT): 3D Gyroscopic Gimbal Astrolabe Rings + Constellation Chart + Periodic Star Beams */
    else if (sid === 'celestial_astrolabe_seal') {
      duration = opts.forcedDur || 3.6;

      // Ground Constellation Chart
      const sigMat = makeGroundSigilMat(0x0A1C42, 0x52BFFF, 0xFFF2A6, 3);
      const sig = track(new THREE.Mesh(r.discGeo, sigMat));
      sig.scale.setScalar(R * 1.04); sig.position.y = 2.4;
      group.add(sig);

      // 3 Tilted Interlocking 3D Gyroscopic Armillary Rings (distinct 3D silhouette!)
      const goldMat = new THREE.MeshBasicMaterial({
        color: 0xFFE07D, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false
      });
      const cyanMat = new THREE.MeshBasicMaterial({
        color: 0x5CE6FF, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false
      });
      const gimbal = new THREE.Group();
      gimbal.position.y = 74;
      group.add(gimbal);

      const r1 = track(new THREE.Mesh(new THREE.TorusGeometry(R * 0.56, 2.6, 8, 36), goldMat));
      const r2 = track(new THREE.Mesh(new THREE.TorusGeometry(R * 0.42, 2.2, 8, 32), cyanMat));
      const r3 = track(new THREE.Mesh(new THREE.TorusGeometry(R * 0.28, 2.0, 8, 28), goldMat));
      gimbal.add(r1, r2, r3);

      // Central celestial sun-prism core
      const sunMat = makeToonCrystalMat(0x184E8A, 0x70E8FF, 0xFFF7C2);
      const sunCore = track(new THREE.Mesh(r.shardGeo, sunMat));
      sunCore.scale.setScalar(14);
      gimbal.add(sunCore);

      // Subtle downward starlight veil
      const veilMat = makeErosionBeamMat(0x0E2E66, 0x5CE6FF, 0xFFF5B8, true);
      const veil = track(new THREE.Mesh(r.cylOpenGeo, veilMat));
      veil.scale.set(R * 0.55, 76, R * 0.55);
      group.add(veil);

      updaters.push((u, dt, el) => {
        const env = smoothstep(0, 0.08, u) * (1 - smoothstep(0.88, 1.0, u));
        sigMat.uniforms.uTime.value = el; sigMat.uniforms.uAge.value = u;
        veilMat.uniforms.uTime.value = el; veilMat.uniforms.uAge.value = Math.min(0.5, u) + (u > 0.85 ? (u - 0.85) * 3.3 : 0);
        r1.rotation.set(0.6 + el * 1.1, el * 0.7, 0.2);
        r2.rotation.set(-0.5, el * 1.6, 0.8 + el * 0.9);
        r3.rotation.set(el * 2.1, -el * 1.3, 0.4);
        sunCore.rotation.y = el * 3.5;
        gimbal.scale.setScalar(0.85 + 0.15 * env);
        goldMat.opacity = 0.88 * env;
        cyanMat.opacity = 0.82 * env;
        sunMat.uniforms.uAlpha.value = env;
      });
    }

    /* 15. 蒼穹連鎖電弧 (Elemental Mage Chain Lightning): Multi-Branch Fractal 3D Camera-Facing Lightning Bolts + Impact Flares */
    else if (sid === 'tempest_lightning_arc') {
      duration = opts.forcedDur || 0.44;
      const _ce = opts.endPos || opts.chainEnd;
      const rng = mulberry32(403 + Math.round((_ce ? _ce.x : 17) * 7));

      // Compute local-space start & end relative to group's midpoint placement
      let pStart = new THREE.Vector3(-90, 42, 0);
      let pEnd = new THREE.Vector3(90, 42, 0);
      const cStart = opts.startPos || opts.chainStart;
      const cEnd = opts.endPos || opts.chainEnd;
      if (cStart && cEnd) {
        const mx = (cStart.x + cEnd.x) * 0.5;
        const mz = (cStart.y + cEnd.y) * 0.5;
        pStart.set(cStart.x - mx, 42, cStart.y - mz);
        pEnd.set(cEnd.x - mx, 42, cEnd.y - mz);
      }

      // Main hot white-gold fractal lightning bolt
      const mainMat = new THREE.MeshBasicMaterial({
        color: 0xFFFBE0, transparent: true, opacity: 1,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const mainBolt = track(new THREE.Mesh(buildFractalBoltGeo(pStart, pEnd, 24, 12, 9.5, rng), mainMat));
      group.add(mainBolt);

      // Outer electric cyan-gold plasma sheath
      const outerMat = new THREE.MeshBasicMaterial({
        color: 0x5CE6FF, transparent: true, opacity: 0.82,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const outerBolt = track(new THREE.Mesh(buildFractalBoltGeo(pStart, pEnd, 32, 10, 17, rng), outerMat));
      group.add(outerBolt);

      // 2 Secondary forked plasma branches
      const forkMat = new THREE.MeshBasicMaterial({
        color: 0xFFE866, transparent: true, opacity: 0.85,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const midPt = new THREE.Vector3().lerpVectors(pStart, pEnd, 0.45);
      const forkEnd1 = pEnd.clone().add(new THREE.Vector3((rng() - 0.5) * 65, 22 + rng() * 25, (rng() - 0.5) * 65));
      const forkEnd2 = midPt.clone().add(new THREE.Vector3((rng() - 0.5) * 80, -28, (rng() - 0.5) * 80));
      const fork1 = track(new THREE.Mesh(buildFractalBoltGeo(midPt, forkEnd1, 14, 6, 5.0, rng), forkMat));
      const fork2 = track(new THREE.Mesh(buildFractalBoltGeo(midPt, forkEnd2, 14, 6, 4.5, rng), forkMat));
      group.add(fork1, fork2);

      // Impact star-glint flash at target end
      const impMat = new THREE.MeshBasicMaterial({
        map: r.glintTex, color: 0xFFF280, transparent: true, opacity: 1,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const imp1 = track(new THREE.Mesh(r.planeGeo, impMat));
      imp1.position.copy(pEnd); imp1.scale.set(82, 82, 1);
      group.add(imp1);

      updaters.push((u, dt, el) => {
        const flicker = (Math.sin(el * 95) > -0.45 ? 1.0 : 0.42) * (1 - smoothstep(0.45, 1.0, u));
        mainMat.opacity = flicker;
        outerMat.opacity = flicker * 0.82;
        forkMat.opacity = flicker * 0.78;
        impMat.opacity = (1 - u) * 0.95;
        imp1.rotation.z = el * 14;
      });
    }

    /* 16. 三元星墜審判 (Elemental Mage Ultimate): 3 Elemental Sky Rifts (Cryo / Solar / Tempest) -> 3 Converging Comets -> Tri-Chromatic Supernova */
    else if (sid === 'starfall_convergence') {
      duration = 1.65;
      const rng = mulberry32(404);

      // Ground Constellation Chart Telegraph
      const sigMat = makeGroundSigilMat(0x0D1538, 0x66D9FF, 0xFFF5B0, 3);
      const sig = track(new THREE.Mesh(r.discGeo, sigMat));
      sig.scale.setScalar(R * 1.12); sig.position.y = 2.4;
      group.add(sig);

      // 3 Sculpted Elemental Comets (Ice Cyan, Solar Flame, Tempest Gold) spiraling from 3 sky rifts
      const elemDefs = [
        { dark: 0x0B386B, mid: 0x4CE2FF, hot: 0xFFFFFF, ang: 0 },
        { dark: 0x5C1206, mid: 0xFF6B24, hot: 0xFFF0A6, ang: (Math.PI * 2) / 3 },
        { dark: 0x4A3806, mid: 0xFFE64D, hot: 0xFFFFFF, ang: (Math.PI * 4) / 3 }
      ];
      const comets = [];
      for (const ed of elemDefs) {
        const cg = new THREE.Group();
        const cMat = makeToonCrystalMat(ed.dark, ed.mid, ed.hot);
        const head = track(new THREE.Mesh(r.shardGeo, cMat));
        head.scale.set(16, 16, 22);
        cg.add(head);
        const tailMat = new THREE.MeshBasicMaterial({
          color: ed.mid, transparent: true, opacity: 0.85,
          blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
        });
        const tail = track(new THREE.Mesh(r.coneOpenGeo, tailMat));
        tail.scale.set(15, 76, 15); tail.position.y = 10;
        cg.add(tail);
        group.add(cg);
        comets.push({ g: cg, cMat, tailMat, ang: ed.ang });
      }

      // Supernova Climax: Tri-Chromatic Fresnel Dome + Vertical Starlight Pillar + 20 Ballistic Elemental Shards
      const domeMat = makeFresnelShellMat(0x142A66, 0x63E2FF, 0xFFF6C2, true);
      const dome = track(new THREE.Mesh(r.domeGeo, domeMat));
      dome.scale.setScalar(0.01); dome.visible = false;
      group.add(dome);

      const colMat = makeErosionBeamMat(0x1E266B, 0xFFE670, 0xFFFFFF, true);
      const col = track(new THREE.Mesh(r.cylOpenGeo, colMat));
      col.scale.set(R * 0.44, 340, R * 0.44); col.visible = false;
      group.add(col);

      const shardColors = [0x4CE2FF, 0xFF7B24, 0xFFF066];
      const burstShards = [];
      for (let i = 0; i < 18; i++) {
        const sm = new THREE.MeshBasicMaterial({
          color: shardColors[i % 3], transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false
        });
        const sh = track(new THREE.Mesh(r.shardGeo, sm));
        sh.scale.set(7, 13, 7); sh.visible = false;
        group.add(sh);
        const a = (i / 18) * Math.PI * 2 + rng() * 0.3;
        const sp = 140 + rng() * 140;
        burstShards.push({ m: sh, mat: sm, vx: Math.cos(a) * sp, vy: 150 + rng() * 130, vz: Math.sin(a) * sp });
      }

      const flare = addStarFlare(0xFFF6C4, R * 2.4, 58);

      updaters.push((u, dt, el) => {
        sigMat.uniforms.uTime.value = el; sigMat.uniforms.uAge.value = u;
        // Beat 1-2: 3 Elemental Comets spiral down from sky (u = 0.0 -> 0.38)
        if (u < 0.40) {
          const du = smoothstep(0.0, 0.37, u);
          for (const cm of comets) {
            cm.g.visible = true;
            const rad = R * 0.95 * (1 - du);
            const a = cm.ang + du * 2.6;
            const h = 320 * (1 - du) + 22;
            cm.g.position.set(Math.cos(a) * rad, h, Math.sin(a) * rad);
            cm.g.rotation.set(0.35, -a, 0.25);
          }
        } else {
          for (const cm of comets) cm.g.visible = false;
        }
        // Beat 3-5: Tri-Chromatic Supernova Impact (u >= 0.36)
        if (u >= 0.36) {
          const iu = clamp01((u - 0.36) / 0.64);
          const it = iu * duration * 0.64;
          const fade = 1 - smoothstep(0.68, 1.0, iu);
          dome.visible = iu < 0.58;
          dome.scale.setScalar(R * (0.2 + Math.pow(max01(iu / 0.58), 0.42) * 1.12));
          domeMat.uniforms.uTime.value = el; domeMat.uniforms.uAlpha.value = Math.max(0, 1 - iu / 0.58);
          col.visible = true;
          colMat.uniforms.uTime.value = el; colMat.uniforms.uAge.value = iu;
          col.scale.set(R * 0.42 * (0.6 + 0.5 * fade), 340, R * 0.42 * (0.6 + 0.5 * fade));
          flare.mat.opacity = Math.sin(clamp01(iu / 0.26) * Math.PI) * 0.98;
          for (const bs of burstShards) {
            bs.m.visible = fade > 0.02;
            bs.mat.opacity = fade * 0.92;
            bs.m.position.set(bs.vx * it, Math.max(6, 22 + bs.vy * it - 420 * it * it), bs.vz * it);
            bs.m.rotation.x += dt * 9; bs.m.rotation.y += dt * 6;
          }
        }
      });
    }

    function max01(v) { return v < 0.0001 ? 0.0001 : (v > 1 ? 1 : v); }

    let elapsed = 0;
    let disposed = false;
    const isLoop = !!opts.loop;
    return {
      group,
      duration,
      effectiveRadius: R,
      get elapsed() { return elapsed; },
      get finished() { return disposed || (!isLoop && elapsed >= duration); },
      update(dt) {
        if (disposed) return false;
        elapsed += dt;
        const u = isLoop ? ((elapsed % Math.max(0.05, duration)) / Math.max(0.05, duration)) : clamp01(elapsed / Math.max(0.05, duration));
        for (let i = 0; i < updaters.length; i++) updaters[i](u, dt, elapsed);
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

  global.AAACasterFrostVFX = {
    has(id) { return COVERED_IDS.has(id); },
    ids: Array.from(COVERED_IDS),
    create
  };
})(typeof window !== 'undefined' ? window : globalThis);
