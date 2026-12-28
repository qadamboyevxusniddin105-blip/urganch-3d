/* ════════════════════════════════════════════════════════════════════
   13b-3. Tayyor 3D modeldan qilingan mashinalar, ikkalasi CC BY 4.0:
   Cobalt — «chevrolet Cobalt ltz», muallifi uzb_rx7 (sketchfab.com/uzbek_supra);
   Malibu — «Chevrolet Malibu 2022», muallifi Glory Hunter (sketchfab.com/Glory_Hunter).
   O'yin uchun asboblar/model-yengil.mjs yengillashtirgan va src/malumot/<nom>.bin ga yozgan. Old +Z, metrda, yer y = 0
   ════════════════════════════════════════════════════════════════════ */

/* Bo'yoq turlari, tartibi asbobdagidek: [rang, yaltiroqlik]; 0 — mashina rangi, 1 — xira, 2 — yaltiroq, 3 — yonadigan chiroq */
const READY_PAINT = [null, ['#101214', 1], ['#0a0b0c', 1], ['#aeb6ba', 2], ['#0d1317', 2], ['#b9831f', 2], ['#8b9499', 2], ['#dfe6ea', 3], ['#b8141e', 3], ['#d6dadc', 1], ['#17191b', 1], ['#a9b0b4', 2], ['#2a2d31', 1], ['#4a4f56', 1], ['#7a0d14', 1], ['#0a0b0c', 1], ['#0d1317', 2], ['#c4691a', 2]];
const readyModels = new Map();
function readyModel(name) {
  if (readyModels.has(name)) return readyModels.get(name);
  const s = atob(document.getElementById(`model-${name}`).textContent.trim()), b = Uint8Array.from(s, c => c.charCodeAt(0)), n = new DataView(b.buffer).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), o = 4 + n, out = { wheel: head.chark, part: {} };
  for (const [k, [at, nv, ni]] of Object.entries(head.bolak)) {
    let i = o + at; const num = () => { let v = 0, m = 1, c; do { c = b[i++]; v += (c & 127) * m; m *= 128; } while (c > 127); return v; }, p = new Float32Array(nv * 3), q = new Float32Array(nv * 3), index = new Uint16Array(ni);
    for (let c = 0; c < 3; c++) for (let v = 0, e = 0; v < nv; v++) { const d = num(); e += d & 1 ? -(d + 1) / 2 : d / 2; p[v * 3 + c] = e / 1000; }
    for (let v = 0; v < nv; v++) { let x = (b[i++] << 24 >> 24) / 127, y = (b[i++] << 24 >> 24) / 127; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)]; const l = Math.hypot(x, y, z) || 1; q.set([x / l, y / l, z / l], v * 3); }
    const kind = b.subarray(i, i += nv); for (let j = 0, top = 0; j < ni; j++) { const d = num(); index[j] = top - d; if (!d) top++; }
    out.part[k] = { p, n: q, kind, index };
  }
  readyModels.set(name, out); return out;
}

/* carModel bilan bir xil natija qaytaradi: oddiy, uzoqdagi (lite) va haydaladigan (drive) nusxa; top — yonginada ko'rinadigan eng batafsili */
function readyCar(k, i, lite, drive) {
  const S = carShape(k, i), { part, wheel: [wx, wy] } = readyModel(k.ready), { pic, zF } = S, N = CAR_ATLAS, blank = [pic.blank[0] / N, 1 - pic.blank[1] / N], ink = READY_PAINT.map(c => c ? [...new THREE.Color(c[0]).toArray(), c[1]] : [0, 0, 0, 0]);
  const join = list => {                           // [bo'lak, x, y, z, orqaga burilganmi]
    let nv = 0, ni = 0; for (const [q] of list) { nv += q.p.length / 3; ni += q.index.length; } const P = new Float32Array(nv * 3), Q = new Float32Array(nv * 3), U = new Float32Array(nv * 2), A = new Float32Array(nv * 4), I = new Uint16Array(ni); let v = 0, e = 0;
    for (const [q, x = 0, y = 0, z = 0, turn = 1] of list) { const n = q.p.length / 3; for (let j = 0; j < n; j++) { const o = (v + j) * 3, s = j * 3; P[o] = q.p[s] * turn + x; P[o + 1] = q.p[s + 1] + y; P[o + 2] = q.p[s + 2] * turn + z; Q[o] = q.n[s] * turn; Q[o + 1] = q.n[s + 1]; Q[o + 2] = q.n[s + 2] * turn; U.set(q.u ? [q.u[j * 2], q.u[j * 2 + 1]] : blank, (v + j) * 2); A.set(ink[q.kind[j]], (v + j) * 4); } for (let j = 0; j < q.index.length; j++) I[e++] = q.index[j] + v; v += n; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('aFlat', new THREE.BufferAttribute(A, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
  };
  // Davlat raqami: old va orqa bamperda, rasmi umumiy varaqda
  const [px, py, ps] = pic.plate, plate = (y, z, s) => { const w = .26, h = .056, t = k.plateTilt?.[s > 0 ? 0 : 1] ?? 0, c = [[-w, -h], [w, -h], [w, h], [-w, h]]; return { p: c.flatMap(([a, b]) => [a * s, y + b, z - s * b * t]), n: c.flatMap(() => [0, 0, s]), kind: [0, 0, 0, 0], index: [0, 1, 2, 0, 2, 3], u: c.flatMap(([a, b]) => [(px + (a + w) * ps) / N, 1 - (py + (h - b) * ps) / N]) }; }, plates = k.plates.map(([y, z], j) => [plate(y, z, j ? -1 : 1)]);
  const wheels = q => k.ax.flatMap(z => [[q, wx, wy, z, -1], [q, -wx, wy, z, 1]]);
  if (lite) return { geo: join([[part.uzoq], ...wheels(part.chark3)]) };
  const seats = [[k.seat[0], k.seat[1], k.seat[2], 1], [-k.seat[0], k.seat[1], k.seat[2], 0]];
  if (drive) { const x = k.W / 2 - .02; return { body: join([[part.kuzov], ...plates]), doors: { 1: join([[part.eshik1, -x, 0, -zF]]), [-1]: join([[part.eshik2, x, 0, -zF]]) }, wheel: join([[part.chark, 0, 0, 0, -1]]), seats, hub: wx, turn: true }; }
  const pane = part.oyna, glass = new THREE.BufferGeometry(); glass.setAttribute('position', new THREE.BufferAttribute(pane.p, 3)); glass.setAttribute('normal', new THREE.BufferAttribute(pane.n, 3)); glass.setIndex(new THREE.BufferAttribute(pane.index, 1));
  return { geo: join([[part.orta], ...wheels(part.chark2), ...plates]), top: join([[part.kuzov], [part.eshik1], [part.eshik2], ...wheels(quality.tex < 1 ? part.chark2 : part.chark), ...plates]), glass, seats, hw: k.W / 2 * M, hl: k.L / 2 * M, ax: (k.ax[0] - k.ax[1]) / 2 * M };
}
