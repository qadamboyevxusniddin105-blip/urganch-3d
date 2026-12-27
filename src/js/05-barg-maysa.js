/* ════════════════════════════════════════════════════════════════════
   4b. Barg va maysa
   Daraxtning tanasi (o'zak) instanslarda qoladi. O'yinchiga yaqinlariga barg varaqlari qo'shiladi: ro'yxat
   nishon siljiganda yangilanadi, chetda varaqlar o'zakka singib ketadi. Maysa esa butunlay shaderda ekiladi.
   ════════════════════════════════════════════════════════════════════ */
/* Shovqin: R — katta dog'lar, G — mayda don, B — o'rtacha dog'lar. Yer va devorlardagi takror shu bilan yo'qoladi */
const NOISE = (() => {
  const n = 256, d = new Uint8Array(n * n * 4), r = makeRng(23);
  const grid = c => { const L = Float32Array.from({ length: c * c }, r); return (x, y) => { const u = x * c / n, v = y * c / n, i = u | 0, j = v | 0, a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), I = (i + 1) % c, J = (j + 1) % c * c; return lerp(lerp(L[j * c + i], L[j * c + I], s), lerp(L[J + i], L[J + I], s), t); }; };
  const sum = L => { const G = L.map(grid), w = L.reduce((q, _, i) => q + .55 ** i, 0); return (x, y) => clamp((G.reduce((q, f, i) => q + f(x, y) * .55 ** i, 0) / w - .5) * 1.7 + .5, 0, 1) * 255; };
  const A = sum([5, 10, 20, 40, 80]), B = sum([16, 32, 64, 128]);
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { d[i] = A(x, y); d[i + 1] = r() * 255; d[i + 2] = B(x, y); d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = t.needsUpdate = true; return t;
})();

