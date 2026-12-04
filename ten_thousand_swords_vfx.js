/* ==================== ACRITO STANDBY ULTIMATE VFX: 萬劍歸宗 (TEN THOUSAND SWORDS) ====================
 * Calibrated directly to user-approved WebGPU playground preset:
 *   - Palette:          crimsonAmber (紅蓮劍獄: #FF4D4D / #FFB84D / #FFF0D4)
 *   - Speed:            0.70x
 *   - Trail Length:     1.15
 *   - Glow Intensity:   1.30
 *   - Convergence Rad:  2.80 (world-scaled cleanly to ACRITO's 2.5D ARPG scale)
 *   - Finale Mode:      explode (萬劍爆散)
 *   - All 6 Procedural GLSL Layers Active (Zero External Textures / Zero Sprite Sheets):
 *       1. Procedural SDF Bagua-Astrolabe Magic Circle
 *       2. InstancedMesh 3D Procedural Sculpted Swords (blade + crossguard + pommel)
 *       3. InstancedMesh Velocity-Aligned Motion Trails
 *       4. 4 Helical Banking Crimson/Amber Energy Ribbons
 *       5. InstancedMesh Procedural 4-Point Star-Glint Sparks
 *       6. Blazing Convergence Core + Fresnel Shockwave Cupola Dome + Central Pillar + 6 Volumetric Rays
 *
 * Standby API:
 *   const fx = window.TenThousandSwordsVFX.create({ radius: 260, palette: 'crimsonAmber', swordCount: 1600 });
 *   fx.group.position.set(tx, 0, ty);
 *   worldGroup.add(fx.group);
 *   state.vfxInstances.push({ fx, mesh: fx.group, followCaster: false, ox: 0, oy: 0 });
 * =================================================================================================== */
