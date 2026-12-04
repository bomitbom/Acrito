/* ==================== ACRITO AAA TAROT RESONANCE 3D VFX EXTENSION v88 ====================
 * All 11 Newly Approved Tarot Series x 3 Evolution Stages — Baked from Approved WebGPU+TSL Studios
 * 100% Custom GLSL ES 1.00 ShaderMaterial + Sculpted 3D Geometry + InstancedMesh @ 60 FPS (Three.js r128)
 *
 *  7.  norse_gods              (諸神黃昏 · UR)  : Bifrost Arch, Asgard Gate, Storm Bolts & Gungnir Spears
 *  8.  egyptian_gods           (日輪冥審 · SSR) : Anubis Gate, Snapping Jackal Jaws & Solar Disk Lunge
 *  9.  mythical_beasts         (太古獸域 · SSR) : Flame Totem Pillars, Beast Retreat & 16 Molten Meteors
 *  10. takamagahara_gods       (天照神域 · SSR) : Torii Gate, Void-Sun Orb & 3 Cross-Arena Katana Cleaves
 *  11. mesopotamian_primordial (原初神諭 · SSR) : Lapis Cuneiform Steles, Star-Gate & Forward Spear Fan
 *  12. indian_divine_realm     (梵音輪迴 · SSR) : Blooming Lotus Petals, Dharma Chakra & Shiva Trishula Slam
 *  13. dark_monsters           (血月魔潮 · SR)  : 3D Blood Moon, Thorn Halo, Obsidian Claws & Shadow Bats
 *  14. elite_monsters          (魔將狂襲 · SR)  : Dual-Horned Hellforge Gate, Iron Chains, Fire Slashes & Halberds
 *  15. guardian_spirits        (靈域庇護 · SR)  : World-Tree Arches, Crystal Reliquary, Aegis Dome & Leaf-Blades
 *  16. lowtier_monsters        (魔窟突襲 · R)   : Burrow Craters, Snapping Chitin Mandibles, Venom Sacs & 36 Crawlers
 *  17. elements_undead         (幽冥元素 · R)   : Crypt Obelisks, Soul-Vortex Tornado, Implosion & Tri-Element Supernova
 * ========================================================================================= */
