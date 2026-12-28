// Tayyor 3D modelni (glTF) o'yin uchun yengillashtiradi: ko'rinmaydigan ichki yuzalarni tashlaydi, qolganini
// shaklini saqlab bir necha xil aniqlikka siqadi va src/malumot/<nom>.bin ga yozadi. O'yin yig'ilishida kerak emas,
// faqat model almashganda ishlatiladi. Har modelning o'z sozlamasi asboblar/modellar/<nom>.mjs da:
//   node asboblar/model-yengil.mjs <nom> <glTF papkasi> <meshoptimizer/meshopt_simplifier.js>
// silliq: true — nuqta normallari to'g'ri model: qirrasiz nuqtalarda ular saqlanadi, bo'yoqda aks silliq chiqadi
// Sozlamadagi tekis: true — nuqta normallari buzuq model, teng: true — uchburchaklar bir tekis kattalikda siqiladi (zich to'rli modelda ingichka soyalar qolmaydi)
// ROYXAT=20 bilan: hech narsa yozmaydi, har qismning 20 ta eng katta bo'lagini qutisi (metrda) va turi bilan ko'rsatadi
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [, , NOM, PAPKA, SIQUVCHI] = process.argv, NATIJA = new URL(`../src/malumot/${NOM}.bin`, import.meta.url), { MeshoptSimplifier: S } = await import(pathToFileURL(resolve(SIQUVCHI)).href); await S.ready;

/* ── Bo'yoq turlari: o'yindagi rangi src/js/21a-yengil-mashinalar.js da ── */
const T = { kuzov: 0, plastik: 1, panjara: 2, xrom: 3, oyna: 4, belgi: 5, fara: 6, linza: 7, stop: 8, stopoq: 9, shina: 10, disk: 11, salon: 12, orindiq: 13, stopdon: 14, ostki: 15, peshoyna: 16, burilish: 17, charm: 18 }, MODEL = (await import(`./modellar/${NOM}.mjs`)).default(T);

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

/* ── Metrga o'tkazish: old +Z, yer y = 0, o'rtasi z = 0. Har material yopishgan bo'laklarga ajratiladi, turini modelning sozlamasi aytadi ── */
const V = [], N = [], tri = [], tur = [], guruh = [], panel = [];      // guruh: 0 kuzov, 1 chap old eshik (+X), 2 o'ng old eshik, 3 g'ildirak, 4 old oyna
const { K, YER, X = 0, Z = 0, yon = 1, burch = yon < 0 ? 180 : 0 } = MODEL, CB = yon < 0 ? -1 : Math.cos(burch * Math.PI / 180), SB = yon < 0 ? 0 : Math.sin(burch * Math.PI / 180), ROYXAT = process.env.ROYXAT, ZICH = 1000 / (MODEL.yopish ?? .5);      // yon = -1: asl modelning oldi -Z ga qaragan; burch — boshqa tomonga qaragan bo'lsa, gradus; yopish — shu masofadan (mm) yaqin nuqtalar bitta bo'lak hisoblanadi; qirrali — nomi mos qismlarda o'tkir qirra ham bo'lakni ajratadi (tegib turgan panellar)
const oraliq = (a, b, u) => { const at = V.length / 3; for (let c = 0; c < 3; c++) { V.push(V[a * 3 + c] + (V[b * 3 + c] - V[a * 3 + c]) * u); N.push(N[a * 3 + c] + (N[b * 3 + c] - N[a * 3 + c]) * u); } return at; }, orta = (v, c) => (V[v[0] * 3 + c] + V[v[1] * 3 + c] + V[v[2] * 3 + c]) / 3;
/* Eshigi kuzovga yopishgan modellar uchun: MODEL.eshik — old eshikning yondan ko'rinishdagi chizig'i [[z, y], …]. Uchburchaklar shu chiziq bo'ylab bo'linadi,
   ichidagisi eshik bo'ladi. Avval ko'pburchak uchlari uchburchak ichiga qo'yiladi, keyin har kesma bilan bo'linadi: qo'shni uchburchaklar bir xil bo'linadi, tirqish qolmaydi */