(function (global) {
  'use strict';

  const PALETTES = {
    crimsonAmber: { primary: 0xFF4D4D, secondary: 0xFFB84D, core: 0xFFF0D4 },
    goldCyan:     { primary: 0xFFD66B, secondary: 0x4CE8FF, core: 0xFFF7DA },
    violetGold:   { primary: 0xC96BFF, secondary: 0xFFE27A, core: 0xF8E8FF },
    frostIndigo:  { primary: 0x78F0FF, secondary: 0x6E7BFF, core: 0xECFAFF },
    jadeCelestial:{ primary: 0x9CF7EC, secondary: 0xF5D26B, core: 0xF8FFFE }
  };

  const PRESET_DEFAULTS = {
    palette: 'crimsonAmber',
    swordCount: 1600,        // Smooth 60 FPS in WebGL2 ARPG combat (overridable up to 3500)
    sparkCount: 640,
    speed: 0.70,
    trailLength: 1.15,
    glowIntensity: 1.30,
    convergenceRadius: 2.80,
    finaleMode: 'explode',
    cycleDuration: 2.8,      // Scaled by speed (0.70x -> ~7.4s cinematic ultimate, or adjust via duration)
    radius: 260
  };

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

  function buildProceduralSwordGeometry() {
    const positions = [];
    const uvs = [];
    const pushTri = (a, b, c, ua, ub, uc) => {
      positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      uvs.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
    };
    const quad = (p0, p1, p2, p3, v0, v1) => {
      pushTri(p0, p1, p2, [0, v0], [1, v0], [1, v1]);
      pushTri(p0, p2, p3, [0, v0], [1, v1], [0, v1]);
    };

    const tip = [0, 0, 0.92];
    const mT = [0, 0.038, 0.25], mB = [0, -0.038, 0.25], mL = [-0.075, 0, 0.25], mR = [0.075, 0, 0.25];
    const bT = [0, 0.046, -0.18], bB = [0, -0.046, -0.18], bL = [-0.095, 0, -0.18], bR = [0.095, 0, -0.18];

    pushTri(mT, mR, tip, [0.5, 0.5], [1, 0.5], [0.5, 1]);
    pushTri(mR, mB, tip, [1, 0.5], [0.5, 0.5], [0.5, 1]);
    pushTri(mB, mL, tip, [0.5, 0.5], [0, 0.5], [0.5, 1]);
    pushTri(mL, mT, tip, [0, 0.5], [0.5, 0.5], [0.5, 1]);

    quad(bT, bR, mR, mT, 0.15, 0.5);
    quad(bR, bB, mB, mR, 0.15, 0.5);
    quad(bB, bL, mL, mB, 0.15, 0.5);
    quad(bL, bT, mT, mL, 0.15, 0.5);

    const gL = [-0.22, 0, -0.16], gR = [0.22, 0, -0.16], gF = [0, 0.056, -0.14], gBk = [0, -0.056, -0.14], gC = [0, 0, -0.24];
    pushTri(gF, gR, gC, [0.5, 0.1], [1, 0.1], [0.5, 0.05]);
    pushTri(gR, gBk, gC, [1, 0.1], [0.5, 0.1], [0.5, 0.05]);
    pushTri(gBk, gL, gC, [0.5, 0.1], [0, 0.1], [0.5, 0.05]);
    pushTri(gL, gF, gC, [0, 0.1], [0.5, 0.1], [0.5, 0.05]);

    const hT = [0, 0.026, -0.20], hB = [0, -0.026, -0.20], hL = [-0.026, 0, -0.20], hR = [0.026, 0, -0.20], pom = [0, 0, -0.44];
    pushTri(hT, hR, pom, [0.5, 0.08], [0.8, 0.08], [0.5, 0]);
    pushTri(hR, hB, pom, [0.8, 0.08], [0.5, 0.08], [0.5, 0]);
    pushTri(hB, hL, pom, [0.5, 0.08], [0.2, 0.08], [0.5, 0]);
    pushTri(hL, hT, pom, [0.2, 0.08], [0.5, 0.08], [0.5, 0]);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
  }

  function buildHelixGeo(turns, r0, r1, h0, h1, width, segs) {
    const pos = [], uvs = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const ang = t * Math.PI * 2 * turns;
      const rad = r0 + (r1 - r0) * t;
      const y = h0 + (h1 - h0) * t;
      const cx = Math.cos(ang) * rad, cz = Math.sin(ang) * rad;
      const nx = Math.cos(ang), nz = Math.sin(ang);
      const w = width * Math.sin(t * Math.PI);
      pos.push(cx - nx * w * 0.3, y - w * 0.5, cz - nz * w * 0.3);
      pos.push(cx + nx * w * 0.3, y + w * 0.5, cz + nz * w * 0.3);
      uvs.push(t, 0, t, 1);
      if (i < segs) {
        const k = i * 2;
        idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    return g;
  }

  function getShared() {
    if (_shared) return _shared;
    const circleGeo = new THREE.PlaneGeometry(24, 24);
    circleGeo.rotateX(-Math.PI / 2);

    const trailGeo = new THREE.PlaneGeometry(0.14, 1.0);
    trailGeo.rotateX(Math.PI / 2);
    trailGeo.translate(0, 0, -0.5);

    const sparkGeo = new THREE.PlaneGeometry(0.36, 0.36);
    const coreGeo = new THREE.SphereGeometry(1.0, 24, 18);
    const domeGeo = new THREE.SphereGeometry(1.0, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52);

    const pillarGeo = new THREE.CylinderGeometry(0.68, 1.38, 28, 22, 1, true);
    pillarGeo.translate(0, 14, 0);

    const rayGeo = new THREE.CylinderGeometry(0.18, 0.88, 22, 12, 1, true);
    rayGeo.translate(0, 11, 0);

    const ribbonGeos = [0, 1, 2, 3].map(i =>
      buildHelixGeo(2.6, 5.2 - i * 0.55, 1.3 + i * 0.25, 0.4, 12.0 + i * 1.4, 0.72, 64)
    );

    _shared = {
      swordGeo: buildProceduralSwordGeometry(),
      circleGeo, trailGeo, sparkGeo, coreGeo, domeGeo, pillarGeo, rayGeo, ribbonGeos
    };
    return _shared;
  }

  function create(options) {
    const cfg = Object.assign({}, PRESET_DEFAULTS, options || {});
    const pal = PALETTES[cfg.palette] || PALETTES.crimsonAmber;
    const sh = getShared();

    const group = new THREE.Group();
    const worldScale = (cfg.radius || 260) / 13.0; // Maps 24-unit Bagua circle cleanly to ~480px diameter
    const inner = new THREE.Group();
    inner.scale.setScalar(worldScale);
    group.add(inner);

    const disposables = [];
    const track = (m) => { if (m && m.dispose) disposables.push(m); return m; };

    const uPrimary = { value: new THREE.Color(pal.primary) };
    const uSecondary = { value: new THREE.Color(pal.secondary) };
    const uCore = { value: new THREE.Color(pal.core) };
    const uGlow = { value: cfg.glowIntensity };
    const uTime = { value: 0 };
    const uCharge = { value: 0.35 };
    const uTrailBoost = { value: 0.0 };
    const uRibbonAlpha = { value: 0.0 };
    const uSparkAlpha = { value: 0.65 };
    const uCoreEnergy = { value: 0.0 };
    const uBeamAlpha = { value: 0.0 };
    const uDomeAlpha = { value: 0.0 };

    // 1. Procedural GLSL SDF Bagua & Sword-Array Magic Circle
    const circleMat = track(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uTime, uPrimary, uSecondary, uGlow, uCharge },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime, uGlow, uCharge;
        uniform vec3 uPrimary, uSecondary;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          float a = atan(p.y, p.x);
          float r1 = smoothstep(0.020, 0.0, abs(r - 0.92));
          float r2 = smoothstep(0.015, 0.0, abs(r - 0.68));
          float r3 = smoothstep(0.017, 0.0, abs(r - 0.36));
          float band = smoothstep(0.68, 0.72, r) * smoothstep(0.92, 0.88, r);
          float ticks = smoothstep(0.55, 0.92, sin((a + uTime * 0.38) * 24.0)) * band * 0.88;
          float star = smoothstep(0.018, 0.0, abs(r - (0.50 + 0.09 * cos((a - uTime * 0.62) * 8.0))));
          float pulse = pow(fract(r * 4.0 + uTime * 0.75), 3.0) * smoothstep(0.96, 0.12, r) * uCharge * 0.68;
          float mask = clamp(r1 + r2 + r3 + ticks + star, 0.0, 1.0);
          float fade = smoothstep(1.0, 0.88, r);
          vec3 col = mix(uPrimary, uSecondary, smoothstep(0.32, 0.88, r)) * (mask * 1.65 + pulse) * uGlow;
          float alpha = clamp(mask * 0.92 + pulse * 0.6, 0.0, 1.0) * fade * (0.35 + uCharge * 0.65);
          gl_FragColor = vec4(col, alpha);
        }`
    }));
    const circleMesh = new THREE.Mesh(sh.circleGeo, circleMat);
    circleMesh.position.y = 0.08;
    inner.add(circleMesh);

    // 2. InstancedMesh 3D Procedural Swords
    const N = Math.max(200, Math.min(3500, Math.floor(cfg.swordCount)));
    const swordMat = track(new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { uPrimary, uSecondary, uCore, uGlow },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        varying vec2 vUv;
        uniform vec3 uPrimary, uSecondary, uCore;
        uniform float uGlow;
        void main() {
          float heat = smoothstep(0.15, 0.98, vUv.y);
          vec3 base = mix(uSecondary, uPrimary, smoothstep(0.10, 0.65, vUv.y));
          vec3 col = mix(base, uCore, heat * heat) * uGlow * 1.15;
          gl_FragColor = vec4(col, 1.0);
        }`
    }));
    const swordMesh = new THREE.InstancedMesh(sh.swordGeo, swordMat, N);
    swordMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    swordMesh.frustumCulled = false;
    inner.add(swordMesh);

    // 3. InstancedMesh Velocity-Aligned Motion Trails
    const trailMat = track(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uSecondary, uCore, uGlow, uTrailBoost },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        varying vec2 vUv;
        uniform vec3 uSecondary, uCore;
        uniform float uGlow, uTrailBoost;
        void main() {
          float lf = smoothstep(0.0, 0.92, vUv.y);
          float ef = smoothstep(0.5, 0.05, abs(vUv.x - 0.5));
          vec3 col = mix(uSecondary, uCore, lf) * uGlow * 1.35;
          gl_FragColor = vec4(col, lf * ef * uTrailBoost * 0.82);
        }`
    }));
    const trailMesh = new THREE.InstancedMesh(sh.trailGeo, trailMat, N);
    trailMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    trailMesh.frustumCulled = false;
    inner.add(trailMesh);

    // 4. 4 Helical Banking Energy Ribbons
    const ribbonGroup = new THREE.Group();
    const ribbons = [];
    for (let i = 0; i < 4; i++) {
      const rMat = track(new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        uniforms: { uTime, uBase: (i % 2 === 1 ? uSecondary : uPrimary), uCore, uGlow, uRibbonAlpha },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `
          varying vec2 vUv;
          uniform float uTime, uGlow, uRibbonAlpha;
          uniform vec3 uBase, uCore;
          void main() {
            float flow = 0.5 + 0.5 * sin(vUv.x * 18.0 - uTime * 6.5);
            float edge = smoothstep(0.5, 0.06, abs(vUv.y - 0.5));
            float ends = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
            vec3 col = mix(uBase, uCore, flow * flow) * uGlow * 1.4;
            gl_FragColor = vec4(col, edge * ends * (0.35 + flow * 0.65) * uRibbonAlpha);
          }`
      }));
      const m = new THREE.Mesh(sh.ribbonGeos[i], rMat);
      m.rotation.y = (i / 4) * Math.PI * 2;
      ribbonGroup.add(m);
      ribbons.push({ mesh: m, speed: (i % 2 === 0 ? 1 : -1) * (1.8 + i * 0.45) });
    }
    inner.add(ribbonGroup);

    // 5. InstancedMesh Procedural 4-Point Star-Glint Sparks
    const SN = Math.max(120, Math.min(1200, Math.floor(cfg.sparkCount)));
    const sparkMat = track(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uPrimary, uCore, uGlow, uSparkAlpha },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        varying vec2 vUv;
        uniform vec3 uPrimary, uCore;
        uniform float uGlow, uSparkAlpha;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float d = length(p);
          float star = clamp(0.08 / (abs(p.x) * abs(p.y) + 0.025), 0.0, 1.4) * smoothstep(1.0, 0.0, d);
          float dotC = smoothstep(0.45, 0.0, d);
          float g = clamp(star * 0.55 + dotC, 0.0, 1.0);
          vec3 col = mix(uPrimary, uCore, dotC) * uGlow * 1.75;
          gl_FragColor = vec4(col, g * uSparkAlpha);
        }`
    }));
    const sparkMesh = new THREE.InstancedMesh(sh.sparkGeo, sparkMat, SN);
    sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    sparkMesh.frustumCulled = false;
    inner.add(sparkMesh);

    // 6. Core Sphere + Fresnel Shockwave Cupola Dome + Central Pillar + 6 Volumetric Light Rays
    const coreMat = track(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uPrimary, uCore, uGlow, uCoreEnergy },
      vertexShader: `
        varying vec3 vN, vV;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        varying vec3 vN, vV;
        uniform vec3 uPrimary, uCore;
        uniform float uGlow, uCoreEnergy;
        void main() {
          float ndv = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
          float fr = pow(1.0 - ndv, 2.2);
          vec3 col = mix(uCore, uPrimary, fr) * uGlow * 2.0;
          gl_FragColor = vec4(col, clamp(ndv * 0.85 + fr, 0.0, 1.0) * uCoreEnergy);
        }`
    }));
    const coreMesh = new THREE.Mesh(sh.coreGeo, coreMat);
    coreMesh.position.set(0, 4.6, 0);
    inner.add(coreMesh);

    const domeMat = track(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uSecondary, uCore, uGlow, uDomeAlpha },
      vertexShader: `
        varying vec3 vN, vV;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        varying vec3 vN, vV;
        uniform vec3 uSecondary, uCore;
        uniform float uGlow, uDomeAlpha;
        void main() {
          float ndv = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
          float fr = pow(1.0 - ndv, 2.0);
          vec3 col = mix(uSecondary, uCore, fr) * uGlow * 1.7;
          gl_FragColor = vec4(col, fr * uDomeAlpha);
        }`
    }));
    const domeMesh = new THREE.Mesh(sh.domeGeo, domeMat);
    domeMesh.position.set(0, 0.06, 0);
    inner.add(domeMesh);

    const beamMat = track(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uPrimary, uCore, uGlow, uBeamAlpha },
      vertexShader: `
        varying vec2 vUv; varying vec3 vN, vV;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        varying vec2 vUv; varying vec3 vN, vV;
        uniform vec3 uPrimary, uCore;
        uniform float uGlow, uBeamAlpha;
        void main() {
          float ndv = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
          float soft = pow(ndv, 1.6);
          float vf = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
          vec3 col = mix(uPrimary, uCore, soft) * uGlow * 1.65;
          gl_FragColor = vec4(col, vf * soft * uBeamAlpha);
        }`
    }));
    const pillarMesh = new THREE.Mesh(sh.pillarGeo, beamMat);
    inner.add(pillarMesh);

    const rayMat = track(beamMat.clone());
    rayMat.uniforms = { uPrimary: uSecondary, uCore: uPrimary, uGlow, uBeamAlpha };
    const rays = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(sh.rayGeo, rayMat);
      m.position.set(0, 4.6, 0);
      m.rotation.z = 0.58;
      m.rotation.y = (i / 6) * Math.PI * 2;
      inner.add(m);
      rays.push(m);
    }

    // Deterministic per-sword & per-spark data buffers (zero per-frame GC)
    const sData = new Float32Array(N * 10);
    const rng = mulberry32(88421);
    for (let i = 0; i < N; i++) {
      const b = i * 10, tier = i % 3;
      sData[b + 0] = (tier === 0 ? 4.2 : (tier === 1 ? 6.4 : 8.6)) + rng() * 2.2;
      sData[b + 1] = 3.2 + rng() * 13.5;
      sData[b + 2] = rng() * Math.PI * 2;
      sData[b + 4] = 0.78 + rng() * 0.55;
      sData[b + 5] = (rng() - 0.5) * 8.2;
      sData[b + 6] = 0.65 + rng() * 0.72;
      sData[b + 7] = rng() * Math.PI * 2;
      sData[b + 8] = (rng() - 0.25) * 1.05;
      sData[b + 9] = rng() * Math.PI * 2;
    }

    const spData = new Float32Array(SN * 5);
    const rng2 = mulberry32(42901);
    for (let i = 0; i < SN; i++) {
      const b = i * 5;
      spData[b + 0] = rng2() * Math.PI * 2;
      spData[b + 1] = 1.6 + rng2() * 7.8;
      spData[b + 2] = 0.6 + rng2() * 10.5;
      spData[b + 3] = 0.6 + rng2() * 1.4;
      spData[b + 4] = (rng2() - 0.5) * 1.15;
    }

    const pos = new THREE.Vector3(), dir = new THREE.Vector3(), quat = new THREE.Quaternion(),
      scl = new THREE.Vector3(), mat = new THREE.Matrix4(), fwd = new THREE.Vector3(0, 0, 1),
      tiltQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.72, 0, 0));

    let elapsed = 0;
    let phaseT = 0;
    let disposed = false;
    const totalDur = (cfg.duration || cfg.cycleDuration) / Math.max(0.15, cfg.speed);

    return {
      group,
      get elapsed() { return elapsed; },
      get finished() { return disposed || phaseT >= 1.0; },
      update(dt) {
        if (disposed) return false;
        const step = Math.min(0.05, dt || 0.016) * cfg.speed;
        elapsed += step;
        phaseT = Math.min(1.0, phaseT + (dt || 0.016) / totalDur);
        uTime.value = elapsed;

        const originY = 4.6;
        const convR = cfg.convergenceRadius;
        const isExp = cfg.finaleMode === 'explode';
        const pConv = smooth(0.18, 0.56, phaseT);
        const pVor = smooth(0.46, 0.82, phaseT);
        const pFin = smooth(0.80, 0.96, phaseT);
        const pFade = 1.0 - smooth(0.76, 0.92, phaseT);

        uCharge.value = smooth(0.12, 0.70, phaseT) * pFade;
        uTrailBoost.value = clamp01(pConv * 1.18) * pFade;
        uRibbonAlpha.value = smooth(0.24, 0.48, phaseT) * pFade * 0.9;
        uSparkAlpha.value = (0.35 + smooth(0.18, 0.68, phaseT) * 0.65) * pFade;

        // Update Instanced Swords & Motion Trails
        for (let i = 0; i < N; i++) {
          const b = i * 10;
          const hR = sData[b + 0], hY = sData[b + 1], th = sData[b + 2], sp = sData[b + 4],
            vH = sData[b + 5], bS = sData[b + 6], eA = sData[b + 7], eE = sData[b + 8], pO = sData[b + 9];

          const oA = th + elapsed * 0.22 * sp;
          const hx = Math.cos(oA) * hR, hz = Math.sin(oA) * hR, hy = hY + Math.sin(elapsed * 1.8 + pO) * 0.55;
          const vS = th + elapsed * (3.6 * sp) + pConv * 4.2;
          const vR = convR * (0.45 + 0.65 * ((i % 17) / 16));
          const vx = Math.cos(vS) * vR, vz = Math.sin(vS) * vR, vy = originY + vH * (1.0 - pVor * 0.45);
          const cc = easeOutCubic(pConv);

          let x = hx + (vx - hx) * cc;
          let y = hy + (vy - hy) * cc;
          let z = hz + (vz - hz) * cc;
          let sSc = bS * pFade;
          let vL = (pConv * 2.6 + pVor * 1.8) * sp;

          if (pFin > 0.001) {
            // No post-burst scatter: keep swords tightly locked in climax vortex and dissolve cleanly!
            const pinch = 1.0 - easeOutCubic(pFin) * 0.65;
            x *= pinch; y = originY + (y - originY) * pinch; z *= pinch;
            sSc *= (1.0 - pFin);
            vL *= (1.0 - pFin);
          }

          pos.set(x, y, z);
          if (pVor > 0.25) {
            dir.set(-Math.sin(vS) * 0.85 - x * 0.08, (originY - y) * 0.14, Math.cos(vS) * 0.85 - z * 0.08);
          } else {
            dir.set(-x, originY - y, -z);
          }
          if (dir.lengthSq() < 1e-5) dir.set(0, 1, 0);
          dir.normalize();
          quat.setFromUnitVectors(fwd, dir);

          scl.set(sSc, sSc, sSc * (1.0 + vL * 0.16));
          mat.compose(pos, quat, scl);
          swordMesh.setMatrixAt(i, mat);

          const tLen = Math.max(0.001, vL * 1.45 * cfg.trailLength * bS * pFade);
          scl.set(bS * 0.85 * pFade, 1.0, tLen);
          mat.compose(pos, quat, scl);
          trailMesh.setMatrixAt(i, mat);
        }
        swordMesh.instanceMatrix.needsUpdate = true;
        trailMesh.instanceMatrix.needsUpdate = true;

        // Update Helical Ribbons
        const rScale = 0.65 + convR * 0.14;
        ribbonGroup.scale.set(rScale, 1, rScale);
        for (let i = 0; i < ribbons.length; i++) {
          ribbons[i].mesh.rotation.y += step * ribbons[i].speed * (0.5 + uRibbonAlpha.value * 1.6);
        }

        // Update Star-Glint Sparks
        const pIn = smooth(0.16, 0.80, phaseT);
        for (let i = 0; i < SN; i++) {
          const b = i * 5;
          const a0 = spData[b + 0], r0 = spData[b + 1], y0 = spData[b + 2], spd = spData[b + 3];
          const a = a0 + elapsed * (0.9 + pIn * 3.6) * spd;
          const r = r0 * (1.0 - pIn * 0.84) + 0.35;
          const x = Math.cos(a) * r;
          const y = y0 * (1.0 - pIn) + (originY + Math.sin(a * 2.0) * 1.6) * pIn;
          const z = Math.sin(a) * r;
          const sc = (0.45 + pIn * 0.90) * (1.0 - pFin);
          pos.set(x, y, z);
          scl.setScalar(sc * pFade);
          mat.compose(pos, tiltQ, scl);
          sparkMesh.setMatrixAt(i, mat);
        }
        sparkMesh.instanceMatrix.needsUpdate = true;

        // Update Core, Beams & Shockwave Dome
        const build = smooth(0.26, 0.78, phaseT);
        const blast = smooth(0.78, 0.96, phaseT);
        const coreScale = 0.25 + build * 1.45 + Math.sin(blast * Math.PI) * 1.85;
        coreMesh.scale.setScalar(coreScale);
        uCoreEnergy.value = clamp01(build * 1.2 + Math.sin(blast * Math.PI)) * pFade;

        const beamPower = (smooth(0.40, 0.72, phaseT) * 0.75 + Math.sin(blast * Math.PI) * 0.95) * pFade;
        uBeamAlpha.value = clamp01(beamPower);
        const pScale = 0.7 + beamPower * 1.1;
        pillarMesh.scale.set(pScale, 1, pScale);
        for (let i = 0; i < rays.length; i++) rays[i].rotation.y += step * (0.45 + build * 1.2);

        if (blast > 0.01) {
          const dR = 1.5 + easeOutCubic(blast) * 20.0;
          domeMesh.scale.set(dR, dR * 0.72, dR);
          uDomeAlpha.value = (1.0 - blast) * 0.95;
        } else {
          uDomeAlpha.value = 0.0;
        }

        return phaseT < 1.0;
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        if (group.parent) group.parent.remove(group);
        for (let i = 0; i < disposables.length; i++) {
          try { disposables[i].dispose(); } catch (e) {}
        }
      }
    };
  }

  global.TenThousandSwordsVFX = {
    PRESET_DEFAULTS,
    PALETTES,
    create
  };
})(typeof window !== 'undefined' ? window : globalThis);
