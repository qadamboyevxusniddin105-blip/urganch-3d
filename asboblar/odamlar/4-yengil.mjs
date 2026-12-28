// 4-qadam: yengillashtirish → src/malumot/odamlar.bin. node 4-yengil.mjs <ish papkasi> <meshopt_simplifier.js>
// Har odam: yaqindagi model va (o'sha nuqtalarning o'zidan) uzoqdagi soddasi.
import { readFileSync, writeFileSync } from 'node:fs'; import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const R = resolve(process.argv[2]) + '/', { MeshoptSimplifier: S } = await import(pathToFileURL(resolve(process.argv[3])).href); await S.ready;
const H = JSON.parse(readFileSync(R + 'o3.json')), B = readFileSync(R + 'o3.bin'), META = JSON.parse(readFileSync(R + 'o1.json')), out = new URL('../../src/malumot/odamlar.bin', import.meta.url), pic = readFileSync(R + 'odamlar.webp'), UZOQ = { kiyim: 190, bosh: 230, teri: 60, oyoq: 28, soch: 60, doppi: 40, romol: 60, tugun: 12 };
const arr = (T, at, n) => new T(B.buffer.slice(B.byteOffset + at, B.byteOffset + at + n * 4)), V = { P: [], N: [], U: [], W: [], T: [] }, I = [], looks = []; let base = 0;
for (const q of META) {
  const v0 = base, own = [], log = [], span = [];
  for (const h of H.filter(h => h.o === q.name)) {
    let a = h.at; const n = h.nv, g = (T, k) => { const r = arr(T, a, n * k); a += n * k * 4; return r; }, P = g(Float32Array, 3), N = g(Float32Array, 3), U = g(Float32Array, 2), W = g(Float32Array, 4), T = g(Float32Array, 1); let I = arr(Uint32Array, a, h.ni);
    if (h.goal && I.length / 3 > h.goal) {
      const at = new Float32Array(n * 9); for (let i = 0; i < n; i++) at.set([N[i * 3], N[i * 3 + 1], N[i * 3 + 2], U[i * 2] * 8, U[i * 2 + 1] * 6, W[i * 4], W[i * 4 + 1], W[i * 4 + 2], T[i]], i * 9);
      const k = { teri: .10, oyoq: .12, soch: .15 }[h.p] ?? .30; [I] = S.simplifyWithAttributes(I, P, 3, at, 9, [k, k, k, .5, .5, .3, .2, .3, 1], null, h.goal * 3, .12, ['Permissive']);
      if (I.length / 3 > h.goal * 1.25) I = S.simplifySloppy(I, P, 3, null, h.goal * 3, .2)[0];
    }
    const map = new Map(); for (const i of I) { if (!map.has(i)) { map.set(i, base++); V.P.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); V.N.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); V.U.push(U[i * 2], U[i * 2 + 1]); V.W.push(...W.subarray(i * 4, i * 4 + 4)); V.T.push(T[i]); } own.push(map.get(i)); }
    span.push([h.p, own.length - I.length, own.length]); log.push(`${h.p} ${h.ni / 3}→${I.length / 3}`);
  }
  // uzoqdagi: har bo'lak alohida soddalashadi, ko'z va qosh tashlanadi
  const n = base - v0, P = new Float32Array(V.P.slice(v0 * 3)), at = new Float32Array(n * 8), loc = new Uint32Array(own.map(i => i - v0)), far = [];
  for (let i = 0; i < n; i++) { const j = v0 + i; at.set([V.U[j * 2] * 8, V.U[j * 2 + 1] * 6, V.W[j * 4], V.W[j * 4 + 2], V.T[j], V.N[j * 3], V.N[j * 3 + 1], V.N[j * 3 + 2]], i * 8); }
  for (const [p, a, b] of span) {
    const goal = UZOQ[p] ?? 0; if (!goal) continue; const all = loc.slice(a, b), groups = [[], [], []];      // rang guruhlari alohida: ko'ylak yengiga shimning rangi o'tmasin
    for (let i = 0; i < all.length; i += 3) if (q.kind !== 2 || p !== 'teri' || P[all[i] * 3 + 1] < 1.05) groups[V.T[v0 + all[i]]].push(all[i], all[i + 1], all[i + 2]);      // chapan ichi uzoqdan ko'rinmaydi
    const total = groups.reduce((s, g) => s + g.length, 0), u = p === 'bosh' ? 6 : .6;
    for (const g of groups) {
      if (!g.length) continue; const own = new Uint32Array(g), n = Math.max(8, Math.round(goal * g.length / total));
      let [I] = S.simplifyWithAttributes(own, P, 3, at, 8, [u, u, .3, .3, 1, .1, .1, .1], null, n * 3, .5, p === 'bosh' ? ['Prune'] : ['Permissive', 'Prune']); if (I.length / 3 > n * 1.35) I = S.simplifySloppy(own, P, 3, null, n * 3, .5)[0]; far.push(...I);
    }
  }
  looks.push({ name: q.name, kind: q.kind, piv: q.piv, v: [v0, n], i: [I.length, own.length, far.length] }); I.push(...loc, ...far); console.log(q.name, own.length / 3, 'uzoqda', far.length / 3, 'nuqta', n, '|', log.join(' '));
}
const nv = base, lo = [0, 1, 2].map(c => V.P.reduce((a, v, i) => i % 3 === c ? Math.min(a, v) : a, 9)), hi = [0, 1, 2].map(c => V.P.reduce((a, v, i) => i % 3 === c ? Math.max(a, v) : a, -9)), parts = [], push = (T, a) => { const b = Buffer.from(new T(a).buffer); parts.push(b, Buffer.alloc((4 - b.length % 4) % 4)); };
const col = (A, k, fn) => { const r = []; for (let c = 0; c < k; c++) for (let i = 0; i < nv; i++) r.push(fn(A[i * k + c], c)); return r; };
push(Uint16Array, col(V.P, 3, (v, c) => Math.round((v - lo[c]) / (hi[c] - lo[c]) * 65535))); push(Uint16Array, col(V.U, 2, v => Math.round(Math.min(1, Math.max(0, v)) * 65535))); push(Uint16Array, I); push(Int8Array, col(V.N, 3, v => Math.round(v * 127))); push(Uint8Array, col(V.W, 4, v => Math.round(v * 255))); push(Uint8Array, V.T);
const f = v => +v.toFixed(5), head = Buffer.from(JSON.stringify({ nv, ni: I.length, lo: lo.map(f), hi: hi.map(f), looks, rasm: pic.length })), pad = Buffer.alloc((4 - head.length % 4) % 4, 32), len = Buffer.alloc(4); len.writeUInt32LE(head.length + pad.length);
writeFileSync(out, Buffer.concat([len, head, pad, ...parts, pic])); console.log('jami', nv, 'nuqta', (parts.reduce((a, b) => a + b.length, 0) / 1024).toFixed(0), 'KB +', (pic.length / 1024).toFixed(0), 'KB rasm');
