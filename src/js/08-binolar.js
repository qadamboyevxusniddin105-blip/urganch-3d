/* ════════════════════════════════════════════════════════════════════
   7. proceduralBlocks — binolar, tomlar, daraxtlar, ko'cha chiroqlari
   ════════════════════════════════════════════════════════════════════ */
const PAINT = {
  0: ['#efe6d3', '#e8d9bd', '#f4efe4', '#dcc9a6', '#e9dfd0', '#d8c3a0', '#f0e2cf'],
  1: ['#e6dcc6', '#dcd3c2', '#e9e2d3', '#d9c6a8', '#e4d2bd', '#cfd6d3'],
  2: ['#f2ebdc', '#ece2cc', '#f5f1e8', '#e3d3b6', '#dfe5e2'],
  3: ['#d5d3cb', '#c8cdd0', '#dccfb8', '#e4e2dc'],
  4: ['#dfe9ea'],
  roof: ['#8c4a35', '#9c5a3f', '#7a4436', '#3f6f8f', '#4d7f6a', '#8b8f92', '#a3a7a8', '#6d5b50', '#a8573c'],
};

/* Murakkab shaklli binolar: haqiqiy kontur bo'yicha ko'tarilgan devorlar */
const extruded = new Map();
function addFootprint(ring, h, style, color, seed = rng()) {
  if (signedArea(ring) < 0) ring = ring.slice().reverse();
  const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length, cz = ring.reduce((s, p) => s + p[1], 0) / ring.length;
  const key = Math.floor(cx / CHUNK) + ',' + Math.floor(cz / CHUNK);
  let b = extruded.get(key);
  if (!b) extruded.set(key, b = { x: (Math.floor(cx / CHUNK) + .5) * CHUNK, z: (Math.floor(cz / CHUNK) + .5) * CHUNK, pos: [], nor: [], col: [], wall: [], sty: [], sheet: PHOTO_WALLS && new WallSheet() });
  const c = new THREE.Color(color), H = h * M;
  const v = (x, y, z, nx, ny, nz, u, W) => { b.pos.push(x, y, z); b.nor.push(nx, ny, nz); b.col.push(c.r, c.g, c.b); b.wall.push(u, y / M, W, h); b.sty.push(style, seed); };
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz);
    if (L < .01) continue;
    const nx = dz / L, nz = -dx / L, W = L / M;
    if (b.sheet) b.sheet.wall([q[0], 0, q[1]], [-dx, 0, -dz], [0, H, 0], [nx, 0, nz], W, h, style, seed, c);
    else {
      v(p[0], 0, p[1], nx, 0, nz, 0, W); v(q[0], H, q[1], nx, 0, nz, W, W); v(q[0], 0, q[1], nx, 0, nz, W, W);
      v(p[0], 0, p[1], nx, 0, nz, 0, W); v(p[0], H, p[1], nx, 0, nz, 0, W); v(q[0], H, q[1], nx, 0, nz, W, W);
    }
    addCollider((p[0] + q[0]) / 2 - nx * .5, (p[1] + q[1]) / 2 - nz * .5, L, 1, -Math.atan2(dz, dx), -.1, H, 'bino');
  }
  const top = new FlatLayer(1); top.poly(ring);
  if (b.sheet) b.sheet.roof(Array.from({ length: top.pos.length / 3 }, (_, i) => [top.pos[i * 3], H, top.pos[i * 3 + 2]]), [0, 1, 0], c);
  else for (let i = 0; i < top.pos.length; i += 3) v(top.pos[i], H, top.pos[i + 2], 0, 1, 0, 0, 1);
  occupancy.fill(ring, .8);
}
function flushFootprints() {
  const mat = PHOTO_WALLS ? MATS.facade : facadeMaterial({ vertexColors: true });
  for (const b of extruded.values()) {
    if (b.sheet) { addWalls(b.sheet.geometry(), b); continue; }
    const g = new THREE.BufferGeometry();
    for (const [n, a, s] of [['position', b.pos, 3], ['normal', b.nor, 3], ['color', b.col, 3], ['aWall', b.wall, 4], ['aStyle', b.sty, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
    addWalls(g, b, mat);
  }
}
/* To'rtburchak bino: devor — instans quti, hovli uylarida valma tunuka tom. w,d,h metrda */
function addBlock(x, z, w, d, rot, h, style, solid = true, hidden = false, plain = 1) {
  if (hidden) { rng(); rng(); rng(); return; }     // yangi mahalla o'rnidagi soxta hovli: sonlar tartibi saqlanadi, uy qurilmaydi
  const W = w * M, D = d * M, H = h * M, seed = rng() * plain;
  putInstance('box', mat4(x, 0, z, W, H, D, 0, rot), pick(PAINT[style]), { mat: 'facade', style, seed });
  if (style === 0) putInstance('hip', mat4(x, H, z, W + .8 * M, Math.min(w, d) * .24 * M, D + .8 * M, 0, rot), pick(PAINT.roof));
  else if (style < 3 && w > 12) {                 // tomdagi texnik xona
    const o = (rng() - .5) * w * .5 * M;
    putInstance('box', mat4(x + Math.cos(rot) * o, H, z - Math.sin(rot) * o, 4 * M, 2.2 * M, Math.min(4, d * .5) * M, 0, rot), '#b9b4a8');
  }
  if (solid) addCollider(x, z, W, D, rot, -.1, H, 'bino');
}

function buildBlocks() {
  raiseBlocks(0, OLD.rects, 0, OLD.polys);
  occupancy.young = 1; withDice(31, () => raiseBlocks(OLD.rects, MID.rects, OLD.polys, MID.polys));
  occupancy.young = 2; withDice(34, () => raiseBlocks(MID.rects, MAP.rects.length, MID.polys, MAP.polys.length)); occupancy.young = 0;
}
function raiseBlocks(r0, r1, p0, p1) {
  // UrDU hududidagi korpuslar: do'kon va koshin naqshi chiqmasin (06-nusxalar dagi fasad shaderi seed > .55 da qo'shadi)
  const r = MAP.rects, campus = fenceRing(CITY_CONFIG.fences.find(F => F.id === 'urdu')), plain = (x, z) => r0 && insideRing(campus, x, z) ? .5 : 1;
  for (let i = r0; i < r1; i += 7) {
    const x = r[i] / 10, z = r[i + 1] / 10, w = r[i + 2] / 10, d = r[i + 3] / 10, rot = r[i + 4] * DEG;
    if (CITY_CONFIG.custom.some(q => Math.hypot(q[0] - x, q[1] - z) < .5)) { rng(); rng(); rng(); }     // tasodifiy sonlar tartibi buzilmasin, shahar o'zgarmaydi
    else addBlock(x, z, w / M, d / M, rot, r[i + 5] / 10, r[i + 6], within(x, z, -25), false, plain(x, z));
    const c = Math.cos(rot), s = Math.sin(rot), k = (a, b) => [x + c * a * w / 2 + s * b * d / 2, z - s * a * w / 2 + c * b * d / 2];
    occupancy.fill([k(-1, -1), k(1, -1), k(1, 1), k(-1, 1)], .5);
  }
  for (const p of MAP.polys.slice(p0, p1)) {
    const ring = unpack(p, 2), color = pick(PAINT[p[0]]);
    if (CITY_CONFIG.custom.some(q => Math.hypot(q[0] - ring[0][0], q[1] - ring[0][1]) < .2)) { rng(); occupancy.fill(ring, .8); } else addFootprint(ring, p[1] / 10, p[0], color, rng() * plain(...ring[0]));
  }
}

/* O'yin maydonidan tashqaridagi dekorativ mahallalar — ufq bo'sh ko'rinmasin */
function buildOutskirts() {
  const real = (x, z) => [MAP.yangi.cov, MAP.janub.cov].some(([a, b, c, d]) => x > a && x < b && z > c && z < d), spots = [[0, 0], [-3.4, 2], [3.4, 2], [-3.4, -2], [3.4, -2]];      // cov — haqiqiy binolari bor yangi hudud
  const row = (x0, x1, z0, z1, skip) => {
    for (let gx = x0; gx < x1; gx += 15) for (let gz = z0; gz < z1; gz += 11.5) {
      if (skip(gx, gz) || rng() < .34) continue;
      const x = gx + rng() * 4, z = gz + rng() * 3;
      if (!spots.every(o => occupancy.free(x + o[0], z + o[1]))) continue;
      addBlock(x, z, 11 + rng() * 7, 8 + rng() * 4, (rng() - .5) * .2, rng() < .8 ? 3.5 : 6.6, 0, false, !occupancy.young && (real(x, z) || spots.some(o => occupancy.taken(x + o[0], z + o[1]))));
    }
  };
  row(-650, 650, -650, 650, (x, z) => Math.max(Math.abs(x), Math.abs(z)) < 512);
  occupancy.young = 1; withDice(32, () => row(-1000, 0, -960, 150, (x, z) => real(x, z) || Math.max(Math.abs(x), Math.abs(z)) < 655)); occupancy.young = 0;
}

/* Gujum (sharsimon qayrag'och) — Xorazm belgisi, va terak */
/* Bino oldidagi shakl: burchaklar binoning o'z o'qlarida, metrda */
function front(id, corners) { const l = CITY_CONFIG.landmarks.find(q => q.id === id), c = Math.cos(l.rot * DEG), s = Math.sin(l.rot * DEG); return corners.map(([a, d]) => [l.x + (a * c + d * s) * M, l.z + (d * c - a * s) * M]); }
const round = (x, z, r, n = 12) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.2832) * r, z + Math.sin(i / n * 6.2832) * r]);
/* Avesto hovuzlaridagi mayda favvorachalar */
const sprays = [-1, 1].flatMap(q => front('avesto', [[q * 6, 32.6], [q * 9, 35.8], [q * 11.6, 32.8]]).map(([x, z]) => [x, .8 * M, z]));
/* Vokzal maydoni: joylashuv metrda, bino o'qida (+X — kirishga qaraganda o'ngda, +Z — maydon tomonda) */
const VOKZAL = (() => {
  const l = CITY_CONFIG.landmarks.find(q => q.id === 'vokzal'), low = quality.tex < 1, [[x, z]] = front('vokzal', [[1.2, 0]]), c = Math.cos(l.rot * DEG), n = Math.sin(l.rot * DEG);
  const world = (a, d) => [x + (a * c + d * n) * M, z + (d * c - a * n) * M], local = (a, d) => [((a - x) * c - (d - z) * n) / M, ((a - x) * n + (d - z) * c) / M];
  const V = { x, z, rot: l.rot, world, local, F: 1, fx: .6, fz: 64.9, fr: 8.5, X0: 8.5, X1: 13.25, X2: 30.8, X3: 36.9, zp: 16.3, zq: 15.2, zw: 13.5, ze: 14.9, zt: 17.6, r0: -25, r1: -12.4, r2: -10.2, rz: 19.1, zf: 23.9, fence: [[-36.5, -25.2], [-22.7, -1.2], [4, 36.5]] };
  V.lawns = MAP.greens.map(g => unpack(g, 1).map(p => local(...p))).filter(g => { const [a, d] = [0, 1].map(k => g.reduce((s, p) => s + p[k], 0) / g.length); return Math.abs(a - 3) < 62 && d > 27 && d < 76; });
  // Suratda bor, xaritada yo'q: favvora bilan vokzal orasidagi ikki maysazor
  V.extra = [[[4.4, 46.6], [16.4, 46.6], [16.6, 63], [13.7, 63], [12.5, 59.8], [5.6, 51.9], [4.4, 50.5]], [[-2.6, 46.6], [-15.9, 46.6], [-15.4, 63], [-12.5, 63], [-11.2, 59.4], [-4.7, 51.9], [-2.6, 50]]]; V.lawns.push(...V.extra);
  // Supa, zinapoya va chapdagi rampa balandligi
  V.height = (a, d) => { const u = Math.abs(a), Z = V.zt + .7; if (u < V.X3 + .7 && d > 13 && d <= V.zt) return V.F; if (d > V.zt && d < V.rz && a > V.r0 && a < V.r2) return a > V.r1 ? V.F : V.F * (a - V.r0) / (V.r1 - V.r0); if (d > V.zt && d < Z && a < 9.6 && a >= V.r2) return V.F; return d >= Z && d < Z + 2.07 && u < 9.6 + (d - Z) * .9 ? V.F * (Z + 2.07 - d) / 2.07 : 0; };
  V.pool = (px, pz) => { const [a, d] = local(px, pz), u = Math.abs(a - V.fx), v = Math.abs(d - V.fz); return Math.max(u, v, (u + v) * .70711) < V.fr + .3; };      // odamlar hovuzga joylashmaydi
  V.foam = Array.from({ length: 16 }, (_, i) => { const t = (i + .5) / 16 * 6.28319; return [V.fx + 6.15 * Math.sin(t), V.fz + 6.15 * Math.cos(t)]; });
  V.kiosk = [[-36.6, 33.9, .25], [38, 34.6, .1]]; V.poles = [-1, 1].flatMap(q => [40.2, 41.9, 43.6].map(a => [q * a, 24.7]));
  // Suratdagi burama archalar, kesilgan butalar, atirgullar, skameykalar va uch sharli chiroqlar
  const I = V.items = [], add = (kind, a, d, ...o) => I.push([kind, a, d, ...o]);
  for (const q of [-1, 1]) {
    const k = q > 0 ? 1.4 : 0, P = (kind, a, d, ...o) => add(kind, q * a + k, d, ...o);
    P('burama', 16.4, 30.2, 7); P('burama', 22.6, 29.7, 6.6); P('burama', 29.2, 30.4, 5); P('burama', 20.6, 38.9, 4.6); P('shox', 17.2, 36, 3, 2.3); P('ikki', 23.4, 38.6); P('shox', 27, 38.2, 2.3, 1.5); P('shox', 25.8, 33.6, 1.9, 1.9); P('ikki', 19.6, 32.4); P('shox', 29.6, 35.4, 1.3, 1.1);
    for (const a of [18.4, 19.9, 24.4, 25.9, 27.4]) P('atirgul', a, 28.9); for (const a of [18.6, 24.8, 26]) P('atirgul', a, 39.9);
    P('burama', 23.4, 51, 5.4); P('burama', 36.2, 50.6, 5.4); P('burama', 23.6, 70.6, 5.4); P('burama', 36, 70.8, 5.4); P('shox', 22.6, 56, 1.5, 1.3); P('shox', 22.6, 60.5, 1.9, 1.5); P('shox', 22.6, 65.5, 1.5, 1.3); P('ikki', 26.6, 48.8); P('ikki', 32.8, 48.8); P('shox', 29.7, 60.6, 3, 2.2); P('shox', 33.2, 57.4, 1.5, 1.2); P('shox', 33, 64, 1.6, 1.3); for (const a of [28.2, 29.7, 31.2]) P('atirgul', a, 49.2); for (const d of [57.6, 58.7, 62.8, 64]) P('atirgul', 24.4, d);
    P('burama', 50.4, 51, 5); P('burama', 50.6, 70.4, 5); P('shox', 51, 60.6, 2.2, 1.7); P('burama', 46.6, 37.6, 5); P('shox', 48.6, 31.6, 2, 1.6); P('ikki', 45.6, 33.9);
    for (const [a, d] of [[11.2, 27], [11.2, 39.4], [13.4, 76.4], [30.6, 25.3], [20.4, 25.3], [35.2, 45.9]]) add('uchgul', q * a + .7, d, q);
    for (const t of [40, 64]) { const a = q * t * DEG; add('skam', V.fx + 14.2 * Math.sin(a), V.fz + 14.2 * Math.cos(a), a + Math.PI); } for (const t of [52]) { const a = q * t * DEG; add('quti', V.fx + 14.4 * Math.sin(a), V.fz + 14.4 * Math.cos(a), a); }
    for (const d of [31, 36.4]) add('skam', q * 10.2 + .7, d, -q * Math.PI / 2); add('quti', q * 10.3 + .7, 33.7, 0);
    // Favvora yonidagi maysa: chetida ikki skameyka va qutilar, ichida archa va butalar
    const [A, B] = q > 0 ? [[5.6, 51.9], [12.5, 59.8]] : [[-4.7, 51.9], [-11.2, 59.4]], L = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = q * (B[1] - A[1]) / L, nz = -Math.abs(B[0] - A[0]) / L, E = (k, o) => [lerp(A[0], B[0], k) + nx * o, lerp(A[1], B[1], k) + nz * o], fa = Math.atan2(-nx, -nz), S = (kind, a, d, ...o) => add(kind, q * a + (q > 0 ? .4 : 1.2), d, ...o);
    for (const k of [.24, .78]) add('skam', ...E(k, .55), fa); for (const k of [.42, .6]) add('quti', ...E(k, .55), fa); add('uchgul', ...E(.02, 1), q);
    S('burama', 5.4, 48.3, 6.8); S('burama', 14.6, 48.2, 6.4); S('shox', 10, 50, 2.6, 2.1); S('shox', 12.4, 52, 2, 1.9); S('ikki', 14.4, 56.4); S('shox', 14.8, 61.2, 1.4, 1.2); for (const [a, d] of [[8, 51.6], [8.3, 48.9], [11.4, 53.8], [12, 49.6], [14.2, 53.6]]) S('atirgul', a, d);
  }
  // Favvora oqimlari: [joyi, [yo'nalishi, yetish masofasi, boshlanishi, tezligi]]
  const r = makeRng(67), J = V.jets = [], jet = (a, d, y, t, reach, v) => { const [p, q] = world(a, d); J.push([[p, y * M, q], [t, reach * M, r(), v]]); };
  for (let i = 0; i < (low ? 64 : 120); i++) { const t = i * 2.39996, w = t + l.rot * DEG, k = i % 3; jet(V.fx + .95 * Math.sin(t), V.fz + .95 * Math.cos(t), 1.4, Math.PI / 2 - w, k ? -(.7 + r() * .8) : 1.1 + r() * 1.3, k ? 7.6 + r() * .9 : 7 + r() * 1.2); }
  for (let i = 0; i < (low ? 48 : 110); i++) { const t = (i % 10) / 10 * 6.28319 + (r() - .5) * .3, w = t + l.rot * DEG; jet(V.fx + 1.5 * Math.sin(t), V.fz + 1.5 * Math.cos(t), 1.4, Math.PI / 2 - w, 1.7 + r() * .5, 3.1 + r() * .3); }
  for (const [a, d] of V.foam) for (let i = 0; i < 3; i++) jet(a, d, .35, r() * 6.3, .22, 3.5 + r() * .6);
  return V;
})();
/* Al-Xorazmiy haykali: metrda, markaz — ustunlar yarim halqasi markazi, +Z — sharqqa (maydonga), +X — shimolga.
   O'lchamlar ikki suratdan kamera o'rnini hisoblab topilgan, orqadagi binoning izi va masofasi xaritadan */