const foliage = (() => {
  const LEAF = (g, x, y, a, l, w, tone) => {     // bitta barg: tuxum shakl, o'rta tomiri ochroq
    const [r, q, b] = tone; g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = `rgb(${r},${q},${b})`; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(-l * .1, -w, l, 0); g.quadraticCurveTo(-l * .1, w, -l, 0); g.fill();
    g.strokeStyle = `rgba(255,255,220,.22)`; g.lineWidth = Math.max(1, w * .16); g.beginPath(); g.moveTo(-l, 0); g.lineTo(l * .8, 0); g.stroke(); g.restore();
  };
  const shade = (r, k) => { const v = k * (.86 + r() * .28), y = r() * .16; return [255 * Math.min(1, v * (.90 + y)), 255 * Math.min(1, v), 255 * Math.min(1, v * (.80 - y * .8))].map(Math.round); };
  /* O'zakka yopishadigan zich barglar: tubidan yuzasiga qarab ochroq */
  const tile = () => {
    const n = 256, c = canvasOf(n), g = c.getContext('2d'), r = makeRng(61); g.fillStyle = '#8a8f74'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 620; i++) { const k = i / 620, x = r() * n, y = r() * n, a = r() * 6.3, l = 11 + r() * 8, t = shade(r, .68 + k * .40); for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) if (x + ox > -24 && x + ox < n + 24 && y + oy > -24 && y + oy < n + 24) LEAF(g, x + ox, y + oy, a, l, l * .5, t); }
    const t = pixelTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO > 4 ? 4 : 1; return t;
  };
  /* Shoxcha: markazdan taralgan barglar, foni shaffof */
  const sprig = () => {
    const n = 256, c = canvasOf(n), g = c.getContext('2d'), r = makeRng(77);
    for (let i = 0; i < 210; i++) { const k = i / 210, a = r() * 6.283, q = Math.sqrt(r()) * n * (.43 - k * .06), l = 13 + r() * 9; LEAF(g, n / 2 + Math.cos(a) * q, n / 2 + Math.sin(a) * q, a + (r() - .5) * 1.5, l, l * .5, shade(r, .68 + k * .40)); }
    const t = pixelTexture(c, d => { for (let i = 3; i < d.length; i += 4) if (d[i] < 8) { d[i - 3] = 168; d[i - 2] = 184; d[i - 1] = 132; } }); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const core = new THREE.MeshLambertMaterial({ map: tile(), vertexColors: true });
  /* Yaqin nuqtalar normali o'rtachalanadi — qirralar yo'qoladi; tubi soyada, tepasi yorug'; uv takrori */
  const soft = (g, u = 1, v = 1, lo = .58, hi = 1.08) => {
    if (g.index) g = g.toNonIndexed(); g.computeVertexNormals(); const p = g.attributes.position, q = g.attributes.normal, t = g.attributes.uv, m = new Map(), C = new Float32Array(p.count * 3); g.computeBoundingBox(); const y0 = g.boundingBox.min.y, H = g.boundingBox.max.y - y0;
    const key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(e => e.toFixed(3)).join(); for (let i = 0; i < p.count; i++) { const k = key(i), s = m.get(k) ?? m.set(k, [0, 0, 0]).get(k); s[0] += q.getX(i); s[1] += q.getY(i); s[2] += q.getZ(i); }
    for (let i = 0; i < p.count; i++) { const s = m.get(key(i)), l = Math.hypot(...s) || 1, a = lerp(lo, hi, smooth(0, .8, (p.getY(i) - y0) / H)); q.setXYZ(i, s[0] / l, s[1] / l, s[2] / l); C.set([a, a, a * .97], i * 3); if (t) t.setXY(i, t.getX(i) * u, t.getY(i) * v); }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
  };

  /* Bir necha shox-shabba bitta shaklda: [x, y, z, eni, bo'yi] */
  const clump = (k, grow, list) => {
    const out = [[], [], [], []]; list.forEach(([x, y, z, d, e], i) => { const g = soft(new THREE.IcosahedronGeometry(.5 * grow, k), d * 1.1, e * .75, .62, 1.06).applyMatrix4(mat4(x, y, z, d, e, d, 0, i * 1.3)); ['position', 'normal', 'uv', 'color'].forEach((n, j) => { for (const v of g.attributes[n].array) out[j].push(v); }); });
    const g = new THREE.BufferGeometry(); ['position', 'normal', 'uv', 'color'].forEach((n, j) => g.setAttribute(n, new THREE.Float32BufferAttribute(out[j], j === 2 ? 2 : 3))); return g;
  };

  /* Varaqlar: ellipsoid yuzasiga sochilgan to'rtburchaklar. list — [x, y, z, dx, dy, dz], size — varaq o'lchami, asp — tik tomonga nisbat */
  const cards = (list, n, size, asp, seed, cone = 0) => {
    const r = makeRng(seed), P = [], N = [], U = [], C = [], I = [], a = new THREE.Vector3(), b = new THREE.Vector3(), o = new THREE.Vector3(), f = new THREE.Vector3(), v = new THREE.Vector3();
    for (const [cx, cy, cz, dx, dy, dz] of list) for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + .5) / n, w = i * 2.39996 + r() * .7, q = Math.sqrt(1 - y * y), taper = cone ? lerp(1.15, .25, (y + 1) / 2) : 1; o.set(Math.cos(w) * q * taper, y, Math.sin(w) * q * taper);
      f.set(o.x + (r() - .5) * 1.7, o.y + (r() - .5) * 1.7, o.z + (r() - .5) * 1.7).normalize(); a.set(-f.z, 0, f.x); if (a.lengthSq() < .01) a.set(1, 0, 0); a.normalize(); b.crossVectors(f, a); const t = r() * 6.283, s = size * (.8 + r() * .45) / 2, d = .90 + r() * .16, k = P.length / 3;
      for (const [e, g] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const u = (e * Math.cos(t) - g * Math.sin(t)) * s, h = (e * Math.sin(t) + g * Math.cos(t)) * s; v.copy(a).multiplyScalar(u).addScaledVector(b, h);
        const x = o.x * dx * d / 2 + v.x, yy = o.y * dy * d / 2 + v.y / asp, z = o.z * dz * d / 2 + v.z; P.push(cx + x, cy + yy, cz + z);
        v.set(x / dx, yy / dy + .10, z / dz).normalize(); N.push(v.x, v.y, v.z); U.push((e + 1) / 2, (g + 1) / 2); const c = lerp(.66, 1.12, smooth(-.75, .75, yy / dy * 2)) * (.92 + r() * .12); C.push(c, c, c * .95);
      }
      I.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    const g = new THREE.BufferGeometry(); for (const [n, A, z] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(A, z)); g.setIndex(I); return g;
  };
  const skin = new THREE.MeshLambertMaterial({ map: sprig(), alphaTest: .42, side: THREE.DoubleSide, vertexColors: true, alphaToCoverage: quality.aa });
  skin.onBeforeCompile = s => {                  // shamol; orqa yuzada ham normal tashqariga qaraydi
    nightly(s); s.uniforms.uT = waterTime; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec2 w = instanceMatrix[3].xz; transformed.xz += vec2(sin(uT * 1.3 + w.x * 1.1 + position.y * 5.), cos(uT * 1.1 + w.y * 1.3 + position.x * 6.)) * .012 / max(.35, length(instanceMatrix[0].xyz)) * (position.y + .8); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal), nonPerturbedNormal = normal;');
  };
  skin.customProgramCacheKey = () => 'barg';

  const ON = quality.fur[0] > 0, CAP = Math.max(110, quality.fur[1]), CELL = 32, cells = new Map(), kinds = {}, at = new THREE.Vector3(1e9, 0, 0), m = new THREE.Matrix4(), near = [];
  return {
    core, soft, cards, clump,
    /* Bu shaklga varaq qo'shiladi: barcha instanslari putInstance orqali ro'yxatga tushadi */
    dress(prim, geo, lift = 0) { if (ON) kinds[prim] = { geo: geo(), mesh: null, n: 0, lift }; },
    has: prim => prim in kinds,
    add(prim, matrix, color) { const e = matrix.elements, k = Math.floor(e[12] / CELL) + ',' + Math.floor(e[14] / CELL); (cells.get(k) ?? cells.set(k, []).get(k)).push({ prim, matrix, color, x: e[12], y: e[13], z: e[14], d: 0 }); },
    ready() {
      for (const k in kinds) { const q = kinds[k], mesh = q.mesh = new THREE.InstancedMesh(q.geo, skin, CAP); mesh.setColorAt(0, new THREE.Color()); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.instanceColor.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = mesh.matrixAutoUpdate = false; mesh.count = 0; mesh.receiveShadow = true; mesh.name = 'barg-' + k; scene.add(mesh); }
    },
    update(p) {
      if (!ON || this.q === quality && (p.x - at.x) ** 2 + (p.z - at.z) ** 2 < 1.7) return; this.q = quality; at.copy(p); const [R, n] = quality.fur, MAX = Math.min(n, CAP);      // rejim almashsa ham yangilanadi
      near.length = 0; const col = this.col ??= new THREE.Color();
      for (let i = Math.floor((p.x - R) / CELL); i <= Math.floor((p.x + R) / CELL); i++) for (let j = Math.floor((p.z - R) / CELL); j <= Math.floor((p.z + R) / CELL); j++) for (const t of cells.get(i + ',' + j) ?? []) { t.d = Math.hypot(t.x - p.x, t.z - p.z); if (t.d < R) near.push(t); }
      near.sort((a, b) => a.d - b.d); const cut = near.length > MAX ? near[MAX].d : R; for (const k in kinds) kinds[k].n = 0;
      for (let i = 0; i < near.length && i < MAX; i++) {
        const t = near[i], q = kinds[t.prim], s = lerp(1, .72, smooth(cut * .72, cut, t.d)); m.copy(t.matrix); const e = m.elements; for (let k = 0; k < 11; k++) e[k] *= s; if (q.lift) e[13] += q.lift * (1 - s);
        q.mesh.setMatrixAt(q.n, m); q.mesh.setColorAt(q.n++, col.set(t.color));
      }
      for (const k in kinds) { const { mesh, n } = kinds[k]; mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; }
    },
  };
})();

