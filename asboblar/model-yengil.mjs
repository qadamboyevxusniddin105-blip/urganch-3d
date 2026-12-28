// Tayyor 3D modelni (glTF) o'yin uchun yengillashtiradi: ko'rinmaydigan ichki yuzalarni tashlaydi, qolganini
// shaklini saqlab bir necha xil aniqlikka siqadi va src/malumot/<nom>.bin ga yozadi. O'yin yig'ilishida kerak emas,
// faqat model almashganda ishlatiladi:
//   node asboblar/model-yengil.mjs <glTF papkasi> <meshoptimizer/meshopt_simplifier.js> src/malumot/cobalt.bin
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [, , PAPKA, SIQUVCHI, NATIJA] = process.argv, { MeshoptSimplifier: S } = await import(pathToFileURL(resolve(SIQUVCHI)).href); await S.ready;

/* ── Bo'yoq turlari: o'yindagi rangi src/js/21e-tayyor-model.js da ── */
const T = { kuzov: 0, plastik: 1, panjara: 2, xrom: 3, oyna: 4, belgi: 5, fara: 6, linza: 7, stop: 8, stopoq: 9, shina: 10, disk: 11, salon: 12, orindiq: 13, stopdon: 14, ostki: 15, peshoyna: 16 };
/* Har bo'lak: [nomi (bo'lak/material), turi] — birinchi mosi olinadi; null — tashlanadi */
const TUR = [
  [/Gravel|Collision/, null], [/^roda(\.0(01|02|03|05|06|07|08|09|10|11|12|13|14|15|04))?\//, null], [/^bump_front_ok\.005|^bump_rear_ok\.001/, null],      // to'qnashuv qobig'i, ortiqcha g'ildiraklar, chet el raqami
  [/^steering_ok|^pedais/, null], [/^chassis\/.*primary|\/primary$/, T.kuzov], [/^chassis/, T.ostki], [/^windscreen/, T.oyna], [/^bancos/, T.orindiq], [/^(painel|interior)/, T.salon],
  [/^fara\/(left|right)_front/, T.linza], [/^fara\/escape/, T.fara], [/^bump_front_ok\.003\/(left|right)/, T.linza], [/^bump_front_ok\.003/, T.fara], [/^lamp|^Fender_l/, T.plastik], [/^fara\//, T.plastik],
  [/^lanternaa/, T.stopdon], [/^lanterna1/, T.stop], [/^lanterna/, T.stopdon], [/^ascende\/escape/, T.stopoq], [/^ascende|^luzdefreio/, T.stop], [/^freio/, T.plastik],
  [/^boot_ok\/bump_front/, T.belgi], [/^bump_front_ok\/escape|^boot_ok\/escape|^escape/, T.xrom], [/^bump_front_ok\/|^boot_ok\//, T.panjara], [/glass/, T.oyna], [/./, T.plastik],
];

/* ── glTF ── */
const g = JSON.parse(readFileSync(`${PAPKA}/scene.gltf`, 'utf8')), B = readFileSync(`${PAPKA}/scene.bin`), AR = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
function oqi(i) {
  const a = g.accessors[i], v = g.bufferViews[a.bufferView], A = AR[a.componentType], n = NC[a.type], z = A.BYTES_PER_ELEMENT, s = v.byteStride || n * z, o = B.byteOffset + (v.byteOffset ?? 0) + (a.byteOffset ?? 0), out = new A(a.count * n), d = new DataView(B.buffer), get = { 1: 'getUint8', 2: 'getUint16', 4: A === Float32Array ? 'getFloat32' : 'getUint32' }[z];
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) out[k * n + c] = d[get](o + k * s + c * z, true); return out;
}
const kop = (a, b) => { const m = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) m[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return m; };
const joy = n => { if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1], [a, b, c] = n.scale ?? [1, 1, 1], t = n.translation ?? [0, 0, 0]; return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0, 2 * (x * y - z * w) * b, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z + x * w) * b, 0, 2 * (x * z + y * w) * c, 2 * (y * z - x * w) * c, (1 - 2 * (x * x + y * y)) * c, 0, ...t, 1]; };
const xom = [], yur = (i, M, ota) => { const n = g.nodes[i], m = kop(M, joy(n)); if (n.mesh !== undefined) for (const p of g.meshes[n.mesh].primitives) xom.push({ ota, nom: `${ota}/${n.name}`, m, p }); for (const c of n.children ?? []) yur(c, m, n.name ?? ''); };
for (const r of g.scenes[g.scene ?? 0].nodes) yur(r, joy({}), '');