const XOR = (() => {
  const l = CITY_CONFIG.landmarks.find(q => q.id === 'xorazmiy'), c = Math.cos(l.rot * DEG), n = Math.sin(l.rot * DEG);
  const X = { x: l.x, z: l.z, rot: l.rot, world: (a, d) => [l.x + (a * c + d * n) * M, l.z + (d * c - a * n) * M], H: 1.41, steps: 9, zp: 3.4, Rt: 10.3, Rb: 13.4, Rc: 6.14, cap: 14.87, zs: 1.27, half: 58.35, front: -71.4, back: -83.6, top: 23 };
  X.height = (a, d) => { const r = Math.hypot(a, d - X.zp); return r < X.Rt ? X.H : r < X.Rb ? X.H * (X.Rb - r) / (X.Rb - X.Rt) : 0; };
  X.sahn = [[17, 38.8], ...Array.from({ length: 17 }, (_, i) => { const t = i / 16 * Math.PI; return [17 * Math.cos(t), 1.5 - 17 * Math.sin(t)]; }), [-17, 38.8]];
  // Ko'kat: [turi, x, z, balandligi, eni, rangi] — suratdagi joyida
  const G = '#64843c', J = '#857143', D = '#567a36', I = X.items = [], add = (kind, list) => { for (const q of list) I.push([kind, ...q]); };
  add('archa', [[-9.6, -21.6, 7], [-11.8, -22.6, 6.4], [-7.4, -22.4, 6], [-3.4, -19.6, 5], [-20.4, -33, 5.4], [-25, -34.5, 6], [-29.6, -30, 4.6], [-17, -25.6, 4.4], [15.2, -17.6, 4.4], [17.6, -19, 3.8], [22, -21.6, 4.2], [28.6, -17.4, 4.4], [13, -30, 5.6], [33.6, -24, 5], [-35, -21, 5], [-38.4, -31, 4.6], [38.8, -30.4, 4.8], [4.4, -26.4, 5],
    [-52, -58, 4.6], [-44.6, -62, 5.4], [-37.4, -57, 4.4], [-29, -62, 5.6], [-21.4, -58, 4.6], [-13, -62.4, 5.4], [13, -62.4, 5.4], [21.6, -58, 4.6], [29, -62, 5.4], [37.6, -57.4, 4.6], [45, -62, 5.4], [52.4, -58, 4.4]]);
  add('shox', [[-8.8, -20, 6.2, 5.6, D], [-12.6, -21, 5, 4.4, G], [-14.6, -18.4, 2.5, 3.4, J], [8.4, -17, 4.8, 5.2, J], [24.4, -15.6, 2.9, 3.4, J], [-22.8, -22.4, 2, 2.6, J], [-6, -17.6, 2.2, 2.8, G], [-26.6, -16.4, 2.4, 3, G], [19, -27.6, 2.6, 3.2, G], [31.4, -20, 2.2, 2.8, G], [-34, -26.6, 2.4, 3.2, J], [36, -16.4, 2.4, 3, J], [-14.6, -31, 2.4, 3, G], [2, -31.4, 2.4, 3.2, G], [27, -31.6, 2.4, 3, J],
    [-48.4, -56, 2.2, 3, J], [-33.2, -58.4, 2.2, 3, G], [-17.2, -56, 2.2, 3, J], [17.2, -56, 2.2, 3, G], [33.2, -58.4, 2.2, 3, J], [48.6, -56, 2.2, 3, G], [-18.4, 11, .8, 1.1, G], [-18.4, 2, .8, 1.1, G], [-17.4, -7, .8, 1.1, G], [18.4, 11, .8, 1.1, G], [18.4, 2, .8, 1.1, G], [17.4, -7, .8, 1.1, G]]);
  add('tree', [[-32, -14.6, 1.25], [28.8, -9.6, 1.45], [-42, -24, 1.3], [40.6, -20.6, 1.2], [-24.6, -6.4, 1.05], [-30, 4, 1.1], [-50, -46.6, 1.2], [50.6, -47, 1.2]]);
  add('sharcha', [[-17.9, -2.6], [-17.9, 6.6], [17.9, -2.6], [17.9, 6.6], [-12.6, -12.6], [12.6, -12.6]]);
  return X;
})();
const temurPlaza = [[-246.6, -435.7], [-242.1, -434.6], [-218.2, -421.8], [-219.6, -415.9], [-222.8, -410.5], [-225.7, -402.4], [-227.6, -396.9], [-233.6, -394.6], [-239.5, -399.9], [-244.6, -404.3], [-249.4, -409.6], [-253, -414.8], [-253.4, -420.2], [-251.0, -427.3]];
/* Tasodifiy daraxt tushmaydigan joylar: alohida bezatilgan */
const stripOf = (pts, w) => { const l = [], r = []; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / L * w, z = (b[0] - a[0]) / L * w; l.push([p[0] + x, p[1] + z]); r.unshift([p[0] - x, p[1] - z]); }); return [...l, ...r]; };
const clearings = [...CITY_CONFIG.fences.flatMap(F => F.runs.map(r => stripOf(r, 1.1 * M))), OTP.ring(OTP.z0 - 3, OTP.z1 + 5, 4.9), stripOf(LANES.find(r => r.of && r.cls === 3 && r.pts.length > 5).pts, 2.2), ...OTP_WALLS.map(w => stripOf(w.pts, 1.2)), [[-374, 427], [-343, 429.5], [-338, 427], [-329, 429], [-342, 441], [-374, 441]], ...CITY_CONFIG.signals.map(q => round(q.x, q.z, q.clear ?? q.r + 6, 24)), ...SIGNALS.flatMap(J => J.arms.map(({ r, at, s }) => stripOf([0, (s + 8) / 2, s + 8].map(d => [at(d).x, at(d).z]), (r.w / 2 + 3.4) * M))), [[46, -138], [56, -138], [68, -120], [80, -118], [80, -103], [77, -99], [72, -87], [51, -87], [46, -95]], SQ.sector(0, 67, -96, 96, 40), ...[[-68, 64, -116, 3], [-92, -66, -84, 0]].map(([a, b, c, d]) => [SQ.toWorld(a, c), SQ.toWorld(b, c), SQ.toWorld(b, d), SQ.toWorld(a, d)]), round(CITY_CONFIG.square.dome.x, CITY_CONFIG.square.dome.z, (CITY_CONFIG.square.dome.r + 6) * M, 32), temurPlaza, round(-253, -415.5, 9), round(-266, -431, 5), round(-264.2, -423.4, 3.4), round(-259, -424, 4.4), round(-315, -377.5, 7),
  round(57.2, 23.9, 7, 16), front('avesto', [[-19, 0], [19, 0], [19, 50], [-19, 50]]), front('avesto', [[-13, -62], [13, -62], [13, 0], [-13, 0]]), front('tomaris', [[-37, -37], [37, -37], [37, 63], [-37, 63]]),
  front('ranch', [[-62, -64], [61, -64], [61, 54], [-62, 54]]), front('ranch', [[-46, -92], [13, -92], [13, -64], [-46, -64]]),
  front('itpark', [[-50, -25], [-28.7, -2], [28.5, -2], [48, -28], [61, -20], [4.3, 47], [-63, -20]]), round(130.3, 128.4, 14, 20), round(200.1, 127.1, 10.2, 20), front('mbog', [[-15, -30], [13.6, -30], [10.4, -172], [-18, -172]]), front('mbog', [[-25, 5], [25, 5], [25, 48], [-25, 48]]),
  [[-60, 12], [67, 12], [67, 77], [-60, 77]].map(q => VOKZAL.world(...q)), front('mamun', [[-17, 6], [16, 6], [16, -9], [42, -9], [42, 20], [-17, 20]]), front('xalqbank', [[-29, 12], [29, 12], [29, 52], [-29, 52]]), front('hamkor', [[-17, 8], [31, 8], [31, 44], [-17, 44]]), front('urdu', [[-96, -18], [63, -18], [63, 37], [-112, 40], [-112, -1], [-96, -1]]), front('urdudarvoza', [[-16, -16], [16, -16], [16, 8], [-16, 8]]), front('tibbiyot', [[-68, -78], [83, -78], [83, 17], [-28, 17], [-68, 11]]), front('urduyangi', [[-31, -24], [31, -24], [31, 38], [-31, 38]]), front('teatr', [[-37, 0], [38, 0], [38, 27.5], [-37, 27.5]]), front('osiyo', [[-31, -26], [31, -26], [31, 11], [-31, 11]]), [[-350, 551.6], [-333.6, 550], [-332.6, 561], [-349, 563]], front('darital', [[-71, -4], [90, -4], [90, 44], [73, 73], [-40, 73], [-71, 41]]), ...MAP.yangi.tracks.map(t => unpack(t[0], 0)), round(-464, -577, 12, 20), round(-585.6, -269.6, 3, 10)];