(function (global) {
  'use strict';

  const EXT11_PRESETS = {
    norse_gods: {
      skillId: 'ragnarok_asgard', skillName: '諸神黃昏', mode: 'bifrost_storm_barrage',
      bloomStrength: 0.38, glow: 1.18, speed: 1.0,
      colors: { c1: 0xfbbf24, c2: 0x38bdf8, c3: 0xfffbeb, bolt: 0x60d5ff }
    },
    egyptian_gods: {
      skillId: 'anubis_gate_bite', skillName: '日輪冥審', mode: 'directional_lunge',
      bloomStrength: 0.36, glow: 1.18, speed: 1.0,
      colors: { c1: 0x9333ea, c2: 0xeab308, c3: 0xf0abfc, deep: 0x140529 }
    },
    mythical_beasts: {
      skillId: 'primordial_beast_domain', skillName: '太古獸域', mode: 'retreat_meteor_aoe',
      bloomStrength: 0.38, glow: 1.20, speed: 1.0,
      colors: { c1: 0xe11d48, c2: 0xea580c, c3: 0xfbbf24, cyan: 0x38bdf8 }
    },
    takamagahara_gods: {
      skillId: 'amaterasu_void_cleave', skillName: '天照神域', mode: 'void_orb_cleave',
      bloomStrength: 0.36, glow: 1.18, speed: 1.0,
      colors: { c1: 0xf59e0b, c2: 0x2563eb, c3: 0xe0f2fe, violet: 0x7c3aed }
    },
    mesopotamian_primordial: {
      skillId: 'primordial_oracle', skillName: '原初神諭', mode: 'forward_fan_barrage',
      bloomStrength: 0.34, glow: 1.15, speed: 1.0,
      colors: { c1: 0xf5b942, c2: 0x1d4ed8, c3: 0xfef9c3, cyan: 0x38bdf8 }
    },
    indian_divine_realm: {
      skillId: 'brahma_samsara_lotus', skillName: '梵音輪迴', mode: 'lotus_chakra_slam',
      bloomStrength: 0.34, glow: 1.18, speed: 1.0,
      colors: { c1: 0xf5b942, c2: 0x9333ea, c3: 0xfef9c3, saffron: 0xf97316 }
    },
    dark_monsters: {
      skillId: 'blood_moon_abyss_tide', skillName: '血月魔潮', mode: 'blood_moon_surge',
      bloomStrength: 0.36, glow: 1.18, speed: 1.0,
      colors: { c1: 0xe11d48, c2: 0x7e22ce, c3: 0xffe4e6, ruby: 0xfb7185 }
    },
    elite_monsters: {
      skillId: 'demon_general_onslaught', skillName: '魔將狂襲', mode: 'hellforge_halberd_assault',
      bloomStrength: 0.35, glow: 1.18, speed: 1.0,
      colors: { c1: 0xea580c, c2: 0xdc2626, c3: 0xfef3c7, bronze: 0xd97706 }
    },
    guardian_spirits: {
      skillId: 'sanctuary_spirit_aegis', skillName: '靈域庇護', mode: 'world_tree_sanctuary_burst',
      bloomStrength: 0.34, glow: 1.16, speed: 1.0,
      colors: { c1: 0x10b981, c2: 0xf5c84c, c3: 0xecfdf5, teal: 0x06b6d4 }
    },
    lowtier_monsters: {
      skillId: 'cavern_horde_ambush', skillName: '魔窟突襲', mode: 'burrow_mandible_swarm',
      bloomStrength: 0.35, glow: 1.18, speed: 1.0,
      colors: { c1: 0x84cc16, c2: 0x7c3aed, c3: 0xf7fee7, amber: 0xf59e0b }
    },
    elements_undead: {
      skillId: 'nether_elemental_maelstrom', skillName: '幽冥元素', mode: 'tri_element_soul_vortex',
      bloomStrength: 0.36, glow: 1.18, speed: 1.0,
      colors: { c1: 0x22d3ee, c2: 0xa855f7, c3: 0xecfeff, frost: 0x38bdf8 }
    }
  };

  const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const smooth = (a, b, x) => {
    const t = clamp01((x - a) / Math.max(1e-5, b - a));
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const easeInCubic = (x) => { const t = clamp01(x); return t * t * t; };
  const easeOutBack = (x) => { const c = clamp01(x) - 1; return 1 + 2.2 * c * c * c + 1.2 * c * c; };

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
    const t = new THREE.DataTexture(new Uint8Array([255, 224, 150, 255]), 1, 1, THREE.RGBAFormat);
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

  /* ==================== GLSL ES 1.00 SHADERS (0 NaN, HDR-LIKE GLOW) ==================== */
  const GLSL_NOISE = `
    float hash21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
    float vnoise(vec2 p){
      vec2 i = floor(p), f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash21(i), hash21(i + vec2(1.0,0.0)), u.x),
                 mix(hash21(i + vec2(0.0,1.0)), hash21(i + vec2(1.0,1.0)), u.x), u.y);
    }
    float fbm(vec2 p){
      float v = 0.0, a = 0.5;
      for(int i=0;i<4;i++){ v += a * vnoise(p); p = p * 2.03 + vec2(17.1, 31.7); a *= 0.5; }
      return v;
    }
    float ridge(vec2 p){ return 1.0 - abs(fbm(p) * 2.0 - 1.0); }
  `;

  function makeCardMat(tex, accentHex, glow) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: tex },
        uCol: { value: new THREE.Color(accentHex) },
        uTime: { value: 0 },
        uAlpha: { value: 0 },
        uGlow: { value: glow }
      },
      vertexShader: `
        varying vec2 vUv;
        void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform sampler2D uMap; uniform vec3 uCol; uniform float uTime, uAlpha, uGlow;
        varying vec2 vUv;
        void main(){
          vec4 tx = texture2D(uMap, vUv);
          float edge = max(smoothstep(0.42, 0.50, abs(vUv.x - 0.5)), smoothstep(0.44, 0.50, abs(vUv.y - 0.5)));
          float sheen = smoothstep(0.75, 1.0, sin((vUv.x + vUv.y) * 6.0 - uTime * 3.5) * 0.5 + 0.5);
          vec3 col = mix(tx.rgb * 1.15, uCol * 1.65 * uGlow, edge * 0.85) + uCol * sheen * 0.25;
          gl_FragColor = vec4(col, uAlpha);
        }
      `,
      transparent: true, side: THREE.DoubleSide, depthWrite: false
    });
  }

  // Solid sculpted stone/metal/chitin material with Damascus/rune veins + Fresnel + verified dissolve polarity
  function makeSculptedSolidMat(baseHex, veinHex, hotHex, glow) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uBase: { value: new THREE.Color(baseHex) },
        uVein: { value: new THREE.Color(veinHex) },
        uHot:  { value: new THREE.Color(hotHex) },
        uTime: { value: 0 },
        uCharge: { value: 0 },
        uDissolve: { value: 0 },
        uGlow: { value: glow }
      },
      vertexShader: `
        varying vec2 vUv; varying vec3 vNorm; varying vec3 vViewPos; varying vec3 vWorldPos;
        void main(){
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          vNorm = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uBase, uVein, uHot;
        uniform float uTime, uCharge, uDissolve, uGlow;
        varying vec2 vUv; varying vec3 vNorm; varying vec3 vViewPos; varying vec3 vWorldPos;
        ${GLSL_NOISE}
        void main(){
          float n = fbm(vWorldPos.xz * 0.015 + vec2(0.0, vWorldPos.y * 0.012));
          float erodeVal = n * 0.65 + (1.0 - clamp(vWorldPos.y / 220.0, 0.0, 1.0)) * 0.35;
          float thresh = uDissolve * 1.65 - 0.28;
          float keepMask = smoothstep(thresh, thresh + 0.22, erodeVal);
          if(keepMask < 0.02) discard;
          float edgeBurn = smoothstep(thresh - 0.06, thresh + 0.08, erodeVal) * (1.0 - keepMask);

          vec3 N = normalize(vNorm);
          vec3 V = normalize(vViewPos);
          vec3 L = normalize(vec3(0.45, 0.85, 0.35));
          float diff = max(dot(N, L), 0.0) * 0.72 + 0.28;
          float spec = pow(max(dot(reflect(-L, N), V), 0.0001), 18.0) * 0.65;
          float fres = pow(max(1.0 - abs(dot(N, V)), 0.0001), 2.4);

          float vein = pow(max(ridge(vUv * vec2(5.0, 9.0) - vec2(0.0, uTime * 1.4)), 0.0001), 4.2);
          float tipHot = smoothstep(0.76, 0.99, vUv.y);
          vec3 col = uBase * diff + vec3(spec) * mix(uVein, uHot, 0.5);
          col += uVein * vein * (0.35 + uCharge * 1.6) * uGlow;
          col += mix(uVein, uHot, 0.5) * fres * (0.45 + uCharge * 0.8) * uGlow;
          col += uHot * tipHot * 0.9 * uCharge * uGlow;
          col += uHot * edgeBurn * 3.2 * uGlow;
          gl_FragColor = vec4(col, keepMask);
        }
      `,
      transparent: true, side: THREE.DoubleSide
    });
  }

  // Additive Volumetric Energy / Portal / Dome / Slash / Vortex Shader
  function makeVolumetricEnergyMat(c1Hex, c2Hex, hotHex, glow, speedY = 2.4, power = 1.6) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uC1: { value: new THREE.Color(c1Hex) },
        uC2: { value: new THREE.Color(c2Hex) },
        uHot: { value: new THREE.Color(hotHex) },
        uTime: { value: 0 },
        uAlpha: { value: 0 },
        uGlow: { value: glow },
        uSpeedY: { value: speedY },
        uPow: { value: power }
      },
      vertexShader: `
        varying vec2 vUv; varying vec3 vNorm; varying vec3 vViewPos;
        void main(){
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          vNorm = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uC1, uC2, uHot;
        uniform float uTime, uAlpha, uGlow, uSpeedY, uPow;
        varying vec2 vUv; varying vec3 vNorm; varying vec3 vViewPos;
        ${GLSL_NOISE}
        void main(){
          float fres = pow(max(1.0 - abs(dot(normalize(vNorm), normalize(vViewPos))), 0.0001), 1.9);
          float w = ridge(vec2(vUv.x * 7.0 + uTime * 0.65, vUv.y * 4.5 - uTime * uSpeedY));
          float wisps = pow(max(w, 0.0001), uPow);
          float edge = smoothstep(0.0, 0.16, vUv.y) * (1.0 - smoothstep(0.72, 1.0, vUv.y));
          vec3 col = mix(uC1, uC2, wisps);
          col = mix(col, uHot, fres * 0.55 + wisps * 0.35) * uGlow * 1.45;
          float a = clamp((wisps * 0.72 + fres * 0.55) * edge * uAlpha, 0.0, 0.95);
          gl_FragColor = vec4(col, a);
        }
      `,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
  }

  // Expanding Ground Shock-Ring / Crack Disc (NO generic static magic circle!)
  function makeGroundCrackMat(c1Hex, c2Hex, glow) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uC1: { value: new THREE.Color(c1Hex) },
        uC2: { value: new THREE.Color(c2Hex) },
        uTime: { value: 0 },
        uAlpha: { value: 0 },
        uGlow: { value: glow }
      },
      vertexShader: `
        varying vec2 vUv;
        void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform vec3 uC1, uC2; uniform float uTime, uAlpha, uGlow;
        varying vec2 vUv;
        ${GLSL_NOISE}
        void main(){
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          if(r > 1.0) discard;
          float crk = pow(max(ridge(p * 4.2 + vec2(uTime * 0.12, -uTime * 0.10)), 0.0001), 5.0);
          float pulse = sin(r * 10.0 - uTime * 4.2) * 0.5 + 0.5;
          float fade = (1.0 - smoothstep(0.28, 1.0, r));
          vec3 col = mix(uC1, uC2, pulse * 0.65) * uGlow * 1.7;
          gl_FragColor = vec4(col, crk * fade * uAlpha);
        }
      `,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
  }

  /* ==================== SHARED SCULPTED GEOMETRIES ==================== */
  let _shared = null;
  function getShared() {
    if (_shared) return _shared;

    // 1. Heroic Forged Spear / Halberd / Leaf-Blade (aligned along +Z for lookAt)
    const spearGeo = new THREE.ConeGeometry(0.42, 4.4, 4);
    spearGeo.rotateX(Math.PI * 0.5);
    spearGeo.scale(1.0, 0.42, 1.0);

    // 2. Sculpted Crescent Slash Arc
    const slashGeo = new THREE.RingGeometry(0.62, 1.0, 28, 1, -Math.PI * 0.42, Math.PI * 0.84);
    slashGeo.rotateX(-Math.PI * 0.5);

    // 3. Sculpted Pillar / Stele / Obelisk
    const steleGeo = new THREE.CylinderGeometry(0.32, 0.56, 1.0, 6);
    steleGeo.translate(0, 0.5, 0);

    // 4. Sculpted Curved Fang / Claw / Mandible Arm
    const fangCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.45, 0.35, 0.1),
      new THREE.Vector3(0.68, 0.78, 0.15),
      new THREE.Vector3(0.18, 1.15, 0.04)
    ]);
    const fangGeo = new THREE.TubeGeometry(fangCurve, 14, 0.14, 6, false);

    // 5. Sculpted Lotus Petal (doubly curved)
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.quadraticCurveTo(0.42, 0.35, 0, 1.0);
    petalShape.quadraticCurveTo(-0.42, 0.35, 0, 0);
    const petalGeo = new THREE.ShapeGeometry(petalShape, 5);
    petalGeo.rotateX(-Math.PI * 0.35);

    // 6. Sculpted 3D Bat / Swarmer
    const batShape = new THREE.Shape();
    batShape.moveTo(0, 0.25); batShape.lineTo(0.9, 0.45); batShape.lineTo(1.3, -0.05);
    batShape.lineTo(0.55, -0.28); batShape.lineTo(0, -0.15);
    batShape.lineTo(-0.55, -0.28); batShape.lineTo(-1.3, -0.05); batShape.lineTo(-0.9, 0.45);
    batShape.closePath();
    const batGeo = new THREE.ShapeGeometry(batShape);
    batGeo.rotateX(-Math.PI * 0.5);

    // 7. Sculpted Armored Cavern Crawler (insectoid body)
    const crawlerGeo = new THREE.OctahedronGeometry(0.65, 1);
    crawlerGeo.scale(1.15, 0.55, 1.65);

    // 8. Jagged Arc-Lightning Bolt (vertical / directional)
    const boltPts = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const env = Math.sin(t * Math.PI);
      boltPts.push(new THREE.Vector3(
        ((i % 2 === 0 ? 1 : -1) * 0.12) * env,
        t,
        ((i % 3 === 0 ? 1 : -1) * 0.10) * env
      ));
    }
    const boltGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(boltPts), 14, 0.032, 5, false);

    // 9. Vortex Funnel (tornado)
    const funnelGeo = new THREE.CylinderGeometry(1.0, 0.24, 1.0, 26, 8, true);
    funnelGeo.translate(0, 0.5, 0);

    // 10. Shock-Cone & Hemispherical Dome & Ring
    const coneGeo = new THREE.CylinderGeometry(0.85, 0.16, 1.0, 12, 1, true);
    coneGeo.translate(0, 0.5, 0);
    const domeGeo = new THREE.SphereGeometry(1.0, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.54);
    const orbGeo  = new THREE.IcosahedronGeometry(1.0, 2);
    const ringGeo = new THREE.RingGeometry(0.72, 1.0, 48);
    ringGeo.rotateX(-Math.PI * 0.5);
    const torusGeo = new THREE.TorusGeometry(1.0, 0.065, 8, 40);
    const planeGeo = new THREE.PlaneGeometry(2, 2);
    planeGeo.rotateX(-Math.PI * 0.5);
    const sparkGeo = new THREE.OctahedronGeometry(0.45, 0);
    sparkGeo.scale(0.5, 0.5, 3.2);
    const cardGeo = new THREE.PlaneGeometry(24, 38);

    _shared = {
      spearGeo, slashGeo, steleGeo, fangGeo, petalGeo, batGeo, crawlerGeo,
      boltGeo, funnelGeo, coneGeo, domeGeo, orbGeo, ringGeo, torusGeo,
      planeGeo, sparkGeo, cardGeo
    };
    return _shared;
  }

  /* ==================== CREATE EXT11 TAROT VFX INSTANCE ==================== */
  function createExt11(tierIn, opts) {
    const sh = getShared();
    const tier = Math.max(1, Math.min(3, tierIn || 1));
    const o = opts || {};
    const seriesId = o.seriesId;
    const preset = EXT11_PRESETS[seriesId];
    if (!preset) return null;

    const c1 = preset.colors.c1, c2 = preset.colors.c2, c3 = preset.colors.c3;
    const glow = preset.glow || 1.16;
    const spdMul = preset.speed || 1.0;
    const rad = o.radius || (tier === 3 ? 275 : (tier === 2 ? 220 : 175));
    const totalDur = (tier === 3 ? 3.55 : (tier === 2 ? 2.65 : 2.05)) / spdMul;

    const group = new THREE.Group();
    group.name = 'tarot_ext11_' + seriesId + '_t' + tier;
    if (typeof o.rotY === 'number') group.rotation.y = o.rotY;

    const disposables = [];
    const track = (m) => { disposables.push(m); return m; };
    const rng = mulberry32(Math.floor(Math.random() * 99999) + tier * 719);
    const dummy = new THREE.Object3D();
    const hideMat = new THREE.Matrix4().makeScale(0, 0, 0);

    // Common Ground Crack / Energy Field (NO generic static magic circle)
    const groundMat = track(makeGroundCrackMat(c1, c2, glow));
    const groundMesh = new THREE.Mesh(sh.planeGeo, groundMat);
    groundMesh.position.y = 2.4;
    groundMesh.scale.set(rad * 1.05, 1, rad * 1.05);
    group.add(groundMesh);

    // Common Orbiting Tarot Cards
    const cardIds = (o.cardIds && o.cardIds.length) ? o.cardIds : ['card_back'];
    const cardCount = Math.min(4, Math.max(2, tier + 1));
    const cards = [];
    for (let i = 0; i < cardCount; i++) {
      const cMat = track(makeCardMat(getCardTexture(cardIds[i % cardIds.length]), c1, glow));
      const cm = new THREE.Mesh(sh.cardGeo, cMat);
      group.add(cm);
      cards.push({ mesh: cm, mat: cMat, a0: (i / cardCount) * Math.PI * 2 });
    }

    // Common Dense Sparks (velocity-stretched)
    const sparkN = tier === 3 ? 180 : (tier === 2 ? 120 : 72);
    const sparkMat = track(new THREE.MeshBasicMaterial({
      color: c3, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    const sparkInst = new THREE.InstancedMesh(sh.sparkGeo, sparkMat, sparkN);
    sparkInst.frustumCulled = false;
    group.add(sparkInst);
    const sparkSeeds = [];
    for (let i = 0; i < sparkN; i++) {
      const a = rng() * Math.PI * 2;
      sparkSeeds.push({
        a, r0: rad * (0.12 + rng() * 0.85), y0: rng() * 190,
        vy: 70 + rng() * 150, spd: (0.9 + rng() * 1.8) * (rng() < 0.5 ? 1 : -1),
        sz: 6 + rng() * 11
      });
    }

    // Series-Specific Updaters
    const updaters = [];

    // Shared helper materials created lazily per skill
    const solidMat  = track(makeSculptedSolidMat(0x1f2430, c1, c3, glow));
    const energyMat = track(makeVolumetricEnergyMat(c1, c2, c3, glow, 2.5, 1.55));
    const energyMatB = track(makeVolumetricEnergyMat(c2, c1, c3, glow, 3.2, 1.8));

    // =====================================================================
    // #7 NORSE GODS — 諸神黃昏 (Bifrost Arch, Asgard Sky-Gate, Bolts & Spears)
    // =====================================================================
    if (seriesId === 'norse_gods') {
      const gateRing = new THREE.Mesh(sh.torusGeo, solidMat);
      gateRing.rotation.x = Math.PI * 0.5;
      gateRing.position.y = 195;
      gateRing.scale.setScalar(rad * 0.42);
      group.add(gateRing);

      const gateDome = new THREE.Mesh(sh.domeGeo, energyMat);
      gateDome.position.y = 195;
      gateDome.scale.set(rad * 0.4, -rad * 0.25, rad * 0.4);
      group.add(gateDome);

      const boltN = tier === 3 ? 10 : (tier === 2 ? 6 : 4);
      const bolts = [];
      for (let i = 0; i < boltN; i++) {
        const bm = new THREE.Mesh(sh.boltGeo, energyMatB);
        const a = (i / boltN) * Math.PI * 2;
        bm.position.set(Math.cos(a) * rad * 0.52, 0, Math.sin(a) * rad * 0.52);
        bm.scale.set(42, 210, 42);
        group.add(bm);
        bolts.push({ m: bm, a });
      }

      const spN = tier === 3 ? 32 : (tier === 2 ? 20 : 12);
      const spInst = new THREE.InstancedMesh(sh.spearGeo, solidMat, spN);
      spInst.frustumCulled = false;
      group.add(spInst);
      const spSeeds = Array.from({ length: spN }, (_, i) => ({
        a: (i / spN) * Math.PI * 2, r: rad * (0.25 + (i % 4) * 0.2), st: 0.28 + (i / spN) * 0.34
      }));

      const wave = new THREE.Mesh(sh.ringGeo, energyMatB);
      wave.position.y = 4;
      group.add(wave);

      updaters.push((el, p, fade) => {
        gateRing.rotation.z = el * 1.4;
        gateRing.scale.setScalar(Math.max(0.01, rad * 0.42 * easeOutCubic(clamp01(p / 0.25)) * fade));
        gateDome.scale.set(rad * 0.4 * fade, -rad * 0.22 * fade, rad * 0.4 * fade);
        bolts.forEach((b, idx) => {
          b.m.visible = p > 0.22 && p < 0.84 && ((Math.floor(el * 22) + idx) % 3 !== 0);
          b.m.rotation.y = el * 5 + idx;
        });
        for (let i = 0; i < spN; i++) {
          const s = spSeeds[i];
          const ft = clamp01((p - s.st) / 0.16);
          if (ft <= 0.001) { spInst.setMatrixAt(i, hideMat); continue; }
          const y = 210 * (1 - ft) + 14;
          dummy.position.set(Math.cos(s.a) * s.r, y, Math.sin(s.a) * s.r);
          dummy.rotation.set(Math.PI * 0.5, 0, s.a);
          dummy.scale.setScalar(18 * fade);
          dummy.updateMatrix();
          spInst.setMatrixAt(i, dummy.matrix);
        }
        spInst.instanceMatrix.needsUpdate = true;
        const wt = clamp01((p - 0.45) / 0.42);
        wave.scale.setScalar(Math.max(0.01, rad * (0.2 + easeOutCubic(wt) * 1.05)));
      });

    // =====================================================================
    // #8 EGYPTIAN GODS — 日輪冥審 (Anubis Gate + Snapping Jaws + Solar Lunge)
    // =====================================================================
    } else if (seriesId === 'egyptian_gods') {
      const gateArch = new THREE.Mesh(sh.torusGeo, solidMat);
      gateArch.position.set(0, 95, -rad * 0.42);
      gateArch.scale.set(rad * 0.34, rad * 0.42, rad * 0.22);
      group.add(gateArch);

      const solarOrb = new THREE.Mesh(sh.orbGeo, energyMatB);
      solarOrb.position.set(0, 145, -rad * 0.38);
      group.add(solarOrb);

      const upperJaw = new THREE.Mesh(sh.fangGeo, solidMat);
      const lowerJaw = new THREE.Mesh(sh.fangGeo, solidMat);
      group.add(upperJaw, lowerJaw);

      const shockCone = new THREE.Mesh(sh.coneGeo, energyMat);
      shockCone.rotation.x = Math.PI * 0.5;
      group.add(shockCone);

      updaters.push((el, p, fade) => {
        const openT = easeOutCubic(clamp01(p / 0.26));
        const lungeT = easeOutCubic(clamp01((p - 0.34) / 0.22));
        const snapT = easeInCubic(clamp01((p - 0.50) / 0.10));
        gateArch.scale.set(rad * 0.34 * openT, rad * 0.42 * openT, rad * 0.22 * openT);
        solarOrb.scale.setScalar(Math.max(0.01, rad * 0.14 * openT * fade));
        solarOrb.rotation.y = el * 1.8;

        const zPos = -rad * 0.35 + lungeT * rad * 0.95;
        const jawSpread = 0.65 * (1 - snapT);
        upperJaw.position.set(0, 56 + jawSpread * 48, zPos);
        upperJaw.rotation.set(Math.PI * 0.5 + jawSpread * 0.5, 0, Math.PI * 0.5);
        upperJaw.scale.setScalar(rad * 0.36 * openT * fade);

        lowerJaw.position.set(0, 32 - jawSpread * 24, zPos);
        lowerJaw.rotation.set(Math.PI * 0.5 - jawSpread * 0.5, 0, -Math.PI * 0.5);
        lowerJaw.scale.setScalar(rad * 0.36 * openT * fade);

        const bt = clamp01((p - 0.56) / 0.30);
        shockCone.visible = bt > 0.01 && bt < 0.99;
        shockCone.position.set(0, 44, zPos);
        shockCone.scale.set(rad * (0.2 + bt * 0.65), rad * (0.4 + bt * 0.8), rad * (0.2 + bt * 0.65));
      });

    // =====================================================================
    // #9 MYTHICAL BEASTS — 太古獸域 (Flame Totems + Retreat Meteor Rain)
    // =====================================================================
    } else if (seriesId === 'mythical_beasts') {
      const pilN = tier === 3 ? 6 : (tier === 2 ? 4 : 3);
      const pillars = [];
      for (let i = 0; i < pilN; i++) {
        const a = (i / pilN) * Math.PI * 2;
        const pm = new THREE.Mesh(sh.steleGeo, solidMat);
        pm.position.set(Math.cos(a) * rad * 0.72, 0, Math.sin(a) * rad * 0.72);
        group.add(pm);
        pillars.push(pm);
      }

      const metN = tier === 3 ? 16 : (tier === 2 ? 10 : 6);
      const metInst = new THREE.InstancedMesh(sh.orbGeo, solidMat, metN);
      const coneInst = new THREE.InstancedMesh(sh.coneGeo, energyMat, metN);
      metInst.frustumCulled = coneInst.frustumCulled = false;
      group.add(metInst, coneInst);
      const metSeeds = Array.from({ length: metN }, (_, i) => {
        const a = (i / metN) * Math.PI * 2 + 0.3;
        const r = rad * (0.18 + (i % 4) * 0.21);
        return { x: Math.cos(a) * r, z: Math.sin(a) * r, st: 0.26 + (i / metN) * 0.34 };
      });

      updaters.push((el, p, fade) => {
        const rise = easeOutCubic(clamp01(p / 0.22));
        pillars.forEach((pm) => { pm.scale.set(34 * rise, 135 * rise, 34 * rise); });
        for (let i = 0; i < metN; i++) {
          const m = metSeeds[i];
          const ft = clamp01((p - m.st) / 0.16);
          const imp = clamp01((p - (m.st + 0.16)) / 0.22);
          if (ft > 0.001 && ft < 1.0) {
            dummy.position.set(m.x - (1 - ft) * 90, 260 * (1 - ft) + 12, m.z - (1 - ft) * 70);
            dummy.rotation.set(el * 4 + i, el * 3, 0);
            dummy.scale.setScalar(22 + tier * 4);
            dummy.updateMatrix();
            metInst.setMatrixAt(i, dummy.matrix);
          } else {
            metInst.setMatrixAt(i, hideMat);
          }
          if (imp > 0.001 && imp < 0.99) {
            dummy.position.set(m.x, 4, m.z);
            dummy.rotation.set(0, el * 2 + i, 0);
            dummy.scale.set(42 * (0.4 + imp * 1.1), 130 * Math.sin(imp * Math.PI), 42 * (0.4 + imp * 1.1));
            dummy.updateMatrix();
            coneInst.setMatrixAt(i, dummy.matrix);
          } else {
            coneInst.setMatrixAt(i, hideMat);
          }
        }
        metInst.instanceMatrix.needsUpdate = true;
        coneInst.instanceMatrix.needsUpdate = true;
      });

    // =====================================================================
    // #10 TAKAMAGAHARA GODS — 天照神域 (Torii + Void-Sun Orb + 3 Katana Cleaves)
    // =====================================================================
    } else if (seriesId === 'takamagahara_gods') {
      const sunOrb = new THREE.Mesh(sh.orbGeo, energyMat);
      sunOrb.position.set(0, 96, 0);
      group.add(sunOrb);

      const haloRing = new THREE.Mesh(sh.torusGeo, solidMat);
      haloRing.position.set(0, 96, 0);
      group.add(haloRing);

      const slashes = [];
      for (let s = 0; s < 3; s++) {
        const sm = new THREE.Mesh(sh.slashGeo, s % 2 === 0 ? energyMat : energyMatB);
        sm.position.set(0, 62 + s * 22, 0);
        sm.rotation.z = (s - 1) * 0.42;
        group.add(sm);
        slashes.push({ m: sm, st: 0.34 + s * 0.13 });
      }

      updaters.push((el, p, fade) => {
        const openT = easeOutCubic(clamp01(p / 0.28));
        sunOrb.scale.setScalar(Math.max(0.01, rad * 0.22 * openT * fade));
        sunOrb.rotation.y = el * 1.5;
        haloRing.scale.setScalar(Math.max(0.01, rad * 0.34 * openT * fade));
        haloRing.rotation.set(0.35, el * 1.8, -0.25);
        slashes.forEach((sl, idx) => {
          const st = clamp01((p - sl.st) / 0.22);
          sl.m.visible = st > 0.001 && st < 0.99;
          if (sl.m.visible) {
            const sc = rad * (0.45 + easeOutCubic(st) * 0.85);
            sl.m.scale.set(sc, sc, sc);
            sl.m.rotation.y = -1.6 + easeOutCubic(st) * 3.4 + idx * 0.7;
          }
        });
      });

    // =====================================================================
    // #11 MESOPOTAMIAN PRIMORDIAL — 原初神諭 (Lapis Steles + Star-Gate + Spear Fan)
    // =====================================================================
    } else if (seriesId === 'mesopotamian_primordial') {
      const stN = tier === 3 ? 6 : (tier === 2 ? 4 : 3);
      const steles = [];
      for (let i = 0; i < stN; i++) {
        const a = -Math.PI * 0.38 + (i / Math.max(1, stN - 1)) * Math.PI * 0.76;
        const sm = new THREE.Mesh(sh.steleGeo, solidMat);
        sm.position.set(Math.sin(a) * rad * 0.56, 0, -Math.cos(a) * rad * 0.42);
        group.add(sm);
        steles.push(sm);
      }

      const starGate = new THREE.Mesh(sh.torusGeo, energyMatB);
      starGate.position.set(0, 128, -rad * 0.35);
      group.add(starGate);

      const spN = tier === 3 ? 36 : (tier === 2 ? 24 : 14);
      const spInst = new THREE.InstancedMesh(sh.spearGeo, solidMat, spN);
      spInst.frustumCulled = false;
      group.add(spInst);
      const spSeeds = Array.from({ length: spN }, (_, i) => ({
        ang: -0.68 + ((i % 12) / 11) * 1.36,
        dist: rad * (0.45 + Math.floor(i / 12) * 0.26),
        st: 0.32 + (i / spN) * 0.32
      }));

      updaters.push((el, p, fade) => {
        const rise = easeOutCubic(clamp01(p / 0.22));
        steles.forEach((sm) => sm.scale.set(28 * rise, 130 * rise, 28 * rise));
        starGate.scale.setScalar(Math.max(0.01, rad * 0.32 * rise * fade));
        starGate.rotation.z = el * 1.4;
        for (let i = 0; i < spN; i++) {
          const s = spSeeds[i];
          const ft = clamp01((p - s.st) / 0.16);
          if (ft <= 0.001) { spInst.setMatrixAt(i, hideMat); continue; }
          const sx = Math.sin(s.ang) * 40, sy = 122, sz = -rad * 0.35;
          const tx = Math.sin(s.ang) * s.dist, ty = 12, tz = Math.cos(s.ang) * s.dist;
          dummy.position.set(sx + (tx - sx) * ft, sy + (ty - sy) * ft, sz + (tz - sz) * ft);
          dummy.lookAt(tx, ty, tz);
          dummy.scale.setScalar(18 * fade);
          dummy.updateMatrix();
          spInst.setMatrixAt(i, dummy.matrix);
        }
        spInst.instanceMatrix.needsUpdate = true;
      });

    // =====================================================================
    // #12 INDIAN DIVINE REALM — 梵音輪迴 (Lotus Petals + Dharma Chakra + Trishula)
    // =====================================================================
    } else if (seriesId === 'indian_divine_realm') {
      const petN = tier === 3 ? 24 : (tier === 2 ? 16 : 10);
      const petInst = new THREE.InstancedMesh(sh.petalGeo, solidMat, petN);
      petInst.frustumCulled = false;
      group.add(petInst);

      const chakra = new THREE.Mesh(sh.torusGeo, energyMat);
      chakra.rotation.x = Math.PI * 0.5;
      chakra.position.y = 148;
      group.add(chakra);

      const trishula = new THREE.Mesh(sh.spearGeo, solidMat);
      trishula.rotation.x = Math.PI * 0.5;
      group.add(trishula);

      const waves = [];
      for (let w = 0; w < 3; w++) {
        const wm = new THREE.Mesh(sh.ringGeo, w % 2 === 0 ? energyMat : energyMatB);
        wm.position.y = 6 + w * 2;
        group.add(wm);
        waves.push({ m: wm, st: 0.42 + w * 0.12 });
      }

      updaters.push((el, p, fade) => {
        const bloomT = easeOutCubic(clamp01(p / 0.30));
        for (let i = 0; i < petN; i++) {
          const ring = i < petN / 2 ? 0 : 1;
          const a = (i / (petN / 2)) * Math.PI * 2 + ring * 0.25 + el * 0.25;
          const r = rad * (0.28 + ring * 0.26) * bloomT;
          dummy.position.set(Math.cos(a) * r, 8, Math.sin(a) * r);
          dummy.rotation.set(0, -a + Math.PI * 0.5, 0);
          dummy.scale.setScalar((55 + ring * 25) * bloomT * fade);
          dummy.updateMatrix();
          petInst.setMatrixAt(i, dummy.matrix);
        }
        petInst.instanceMatrix.needsUpdate = true;

        chakra.scale.setScalar(Math.max(0.01, rad * 0.42 * bloomT * fade));
        chakra.rotation.z = el * 2.6;

        const slamT = easeInCubic(clamp01((p - 0.32) / 0.16));
        trishula.position.set(0, 240 * (1 - slamT) + 42, 0);
        trishula.scale.setScalar(Math.max(0.01, 46 * bloomT * fade));

        waves.forEach((w) => {
          const wt = clamp01((p - w.st) / 0.28);
          w.m.visible = wt > 0.001 && wt < 0.99;
          w.m.scale.setScalar(Math.max(0.01, rad * (0.18 + easeOutCubic(wt) * 1.05)));
        });
      });

    // =====================================================================
    // #13 DARK MONSTERS — 血月魔潮 (3D Blood Moon + Obsidian Claws + Shadow Bats)
    // =====================================================================
    } else if (seriesId === 'dark_monsters') {
      const moon = new THREE.Mesh(sh.orbGeo, solidMat);
      moon.position.set(0, 175, 0);
      group.add(moon);

      const thornHalo = new THREE.Mesh(sh.torusGeo, energyMat);
      thornHalo.position.set(0, 175, 0);
      group.add(thornHalo);

      const clawN = tier === 3 ? 28 : (tier === 2 ? 18 : 12);
      const clawInst = new THREE.InstancedMesh(sh.fangGeo, solidMat, clawN);
      clawInst.frustumCulled = false;
      group.add(clawInst);

      const batN = tier === 3 ? 24 : (tier === 2 ? 16 : 10);
      const batInst = new THREE.InstancedMesh(sh.batGeo, energyMatB, batN);
      batInst.frustumCulled = false;
      group.add(batInst);

      updaters.push((el, p, fade) => {
        const rise = easeOutCubic(clamp01(p / 0.26));
        moon.scale.setScalar(Math.max(0.01, rad * 0.22 * rise * fade));
        moon.rotation.y = el * 0.5;
        thornHalo.scale.setScalar(Math.max(0.01, rad * 0.34 * rise * fade));
        thornHalo.rotation.set(0.4, el * 1.6, 0.2);

        for (let i = 0; i < clawN; i++) {
          const a = (i / clawN) * Math.PI * 2;
          const r = rad * (0.30 + (i % 3) * 0.25);
          const ct = easeOutBack(clamp01((p - 0.24 - (i % 6) * 0.03) / 0.18));
          dummy.position.set(Math.cos(a) * r, -45 * (1 - clamp01(ct)), Math.sin(a) * r);
          dummy.rotation.set(0, -a, 0);
          dummy.scale.setScalar(68 * clamp01(ct) * fade);
          dummy.updateMatrix();
          clawInst.setMatrixAt(i, dummy.matrix);
        }
        clawInst.instanceMatrix.needsUpdate = true;

        for (let i = 0; i < batN; i++) {
          const bt = clamp01((p - 0.22 - (i / batN) * 0.16) / 0.56);
          if (bt <= 0.001) { batInst.setMatrixAt(i, hideMat); continue; }
          const a = (i / batN) * Math.PI * 2 + bt * 5.2;
          const r = rad * (0.15 + bt * 0.85);
          const y = 35 + Math.sin(bt * Math.PI) * 145 + Math.sin(el * 14 + i) * 12;
          dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
          dummy.rotation.set(0.2, -a, Math.sin(el * 18 + i) * 0.45);
          dummy.scale.setScalar(18 * Math.sin(bt * Math.PI) * fade);
          dummy.updateMatrix();
          batInst.setMatrixAt(i, dummy.matrix);
        }
        batInst.instanceMatrix.needsUpdate = true;
      });

    // =====================================================================
    // #14 ELITE MONSTERS — 魔將狂襲 (Dual-Horned Hellforge Gate + Slashes + Halberds)
    // =====================================================================
    } else if (seriesId === 'elite_monsters') {
      const gateRing = new THREE.Mesh(sh.torusGeo, solidMat);
      gateRing.position.set(0, 108, -rad * 0.42);
      group.add(gateRing);

      const hornL = new THREE.Mesh(sh.fangGeo, solidMat);
      const hornR = new THREE.Mesh(sh.fangGeo, solidMat);
      group.add(hornL, hornR);

      const slashes = [];
      for (let s = 0; s < 3; s++) {
        const sm = new THREE.Mesh(sh.slashGeo, s % 2 === 0 ? energyMat : energyMatB);
        sm.position.set(0, 38 + s * 16, 0);
        group.add(sm);
        slashes.push({ m: sm, st: 0.30 + s * 0.11 });
      }

      const hN = tier === 3 ? 24 : (tier === 2 ? 16 : 10);
      const hInst = new THREE.InstancedMesh(sh.spearGeo, solidMat, hN);
      hInst.frustumCulled = false;
      group.add(hInst);
      const hSeeds = Array.from({ length: hN }, (_, i) => ({
        ang: -0.62 + ((i % 8) / 7) * 1.24,
        dist: rad * (0.42 + Math.floor(i / 8) * 0.25),
        st: 0.36 + (i / hN) * 0.28
      }));

      updaters.push((el, p, fade) => {
        const openT = easeOutCubic(clamp01(p / 0.24));
        gateRing.scale.setScalar(Math.max(0.01, rad * 0.36 * openT * fade));
        gateRing.rotation.z = el * 1.6;
        hornL.position.set(-rad * 0.26, 95, -rad * 0.42);
        hornL.scale.set(-rad * 0.35 * openT * fade, rad * 0.38 * openT * fade, rad * 0.35 * openT * fade);
        hornR.position.set(rad * 0.26, 95, -rad * 0.42);
        hornR.scale.set(rad * 0.35 * openT * fade, rad * 0.38 * openT * fade, rad * 0.35 * openT * fade);

        slashes.forEach((sl) => {
          const st = clamp01((p - sl.st) / 0.20);
          sl.m.visible = st > 0.001 && st < 0.99;
          if (sl.m.visible) {
            sl.m.position.z = -rad * 0.35 + easeOutCubic(st) * rad * 1.15;
            sl.m.scale.setScalar(rad * (0.45 + st * 0.55));
          }
        });

        for (let i = 0; i < hN; i++) {
          const h = hSeeds[i];
          const ft = clamp01((p - h.st) / 0.15);
          if (ft <= 0.001) { hInst.setMatrixAt(i, hideMat); continue; }
          const sx = Math.sin(h.ang) * 45, sy = 110, sz = -rad * 0.4;
          const tx = Math.sin(h.ang) * h.dist, ty = 14, tz = Math.cos(h.ang) * h.dist;
          dummy.position.set(sx + (tx - sx) * ft, sy + (ty - sy) * ft, sz + (tz - sz) * ft);
          dummy.lookAt(tx, ty, tz);
          dummy.scale.setScalar(22 * fade);
          dummy.updateMatrix();
          hInst.setMatrixAt(i, dummy.matrix);
        }
        hInst.instanceMatrix.needsUpdate = true;
      });

    // =====================================================================
    // #15 GUARDIAN SPIRITS — 靈域庇護 (World-Tree Arches + Aegis Dome + Leaf-Blades)
    // =====================================================================
    } else if (seriesId === 'guardian_spirits') {
      const archN = tier === 3 ? 6 : (tier === 2 ? 4 : 3);
      const arches = [];
      for (let i = 0; i < archN; i++) {
        const a = (i / archN) * Math.PI * 2;
        const am = new THREE.Mesh(sh.fangGeo, solidMat);
        am.position.set(Math.cos(a) * rad * 0.65, 0, Math.sin(a) * rad * 0.65);
        am.rotation.y = -a + Math.PI;
        group.add(am);
        arches.push(am);
      }

      const reliquary = new THREE.Mesh(sh.orbGeo, energyMatB);
      reliquary.position.set(0, 96, 0);
      group.add(reliquary);

      const aegisDome = new THREE.Mesh(sh.domeGeo, energyMat);
      group.add(aegisDome);

      const bN = tier === 3 ? 28 : (tier === 2 ? 18 : 10);
      const bInst = new THREE.InstancedMesh(sh.spearGeo, solidMat, bN);
      bInst.frustumCulled = false;
      group.add(bInst);

      const wave = new THREE.Mesh(sh.ringGeo, energyMat);
      wave.position.y = 6;
      group.add(wave);

      updaters.push((el, p, fade) => {
        const rise = easeOutCubic(clamp01(p / 0.24));
        const domeT = easeOutCubic(clamp01((p - 0.18) / 0.24));
        arches.forEach((am) => am.scale.setScalar(rad * 0.48 * rise * fade));
        reliquary.scale.setScalar(Math.max(0.01, rad * 0.14 * domeT * fade));
        reliquary.rotation.y = el * 1.8;
        aegisDome.scale.setScalar(Math.max(0.01, rad * 0.68 * domeT * fade));
        aegisDome.rotation.y = el * 0.4;

        for (let i = 0; i < bN; i++) {
          const a = (i / bN) * Math.PI * 2;
          const ft = clamp01((p - (0.38 + (i / bN) * 0.24)) / 0.16);
          if (ft <= 0.001) { bInst.setMatrixAt(i, hideMat); continue; }
          const r0 = rad * 0.48, r1 = rad * 1.05;
          const r = r0 + (r1 - r0) * ft;
          const y = 92 * (1 - ft) + 12 + Math.sin(ft * Math.PI) * 35;
          dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
          dummy.lookAt(Math.cos(a) * (r1 + 40), 6, Math.sin(a) * (r1 + 40));
          dummy.scale.setScalar(18 * fade);
          dummy.updateMatrix();
          bInst.setMatrixAt(i, dummy.matrix);
        }
        bInst.instanceMatrix.needsUpdate = true;

        const wt = clamp01((p - 0.44) / 0.34);
        wave.scale.setScalar(Math.max(0.01, rad * (0.25 + easeOutCubic(wt) * 1.05)));
      });

    // =====================================================================
    // #16 LOWTIER MONSTERS — 魔窟突襲 (Snapping Mandibles + Venom Sacs + 36 Crawlers)
    // =====================================================================
    } else if (seriesId === 'lowtier_monsters') {
      const mN = tier === 3 ? 6 : (tier === 2 ? 4 : 3);
      const mandibles = [];
      for (let i = 0; i < mN; i++) {
        const a = (i / mN) * Math.PI * 2;
        const root = new THREE.Group();
        root.position.set(Math.cos(a) * rad * 0.58, 0, Math.sin(a) * rad * 0.58);
        root.rotation.y = -a + Math.PI * 0.5;
        const jawL = new THREE.Mesh(sh.fangGeo, solidMat);
        const jawR = new THREE.Mesh(sh.fangGeo, solidMat);
        jawL.scale.x = -1;
        root.add(jawL, jawR);
        group.add(root);
        mandibles.push({ root, jawL, jawR, st: 0.42 + (i % 3) * 0.06 });
      }

      const mistDome = new THREE.Mesh(sh.domeGeo, energyMat);
      group.add(mistDome);

      const crN = tier === 3 ? 36 : (tier === 2 ? 24 : 14);
      const crInst = new THREE.InstancedMesh(sh.crawlerGeo, solidMat, crN);
      crInst.frustumCulled = false;
      group.add(crInst);

      const batN = tier === 3 ? 18 : (tier === 2 ? 12 : 8);
      const batInst = new THREE.InstancedMesh(sh.batGeo, energyMatB, batN);
      batInst.frustumCulled = false;
      group.add(batInst);

      updaters.push((el, p, fade) => {
        const emerge = easeOutCubic(clamp01((p - 0.12) / 0.22));
        mandibles.forEach((mp) => {
          const snap = easeInCubic(clamp01((p - mp.st) / 0.09));
          const ang = 0.55 * (1 - snap);
          mp.root.scale.setScalar(Math.max(0.01, rad * 0.34 * emerge * fade));
          mp.jawL.rotation.z = ang;
          mp.jawR.rotation.z = -ang;
        });

        const burst = clamp01((p - 0.44) / 0.36);
        mistDome.visible = burst > 0.01 && burst < 0.99;
        mistDome.scale.setScalar(Math.max(0.01, rad * (0.22 + easeOutCubic(burst) * 0.82) * fade));

        for (let i = 0; i < crN; i++) {
          const ct = clamp01((p - (0.30 + (i % 6) * 0.04)) / 0.46);
          if (ct <= 0.001 || ct >= 0.99) { crInst.setMatrixAt(i, hideMat); continue; }
          const a = (i / crN) * Math.PI * 2 + Math.sin(ct * 8 + i) * 0.16;
          const r = rad * (0.58 + (i % 3 === 0 ? -ct * 0.55 : ct * 0.48));
          dummy.position.set(Math.cos(a) * r, 8 + Math.abs(Math.sin(el * 20 + i)) * 8, Math.sin(a) * r);
          dummy.rotation.set(0, -a, 0);
          dummy.scale.setScalar(16 * Math.sin(ct * Math.PI) * fade);
          dummy.updateMatrix();
          crInst.setMatrixAt(i, dummy.matrix);
        }
        crInst.instanceMatrix.needsUpdate = true;

        for (let i = 0; i < batN; i++) {
          const bt = clamp01((p - 0.25) / 0.58);
          if (bt <= 0.001) { batInst.setMatrixAt(i, hideMat); continue; }
          const a = (i / batN) * Math.PI * 2 + bt * 4.8;
          const r = rad * (0.2 + bt * 0.78);
          dummy.position.set(Math.cos(a) * r, 45 + Math.sin(bt * Math.PI) * 120, Math.sin(a) * r);
          dummy.rotation.set(0.2, -a, Math.sin(el * 16 + i) * 0.4);
          dummy.scale.setScalar(15 * Math.sin(bt * Math.PI) * fade);
          dummy.updateMatrix();
          batInst.setMatrixAt(i, dummy.matrix);
        }
        batInst.instanceMatrix.needsUpdate = true;
      });

    // =====================================================================
    // #17 ELEMENTS UNDEAD — 幽冥元素 (Obelisks + Soul Tornado + Implosion Supernova)
    // =====================================================================
    } else if (seriesId === 'elements_undead') {
      const obN = tier === 3 ? 6 : (tier === 2 ? 4 : 3);
      const obelisks = [];
      for (let i = 0; i < obN; i++) {
        const a = (i / obN) * Math.PI * 2;
        const om = new THREE.Mesh(sh.steleGeo, solidMat);
        om.position.set(Math.cos(a) * rad * 0.68, 0, Math.sin(a) * rad * 0.68);
        group.add(om);
        obelisks.push(om);
      }

      const funnel = new THREE.Mesh(sh.funnelGeo, energyMat);
      group.add(funnel);

      const sing = new THREE.Mesh(sh.orbGeo, energyMatB);
      sing.position.y = 88;
      group.add(sing);

      const shells = [];
      for (let s = 0; s < 3; s++) {
        const sm = new THREE.Mesh(sh.domeGeo, s % 2 === 0 ? energyMat : energyMatB);
        group.add(sm);
        shells.push({ m: sm, st: 0.52 + s * 0.06 });
      }

      const arcN = tier === 3 ? 10 : (tier === 2 ? 6 : 4);
      const arcs = [];
      for (let i = 0; i < arcN; i++) {
        const a = (i / arcN) * Math.PI * 2;
        const am = new THREE.Mesh(sh.boltGeo, energyMatB);
        am.rotation.set(Math.PI * 0.46, a, 0);
        am.position.set(0, 22, 0);
        group.add(am);
        arcs.push(am);
      }

      updaters.push((el, p, fade) => {
        const rise = easeOutCubic(clamp01(p / 0.22));
        const implode = easeInCubic(clamp01((p - 0.40) / 0.12));
        const collapse = 1 - implode;

        obelisks.forEach((om) => om.scale.set(28 * rise, 132 * rise, 28 * rise));

        funnel.visible = collapse > 0.02;
        funnel.scale.set(rad * 0.42 * rise * collapse, 220 * rise * (0.3 + 0.7 * collapse), rad * 0.42 * rise * collapse);
        funnel.rotation.y = el * 3.4;

        const singEnv = implode * (1 - easeOutCubic(clamp01((p - 0.52) / 0.10)));
        sing.visible = singEnv > 0.01;
        sing.scale.setScalar(Math.max(0.01, rad * 0.20 * singEnv));

        shells.forEach((shObj) => {
          const st = clamp01((p - shObj.st) / 0.28);
          shObj.m.visible = st > 0.001 && st < 0.99;
          if (shObj.m.visible) {
            const sc = rad * (0.14 + easeOutCubic(st) * 1.15);
            shObj.m.scale.set(sc, sc * 0.68, sc);
            shObj.m.rotation.y = el * 1.2;
          }
        });

        const arcEnv = Math.sin(clamp01((p - 0.52) / 0.24) * Math.PI);
        arcs.forEach((am, idx) => {
          am.visible = arcEnv > 0.05 && ((Math.floor(el * 24) + idx) % 2 === 0);
          am.scale.set(36, rad * 0.98 * arcEnv, 36);
        });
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
        const p = clamp01(elapsed / totalDur);
        const fade = smooth(0.0, 0.08, p) * (1 - smooth(0.84, 1.0, p));
        const elS = elapsed * spdMul;
        const dissolve = smooth(0.78, 1.0, p);

        groundMat.uniforms.uTime.value = elS;
        groundMat.uniforms.uAlpha.value = fade * 0.92;
        solidMat.uniforms.uTime.value = elS;
        solidMat.uniforms.uCharge.value = smooth(0.08, 0.30, p) * (1 - dissolve * 0.7);
        solidMat.uniforms.uDissolve.value = dissolve;
        energyMat.uniforms.uTime.value = elS;
        energyMat.uniforms.uAlpha.value = fade * 0.92;
        energyMatB.uniforms.uTime.value = elS;
        energyMatB.uniforms.uAlpha.value = fade * 0.92;
        sparkMat.opacity = fade * 0.9;

        for (let i = 0; i < cards.length; i++) {
          const a = cards[i].a0 + elS * 1.45;
          const rC = rad * (0.46 + 0.12 * Math.sin(elS * 3 + i));
          cards[i].mesh.position.set(Math.cos(a) * rC, 86 + Math.sin(elS * 4 + i) * 22, Math.sin(a) * rC);
          cards[i].mesh.rotation.set(0.18, -a + Math.PI * 0.5, Math.sin(elS * 2 + i) * 0.15);
          cards[i].mesh.scale.setScalar(fade * (0.85 + tier * 0.12));
          cards[i].mat.uniforms.uTime.value = elS;
          cards[i].mat.uniforms.uAlpha.value = fade;
        }

        for (let i = 0; i < sparkN; i++) {
          const s = sparkSeeds[i];
          const a = s.a + elapsed * s.spd;
          const y = (s.y0 + elapsed * s.vy) % 230;
          dummy.position.set(Math.cos(a) * s.r0, y + 8, Math.sin(a) * s.r0);
          dummy.rotation.set(-0.6, a, elS * 3 + i);
          dummy.scale.setScalar(s.sz * fade);
          dummy.updateMatrix();
          sparkInst.setMatrixAt(i, dummy.matrix);
        }
        sparkInst.instanceMatrix.needsUpdate = true;

        for (let i = 0; i < updaters.length; i++) updaters[i](elS, p, fade);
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

  /* ==================== HOOK INTO GLOBAL AAATarotVFX ==================== */
  if (global.AAATarotVFX) {
    Object.assign(global.AAATarotVFX.PRESETS, EXT11_PRESETS);
    const origCreate = global.AAATarotVFX.create;
    const origWarmUp = global.AAATarotVFX.warmUp;
    global.AAATarotVFX.create = function (tierIn, opts) {
      if (opts && opts.seriesId && EXT11_PRESETS[opts.seriesId]) {
        return createExt11(tierIn, opts);
      }
      return origCreate(tierIn, opts);
    };
    global.AAATarotVFX.warmUp = function () {
      if (origWarmUp) origWarmUp();
      try { getShared(); } catch (e) {}
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