const POL = MODEL.eshik ?? [], ichida = (z, y) => { let r = false; for (let i = 0, j = POL.length - 1; i < POL.length; j = i++) { const [a, b] = POL[i], [c, d] = POL[j]; if (b > y !== d > y && z < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };
const eshikda = v => { const x = orta(v, 0); return Math.abs(x) > .3 && ichida(orta(v, 2), orta(v, 1)) ? x > 0 ? 1 : 2 : 0; };
function kesim(v) {
  let L = [v]; if (Math.abs(orta(v, 0)) < .3) return L; const Zq = i => V[i * 3 + 2], Yq = i => V[i * 3 + 1];
  for (const [z, y] of POL) L = L.flatMap(t => { const [a, b, c] = t, D = (Zq(b) - Zq(a)) * (Yq(c) - Yq(a)) - (Zq(c) - Zq(a)) * (Yq(b) - Yq(a)); if (Math.abs(D) < 1e-9) return [t]; const u = ((z - Zq(a)) * (Yq(c) - Yq(a)) - (Zq(c) - Zq(a)) * (y - Yq(a))) / D, w = ((Zq(b) - Zq(a)) * (y - Yq(a)) - (z - Zq(a)) * (Yq(b) - Yq(a))) / D; if (u < 1e-3 || w < 1e-3 || u + w > .999) return [t]; const d = oraliq(b, c, w / (u + w)), e = oraliq(a, d, u + w); return [[e, a, b], [e, b, c], [e, c, a]]; });
  for (let j = 0; j < POL.length; j++) { const [z0, y0] = POL[j], [z1, y1] = POL[(j + 1) % POL.length], h = Math.hypot(z1 - z0, y1 - y0), far = i => { const d = ((Zq(i) - z0) * (y1 - y0) - (Yq(i) - y0) * (z1 - z0)) / h; return Math.abs(d) < 2e-4 ? 0 : d; };
    const nuqta = (a, b) => { const [p, q] = a < b ? [a, b] : [b, a], d = far(p), e = far(q); if (d * e >= 0) return -1; const u = d / (d - e), z = Zq(p) + (Zq(q) - Zq(p)) * u, y = Yq(p) + (Yq(q) - Yq(p)) * u, s = ((z - z0) * (z1 - z0) + (y - y0) * (y1 - y0)) / h; return s < -1e-4 || s > h + 1e-4 ? -1 : oraliq(p, q, u); };
    L = L.flatMap(t => { const k = [0, 1, 2].map(e => nuqta(t[e], t[(e + 1) % 3])), n = k.filter(i => i >= 0).length; if (!n) return [t];
      if (n === 1) { const e = k.findIndex(i => i >= 0), [a, b, c] = [t[e], t[(e + 1) % 3], t[(e + 2) % 3]]; return [[a, k[e], c], [k[e], b, c]]; }
      const e = [0, 1, 2].find(e => k[e] >= 0 && k[(e + 2) % 3] >= 0), [a, b, c] = [t[e], t[(e + 1) % 3], t[(e + 2) % 3]], d = k[e], f = k[(e + 2) % 3]; return [[a, d, f], [d, b, c], [d, c, f]]; }); }
  return L;
}
for (const { ota, nom, m, p } of xom) {
  if ((p.mode ?? 4) !== 4) continue;               // faqat uchburchaklar
  const qisqa = nom.replace(/^([^/]+)\/\1_/, '$1/').replace(/_0$/, ''), mat = g.materials[p.material]?.name ?? '';
  const P = oqi(p.attributes.POSITION), Q = oqi(p.attributes.NORMAL), I = oqi(p.indices), o = V.length / 3, det = Math.sign(m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]));
  const qirrali = MODEL.qirrali?.test(qisqa), id = new Map(), ildiz = [], kim = [], top = i => { while (ildiz[i] !== i) i = ildiz[i] = ildiz[ildiz[i]]; return i; }, quti = new Map();
  for (let i = 0; i < P.length; i += 3) { const f = (a, w) => [0, 1, 2].map(r => m[r] * a[i] + m[4 + r] * a[i + 1] + m[8 + r] * a[i + 2] + w * m[12 + r]), v = f(P, 1), n = f(Q, 0), l = Math.hypot(...n) || 1, ox = (CB * v[0] + SB * v[2]) * K + X, x = [Math.abs(ox) < .004 * Math.min(K, 1) ? 0 : ox, (v[1] + YER) * K, (CB * v[2] - SB * v[0]) * K + Z], k = x.map(c => Math.round(c * ZICH)).join() + (qirrali ? '|' + n.map(c => Math.round(c / l * 20)) : ''); V.push(...x); N.push((CB * n[0] + SB * n[2]) / l * det, n[1] / l * det, (CB * n[2] - SB * n[0]) / l * det); if (!id.has(k)) { id.set(k, ildiz.length); ildiz.push(ildiz.length); } kim.push(id.get(k)); }
  for (let i = 0; i < I.length; i += 3) { const a = top(kim[I[i]]); ildiz[top(kim[I[i + 1]])] = a; ildiz[top(kim[I[i + 2]])] = top(a); }
  for (let i = 0; i < I.length; i++) { const r = top(kim[I[i]]), q = quti.get(r) ?? quti.set(r, [9, 9, 9, -9, -9, -9]).get(r); for (let c = 0; c < 3; c++) { const v = V[(o + I[i]) * 3 + c]; q[c] = Math.min(q[c], v); q[c + 3] = Math.max(q[c + 3], v); } }
  const sinf = new Map(); for (const [r, q] of quti) sinf.set(r, MODEL.sinf({ ota, qisqa, mat, q }));      // [turi, guruhi, panel nomi] yoki null — tashlanadi
  if (MODEL.kuzov) { const [sy, dy] = MODEL.kuzov, bor = new Set(I); for (const i of bor) { const s = sinf.get(top(kim[i])); if (s && s[1] !== 3) V[(o + i) * 3 + 1] = V[(o + i) * 3 + 1] * sy + dy; } }      // g'ildirakdan boshqa hammasi: [bo'yiga cho'zish, ko'tarish]
  if (ROYXAT) { const n = new Map(); for (let i = 0; i < I.length; i += 3) { const r = top(kim[I[i]]); n.set(r, (n.get(r) ?? 0) + 1); } console.log(`## ${qisqa} [${mat}] ${I.length / 3}`); for (const [r, c] of [...n].sort((a, b) => b[1] - a[1]).slice(0, +ROYXAT)) console.log('  ', c, quti.get(r).map(v => v.toFixed(2)).join(' '), sinf.get(r)?.join(' ') ?? '-'); }
  for (let i = 0; i < I.length; i += 3) {
    const s = sinf.get(top(kim[I[i]])); if (!s) continue; const qosh = v => { for (const u of s[3] ? kesim(v) : [v]) { const e = s[3] && eshikda(u); tri.push(...u); tur.push(typeof s[0] === 'function' ? s[0](orta(u, 1), orta(u, 2)) : s[0]); guruh.push(e || s[1]); panel.push(e ? 'eshik' : s[2]); } }, v = (det > 0 ? [I[i], I[i + 1], I[i + 2]] : [I[i], I[i + 2], I[i + 1]]).map(k => k + o), x = v.map(k => V[k * 3]);
    if (s[0] !== T.kuzov || Math.min(...x) >= 0 || Math.max(...x) <= 0) { qosh(v); continue; }
    const kes = (a, b) => { const at = oraliq(a, b, V[a * 3] / (V[a * 3] - V[b * 3])); V[at * 3] = 0; return at; };      // o'rtadan o'tgan uchburchak x = 0 da bo'linadi
    const nol = x.indexOf(0), e = nol >= 0 ? nol : [0, 1, 2].find(e => Math.sign(x[e]) !== Math.sign(x[(e + 1) % 3]) && Math.sign(x[e]) !== Math.sign(x[(e + 2) % 3])), [a, b, c] = [v[e], v[(e + 1) % 3], v[(e + 2) % 3]];
    if (nol >= 0) { const d = kes(b, c); qosh([a, b, d]); qosh([a, d, c]); } else { const d = kes(a, b), f = kes(a, c); qosh([a, d, f]); qosh([d, b, c]); qosh([d, c, f]); }
  }
}
if (ROYXAT) process.exit(0);
/* Modelda yo'q narsalar: MODEL.qoshimcha — [turi, guruhi, panel, [x0, y0, z0, x1, y1, z1], tepasi z bo'ylab siljishi, ichi ko'rinadigan (true) yoki tashqi quti] */
const yuza = (P, n, [t, g, p]) => { const at = V.length / 3; for (const q of P) { V.push(...q); N.push(...n); } for (let i = 2; i < P.length; i++) { tri.push(at, at + i - 1, at + i); tur.push(t); guruh.push(g); panel.push(p); } };
for (const [t, g, p, [x0, y0, z0, x1, y1, z1], d = 0, ich = false] of MODEL.qoshimcha ?? []) {
  const U = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0 + d], [x1, y1, z0 + d], [x1, y1, z1 + d], [x0, y1, z1 + d]], h = Math.hypot(d, y1 - y0), s = ich ? -1 : 1;
  for (const [a, n] of [[[0, 1, 2, 3], [0, -1, 0]], [[7, 6, 5, 4], [0, 1, 0]], [[4, 5, 1, 0], [0, d / h, -(y1 - y0) / h]], [[3, 2, 6, 7], [0, -d / h, (y1 - y0) / h]], [[0, 3, 7, 4], [-1, 0, 0]], [[1, 5, 6, 2], [1, 0, 0]]]) yuza((ich ? [...a].reverse() : a).map(i => U[i]), n.map(v => v * s), [t, g, p]);
}
if (MODEL.astar) { // kesib olingan eshikning ichki qoplamasi: tashqi yuzasining ichkariga surilgan nusxasi
  const n = tur.length, [ich, past, baland] = MODEL.astar; for (let t = 0; t < n; t++) if ((guruh[t] === 1 || guruh[t] === 2) && panel[t] === 'eshik' && tur[t] === T.kuzov) { const s = guruh[t] === 1 ? 1 : -1, v = [0, 1, 2].map(e => tri[t * 3 + e]); if (v.some(i => N[i * 3] * s < .25) || orta(v, 1) < past || orta(v, 1) > baland) continue; const at = V.length / 3; for (const i of v) { V.push(V[i * 3] - s * ich, V[i * 3 + 1], V[i * 3 + 2]); N.push(-N[i * 3], -N[i * 3 + 1], -N[i * 3 + 2]); } tri.push(at, at + 2, at + 1); tur.push(T.salon); guruh.push(guruh[t]); panel.push('astar'); }
}
const nt = tur.length; const chek = (f, a = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]) => { for (let i = 0; i < nt; i++) if (f(i)) for (let e = 0; e < 3; e++) for (let c = 0; c < 3; c++) { const v = V[tri[i * 3 + e] * 3 + c]; a[c] = Math.min(a[c], v); a[c + 3] = Math.max(a[c + 3], v); } return a.map(v => +v.toFixed(3)); };
console.log('uchburchak', nt, 'kuzov', chek(i => tur[i] === T.kuzov && guruh[i] === 0), "g'ildirak", chek(i => guruh[i] === 3), 'eshik', chek(i => guruh[i] === 1), 'oyna', chek(i => guruh[i] === 4));
if (MODEL.belgi) { // Panjara ichidagi kichik bo'lak — Chevrolet belgisi: tilla rang
  const id = new Map(), ota = [], top = i => { while (ota[i] !== i) i = ota[i] = ota[ota[i]]; return i; }, nuq = i => { const k = [0, 1, 2].map(c => Math.round(V[i * 3 + c] * 5e3)).join(); let x = id.get(k); if (x === undefined) { x = ota.length; ota.push(x); id.set(k, x); } return x; }, L = [...Array(nt).keys()].filter(t => tur[t] === T.panjara);
  for (const t of L) { const a = nuq(tri[t * 3]); for (const e of [1, 2]) ota[top(nuq(tri[t * 3 + e]))] = top(a); } const quti = new Map(); for (const t of L) { const r = top(nuq(tri[t * 3])), q = quti.get(r) ?? quti.set(r, [9, -9]).get(r); for (let e = 0; e < 3; e++) { const x = V[tri[t * 3 + e] * 3]; q[0] = Math.min(q[0], x); q[1] = Math.max(q[1], x); } }
  let n = 0; for (const t of L) { const [a, b] = quti.get(top(nuq(tri[t * 3]))); if (Math.abs(a + b) < .02 && b - a < .30) { tur[t] = T.belgi; n++; } } console.log('belgi', n);
}
const G = chek(i => guruh[i] === 3), GM = [(G[0] + G[3]) / 2, (G[1] + G[4]) / 2, (G[2] + G[5]) / 2];

