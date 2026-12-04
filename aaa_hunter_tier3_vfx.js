/* ==================== ACRITO AAA CHIRO-STYLE 6-LAYER PROCEDURAL VFX: HUNTER & TIER-3 SWORDSMEN ====================
 * Rebuilt from the ground up to match TenThousandSwordsVFX's exact 6-Layer Chiro Shader Standard:
 *   Layer 1: Animated Multi-Ring SDF Magic Circle / Tectonic Rift / Bagua-Lotus Ground Seal
 *   Layer 2: Sculpted BufferGeometry + InstancedMesh Hero Geometry with Custom Iridescent Energy Blade Shader
 *   Layer 3: Paired InstancedMesh Velocity-Aligned Motion Trails (GLSL alpha-tapered gradient shader)
 *   Layer 4: 4 Counter-Rotating Helical Banking Energy Ribbons (animated UV-scrolling GLSL shader)
 *   Layer 5: InstancedMesh 4-Point Star-Glint Sparks (160–320 twinkling procedural star shaders)
 *   Layer 6: Volumetric Energy Core, Sky-Pillar Beams / Radial Light Rays & Double Fresnel Shockwave Domes
 *
 * Strictly zero external textures, zero sprite sheets, zero flat MeshBasicMaterial placeholders, zero NaN GLSL pow().
 * Clean { group, get finished(), update(dt), dispose() } contract @ 60 FPS.
 * ================================================================================================================= */
