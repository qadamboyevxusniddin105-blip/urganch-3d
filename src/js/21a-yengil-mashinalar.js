/* ════════════════════════════════════════════════════════════════════
   13b-1. Yengil mashinalar: suratlardagi Nexia, Gentra, Malibu, Matiz, Tico (Cobalt — tayyor model, 21e).
   Kuzov — silliq to'r: old va orqa yoy, o'yilgan g'ildirak uyalari, qavariq tom va oynalar. Chiroq, panjara,
   eshik chizig'i va disklar bitta suratga chizilgan; surat shaffof joyda mashina o'z rangida qoladi.
   Old +Z, metrda. O'lchamlar CITY_CONFIG.traffic.models da
   ════════════════════════════════════════════════════════════════════ */

/* Nuqtalardan silliq egri chiziq, nuqtalardan oshib ketmaydi: [[x, y], …] */
function curve(list) {
  const P = [...list].sort((a, b) => a[0] - b[0]), n = P.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return x => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * h * m[i + 1]; };
}

const CAR_ATLAS = 2048;                            // surat varag'i: 2 ustun × 3 qator, har mashinaga 1024 × 682
function carShape(k, i) {
  if (k.shape) return k.shape;
  if (k.ready) { const X = i % 2 * 1024, Y = (i / 2 | 0) * 682, E = curve(k.edge); return k.shape = { zF: k.door, zB: k.pillar, E, pic: { plate: [X + 8, Y + 8, 900], blank: [X + 640, Y + 640] } }; }      // tayyor model: varaqda faqat davlat raqami
  const { L, W, H, df, dr, cab, ax, R } = k, h = L / 2, w = W / 2, F = bowOf(w, df, k.nf), B = bowOf(w, dr, k.nr), zf = h - df, zr = dr - h, X = i % 2 * 1024, Y = (i / 2 | 0) * 682, low = .16;
  const E = curve(k.edge), rail = curve(k.rail), wide = curve(k.wide), taper = z => 1 - .028 * (z / h) ** 2, side = curve(k.side), front = curve(k.front), rear = curve(k.rear), foot = k.foot;
  const C = (f, t) => { const z = lerp(cab.zA, cab.zC, f); return [lerp(z, lerp(cab.z0, cab.z1, f), t), lerp(E(z), rail(f), t)]; };      // yon oyna tekisligi: f — olddan orqaga, t — pastdan tepaga
  const skin = (z, y) => { const a = foot[1], e = E(z); return w * taper(z) - side(clamp((y - a) / (e - a), 0, 1)); };      // kuzov yon yuzasining eni
  const sF = Math.min(236, 505 / F.A / 2), sB = Math.min(236, 505 / B.A / 2), s = Math.min(236, 1016 / (zf - zr));
  return k.shape = { h, w, F, B, zf, zr, E, rail, wide, taper, sideIn: side, frontIn: front, rearIn: rear, C, skin, low, Ra: R + (k.gap ?? .052), zF: k.door, zB: lerp(cab.zA, cab.zC, k.win.mid),
    // rasm bo'laklari: chap va tepa piksel, 1 m necha piksel, tepasi necha metrda
    pic: { side: [X + 4, Y + 2, s, H + .01], front: [X + 2, Y + 332, sF, 1.02], rear: [X + 516, Y + 332, sB, 1.15], wheel: [X + 4, Y + 536, 144], hood: [X + 156, Y + 544, 136 / w], boot: [X + 700, Y + 576, 104 / w], blank: [X + 640, Y + 640] } };
}