/* ── Ko'rinadigan yuzalar: har tomondan chuqurlik xaritasi chiziladi, uchburchakning birorta nuqtasi ko'rinsa — qoladi ── */
/* Uchburchakning qaysi yuzi ko'rinishi nuqta normallaridan bilinadi. Ular teskari yozilgan modellarda (MODEL.tekis) — uchburchak tekisligidan */
const tekis = t => { const [a, b, c] = [0, 1, 2].map(e => tri[t * 3 + e] * 3), u = [0, 1, 2].map(k => V[b + k] - V[a + k]), w = [0, 1, 2].map(k => V[c + k] - V[a + k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n); return MODEL.tekis && l > 1e-12 ? n.map(x => x / l) : [0, 1, 2].map(k => (N[a + k] + N[b + k] + N[c + k]) / 3); };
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
    for (const t of bor) { const v = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]], n = tekis(t), f = n[0] * d[0] + n[1] * d[1] + n[2] * d[2]; let k = 0;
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
  const P = [], Q = [], C = [], I = [], Z = [], bor = new Map(), uch = new Set();
  for (const t of list) {
    const f = ters(t) ? -1 : 1, g = tekis(t), id = (f > 0 ? [0, 1, 2] : [0, 2, 1]).map(e => { const i = tri[t * 3 + e], p = [V[i * 3], V[i * 3 + 1], V[i * 3 + 2]], key = `${p.map(x => Math.round(x / yel))}|${tur[t]}`; let at = bor.get(key); if (at === undefined) { at = C.length; bor.set(key, at); P.push(...p); Q.push(0, 0, 0); Z.push(0); C.push(tur[t]); } const s = MODEL.tekis && N[i * 3] * g[0] + N[i * 3 + 1] * g[1] + N[i * 3 + 2] * g[2] < 0 ? -f : f; for (let k = 0; k < 3; k++) Q[at * 3 + k] += N[i * 3 + k] * s; Z[at]++; return at; });
    if (id[0] === id[1] || id[1] === id[2] || id[0] === id[2]) continue; const key = [...id].sort((a, b) => a - b).join(); if (uch.has(key)) continue; uch.add(key); I.push(...id);
  }
  for (let i = 0; i < Q.length; i += 3) { const l = Math.hypot(Q[i], Q[i + 1], Q[i + 2]) || 1; Z[i / 3] = l > .88 * Z[i / 3]; Q[i] /= l; Q[i + 1] /= l; Q[i + 2] /= l; }
  let p = new Float32Array(P), n = new Float32Array(Q); const uz = S.getScale(p, 3); let ix = new Uint32Array(I), xato = 0; if (mayda) ix = S.simplifyPrune(ix, p, 3, mayda / uz); const toza = ix.length / 3;
  if (soni && toza > soni) { const [m, e] = S.simplifyWithUpdate(ix, p, 3, n, 3, [w, w, w], null, soni * 3, chek, ['Permissive', ...ko]); ix = ix.subarray(0, m); xato = e; }
  for (let i = 0; i < p.length; i++) p[i] = Math.round(p[i] * 1000) / 1000;      // faylga 1 mm aniqlikda yoziladi, normal ham shunga mos bo'lsin
  if (juft) { // chap yarmi soddalashdi, o'ng yarmi — uning ko'zgudagi aksi: o'rtadagi chok (x = 0) aynan ustma-ust tushadi
    const m = C.length, qir = new Map(), chet = new Set(), at = new Map(), kim = i => { const k = `${p[i * 3]},${p[i * 3 + 1]},${p[i * 3 + 2]}`; if (!at.has(k)) at.set(k, i); return at.get(k); };
    for (let i = 0; i < ix.length; i++) { const a = kim(ix[i]), b = kim(ix[i % 3 === 2 ? i - 2 : i + 1]), k = a < b ? `${a},${b}` : `${b},${a}`; qir.set(k, (qir.get(k) ?? 0) + 1); } for (const [k, n] of qir) if (n === 1) k.split(',').forEach(i => chet.add(+i));
    const chok = i => P[i * 3] === 0 || p[i * 3] < .02 && chet.has(kim(i)), aks = i => chok(i) ? i : i + m, yarim = [], X = Array.from({ length: m }, (_, i) => chok(i) ? 0 : Math.max(0, p[i * 3]));
    for (let i = 0; i < ix.length; i += 3) { const v = [ix[i], ix[i + 1], ix[i + 2]]; if (!v.every(chok)) yarim.push(...v, aks(v[0]), aks(v[2]), aks(v[1])); }
    X.forEach((x, i) => { p[i * 3] = x; }); const teskari = a => Float32Array.from([...a, ...a.map((x, i) => i % 3 ? x : -x)]); p = teskari(p); n = teskari(n); C.push(...C); Z.push(...Z); ix = new Uint32Array(yarim);
  }
  if (w >= .5 && !C.includes(T.oyna)) ix = qaytaBol(p, C, ix, n);
  const o = normallar(p, C, ix, qirra, w >= .5 && n, MODEL.silliq && Z), son = {}; for (let i = 0; i < o.i.length; i += 3) { const k = Object.keys(T)[o.c[o.i[i]]]; son[k] = (son[k] ?? 0) + 1; }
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
function normallar(p, C, ix, qirra, asl, silliq) {
  const nu = ix.length / 3, F = [], qosh = new Map(), out = { p: [], n: [], c: [], i: [] }, kor = new Map(), cos = Math.cos(qirra * Math.PI / 180), joyi = i => `${Math.round(p[i * 3] * 1e4)},${Math.round(p[i * 3 + 1] * 1e4)},${Math.round(p[i * 3 + 2] * 1e4)}|${C[i]}`;
  for (let t = 0; t < nu; t++) { const [a, b, c] = [ix[t * 3], ix[t * 3 + 1], ix[t * 3 + 2]].map(i => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m); const r = asl ? [0, 1, 2].map(k => [0, 1, 2].reduce((s, e) => s + asl[ix[t * 3 + e] * 3 + k], 0)) : [0, 0, 0], h = Math.hypot(...r) || 1, kich = asl && l < 1e-7, uzun = Math.max(Math.hypot(...u), Math.hypot(...v), Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2])), d = (m[0] * r[0] + m[1] * r[1] + m[2] * r[2]) / (h * l || 1); if (asl && !kich && h > 1 && Math.abs(d) < .3 && l / uzun < .005) { F.push([m, 0]); continue; } F.push(kich ? [r.map(v => v / h * 1e-7), 1e-7] : d < .45 && h > 1 ? [r.map(v => v / h * l * .2), l * .2] : [m, l]); if (d < 0 && h > 1) [ix[t * 3 + 1], ix[t * 3 + 2]] = [ix[t * 3 + 2], ix[t * 3 + 1]]; if (F[t][1] < 1e-9) continue; for (let e = 0; e < 3; e++) { const k = joyi(ix[t * 3 + e]); (qosh.get(k) ?? qosh.set(k, []).get(k)).push(t); } }
  for (let t = 0; t < nu; t++) { const [m, l] = F[t]; if (l < 1e-9) continue; for (let e = 0; e < 3; e++) { const i = ix[t * 3 + e], k = joyi(i), s = [0, 0, 0]; for (const o of qosh.get(k)) { const [q, r] = F[o]; if (q[0] * m[0] + q[1] * m[1] + q[2] * m[2] > cos * r * l) for (let c = 0; c < 3; c++) s[c] += q[c]; }
    if (asl && silliq?.[i]) { const a = [0, 1, 2].map(c => asl[i * 3 + c]), H = Math.hypot(...a); if (H > .5 && a[0] * m[0] + a[1] * m[1] + a[2] * m[2] > .5 * H * l) for (let c = 0; c < 3; c++) s[c] = a[c] / H; }      // asl modelda silliq nuqta: uning normali siqilgan yuzanikidan aniqroq
    const h = Math.hypot(...s) || 1, key = `${k}|${s.map(v => Math.round(v / h * 40))}`; let at = kor.get(key); if (at === undefined) { at = out.c.length; kor.set(key, at); out.p.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); out.n.push(s[0] / h, s[1] / h, s[2] / h); out.c.push(C[i]); } out.i.push(at); } }
  return out;
}
/* Shina: aylana kesim, n qirrali; o'qi x bo'ylab, tashqarisi s tomonda */
function shina(n, kes) {
  const b = chek(t => tur[t] === T.disk && guruh[t] === 3), r0 = (b[4] - b[1]) / 2 - .004, R = (G[4] - G[1]) / 2, w = (G[3] - G[0]) / 2, s = Math.sign(GM[0]), o = { p: [], n: [], c: [], i: [] }, L = [[r0, w * .80], [r0 + .012, w * .93], [(r0 + R) / 2, w], [R - .022, w * .90], [R, w * .68], [R, -w * .7], [R - .03, -w]].filter((_, j) => kes.includes(j));
  for (let j = 0; j < L.length; j++) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, [r, x] = L[j], [p, q] = [L[Math.max(0, j - 1)], L[Math.min(L.length - 1, j + 1)]], nx = p[0] - q[0], nr = q[1] - p[1], h = Math.hypot(nx, nr) || 1; o.p.push(GM[0] + s * x, GM[1] + Math.sin(a) * r, GM[2] + Math.cos(a) * r); o.n.push(-s * nx / h, -nr / h * Math.sin(a), -nr / h * Math.cos(a)); o.c.push(T.shina); }
  for (let j = 0; j < L.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; o.i.push(...(s > 0 ? [a, b, a + 1, a + 1, b, b + 1] : [a, a + 1, b, a + 1, b + 1, b])); } return o;
}
/* Tasma: MODEL.chok — kuzovdagi chiziqlar [[z, y], …] (eshik choki va hokazo), eni 6 mm; MODEL.naqsh — [turi, [[z, y] × 4]] rangli yo'l. Siqilgan yuzaning ustiga yotqiziladi */
function tasma(o) {
  const P = i => [o.p[i * 3], o.p[i * 3 + 1], o.p[i * 3 + 2]], ust = (z, y, s) => { let m = null; for (let t = 0; t < o.i.length; t += 3) { const [a, b, c] = [P(o.i[t]), P(o.i[t + 1]), P(o.i[t + 2])]; if (a[0] * s < .2 && b[0] * s < .2) continue; const D = (b[2] - a[2]) * (c[1] - a[1]) - (c[2] - a[2]) * (b[1] - a[1]); if (Math.abs(D) < 1e-10) continue; const u = ((z - a[2]) * (c[1] - a[1]) - (c[2] - a[2]) * (y - a[1])) / D, w = ((b[2] - a[2]) * (y - a[1]) - (z - a[2]) * (b[1] - a[1])) / D; if (u < -.001 || w < -.001 || u + w > 1.001) continue; const x = (a[0] + u * (b[0] - a[0]) + w * (c[0] - a[0])) * s; if (m === null || x > m) m = x; } return m; }, r = { p: [], n: [], c: [], i: [] };
  const yol = (t, juftlar, k) => { for (const s of [1, -1]) { let old = -1; for (const [[z0, y0], [z1, y1]] of juftlar) { const a = ust(z0, y0, s), b = ust(z1, y1, s); if (a === null || b === null) { old = -1; continue; } const at = r.c.length, h = Math.hypot(y1 - y0, b - a) || 1; for (const [x, y, z] of [[a, y0, z0], [b, y1, z1]]) { r.p.push(s * (x + k), y, z); r.n.push(s, 0, 0); r.c.push(t); } if (old >= 0) r.i.push(...(s > 0 ? [old, at, old + 1, old + 1, at, at + 1] : [old, old + 1, at, old + 1, at + 1, at])); old = at; } } };
  const zich = (L, q) => L.flatMap((a, i) => { const b = L[i + 1]; if (!b) return [a]; const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / q); return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
  for (const L of MODEL.chok ?? []) { const Q = zich(L, .055); yol(T.panjara, Q.map((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / h * .003, (b[0] - a[0]) / h * .003]; return [[p[0] - n[0], p[1] - n[1]], [p[0] + n[0], p[1] + n[1]]]; }), .0025); }
  for (const [t, [a, b, c, d]] of MODEL.naqsh ?? []) { const A = zich([a, b], .12), n = A.length - 1; yol(t, A.map((p, i) => [[d[0] + (c[0] - d[0]) * i / n, d[1] + (c[1] - d[1]) * i / n], p]), .003); }
  return r;
}
/* Uch o'lchamli choklar: papkada choklar.json bo'lsa (modellar/choklarni-yop.py yozadi), har chiziq siqilgan yuzaning eng yaqin joyiga yotqiziladi */
const CHOK3 = existsSync(`${PAPKA}/choklar.json`) ? [...JSON.parse(readFileSync(`${PAPKA}/choklar.json`)), ...MODEL.chok3 ?? []] : null;
function chok3(o, eni = .0055, balandlik = .0018) {
  const ayir = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], kop3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nq = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], bir = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, r = { p: [], n: [], c: [], i: [] }, U = [];
  for (let t = 0; t < o.i.length; t += 3) { if (o.c[o.i[t]] !== T.kuzov) continue; const [a, b, c] = [0, 1, 2].map(e => [0, 1, 2].map(k => o.p[o.i[t + e] * 3 + k])), u = ayir(b, a), v = ayir(c, a), n = kop3(u, v); if (Math.hypot(...n) > 1e-9) U.push({ a, u, v, n: bir(n), q: [0, 1, 2].map(k => [Math.min(a[k], b[k], c[k]) - .03, Math.max(a[k], b[k], c[k]) + .03]) }); }
  const yuzada = p => { let m = null; for (const { a, u, v, n, q } of U) { if (q.some(([x, y], k) => p[k] < x || p[k] > y)) continue; const w = ayir(p, a), h = nq(w, n), f = [w[0] - n[0] * h, w[1] - n[1] * h, w[2] - n[2] * h], uu = nq(u, u), uv = nq(u, v), vv = nq(v, v), d = uu * vv - uv * uv, s = (nq(f, u) * vv - nq(f, v) * uv) / d, t = (nq(f, v) * uu - nq(f, u) * uv) / d; if (s < -.02 || t < -.02 || s + t > 1.02 || Math.abs(h) > .03) continue; if (!m || Math.abs(h) < Math.abs(m.h)) m = { h, n, p: [p[0] - n[0] * h, p[1] - n[1] * h, p[2] - n[2] * h] }; } return m; };
  for (const L of CHOK3) {
    const Q = L.flatMap((a, i) => { const b = L[i + 1]; if (!b) return [a]; const n = Math.ceil(Math.hypot(...ayir(b, a)) / .07); return Array.from({ length: n }, (_, k) => a.map((v, c) => v + (b[c] - v) * k / n)); }), H = Q.map(yuzada); let old = -1;
    Q.forEach((_, i) => { const h = H[i]; if (!h) { old = -1; return; } const y = bir(ayir(Q[Math.min(Q.length - 1, i + 1)], Q[Math.max(0, i - 1)])), e = bir(kop3(y, h.n)), at = r.c.length; for (const s of [1, -1]) { r.p.push(...h.p.map((v, k) => v + e[k] * s * eni / 2 + h.n[k] * balandlik)); r.n.push(...h.n); r.c.push(T.panjara); } if (old >= 0) r.i.push(old, at, old + 1, old + 1, at, at + 1); old = at; });
  }
  return r;
}
const birga = (...l) => { const r = { p: [], n: [], c: [], i: [] }; for (const o of l) { const e = r.c.length; r.p.push(...o.p); r.n.push(...o.n); r.c.push(...o.c); for (const i of o.i) r.i.push(i + e); } return r; };
const barcha = [...Array(nt).keys()], suril = (o, d) => { const s = d[0] > 0 ? -1 : 1; for (let i = 0; i < o.p.length; i++) { const f = i % 3 === 1 ? 1 : s; o.p[i] = (o.p[i] - d[i % 3]) * f; o.n[i] *= f; } return o; };      // g'ildirak markazga keladi, tashqari yuzi doim -X da (chap g'ildirakdan olingani yarim aylanadi)
const kuz = barcha.filter(t => guruh[t] !== 3 && guruh[t] !== 4 && tash.korindi(t, 8)), CH = { batafsil: { disk: [1100, .002] }, orta: { disk: [300, .006] }, uzoq: { disk: [16, .02] }, ...MODEL.byudjet.chark }, gil = barcha.filter(t => guruh[t] === 3 && chark.korindi(t)), osh = barcha.filter(t => guruh[t] === 4 && tash.korindi(t) && !tash.ters(t));
/* Byudjet: { 'tur nomlari@panel': [uchburchak soni, shundan mayda bo'laklar tashlanadi (m)] }; har guruh alohida siqiladi, shunda salon kuzovning ulushini yeb qo'ymaydi */
function byudjet(list, ulush, ko) {
  const out = birga(...Object.entries(ulush).map(([nomlar, [soni, mayda]]) => { const [bir, p] = nomlar.split('@'), set = new Set(bir.split(' ').map(q => T[q])), r = p && new RegExp(p), o = siq(list.filter(t => set.has(tur[t]) && (!r || r.test(panel[t]))), soni, { ...ko, ko: MODEL.teng && set.has(T.kuzov) ? ['Regularize'] : [], mayda, juft: MODEL.juft?.test(nomlar), w: ko.w ?? (bir === 'oyna' ? 1.4 : p && !/bump/.test(p) ? .9 : .5) }); for (let i = 0; i < o.c.length; i++) if (o.c[i] === T.ostki) o.p[i * 3] *= .965; return o; })); console.log('  jami', out.i.length / 3); return out;
}
const tE = e => ({ ters: t => (MODEL.tekis || MODEL.eshik_tashdan) && tash.korindi(t) ? tash.ters(t) : eshik[e].ters(t) });      // eshikning yolg'iz o'zi ikki tomondan ko'rinadi: yo'nalishi butun mashinaga qarab olinadi
const tT = { ters: tash.ters }, tG = { ters: chark.ters, chek: CH.chek ?? .1 }, bolak = {
  orta: byudjet(kuz, MODEL.byudjet.orta, tT),
  uzoq: birga(byudjet(barcha.filter(t => guruh[t] !== 3 && guruh[t] !== 4 && tash.korindi(t, 16)), MODEL.byudjet.uzoq, { ...tT, w: .25, chek: .2, yel: .002 }), siq(osh, 24, { w: .1, chek: .5 })), oyna: siq(osh, 60),
  kuzov: byudjet(barcha.filter(t => guruh[t] === 0 && (tash.korindi(t, 4) || ichki.korindi(t))), MODEL.byudjet.kuzov, { ters: t => tash.korindi(t) ? tash.ters(t) : ichki.ters(t) }),
  eshik1: byudjet(barcha.filter(t => guruh[t] === 1 && eshik[0].korindi(t)), MODEL.byudjet.eshik, tE(0)), eshik2: byudjet(barcha.filter(t => guruh[t] === 2 && eshik[1].korindi(t)), MODEL.byudjet.eshik, tE(1)),
  chark: suril(birga(byudjet(gil, CH.batafsil, tG), shina(32, [0, 1, 2, 3, 4, 5, 6])), GM), chark2: suril(birga(byudjet(gil, CH.orta, tG), shina(18, [0, 2, 4, 5])), GM), chark3: suril(birga(byudjet(gil, CH.uzoq, { ...tG, w: .03, chek: 1 }), shina(10, [0, 4, 6])), GM),
};

if (MODEL.chok || MODEL.naqsh) { const t = tasma(birga(bolak.kuzov, bolak.eshik1, bolak.eshik2)); console.log('tasma', t.i.length / 3); bolak.kuzov = birga(bolak.kuzov, t); if (MODEL.naqsh) { MODEL.chok = null; bolak.orta = birga(bolak.orta, tasma(bolak.orta)); } }

if (CHOK3) { const t = chok3(birga(bolak.kuzov, bolak.eshik1, bolak.eshik2)); console.log('chok', t.i.length / 3); bolak.kuzov = birga(bolak.kuzov, t); }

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