/* ── Metrga o'tkazish: old +Z, yer y = 0, uzunligi 4,48 m ── */
const K = .8556, YER = .8815, GILDIRAK = 'roda.004';
const V = [], N = [], tri = [], tur = [], guruh = [], panel = [];      // guruh: 0 kuzov, 1 chap old eshik (+X), 2 o'ng old eshik, 3 g'ildirak, 4 old oyna
for (const { ota, nom, m, p } of xom) {
  const qisqa = nom.replace(/^([^/]+)\/\1_/, '$1/').replace(/_0$/, ''), mat = g.materials[p.material]?.name ?? '';
  let t; if (ota === GILDIRAK) t = /bump|roda0?1[89]?$/.test(qisqa) || mat.startsWith('bump') ? T.shina : T.disk; else { const q = TUR.find(([r]) => r.test(qisqa) || r.test(`${ota}/${mat}`)); t = q[1]; } if (t === null) continue;
  const P = oqi(p.attributes.POSITION), Q = oqi(p.attributes.NORMAL), I = oqi(p.indices), o = V.length / 3, det = Math.sign(m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]));
  for (let i = 0; i < P.length; i += 3) { const f = (a, w) => [0, 1, 2].map(r => m[r] * a[i] + m[4 + r] * a[i + 1] + m[8 + r] * a[i + 2] + w * m[12 + r]), v = f(P, 1), n = f(Q, 0), l = Math.hypot(...n) || 1; V.push(Math.abs(v[0]) < .004 ? 0 : -v[0] * K, (v[1] + YER) * K, -v[2] * K); N.push(-n[0] / l * det, n[1] / l * det, -n[2] / l * det); }
  const gr = ota === GILDIRAK ? 3 : /^door_[lr]f_ok/.test(ota) ? (V[o * 3] > 0 ? 1 : 2) : 0;
  for (let i = 0; i < I.length; i += 3) { const v = det > 0 ? [I[i], I[i + 1], I[i + 2]] : [I[i], I[i + 2], I[i + 1]], z = (V[(o + v[0]) * 3 + 2] + V[(o + v[1]) * 3 + 2]) / 2, old = t === T.oyna && gr === 0 && ota.startsWith('windscreen') && z > 0; tri.push(o + v[0], o + v[1], o + v[2]); tur.push(old ? T.peshoyna : t); guruh.push(old ? 4 : gr); panel.push(ota); }
}
const nt = tur.length; const chek = (f, a = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]) => { for (let i = 0; i < nt; i++) if (f(i)) for (let e = 0; e < 3; e++) for (let c = 0; c < 3; c++) { const v = V[tri[i * 3 + e] * 3 + c]; a[c] = Math.min(a[c], v); a[c + 3] = Math.max(a[c + 3], v); } return a.map(v => +v.toFixed(3)); };
console.log('uchburchak', nt, 'kuzov', chek(i => tur[i] === T.kuzov && guruh[i] === 0), "g'ildirak", chek(i => guruh[i] === 3), 'eshik', chek(i => guruh[i] === 1), 'oyna', chek(i => guruh[i] === 4));
{ // Panjara ichidagi kichik bo'lak — Chevrolet belgisi: tilla rang
  const id = new Map(), ota = [], top = i => { while (ota[i] !== i) i = ota[i] = ota[ota[i]]; return i; }, nuq = i => { const k = [0, 1, 2].map(c => Math.round(V[i * 3 + c] * 5e3)).join(); let x = id.get(k); if (x === undefined) { x = ota.length; ota.push(x); id.set(k, x); } return x; }, L = [...Array(nt).keys()].filter(t => tur[t] === T.panjara);
  for (const t of L) { const a = nuq(tri[t * 3]); for (const e of [1, 2]) ota[top(nuq(tri[t * 3 + e]))] = top(a); } const quti = new Map(); for (const t of L) { const r = top(nuq(tri[t * 3])), q = quti.get(r) ?? quti.set(r, [9, -9]).get(r); for (let e = 0; e < 3; e++) { const x = V[tri[t * 3 + e] * 3]; q[0] = Math.min(q[0], x); q[1] = Math.max(q[1], x); } }
  let n = 0; for (const t of L) { const [a, b] = quti.get(top(nuq(tri[t * 3]))); if (Math.abs(a + b) < .02 && b - a < .30) { tur[t] = T.belgi; n++; } } console.log('belgi', n);
}
const G = chek(i => guruh[i] === 3), GM = [(G[0] + G[3]) / 2, (G[1] + G[4]) / 2, (G[2] + G[5]) / 2];