/* lite — uzoqdagi sodda nusxa; drive — o'yinchi haydaydigan nusxa: old eshiklar, g'ildirak va rul alohida bo'lak */
function carModel(k, i, lite = false, drive = false) {
  if (k.ready) return readyCar(k, i, lite, drive);
  const S = carShape(k, i), { H, W, cab, ax, R } = k, { h, w, F, B, zf, zr, E, rail, wide, taper, sideIn, frontIn, rearIn, skin, pic, Ra, zF, zB } = S, { foot } = k, M4 = mat4, DARK = '#17191c', GLASS = ['#0d1317', 2], TRIM = ['#0c0d0f', 1], N = CAR_ATLAS;
  const uvAt = ([x, y, s, top], a, b) => [(x + a * s) / N, 1 - (y + (top - b) * s) / N], blank = [pic.blank[0] / N, 1 - pic.blank[1] / N], none = () => blank;
  const onSide = p => uvAt(pic.side, p[2] - zr, p[1]), onHood = p => [(pic.hood[0] + (h - p[2]) * pic.hood[2]) / N, 1 - (pic.hood[1] + Math.abs(p[0]) * pic.hood[2]) / N], onBoot = p => [(pic.boot[0] + (cab.zC + .1 - p[2]) * pic.boot[2]) / N, 1 - (pic.boot[1] + Math.abs(p[0]) * pic.boot[2]) / N];
  /* Uchburchaklar yig'iladi, normal oxirida qo'shni yuzalardan silliqlanadi: burchak o'tkir bo'lsa, qirra saqlanadi. g: 0 — kuzov, ±1 — eshik */
  const tris = [], ink = c => { if (!c) return [0, 0, 0, 0]; const q = new THREE.Color(c[0]); return [q.r, q.g, q.b, c[1]]; };
  const quad = (P, uv = none, { g = 0, color = null, both = true } = {}) => {      // P — +X tomonda tashqaridan qaraganda soat miliga teskari
    const c = ink(color); for (const s of both ? [1, -1] : [1]) { const q = P.map((p, j) => ({ p: [p[0] * s, p[1], p[2]], u: uv(p, j, s) })), o = s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; for (let e = 0; e < 6; e += 3) tris.push({ v: [q[o[e]], q[o[e + 1]], q[o[e + 2]]], g: drive ? g * s : 0, c }); }
  };
  const mesh = (P, cell) => { for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < P[0].length - 1; i++) { const c = cell(i, j); if (c) quad([P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]], c.uv && ((p, e, s) => c.uv(p, i + (e === 1 || e === 2 ? 1 : 0), s)), c); } };

  // ── Pastki kuzov. Ustunlar: old yoy, yon (g'ildirak uyasi atrofida zich), orqa yoy
  const NF = lite ? 3 : 7, col = [], arc = lite ? [] : [0, 25, 48, 70, 90, 110, 132, 155, 180];
  for (let i = 0; i <= NF; i++) { const s = F.A * i / NF, [x, z] = F.at(s); col.push({ x, z: zf + z, k: z / k.df, s, e: 1 }); }
  const arch = c => { for (const a of arc) col.push({ x: w, z: c + Ra * Math.cos(a * DEG), k: 0, e: 0, b: a % 180 ? R + Ra * Math.sin(a * DEG) : 0 }); };
  if (lite) for (const z of [cab.zA, cab.zC]) z > zr + .04 && col.push({ x: w, z, k: 0, e: 0 });
  else { arch(ax[0]); for (const z of [zF, (zF + zB) / 2, zB, (zB + ax[1] + Ra) / 2]) col.push({ x: w, z, k: 0, e: 0 }); arch(ax[1]); if (cab.zC > zr + .04 && cab.zC < ax[1] - Ra - .04) col.push({ x: w, z: cab.zC, k: 0, e: 0 }); }
  const n1 = col.length; for (let i = NF; i >= 0; i--) { const s = B.A * i / NF, [x, z] = B.at(s); col.push({ x, z: zr - z, k: -z / k.dr, s, e: -1 }); }
  const rows = lite ? [0, .3, .74, .92, 1] : [0, .09, .24, .42, .58, .70, .78, .87, .95, 1], foots = c => lerp(foot[1], c.k > 0 ? foot[0] : foot[2], Math.abs(c.k) ** .5);
  let K = rows.length - 1; if (!lite) for (let j = K; j--;) if (col.every(c => !c.b || lerp(foot[1], E(c.z), rows[j]) > R + Ra + .012)) K = j;
  const body = rows.map((t, j) => col.map(c => {
    const a = foots(c), e = E(c.z), n = q => lerp(a, e, q), y = c.b && j < K ? lerp(c.b, n(rows[K]), t / rows[K]) : n(t), q = clamp((y - a) / (e - a), 0, 1);
    return [c.x * taper(c.z) * (1 - sideIn(q) / w), y, c.z - (c.k > 0 ? frontIn(q) * c.k : rearIn(q) * c.k)];
  }));
  const face = c => c.e > 0 ? pic.front : pic.rear, wrap = (p, i, s) => uvAt(face(col[i]), col[i].e > 0 ? F.A + col[i].s * s : B.A - col[i].s * s, p[1]);
  mesh(body, (i, j) => i < NF || i >= n1 ? { uv: wrap } : { uv: onSide, g: j > 0 && col[i].z <= zF + .001 && col[i + 1].z >= zB - .001 ? 1 : 0 });
  // Kapot va yukxona qopqog'i: ko'ndalang qavariq
  const deck = (list, crown, uv) => { const Q = lite ? [0, .6, 1] : [0, .4, .75, .93, 1]; mesh(list.map(([x, y, z]) => Q.map(q => [x * q, y + crown * (1 - q ** 2.4) * Math.min(1, x / w * 1.25), z])), () => ({ uv })); };
  const top = body.at(-1), hood = k.crown ?? .05, boot = k.bootCrown ?? .025;
  deck([...top.filter((p, i) => col[i].z > cab.zA + .001), [skin(cab.zA, 9), E(cab.zA), cab.zA]], hood, onHood);
  deck([[skin(cab.zC, 9), E(cab.zC), cab.zC], ...top.filter((p, i) => col[i].z < cab.zC - .001)], boot, onBoot);

  // ── Oynalar va tom. q — o'rtadan ustungacha, f — yon bo'ylab olddan orqaga
  const [gF, gR] = k.glass0 ?? [.90, .86], QF = lite ? [0, gF, 1] : [0, gF * .5, gF - .035, gF, 1], QR = lite ? [0, gR, 1] : [0, gR * .5, gR - .03, gR, 1], nq = QF.length, atF = z => (cab.zA - z) / (cab.zA - cab.zC);
  const fs = lite ? [0, .33, .66, 1] : [0, atF(zF), lerp(atF(zF), k.win.mid, .5), k.win.mid, lerp(k.win.mid, 1, .3), lerp(k.win.mid, 1, .6), lerp(k.win.mid, 1, .82), 1], TT = lite ? [0, 1] : [0, .055, .35, .70, .955, 1], yA = E(cab.zA), yC = E(cab.zC);
  const screen = (q, t, e) => {                    // old (e = 1) yoki orqa oyna nuqtasi
    const u = 1 - q * q, f = e > 0 ? 0 : 1, zb = e > 0 ? cab.zA : cab.zC, a = [(skin(zb, 9) - .006) * q, (e > 0 ? yA + hood * (1 - q ** 2.4) : yC + boot * (1 - q ** 2.4)) - .014, zb + e * (e > 0 ? cab.bF : cab.bR) * u], b = [(wide(f) + .022) * q, rail(f) - .008 + k.dome * u, (e > 0 ? cab.z0 : cab.z1) + e * cab.bT * u], v = 4 * t * (1 - t);
    return [lerp(a[0], b[0], t) + .012 * v * q, lerp(a[1], b[1], t) + .020 * v, lerp(a[2], b[2], t) + e * .024 * v];
  };
  const flank = (f, t) => { const zb = lerp(cab.zA, cab.zC, f), v = 4 * t * (1 - t); return [lerp(skin(zb, 9) - .006, wide(f) + .022, t) + .012 * v, lerp(E(zb) - .014, rail(f) - .008, t), lerp(zb, lerp(cab.z0, cab.z1, f), t)]; };
  const roofAt = (q, f) => { const u = 1 - q * q, e = 1 - 2 * f, g = Math.sign(e) * Math.abs(e) ** 5; return [wide(f) * q, rail(f) + .012 + k.dome * u, lerp(cab.z0, cab.z1, f) + g * (cab.bT * u - .035)]; };
  const ns = fs.length, cs = [...QF.map(q => [q, 0, 1]), ...fs.slice(1, -1).map(f => [1, f, 0]), ...[...QR].reverse().map(q => [q, 1, -1])], cabin = TT.map(t => cs.map(([q, f, e]) => e ? screen(q, t, e) : flank(f, t)));
  cabin.push(cs.map(([q, f]) => roofAt(q, f))); const lip = TT.length - 1, nc = cs.length;
  const pane = [], frame = j => j === 0 || j === lip - 1;
  mesh(cabin, (i, j) => {
    if (j === lip) return {}; const r = nc - 2 - i;      // tom cheti kuzov rangida
    if (i < nq - 2) { if (lite) return { color: GLASS }; if (frame(j) || i === nq - 3) return { color: TRIM }; for (const s of [1, -1]) pane.push([cabin[j][i], cabin[j][i + 1], cabin[j + 1][i + 1], cabin[j + 1][i]].map(p => [p[0] * s, p[1], p[2]])); return null; }
    if (i === nq - 2) return {}; if (r === nq - 2) return {};
    if (r < nq - 2) return { color: lite || !(frame(j) || r === nq - 3) ? GLASS : TRIM };
    return { uv: onSide, g: !lite && i >= nq && i < nq + 2 ? 1 : 0 };
  });
  mesh(fs.map((f, n) => QF.map((q, m) => roofAt(lerp(q, QR[m], f), f))), () => ({}));
  if (!lite) quad([[0, foot[1] + .03, zf + k.df * .6], [0, foot[1] + .03, zr - k.dr * .6], [w - .1, foot[1] + .03, zr - k.dr * .3], [w - .1, foot[1] + .03, zf + k.df * .3]], none, { color: ['#0a0b0c', 1] });

  // ── G'ildirak: shina yonboshi va ichkariga botgan disk; uya — qora yarim silindr, cheti qayrilgan
  const parts = [], leafParts = { 1: [], [-1]: [] }, wheels = [], TW = .19, out = w - (lite ? -.004 : .032);
  const wheel = (list, s, X, z, y = R) => {
    const n = lite ? 9 : 16, [wx, wy, ws] = pic.wheel, ring = lite ? [[0, 0], [.70, 0], [1, 0]] : [[0, -.026], [.50, -.040], [.655, -.026], [.69, -.002], [.80, .004], [.94, -.004], [1, -.032], [1, -TW]];
    for (let j = 0; j < ring.length - 1; j++) for (let i = 0; i < n; i++) { const [r0, x0] = ring[j], [r1, x1] = ring[j + 1], tyre = r0 >= .69; const at = (r, x, i) => { const a = i / n * Math.PI * 2 + .1; return { p: [X + s * x, y + Math.sin(a) * r * R, z + Math.cos(a) * r * R], u: tyre ? blank : [(wx + ws / 2 + Math.cos(a) * s * r / .70 * ws * .49) / N, 1 - (wy + ws / 2 - Math.sin(a) * r / .70 * ws * .49) / N] }; };
      const a = at(r0, x0, i), b = at(r1, x1, i), c = at(r1, x1, i + 1), d = at(r0, x0, i + 1), color = ink(tyre ? [r0 > .95 ? '#121315' : '#1b1d1f', 1] : null), add = (...v) => list.push({ v: s > 0 ? v : [v[0], v[2], v[1]], g: 0, c: color }); add(a, c, b); if (r0) add(a, d, c); }
  };
  if (!drive) for (const z of ax) for (const s of [1, -1]) wheel(tris, s, s * out, z);
  if (!lite) for (const z of ax) {
    const lipAt = (a, r, dx) => { const y = R + r * Math.sin(a), Z = z + r * Math.cos(a); return [skin(Z, y) + dx, y, Z]; }, a0 = Math.asin((foot[1] - R) / Ra), n = 12;
    for (let i = 0; i < n; i++) { const p = lerp(a0, Math.PI - a0, i / n), q = lerp(a0, Math.PI - a0, (i + 1) / n), L = [[Ra + .030, .001], [Ra + .008, .009], [Ra - .006, .003]];
      for (let j = 0; j < 2; j++) quad([lipAt(p, ...L[j]), lipAt(q, ...L[j]), lipAt(q, ...L[j + 1]), lipAt(p, ...L[j + 1])].reverse());
      const a = lipAt(p, ...L[2]), b = lipAt(q, ...L[2]); quad([a, b, [w - .40, b[1], b[2]], [w - .40, a[1], a[2]]], none, { color: ['#070809', 1] }); quad([[w - .40, a[1], a[2]], [w - .40, b[1], b[2]], [w - .40, foot[1], z], [w - .40, foot[1], z]], none, { color: ['#070809', 1] }); }
  }

  /* Uchburchaklar va oddiy bo'laklar bitta geometriyaga. aFlat: 0 — rasm va kuzov rangi, 1 — xira bo'lak rangi, 2 — yaltiroq (oyna, xrom) */
  const fuse = (list, extra, crease = .55) => {
    const cell = new Map(), id = p => `${Math.round(p[0] * 2e3)},${Math.round(p[1] * 2e3)},${Math.round(p[2] * 2e3)}`;
    for (const t of list) { const [a, b, c] = t.v.map(v => v.p), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); t.n = n; t.l = l; if (l > 1e-9) for (const q of t.v) { const key = id(q.p); (cell.get(key) ?? cell.set(key, []).get(key)).push(t); } }
    const V = [], Nn = [], U = [], A = [], I = [], seen = new Map(); return { of(g) {
      V.length = Nn.length = U.length = A.length = I.length = 0; seen.clear();
      for (const t of list) { if (t.g !== g || t.l < 1e-9) continue; for (const q of t.v) { let n = [0, 0, 0]; for (const o of cell.get(id(q.p))) if (o.n[0] * t.n[0] + o.n[1] * t.n[1] + o.n[2] * t.n[2] > crease * o.l * t.l) { n[0] += o.n[0]; n[1] += o.n[1]; n[2] += o.n[2]; } const l = Math.hypot(...n) || 1; n = n.map(v => v / l);
        const key = `${q.p.map(v => v.toFixed(4))}|${n.map(v => v.toFixed(2))}|${q.u.map(v => v.toFixed(5))}|${t.c}`; let at = seen.get(key); if (at === undefined) { at = V.length / 3; seen.set(key, at); V.push(...q.p); Nn.push(...n); U.push(...q.u); A.push(...t.c); } I.push(at); } }
      const more = extra(g); if (more.length) { const e = tagged(more), a = e.attributes, o = V.length / 3, gl = []; for (const p of more) for (let i = (p.geo.index ?? p.geo.attributes.position).count; i--;) gl.push(p.gloss ? 2 : 1); for (let i = 0; i < a.position.count; i++) { A.push(...a.aTint.getX(i) ? [0, 0, 0, 0] : [a.color.getX(i), a.color.getY(i), a.color.getZ(i), gl[i]]); U.push(...blank); I.push(o + i); } for (const v of a.position.array) V.push(v); for (const v of a.normal.array) Nn.push(v); }
      const G = new THREE.BufferGeometry(), set = (k, d, s) => G.setAttribute(k, new THREE.Float32BufferAttribute(d, s)); set('position', V, 3); set('normal', Nn, 3); set('uv', U, 2); set('aFlat', A, 4); G.setIndex([...I]); return G;
    } };
  };
  if (lite) return { geo: fuse(tris, () => []).of(0) };

  // ── Ko'zgu, tutqich, antenna, tozalagich, lyuk
  const near = s => drive ? leafParts[s] : parts, mc = k.mirror ?? { color: '#ffffff', tint: 1 }, mz = Math.min(zF - .02, cab.zA - .20), my = E(mz) + .075, mx = skin(mz, 9), box = new THREE.SphereGeometry(1, 10, 7), P = box.attributes.position;
  for (let i = 0; i < P.count; i++) { const q = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.sign(v) * Math.abs(v) ** .78); if (q[2] < 0) q[2] *= .4; P.setXYZ(i, ...q); } box.computeVertexNormals();
  const hy = z => E(z) - (k.gripY ?? .115), handle = (s, z, list) => { const y = hy(z), x = skin(z, y); list.push({ ...boxAt(.022, .026, .135, s * (x + .012), y, z, '#ffffff', { ry: 0 }), ...(k.grip ? { color: k.grip } : { tint: 1 }) }); };
  for (const s of [1, -1]) {
    near(s).push({ geo: box, m: M4(s * (mx + .128), my, mz, .102, k.mirrorH ?? .066, .068), gloss: !!k.mirror?.gloss, ...mc }, boxAt(.11, .030, .05, s * (mx + .035), my - .052, mz, DARK), { geo: new THREE.PlaneGeometry(.15, .085).rotateY(Math.PI), m: M4(s * (mx + .128), my + .002, mz - .029), color: '#7c8a94', gloss: true });
    handle(s, zB + .13, near(s)); handle(s, k.grip2 ?? ax[1] + Ra + .07, parts);
  }
  const cowl = [], lidY = (q, z) => E(z) + hood * (1 - q ** 2.4) + .005; for (const s of [1, -1]) for (let i = 0; i < nq - 2; i++) { const [a, b] = [QF[i], QF[i + 1]].map(q => { const p = screen(q, .045, 1), z = p[2] + .075 - .03 * q; return [[p[0] * s, lidY(q, z), z], [p[0] * s, p[1] + .004, p[2] + .012]]; }); cowl.push([a[0], b[0], b[1], a[1]]); }
  parts.push({ geo: quads(cowl), color: '#141618' });
  for (const [x, l, a] of [[-.20, .50, .05], [.30, .50, .05]]) { const p = q => { const v = screen(Math.abs(q) / skin(cab.zA, 9), a + .03, 1); return [q, v[1] + .012, v[2] + .012]; }; parts.push(bone(p(x - l / 2), p(x + l / 2), .009, .007, '#0b0c0d', {}, 4)); }
  const roofY = (x, z) => { const f = clamp((cab.z0 - z) / (cab.z0 - cab.z1), 0, 1); return roofAt(x / wide(f), f)[1]; };
  if (k.mast) { const [x, z] = k.mast, y = roofY(Math.abs(x), z); parts.push(bone([x, y, z], [x, y + .26, z - .20], .006, .003, '#101214', {}, 4), boxAt(.03, .016, .05, x, y + .004, z, '#101214')); }
  if (k.fin) { const z = k.fin, y = roofY(0, z); parts.push({ geo: quads([[[.022, 0, .07], [.022, 0, -.06], [.006, .055, -.055], [.006, .055, -.02]], [[-.022, 0, -.06], [-.022, 0, .07], [-.006, .055, -.02], [-.006, .055, -.055]], [[-.022, 0, .07], [.022, 0, .07], [.006, .055, -.02], [-.006, .055, -.02]], [[.022, 0, -.06], [-.022, 0, -.06], [-.006, .055, -.055], [.006, .055, -.055]]]), m: M4(0, y - .004, z), color: '#ffffff', tint: 1 }); }
  if (k.sunroof) { const zs = lerp(cab.z0, cab.z1, .24), n = [-.40, -.2, 0, .2, .40]; parts.push({ geo: quads(n.slice(0, 4).map((x, i) => [[x, roofY(Math.abs(x), zs + .20) + .005, zs + .20], [n[i + 1], roofY(Math.abs(n[i + 1]), zs + .20) + .005, zs + .20], [n[i + 1], roofY(Math.abs(n[i + 1]), zs - .22) + .005, zs - .22], [x, roofY(Math.abs(x), zs - .22) + .005, zs - .22]])), color: '#0a0c0e', gloss: true }); }
  if (k.pipe) parts.push({ geo: new THREE.CylinderGeometry(.030, .030, .16, 10, 1, true).rotateX(Math.PI / 2), m: M4(k.pipe, foot[2] - .012, -h + .13), color: '#9aa1a6' });
  // Salon: pol, panel, o'rindiqlar
  const sx = W * .21, sz = cab.z0 - .38, sy = H - 1.0, seats = [[sx, sy, sz, 1], [-sx, sy, sz, 0]];
  parts.push({ geo: quads([[[-w + .1, .32, cab.zA + .1], [w - .1, .32, cab.zA + .1], [w - .1, .32, cab.zC], [-w + .1, .32, cab.zC]]]), color: '#1d1f22' }, boxAt(W - .24, .22, .42, 0, yA - .055, cab.zA - .12, '#24272b'), boxAt(W * .72, .55, .12, 0, sy + .22, sz - 1.0, '#3a3e44'));
  for (const [x, y, z] of seats) parts.push(boxAt(.44, .1, .44, x, y - .06, z, '#3f444b'), boxAt(.44, .56, .1, x, y + .22, z - .24, '#3f444b'), boxAt(.24, .15, .08, x, y + .60, z - .27, '#3f444b'));
  if (drive) {                                    // eshikning ichki qoplamasi, ostona; tutqich va ilgak joyi
    for (const s of [1, -1]) leafParts[s].push(boxAt(.05, E(zB) - .46, zF - zB - .12, s * (w - .085), (E(zB) + .30) / 2, (zF + zB) / 2, '#4b5056'), boxAt(.05, .05, .34, s * (w - .125), E(zB) - .20, lerp(zF, zB, .55), '#17191c'));
    for (const s of [1, -1]) parts.push(boxAt(.16, .07, zF - zB, s * (w - .19), .27, (zF + zB) / 2, '#17191c'));
    parts.push(boxAt(W - .18, E(zF) - .32, .04, 0, (E(zF) + .22) / 2, zF + .05, '#141618'));      // motor to'sig'i
    const X = TW / 2; for (const s of [1, -1]) wheel(wheels, s, s * X, 0, 0);
    const all = fuse(tris, g => g ? leafParts[g] : parts), slab = s => all.of(s).translate(-s * (w - .02), 0, -zF);
    return { body: all.of(0), doors: { 1: slab(1), [-1]: slab(-1) }, wheel: fuse(wheels, () => []).of(0), seats, hub: out - X };
  }
  parts.push({ geo: new THREE.RingGeometry(.145, .185, 10), m: M4(sx, Math.max(yA + .05, sy + .4), sz + .46, 1, 1, 1, -.45), color: DARK });
  return { geo: fuse(tris, () => parts).of(0), glass: quads(pane), seats, hw: w * M, hl: h * M, ax: (ax[0] - ax[1]) / 2 * M };
}

