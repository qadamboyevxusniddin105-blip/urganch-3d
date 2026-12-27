/* ════════════════════════════════════════════════════════════════════
   8m. UrDUning yangi yetti qavatli binosi — ikki surat va xaritada belgilangan joy bo'yicha.
   +X — ko'cha tomondagi fasadga qaraganda o'ngda (janub), +Z — ko'cha, 0 tekisligi — o'rtadagi chiqiq devor.
   Ko'cha fasadi: ustunli keng soyabon; hovli fasadi: "URGANCH DAVLAT UNIVERSITETI" yozilgan yumaloq soyabon. Hammasi metrda
   ════════════════════════════════════════════════════════════════════ */
function buildUrduYangi() {
  const L = CITY_CONFIG.landmarks.find(l => l.id === 'urduyangi'), low = quality.tex < 1, r0 = makeRng(103), s = new Site(L.x, L.z, L.rot), S = new Sheet(), gl = new Sheet();
  const X = [3.3, 9.05, 14.57, 17.88, 29.75], TOP = [24.7, 24.64, 21.95, 18.83], ZW = -2.1, ZB = -16.5, RC = 3.44, P = 3.15, B0 = 1.4, WH = 1.53, FL = .6;      // qismlar chegarasi, tomi, devor tekisliklari, silindr, qavat, oyna
  const white = '#eff2f4', slate = '#8f9cb6', lilac = '#c2c3d0', grey = '#7f8292', cream = '#ece7d6', ink = '#1c4d3a';
  const cell = { a: [0, 0, 11.87, 18.83], b: [12.2, 0, 5.75, 24.7], c: [18.2, 0, 5.52, 24.64], d: [24, 0, 3.31, 21.95], e: [27.6, 0, 11.27, 24.7], f: [39.2, 0, 15.18, 21.95], N: [54.7, 0, 4.8, 18.83], R: [0, 25, 10, 6.8], S: [10.4, 25, 6, 6.6], D: [16.8, 25, 8, 6], W: [61.5, 29.5, 2, 2] };
  const map = wallAtlas(cell, white, into => {
    const any = l => l[r0() * l.length | 0], sky = ['#6ba4e6', '#5590d6', '#4576ad', '#9cc0e4', '#38506c'], dusk = ['#5d7284', '#44576a', '#2b3946', '#8a8f8a', '#334352'];
    const spots = (r, cw, ch, n = 50) => { for (let i = 0; i < n; i++) r(r0() < .5 ? 'rgba(255,255,255,.14)' : 'rgba(110,116,130,.05)', r0() * cw, r0() * ch, .4 + r0() * 2.4, .1 + r0() * .6); };
    /* Oq plastik oyna: tepada ikki kichik, pastda ikki katta tavaqa */
    const win = (r, x, y, w = 1.17, h = WH, n = 2, pvc = '#f7f9fa') => { r('rgba(60,66,82,.35)', x - w / 2 - .05, y - .05, w + .1, h + .1); r(pvc, x - w / 2, y, w, h); for (let i = 0; i < n; i++) { const a = x - w / 2 + w * i / n + .065, b = w / n - .12; r(any(y > 8 ? sky : dusk), a, y + .05, b, h * .62 - .06); r(any(y > 8 ? sky : dusk), a, y + h * .62 + .03, b, h * .38 - .08); if (r0() < .22) r('#20262d', a, y + .05, b, h * .62 - .06); } r('#c9ced6', x - w / 2 - .06, y - .08, w + .12, .06); };
    /* Ko'kimtir "∩" rom ichidagi oynalar ustuni */
    const col = (r, x, y0, y1) => { r(slate, x - 1.08, y0, 2.16, y1 - y0); r('rgba(50,60,86,.28)', x - .66, y0, 1.32, y1 - y0 - .36); r(white, x - .63, y0, 1.26, y1 - y0 - .4); };
    const slots = (r, x, y) => { for (const q of [-.55, 0, .55]) { r('#d8d6cc', x + q - .15, y - .05, .3, .8); r('#6f6d62', x + q - .1, y, .2, .7); for (let i = 0; i < 4; i++) r('#c9c5b2', x + q - .1, y + .12 + i * .16, .2, .04); } };
    const base = (r, cw, ch) => { r(white, -.3, -.3, cw + .6, ch + .6); spots(r, cw, ch, 70); r('#a3a9b6', -.3, -.3, cw + .6, .85); };
    const part = (r, cw, ch, cols, top, k = 0) => { base(r, cw, ch); const y1 = B0 + top * P - .14 + k; for (const x of cols) { col(r, x, .55, B0 + (top - 1) * P + WH + .42 + k); col(r, x, y1 + .42, y1 + 2.86); r(white, x - .63, y1 + .42, 1.26, .42); r(slate, x - 1.08, y1 + .42, 2.16, .4); for (let i = 0; i < top; i++) win(r, x, B0 + i * P); win(r, x, B0 + top * P + (k ? .1 : 0)); slots(r, x, ch - 1.95); } };
    into('a', (r, cw, ch) => part(r, cw, ch, [1.33, 4.24, 7.17, 10.04], 4)); into('N', (r, cw, ch) => part(r, cw, ch, [2.4], 4)); into('b', (r, cw, ch) => part(r, cw, ch, [1.24, 3.96], 6)); into('c', (r, cw, ch) => { part(r, cw, ch, [.98], 6); const a = 2.68, w = 2.05; r(slate, a, .55, w, 21.7); r('#33506f', a + .4, 2.2, 1.25, 19.73); slots(r, 3.7, ch - 1.95); });
    into('d', (r, cw, ch) => { base(r, cw, ch); r(slate, .72, .55, 2.08, 18.2); r('#e6e0d0', 1.1, .55, 1.32, 16.95); for (let y = .55; y < 17.4; y += .22) for (let i = 0; i < 6; i++) r((i + (y / .22 | 0)) % 2 ? '#dcd6c6' : '#e9e4d7', 1.1 + i * .22, y, .19, Math.min(.19, 17.5 - y)); slots(r, 1.7, 20); });
    /* Hovli tomoni: kulrang-binafsha suvoq, ikki pastki qavat to'qroq */
    const court = (r, cw, ch) => { r(lilac, -.3, -.3, cw + .6, ch + .6); spots(r, cw, ch, 80); r('#b0b1c1', -.3, -.3, cw + .6, 7.2); r('#7f7e88', -.3, -.3, cw + .6, .85); for (const y of [2.6, 4.2]) r('#9c99a4', -.3, y, cw + .6, .035); }, ac = (r, x, y) => { r('rgba(50,50,60,.25)', x + .05, y - .08, .84, .6); r('#f0f1f1', x, y, .84, .56); r('#555c63', x + .08, y + .07, .42, .42); r('#c9cdcf', x + .58, y + .06, .2, .44); };
    const stack = (r, x, w, from, to, n) => { r(grey, x - w / 2 - .22, 7.5, w + .44, B0 + to * P + WH + .3 - 7.5); for (let i = from; i <= to; i++) { r('#d3d1d7', x - w / 2 - .06, B0 + i * P - .12, w + .12, WH + .24); win(r, x, B0 + i * P, w, WH, n, '#59606c'); if (r0() < .32) ac(r, x + (r0() < .5 ? w / 2 + .25 : -w / 2 - 1.1), B0 + i * P - .5); } };
    into('e', (r, cw, ch) => { court(r, cw, ch); for (const x of [2.3, 5.4, 8.6]) for (const i of [0, 1]) win(r, x, B0 + i * P, 1.9, WH, 3, '#59606c'); stack(r, 2.3, 2, 2, 6, 3); stack(r, 5.3, 1.05, 2, 6, 2); stack(r, 8.6, 2, 2, 6, 3); });
    into('f', (r, cw, ch) => { court(r, cw, ch); for (const x of [1.6, 4.8, 8, 11, 13.6]) for (const i of [0, 1]) win(r, x, B0 + i * P, 1.8, WH, 3, '#59606c'); r(grey, .1, 7.5, 2.44, 13.6); for (const x of [4.43, 11.63]) r(grey, x - 1.22, 7.5, 2.44, 10.4); stack(r, 7.1, 1.9, 2, 4, 3); stack(r, 9.4, 1.05, 2, 4, 2); stack(r, 13.9, 1.05, 2, 4, 2); });
    into('R', (r, cw, ch) => { r('#b4b3b0', -.3, -.3, cw + .6, ch + .6); spots(r, cw, ch, 60); for (let y = 0; y < ch; y += 1) r('rgba(80,80,84,.3)', -.3, y, cw + .6, .04); });
    into('S', (r, cw, ch) => { r('#cfcdc9', -.3, -.3, cw + .6, ch + .6); spots(r, cw, ch, 70); for (let x = 0; x < cw; x += 1.2) r('#aeaca8', x, -.3, .03, ch + .6); for (let y = 0; y < ch; y += 1.2) r('#aeaca8', -.3, y, cw + .6, .03); });
    into('D', (r, cw, ch) => { r('#2b3238', -.3, -.3, cw + .6, ch + .6); for (let i = 0; i < 8; i++) for (const [y, h] of [[.06, 2.3], [2.45, 1.1], [3.65, 2.2]]) { r(any(['#3f6156', '#35574c', '#4d7a8a', '#2f4650']), i + .05, y, .9, h); r('rgba(200,226,220,.2)', i + .05, y + h * .5, .9, h * .3); } for (const x of [3.9, 4.06]) r('#d5dadc', x, .9, .04, .6); });
    into('W', (r, cw, ch) => r('#ffffff', -.3, -.3, cw + .6, ch + .6));
  });
  const { plain, bx, flat, wl, top, arc, solid } = wallKit(s, S, cell), Z4 = [0, 0, 0, 0].map(() => [0, 0]);
  /* Bitta butun bo'lakni devorga qo'yadi; k < 0 — ko'zgudagi aksi */
  const pic = (n, x0, x1, z, k, back, u0 = 0, u1 = cell[n][2], h = cell[n][3]) => { const [x, y] = cell[n], [u, v] = k > 0 ? [x + u0, x + u1] : [x + u1, x + u0], [a, b] = back ? [x1, x0] : [x0, x1]; S.quad([a, 0, z], [b, 0, z], [b, h, z], [a, h, z], [u, y], [v, y], [v, y + h], [u, y + h]); };

  /* ── Ko'cha fasadi va devorlar ── */
  for (const q of [-1, 1]) {
    const E = (a, b) => q > 0 ? [a, b] : [-b, -a], bar = (c, a, b, ...r) => bx(c, ...E(a, b), ...r);
    pic('b', ...E(X[0], X[1]), 0, q); pic('c', ...E(X[1], X[2]), ZW, q); pic('d', ...E(X[2], X[3]), ZW, q); pic('a', ...E(X[3], X[4]), ZW, q);
    pic('e', ...E(X[0], X[2]), ZB, -q, true); pic('f', ...E(X[2], X[3]), ZB, -q, true, 0, X[3] - X[2]); pic('f', ...E(X[3], X[4]), ZB, -q, true, X[3] - X[2], X[4] - X[2], TOP[3]);      // hovli tomonda chap-o'ng almashadi
    // Yon devorlar: qanot cheti, chiqiq va pog'onalar yoni
    const x = q * X[4]; q > 0 ? wl('N', x, ZW, x, ZB, 0, TOP[3]) : wl('N', x, ZB, x, ZW, 0, TOP[3]); bar(white, X[1] - .3, X[1], 0, TOP[0], ZW, -.02); bar(white, X[2] - .3, X[2], TOP[2] - .5, TOP[1], ZB + .02, ZW - .02); bar(white, X[3] - .3, X[3], TOP[3] - .5, TOP[2], ZB + .02, ZW - .02);
    // Karnizlar va ko'kimtir belbog'lar
    for (const [a, b, z, T, ys] of [[X[0], X[1], 0, TOP[0], [19.3, 22.4]], [X[1], X[2], ZW, TOP[1], [19.3, 22.4]], [X[2], X[3], ZW, TOP[2], [19.4]], [X[3], X[4], ZW, TOP[3], [13, 16.26]]]) { for (const y of ys) bar(slate, a, b, y, y + .24, z, z + .12); bar(slate, a, b + .1, T - .3, T + .06, z - .3, z + .2); }
    for (const [a, b, T] of [[X[0], X[2], TOP[0]], [X[2], X[3], TOP[2]], [X[3], X[4], TOP[3]]]) { bar(grey, a, b + .1, T - .3, T + .06, ZB - .2, ZB + .3); for (const [y, o] of [[6.55, .1], [6.82, .18], [7.12, .26]]) bar('#b5b2bc', a, b, y, y + .2, ZB - o, ZB); }
    for (const y of [13, 16.26]) bar(slate, X[4], X[4] + .12, y, y + .24, ZB, ZW); for (const [a, T, z0, z1] of [[X[4], TOP[3], ZB, ZW], [X[3], TOP[2], ZB, ZW], [X[2], TOP[1], ZB, ZW], [X[1], TOP[0], ZW, 0]]) bar(slate, a - .25, a + .16, T - .3, T + .06, z0 - .2, z1 + .2);
    top('R', ...E(X[3], X[4]), ZB, ZW, TOP[3] - .5); top('R', ...E(X[2], X[3]), ZB, ZW, TOP[2] - .5);
    // Oynali tik tasmalar
    const strip = (a, w, y0, y1, z, n) => { const [u, v] = E(a - w / 2, a + w / 2), [m, o] = z > -5 ? [u, v] : [v, u]; gl.quad([m, y0, z], [o, y0, z], [o, y1, z], [m, y1, z], [0, y0], [n * 1.08, y0], [n * 1.08, y1], [0, y1]); };
    strip(12.855, 1.25, 2.2, 21.93, ZW + .05, 2); for (const [a, y1] of [[15.9, 20.8], [19, 17.6], [26.2, 17.6]]) strip(a, 1.9, 7.6, y1, ZB - .05, 3);
    solid(...E(X[3], X[4]), ZB, ZW, TOP[3]); solid(...E(0, X[3]), ZB, ZW, TOP[2]); solid(...E(0, X[2]), ZB, ZW, TOP[1]); solid(...E(0, X[1]), ZW, 0, TOP[0]);
  }
  top('R', -X[2], X[2], ZB, ZW, TOP[1] - .5); top('R', -X[1], X[1], ZW, 0, TOP[0] - .5); for (const [x, z] of [[-10, -9], [9, -7], [23, -8]]) bx('#c7c8ca', x, x + 3, TOP[x > 20 ? 3 : 1] - .5, TOP[x > 20 ? 3 : 1] + 1.6, z, z + 2.4);

  /* ── Ikki tomondagi ko'k shisha silindr ── */
  for (const [zc, t0, yf, y0, y1, T] of [[.18, -Math.PI / 2, FL, 6.2, 21.85, 25.3], [ZB - .1, Math.PI / 2, .1, 4.1, 22.6, 24.7]]) { arc('D', 0, zc, RC, t0, t0 + Math.PI, yf, y0, 16);
    const ring = (r, a, b, c) => plain(c, q => { q.curve(0, zc, r, t0, t0 + Math.PI, a, b, 20); for (let i = 0; i < 20; i++) { const u = t0 + i / 20 * Math.PI, v = t0 + (i + 1) / 20 * Math.PI, V = (t, k, y) => [k * Math.sin(t), y, zc + k * Math.cos(t)]; for (const y of [a, b]) q.quad(V(u, r, y), V(v, r, y), V(v, 2.6, y), V(u, 2.6, y), ...Z4); } });
    gl.curve(0, zc, RC, t0, t0 + Math.PI, y0, y1, low ? 14 : 20); ring(RC + .06, y1, y1 + .5, white); ring(RC + .16, y1 + .5, y1 + .74, slate); if (T > 25) { ring(RC + .06, y1 + .74, T, white); ring(RC + .1, 24.05, 24.14, '#c3c9d2'); } ring(RC + .2, T, T + .34, slate); plain('#b4b3b0', q => q.curve(0, zc, .01, 0, .01, T, T, 1)); const cap = T + .3; plain('#c1c4c8', q => { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28319, b = (i + 1) / 16 * 6.28319, V = t => [(RC + .1) * Math.sin(t), cap, zc + (RC + .1) * Math.cos(t)]; q.quad([0, cap, zc], V(a), V(b), V(b), ...Z4); } });
    if (T > 25) bx(white, -X[0] - .1, X[0] + .1, 21, T, -1.6, .1); else bx(lilac, -X[0] - .1, X[0] + .1, 21, T, ZB - .02, ZB + 1.4);
    for (const q of [-1, 1]) bx(T > 25 ? '#3c4a66' : '#4a5058', ...(q > 0 ? [RC - .12, RC + .2] : [-RC - .2, -RC + .12]), 0, y1, ...(T > 25 ? [-.1, .3] : [ZB - .3, ZB + .1]));
  }
  solid(-3, 3, 0, 3.2, 22); solid(-3, 3, ZB - 3.1, ZB, 22);

  /* ── Soyabonlar: yoy bo'ylab ── */
  const canopy = (zw, dir, half, deep, y0, y1, face, edge) => {
    const R = (half * half + deep * deep) / 2 / deep, c = zw + dir * (deep - R), A = Math.asin(half / R), n = 24, V = (i, r, y) => { const t = lerp(-A, A, i / n) * dir + (dir < 0 ? Math.PI : 0); return [r * Math.sin(t), y, c + r * Math.cos(t)]; }, [i0, i1] = [0, n];
    for (let i = i0; i < i1; i++) { const m = [V(i, R, 0), V(i + 1, R, 0)]; for (const [y, col] of [[y0, '#d9d8d4'], [y1 + .22, '#a9abb0']]) flat(col, [m[0][0], y, m[0][2]], [m[1][0], y, m[1][2]], [m[1][0], y, zw], [m[0][0], y, zw]); if (face) flat(face, V(i, R, y0), V(i + 1, R, y0), V(i + 1, R, y1), V(i, R, y1)); flat(edge, V(i, R + .14, y1), V(i + 1, R + .14, y1), V(i + 1, R + .14, y1 + .22), V(i, R + .14, y1 + .22)); flat(edge, V(i, R, y1), V(i + 1, R, y1), V(i + 1, R + .14, y1), V(i, R + .14, y1)); flat(edge, V(i, R, y1 + .22), V(i + 1, R, y1 + .22), V(i + 1, R + .14, y1 + .22), V(i, R + .14, y1 + .22)); }
    return { R, c, A };
  };
  // Ko'cha tomon: keng soyabon, olti juft bo'lib turgan ustun, zinapoya
  const K = canopy(0, 1, 7.35, 6, 6.15, 7.05, cream, slate); for (const [x, y0, y1, o] of [[0, 6.35, 6.42, .05]]) plain('#d3ccb6', q => q.curve(0, K.c, K.R + o, -K.A, K.A, y0, y1, 20));
  for (const x of [1.86, 4.68, 5.55]) for (const q of [-1, 1]) { const z = K.c + Math.sqrt((K.R - .75) ** 2 - x * x); s.put('cyl', q * x, FL, z, .46, 5.55, .46, '#f0e8cd').put('cyl', q * x, FL, z, .66, .3, .66, '#e2dac0', { shadow: false }).put('cyl', q * x, 5.85, z, .68, .3, .68, '#f4eedb', { shadow: false }); addCollider(...s.world(q * x, z), .5 * M, .5 * M, s.rot, -.1, 6 * M, 'thin'); }
  wl('D', -RC - 2.3, .06, -RC, .06, FL, 5.9); wl('D', RC, .06, RC + 2.3, .06, FL, 5.9, 2);
  const W0 = 8.2, Z1 = 6.4; top('S', -W0, W0, 0, Z1, FL); for (let i = 0; i < 4; i++) { const y = FL - i * .15, z = Z1 + i * .32; bx(i % 2 ? '#c2c0bc' : '#cfcdc9', -W0, W0, 0, y, i ? z - .32 : .02, i ? z : Z1 - .001); }
  platform(s, 16, (a, d) => Math.abs(a) < W0 && d > -.2 && d < Z1 + .96 ? d < Z1 ? FL : FL * (Z1 + .96 - d) / .96 : 0); addCollider(...s.world(0, (Z1 + .9) / 2), 2 * W0 * M, (Z1 + .9) * M, s.rot, -.1, (FL + .4) * M, 'zina');
  // Hovli tomon: yozuvli yumaloq soyabon, eshik yonida binafsha-ko'k taxtalar
  const Q = canopy(ZB, -1, 6.25, 5, 4.05, 5.2, null, '#4d525a'), ban = new Sheet(), len = 2 * Q.A * Q.R; ban.curve(0, Q.c, Q.R, Math.PI - Q.A, Math.PI + Q.A, 4.05, 5.2, 28); for (let i = 0; i < ban.u.length; i += 2) { ban.u[i] -= (Math.PI - Q.A) * Q.R; ban.u[i + 1] -= 4.05; }
  ban.mesh(s, oq(cellTexture(low ? 1536 : 2048, low ? 96 : 128, len, 1.15, (g, w, h) => { g.fillStyle = '#eceded'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9cccd'; g.fillRect(0, h * .93, w, h * .07); g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = `800 ${h * .5}px "Roboto Slab", Rockwell, Georgia, serif`; const t = 'URGANCH DAVLAT UNIVERSITETI', k = w * .62 / g.measureText(t).width; g.translate(w / 2, h * .5); g.scale(k, 1); for (const [c, o] of [['rgba(30,50,44,.35)', .05], ['#123527', .02], [ink, 0]]) { g.fillStyle = c; g.fillText(t, -o * h, o * h); } }), { userData: { pane: false } })).castShadow = false;
  for (const [x, z] of [[-3.8, -2], [-1.3, -3.4], [1.3, -3.4], [3.8, -2], [-4.4, -.7], [4.4, -.7]]) plain('#fff3cf', q => q.add(new THREE.CircleGeometry(.16, 10), mat4(x, 4.03, ZB + z, 1, 1, 1, Math.PI / 2)));
  for (const q of [-1, 1]) { bx('#4b53a8', ...(q > 0 ? [3.7, 4.9] : [-4.9, -3.7]), .15, 3.7, ZB - .16, ZB); bx('#8d94dc', ...(q > 0 ? [3.85, 4.75] : [-4.75, -3.85]), 2.4, 3.3, ZB - .18, ZB - .1); bx('#e9eaf6', ...(q > 0 ? [3.95, 4.65] : [-4.65, -3.95]), 1.2, 1.9, ZB - .18, ZB - .1); } top('S', -6.6, 6.6, ZB - 5.6, ZB, .1); bx('#b9b7b3', -6.6, 6.6, 0, .1, ZB - 5.62, ZB - 5.6);
  for (const x of [-1.9, 1.9]) { s.put('cyl', x * 2.2, 0, ZB - 3.6, .26, 4.05, .26, '#e6e7e8'); addCollider(...s.world(x * 2.2, ZB - 3.6), .3 * M, .3 * M, s.rot, -.1, 4 * M, 'thin'); }

  /* ── Bog': past sarg'ish-yashil daraxtlar, butalar, chiroqlar ── */
  const walks = ROADS.filter(r => r.cls === 7 || r.cls === 9).flatMap(r => r.pts.slice(1).map((b, i) => [r.pts[i], b])), onWalk = (x, z, d) => walks.some(([a, b]) => { const ux = b[0] - a[0], uz = b[1] - a[1], k = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz), 0, 1); return Math.hypot(x - a[0] - ux * k, z - a[1] - uz * k) < d; });      // yo'lak ustiga daraxt tushmasin
  const tree = (x, z, h, c, w = h * .8) => { const p = s.world(x, z); if (onAsphalt(...p, .9 * M) || onWalk(...p, 2.1 * M)) return; s.put('trunk', x, 0, z, .26, h * .5, .26, '#6d5b45').put('crown', x, h * .62, z, w, h * .74, w, c, { ry: x * 2 + z }); addCollider(...s.world(x, z), .45 * M, .45 * M, 0, -.1, 2.2 * M, 'thin'); }, G = ['#a9bd55', '#98b04a', '#b7c562', '#83a344', '#a6b650'];
  let i = 0; for (const [z, off, h] of [[13.4, 0, 4], [18, 1.7, 4.7], [23, .4, 5], [28.4, 2, 5.4], [34, .8, 5.2]]) for (let x = -26 + off; x < 27; x += 5.2, i++) { if (Math.abs(x) < (z < 20 ? 5.4 : 3.6)) continue; tree(x + (r0() - .5) * 1.6, z + (r0() - .5) * 1.8, h * (.82 + r0() * .36), G[i % 5]); }
  const bush = (x, z, k, kind, c) => { s.put(kind, x, kind === 'archa' ? 0 : k * .42, z, kind === 'archa' ? k * .36 : k * 1.25, k, kind === 'archa' ? k * .36 : k * 1.25, c, { ry: x * 3 }); if (k > 1) addCollider(...s.world(x, z), .5 * M, .5 * M, 0, -.1, Math.min(k, 2) * M, 'thin'); };
  for (const q of [-1, 1]) for (let j = 0; j < 7; j++) bush(q * (11 + j * 2.8), .4 + (j % 2) * 2.4, j % 3 ? 1 : 3.4, j % 3 ? 'crown' : 'archa', G[(j + 3) % 5]);
  for (const [x, z] of [[-10, 8.3], [10, 8.3], [-22, 8.3], [21, 8.3], [-9, ZB - 5.4], [9, ZB - 5.4]]) { s.put('cyl', x, 0, z, .12, 3.7, .12, '#2c3236', { shadow: false }).put('ball', x, 3.86, z, .46, .46, .46, '#f7f7f1', { mat: 'glow', shadow: false }); addCollider(...s.world(x, z), .3 * M, .3 * M, s.rot, -.1, 3.8 * M, 'thin'); }

  S.mesh(s, new THREE.MeshLambertMaterial({ map, vertexColors: true, color: new THREE.Color(1.12, 1.12, 1.12), side: THREE.DoubleSide, emissive: '#747982', emissiveIntensity: .34 }));
  gl.mesh(s, glossy({ roughness: .12, metalness: .1, side: THREE.DoubleSide, emissive: '#0a3c86', emissiveIntensity: .35, map: cellTexture(256, 256, 4.32, 6.3, (g, w, h) => { const r = makeRng(107); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = r() * 26; g.fillStyle = `rgb(${14 + k},${84 + k},${186 + k})`; g.fillRect(i * w / 4, j * h / 4, w / 4, h / 4); g.fillStyle = 'rgba(190,220,250,.12)'; g.fillRect(i * w / 4, j * h / 4, w / 4, h / 10); } g.fillStyle = '#12202f'; for (let i = 0; i < 4; i++) { g.fillRect(i * w / 4, 0, 5, h); g.fillRect(0, i * h / 4, w, 3.6); } }) }, .15));
}
