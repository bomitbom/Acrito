/*!
00GameDevs exported assets — original code only
This license applies only to original code delivered by the VFX, Shader and Object copy/download functions. Website UI code, branding, avatars and promotional images are not licensed by this notice. Third-party code retains its own copyright and license.

The MIT License

Copyright (c) 2026 00GameDevs (@00vchannel)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

Third-party dependency: Three.js (including its addons).
Keep the notices supplied with each dependency when distributing your game.
*/
(function (global) {
  'use strict';

  function initHyperMeteor(three) {
    function finiteRange(value, min, max, fallback) {
      return typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
    }

    const meteorArrowControls = [
      { key: "quantity",  min: 12, max: 60,   default: 60 },
      { key: "arrowSize", min: 0.5, max: 1.75, default: 1 },
      { key: "blastSize", min: 0.5, max: 1.5,  default: 1 },
      { key: "blastGlow", min: 0,   max: 2,    default: 1 }
    ];
    const [quantityCtrl, arrowSizeCtrl, blastSizeCtrl, blastGlowCtrl] = meteorArrowControls;
    function normalizeMeteorArrowControls(options = {}) {
      const limit = (control) => finiteRange(options[control.key], control.min, control.max, control.default);
      return {
        quantity: Math.round(limit(quantityCtrl)),
        arrowSize: limit(arrowSizeCtrl),
        blastSize: limit(blastSizeCtrl),
        blastGlow: limit(blastGlowCtrl)
      };
    }

    const HYPERDIMENSIONAL_METEOR_ARROW = Object.freeze({
      duration: 7.5,
      seed: 9187,
      color: "#ff7b14",
      maxParticles: 1155
    });

    class HyperDimensionalMeteorShowerVFX {
      constructor() {
        this.duration = HYPERDIMENSIONAL_METEOR_ARROW.duration;
        this.time = 0;
        this._lastEvalTime = -1;
        this._dirty = true;
        this.arrowSize = this.blastSize = this.blastGlow = 1;
        this.quantity = 60;
        this.selectedMeteors = null;
        this.params = {
          portalColor: "#1b3dff",
          portalAccent: "#d946ef",
          meteorColor: "#ff7b14",
          explosionColor: "#a855f7",
          portalCount: 7,
          dissolveGlow: 1.4,
          seed: HYPERDIMENSIONAL_METEOR_ARROW.seed
        };
        this.root = new three.Group();
        this.root.name = "HyperDimensionalMeteorShowerVFX";
        this._v1 = new three.Vector3();
        this._v2 = new three.Vector3();
        this._v3 = new three.Vector3();
        this._v4 = new three.Vector3();
        this._q1 = new three.Quaternion();
        this._q2 = new three.Quaternion();
        this._m1 = new three.Matrix4();
        this._euler = new three.Euler();
        this._up = new three.Vector3(0, 1, 0);
        this._fwd = new three.Vector3(0, 0, 1);
        this._col1 = new three.Color();
        this._col2 = new three.Color();
        this._col3 = new three.Color();
        this._colSpikeBlueRef = new three.Color(1920728);
        this._colSpikeMagRef = new three.Color(15235577);
        this._colWhite = new three.Color(16777215);
        this._textures = {};
        this._geometries = {};
        this._materials = {};
        this._createProceduralTextures();
        this._createGeometries();
        this._buildSchedule();
        this._buildAllLayers();
        this.setTime(0);
      }
      _mulberry32(seed) {
        let a = seed >>> 0;
        return function () {
          a |= 0;
          a = a + 1831565813 | 0;
          let t = Math.imul(a ^ a >>> 15, 1 | a);
          t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
          return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
      }
      _clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
      _smoothstep(e0, e1, x) { const t = this._clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); }
      _easeOutBack(x) { const c1 = 1.70158, c3 = 2.70158, t = this._clamp01(x) - 1; return 1 + c3 * t * t * t + c1 * t * t; }
      _initInstanceColor(inst, maxCap) {
        inst.instanceColor = new three.InstancedBufferAttribute(new Float32Array(maxCap * 3), 3);
        inst.instanceColor.setUsage(three.DynamicDrawUsage);
        inst.userData.maxCap = maxCap;
      }
      _commitInst(inst, count, hasColor) {
        const cap = inst.userData.maxCap || inst.instanceMatrix.array.length / 16;
        const safeCount = count > cap ? cap : count < 0 ? 0 : count;
        inst.count = safeCount;
        inst.visible = safeCount > 0;
        if (safeCount > 0) {
          this._commitAttr(inst.instanceMatrix, safeCount, 16);
          if (hasColor && inst.instanceColor) this._commitAttr(inst.instanceColor, safeCount, 3);
        }
      }
      _commitAttr(attr, count, itemSize) {
        if (count > 0) {
          if (typeof attr.clearUpdateRanges === "function") {
            attr.clearUpdateRanges();
            attr.addUpdateRange(0, count * itemSize);
          } else if (attr.updateRange) {
            attr.updateRange.offset = 0;
            attr.updateRange.count = count * itemSize;
          }
          attr.needsUpdate = true;
        }
      }
      _createProceduralTextures() {
        const size = 256;
        const c1 = document.createElement("canvas");
        c1.width = size; c1.height = size;
        const ctx1 = c1.getContext("2d");
        const img = ctx1.createImageData(size, size);
        const data = img.data;
        const hash = (ix, iy) => { const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123; return n - Math.floor(n); };
        const vnoise = (x, y, p) => {
          const ix = Math.floor(x), iy = Math.floor(y);
          const fx = x - ix, fy = y - iy;
          const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
          const x0 = (ix % p + p) % p, x1 = (x0 + 1) % p;
          const y0 = (iy % p + p) % p, y1 = (y0 + 1) % p;
          const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
          return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
        };
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
          const u = x / size, v = y / size;
          let f = 0, amp = 0.5, freq = 4;
          for (let o = 0; o < 4; o++) { f += amp * vnoise(u * freq, v * freq, freq); freq *= 2; amp *= 0.5; }
          const streak = vnoise(u * 10 + f * 1.6, v * 3, 10);
          const dx = (u - 0.5) * 2, dy = (v - 0.5) * 2;
          const rad = this._clamp01(Math.sqrt(dx * dx + dy * dy));
          const idx = (y * size + x) * 4;
          data[idx] = Math.floor(this._clamp01(f) * 255);
          data[idx + 1] = Math.floor(this._clamp01(streak) * 255);
          data[idx + 2] = Math.floor(rad * 255);
          data[idx + 3] = 255;
        }
        ctx1.putImageData(img, 0, 0);
        const dissolveTex = new three.CanvasTexture(c1);
        dissolveTex.wrapS = three.RepeatWrapping; dissolveTex.wrapT = three.RepeatWrapping;
        dissolveTex.generateMipmaps = false; dissolveTex.minFilter = three.LinearFilter;
        this._textures.dissolve = dissolveTex;

        const cStar = document.createElement("canvas");
        cStar.width = 512; cStar.height = 512;
        const ctxS = cStar.getContext("2d");
        ctxS.fillStyle = "#000000"; ctxS.fillRect(0, 0, 512, 512);
        const rngS = this._mulberry32(4242);
        ctxS.fillStyle = "#00e800";
        for (let i = 0; i < 220; i++) {
          const sx = rngS() * 512, sy = rngS() * 512, sr = 1 + rngS() * 2.1;
          ctxS.globalAlpha = 0.45 + rngS() * 0.55;
          ctxS.beginPath(); ctxS.arc(sx, sy, sr, 0, Math.PI * 2); ctxS.fill();
        }
        ctxS.strokeStyle = "#0000ff"; ctxS.fillStyle = "#0000ff";
        for (let i = 0; i < 28; i++) {
          const sx = 24 + rngS() * 464, sy = 24 + rngS() * 464, arm = 10 + rngS() * 22;
          ctxS.globalAlpha = 0.85 + rngS() * 0.15; ctxS.lineWidth = 2.2;
          ctxS.beginPath();
          ctxS.moveTo(sx - arm, sy); ctxS.lineTo(sx + arm, sy);
          ctxS.moveTo(sx, sy - arm); ctxS.lineTo(sx, sy + arm);
          const d = arm * 0.48;
          ctxS.moveTo(sx - d, sy - d); ctxS.lineTo(sx + d, sy + d);
          ctxS.moveTo(sx - d, sy + d); ctxS.lineTo(sx + d, sy - d);
          ctxS.stroke();
          ctxS.beginPath(); ctxS.arc(sx, sy, 3.2, 0, Math.PI * 2); ctxS.fill();
        }
        const starTex = new three.CanvasTexture(cStar);
        starTex.wrapS = three.RepeatWrapping; starTex.wrapT = three.RepeatWrapping;
        starTex.generateMipmaps = false; starTex.minFilter = three.LinearFilter;
        this._textures.stars = starTex;

        const c2 = document.createElement("canvas");
        c2.width = 192; c2.height = 192;
        const ctx2 = c2.getContext("2d");
        ctx2.translate(96, 96);
        for (let layer = 0; layer < 2; layer++) {
          const baseR = layer === 0 ? 70 : 81, segs = 64;
          ctx2.beginPath();
          for (let i = 0; i <= segs; i++) {
            const a = i / segs * Math.PI * 2;
            const r = baseR + (Math.sin(a * 5 + 0.7) * 6.5 + Math.cos(a * 11 - 0.4) * 3.8 + Math.sin(a * 17) * 2.2) * (layer === 0 ? 1 : 1.35);
            const px = Math.cos(a) * r, py = Math.sin(a) * r;
            if (i === 0) ctx2.moveTo(px, py); else ctx2.lineTo(px, py);
          }
          ctx2.closePath();
          ctx2.strokeStyle = layer === 0 ? "rgba(255,255,255,0.95)" : "rgba(200,225,255,0.55)";
          ctx2.lineWidth = layer === 0 ? 8.5 : 3.5;
          ctx2.stroke();
        }
        for (let k = 0; k < 18; k++) {
          const a = k / 18 * Math.PI * 2 + Math.sin(k * 4.3) * 0.16;
          const r0 = 42 + k % 3 * 9, r1 = 81 + k * 7 % 13;
          ctx2.strokeStyle = "rgba(255,255,255,0.72)";
          ctx2.lineWidth = k % 3 === 0 ? 2.8 : 1.4;
          ctx2.beginPath(); ctx2.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx2.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx2.stroke();
        }
        const ringTex = new three.CanvasTexture(c2);
        ringTex.generateMipmaps = false; ringTex.minFilter = three.LinearFilter;
        this._textures.shockRing = ringTex;

        const c3 = document.createElement("canvas");
        c3.width = 512; c3.height = 512;
        const ctx3 = c3.getContext("2d");
        ctx3.fillStyle = "#000000"; ctx3.fillRect(0, 0, 512, 512);
        ctx3.translate(256, 256);
        const rg = ctx3.createRadialGradient(0, 0, 4, 0, 0, 238);
        rg.addColorStop(0, "rgba(0,0,255,0.95)");
        rg.addColorStop(0.32, "rgba(0,0,255,0.60)");
        rg.addColorStop(0.72, "rgba(0,0,255,0.18)");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx3.fillStyle = rg;
        ctx3.beginPath(); ctx3.arc(0, 0, 238, 0, Math.PI * 2); ctx3.fill();
        const rngC = this._mulberry32(7331);
        const drawThinCrack = (x0, y0, ang, totalLen, rootW, steps, strokeStyle, depth) => {
          let cx = x0, cy = y0, ca = ang;
          const stepLen = totalLen / steps;
          ctx3.lineCap = "round";
          for (let st = 0; st < steps; st++) {
            const t = st / steps;
            const w = Math.max(0.45, rootW * Math.pow(1 - t, 1.35));
            ca += (rngC() - 0.5) * (0.42 + t * 0.25);
            const seg = stepLen * (0.75 + rngC() * 0.55);
            const nx = cx + Math.cos(ca) * seg, ny = cy + Math.sin(ca) * seg;
            if (nx * nx + ny * ny > 60516) break;
            ctx3.strokeStyle = strokeStyle; ctx3.lineWidth = w;
            ctx3.beginPath(); ctx3.moveTo(cx, cy); ctx3.lineTo(nx, ny); ctx3.stroke();
            if (depth > 0 && st > 0 && st < steps - 1 && rngC() < (depth === 2 ? 0.55 : 0.42)) {
              const forkSign = rngC() < 0.5 ? 1 : -1;
              drawThinCrack(nx, ny, ca + forkSign * (0.38 + rngC() * 0.52), totalLen * (0.42 + rngC() * 0.25), w * 0.72, Math.max(3, steps - 2), depth === 2 ? "rgba(255,140,0,0.92)" : "rgba(0,255,0,0.88)", depth - 1);
            }
            cx = nx; cy = ny;
          }
        };
        ctx3.globalCompositeOperation = "lighter";
        for (let k = 0; k < 18; k++) {
          const a = k / 18 * Math.PI * 2 + (rngC() - 0.5) * 0.22;
          drawThinCrack(Math.cos(a) * 4, Math.sin(a) * 4, a, 140 + rngC() * 105, 2.5 + rngC() * 0.9, 9, "rgba(255,90,0,0.98)", 2);
        }
        for (let k = 0; k < 26; k++) {
          const a = rngC() * Math.PI * 2, r0 = 14 + rngC() * 55;
          drawThinCrack(Math.cos(a) * r0, Math.sin(a) * r0, a + (rngC() - 0.5) * 0.7, 55 + rngC() * 90, 1.25, 6, "rgba(0,255,0,0.82)", 1);
        }
        ctx3.globalCompositeOperation = "source-over";
        const scorchTex = new three.CanvasTexture(c3);
        scorchTex.generateMipmaps = false; scorchTex.minFilter = three.LinearFilter;
        this._textures.scorch = scorchTex;
      }
      _createGeometries() {
        const buildRiftCore = () => {
          const segs = 28, positions = [0, 0, 0], uvs = [0.5, 0.5], indices = [];
          for (let i = 0; i <= segs; i++) {
            const a = i / segs * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
            const pinch = Math.pow(Math.abs(ca), 0.68) * Math.sign(ca);
            const jag = 1 + 0.1 * Math.sin(a * 7 + 0.5) + 0.065 * Math.cos(a * 13 - 0.3);
            const px = pinch * 1.85 * jag, py = sa * 0.64 * (1 + 0.22 * Math.sin(a * 3 + 0.4)) * (1 - 0.35 * Math.abs(ca));
            positions.push(px, py, 0); uvs.push(0.5 + px / 4.1, 0.5 + py / 1.65);
          }
          for (let i = 1; i <= segs; i++) indices.push(0, i, i + 1);
          const g = new three.BufferGeometry();
          g.setAttribute("position", new three.Float32BufferAttribute(positions, 3));
          g.setAttribute("uv", new three.Float32BufferAttribute(uvs, 2));
          g.setIndex(indices); g.computeVertexNormals(); return g;
        };
        const buildHollowRiftBorder = () => {
          const segs = 30, positions = [], uvs = [], indices = [];
          for (let i = 0; i <= segs; i++) {
            const a = i / segs * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
            const pinch = Math.pow(Math.abs(ca), 0.68) * Math.sign(ca);
            const jagIn = 1 + 0.08 * Math.sin(a * 7 + 0.5);
            const jagOut = 1 + 0.2 * Math.sin(a * 7 + 0.5) + 0.13 * Math.cos(a * 13 - 0.3);
            const yMod = (1 + 0.22 * Math.sin(a * 3 + 0.4)) * (1 - 0.35 * Math.abs(ca));
            positions.push(pinch * 1.66 * jagIn, sa * 0.57 * yMod, 0, pinch * 2.26 * jagOut, sa * 0.8 * yMod, 0);
            uvs.push(i / segs, 0, i / segs, 1);
          }
          for (let i = 0; i < segs; i++) { const k = i * 2; indices.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
          const g = new three.BufferGeometry();
          g.setAttribute("position", new three.Float32BufferAttribute(positions, 3));
          g.setAttribute("uv", new three.Float32BufferAttribute(uvs, 2));
          g.setIndex(indices); g.computeVertexNormals(); return g;
        };
        this._geometries.portalCore = buildRiftCore();
        this._geometries.portalBorder = buildHollowRiftBorder();
        this._geometries.portalSlit = new three.PlaneGeometry(5, 0.4, 1, 1);
        this._geometries.portalRing = new three.RingGeometry(1.04, 1.18, 24);
        const shaftPts = [
          new three.Vector2(0.001, 1.2), new three.Vector2(0.085, 0.45), new three.Vector2(0.095, -0.35),
          new three.Vector2(0.075, -1.35), new three.Vector2(0.035, -2.05), new three.Vector2(0.001, -2.25)
        ];
        const lanceGeo = new three.LatheGeometry(shaftPts, 8);
        lanceGeo.rotateX(Math.PI / 2); lanceGeo.computeVertexNormals();
        this._geometries.meteorCore = lanceGeo;

        const buildSolid3DArrowhead = () => {
          const pos = [], uvs = [], idx = [], segs = 8;
          pos.push(0, 0, 1.72); uvs.push(0, 1);
          for (let i = 0; i < segs; i++) {
            const a = i / segs * Math.PI * 2, isRidge = i % 2 === 0, r = isRidge ? 0.25 : 0.13;
            pos.push(Math.cos(a) * r, Math.sin(a) * r, isRidge ? 0.66 : 0.74);
            uvs.push(isRidge ? 0.72 : 0.35, 0.68);
          }
          for (let i = 0; i < segs; i++) {
            const a = i / segs * Math.PI * 2, isRidge = i % 2 === 0, r = isRidge ? 0.56 : 0.15;
            pos.push(Math.cos(a) * r, Math.sin(a) * r, isRidge ? -0.68 : -0.14);
            uvs.push(isRidge ? 1 : 0.32, isRidge ? 0.02 : 0.28);
          }
          pos.push(0, 0, -0.04); uvs.push(0, 0.32);
          for (let i = 0; i < segs; i++) {
            const next = (i + 1) % segs, r1a = 1 + i, r1b = 1 + next, r2a = 9 + i, r2b = 9 + next;
            idx.push(0, r1a, r1b, r1a, r2a, r1b, r1b, r2a, r2b, r2a, 17, r2b);
          }
          const g = new three.BufferGeometry();
          g.setAttribute("position", new three.Float32BufferAttribute(pos, 3));
          g.setAttribute("uv", new three.Float32BufferAttribute(uvs, 2));
          g.setIndex(idx); g.computeVertexNormals(); return g;
        };
        this._geometries.meteorSheath = buildSolid3DArrowhead();

        const buildCrossRibbon = () => {
          const g = new three.BufferGeometry();
          const pos = [-0.38,0,0, 0.38,0,0, -0.14,0,-1, 0.14,0,-1, 0,-0.38,0, 0,0.38,0, 0,-0.14,-1, 0,0.14,-1];
          const uvs = [0,1, 1,1, 0,0, 1,0, 0,1, 1,1, 0,0, 1,0];
          const idx = [0,2,1, 1,2,3, 4,6,5, 5,6,7];
          g.setAttribute("position", new three.Float32BufferAttribute(pos, 3));
          g.setAttribute("uv", new three.Float32BufferAttribute(uvs, 2));
          g.setIndex(idx); g.computeVertexNormals(); return g;
        };
        this._geometries.meteorTrail = buildCrossRibbon();
        this._geometries.cloudSphere = new three.SphereGeometry(1, 14, 10);
        this._geometries.smokeSphere = new three.SphereGeometry(1, 10, 8);
        const spikePts = [
          new three.Vector2(0.001, 0), new three.Vector2(0.28, 0.04), new three.Vector2(0.21, 0.18),
          new three.Vector2(0.13, 0.42), new three.Vector2(0.065, 0.72), new three.Vector2(0.001, 1)
        ];
        const spikeGeo = new three.LatheGeometry(spikePts, 7);
        spikeGeo.computeVertexNormals();
        this._geometries.burstSpike = spikeGeo;
        const rockGeo = new three.SphereGeometry(0.24, 5, 4);
        const rPos = rockGeo.attributes.position;
        for (let i = 0; i < rPos.count; i++) {
          const vx = rPos.getX(i), vy = rPos.getY(i), vz = rPos.getZ(i);
          const len = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
          const fac = 0.72 + 0.42 * Math.abs(Math.sin(vx / len * 3.7 + vy / len * 5.1 + vz / len * 4.3));
          rPos.setXYZ(i, vx * fac * 1.28, vy * fac * 0.72, vz * fac);
        }
        rockGeo.computeVertexNormals();
        this._geometries.rock = rockGeo;
        const sparkGeo = new three.ConeGeometry(0.055, 1, 4, 1);
        sparkGeo.rotateX(Math.PI / 2);
        this._geometries.spark = sparkGeo;
        const discGeo = new three.PlaneGeometry(2, 2);
        discGeo.rotateX(-Math.PI / 2);
        this._geometries.disc = discGeo;

        const buildStarFlash = () => {
          const pos = [], uvs = [], idx = []; let o = 0;
          const planes = [[0,0,0], [0,Math.PI/2,0], [Math.PI/2,0,Math.PI/4]];
          const q = new three.Quaternion(), e = new three.Euler(), v = new three.Vector3();
          const quad = [[-1,-1,0,0,0],[1,-1,0,1,0],[-1,1,0,0,1],[1,1,0,1,1]];
          for (const rot of planes) {
            q.setFromEuler(e.set(rot[0], rot[1], rot[2]));
            for (const p of quad) { v.set(p[0], p[1], p[2]).applyQuaternion(q); pos.push(v.x, v.y, v.z); uvs.push(p[3], p[4]); }
            idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); o += 4;
          }
          const g = new three.BufferGeometry();
          g.setAttribute("position", new three.Float32BufferAttribute(pos, 3));
          g.setAttribute("uv", new three.Float32BufferAttribute(uvs, 2));
          g.setIndex(idx); return g;
        };
        this._geometries.impactFlash = buildStarFlash();
        this._geometries.energyArc = new three.RingGeometry(0.93, 1, 24);
        const streakGeo = new three.ConeGeometry(0.036, 1, 4, 1);
        streakGeo.translate(0, 0.5, 0);
        this._geometries.energyStreak = streakGeo;
        const shardGeo = new three.SphereGeometry(0.14, 4, 2);
        shardGeo.scale(0.68, 1.85, 0.68); shardGeo.computeVertexNormals();
        this._geometries.dimShard = shardGeo;
      }
      _buildSchedule() {
        const rng = this._mulberry32(this.params.seed);
        this.targetCenter = new three.Vector3(1.2, 0.05, 1.8);
        this.portalSlots = [
          { pos: new three.Vector3(-3.4, 7.8, -3.6), roll: 0.22, scale: 1.12, ax: 1.12, ay: 1.24, openAt: 0.06, closeAt: 5.62 },
          { pos: new three.Vector3(0.9, 9.2, -4.1),  roll: -0.12, scale: 1.22, ax: 1.16, ay: 1.26, openAt: 0.2,  closeAt: 5.72 },
          { pos: new three.Vector3(-5.6, 6.4, -2.4), roll: 0.28, scale: 0.92, ax: 0.98, ay: 1.18, openAt: 0.35, closeAt: 5.58 },
          { pos: new three.Vector3(3.9, 9.6, -3.1),  roll: -0.22, scale: 0.98, ax: 1.06, ay: 1.2,  openAt: 0.5,  closeAt: 5.82 },
          { pos: new three.Vector3(-1.2, 7.0, -2.4), roll: 0.14, scale: 0.96, ax: 1.02, ay: 1.24, openAt: 0.66, closeAt: 5.7 },
          { pos: new three.Vector3(2.2, 7.5, -2.5),  roll: -0.16, scale: 0.9,  ax: 1.04, ay: 1.22, openAt: 0.82, closeAt: 5.88 },
          { pos: new three.Vector3(-4.2, 9.5, -4.7), roll: 0.24, scale: 1.02, ax: 0.98, ay: 1.22, openAt: 0.98, closeAt: 5.78 },
          { pos: new three.Vector3(-0.3, 10.6, -4.9),roll: -0.08, scale: 1.08, ax: 1.14, ay: 1.22, openAt: 1.1,  closeAt: 5.92 },
          { pos: new three.Vector3(4.6, 7.8, -2.5),  roll: -0.24, scale: 0.86, ax: 0.98, ay: 1.18, openAt: 1.2,  closeAt: 5.96 }
        ];
        const tmpRight = new three.Vector3(), tmpUp = new three.Vector3(), tmpMat = new three.Matrix4(), tmpRollQ = new three.Quaternion(), worldUp = new three.Vector3(0, 1, 0);
        for (let i = 0; i < this.portalSlots.length; i++) {
          const s = this.portalSlots[i];
          s.aimDir = new three.Vector3(this.targetCenter.x + (rng() - 0.5) * 1.4, this.targetCenter.y, this.targetCenter.z + (rng() - 0.5) * 1).sub(s.pos).normalize();
          tmpRight.crossVectors(worldUp, s.aimDir).normalize();
          tmpUp.crossVectors(s.aimDir, tmpRight).normalize();
          tmpMat.makeBasis(tmpRight, tmpUp, s.aimDir);
          s.quat = new three.Quaternion().setFromRotationMatrix(tmpMat);
          tmpRollQ.setFromAxisAngle(s.aimDir, s.roll);
          s.quat.premultiply(tmpRollQ);
          s.backOffset = s.pos.clone().addScaledVector(s.aimDir, -0.04);
          s.frontSlitPos = s.pos.clone().addScaledVector(s.aimDir, 0.06);
          s.frontRingPos = s.pos.clone().addScaledVector(s.aimDir, 0.22);
        }
        this.maxMeteors = 60;
        this.meteors = [];
        for (let i = 0; i < this.maxMeteors; i++) {
          const portalIdx = i % this.portalSlots.length;
          const launchTime = 1.5 + i / this.maxMeteors * 3.88 + (rng() - 0.5) * 0.06;
          const flightDur = 0.36 + rng() * 0.14;
          const slot = this.portalSlots[portalIdx];
          const start = slot.pos.clone().addScaledVector(slot.aimDir, 0.14);
          const angle = rng() * Math.PI * 2, rad = Math.sqrt(rng()) * 3.7;
          const target = new three.Vector3(this.targetCenter.x + Math.cos(angle) * rad * 1.18, 0.05, this.targetCenter.z + Math.sin(angle) * rad * 0.86);
          const scale = 0.86 + rng() * 0.44;
          this.meteors.push({ id: i, portalIdx, launchTime, flightDur, invFlightDur: 1 / flightDur, impactTime: launchTime + flightDur, start, target, scale });
        }
        this.explosions = [];
        const upVec = new three.Vector3(0, 1, 0);
        for (let i = 0; i < this.maxMeteors; i++) {
          const m = this.meteors[i], isMajor = i % 3 === 0;
          const puffSeeds = [], puffCount = isMajor ? 4 : 2;
          for (let p = 0; p < puffCount; p++) {
            const pa = p / puffCount * Math.PI * 2 + rng() * 0.9, pr = p === 0 ? 0.08 : 0.62 + rng() * 0.88;
            puffSeeds.push({ ox: Math.cos(pa) * pr, oy: p === 0 ? 0.78 : 0.3 + rng() * 1.05, oz: Math.sin(pa) * pr, r: p === 0 ? (isMajor ? 1.42 + rng() * 0.28 : 1.02 + rng() * 0.22) : 0.56 + rng() * 0.54, delay: p * 0.022, rotY: rng() * Math.PI * 2 });
          }
          const spikeSeeds = [], spikeCount = isMajor ? 9 : 4;
          for (let s = 0; s < spikeCount; s++) {
            const az = s / spikeCount * Math.PI * 2 + (rng() - 0.5) * 0.38, isHero = isMajor && s < 3, el = isHero ? 0.14 + rng() * 0.42 : 0.48 + rng() * 0.85;
            const dir = new three.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).normalize();
            spikeSeeds.push({ dir, quat: new three.Quaternion().setFromUnitVectors(upVec, dir), len: (isHero ? 4.2 : isMajor ? 2.5 : 1.75) + rng() * (isHero ? 1.8 : 1.3), width: (isHero ? 0.95 : 0.68) + rng() * 0.45, tint: rng() });
          }
          const arcSeeds = [], arcCount = isMajor ? 2 : 0;
          for (let a = 0; a < arcCount; a++) {
            arcSeeds.push({ quat: new three.Quaternion().setFromEuler(new three.Euler(Math.PI * 0.5 + (rng() - 0.5) * 0.44, rng() * Math.PI * 2, (rng() - 0.5) * 0.4)), maxR: (a === 0 ? 2.15 : 1.72) + rng() * 0.52, yOff: 1.05 + a * 0.48 + rng() * 0.28, dirSign: a % 2 === 0 ? 1 : -1, phase: rng() * 6.28 });
          }
          const streakSeeds = [], streakCount = isMajor ? 7 : 3;
          for (let k = 0; k < streakCount; k++) {
            const az = k / streakCount * Math.PI * 2 + (rng() - 0.5) * 0.45, el = 0.12 + rng() * 1.08;
            const dir = new three.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).normalize();
            streakSeeds.push({ dir, quat: new three.Quaternion().setFromUnitVectors(upVec, dir), len: (isMajor ? 2.8 : 1.8) + rng() * 2.2, spd: 4.5 + rng() * 4.2, tint: rng() });
          }
          const rockSeeds = [], rockCount = isMajor ? 4 : 2;
          for (let r = 0; r < rockCount; r++) {
            const az = rng() * Math.PI * 2, spd = 3.8 + rng() * 6.2;
            rockSeeds.push({ vx: Math.cos(az) * spd, vy: 5.8 + rng() * 6.8, vz: Math.sin(az) * spd, rx: (rng() - 0.5) * 13, ry: (rng() - 0.5) * 13, scale: r === 0 && isMajor ? 1.15 + rng() * 0.35 : 0.42 + rng() * 0.55 });
          }
          const shardSeeds = [], shardCount = isMajor ? 3 : 1;
          for (let d = 0; d < shardCount; d++) {
            const az = rng() * Math.PI * 2, spd = 3.2 + rng() * 5.2;
            shardSeeds.push({ vx: Math.cos(az) * spd, vy: 5.2 + rng() * 6.2, vz: Math.sin(az) * spd, rx: (rng() - 0.5) * 14, ry: (rng() - 0.5) * 14, scale: (isMajor ? 0.95 : 0.68) + rng() * 0.85, tint: rng() });
          }
          const crackSparks = [], csCount = isMajor ? 5 : 2;
          for (let cs = 0; cs < csCount; cs++) {
            const ca = rng() * Math.PI * 2, cr = 0.25 + rng() * 1.9;
            crackSparks.push({ ox: Math.cos(ca) * cr, oz: Math.sin(ca) * cr, spdY: 1.2 + rng() * 2.2, driftX: (rng() - 0.5) * 0.6, driftZ: (rng() - 0.5) * 0.6, scale: 0.45 + rng() * 0.55, delay: 0.05 + rng() * 0.35, tint: rng() });
          }
          this.explosions.push({ meteorIdx: i, pos: m.target.clone(), time: m.impactTime, scale: m.scale * (isMajor ? 1.22 : 0.84), crackRot: rng() * Math.PI * 2, isMajor, puffs: puffSeeds, spikes: spikeSeeds, arcs: arcSeeds, streaks: streakSeeds, rocks: rockSeeds, shards: shardSeeds, crackSparks });
        }
        this.suctionMotes = [];
        for (let i = 0; i < 84; i++) this.suctionMotes.push({ portalIdx: i % this.portalSlots.length, ang: rng() * Math.PI * 2, dist: 1.8 + rng() * 2.7, elev: (rng() - 0.5) * 1.5, phase: rng(), speed: 0.82 + rng() * 0.75, size: 0.62 + rng() * 0.58 });
        this.impactOrder = this.meteors.slice().sort((a, b) => a.impactTime - b.impactTime);
        this.impactTimes = Object.freeze(this.impactOrder.map((m) => m.impactTime));
        this.trailSparks = [];
        for (let i = 0; i < 140; i++) this.trailSparks.push({ meteorIdx: i % this.maxMeteors, lag: 0.03 + rng() * 0.25, spreadX: (rng() - 0.5) * 0.62, spreadY: (rng() - 0.5) * 0.62, spreadZ: (rng() - 0.5) * 0.62, scale: 0.5 + rng() * 0.6 });
      }
      _buildAllLayers() {
        this._uniforms = {
          uTime: { value: 0 },
          uPortalCol: { value: new three.Color(this.params.portalColor) },
          uPortalAccent: { value: new three.Color(this.params.portalAccent) },
          uMeteorCol: { value: new three.Color(this.params.meteorColor) },
          uExplosionCol: { value: new three.Color(this.params.explosionColor) },
          uDissolveTex: { value: this._textures.dissolve },
          uStarTex: { value: this._textures.stars },
          uDissolveGlow: { value: this.params.dissolveGlow }
        };
        const maxPortals = this.portalSlots.length;
        const pCoreGeo = this._geometries.portalCore.clone();
        const pCoreAttr = new three.InstancedBufferAttribute(new Float32Array(maxPortals * 3), 3);
        pCoreAttr.setUsage(three.DynamicDrawUsage);
        pCoreGeo.setAttribute("aPortalState", pCoreAttr);
        this._geometries.portalCoreInst = pCoreGeo;
        const portalCoreMat = new three.ShaderMaterial({
          transparent: true, depthWrite: true, side: three.DoubleSide,
          uniforms: { uTime: this._uniforms.uTime, uDissolveGlow: this._uniforms.uDissolveGlow, uPortalCol: this._uniforms.uPortalCol, uPortalAccent: this._uniforms.uPortalAccent, uDissolveTex: this._uniforms.uDissolveTex, uStarTex: this._uniforms.uStarTex },
          vertexShader: `attribute vec3 aPortalState; varying vec2 vUv; varying vec3 vState; void main(){ vUv=uv; vState=aPortalState; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0); }`,
          fragmentShader: `
            uniform float uTime; uniform float uDissolveGlow; uniform vec3 uPortalCol; uniform vec3 uPortalAccent; uniform sampler2D uDissolveTex; uniform sampler2D uStarTex;
            varying vec2 vUv; varying vec3 vState;
            void main(){
              float uDissolve=vState.x, uOpenProgress=vState.y, uSeed=vState.z;
              if(uOpenProgress<0.01) discard;
              vec2 centered=(vUv-0.5)*2.0; float r=length(centered); float ang=atan(centered.y,centered.x);
              float spin=uTime*2.4+uSeed*6.283; float spiralCoord=ang*3.0+r*5.2-spin;
              vec3 nTex=texture2D(uDissolveTex, vUv*1.45+vec2(uTime*0.06+uSeed,-uTime*0.04)).rgb;
              float dissolveMap=mix(nTex.r,nTex.g,0.45)*0.78+(1.0-nTex.b)*0.22;
              if(dissolveMap<uDissolve) discard;
              float edgeBand=smoothstep(uDissolve+0.18,uDissolve+0.01,dissolveMap)*smoothstep(0.0,0.05,uDissolve);
              float armWave=sin(spiralCoord+nTex.r*3.2)*0.5+0.5;
              float armBand1=smoothstep(0.32,0.48,armWave*(1.0-r*0.25));
              float armBand2=smoothstep(0.62,0.76,armWave*nTex.g+(1.0-r)*0.28);
              vec3 nebula=mix(mix(vec3(0.03,0.02,0.14),uPortalCol*0.92,smoothstep(0.12,0.78,nTex.r*0.7+armBand1*0.55)),uPortalAccent*0.95,armBand2*0.85);
              float ripple=smoothstep(0.72,0.96,sin(r*16.0-uTime*8.5+uSeed*9.0)*0.5+0.5)*smoothstep(0.88,0.12,r)*smoothstep(0.05,0.22,r);
              float corePulse=0.86+0.14*sin(uTime*9.0+uSeed*14.0);
              vec2 starP=vec2(centered.x*2.15,centered.y); float starR=length(starP);
              float ca=cos(-uTime*1.55+uSeed*5.0), sa=sin(-uTime*1.55+uSeed*5.0);
              vec2 rotC=mat2(ca,-sa,sa,ca)*starP;
              float coreCross=max(smoothstep(0.085,0.0,abs(rotC.x))*smoothstep(0.76*corePulse,0.0,abs(rotC.y)), smoothstep(0.085,0.0,abs(rotC.y))*smoothstep(0.76*corePulse,0.0,abs(rotC.x)));
              float coreOrb=smoothstep(0.40*corePulse,0.08,starR);
              float cs=cos(uTime*0.22), ss=sin(uTime*0.22);
              vec3 stars=texture2D(uStarTex,(mat2(cs,-ss,ss,cs)*centered)*vec2(0.70,0.42)+vec2(0.5+uSeed*1.7,0.5+uSeed)).rgb;
              float innerRim=smoothstep(0.74,0.92,r)*smoothstep(1.01,0.89,r);
              vec3 cyanHot=vec3(0.76,0.96,1.0);
              vec3 col=nebula + mix(uPortalCol*1.15,cyanHot,0.65)*ripple*0.55 + vec3(0.95,0.99,1.0)*(stars.b*1.35+stars.g*0.78) + mix(uPortalAccent*1.25,cyanHot,0.72)*(coreOrb*0.95+coreCross*1.15) + mix(vec3(0.38,0.86,1.0),uPortalAccent*1.25,0.55)*innerRim*0.98;
              col+=mix(vec3(0.42,0.96,1.0),uPortalAccent*1.45,0.52)*edgeBand*uDissolveGlow*1.45;
              float alpha=max(smoothstep(1.02,0.86,r)*uOpenProgress, edgeBand*0.95);
              if(alpha<0.02) discard;
              gl_FragColor=vec4(col,alpha);
            }`
        });
        this._materials.portalCore = portalCoreMat;
        this.portalCoreInst = new three.InstancedMesh(pCoreGeo, portalCoreMat, maxPortals);
        this.portalCoreInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this.portalCoreInst.frustumCulled = false; this.portalCoreInst.renderOrder = 3;
        this.root.add(this.portalCoreInst);

        const pBorderGeo = this._geometries.portalBorder.clone();
        const pBorderAttr = new three.InstancedBufferAttribute(new Float32Array(maxPortals * 3), 3);
        pBorderAttr.setUsage(three.DynamicDrawUsage);
        pBorderGeo.setAttribute("aPortalState", pBorderAttr);
        this._geometries.portalBorderInst = pBorderGeo;
        const portalBorderMat = new three.ShaderMaterial({
          transparent: true, depthWrite: false, side: three.DoubleSide,
          uniforms: { uTime: this._uniforms.uTime, uDissolveGlow: this._uniforms.uDissolveGlow, uPortalCol: this._uniforms.uPortalCol, uPortalAccent: this._uniforms.uPortalAccent, uDissolveTex: this._uniforms.uDissolveTex },
          vertexShader: `attribute vec3 aPortalState; varying vec2 vUv; varying vec3 vState; void main(){ vUv=uv; vState=aPortalState; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0); }`,
          fragmentShader: `
            uniform float uTime; uniform float uDissolveGlow; uniform vec3 uPortalCol; uniform vec3 uPortalAccent; uniform sampler2D uDissolveTex;
            varying vec2 vUv; varying vec3 vState;
            void main(){
              if(vState.y<0.01) discard;
              vec3 n=texture2D(uDissolveTex,vec2(vUv.x*3.0+vState.z,vUv.y*1.2+uTime*0.08)).rgb;
              float dm=mix(n.r,n.g,0.48); if(dm<vState.x) discard;
              float rf=smoothstep(0.0,0.22,vUv.y)*smoothstep(1.0,0.65,vUv.y);
              float eb=smoothstep(vState.x+0.14,vState.x+0.01,dm)*smoothstep(0.0,0.05,vState.x);
              vec3 c=mix(vec3(0.02,0.01,0.07),uPortalAccent*0.72,smoothstep(0.55,0.88,n.g))+mix(uPortalCol,uPortalAccent,0.5)*eb*uDissolveGlow*1.25;
              float a=rf*0.96*vState.y; if(a<0.02) discard; gl_FragColor=vec4(c,a);
            }`
        });
        this._materials.portalBorder = portalBorderMat;
        this.portalBorderInst = new three.InstancedMesh(pBorderGeo, portalBorderMat, maxPortals);
        this.portalBorderInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this.portalBorderInst.frustumCulled = false; this.portalBorderInst.renderOrder = 2;
        this.root.add(this.portalBorderInst);

        const pSlitGeo = this._geometries.portalSlit.clone();
        const pSlitAttr = new three.InstancedBufferAttribute(new Float32Array(maxPortals), 1);
        pSlitAttr.setUsage(three.DynamicDrawUsage); pSlitGeo.setAttribute("aAlpha", pSlitAttr);
        this._geometries.portalSlitInst = pSlitGeo;
        const slitMat = new three.ShaderMaterial({
          transparent: true, depthWrite: false, side: three.DoubleSide, blending: three.AdditiveBlending,
          uniforms: { uColor: this._uniforms.uPortalAccent },
          vertexShader: `attribute float aAlpha; varying vec2 vUv; varying float vAlpha; void main(){ vUv=uv; vAlpha=aAlpha; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0); }`,
          fragmentShader: `uniform vec3 uColor; varying vec2 vUv; varying float vAlpha; void main(){ vec2 c=(vUv-0.5)*2.0; float b=exp(-abs(c.y)*5.5)*smoothstep(1.0,0.10,abs(c.x)); gl_FragColor=vec4(mix(uColor,vec3(0.95,0.98,1.0),smoothstep(0.4,0.95,b))*1.30, b*vAlpha); }`
        });
        this._materials.portalSlit = slitMat;
        this.portalSlitInst = new three.InstancedMesh(pSlitGeo, slitMat, maxPortals);
        this.portalSlitInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this.portalSlitInst.frustumCulled = false; this.portalSlitInst.renderOrder = 4;
        this.root.add(this.portalSlitInst);

        const pRingGeo = this._geometries.portalRing.clone();
        const pRingAttr = new three.InstancedBufferAttribute(new Float32Array(maxPortals * 2), 2);
        pRingAttr.setUsage(three.DynamicDrawUsage); pRingGeo.setAttribute("aRingState", pRingAttr);
        this._geometries.portalRingInst = pRingGeo;
        const ringMat = new three.ShaderMaterial({
          transparent: true, depthWrite: false, side: three.DoubleSide, blending: three.AdditiveBlending,
          uniforms: { uTime: this._uniforms.uTime, uCol1: this._uniforms.uPortalCol, uCol2: this._uniforms.uPortalAccent },
          vertexShader: `attribute vec2 aRingState; varying vec2 vUv; varying vec2 vRingState; void main(){ vUv=uv; vRingState=aRingState; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0); }`,
          fragmentShader: `uniform float uTime; uniform vec3 uCol1; uniform vec3 uCol2; varying vec2 vUv; varying vec2 vRingState; void main(){ vec2 c=(vUv-0.5)*2.0; float ang=atan(c.y,c.x); float ds=sign(vRingState.y); float ph=abs(vRingState.y); float ma=smoothstep(0.18,0.30,sin(ang*4.0+uTime*3.4*ds+ph)); float ft=smoothstep(0.68,0.82,sin(ang*16.0-uTime*4.8*ds+ph*2.0)); float m=max(ma*0.72,ft*0.48); vec3 col=mix(mix(uCol1*1.25,uCol2*1.30,smoothstep(-0.3,0.3,sin(ang*2.0-uTime*2.2*ds+ph))),vec3(0.82,0.97,1.0),ft*0.65); gl_FragColor=vec4(col,m*0.74*vRingState.x); }`
        });
        this._materials.portalRing = ringMat;
        this.portalRingInst = new three.InstancedMesh(pRingGeo, ringMat, maxPortals);
        this.portalRingInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this.portalRingInst.frustumCulled = false; this.portalRingInst.renderOrder = 3;
        this.root.add(this.portalRingInst);

        const moteMat = new three.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.94, blending: three.AdditiveBlending, depthWrite: false });
        this._materials.mote = moteMat;
        this.moteInst = new three.InstancedMesh(this._geometries.spark, moteMat, this.suctionMotes.length);
        this.moteInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this._initInstanceColor(this.moteInst, this.suctionMotes.length); this.moteInst.frustumCulled = false; this.moteInst.renderOrder = 5;
        this.root.add(this.moteInst);

        const muzzleMat = new three.MeshBasicMaterial({ map: this._textures.shockRing, color: 0xffffff, transparent: true, opacity: 0.92, side: three.DoubleSide, blending: three.AdditiveBlending, depthWrite: false });
        this._materials.muzzle = muzzleMat;
        this.muzzleInst = new three.InstancedMesh(this._geometries.disc, muzzleMat, 20);
        this.muzzleInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this._initInstanceColor(this.muzzleInst, 20); this.muzzleInst.frustumCulled = false; this.muzzleInst.renderOrder = 6;
        this.root.add(this.muzzleInst);

        const maxActiveArrows = 36;
        const makeArrowInst = (baseGeo, mat, order) => {
          const g = baseGeo.clone();
          const ca = new three.InstancedBufferAttribute(new Float32Array(maxActiveArrows * 4), 4); ca.setUsage(three.DynamicDrawUsage); g.setAttribute("aClipPlane", ca);
          const da = new three.InstancedBufferAttribute(new Float32Array(maxActiveArrows), 1); da.setUsage(three.DynamicDrawUsage); g.setAttribute("aDissolve", da);
          const inst = new three.InstancedMesh(g, mat, maxActiveArrows);
          inst.instanceMatrix.setUsage(three.DynamicDrawUsage); inst.frustumCulled = false; inst.renderOrder = order;
          this.root.add(inst);
          return { g, inst };
        };

        const meteorCoreMat = new three.ShaderMaterial({
          side: three.FrontSide,
          uniforms: { uMeteorCol: this._uniforms.uMeteorCol, uPortalAccent: this._uniforms.uPortalAccent, uDissolveTex: this._uniforms.uDissolveTex },
          vertexShader: `attribute vec4 aClipPlane; attribute float aDissolve; varying vec2 vUv; varying float vClipDist; varying float vWorldY; varying float vDissolve; varying float vFresnel; void main(){ vUv=uv; vDissolve=aDissolve; vec4 lp=instanceMatrix*vec4(position,1.0); vClipDist=dot(lp.xyz,aClipPlane.xyz)+aClipPlane.w; vec4 wp=modelMatrix*lp; vWorldY=wp.y; vec4 mv=viewMatrix*wp; vec3 N=normalize(normalMatrix*(mat3(instanceMatrix)*normal)); vFresnel=pow(1.0-clamp(dot(N,normalize(-mv.xyz)),0.0,1.0),1.6); gl_Position=projectionMatrix*mv; }`,
          fragmentShader: `uniform vec3 uMeteorCol; uniform vec3 uPortalAccent; uniform sampler2D uDissolveTex; varying vec2 vUv; varying float vClipDist; varying float vWorldY; varying float vDissolve; varying float vFresnel; void main(){ if(vClipDist<0.0||vWorldY<0.01) discard; float de=0.0; if(vDissolve>0.001){ float dm=texture2D(uDissolveTex,vUv*2.4).r*0.72+(1.0-vUv.y)*0.28; if(dm<vDissolve) discard; de=smoothstep(vDissolve+0.18,vDissolve+0.01,dm)*smoothstep(0.0,0.06,vDissolve); } vec3 col=mix(vec3(1.0,0.98,0.84),uMeteorCol*1.15,vFresnel*0.72); col=mix(col,mix(vec3(0.55,0.96,1.0),uPortalAccent*1.35,0.5),smoothstep(0.26,0.0,vClipDist)*0.85)+mix(vec3(0.60,0.96,1.0),uMeteorCol*1.5,0.5)*de*1.35; gl_FragColor=vec4(col,1.0); }`
        });
        this._materials.meteorCore = meteorCoreMat;
        const mc = makeArrowInst(this._geometries.meteorCore, meteorCoreMat, 8);
        this._geometries.meteorCoreInst = mc.g; this.meteorCoreInst = mc.inst;

        const sheathMat = new three.ShaderMaterial({
          transparent: false, depthWrite: true, side: three.FrontSide,
          uniforms: { uTime: this._uniforms.uTime, uMeteorCol: this._uniforms.uMeteorCol, uPortalAccent: this._uniforms.uPortalAccent, uDissolveTex: this._uniforms.uDissolveTex },
          vertexShader: `attribute vec4 aClipPlane; attribute float aDissolve; varying vec2 vUv; varying float vClipDist; varying float vWorldY; varying float vDissolve; varying float vNdotV; varying float vNdotL; void main(){ vUv=uv; vDissolve=aDissolve; vec4 lp=instanceMatrix*vec4(position,1.0); vClipDist=dot(lp.xyz,aClipPlane.xyz)+aClipPlane.w; vec4 wp=modelMatrix*lp; vWorldY=wp.y; vec4 mv=viewMatrix*wp; vec3 N=normalize(normalMatrix*(mat3(instanceMatrix)*normal)); vec3 WN=normalize(mat3(modelMatrix)*(mat3(instanceMatrix)*normal)); vNdotV=clamp(dot(N,normalize(-mv.xyz)),0.0,1.0); vNdotL=dot(WN,normalize(vec3(-0.35,0.80,0.45)))*0.5+0.5; gl_Position=projectionMatrix*mv; }`,
          fragmentShader: `uniform float uTime; uniform vec3 uMeteorCol; uniform vec3 uPortalAccent; uniform sampler2D uDissolveTex; varying vec2 vUv; varying float vClipDist; varying float vWorldY; varying float vDissolve; varying float vNdotV; varying float vNdotL; void main(){ if(vClipDist<0.0||vWorldY<0.01) discard; float n=texture2D(uDissolveTex,vec2(vUv.x*2.0,vUv.y*2.2-uTime*4.2)).r; float dm=n*0.72+(1.0-vUv.y)*0.28; if(vDissolve>0.001&&dm<vDissolve) discard; float de=smoothstep(vDissolve+0.20,vDissolve+0.01,dm)*smoothstep(0.0,0.06,vDissolve); float f=pow(1.0-vNdotV,1.45); float bm=smoothstep(0.45,0.92,vUv.x+(1.0-vUv.y)*0.25+(n-0.5)*0.18); vec3 col=mix(vec3(1.0,0.90,0.34),uMeteorCol*1.12,smoothstep(0.25,0.65,bm)); col=mix(col,vec3(0.92,0.11,0.08),smoothstep(0.55,0.88,bm)); col=mix(col,vec3(1.0,0.98,0.78),smoothstep(0.52,0.68,vNdotL*0.55+vNdotV*0.45)*smoothstep(0.75,0.15,vUv.x)*0.88); col=mix(col,vec3(0.32,0.02,0.06),smoothstep(0.72,0.90,f)*0.65); col=mix(col,mix(vec3(0.65,0.96,1.0),uPortalAccent*1.35,0.45),smoothstep(0.28,0.0,vClipDist)*0.88)+mix(vec3(0.55,0.96,1.0),uPortalAccent*1.45,0.45)*de*1.45; gl_FragColor=vec4(col,1.0); }`
        });
        this._materials.meteorSheath = sheathMat;
        const ms = makeArrowInst(this._geometries.meteorSheath, sheathMat, 9);
        this._geometries.meteorSheathInst = ms.g; this.meteorSheathInst = ms.inst;

        const trailMat = new three.ShaderMaterial({
          transparent: true, depthWrite: false, side: three.DoubleSide, blending: three.NormalBlending,
          uniforms: { uTime: this._uniforms.uTime, uMeteorCol: this._uniforms.uMeteorCol, uPortalCol: this._uniforms.uPortalCol, uPortalAccent: this._uniforms.uPortalAccent, uDissolveTex: this._uniforms.uDissolveTex },
          vertexShader: `attribute vec4 aClipPlane; attribute float aDissolve; varying vec2 vUv; varying float vClipDist; varying float vWorldY; varying float vDissolve; void main(){ vUv=uv; vDissolve=aDissolve; vec4 lp=instanceMatrix*vec4(position,1.0); vClipDist=dot(lp.xyz,aClipPlane.xyz)+aClipPlane.w; vec4 wp=modelMatrix*lp; vWorldY=wp.y; gl_Position=projectionMatrix*viewMatrix*wp; }`,
          fragmentShader: `uniform float uTime; uniform vec3 uMeteorCol; uniform vec3 uPortalCol; uniform vec3 uPortalAccent; uniform sampler2D uDissolveTex; varying vec2 vUv; varying float vClipDist; varying float vWorldY; varying float vDissolve; void main(){ if(vClipDist<0.0||vWorldY<0.01) discard; float de=0.0; if(vDissolve>0.001){ float dm=texture2D(uDissolveTex,vec2(vUv.x*2.0,vUv.y*3.2-uTime*2.0)).r*0.65+vUv.y*0.35; if(dm<vDissolve) discard; de=smoothstep(vDissolve+0.16,vDissolve+0.01,dm)*smoothstep(0.0,0.05,vDissolve); } float across=1.0-abs(vUv.x-0.5)*2.0; float spine=smoothstep(0.56,0.90,across); float along=smoothstep(0.0,0.18,vUv.y); vec3 outer=mix(mix(uPortalCol*1.15,uPortalAccent*1.28,smoothstep(0.15,0.70,vUv.y)),uMeteorCol*1.22,smoothstep(0.78,0.98,vUv.y)); vec3 col=mix(outer,vec3(0.98,0.99,1.0),spine)+vec3(0.75,0.96,1.0)*de*1.15; float a=smoothstep(0.03,0.34,across)*along*0.96*(1.0-vDissolve*0.45); if(a<0.03) discard; gl_FragColor=vec4(col,a); }`
        });
        this._materials.meteorTrail = trailMat;
        const mt = makeArrowInst(this._geometries.meteorTrail, trailMat, 7);
        this._geometries.meteorTrailInst = mt.g; this.meteorTrailInst = mt.inst;

        const sparkMat = new three.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: three.AdditiveBlending, depthWrite: false });
        this._materials.spark = sparkMat;
        this.sparkInst = new three.InstancedMesh(this._geometries.spark, sparkMat, this.trailSparks.length);
        this.sparkInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this._initInstanceColor(this.sparkInst, this.trailSparks.length); this.sparkInst.frustumCulled = false; this.sparkInst.renderOrder = 10;
        this.root.add(this.sparkInst);

        const scorchMat = new three.ShaderMaterial({
          transparent: true, depthWrite: false, side: three.DoubleSide, blending: three.AdditiveBlending,
          uniforms: { uTime: this._uniforms.uTime, uIntensity: { value: 0 }, uDissolve: { value: 0 }, uScorchTex: { value: this._textures.scorch }, uDissolveTex: this._uniforms.uDissolveTex, uPortalCol: this._uniforms.uPortalCol, uExplosionCol: this._uniforms.uExplosionCol },
          vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
          fragmentShader: `uniform float uTime; uniform float uIntensity; uniform float uDissolve; uniform sampler2D uScorchTex; uniform sampler2D uDissolveTex; uniform vec3 uPortalCol; uniform vec3 uExplosionCol; varying vec2 vUv; void main(){ vec3 sc=texture2D(uScorchTex,vUv).rgb; if(texture2D(uDissolveTex,vUv*2.4).r<uDissolve) discard; float rd=length((vUv-0.5)*2.0); float ep=0.68+0.32*sin(rd*14.0-uTime*7.5); float cm=max(smoothstep(0.14,0.65,sc.r),smoothstep(0.16,0.60,sc.g)*0.72); if(cm<0.02) discard; vec3 col=mix(mix(uPortalCol*1.15,uExplosionCol*1.35,smoothstep(0.16,0.60,sc.g)*0.8+rd*0.4),vec3(0.88,0.98,1.0),smoothstep(0.45,0.92,sc.r)*ep); gl_FragColor=vec4(col*(0.85+0.35*ep), cm*uIntensity*0.88); }`
        });
        this._materials.scorch = scorchMat;
        this.scorchMesh = new three.Mesh(this._geometries.disc, scorchMat);
        this.scorchMesh.position.set(1.2, 0.032, 1.8); this.scorchMesh.scale.set(5.4, 1, 4.4); this.scorchMesh.renderOrder = 2;
        this.root.add(this.scorchMesh);

        const crackGlowGeo = this._geometries.disc.clone();
        const crackGlowAttr = new three.InstancedBufferAttribute(new Float32Array(48), 2); crackGlowAttr.setUsage(three.DynamicDrawUsage);
        crackGlowGeo.setAttribute("aCrackState", crackGlowAttr); this._geometries.crackGlowInst = crackGlowGeo;
        const crackGlowMat = new three.ShaderMaterial({
          transparent: true, depthWrite: false, side: three.DoubleSide,
          uniforms: { uTime: this._uniforms.uTime, uScorchTex: { value: this._textures.scorch }, uDissolveTex: this._uniforms.uDissolveTex, uMeteorCol: this._uniforms.uMeteorCol, uPortalCol: this._uniforms.uPortalCol, uExplosionCol: this._uniforms.uExplosionCol },
          vertexShader: `attribute vec2 aCrackState; varying vec2 vUv; varying vec2 vState; void main(){ vUv=uv; vState=aCrackState; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0); }`,
          fragmentShader: `uniform float uTime; uniform sampler2D uScorchTex; uniform sampler2D uDissolveTex; uniform vec3 uMeteorCol; uniform vec3 uPortalCol; uniform vec3 uExplosionCol; varying vec2 vUv; varying vec2 vState; void main(){ float age=vState.x; if(age>0.44&&texture2D(uDissolveTex,vUv*2.4+vec2(vState.y)).r<smoothstep(0.45,1.0,age)) discard; vec3 sc=texture2D(uScorchTex,vUv).rgb; float cm=max(smoothstep(0.16,0.70,sc.r),smoothstep(0.18,0.65,sc.g)*0.78); float a=max(sc.b*0.48,cm*0.98)*(1.0-smoothstep(0.65,1.0,age)); if(a<0.02) discard; float rd=length((vUv-0.5)*2.0); float h=1.0-smoothstep(0.0,0.28,age); vec3 gc=mix(mix(uPortalCol*1.22,uExplosionCol*1.38,rd*0.8),mix(uMeteorCol*1.35,vec3(1.0,0.96,0.75),0.55),h*(1.0-rd*0.45)); gl_FragColor=vec4(mix(vec3(0.03,0.02,0.09),gc*1.15,smoothstep(0.08,0.45,cm)),a); }`
        });
        this._materials.crackGlow = crackGlowMat;
        this.crackGlowInst = new three.InstancedMesh(crackGlowGeo, crackGlowMat, 24);
        this.crackGlowInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this.crackGlowInst.frustumCulled = false; this.crackGlowInst.renderOrder = 2;
        this.root.add(this.crackGlowInst);

        const crackSparkMat = new three.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.94, blending: three.AdditiveBlending, depthWrite: false });
        this._materials.crackSpark = crackSparkMat;
        this.crackSparkInst = new three.InstancedMesh(this._geometries.spark, crackSparkMat, 72);
        this.crackSparkInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this._initInstanceColor(this.crackSparkInst, 72); this.crackSparkInst.frustumCulled = false; this.crackSparkInst.renderOrder = 11;
        this.root.add(this.crackSparkInst);

        const cloudGeo = this._geometries.cloudSphere.clone();
        const cloudLifeInit = new three.InstancedBufferAttribute(new Float32Array(192), 2); cloudLifeInit.setUsage(three.DynamicDrawUsage);
        cloudGeo.setAttribute("aLife", cloudLifeInit); this._geometries.cloudInstGeo = cloudGeo;
        const cloudMat = new three.ShaderMaterial({
          transparent: false, depthWrite: true, side: three.FrontSide,
          uniforms: { uTime: this._uniforms.uTime, uPortalCol: this._uniforms.uPortalCol, uExplosionCol: this._uniforms.uExplosionCol, uMeteorCol: this._uniforms.uMeteorCol, uDissolveTex: this._uniforms.uDissolveTex },
          vertexShader: `uniform float uTime; attribute vec2 aLife; varying vec3 vNormal; varying vec3 vWorldNormal; varying vec3 vViewDir; varying vec2 vUv; varying vec2 vLife; void main(){ vUv=uv; vLife=aLife; vec3 dir=normalize(position); vec3 s1=sin(dir*3.8+vec3(aLife.y+uTime*2.1,-uTime*1.7,aLife.y)); float disp=(s1.x*s1.y*s1.z*0.30+sin(dot(dir,vec3(7.1,6.5,7.3))+aLife.y)*0.08)*(0.72+0.50*aLife.x); vec4 wp=modelMatrix*instanceMatrix*vec4(position+dir*disp,1.0); vec4 mv=viewMatrix*wp; mat3 iN=mat3(instanceMatrix); vec3 nObj=normalize(dir+vec3(disp*0.55)); vWorldNormal=normalize(mat3(modelMatrix)*(iN*nObj)); vNormal=normalize(normalMatrix*(iN*nObj)); vViewDir=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
          fragmentShader: `uniform vec3 uPortalCol; uniform vec3 uExplosionCol; uniform vec3 uMeteorCol; uniform sampler2D uDissolveTex; varying vec3 vNormal; varying vec3 vWorldNormal; varying vec3 vViewDir; varying vec2 vUv; varying vec2 vLife; void main(){ float age=vLife.x; float er=0.0; if(age>0.44){ float n=texture2D(uDissolveTex,vUv*2.2+vec2(vLife.y*0.37,age*0.35)).r; float ec=smoothstep(0.45,0.98,age); if(n<ec) discard; er=smoothstep(ec+0.11,ec+0.01,n)*smoothstep(0.44,0.54,age); } float nv=clamp(dot(normalize(vNormal),normalize(vViewDir)),0.0,1.0); float fr=pow(1.0-nv,1.50); float ct=(dot(normalize(vWorldNormal),normalize(vec3(-0.42,0.78,0.46)))*0.5+0.5)*0.62+nv*0.38; float oh=(1.0-smoothstep(0.0,0.24,age))*smoothstep(0.28,0.80,nv); vec3 lcw=mix(vec3(0.84,0.96,1.0),mix(uMeteorCol*1.05,vec3(0.96,0.72,0.22),0.42)*1.12,oh*0.82); vec3 eb=mix(uPortalCol,vec3(0.12,0.46,0.98),0.52); vec3 di=mix(vec3(0.08,0.04,0.32),uExplosionCol*0.45,0.38); vec3 hm=mix(uExplosionCol*1.22,vec3(0.94,0.22,1.0),0.48); vec3 col=mix(mix(di,eb,smoothstep(0.36,0.44,ct)),lcw,smoothstep(0.56,0.64,ct)*(1.0-smoothstep(0.42,0.90,age))); col=mix(col,hm,smoothstep(0.46,0.64,fr)*(1.0-age*0.28)); col=mix(col,vec3(0.05,0.02,0.16),smoothstep(0.76,0.89,fr)*0.88); col+=mix(vec3(0.50,0.96,1.0),hm*1.25,0.55)*er*1.15; gl_FragColor=vec4(col*mix(0.98,0.65,smoothstep(0.4,0.95,age)),1.0); }`
        });
        this._materials.cloud = cloudMat;
        this.cloudInst = new three.InstancedMesh(cloudGeo, cloudMat, 96);
        this.cloudInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this.cloudInst.frustumCulled = false; this.cloudInst.renderOrder = 11;
        this.root.add(this.cloudInst);

        const spikeGeo = this._geometries.burstSpike.clone();
        const spikeTintInit = new three.InstancedBufferAttribute(new Float32Array(192), 1); spikeTintInit.setUsage(three.DynamicDrawUsage);
        spikeGeo.setAttribute("aTint", spikeTintInit); this._geometries.spikeInstGeo = spikeGeo;
        const spikeMat = new three.ShaderMaterial({
          transparent: false, depthWrite: true, side: three.FrontSide,
          uniforms: { uPortalCol: this._uniforms.uPortalCol, uExplosionCol: this._uniforms.uExplosionCol },
          vertexShader: `attribute float aTint; varying vec2 vUv; varying float vTint; varying vec3 vNormal; varying vec3 vWorldNormal; varying vec3 vViewDir; void main(){ vUv=uv; vTint=aTint; vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.0); vec4 mv=viewMatrix*wp; mat3 iN=mat3(instanceMatrix); vWorldNormal=normalize(mat3(modelMatrix)*(iN*normal)); vNormal=normalize(normalMatrix*(iN*normal)); vViewDir=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
          fragmentShader: `uniform vec3 uPortalCol; uniform vec3 uExplosionCol; varying vec2 vUv; varying float vTint; varying vec3 vNormal; varying vec3 vWorldNormal; varying vec3 vViewDir; void main(){ float nv=clamp(dot(normalize(vNormal),normalize(vViewDir)),0.0,1.0); float fr=pow(1.0-nv,1.40); float ct=(dot(normalize(vWorldNormal),normalize(vec3(-0.42,0.78,0.46)))*0.5+0.5)*0.52+nv*0.48; vec3 eb=mix(uPortalCol,vec3(0.12,0.46,0.98),0.52); vec3 hm=mix(uExplosionCol*1.22,vec3(0.94,0.22,1.0),0.48); vec3 st=mix(eb,hm*0.88,vTint*0.65*smoothstep(0.25,0.85,vUv.y)); vec3 col=mix(mix(vec3(0.08,0.04,0.34),st,smoothstep(0.28,0.40,ct)),vec3(0.74,0.91,0.98),max(smoothstep(0.50,0.62,ct)*(1.0-smoothstep(0.32,0.85,vUv.y))*0.85,(1.0-smoothstep(0.0,0.34,vUv.y))*0.88)); col=mix(col,hm,smoothstep(0.42,0.64,fr)*0.88); col=mix(col,vec3(0.05,0.02,0.16),smoothstep(0.70,0.86,fr)*0.90); gl_FragColor=vec4(col,1.0); }`
        });
        this._materials.spike = spikeMat;
        this.spikeInst = new three.InstancedMesh(spikeGeo, spikeMat, 192);
        this.spikeInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this.spikeInst.frustumCulled = false; this.spikeInst.renderOrder = 12;
        this.root.add(this.spikeInst);

        const shockMat = new three.MeshBasicMaterial({ map: this._textures.shockRing, color: 0xffffff, transparent: true, opacity: 0.88, side: three.DoubleSide, blending: three.AdditiveBlending, depthWrite: false });
        this._materials.shock = shockMat;
        this.shockInst = new three.InstancedMesh(this._geometries.disc, shockMat, 24);
        this.shockInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this._initInstanceColor(this.shockInst, 24); this.shockInst.frustumCulled = false; this.shockInst.renderOrder = 6;
        this.root.add(this.shockInst);

        const rockMat = new three.ShaderMaterial({
          side: three.FrontSide, uniforms: { uExplosionCol: this._uniforms.uExplosionCol },
          vertexShader: `varying float vLit; varying float vRim; void main(){ vec4 mv=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.0); vec3 N=normalize(normalMatrix*(mat3(instanceMatrix)*normal)); vLit=dot(N,normalize(vec3(0.4,0.8,0.45)))*0.5+0.5; vRim=pow(1.0-clamp(dot(N,normalize(-mv.xyz)),0.0,1.0),2.2); gl_Position=projectionMatrix*mv; }`,
          fragmentShader: `uniform vec3 uExplosionCol; varying float vLit; varying float vRim; void main(){ gl_FragColor=vec4(mix(vec3(0.16,0.13,0.22),vec3(0.68,0.60,0.52),smoothstep(0.42,0.58,vLit))+uExplosionCol*vRim*0.42,1.0); }`
        });
        this._materials.rock = rockMat;
        this.rockInst = new three.InstancedMesh(this._geometries.rock, rockMat, 84);
        this.rockInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this.rockInst.frustumCulled = false; this.rockInst.renderOrder = 13;
        this.root.add(this.rockInst);

        const smokeGeo = this._geometries.smokeSphere.clone();
        const smokeLifeInit = new three.InstancedBufferAttribute(new Float32Array(96), 2); smokeLifeInit.setUsage(three.DynamicDrawUsage);
        smokeGeo.setAttribute("aLife", smokeLifeInit); this._geometries.smokeInstGeo = smokeGeo;
        const smokeMat = new three.ShaderMaterial({
          transparent: true, depthWrite: false, side: three.FrontSide,
          uniforms: { uPortalCol: this._uniforms.uPortalCol, uExplosionCol: this._uniforms.uExplosionCol, uDissolveTex: this._uniforms.uDissolveTex },
          vertexShader: `attribute vec2 aLife; varying float vFresnel; varying vec2 vUv; varying vec2 vLife; void main(){ vUv=uv; vLife=aLife; vec3 dir=normalize(position); vec3 s1=sin(dir*3.5+vec3(aLife.y*4.0,aLife.x*2.8,aLife.y*2.5)); float disp=s1.x*s1.y*s1.z*0.28; vec4 mv=viewMatrix*modelMatrix*instanceMatrix*vec4(position+dir*disp,1.0); vec3 N=normalize(normalMatrix*(mat3(instanceMatrix)*normalize(dir+vec3(disp*0.5)))); vFresnel=pow(1.0-clamp(dot(N,normalize(-mv.xyz)),0.0,1.0),1.8); gl_Position=projectionMatrix*mv; }`,
          fragmentShader: `uniform vec3 uPortalCol; uniform vec3 uExplosionCol; uniform sampler2D uDissolveTex; varying float vFresnel; varying vec2 vUv; varying vec2 vLife; void main(){ float age=vLife.x; float n=texture2D(uDissolveTex,vUv*1.8+vec2(vLife.y,-age*0.45)).r; float cut=smoothstep(0.28,0.98,age); if(n<cut) discard; vec3 col=mix(mix(vec3(0.12,0.10,0.26),uPortalCol*0.48,0.35),uExplosionCol*0.85,vFresnel*0.72); gl_FragColor=vec4(col,smoothstep(cut,cut+0.16,n)*(1.0-age)*0.56); }`
        });
        this._materials.smoke = smokeMat;
        this.smokeInst = new three.InstancedMesh(smokeGeo, smokeMat, 48);
        this.smokeInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this.smokeInst.frustumCulled = false; this.smokeInst.renderOrder = 10;
        this.root.add(this.smokeInst);

        const flashGeo = this._geometries.impactFlash.clone();
        const flashAttr = new three.InstancedBufferAttribute(new Float32Array(18), 1); flashAttr.setUsage(three.DynamicDrawUsage);
        flashGeo.setAttribute("aAge", flashAttr); this._geometries.flashInstGeo = flashGeo;
        const flashMat = new three.ShaderMaterial({
          transparent: true, depthWrite: false, side: three.DoubleSide, blending: three.AdditiveBlending,
          uniforms: { uMeteorCol: this._uniforms.uMeteorCol, uPortalAccent: this._uniforms.uPortalAccent, uBlastGlow: { value: 1 } },
          vertexShader: `attribute float aAge; varying vec2 vUv; varying float vAge; void main(){ vUv=uv; vAge=aAge; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0); }`,
          fragmentShader: `uniform vec3 uMeteorCol; uniform vec3 uPortalAccent; uniform float uBlastGlow; varying vec2 vUv; varying float vAge; void main(){ vec2 c=(vUv-0.5)*2.0; float r=length(c); float cr=max(smoothstep(0.075,0.0,abs(c.x))*smoothstep(1.0,0.0,abs(c.y)), smoothstep(0.075,0.0,abs(c.y))*smoothstep(1.0,0.0,abs(c.x))); float m=max(cr*0.92,smoothstep(0.28,0.0,r)*0.85); float a=m*(1.0-vAge)*0.84; if(a<0.02) discard; gl_FragColor=vec4(mix(mix(uMeteorCol,uPortalAccent,vAge),vec3(0.92,0.97,1.0),smoothstep(0.38,0.92,m))*1.12,a); }`
        });
        this._materials.impactFlash = flashMat;
        this.impactFlashInst = new three.InstancedMesh(flashGeo, flashMat, 18);
        this.impactFlashInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this.impactFlashInst.frustumCulled = false; this.impactFlashInst.renderOrder = 14;
        this.root.add(this.impactFlashInst);

        const arcGeo = this._geometries.energyArc.clone();
        const arcAttr = new three.InstancedBufferAttribute(new Float32Array(96), 3); arcAttr.setUsage(three.DynamicDrawUsage);
        arcGeo.setAttribute("aArcState", arcAttr); this._geometries.arcInstGeo = arcGeo;
        const arcMat = new three.ShaderMaterial({
          transparent: true, depthWrite: false, side: three.DoubleSide, blending: three.AdditiveBlending,
          uniforms: { uPortalCol: this._uniforms.uPortalCol, uExplosionCol: this._uniforms.uExplosionCol },
          vertexShader: `attribute vec3 aArcState; varying vec2 vUv; varying vec3 vArc; void main(){ vUv=uv; vArc=aArcState; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0); }`,
          fragmentShader: `uniform vec3 uPortalCol; uniform vec3 uExplosionCol; varying vec2 vUv; varying vec3 vArc; void main(){ vec2 c=(vUv-0.5)*2.0; float rn=clamp((length(c)-0.93)/0.07,0.0,1.0); float ang=atan(c.y,c.x)+vArc.x*6.4*sign(vArc.y)+abs(vArc.y); float tr=mix(0.38,0.94,vArc.x); float ae=smoothstep(tr,tr+0.22,max(sin(ang*2.0)*0.5+0.5,(sin(ang*3.0+1.7)*0.5+0.5)*0.82)); float m=smoothstep(0.10,0.55,(1.0-abs(rn-0.5)*2.0)*ae); if(m<0.04) discard; vec3 col=mix(uPortalCol*1.05,uExplosionCol*1.15,sin(ang)*0.5+0.5); gl_FragColor=vec4(col*1.08,m*(1.0-smoothstep(0.55,1.0,vArc.x))*0.85); }`
        });
        this._materials.energyArc = arcMat;
        this.energyArcInst = new three.InstancedMesh(arcGeo, arcMat, 32);
        this.energyArcInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this.energyArcInst.frustumCulled = false; this.energyArcInst.renderOrder = 13;
        this.root.add(this.energyArcInst);

        const streakMat = new three.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92, blending: three.AdditiveBlending, depthWrite: false });
        this._materials.energyStreak = streakMat;
        this.streakInst = new three.InstancedMesh(this._geometries.energyStreak, streakMat, 120);
        this.streakInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this._initInstanceColor(this.streakInst, 120); this.streakInst.frustumCulled = false; this.streakInst.renderOrder = 13;
        this.root.add(this.streakInst);

        const shardGeo = this._geometries.dimShard.clone();
        const shardTintAttr = new three.InstancedBufferAttribute(new Float32Array(56), 1); shardTintAttr.setUsage(three.DynamicDrawUsage);
        shardGeo.setAttribute("aTint", shardTintAttr); this._geometries.shardInstGeo = shardGeo;
        const shardMat = new three.ShaderMaterial({
          side: three.FrontSide, uniforms: { uPortalCol: this._uniforms.uPortalCol, uExplosionCol: this._uniforms.uExplosionCol },
          vertexShader: `attribute float aTint; varying float vTint; varying float vFacet; void main(){ vTint=aTint; vec4 mv=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.0); vec3 N=normalize(normalMatrix*(mat3(instanceMatrix)*normal)); vFacet=clamp(dot(N,normalize(-mv.xyz)),0.0,1.0); gl_Position=projectionMatrix*mv; }`,
          fragmentShader: `uniform vec3 uPortalCol; uniform vec3 uExplosionCol; varying float vTint; varying float vFacet; void main(){ vec3 base=mix(vec3(0.28,0.85,1.0),uExplosionCol*1.25,vTint); vec3 col=mix(mix(uPortalCol*0.55,base,smoothstep(0.18,0.65,vFacet)),vec3(0.95,0.99,1.0),smoothstep(0.74,0.94,vFacet)); gl_FragColor=vec4(col,1.0); }`
        });
        this._materials.dimShard = shardMat;
        this.shardInst = new three.InstancedMesh(shardGeo, shardMat, 56);
        this.shardInst.instanceMatrix.setUsage(three.DynamicDrawUsage); this.shardInst.frustumCulled = false; this.shardInst.renderOrder = 14;
        this.root.add(this.shardInst);
      }
      setVisualOptions({ quantity, arrowSize, blastSize, blastGlow }) {
        if (quantity === this.quantity && arrowSize === this.arrowSize && blastSize === this.blastSize && blastGlow === this.blastGlow) return false;
        if (quantity !== this.quantity) {
          this.quantity = quantity;
          this.selectedMeteors = quantity === this.maxMeteors ? null : new Uint8Array(this.maxMeteors);
          if (this.selectedMeteors) {
            const order = this.impactOrder;
            const chosen = Array.from({ length: quantity }, (_, i) => order[Math.round(i * (order.length - 1) / (quantity - 1))].id);
            for (const id of chosen) this.selectedMeteors[id] = 1;
          }
          this.impactTimes = Object.freeze(this.impactOrder.filter((m) => !this.selectedMeteors || this.selectedMeteors[m.id]).map((m) => m.impactTime));
        }
        this.arrowSize = arrowSize; this.blastSize = blastSize; this.blastGlow = blastGlow;
        this._materials.impactFlash.uniforms.uBlastGlow.value = blastGlow;
        this._dirty = true; return true;
      }
      setTime(t) {
        const clamped = Math.max(0, Math.min(this.duration, t));
        if (!this._dirty && Math.abs(clamped - this._lastEvalTime) < 1e-6) return;
        this._dirty = false; this._lastEvalTime = clamped; this.time = clamped;
        this._uniforms.uTime.value = this.time;
        const pCount = Math.min(this.portalSlots.length, Math.max(1, Math.round(this.params.portalCount)));
        const activeMeteorsCount = this.maxMeteors, selectedMeteors = this.selectedMeteors;
        const coreStateAttr = this._geometries.portalCoreInst.attributes.aPortalState;
        const borderStateAttr = this._geometries.portalBorderInst.attributes.aPortalState;
        const slitAlphaAttr = this._geometries.portalSlitInst.attributes.aAlpha;
        const ringStateAttr = this._geometries.portalRingInst.attributes.aRingState;
        let activePortals = 0, activeSlits = 0, activeRings = 0;
        for (let i = 0; i < pCount; i++) {
          const s = this.portalSlots[i], openAge = this.time - s.openAt;
          if (openAge < 0) continue;
          const closeAge = this.time - s.closeAt; if (closeAge >= 1.45) continue;
          const openT = this._clamp01(openAge / 0.34), popScale = this._easeOutBack(openT);
          const sx = s.scale * s.ax * (0.25 + 0.75 * popScale), sy = s.scale * s.ay * (0.06 + 0.94 * this._smoothstep(0.08, 1, openT));
          const bp = this.time >= 1.5 && this.time <= 5.5 ? 1 + 0.035 * Math.sin(this.time * 18 + i * 2.1) : 1;
          const closeT = closeAge > 0 ? this._clamp01(closeAge / 1.45) : 0;
          const dissolveVal = closeT > 0 ? Math.pow(closeT, 1.08) * 1.02 : (1 - this._smoothstep(0, 0.25, openT)) * 0.45;
          const sc = 1 - 0.14 * closeT;
          this._v3.set(sx * bp * sc, sy * bp * sc, 1);
          this._m1.compose(s.pos, s.quat, this._v3); this.portalCoreInst.setMatrixAt(activePortals, this._m1);
          coreStateAttr.setXYZ(activePortals, dissolveVal, this._smoothstep(0, 0.18, openT), i * 0.37);
          this._m1.compose(s.backOffset, s.quat, this._v3); this.portalBorderInst.setMatrixAt(activePortals, this._m1);
          borderStateAttr.setXYZ(activePortals, dissolveVal, this._smoothstep(0, 0.22, openT), i * 0.37 + 0.11);
          activePortals++;
          if (openAge < 0.3) {
            const sa = Math.sin(openAge / 0.3 * Math.PI) * 1.15;
            if (sa > 0.01) {
              this._v3.set(s.scale * (0.4 + 0.9 * openT), s.scale * (1.2 - 0.8 * openT), 1);
              this._m1.compose(s.frontSlitPos, s.quat, this._v3); this.portalSlitInst.setMatrixAt(activeSlits, this._m1);
              slitAlphaAttr.setX(activeSlits, sa); activeSlits++;
            }
          }
          const ra = this._smoothstep(0.1, 0.4, openT) * (1 - this._smoothstep(0, 0.72, closeT));
          if (ra > 0.02) {
            this._v3.set(1.62 * sx, 0.58 * sy, 1);
            this._m1.compose(s.frontRingPos, s.quat, this._v3); this.portalRingInst.setMatrixAt(activeRings, this._m1);
            ringStateAttr.setXY(activeRings, ra, (i % 2 === 0 ? 1 : -1) * (1 + i * 0.85)); activeRings++;
          }
        }
        this._commitInst(this.portalCoreInst, activePortals, false); this._commitAttr(coreStateAttr, activePortals, 3);
        this._commitInst(this.portalBorderInst, activePortals, false); this._commitAttr(borderStateAttr, activePortals, 3);
        this._commitInst(this.portalSlitInst, activeSlits, false); this._commitAttr(slitAlphaAttr, activeSlits, 1);
        this._commitInst(this.portalRingInst, activeRings, false); this._commitAttr(ringStateAttr, activeRings, 2);

        let moteCount = 0;
        if (this.time < 1.85) {
          const gf = 1 - this._smoothstep(1.35, 1.85, this.time);
          this._col1.set(this.params.portalColor).lerp(this._colWhite, 0.55);
          this._col2.set(this.params.portalAccent).lerp(this._colWhite, 0.45);
          for (let i = 0; i < this.suctionMotes.length; i++) {
            const mt = this.suctionMotes[i], slot = this.portalSlots[mt.portalIdx % pCount];
            if (this.time < slot.openAt + 0.04) continue;
            const cy = (this.time * mt.speed + mt.phase) % 1, r = mt.dist * (1 - cy), ang = mt.ang + cy * 2.2;
            this._v1.set(slot.pos.x + Math.cos(ang) * r, slot.pos.y + mt.elev * (1 - cy) + Math.sin(ang) * r * 0.4, slot.pos.z + Math.sin(ang) * r * 0.7);
            this._v2.copy(slot.pos).sub(this._v1).normalize();
            this._q1.setFromUnitVectors(this._fwd, this._v2);
            const sc = mt.size * Math.sin(cy * Math.PI) * gf; if (sc <= 0.01) continue;
            this._v3.set(sc * 0.65, sc * 0.65, sc * 1.9);
            this._m1.compose(this._v1, this._q1, this._v3); this.moteInst.setMatrixAt(moteCount, this._m1);
            this.moteInst.setColorAt(moteCount, i % 2 === 0 ? this._col1 : this._col2); moteCount++;
          }
        }
        this._commitInst(this.moteInst, moteCount, true);

        if (this.time < 1.32) {
          [this.muzzleInst, this.meteorCoreInst, this.meteorSheathInst, this.meteorTrailInst, this.sparkInst, this.shockInst, this.cloudInst, this.spikeInst, this.rockInst, this.smokeInst, this.impactFlashInst, this.energyArcInst, this.streakInst, this.shardInst, this.crackGlowInst, this.crackSparkInst].forEach(inst => this._commitInst(inst, 0, false));
          this.scorchMesh.visible = false; return;
        }

        let muzzleCount = 0, meteorCount = 0;
        const coreClipAttr = this._geometries.meteorCoreInst.attributes.aClipPlane, sheathClipAttr = this._geometries.meteorSheathInst.attributes.aClipPlane, trailClipAttr = this._geometries.meteorTrailInst.attributes.aClipPlane;
        const coreDisAttr = this._geometries.meteorCoreInst.attributes.aDissolve, sheathDisAttr = this._geometries.meteorSheathInst.attributes.aDissolve, trailDisAttr = this._geometries.meteorTrailInst.attributes.aDissolve;
        if (this.time >= 1.32 && this.time < 6.35) {
          this._col1.set(this.params.meteorColor).lerp(this._colWhite, 0.5);
          for (let i = 0; i < activeMeteorsCount; i++) {
            if (selectedMeteors && !selectedMeteors[i]) continue;
            const m = this.meteors[i], age = this.time - m.launchTime;
            if (age < -0.14 || age > m.flightDur + 0.24) continue;
            const pSlot = this.portalSlots[m.portalIdx % pCount];
            this._v4.copy(pSlot.pos); this._v2.copy(m.target).sub(this._v4).normalize();
            const burstAge = age + 0.077;
            if (burstAge >= 0 && burstAge < 0.26 && muzzleCount < 20) {
              const mt = burstAge / 0.26, ms = (0.45 + mt * 1.45) * m.scale;
              this._q1.setFromUnitVectors(this._up, pSlot.aimDir); this._v3.set(ms, 1, ms);
              this._m1.compose(this._v4, this._q1, this._v3); this.muzzleInst.setMatrixAt(muzzleCount, this._m1);
              this._col3.copy(this._col1).multiplyScalar((1 - mt) * 0.95); this.muzzleInst.setColorAt(muzzleCount, this._col3); muzzleCount++;
            }
            if (meteorCount < 36) {
              const s = m.scale * this.arrowSize, behindDist = 1.95 * s; let dissolve = 0;
              if (age < 0) {
                const eu = (age + 0.14) / 0.14;
                this._v1.copy(this._v4).addScaledVector(this._v2, -behindDist + (behindDist + 0.15) * (eu * eu * (3 - 2 * eu)));
              } else if (age <= m.flightDur) {
                const u = age * m.invFlightDur, easeU = u * (0.76 + 0.24 * u);
                this._v1.lerpVectors(this._v4, m.target, easeU).addScaledVector(this._v2, 0.15 * (1 - easeU));
              } else {
                dissolve = Math.pow((age - m.flightDur) / 0.24, 0.85) * 1.04;
                this._v1.copy(m.target).addScaledVector(this._v2, 0.22);
              }
              this._q1.setFromUnitVectors(this._fwd, this._v2);
              const planeW = -pSlot.aimDir.dot(pSlot.pos);
              this._v3.set(s * 0.95, s * 0.95, s * 1.05); this._m1.compose(this._v1, this._q1, this._v3);
              this.meteorCoreInst.setMatrixAt(meteorCount, this._m1); coreClipAttr.setXYZW(meteorCount, pSlot.aimDir.x, pSlot.aimDir.y, pSlot.aimDir.z, planeW); coreDisAttr.setX(meteorCount, dissolve);
              this._v3.set(s * 1.08, s * 1.08, s * 1.12); this._m1.compose(this._v1, this._q1, this._v3);
              this.meteorSheathInst.setMatrixAt(meteorCount, this._m1); sheathClipAttr.setXYZW(meteorCount, pSlot.aimDir.x, pSlot.aimDir.y, pSlot.aimDir.z, planeW); sheathDisAttr.setX(meteorCount, dissolve);
              this._v3.set(s * 0.9, s * 0.9, 8.8 * s); this._m1.compose(this._v1, this._q1, this._v3);
              this.meteorTrailInst.setMatrixAt(meteorCount, this._m1); trailClipAttr.setXYZW(meteorCount, pSlot.aimDir.x, pSlot.aimDir.y, pSlot.aimDir.z, planeW); trailDisAttr.setX(meteorCount, dissolve);
              meteorCount++;
            }
          }
        }
        this._commitInst(this.muzzleInst, muzzleCount, true);
        this._commitInst(this.meteorCoreInst, meteorCount, false); this._commitAttr(coreClipAttr, meteorCount, 4); this._commitAttr(coreDisAttr, meteorCount, 1);
        this._commitInst(this.meteorSheathInst, meteorCount, false); this._commitAttr(sheathClipAttr, meteorCount, 4); this._commitAttr(sheathDisAttr, meteorCount, 1);
        this._commitInst(this.meteorTrailInst, meteorCount, false); this._commitAttr(trailClipAttr, meteorCount, 4); this._commitAttr(trailDisAttr, meteorCount, 1);

        let sparkCount = 0;
        if (this.time < 6.2) {
          this._col1.set(this.params.meteorColor).lerp(this._colWhite, 0.45);
          this._col2.set(this.params.portalAccent).lerp(this._colWhite, 0.45);
          for (let i = 0; i < this.trailSparks.length; i++) {
            const sp = this.trailSparks[i]; if (selectedMeteors && !selectedMeteors[sp.meteorIdx]) continue;
            const m = this.meteors[sp.meteorIdx], age = this.time - (m.launchTime + sp.lag);
            if (age < 0 || age > m.flightDur + 0.18) continue;
            const u = this._clamp01(age * m.invFlightDur), pSlot = this.portalSlots[m.portalIdx % pCount];
            this._v4.copy(pSlot.pos).addScaledVector(pSlot.aimDir, 0.14);
            this._v1.lerpVectors(this._v4, m.target, u * (0.76 + 0.24 * u));
            this._v1.x += sp.spreadX * (0.35 + u); this._v1.y += sp.spreadY * (0.35 + u); this._v1.z += sp.spreadZ * (0.35 + u);
            this._v2.copy(m.target).sub(this._v4).normalize(); this._q1.setFromUnitVectors(this._fwd, this._v2);
            const sc = sp.scale * (1 - this._smoothstep(m.flightDur - 0.05, m.flightDur + 0.18, age)); if (sc <= 0.02) continue;
            this._v3.set(sc * 0.65, sc * 0.65, sc * 2.1); this._m1.compose(this._v1, this._q1, this._v3);
            this.sparkInst.setMatrixAt(sparkCount, this._m1); this.sparkInst.setColorAt(sparkCount, i % 3 === 0 ? this._col2 : this._col1); sparkCount++;
          }
        }
        this._commitInst(this.sparkInst, sparkCount, true);

        const scorchRamp = this._smoothstep(1.85, 2.75, this.time), scorchDissolve = this._smoothstep(5.85, 7.35, this.time);
        this._materials.scorch.uniforms.uIntensity.value = scorchRamp * (1 - scorchDissolve * 0.85);
        this._materials.scorch.uniforms.uDissolve.value = scorchDissolve;
        this.scorchMesh.visible = scorchRamp > 0.01 && scorchDissolve < 0.99;

        let cloudCount = 0, spikeCount = 0, shockCount = 0, rockCount = 0, smokeCount = 0, flashCount = 0, arcCount = 0, streakCount = 0, shardCount = 0, crackCount = 0, crackSparkCount = 0;
        const cloudLifeAttr = this._geometries.cloudInstGeo.attributes.aLife, smokeLifeAttr = this._geometries.smokeInstGeo.attributes.aLife, spikeTintAttr = this._geometries.spikeInstGeo.attributes.aTint;
        const flashAgeAttr = this._geometries.flashInstGeo.attributes.aAge, arcStateAttr = this._geometries.arcInstGeo.attributes.aArcState, shardTintAttr = this._geometries.shardInstGeo.attributes.aTint, crackGlowAttr = this._geometries.crackGlowInst.attributes.aCrackState;
        this._col1.set(this.params.portalColor).lerp(this._colSpikeBlueRef, 0.35);
        this._col2.set(this.params.explosionColor).lerp(this._colSpikeMagRef, 0.35);
        const blastSize = this.blastSize;

        for (let i = 0; i < activeMeteorsCount; i++) {
          if (selectedMeteors && !selectedMeteors[i]) continue;
          const ex = this.explosions[i], age = this.time - ex.time;
          if (age < 0 || age > 1.95) continue;
          const blastScale = ex.scale * blastSize;
          if (age < 0.1 && flashCount < 18) {
            const fu = age / 0.1, fScale = (ex.isMajor ? 1.45 : 0.9) * blastScale * (1 - fu * 0.45);
            this._v1.set(ex.pos.x, 0.48 * blastScale, ex.pos.z); this._q1.setFromAxisAngle(this._up, i * 1.7 + fu * 0.9); this._v3.set(fScale, fScale, fScale);
            this._m1.compose(this._v1, this._q1, this._v3); this.impactFlashInst.setMatrixAt(flashCount, this._m1); flashAgeAttr.setX(flashCount, fu); flashCount++;
          }
          if (age < 1.85 && crackCount < 24 && (ex.isMajor || i % 2 === 0)) {
            const cu = age / 1.85, cRad = (ex.isMajor ? 2.55 : 1.55) * blastScale * (0.35 + 0.65 * Math.pow(this._smoothstep(0, 0.08, age), 0.45));
            this._q1.setFromAxisAngle(this._up, ex.crackRot); this._v3.set(cRad, 1, cRad); this._v1.set(ex.pos.x, 0.026 + crackCount % 5 * 0.002, ex.pos.z);
            this._m1.compose(this._v1, this._q1, this._v3); this.crackGlowInst.setMatrixAt(crackCount, this._m1); crackGlowAttr.setXY(crackCount, cu, i * 0.27); crackCount++;
          }
          if (age > 0.05 && age < 1.55 && crackSparkCount < 72) for (let cs = 0; cs < ex.crackSparks.length && crackSparkCount < 72; cs++) {
            const sp = ex.crackSparks[cs], sAge = age - sp.delay; if (sAge <= 0 || sAge > 1.05) continue;
            const sc = sp.scale * blastScale * Math.sin(sAge / 1.05 * Math.PI); if (sc < 0.02) continue;
            this._v1.set(ex.pos.x + sp.ox * blastScale + sp.driftX * sAge * blastSize, 0.08 + sp.spdY * sAge * blastSize, ex.pos.z + sp.oz * blastScale + sp.driftZ * sAge * blastSize);
            this._q1.setFromUnitVectors(this._fwd, this._up); this._v3.set(sc * 0.35, sc * 0.35, sc * 1.45);
            this._m1.compose(this._v1, this._q1, this._v3); this.crackSparkInst.setMatrixAt(crackSparkCount, this._m1);
            this._col3.copy(sp.tint > 0.55 ? this._col2 : this._col1).lerp(this._colWhite, 0.45); this.crackSparkInst.setColorAt(crackSparkCount, this._col3); crackSparkCount++;
          }
          if (age < 0.44 && shockCount < 24) {
            const st = age / 0.44, r = (0.85 + Math.pow(st, 0.48) * 3.65) * blastScale;
            this._v1.set(ex.pos.x, 0.09 + st * 0.05, ex.pos.z); this._q1.setFromAxisAngle(this._up, i * 1.37); this._v3.set(r, 1, r);
            this._m1.compose(this._v1, this._q1, this._v3); this.shockInst.setMatrixAt(shockCount, this._m1);
            this._col3.copy(this._col1).lerp(this._col2, st).multiplyScalar((1 - st) * 0.95 * this.blastGlow); this.shockInst.setColorAt(shockCount, this._col3); shockCount++;
          }
          if (ex.arcs.length > 0 && age > 0.03 && age < 0.62 && arcCount < 32) {
            const au = (age - 0.03) / 0.59, expand = Math.pow(this._smoothstep(0, 0.45, au), 0.55) * (0.72 + 0.38 * au);
            for (let a = 0; a < ex.arcs.length && arcCount < 32; a++) {
              const ar = ex.arcs[a], rad = ar.maxR * blastScale * expand;
              this._v1.set(ex.pos.x, ar.yOff * blastScale + au * 0.45 * blastSize, ex.pos.z); this._v3.set(rad, rad, 1);
              this._m1.compose(this._v1, ar.quat, this._v3); this.energyArcInst.setMatrixAt(arcCount, this._m1); arcStateAttr.setXYZ(arcCount, au, ar.dirSign * (ar.phase + 0.5), a); arcCount++;
            }
          }
          const cloudDur = ex.isMajor ? 0.92 : 0.64;
          if (age < cloudDur && cloudCount < 96) for (let p = 0; p < ex.puffs.length && cloudCount < 96; p++) {
            const pf = ex.puffs[p], pAge = age - pf.delay; if (pAge <= 0 || pAge >= cloudDur) continue;
            const u = pAge / cloudDur, rad = pf.r * blastScale * (0.48 + 0.52 * Math.pow(this._smoothstep(0, 0.16, u), 0.45)) * (0.88 + 0.36 * u);
            this._v1.set(ex.pos.x + pf.ox * blastScale * (0.68 + 0.52 * u), ex.pos.y + pf.oy * blastScale * (0.55 + 0.7 * u), ex.pos.z + pf.oz * blastScale * (0.68 + 0.52 * u));
            this._q1.setFromAxisAngle(this._up, pf.rotY + u * 0.45); this._v3.set(rad, rad * (0.94 + 0.14 * (1 - u)), rad);
            this._m1.compose(this._v1, this._q1, this._v3); this.cloudInst.setMatrixAt(cloudCount, this._m1); cloudLifeAttr.setXY(cloudCount, u, i * 0.19 + p * 0.73); cloudCount++;
          }
          const spikeDur = ex.isMajor ? 0.52 : 0.36;
          if (age < spikeDur && spikeCount < 192) {
            const u = age / spikeDur, shoot = 0.62 + 0.38 * Math.pow(this._smoothstep(0, 0.14, u), 0.4), taper = 1 - this._smoothstep(0.28, 1, u);
            for (let s = 0; s < ex.spikes.length && spikeCount < 192; s++) {
              const sp = ex.spikes[s], len = sp.len * blastScale * shoot * (0.5 + 0.5 * taper), wid = sp.width * blastScale * taper * 1.42;
              if (len < 0.05 || wid < 0.025) continue;
              this._v1.set(ex.pos.x, ex.pos.y + 0.58 * blastScale, ex.pos.z).addScaledVector(sp.dir, (0.1 + Math.pow(u, 1.15) * 0.85) * blastScale);
              this._v3.set(wid, len, wid); this._m1.compose(this._v1, sp.quat, this._v3); this.spikeInst.setMatrixAt(spikeCount, this._m1); spikeTintAttr.setX(spikeCount, sp.tint); spikeCount++;
            }
          }
          const streakDur = ex.isMajor ? 0.42 : 0.3;
          if (age < streakDur && streakCount < 120) {
            const u = age / streakDur, fade = 1 - this._smoothstep(0.3, 1, u);
            for (let k = 0; k < ex.streaks.length && streakCount < 120; k++) {
              const st = ex.streaks[k], wid = (0.85 + 0.45 * fade) * blastScale * fade; if (wid < 0.04) continue;
              this._v1.set(ex.pos.x, ex.pos.y + 0.42 * blastScale, ex.pos.z).addScaledVector(st.dir, (0.45 + Math.pow(u, 0.65) * st.spd * streakDur) * blastScale);
              this._v3.set(wid, st.len * blastScale * (0.55 + 0.45 * fade), wid); this._m1.compose(this._v1, st.quat, this._v3); this.streakInst.setMatrixAt(streakCount, this._m1);
              this._col3.set(this.params.meteorColor).lerp(this._col2, this._clamp01(this._smoothstep(0.38, 0.95, u) * 0.85 + st.tint * 0.22)).multiplyScalar(0.55 + 0.45 * fade);
              this.streakInst.setColorAt(streakCount, this._col3); streakCount++;
            }
          }
          if (age < 1.28 && rockCount < 84) {
            const shrink = 1 - this._smoothstep(0.75, 1, age / 1.28);
            for (let r = 0; r < ex.rocks.length && rockCount < 84; r++) {
              const rk = ex.rocks[r]; let py = 0.22 + rk.vy * age - 7.75 * age * age; if (py < 0.14) py = 0.14 + Math.abs(py - 0.14) * 0.28;
              this._v1.set(ex.pos.x + rk.vx * age * blastSize, py * blastSize, ex.pos.z + rk.vz * age * blastSize);
              this._euler.set(rk.rx * age, rk.ry * age, (rk.rx + rk.ry) * 0.5 * age); this._q1.setFromEuler(this._euler);
              const sc = rk.scale * blastScale * shrink; this._v3.set(sc, sc, sc);
              this._m1.compose(this._v1, this._q1, this._v3); this.rockInst.setMatrixAt(rockCount, this._m1); rockCount++;
            }
          }
          if (age < 1.05 && shardCount < 56) {
            const shrink = 1 - this._smoothstep(0.62, 1, age / 1.05);
            for (let d = 0; d < ex.shards.length && shardCount < 56; d++) {
              const sh = ex.shards[d]; let py = Math.max(0.12, 0.28 + sh.vy * age - 6 * age * age);
              this._v1.set(ex.pos.x + sh.vx * age * blastSize, py * blastSize, ex.pos.z + sh.vz * age * blastSize);
              this._euler.set(sh.rx * age, sh.ry * age, sh.rx * 0.6 * age); this._q1.setFromEuler(this._euler);
              const sc = sh.scale * blastScale * shrink; this._v3.set(sc, sc, sc);
              this._m1.compose(this._v1, this._q1, this._v3); this.shardInst.setMatrixAt(shardCount, this._m1); shardTintAttr.setX(shardCount, sh.tint); shardCount++;
            }
          }
          if (ex.isMajor && age > 0.24 && age < 1.46 && smokeCount < 48) {
            const su = (age - 0.24) / 1.22, rad = (0.82 + su * 1.15) * blastScale;
            this._v1.set(ex.pos.x + Math.sin(i * 2.3) * 0.52 * su * blastSize, 0.74 + su * 2.85 * blastScale, ex.pos.z + Math.cos(i * 1.9) * 0.52 * su * blastSize);
            this._q1.setFromAxisAngle(this._up, i + su); this._v3.set(rad, rad * 0.88, rad);
            this._m1.compose(this._v1, this._q1, this._v3); this.smokeInst.setMatrixAt(smokeCount, this._m1); smokeLifeAttr.setXY(smokeCount, su, i * 0.41); smokeCount++;
          }
        }
        this._commitInst(this.impactFlashInst, flashCount, false); this._commitAttr(flashAgeAttr, flashCount, 1);
        this._commitInst(this.shockInst, shockCount, true);
        this._commitInst(this.energyArcInst, arcCount, false); this._commitAttr(arcStateAttr, arcCount, 3);
        this._commitInst(this.cloudInst, cloudCount, false); this._commitAttr(cloudLifeAttr, cloudCount, 2);
        this._commitInst(this.spikeInst, spikeCount, false); this._commitAttr(spikeTintAttr, spikeCount, 1);
        this._commitInst(this.streakInst, streakCount, true);
        this._commitInst(this.rockInst, rockCount, false);
        this._commitInst(this.shardInst, shardCount, false); this._commitAttr(shardTintAttr, shardCount, 1);
        this._commitInst(this.smokeInst, smokeCount, false); this._commitAttr(smokeLifeAttr, smokeCount, 2);
        this._commitInst(this.crackGlowInst, crackCount, false); this._commitAttr(crackGlowAttr, crackCount, 2);
        this._commitInst(this.crackSparkInst, crackSparkCount, true);
      }
      dispose() {
        for (const layer of this.root.children) if (layer.isInstancedMesh && layer.dispose) layer.dispose();
        if (this.root.parent) this.root.parent.remove(this.root);
        this.root.clear();
        Object.values(this._textures).forEach((t) => t && t.dispose());
        Object.values(this._geometries).forEach((g) => g && g.dispose());
        Object.values(this._materials).forEach((m) => m && m.dispose());
      }
    }

    return function createHyperdimensionalMeteorArrow(options = {}) {
      const duration = HYPERDIMENSIONAL_METEOR_ARROW.duration;
      const group = new three.Group();
      group.name = "hyperdimensional-meteor-arrow";
      const settings = Object.assign({
        size: finiteRange(options.size, 0.25, 120, 1),
        speed: finiteRange(options.speed, 0.25, 3, 1)
      }, normalizeMeteorArrowControls(options));
      let cast = null, elapsed = 0, disposed = false;
      group.scale.setScalar(settings.size);

      function seek(time) {
        if (disposed || !Number.isFinite(time)) return;
        elapsed = three.MathUtils.clamp(time, 0, duration);
        group.visible = elapsed < duration;
        if (elapsed > 0 && elapsed < duration && !cast) {
          cast = new HyperDimensionalMeteorShowerVFX();
          cast.setVisualOptions(settings);
          group.userData.impactTimes = cast.impactTimes;
          group.add(cast.root);
        }
        if (cast) cast.setTime(elapsed);
      }

      return {
        group,
        duration,
        get elapsed() { return elapsed; },
        get finished() { return disposed || elapsed >= duration; },
        seek,
        update(dt) { if (!this.finished && Number.isFinite(dt) && dt > 0) seek(elapsed + dt * settings.speed); },
        dispose() {
          disposed = true;
          group.visible = false;
          if (group.parent) group.parent.remove(group);
          if (cast) cast.dispose();
          cast = null;
        }
      };
    };
  }

  global.createHyperMeteorVFX = function (options) {
    if (typeof THREE === 'undefined') return null;
    if (!global._hyperMeteorFactory) global._hyperMeteorFactory = initHyperMeteor(THREE);
    return global._hyperMeteorFactory(options || {});
  };
})(window);