/* Har mashinaning old va orqa ko'rinishi. s — o'rtadan chetga (yoy bo'yicha), y — balandlik; both — chap-o'ng simmetriya */
const CAR_ART = {
  nexia: {
    front(p) {
      p.both(() => {
        p.lamp([[.350, .682, .02], [.70, .722, .06], [.985, .735, .03], [.965, .605, .05], [.74, .565, .04], [.330, .578, .02]], ['#1b1e22', '#2b3035', '#15181b'], () => {
          p.soft([[.375, .665, .02], [.555, .688, .02], [.56, .600, .02], [.36, .594, .02]], p.grad(.59, .69, '#5f696f', '#a5afb4', '#828c92')); for (let x = .385; x < .56; x += .022) p.line([[x, .59], [x + .006, .69]], '#ffffff66', .005);
          p.bowl(.665, .642, .064, 'linza'); p.soft([[.775, .712, .02], [1.0, .722, .03], [.98, .612, .03], [.765, .590, .02]], p.grad(.59, .72, '#a8400c', '#ef8a35', '#c8621c')); for (let x = .79; x < .97; x += .024) p.line([[x, .59], [x, .73]], '#ffd0a055', .005);
        });
        p.soft([[.47, .322, .015], [.90, .342, .03], [.84, .212, .03], [.565, .205, .02]], '#0a0b0d'); p.disc(.735, .275, .044, '#1d2125'); p.bowl(.735, .275, .036, 'xira'); p.groove([[1.02, .560], [.70, .552], [.32, .560]], .012);
      });
      p.groove([[-.37, .700], [-.25, .520], [.25, .520], [.37, .700]], .010); p.soft([[-.325, .672, .02], [.325, .672, .02], [.235, .548, .03], [-.235, .548, .03]], '#07080a'); p.bars(-.28, .28, .556, .668, 5, '#33383d', .006);
      p.soft([[-.292, .634, .01], [.292, .634, .01], [.268, .592, .01], [-.268, .592, .01]], p.grad(.592, .634, '#5c656b', '#c3cbcf', '#868f94')); p.daewoo(0, .612, .060);
      p.soft([[-.375, .322, .02], [.375, .322, .02], [.485, .232, .02], [-.485, .232, .02]], '#090a0c'); for (const x of [-.235, 0, .235]) p.wipe(x - .008, .22, .016, .11); p.groove([[-.33, .485], [-.33, .350], [.33, .350], [.33, .485], [-.33, .485]], .008); p.plate(0, .418, 'A 128 BA');
    },
    rear(p) {
      p.both(() => {
        p.tail([[.605, .915, .03], [1.02, .925, .04], [1.0, .745, .04], [.505, .715, .03]], () => { p.soft([[.565, .805, .01], [.84, .815, .01], [.82, .765, .01], [.54, .760, .01]], p.grad(.76, .81, '#c3cbd0', '#f6f8f9')); p.soft([[.86, .905, .02], [1.05, .905, .02], [1.05, .76, .02], [.85, .765, .02]], '#b51a22'); });
        p.groove([[.60, .97], [.50, .705], [.42, .655], [0, .650]], .011); p.groove([[1.05, .640], [0, .632]], .012); p.groove([[.98, .40], [.70, .385], [.53, .245], [.40, .222], [0, .222]], .014);
      });
      p.groove([[-.375, .895], [.375, .895], [.33, .700], [-.33, .700], [-.375, .895]], .010); p.soft([[-.35, .875, .03], [.35, .875, .03], [.312, .715, .03], [-.312, .715, .03]], '#0000001c'); p.plate(0, .795, 'A 128 BA'); p.disc(0, .928, .013, '#4b5157'); p.text('NEXIA', -.45, .935, .034, '#59616a'); p.text('DONC', .46, .935, .030, '#59616a');
    }, hood: [[2.08, .715], [1.80, .735], [1.05, .700]], boot: [[-1.62, .02], [-1.60, .56], [-1.72, .66], [-2.24, .66]] },
  gentra: {
    front(p) {
      p.both(() => {
        p.lamp([[.430, .585, .03], [.485, .690, .05], [.72, .775, .10], [1.17, .880, .02], [1.12, .790, .06], [.90, .650, .08], [.62, .572, .05]], ['#3d464c', '#79848b', '#a9b3b8'], () => {
          p.bowl(.600, .655, .056, 'xrom'); p.bowl(.755, .705, .060, 'linza'); p.soft([[.89, .80, .02], [1.10, .858, .02], [1.06, .78, .03], [.90, .73, .03]], p.ball(.98, .79, .12, ['#dfe6e9', '#8d979d', '#5d676d'])); p.soft([[.96, .715, .015], [1.06, .765, .015], [1.05, .742, .015], [.97, .695, .015]], '#b56a34');
        });
        p.soft([[.60, .412, .03], [.99, .430, .03], [.95, .292, .03], [.62, .285, .03]], '#0a0b0d'); p.soft([[.635, .392, .02], [.945, .404, .02], [.915, .312, .02], [.655, .306, .02]], p.grad(.30, .40, '#5c656a', '#a3acb0', '#767f84')); p.line([[.79, .395], [.785, .31]], '#7f898f', .008); p.groove([[1.15, .575], [.80, .545], [.46, .555]], .011); p.line([[.57, .245], [.85, .250], [1.12, .275]], '#a3acb1', .012);
      });
      p.soft([[-.392, .752, .05], [.392, .752, .05], [.290, .568, .06], [-.290, .568, .06]], p.grad(.57, .75, '#6b757a', '#b9c1c5', '#949da2')); p.soft([[-.370, .735, .04], [.370, .735, .04], [.274, .584, .05], [-.274, .584, .05]], '#08090b'); p.clip([[-.365, .73], [.365, .73], [.272, .588], [-.272, .588]], () => { for (const y of [.700, .662, .624]) { p.rect(-.4, y - .009, .8, .018, '#596166'); p.rect(-.4, y - .003, .8, .010, '#b7bfc3'); } }); p.bow(0, .662, .16);
      p.soft([[-.56, .388, .03], [.56, .388, .03], [.53, .272, .03], [-.53, .272, .03]], '#090a0c'); p.bars(-.53, .53, .28, .38, 3, '#2a2e33', .007); p.plate(0, .478, 'C 517 DA'); p.rect(-1.3, .14, 2.6, .06, '#121417');
    },
    rear(p) {
      p.both(() => {
        p.tail([[.635, 1.0, .04], [1.0, .985, .08], [1.06, .84, .06], [.98, .705, .04], [.505, .690, .03]], () => { p.disc(.825, .905, .062, '#e23b42'); p.disc(.825, .905, .042, '#ff8a88'); p.disc(.80, .775, .058, '#e23b42'); p.disc(.80, .775, .038, '#ff9a90'); p.soft([[.605, .885, .02], [.70, .875, .02], [.665, .71, .02], [.54, .705, .02]], p.grad(.70, .88, '#c5cdd1', '#f4f6f7')); });
        p.groove([[.62, 1.04], [.47, .685], [.42, .635], [0, .630]], .011); p.groove([[1.1, .625], [.55, .590], [0, .588]], .012); p.groove([[1.1, .34], [.6, .305], [0, .305]], .012); p.rect(.64, .330, .24, .034, '#a3262c', .01);
      });
      p.bow(0, .945, .155); p.text('LACETTI', -.40, .925, .036, '#cfd5d9'); p.soft([[-.37, .880, .03], [.37, .880, .03], [.32, .690, .04], [-.32, .690, .04]], '#0000005c'); p.plate(0, .785, 'C 517 DA'); p.rect(-1.3, .14, 2.6, .075, '#121417');
    }, hood: [[1.98, .72], [1.70, .775], [1.22, .735]], boot: [[-1.80, .02], [-1.80, .60], [-1.88, .67], [-2.24, .67]] },
  malibu: {
    front(p) {
      p.both(() => {
        p.lamp([[.520, .715, .02], [.66, .785, .05], [1.10, .895, .03], [1.27, .915, .02], [1.20, .815, .05], [.92, .735, .06]], ['#1c2125', '#454e54', '#7a848a'], () => {
          p.bowl(.775, .772, .038, 'linza'); p.bowl(.900, .800, .040, 'linza'); p.bowl(1.02, .830, .038, 'linza'); p.line([[.55, .727], [.90, .757], [1.20, .835]], '#ffffff', .014); p.soft([[1.10, .90, .01], [1.28, .92, .01], [1.22, .85, .01], [1.10, .85, .01]], '#a9b3b8bb');
        });
        p.soft([[.66, .255, .03], [.78, .455, .06], [1.20, .545, .04], [1.22, .285, .05]], '#08090b'); p.soft([[.70, .300, .01], [.83, .440, .05], [1.17, .522, .02], [1.16, .440, .03], [.92, .375, .04]], p.grad(.30, .52, '#545d62', '#8f989d', '#6d767b')); p.line([[.74, .335], [.87, .428], [1.15, .495]], '#ffffff', .016); p.groove([[1.30, .60], [1.0, .605], [.80, .545]], .010);
      });
      p.soft([[-.56, .812, .03], [.56, .812, .03], [.52, .715, .05], [.30, .672, .04], [-.30, .672, .04], [-.52, .715, .05]], '#07080a'); p.bars(-.50, .50, .705, .805, 3, '#30353a', .007);
      const hex = [[-.46, .660, .05], [.46, .660, .05], [.76, .525, .04], [.47, .262, .08], [-.47, .262, .08], [-.76, .525, .04]]; p.soft(p.grow(hex, .004), '#00000066'); p.soft(hex, p.grad(.26, .66, '#5d666b', '#adb5b9', '#a1aaae')); p.soft(p.grow(hex, -.024), '#07080a');
      p.clip(p.grow(hex, -.026), () => { for (let i = 0; i < 6; i++) { const y = .305 + i * .055; for (const s of [-1, 1]) { p.line([[0, y - .010], [s * .32, y - .010], [s * .46, y + .016], [s * .76, y + .030]], '#4b5358', .013); p.line([[0, y - .007], [s * .32, y - .007], [s * .46, y + .019], [s * .76, y + .033]], '#a2abb0', .005); } } });
      p.both(() => { p.line([[.01, .664], [.36, .682], [.54, .735], [.64, .782]], '#59626a', .034); p.line([[.01, .669], [.36, .687], [.54, .740], [.64, .787]], '#c3cbcf', .018); }); p.bow(0, .672, .165); p.plate(0, .455, 'M 010 AA'); p.rect(-1.5, .14, 3, .075, '#101214');
    },
    rear(p) {
      p.both(() => {
        p.tail([[.545, .935, .02], [1.02, 1.005, .04], [1.22, .985, .03], [1.17, .81, .05], [.98, .775, .05], [.545, .785, .02]], () => { p.soft([[.65, .912, .02], [1.02, .955, .02], [1.12, .90, .02], [.96, .85, .02], [.70, .845, .02]], p.grad(.84, .95, '#c9343c', '#f2a3a5')); p.line([[.60, .815], [.97, .805], [1.14, .845]], '#ff5b60', .016); });
        p.tail([[.525, .930, .01], [.255, .890, .02], [.300, .832, .02], [.525, .790, .01]], () => p.soft([[.49, .900, .01], [.33, .877, .01], [.36, .850, .01], [.49, .838, .01]], p.grad(.83, .90, '#c9343c', '#f2a3a5')));
        p.groove([[.60, 1.08], [.535, .95], [.535, .78], [.46, .660], [0, .635]], .011); p.groove([[1.25, .60], [.70, .510], [0, .495]], .012); p.soft([[.44, .290, .02], [1.0, .315, .03], [.95, .222, .03], [.49, .205, .02]], p.grad(.20, .31, '#565f64', '#b9c1c5', '#7f888d')); p.soft([[.475, .273, .02], [.955, .295, .02], [.925, .240, .02], [.51, .226, .02]], '#0d0f11'); p.rect(.66, .355, .30, .022, '#a02229', .008);
      });
      p.bow(0, .985, .17); p.text('MALIBU', -.42, .972, .036, '#dfe4e7'); p.text('TURBO', -.24, .972, .028, '#e0333f'); p.text('PREMIER', .42, .972, .030, '#dfe4e7'); p.soft([[-.36, .870, .03], [.36, .870, .03], [.315, .675, .05], [-.315, .675, .05]], '#00000066'); p.plate(0, .775, 'M 010 AA'); p.rect(-1.5, .14, 3, .055, '#101214'); p.soft([[-.46, .24, .02], [.46, .24, .02], [.44, .14, .02], [-.44, .14, .02]], '#101214');
    }, hood: [[2.10, .78], [1.80, .830], [1.38, .800]], ribs: [[[2.24, .40], [1.38, .52]]], boot: [[-2.12, .02], [-2.12, .58], [-2.20, .66], [-2.45, .66]] },
  matiz: {
    front(p) {
      p.sand(.470, .530); p.groove([[-.42, .600], [-.30, .560], [0, .548], [.30, .560], [.42, .600]], .010); p.soft([[-.34, .540, .02], [0, .524, .1], [.34, .540, .02], [.32, .500, .015], [0, .486, .1], [-.32, .500, .015]], '#0d0709'); p.daewoo(0, .640, .060);
      p.both(() => {
        p.oval(.590, .648, .140, .136, '#0a0b0c'); p.oval(.590, .648, .129, .125, p.ball(.590, .648, .129, ['#e3e9ec', '#a9b3b8', '#c3cbcf', '#7d878d'])); p.clip([[.40, .50], [.80, .50], [.80, .85], [.40, .85]], () => { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; p.line([[.590 + Math.cos(a) * .050, .648 + Math.sin(a) * .050], [.590 + Math.cos(a) * .118, .648 + Math.sin(a) * .114]], '#5b656b66', .007); } }); p.bowl(.590, .648, .050, 'xrom'); p.oval(.548, .706, .042, .022, '#ffffffbb');
        p.disc(.418, .528, .046, '#0a0b0c'); p.disc(.418, .528, .039, p.ball(.418, .528, .039, ['#ffc37a', '#f08a22', '#b9560c'])); p.disc(.690, .315, .056, '#5d5646'); p.bowl(.690, .315, .046, 'xira');
      });
      p.soft([[-.46, .345, .05], [.46, .345, .05], [.37, .232, .05], [-.37, .232, .05]], '#0b0c0e'); p.bars(-.42, .42, .242, .338, 4, '#33383d', .008); p.plate(0, .418, 'D 246 BA');
    },
    rear(p) {
      p.sand(.470, .505); p.both(() => {
        p.soft([[.57, .945, .05], [.84, .925, .07], [.87, .60, .06], [.57, .580, .05]], '#0000002e'); for (const [y, r, c] of [[.855, .078, ['#ff8a86', '#d8242c', '#8d0f16']], [.705, .062, ['#ffc37a', '#ee8b28', '#a8560f']], [.605, .042, ['#ffffff', '#dfe5e8', '#959ea4']]]) { p.disc(.710, y, r, '#0a0b0c'); p.disc(.710, y, r * .87, p.ball(.710, y, r * .87, c)); }
        p.groove([[.555, 1.02], [.555, .575], [.48, .520], [0, .515]], .011); p.rect(.56, .30, .18, .034, '#a3262c', .01);
      });
      p.soft([[-.35, .745, .03], [.35, .745, .03], [.32, .575, .03], [-.32, .575, .03]], '#0000003c'); p.plate(0, .660, 'D 246 BA'); p.daewoo(0, .825, .046); p.text('Matiz', -.38, .84, .044, '#dfe4e7'); p.text('BEST', .39, .84, .032, '#dfe4e7');
    },
    side(p, S) { p.soft([[-3, .405, .01], [-1.6, .455, .02], [S.zF, .470, .3], [3, .505, .01], [3, .1, .01], [-3, .1, .01]], '#9b9282'); p.groove([[-2, .435], [S.zr, .445], [S.zF, .472], [2, .495]], .010); p.rect(-3, .1, 6, .125, '#787163'); p.disc(.92, .655, .026, '#0a0b0c'); p.disc(.92, .655, .021, '#f0912c'); p.text('Best', -.62, .36, .05, '#7d7462'); },
    hood: [[1.42, .54], [1.30, .575], [1.05, .600]], boot: [] },
  tico: {
    front(p) {
      p.both(() => {
        p.lamp([[.365, .738, .015], [.690, .738, .03], [.700, .575, .03], [.365, .575, .015]], ['#5f696f', '#959fa5', '#b9c2c6'], () => { p.bowl(.530, .655, .066, 'xrom'); for (let x = .37; x < .70; x += .020) p.line([[x, .57], [x, .74]], '#ffffff55', .005); });
        p.rect(.345, .428, .25, .064, '#0a0b0c', .008); p.rect(.352, .434, .236, .052, p.grad(.43, .49, '#b4440f', '#f08a45', '#cf5f1f'), .006);
      });
      p.rect(-.355, .588, .71, .092, '#0b0c0e', .008); p.bars(-.34, .34, .594, .674, 3, '#3d4348', .008); p.text('TICO', .24, .640, .040, '#eef2f4', '700'); p.groove([[-.80, .735], [-.35, .705], [.35, .705], [.80, .735]], .008);
      p.wash(-1.3, .14, 2.6, .418, '#17191b'); p.line([[-1.3, .550], [1.3, .550]], '#4b5055', .014); p.line([[-1.3, .300], [1.3, .300]], '#060708', .014); p.both(() => { p.rect(.345, .428, .25, .064, '#0a0b0c', .008); p.rect(.352, .434, .236, .052, p.grad(.43, .49, '#b4440f', '#f08a45', '#cf5f1f'), .006); }); p.soft([[-.31, .500, .01], [.31, .500, .01], [.29, .325, .01], [-.29, .325, .01]], '#0a0b0c'); p.bars(-.28, .28, .335, .490, 4, '#2c3035', .008); p.plate(0, .415, 'E 733 AA');
    },
    rear(p) {
      p.both(() => {
        p.tail([[.520, .845, .02], [.740, .835, .02], [.745, .560, .02], [.520, .560, .02]], () => { p.soft([[.52, .845, .01], [.75, .84, .01], [.75, .755, .01], [.52, .755, .01]], '#dd8b34'); p.soft([[.52, .630, .01], [.75, .630, .01], [.75, .555, .01], [.52, .555, .01]], '#e9eef0'); p.line([[.51, .752], [.76, .752]], '#1a0608', .008); p.line([[.51, .634], [.76, .634]], '#1a0608', .008); });
        p.groove([[.500, .93], [.500, .59], [.46, .558], [0, .558]], .011);
      });
      p.wash(-1.3, .14, 2.6, .395, '#17191b'); p.line([[-1.3, .530], [1.3, .530]], '#4b5055', .014); p.soft([[-.34, .735, .02], [.34, .735, .02], [.32, .575, .02], [-.32, .575, .02]], '#00000048'); p.plate(0, .655, 'E 733 AA'); p.text('TICO', -.34, .805, .045, '#eef2f4', '700'); p.text('DAEWOO', .34, .805, .032, '#eef2f4', '700');
    },
    side(p, S) { p.rect(1.10 + S.Ra - .03, .1, 1, .458, '#17191b'); p.rect(-3, .1, 3 - 1.23 - S.Ra + .03, .435, '#17191b'); p.groove([[S.zr, .505], [S.zf, .515]], .014); p.groove([[S.zr, .365], [S.zf, .365]], .010); p.rect(-2, .1, 4, .150, '#1c1f22'); p.disc(.88, .600, .020, '#e88a30'); },
    hood: [[1.50, .600], [1.40, .620], [.98, .600]], boot: [] },
};