const insideRing = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
/* Daraxt tanasi: yorilgan po'stloq, pastki qismi bahorda ohak bilan oqlangan. Surat 5 metr bo'yni qoplaydi,
   balandlik metrda o'lchanadi, shuning uchun oqlangan joy hamma daraxtda bir xil (ingichka ko'chatda pastroq) */
function trunkLook() {
  const low = quality.tex < .6, H = 5, LIME = 1.15, W = low ? 128 : 256, T = W * 4, cv = canvasOf(W, T), g = cv.getContext('2d'), r = makeRng(417), Y = m => T - m / H * T, u = W / 256;
  const line = (x, y, l, w, fill) => { g.strokeStyle = fill; g.lineWidth = w; for (const d of [-W, 0, W]) { g.beginPath(); g.moveTo(x + d, y); g.bezierCurveTo(x + d + (r() - .5) * 9 * u, y - l * .3, x + d + (r() - .5) * 9 * u, y - l * .7, x + d + (r() - .5) * 6 * u, y - l); g.stroke(); } };
  g.fillStyle = '#8a7867'; g.fillRect(0, 0, W, T);
  for (let i = 0; i < 520; i++) line(r() * W, r() * T * 1.05, (14 + r() * 46) * u, (3 + r() * 7) * u, ['#9d8b78', '#948270', '#7d6b5b', '#a89682', '#87705d'][r() * 5 | 0]);      // po'stloq qatlamlari
  for (let i = 0; i < 460; i++) line(r() * W, r() * T * 1.05, (18 + r() * 60) * u, (1 + r() * 2.6) * u, ['#4c4036', '#5a4c40', '#42372e'][r() * 3 | 0]);                          // yoriqlar
  const bark = cv, wash = canvasOf(W, T), k = wash.getContext('2d'); k.fillStyle = '#f1eee6'; k.beginPath(); k.moveTo(0, T);
  const waves = [3, 7, 13].map(n => [n, r() * 6.3, .05 / Math.sqrt(n)]); for (let x = 0; x <= W; x += 2) k.lineTo(x, Y(LIME + waves.reduce((a, [n, p, q]) => a + Math.sin(x / W * Math.PI * 2 * n + p) * q * .9, r() * .035))); k.lineTo(W, T); k.fill();
  k.globalCompositeOperation = 'source-atop'; k.globalAlpha = .26; k.drawImage(bark, 0, 0); k.globalAlpha = 1;       // ohak ostidan po'stloq bilinadi
  for (let i = 0; i < 90; i++) { k.fillStyle = `rgba(120,100,82,${.10 + r() * .28})`; const y = Y(r() ** .6 * LIME * 1.02); k.fillRect(r() * W, y, (1 + r() * 2.4) * u, (6 + r() * 26) * u); }      // cho'tka tegmagan joylar
  const mud = k.createLinearGradient(0, Y(0), 0, Y(.28)); mud.addColorStop(0, 'rgba(128,106,80,.72)'); mud.addColorStop(1, 'rgba(150,128,100,0)'); k.fillStyle = mud; k.fillRect(0, Y(.28), W, T); g.drawImage(wash, 0, 0);
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = THREE.RepeatWrapping; map.anisotropy = low ? 1 : 4;
  const m = MATS.tana = new THREE.MeshLambertMaterial({ map });
  m.onBeforeCompile = s => { nightly(s); s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
    { float len = length(instanceMatrix[1].xyz) / ${M.toFixed(4)}, y = position.y * len; vMapUv = vec2(uv.x + fract(instanceMatrix[3].x * 3.7), min(y * max(1., ${LIME.toFixed(2)} / (len * .42)) / ${H.toFixed(1)}, .995)); }`); };
  m.customProgramCacheKey = () => 'tana';
  const stem = (n, rows) => new THREE.LatheGeometry(rows.map(q => new THREE.Vector2(...q)), n);
  PRIMS.trunk = stem(low ? 6 : 9, [[.60, 0], [.50, .055], [.42, .45], [.30, 1]]); LOD.trunk = stem(5, [[.53, 0], [.31, 1]]);
}

const TREES = [];                                  // [x, z, shox radiusi]
function buildTrees() {
  const jag = (g, k) => { const p = g.attributes.position, r = makeRng(3); const m = new Map();
    for (let i = 0; i < p.count; i++) { const key = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); if (!m.has(key)) m.set(key, 1 - k / 2 + r() * k); const f = m.get(key); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); }
    return foliage.soft(g, 7, 4); };
  PRIMS.crown = jag(new THREE.IcosahedronGeometry(.5, 1), .26);
  PRIMS.poplar = jag(new THREE.IcosahedronGeometry(.5, 1), .2);
  LOD.crown = jag(new THREE.IcosahedronGeometry(.545, 0), .2);
  LOD.poplar = jag(new THREE.IcosahedronGeometry(.545, 0), .16);
  foliage.dress('crown', () => foliage.cards([[0, 0, 0, 1, 1, 1]], 30, .45, 1.1, 5)); foliage.dress('poplar', () => foliage.cards([[0, 0, 0, 1, 1, 1]], 32, .60, 4, 6));
  trunkLook();
  const G = ['#5d8038', '#6b8c3e', '#4f7434', '#7a9645', '#567c3c'];
  let count = 0;
  const tree = (x, z, solid = true) => {
    if (!occupancy.free(x, z) || onAsphalt(x, z, .7 * M, !occupancy.young)) return;
    const s = .75 + rng() * .6, yaw = rng() * 6.3, poplar = rng() < .2; count++;
    if (clearings.some(q => insideRing(q, x, z)) || YOP.inside(x, z) || !occupancy.young && occupancy.taken(x, z)) { pick(G); return; }
    if (poplar) {
      const h = 13 * s;
      putInstance('trunk', mat4(x, 0, z, .42 * M, h * .4 * M, .42 * M), '#a79a80');
      putInstance('poplar', mat4(x, h * .56 * M, z, 3 * s * M, h * .92 * M, 3 * s * M, 0, yaw), pick(G));
    } else {
      const h = 5.6 * s, c = 5.4 * s;
      putInstance('trunk', mat4(x, 0, z, .46 * M, h * .62 * M, .46 * M), '#7d6750');
      putInstance('crown', mat4(x, h * .86 * M, z, c * M, c * .86 * M, c * M, 0, yaw), pick(G));
    }
    if (solid) addCollider(x, z, .5 * M, .5 * M, 0, -.1, 2.4 * M, 'thin'); TREES.push([x, z, (poplar ? 1.5 : 2.7) * s * M]);
  };
  const parks = list => { for (const g of list) {  // bog'lar
    if (g[0] === 2) continue;
    const ring = unpack(g, 1), xs = ring.map(p => p[0]), zs = ring.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const n = (x1 - x0) * (z1 - z0) / (g[0] ? 34 : 27);
    for (let i = 0; i < n; i++) {
      const x = lerp(x0, x1, rng()), z = lerp(z0, z1, rng()); let inside = false;
      for (let a = 0, b = ring.length - 1; a < ring.length; b = a++)
        if ((zs[a] > z) !== (zs[b] > z) && x < (xs[b] - xs[a]) * (z - zs[a]) / (zs[b] - zs[a]) + xs[a]) inside = !inside;
      if (inside) tree(x, z, within(x, z, -5));
    }
  } };
  const rows = list => { for (const r of list) {   // ko'cha bo'yi qatorlari
    if (r.cls > 3) continue;
    const off = (r.w / 2 + r.type.sw + 1.1) * M; let next = 2;
    for (let i = 0, run = 0; i < r.pts.length - 1; i++) {
      const [a, b] = [r.pts[i], r.pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
      for (; next < run + L; next += (8 + rng() * 5) * M) for (const s of [-1, 1]) {
        const k = next - run; if (rng() < .8) tree(a[0] + dx * k - dz * off * s, a[1] + dz * k + dx * off * s);
      }
      run += L;
    }
  } };
  parks(MAP.greens.slice(0, OLD.greens)); rows(ROADS.filter(r => !r.young));
  for (let i = 0; i < 5200; i++) tree((rng() - .5) * 1240, (rng() - .5) * 1240);   // hovlilar
  occupancy.young = 1;
  withDice(33, () => { parks(MAP.greens.slice(OLD.greens, MID.greens)); rows(ROADS.filter(r => r.young === 1)); for (let i = 0; i < 1100; i++) { const [a, b, c, d] = CITY_CONFIG.areas[1]; tree(lerp(a, b, rng()), lerp(c, d, rng())); } for (let i = 0; i < 3700; i++) { const x = lerp(-1000, -100, rng()), z = lerp(-960, 150, rng()); if (Math.max(Math.abs(x), Math.abs(z)) > 620) tree(x, z, within(x, z, -5)); } });
  occupancy.young = 2; withDice(35, () => { parks(MAP.greens.slice(MID.greens)); rows(ROADS.filter(r => r.young === 2)); });
  occupancy.young = 0; return count;
}

function buildLamps() {
  PRIMS.lamp = mergeGeo([
    { geo: new THREE.CylinderGeometry(.07, .12, 8.4, 6), m: mat4(0, 4.2, 0), color: '#ffffff' },
    { geo: new THREE.BoxGeometry(2.1, .09, .09), m: mat4(-.95, 8.45, 0, 1, 1, 1, 0, 0, -.12), color: '#ffffff' },
    { geo: new THREE.BoxGeometry(.9, .13, .34), m: mat4(-2, 8.52, 0), color: '#30383c' },
    { geo: new THREE.IcosahedronGeometry(.34, 0), m: mat4(0, 6.4, 0), color: '#ffffff' },   // paxta ko'sagi naqshi
    { geo: new THREE.CylinderGeometry(.2, .26, .9, 8), m: mat4(0, .45, 0), color: '#0f8f98' },
  ]).scale(M, M, M);
  MATS.lamp = new THREE.MeshLambertMaterial({ vertexColors: true });
  // Ko'cha chirog'i Г svetofor oldini to'smasin
  const blocks = (x, z) => SIGNALS.some(J => Math.hypot(x - J.x, z - J.z) < J.r + 20 && J.arms.some(({ r, at, in0 }) => { const q = at(in0 - .6), f = (x - q.x) * q.dx + (z - q.z) * q.dz, o = (z - q.z) * q.dx - (x - q.x) * q.dz; return f > -6.5 && f < 1.6 && o > 0 && o < (r.w / 2 + 4) * M; }));
  for (const r of LANES) {
    if (r.cls > 2 || r.high || r.verge) continue;      // Yog'du ko'chasining o'z ustunlari bor
    const off = (r.w / 2 + .8) * M; let next = 8 * M, side = 1;
    for (let i = 0, run = 0; i < r.pts.length - 1; i++) {
      const [a, b] = [r.pts[i], r.pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
      for (; next < run + L; next += 32 * M) {
        if (!r.oneway) side = -side;                     // bir tomonlamada o'ng chetda
        let k = next - run, x, z; for (const e of [0, -2, 2, -4, 4, -6, 6, -8, 8]) { const t = clamp(k + e, 0, L); x = a[0] + dx * t - dz * off * side; z = a[1] + dz * t + dx * off * side; if (!blocks(x, z)) break; }
        if (blocks(x, z) || !within(x, z, -60) || groundAt(x, z, 0) < 0 || onAsphalt(x, z, .5 * M)) continue;
        putInstance('lamp', mat4(x, 0, z, 1, 1, 1, 0, Math.atan2(-dx * side, -dz * side)), '#eef0ea', { mat: 'lamp' });
        addCollider(x, z, .4 * M, .4 * M, 0, -.1, 8 * M, 'thin'); LAMPS.push([x, z]);
      }
      run += L;
    }
  }
}

