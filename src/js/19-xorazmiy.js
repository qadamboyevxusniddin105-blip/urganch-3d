/* ════════════════════════════════════════════════════════════════════
   8g. Al-Xorazmiy haykali, ustunli yarim halqa va orqasidagi uzun bino — ikki surat bo'yicha
   O'lchamlar metrda, XOR koordinatasida: +Z — haykal qaragan tomon, +X — unga qaraganda o'ngda
   ════════════════════════════════════════════════════════════════════ */
function buildXorazmiy() {
  const X = XOR, s = new Site(X.x, X.z, X.rot), low = quality.tex < 1, O = [0, 0], PI = Math.PI, PI2 = PI * 2, H = X.H, { solid, thin } = wallKit(s, null, { W: [0, 0, 0, 0] });
  // Varaqlar: marmar, naqsh va yozuv, bronza, bino
  const T = new Sheet(), N = new Sheet(), B = new Sheet(), F = new Sheet(), Y = new Sheet();

  /* ── Suratlar ── */
  const marmar = cellTexture(256, 256, 2.4, 2.4, (g, w, h) => {
    const r = makeRng(81); g.fillStyle = '#efe9de'; g.fillRect(0, 0, w, h);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const k = r(), x = (i + (j % 2) * .5) * w / 2; g.fillStyle = `rgba(${k > .5 ? '255,252,244' : '212,200,180'},${Math.abs(k - .5) * .8})`; for (const o of [0, -w]) g.fillRect(x + o, j * h / 4, w / 2, h / 4); g.fillStyle = 'rgba(120,108,92,.34)'; g.fillRect(x % w, j * h / 4, 1.6, h / 4); }
    for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${r() > .5 ? '176,160,140' : '255,253,248'},.22)`; g.lineWidth = 1 + r() * 2; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y + (r() - .5) * 26, x + 46 * r() + 8, y + (r() - .5) * 30); g.stroke(); }
    g.fillStyle = 'rgba(112,100,86,.36)'; for (let j = 0; j < 4; j++) g.fillRect(0, j * h / 4, w, 1.8);
  });
  // Naqshlar sahifasi, 6,4 × 4 m: gulli tasma, ustun boshi, yozuv, gilam, gullar
  const at = { tasma: 2.65, bosh: .72 };
  const naqsh = cellTexture(low ? 704 : 1280, low ? 440 : 800, 6.4, 4, (g, w) => {
    const k = w / 6.4, r = makeRng(82), box = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x, 4 - y - b, a, b); }; g.scale(k, k); box('#f3f0e8', 0, 0, 6.4, 4);
    // to'q ko'k ustida oq islimiy naqsh
    box('#1c2134', 0, at.tasma, 6.4, 1.35); g.lineCap = 'round';
    for (let i = 0; i < 14; i++) for (const v of [0, 1]) for (const m of [1, -1]) { const u = 6.4 / 14, cx = (i + v * .5) * u, cy = 4 - at.tasma - .675 + (v - .5) * .6; for (const wrapX of i || v ? [0] : [0, 6.4]) { g.save(); g.translate(cx + wrapX, cy); g.scale(m * u / .8, .5); for (const q of [1, -1]) { g.save(); g.scale(1, q); g.strokeStyle = '#b9bdca'; g.lineWidth = .026; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(.1, .3, .38, .1, .4, .42); g.stroke(); g.beginPath(); g.moveTo(.06, .2); g.bezierCurveTo(.02, .5, .3, .62, .3, .4); g.bezierCurveTo(.3, .3, .18, .32, .2, .42); g.stroke(); g.lineWidth = .015; g.strokeStyle = '#7d859c'; g.beginPath(); g.moveTo(.4, 0); g.bezierCurveTo(.3, .1, .2, .02, .14, .12); g.moveTo(0, .62); g.quadraticCurveTo(.2, .66, .4, .6); g.stroke(); g.fillStyle = '#dfe2e8'; for (const [x, y, a] of [[.2, .42, .034], [.36, .22, .028], [.4, .55, .034], [.24, .14, .02]]) { g.beginPath(); g.arc(x, y, a, 0, 7); g.fill(); } g.restore(); } g.fillStyle = '#e8eaee'; for (let p = 0; p < 6; p++) { g.beginPath(); g.ellipse(.09 * Math.cos(p * PI / 3), .09 * Math.sin(p * PI / 3), .06, .03, p * PI / 3, 0, 7); g.fill(); } g.fillStyle = '#a98a48'; g.beginPath(); g.arc(0, 0, .035, 0, 7); g.fill(); g.restore(); } }
    for (const y of [at.tasma + .02, at.tasma + 1.28]) box('#c4c8d2', 0, y, 6.4, .035);
    // ustun boshi: qatorma-qator tilla va qora romblar
    box('#f1ede3', 0, at.bosh, 6.4, 1.86); for (let j = 0; j < 7; j++) for (let i = 0; i < 32; i++) { const x = (i + (j % 2) * .5) * .2, y = 4 - at.bosh - .42 - j * .185, a = .083, b = .105; for (const o of [0, 6.4]) { g.fillStyle = (i + j) % 3 ? '#3a3430' : '#b28a3e'; g.beginPath(); g.moveTo(x - o, y - b); g.lineTo(x + a - o, y); g.lineTo(x - o, y + b); g.lineTo(x - a - o, y); g.fill(); } g.fillStyle = 'rgba(130,118,100,.35)'; g.fillRect(x - .005, y + b, .01, .08); }
    for (let i = 0; i < 32; i++) { g.fillStyle = 'rgba(150,136,116,.45)'; g.beginPath(); g.arc(i * .2 + .1, 4 - at.bosh - .13, .075, 0, PI); g.fill(); } box('#b08c44', 0, at.bosh, 6.4, .05); box('rgba(120,108,92,.4)', 0, at.bosh + 1.74, 6.4, .03);
    // tilla yozuv, gilam (2,2 m) va gullar qatori
    g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#b98f3c'; g.font = '700 .5px "Noto Serif", Georgia, "Times New Roman", serif'; g.save(); g.translate(1.62, 4 - .585); const tw = g.measureText('MUHAMMAD AL-XORAZMIY').width; g.scale(3.1 / tw, .62); g.fillText('MUHAMMAD AL-XORAZMIY', 0, 0); g.restore();
    box('#2f5229', 0, 0, 2.2, .4); for (const x of [.03, 1.75]) { box('#7d1f2c', x, 0, .42, .4); box('#e3d6b4', x + .03, 0, .025, .4); box('#e3d6b4', x + .365, 0, .025, .4); g.strokeStyle = '#d8b9a4'; g.lineWidth = .02; g.beginPath(); g.arc(x + .21, 3.8, .07, 0, 5); g.moveTo(x + .12, 3.86); g.lineTo(x + .3, 3.74); g.stroke(); }
    box('#f3f0e8', 3.18, .4, .2, .32); box('#5a1620', 2.4, 0, 2.4, .4); for (let i = 0; i < 260; i++) { const y = .04 + r() * .32; g.fillStyle = y > .14 && y < .27 ? ['#f2ede0', '#e6dfcf', '#d8d9c2'][i % 3] : ['#a3202f', '#7e1826', '#c23341', '#3f5a2c'][i % 4]; g.beginPath(); g.arc(2.42 + r() * 2.36, 4 - y, .035, 0, 7); g.fill(); }
  });
  const BW = 6.2, BH = X.top, fasad = cellTexture(low ? 256 : 512, low ? 950 : 1900, BW, BH, (g, w, h) => {
    const k = w / BW, ky = h / BH, r = makeRng(83), b = (c, x, y, a, e) => { g.fillStyle = c; g.fillRect(x * k, (BH - y - e) * ky, a * k, e * ky); };
    b('#c3bb9f', 0, 0, BW, BH); for (let y = 3.6; y < 19; y += 1.2) b('rgba(96,86,64,.22)', 0, y, BW, .04); for (const x of [3.1, 2.62, 3.58]) b('rgba(96,86,64,.2)', x, 3.6, .035, 15.4);
    // granit poydevor va yerto'la derazalari
    b('#6b4339', 0, 0, BW, 3.6); for (let i = 0; i < 900; i++) { g.fillStyle = r() > .5 ? 'rgba(150,104,92,.35)' : 'rgba(48,28,24,.3)'; g.fillRect(r() * w, (BH - 3.6 * r()) * ky, 2, 2); } for (let x = 0; x < BW; x += 1.24) b('rgba(38,22,18,.4)', x, 0, .035, 3.6); for (const y of [1.2, 2.4]) b('rgba(38,22,18,.4)', 0, y, BW, .035); b('#8a5c50', 0, 3.42, BW, .18);
    // ikki deraza ustuni: pastda uch qavat bo'yi yaxlit, tepada kichik deraza
    for (const x of [.86, 3.86]) {
      b('#30292a', x + .2, 1.5, 1.1, 1.1); b('#4b4240', x + .3, 1.62, .9, .86);
      b('#dfe5e4', x < 2 ? x + 1.5 : x - .42, 3.6, .42, 11.6); b('#cfd7d6', x < 2 ? x - .18 : x + 1.5, 3.6, .18, 11.6);
      b('#2c2626', x, 3.7, 1.5, 11.4); for (let j = 0; j < 9; j++) for (const i of [0, 1]) { const v = r(), y = 3.78 + j * 1.265, q = (j % 3) === 2; g.globalAlpha = .55 + v * .45; b(q ? '#463d3b' : v > .8 ? '#7b7470' : v > .45 ? '#5a504c' : '#40383a', x + .06 + i * .72, y, .66, 1.19); g.globalAlpha = 1; if (!q && r() > .72) { b('#8d8781', x + .1 + i * .72, y + .1, .58, .05); b('#1e1a1b', x + .12 + i * .72, y + .16, .54, .8); } }
      b('#d8dcd4', x - .1, 16.05, 1.7, .1); b('#2c2626', x, 16.2, 1.5, 2); for (const i of [0, 1]) b(r() > .5 ? '#4d4442' : '#665d59', x + .07 + i * .72, 16.27, .64, 1.4); b('#3b3332', x + .07, 17.72, 1.36, .4);
    }
    { const q = g.createLinearGradient(0, (BH - 19) * ky, 0, (BH - 17.2) * ky); q.addColorStop(0, 'rgba(40,44,52,.5)'); q.addColorStop(1, 'rgba(40,44,52,0)'); g.fillStyle = q; g.fillRect(0, (BH - 19) * ky, w, 1.8 * ky); }
    // oq ustunlar bo'lak chetida
    for (const x of [-.36, BW - .36]) { b('#e4e9e9', x, 3.6, .72, 15.4); b('rgba(104,116,120,.28)', x + .02, 3.6, .04, 15.4); b('rgba(120,130,132,.4)', x + .66, 3.6, .05, 15.4); for (let y = 4.4; y < 19; y += 1.45) b('rgba(108,120,122,.42)', x, y, .72, .035); }
    // havorang-oq friz va karniz
    b('#ccd9da', 0, 19, BW, 4); b('#dbe4e4', 0, 19.1, BW, 1.3); b('#8b979a', 0, 20.42, BW, .12); b('#c0cfcf', 0, 20.54, BW, 1.36); b('#6f7a78', 0, 21.86, BW, .13); b('#dde5e4', 0, 22, BW, 1); for (let i = 0; i < 10; i++) { b('rgba(92,112,116,.35)', i * .62, 19, .035, 2.86); b('rgba(92,112,116,.22)', i * .62 + .31, 22, .03, 1); }
  });

  /* ── Zinapoyali doira supa ── */
  { const n = low ? 40 : 72, { zp, Rt, Rb, steps: K } = X, dh = H / K, dr = (Rb - Rt) / K, A = Array.from({ length: n + 1 }, (_, i) => [Math.sin(i / n * PI2), Math.cos(i / n * PI2)]);
    for (let j = 0; j < K; j++) { const r0 = Rt + j * dr, r1 = r0 + dr, y = H - j * dh; T.color(low ? '#e6dccb' : j % 2 ? '#d3c9b8' : '#dbd1c0').curve(0, zp, r0 + .03, 0, PI2, y - dh, y, n); T.color(low ? '#ddd4c4' : j % 2 ? '#efe6d6' : '#f5ecdd'); for (let i = 0; i < n; i++) { const [a, b] = [A[i], A[i + 1]], P = (q, r) => [q[0] * r, y - dh, zp + q[1] * r], u = i / n * PI2 * r1, v = (i + 1) / n * PI2 * r1; if (j < K - 1) T.quad(P(a, r1 + .03), P(b, r1 + .03), P(b, r0), P(a, r0), [u, 0], [v, 0], [v, dr], [u, dr]); } }
    T.color('#f1e8d8'); for (let i = 0; i < n; i++) { const P = (q, r) => [q[0] * r, H, zp + q[1] * r], a = P(A[i], Rt + .03), b = P(A[i + 1], Rt + .03), c = [0, H, zp], u = p => [p[0], p[2]]; T.to(0, 1, 0).quad(a, b, c, c, u(a), u(b), u(c), u(c)); } T.to();
    platform(s, 17, X.height); for (const t of [0, PI / 4]) addCollider(...s.world(0, zp), 2 * Rb * .9 * M, 2 * Rb * .9 * M, s.rot + t, -.1, (H + .4) * M, 'zina');
    // zinaga to'shalgan gilam
    const C = 1.1, e = r => zp + r + .06, cu = [[0, 0], [2.2, 0], [2.2, .36], [0, .36]], strip = (a, b, ya, yb) => N.quad([-C, ya, a], [C, ya, a], [C, yb, b], [-C, yb, b], ...cu); N.color('#ffffff');
    for (let j = 0; j < K; j++) { const r0 = Rt + j * dr, y = H - j * dh + .02; strip(e(r0) + .02, e(r0) + .02, y - dh, y); if (j < K - 1) strip(e(r0 + dr) + .02, e(r0), y - dh, y - dh); } for (let z = 5.2; z < e(Rt) - .2; z += 1) strip(Math.min(z + 1, e(Rt) + .02), z, H + .02, H + .02); }

  /* ── Haykal tagkursisi: to'rt pog'ona marmar, oldida qiya tosh ── */
  const zs = X.zs, th = .37, base = H + 4 * th;
  { const oct = (w, d, y) => { const c = w * .3; return [[-w, d - c], [-w + c, d], [w - c, d], [w, d - c], [w, -d + c], [w - c, -d], [-w + c, -d], [-w, -d + c]].map(([x, z]) => [x, y, z + zs]); }, tier = [[3.55, 3.3], [3.2, 2.95], [2.85, 2.6], [2.5, 2.25]];
    tier.forEach(([w, d], j) => { const y0 = H + j * th, a = oct(w, d, y0), b = oct(w, d, y0 + th), [iw, id] = tier[j + 1] ?? [0, 0], c = oct(iw, id, y0 + th); for (let i = 0; i < 8; i++) { const k = (i + 1) % 8, l = Math.hypot(a[k][0] - a[i][0], a[k][2] - a[i][2]); T.color('#ddd2bf').quad(a[i], a[k], b[k], b[i], [0, .1], [l, .1], [l, .47], [0, .47]).color('#f4ecde').quad(b[i], b[k], c[k], c[i], [0, .1], [l, .1], [l, .4], [0, .4]);
      if (j > 1 && (i < 3 || i === 7)) { const o = p => [p[0] * 1.012, p[1], (p[2] - zs) * 1.012 + zs]; N.quad(o(a[i]), o(a[k]), o(b[k]), o(b[i]), [2.4, .02], [2.4 + Math.min(2.4, l), .02], [2.4 + Math.min(2.4, l), .38], [2.4, .38]); } } });
    const z = zs + 3.36, y0 = H + th * .9, y1 = H + th * 3.05; T.color('#efe6d6').quad([-1.05, y0, z - .1], [1.05, y0, z - .1], [1.05, y1, z + .32], [-1.05, y1, z + .32], [0, 0], [2.1, 0], [2.1, .8], [0, .8]).quad([-1.05, y1, z + .32], [1.05, y1, z + .32], [1.05, y1, z - .9], [-1.05, y1, z - .9], [0, 0], [2.1, 0], [2.1, 1.2], [0, 1.2]).color('#c9bda8'); for (const q of [-1, 1]) T.to(q, 0, 0).quad([q * 1.05, y0, z - .1], [q * 1.05, y1, z + .32], [q * 1.05, y1, z - .9], [q * 1.05, y0, z - .9], O, [.8, .8], [0, .8], O); T.to();
    for (const [a, b] of [[.03, .38], [.41, .76]]) { const f = v => [lerp(y0, y1, v), z - .1 + .42 * v + .02], [ya, za] = f(a), [yb, zb] = f(b); N.quad([-1.05, ya, za], [1.05, ya, za], [1.05, yb, zb], [-1.05, yb, zb], [2.4, .02], [4.5, .02], [4.5, .38], [2.4, .38]); }
    B.color('#37292a').box(-1.6, 1.6, base, base + .44, zs - 1.45, zs + 1.45);
    thin(-3.4, 3.4, zs - 3.2, zs + 3.3, base); addCollider(...s.world(0, zs), 2.9 * M, 2.5 * M, s.rot, 0, (base + 7.4) * M, 'bino'); }

  /* ── To'rtta ustun: qizil granit poya, kesma tosh tana, naqshli bosh ── */
  const cols = [-90, -30, 30, 90].map(a => [X.Rc * Math.sin(a * DEG), -X.Rc * Math.cos(a * DEG), a]);
  for (const [x, z, a] of cols) {
    const n = low ? 10 : 18, hb = X.cap - H, turn = (list, m, S, uv, off = 0) => loft(S, list.map(([y, r]) => Array.from({ length: m }, (_, i) => { const t = (i / m) * PI2 + off; return [x + r * Math.sin(t), H + y, z + r * Math.cos(t)]; })), undefined, { uv, cap: false });
    // yog'och o'rniga sakkiz qirrali granit: qirralari tekis bo'lsin
    const g8 = [[0, .84], [.12, .84], [.14, .78], [.52, .72], [.53, .62], [2, .43]]; for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) { const P = (i, [y, r]) => { const t = (i + .5) * PI / 4 - a * DEG; return [x + r * Math.sin(t), H + y, z + r * Math.cos(t)]; }; T.color(j % 2 ? '#8d5143' : '#81483b').quad(P(i, g8[j]), P(i + 1, g8[j]), P(i + 1, g8[j + 1]), P(i, g8[j + 1]), [.1, .1], [.5, .1], [.5, .5], [.1, .5]); }
    const uv = r => (p, k) => [k * PI2 * r, p[1]]; T.color('#efe9dc'); turn([[2, .3], [2.05, .36], [2.2, .41], [2.34, .35], [2.42, .22]], n, T, uv(.4)); turn([[2.62, .2], [2.68, .32], [2.86, .43], [3.2, .48], [3.8, .485], [hb - 1.86, .27]], n, T, uv(.45)); T.color('#a98544'); turn([[2.4, .2], [2.64, .21]], n, T, uv(.2)); T.color('#ffffff');
    const bosh = [[0, .29], [.1, .31], [.5, .42], [1.0, .6], [1.4, .78], [1.62, .84], [1.86, .86]]; turn(bosh.map(([y, r]) => [hb - 1.86 + y, r]), low ? 12 : 20, N, (p, k) => [k * 6.4 * .5, at.bosh + p[1] - (X.cap - 1.86)], a * DEG);
    thin(x - .6, x + .6, z - .6, z + .6, X.cap);
  }

  /* ── Yarim halqa: oq to'sin, to'q naqshli tasma, kronshteynlar, keng karniz ── */
  { const K = low ? 18 : 30, y0 = X.cap, e = 1.2;
    // Markaz chizig'idan o masofadagi kontur: ikki uchi oldinga to'g'ri davom etadi. side: 1 — tashqi, −1 — ichki
    const line = (o, side) => { const r = X.Rc + side * o, z = e + o - 1.15; return [[-r, z], ...Array.from({ length: K + 1 }, (_, i) => { const t = (i / K - .5) * PI; return [r * Math.sin(t), -r * Math.cos(t)]; }), [r, z]]; };
    const band = (S, [oa, ya], [ob, yb], va, vb, c) => { S.color(c); for (const side of [1, -1]) { const a = line(oa, side), b = line(ob, side); let u = 0; for (let i = 0; i < a.length - 1; i++) { const l = Math.hypot(a[i + 1][0] - a[i][0], a[i + 1][1] - a[i][1]), p = [a[i][0], ya, a[i][1]], q = [a[i + 1][0], ya, a[i + 1][1]], v = [b[i + 1][0], yb, b[i + 1][1]], w = [b[i][0], yb, b[i][1]], t = [[u, va], [u + l, va], [u + l, vb], [u, vb]]; side > 0 ? S.quad(q, p, w, v, t[1], t[0], t[3], t[2]) : S.quad(p, q, v, w, ...t); u += l; } }
      for (const q of [-1, 1]) { const i = q < 0 ? 0 : K + 2, A = line(oa, 1)[i], a = line(oa, -1)[i], D = line(ob, 1)[i], d = line(ob, -1)[i], l = Math.abs(A[0] - a[0]), P = [[A[0], ya, A[1]], [a[0], ya, a[1]], [d[0], yb, d[1]], [D[0], yb, D[1]]], t = [[0, va], [l, va], [l, vb], [0, vb]]; q < 0 ? S.quad(...P, ...t) : S.quad(P[1], P[0], P[3], P[2], ...t); } };
    const flat = (o, y, up, c) => { const a = line(o, 1), b = line(o, -1); T.color(c).to(0, up, 0); for (let i = 0; i < a.length - 1; i++) { const q = [[a[i][0], y, a[i][1]], [a[i + 1][0], y, a[i + 1][1]], [b[i + 1][0], y, b[i + 1][1]], [b[i][0], y, b[i][1]]]; T.quad(...q, ...q.map(p => [p[0], p[2]])); } T.to(); };
    const w = '#fffaf0', d = '#cfc6b6'; flat(1.25, y0, -1, '#d9d0c0'); band(T, [1.25, y0], [1.25, y0 + .68], .01, .59, w); band(T, [1.25, y0 + .68], [1.12, y0 + .7], 0, .1, w); band(N, [1.12, y0 + .7], [1.12, y0 + 2], at.tasma + .02, at.tasma + 1.32, '#ffffff'); band(T, [1.16, y0 + 2], [1.24, y0 + 2.12], 0, .1, w); band(T, [1.24, y0 + 2.12], [1.62, y0 + 3.22], .02, 1.1, '#e3dac9'); band(T, [1.62, y0 + 3.22], [2.12, y0 + 3.24], 0, .5, '#bfb5a4'); band(T, [2.12, y0 + 3.24], [2.2, y0 + 3.84], .01, .59, w); flat(2.2, y0 + 3.84, 1, '#d8cfbf');
    // kronshteynlar
    const kr = (px, pz, nx, nz) => { const tx = -nz * .15, tz = nx * .15, P = (o, y, q) => [px + nx * o + tx * q, y0 + y, pz + nz * o + tz * q], a = [[0, 2.14], [.92, 2.86], [.92, 3.24], [.3, 3.24]], O4 = [O, O, O, O]; T.color('#fff8ec').to(nx, 0, nz).quad(P(...a[1], -1), P(...a[1], 1), P(...a[2], 1), P(...a[2], -1), ...O4); T.color('#e0d7c6').to(nx, -1, nz).quad(P(...a[0], -1), P(...a[0], 1), P(...a[1], 1), P(...a[1], -1), ...O4); for (const q of [-1, 1]) T.color(q > 0 ? '#ece3d3' : d).to(tx * q, 0, tz * q).quad(...a.map(p => P(...p, q)), ...O4); T.to(); };
    for (const [side, n] of [[-1, low ? 13 : 17], [1, low ? 17 : 23]]) for (let i = 0; i < n; i++) { const t = ((i + .5) / n - .5) * PI, r = X.Rc + side * 1.17; kr(r * Math.sin(t), -r * Math.cos(t), side * Math.sin(t), -side * Math.cos(t)); }
    for (const q of [-1, 1]) for (const k of [-.72, 0, .72]) kr(q * X.Rc + k, e + .02, 0, 1);
    // ichki tomonda tilla yozuv
    const r = X.Rc - 1.27, L = 6.6, n = low ? 18 : 30, a = .5 * L / r; N.color('#fff6e6'); for (let i = 0; i < n; i++) { const A = k => (k / n - .5) * PI, U = k => clamp(.04 + 3.16 * (A(k) / a + 1) / 2, 0, 3.24), P = (k, y) => [r * Math.sin(A(k)), y0 + y, -r * Math.cos(A(k))]; N.quad(P(i, .01), P(i + 1, .01), P(i + 1, .66), P(i, .66), [U(i), .43], [U(i + 1), .43], [U(i + 1), .7], [U(i), .7]); } }

  /* ── Haykal: qo'llarini yoygan, salla va choponli olim ── */
  { const m = mat4(0, base + .44, zs, 3.98, 3.98, 3.98), c1 = '#8c7a74', c2 = '#a08d84', c3 = '#5a4c49', sg = low ? 7 : 11;
    const L = (c, p, k = sg) => limb(B.color(c), p, m, k), E = (c, r, o) => loft(B.color(c), r, m, o), egg = (c, x, y, z, a, b, d, k = low ? 8 : 12) => E(c, [-.98, -.75, -.4, 0, .4, .75, .98].map(t => { const w = Math.sqrt(1 - t * t); return oval(y + b * t, x, z, a * w, d * w, k); }));
    // Quyosh haykalning orqasidan tushadi: taxlamalar bilinishi uchun yorug'lik rangga singdiriladi
    const nur = (from, f) => { for (let i = from; i < B.c.length; i += 3) { const k = f(B.n[i], B.n[i + 1], B.n[i + 2]); for (const q of [0, 1, 2]) B.c[i + q] *= k; } }, old = B.c.length;
    // Mato taxlamasi: [burchak, balandlik] uch nuqtasidan o'tuvchi do'nglik va ikki yonidagi ariqcha
    const fold = (list, t, y) => { let k = 0; for (const [p, w, h] of list) { const [a, b, c] = p; if (y > a[1] + .05 || y < c[1] - .05) continue; const u = clamp((a[1] - y) / (a[1] - c[1]), 0, 1), v = (a[1] - b[1]) / (a[1] - c[1]), T = a[0] * (u - v) * (u - 1) / v + b[0] * u * (u - 1) / (v * (v - 1)) + c[0] * u * (u - v) / (1 - v), d = (t - T) / w; k += h * (1 - d * d) * Math.exp(-d * d / 2) * Math.min(1, 6 * Math.min(u + .06, 1.06 - u)); } return k; };
    const n = low ? 22 : 40, ring = (y, x, z, a, b, f) => Array.from({ length: n }, (_, i) => { const u = i / n * PI2 - PI, t = u - .5 * Math.sin(u), k = 1 + f(t, y); return [x + a * k * Math.sin(t), y, z + b * k * Math.cos(t)]; }), rows = (y0, y1, k, f) => Array.from({ length: k + 1 }, (_, i) => f(lerp(y0, y1, i / k)));
    const along = (p, y) => { let i = 1; while (i < p.length - 1 && p[i][0] < y) i++; const [a, b] = [p[i - 1], p[i]], u = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return a.map((v, j) => lerp(v, b[j], u)); };
    // Etak: o'ng oyoq oldinga chiqqan, taxlamalar chap sondan tizzaga oqadi
    const etak = [[[[-.55, 1.0], [.1, .74], [.8, .42]], .15, .09], [[[.95, .92], [.45, .56], [-.12, .2]], .145, .13], [[[1.05, .68], [.65, .34], [.1, .03]], .135, .13], [[[1.1, .46], [.85, .2], [.5, -.02]], .12, .115], [[[.35, 1.0], [.0, .82], [-.7, .66]], .14, .085], [[[-.8, .5], [-.86, .24], [-.98, -.02]], .11, .1], [[[-.12, .42], [-.2, .2], [-.12, -.02]], .11, .12], [[[.1, .5], [-.2, .42], [-.7, .37]], .12, .07]];
    E(c1, rows(0, 1.02, low ? 13 : 24, y => { const [, x, a, b, z] = along([[0, .035, .228, .165, .02], [.12, .035, .216, .156, .02], [.4, .025, .2, .15, .026], [.6, .02, .2, .15, .03], [.85, .012, .196, .143, .015], [1.02, .006, .18, .13, .008]], y); return ring(y, x, z, a, b, (t, y) => fold(etak, t, y) + .15 * Math.exp(-(((t + .42) / .36) ** 2) - (((y - .52) / .17) ** 2)) + .1 * Math.exp(-(((t + .45) / .3) ** 2)) * clamp((.5 - y) * 4, 0, 1) + .035 * Math.sin(t * 9 + 1) * clamp(1 - y * 4, 0, 1)); }));
    // Belbog' va ko'krak
    const kok = [[[[.8, 1.44], [.25, 1.27], [-.75, 1.13]], .15, .085], [[[-.85, 1.38], [-.25, 1.29], [.45, 1.22]], .13, .055], [[[.9, 1.26], [.4, 1.17], [-.2, 1.1]], .12, .075]], bel = [[[[-1.1, 1.1], [0, 1.07], [1.1, 1.05]], .1, .03]];
    E(c1, [[1.0, .186, .134, 0], [1.012, .191, .139, .4], [1.035, .189, .137, -.5], [1.055, .193, .141, .6], [1.075, .189, .137, -.4], [1.095, .191, .139, .4], [1.108, .184, .132, 0]].map(([y, a, b, k]) => ring(y, .005, .008, a, b, t => .02 * k * Math.sin(t * 2 + y * 60) + .01 * k)));
    E(c1, rows(1.1, 1.465, low ? 7 : 13, y => { const [, a, b] = along([[1.1, .18, .13], [1.2, .184, .14], [1.31, .188, .145], [1.38, .182, .13], [1.43, .15, .102], [1.465, .095, .08]], y); return ring(y, .002, .008, a, b, (t, y) => fold(kok, t, y)); }));
    E(c2, [[1.4, .13, .12], [1.42, .14, .13], [1.443, .122, .113], [1.45, .108, .1], [1.462, .1, .094], [1.475, .076, .072]].map(([y, a, b]) => oval(y, 0, .012, a, b, low ? 14 : 22)));      // yoqa
    const soya = (x, y, z) => .13 + 1.85 * Math.max(0, x * -.68 + y * .42 + z * .6) ** 1.9; nur(old, soya);
    // Chopon: yelkadan to'piqqacha, oldi ochiq
    { const from = B.c.length, N1 = low ? 17 : 29; E(c3, [[1.475, 0, .088, .084, -.012, 34, 34, 0], [1.45, 0, .16, .104, -.018, 44, 44, .1], [1.41, 0, .232, .126, -.022, 52, 52, .15], [1.34, 0, .262, .142, -.03, 56, 56, .25], [1.2, .004, .266, .158, -.035, 60, 58, .4], [1.0, .012, .275, .172, -.03, 62, 62, .6], [.75, .02, .288, .19, -.03, 62, 64, .8], [.45, .02, .298, .205, -.03, 60, 62, 1], [.2, .012, .305, .22, -.03, 56, 58, 1.1], [0, .006, .322, .24, -.03, 52, 54, 1.3]].map(([y, x, a, b, z, g0, g1, f]) => Array.from({ length: N1 }, (_, i) => { const t = lerp(g1 * DEG, (360 - g0) * DEG, i / (N1 - 1)), k = 1 + f * (.07 * Math.sin(t * 9 + y) + .035 * Math.sin(t * 16)); return [x + a * k * Math.sin(t), y, z + b * k * Math.cos(t)]; })), { open: true }); nur(from, (x, y, z) => .72 + .5 * Math.max(0, -z) + .25 * x * z + .3 * Math.max(0, y)); }
    const rest = B.c.length;
    // Chopon chetlari: o'ng yoqada yelkadan belgacha osilgan qayirma, chapda tor hoshiya
    L(c1, [[-.075, 1.465, .07, .02], [-.14, 1.41, .085, .03], [-.198, 1.3, .07, .026], [-.226, 1.08, .066, .02], [-.236, .85, .07, .013]], 6); L(c1, [[.07, 1.465, .075, .025], [.145, 1.4, .1, .05], [.196, 1.27, .11, .058], [.224, 1.12, .11, .054], [.258, .99, .1, .05], [.288, .91, .085, .038], [.3, .875, .07, .012]], low ? 7 : 10); L(c2, [[.1, 1.44, .105, .014], [.15, 1.3, .152, .015], [.19, 1.14, .15, .014], [.235, .98, .142, .013], [.275, .885, .108, .008]], 5); L(c2, [[.2, 1.36, .1, .014], [.24, 1.2, .118, .015], [.272, 1.04, .114, .013], [.305, .9, .085, .007]], 5);
    for (const [q, h] of [[-1, .85], [1, .9]]) L(c3, [[q * .25 + .01, h, .075, .012], [q * .262 + .014, .4, .092, .013], [q * .27 + .01, .02, .112, .016]], 5);
    // Qo'llar: chopon yengi tirsakkacha osilib turadi, ichidan ko'ylak yengi, ochiq kaft
    for (const [q, p] of [[-1, [[.13, 1.4, 0], [.24, 1.36, .02], [.35, 1.305, .05], [.47, 1.285, .085], [.6, 1.288, .125], [.665, 1.283, .148], [.715, 1.268, .165]]], [1, [[.13, 1.405, 0], [.24, 1.382, .02], [.36, 1.348, .05], [.48, 1.37, .085], [.61, 1.408, .125], [.672, 1.422, .148], [.722, 1.43, .165]]]]) {
      const P = (i, r, v = r, o = 0) => [q * p[i][0], p[i][1] + o, p[i][2], r, v], [ex, ey, ez] = p[2], tail = low ? 9 : 14;
      // yeng og'zi pastga cho'zilgan tomchi shaklida
      const lip = (x, r, h, d) => Array.from({ length: tail }, (_, i) => { const t = i / tail * PI2 * -q, c = Math.cos(t); return [q * x + (c < 0 ? q * d * c * .5 : 0), ey + (c > 0 ? r * .95 * c : h * c), ez + r * (c < 0 ? 1 - .35 * c * c : 1) * Math.sin(t)]; });
      const root = Array.from({ length: tail }, (_, i) => { const t = i / tail * PI2 * -q; return [q * .12, 1.385 + .085 * Math.cos(t), .07 * Math.sin(t)]; }), mid = Array.from({ length: tail }, (_, i) => { const t = i / tail * PI2 * -q, c = Math.cos(t); return [q * .24, p[1][1] - .008 + (c > 0 ? .078 : .098) * c, .02 + .082 * Math.sin(t)]; });
      E(c1, [root, mid, lip(ex, .072, .125, .06), lip(ex + .014, .076, .132, .06), lip(ex + .012, .064, .115, .06), lip(ex - .05, .05, .07, .02)], { cap: false });
      L(c1, [P(2, .055, .06), [q * (p[2][0] + .06), p[2][1] - .004, p[2][2] + .018, .06, .062], P(3, .051, .055), [q * (p[3][0] + .05), lerp(p[3][1], p[4][1], .4) - .006, p[3][2] + .015, .049, .05], P(4, .037, .04), [q * (p[4][0] + .018), p[4][1], p[4][2] + .006, .039, .042]], low ? 7 : 11);
      for (const [a, b, o] of [[.05, .6, .03], [.35, .95, -.012]]) { const g = u => [q * lerp(p[2][0] + .02, p[4][0], u), lerp(p[3][1], u < .5 ? p[2][1] : p[4][1], Math.abs(u - .5) * 2) + o, lerp(p[2][2], p[4][2], u) + .04]; L(c2, [[...g(a), .008], [...g((a + b) / 2), .018], [...g(b), .006]], 5); }
      L(c2, [P(4, .024, .026), [q * (p[5][0] - .012), p[5][1], p[5][2], .032, .019], P(5, .035, .017), P(6, .033, .013)], sg);
      const [hx, hy, hz] = p[6]; for (let f = 0; f < 4; f++) { const o = (f - 1.5) * .0185, g = [.066, .08, .076, .058][f]; L(c2, [[q * (hx - .012), hy + o * .85, hz + .003, .0118], [q * (hx + g * .55), hy + o * 1.1 + .004, hz + .014, .0108], [q * (hx + g), hy + o * 1.25 + .002 * f, hz + .01, .0065]], 5); }
      L(c2, [[q * (hx - .05), hy + .014, hz - .002, .014], [q * (hx - .03), hy + .05, hz + .006, .0118], [q * (hx - .01), hy + .078, hz + .012, .0065]], 5); }
    // Bosh: yuz, kalta soqol, burun, qosh, salla
    L(c1, [[0, 1.43, .0, .06], [0, 1.53, .008, .054]], 9); egg(c2, 0, 1.607, .014, .073, .1, .086, low ? 10 : 16);
    E(c1, [[1.497, .014, .012, .082], [1.507, .034, .026, .078], [1.53, .052, .042, .062], [1.556, .064, .056, .042], [1.582, .072, .062, .02], [1.61, .076, .054, .004], [1.63, .074, .04, -.004]].map(([y, a, b, z]) => oval(y, 0, z, a, b, 12))); L(c1, [[-.036, 1.553, .076, .005], [-.018, 1.567, .092, .009], [0, 1.571, .096, .009], [.018, 1.567, .092, .009], [.036, 1.553, .076, .005]], 5);
    L(c2, [[0, 1.65, .092, .007], [0, 1.618, .104, .01], [0, 1.594, .108, .013], [0, 1.586, .095, .008]], 6); for (const q of [-1, 1]) { L(c1, [[q * .01, 1.648, .094, .007], [q * .032, 1.653, .091, .008], [q * .056, 1.643, .074, .004]], 5); egg(c3, q * .031, 1.632, .086, .0125, .006, .008, 6); egg(c2, q * .074, 1.61, .0, .009, .02, .014, 6); }
    // salla: qiya o'ralgan qatlamlar
    E(c1, rows(1.648, 1.8, low ? 11 : 18, y => { const [, a, b] = along([[1.648, .083, .096], [1.662, .093, .107], [1.695, .099, .113], [1.73, .097, .11], [1.76, .083, .094], [1.785, .055, .062], [1.8, .014, .016]], y); return oval(y, 0, -.004, a, b, low ? 14 : 24, t => 1 + .1 * Math.abs(Math.sin((y - 1.65) * 62 + 1.5 * Math.sin(t + .5) + .5 * Math.sin(2 * t))) * clamp((1.8 - y) * 22, 0, 1) - .05); }));
    egg(c3, -.05, .03, .195, .048, .032, .1, 10); egg(c3, .11, .02, .16, .045, .028, .09, 10);
    nur(rest, soya); }

  /* ── Uzun bino: 18 bo'lak, har birida ikki qator deraza ── */
  { const { half: W, front: z, back: zb, top } = X, w0 = W - 9 * BW, U = 9 * BW, face = (x0, x1, y0, y1, zz, u0 = 0, u1 = u0 + x1 - x0) => F.quad([x0, y0, zz], [x1, y0, zz], [x1, y1, zz], [x0, y1, zz], [u0, y0], [u1, y0], [u1, y1], [u0, y1]);
    face(-U, U, 3.6, 19, z); const pil = (x, w, o) => { face(x - w, x + w, 3.6, 19, z + o, -.33, .33); for (const q of [-1, 1]) F.color('#c3cbcb').quad(...(q > 0 ? [[x + w, 3.6, z + o], [x + w, 3.6, z], [x + w, 19, z], [x + w, 19, z + o]] : [[x - w, 3.6, z], [x - w, 3.6, z + o], [x - w, 19, z + o], [x - w, 19, z]]), [-.1, 3.6], [.1, 3.6], [.1, 19], [-.1, 19]); F.color('#ffffff'); };
    for (let i = 0; i <= 18; i++) pil(-U + i * BW, .36, .42); for (const q of [-1, 1]) pil(q * (W - w0 / 2 + .1), w0 / 2 - .1, .3);
    face(-W - .15, W + .15, 0, 3.6, z + .55, 0); F.to(0, 1, 0).color('#b98d80').quad([-W, 3.6, z + .55], [W, 3.6, z + .55], [W, 3.6, z], [-W, 3.6, z], [0, 3.5], [1, 3.5], [1, 3.55], [0, 3.55]).to().color('#ffffff');
    // friz va karniz to'rt tomonga chiqib turadi
    const ring = (o0, y0, o1, y1, v0 = y0, v1 = y1, c = '#ffffff') => { F.color(c); const P = (o, i, y) => [[-W - o, y, z + o], [W + o, y, z + o], [W + o, y, zb - o], [-W - o, y, zb - o]][i % 4]; for (let i = 0; i < 4; i++) { const l = i % 2 ? z - zb : 2 * W; F.quad(P(o0, i, y0), P(o0, i + 1, y0), P(o1, i + 1, y1), P(o1, i, y1), [0, v0], [l, v0], [l, v1], [0, v1]); } F.color('#ffffff'); };
    ring(.02, 18.98, .62, 19, 19.2, 19.3, '#8f9896'); ring(.62, 19, .62, 20.5); ring(.62, 20.5, .5, 20.56, 20.45, 20.5); ring(.5, 20.56, .5, 21.9); ring(.5, 21.9, 1.05, 22, 21.9, 21.95, '#a9b3b2'); ring(1.05, 22, 1.1, top); F.color('#a7aaa4').to(0, 1, 0).quad([-W - 1.1, top, z + 1.1], [W + 1.1, top, z + 1.1], [W + 1.1, top, zb - 1.1], [-W - 1.1, top, zb - 1.1], [.1, 4], [.2, 4], [.2, 4.1], [.1, 4.1]).to().color('#ffffff');
    // yon va orqa tomon suratda yo'q: shu naqsh davom etadi
    for (const q of [-1, 1]) { const p = q > 0 ? [[W, z], [W, zb]] : [[-W, zb], [-W, z]]; F.quad([p[0][0], 0, p[0][1]], [p[1][0], 0, p[1][1]], [p[1][0], 19, p[1][1]], [p[0][0], 19, p[0][1]], [0, 0], [2 * BW, 0], [2 * BW, 19], [0, 19]); } F.quad([W, 0, zb], [-W, 0, zb], [-W, 19, zb], [W, 19, zb], [0, 0], [19 * BW, 0], [19 * BW, 19], [0, 19]);
    solid(-W - .1, W + .1, zb, z + .5, top);
    // o'rtadagi kirish: haykal ortida qolgani uchun suratda ko'rinmaydi, sodda soyabon
    B.color('#2b2425').box(-2.6, 2.6, .1, 3.2, z + .5, z + .62).color('#d5dddc').box(-3.6, 3.6, 3.3, 3.75, z + .5, z + 3.4).color('#cfd6d5'); for (const q of [-1, 1]) { B.box(q * 3.2 - .16, q * 3.2 + .16, 0, 3.3, z + 2.9, z + 3.22); thin(q * 3.2 - .2, q * 3.2 + .2, z + 2.9, z + 3.3, 3.3); } B.color('#8b949a'); for (const x of [-2.6, -.86, .82, 2.54]) B.box(x, x + .06, .1, 3.2, z + .6, z + .68);
    // tomdagi ko'k yozuv: bitta uzun satr to'rt qatorga bo'lib chizilgan
    const px = low ? 44 : 80, RW = 24, RH = 2, x0 = -39.4, rows = 4, c = canvasOf(RW * px, rows * RH * px), g = c.getContext('2d'), line = [['BUYUK KELAJAGIMIZNI MARD VA OLIJANOB XALQIMIZ BILAN BIRGA QURAMIZ', 0, 81.8, 1.5], ['SH.MIRZIYOYEV', 84.2, 10.4, 1.1]];
    g.textBaseline = 'alphabetic'; for (let j = 0; j < rows; j++) { g.save(); g.setTransform(px, 0, 0, px, 0, 0); g.beginPath(); g.rect(0, j * RH, RW, RH); g.clip(); g.translate(-j * RW, (j + 1) * RH - .42); g.fillStyle = '#5a636c'; for (let x = .3; x < 94.6; x += 1.1) g.fillRect(x, -.05, .06, .47); g.fillStyle = g.strokeStyle = '#24309a'; for (const [t, x, w, h] of line) { g.save(); g.translate(x, 0); g.font = '700 10px Rubik, "Arial Black", Arial, sans-serif'; const ls = t.replace(/ /g, '  '); g.scale(w / g.measureText(ls).width, h / 7.1); g.lineWidth = .35; g.lineJoin = 'round'; g.strokeText(ls, 0, 0); g.fillText(ls, 0, 0); g.restore(); } g.restore(); }
    const t = pixelTexture(c, d => { for (let i = 3; i < d.length; i += 4) if (d[i] < 20) { d[i - 3] = 40; d[i - 2] = 52; d[i - 1] = 150; } }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
    for (let j = 0; j < rows; j++) { const a = x0 + j * RW, b = Math.min(a + RW, x0 + 95), f = (b - a) / RW, v = 1 - (j + 1) / rows; Y.quad([a, top, z + .5], [b, top, z + .5], [b, top + RH, z + .5], [a, top + RH, z + .5], [0, v], [f, v], [f, v + 1 / rows], [0, v + 1 / rows]); }
    const y = Y.mesh(s, new THREE.MeshLambertMaterial({ map: t, alphaTest: .4, side: THREE.DoubleSide, emissive: '#2a38a8', emissiveIntensity: .3, userData: { tun: 5 } })); y.name = 'yozuv'; y.castShadow = false; cullables.push({ mesh: y, x: y.position.x, z: y.position.z, far: low ? 210 : 340 }); }

  /* ── Archa, kesilgan butalar, daraxtlar va past sharli chiroqlar ── */
  PRIMS.sharcha = mergeGeo([{ geo: new THREE.CylinderGeometry(.05, .06, .8, 5, 1, true), m: mat4(0, .4, 0), color: '#d9dcd8' }, { geo: new THREE.IcosahedronGeometry(.17, low ? 0 : 1), m: mat4(0, .94, 0), color: '#fbfbf6' }]); FAR.sharcha = low ? 60 : 120;
  for (const [kind, x, z, h, w, c] of X.items) {
    const p = s.world(x, z); if (onAsphalt(...p, .5 * M)) continue; const ry = x * 1.7 + z;
    if (kind === 'archa') { s.put('archa', x, 0, z, h * .4, h, h * .4, ['#3f6138', '#4a7040', '#456b3a'][Math.abs(Math.round(x + z)) % 3], { ry }); thin(x - .3, x + .3, z - .3, z + .3, h); }
    else if (kind === 'shox') { s.put('crown', x, h * .46, z, w, h, w, c, { ry, shadow: h > 1 }); thin(x - w * .36, x + w * .36, z - w * .36, z + w * .36, h); }
    else if (kind === 'tree') { const k = h; s.put('trunk', x, 0, z, .42 * k, 3.4 * k, .42 * k, '#7d6750').put('crown', x, 4.9 * k, z, 4.8 * k, 4.6 * k, 4.8 * k, ['#6f8a38', '#7b8f3c', '#5d8038'][Math.abs(Math.round(x)) % 3], { ry }); thin(x - .3, x + .3, z - .3, z + .3, 2.4); }
    else { putInstance('sharcha', mat4(p[0], 0, p[1], M, M, M, 0, 0), '#ffffff', { mat: 'lamp', shadow: false }); thin(x - .15, x + .15, z - .15, z + .15, 1); }
  }

  /* ── Hammasi sahnaga ── */
  if (low) for (const t of [marmar, naqsh, fasad]) t.anisotropy = 1;
  const add = (S, name, mat, far) => { const m = S.mesh(s, mat); m.name = name; cullables.push({ mesh: m, x: m.position.x, z: m.position.z, far }); return m; }, far = low ? 210 : 340;
  add(T, 'marmar', new THREE.MeshLambertMaterial({ map: marmar, vertexColors: true, emissive: '#a5a39e', emissiveIntensity: .42, userData: { pane: false } }), far);
  add(N, 'islimiy', new THREE.MeshLambertMaterial({ map: naqsh, emissive: '#8c8c90', emissiveIntensity: .2, userData: { pane: false } }), low ? 160 : 260).castShadow = false;
  add(B, 'bronza', low ? new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#2a1f1d', emissiveIntensity: .8 }) : new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, specular: '#a08c80', shininess: 26, emissive: '#241a18', emissiveIntensity: .8 }), far);
  { const m = add(F, 'idora', dims(new THREE.MeshBasicMaterial({ map: fasad, vertexColors: true, color: '#e4e4de' })), 1e9); m.receiveShadow = false; }
}