/* Diskning old ko'rinishi */
const RIMS = {
  temir(D, spoke, g, r) { D(.86, '#6f777c'); D(.80, '#949ca1'); D(.62, '#868e93'); for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * Math.PI * 2); g.fillStyle = '#101214'; g.beginPath(); g.ellipse(0, -r * .70, r * .060, r * .095, 0, 0, 7); g.fill(); g.restore(); } D(.52, '#a0a8ac'); D(.40, '#7c8489'); D(.24, '#1b1d20'); D(.17, '#2c3034'); },
  olti(D, spoke) { D(.90, '#0e1012'); D(.60, '#24282c'); for (let i = 0; i < 6; i++) spoke(i / 6 * Math.PI * 2, .150, .215, .05, '#b4bcc0'); D(.36, '#a7afb3'); },
  qirrali(D, spoke) { D(.91, '#0c0e10'); D(.60, '#1d2125'); for (let i = 0; i < 5; i++) for (const o of [-.27, .27]) { spoke(i / 5 * Math.PI * 2 + o * .92, .070, .105, o * .30, o < 0 ? '#d0d7da' : '#848d92'); } D(.27, '#a3abb0'); },
  yulduz(D, spoke) { D(.89, '#0e1012'); D(.60, '#24282c'); for (let i = 0; i < 7; i++) { for (const o of [-.17, .17]) spoke(i / 7 * Math.PI * 2 + o, .045, .055, o * .5, '#b4bcc0'); spoke(i / 7 * Math.PI * 2, .075, .04, 0, '#a3abb0', .60); } D(.33, '#a7afb3'); },
  qopqoq(D, spoke, g, r) { D(.92, '#a0a8ac'); D(.80, '#b2babe'); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i / 8 * Math.PI * 2); g.fillStyle = '#191c1f'; g.beginPath(); g.roundRect(-r * .075, -r * .80, r * .15, r * .26, r * .06); g.fill(); g.restore(); } D(.42, '#b9c0c4'); D(.26, '#959da1'); },
};
function wheelArt(g, x, y, d, kind) {
  const r = d / 2, D = (k, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r * k, 0, 7); g.fill(); };
  const spoke = (a, w0, w1, lean, c, end = .93) => { g.save(); g.rotate(a); for (const [k, s] of [['#00000088', 1.35], [c, 1]]) { g.fillStyle = k; g.beginPath(); g.moveTo(-r * w0 * s, 0); g.lineTo(r * (lean - w1 * s), -r * end); g.lineTo(r * (lean + w1 * s), -r * end); g.lineTo(r * w0 * s, 0); g.fill(); } g.restore(); };
  g.save(); g.translate(x + r, y + r); D(1, '#3f464a'); D(.985, '#bcc4c8'); D(.940, '#7f888d'); RIMS[kind](D, spoke, g, r);
  if (kind !== 'temir') { D(.20, '#6b7479'); D(.175, '#b9c1c5'); D(.12, '#596166'); if (kind !== 'qopqoq') for (let i = 0; i < 5; i++) { g.fillStyle = '#3f454a'; g.beginPath(); g.arc(Math.sin(i * 1.2566) * r * .265, Math.cos(i * 1.2566) * r * .265, r * .032, 0, 7); g.fill(); } }
  const sh = g.createLinearGradient(0, -r, 0, r); sh.addColorStop(0, '#ffffff38'); sh.addColorStop(.45, '#ffffff00'); sh.addColorStop(1, '#00000059'); D(.985, sh);      // tepadan yorug', pasti soya
  g.restore();
}