/* ── Ko'rinadigan yuzalar: har tomondan chuqurlik xaritasi chiziladi, uchburchakning birorta nuqtasi ko'rinsa — qoladi ── */
const KESH = process.env.KESH;                     // takror urinishlar uchun: ko'rinish hisobi shu papkada saqlanadi
function korin(nom, ichida, tomonlar, W = 1500, H = 1500) {
  const fayl = KESH && `${KESH}/${nom}.f32`; if (fayl && existsSync(fayl)) { const b = readFileSync(fayl), a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); return { korindi: (t, n = 1) => a[t] > n, ters: t => a[nt + t] < 0 }; }
  const bor = [...Array(nt).keys()].filter(ichida), hisob = new Int32Array(nt), old = new Float32Array(nt), z = new Float32Array(W * H), X = new Float32Array(V.length / 3), Y = new Float32Array(X.length), D = new Float32Array(X.length), b = chek(ichida), O = [0, 1, 2].map(c => (b[c] + b[c + 3]) / 2), R = Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) / 2 + .01, q = W / 2 / R;
  for (const [az, el] of tomonlar) {
    const a = az * Math.PI / 180, e = el * Math.PI / 180, d = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)], r = [Math.cos(a), 0, -Math.sin(a)], u = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]];
    for (let i = 0; i < X.length; i++) { const x = V[i * 3] - O[0], y = V[i * 3 + 1] - O[1], w = V[i * 3 + 2] - O[2]; X[i] = (x * r[0] + y * r[1] + w * r[2]) * q + W / 2; Y[i] = (x * u[0] + y * u[1] + w * u[2]) * q + H / 2; D[i] = x * d[0] + y * d[1] + w * d[2]; }
    z.fill(-1e9);
    for (const t of bor) { if (guruh[t] === 4) continue; const [i, j, k] = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]], A = (X[j] - X[i]) * (Y[k] - Y[i]) - (X[k] - X[i]) * (Y[j] - Y[i]); if (Math.abs(A) < 1e-9) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(X[i], X[j], X[k]) - .5)), x1 = Math.min(W - 1, Math.floor(Math.max(X[i], X[j], X[k]) - .5)), y0 = Math.max(0, Math.ceil(Math.min(Y[i], Y[j], Y[k]) - .5)), y1 = Math.min(H - 1, Math.floor(Math.max(Y[i], Y[j], Y[k]) - .5));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + .5, py = y + .5, w1 = ((px - X[i]) * (Y[k] - Y[i]) - (X[k] - X[i]) * (py - Y[i])) / A, w2 = ((X[j] - X[i]) * (py - Y[i]) - (px - X[i]) * (Y[j] - Y[i])) / A; if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue; const s = D[i] + w1 * (D[j] - D[i]) + w2 * (D[k] - D[i]), o = y * W + x; if (s > z[o]) z[o] = s; } }
    for (const t of bor) { const v = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]], n = [0, 1, 2].map(c => (N[v[0] * 3 + c] + N[v[1] * 3 + c] + N[v[2] * 3 + c]) / 3), f = n[0] * d[0] + n[1] * d[1] + n[2] * d[2]; let k = 0;
      for (const w of [[1 / 3, 1 / 3, 1 / 3], [.8, .1, .1], [.1, .8, .1], [.1, .1, .8]]) { const x = w[0] * X[v[0]] + w[1] * X[v[1]] + w[2] * X[v[2]], y = w[0] * Y[v[0]] + w[1] * Y[v[1]] + w[2] * Y[v[2]], s = w[0] * D[v[0]] + w[1] * D[v[1]] + w[2] * D[v[2]]; if (s > z[(y | 0) * W + (x | 0)] - .004 - .008 * (1 - Math.abs(f))) k++; }
      if (k) { hisob[t] += k; old[t] += k * f; } }
  }
  if (fayl) writeFileSync(fayl, Buffer.from(Float32Array.from([...hisob, ...old]).buffer));
  return { korindi: (t, n = 1) => hisob[t] > n, ters: t => old[t] < 0 };
}
const atrof = (els, n) => els.flatMap((el, j) => Array.from({ length: n }, (_, i) => [i * 360 / n + j * 17, el]));
console.time('korinish');
const tash = korin('tash', t => guruh[t] !== 3, atrof([4, 22, 48], 14).concat([[0, 89], [30, -8], [150, -8], [210, -8], [330, -8]]));
const ichki = korin('ichki', t => guruh[t] === 0 || guruh[t] === 4, atrof([12, 32], 8).filter(([a]) => Math.abs(Math.sin(a * Math.PI / 180)) > .4));
const eshik = [1, 2].map(e => korin(`eshik${e}`, t => guruh[t] === e, atrof([0, 25], 10)));
const chark = korin('chark', t => guruh[t] === 3, [[0, 0], [25, 0], [-25, 0], [50, 5], [-50, 5], [0, 25], [0, -25], [0, 50], [70, 8], [-70, 8]].map(([a, e]) => [a + (GM[0] > 0 ? 90 : -90), e]), 900, 900);
console.timeEnd('korinish');