(function (global) {
  'use strict';

  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const smooth = (a, b, x) => {
    const t = clamp01((x - a) / Math.max(1e-5, b - a));
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const easeInExpo = (x) => (x <= 0 ? 0 : Math.pow(2, 10 * (clamp01(x) - 1)));

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  let _shared = null;

  /* ==================== SCULPTED PROCEDURAL GEOMETRIES ==================== */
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

  function buildFeatheredArrowGeo() {
    const p = [], u = [];
    const tip = [0, 0, 0.86];
    const hL = [-0.15, 0, 0.44], hR = [0.15, 0, 0.44], hT = [0, 0.05, 0.50], hB = [0, -0.05, 0.50];
    pushTri(p, u, hT, hR, tip, [0.5, 0.72], [1, 0.72], [0.5, 1]);
    pushTri(p, u, hR, hB, tip, [1, 0.72], [0.5, 0.72], [0.5, 1]);
    pushTri(p, u, hB, hL, tip, [0.5, 0.72], [0, 0.72], [0.5, 1]);
    pushTri(p, u, hL, hT, tip, [0, 0.72], [0.5, 0.72], [0.5, 1]);
    const s0 = 0.48, s1 = -0.60, r = 0.026;
    const fT = [0, r, s0], fR = [r, 0, s0], fB = [0, -r, s0], fL = [-r, 0, s0];
    const bT = [0, r, s1], bR = [r, 0, s1], bB = [0, -r, s1], bL = [-r, 0, s1];
    pushQuad(p, u, bT, bR, fR, fT, 0.12, 0.72);
    pushQuad(p, u, bR, bB, fB, fR, 0.12, 0.72);
    pushQuad(p, u, bB, bL, fL, fB, 0.12, 0.72);
    pushQuad(p, u, bL, bT, fT, fL, 0.12, 0.72);
    for (let k = 0; k < 3; k++) {
      const ang = (k / 3) * Math.PI * 2;
      const nx = Math.cos(ang) * 0.14, ny = Math.sin(ang) * 0.14;
      pushQuad(p, u, [0, 0, -0.60], [nx, ny, -0.64], [nx * 0.82, ny * 0.82, -0.32], [0, 0, -0.26], 0.0, 0.28);
    }
    return finalizeGeo(p, u);
  }

  function buildCrossbowBoltGeo() {
    const p = [], u = [];
    const tip = [0, 0, 0.80];
    const hT = [0, 0.11, 0.36], hR = [0.11, 0, 0.36], hB = [0, -0.11, 0.36], hL = [-0.11, 0, 0.36];
    pushTri(p, u, hT, hR, tip, [0.5, 0.62], [1, 0.62], [0.5, 1]);
    pushTri(p, u, hR, hB, tip, [1, 0.62], [0.5, 0.62], [0.5, 1]);
    pushTri(p, u, hB, hL, tip, [0.5, 0.62], [0, 0.62], [0.5, 1]);
    pushTri(p, u, hL, hT, tip, [0, 0.62], [0.5, 0.62], [0.5, 1]);
    const r = 0.048, s0 = 0.38, s1 = -0.54;
    const fT = [0, r, s0], fR = [r, 0, s0], fB = [0, -r, s0], fL = [-r, 0, s0];
    const bT = [0, r, s1], bR = [r, 0, s1], bB = [0, -r, s1], bL = [-r, 0, s1];
    pushQuad(p, u, bT, bR, fR, fT, 0.12, 0.62);
    pushQuad(p, u, bR, bB, fB, fR, 0.12, 0.62);
    pushQuad(p, u, bB, bL, fL, fB, 0.12, 0.62);
    pushQuad(p, u, bL, bT, fT, fL, 0.12, 0.62);
    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const nx = Math.cos(ang) * 0.15, ny = Math.sin(ang) * 0.15;
      pushQuad(p, u, [0, 0, -0.54], [nx, ny, -0.52], [nx * 0.7, ny * 0.7, -0.20], [0, 0, -0.16], 0.0, 0.25);
    }
    return finalizeGeo(p, u);
  }

  function buildJadeSwordGeo() {
    const p = [], u = [];
    const tip = [0, 0, 1.10];
    const mT = [0, 0.04, 0.34], mR = [0.095, 0, 0.34], mB = [0, -0.04, 0.34], mL = [-0.095, 0, 0.34];
    const bT = [0, 0.05, -0.18], bR = [0.115, 0, -0.18], bB = [0, -0.05, -0.18], bL = [-0.115, 0, -0.18];
    pushTri(p, u, mT, mR, tip, [0.5, 0.55], [1, 0.55], [0.5, 1]);
    pushTri(p, u, mR, mB, tip, [1, 0.55], [0.5, 0.55], [0.5, 1]);
    pushTri(p, u, mB, mL, tip, [0.5, 0.55], [0, 0.55], [0.5, 1]);
    pushTri(p, u, mL, mT, tip, [0, 0.55], [0.5, 0.55], [0.5, 1]);
    pushQuad(p, u, bT, bR, mR, mT, 0.18, 0.55);
    pushQuad(p, u, bR, bB, mB, mR, 0.18, 0.55);
    pushQuad(p, u, bB, bL, mL, mB, 0.18, 0.55);
    pushQuad(p, u, bL, bT, mT, mL, 0.18, 0.55);
    const gL = [-0.28, 0, -0.14], gR = [0.28, 0, -0.14], gF = [0, 0.065, -0.12], gBk = [0, -0.065, -0.12], gC = [0, 0, -0.26];
    pushTri(p, u, gF, gR, gC, [0.5, 0.14], [1, 0.14], [0.5, 0.05]);
    pushTri(p, u, gR, gBk, gC, [1, 0.14], [0.5, 0.14], [0.5, 0.05]);
    pushTri(p, u, gBk, gL, gC, [0.5, 0.14], [0, 0.14], [0.5, 0.05]);
    pushTri(p, u, gL, gF, gC, [0, 0.14], [0.5, 0.14], [0.5, 0.05]);
    const hT = [0, 0.03, -0.22], hR = [0.03, 0, -0.22], hB = [0, -0.03, -0.22], hL = [-0.03, 0, -0.22], pom = [0, 0, -0.54];
    pushTri(p, u, hT, hR, pom, [0.5, 0.08], [0.8, 0.08], [0.5, 0]);
    pushTri(p, u, hR, hB, pom, [0.8, 0.08], [0.5, 0.08], [0.5, 0]);
    pushTri(p, u, hB, hL, pom, [0.5, 0.08], [0.2, 0.08], [0.5, 0]);
    pushTri(p, u, hL, hT, pom, [0.2, 0.08], [0.5, 0.08], [0.5, 0]);
    return finalizeGeo(p, u);
  }

  // Sculpted Colossal Notched Swordbreaker Greatsword pointing -Y (tip down)
  function buildColossalGreatswordGeo() {
    const p = [], u = [];
    const tip = [0, -1.16, 0];
    const sL = [-0.28, -0.78, 0], sR = [0.28, -0.78, 0], sF = [0, -0.78, 0.09], sB = [0, -0.78, -0.09];
    const bL = [-0.24, 0.18, 0], bR = [0.24, 0.18, 0], bF = [0, 0.18, 0.10], bB = [0, 0.18, -0.10];
    pushTri(p, u, sF, sR, tip, [0.5, 0.25], [1, 0.25], [0.5, 0]);
    pushTri(p, u, sR, sB, tip, [1, 0.25], [0.5, 0.25], [0.5, 0]);
    pushTri(p, u, sB, sL, tip, [0.5, 0.25], [0, 0.25], [0.5, 0]);
    pushTri(p, u, sL, sF, tip, [0, 0.25], [0.5, 0.25], [0.5, 0]);
    pushQuad(p, u, sF, sR, bR, bF, 0.25, 0.78);
    pushQuad(p, u, sR, sB, bB, bR, 0.25, 0.78);
    pushQuad(p, u, sB, sL, bL, bB, 0.25, 0.78);
    pushQuad(p, u, sL, sF, bF, bL, 0.25, 0.78);
    // Symmetrical swordbreaker notches along lower blade
    for (let k = 0; k < 3; k++) {
      const y0 = -0.18 + k * 0.12;
      pushTri(p, u, [0.23, y0, 0], [0.38, y0 - 0.05, 0], [0.23, y0 - 0.09, 0], [0.8, 0.5], [1, 0.5], [0.8, 0.4]);
      pushTri(p, u, [-0.23, y0, 0], [-0.38, y0 - 0.05, 0], [-0.23, y0 - 0.09, 0], [0.2, 0.5], [0, 0.5], [0.2, 0.4]);
    }
    const gL = [-0.52, 0.22, 0], gR = [0.52, 0.22, 0], gT = [0, 0.36, 0.12], gTB = [0, 0.36, -0.12], gM = [0, 0.12, 0];
    pushTri(p, u, gT, gR, gM, [0.5, 0.85], [1, 0.82], [0.5, 0.78]);
    pushTri(p, u, gR, gTB, gM, [1, 0.82], [0.5, 0.85], [0.5, 0.78]);
    pushTri(p, u, gTB, gL, gM, [0.5, 0.85], [0, 0.82], [0.5, 0.78]);
    pushTri(p, u, gL, gT, gM, [0, 0.82], [0.5, 0.85], [0.5, 0.78]);
    const pTop = [0, 0.82, 0];
    const hF = [0, 0.30, 0.06], hR = [0.06, 0.30, 0], hB = [0, 0.30, -0.06], hL = [-0.06, 0.30, 0];
    pushTri(p, u, hF, hR, pTop, [0.5, 0.88], [0.7, 0.88], [0.5, 1]);
    pushTri(p, u, hR, hB, pTop, [0.7, 0.88], [0.5, 0.88], [0.5, 1]);
    pushTri(p, u, hB, hL, pTop, [0.5, 0.88], [0.3, 0.88], [0.5, 1]);
    pushTri(p, u, hL, hF, pTop, [0.3, 0.88], [0.5, 0.88], [0.5, 1]);
    return finalizeGeo(p, u);
  }

  function buildShardGeo() {
    const p = [], u = [];
    const top = [0, 1.0, 0], bot = [0, 0, 0];
    const pts = [[0.20, 0.26, 0], [0, 0.28, 0.20], [-0.20, 0.22, 0], [0, 0.26, -0.20]];
    for (let i = 0; i < 4; i++) {
      const a = pts[i], b = pts[(i + 1) % 4];
      pushTri(p, u, a, b, top, [0, 0.25], [1, 0.25], [0.5, 1]);
      pushTri(p, u, b, a, bot, [1, 0.25], [0, 0.25], [0.5, 0]);
    }
    return finalizeGeo(p, u);
  }

  // Velocity-aligned motion trail cross-blade extending along -Z
  function buildMotionTrailGeo() {
    const p = [], u = [];
    pushQuad(p, u, [-0.12, 0, 0.2], [0.12, 0, 0.2], [0.015, 0, -2.4], [-0.015, 0, -2.4], 1.0, 0.0);
    pushQuad(p, u, [0, -0.12, 0.2], [0, 0.12, 0.2], [0, 0.015, -2.4], [0, -0.015, -2.4], 1.0, 0.0);
    return finalizeGeo(p, u);
  }

  function buildCrescentSlashGeo(segs, arcRad, innerR, outerR) {
    const pos = [], uvs = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const ang = (t - 0.5) * arcRad;
      const taper = Math.sin(t * Math.PI);
      const rIn = innerR + (outerR - innerR) * (1 - taper) * 0.42;
      const rOut = innerR + (outerR - innerR) * (0.32 + 0.68 * taper);
      const c = Math.cos(ang), s = Math.sin(ang);
      const yLift = taper * 12.0;
      pos.push(c * rIn, yLift * 0.25, s * rIn); uvs.push(t, 0);
      pos.push(c * rOut, yLift, s * rOut); uvs.push(t, 1);
      if (i < segs) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  function buildHelicalRibbonGeo(turns, segs, radius, height, width) {
    const pos = [], uvs = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const ang = t * Math.PI * 2 * turns;
      const rad = radius * (0.38 + 0.62 * Math.sin(t * Math.PI));
      const cx = Math.cos(ang) * rad, cz = Math.sin(ang) * rad, cy = t * height;
      const w = width * Math.sin(t * Math.PI);
      pos.push(cx, cy - w * 0.5, cz); uvs.push(t, 0);
      pos.push(cx, cy + w * 0.5, cz); uvs.push(t, 1);
      if (i < segs) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  function getShared() {
    if (_shared) return _shared;
    _shared = {
      arrowGeo: buildFeatheredArrowGeo(),
      boltGeo: buildCrossbowBoltGeo(),
      jadeSwordGeo: buildJadeSwordGeo(),
      greatswordGeo: buildColossalGreatswordGeo(),
      shardGeo: buildShardGeo(),
      trailGeo: buildMotionTrailGeo(),
      slashGeo: buildCrescentSlashGeo(32, Math.PI * 1.25, 32, 122),
      ribbonGeo: buildHelicalRibbonGeo(2.5, 48, 1.0, 1.0, 0.18),
      planeGeo: new THREE.PlaneGeometry(2, 2, 1, 1),
      sparkQuadGeo: new THREE.PlaneGeometry(1, 1, 1, 1),
      domeGeo: new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.54),
      coreGeo: new THREE.IcosahedronGeometry(1, 2),
      funnelGeo: new THREE.CylinderGeometry(1.22, 0.22, 1.0, 32, 14, true),
      beamGeo: new THREE.CylinderGeometry(0.5, 0.5, 1.0, 16, 1, true),
      ringGeo: new THREE.RingGeometry(0.74, 1.0, 36)
    };
    return _shared;
  }

  /* ==================== CHIRO-STANDARD NaN-SAFE GLSL ES 1.00 SHADERS ==================== */
  // 1. Iridescent Luminous Energy Blade Shader (matches TenThousandSwordsVFX!)
  function makeEnergyBladeMat(c1Hex, c2Hex, coreHex) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: 1 },
        uGlow: { value: 1.35 },
        uC1: { value: new THREE.Color(c1Hex) },
        uC2: { value: new THREE.Color(c2Hex) },
        uCore: { value: new THREE.Color(coreHex) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 pos = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            pos = instanceMatrix * pos;
          #endif
          gl_Position = projectionMatrix * modelViewMatrix * pos;
        }
      `,
      fragmentShader: `
        precision mediump float;
        varying vec2 vUv;
        uniform float uTime, uAlpha, uGlow;
        uniform vec3 uC1, uC2, uCore;
        void main() {
          float spine = 1.0 - abs(vUv.x - 0.5) * 2.0;
          float spineGlow = spine * spine;
          float pulse = 0.78 + 0.22 * sin(vUv.y * 12.0 - uTime * 9.0);
          vec3 col = mix(uC1, uC2, smoothstep(0.15, 0.85, vUv.y));
          col = mix(col, uCore, clamp(spineGlow * 0.85 + smoothstep(0.75, 1.0, vUv.y) * 0.55, 0.0, 1.0));
          gl_FragColor = vec4(col * uGlow * pulse, clamp(uAlpha, 0.0, 1.0));
        }
      `
    });
  }

  // 2. Velocity-Aligned Motion Trail Shader (InstancedMesh-ready)
  function makeMotionTrailMat(c1Hex, c2Hex) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uAlpha: { value: 0.78 },
        uC1: { value: new THREE.Color(c1Hex) },
        uC2: { value: new THREE.Color(c2Hex) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 pos = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            pos = instanceMatrix * pos;
          #endif
          gl_Position = projectionMatrix * modelViewMatrix * pos;
        }
      `,
      fragmentShader: `
        precision mediump float;
        varying vec2 vUv;
        uniform float uAlpha;
        uniform vec3 uC1, uC2;
        void main() {
          float fade = vUv.y * vUv.y;
          float edge = 1.0 - abs(vUv.x - 0.5) * 2.0;
          vec3 col = mix(uC1, uC2, fade);
          gl_FragColor = vec4(col * 1.25, clamp(fade * edge * uAlpha, 0.0, 1.0));
        }
      `
    });
  }

  // 3. Procedural 4-Point Star-Glint Spark Shader (exact Chiro signature!)
  function makeStarSparkMat(coreHex, primaryHex) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: 1 },
        uCore: { value: new THREE.Color(coreHex) },
        uPrimary: { value: new THREE.Color(primaryHex) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv * 2.0 - 1.0;
          vec4 pos = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            pos = instanceMatrix * pos;
          #endif
          gl_Position = projectionMatrix * modelViewMatrix * pos;
        }
      `,
      fragmentShader: `
        precision mediump float;
        varying vec2 vUv;
        uniform float uTime, uAlpha;
        uniform vec3 uCore, uPrimary;
        void main() {
          vec2 p = abs(vUv);
          float r = length(p);
          if (r > 1.0) discard;
          float crossH = exp(-p.y * 8.5) * (1.0 - p.x);
          float crossV = exp(-p.x * 8.5) * (1.0 - p.y);
          float core = exp(-r * r * 9.0);
          float star = clamp(core + (crossH + crossV) * 0.85, 0.0, 1.5);
          vec3 col = mix(uPrimary, uCore, clamp(core * 1.4, 0.0, 1.0));
          gl_FragColor = vec4(col * 1.4, clamp(star * uAlpha, 0.0, 1.0));
        }
      `
    });
  }

  // 4. Flowing Helical Energy Ribbon Shader
  function makeRibbonMat(c1Hex, c2Hex) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: 0.85 },
        uC1: { value: new THREE.Color(c1Hex) },
        uC2: { value: new THREE.Color(c2Hex) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        precision mediump float;
        varying vec2 vUv;
        uniform float uTime, uAlpha;
        uniform vec3 uC1, uC2;
        void main() {
          float flow = 0.55 + 0.45 * sin(vUv.x * 22.0 - uTime * 14.0);
          float edge = sin(vUv.y * 3.14159265);
          float ends = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
          vec3 col = mix(uC1, uC2, flow * edge);
          gl_FragColor = vec4(col * 1.35, clamp(flow * edge * ends * uAlpha, 0.0, 1.0));
        }
      `
    });
  }

  // 5. Volumetric Energy Pillar / Beam / Light-Ray Shader
  function makeVolumetricBeamMat(c1Hex, c2Hex, coreHex) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: 1 },
        uC1: { value: new THREE.Color(c1Hex) },
        uC2: { value: new THREE.Color(c2Hex) },
        uCore: { value: new THREE.Color(coreHex) }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vN, vV;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        precision mediump float;
        varying vec2 vUv;
        varying vec3 vN, vV;
        uniform float uTime, uAlpha;
        uniform vec3 uC1, uC2, uCore;
        void main() {
          float ndv = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
          float softEdge = ndv * ndv;
          float wave = 0.68 + 0.32 * sin(vUv.y * 26.0 - uTime * 22.0 + vUv.x * 12.566);
          float ends = smoothstep(0.0, 0.10, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
          vec3 col = mix(uC1, uC2, wave);
          col = mix(col, uCore, softEdge * 0.72);
          gl_FragColor = vec4(col * 1.45, clamp(softEdge * wave * ends * uAlpha, 0.0, 1.0));
        }
      `
    });
  }

  // 6. Multi-Ring Animated SDF Magic Circle / Rift Seal Shader
  function makeSdfSealMat(themeId, c1Hex, c2Hex, c3Hex) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: 1 },
        uTheme: { value: themeId },
        uC1: { value: new THREE.Color(c1Hex) },
        uC2: { value: new THREE.Color(c2Hex) },
        uC3: { value: new THREE.Color(c3Hex) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        precision mediump float;
        varying vec2 vUv;
        uniform float uTime, uAlpha, uTheme;
        uniform vec3 uC1, uC2, uC3;
        float ring(float r, float rad, float w) { return smoothstep(w, 0.0, abs(r - rad)); }
        float polyDist(vec2 p, float n) {
          float a = atan(p.y, p.x) + 3.14159265;
          float s = 6.2831853 / n;
          return cos(floor(0.5 + a / s) * s - a) * length(p);
        }
        void main() {
          vec2 p = vUv;
          float r = length(p);
          if (r > 1.0) discard;
          float a = atan(p.y, p.x);
          float c1 = cos(uTime * 0.95), s1 = sin(uTime * 0.95);
          vec2 pr1 = vec2(p.x * c1 - p.y * s1, p.x * s1 + p.y * c1);
          float c2 = cos(-uTime * 1.45), s2 = sin(-uTime * 1.45);
          vec2 pr2 = vec2(p.x * c2 - p.y * s2, p.x * s2 + p.y * c2);

          float outer = ring(r, 0.93, 0.042) + ring(r, 0.80, 0.025) * 0.8 + ring(r, 0.56, 0.020) * 0.6;
          float ticks = step(0.35, sin(a * 24.0 + uTime * 2.0)) * ring(r, 0.865, 0.036) * 0.75;
          float pattern = 0.0;
          if (uTheme < 0.5) {
            float hex1 = ring(polyDist(pr1, 6.0), 0.66, 0.032);
            float hex2 = ring(polyDist(pr2, 6.0), 0.44, 0.028);
            float spokes = smoothstep(0.06, 0.0, abs(sin(a * 4.0 + uTime * 0.6))) * smoothstep(0.92, 0.15, r);
            pattern = hex1 + hex2 + spokes * 0.65;
          } else if (uTheme < 1.5) {
            float spiral = smoothstep(0.22, 0.0, abs(sin(a * 4.0 - r * 9.0 + uTime * 5.2))) * (1.0 - r);
            float star1 = ring(polyDist(pr1, 8.0), 0.68, 0.032);
            float star2 = ring(polyDist(pr2, 4.0), 0.48, 0.030);
            pattern = spiral * 1.1 + star1 + star2;
          } else if (uTheme < 2.5) {
            float hex1 = ring(polyDist(pr1, 6.0), 0.74, 0.038);
            float hex2 = ring(polyDist(pr2, 6.0), 0.52, 0.035);
            float tri = ring(polyDist(pr1, 3.0), 0.34, 0.032);
            pattern = hex1 + hex2 + tri + ticks * 0.6;
          } else if (uTheme < 3.5) {
            float oct = ring(polyDist(pr1, 8.0), 0.72, 0.034);
            float trigrams = step(0.12, sin(a * 8.0 + uTime * 0.9)) * ring(r, 0.85, 0.048);
            float lotus = smoothstep(0.055, 0.0, abs(r - (0.38 + 0.16 * cos(a * 8.0 - uTime * 1.6))));
            float innerLot = smoothstep(0.045, 0.0, abs(r - (0.20 + 0.09 * cos(a * 8.0 + uTime * 2.2))));
            pattern = oct + trigrams * 0.9 + lotus + innerLot;
          } else {
            float cracks = smoothstep(0.09, 0.0, abs(sin(a * 3.0 + sin(r * 11.0) * 0.55))) * smoothstep(0.96, 0.05, r);
            float cracks2 = smoothstep(0.08, 0.0, abs(sin(a * 6.0 - r * 7.0))) * smoothstep(0.82, 0.12, r) * 0.6;
            float core = smoothstep(0.46, 0.0, r) * (0.72 + 0.28 * sin(uTime * 10.0));
            pattern = cracks * 1.35 + cracks2 + core;
          }
          float glow = smoothstep(0.96, 0.0, r) * 0.34;
          float intensity = clamp(outer + ticks + pattern + glow, 0.0, 1.8);
          vec3 col = mix(uC1, uC2, clamp(pattern, 0.0, 1.0));
          col = mix(col, uC3, smoothstep(0.55, 1.35, intensity));
          gl_FragColor = vec4(col * 1.25, clamp(intensity * uAlpha, 0.0, 1.0));
        }
      `
    });
  }

  function makeFresnelDomeMat(c1Hex, c2Hex) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uAlpha: { value: 1 }, uC1: { value: new THREE.Color(c1Hex) }, uC2: { value: new THREE.Color(c2Hex) } },
      vertexShader: `
        varying vec3 vN, vV;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        precision mediump float;
        varying vec3 vN, vV;
        uniform float uAlpha;
        uniform vec3 uC1, uC2;
        void main() {
          float ndv = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
          float f = 1.0 - ndv;
          float rim = f * f;
          vec3 col = mix(uC1, uC2, rim);
          gl_FragColor = vec4(col * 1.4, clamp((0.16 + rim * 1.05) * uAlpha, 0.0, 1.0));
        }
      `
    });
  }

  function makeErosionSlashMat(c1Hex, c2Hex) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uProg: { value: 0 }, uAlpha: { value: 1 }, uC1: { value: new THREE.Color(c1Hex) }, uC2: { value: new THREE.Color(c2Hex) } },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        precision mediump float;
        varying vec2 vUv;
        uniform float uProg, uAlpha;
        uniform vec3 uC1, uC2;
        void main() {
          float edge = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.62, vUv.y);
          float sweep = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.70, vUv.x);
          float streak = 0.62 + 0.38 * sin(vUv.x * 28.0 - uProg * 16.0 + vUv.y * 10.0);
          float core = smoothstep(0.50, 0.96, vUv.y) * sweep;
          vec3 col = mix(uC1, uC2, clamp(core * 1.5, 0.0, 1.0));
          gl_FragColor = vec4(col * 1.45, clamp((edge * sweep * streak + core * 0.78) * uAlpha, 0.0, 1.0));
        }
      `
    });
  }

  function makeCycloneFunnelMat(c1Hex, c2Hex) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uAlpha: { value: 1 }, uC1: { value: new THREE.Color(c1Hex) }, uC2: { value: new THREE.Color(c2Hex) } },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        precision mediump float;
        varying vec2 vUv;
        uniform float uTime, uAlpha;
        uniform vec3 uC1, uC2;
        void main() {
          float b1 = sin(vUv.x * 25.1327 - vUv.y * 16.0 - uTime * 13.0);
          float b2 = sin(vUv.x * 12.5663 + vUv.y * 10.0 - uTime * 8.5);
          float swirl = smoothstep(-0.18, 0.85, b1 * 0.62 + b2 * 0.38);
          float vFade = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.76, vUv.y);
          vec3 col = mix(uC1, uC2, swirl);
          gl_FragColor = vec4(col * 1.4, clamp((0.20 + swirl * 0.85) * vFade * uAlpha, 0.0, 1.0));
        }
      `
    });
  }

  function disposeGroup(group, mats) {
    for (const m of (mats || [])) { if (m && m.dispose) m.dispose(); }
    while (group.children.length) group.remove(group.children[0]);
  }

  /* ==================== 1. CHIRO-UPGRADED PROJECTILE VFX ==================== */
  function createProjectileVFX(skillId, opts) {
    const sh = getShared();
    const g = new THREE.Group();
    const mats = [];
    const ang = (opts && opts.angle) || 0;
    g.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
    const scale = (opts && opts.scale) || 1.0;

    let coreGeo = sh.arrowGeo, c1 = 0x5CE68A, c2 = 0xFFE680, cCore = 0xFFFFFF, sc = 30 * scale, spin = 10, ringsN = 1;
    if (skillId === 'windrider_gale_arrow' || skillId === 'windrider_tempest_dash') {
      coreGeo = sh.arrowGeo; c1 = 0x38E8FF; c2 = 0xFFE27A; cCore = 0xF5FFFF; sc = 36 * scale; spin = 16; ringsN = 2;
    } else if (skillId === 'spellbreaker_null_bolt' || skillId === 'spellbreaker_seal_salvo') {
      coreGeo = sh.boltGeo; c1 = 0xB86BFF; c2 = 0xFF3E6C; cCore = 0xFFEAF6; sc = 38 * scale; spin = 18; ringsN = 2;
    } else if (skillId === 'jade_dragon_pierce') {
      coreGeo = sh.jadeSwordGeo; c1 = 0x8CF7EB; c2 = 0xFFE075; cCore = 0xFFFFFF; sc = 44 * scale; spin = 8; ringsN = 2;
    }

    const bladeMat = makeEnergyBladeMat(c1, c2, cCore);
    const trailMat = makeMotionTrailMat(c1, cCore);
    const ribMat = makeRibbonMat(c1, c2);
    const sparkMat = makeStarSparkMat(cCore, c2);
    mats.push(bladeMat, trailMat, ribMat, sparkMat);

    const mesh = new THREE.Mesh(coreGeo, bladeMat);
    mesh.scale.set(sc, sc, sc);
    mesh.position.y = 34;
    g.add(mesh);

    const trail = new THREE.Mesh(sh.trailGeo, trailMat);
    trail.scale.set(sc * 0.9, sc * 0.9, sc * 1.15);
    trail.position.set(0, 34, -sc * 0.15);
    g.add(trail);

    const ribbon = new THREE.Mesh(sh.ribbonGeo, ribMat);
    ribbon.rotation.x = -Math.PI / 2;
    ribbon.scale.set(sc * 0.45, sc * 2.5, sc * 0.45);
    ribbon.position.set(0, 34, -sc * 0.2);
    g.add(ribbon);

    const rings = [];
    for (let i = 0; i < ringsN; i++) {
      const rm = makeRibbonMat(i === 0 ? c1 : c2, cCore);
      mats.push(rm);
      const rMesh = new THREE.Mesh(sh.ringGeo, rm);
      rMesh.scale.set(sc * (0.55 + i * 0.25), sc * (0.55 + i * 0.25), 1);
      rMesh.position.set(0, 34, -i * 14);
      g.add(rMesh);
      rings.push(rMesh);
    }

    const spCount = 18;
    const spInst = new THREE.InstancedMesh(sh.sparkQuadGeo, sparkMat, spCount);
    const rng = mulberry32(Math.floor(Math.random() * 99999) + 3);
    const spSeeds = Array.from({ length: spCount }, () => ({ a: rng() * Math.PI * 2, r: 8 + rng() * 18, z: -rng() * 70, sz: 8 + rng() * 10 }));
    g.add(spInst);

    const dummy = new THREE.Object3D();
    let elapsed = 0, disposed = false;
    const maxDur = (opts && opts.duration) || 1.25;
    return {
      group: g,
      get finished() { return disposed || elapsed >= maxDur; },
      update(dt) {
        if (disposed) return;
        elapsed += dt;
        bladeMat.uniforms.uTime.value = elapsed;
        ribMat.uniforms.uTime.value = elapsed;
        sparkMat.uniforms.uTime.value = elapsed;
        ribbon.rotation.y += dt * spin;
        mesh.rotation.z += dt * spin * 0.4;
        for (let i = 0; i < rings.length; i++) rings[i].rotation.z += dt * (i % 2 === 0 ? 12 : -14);
        for (let i = 0; i < spCount; i++) {
          const s = spSeeds[i];
          const a = s.a + elapsed * 8;
          dummy.position.set(Math.cos(a) * s.r, 34 + Math.sin(a) * s.r * 0.6, ((s.z - elapsed * 140) % 80));
          dummy.rotation.set(-0.6, 0, elapsed * 5);
          dummy.scale.set(s.sz, s.sz, s.sz);
          dummy.updateMatrix();
          spInst.setMatrixAt(i, dummy.matrix);
        }
        spInst.instanceMatrix.needsUpdate = true;
      },
      dispose() { if (!disposed) { disposed = true; disposeGroup(g, mats); } }
    };
  }

  /* ==================== 2. CHIRO-UPGRADED MELEE / DASH VFX ==================== */
  function createMeleeVFX(skillId, opts) {
    const sh = getShared();
    const g = new THREE.Group();
    const mats = [];
    const ang = (opts && opts.angle) || 0;
    const rad = (opts && opts.radius) || 125;
    const alt = !!(opts && opts.alt);
    const dur = (opts && opts.duration) || 0.52;

    let c1 = 0x8CF7EB, c2 = 0xFFE27A, cCore = 0xFFFFFF, themeId = 3, sparkN = 96;
    if (skillId === 'swordbreaker_rend_cleave') { c1 = 0xFF4D1A; c2 = 0xFFE075; cCore = 0xFFF4D6; themeId = 4; sparkN = 110; }
    else if (skillId === 'swordbreaker_titan_charge') { c1 = 0xFF3814; c2 = 0xFFC252; cCore = 0xFFF5DA; themeId = 4; sparkN = 130; }
    else if (skillId === 'windrider_tempest_dash') { c1 = 0x38E8FF; c2 = 0xFFE27A; cCore = 0xF0FFFF; themeId = 1; sparkN = 90; }

    // Dual-layer beveled crescent slash arcs
    const slashMat1 = makeErosionSlashMat(c1, cCore);
    const slashMat2 = makeErosionSlashMat(c2, cCore);
    const sealMat = makeSdfSealMat(themeId, c1, c2, cCore);
    const sparkMat = makeStarSparkMat(cCore, c2);
    const bladeMat = makeEnergyBladeMat(c1, c2, cCore);
    mats.push(slashMat1, slashMat2, sealMat, sparkMat, bladeMat);

    const sc = rad / 112;
    const sMesh1 = new THREE.Mesh(sh.slashGeo, slashMat1);
    sMesh1.scale.set(sc * 1.12, sc * 1.15, alt ? -sc * 1.12 : sc * 1.12);
    sMesh1.position.y = 32;
    g.add(sMesh1);

    const sMesh2 = new THREE.Mesh(sh.slashGeo, slashMat2);
    sMesh2.scale.set(sc * 0.85, sc * 0.9, alt ? -sc * 0.85 : sc * 0.85);
    sMesh2.position.y = 22;
    g.add(sMesh2);

    const seal = new THREE.Mesh(sh.planeGeo, sealMat);
    seal.rotation.x = -Math.PI / 2;
    seal.position.y = 2.5;
    seal.scale.set(rad * 0.95, rad * 0.95, 1);
    g.add(seal);

    // 4-point star-glint sparks
    const spInst = new THREE.InstancedMesh(sh.sparkQuadGeo, sparkMat, sparkN);
    const rng = mulberry32(Math.floor(Math.random() * 99999) + 11);
    const seeds = Array.from({ length: sparkN }, () => ({
      a: ang + (rng() - 0.5) * 2.4, r0: 14 + rng() * 38, spd: 140 + rng() * 280, y0: 14 + rng() * 32, vy: 50 + rng() * 120, sz: 10 + rng() * 16
    }));
    g.add(spInst);

    // Sculpted debris / lotus petals
    const debN = 32;
    const debInst = new THREE.InstancedMesh(sh.shardGeo, bladeMat, debN);
    g.add(debInst);

    const dummy = new THREE.Object3D();
    let elapsed = 0, disposed = false;
    return {
      group: g,
      get finished() { return disposed || elapsed >= dur; },
      update(dt) {
        if (disposed) return;
        elapsed += dt;
        const t = clamp01(elapsed / dur);
        const fade = 1 - smooth(0.45, 1.0, t);
        slashMat1.uniforms.uProg.value = t; slashMat1.uniforms.uAlpha.value = fade;
        slashMat2.uniforms.uProg.value = clamp01(t * 1.15); slashMat2.uniforms.uAlpha.value = fade * 0.9;
        sealMat.uniforms.uTime.value = elapsed; sealMat.uniforms.uAlpha.value = fade * 0.78;
        sparkMat.uniforms.uAlpha.value = fade;
        bladeMat.uniforms.uTime.value = elapsed; bladeMat.uniforms.uAlpha.value = fade;

        const sweep = (alt ? 1 : -1) * (t - 0.35) * 1.45;
        sMesh1.rotation.y = -ang + sweep;
        sMesh2.rotation.y = -ang + sweep * 1.18;

        for (let i = 0; i < sparkN; i++) {
          const s = seeds[i];
          const d = s.r0 + s.spd * easeOutCubic(t) * dur;
          dummy.position.set(Math.cos(s.a) * d, Math.max(4, s.y0 + s.vy * t - 85 * t * t), Math.sin(s.a) * d);
          dummy.rotation.set(-0.7, 0, t * 6);
          const scS = s.sz * (1 - t * 0.55);
          dummy.scale.set(scS, scS, scS);
          dummy.updateMatrix();
          spInst.setMatrixAt(i, dummy.matrix);
        }
        spInst.instanceMatrix.needsUpdate = true;

        for (let i = 0; i < debN; i++) {
          const s = seeds[i];
          const d = s.r0 + s.spd * 0.85 * easeOutCubic(t) * dur;
          dummy.position.set(Math.cos(s.a) * d, Math.max(4, s.y0 + s.vy * 1.1 * t - 110 * t * t), Math.sin(s.a) * d);
          dummy.rotation.set(t * 7, -s.a, t * 5);
          const scD = 12 * (1 - t * 0.5);
          dummy.scale.set(scD, scD * 1.6, scD);
          dummy.updateMatrix();
          debInst.setMatrixAt(i, dummy.matrix);
        }
        debInst.instanceMatrix.needsUpdate = true;
      },
      dispose() { if (!disposed) { disposed = true; disposeGroup(g, mats); } }
    };
  }

  /* ==================== 3. FULL 6-LAYER CHIRO GROUND AOE & ULTIMATE VFX ==================== */
  function createAreaVFX(skillId, opts) {
    const sh = getShared();
    const rad = (opts && opts.radius) || 175;
    const dur = (opts && opts.duration) || 2.1;

    // White Jade Sword Immortal Ultimate -> Full TenThousandSwordsVFX (jadeCelestial 1600 swords!)
    if (skillId === 'jade_ten_thousand_swords' && global.TenThousandSwordsVFX) {
      return global.TenThousandSwordsVFX.create({
        palette: 'jadeCelestial',
        swordCount: 1600,
        sparkCount: 640,
        speed: 0.78,
        trailLength: 1.25,
        glowIntensity: 1.38,
        convergenceRadius: 2.8,
        finaleMode: 'explode',
        radius: rad * 1.25
      });
    }

    const g = new THREE.Group();
    const mats = [];
    const rng = mulberry32(Math.floor(Math.random() * 99999) + 29);
    const dummy = new THREE.Object3D();

    // Palette & theme per skill
    let themeId = 0, c1 = 0x4CE67A, c2 = 0xFFE270, cCore = 0xF5FFE8;
    if (skillId === 'windrider_cyclone_vortex' || skillId === 'windrider_sky_sovereign_barrage') {
      themeId = 1; c1 = 0x38E8FF; c2 = 0xFFE27A; cCore = 0xF2FFFF;
    } else if (skillId === 'spellbreaker_dispel_mine' || skillId === 'spellbreaker_abyss_ballista') {
      themeId = 2; c1 = 0xB86BFF; c2 = 0xFF3E6C; cCore = 0xFFEAF6;
    } else if (skillId === 'jade_sword_array') {
      themeId = 3; c1 = 0x8CF7EB; c2 = 0xFFE075; cCore = 0xFFFFFF;
    } else if (skillId === 'swordbreaker_shatter_roar' || skillId === 'swordbreaker_cataclysm_cleave') {
      themeId = 4; c1 = 0xFF4D1A; c2 = 0xFFD452; cCore = 0xFFF5D8;
    }

    // LAYER 1: Multi-Ring Animated SDF Ground Seal
    const sealMat = makeSdfSealMat(themeId, c1, c2, cCore);
    mats.push(sealMat);
    const sealMesh = new THREE.Mesh(sh.planeGeo, sealMat);
    sealMesh.rotation.x = -Math.PI / 2;
    sealMesh.position.y = 2.6;
    sealMesh.scale.set(rad * 1.08, rad * 1.08, 1);
    g.add(sealMesh);

    // LAYER 6A: Double Fresnel Shockwave Cupola Domes + Blazing Energy Core
    const domeMat1 = makeFresnelDomeMat(c1, cCore);
    const domeMat2 = makeFresnelDomeMat(c2, cCore);
    const coreMat = makeEnergyBladeMat(c2, cCore, 0xFFFFFF);
    mats.push(domeMat1, domeMat2, coreMat);
    const dome1 = new THREE.Mesh(sh.domeGeo, domeMat1); dome1.position.y = 1; g.add(dome1);
    const dome2 = new THREE.Mesh(sh.domeGeo, domeMat2); dome2.position.y = 1; g.add(dome2);
    const coreMesh = new THREE.Mesh(sh.coreGeo, coreMat); coreMesh.position.y = 32; g.add(coreMesh);

    // LAYER 4: 4 Counter-Rotating Helical Banking Energy Ribbons
    const ribMatA = makeRibbonMat(c1, cCore);
    const ribMatB = makeRibbonMat(c2, cCore);
    mats.push(ribMatA, ribMatB);
    const ribbons = [];
    for (let k = 0; k < 4; k++) {
      const rb = new THREE.Mesh(sh.ribbonGeo, k % 2 === 0 ? ribMatA : ribMatB);
      rb.scale.set(rad * (0.55 + (k % 2) * 0.28), 210 + k * 25, rad * (0.55 + (k % 2) * 0.28));
      rb.rotation.y = (k / 4) * Math.PI * 2;
      g.add(rb);
      ribbons.push({ mesh: rb, dir: k % 2 === 0 ? 1 : -1, spd: 2.2 + k * 0.45 });
    }

    // LAYER 5: InstancedMesh 4-Point Star-Glint Sparks (220–320 per skill!)
    const isUlt = (skillId === 'swordbreaker_cataclysm_cleave' || skillId === 'windrider_sky_sovereign_barrage' || skillId === 'spellbreaker_abyss_ballista');
    const sparkCount = isUlt ? 300 : 200;
    const sparkMat = makeStarSparkMat(cCore, c2);
    mats.push(sparkMat);
    const sparkInst = new THREE.InstancedMesh(sh.sparkQuadGeo, sparkMat, sparkCount);
    const sparkSeeds = Array.from({ length: sparkCount }, () => ({
      a: rng() * Math.PI * 2, r: (0.12 + Math.sqrt(rng()) * 0.95) * rad, y0: rng() * 190,
      vy: 60 + rng() * 160, spd: 1.5 + rng() * 3.5, sz: 9 + rng() * 16
    }));
    g.add(sparkInst);

    // LAYER 2 & 3 & 6B: Bespoke Hero Sculpted InstancedMesh + Paired Motion Trails + Volumetric Beams
    const bladeMat = makeEnergyBladeMat(c1, c2, cCore);
    const trailMat = makeMotionTrailMat(c1, cCore);
    const beamMat = makeVolumetricBeamMat(c1, c2, cCore);
    mats.push(bladeMat, trailMat, beamMat);

    let heroInst = null, trailInst = null, heroSeeds = [], heroCount = 0;
    let pillars = [], funnelMesh = null, funnelMat = null, giantSword = null, centralBeam = null, radialRays = [];

    if (skillId === 'hunter_snare_trap') {
      heroCount = 28;
      heroInst = new THREE.InstancedMesh(sh.shardGeo, bladeMat, heroCount);
      for (let i = 0; i < heroCount; i++) {
        const a = (i / heroCount) * Math.PI * 2 + rng() * 0.15;
        heroSeeds.push({ a, r: (i < 16 ? 0.86 : 0.46) * rad, h: 48 + rng() * 34, tilt: 0.25 + rng() * 0.18 });
      }
      g.add(heroInst);
    } else if (skillId === 'hunter_arrow_rain' || skillId === 'windrider_sky_sovereign_barrage') {
      heroCount = isUlt ? 160 : 100;
      heroInst = new THREE.InstancedMesh(sh.arrowGeo, bladeMat, heroCount);
      trailInst = new THREE.InstancedMesh(sh.trailGeo, trailMat, heroCount);
      for (let i = 0; i < heroCount; i++) {
        const a = rng() * Math.PI * 2;
        const r = Math.sqrt(rng()) * rad * 0.96;
        heroSeeds.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, phase: rng() * 0.75, h0: 320 + rng() * 160, sc: 24 + rng() * 16 });
      }
      g.add(heroInst); g.add(trailInst);
      // Sky portal seal + central storm beam
      const skySeal = new THREE.Mesh(sh.planeGeo, sealMat);
      skySeal.rotation.x = -Math.PI / 2; skySeal.position.y = 260; skySeal.scale.set(rad * 0.88, rad * 0.88, 1); g.add(skySeal);
      centralBeam = new THREE.Mesh(sh.beamGeo, beamMat);
      centralBeam.scale.set(rad * 0.36, 280, rad * 0.36); centralBeam.position.y = 140; g.add(centralBeam);
    } else if (skillId === 'windrider_cyclone_vortex') {
      funnelMat = makeCycloneFunnelMat(c1, cCore);
      mats.push(funnelMat);
      funnelMesh = new THREE.Mesh(sh.funnelGeo, funnelMat);
      funnelMesh.scale.set(rad * 0.74, 240, rad * 0.74); funnelMesh.position.y = 120; g.add(funnelMesh);

      heroCount = 96;
      heroInst = new THREE.InstancedMesh(sh.arrowGeo, bladeMat, heroCount);
      trailInst = new THREE.InstancedMesh(sh.trailGeo, trailMat, heroCount);
      for (let i = 0; i < heroCount; i++) {
        heroSeeds.push({ a0: rng() * Math.PI * 2, h: rng() * 230, spd: 4.0 + rng() * 4.5, rFrac: 0.25 + rng() * 0.78, sc: 18 + rng() * 12 });
      }
      g.add(heroInst); g.add(trailInst);
    } else if (skillId === 'spellbreaker_dispel_mine') {
      heroCount = 6;
      heroInst = new THREE.InstancedMesh(sh.shardGeo, bladeMat, heroCount);
      for (let i = 0; i < heroCount; i++) {
        const a = (i / 6) * Math.PI * 2;
        heroSeeds.push({ a, r: rad * 0.86, h: 115 });
        const pil = new THREE.Mesh(sh.beamGeo, beamMat);
        pil.scale.set(20, 220, 20); pil.position.set(Math.cos(a) * rad * 0.86, 110, Math.sin(a) * rad * 0.86);
        g.add(pil); pillars.push({ mesh: pil, a0: a, r: rad * 0.86 });
      }
      g.add(heroInst);
      centralBeam = new THREE.Mesh(sh.beamGeo, beamMat);
      centralBeam.scale.set(rad * 0.34, 260, rad * 0.34); centralBeam.position.y = 130; g.add(centralBeam);
    } else if (skillId === 'spellbreaker_abyss_ballista') {
      centralBeam = new THREE.Mesh(sh.beamGeo, beamMat);
      centralBeam.scale.set(rad * 0.56, 360, rad * 0.56); centralBeam.position.y = 180; g.add(centralBeam);
      heroCount = 120;
      heroInst = new THREE.InstancedMesh(sh.boltGeo, bladeMat, heroCount);
      trailInst = new THREE.InstancedMesh(sh.trailGeo, trailMat, heroCount);
      for (let i = 0; i < heroCount; i++) {
        const a = rng() * Math.PI * 2;
        heroSeeds.push({ a, r0: rad * (0.7 + rng() * 0.6), spd: 120 + rng() * 280, y0: 24 + rng() * 180, sc: 20 + rng() * 16 });
      }
      g.add(heroInst); g.add(trailInst);
      for (let k = 0; k < 6; k++) {
        const ray = new THREE.Mesh(sh.beamGeo, beamMat);
        ray.scale.set(16, rad * 1.4, 16);
        ray.rotation.z = Math.PI * 0.36;
        ray.rotation.y = (k / 6) * Math.PI * 2;
        ray.position.y = 48;
        g.add(ray); radialRays.push(ray);
      }
    } else if (skillId === 'jade_sword_array') {
      heroCount = 12;
      heroInst = new THREE.InstancedMesh(sh.jadeSwordGeo, bladeMat, heroCount);
      for (let i = 0; i < heroCount; i++) {
        const a = (i / 12) * Math.PI * 2;
        heroSeeds.push({ a, r: rad * 0.82, phase: (i % 3) * 0.33 });
        const pil = new THREE.Mesh(sh.beamGeo, beamMat);
        pil.scale.set(18, 220, 18); pil.position.set(Math.cos(a) * rad * 0.82, 110, Math.sin(a) * rad * 0.82);
        g.add(pil); pillars.push({ mesh: pil, a0: a, r: rad * 0.82 });
      }
      g.add(heroInst);
      centralBeam = new THREE.Mesh(sh.beamGeo, beamMat);
      centralBeam.scale.set(rad * 0.32, 260, rad * 0.32); centralBeam.position.y = 130; g.add(centralBeam);
    } else if (skillId === 'swordbreaker_shatter_roar') {
      heroCount = 16;
      heroInst = new THREE.InstancedMesh(sh.greatswordGeo, bladeMat, heroCount);
      for (let i = 0; i < heroCount; i++) {
        const a = (i / 16) * Math.PI * 2;
        heroSeeds.push({ a, r: rad * 0.85 });
        const pil = new THREE.Mesh(sh.beamGeo, beamMat);
        pil.scale.set(22, 210, 22); pil.position.set(Math.cos(a) * rad * 0.85, 105, Math.sin(a) * rad * 0.85);
        g.add(pil); pillars.push({ mesh: pil, a0: a, r: rad * 0.85 });
      }
      g.add(heroInst);
    } else if (skillId === 'swordbreaker_cataclysm_cleave') {
      // Colossal Spectral Molten-Obsidian Notched Greatsword + Sky Beam + 6 Radial Rupture Rays + 180 Orbiting Blade Shards & Trails!
      giantSword = new THREE.Mesh(sh.greatswordGeo, bladeMat);
      giantSword.scale.set(rad * 0.95, rad * 1.25, rad * 0.95);
      giantSword.position.y = 380;
      g.add(giantSword);

      centralBeam = new THREE.Mesh(sh.beamGeo, beamMat);
      centralBeam.scale.set(rad * 0.52, 380, rad * 0.52); centralBeam.position.y = 190; g.add(centralBeam);

      for (let k = 0; k < 6; k++) {
        const ray = new THREE.Mesh(sh.beamGeo, beamMat);
        ray.scale.set(22, rad * 1.5, 22);
        ray.rotation.z = Math.PI * 0.42;
        ray.rotation.y = (k / 6) * Math.PI * 2;
        ray.position.y = 26;
        g.add(ray); radialRays.push(ray);
      }

      heroCount = 180;
      heroInst = new THREE.InstancedMesh(sh.shardGeo, bladeMat, heroCount);
      trailInst = new THREE.InstancedMesh(sh.trailGeo, trailMat, heroCount);
      for (let i = 0; i < heroCount; i++) {
        const a = rng() * Math.PI * 2;
        heroSeeds.push({ a, r0: rad * (0.2 + rng() * 0.85), spd: 120 + rng() * 320, vy: 140 + rng() * 280, sc: 12 + rng() * 16 });
      }
      g.add(heroInst); g.add(trailInst);
    }

    let elapsed = 0, disposed = false;
    return {
      group: g,
      get finished() { return disposed || elapsed >= dur; },
      update(dt) {
        if (disposed) return;
        elapsed += dt;
        const t = clamp01(elapsed / dur);
        const fade = smooth(0.0, 0.08, t) * (1 - smooth(0.84, 1.0, t));

        sealMat.uniforms.uTime.value = elapsed; sealMat.uniforms.uAlpha.value = fade * 0.98;
        bladeMat.uniforms.uTime.value = elapsed; bladeMat.uniforms.uAlpha.value = fade;
        trailMat.uniforms.uAlpha.value = fade * 0.78;
        beamMat.uniforms.uTime.value = elapsed; beamMat.uniforms.uAlpha.value = fade * 0.92;
        ribMatA.uniforms.uTime.value = elapsed; ribMatA.uniforms.uAlpha.value = fade * 0.85;
        ribMatB.uniforms.uTime.value = elapsed; ribMatB.uniforms.uAlpha.value = fade * 0.85;
        sparkMat.uniforms.uTime.value = elapsed; sparkMat.uniforms.uAlpha.value = fade;
        coreMat.uniforms.uTime.value = elapsed; coreMat.uniforms.uAlpha.value = fade;

        // Double beat Fresnel shockwave domes (opening wave + climax wave!)
        const d1P = clamp01(t * 2.4);
        const d1S = rad * (0.2 + 1.05 * easeOutCubic(d1P));
        dome1.scale.set(d1S, d1S * 0.65, d1S);
        domeMat1.uniforms.uAlpha.value = (1 - d1P) * 0.88;

        const d2P = clamp01((t - 0.58) / 0.42);
        const d2S = rad * (0.18 + 1.25 * easeOutCubic(d2P));
        dome2.scale.set(d2S, d2S * 0.72, d2S);
        domeMat2.uniforms.uAlpha.value = (d2P > 0 ? (1 - d2P) * 0.96 : 0);

        const cSc = rad * (0.14 + 0.10 * Math.sin(elapsed * 12)) * fade;
        coreMesh.scale.set(cSc, cSc, cSc);
        coreMesh.rotation.y += dt * 3.5;

        for (const rb of ribbons) rb.mesh.rotation.y += dt * rb.spd * rb.dir;
        if (funnelMat) { funnelMat.uniforms.uTime.value = elapsed; funnelMat.uniforms.uAlpha.value = fade * 0.92; }
        if (centralBeam) {
          const bw = rad * (0.28 + 0.22 * Math.sin(elapsed * 16));
          centralBeam.scale.set(bw, 320, bw);
        }
        for (const ray of radialRays) ray.rotation.y += dt * 0.9;
        for (const pil of pillars) {
          const a = pil.a0 + elapsed * (skillId === 'jade_sword_array' ? 1.1 : 0.85);
          pil.mesh.position.set(Math.cos(a) * pil.r, 110, Math.sin(a) * pil.r);
        }
        if (giantSword) {
          const dropT = easeInExpo(clamp01(t / 0.24));
          giantSword.position.y = 390 * (1 - dropT) + 78;
        }

        // Layer 5: Update 4-point star-glint sparks
        for (let i = 0; i < sparkCount; i++) {
          const s = sparkSeeds[i];
          const a = s.a + elapsed * s.spd;
          const y = (s.y0 + elapsed * s.vy) % 240;
          const r = s.r * (0.75 + 0.35 * Math.sin(t * Math.PI));
          dummy.position.set(Math.cos(a) * r, y + 6, Math.sin(a) * r);
          dummy.rotation.set(-0.65, 0, elapsed * 4 + i);
          const scS = s.sz * fade;
          dummy.scale.set(scS, scS, scS);
          dummy.updateMatrix();
          sparkInst.setMatrixAt(i, dummy.matrix);
        }
        sparkInst.instanceMatrix.needsUpdate = true;

        // Layer 2 & 3: Update Hero InstancedMesh & Paired Trails
        if (heroInst) {
          if (skillId === 'hunter_snare_trap') {
            const pop = easeOutCubic(clamp01(t / 0.16));
            for (let i = 0; i < heroCount; i++) {
              const s = heroSeeds[i];
              dummy.position.set(Math.cos(s.a) * s.r, 0, Math.sin(s.a) * s.r);
              dummy.rotation.set(Math.sin(s.a) * s.tilt, -s.a, -Math.cos(s.a) * s.tilt);
              dummy.scale.set(26, s.h * pop * fade, 26);
              dummy.updateMatrix();
              heroInst.setMatrixAt(i, dummy.matrix);
            }
          } else if (skillId === 'hunter_arrow_rain' || skillId === 'windrider_sky_sovereign_barrage') {
            for (let i = 0; i < heroCount; i++) {
              const s = heroSeeds[i];
              const lt = ((t * 1.55 - s.phase) % 0.52 + 0.52) % 0.52 / 0.52;
              const y = s.h0 * (1 - lt);
              dummy.position.set(s.x, Math.max(4, y), s.z);
              dummy.rotation.set(Math.PI / 2, 0, 0);
              const scA = s.sc * fade;
              dummy.scale.set(scA, scA, scA);
              dummy.updateMatrix();
              heroInst.setMatrixAt(i, dummy.matrix);
              if (trailInst) {
                dummy.scale.set(scA * 0.9, scA * 0.9, scA * 1.6);
                dummy.updateMatrix();
                trailInst.setMatrixAt(i, dummy.matrix);
              }
            }
          } else if (skillId === 'windrider_cyclone_vortex') {
            for (let i = 0; i < heroCount; i++) {
              const s = heroSeeds[i];
              const a = s.a0 + elapsed * s.spd;
              const y = (s.h + elapsed * 160) % 230;
              const r = rad * s.rFrac * (0.32 + (y / 230) * 0.76);
              dummy.position.set(Math.cos(a) * r, y + 10, Math.sin(a) * r);
              dummy.rotation.set(0.25, -a, 0);
              const scA = s.sc * fade;
              dummy.scale.set(scA, scA, scA);
              dummy.updateMatrix();
              heroInst.setMatrixAt(i, dummy.matrix);
              if (trailInst) {
                dummy.scale.set(scA * 0.85, scA * 0.85, scA * 1.45);
                dummy.updateMatrix();
                trailInst.setMatrixAt(i, dummy.matrix);
              }
            }
          } else if (skillId === 'spellbreaker_dispel_mine') {
            for (let i = 0; i < heroCount; i++) {
              const s = heroSeeds[i];
              const a = s.a + elapsed * 0.85;
              dummy.position.set(Math.cos(a) * s.r, 14 + Math.sin(elapsed * 4 + i) * 12, Math.sin(a) * s.r);
              dummy.rotation.set(0, -a, 0);
              dummy.scale.set(32 * fade, s.h * fade, 32 * fade);
              dummy.updateMatrix();
              heroInst.setMatrixAt(i, dummy.matrix);
            }
          } else if (skillId === 'spellbreaker_abyss_ballista') {
            for (let i = 0; i < heroCount; i++) {
              const s = heroSeeds[i];
              // Converge inward (anticipation) then burst outward!
              const d = (t < 0.35) ? s.r0 * (1 - t / 0.35 * 0.75) : s.r0 * 0.25 + s.spd * easeOutCubic((t - 0.35) / 0.65);
              dummy.position.set(Math.cos(s.a) * d, s.y0 * (1 - t * 0.35), Math.sin(s.a) * d);
              dummy.rotation.set(0, Math.atan2(Math.cos(s.a), Math.sin(s.a)), t * 5);
              const scB = s.sc * fade;
              dummy.scale.set(scB, scB, scB);
              dummy.updateMatrix();
              heroInst.setMatrixAt(i, dummy.matrix);
              if (trailInst) {
                dummy.scale.set(scB * 0.9, scB * 0.9, scB * 1.6);
                dummy.updateMatrix();
                trailInst.setMatrixAt(i, dummy.matrix);
              }
            }
          } else if (skillId === 'jade_sword_array') {
            for (let i = 0; i < heroCount; i++) {
              const s = heroSeeds[i];
              const a = s.a + elapsed * 1.1;
              const plunge = Math.abs(Math.sin(elapsed * 3.8 + s.phase * 6.28));
              dummy.position.set(Math.cos(a) * s.r, 38 + plunge * 110, Math.sin(a) * s.r);
              dummy.rotation.set(Math.PI / 2, 0, a);
              const scS = 64 * fade;
              dummy.scale.set(scS, scS, scS);
              dummy.updateMatrix();
              heroInst.setMatrixAt(i, dummy.matrix);
            }
          } else if (skillId === 'swordbreaker_shatter_roar') {
            const pop = easeOutCubic(clamp01(t / 0.18));
            for (let i = 0; i < heroCount; i++) {
              const s = heroSeeds[i];
              dummy.position.set(Math.cos(s.a) * s.r, 64 * pop, Math.sin(s.a) * s.r);
              dummy.rotation.set(0, -s.a, 0);
              const scS = 78 * pop * fade;
              dummy.scale.set(scS, scS, scS);
              dummy.updateMatrix();
              heroInst.setMatrixAt(i, dummy.matrix);
            }
          } else if (skillId === 'swordbreaker_cataclysm_cleave') {
            // Beat 1 (0..0.24): spiral inward; Beat 2..4 (0.24..1.0): explosive volcanic blade eruption!
            for (let i = 0; i < heroCount; i++) {
              const s = heroSeeds[i];
              let d, y, ang = s.a + elapsed * 2.4;
              if (t < 0.24) {
                const k = t / 0.24;
                d = s.r0 * (1.15 - k * 0.85);
                y = 30 + (1 - k) * 140;
              } else {
                const bt = (t - 0.24) / 0.76;
                d = s.r0 * 0.3 + s.spd * easeOutCubic(bt);
                y = Math.max(6, s.vy * bt - 210 * bt * bt);
              }
              dummy.position.set(Math.cos(ang) * d, y, Math.sin(ang) * d);
              dummy.rotation.set(t * 7, -ang, t * 5);
              const scS = s.sc * fade;
              dummy.scale.set(scS, scS * 1.7, scS);
              dummy.updateMatrix();
              heroInst.setMatrixAt(i, dummy.matrix);
              if (trailInst) {
                dummy.scale.set(scS * 0.85, scS * 0.85, scS * 1.6);
                dummy.updateMatrix();
                trailInst.setMatrixAt(i, dummy.matrix);
              }
            }
          }
          heroInst.instanceMatrix.needsUpdate = true;
          if (trailInst) trailInst.instanceMatrix.needsUpdate = true;
        }
      },
      dispose() { if (!disposed) { disposed = true; disposeGroup(g, mats); } }
    };
  }

  const SKILL_IDS = new Set([
    'hunter_quick_shot', 'hunter_split_volley', 'hunter_snare_trap', 'hunter_arrow_rain',
    'windrider_gale_arrow', 'windrider_tempest_dash', 'windrider_cyclone_vortex', 'windrider_sky_sovereign_barrage',
    'spellbreaker_null_bolt', 'spellbreaker_seal_salvo', 'spellbreaker_dispel_mine', 'spellbreaker_abyss_ballista',
    'jade_immortal_arc', 'jade_dragon_pierce', 'jade_sword_array', 'jade_ten_thousand_swords',
    'swordbreaker_rend_cleave', 'swordbreaker_titan_charge', 'swordbreaker_shatter_roar', 'swordbreaker_cataclysm_cleave'
  ]);
  const PROJ_IDS = new Set([
    'hunter_quick_shot', 'hunter_split_volley',
    'windrider_gale_arrow', 'windrider_tempest_dash',
    'spellbreaker_null_bolt', 'spellbreaker_seal_salvo',
    'jade_dragon_pierce'
  ]);
  const MELEE_IDS = new Set([
    'jade_immortal_arc', 'swordbreaker_rend_cleave', 'swordbreaker_titan_charge'
  ]);


  /* ==================== SWORD IMMORTAL SKILL 2: 御劍凌空斬 (USER-TUNED PRESET) ==================== */
  const JADE_SWORD_FLIGHT_PRESET = {
    skillId: 'jade_dragon_pierce',
    skillName: '御劍凌空斬',
    bloomStrength: 0.46,
    glow: 1.20,
    swordScale: 1.10,
    slashScale: 1.10,
    speed: 1.50,
    colors: { deep: 0x0d9491, mid: 0x5eeae1, hot: 0xf0fdfb, gold: 0xfdeb8a, voidEdge: 0x818cf8 }
  };

  function buildGiantJadeSwordGeo() {
    const p = [], u = [];
    const pushT = (a, b, c, ua, ub, uc) => {
      p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      u.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
    };
    // Broad sculpted beveled White-Jade Giant Sword along +Z (length ~165 units when scaled)
    pushT([0, 0.12, -2.2], [0, 0.08, 3.0], [ 0.52, 0.02, -2.2], [0, 0.5], [0.8, 0.5], [0, 1]);
    pushT([0, 0.08,  3.0], [ 0.40, 0.02, 3.0], [ 0.52, 0.02, -2.2], [0.8, 0.5], [0.8, 1], [0, 1]);
    pushT([0, 0.12, -2.2], [-0.52, 0.02, -2.2], [0, 0.08, 3.0], [0, 0.5], [0, 0], [0.8, 0.5]);
    pushT([0, 0.08,  3.0], [-0.52, 0.02, -2.2], [-0.40, 0.02, 3.0], [0.8, 0.5], [0, 0], [0.8, 0]);
    pushT([0, 0.08,  3.0], [0, 0.0, 4.35], [ 0.40, 0.02, 3.0], [0.8, 0.5], [1, 0.5], [0.8, 1]);
    pushT([0, 0.08,  3.0], [-0.40, 0.02, 3.0], [0, 0.0, 4.35], [0.8, 0.5], [0.8, 0], [1, 0.5]);
    // Bottom bevels
    pushT([0, -0.12, -2.2], [ 0.52, -0.02, -2.2], [0, -0.08, 3.0], [0, 0.5], [0, 1], [0.8, 0.5]);
    pushT([0, -0.08,  3.0], [ 0.52, -0.02, -2.2], [ 0.40, -0.02, 3.0], [0.8, 0.5], [0, 1], [0.8, 1]);
    pushT([0, -0.12, -2.2], [0, -0.08, 3.0], [-0.52, -0.02, -2.2], [0, 0.5], [0.8, 0.5], [0, 0]);
    pushT([0, -0.08,  3.0], [-0.40, -0.02, 3.0], [-0.52, -0.02, -2.2], [0.8, 0.5], [0.8, 0], [0, 0]);
    pushT([0, -0.08,  3.0], [ 0.40, -0.02, 3.0], [0, 0.0, 4.35], [0.8, 0.5], [0.8, 1], [1, 0.5]);
    pushT([0, -0.08,  3.0], [0, 0.0, 4.35], [-0.40, -0.02, 3.0], [0.8, 0.5], [1, 0.5], [0.8, 0]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    g.computeVertexNormals();
    return g;
  }

  function buildHorizontalSlashArcGeo(rIn, rOut, span, segs) {
    const p = [], u = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const a = -span * 0.5 + t * span;
      const w = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const ri = rIn + (rOut - rIn) * (1.0 - w) * 0.60;
      const yTilt = Math.sin(a) * 14.0;
      p.push(Math.sin(a) * ri, yTilt, Math.cos(a) * ri); u.push(t, 0);
      p.push(Math.sin(a) * rOut, yTilt, Math.cos(a) * rOut); u.push(t, 1);
    }
    for (let i = 0; i < segs; i++) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  // Curved 3D spatial rift ribbon following the horizontal slash arc, tilted toward isometric camera
  function buildCurvedVoidRiftGeo(radius, span, height, segs, tiltRad) {
    const p = [], u = [], idx = [];
    const halfH = height * 0.5;
    const ct = Math.cos(tiltRad), st = Math.sin(tiltRad);
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const a = -span * 0.5 + t * span;
      const sa = Math.sin(a), ca = Math.cos(a);
      const yTilt = sa * 14.0;
      const cx = sa * radius, cz = ca * radius;
      // Bottom & top edges tilted outward along radial normal so isometric camera sees full dimensional depth
      p.push(cx - sa * halfH * st, yTilt - halfH * ct, cz - ca * halfH * st); u.push(t, 0);
      p.push(cx + sa * halfH * st, yTilt + halfH * ct, cz + ca * halfH * st); u.push(t, 1);
    }
    for (let i = 0; i < segs; i++) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  // Faceted angular obsidian/glass-prism crystal sliver for floating shattered-space shards
  function buildVoidShardGeo() {
    const p = [];
    const pushT = (a, b, c) => p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    const top = [0, 1.35, 0.08], bot = [0, -1.05, -0.05];
    const v0 = [-0.42, 0.10, 0.14], v1 = [0.38, 0.22, 0.16], v2 = [0.12, -0.15, -0.28];
    pushT(top, v0, v1); pushT(top, v1, v2); pushT(top, v2, v0);
    pushT(bot, v1, v0); pushT(bot, v2, v1); pushT(bot, v0, v2);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    return g;
  }

  let _sfShared = null;
  function getSwordFlightShared() {
    if (_sfShared) return _sfShared;
    _sfShared = {
      swordGeo: buildGiantJadeSwordGeo(),
      guardGeo: new THREE.BoxGeometry(1.65, 0.30, 0.36),
      hiltGeo: new THREE.CylinderGeometry(0.12, 0.14, 1.35, 8),
      coneGeo: new THREE.CylinderGeometry(0.45, 1.55, 2.8, 20, 1, true),
      slashCoreGeo: buildHorizontalSlashArcGeo(45, 195, Math.PI * 1.38, 44),
      slashOuterGeo: buildHorizontalSlashArcGeo(28, 224, Math.PI * 1.44, 44),
      riftCoreGeo: buildCurvedVoidRiftGeo(152, Math.PI * 1.18, 92, 64, 0.78),
      riftHaloGeo: buildCurvedVoidRiftGeo(152, Math.PI * 1.26, 142, 64, 0.78),
      voidShardGeo: buildVoidShardGeo(),
      ringGeo: new THREE.PlaneGeometry(240, 240),
      sparkGeo: new THREE.PlaneGeometry(6, 22)
    };
    _sfShared.hiltGeo.rotateX(Math.PI / 2);
    _sfShared.coneGeo.rotateX(Math.PI / 2);
    _sfShared.ringGeo.rotateX(-Math.PI / 2);
    return _sfShared;
  }

  function createSwordFlightVFX(opts) {
    const sf = getSwordFlightShared();
    const o = opts || {};
    const pr = JADE_SWORD_FLIGHT_PRESET;
    const cols = pr.colors;
    const sx = o.sx || 0, sy = o.sy || 0, tx = o.tx || 0, ty = o.ty || 0;
    const dx = tx - sx, dy = ty - sy;
    const yaw = Math.atan2(dx, dy);
    const totalDur = o.duration || (1.95 / pr.speed);
    const slashRadScale = ((o.radius || 175) / 175) * pr.slashScale;
    const g = new THREE.Group();
    const mats = [];
    const track = (m) => { mats.push(m); return m; };

    // 1. Giant White-Jade Flying Sword (custom GLSL jade + glowing gold fuller veins)
    const jadeMat = track(new THREE.ShaderMaterial({
      transparent: true, depthWrite: true, side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 }, uAlpha: { value: 1 }, uGlow: { value: pr.glow },
        uDeep: { value: new THREE.Color(cols.deep) },
        uMid:  { value: new THREE.Color(cols.mid) },
        uHot:  { value: new THREE.Color(cols.hot) },
        uGold: { value: new THREE.Color(cols.gold) }
      },
      vertexShader: `
        varying vec2 vUv; varying vec3 vN, vV;
        void main(){
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        precision mediump float;
        varying vec2 vUv; varying vec3 vN, vV;
        uniform float uTime, uAlpha, uGlow;
        uniform vec3 uDeep, uMid, uHot, uGold;
        void main(){
          float ndv = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
          float fres = pow(1.0 - ndv, 2.2);
          float fuller = smoothstep(0.18, 0.0, abs(vUv.y - 0.5));
          float pulse = 0.5 + 0.5 * sin(vUv.x * 22.0 - uTime * 9.0);
          vec3 base = mix(uMid, uHot, 0.55 + 0.35 * ndv);
          vec3 em = mix(uMid, uGold, fuller * pulse) * (0.45 + fuller * 1.45 + fres * 0.95) * uGlow;
          gl_FragColor = vec4(base * 0.72 + em, uAlpha);
        }`
    }));

    const swordGroup = new THREE.Group();
    swordGroup.add(new THREE.Mesh(sf.swordGeo, jadeMat));
    const guardM = new THREE.Mesh(sf.guardGeo, jadeMat); guardM.position.set(0, 0, -2.35); swordGroup.add(guardM);
    const hiltM = new THREE.Mesh(sf.hiltGeo, jadeMat); hiltM.position.set(0, 0, -3.15); swordGroup.add(hiltM);
    swordGroup.rotation.y = yaw;
    g.add(swordGroup);

    // 2. Sonic Wind-Cones trailing the flying giant sword
    const coneMat = track(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 }, uAlpha: { value: 0 }, uGlow: { value: pr.glow },
        uMid: { value: new THREE.Color(cols.mid) }, uHot: { value: new THREE.Color(cols.hot) }
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        precision mediump float; varying vec2 vUv;
        uniform float uTime, uAlpha, uGlow; uniform vec3 uMid, uHot;
        void main(){
          float v = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
          float wave = 0.55 + 0.45 * sin(vUv.x * 24.0 + vUv.y * 12.0 - uTime * 18.0);
          gl_FragColor = vec4(mix(uMid, uHot, wave) * 1.65 * uGlow, v * wave * uAlpha);
        }`
    }));
    const cones = [];
    for (let i = 0; i < 3; i++) {
      const cm = new THREE.Mesh(sf.coneGeo, coneMat);
      cm.scale.setScalar((26 + i * 11) * pr.swordScale);
      cm.rotation.y = yaw;
      g.add(cm);
      cones.push(cm);
    }

    // 3. Landing Impact Shockwave Seal at (tx, ty)
    const landMat = track(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uAlpha: { value: 0 }, uGlow: { value: pr.glow },
        uMid: { value: new THREE.Color(cols.mid) }, uGold: { value: new THREE.Color(cols.gold) }
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        precision mediump float; varying vec2 vUv;
        uniform float uAlpha, uGlow; uniform vec3 uMid, uGold;
        void main(){
          vec2 p = vUv * 2.0 - 1.0; float r = length(p);
          if (r > 1.0) discard;
          float a = atan(p.y, p.x);
          float ring = smoothstep(0.08, 0.0, abs(r - 0.82));
          float spk = pow(abs(cos(a * 8.0)), 8.0) * smoothstep(0.25, 0.82, r) * smoothstep(0.95, 0.82, r);
          gl_FragColor = vec4(mix(uMid, uGold, ring) * 1.9 * uGlow, clamp((ring * 1.35 + spk * 0.7) * uAlpha, 0.0, 1.0));
        }`
    }));
    const landMesh = new THREE.Mesh(sf.ringGeo, landMat);
    landMesh.position.set(tx, 3.2, ty);
    g.add(landMesh);

    // 4. Massive 240-deg Horizontal Void-Rending Crescent Sword Arc
    function makeSlashMat(isCore) {
      return track(new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        uniforms: {
          uProg: { value: 0 }, uAlpha: { value: 0 }, uGlow: { value: pr.glow },
          uC1: { value: new THREE.Color(isCore ? cols.mid : cols.deep) },
          uC2: { value: new THREE.Color(isCore ? cols.hot : cols.gold) }
        },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          precision mediump float; varying vec2 vUv;
          uniform float uProg, uAlpha, uGlow; uniform vec3 uC1, uC2;
          void main(){
            float lead = 1.0 - smoothstep(0.0, 0.14, vUv.x - uProg);
            float tail = smoothstep(0.0, 0.36, vUv.x - (uProg - 0.78));
            float edge = smoothstep(0.62, 0.98, vUv.y);
            float body = smoothstep(0.08, 0.85, vUv.y);
            float ends = smoothstep(0.0, 0.10, vUv.x) * smoothstep(1.0, 0.90, vUv.x);
            float m = (edge * 1.55 + body * 0.65) * lead * tail * ends;
            vec3 col = mix(uC1, uC2, clamp(edge + 0.25, 0.0, 1.0)) * (2.35 * uGlow);
            gl_FragColor = vec4(col, clamp(m * uAlpha, 0.0, 1.0));
          }`
      }));
    }
    const slashGroup = new THREE.Group();
    slashGroup.position.set(tx, 46, ty);
    slashGroup.rotation.y = yaw;
    const slashCoreMat = makeSlashMat(true);
    const slashOuterMat = makeSlashMat(false);
    slashGroup.add(new THREE.Mesh(sf.slashCoreGeo, slashCoreMat));
    slashGroup.add(new THREE.Mesh(sf.slashOuterGeo, slashOuterMat));
    g.add(slashGroup);

    // 5. AAA Curved Parallax Cosmic Void Rift Tear (3 Layers: Deep-Space Parallax Core + Additive Void-Lightning Halo + 3D Shattered Reality Shards)
    const riftCoreMat = track(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 }, uOpen: { value: 0 }, uGlow: { value: pr.glow },
        uDeep: { value: new THREE.Color(cols.deep) },
        uMid: { value: new THREE.Color(cols.mid) },
        uVoidEdge: { value: new THREE.Color(cols.voidEdge) },
        uHot: { value: new THREE.Color(cols.hot) },
        uGold: { value: new THREE.Color(cols.gold) }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vViewDir;
        void main(){
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        precision highp float;
        varying vec2 vUv;
        varying vec3 vViewDir;
        uniform float uTime, uOpen, uGlow;
        uniform vec3 uDeep, uMid, uVoidEdge, uHot, uGold;

        float hash21(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }
        float vnoise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i), b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }
        float fbm3(vec2 p) {
          float v = 0.0, a = 0.5;
          mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
          for (int i = 0; i < 3; i++) {
            v += a * vnoise(p);
            p = rot * p * 2.04 + vec2(11.3, 7.1);
            a *= 0.5;
          }
          return v;
        }
        float ridged3(vec2 p) {
          float v = 0.0, a = 0.52;
          mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
          for (int i = 0; i < 3; i++) {
            float n = 1.0 - abs(vnoise(p) * 2.0 - 1.0);
            v += a * n * n;
            p = rot * p * 2.15 + vec2(4.7, 9.2);
            a *= 0.5;
          }
          return v;
        }
        float starLayer(vec2 uv, float t) {
          vec2 gv = fract(uv) - 0.5;
          vec2 id = floor(uv);
          float rnd = hash21(id);
          if (rnd < 0.72) return 0.0;
          vec2 off = vec2(hash21(id + 13.7), hash21(id + 29.3)) - 0.5;
          float d = length(gv - off * 0.68);
          float tw = 0.55 + 0.45 * sin(t * (3.0 + rnd * 6.0) + rnd * 31.4);
          return smoothstep(0.11, 0.015, d) * tw;
        }

        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          // Razor-sharp fractal shattered-glass edge profile
          float macroJag = (fbm3(vec2(p.x * 5.2, uTime * 0.45)) - 0.5) * 0.24;
          float microJag = (ridged3(vec2(p.x * 16.5 - uTime * 0.65, 2.3)) - 0.45) * 0.13;
          float arch = 1.0 - smoothstep(0.03, 0.96, abs(p.x));
          float halfO = pow(arch, 0.72) * 0.46 * uOpen;
          float yd = abs(p.y + macroJag + microJag);
          float d = yd - halfO;

          float inside = 1.0 - smoothstep(-0.018, 0.022, d);

          // Parallax 3D Cosmic Abyss Interior (view-space shifted deep space + nebula + dual-layer stars)
          vec2 pv = vec2(p.x * 4.2, p.y * 1.55) + vViewDir.xy * 0.48;
          vec2 q = vec2(
            fbm3(pv + vec2(uTime * 0.22, -uTime * 0.14)),
            fbm3(pv + vec2(5.2, 1.3) - uTime * 0.18)
          );
          float neb1 = fbm3(pv * 1.65 + q * 1.9);
          float neb2 = fbm3(pv * 3.2 - q * 1.4 + uTime * 0.28);
          float depthFade = smoothstep(0.0, 0.24, max(0.0, -d));

          vec3 abyss = vec3(0.008, 0.005, 0.024);
          abyss += vec3(0.24, 0.07, 0.58) * pow(neb1, 2.2) * (0.45 + 0.75 * depthFade);
          abyss += uDeep * pow(neb2, 2.7) * 1.45;
          abyss += uVoidEdge * pow(neb1 * neb2, 2.4) * 1.8;

          float s1 = starLayer(pv * 7.8 + vViewDir.xy * 0.95, uTime);
          float s2 = starLayer(pv * 15.5 + vViewDir.xy * 0.35 + vec2(7.3, 2.1), uTime * 0.75);
          abyss += mix(uHot, uMid, 0.4) * s1 * 1.85 + mix(uGold, uHot, 0.5) * s2 * 1.35;

          // Chromatic Prism Dispersion + Scorching White-Jade Torn Lip
          float tipMask = 1.0 - smoothstep(0.80, 0.99, abs(p.x));
          float crackle = fbm3(vec2(p.x * 19.0 + uTime * 3.6, p.y * 9.0));
          float rimOuter = exp(-abs(d - 0.048) * 17.0) * tipMask;
          float rimMid   = exp(-abs(d - 0.014) * 29.0) * tipMask;
          float rimHot   = exp(-abs(d) * 52.0) * tipMask * (0.72 + 0.65 * crackle);

          // Shattered spatial glass micro-cracks radiating just outside the torn lip
          float shatterField = pow(ridged3(vec2(p.x * 13.5, p.y * 9.5 + uTime * 0.2)), 5.0);
          float shatter = shatterField * smoothstep(-0.01, 0.03, d) * exp(-max(0.0, d) * 8.5) * tipMask;

          vec3 rimCol = (
            vec3(0.68, 0.28, 1.0) * rimOuter * 1.45 +
            uMid * rimMid * 2.15 +
            mix(uHot, uGold, 0.38) * rimHot * 3.1 +
            mix(uMid, vec3(0.75, 0.45, 1.0), 0.5) * shatter * 2.4
          ) * uGlow;

          float rimEnergy = clamp(rimOuter * 0.65 + rimMid * 0.95 + rimHot * 1.25 + shatter * 0.9, 0.0, 1.0);
          vec3 col = mix(abyss, rimCol, rimEnergy);
          // Subtle luminous bleed on inner event-horizon wall
          col += rimCol * (1.0 - depthFade) * inside * 0.28;

          float openMask = smoothstep(0.01, 0.14, uOpen);
          float a = clamp(max(inside * 0.985, rimEnergy) * openMask, 0.0, 1.0);
          if (a < 0.01) discard;
          gl_FragColor = vec4(col, a);
        }`
    }));

    // Layer 5B: Additive Optical HDR Bloom Halo + Bridging High-Voltage Void Lightning + Pinched Tip Flares
    const riftHaloMat = track(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 }, uOpen: { value: 0 }, uGlow: { value: pr.glow },
        uMid: { value: new THREE.Color(cols.mid) },
        uVoidEdge: { value: new THREE.Color(cols.voidEdge) },
        uHot: { value: new THREE.Color(cols.hot) },
        uGold: { value: new THREE.Color(cols.gold) }
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        precision mediump float; varying vec2 vUv;
        uniform float uTime, uOpen, uGlow;
        uniform vec3 uMid, uVoidEdge, uHot, uGold;
        float h11(float n){ return fract(sin(n * 127.1) * 43758.5453); }
        float n1(float x){
          float i = floor(x), f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(h11(i), h11(i + 1.0), f);
        }
        void main(){
          vec2 p = vUv * 2.0 - 1.0;
          float arch = 1.0 - smoothstep(0.02, 0.97, abs(p.x));
          // Soft optical bloom envelope
          float softGlow = exp(-abs(p.y) * 4.4) * pow(arch, 0.65) * uOpen;
          // 2 crackling spatial void-lightning bolts racing across the rift
          float tSnap = floor(uTime * 18.0);
          float b1 = (n1(p.x * 14.0 + tSnap * 3.7) - 0.5) * 0.42 * uOpen;
          float b2 = (n1(p.x * 22.0 - tSnap * 5.1 + 9.4) - 0.5) * 0.34 * uOpen;
          float bolt1 = exp(-abs(p.y - b1) * 28.0) * pow(arch, 0.85) * (0.55 + 0.45 * sin(p.x * 18.0 - uTime * 22.0));
          float bolt2 = exp(-abs(p.y - b2) * 34.0) * pow(arch, 0.95) * (0.5 + 0.5 * cos(p.x * 24.0 + uTime * 28.0));
          // Anamorphic blazing flares at the two pinched tips
          float tipL = exp(-length(vec2((p.x + 0.86) * 2.6, p.y * 5.5)) * 4.2);
          float tipR = exp(-length(vec2((p.x - 0.86) * 2.6, p.y * 5.5)) * 4.2);
          float tips = (tipL + tipR) * uOpen;

          vec3 col = (
            mix(uVoidEdge, uMid, 0.45) * softGlow * 0.88 +
            mix(uMid, uHot, 0.65) * bolt1 * 2.1 +
            mix(vec3(0.75, 0.35, 1.0), uGold, 0.45) * bolt2 * 1.7 +
            mix(uHot, uGold, 0.5) * tips * 2.4
          ) * uGlow;

          float a = clamp((softGlow * 0.65 + (bolt1 + bolt2) * 0.85 + tips * 0.9) * smoothstep(0.01, 0.14, uOpen), 0.0, 1.0);
          if (a < 0.008) discard;
          gl_FragColor = vec4(col, a);
        }`
    }));

    // Layer 5C: 36 Floating 3D Shattered Reality-Glass Obsidian Shards with Fresnel Prism Edges
    const shardMat = track(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: {
        uAlpha: { value: 0 }, uGlow: { value: pr.glow },
        uMid: { value: new THREE.Color(cols.mid) },
        uVoidEdge: { value: new THREE.Color(cols.voidEdge) },
        uHot: { value: new THREE.Color(cols.hot) }
      },
      vertexShader: `
        varying vec3 vN, vV;
        void main(){
          vec4 pos = vec4(position, 1.0);
          vec3 nrm = normal;
          #ifdef USE_INSTANCING
            pos = instanceMatrix * pos;
            nrm = mat3(instanceMatrix) * nrm;
          #endif
          vec4 mv = modelViewMatrix * pos;
          vN = normalize(normalMatrix * nrm);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        precision mediump float;
        varying vec3 vN, vV;
        uniform float uAlpha, uGlow;
        uniform vec3 uMid, uVoidEdge, uHot;
        void main(){
          float ndv = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
          float fres = pow(1.0 - ndv, 2.0);
          vec3 core = vec3(0.015, 0.01, 0.04);
          vec3 edge = mix(uVoidEdge, mix(uMid, uHot, fres), 0.55) * (2.4 * uGlow);
          gl_FragColor = vec4(mix(core, edge, clamp(fres * 1.45, 0.0, 1.0)), uAlpha);
        }`
    }));

    const riftGroup = new THREE.Group();
    riftGroup.position.set(tx, 49, ty);
    riftGroup.rotation.y = yaw;
    const rCoreMesh = new THREE.Mesh(sf.riftCoreGeo, riftCoreMat);
    rCoreMesh.renderOrder = 2;
    const rHaloMesh = new THREE.Mesh(sf.riftHaloGeo, riftHaloMat);
    rHaloMesh.renderOrder = 3;
    riftGroup.add(rCoreMesh);
    riftGroup.add(rHaloMesh);

    const SHARD_N = 36;
    const shardInst = new THREE.InstancedMesh(sf.voidShardGeo, shardMat, SHARD_N);
    shardInst.frustumCulled = false;
    shardInst.renderOrder = 4;
    riftGroup.add(shardInst);
    const shardRng = mulberry32(9187);
    const shardSeeds = [];
    for (let i = 0; i < SHARD_N; i++) {
      const tPos = (i + 0.5) / SHARD_N;
      shardSeeds.push({
        ang: (tPos - 0.5) * Math.PI * 1.14 + (shardRng() - 0.5) * 0.08,
        rad: 132 + (shardRng() - 0.5) * 44,
        yBase: (shardRng() - 0.5) * 44,
        driftR: 12 + shardRng() * 26,
        driftY: (shardRng() - 0.5) * 28,
        rx: shardRng() * 6.28, ry: shardRng() * 6.28, rz: shardRng() * 6.28,
        spin: (shardRng() - 0.5) * 4.5,
        sc: 5.5 + shardRng() * 8.5
      });
    }
    g.add(riftGroup);

    // 6. Instanced Jade-Gold Slipstream & Void-Slash Shards
    const sparkMat = track(makeStarSparkMat(cols.hot, cols.mid));
    const SN = 140;
    const sparkInst = new THREE.InstancedMesh(sf.sparkGeo, sparkMat, SN);
    sparkInst.frustumCulled = false;
    g.add(sparkInst);
    const rng = mulberry32(7331);
    const sSeeds = [];
    for (let i = 0; i < SN; i++) {
      sSeeds.push({
        ang: (rng() - 0.5) * Math.PI * 1.45,
        rad: 45 + rng() * 175,
        yOff: (rng() - 0.5) * 65,
        spd: 0.7 + rng() * 1.2,
        sc: 0.6 + rng() * 1.1
      });
    }
    const dummy = new THREE.Object3D();

    let elapsed = 0, disposed = false;
    return {
      group: g,
      totalDur,
      get finished() { return disposed || elapsed >= totalDur; },
      update(dt) {
        if (disposed) return false;
        elapsed += dt;
        const t = Math.min(1.0, elapsed / totalDur);
        const elS = elapsed * pr.speed;
        jadeMat.uniforms.uTime.value = elS;
        coneMat.uniforms.uTime.value = elS;
        riftCoreMat.uniforms.uTime.value = elS;
        riftHaloMat.uniforms.uTime.value = elS;

        // Flight phase (0.00 -> 0.56) -> Landing & Horizontal Void Slash (0.56 -> 1.00)
        const easeOut = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
        let cx = sx, cy = 26, cz = sy, flightA = 0, landA = 0, slashP = 0, slashA = 0, riftO = 0;

        if (t < 0.56) {
          const p2 = t / 0.56;
          const fly = p2 < 0.5 ? 2 * p2 * p2 : 1 - Math.pow(-2 * p2 + 2, 2) / 2;
          cx = sx + dx * fly;
          cz = sy + dy * fly;
          cy = 24 + Math.sin(p2 * Math.PI) * 44;
          const sc = 24 * pr.swordScale * (p2 < 0.15 ? (0.4 + 0.6 * easeOut(p2 / 0.15)) : 1.0);
          swordGroup.scale.setScalar(sc);
          swordGroup.position.set(cx, cy, cz);
          flightA = Math.sin(Math.min(1, p2 / 0.2) * Math.PI * 0.5) * (1 - Math.max(0, (p2 - 0.82) / 0.18));
          jadeMat.uniforms.uAlpha.value = 1.0;
        } else {
          const p3 = (t - 0.56) / 0.44;
          const dis = Math.min(1.0, p3 / 0.28);
          cx = tx + Math.sin(yaw) * dis * 36;
          cz = ty + Math.cos(yaw) * dis * 36;
          cy = Math.max(4, 24 * (1 - dis));
          swordGroup.position.set(cx, cy, cz);
          swordGroup.scale.setScalar(Math.max(0.01, 24 * pr.swordScale * (1 - dis)));
          jadeMat.uniforms.uAlpha.value = 1 - dis;

          if (p3 < 0.52) {
            const lp = p3 / 0.52;
            landA = (1 - lp) * 0.95;
            landMesh.scale.setScalar((0.25 + easeOut(lp) * 1.1) * slashRadScale);
          }
          if (p3 > 0.16) {
            const sp = Math.min(1.0, (p3 - 0.16) / 0.36);
            slashP = sp * 1.38;
            slashA = p3 < 0.78 ? 1.0 : Math.max(0, 1 - (p3 - 0.78) / 0.22);
            slashGroup.scale.setScalar(slashRadScale);
            if (p3 > 0.22) {
              const rp = (p3 - 0.22) / 0.76;
              riftO = rp < 0.18 ? easeOut(rp / 0.18) : (rp < 0.72 ? 1.0 : Math.max(0, 1 - (rp - 0.72) / 0.28));
              riftGroup.scale.setScalar(slashRadScale);
            }
          }
        }

        coneMat.uniforms.uAlpha.value = flightA * 0.85;
        for (let i = 0; i < cones.length; i++) {
          cones[i].visible = flightA > 0.02;
          const off = (18 - i * 38) * pr.swordScale;
          cones[i].position.set(cx + Math.sin(yaw) * off, cy, cz + Math.cos(yaw) * off);
          cones[i].rotation.z = elS * (4.5 + i * 2.0) * (i % 2 === 0 ? 1 : -1);
        }
        landMesh.visible = landA > 0.01;
        landMat.uniforms.uAlpha.value = landA;
        slashGroup.visible = slashA > 0.01;
        slashCoreMat.uniforms.uProg.value = slashP; slashCoreMat.uniforms.uAlpha.value = slashA;
        slashOuterMat.uniforms.uProg.value = slashP; slashOuterMat.uniforms.uAlpha.value = slashA * 0.85;
        riftGroup.visible = riftO > 0.01;
        riftCoreMat.uniforms.uOpen.value = riftO;
        riftHaloMat.uniforms.uOpen.value = riftO;
        shardMat.uniforms.uAlpha.value = Math.min(1.0, riftO * 1.25);
        if (riftGroup.visible) {
          for (let i = 0; i < SHARD_N; i++) {
            const sd = shardSeeds[i];
            const drift = 0.25 + 0.75 * riftO;
            const rr = sd.rad + sd.driftR * drift;
            const sa = Math.sin(sd.ang), ca = Math.cos(sd.ang);
            dummy.position.set(sa * rr, sa * 14.0 + sd.yBase + sd.driftY * drift, ca * rr);
            dummy.rotation.set(sd.rx + elS * sd.spin, sd.ry + elS * sd.spin * 0.7, sd.rz + elS * sd.spin * 0.5);
            dummy.scale.setScalar(sd.sc * (0.35 + 0.65 * riftO));
            dummy.updateMatrix();
            shardInst.setMatrixAt(i, dummy.matrix);
          }
          shardInst.instanceMatrix.needsUpdate = true;
        }

        sparkMat.uniforms.uAlpha.value = 1.0 - Math.max(0, (t - 0.85) / 0.15);
        for (let i = 0; i < SN; i++) {
          const s = sSeeds[i];
          if (t < 0.62) {
            const tr = ((elS * s.spd * 2.2 + i * 0.02) % 1.0);
            const px = cx - Math.sin(yaw) * tr * 210 + Math.cos(yaw) * Math.sin(s.ang * 3 + elS * 4) * (18 + tr * 52);
            const pz = cz - Math.cos(yaw) * tr * 210 - Math.sin(yaw) * Math.sin(s.ang * 3 + elS * 4) * (18 + tr * 52);
            dummy.position.set(px, Math.max(6, cy + s.yOff * tr), pz);
            dummy.rotation.set(Math.PI / 2, yaw, 0);
            dummy.scale.setScalar(s.sc * (1 - tr) * Math.max(0.2, flightA));
          } else {
            const bp = Math.min(1.0, (t - 0.62) / 0.36);
            const d = 30 + easeOut(bp) * s.rad * slashRadScale;
            const a = yaw + s.ang;
            dummy.position.set(tx + Math.sin(a) * d, Math.max(8, 46 + s.yOff * bp), ty + Math.cos(a) * d);
            dummy.rotation.set(-0.5, a, elS * 4);
            dummy.scale.setScalar(s.sc * (1 - bp) * 1.2);
          }
          dummy.updateMatrix();
          sparkInst.setMatrixAt(i, dummy.matrix);
        }
        sparkInst.instanceMatrix.needsUpdate = true;

        return !this.finished;
      },
      dispose() { if (!disposed) { disposed = true; disposeGroup(g, mats); } }
    };
  }

  global.AAAHunterTier3VFX = {
    handles(skillId) { return SKILL_IDS.has(skillId); },
    createSwordFlightVFX,
    create(skillId, opts) {
      if (PROJ_IDS.has(skillId) && opts && opts.isProjectile) return createProjectileVFX(skillId, opts);
      if (MELEE_IDS.has(skillId) || (skillId === 'windrider_tempest_dash' && !(opts && opts.isProjectile))) {
        return createMeleeVFX(skillId, opts);
      }
      return createAreaVFX(skillId, opts);
    }
  };
})(window);