/* Hamma modelning surati bitta varaqda */
function carPaint(models) {
  const q = quality.tex < .5 ? .75 : quality.tex < 1 ? 1 : 1.5, c = canvasOf(CAR_ATLAS * q), g = c.getContext('2d'), P = brush(g), { rect, disc, line, soft, grad } = P;
  models.forEach((k, i) => {
    if (k.ready) { const [x, y, s] = carShape(k, i).pic.plate; g.setTransform(q * s, 0, 0, -q * s, q * (x + .26 * s), q * (y + .056 * s)); P.plate(0, 0, '90', k.number); g.setTransform(q, 0, 0, q, 0, 0); return; }
    const S = carShape(k, i), art = CAR_ART[k.art], { H, ax, R } = k, { pic, C, E, zr, zf, Ra, zF, zB, low } = S;
    const area = ([x, y, s, top], x0, w, fn) => { g.save(); g.setTransform(q, 0, 0, q, 0, 0); g.beginPath(); g.rect(x - 1, y - 1, w * s + 2, (top - low) * s + 2); g.clip(); g.transform(s, 0, 0, -s, x - x0 * s, y + top * s); fn(); g.restore(); };
    const both = fn => { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); fn(); g.restore(); } }, clip = (pts, fn) => { g.save(); g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.clip(); fn(); g.restore(); };
    const grow = (pts, d) => { const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n, rx = Math.max(...pts.map(p => Math.abs(p[0] - cx))), ry = Math.max(...pts.map(p => Math.abs(p[1] - cy))); return pts.map(([x, y, r]) => [cx + (x - cx) * (1 + d / rx), cy + (y - cy) * (1 + d / ry), r]); };
    const span = pts => [Math.min(...pts.map(a => a[1])), Math.max(...pts.map(a => a[1]))];
    const ball = (x, y, r, cs) => { const k = g.createRadialGradient(x - r * .25, y + r * .3, r * .05, x, y, r); cs.forEach((c, i) => k.addColorStop(i / (cs.length - 1), c)); return k; };
    const p = { ...P, both, clip, grow, ball,
      soft: (pts, c) => { if (c) return soft(pts, c); g.globalCompositeOperation = 'destination-out'; soft(pts, '#000'); g.globalCompositeOperation = 'source-over'; },
      wipe: (x, y, w, h) => g.clearRect(x, y, w, h), wash: (x, y, w, h, c) => { g.clearRect(x, y, w, h); rect(x, y, w, h, c); },
      oval: (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); },
      groove: (pts, w) => { line(pts.map(([x, y]) => [x, y - w * .8]), '#ffffff38', w * .8); line(pts, '#000000b8', w); },      // panel chizig'i: soya va yorug' qirra
      bars: (x0, x1, y0, y1, n, c, w) => { for (let i = 0; i < n; i++) rect(x0, lerp(y0, y1, (i + .5) / n) - w / 2, x1 - x0, w, c); },
      bowl: (x, y, r, kind) => { const T = { xrom: ['#e9eef0', '#b7c0c5', '#8a949a', '#a5aeb3', '#6d767c'], linza: ['#9fb3c0', '#4d606d', '#18222a', '#0a0e11', '#59626a'], xira: ['#7b858b', '#474e54', '#24282c', '#121417'] }[kind]; disc(x, y, r * 1.07, kind === 'xrom' ? '#4c555b88' : '#08090bcc'); disc(x, y, r, ball(x, y, r, T)); if (kind !== 'xira') { disc(x, y, r * .20, '#ffffffdd'); disc(x - r * .36, y + r * .40, r * .13, '#ffffffbb'); } },
      lamp: (pts, tone, fn) => { const [a, b] = span(pts); soft(grow(pts, .013), '#070809'); soft(pts, grad(a, b, ...tone)); clip(pts, () => { fn(); g.fillStyle = grad(lerp(a, b, .5), b, '#ffffff00', '#ffffff4d'); g.fillRect(0, a, 2, b - a); const x0 = Math.min(...pts.map(v => v[0])), x1 = Math.max(...pts.map(v => v[0])); for (const [u, w, c] of [[.42, .09, '#ffffff3a'], [.60, .03, '#ffffff2a']]) { const x = lerp(x0, x1, u); g.fillStyle = c; g.beginPath(); g.moveTo(x, a); g.lineTo(x + w, a); g.lineTo(x + w + .10, b); g.lineTo(x + .10, b); g.fill(); } }); line([...pts, pts[0]].map(p => [p[0], p[1]]), '#0a0b0cb0', .008); },
      tail: (pts, fn) => { const [a, b] = span(pts); soft(grow(pts, .013), '#100304'); soft(pts, grad(a, b, '#8c0f17', '#d4202a', '#a8141d')); clip(pts, () => { fn(); g.fillStyle = grad(lerp(a, b, .6), b, '#ffffff00', '#ffffff40'); g.fillRect(0, a, 2, b - a); }); line([...pts, pts[0]].map(p => [p[0], p[1]]), '#120305c0', .008); },
      bow: (x, y, w) => { const part = (k, c) => { g.fillStyle = c; for (const s of [[[-.5, -.085], [.42, -.085], [.5, .085], [-.42, .085]], [[-.17, -.19], [.11, -.19], [.17, .19], [-.11, .19]]]) { const m = k > 1 ? 1.07 : k < 1 ? .92 : 1; g.beginPath(); s.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * w * m, y + b * w * k)); g.closePath(); g.fill(); } }; part(1.22, '#4a4f54'); part(1.14, '#f1f4f5'); part(1, '#b9831f'); part(.82, grad(y - .08 * w, y + .08 * w, '#c9922c', '#f2d27c')); },
      daewoo: (x, y, w) => { for (const [k, c] of [[1, '#f3f6f7'], [.84, '#23282d']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, w * k, w * .60 * k, 0, 0, 7); g.fill(); } for (const s of [-1, 0, 1]) line([[x, y - w * .42], [x + s * w * .42, y + w * (s ? .24 : .38)]], '#f3f6f7', w * .17); },
      plate: (x, y, t) => P.plate(x, y, '90', t),
      sand: (y0, y1) => { const y = 2 * y0 - y1; g.fillStyle = grad(.15, y1, '#756e60', '#a39a8a', '#9b9282'); g.beginPath(); g.moveTo(-1.6, .1); g.lineTo(-1.6, y1); g.quadraticCurveTo(0, y, 1.6, y1); g.lineTo(1.6, .1); g.fill(); for (const [d, c, w] of [[-.008, '#ffffff50', .008], [0, '#000000a0', .010]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-1.6, y1 + d); g.quadraticCurveTo(0, y + d, 1.6, y1 + d); g.stroke(); } } };
    const shadeLow = () => { g.fillStyle = grad(low, .46, '#00000066', '#00000000'); g.fillRect(-4, low - .1, 8, .56 - low); rect(-4, low - .1, 8, .125, '#101214'); };

    area(pic.front, -S.F.A, S.F.A * 2, () => { shadeLow(); art.front(p); });
    area(pic.rear, -S.B.A, S.B.A * 2, () => { shadeLow(); art.rear(p); });
    area(pic.side, zr, zf - zr, () => {
      shadeLow(); art.side?.(p, S); const z = f => C(f, 0)[0], arcTo = (c, a0, a1, r) => { const o = []; for (let i = 0; i <= 8; i++) { const a = lerp(a0, a1, i / 8) * DEG; o.push([c + r * Math.cos(a), R + r * Math.sin(a)]); } return o; };
      for (const a of ax) { disc(a, R, Ra + .035, '#0000001e'); disc(a, R, Ra + .004, '#060708'); }
      // Eshik chiziqlari: old va orqa eshik; orqasi g'ildirak uyasini aylanib o'tadi
      const y0 = k.foot[1] + .075, zE = z(k.shut ?? .90); p.groove([[zF, E(zF) - .012], [zF - .006, .60], [zF - .004, y0 + .05], [zF - .05, y0]], .010); p.groove([[zF - .05, y0], [zB, y0]], .009); p.groove([[zB, E(zB) - .012], [zB - .008, y0]], .011); p.groove([[zB, y0], [ax[1] + Ra + .10, y0], ...arcTo(ax[1], 12, 58, Ra + .075), [zE, E(zE) - .02]], .010);
      for (const l of k.lines ?? []) p.groove(l, .012);
      // Oynalar: rezina hoshiya, to'q shisha, qiya yaltiroq
      const pane = w => (typeof w[0] === 'number' ? [[w[0], .06], ...[0, .33, .67, 1].map(u => [lerp(w[0], w[1], u), .955]), [w[1], .06]] : w).map(([f, t, r = .032], i, a) => [...C(f, t), typeof w[0] === 'number' && (i === 2 || i === 3) ? .001 : r]), all = k.win.panes, dlo = k.win.loop;
      if (dlo) { const L = dlo.map(([f, t, r]) => [...C(f, t), r ?? .05]); soft(grow(L, .022), grad(.95, H - .1, '#8d979c', '#cfd6d9')); soft(L, '#090a0b'); }
      if (k.win.black) for (const [a, b] of k.win.black) soft([[...C(a, .03), .01], [...C(a, .985), .01], [...C(b, .985), .01], [...C(b, .03), .01]], '#0b0c0e');
      for (const w of all) { const L = pane(w), [a, b] = span(L); soft(grow(L, .016), '#08090a'); soft(L, grad(a, b, '#0b1013', '#0f161a', '#1b252c')); clip(L, () => { for (const [d, w2, c] of [[.10, .16, '#ffffff0b'], [.36, .05, '#ffffff08']]) { const x = Math.max(...L.map(v => v[0])) - d; g.fillStyle = c; g.beginPath(); g.moveTo(x, b); g.lineTo(x - w2, b); g.lineTo(x - w2 - .22, a); g.lineTo(x - .22, a); g.fill(); } }); }
      const first = k.win.belt ?? [.02, .95]; line([.0, .25, .5, .75, 1].map(u => { const f = lerp(first[0], first[1], u), v = C(f, .012); return [v[0], v[1]]; }), k.win.trim ?? '#0b0c0e', k.win.trim ? .018 : .014);
      for (const x of [zB + .13, k.grip2 ?? ax[1] + Ra + .07]) { const y = E(x) - (k.gripY ?? .115); g.fillStyle = '#00000038'; g.beginPath(); g.ellipse(x, y - .004, .085, .030, 0, 0, 7); g.fill(); }
    });
    // Kapot va yukxona chiziqlari: yuqoridan ko'rinish, [z, x]
    const lid = ([x, y, s], z0, w, d, lists) => { g.save(); g.setTransform(q, 0, 0, q, 0, 0); g.beginPath(); g.rect(x - 1, y - 1, w * s + 2, d * s + 2); g.clip(); g.transform(-s, 0, 0, s, x + z0 * s, y); for (const [l, c, o, t] of lists) if (l?.length) line(l.map(([a, b]) => [a - o, b + o]), c, t); g.restore(); };
    lid(pic.hood, S.h, S.h - k.cab.zA + .02, S.w, [[art.hood, '#ffffff40', .008, .008], [art.hood, '#000000b8', 0, .011], ...(art.ribs ?? []).flatMap(l => [[l, '#00000030', .012, .020], [l, '#ffffff30', 0, .014]])]);
    lid(pic.boot, k.cab.zC + .1, S.h + k.cab.zC + .1, S.w, [[art.boot, '#ffffff40', .008, .008], [art.boot, '#000000b8', 0, .011]]);
    g.setTransform(q, 0, 0, q, 0, 0); wheelArt(g, pic.wheel[0], pic.wheel[1], pic.wheel[2], k.rim);
  });
  const t = pixelTexture(c, d => { for (let i = 3; i < d.length; i += 4) if (!d[i]) d[i - 3] = d[i - 2] = d[i - 1] = 105; }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t;
}
/* Yaltiroq lak: osmon va ko'cha aksi, quyosh dog'i; oyna va xrom kuchliroq aks ettiradi; tormozda qizil chiroqlar yonadi */
function carMaterial(models, envMap) {
  const m = new THREE.MeshLambertMaterial({ map: carPaint(models), side: THREE.DoubleSide, envMap, combine: THREE.MixOperation, reflectivity: .8 });
  m.onBeforeCompile = s => {
    nightly(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 iB; attribute vec4 aFlat; varying vec3 vCar; varying vec4 vFlat;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvCar = vec3(iB.x, position.y, position.z); vFlat = aFlat;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCar; varying vec4 vFlat;').replace('#include <map_fragment>', 'vec4 tx = texture2D(map, vMapUv); float solid = min(vFlat.a, 1.), shine = smoothstep(1.2, 1.8, vFlat.a), lit = step(2.5, vFlat.a);').replace('#include <color_fragment>', 'diffuseColor.rgb = mix(mix(vColor, tx.rgb, tx.a), vFlat.rgb, solid);')
      .replace('#include <specularmap_fragment>', `float lum = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), specularStrength = mix(mix(mix(.13, .46, 1. - smoothstep(.004, .09, lum)), .05 + .24 * smoothstep(.90, .97, vCar.y), tx.a) * (1. - solid), .50, shine);
        if (!gl_FrontFacing) { diffuseColor.rgb = vCar.y > .98 ? vec3(.085, .11, .12) : vec3(.030, .033, .036); specularStrength = 0.; }
        else if (vCar.z < 0.) totalEmissiveRadiance += (tx.rgb * tx.a * smoothstep(.18, .4, tx.r - max(tx.g, tx.b) * 1.6) + vFlat.rgb * lit) * (vCar.x + uNight * step(.1, vCar.x) * .8) * .5;
        else totalEmissiveRadiance += uNight * step(.1, vCar.x) * (tx.rgb * tx.a * smoothstep(.42, .75, min(tx.r, min(tx.g, tx.b))) + vFlat.rgb * lit) * 1.6;      // yoniq faralar`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
        { vec3 sl = directionalLights[ 0 ].direction; float hit = pow( max( dot( normal, normalize( sl + normalize( vViewPosition ) ) ), 0. ), mix(90., 700., max(shine, tx.a)) ), full = max( dot( normal, sl ), .05 ) * diffuseColor.g * RECIPROCAL_PI * directionalLights[ 0 ].color.g;
          totalEmissiveRadiance += directionalLights[ 0 ].color * hit * specularStrength * .9 * clamp( reflectedLight.directDiffuse.g / max( full, 1e-4 ), 0., 1. ); }
        #endif`)
      .replace('#include <envmap_fragment>', GLOSS);
  };
  m.customProgramCacheKey = () => 'mashina'; return m;
}