/* ── Siqish. Nuqtalar joyi va turi bo'yicha yelimlanadi (yopiq to'r yaxshi siqiladi). Normallar siqilgan yuzaning o'zidan
   qayta hisoblanadi: katta yuzaning ulushi katta, burchagi "qirra" dan o'tkir joyda qirra saqlanadi ── */
function siq(list, soni, { w = .5, ters = () => false, ko = [], mayda = 0, chek = .05, yel = .0006, qirra = 52, juft = false } = {}) {
  if (juft) { list = list.filter(t => [0, 1, 2].every(e => V[tri[t * 3 + e] * 3] >= 0)); soni /= 2; }
  const P = [], Q = [], C = [], I = [], bor = new Map(), uch = new Set();
  for (const t of list) {
    const f = ters(t) ? -1 : 1, id = (f > 0 ? [0, 1, 2] : [0, 2, 1]).map(e => { const i = tri[t * 3 + e], p = [V[i * 3], V[i * 3 + 1], V[i * 3 + 2]], key = `${p.map(x => Math.round(x / yel))}|${tur[t]}`; let at = bor.get(key); if (at === undefined) { at = C.length; bor.set(key, at); P.push(...p); Q.push(0, 0, 0); C.push(tur[t]); } for (let k = 0; k < 3; k++) Q[at * 3 + k] += N[i * 3 + k] * f; return at; });
    if (id[0] === id[1] || id[1] === id[2] || id[0] === id[2]) continue; const key = [...id].sort((a, b) => a - b).join(); if (uch.has(key)) continue; uch.add(key); I.push(...id);
  }
  for (let i = 0; i < Q.length; i += 3) { const l = Math.hypot(Q[i], Q[i + 1], Q[i + 2]) || 1; Q[i] /= l; Q[i + 1] /= l; Q[i + 2] /= l; }
  let p = new Float32Array(P), n = new Float32Array(Q); const uz = S.getScale(p, 3); let ix = new Uint32Array(I), xato = 0; if (mayda) ix = S.simplifyPrune(ix, p, 3, mayda / uz); const toza = ix.length / 3;
  if (soni && toza > soni) { const [m, e] = S.simplifyWithUpdate(ix, p, 3, n, 3, [w, w, w], null, soni * 3, chek, ['Permissive', ...ko]); ix = ix.subarray(0, m); xato = e; }
  for (let i = 0; i < p.length; i++) p[i] = Math.round(p[i] * 1000) / 1000;      // faylga 1 mm aniqlikda yoziladi, normal ham shunga mos bo'lsin
  if (juft) { // chap yarmi soddalashdi, o'ng yarmi — uning ko'zgudagi aksi: o'rtadagi chok (x = 0) aynan ustma-ust tushadi
    const m = C.length, qir = new Map(), chet = new Set(), at = new Map(), kim = i => { const k = `${p[i * 3]},${p[i * 3 + 1]},${p[i * 3 + 2]}`; if (!at.has(k)) at.set(k, i); return at.get(k); };
    for (let i = 0; i < ix.length; i++) { const a = kim(ix[i]), b = kim(ix[i % 3 === 2 ? i - 2 : i + 1]), k = a < b ? `${a},${b}` : `${b},${a}`; qir.set(k, (qir.get(k) ?? 0) + 1); } for (const [k, n] of qir) if (n === 1) k.split(',').forEach(i => chet.add(+i));
    const chok = i => P[i * 3] === 0 || p[i * 3] < .02 && chet.has(kim(i)), aks = i => chok(i) ? i : i + m, yarim = [], X = Array.from({ length: m }, (_, i) => chok(i) ? 0 : Math.max(0, p[i * 3]));
    for (let i = 0; i < ix.length; i += 3) { const v = [ix[i], ix[i + 1], ix[i + 2]]; if (!v.every(chok)) yarim.push(...v, aks(v[0]), aks(v[2]), aks(v[1])); }
    X.forEach((x, i) => { p[i * 3] = x; }); const teskari = a => Float32Array.from([...a, ...a.map((x, i) => i % 3 ? x : -x)]); p = teskari(p); n = teskari(n); C.push(...C); ix = new Uint32Array(yarim);
  }
  if (w >= .5 && !C.includes(T.oyna)) ix = qaytaBol(p, C, ix, n);
  const o = normallar(p, C, ix, qirra, w >= .5 && n), son = {}; for (let i = 0; i < o.i.length; i += 3) { const k = Object.keys(T)[o.c[o.i[i]]]; son[k] = (son[k] ?? 0) + 1; }
  console.log(`  ${list.length} → ${toza} → ${o.i.length / 3} uchburchak, ${o.c.length} nuqta, xato ${(xato * uz * 1000).toFixed(1)} mm`, JSON.stringify(son)); return o;
}
/* Balandligi 5 mm dan kichik (asl yuzadan og'ib qolgan bo'lsa 20 mm dan kichik) uchburchak qo'shnisi bilan qayta bo'linadi: (a b m) + (b a c) → (a m c) + (m b c).
   Aks holda m nuqta a–b qirraning ustida osilib qoladi va u yerda nuqtali qora chiziq ko'rinadi */