/* Maysa: panjara tugunlari kamera oldida suriladi, o'rni va bo'yi shaderda tanlanadi. Qayerda o'sishi niqobda:
   0 — tuproq (siyrak quruq o't), 1 — o'rilgan maysa, 2 — bog' o'ti, 3 — hech narsa */
const meadow = (() => {
  const S = 2, X0 = -860, Z0 = -800, N = (620 - X0) * S, H = (620 - Z0) * S, [RAD, STEP] = quality.grass, map = RAD ? new Uint8Array(N * H) : null, uniforms = { uC: { value: new THREE.Vector2() }, uT: null, uMap: { value: null } }, dir = new THREE.Vector3(); let mesh = null;
  return {
    live: true,
    /* Uchburchaklarni niqobga bo'yash */
    paint(layer, code) {
      if (!map) return; const P = layer.pos, q = v => (v - X0) * S - .5, p = v => (v - Z0) * S - .5;
      for (let i = 0; i < P.length; i += 9) {
        const ax = q(P[i]), ay = p(P[i + 2]), bx = q(P[i + 3]), by = p(P[i + 5]), cx = q(P[i + 6]), cy = p(P[i + 8]), D = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(D) < 1e-9) continue;
        const y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, cy)));
        for (let y = Math.max(0, Math.ceil(Math.min(ay, by, cy))); y <= y1; y++) {
          let l = 1e9, r = -1e9; const E = (x0, y0, x1, y1) => { if (y0 > y === y1 > y) return; const x = x0 + (x1 - x0) * (y - y0) / (y1 - y0); if (x < l) l = x; if (x > r) r = x; }; E(ax, ay, bx, by); E(bx, by, cx, cy); E(cx, cy, ax, ay);
          if (l <= r && r >= 0 && l < N) map.fill(code, y * N + Math.max(0, Math.ceil(l)), y * N + Math.min(N - 1, Math.floor(r)) + 1);
        }
      }
    },
    ready() {
      if (!map) return;
      const tex = new THREE.DataTexture(map, N, H, THREE.RedFormat); tex.unpackAlignment = 1; tex.needsUpdate = true; uniforms.uMap.value = tex; uniforms.uT = waterTime;
      const g = new THREE.InstancedBufferGeometry(), P = [], I = [], r = makeRng(9);      // bir tup: to'rtta tig', tubi keng
      for (let i = 0; i < 5; i++) { const a = i * 1.33 + r(), c = Math.cos(a), s = Math.sin(a), o = .06 + r() * .20, w = .045, h = .70 + r() * .5, l = .14 + r() * .34; P.push(c * o - s * w, 0, s * o + c * w, c * o + s * w, 0, s * o - c * w, c * (o + l), h, s * (o + l)); }
      const K = Math.ceil(RAD / STEP), dots = []; for (let i = -K; i <= K; i++) for (let j = -K; j <= K; j++) if (i * i + j * j <= K * K) dots.push([i, j]); dots.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('aCell', new THREE.InstancedBufferAttribute(new Float32Array(dots.flat()), 2)); g.instanceCount = dots.length;
      const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
      mat.onBeforeCompile = s => {
        nightly(s); Object.assign(s.uniforms, uniforms);
        s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
          attribute vec2 aCell; uniform vec2 uC; uniform float uT; uniform highp sampler2D uMap; varying vec3 vTone;
          vec4 h4(vec2 p){ vec4 q = fract(p.xyxy * vec4(.1031, .1030, .0973, .1099)); q += dot(q, q.wzxy + 33.33); return fract((q.xxyz + q.yzzw) * q.zywx); }
          float land(ivec2 p){ return texelFetch(uMap, p, 0).r * 255.; }`)
          .replace('#include <begin_vertex>', `
          vec2 cell = floor(uC / ${STEP.toFixed(3)}) + aCell; vec4 h = h4(cell + 4096.); vec2 at = (cell + .5 + (h.xy - .5) * .95) * ${STEP.toFixed(3)};
          vec2 q = (at + vec2(${-X0}., ${-Z0}.)) * ${S}.; ivec2 t = ivec2(q); float k = 3.;
          if (all(greaterThan(t, ivec2(1))) && all(lessThan(t, ivec2(${N - 2}, ${H - 2})))) { ivec2 e = ivec2(sign(fract(q) - .5)); k = land(t); if (land(t + ivec2(e.x, 0)) != k || land(t + ivec2(0, e.y)) != k || land(t + e) != k) k = 3.; }
          float far = distance(at, uC) / ${RAD.toFixed(1)}, size = k > 2.5 ? 0. : k < .5 ? step(.92, h.z) * (.42 + h.w * .5) : k < 1.5 ? .34 + h.w * .22 : .40 + h.w * h.w * .55;
          size *= 1. - smoothstep(.70, 1., far + h.x * .12); float a = h.z * 6.283, sw = sin(uT * 1.6 + at.x * 1.7 + at.y * 1.1) * .09 + sin(uT * 3.1 + at.x * 4.) * .03;
          mat2 rot = mat2(cos(a), sin(a), -sin(a), cos(a)); vec3 b = position; b.xz = rot * b.xz; b.xz += sw * b.y * b.y;
          vec3 transformed = size < .01 ? vec3(at.x, -9., at.y) : vec3(at.x, 0., at.y) + b * vec3(1.15, k < .5 ? .8 : 1., 1.15) * size * ${(.42 * M).toFixed(4)};
          vTone = (k < .5 ? mix(vec3(.42, .36, .17), vec3(.30, .32, .12), h.w) : mix(vec3(.130, .240, .036), vec3(.225, .330, .060), h.w)) * mix(.70, 1.06, b.y);`);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTone;').replace('#include <color_fragment>', 'diffuseColor.rgb = vTone;').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal), nonPerturbedNormal = normal;');
      };
      mat.customProgramCacheKey = () => 'maysa';
      mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = mesh.matrixAutoUpdate = false; mesh.receiveShadow = true; mesh.name = 'maysa'; scene.add(mesh);
    },
    update(on) { if (!mesh) return; mesh.visible = on && this.live && quality.grass[0] > 0 && Math.abs(camera.position.y) < 14; camera.getWorldDirection(dir); const l = Math.hypot(dir.x, dir.z) || 1, k = RAD * .72; uniforms.uC.value.set(camera.position.x + dir.x / l * k, camera.position.z + dir.z / l * k); },
  };
})();

