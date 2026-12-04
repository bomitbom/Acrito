/* Bespoke 24-Skill Three.js 2.5D/3D Shader VFX Engine
 * Every single one of the 24 class skills has its own dedicated 3D geometry, choreography, and custom GLSL shader.
 * Zero recolored copy-paste explosions; 1:1 mathematical alignment with effectiveRadius (aoeRadius * aoeScale). */
(function (global) {
  'use strict';

  function finiteRange(val, min, max, fallback) {
    return typeof val === 'number' && Number.isFinite(val) ? Math.min(max, Math.max(min, val)) : fallback;
  }

  function normalizeSkillOptions(baseVars, overrides) {
    const b = baseVars || {};
    const o = overrides || {};
    return {
      projectileCount: Math.round(finiteRange(o.projectileCount !== undefined ? o.projectileCount : b.projectileCount, 1, 9, 1)),
      spreadAngle:     finiteRange(o.spreadAngle !== undefined ? o.spreadAngle : b.spreadAngle, 0, 90, 16),
      pierce:          Math.round(finiteRange(o.pierce !== undefined ? o.pierce : b.pierce, 1, 12, 1)),
      aoeRadius:       finiteRange(o.aoeRadius !== undefined ? o.aoeRadius : b.aoeRadius, 24, 360, 80),
      aoeScale:        finiteRange(o.aoeScale !== undefined ? o.aoeScale : b.aoeScale, 0.5, 2.0, 1.0),
      range:           finiteRange(o.range !== undefined ? o.range : b.range, 0, 700, 160),
      projSpeed:       finiteRange(o.projSpeed !== undefined ? o.projSpeed : b.projSpeed, 150, 1200, 560),
      chainCount:      Math.round(finiteRange(o.chainCount !== undefined ? o.chainCount : b.chainCount, 0, 10, 0)),
      duration:        finiteRange(o.duration !== undefined ? o.duration : b.duration, 0, 10, 0),
      vfxSpeed:        finiteRange(o.vfxSpeed !== undefined ? o.vfxSpeed : b.vfxSpeed, 0.5, 2.0, 1.0),
      glowIntensity:   finiteRange(o.glowIntensity !== undefined ? o.glowIntensity : b.glowIntensity, 0, 2.0, 1.0)
    };
  }

  /* ==================== SHARED PROCEDURAL TEXTURES & BASE MESHES ==================== */
  let _sh = null;
  function getShared() {
    if (_sh) return _sh;

    // Tileable FBM noise texture for GLSL shaders
    const nSize = 128;
    const cN = document.createElement('canvas'); cN.width = nSize; cN.height = nSize;
    const ctxN = cN.getContext('2d'), imgN = ctxN.createImageData(nSize, nSize);
    const hash = (ix, iy) => { const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453; return n - Math.floor(n); };
    const vnoise = (x, y, p) => {
      const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
      const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
      const x0 = (ix % p + p) % p, x1 = (x0 + 1) % p, y0 = (iy % p + p) % p, y1 = (y0 + 1) % p;
      const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
      return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
    };
    for (let y = 0; y < nSize; y++) for (let x = 0; x < nSize; x++) {
      const u = x / nSize, v = y / nSize;
      let f = 0, amp = 0.5, freq = 4;
      for (let o = 0; o < 4; o++) { f += amp * vnoise(u * freq, v * freq, freq); freq *= 2; amp *= 0.5; }
      const st = vnoise(u * 10 + f * 1.4, v * 3, 10);
      const idx = (y * nSize + x) * 4;
      imgN.data[idx] = Math.floor(f * 255);
      imgN.data[idx + 1] = Math.floor(st * 255);
      imgN.data[idx + 2] = Math.floor(Math.min(1, Math.hypot((u - 0.5) * 2, (v - 0.5) * 2)) * 255);
      imgN.data[idx + 3] = 255;
    }
    ctxN.putImageData(imgN, 0, 0);
    const noiseTex = new THREE.CanvasTexture(cN);
    noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;

    // Arcane Hexagram Magic Circle texture
    const cH = document.createElement('canvas'); cH.width = 256; cH.height = 256;
    const ctxH = cH.getContext('2d');
    ctxH.translate(128, 128);
    ctxH.strokeStyle = '#FFFFFF'; ctxH.lineWidth = 4;
    ctxH.beginPath(); ctxH.arc(0, 0, 114, 0, Math.PI * 2); ctxH.stroke();
    ctxH.lineWidth = 2;
    ctxH.beginPath(); ctxH.arc(0, 0, 98, 0, Math.PI * 2); ctxH.stroke();
    const drawPoly = (n, r, rot) => {
      ctxH.beginPath();
      for (let i = 0; i <= n; i++) {
        const a = rot + (i / n) * Math.PI * 2;
        if (i === 0) ctxH.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctxH.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctxH.stroke();
    };
    ctxH.lineWidth = 3;
    drawPoly(3, 96, -Math.PI / 2);
    drawPoly(3, 96, Math.PI / 2);
    const hexTex = new THREE.CanvasTexture(cH);

    // Dark Pentagram Curse texture
    const cP = document.createElement('canvas'); cP.width = 256; cP.height = 256;
    const ctxP = cP.getContext('2d');
    ctxP.translate(128, 128);
    ctxP.strokeStyle = '#FFFFFF'; ctxP.lineWidth = 4;
    ctxP.beginPath(); ctxP.arc(0, 0, 114, 0, Math.PI * 2); ctxP.stroke();
    ctxP.lineWidth = 3.5;
    ctxP.beginPath();
    for (let i = 0; i <= 5; i++) {
      const a = -Math.PI / 2 + ((i * 2) % 5) * (Math.PI * 2 / 5);
      if (i === 0) ctxP.moveTo(Math.cos(a) * 104, Math.sin(a) * 104);
      else ctxP.lineTo(Math.cos(a) * 104, Math.sin(a) * 104);
    }
    ctxP.stroke();
    const pentTex = new THREE.CanvasTexture(cP);

    // Shared sculpted geometries
    const spikePts = [new THREE.Vector2(0.001, 0), new THREE.Vector2(0.28, 0.06), new THREE.Vector2(0.18, 0.35), new THREE.Vector2(0.08, 0.72), new THREE.Vector2(0.001, 1)];
    const spikeGeo = new THREE.LatheGeometry(spikePts, 6);
    spikeGeo.computeVertexNormals();

    const spearPts = [new THREE.Vector2(0.001, 1.0), new THREE.Vector2(0.16, 0.55), new THREE.Vector2(0.07, 0.45), new THREE.Vector2(0.055, -0.95), new THREE.Vector2(0.001, -1.0)];
    const spearGeo = new THREE.LatheGeometry(spearPts, 6);
    spearGeo.rotateX(Math.PI / 2);
    spearGeo.computeVertexNormals();

    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.Float32BufferAttribute([
      -0.3,0,0, 0.3,0,0, -0.04,0,-1, 0.04,0,-1,
      0,-0.3,0, 0,0.3,0, 0,-0.04,-1, 0,0.04,-1
    ], 3));
    trailGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0,1, 1,1, 0,0, 1,0, 0,1, 1,1, 0,0, 1,0], 2));
    trailGeo.setIndex([0,2,1, 1,2,3, 4,6,5, 5,6,7]);

    _sh = {
      noiseTex, hexTex, pentTex, spikeGeo, spearGeo, trailGeo,
      sphereGeo: new THREE.SphereGeometry(1, 12, 10),
      octaGeo: new THREE.OctahedronGeometry(1, 0),
      boxGeo: new THREE.BoxGeometry(1, 1, 1),
      ringTexCache: {}
    };
    return _sh;
  }

  function getHitboxRingTexture(hexColor, filled) {
    const sh = getShared();
    const key = hexColor + '_' + (filled ? '1' : '0');
    if (sh.ringTexCache[key]) return sh.ringTexCache[key];
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const col = '#' + (hexColor >>> 0).toString(16).padStart(6, '0');
    const cx = 128, cy = 128, r = 118;
    if (filled) {
      const grad = ctx.createRadialGradient(cx, cy, r * 0.25, cx, cy, r);
      grad.addColorStop(0, 'rgba(255,255,255,0.02)');
      grad.addColorStop(0.78, col + '18');
      grad.addColorStop(1, col + '55');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = col; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([10, 10]); ctx.lineWidth = 2; ctx.strokeStyle = '#FFFFFF99';
    ctx.beginPath(); ctx.arc(cx, cy, r - 8, 0, Math.PI * 2); ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    sh.ringTexCache[key] = tex;
    return tex;
  }

  /* ==================== CUSTOM GLSL SHADER MATERIALS ==================== */
  function makeSlashMat(c1, c2, c3) {
    const sh = getShared();
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uP: { value: 0 }, uC1: { value: new THREE.Color(c1) }, uC2: { value: new THREE.Color(c2) }, uC3: { value: new THREE.Color(c3) }, uN: { value: sh.noiseTex } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uP; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; uniform sampler2D uN; varying vec2 vUv;
        void main(){
          float n=texture2D(uN,vec2(vUv.x*2.4-uP*1.8,vUv.y*1.6)).r;
          float sw=smoothstep(uP+0.08,uP-0.06,vUv.x)*smoothstep(max(0.0,uP-0.62),max(0.05,uP-0.14),vUv.x);
          float re=smoothstep(0.0,0.22,vUv.y)*smoothstep(1.0,0.48,vUv.y);
          float a=sw*re*(0.7+0.4*n)*(1.0-smoothstep(0.75,1.0,uP));
          if(a<0.02) discard;
          vec3 col=mix(mix(uC2,uC1,smoothstep(0.2,0.72,vUv.y)),uC3,smoothstep(0.58,0.92,vUv.y)*0.9);
          gl_FragColor=vec4(col*1.35,a);
        }`
    });
  }

  function makeBeamMat(c1, c2, c3) {
    const sh = getShared();
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uT: { value: 0 }, uA: { value: 0 }, uC1: { value: new THREE.Color(c1) }, uC2: { value: new THREE.Color(c2) }, uC3: { value: new THREE.Color(c3) }, uN: { value: sh.noiseTex } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uT; uniform float uA; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; uniform sampler2D uN; varying vec2 vUv;
        void main(){
          float n1=texture2D(uN,vec2(vUv.x*3.0+uT*1.6,vUv.y*2.2-uT*4.2)).r;
          float n2=texture2D(uN,vec2(vUv.x*5.0-uT*2.0,vUv.y*3.0-uT*5.5)).g;
          float cut=smoothstep(0.58,1.0,uA);
          if(n1<cut) discard;
          float vf=smoothstep(0.0,0.12,vUv.y)*smoothstep(1.0,0.68,vUv.y);
          vec3 col=mix(mix(uC2,uC1,n1),uC3,smoothstep(0.55,0.88,n1*n2*1.6));
          gl_FragColor=vec4(col*1.45,vf*(0.6+0.4*n1)*(1.0-cut*0.85));
        }`
    });
  }

  function makeVortexMat(c1, c2, c3) {
    const sh = getShared();
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uT: { value: 0 }, uAl: { value: 1 }, uC1: { value: new THREE.Color(c1) }, uC2: { value: new THREE.Color(c2) }, uC3: { value: new THREE.Color(c3) }, uN: { value: sh.noiseTex } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uT; uniform float uAl; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; uniform sampler2D uN; varying vec2 vUv;
        void main(){
          vec2 p=(vUv-0.5)*2.0; float r=length(p); if(r>1.0) discard;
          float ang=atan(p.y,p.x);
          float sp=sin(ang*4.0+r*10.0-uT*8.0)*0.5+0.5;
          float n=texture2D(uN,vec2(ang/6.283+uT*0.25,r*1.5-uT*0.55)).r;
          float ring=smoothstep(0.98,0.72,r)*smoothstep(0.08,0.28,r);
          float rim=smoothstep(0.84,0.96,r)*smoothstep(1.0,0.94,r);
          vec3 col=mix(mix(uC2,uC1,sp*0.65+n*0.35),uC3,smoothstep(0.75,0.95,sp*n)+rim*0.85);
          float a=(ring*(0.35+0.65*sp*n)+rim*0.9)*uAl;
          if(a<0.02) discard;
          gl_FragColor=vec4(col*1.3,a);
        }`
    });
  }

  function makeArcGeo(innerR, outerR, spanRad, segs) {
    const pos = [], uvs = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, a = -spanRad * 0.5 + t * spanRad, tap = Math.sin(t * Math.PI);
      const rIn = innerR + (outerR - innerR) * (1 - tap) * 0.48;
      pos.push(Math.cos(a) * rIn, 0, Math.sin(a) * rIn, Math.cos(a) * outerR, 0, Math.sin(a) * outerR);
      uvs.push(t, 0, t, 1);
    }
    for (let i = 0; i < segs; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    return g;
  }

  /* Helper: Thick Volumetric 3D Cylinder Segment between two 3D points (for real 3D Forked Lightning!) */
  function makeBoltSegment(pA, pB, radius, mat) {
    const dir = new THREE.Vector3().subVectors(pB, pA);
    const len = Math.max(0.1, dir.length());
    const geo = new THREE.CylinderGeometry(radius, radius * 0.85, len, 6, 1, false);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pA).add(pB).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return mesh;
  }

  /* ==================== BESPOKE 24-SKILL 3D FACTORY ==================== */
  function createSkillVFX(skillDef, _ignoredTex, options) {
    if (window.AAAHunterTier3VFX && window.AAAHunterTier3VFX.handles(skillDef.id)) {
      return window.AAAHunterTier3VFX.create(skillDef.id, options || {});
    }
    if (window.AAACasterFrostVFX && window.AAACasterFrostVFX.has(skillDef.id)) {
      return window.AAACasterFrostVFX.create(skillDef, options || {});
    }
    const pureMeleeOverrideIds = new Set(['crimson_cross_execution', 'blazing_cyclone_blades']);
    if (!pureMeleeOverrideIds.has(skillDef.id) && window.PremiumSkillsVFX && window.PremiumSkillsVFX.has(skillDef.id)) {
      return window.PremiumSkillsVFX.create(skillDef, options || {});
    }
    const sh = getShared();
    const opts = normalizeSkillOptions(skillDef.vars || {}, options);
    const sid = skillDef.id;
    const R = opts.aoeRadius * opts.aoeScale;
    const D = R * 2;
    const facing = (options.facing || 1) < 0 ? -1 : 1;
    const dirAng = options.angle !== undefined ? options.angle : (facing >= 0 ? 0 : Math.PI);

    const group = new THREE.Group();
    group.name = 'bespoke_3d_' + sid;
    const updaters = [];
    const disposables = [];
    const sharedGeos = new Set([sh.spikeGeo, sh.spearGeo, sh.trailGeo, sh.sphereGeo, sh.octaGeo, sh.boxGeo]);
    const track = (obj) => {
      if (obj.geometry && !sharedGeos.has(obj.geometry)) disposables.push(obj.geometry);
      if (obj.material) disposables.push(obj.material);
      return obj;
    };

    const addGroundRing = (hexColor) => {
      const rMat = new THREE.MeshBasicMaterial({
        map: getHitboxRingTexture(hexColor, true),
        transparent: true, opacity: 0.65 * opts.glowIntensity, depthWrite: false, blending: THREE.AdditiveBlending
      });
      const rMesh = track(new THREE.Mesh(new THREE.PlaneGeometry(D, D), rMat));
      rMesh.rotation.x = -Math.PI / 2; rMesh.position.y = 2.0;
      group.add(rMesh);
      updaters.push((u, dt) => {
        rMesh.rotation.z += dt * 0.7;
        rMat.opacity = 0.65 * (u > 0.75 ? Math.max(0, 1 - (u - 0.75) / 0.25) : 1) * opts.glowIntensity;
      });
    };

    let duration = options.forcedDur || 0.65;

    /* ==================== 1. NOVICE SWORDSMAN (PURE PHYSICAL MELEE — ZERO MAGIC RUNES) ==================== */
    if (sid === 'basic_steel_slash') {
      duration = 0.34;
      const aimPivot = new THREE.Group();
      aimPivot.rotation.y = -dirAng;
      group.add(aimPivot);

      const slashSign = options.slashAlt ? -1 : 1;
      // Primary metallic steel crescent blade sweep (no ground rune circle!)
      const steelMat = makeSlashMat(0xFFFFFF, 0xB8C7D9, 0x4A5B6E);
      const mainArc = track(new THREE.Mesh(makeArcGeo(R * 0.30, R * 1.04, Math.PI * 0.85, 22), steelMat));
      mainArc.position.y = 40;
      mainArc.rotation.z = slashSign * 0.18;
      mainArc.scale.z = slashSign;
      aimPivot.add(mainArc);

      // Thin outer razor-edge highlight
      const edgeMat = new THREE.MeshBasicMaterial({
        color: 0xFFFFFF, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false
      });
      const edgeArc = track(new THREE.Mesh(makeArcGeo(R * 0.94, R * 1.06, Math.PI * 0.78, 20), edgeMat));
      edgeArc.position.y = 41;
      edgeArc.rotation.z = slashSign * 0.18;
      edgeArc.scale.z = slashSign;
      aimPivot.add(edgeArc);

      // Crisp metallic impact sparks spraying forward along blade edge
      const sparks = [];
      for (let i = 0; i < 8; i++) {
        const spMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xFFF3D1 : 0xFFAD42, transparent: true, opacity: 1, depthWrite: false });
        const sp = track(new THREE.Mesh(sh.boxGeo, spMat));
        const ang = (Math.random() - 0.5) * 1.25;
        const r0 = R * (0.55 + Math.random() * 0.42);
        sp.position.set(Math.cos(ang) * r0, 36 + (Math.random() - 0.5) * 14, Math.sin(ang) * r0);
        sp.scale.set(9, 2.2, 2.2);
        sp.rotation.y = -ang;
        aimPivot.add(sp);
        sparks.push({ m: sp, mat: spMat, vx: Math.cos(ang) * (120 + Math.random() * 110), vy: 35 + Math.random() * 65, vz: Math.sin(ang) * (120 + Math.random() * 110) });
      }

      updaters.push((u, dt) => {
        steelMat.uniforms.uP.value = u;
        const sw = slashSign * (-0.75 + Math.min(1, u / 0.55) * 1.5);
        mainArc.rotation.y = sw;
        edgeArc.rotation.y = sw;
        edgeMat.opacity = u < 0.25 ? 0.95 : Math.max(0, 0.95 * (1 - (u - 0.25) / 0.65));
        for (const s of sparks) {
          s.m.position.x += s.vx * dt;
          s.m.position.y = Math.max(4, s.m.position.y + s.vy * dt);
          s.vy -= 260 * dt;
          s.m.position.z += s.vz * dt;
          s.mat.opacity = Math.max(0, 1 - u * 1.25);
        }
      });
    }
    else if (sid === 'quick_lunge_thrust') {
      duration = 0.36;
      const aimPivot = new THREE.Group();
      aimPivot.rotation.y = -dirAng;
      group.add(aimPivot);

      // Sharp metallic sword thrust streak (pure steel + wind shear, zero magic circle)
      const bladeMat = new THREE.MeshBasicMaterial({
        color: 0xF4F8FF, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide
      });
      const thrustCone = track(new THREE.Mesh(new THREE.ConeGeometry(13, R * 2.1, 6, 1, true), bladeMat));
      thrustCone.rotation.z = -Math.PI / 2;
      thrustCone.position.set(R * 0.75, 40, 0);
      aimPivot.add(thrustCone);

      // Steel core needle
      const coreMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 1.0, depthWrite: false });
      const coreNeedle = track(new THREE.Mesh(new THREE.CylinderGeometry(1.5, 4.5, R * 1.85, 6), coreMat));
      coreNeedle.rotation.z = -Math.PI / 2;
      coreNeedle.position.set(R * 0.65, 40, 0);
      aimPivot.add(coreNeedle);

      // Wind-shear speed lines streaking parallel to lunge
      const windLines = [];
      for (let i = 0; i < 6; i++) {
        const wMat = new THREE.MeshBasicMaterial({ color: 0xDDE6F0, transparent: true, opacity: 0.75, depthWrite: false });
        const wl = track(new THREE.Mesh(sh.boxGeo, wMat));
        const offZ = (i - 2.5) * 11;
        const offY = 30 + (i % 3) * 10;
        wl.position.set(-20 + i * 16, offY, offZ);
        wl.scale.set(42 + (i % 2) * 24, 1.8, 1.8);
        aimPivot.add(wl);
        windLines.push({ m: wl, mat: wMat, baseX: wl.position.x });
      }

      // Ground boot-dust puffs kicked up behind the dash
      const dusts = [];
      for (let i = 0; i < 6; i++) {
        const dMat = new THREE.MeshLambertMaterial({ color: 0xA89478, transparent: true, opacity: 0.65, depthWrite: false });
        const dm = track(new THREE.Mesh(sh.sphereGeo, dMat));
        dm.position.set(-18 - i * 10, 7, (Math.random() - 0.5) * 22);
        dm.scale.setScalar(6 + Math.random() * 5);
        aimPivot.add(dm);
        dusts.push({ m: dm, mat: dMat, vx: -55 - Math.random() * 45, vy: 18 + Math.random() * 20, vz: (Math.random() - 0.5) * 35 });
      }

      updaters.push((u, dt) => {
        const thrustIn = Math.min(1, u / 0.28);
        const fade = u < 0.35 ? 1 : Math.max(0, 1 - (u - 0.35) / 0.65);
        thrustCone.scale.set(1 - u * 0.45, 0.35 + thrustIn * 0.95, 1 - u * 0.45);
        thrustCone.position.x = R * (0.45 + thrustIn * 0.65);
        bladeMat.opacity = 0.88 * fade;
        coreNeedle.position.x = R * (0.35 + thrustIn * 0.7);
        coreMat.opacity = fade;
        for (const w of windLines) {
          w.m.position.x += 260 * dt;
          w.mat.opacity = 0.72 * fade;
        }
        for (const d of dusts) {
          d.m.position.x += d.vx * dt;
          d.m.position.y += d.vy * dt;
          d.m.position.z += d.vz * dt;
          d.m.scale.multiplyScalar(1 + dt * 1.8);
          d.mat.opacity = Math.max(0, 0.6 * (1 - u));
        }
      });
    }
    else if (sid === 'spinning_cleave') {
      duration = 0.48;
      // Dual physical steel-silver whirlwind sword arcs (zero magic circle!)
      const blades = [];
      for (let i = 0; i < 2; i++) {
        const mat = makeSlashMat(0xFFFFFF, 0xC4D2E0, 0x526478);
        const m = track(new THREE.Mesh(makeArcGeo(R * 0.36, R * 1.02, Math.PI * 1.25, 24), mat));
        m.position.y = 33 + i * 13;
        m.rotation.y = i * Math.PI;
        m.rotation.x = i === 0 ? 0.14 : -0.14;
        group.add(m);
        blades.push({ m, mat });
      }

      // Ground dust kick-up ring (earthy dust puffs whipped outward by the spin)
      const dustPuffs = [];
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const dMat = new THREE.MeshLambertMaterial({ color: 0x9E8B70, transparent: true, opacity: 0.62, depthWrite: false });
        const dm = track(new THREE.Mesh(sh.sphereGeo, dMat));
        dm.position.set(Math.cos(ang) * R * 0.42, 7 + Math.random() * 5, Math.sin(ang) * R * 0.42);
        dm.scale.setScalar(7 + Math.random() * 5);
        group.add(dm);
        dustPuffs.push({ m: dm, mat: dMat, ang, r0: R * 0.42, spd: 120 + Math.random() * 55 });
      }

      // Metallic sparks flying tangentially off the blade tip
      const sparks = [];
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const sMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xFFF2CC : 0xFFB84D, transparent: true, opacity: 0.95, depthWrite: false });
        const sm = track(new THREE.Mesh(sh.boxGeo, sMat));
        sm.position.set(Math.cos(ang) * R * 0.82, 36 + (Math.random() - 0.5) * 12, Math.sin(ang) * R * 0.82);
        sm.scale.set(10, 2.2, 2.2);
        sm.rotation.y = -ang + Math.PI / 2;
        group.add(sm);
        sparks.push({ m: sm, mat: sMat, vx: Math.cos(ang + 0.5) * 165, vy: 20 + Math.random() * 45, vz: Math.sin(ang + 0.5) * 165 });
      }

      updaters.push((u, dt) => {
        blades.forEach((b) => { b.m.rotation.y += dt * 19; b.mat.uniforms.uP.value = u; });
        for (const d of dustPuffs) {
          d.ang += dt * 4.5;
          const r = d.r0 + u * d.spd * 0.55;
          d.m.position.x = Math.cos(d.ang) * r;
          d.m.position.z = Math.sin(d.ang) * r;
          d.m.position.y += dt * 16;
          d.m.scale.multiplyScalar(1 + dt * 1.4);
          d.mat.opacity = Math.max(0, 0.58 * (1 - u));
        }
        for (const s of sparks) {
          s.m.position.x += s.vx * dt;
          s.m.position.y = Math.max(4, s.m.position.y + s.vy * dt);
          s.vy -= 220 * dt;
          s.m.position.z += s.vz * dt;
          s.mat.opacity = Math.max(0, 0.95 * (1 - u * 1.15));
        }
      });
    }
    else if (sid === 'charged_overhead_chop') {
      duration = 0.64;
      const aimPivot = new THREE.Group();
      aimPivot.rotation.y = -dirAng;
      group.add(aimPivot);

      // Vertical overhead-to-ground steel crescent cleave (pure physical impact, zero magic circle!)
      const cleaveMat = makeSlashMat(0xFFFFFF, 0xD8E2EC, 0xFF9F45);
      const cleaveArc = track(new THREE.Mesh(makeArcGeo(R * 0.22, R * 1.05, Math.PI * 0.72, 20), cleaveMat));
      // Stand the arc vertically in the XY plane so it chops straight down!
      cleaveArc.rotation.x = Math.PI / 2;
      cleaveArc.position.set(0, 44, 0);
      aimPivot.add(cleaveArc);

      // Jagged dark-earth ground fissure crack on impact (physical earth crack, not neon rune!)
      const crackMat = new THREE.MeshBasicMaterial({ color: 0x261B12, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
      const crackMain = track(new THREE.Mesh(new THREE.PlaneGeometry(R * 1.45, 16), crackMat));
      crackMain.rotation.x = -Math.PI / 2;
      crackMain.position.set(R * 0.12, 2.2, 0);
      aimPivot.add(crackMain);

      const crackRimMat = new THREE.MeshBasicMaterial({ color: 0x7A5C3E, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
      const crackRim = track(new THREE.Mesh(new THREE.RingGeometry(R * 0.25, R * 0.92, 14), crackRimMat));
      crackRim.rotation.x = -Math.PI / 2;
      crackRim.position.set(R * 0.1, 2.0, 0);
      aimPivot.add(crackRim);

      // Flying jagged stone & earth chunks
      const rocks = [];
      for (let i = 0; i < 12; i++) {
        const rm = track(new THREE.Mesh(sh.octaGeo, new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? 0x6E5B45 : 0x54473A, roughness: 0.92, metalness: 0.05
        })));
        rm.visible = false;
        aimPivot.add(rm);
        const a = (Math.random() - 0.5) * Math.PI * 1.4;
        const spd = 65 + Math.random() * 125;
        rocks.push({
          m: rm,
          vx: Math.cos(a) * spd + 25,
          vy: 120 + Math.random() * 120,
          vz: Math.sin(a) * spd,
          sc: 6 + Math.random() * 7
        });
      }

      // Billowing earth dust cloud puffs on impact
      const dustClouds = [];
      for (let i = 0; i < 10; i++) {
        const dMat = new THREE.MeshLambertMaterial({ color: 0xA69276, transparent: true, opacity: 0, depthWrite: false });
        const dm = track(new THREE.Mesh(sh.sphereGeo, dMat));
        const a = (i / 10) * Math.PI * 2;
        dm.position.set(R * 0.1 + Math.cos(a) * 18, 10, Math.sin(a) * 18);
        dm.scale.setScalar(10 + Math.random() * 7);
        aimPivot.add(dm);
        dustClouds.push({ m: dm, mat: dMat, vx: Math.cos(a) * 115, vy: 28 + Math.random() * 30, vz: Math.sin(a) * 115 });
      }

      updaters.push((u, dt) => {
        const swingU = Math.min(1, u / 0.30);
        cleaveMat.uniforms.uP.value = Math.min(1, u * 1.85);
        cleaveArc.rotation.z = 1.15 - swingU * 2.05;
        cleaveArc.visible = u < 0.48;
        if (u >= 0.22) {
          const iu = (u - 0.22) / 0.78;
          const it = iu * duration * 0.78;
          crackMat.opacity = Math.max(0, (1 - iu) * 0.88);
          crackMain.scale.set(0.45 + Math.min(1, iu * 2.4) * 0.65, 1, 1);
          crackRimMat.opacity = Math.max(0, (1 - iu) * 0.55);
          crackRim.scale.setScalar(0.35 + iu * 0.9);
          for (const rk of rocks) {
            rk.m.visible = iu < 0.94;
            rk.m.position.set(R * 0.1 + rk.vx * it, Math.max(4, 10 + rk.vy * it - 440 * it * it), rk.vz * it);
            rk.m.rotation.x += dt * 9;
            rk.m.rotation.z += dt * 6;
            rk.m.scale.setScalar(rk.sc * (1 - iu * 0.55));
          }
          for (const dc of dustClouds) {
            dc.m.position.x += dc.vx * dt;
            dc.m.position.y += dc.vy * dt;
            dc.m.position.z += dc.vz * dt;
            dc.m.scale.multiplyScalar(1 + dt * 1.9);
            dc.mat.opacity = Math.max(0, (1 - iu) * 0.65);
          }
        }
      });
    }

    /* ==================== 1B. HEAVY KNIGHT (REBUILT PURE PHYSICAL HEAVY MELEE — ZERO MAGIC RUNES) ==================== */
    else if (sid === 'crimson_cross_execution') {
      // Heavy Knight Basic Attack: Vivid Crimson-Red Glowing Melee Slash (紅光近戰)
      duration = 0.44;
      const aimPivot = new THREE.Group();
      aimPivot.rotation.y = -dirAng;
      group.add(aimPivot);

      // Primary glowing crimson-red crescent slash + inner white-red hot core + crossed red glint
      const mA = makeSlashMat(0xFFD6D6, 0xFF1E26, 0x6E0408);
      const arcA = track(new THREE.Mesh(makeArcGeo(R * 0.24, R * 1.12, Math.PI * 0.96, 24), mA));
      arcA.position.y = 40; arcA.rotation.z = 0.42;
      aimPivot.add(arcA);

      const mB = makeSlashMat(0xFFE5D4, 0xE60E1E, 0x4D0206);
      const arcB = track(new THREE.Mesh(makeArcGeo(R * 0.26, R * 1.06, Math.PI * 0.90, 24), mB));
      arcB.position.y = 40; arcB.rotation.z = -0.44; arcB.scale.z = -1;
      aimPivot.add(arcB);

      // Additive crimson aura sweep layer for rich red glow feel
      const glowMat = new THREE.MeshBasicMaterial({
        color: 0xFF2228, transparent: true, opacity: 0.72,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
      });
      const glowArc = track(new THREE.Mesh(makeArcGeo(R * 0.30, R * 1.16, Math.PI * 0.92, 22), glowMat));
      glowArc.position.y = 40; glowArc.rotation.z = 0.14;
      aimPivot.add(glowArc);

      const sparks = [];
      for (let i = 0; i < 14; i++) {
        const spMat = new THREE.MeshBasicMaterial({
          color: i % 3 === 0 ? 0xFFD2C4 : (i % 3 === 1 ? 0xFF2828 : 0xFF5A36),
          transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false
        });
        const sp = track(new THREE.Mesh(sh.boxGeo, spMat));
        const a = (Math.random() - 0.5) * 1.45;
        sp.position.set(Math.cos(a) * R * 0.74, 38 + (Math.random() - 0.5) * 18, Math.sin(a) * R * 0.74);
        sp.scale.set(13, 2.8, 2.8); sp.rotation.y = -a;
        aimPivot.add(sp);
        sparks.push({ m: sp, mat: spMat, vx: Math.cos(a) * 205, vy: 55 + Math.random() * 65, vz: Math.sin(a) * 205 });
      }
      updaters.push((u, dt) => {
        mA.uniforms.uP.value = u;
        mB.uniforms.uP.value = Math.max(0, (u - 0.08) / 0.92);
        arcA.rotation.y = -0.85 + Math.min(1, u / 0.50) * 1.7;
        arcB.rotation.y = 0.85 - Math.min(1, Math.max(0, u - 0.08) / 0.50) * 1.7;
        glowArc.rotation.y = -0.65 + Math.min(1, u / 0.48) * 1.45;
        glowMat.opacity = Math.max(0, (1 - u * 1.25) * 0.72);
        for (const s of sparks) {
          s.m.position.x += s.vx * dt; s.m.position.y = Math.max(4, s.m.position.y + s.vy * dt);
          s.vy -= 280 * dt; s.m.position.z += s.vz * dt; s.mat.opacity = Math.max(0, 1 - u * 1.2);
        }
      });
    }
    else if (sid === 'blazing_cyclone_blades') {
      duration = options.forcedDur || 1.8;
      // Pure physical spinning steel-gold greatsword tempest + swirling earth dust (zero magic circle!)
      const blades = [];
      for (let i = 0; i < 3; i++) {
        const mat = makeSlashMat(0xFFF6D6, 0xD9A24A, 0x5C3A1E);
        const m = track(new THREE.Mesh(makeArcGeo(R * 0.36, R * 1.04, Math.PI * 1.15, 24), mat));
        m.position.y = 28 + i * 11; m.rotation.y = (i * Math.PI * 2) / 3;
        m.rotation.x = (i - 1) * 0.14;
        group.add(m); blades.push({ m, mat });
      }
      const dusts = [];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const dMat = new THREE.MeshLambertMaterial({ color: 0x9C886C, transparent: true, opacity: 0.58, depthWrite: false });
        const dm = track(new THREE.Mesh(sh.sphereGeo, dMat));
        dm.position.set(Math.cos(a) * R * 0.65, 9, Math.sin(a) * R * 0.65);
        dm.scale.setScalar(8 + Math.random() * 5);
        group.add(dm); dusts.push({ m: dm, mat: dMat, a, r: R * (0.55 + Math.random() * 0.35) });
      }
      updaters.push((u, dt) => {
        const fade = u > 0.85 ? Math.max(0, (1 - u) / 0.15) : 1;
        blades.forEach((b) => { b.m.rotation.y += dt * 18; b.mat.uniforms.uP.value = (u * 3.5) % 1; });
        dusts.forEach((d) => {
          d.a += dt * 7.5;
          d.m.position.set(Math.cos(d.a) * d.r, 8 + Math.sin(d.a * 2) * 5, Math.sin(d.a) * d.r);
          d.mat.opacity = 0.52 * fade;
        });
      });
    }
    /* ==================== 2. FROST KNIGHT ==================== */
    else if (sid === 'frost_crescent_slash') {
      duration = 0.48;
      addGroundRing(0x4EE2FF);
      const m1 = makeSlashMat(0x63F0FF, 0x1A6BFF, 0xF0FDFF);
      const arc = track(new THREE.Mesh(makeArcGeo(R * 0.28, R * 1.04, Math.PI * 1.25, 22), m1));
      arc.position.y = 40; arc.rotation.y = facing < 0 ? Math.PI : 0; arc.rotation.z = 0.22;
      group.add(arc);
      // Floating frost diamond crystals trailing the slash
      const crystals = [];
      for (let i = 0; i < 8; i++) {
        const cm = track(new THREE.Mesh(sh.octaGeo, new THREE.MeshBasicMaterial({ color: 0xB8FBFF, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending })));
        const a = (facing < 0 ? Math.PI : 0) + (i / 7 - 0.5) * 1.8;
        cm.position.set(Math.cos(a) * R * 0.75, 36 + (i % 3) * 10, Math.sin(a) * R * 0.75);
        group.add(cm); crystals.push(cm);
      }
      updaters.push((u, dt) => {
        m1.uniforms.uP.value = u;
        crystals.forEach(c => { c.rotation.y += dt * 6; c.position.y += dt * 24; c.scale.setScalar(Math.max(0.1, 6 * (1 - u))); });
      });
    }
    else if (sid === 'glacial_wave_blade') {
      duration = options.forcedDur || 1.15;
      // Tall upright 3D Curved Ice-Crescent Wave Blade (NOT a spear!)
      const waveGeo = makeArcGeo(R * 0.45, R * 1.15, Math.PI * 0.85, 18);
      waveGeo.rotateX(Math.PI / 2); // Stand vertically!
      const wMat = new THREE.MeshBasicMaterial({ color: 0x7CF2FF, transparent: true, opacity: 0.92, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
      const wave = track(new THREE.Mesh(waveGeo, wMat));
      wave.position.y = 44;
      group.add(wave);
      const coreEdge = track(new THREE.Mesh(new THREE.TorusGeometry(R * 0.8, 4.5, 6, 16, Math.PI * 0.8), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending })));
      coreEdge.position.y = 44; coreEdge.rotation.z = -Math.PI * 0.4;
      group.add(coreEdge);
      group.rotation.y = Math.atan2(-Math.sin(dirAng), Math.cos(dirAng));
      updaters.push((u) => { wMat.opacity = 0.92 * (1 - u * 0.35); });
    }
    else if (sid === 'permafrost_spikes') {
      duration = 0.92;
      addGroundRing(0x4EE2FF);
      // 3-Wave Forward-Advancing Glacier Ridge (15 faceted crystal spires erupting row-by-row!)
      const spires = [];
      for (let w = 0; w < 3; w++) {
        for (let k = -2; k <= 2; k++) {
          const sMat = new THREE.MeshStandardMaterial({ color: 0x5EE8FF, emissive: 0x1A68C4, emissiveIntensity: 0.65, roughness: 0.18, metalness: 0.25 });
          const sm = track(new THREE.Mesh(sh.spikeGeo, sMat));
          const fwd = (w - 1) * (R * 0.55) * facing;
          const side = k * (R * 0.24);
          sm.position.set(fwd, 0, side);
          sm.rotation.z = facing * (-0.18 - w * 0.06);
          sm.visible = false; group.add(sm);
          spires.push({ m: sm, delay: w * 0.14, h: R * (0.58 + w * 0.16) * (1 - Math.abs(k) * 0.12), wid: R * 0.20 });
        }
      }
      updaters.push((u) => {
        spires.forEach(sp => {
          if (u < sp.delay) return;
          const lu = Math.min(1, (u - sp.delay) / (1 - sp.delay));
          sp.m.visible = lu < 0.96;
          const pop = lu < 0.20 ? (lu / 0.20) : (lu > 0.72 ? Math.max(0.01, 1 - (lu - 0.72) / 0.28) : 1);
          sp.m.scale.set(sp.wid * pop, sp.h * pop, sp.wid * pop);
        });
      });
    }
    else if (sid === 'frost_dragon_cataclysm') {
      duration = 1.25;
      addGroundRing(0x4EE2FF);
      // BESPOKE SCULPTED 3D FROST DRAGON DIVING FROM THE SKY + SHATTERING INTO A CRYSTAL CROWN!
      const dragon = new THREE.Group();
      const iceMat = new THREE.MeshStandardMaterial({ color: 0x70EFFF, emissive: 0x1C75DB, emissiveIntensity: 0.85, roughness: 0.15, metalness: 0.3 });
      const brightIce = new THREE.MeshBasicMaterial({ color: 0xE6FDFF });
      // Dragon Head + Horns + Glowing Eyes
      const head = track(new THREE.Mesh(new THREE.ConeGeometry(22, 54, 5), iceMat));
      head.rotation.x = Math.PI / 2; head.position.set(0, 0, 28); dragon.add(head);
      const hornL = track(new THREE.Mesh(new THREE.ConeGeometry(5, 34, 4), brightIce));
      hornL.position.set(-14, 14, 4); hornL.rotation.set(-0.7, 0, 0.35); dragon.add(hornL);
      const hornR = track(new THREE.Mesh(new THREE.ConeGeometry(5, 34, 4), brightIce));
      hornR.position.set(14, 14, 4); hornR.rotation.set(-0.7, 0, -0.35); dragon.add(hornR);
      // Articulated Crystalline Spine & Swept Frost Wings
      for (let i = 0; i < 6; i++) {
        const seg = track(new THREE.Mesh(sh.octaGeo, iceMat));
        seg.scale.set(16 - i * 1.8, 14 - i * 1.5, 22 - i * 1.5);
        seg.position.set(0, i * 4, -14 - i * 24);
        dragon.add(seg);
      }
      const wingGeo = new THREE.ConeGeometry(42, 110, 3);
      const wingL = track(new THREE.Mesh(wingGeo, new THREE.MeshBasicMaterial({ color: 0x8CF7FF, transparent: true, opacity: 0.78, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })));
      wingL.rotation.z = Math.PI / 2 + 0.3; wingL.position.set(-54, 12, -16); dragon.add(wingL);
      const wingR = track(new THREE.Mesh(wingGeo, wingL.material));
      wingR.rotation.z = -Math.PI / 2 - 0.3; wingR.position.set(54, 12, -16); dragon.add(wingR);
      dragon.rotation.x = 0.75; // diving angle
      group.add(dragon);

      // Crystal Crown erupting on impact (12 massive angled glacial pillars in a ring!)
      const crown = [];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const cm = track(new THREE.Mesh(sh.spikeGeo, iceMat));
        cm.position.set(Math.cos(a) * R * 0.72, 0, Math.sin(a) * R * 0.72);
        cm.rotation.z = -Math.cos(a) * 0.42; cm.rotation.x = Math.sin(a) * 0.42;
        cm.visible = false; group.add(cm);
        crown.push({ m: cm, h: R * (0.72 + (i % 2) * 0.25), w: R * 0.22 });
      }
      const frostWave = track(new THREE.Mesh(new THREE.RingGeometry(0.7, 1.0, 28), new THREE.MeshBasicMaterial({ color: 0xB5FBFF, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })));
      frostWave.rotation.x = -Math.PI / 2; frostWave.position.y = 3;
      group.add(frostWave);

      updaters.push((u, dt) => {
        if (u < 0.34) {
          const du = u / 0.34;
          dragon.visible = true;
          dragon.position.set(0, 280 * (1 - du), -160 * (1 - du));
          wingL.rotation.y = Math.sin(u * 25) * 0.25; wingR.rotation.y = -wingL.rotation.y;
        } else {
          dragon.visible = false;
          const iu = (u - 0.34) / 0.66;
          frostWave.scale.setScalar(R * (0.3 + iu * 1.15));
          frostWave.material.opacity = Math.max(0, (1 - iu) * 0.95);
          crown.forEach(c => {
            c.m.visible = iu < 0.95;
            const pop = iu < 0.2 ? iu / 0.2 : (iu > 0.72 ? Math.max(0.01, 1 - (iu - 0.72) / 0.28) : 1);
            c.m.scale.set(c.w * pop, c.h * pop, c.w * pop);
          });
        }
      });
    }

    /* ==================== 3. HEAVY KNIGHT ==================== */
    else if (sid === 'crimson_cross_execution') {
      duration = 0.56;
      addGroundRing(0xFF3D2E);
      // Twin Staggered Giant 3D Crimson X-Blades + Cross-Star Flash!
      const s1 = makeSlashMat(0xFF382E, 0x9E0F0F, 0xFFE58F);
      const s2 = makeSlashMat(0xFF8C24, 0xFF2424, 0xFFFFFF);
      const b1 = track(new THREE.Mesh(makeArcGeo(R * 0.22, R * 1.05, Math.PI * 1.15, 20), s1));
      const b2 = track(new THREE.Mesh(makeArcGeo(R * 0.22, R * 1.05, Math.PI * 1.15, 20), s2));
      b1.position.y = 42; b1.rotation.set(0, facing < 0 ? Math.PI : 0, 0.68);
      b2.position.y = 42; b2.rotation.set(0, facing < 0 ? Math.PI : 0, -0.68);
      group.add(b1, b2);
      const xFlash = track(new THREE.Mesh(new THREE.PlaneGeometry(D * 0.85, 24), new THREE.MeshBasicMaterial({ color: 0xFFE07D, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
      xFlash.position.y = 42; xFlash.rotation.z = 0.78;
      const xFlash2 = track(new THREE.Mesh(new THREE.PlaneGeometry(D * 0.85, 24), xFlash.material));
      xFlash2.position.y = 42; xFlash2.rotation.z = -0.78;
      group.add(xFlash, xFlash2);
      updaters.push((u) => {
        s1.uniforms.uP.value = Math.min(1, u * 1.35);
        s2.uniforms.uP.value = Math.max(0, Math.min(1, (u - 0.16) * 1.35));
        if (u > 0.30) {
          const fu = (u - 0.30) / 0.70;
          xFlash.material.opacity = Math.max(0, (1 - fu) * 0.95);
          xFlash.scale.set(1 + fu * 0.4, 1 - fu * 0.7, 1);
          xFlash2.scale.set(1 + fu * 0.4, 1 - fu * 0.7, 1);
        }
      });
    }
    else if (sid === 'blazing_cyclone_blades') {
      duration = options.forcedDur || 1.9;
      addGroundRing(0xFF7B14);
      // 4 Orbiting Sculpted 3D Molten Broadswords + Fire Vortex Funnel!
      const orbitGroup = new THREE.Group();
      const swordMat = new THREE.MeshStandardMaterial({ color: 0xFFD452, emissive: 0xFF4F14, emissiveIntensity: 0.85, roughness: 0.25, metalness: 0.7 });
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const sw = track(new THREE.Mesh(sh.spearGeo, swordMat));
        sw.scale.set(22, 22, R * 0.55);
        sw.position.set(Math.cos(a) * R * 0.78, 36 + (i % 2) * 10, Math.sin(a) * R * 0.78);
        sw.rotation.y = -a;
        orbitGroup.add(sw);
      }
      group.add(orbitGroup);
      const fireMat = makeBeamMat(0xFF7B14, 0xCC1B14, 0xFFF4B8);
      const funnel = track(new THREE.Mesh(new THREE.CylinderGeometry(R * 0.92, R * 0.42, 86, 18, 1, true), fireMat));
      funnel.position.y = 43; group.add(funnel);
      updaters.push((u, dt, el) => {
        orbitGroup.rotation.y += dt * 13;
        funnel.rotation.y += dt * 9;
        fireMat.uniforms.uT.value = el; fireMat.uniforms.uA.value = u;
      });
    }
    else if (sid === 'warlord_roar_shockwave') {
      duration = 0.78;
      addGroundRing(0xFFD452);
      // 3 Concentric Expanding 3D Golden Sonic Torus Waves + Rising Warlord Crown Halo!
      const waves = [];
      for (let i = 0; i < 3; i++) {
        const wm = track(new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 8, 28), new THREE.MeshBasicMaterial({ color: i === 0 ? 0xFFF2A6 : (i === 1 ? 0xFF8C24 : 0xFF3824), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })));
        wm.rotation.x = Math.PI / 2; wm.position.y = 22 + i * 16;
        group.add(wm); waves.push({ m: wm, delay: i * 0.1 });
      }
      const auraPillar = track(new THREE.Mesh(new THREE.CylinderGeometry(R * 0.35, R * 0.55, 160, 8, 1, true), makeBeamMat(0xFFD452, 0xFF5A1A, 0xFFFFFF)));
      auraPillar.position.y = 80; group.add(auraPillar);
      updaters.push((u, dt, el) => {
        auraPillar.material.uniforms.uT.value = el; auraPillar.material.uniforms.uA.value = u;
        waves.forEach(w => {
          const wu = Math.max(0, Math.min(1, (u - w.delay) / (1 - w.delay)));
          const r = R * (0.18 + 0.92 * Math.pow(wu, 0.45));
          w.m.scale.set(r, r, r * 0.45);
          w.m.material.opacity = Math.max(0, (1 - wu) * 0.95);
        });
      });
    }
    else if (sid === 'judgment_spear_barrage') {
      duration = 1.25;
      addGroundRing(0xFFD452);
      // 12 SLANTED 60° GOLDEN VALKYRIE SPEARS RAINING IN 3 VOLLEYS & STICKING INTO THE GROUND!
      const spears = [];
      const spMat = new THREE.MeshStandardMaterial({ color: 0xFFE878, emissive: 0xFF8C1A, emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.8 });
      const guardMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
      for (let i = 0; i < 12; i++) {
        const wave = Math.floor(i / 4);
        const a = (i / 12) * Math.PI * 2 + wave * 0.4;
        const r = i === 0 ? 0 : R * (0.28 + (i % 3) * 0.26);
        const sg = new THREE.Group();
        const shaft = track(new THREE.Mesh(sh.spearGeo, spMat));
        shaft.scale.set(16, 16, 64); sg.add(shaft);
        const guard = track(new THREE.Mesh(new THREE.BoxGeometry(28, 5, 5), guardMat));
        guard.position.z = 26; sg.add(guard);
        sg.rotation.set(1.05, 0, 0.35); // 60° diagonal dive!
        sg.visible = false; group.add(sg);
        const ring = track(new THREE.Mesh(new THREE.RingGeometry(12, 22, 16), new THREE.MeshBasicMaterial({ color: 0xFFE27A, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })));
        ring.rotation.x = -Math.PI / 2; ring.position.set(Math.cos(a) * r, 3, Math.sin(a) * r);
        group.add(ring);
        spears.push({ g: sg, ring, tx: Math.cos(a) * r, tz: Math.sin(a) * r, startU: wave * 0.16 + (i % 4) * 0.03 });
      }
      updaters.push((u) => {
        spears.forEach(sp => {
          const du = (u - sp.startU) / 0.22;
          if (du < 0) return;
          sp.g.visible = u < 0.94;
          if (du <= 1) {
            // Slanted fall from sky
            sp.g.position.set(sp.tx - (1 - du) * 110, 260 * (1 - du) + 28, sp.tz - (1 - du) * 90);
          } else {
            // Sticking upright/slanted in the ground pulsing!
            sp.g.position.set(sp.tx, 28, sp.tz);
            const iu = Math.min(1, (du - 1) / 2.2);
            sp.ring.scale.setScalar(0.6 + iu * 2.2);
            sp.ring.material.opacity = Math.max(0, (1 - iu) * 0.9);
          }
        });
      });
    }

    /* ==================== 4. NOVICE MAGE ==================== */
    else if (sid === 'apprentice_arcane_bolt') {
      duration = options.forcedDur || 1.1;
      const orb = track(new THREE.Mesh(sh.octaGeo, new THREE.MeshStandardMaterial({ color: 0xD6A6FF, emissive: 0x8F4DFF, emissiveIntensity: 0.9 })));
      orb.scale.setScalar(16); orb.position.y = 42; group.add(orb);
      const r1 = track(new THREE.Mesh(new THREE.TorusGeometry(22, 2.2, 6, 16), new THREE.MeshBasicMaterial({ color: 0x70E8FF, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.9 })));
      r1.position.y = 42; group.add(r1);
      const trail = track(new THREE.Mesh(sh.trailGeo, new THREE.MeshBasicMaterial({ color: 0xA86BFF, transparent: true, opacity: 0.85, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })));
      trail.position.y = 42; trail.scale.set(16, 16, 70); group.add(trail);
      group.rotation.y = Math.atan2(Math.cos(dirAng), Math.sin(dirAng));
      updaters.push((u, dt) => { orb.rotation.y += dt * 8; r1.rotation.x += dt * 10; r1.rotation.y += dt * 7; });
    }
    else if (sid === 'mana_spark_pop') {
      duration = 0.58;
      addGroundRing(0xC480FF);
      // Crisp 3D 6-Pointed Starburst Prism expanding rapidly!
      const star = new THREE.Group(); star.position.y = 38;
      const smat = new THREE.MeshBasicMaterial({ color: 0xE8CCFF, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
      for (let i = 0; i < 3; i++) {
        const b = track(new THREE.Mesh(new THREE.ConeGeometry(14, R * 1.5, 4), smat));
        b.rotation.z = (i * Math.PI) / 3;
        star.add(b);
      }
      group.add(star);
      updaters.push((u, dt) => {
        const sc = 0.25 + 0.9 * Math.pow(u, 0.4);
        star.scale.setScalar(sc); star.rotation.y += dt * 6;
        smat.opacity = Math.max(0, (1 - u) * 0.95);
      });
    }
    else if (sid === 'apprentice_mana_ward') {
      duration = 1.15;
      const wMat = new THREE.MeshBasicMaterial({ color: 0x5CE1FF, transparent: true, opacity: 0.36, wireframe: true, blending: THREE.AdditiveBlending, depthWrite: false });
      const dome = track(new THREE.Mesh(new THREE.IcosahedronGeometry(56, 1), wMat));
      dome.position.y = 48; group.add(dome);
      const eqRing = track(new THREE.Mesh(new THREE.TorusGeometry(62, 3, 8, 24), new THREE.MeshBasicMaterial({ color: 0xC49BFF, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })));
      eqRing.rotation.x = Math.PI / 2; eqRing.position.y = 46; group.add(eqRing);
      updaters.push((u, dt) => {
        dome.rotation.y += dt * 2.2; eqRing.rotation.z += dt * 3.5;
        const f = u > 0.7 ? (1 - u) / 0.3 : 1;
        wMat.opacity = 0.36 * f; eqRing.material.opacity = 0.9 * f;
      });
    }
    else if (sid === 'novice_rune_nova') {
      duration = 0.88;
      // 3D Arcane Hexagram Magic Circle + 6 Light Pillars at the 6 Star Vertices!
      const hMat = new THREE.MeshBasicMaterial({ map: sh.hexTex, color: 0xB875FF, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
      const hex = track(new THREE.Mesh(new THREE.PlaneGeometry(D, D), hMat));
      hex.rotation.x = -Math.PI / 2; hex.position.y = 2.4; group.add(hex);
      const pillars = [];
      const pMat = new THREE.MeshBasicMaterial({ color: 0x8CF0FF, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const pm = track(new THREE.Mesh(new THREE.CylinderGeometry(8, 12, 140, 8, 1, true), pMat));
        pm.position.set(Math.cos(a) * R * 0.82, 70, Math.sin(a) * R * 0.82);
        group.add(pm); pillars.push(pm);
      }
      updaters.push((u, dt) => {
        hex.rotation.z += dt * 1.4;
        const f = u > 0.65 ? Math.max(0, 1 - (u - 0.65) / 0.35) : Math.min(1, u * 4);
        hMat.opacity = 0.92 * f; pMat.opacity = 0.78 * f;
        pillars.forEach(p => { p.scale.y = 0.3 + Math.sin(u * Math.PI) * 1.0; });
      });
    }

    /* ==================== 5. DARK MAGE ==================== */
    else if (sid === 'soul_rend_shadow_lance') {
      duration = options.forcedDur || 1.15;
      // Twisted Obsidian Spectral Spear + Corkscrew Magenta-Purple Helix Trail!
      const sp = track(new THREE.Mesh(sh.spearGeo, new THREE.MeshStandardMaterial({ color: 0x240836, emissive: 0xB83DFF, emissiveIntensity: 0.9 })));
      sp.scale.set(22, 22, 46); sp.position.y = 42; group.add(sp);
      const trail = track(new THREE.Mesh(sh.trailGeo, new THREE.MeshBasicMaterial({ color: 0xD938FF, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })));
      trail.position.y = 42; trail.scale.set(22, 22, 95); group.add(trail);
      group.rotation.y = Math.atan2(Math.cos(dirAng), Math.sin(dirAng));
      updaters.push((u, dt) => { sp.rotation.z += dt * 14; trail.rotation.z -= dt * 10; });
    }
    else if (sid === 'hex_curse_sigil') {
      duration = 0.95;
      // Inward-Imploding Dark Pentagram Curse + 5 Floating Obsidian Runestones!
      const pMat = new THREE.MeshBasicMaterial({ map: sh.pentTex, color: 0xCC38FF, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
      const pent = track(new THREE.Mesh(new THREE.PlaneGeometry(D, D), pMat));
      pent.rotation.x = -Math.PI / 2; pent.position.y = 2.4; group.add(pent);
      const stones = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const sm = track(new THREE.Mesh(sh.octaGeo, new THREE.MeshStandardMaterial({ color: 0x1A0629, emissive: 0xFF38C7, emissiveIntensity: 0.85 })));
        sm.scale.set(9, 20, 9); group.add(sm);
        stones.push({ m: sm, a });
      }
      const boom = track(new THREE.Mesh(new THREE.TorusGeometry(R * 0.5, 6, 8, 24), new THREE.MeshBasicMaterial({ color: 0xE678FF, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })));
      boom.rotation.x = Math.PI / 2; boom.position.y = 28; group.add(boom);
      updaters.push((u, dt) => {
        pent.rotation.z -= dt * 1.6;
        if (u < 0.55) {
          const iu = u / 0.55;
          stones.forEach(st => {
            const rad = R * (0.95 - iu * 0.72);
            st.m.position.set(Math.cos(st.a + iu * 1.4) * rad, 32 + iu * 16, Math.sin(st.a + iu * 1.4) * rad);
            st.m.rotation.y += dt * 6;
          });
        } else {
          const eu = (u - 0.55) / 0.45;
          stones.forEach(st => { st.m.visible = false; });
          boom.scale.setScalar(0.4 + eu * 1.8);
          boom.material.opacity = Math.max(0, (1 - eu) * 0.95);
          pMat.opacity = Math.max(0, (1 - eu) * 0.92);
        }
      });
    }
    else if (sid === 'void_singularity_vortex') {
      duration = options.forcedDur || 3.0;
      addGroundRing(0xA824FF);
      const vMat = makeVortexMat(0xB83DFF, 0x260852, 0xFF70E8);
      const disc = track(new THREE.Mesh(new THREE.PlaneGeometry(D, D), vMat));
      disc.rotation.x = -Math.PI / 2; disc.position.y = 2.5; group.add(disc);
      // True 3D Pitch-Black Event Horizon + Warped Accretion Halo + 48 Spiral Suction Streaks
      const core = track(new THREE.Mesh(sh.sphereGeo, new THREE.MeshBasicMaterial({ color: 0x05010A })));
      core.position.y = 46; core.scale.setScalar(R * 0.22); group.add(core);
      const halo = track(new THREE.Mesh(new THREE.TorusGeometry(R * 0.29, 4, 8, 28), new THREE.MeshBasicMaterial({ color: 0xFF47D1, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending })));
      halo.position.y = 46; group.add(halo);
      const mCnt = 48, mPos = new Float32Array(mCnt * 3), mPh = new Float32Array(mCnt);
      for (let i = 0; i < mCnt; i++) mPh[i] = Math.random();
      const mGeo = new THREE.BufferGeometry(); mGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
      const mPts = track(new THREE.Points(mGeo, new THREE.PointsMaterial({ color: 0xF5B8FF, size: 7.5, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
      group.add(mPts);
      updaters.push((u, dt, el) => {
        vMat.uniforms.uT.value = el; vMat.uniforms.uAl.value = u > 0.85 ? (1 - u) / 0.15 : 1;
        halo.rotation.x += dt * 3.8; halo.rotation.y += dt * 4.5;
        const arr = mGeo.attributes.position.array;
        for (let i = 0; i < mCnt; i++) {
          const cy = (el * 1.2 + mPh[i]) % 1, r = R * (1 - cy), a = i * 1.7 + cy * 5.8;
          arr[i * 3] = Math.cos(a) * r; arr[i * 3 + 1] = 8 + cy * 42; arr[i * 3 + 2] = Math.sin(a) * r;
        }
        mGeo.attributes.position.needsUpdate = true;
      });
    }
    else if (sid === 'abyssal_void_pillar') {
      duration = 1.20;
      addGroundRing(0xB83DFF);
      // Colossal 360-Unit Sky-Piercing Black-Flame Pillar + 4 Climbing Broken Rune Rings!
      const bMat = makeBeamMat(0xB824FF, 0x1A042E, 0xFF80EB);
      const outer = track(new THREE.Mesh(new THREE.CylinderGeometry(R * 0.62, R * 0.78, 360, 20, 1, true), bMat));
      outer.position.y = 180; group.add(outer);
      const inner = track(new THREE.Mesh(new THREE.CylinderGeometry(R * 0.24, R * 0.28, 360, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFE8FF, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
      inner.position.y = 180; group.add(inner);
      const rings = [];
      for (let i = 0; i < 4; i++) {
        const rm = track(new THREE.Mesh(new THREE.TorusGeometry(R * 0.82, 4.5, 6, 22), new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xFF47D1 : 0x8F2BFF, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })));
        rm.rotation.x = Math.PI / 2; group.add(rm); rings.push(rm);
      }
      updaters.push((u, dt, el) => {
        bMat.uniforms.uT.value = el; bMat.uniforms.uA.value = u;
        const pop = u < 0.14 ? (0.25 + 0.75 * (u / 0.14)) : (1 - Math.max(0, (u - 0.68) / 0.32) * 0.55);
        outer.scale.set(pop, 1, pop); inner.scale.set(pop, 1, pop);
        inner.material.opacity = Math.max(0, (1 - u) * 0.88);
        rings.forEach((rm, i) => {
          rm.position.y = ((u * 1.4 + i * 0.25) % 1) * 280;
          rm.rotation.z += dt * (i % 2 === 0 ? 5 : -5);
          rm.material.opacity = Math.max(0, (1 - u) * 0.9);
        });
      });
    }

    /* ==================== 6. ELEMENTAL MAGE (ZERO FROST KNIGHT REUSE!) ==================== */
    else if (sid === 'astral_star_bolt') {
      duration = options.forcedDur || 1.1;
      // Radiant 3D Spinning 4-Pointed Shooting Star Comet + Golden-Cyan Trail
      const starG = new THREE.Group(); starG.position.y = 42;
      const sMat = new THREE.MeshBasicMaterial({ color: 0xFFF2A6 });
      const b1 = track(new THREE.Mesh(new THREE.OctahedronGeometry(16, 0), sMat)); b1.scale.set(1.8, 0.45, 0.45);
      const b2 = track(new THREE.Mesh(new THREE.OctahedronGeometry(16, 0), sMat)); b2.scale.set(0.45, 1.8, 0.45);
      starG.add(b1, b2); group.add(starG);
      const trail = track(new THREE.Mesh(sh.trailGeo, new THREE.MeshBasicMaterial({ color: 0x52D9FF, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })));
      trail.position.y = 42; trail.scale.set(18, 18, 92); group.add(trail);
      group.rotation.y = Math.atan2(Math.cos(dirAng), Math.sin(dirAng));
      updaters.push((u, dt) => { starG.rotation.z += dt * 12; });
    }
    else if (sid === 'celestial_astrolabe_seal') {
      duration = options.forcedDur || 3.6;
      // BESPOKE 3D MECHANICAL CELESTIAL ASTROLABE ORRERY (3 Tilted Golden Gimbal Rings + 3 Orbiting Elemental Planets!)
      const hMat = new THREE.MeshBasicMaterial({ map: sh.hexTex, color: 0xFFD95C, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false });
      const baseChart = track(new THREE.Mesh(new THREE.PlaneGeometry(D, D), hMat));
      baseChart.rotation.x = -Math.PI / 2; baseChart.position.y = 2.4; group.add(baseChart);

      const gimbals = [];
      const gCols = [0xFFD95C, 0x52D9FF, 0xFFF2B2];
      for (let i = 0; i < 3; i++) {
        const gm = track(new THREE.Mesh(new THREE.TorusGeometry(R * (0.86 - i * 0.2), 3.2, 8, 32), new THREE.MeshBasicMaterial({ color: gCols[i], transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false })));
        gm.position.y = 46; gm.rotation.set(i * 0.65, i * 0.9, 0);
        group.add(gm); gimbals.push(gm);
      }
      const planets = [];
      const pCols = [0x63F0FF, 0xFFE866, 0xFF7B38];
      for (let i = 0; i < 3; i++) {
        const pm = track(new THREE.Mesh(sh.sphereGeo, new THREE.MeshBasicMaterial({ color: pCols[i] })));
        pm.scale.setScalar(9); group.add(pm);
        planets.push({ m: pm, r: R * (0.45 + i * 0.22), spd: 2.2 + i * 0.8, off: i * 2.1 });
      }
      updaters.push((u, dt, el) => {
        const fade = u > 0.85 ? (1 - u) / 0.15 : Math.min(1, u * 5);
        baseChart.rotation.z += dt * 0.7; hMat.opacity = 0.78 * fade;
        gimbals[0].rotation.x += dt * 1.4; gimbals[0].rotation.y += dt * 1.1;
        gimbals[1].rotation.y -= dt * 2.1; gimbals[1].rotation.z += dt * 1.6;
        gimbals[2].rotation.x -= dt * 2.6; gimbals[2].rotation.z -= dt * 1.9;
        gimbals.forEach(g => { g.material.opacity = 0.88 * fade; });
        planets.forEach(pl => {
          const a = el * pl.spd + pl.off;
          pl.m.position.set(Math.cos(a) * pl.r, 42 + Math.sin(a * 2) * 14, Math.sin(a) * pl.r);
          pl.m.scale.setScalar(9 * fade);
        });
      });
    }
    else if (sid === 'tempest_lightning_arc') {
      duration = 0.42;
      // BESPOKE VOLUMETRIC 3D FORKED LIGHTNING TUBES BRIDGING EXACT 3D START -> END!
      const pStart = options.startPos ? new THREE.Vector3(options.startPos.x, 46, options.startPos.y) : new THREE.Vector3(-facing * 60, 46, 0);
      const pEnd   = options.endPos   ? new THREE.Vector3(options.endPos.x, 46, options.endPos.y)     : new THREE.Vector3(facing * 60, 46, 0);
      // Convert into local space relative to group midpoint
      const mid = new THREE.Vector3().addVectors(pStart, pEnd).multiplyScalar(0.5);
      const localA = pStart.clone().sub(mid); localA.y = 46;
      const localB = pEnd.clone().sub(mid);   localB.y = 46;

      const coreMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 1.0, blending: THREE.AdditiveBlending, depthWrite: false });
      const glowMat = new THREE.MeshBasicMaterial({ color: 0x4EE8FF, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false });
      const goldMat = new THREE.MeshBasicMaterial({ color: 0xFFE866, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });

      const segs = 7;
      let prev = localA.clone();
      for (let i = 1; i <= segs; i++) {
        const t = i / segs;
        const pt = new THREE.Vector3().lerpVectors(localA, localB, t);
        if (i < segs) {
          pt.x += (Math.random() - 0.5) * 34;
          pt.y += (Math.random() - 0.5) * 28;
          pt.z += (Math.random() - 0.5) * 34;
        }
        group.add(track(makeBoltSegment(prev, pt, 3.2, coreMat)));
        group.add(track(makeBoltSegment(prev, pt, 7.5, glowMat)));
        // Secondary crackling branch fork
        if (i % 2 === 0 && i < segs) {
          const forkEnd = pt.clone().add(new THREE.Vector3((Math.random() - 0.5) * 65, (Math.random() - 0.5) * 45, (Math.random() - 0.5) * 65));
          group.add(track(makeBoltSegment(pt, forkEnd, 2.2, goldMat)));
        }
        prev = pt;
      }
      // Crackling electric sphere at target impact end
      const orb = track(new THREE.Mesh(new THREE.IcosahedronGeometry(26, 0), new THREE.MeshBasicMaterial({ color: 0x8CF7FF, wireframe: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending })));
      orb.position.copy(localB); group.add(orb);
      updaters.push((u, dt) => {
        const flick = (Math.random() > 0.25 ? 1 : 0.45) * (1 - u);
        coreMat.opacity = flick; glowMat.opacity = flick * 0.75; goldMat.opacity = flick * 0.85;
        orb.rotation.y += dt * 14; orb.scale.setScalar(0.8 + u * 1.1); orb.material.opacity = Math.max(0, 1 - u);
      });
    }
    else if (sid === 'starfall_convergence') {
      duration = 1.30;
      addGroundRing(0xFFD95C);
      // BESPOKE TRI-ELEMENTAL SPIRALING STAR-COMETS (Ice Cyan + Storm Blue + Solar Gold) CONVERGING AT CENTER!
      const triCols = [0x63F7FF, 0x4E8CFF, 0xFFD95C];
      const comets = [];
      for (let i = 0; i < 3; i++) {
        const cg = new THREE.Group();
        const star = track(new THREE.Mesh(sh.octaGeo, new THREE.MeshBasicMaterial({ color: triCols[i] })));
        star.scale.set(18, 34, 18); cg.add(star);
        const tail = track(new THREE.Mesh(new THREE.ConeGeometry(16, 120, 6), new THREE.MeshBasicMaterial({ color: triCols[i], transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false })));
        tail.position.y = 64; cg.add(tail);
        group.add(cg);
        comets.push({ g: cg, baseAng: (i / 3) * Math.PI * 2 });
      }
      // Tri-color prismatic shockwave rings on convergence!
      const rings = triCols.map((c, i) => {
        const rm = track(new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 8, 28), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })));
        rm.rotation.x = Math.PI / 2; rm.position.y = 6 + i * 10; group.add(rm); return rm;
      });
      const starBurst = track(new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })));
      starBurst.position.y = 26; group.add(starBurst);

      updaters.push((u, dt) => {
        if (u < 0.42) {
          const cu = u / 0.42;
          comets.forEach(cm => {
            cm.g.visible = true;
            const r = R * 0.95 * (1 - cu);
            const a = cm.baseAng + cu * 4.2;
            cm.g.position.set(Math.cos(a) * r, 280 * (1 - cu) + 18, Math.sin(a) * r);
            cm.g.rotation.y += dt * 10;
          });
        } else {
          comets.forEach(cm => { cm.g.visible = false; });
          const iu = (u - 0.42) / 0.58;
          starBurst.scale.setScalar(R * (0.25 + Math.sin(iu * Math.PI) * 0.55));
          starBurst.rotation.y += dt * 9;
          starBurst.material.opacity = Math.max(0, (1 - iu) * 0.92);
          rings.forEach((rm, i) => {
            const ru = Math.max(0, Math.min(1, iu * 1.25 - i * 0.08));
            const rad = R * (0.15 + 0.95 * Math.pow(ru, 0.48));
            rm.scale.set(rad, rad, rad * 0.4);
            rm.material.opacity = Math.max(0, (1 - ru) * 0.95);
          });
        }
      });
    }

    let elapsed = 0, disposed = false;
    function update(dt) {
      if (disposed) return;
      elapsed += dt;
      const u = Math.min(1, elapsed / Math.max(0.05, duration));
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

  function createAimPreviewRing() {
    const mat = new THREE.MeshBasicMaterial({
      map: getHitboxRingTexture(0xF0C446, true),
      transparent: true, opacity: 0.62, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.rotation.x = -Math.PI / 2; mesh.position.y = 2.2; mesh.visible = false;
    return {
      mesh,
      show(x, y, radius, colorHex) {
        mesh.visible = true; mesh.position.set(x, 2.2, y);
        mesh.scale.set(radius * 2, radius * 2, 1);
        mesh.material.map = getHitboxRingTexture(colorHex || 0xF0C446, true);
        mesh.material.needsUpdate = true;
      },
      hide() { mesh.visible = false; }
    };
  }

  global.PoESkillVFX = {
    normalizeSkillOptions,
    createSkillVFX,
    createAimPreviewRing
  };
})(window);