function qaytaBol(p, C, ix, asl) {
  const bir = new Map(), id = i => { const k = `${p[i * 3]},${p[i * 3 + 1]},${p[i * 3 + 2]}|${C[i]}`; if (!bir.has(k)) bir.set(k, i); return bir.get(k); }, U = [];
  for (let t = 0; t < ix.length; t += 3) { const v = [id(ix[t]), id(ix[t + 1]), id(ix[t + 2])]; if (v[0] !== v[1] && v[1] !== v[2] && v[0] !== v[2]) U.push(v); }
  const far = (a, b) => [0, 1, 2].map(k => p[a * 3 + k] - p[b * 3 + k]), kes = ([a, b, c]) => { const u = far(b, a), v = far(c, a); return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; }, uz = (a, b) => Math.hypot(...far(a, b)), bal = v => Math.hypot(...kes(v)) / Math.max(uz(v[0], v[1]), uz(v[1], v[2]), uz(v[2], v[0]));
  for (let marta = 0, n = 1; marta < 6 && n; marta++) {
    const Q = new Map(), band = new Set(), kalit = (a, b) => a < b ? `${a},${b}` : `${b},${a}`; n = 0; U.forEach((v, t) => { for (let e = 0; e < 3; e++) { const k = kalit(v[e], v[(e + 1) % 3]); (Q.get(k) ?? Q.set(k, []).get(k)).push(t); } });
    U.forEach((v, t) => { const h = bal(v); if (h > .02 || band.has(t)) return; if (h > .005) { const k = kes(v), a = [0, 1, 2].map(c => v.reduce((s, i) => s + asl[i * 3 + c], 0)); if (k[0] * a[0] + k[1] * a[1] + k[2] * a[2] > .8 * Math.hypot(...k) * Math.hypot(...a)) return; } let e = 0; for (let j = 1; j < 3; j++) if (uz(v[j], v[(j + 1) % 3]) > uz(v[e], v[(e + 1) % 3])) e = j; const m = v[(e + 2) % 3], q = Q.get(kalit(v[e], v[(e + 1) % 3])).filter(o => o !== t); if (q.length !== 1 || band.has(q[0])) return;
      const o = q[0], w = U[o], j = [0, 1, 2].find(j => w[j] !== v[e] && w[j] !== v[(e + 1) % 3]), c = w[j], x = w[(j + 1) % 3], y = w[(j + 2) % 3], yangi = [[x, m, c], [m, y, c]], N = kes(w), L = Math.hypot(...N); if (c === m) return;
      if (yangi.some(s => { const k = kes(s), l = Math.hypot(...k); return bal(s) <= Math.max(h * 1.5, .0004) || k[0] * N[0] + k[1] * N[1] + k[2] * N[2] < .5 * l * L; })) return; [U[t], U[o]] = yangi; band.add(t); band.add(o); n++; });
  }
  return new Uint32Array(U.flat());
}
/* asl — siqishdan qolgan asl normallar: ingichka uchburchak ag'darilib qolgan bo'lsa, yo'nalishi shulardan olinadi.
   Juda ingichkasi (kich) ham qoladi: tashlansa, o'rnida tirqish ko'rinadi. Yuzaga tik turgan ingichka devorcha esa tashlanadi: u faqat qora chiziq bo'lib ko'rinadi */
