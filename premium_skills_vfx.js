/* Premium AAA Anime-Shader 3D Skill VFX Module
 * Built using the exact multi-layer GLSL shader craftsmanship of Hyperdimensional Meteor Arrow:
 * - 4-Band Anime Cel-Shaded Billowing Clouds with Dark Ink Fresnel Outlines & Texture Dissolve Erosion
 * - Razor-Thin Branching Ground Fractures & Scorch Shaders
 * - Sculpted 3D Lathe Spikes & Barbed Spears with Toon Rim Shading
 * - Crossed 3D Star-Flashes, Jagged Shockwave Rings, Polar-Rotating Broken Energy Arcs & Ballistic Shards/Rocks
 * Covers: hex_curse_sigil, mana_spark_pop, novice_rune_nova, permafrost_spikes,
 *         frost_dragon_cataclysm, crimson_cross_execution, judgment_spear_barrage */
(function (global) {
  'use strict';

  const PREMIUM_IDS = new Set([
    'hex_curse_sigil',
    'mana_spark_pop',
    'novice_rune_nova',
    'permafrost_spikes',
    'frost_dragon_cataclysm',
    'crimson_cross_execution',
    'judgment_spear_barrage'
  ]);

  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function smoothstep(e0, e1, x) { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ==================== SHARED HIGH-CRAFT PROCEDURAL TEXTURES & SCULPTED GEOMETRIES ==================== */
  let _res = null;
  function getRes() {
    if (_res) return _res;

    // 1. 256x256 FBM Dissolve + Streak + Radial Texture
    const sz = 256;
    const c1 = document.createElement('canvas'); c1.width = sz; c1.height = sz;
    const ctx1 = c1.getContext('2d'), img1 = ctx1.createImageData(sz, sz);
    const hash = (ix, iy) => { const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453; return n - Math.floor(n); };
    const vnoise = (x, y, p) => {
      const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
      const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
      const x0 = (ix % p + p) % p, x1 = (x0 + 1) % p, y0 = (iy % p + p) % p, y1 = (y0 + 1) % p;
      const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
      return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
    };
    for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
      const u = x / sz, v = y / sz;
      let f = 0, amp = 0.5, freq = 4;
      for (let o = 0; o < 4; o++) { f += amp * vnoise(u * freq, v * freq, freq); freq *= 2; amp *= 0.5; }
      const streak = vnoise(u * 10 + f * 1.6, v * 3, 10);
      const rad = clamp01(Math.hypot((u - 0.5) * 2, (v - 0.5) * 2));
      const idx = (y * sz + x) * 4;
      img1.data[idx] = Math.floor(clamp01(f) * 255);
      img1.data[idx + 1] = Math.floor(clamp01(streak) * 255);
      img1.data[idx + 2] = Math.floor(rad * 255);
      img1.data[idx + 3] = 255;
    }
    ctx1.putImageData(img1, 0, 0);
    const dissolveTex = new THREE.CanvasTexture(c1);
    dissolveTex.wrapS = dissolveTex.wrapT = THREE.RepeatWrapping;
    dissolveTex.generateMipmaps = false; dissolveTex.minFilter = THREE.LinearFilter;

    // 2. Jagged Anime Shockwave Ring Texture (192x192)
    const c2 = document.createElement('canvas'); c2.width = 192; c2.height = 192;
    const ctx2 = c2.getContext('2d'); ctx2.translate(96, 96);
    for (let layer = 0; layer < 2; layer++) {
      const baseR = layer === 0 ? 70 : 81;
      ctx2.beginPath();
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const r = baseR + (Math.sin(a * 5 + 0.7) * 6.5 + Math.cos(a * 11 - 0.4) * 3.8 + Math.sin(a * 17) * 2.2) * (layer === 0 ? 1 : 1.35);
        if (i === 0) ctx2.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx2.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx2.closePath();
      ctx2.strokeStyle = layer === 0 ? 'rgba(255,255,255,0.96)' : 'rgba(210,232,255,0.58)';
      ctx2.lineWidth = layer === 0 ? 8.5 : 3.5;
      ctx2.stroke();
    }
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2 + Math.sin(k * 4.3) * 0.16;
      ctx2.strokeStyle = 'rgba(255,255,255,0.72)'; ctx2.lineWidth = k % 3 === 0 ? 2.8 : 1.4;
      ctx2.beginPath(); ctx2.moveTo(Math.cos(a) * (42 + (k % 3) * 9), Math.sin(a) * (42 + (k % 3) * 9));
      ctx2.lineTo(Math.cos(a) * (81 + (k * 7) % 13), Math.sin(a) * (81 + (k * 7) % 13)); ctx2.stroke();
    }
    const shockTex = new THREE.CanvasTexture(c2);
    shockTex.generateMipmaps = false; shockTex.minFilter = THREE.LinearFilter;

    // 3. 512x512 Branching Razor-Thin Ground Fracture + Soot Texture (R=main cracks, G=hairlines, B=soot)
    const c3 = document.createElement('canvas'); c3.width = 512; c3.height = 512;
    const ctx3 = c3.getContext('2d');
    ctx3.fillStyle = '#000'; ctx3.fillRect(0, 0, 512, 512); ctx3.translate(256, 256);
    const rg = ctx3.createRadialGradient(0, 0, 4, 0, 0, 238);
    rg.addColorStop(0, 'rgba(0,0,255,0.95)'); rg.addColorStop(0.32, 'rgba(0,0,255,0.60)'); rg.addColorStop(0.72, 'rgba(0,0,255,0.18)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx3.fillStyle = rg; ctx3.beginPath(); ctx3.arc(0, 0, 238, 0, Math.PI * 2); ctx3.fill();
    const rngC = mulberry32(7331);
    const drawCrack = (x0, y0, ang, len, rw, steps, col, depth) => {
      let cx = x0, cy = y0, ca = ang; const sl = len / steps; ctx3.lineCap = 'round';
      for (let st = 0; st < steps; st++) {
        const t = st / steps, w = Math.max(0.5, rw * Math.pow(1 - t, 1.35));
        ca += (rngC() - 0.5) * (0.42 + t * 0.25);
        const nx = cx + Math.cos(ca) * sl * (0.75 + rngC() * 0.55);
        const ny = cy + Math.sin(ca) * sl * (0.75 + rngC() * 0.55);
        if (nx * nx + ny * ny > 60516) break;
        ctx3.strokeStyle = col; ctx3.lineWidth = w;
        ctx3.beginPath(); ctx3.moveTo(cx, cy); ctx3.lineTo(nx, ny); ctx3.stroke();
        if (depth > 0 && st > 0 && st < steps - 1 && rngC() < 0.48) {
          drawCrack(nx, ny, ca + (rngC() < 0.5 ? 1 : -1) * (0.38 + rngC() * 0.5), len * 0.55, w * 0.72, Math.max(3, steps - 2), depth === 2 ? 'rgba(255,140,0,0.92)' : 'rgba(0,255,0,0.88)', depth - 1);
        }
        cx = nx; cy = ny;
      }
    };
    ctx3.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2 + (rngC() - 0.5) * 0.22;
      drawCrack(Math.cos(a) * 4, Math.sin(a) * 4, a, 145 + rngC() * 100, 2.8, 9, 'rgba(255,90,0,0.98)', 2);
    }
    for (let k = 0; k < 24; k++) {
      const a = rngC() * Math.PI * 2, r0 = 16 + rngC() * 52;
      drawCrack(Math.cos(a) * r0, Math.sin(a) * r0, a + (rngC() - 0.5) * 0.7, 55 + rngC() * 88, 1.3, 6, 'rgba(0,255,0,0.84)', 1);
    }
    ctx3.globalCompositeOperation = 'source-over';
    const scorchTex = new THREE.CanvasTexture(c3);
    scorchTex.generateMipmaps = false; scorchTex.minFilter = THREE.LinearFilter;

    // 4. Sculpted 3D Geometries
    const spikePts = [new THREE.Vector2(0.001, 0), new THREE.Vector2(0.28, 0.04), new THREE.Vector2(0.21, 0.18), new THREE.Vector2(0.13, 0.42), new THREE.Vector2(0.065, 0.72), new THREE.Vector2(0.001, 1.0)];
    const spikeGeo = new THREE.LatheGeometry(spikePts, 7); spikeGeo.computeVertexNormals();

    // Sculpted 3D Barbed Spearhead + Shaft (identical technique to Meteor Arrow)
    const shaftPts = [new THREE.Vector2(0.001, 1.2), new THREE.Vector2(0.085, 0.45), new THREE.Vector2(0.095, -0.35), new THREE.Vector2(0.075, -1.35), new THREE.Vector2(0.035, -2.05), new THREE.Vector2(0.001, -2.25)];
    const shaftGeo = new THREE.LatheGeometry(shaftPts, 8); shaftGeo.rotateX(Math.PI / 2); shaftGeo.computeVertexNormals();

    const buildArrowhead = () => {
      const pos = [0, 0, 1.72], uvs = [0, 1], idx = [];
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 === 0 ? 0.25 : 0.13; pos.push(Math.cos(a) * r, Math.sin(a) * r, i % 2 === 0 ? 0.66 : 0.74); uvs.push(i % 2 === 0 ? 0.72 : 0.35, 0.68); }
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 === 0 ? 0.56 : 0.15; pos.push(Math.cos(a) * r, Math.sin(a) * r, i % 2 === 0 ? -0.68 : -0.14); uvs.push(i % 2 === 0 ? 1 : 0.32, i % 2 === 0 ? 0.02 : 0.28); }
      pos.push(0, 0, -0.04); uvs.push(0, 0.32);
      for (let i = 0; i < 8; i++) { const n = (i + 1) % 8; idx.push(0, 1 + i, 1 + n, 1 + i, 9 + i, 1 + n, 1 + n, 9 + i, 9 + n, 9 + i, 17, 9 + n); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx); g.computeVertexNormals(); return g;
    };
    const headGeo = buildArrowhead();

    // Crossed 3D Ribbon Trail
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.Float32BufferAttribute([-0.38,0,0, 0.38,0,0, -0.12,0,-1, 0.12,0,-1, 0,-0.38,0, 0,0.38,0, 0,-0.12,-1, 0,0.12,-1], 3));
    trailGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0,1, 1,1, 0,0, 1,0, 0,1, 1,1, 0,0, 1,0], 2));
    trailGeo.setIndex([0,2,1, 1,2,3, 4,6,5, 5,6,7]);

    // 3-Plane Crossed 3D Anime Star Flash
    const buildStarFlash = () => {
      const pos = [], uvs = [], idx = []; let o = 0;
      const planes = [[0,0,0], [0,Math.PI/2,0], [Math.PI/2,0,Math.PI/4]];
      const q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3();
      const quad = [[-1,-1,0,0,0],[1,-1,0,1,0],[-1,1,0,0,1],[1,1,0,1,1]];
      for (const rot of planes) {
        q.setFromEuler(e.set(rot[0], rot[1], rot[2]));
        for (const p of quad) { v.set(p[0], p[1], p[2]).applyQuaternion(q); pos.push(v.x, v.y, v.z); uvs.push(p[3], p[4]); }
        idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); o += 4;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx); return g;
    };
    const starFlashGeo = buildStarFlash();

    // Sculpted Angular Rock + Dimensional Shard
    const rockGeo = new THREE.SphereGeometry(0.24, 5, 4);
    const rp = rockGeo.attributes.position;
    for (let i = 0; i < rp.count; i++) {
      const vx = rp.getX(i), vy = rp.getY(i), vz = rp.getZ(i), l = Math.hypot(vx, vy, vz) || 1;
      const fac = 0.72 + 0.42 * Math.abs(Math.sin((vx/l)*3.7 + (vy/l)*5.1 + (vz/l)*4.3));
      rp.setXYZ(i, vx * fac * 1.28, vy * fac * 0.72, vz * fac);
    }
    rockGeo.computeVertexNormals();

    const shardGeo = new THREE.SphereGeometry(0.16, 4, 2);
    shardGeo.scale(0.68, 1.9, 0.68); shardGeo.computeVertexNormals();

    const streakGeo = new THREE.ConeGeometry(0.042, 1, 4, 1); streakGeo.translate(0, 0.5, 0);
    const discGeo = new THREE.PlaneGeometry(2, 2); discGeo.rotateX(-Math.PI / 2);

    _res = {
      dissolveTex, shockTex, scorchTex,
      spikeGeo, shaftGeo, headGeo, trailGeo, starFlashGeo, rockGeo, shardGeo, streakGeo, discGeo,
      cloudGeo: new THREE.SphereGeometry(1, 14, 10),
      arcRingGeo: new THREE.RingGeometry(0.91, 1.0, 28)
    };
    return _res;
  }

  /* ==================== ANIME CEL-SHADED GLSL SHADER FACTORIES ==================== */
  function makeAnimeCloudMat(cMain, cMid, cRim, cDark, cHeat) {
    const r = getRes();
    return new THREE.ShaderMaterial({
      transparent: false, depthWrite: true, side: THREE.FrontSide,
      uniforms: {
        uAge: { value: 0 }, uTime: { value: 0 }, uSeed: { value: 0 },
        uMain: { value: new THREE.Color(cMain) }, uMid: { value: new THREE.Color(cMid) },
        uRim: { value: new THREE.Color(cRim) }, uDark: { value: new THREE.Color(cDark) },
        uHeat: { value: new THREE.Color(cHeat) }, uNoise: { value: r.dissolveTex }
      },
      vertexShader: `
        uniform float uAge; uniform float uTime; uniform float uSeed;
        varying vec3 vN; varying vec3 vWN; varying vec3 vV; varying vec2 vUv;
        void main(){
          vUv=uv; vec3 d=normalize(position);
          vec3 s=sin(d*3.8+vec3(uSeed+uTime*2.4,-uTime*1.9,uSeed));
          float disp=(s.x*s.y*s.z*0.30+sin(dot(d,vec3(7.1,6.5,7.3))+uSeed)*0.08)*(0.72+0.50*uAge);
          vec4 wp=modelMatrix*vec4(position+d*disp,1.0); vec4 mv=viewMatrix*wp;
          vec3 nObj=normalize(d+vec3(disp*0.55));
          vWN=normalize(mat3(modelMatrix)*nObj); vN=normalize(normalMatrix*nObj); vV=normalize(-mv.xyz);
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader: `
        uniform float uAge; uniform float uSeed; uniform vec3 uMain; uniform vec3 uMid; uniform vec3 uRim; uniform vec3 uDark; uniform vec3 uHeat; uniform sampler2D uNoise;
        varying vec3 vN; varying vec3 vWN; varying vec3 vV; varying vec2 vUv;
        void main(){
          float er=0.0;
          if(uAge>0.42){
            float n=texture2D(uNoise,vUv*2.2+vec2(uSeed*0.37,uAge*0.35)).r;
            float cut=smoothstep(0.42,0.98,uAge);
            if(n<cut) discard;
            er=smoothstep(cut+0.12,cut+0.01,n)*smoothstep(0.42,0.52,uAge);
          }
          float nv=clamp(dot(normalize(vN),normalize(vV)),0.0,1.0);
          float fr=pow(1.0-nv,1.50);
          float ct=(dot(normalize(vWN),normalize(vec3(-0.42,0.78,0.46)))*0.5+0.5)*0.62+nv*0.38;
          float oh=(1.0-smoothstep(0.0,0.24,uAge))*smoothstep(0.28,0.80,nv);
          vec3 lit=mix(uMain,uHeat*1.15,oh*0.85);
          vec3 col=mix(uDark,uMid,smoothstep(0.34,0.44,ct));
          col=mix(col,lit,smoothstep(0.54,0.64,ct)*(1.0-smoothstep(0.45,0.92,uAge)));
          col=mix(col,uRim,smoothstep(0.46,0.64,fr)*(1.0-uAge*0.25));
          col=mix(col,uDark*0.42,smoothstep(0.76,0.89,fr)*0.90);
          col+=mix(uMain,uRim,0.5)*er*1.25;
          gl_FragColor=vec4(col*mix(1.0,0.68,smoothstep(0.42,0.96,uAge)),1.0);
        }`
    });
  }

  function makeToonSpikeMat(cRoot, cShaft, cRim, cDark) {
    return new THREE.ShaderMaterial({
      transparent: false, depthWrite: true, side: THREE.FrontSide,
      uniforms: { uRoot: { value: new THREE.Color(cRoot) }, uShaft: { value: new THREE.Color(cShaft) }, uRim: { value: new THREE.Color(cRim) }, uDark: { value: new THREE.Color(cDark) } },
      vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vWN; varying vec3 vV; void main(){ vUv=uv; vec4 wp=modelMatrix*vec4(position,1.0); vec4 mv=viewMatrix*wp; vWN=normalize(mat3(modelMatrix)*normal); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `
        uniform vec3 uRoot; uniform vec3 uShaft; uniform vec3 uRim; uniform vec3 uDark;
        varying vec2 vUv; varying vec3 vN; varying vec3 vWN; varying vec3 vV;
        void main(){
          float nv=clamp(dot(normalize(vN),normalize(vV)),0.0,1.0);
          float fr=pow(1.0-nv,1.40);
          float ct=(dot(normalize(vWN),normalize(vec3(-0.42,0.78,0.46)))*0.5+0.5)*0.52+nv*0.48;
          vec3 col=mix(uDark,uShaft,smoothstep(0.28,0.40,ct));
          col=mix(col,uRoot,max(smoothstep(0.50,0.62,ct)*(1.0-smoothstep(0.32,0.85,vUv.y))*0.85,(1.0-smoothstep(0.0,0.34,vUv.y))*0.88));
          col=mix(col,uRim,smoothstep(0.42,0.64,fr)*0.88);
          col=mix(col,uDark*0.4,smoothstep(0.70,0.86,fr)*0.90);
          gl_FragColor=vec4(col,1.0);
        }`
    });
  }

  function makeCrackGroundMat(cHot, cMain, cCool) {
    const r = getRes();
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 }, uAge: { value: 0 },
        uScorch: { value: r.scorchTex }, uNoise: { value: r.dissolveTex },
        uHot: { value: new THREE.Color(cHot) }, uMain: { value: new THREE.Color(cMain) }, uCool: { value: new THREE.Color(cCool) }
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uTime; uniform float uAge; uniform sampler2D uScorch; uniform sampler2D uNoise; uniform vec3 uHot; uniform vec3 uMain; uniform vec3 uCool;
        varying vec2 vUv;
        void main(){
          if(uAge>0.44 && texture2D(uNoise,vUv*2.4).r < smoothstep(0.45,1.0,uAge)) discard;
          vec3 sc=texture2D(uScorch,vUv).rgb;
          float cm=max(smoothstep(0.15,0.68,sc.r),smoothstep(0.17,0.64,sc.g)*0.78);
          float a=max(sc.b*0.50,cm*0.98)*(1.0-smoothstep(0.65,1.0,uAge));
          if(a<0.02) discard;
          float rd=length((vUv-0.5)*2.0);
          float h=1.0-smoothstep(0.0,0.30,uAge);
          vec3 gc=mix(mix(uMain*1.25,uCool*1.38,rd*0.8),mix(uHot*1.35,vec3(1.0,0.97,0.82),0.55),h*(1.0-rd*0.45));
          gc=mix(gc,vec3(0.95,0.99,1.0),smoothstep(0.52,0.94,sc.r)*(0.6+0.4*h));
          float pulse=0.82+0.18*sin(rd*18.0-uTime*12.0);
          gl_FragColor=vec4(mix(vec3(0.03,0.02,0.08),gc*pulse*1.2,smoothstep(0.08,0.44,cm)),a);
        }`
    });
  }

  function makeStarFlashMat(c1, c2) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uAge: { value: 0 }, uC1: { value: new THREE.Color(c1) }, uC2: { value: new THREE.Color(c2) } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uAge; uniform vec3 uC1; uniform vec3 uC2; varying vec2 vUv;
        void main(){
          vec2 c=(vUv-0.5)*2.0; float r=length(c);
          float cr=max(smoothstep(0.075,0.0,abs(c.x))*smoothstep(1.0,0.0,abs(c.y)), smoothstep(0.075,0.0,abs(c.y))*smoothstep(1.0,0.0,abs(c.x)));
          float m=max(cr*0.95,smoothstep(0.30,0.0,r)*0.88);
          float a=m*(1.0-uAge)*0.92; if(a<0.02) discard;
          gl_FragColor=vec4(mix(mix(uC1,uC2,uAge),vec3(0.95,0.98,1.0),smoothstep(0.35,0.9,m))*1.25,a);
        }`
    });
  }

  function makeBrokenArcMat(c1, c2, dirSign, phase) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uAge: { value: 0 }, uC1: { value: new THREE.Color(c1) }, uC2: { value: new THREE.Color(c2) }, uDir: { value: dirSign }, uPh: { value: phase } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uAge; uniform vec3 uC1; uniform vec3 uC2; uniform float uDir; uniform float uPh; varying vec2 vUv;
        void main(){
          vec2 c=(vUv-0.5)*2.0; float rn=clamp((length(c)-0.91)/0.09,0.0,1.0);
          float ang=atan(c.y,c.x)+uAge*6.8*uDir+uPh;
          float ae=smoothstep(mix(0.36,0.92,uAge),mix(0.58,1.05,uAge),max(sin(ang*2.0)*0.5+0.5,(sin(ang*3.0+1.7)*0.5+0.5)*0.82));
          float m=smoothstep(0.10,0.55,(1.0-abs(rn-0.5)*2.0)*ae); if(m<0.04) discard;
          vec3 col=mix(uC1*1.1,uC2*1.2,sin(ang)*0.5+0.5);
          gl_FragColor=vec4(col*1.15,m*(1.0-smoothstep(0.55,1.0,uAge))*0.90);
        }`
    });
  }

  function makePortalRiftMat(c1, c2) {
    const r = getRes();
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uOpen: { value: 0 }, uDissolve: { value: 0 }, uC1: { value: new THREE.Color(c1) }, uC2: { value: new THREE.Color(c2) }, uNoise: { value: r.dissolveTex } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uTime; uniform float uOpen; uniform float uDissolve; uniform vec3 uC1; uniform vec3 uC2; uniform sampler2D uNoise; varying vec2 vUv;
        void main(){
          if(uOpen<0.01) discard;
          vec2 p=(vUv-0.5)*2.0; float r=length(p); if(r>1.0) discard;
          float ang=atan(p.y,p.x);
          vec3 n=texture2D(uNoise,vUv*1.5+vec2(uTime*0.08,-uTime*0.05)).rgb;
          float dm=mix(n.r,n.g,0.45)*0.78+(1.0-r)*0.22;
          if(dm<uDissolve) discard;
          float eb=smoothstep(uDissolve+0.18,uDissolve+0.01,dm)*smoothstep(0.0,0.05,uDissolve);
          float sw=sin(ang*3.0+r*6.0-uTime*3.4+n.r*3.0)*0.5+0.5;
          float ripple=smoothstep(0.70,0.96,sin(r*16.0-uTime*9.0)*0.5+0.5)*smoothstep(0.9,0.1,r);
          float star=max(smoothstep(0.08,0.0,abs(p.x))*smoothstep(0.65,0.0,abs(p.y)), smoothstep(0.08,0.0,abs(p.y))*smoothstep(0.65,0.0,abs(p.x)));
          float rim=smoothstep(0.74,0.94,r)*smoothstep(1.0,0.90,r);
          vec3 col=mix(uC1*0.65,uC2*1.15,sw)+vec3(0.85,0.97,1.0)*(ripple*0.6+star*1.2+rim*0.95)+uC2*eb*1.6;
          gl_FragColor=vec4(col,max(smoothstep(1.0,0.82,r)*uOpen,eb*0.95));
        }`
    });
  }

  function makeCurseSigilMat(c1, c2, isPentagram) {
    const r = getRes();
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uAge: { value: 0 }, uC1: { value: new THREE.Color(c1) }, uC2: { value: new THREE.Color(c2) }, uNoise: { value: r.dissolveTex } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uTime; uniform float uAge; uniform vec3 uC1; uniform vec3 uC2; uniform sampler2D uNoise; varying vec2 vUv;
        void main(){
          vec2 p=(vUv-0.5)*2.0; float r=length(p); if(r>1.0) discard;
          float ang=atan(p.y,p.x);
          float n=texture2D(uNoise,vUv*2.0+vec2(uTime*0.15,-uTime*0.12)).r;
          float cut=smoothstep(0.68,1.0,uAge);
          if(n<cut) discard;
          float outerR=smoothstep(0.045,0.0,abs(r-0.92));
          float innerR=smoothstep(0.035,0.0,abs(r-0.66));
          float ticks=smoothstep(0.72,0.90,sin(ang*${isPentagram ? '15.0' : '18.0'}+uTime*3.0)*0.5+0.5)*smoothstep(0.94,0.82,r)*smoothstep(0.66,0.78,r);
          float starLine=smoothstep(0.05,0.0,abs(cos(ang*${isPentagram ? '2.5' : '3.0'}+uTime*1.4)*r - 0.34))*smoothstep(0.90,0.12,r);
          float core=smoothstep(0.28,0.0,r)*(0.75+0.25*sin(uTime*14.0));
          float m=max(max(outerR,innerR*0.85),max(ticks*0.75,max(starLine*0.95,core)));
          if(m<0.04) discard;
          vec3 col=mix(uC1,uC2,r*0.7+n*0.3)+vec3(0.95,0.97,1.0)*smoothstep(0.65,0.98,m)*0.7;
          float fade=smoothstep(0.0,0.12,uAge)*(1.0-smoothstep(0.72,1.0,uAge));
          gl_FragColor=vec4(col*1.35,m*fade);
        }`
    });
  }

  function makeSlashBladeMat(cHot, cMain, cEdge, cDark) {
    const r = getRes();
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uP: { value: 0 }, uHot: { value: new THREE.Color(cHot) }, uMain: { value: new THREE.Color(cMain) }, uEdge: { value: new THREE.Color(cEdge) }, uDark: { value: new THREE.Color(cDark) }, uNoise: { value: r.dissolveTex } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uP; uniform vec3 uHot; uniform vec3 uMain; uniform vec3 uEdge; uniform vec3 uDark; uniform sampler2D uNoise; varying vec2 vUv;
        void main(){
          float n=texture2D(uNoise,vec2(vUv.x*3.0-uP*2.2,vUv.y*1.8)).r;
          float head=smoothstep(uP+0.06,uP-0.05,vUv.x);
          float tail=smoothstep(max(0.0,uP-0.68),max(0.06,uP-0.16),vUv.x);
          float sw=head*tail;
          float rad=smoothstep(0.0,0.18,vUv.y)*smoothstep(1.0,0.82,vUv.y);
          float a=sw*rad*(0.78+0.35*n)*(1.0-smoothstep(0.72,1.0,uP));
          if(a<0.05) discard;
          vec3 col=mix(uDark,uEdge,smoothstep(0.12,0.34,vUv.y));
          col=mix(col,uMain,smoothstep(0.36,0.62,vUv.y));
          col=mix(col,uHot,smoothstep(0.68,0.88,vUv.y));
          gl_FragColor=vec4(col*1.25,a);
        }`
    });
  }

  function makeArcGeo(innerR, outerR, spanRad, segs) {
    const pos = [], uvs = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, a = -spanRad * 0.5 + t * spanRad, tap = Math.sin(t * Math.PI);
      const rIn = innerR + (outerR - innerR) * (1 - tap) * 0.45;
      pos.push(Math.cos(a) * rIn, 0, Math.sin(a) * rIn, Math.cos(a) * outerR, 0, Math.sin(a) * outerR);
      uvs.push(t, 0, t, 1);
    }
    for (let i = 0; i < segs; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx); return g;
  }

  /* ==================== REUSABLE MULTI-LAYER ANIME IMPACT DETONATOR ==================== */
  function addAnimeDetonation(ctx, cfg) {
    const { group, updaters, track, R, duration } = ctx;
    const r = getRes();
    const delay = cfg.delay || 0;
    const ox = cfg.ox || 0, oz = cfg.oz || 0;
    const rad = cfg.rad || R;
    const rng = mulberry32(cfg.seed || 4242);

    // 1. 3D Crossed Star-Flash
    const fMat = makeStarFlashMat(cfg.heat, cfg.rim);
    const fMesh = track(new THREE.Mesh(r.starFlashGeo, fMat));
    fMesh.position.set(ox, rad * 0.28, oz); fMesh.visible = false; group.add(fMesh);

    // 2. Razor-Thin Branching Ground Fractures
    const cMat = makeCrackGroundMat(cfg.heat, cfg.mid, cfg.rim);
    const cMesh = track(new THREE.Mesh(r.discGeo, cMat));
    cMesh.position.set(ox, 2.2, oz); cMesh.rotation.y = rng() * 6.28; cMesh.visible = false; group.add(cMesh);

    // 3. Jagged Shockwave Ring
    const sMat = new THREE.MeshBasicMaterial({ map: r.shockTex, color: cfg.main, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const sMesh = track(new THREE.Mesh(r.discGeo, sMat));
    sMesh.position.set(ox, 3.0, oz); sMesh.rotation.y = rng() * 6.28; sMesh.visible = false; group.add(sMesh);

    // 4. Rotating Broken Energy Arcs (2 tilted rings)
    const arcs = [];
    for (let i = 0; i < (cfg.arcCnt || 2); i++) {
      const aMat = makeBrokenArcMat(cfg.mid, cfg.rim, i % 2 === 0 ? 1 : -1, rng() * 6.28);
      const aMesh = track(new THREE.Mesh(r.arcRingGeo, aMat));
      aMesh.rotation.set(Math.PI * 0.5 + (rng() - 0.5) * 0.45, rng() * 6.28, (rng() - 0.5) * 0.4);
      aMesh.visible = false; group.add(aMesh);
      arcs.push({ m: aMesh, mat: aMat, yOff: rad * (0.28 + i * 0.16), maxR: rad * (0.82 + i * 0.22) });
    }

    // 5. Anime Cel-Shaded Billowing Clouds (displaced 3D spheres with dark ink outline + dissolve!)
    const clouds = [];
    const cCnt = cfg.cloudCnt || 5;
    for (let i = 0; i < cCnt; i++) {
      const pa = (i / cCnt) * Math.PI * 2 + rng() * 0.8;
      const pr = i === 0 ? 0 : rad * (0.26 + rng() * 0.34);
      const clMat = makeAnimeCloudMat(cfg.main, cfg.mid, cfg.rim, cfg.dark, cfg.heat);
      clMat.uniforms.uSeed.value = i * 1.37 + (cfg.seed || 0) * 0.01;
      const clM = track(new THREE.Mesh(r.cloudGeo, clMat));
      clM.visible = false; group.add(clM);
      clouds.push({ m: clM, mat: clMat, px: ox + Math.cos(pa) * pr, pz: oz + Math.sin(pa) * pr, py: rad * (i === 0 ? 0.26 : 0.14 + rng() * 0.25), baseR: rad * (i === 0 ? 0.38 : 0.20 + rng() * 0.14), d: i * 0.02 });
    }

    // 6. Sculpted Toon-Shaded 3D Spikes shooting radially out of the blast
    const spikes = [];
    const up = new THREE.Vector3(0, 1, 0);
    const spMat = makeToonSpikeMat(cfg.main, cfg.mid, cfg.rim, cfg.dark);
    const spCnt = cfg.spikeCnt || 10;
    for (let i = 0; i < spCnt; i++) {
      const az = (i / spCnt) * Math.PI * 2 + (rng() - 0.5) * 0.35;
      const el = i < 4 ? 0.18 + rng() * 0.38 : 0.52 + rng() * 0.78;
      const dir = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).normalize();
      const sm = track(new THREE.Mesh(r.spikeGeo, spMat));
      sm.quaternion.setFromUnitVectors(up, dir); sm.visible = false; group.add(sm);
      spikes.push({ m: sm, dir, len: rad * (0.72 + rng() * 0.52), wid: rad * (0.14 + rng() * 0.08) });
    }

    // 7. Ballistic Flying Angular Rocks + Glowing Dimensional Shards
    const debris = [];
    const shCnt = cfg.shardCnt || 8;
    for (let i = 0; i < shCnt; i++) {
      const az = rng() * Math.PI * 2, spd = rad * (1.1 + rng() * 1.4);
      const isShard = i % 2 === 0;
      const dMat = new THREE.MeshStandardMaterial({
        color: isShard ? cfg.main : 0x5C534A,
        emissive: isShard ? cfg.rim : cfg.mid, emissiveIntensity: isShard ? 0.75 : 0.28, roughness: 0.35
      });
      const dm = track(new THREE.Mesh(isShard ? r.shardGeo : r.rockGeo, dMat));
      dm.visible = false; group.add(dm);
      debris.push({ m: dm, vx: Math.cos(az) * spd, vy: rad * (1.8 + rng() * 1.6), vz: Math.sin(az) * spd, sc: rad * (0.14 + rng() * 0.12), rx: (rng() - 0.5) * 12, ry: (rng() - 0.5) * 12 });
    }

    updaters.push((u, dt, el) => {
      if (u < delay) return;
      const lu = clamp01((u - delay) / Math.max(0.05, 1 - delay));
      const lt = lu * duration * (1 - delay);

      // Star Flash (first 18% of burst)
      if (lu < 0.18) {
        const fu = lu / 0.18;
        fMesh.visible = true; fMat.uniforms.uAge.value = fu;
        fMesh.scale.setScalar(rad * 0.85 * (1 - fu * 0.4));
        fMesh.rotation.y += dt * 5;
      } else fMesh.visible = false;

      // Ground Fractures
      cMesh.visible = lu < 0.98;
      cMat.uniforms.uTime.value = el; cMat.uniforms.uAge.value = lu;
      cMesh.scale.setScalar(rad * (0.38 + 0.68 * Math.pow(smoothstep(0, 0.12, lu), 0.45)));

      // Shockwave Ring
      if (lu < 0.48) {
        const su = lu / 0.48;
        sMesh.visible = true;
        sMesh.scale.setScalar(rad * (0.28 + Math.pow(su, 0.46) * 0.95));
        sMat.opacity = (1 - su) * 0.95;
      } else sMesh.visible = false;

      // Broken Energy Arcs
      arcs.forEach(a => {
        if (lu > 0.03 && lu < 0.72) {
          const au = (lu - 0.03) / 0.69;
          a.m.visible = true; a.mat.uniforms.uAge.value = au;
          const sc = a.maxR * Math.pow(smoothstep(0, 0.42, au), 0.52) * (0.72 + 0.36 * au);
          a.m.scale.set(sc, sc, 1); a.m.position.set(ox, a.yOff + au * 22, oz);
        } else a.m.visible = false;
      });

      // Cel-Shaded Billowing Clouds
      clouds.forEach(c => {
        const cu = clamp01((lu - c.d) / 0.88);
        if (lu < c.d || cu >= 0.99) { c.m.visible = false; return; }
        c.m.visible = true; c.mat.uniforms.uAge.value = cu; c.mat.uniforms.uTime.value = el;
        const sc = c.baseR * (0.48 + 0.52 * Math.pow(smoothstep(0, 0.16, cu), 0.45)) * (0.88 + 0.34 * cu);
        c.m.scale.set(sc, sc * (0.94 + 0.14 * (1 - cu)), sc);
        c.m.position.set(ox + (c.px - ox) * (0.68 + 0.48 * cu), c.py * (0.55 + 0.68 * cu), oz + (c.pz - oz) * (0.68 + 0.48 * cu));
      });

      // Toon Spikes
      const spU = clamp01(lu / 0.56);
      spikes.forEach(sp => {
        if (spU >= 0.98) { sp.m.visible = false; return; }
        const taper = 1 - smoothstep(0.28, 1, spU);
        const len = sp.len * (0.6 + 0.4 * Math.pow(smoothstep(0, 0.14, spU), 0.4)) * (0.5 + 0.5 * taper);
        const wid = sp.wid * taper * 1.35;
        sp.m.visible = len > 2 && wid > 1;
        sp.m.scale.set(Math.max(0.1, wid), Math.max(0.1, len), Math.max(0.1, wid));
        sp.m.position.set(ox, rad * 0.18, oz).addScaledVector(sp.dir, (0.08 + Math.pow(spU, 1.15) * 0.45) * rad);
      });

      // Ballistic Rocks & Shards
      debris.forEach(d => {
        if (lu >= 0.96) { d.m.visible = false; return; }
        d.m.visible = true;
        let py = 8 + d.vy * lt - 520 * lt * lt;
        if (py < 6) py = 6 + Math.abs(py - 6) * 0.25;
        d.m.position.set(ox + d.vx * lt, py, oz + d.vz * lt);
        d.m.rotation.set(d.rx * lt, d.ry * lt, (d.rx + d.ry) * 0.5 * lt);
        d.m.scale.setScalar(d.sc * (1 - smoothstep(0.7, 1, lu)));
      });
    });
  }

  /* ==================== 7 BESPOKE PREMIUM SKILLS ==================== */
  function createPremiumSkillVFX(skillDef, options) {
    const sid = skillDef.id;
    if (!PREMIUM_IDS.has(sid)) return null;
    const r = getRes();
    const vars = skillDef.vars || {};
    const R = (vars.aoeRadius || skillDef.radius || 100) * (vars.aoeScale || 1.0);
    const D = R * 2;
    const facing = (options.facing || 1) < 0 ? -1 : 1;

    const group = new THREE.Group();
    group.name = 'premium_3d_' + sid;
    const updaters = [];
    const disposables = [];
    const sharedGeos = new Set([r.spikeGeo, r.shaftGeo, r.headGeo, r.trailGeo, r.starFlashGeo, r.rockGeo, r.shardGeo, r.streakGeo, r.discGeo, r.cloudGeo, r.arcRingGeo]);
    const track = (obj) => {
      if (obj.geometry && !sharedGeos.has(obj.geometry)) disposables.push(obj.geometry);
      if (obj.material) disposables.push(obj.material);
      return obj;
    };

    let duration = 1.1;
    if (sid === 'mana_spark_pop') duration = 0.85;
    else if (sid === 'crimson_cross_execution') duration = 0.88;
    else if (sid === 'hex_curse_sigil') duration = 1.18;
    else if (sid === 'novice_rune_nova') duration = 1.22;
    else if (sid === 'permafrost_spikes') duration = 1.18;
    else if (sid === 'frost_dragon_cataclysm') duration = 1.65;
    else if (sid === 'judgment_spear_barrage') duration = 1.85;

    const ctx = { group, updaters, track, R, duration };

    /* 1. [2] 厄運詛咒印記 (Dark Mage): Occult Pentagram Lock-On -> Inward Implosion -> Cel Void Detonation */
    if (sid === 'hex_curse_sigil') {
      const sigMat = makeCurseSigilMat(0x9E2BFF, 0xFF38C7, true);
      const sigMesh = track(new THREE.Mesh(r.discGeo, sigMat));
      sigMesh.scale.setScalar(R); sigMesh.position.y = 2.4; group.add(sigMesh);
      // 2 tightening rings before detonation
      const lockRing = track(new THREE.Mesh(r.arcRingGeo, makeBrokenArcMat(0xB83DFF, 0xFF47D1, 1, 0.5)));
      lockRing.rotation.x = Math.PI / 2; lockRing.position.y = 14; group.add(lockRing);
      updaters.push((u, dt, el) => {
        sigMat.uniforms.uTime.value = el; sigMat.uniforms.uAge.value = u;
        if (u < 0.36) {
          const iu = u / 0.36;
          lockRing.visible = true; lockRing.material.uniforms.uAge.value = iu * 0.5;
          lockRing.scale.setScalar(R * (1.15 - iu * 0.82));
        } else lockRing.visible = false;
      });
      addAnimeDetonation(ctx, { delay: 0.34, rad: R, main: 0xE6C2FF, mid: 0x7A24E8, rim: 0xFF38C7, dark: 0x120324, heat: 0xFF8CF0, cloudCnt: 6, spikeCnt: 12, shardCnt: 10, seed: 201 });
    }

    /* 2. [2] 微光星爆 (Novice Mage): Crisp Arcane Star-Implosion -> Cel Stardust Burst + Faceted Shards */
    else if (sid === 'mana_spark_pop') {
      const sigMat = makeCurseSigilMat(0x70E8FF, 0xC480FF, false);
      const sigMesh = track(new THREE.Mesh(r.discGeo, sigMat));
      sigMesh.scale.setScalar(R * 0.92); sigMesh.position.y = 2.4; group.add(sigMesh);
      updaters.push((u, dt, el) => { sigMat.uniforms.uTime.value = el; sigMat.uniforms.uAge.value = u; });
      addAnimeDetonation(ctx, { delay: 0.08, rad: R, main: 0xEAF8FF, mid: 0x8F6BFF, rim: 0x63E8FF, dark: 0x160C36, heat: 0xFFFFFF, cloudCnt: 5, spikeCnt: 10, shardCnt: 10, seed: 302 });
    }

    /* 3. [4] 基礎魔光陣 (Novice Mage): Animated Hexagram Array -> Swirling Arcane Plasma Column + Nova Burst */
    else if (sid === 'novice_rune_nova') {
      const sigMat = makeCurseSigilMat(0x63D9FF, 0xB875FF, false);
      const sigMesh = track(new THREE.Mesh(r.discGeo, sigMat));
      sigMesh.scale.setScalar(R); sigMesh.position.y = 2.4; group.add(sigMesh);

      // 6 vertical arcane vertex beams
      const beams = [];
      const bMat = new THREE.MeshBasicMaterial({ color: 0xA8E8FF, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const bm = track(new THREE.Mesh(new THREE.CylinderGeometry(R * 0.05, R * 0.08, 190, 8, 1, true), bMat));
        bm.position.set(Math.cos(a) * R * 0.85, 95, Math.sin(a) * R * 0.85);
        group.add(bm); beams.push(bm);
      }
      updaters.push((u, dt, el) => {
        sigMat.uniforms.uTime.value = el; sigMat.uniforms.uAge.value = u;
        const bu = smoothstep(0.08, 0.32, u) * (1 - smoothstep(0.55, 0.95, u));
        bMat.opacity = bu * 0.82;
        beams.forEach(b => { b.scale.set(1, 0.4 + bu * 0.8, 1); });
      });
      addAnimeDetonation(ctx, { delay: 0.24, rad: R, main: 0xE6F7FF, mid: 0x7A66FF, rim: 0x5CE8FF, dark: 0x120A33, heat: 0xD9B8FF, cloudCnt: 6, spikeCnt: 12, shardCnt: 10, seed: 404 });
    }

    /* 4. [3] 凜冬地刺 (Frost Knight): 3-Wave Cascading Cel-Shaded Glacial Ruptures! */
    else if (sid === 'permafrost_spikes') {
      for (let w = 0; w < 3; w++) {
        addAnimeDetonation(ctx, {
          delay: w * 0.14,
          ox: (w - 1) * (R * 0.46) * facing,
          oz: (w % 2 === 0 ? -1 : 1) * R * 0.08,
          rad: R * (0.58 + w * 0.14),
          main: 0xE6FCFF, mid: 0x2688FF, rim: 0x63F2FF, dark: 0x091A3B, heat: 0xFFFFFF,
          cloudCnt: 3, spikeCnt: 7, shardCnt: 5, arcCnt: 1, seed: 500 + w * 31
        });
      }
    }

    /* 5. [4] 永凍霜龍墜 (Frost Knight): Sky Frost Portal + Plunging Glacial Breath Stream -> Cataclysmic Absolute-Zero Cel Burst! */
    else if (sid === 'frost_dragon_cataclysm') {
      const pMat = makePortalRiftMat(0x1B6BFF, 0x63F2FF);
      const portal = track(new THREE.Mesh(r.discGeo, pMat));
      portal.scale.setScalar(R * 0.85); portal.position.set(-facing * R * 0.5, 250, -R * 0.4); portal.rotation.x = 0.55;
      group.add(portal);

      // Plunging Glacial Comet Core + Crossed 3D Frost Trail diving diagonally from Sky Portal -> Ground!
      const diveG = new THREE.Group();
      const head = track(new THREE.Mesh(r.headGeo, makeToonSpikeMat(0xFFFFFF, 0x5EE8FF, 0x1B6BFF, 0x0A1A3B)));
      head.scale.setScalar(R * 0.24); diveG.add(head);
      const trMat = new THREE.MeshBasicMaterial({ color: 0x70F0FF, transparent: true, opacity: 0.92, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
      const tr = track(new THREE.Mesh(r.trailGeo, trMat));
      tr.scale.set(R * 0.28, R * 0.28, R * 1.45); diveG.add(tr);
      const pStart = new THREE.Vector3(-facing * R * 0.5, 250, -R * 0.4);
      const pEnd = new THREE.Vector3(0, 12, 0);
      diveG.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), pEnd.clone().sub(pStart).normalize());
      group.add(diveG);

      updaters.push((u, dt, el) => {
        pMat.uniforms.uTime.value = el;
        pMat.uniforms.uOpen.value = smoothstep(0, 0.14, u);
        pMat.uniforms.uDissolve.value = smoothstep(0.55, 0.95, u);
        if (u < 0.34) {
          const du = u / 0.34;
          diveG.visible = true;
          diveG.position.lerpVectors(pStart, pEnd, du * (0.7 + 0.3 * du));
        } else diveG.visible = false;
      });
      addAnimeDetonation(ctx, { delay: 0.32, rad: R, main: 0xEBFCFF, mid: 0x1C75FF, rim: 0x63F5FF, dark: 0x081533, heat: 0xFFFFFF, cloudCnt: 8, spikeCnt: 16, shardCnt: 14, arcCnt: 3, seed: 606 });
    }

    /* 6. [1] 緋紅十字處刑 (Heavy Knight): Twin Custom-GLSL Crimson-Gold Execution Arcs + Cross-Point Cel Detonation! */
    else if (sid === 'crimson_cross_execution') {
      const m1 = makeSlashBladeMat(0xFFF4B8, 0xFF5A1F, 0xC91414, 0x2B0408);
      const m2 = makeSlashBladeMat(0xFFFFFF, 0xFF7B14, 0xE61C1C, 0x2B0408);
      const b1 = track(new THREE.Mesh(makeArcGeo(R * 0.24, R * 1.08, Math.PI * 1.25, 24), m1));
      const b2 = track(new THREE.Mesh(makeArcGeo(R * 0.24, R * 1.08, Math.PI * 1.25, 24), m2));
      b1.position.y = 40; b1.rotation.set(0, facing < 0 ? Math.PI : 0, 0.72);
      b2.position.y = 40; b2.rotation.set(0, facing < 0 ? Math.PI : 0, -0.72);
      group.add(b1, b2);
      updaters.push((u) => {
        m1.uniforms.uP.value = clamp01(u * 1.65);
        m2.uniforms.uP.value = clamp01((u - 0.14) * 1.65);
      });
      addAnimeDetonation(ctx, { delay: 0.26, rad: R * 0.88, main: 0xFFF0B8, mid: 0xFF471A, rim: 0xFF1F38, dark: 0x290609, heat: 0xFFFFCC, cloudCnt: 5, spikeCnt: 10, shardCnt: 8, arcCnt: 2, seed: 707 });
    }

    /* 7. [4] 審判天槍陣 (Heavy Knight): 5 Golden Celestial Sky Portals -> 18 Sculpted 3D Valkyrie Spears + Multi-Wave Cel Explosions! */
    else if (sid === 'judgment_spear_barrage') {
      const rng = mulberry32(8080);
      const portals = [];
      for (let i = 0; i < 5; i++) {
        const pMat = makePortalRiftMat(0xFF941A, 0xFFE866);
        const pm = track(new THREE.Mesh(r.discGeo, pMat));
        const px = (i - 2) * R * 0.48 - facing * R * 0.5;
        const py = 210 + (i % 2) * 42;
        const pz = -R * 0.55 + (i % 3 - 1) * R * 0.25;
        pm.position.set(px, py, pz); pm.rotation.x = 0.75; pm.scale.setScalar(R * 0.34);
        group.add(pm);
        portals.push({ m: pm, mat: pMat, pos: new THREE.Vector3(px, py, pz), openAt: i * 0.04 });
      }

      // 18 Sculpted 3D Golden Spears with Crossed Ribbon Trails (exact Meteor Arrow arrow-construction!)
      const spears = [];
      const hdMat = makeToonSpikeMat(0xFFFFFF, 0xFFD44D, 0xFF7B14, 0x381406);
      const trMat = new THREE.MeshBasicMaterial({ color: 0xFFAE33, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
      for (let i = 0; i < 18; i++) {
        const pSlot = portals[i % 5];
        const ang = rng() * Math.PI * 2, rad = Math.sqrt(rng()) * R * 0.82;
        const tgt = new THREE.Vector3(Math.cos(ang) * rad, 4, Math.sin(ang) * rad);
        const dir = tgt.clone().sub(pSlot.pos).normalize();
        const sg = new THREE.Group();
        const hd = track(new THREE.Mesh(r.headGeo, hdMat)); hd.scale.setScalar(R * 0.12); sg.add(hd);
        const shf = track(new THREE.Mesh(r.shaftGeo, hdMat)); shf.scale.setScalar(R * 0.11); sg.add(shf);
        const tr = track(new THREE.Mesh(r.trailGeo, trMat)); tr.scale.set(R * 0.12, R * 0.12, R * 0.92); sg.add(tr);
        sg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
        sg.visible = false; group.add(sg);
        spears.push({ g: sg, start: pSlot.pos, tgt, launchU: 0.12 + (i / 18) * 0.44, durU: 0.16 });
      }

      updaters.push((u, dt, el) => {
        portals.forEach(p => {
          p.mat.uniforms.uTime.value = el;
          p.mat.uniforms.uOpen.value = smoothstep(p.openAt, p.openAt + 0.12, u);
          p.mat.uniforms.uDissolve.value = smoothstep(0.68, 0.98, u);
        });
        spears.forEach(sp => {
          const su = (u - sp.launchU) / sp.durU;
          if (su >= 0 && su <= 1.25) {
            sp.g.visible = true;
            sp.g.position.lerpVectors(sp.start, sp.tgt, Math.min(1, su * (0.75 + 0.25 * su)));
          } else sp.g.visible = false;
        });
      });

      // 3 Staggered Multi-Wave Anime Cel-Shaded Detonations across the barrage!
      for (let w = 0; w < 3; w++) {
        const a = w * 2.1;
        addAnimeDetonation(ctx, {
          delay: 0.26 + w * 0.16,
          ox: w === 0 ? 0 : Math.cos(a) * R * 0.35,
          oz: w === 0 ? 0 : Math.sin(a) * R * 0.35,
          rad: R * (w === 0 ? 0.85 : 0.65),
          main: 0xFFF6C2, mid: 0xFF941A, rim: 0xFF3D1F, dark: 0x2E0F06, heat: 0xFFFFFF,
          cloudCnt: 5, spikeCnt: 10, shardCnt: 8, arcCnt: 2, seed: 800 + w * 43
        });
      }
    }

    let elapsed = 0, disposed = false;
    function update(dt) {
      if (disposed) return;
      elapsed += dt;
      const u = clamp01(elapsed / Math.max(0.05, duration));
      for (const fn of updaters) fn(u, dt, elapsed);
    }
    function dispose() {
      if (disposed) return;
      disposed = true;
      if (group.parent) group.parent.remove(group);
      for (const d of disposables) { if (d && d.dispose) d.dispose(); }
    }

    return {
      group, duration, effectiveRadius: R,
      get elapsed() { return elapsed; },
      get finished() { return disposed || elapsed >= duration; },
      update, dispose
    };
  }

  global.PremiumSkillsVFX = {
    has: (id) => PREMIUM_IDS.has(id),
    create: createPremiumSkillVFX
  };
})(window);
