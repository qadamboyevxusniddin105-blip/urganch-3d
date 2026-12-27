/* ════════════════════════════════════════════════════════════════════
   8f. Urganch temir yo'l vokzali va oldidagi maydon — ikki surat bo'yicha
   Izi va o'rni xaritadan. +X — kirishga qaraganda o'ngda, +Z — maydon tomonda; hammasi metrda, F — supa balandligi
   ════════════════════════════════════════════════════════════════════ */
function buildVokzal() {
  const s = new Site(VOKZAL.x, VOKZAL.z, VOKZAL.rot), { F, fx, fz, X0, X1, X2, X3, zp, zq, zw, ze, zt } = VOKZAL, low = quality.tex < 1, O = [0, 0], PI2 = Math.PI * 2;
  const { solid, thin, rail } = wallKit(s, null, { W: [0, 0, 0, 0] }), mir = (q, a, b) => q > 0 ? [a, b] : [-b, -a];
  // Varaqlar: plitka, ko'k naqsh, granit, oyna, rangli qismlar, panjara, suv va sharsharalar
  const foam = [], T = new Sheet(), N = new Sheet(), G = new Sheet(), L = new Sheet(), P = new Sheet(), R = new Sheet(), W = new Sheet(), J = new Sheet();

  /* ── Suratlar ── */
  const tile = cellTexture(256, 256, 2.4, 2.4, (g, w, h) => {
    const r = makeRng(61); g.fillStyle = '#e1d2c1'; g.fillRect(0, 0, w, h);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 2; i++) { const k = r(), x = (i + (j % 2) * .5) * w / 2; g.fillStyle = `rgba(${k > .5 ? '246,232,212' : '202,176,150'},${Math.abs(k - .5) * .5})`; g.fillRect(x, j * h / 6, w / 2, h / 6); g.fillRect(x - w, j * h / 6, w / 2, h / 6); g.fillStyle = 'rgba(126,102,82,.26)'; g.fillRect(x % w, j * h / 6, 1.5, h / 6); }
    for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(${r() > .5 ? '250,240,224' : '184,156,130'},.15)`; g.fillRect(r() * w, r() * h, 8 + r() * 46, 1.6); }
    g.fillStyle = 'rgba(118,94,76,.42)'; for (let j = 0; j < 6; j++) g.fillRect(0, j * h / 6, w, 2);
  });
  const granite = cellTexture(256, 256, 1.6, 1.6, (g, w, h) => {
    const r = makeRng(62); g.fillStyle = '#e6e1df'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4200; i++) { const k = r(); g.fillStyle = k < .4 ? 'rgba(84,70,70,.36)' : k < .75 ? 'rgba(255,244,238,.5)' : 'rgba(186,146,136,.4)'; g.fillRect(r() * w, r() * h, 1 + r() * 1.5, 1 + r() * 1.5); }
    g.fillStyle = 'rgba(40,28,28,.42)'; g.fillRect(0, 0, 2, h); g.fillRect(w / 2, 0, 2, h);
  });
  // Ko'k naqsh: pastda portal ramkasi (8,8 × 10,55 m), tepada karniz tasmasi
  const FW = 8.8, FH = 10.55, SP = 6.1, AO = 9.2, AI = 8.7, arch = (w, top, t) => { const a = t * Math.PI / 2; return [w * Math.cos(a), SP + (top - SP) * (.36 * (1 - Math.cos(a)) + .64 * Math.sin(a))]; };
  const naqsh = cellTexture(low ? 440 : 880, low ? 600 : 1200, FW, 12, (g, w) => {
    const k = w / FW, Y = y => 12 - y, line = (width, c, d) => { g.strokeStyle = c; g.lineWidth = width; g.beginPath(); for (let i = -14; i <= 14; i++) { const [x, y] = arch(4 + d, AO + d, 1 - Math.abs(i) / 14); g[i > -14 ? 'lineTo' : 'moveTo'](FW / 2 + Math.sign(i || 1) * x, Y(y)); } g.stroke(); };
    g.scale(k, k); g.fillStyle = '#767ea9'; g.fillRect(0, 0, FW, 12);
    // gulli to'r
    const step = .55; for (let j = 0; j * step < 12; j++) for (let i = 0; i <= 16; i++) { const x = (i + (j % 2) * .5) * step, y = j * step, a = (i + j) % 2; g.strokeStyle = 'rgba(168,182,226,.75)'; g.lineWidth = .035; g.beginPath(); g.arc(x, y, .25, 0, 7); g.stroke(); g.fillStyle = a ? '#e2e4f2' : '#9fb0e2'; for (let p = 0; p < 6; p++) { const t = p * 1.0472; g.beginPath(); g.arc(x + Math.cos(t) * .10, y + Math.sin(t) * .10, .055, 0, 7); g.fill(); } g.fillStyle = a ? '#7a5fa6' : '#2c3f86'; g.beginPath(); g.arc(x, y, .045, 0, 7); g.fill(); g.fillStyle = '#2c3f86'; g.fillRect(x + step / 2 - .03, y - .03, .06, .06); }
    // ramka cheti va ravoq bo'ylab hoshiya
    for (const [d, a, c] of [[.10, .20, '#5a6597'], [.02, .05, '#cfd4ea'], [.23, .04, '#cfd4ea']]) { g.fillStyle = c; g.fillRect(d, Y(FH) + d, a, FH); g.fillRect(FW - d - a, Y(FH) + d, a, FH); g.fillRect(d, Y(FH) + d, FW - 2 * d, a); }
    line(.5, '#5a6597', .25); line(.05, '#cfd4ea', .5); line(.05, '#cfd4ea', .04); line(.09, '#8d9ed8', .26);
    // karniz tasmasi: ustida oq kungura, ostida gul qatori
    g.fillStyle = '#7780a8'; g.fillRect(0, Y(11.6), FW, .95); for (let i = 0; i < 40; i++) { const x = i * .22; g.fillStyle = '#c9cfe8'; g.fillRect(x, Y(11.5), .12, .13); g.fillStyle = '#31427f'; g.fillRect(x + .12, Y(11.5), .1, .13); g.fillStyle = i % 2 ? '#8c9bd2' : '#b9a9d2'; g.beginPath(); g.arc(x + .11, Y(11.12), .075, 0, 7); g.fill(); g.fillStyle = '#aab6de'; g.fillRect(x, Y(10.86), .12, .06); }
    g.fillStyle = '#cfd4ea'; g.fillRect(0, Y(11.34), FW, .04); g.fillRect(0, Y(10.97), FW, .03);
  });
  // Oyna: tepasida bulutli osmon, pastida maydon daraxtlarining aksi
  const GW = 30.6, GH = 8.8, cell = { wing: [0, 0, 17.55, 7.65], yelka: [17.7, 0, 2.85, 7.85], chet: [20.7, 0, 2.6, 6.35], ravoq: [23.4, 0, 7.2, 8.7] };
  const oyna = cellTexture(low ? 1224 : 2020, low ? 352 : 581, GW, GH, (g, w) => {
    const k = w / GW, r = makeRng(63), Y = y => GH - y, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * clamp(t, 0, 1)), rgb = a => `rgb(${a.map(Math.round)})`; g.scale(k, k); g.fillStyle = '#1d3742'; g.fillRect(0, 0, GW, GH);
    const cloud = (x, y) => .5 + .5 * Math.sin(x * .55 + 1.7 * Math.sin(y * .9 + x * .21) + y * 1.3), tree = x => 1.55 + .75 * Math.abs(Math.sin(x * .8 + 1)) + .5 * Math.abs(Math.sin(x * 1.9)) + .16 * Math.abs(Math.sin(x * 4.3 + 2));
    for (const [name, nx, ny] of [['wing', 12, 7], ['yelka', 2, 7], ['chet', 2, 6]]) { const [x0, , cw, ch] = cell[name], pw = cw / nx, ph = ch / ny, n = low ? 9 : 13;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const dy = (r() - .5) * .5, tone = (r() - .5) * .13, ax = x0 + i * pw, ay = j * ph; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const x = ax + (a + .5) * pw / n, y = ay + (b + .5) * ph / n, up = clamp((y - 2.4) / 5.2, 0, 1), c = mix(mix([128, 176, 190], [70, 138, 172], up), [186, 212, 214], cloud(x + dy, y) * .55 + tone); g.fillStyle = rgb(c); g.fillRect(ax + a * pw / n, Y(ay + (b + 1) * ph / n), pw / n + .02, ph / n + .02); }
        g.save(); g.beginPath(); g.rect(ax, Y(ay + ph), pw, ph); g.clip(); for (const [e, c] of [[.35, `rgba(58,98,106,${.55 + tone})`], [0, `rgba(30,58,68,${.92 + tone * .4})`]]) { g.fillStyle = c; g.beginPath(); g.moveTo(ax, Y(-1)); for (let a = 0; a <= 14; a++) { const x = ax + a * pw / 14; g.lineTo(x, Y(tree(x * (1 + e * .2) + dy) + e - dy + .07 * Math.abs(Math.sin(x * 8 + e * 9)))); } g.lineTo(ax + pw, Y(-1)); g.fill(); } g.restore(); }
      g.fillStyle = '#17323e'; for (let i = 0; i <= nx; i++) g.fillRect(x0 + i * pw - .035, Y(ch), .07, ch); for (let j = 0; j <= ny; j++) g.fillRect(x0, Y(j * ph) - .03, cw, .06); }
    // Ravoq ichi: soat atrofida nurli panjara, yozuvli mato, qorong'i eshiklar
    const [x0] = cell.ravoq, cx = x0 + 3.6, cy = 4.95; for (let i = 0; i < 72; i++) for (let j = 0; j < 63; j++) { const x = x0 + i * .1, y = 2.45 + j * .1; g.fillStyle = rgb(mix([44, 78, 88], [124, 170, 180], cloud(x * 1.2, y * .8) * .8)); g.fillRect(x, Y(y + .1), .12, .12); }
    g.strokeStyle = '#17303a'; g.lineWidth = .075; for (const q of [1.15, 2.35, 3.45]) { g.beginPath(); g.arc(cx, Y(cy), q, Math.PI, 0); g.stroke(); } for (let i = 0; i <= 8; i++) { const a = i * Math.PI / 8; g.beginPath(); g.moveTo(cx + Math.cos(a) * .6, Y(cy) - Math.sin(a) * .6); g.lineTo(cx + Math.cos(a) * 5, Y(cy) - Math.sin(a) * 5); g.stroke(); }
    g.fillStyle = '#132229'; g.fillRect(x0, Y(4.25), 7.2, 4.25); g.fillStyle = '#17303a'; g.fillRect(x0, Y(4.95), 7.2, .09);
    g.fillStyle = '#20343b'; g.beginPath(); g.arc(cx, Y(cy + .12), .68, 0, 7); g.fill(); g.strokeStyle = '#20343b'; g.lineWidth = .1; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; g.beginPath(); g.moveTo(cx, Y(cy + .12)); g.lineTo(cx + Math.cos(a) * .84, Y(cy + .12) + Math.sin(a) * .84); g.stroke(); }
    g.fillStyle = '#eef1ef'; g.beginPath(); g.arc(cx, Y(cy + .12), .54, 0, 7); g.fill(); g.strokeStyle = '#25313a'; g.lineWidth = .05; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(cx + Math.cos(a) * .42, Y(cy + .12) + Math.sin(a) * .42); g.lineTo(cx + Math.cos(a) * .5, Y(cy + .12) + Math.sin(a) * .5); g.stroke(); } g.lineWidth = .07; g.beginPath(); g.moveTo(cx - .2, Y(cy + .3)); g.lineTo(cx, Y(cy + .12)); g.lineTo(cx + .1, Y(cy + .5)); g.stroke();
    // eshiklar
    for (let i = 0; i < 6; i++) { const x = x0 + .25 + i * 1.13, mid = i === 2 || i === 3; g.fillStyle = mid ? '#0d1114' : '#223f4b'; g.fillRect(x, Y(2.35), 1.05, 2.3); if (mid) { g.fillStyle = '#4b3626'; g.fillRect(x + .2, Y(1.7), .5, 1.4); g.fillStyle = 'rgba(240,206,150,.45)'; g.fillRect(x + .25, Y(2.1), .5, .1); } g.fillStyle = '#5a6f78'; g.fillRect(x, Y(2.35), .05, 2.3); g.fillRect(x, Y(2.35), 1.05, .05); }
    // yozuvli oq-ko'k mato
    const q = g.createLinearGradient(0, Y(4.1), 0, Y(2.5)); q.addColorStop(0, '#f4f4f8'); q.addColorStop(.55, '#dfe3f2'); q.addColorStop(1, '#5f8fd0'); g.fillStyle = q; g.fillRect(cx - 2.8, Y(4.1), 5.6, 1.6); g.fillStyle = '#3c62b4'; g.beginPath(); g.moveTo(cx - 2.8, Y(2.5)); g.quadraticCurveTo(cx - 1, Y(3.1), cx + 2.8, Y(2.62)); g.lineTo(cx + 2.8, Y(2.5)); g.fill(); g.fillStyle = '#4a4fa8'; g.beginPath(); g.arc(cx - 2.2, Y(3.45), .42, 0, 7); g.fill(); g.fillStyle = '#eef0f8'; g.beginPath(); g.arc(cx - 2.2, Y(3.45), .26, 0, 7); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3d3f94'; g.font = '700 .44px Rubik, sans-serif'; g.fillText('URGANCH VOKZALIGA', cx + .42, Y(3.72), 4.2); g.fillText('XUSH KELIBSIZ', cx + .42, Y(3.18), 3.4);
  });
  // Panjara: pastda yog'och uslubidagi oq to'siq, tepada supa panjarasi (oraliq 2,5 m)
  const setka = cellTexture(256, 256, 2.5, 2.5, (g, w) => { const k = w / 2.5, b = (c, x, y, a, h) => { g.fillStyle = c; g.fillRect(x * k, (2.5 - y - h) * k, a * k, h * k); }; for (let i = 0; i < 16; i++) b('#e4e8ea', .10 + i * .15, .08, .055, .9); b('#eef1f2', 0, .22, 2.5, .07); b('#eef1f2', 0, .8, 2.5, .07); b('#f4f6f6', 0, 0, .1, 1.12); for (const x of [0, 1.25]) b('#d9dee0', x, 1.3, .06, 1.05); b('#eef1f2', 0, 2.28, 2.5, .08); for (const y of [1.6, 1.94]) b('#d9dee0', 0, y, 2.5, .05); });

  /* ── Bino: karniz, devorlar, oynalar ── */
  const prof = [[0, -2.65], [.14, -2.6], [.14, -2.25], [.05, -2.24], [.05, -1.54], [.3, -1.5], [.38, -1.02], [.62, -.96], [.7, -.5], [.94, -.44], [1, 0]], tone = ['#a8937f', '#f1e8de', '#fbf2e8', null, '#8f7c6b', '#efe4d9', '#917e6d', '#f2e8dd', '#95826f', '#fbf1e6'];
  const body = (x0, x1, z0, z1, top, sides, roof = '#b9ad9a') => {
    const at = o => [x0 - (sides.includes('l') ? o : 0), x1 + (sides.includes('r') ? o : 0), z0 - (sides.includes('b') ? o : 0), z1 + (sides.includes('f') ? o : 0)];
    for (let i = 0; i < prof.length - 1; i++) { const [a, ya] = prof[i], [b, yb] = prof[i + 1], [al, ar, ab, af] = at(a), [bl, br, bb, bf] = at(b), y0 = top + ya, y1 = top + yb, S = tone[i] ? T.color(tone[i]) : N, v0 = tone[i] ? y0 : 10.82, v1 = v0 + (tone[i] ? Math.hypot(b - a, y1 - y0) : .7);
      for (const [side, p, q, u, v] of [['f', [al, af], [ar, af], [bl, bf], [br, bf]], ['r', [ar, af], [ar, ab], [br, bf], [br, bb]], ['b', [ar, ab], [al, ab], [br, bb], [bl, bb]], ['l', [al, ab], [al, af], [bl, bb], [bl, bf]]]) if (sides.includes(side)) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); S.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [v[0], y1, v[1]], [u[0], y1, u[1]], [0, v0], [l, v0], [l, v1], [0, v1]); } }
    const [l, r, b, f] = at(1); T.color(roof).quad([l, top, f], [r, top, f], [r, top, b], [l, top, b], O, O, O, O).color('#ffffff');
  };
  const pane = (name, x0, x1, z, y0, y1, flip) => { const [a, b, w] = cell[name], [u, v] = flip ? [a + w, a] : [a, a + w]; L.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [u, b], [v, b], [v, b + cell[name][3]], [u, b + cell[name][3]]); };
  // Devor va ichiga botgan oyna
  const hole = (a, b, y0, y1, x0, x1, v0, v1, z, name, flip) => { T.color('#ffffff').wall(a, z, x0, z, y0, y1).wall(x1, z, b, z, y0, y1).wall(x0, z, x1, z, y0, v0).wall(x0, z, x1, z, v1, y1); const d = z - .28; T.color('#a8947c').wall(x0, z, x0, d, v0, v1).wall(x1, d, x1, z, v0, v1).quad([x0, v1, z], [x0, v1, d], [x1, v1, d], [x1, v1, z], O, O, O, O).color('#d9c8b0').quad([x0, v0, d], [x0, v0, z], [x1, v0, z], [x1, v0, d], O, O, O, O).color('#ffffff'); pane(name, x0, x1, d, v0, v1, flip); };
  const TP = F + 15.2, TQ = F + 12.5, TW = F + 10.3, c0 = -2.65;
  // Portal: ravoq, uni o'ragan ko'k ramka, ichkariga kirgan peshtoq
  { const h = FW / 2, ky = (x, y) => [x + h, y], n = low ? 7 : 11, f = zp + .02, d = zw + .05;
    T.wall(-X0, zp, -h, zp, F, TP + c0).wall(h, zp, X0, zp, F, TP + c0).wall(-h, zp, h, zp, F + FH, TP + c0);
    for (const q of [-1, 1]) { const Q = (S, a, b, c, e, nor) => { const g = [a, b, c, e]; S.to(...nor).quad(...g.map(p => [q * p[0], F + p[1], p[2] ?? f]), ...g.map(p => S === N ? ky(q * p[0], p[1]) : [q * p[0], p[1]])).to(); };
      Q(N, [4, 0], [h, 0], [h, SP], [4, SP], [0, 0, 1]); Q(T.color('#fff4e4'), [3.6, 0], [4, 0], [4, SP], [3.6, SP], [0, 0, 1]); Q(T.color('#b9a58c'), [3.6, 0, f], [3.6, 0, d], [3.6, SP, d], [3.6, SP, f], [-q, 0, 0]);
      for (let i = 0; i < n; i++) { const a = arch(4, AO, i / n), b = arch(4, AO, (i + 1) / n), c = arch(3.6, AI, i / n), e = arch(3.6, AI, (i + 1) / n);
        Q(N, a, [i ? a[0] : h, a[1]], [i ? a[0] : h, FH], [a[0], FH], [0, 0, 1]); Q(N, b, a, [a[0], FH], [b[0], FH], [0, 0, 1]); Q(T.color('#fff4e4'), c, a, b, e, [0, 0, 1]); Q(T.color(['#b9a58c', '#9c8a74'][+(i > n / 2)]), [...c, f], [...c, d], [...e, d], [...e, f], [-q * (e[1] - c[1]), e[0] - c[0], 0]); } }
    T.color('#ffffff').wall(X0, zp, X0, 4, F, TP + c0).wall(-X0, 4, -X0, zp, F, TP + c0).wall(X0, 4, -X0, 4, TQ, TP + c0); pane('ravoq', -3.6, 3.6, d, F, F + AI);
    body(-X0, X0, 4, zp, TP, 'fbrl'); }
  // Yelkalar, uzun qanotlar va chetlari
  for (const q of [-1, 1]) {
    hole(...mir(q, X0, X1), F, TQ + c0, ...mir(q, 9.15, 12), F + .95, F + 8.8, zq, 'yelka', q < 0); hole(...mir(q, X2, X3), F, TW + c0, ...mir(q, 32.55, 35.15), F + .95, F + 7.3, ze, 'chet', q < 0);
    pane('wing', ...mir(q, X1, X2), zw, F, F + 7.65, q > 0); T.color('#cdb99e'); for (const x of [X1, X2]) { const o = x === X1 ? 1 : -1, z = x === X1 ? zq : ze, up = x === X1 ? TQ + c0 : TW + c0; T.to(q * o, 0, 0).wall(q * x, z, q * x, zw, F, up); } T.to().color('#ffffff');
    // yon va orqa tomon suratda yo'q: xuddi shu uslubda baland derazalar
    if (q > 0) T.wall(X3, ze, X3, -18.9, F, TW + c0); else T.wall(-X3, -18.9, -X3, ze, F, TW + c0); T.wall(...(q > 0 ? [X3, -18.9, X2, -18.9] : [-X2, -18.9, -X3, -18.9]), F, TW + c0).wall(...(q > 0 ? [X2, -16.9, X1, -16.9] : [-X1, -16.9, -X2, -16.9]), F, TW + c0).to(-q, 0, 0).wall(q * X2, -18.9, q * X2, -16.9, F, TW + c0).to();
    const [, , cw, ch] = cell.chet, [u0] = cell.chet, back = (x, z) => L.quad([x + 1.3, F + .95, z], [x - 1.3, F + .95, z], [x - 1.3, F + 7.3, z], [x + 1.3, F + 7.3, z], [u0, 0], [u0 + cw, 0], [u0 + cw, ch], [u0, ch]);
    for (const z of [9, 2.6, -3.8, -10.2, -16]) { const a = [q * (X3 + .03), F + .95, z + q * 1.3], b = [q * (X3 + .03), F + .95, z - q * 1.3]; L.quad(a, b, [b[0], F + 7.3, b[2]], [a[0], F + 7.3, a[2]], [u0, 0], [u0 + cw, 0], [u0 + cw, ch], [u0, ch]); }
    for (const x of [16.4, 21.9, 27.4]) back(q * x, -16.93); back(q * 33.8, -18.93); for (const x of [3.6, 9.6]) back(q * x, -17.43);
    body(...mir(q, X1, X2), -16.9, zw, TW - .02, 'fb'); body(...mir(q, X2, X3), -18.9, ze, TW, 'fbrl');
    solid(...mir(q, X2, X3 + .7), -19, ze + .1, TW); solid(...mir(q, 3.6, X0), zw - .3, zp, TP); solid(...mir(q, X0, X1), zw - .3, zq, TQ);
  }
  T.wall(X1, -17.4, -X1, -17.4, F, TQ + c0); body(-X1, X1, -17.4, zq, TQ, 'fbrl');
  solid(-X2, X2, -17.2, zw, TW); solid(-X1, X1, -17.4, zw, TQ, TW); solid(-X0, X0, 4, zp, TP, F + 9);

  /* ── Granit: poydevor, supa, zinapoya, rampa ── */
  const red = '#85574f', pale = '#cfaa97', step = '#d8b094', E = X3 + .7;
  G.color(red).wall(-E, zt, -9.6, zt, 0, F).wall(9.6, zt, E, zt, 0, F).wall(E, zt, E, -19, 0, F).wall(-E, -19, -E, zt, 0, F).wall(E, -19, -E, -19, 0, F).color(pale).to(0, 1, 0).quad([-E, F, zt], [E, F, zt], [E, F, zw], [-E, F, zw], [0, 0], [2 * E, 0], [2 * E, 4], [0, 4]);
  for (const q of [-1, 1]) G.quad([q * X3, F, zw], [q * E, F, zw], [q * E, F, -19], [q * X3, F, -19], [0, 0], [.7, 0], [.7, 32], [0, 32]); G.quad([-E, F, -19], [E, F, -19], [E, F, -16.8], [-E, F, -16.8], [0, 0], [74, 0], [74, 2], [0, 2]).quad([-9.6, F, zt + .7], [9.6, F, zt + .7], [9.6, F, zt], [-9.6, F, zt], [0, 0], [19, 0], [19, .7], [0, .7]).to();
  const Z0 = zt + .7, hw = z => 9.6 + (z - Z0) * .9; G.color(red).wall(-9.6, Z0, 9.6, Z0, F - .143, F);
  for (let i = 0; i < 6; i++) { const y = F - (i + 1) * .143, z = Z0 + i * .345, z1 = z + .345, a = hw(z1); G.color(i % 2 ? '#cda186' : step).to(0, 1, 0).quad([-a, y, z1], [a, y, z1], [a, y, z], [-a, y, z], [0, 0], [2 * a, 0], [2 * a, .3], [0, .3]).to().color('#ab7c68').wall(-a, z1, a, z1, 0, y).wall(a, z1, a, z, 0, y).wall(-a, z, -a, z1, 0, y); }
  const { r0, r1, r2, rz } = VOKZAL; G.color(red).wall(r0, rz, r2, rz, 0, .02).to(0, 0, 1).quad([r0, 0, rz], [r1, 0, rz], [r1, F, rz], [r0, .02, rz], [0, 0], [r1 - r0, 0], [r1 - r0, F], [0, 0]).to().wall(r1, rz, r2, rz, 0, F).wall(r2, rz, r2, Z0, 0, F).to(0, 1, 0).color(pale).quad([r0, .02, rz], [r1, F, rz], [r1, F, zt], [r0, .02, zt], [0, 0], [r1 - r0, 0], [r1 - r0, 1.5], [0, 1.5]).quad([r1, F, rz], [r2, F, rz], [r2, F, zt], [r1, F, zt], [0, 0], [2, 0], [2, 1.5], [0, 1.5]).to();
  // Panjaralar: row = 0 past to'siq, 1 supa panjarasi; ikki uchi har xil balandlikda bo'lishi mumkin
  const net = (a, b, row, ya = 0, yb = ya) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), v = row ? 1.25 : 0, h = row ? 1.12 : 1.13; R.quad([a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], yb + h, b[1]], [a[0], ya + h, a[1]], [0, v], [l, v], [l, v + h], [0, v + h]); };
  const guard = (a, b, ya, yb = ya) => { net(a, b, 1, ya, yb); rail(a, b, .3, F + 1.1); }, e = zt - .12;
  guard([-E + .1, e], [r1, e], F); guard([9.6, e], [E - .1, e], F); for (const q of [-1, 1]) { guard([q * (E - .1), ze + .1], [q * (E - .1), e], F); if (q > 0) guard([9.6, Z0 - .6], [9.6, Z0], F); guard([q * 9.6, Z0], [q * hw(Z0 + 2.07), Z0 + 2.07], F, .02); }
  guard([r0, rz - .1], [r1, rz - .1], .02, F); guard([r1, rz - .1], [r2, rz - .1], F); guard([r2, Z0], [-9.6, Z0], F); G.color(red).wall(r2, Z0, -9.6, Z0, 0, F).color(pale).to(0, 1, 0).quad([r2, F, Z0], [-9.6, F, Z0], [-9.6, F, zt], [r2, F, zt], [0, 0], [.6, 0], [.6, .7], [0, .7]).to(); guard([r2, Z0], [r2, rz - .1], F);
  platform(s, 46, VOKZAL.height); for (const [x0, x1, z0, z1] of [[-E, E, zw - 1, zt], [-10.8, 10.8, zt, Z0 + 2], [r0 + 1, r2, zt, rz]]) addCollider(...s.world((x0 + x1) / 2, (z0 + z1) / 2), (x1 - x0) * M, (z1 - z0) * M, s.rot, -.1, (F + .4) * M, 'zina');
  // Maydon chetidagi oq to'siq; o'rtada va chapda o'tish joyi
  for (const [a, b] of VOKZAL.fence) { net([a, VOKZAL.zf], [b, VOKZAL.zf], 0); rail([a, VOKZAL.zf], [b, VOKZAL.zf], .3, 1.12); }
  P.color('#eef1f2'); for (const [a, b] of VOKZAL.fence) for (const x of [a, b]) P.box(x - .07, x + .07, 0, 1.2, VOKZAL.zf - .07, VOKZAL.zf + .07);
  // Konditsioner bloklari
  for (const [x, z, y] of [[-9.55, zq + .3, F], [22.7, zt - .5, F + .15]]) { P.color('#e6e8e6').box(x - .5, x + .5, y, y + 1.35, z - .2, z + .2).to(0, 0, 1).color('#2a3034'); for (const c of [.36, .98]) for (let i = 0; i < 8; i++) { const A = j => [x + .27 * Math.sin(j * PI2 / 8), y + c + .27 * Math.cos(j * PI2 / 8), z + .215]; P.quad(A(i), A(i + 1), [x, y + c, z + .215], [x, y + c, z + .215], O, O, O, O); } P.to(); }

  /* ── Tomdagi ko'k harflar va bayroq ── */
  { const H = 1.75, words = [["VOKZAL", 8.3, 1.4, 0, TP, zp + .62], ['URGANCH', 9.4, 1.28, -21.4, TW, zw + .62], ['URGANCH', 9.4, 1.28, 21.4, TW, zw + .62]], px = low ? 50 : 90, c = canvasOf(10 * px, 2 * H * px), g = c.getContext('2d'); g.scale(px, px); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    for (const [i, [t, w, h]] of [words[0], words[1]].entries()) { const base = (i + 1) * H - .32; g.fillStyle = '#8b98a6'; for (let x = .2; x < w; x += .62) g.fillRect(5 - w / 2 + x, base - .1, .05, .42); g.fillStyle = '#2b5fb0'; g.font = `700 100px Rubik, "Arial Black", Arial, sans-serif`; const m = g.measureText(t); g.save(); g.translate(5 - w / 2, base); g.scale(w / m.width, h / 72); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = '#2b5fb0'; g.strokeText(t, 0, 0); g.fillText(t, 0, 0); g.restore(); }
    const t = pixelTexture(c, d => { for (let i = 3; i < d.length; i += 4) if (d[i] < 20) { d[i - 3] = 31; d[i - 2] = 81; d[i - 1] = 168; } }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; const Y = new Sheet();
    for (const [n, x, y, z] of words.map((w, i) => [i ? 0 : .5, w[3], w[4], w[5]])) for (const [d, k] of low ? [[-.14, '#7f8dab'], [0, '#ffffff']] : [[-.2, '#7f8dab'], [-.1, '#7f8dab'], [0, '#ffffff']]) Y.color(k).quad([x - 5, y, z + d], [x + 5, y, z + d], [x + 5, y + H, z + d], [x - 5, y + H, z + d], [0, n], [1, n], [1, n + .5], [0, n + .5]);
    Y.mesh(s, new THREE.MeshLambertMaterial({ map: t, vertexColors: true, alphaTest: .4, side: THREE.DoubleSide, emissive: '#2a5cae', emissiveIntensity: .2, userData: { tun: 5 } })).name = 'harf';
    P.color('#c9ced2').box(-.05, .05, TP, TP + 5.6, zp - 1.6, zp - 1.5); const f = s.mesh(new THREE.PlaneGeometry(24, 12, 24, 6).translate(12, 0, 0), flagCloth, -.05, TP + 4.75, zp - 1.55, Math.PI - .35); f.scale.multiplyScalar(.108); f.castShadow = false; }

  /* ── Favvora: sakkiz qirrali hovuz, o'rtasida kertikli granit chambarak ── */
  { const oct = (a, y) => Array.from({ length: 8 }, (_, i) => { const t = (i + .5) * Math.PI / 4, r = a / Math.cos(Math.PI / 8); return [fx + r * Math.sin(t), y, fz + r * Math.cos(t)]; }), A = VOKZAL.fr, B = A - .85, y0 = .3, rings = [[A, 0], [A, .4], [A + .06, .4], [A + .06, .5], [B - .05, .5], [B - .05, .42], [B, .42], [B, y0]], col = [red, '#ab9a94', '#b3a49e', '#bdb1ab', '#9a8a84', '#9a8a84', '#5f82b4'];
    for (let j = 0; j < rings.length - 1; j++) { const a = oct(...rings[j]), b = oct(...rings[j + 1]); for (let i = 0; i < 8; i++) { const k = (i + 1) % 8, l = Math.hypot(a[k][0] - a[i][0], a[k][2] - a[i][2]), h = Math.hypot(rings[j + 1][0] - rings[j][0], rings[j + 1][1] - rings[j][1]); G.color(col[j]).quad(a[i], a[k], b[k], b[i], [0, 0], [l, 0], [l, h], [0, h]); } }
    { const a = oct(A, 0), b = oct(B - .1, y0), u = p => [p[0], p[2]], c = [fx, y0, fz]; for (let i = 0; i < 8; i++) { const k = (i + 1) % 8; rail([(a[i][0] + b[i][0]) / 2, (a[i][2] + b[i][2]) / 2], [(a[k][0] + b[k][0]) / 2, (a[k][2] + b[k][2]) / 2], .9, .5); W.quad(b[i], b[k], c, c, u(b[i]), u(b[k]), u(c), u(c)); } for (const t of [0, Math.PI / 4]) addCollider(...s.world(fx, fz), 8.3 * M, 8.3 * M, s.rot + t, -.1, 1.62 * M, 'thin'); }
    const lo = 4.15, hi = 4.65, inn = 4.25, n = 12, D = Math.PI / 180, half = 4.3 * D, arc = (r, a, b, h0, h1, m, S = G) => S.curve(fx, fz, r, a, b, h0, h1, m), slab = (a, b, y, m) => { G.color('#c4aaa0').to(0, 1, 0); for (let i = 0; i < m; i++) { const Q = (k, r) => { const t = lerp(a, b, k / m); return [fx + r * Math.sin(t), y, fz + r * Math.cos(t)]; }; G.quad(Q(i, hi + .03), Q(i + 1, hi + .03), Q(i + 1, inn), Q(i, inn), [0, 0], [.3, 0], [.3, .3], [0, .3]); } G.to(); };
    arc(lo, 0, PI2, y0 + .16, 1, low ? 24 : 36, G.color('#6b4a46')); arc(lo + .04, 0, PI2, y0 - .02, y0 + .16, low ? 24 : 36, G.color('#5b83c4')); G.color('#4c302e').ring(fx, fz, 1, lo, hi, low ? 24 : 36, -1);
    for (let i = 0; i < n; i++) { const c = (i * 30 + 8.5) * D, a = c + half, b = c + 30 * D - half, m = low ? 2 : 4; arc(hi, a, b, 1, 1.62, m, G.color('#9c736b')); slab(a, b, 1.62, m); arc(hi, c - half, c + half, 1, 1.34, 1, G.color('#84605a')); slab(c - half, c + half, 1.34, 1);
      for (const [t, f] of [[a, -1], [b, 1]]) { const p = r => [fx + r * Math.sin(t), fz + r * Math.cos(t)], [x0, z0] = p(inn), [x1, z1] = p(hi); G.color('#a17a70').to(f * Math.cos(t), 0, -f * Math.sin(t)).quad([x0, 1.34, z0], [x1, 1.34, z1], [x1, 1.62, z1], [x0, 1.62, z0], O, [.4, 0], [.4, .3], [0, .3]).to(); }
      // kertikdan quyilayotgan suv
      const q = (r, y, t) => [fx + r * Math.sin(t), y, fz + r * Math.cos(t)], l = c - half * .8, g = c + half * .8; J.quad(q(hi + .3, y0, l), q(hi + .3, y0, g), q(hi + .1, 1.36, g), q(hi + .1, 1.36, l), [0, 0], [.6, 0], [.6, 1.1], [0, 1.1]); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI2, b = (i + 1) / 16 * PI2, Q = t => [fx + inn * Math.sin(t), 1.3, fz + inn * Math.cos(t)], u = p => [p[0], p[2]], c = [fx, 1.3, fz]; W.quad(Q(a), Q(b), c, c, u(Q(a)), u(Q(b)), u(c), u(c)); }
    // o'rtadagi baland oqim va atrofidagi oppoq favvorachalar
    const m = low ? 8 : 12; for (const [r0, h0, r1, h1] of [[1.02, 1.3, .55, 3.9], [.55, 3.9, .75, 4.9], [1.5, 1.3, 1.25, 3], [1.25, 3, .6, 4.2]].slice(0, low ? 2 : 4)) for (let i = 0; i < m; i++) { const a = i / m * PI2, b = (i + 1) / m * PI2, Q = (r, y, t) => [fx + r * Math.sin(t), y, fz + r * Math.cos(t)]; J.quad(Q(r0, h0, a), Q(r0, h0, b), Q(r1, h1, b), Q(r1, h1, a), [i * .5, h0], [i * .5 + .5, h0], [i * .5 + .5, h1], [i * .5, h1]); }
    for (let i = 0; i < 10; i++) { const t = i / 10 * PI2, A = [[1.5, 1.34], [2.05, 1.86], [2.75, 1.92], [3.5, 1.32]], Q = (k, f) => { const [r, y] = A[k]; return [fx + r * Math.sin(t + f / r), y, fz + r * Math.cos(t + f / r)]; }; for (let k = 0; k < 3; k++) for (const f of low ? [1] : [-1, 1]) { const q = [Q(k, -.42), Q(k, .42), Q(k + 1, .55), Q(k + 1, -.55)]; if (f < 0) q.reverse(); J.quad(...q, ...(f < 0 ? [[0, k + 1], [1, k + 1], [1, k], [0, k]] : [[0, k], [1, k], [1, k + 1], [0, k + 1]])); } }
    const r = makeRng(66); for (const [x, z] of VOKZAL.foam) { const h = .6 + r() * .35; foam.push([x, z, h, r() * 6]); } }

  /* ── Ko'k tomli budkalar ── */
  for (const [x, z, t0] of VOKZAL.kiosk) { const C = (r, y, i) => { const t = t0 + i * Math.PI / 3; return [x + r * Math.sin(t), y, z + r * Math.cos(t)]; }, w = (r, i, a, b, y0, y1, c) => { const p = C(r, 0, i), q = C(r, 0, i + 1), at = k => [lerp(p[0], q[0], k), lerp(p[2], q[2], k)]; P.color(c).wall(...at(a), ...at(b), y0, y1); };
    for (let i = 0; i < 6; i++) { w(2.1, i, 0, 1, 0, 1, '#eceff0'); w(2.08, i, 0, 1, 1, 2.45, '#24376c'); w(2.1, i, 0, 1, 2.45, 2.75, '#eceff0'); for (const k of low ? [0, .5, .95] : [0, .23, .48, .73, .95]) w(2.12, i, k, k + .05, 1, 2.45, '#f2f4f4'); w(2.12, i, 0, 1, 1.95, 2.02, '#f2f4f4'); P.color(i % 2 ? '#2f86d6' : '#3b94e2').quad(C(2.75, 2.7, i), C(2.75, 2.7, i + 1), [x, 3.95, z], [x, 3.95, z], O, O, O, O).color('#c8d4de').quad(C(2.75, 2.69, i + 1), C(2.75, 2.69, i), C(1.9, 2.69, i), C(1.9, 2.69, i + 1), O, O, O, O); }
    addCollider(...s.world(x, z), 4 * M, 4 * M, s.rot, -.1, 3.6 * M, 'bino'); }
  // Uchtadan ingichka bayroq ustuni
  for (const [x, z] of VOKZAL.poles) { P.color('#dfe3e4').box(x - .3, x + .3, 0, .25, z - .3, z + .3); limb(P.color('#d3d8da'), [[x, .2, z, .07], [x, 12.6, z, .035]], undefined, low ? 4 : 6); thin(x - .15, x + .15, z - .15, z + .15, 4); }

  /* ── Maysazor hoshiyasi, archalar, butalar, skameyka va chiroqlar ── */
  P.color('#cdc3b2'); for (const g of VOKZAL.lawns) { const c = [0, 1].map(k => g.reduce((a, p) => a + p[k], 0) / g.length), inn = g.map(p => { const d = Math.hypot(c[0] - p[0], c[1] - p[1]); return [p[0] + (c[0] - p[0]) / d * .24, p[1] + (c[1] - p[1]) / d * .24]; }); for (let i = 0; i < g.length; i++) { const j = (i + 1) % g.length, [a, b, p, q] = [g[i], g[j], inn[i], inn[j]], v = (k, y) => [k[0], y, k[1]], ox = (a[0] + b[0]) / 2 - c[0], oz = (a[1] + b[1]) / 2 - c[1]; P.to(0, 1, 0).quad(v(a, .13), v(b, .13), v(q, .13), v(p, .13), O, O, O, O).to(ox, 0, oz).quad(v(a, 0), v(b, 0), v(b, .13), v(a, .13), O, O, O, O).to(-ox, 0, -oz).quad(v(p, 0), v(q, 0), v(q, .13), v(p, .13), O, O, O, O); } } P.to();
  {
    const leaf = (a, b) => (x, y, z, c) => { const k = Math.sin(x * 37 + y * 23) * Math.cos(z * 31 - y * 17) * .5 + .5; c.set(a).lerp(new THREE.Color(b), clamp(k * .55 + y * .25 + .1, 0, 1)); };
    // Burama archa: tanasi atrofida o'ralgan yashil arqon
    const spiral = (turns, seg, n) => { const pos = [], idx = [], K = turns * seg; for (let i = 0; i <= K; i++) { const k = i / K, t = k * turns * PI2, w = lerp(.36, .1, k), a = lerp(.33, .13, k), y = .5 + k * 5.4; for (let j = 0; j < n; j++) { const u = j / n * PI2; pos.push((w + a * Math.cos(u)) * Math.sin(t), y + a * 1.25 * Math.sin(u), (w + a * Math.cos(u)) * Math.cos(t)); if (i < K) { const p = i * n + j, q = i * n + (j + 1) % n; idx.push(p, p + n, q, q, p + n, q + n); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    const tree = (a, b, c, d) => mergeGeo([{ geo: spiral(a, b, c), color: leaf('#2f4a2b', '#5f7f49') }, { geo: new THREE.CylinderGeometry(.07, .14, 5.6, 4, 1, true), m: mat4(0, 2.9, 0), color: '#4a3d2e' }, { geo: new THREE.IcosahedronGeometry(1, d), m: mat4(0, .34, 0, .72, .4, .72), color: leaf('#2c4729', '#567744') }, { geo: new THREE.ConeGeometry(.2, 1.1, 5), m: mat4(0, 6.2, 0), color: '#4d6e3d' }]);
    PRIMS.burama = low ? tree(8, 5, 3, 0) : tree(9, 9, 5, 1); LOD.burama = low ? tree(6, 3, 3, 0) : tree(7, 4, 3, 0); FAR.burama = low ? 130 : 230;
    PRIMS.shox = foliage.soft(new THREE.IcosahedronGeometry(.5, low ? 1 : 2), 6, 4); foliage.dress('shox', () => foliage.cards([[0, 0, 0, 1, 1, 1]], 24, .46, 1, 9)); FAR.shox = low ? 120 : 210;
    PRIMS.atirgul = mergeGeo([...[[0, .3, 0, .85], [.42, .26, .12, .6], [-.4, .25, -.1, .62]].slice(0, low ? 2 : 3).map(([x, y, z, w]) => ({ geo: new THREE.IcosahedronGeometry(.5, 0), m: mat4(x, y, z, w, .62, w), color: '#3f5b30' })), ...(low ? [0, 2, 5] : [0, 1, 2, 3, 4, 5, 6, 7]).map(i => ({ geo: new THREE.OctahedronGeometry(.1, 0), m: mat4(Math.sin(i * 2.4) * .16 * (1 + i * .42), .52 + .1 * Math.cos(i * 3.1), Math.cos(i * 2.4) * .34), color: i % 3 ? '#c22436' : '#e0566a' }))]); FAR.atirgul = low ? 70 : 130;
    const bar = (x, y, z, w, h, d, color) => ({ geo: new THREE.BoxGeometry(w, h, d), m: mat4(x, y, z), color }), wood = '#3d3a3b', beton = '#dedcd6';
    PRIMS.skam = mergeGeo([bar(-.75, .21, 0, .2, .42, .55, beton), bar(.75, .21, 0, .2, .42, .55, beton), ...(low ? [bar(0, .45, .02, 2, .06, .46, wood), bar(0, .76, -.26, 2, .3, .05, wood)] : [...[-.17, 0, .17].map(z => bar(0, .45, z + .02, 2, .05, .12, wood)), ...[.62, .77, .92].map(y => bar(0, y, -.25 - (y - .62) * .2, 2, .1, .04, wood)), bar(-.75, .7, -.24, .08, .55, .06, '#b9b7b1'), bar(.75, .7, -.24, .08, .55, .06, '#b9b7b1')])]); FAR.skam = low ? 80 : 150;
    PRIMS.quti = mergeGeo([bar(0, .32, 0, .42, .64, .42, '#dfe2e0'), bar(0, .66, 0, .5, .05, .5, '#b9bfbe')]); FAR.quti = low ? 60 : 120;
    PRIMS.uchgul = mergeGeo([{ geo: new THREE.CylinderGeometry(.05, .08, 4.1, 6, 1, true), m: mat4(0, 2.05, 0), color: '#dde2e4' }, ...[0, 1, 2].flatMap(i => { const a = i * PI2 / 3, x = Math.sin(a), z = Math.cos(a); return [...(low ? [] : [bone([x * .05, 3.35, z * .05], [x * .5, 3.5, z * .5], .025, .025, '#dde2e4', {}, 4)]), { geo: new THREE.IcosahedronGeometry(.17, low ? 0 : 1), m: mat4(x * .52, 3.72, z * .52), color: '#fbfcfa' }]; }), { geo: new THREE.IcosahedronGeometry(.19, low ? 0 : 1), m: mat4(0, 4.26, 0), color: '#fbfcfa' }]); FAR.uchgul = low ? 120 : 210;
  }
  const put = (prim, x, z, y = 0, w = 1, h = w, ry = 0, color = '#ffffff') => { const [a, b] = s.world(x, z); putInstance(prim, mat4(a, y * M, b, w * M, h * M, w * M, 0, s.rot + ry), color, { mat: 'lamp', shadow: !low || prim !== 'atirgul' && prim !== 'quti' }); };
  // Hovuzdagi ko'pikli suv ustunchalari
  { const f = makeRng(68), n = low ? 5 : 9; PRIMS.kopik = mergeGeo(Array.from({ length: n }, (_, i) => { const k = i / (n - 1), w = (.055 + .06 * Math.sin(k * 2.7)) * (.8 + f() * .5); return { geo: new THREE.IcosahedronGeometry(1, low ? 0 : 1), m: mat4((f() - .5) * .13 * k, .06 + k * .86, (f() - .5) * .13 * k, w, w * 1.7, w) }; })); FAR.kopik = low ? 90 : 170;
    for (const [x, z, h, t] of foam) { const [a, b] = s.world(x, z); putInstance('kopik', mat4(a, .28 * M, b, .8 * M, h * M, .8 * M, 0, t), '#e9f1f5', { mat: 'kopik', shadow: false }); } }
  for (const [kind, x, z, a, b] of VOKZAL.items) {
    if (kind === 'burama') { put('burama', x, z, 0, a / 6.75, a / 6.75, x * 2.1); thin(x - .3, x + .3, z - .3, z + .3, 4); }
    else if (kind === 'shox') { put('shox', x, z, b * .45, a, b, x, ['#54773a', '#4c6d35', '#5d8040'][Math.abs(Math.round(x * 3 + z)) % 3]); thin(x - a * .36, x + a * .36, z - a * .36, z + a * .36, b); }
    else if (kind === 'ikki') { put('shox', x, z, .42, 1.55, .85, x, '#4c6d35'); put('shox', x, z, 1.4, 1.2, 1.15, z, '#5d8040'); thin(x - .5, x + .5, z - .5, z + .5, 2); }
    else if (kind === 'skam') { put('skam', x, z, 0, 1, 1, a); addCollider(...s.world(x, z), 2 * M, .6 * M, s.rot + a, -.1, .95 * M, 'thin'); }
    else { put(kind, x, z, 0, 1, 1, kind === 'atirgul' ? x * 1.7 : a ?? 0); if (kind !== 'atirgul') thin(x - .2, x + .2, z - .2, z + .2, kind === 'quti' ? .7 : 4); }
  }

  /* ── Hammasi sahnaga ── */
  if (low) for (const t of [tile, naqsh, granite, oyna]) t.anisotropy = 1;
  { const m = T.mesh(s, new THREE.MeshLambertMaterial({ map: tile, vertexColors: true, emissive: '#8d7f6c', emissiveIntensity: .33 })); m.name = 'plitka'; }
  { const m = N.mesh(s, new THREE.MeshLambertMaterial({ map: naqsh, emissive: '#8a8c98', emissiveIntensity: .2 })); m.name = 'naqsh'; }
  { const m = G.mesh(s, new THREE.MeshLambertMaterial({ map: granite, vertexColors: true, emissive: '#7a625c', emissiveIntensity: .3 })); m.name = 'granit'; }
  { const m = L.mesh(s, low ? dims(new THREE.MeshBasicMaterial({ map: oyna, color: '#dfe3e4' })) : new THREE.MeshPhongMaterial({ map: oyna, specular: '#5c7a86', shininess: 60, emissive: '#ffffff', emissiveMap: oyna, emissiveIntensity: .34 })); m.name = 'oyna'; m.castShadow = false; }
  { const m = P.mesh(s, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#5d6268', emissiveIntensity: .2 })); m.name = 'rangli'; }
  { const m = R.mesh(s, new THREE.MeshLambertMaterial({ map: setka, transparent: !low, alphaTest: low ? .35 : .12, forceSinglePass: true, side: THREE.DoubleSide, emissive: '#7f8a9c', emissiveIntensity: .3 })); m.name = 'panjara'; m.castShadow = false; cullables.push({ mesh: m, x: m.position.x, z: m.position.z, far: low ? 110 : 190 }); }
  const suv = cellTexture(256, 256, 5, 5, (g, w, h) => { const r = makeRng(64), at = (n, f) => { for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h; for (const ox of [0, -w, w]) for (const oy of [0, -h, h]) f(x + ox, y + oy, i); } }; g.fillStyle = '#71805f'; g.fillRect(0, 0, w, h);
    const el = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }; let a = 0; at(46, (x, y, i) => { a = 18 + (i * 37 % 40); el(x, y, a, a * .42, i % 2 ? 'rgba(78,96,58,.20)' : 'rgba(150,164,134,.20)'); }); at(150, (x, y, i) => el(x, y, 4 + (i * 13 % 9), 1.1 + (i % 3) * .4, i % 3 ? 'rgba(206,216,200,.26)' : 'rgba(58,74,44,.30)')); });
  { const m = W.mesh(s, low ? new THREE.MeshLambertMaterial({ map: suv }) : new THREE.MeshPhongMaterial({ map: suv, specular: '#8fa3ac', shininess: 70, emissive: '#ffffff', emissiveMap: suv, emissiveIntensity: .12 })); m.name = 'suv'; m.castShadow = false; }
  const oqim = cellTexture(128, 256, 2, 2.2, (g, w, h) => { const r = makeRng(65); for (let i = 0; i < 110; i++) { const x = r() * w, y = r() * h, l = 40 + r() * 150, a = .18 + r() * .5; for (const o of [0, -h]) { const q = g.createLinearGradient(0, y + o, 0, y + o + l); q.addColorStop(0, 'rgba(244,250,255,0)'); q.addColorStop(.5, `rgba(248,252,255,${Math.min(.95, a * 1.5)})`); q.addColorStop(1, 'rgba(244,250,255,0)'); g.fillStyle = q; g.fillRect(x, y + o, 1 + r() * 2.2, l); } } });
  { const m = J.mesh(s, dims(new THREE.MeshBasicMaterial({ map: oqim, transparent: true, depthWrite: false, alphaTest: .03 }))); m.name = 'oqim'; m.castShadow = m.receiveShadow = false; cullables.push({ mesh: m, x: m.position.x, z: m.position.z, far: low ? 120 : 220 }); }
  animated.push(t => { oqim.offset.y = (t * .55) % 1; suv.offset.set(Math.sin(t * .35) * .02, (t * .012) % 1); });
}