function normallar(p, C, ix, qirra, asl) {
  const nu = ix.length / 3, F = [], qosh = new Map(), out = { p: [], n: [], c: [], i: [] }, kor = new Map(), cos = Math.cos(qirra * Math.PI / 180), joyi = i => `${Math.round(p[i * 3] * 1e4)},${Math.round(p[i * 3 + 1] * 1e4)},${Math.round(p[i * 3 + 2] * 1e4)}|${C[i]}`;
  for (let t = 0; t < nu; t++) { const [a, b, c] = [ix[t * 3], ix[t * 3 + 1], ix[t * 3 + 2]].map(i => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m); const r = asl ? [0, 1, 2].map(k => [0, 1, 2].reduce((s, e) => s + asl[ix[t * 3 + e] * 3 + k], 0)) : [0, 0, 0], h = Math.hypot(...r) || 1, kich = asl && l < 1e-7, uzun = Math.max(Math.hypot(...u), Math.hypot(...v), Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2])), d = (m[0] * r[0] + m[1] * r[1] + m[2] * r[2]) / (h * l || 1); if (asl && !kich && h > 1 && Math.abs(d) < .3 && l / uzun < .005) { F.push([m, 0]); continue; } F.push(kich ? [r.map(v => v / h * 1e-7), 1e-7] : d < .45 && h > 1 ? [r.map(v => v / h * l * .2), l * .2] : [m, l]); if (d < 0 && h > 1) [ix[t * 3 + 1], ix[t * 3 + 2]] = [ix[t * 3 + 2], ix[t * 3 + 1]]; if (F[t][1] < 1e-9) continue; for (let e = 0; e < 3; e++) { const k = joyi(ix[t * 3 + e]); (qosh.get(k) ?? qosh.set(k, []).get(k)).push(t); } }
  for (let t = 0; t < nu; t++) { const [m, l] = F[t]; if (l < 1e-9) continue; for (let e = 0; e < 3; e++) { const i = ix[t * 3 + e], k = joyi(i), s = [0, 0, 0]; for (const o of qosh.get(k)) { const [q, r] = F[o]; if (q[0] * m[0] + q[1] * m[1] + q[2] * m[2] > cos * r * l) for (let c = 0; c < 3; c++) s[c] += q[c]; } const h = Math.hypot(...s) || 1, key = `${k}|${s.map(v => Math.round(v / h * 40))}`; let at = kor.get(key); if (at === undefined) { at = out.c.length; kor.set(key, at); out.p.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); out.n.push(s[0] / h, s[1] / h, s[2] / h); out.c.push(C[i]); } out.i.push(at); } }
  return out;
}
/* Shina: aylana kesim, n qirrali; o'qi x bo'ylab, tashqarisi s tomonda */
function shina(n, kes) {
  const b = chek(t => tur[t] === T.disk), r0 = (b[4] - b[1]) / 2 - .004, R = (G[4] - G[1]) / 2, w = (G[3] - G[0]) / 2, s = Math.sign(GM[0]), o = { p: [], n: [], c: [], i: [] }, L = [[r0, w * .80], [r0 + .012, w * .93], [(r0 + R) / 2, w], [R - .022, w * .90], [R, w * .68], [R, -w * .7], [R - .03, -w]].filter((_, j) => kes.includes(j));
  for (let j = 0; j < L.length; j++) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, [r, x] = L[j], [p, q] = [L[Math.max(0, j - 1)], L[Math.min(L.length - 1, j + 1)]], nx = p[0] - q[0], nr = q[1] - p[1], h = Math.hypot(nx, nr) || 1; o.p.push(GM[0] + s * x, GM[1] + Math.sin(a) * r, GM[2] + Math.cos(a) * r); o.n.push(-s * nx / h, -nr / h * Math.sin(a), -nr / h * Math.cos(a)); o.c.push(T.shina); }
  for (let j = 0; j < L.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; o.i.push(...(s > 0 ? [a, b, a + 1, a + 1, b, b + 1] : [a, a + 1, b, a + 1, b + 1, b])); } return o;
}
const birga = (...l) => { const r = { p: [], n: [], c: [], i: [] }; for (const o of l) { const e = r.c.length; r.p.push(...o.p); r.n.push(...o.n); r.c.push(...o.c); for (const i of o.i) r.i.push(i + e); } return r; };
const barcha = [...Array(nt).keys()], suril = (o, d) => { for (let i = 0; i < o.p.length; i++) o.p[i] -= d[i % 3]; return o; };
const kuz = barcha.filter(t => guruh[t] !== 3 && guruh[t] !== 4 && tash.korindi(t, 8)), gil = barcha.filter(t => guruh[t] === 3 && chark.korindi(t)), osh = barcha.filter(t => guruh[t] === 4 && tash.korindi(t) && !tash.ters(t));
/* Byudjet: { 'tur nomlari@panel': [uchburchak soni, shundan mayda bo'laklar tashlanadi (m)] }; har guruh alohida siqiladi, shunda salon kuzovning ulushini yeb qo'ymaydi */
function byudjet(list, ulush, ko) {
  const out = birga(...Object.entries(ulush).map(([nomlar, [soni, mayda]]) => { const [bir, p] = nomlar.split('@'), set = new Set(bir.split(' ').map(q => T[q])), r = p && new RegExp(p), o = siq(list.filter(t => set.has(tur[t]) && (!r || r.test(panel[t]))), soni, { ...ko, mayda, juft: /^kuzov@(b|c)/.test(nomlar), w: ko.w ?? (bir === 'oyna' ? 1.4 : p && !/bump/.test(p) ? .9 : .5) }); for (let i = 0; i < o.c.length; i++) if (o.c[i] === T.ostki) o.p[i * 3] *= .965; return o; })); console.log('  jami', out.i.length / 3); return out;
}
const tT = { ters: tash.ters }, tG = { ters: chark.ters, chek: .1 }, bolak = {
  orta: byudjet(kuz, { 'kuzov@bump_front': [480, .006], 'kuzov@bonnet': [120, .006], 'kuzov@chassis': [430, .008], 'kuzov@bump_rear': [280, .006], 'kuzov@boot': [130, .006], 'kuzov@door_[lr]f': [220, .006], 'kuzov@door_[lr]r': [170, .006], plastik: [300, .02], panjara: [110, .008], belgi: [30, .004], xrom: [150, .035], oyna: [90, .03], 'fara linza': [260, .015], 'stop stopoq stopdon': [300, .02], 'salon orindiq': [160, .05], ostki: [140, .05] }, tT),
  uzoq: birga(byudjet(barcha.filter(t => guruh[t] !== 3 && guruh[t] !== 4 && tash.korindi(t, 16)), { kuzov: [460, .03], plastik: [90, .06], panjara: [16, .05], belgi: [4, .02], oyna: [50, .05], 'fara linza': [36, .05], 'stop stopdon': [50, .05] }, { ...tT, w: .25, chek: .2, yel: .002 }), siq(osh, 24, { w: .1, chek: .5 })), oyna: siq(osh, 60),
  kuzov: byudjet(barcha.filter(t => guruh[t] === 0 && (tash.korindi(t, 4) || ichki.korindi(t))), { 'kuzov@bump_front': [1060, .003], 'kuzov@bonnet': [260, .003], 'kuzov@chassis': [900, .004], 'kuzov@bump_rear': [540, .003], 'kuzov@boot': [280, .003], 'kuzov@door': [660, .003], 'plastik@door': [420, .008], 'plastik@fara': [120, .012], 'plastik@(chassis|bump|lamp|Fender|interior|freio)': [420, .010], panjara: [620, .002], belgi: [110, .003], xrom: [420, .035], oyna: [220, .01], 'fara linza': [1100, .006], 'stop stopoq stopdon': [1000, .008], 'salon orindiq': [2200, .01], ostki: [400, .01] }, { ters: t => tash.korindi(t) ? tash.ters(t) : ichki.ters(t) }),
  eshik1: byudjet(barcha.filter(t => guruh[t] === 1 && eshik[0].korindi(t)), { kuzov: [680, .002], plastik: [420, .008], oyna: [50, .01] }, { ters: eshik[0].ters }), eshik2: byudjet(barcha.filter(t => guruh[t] === 2 && eshik[1].korindi(t)), { kuzov: [680, .002], plastik: [420, .008], oyna: [50, .01] }, { ters: eshik[1].ters }),
  chark: suril(birga(byudjet(gil, { disk: [1100, .002] }, tG), shina(32, [0, 1, 2, 3, 4, 5, 6])), GM), chark2: suril(birga(byudjet(gil, { disk: [300, .006] }, tG), shina(18, [0, 2, 4, 5])), GM), chark3: suril(birga(byudjet(gil, { disk: [16, .02] }, { ...tG, w: .03, chek: 1 }), shina(10, [0, 4, 6])), GM),
};

/* ── Yozish: nuqta 1 mm aniqlikda, normal 2 bayt (sakkizyoq), indeks "eng katta raqamdan farq" ko'rinishida ── */
function tartib(o) { const at = new Map(), r = { p: [], n: [], c: [], i: [] }; for (const i of o.i) { let v = at.get(i); if (v === undefined) { v = r.c.length; at.set(i, v); r.p.push(o.p[i * 3], o.p[i * 3 + 1], o.p[i * 3 + 2]); r.n.push(o.n[i * 3], o.n[i * 3 + 1], o.n[i * 3 + 2]); r.c.push(o.c[i]); } r.i.push(v); } return r; }
const buf = [], bosh = { chark: [Math.abs(GM[0]), GM[1], G[4] - G[1], G[3] - G[0]].map(v => +v.toFixed(3)), bolak: {} }, var_ = v => { while (v > 127) { buf.push(v & 127 | 128); v >>>= 7; } buf.push(v); }, zig = v => var_(v < 0 ? -v * 2 - 1 : v * 2);
for (const [k, x] of Object.entries(bolak)) {
  const o = tartib(x);
  bosh.bolak[k] = [buf.length, o.c.length, o.i.length]; for (let c = 0; c < 3; c++) { let e = 0; for (let v = 0; v < o.c.length; v++) { const q = Math.round(o.p[v * 3 + c] * 1000); zig(q - e); e = q; } }
  for (let v = 0; v < o.c.length; v++) { let [x, y, z] = [o.n[v * 3], o.n[v * 3 + 1], o.n[v * 3 + 2]]; const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= l; y /= l; z /= l; if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)]; buf.push(Math.round(x * 127) & 255, Math.round(y * 127) & 255); }
  buf.push(...o.c); let top = 0; for (const i of o.i) { var_(top - i); if (i === top) top++; }
}
const h = Buffer.from(JSON.stringify(bosh)), len = Buffer.alloc(4); len.writeUInt32LE(h.length); writeFileSync(NATIJA, Buffer.concat([len, h, Buffer.from(buf)])); console.log(JSON.stringify(bosh), `${((h.length + buf.length) / 1024).toFixed(0)} KB`);
