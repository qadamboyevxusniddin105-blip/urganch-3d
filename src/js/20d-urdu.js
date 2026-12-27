/* ════════════════════════════════════════════════════════════════════
   8k. Urganch davlat universiteti: bosh bino va ko'cha tomondagi kirish darvozasi — uchta surat va xaritadagi iz bo'yicha
   Bosh bino: +X — fasadga qaraganda o'ngda (janub), +Z — ko'cha tomonda, 0 — zinapoya minorasining o'ng qirrasi.
   Darvoza: 0 — o'rtasi, +Z — ko'cha. Hammasi metrda, o'lchamlar suratlardagi kamera o'rnini topib hisoblangan
   ════════════════════════════════════════════════════════════════════ */
function buildUrdu() {
  const LM = id => CITY_CONFIG.landmarks.find(l => l.id === id), L = LM('urdu'), Q = LM('urdudarvoza'), low = quality.tex < 1, r0 = makeRng(83);
  const s = new Site(L.x, L.z, L.rot), S = new Sheet(), P0 = 11.8, F = 1.95, T0 = .9, B = 5.9, C0 = 15.9, H = 16.83, X0 = -93.5, X1 = 59.8, ZB = -16.1;      // davr (4 oyna), 1-qavat poli, sahn, 2-qavat, karniz
  const yellow = '#fad9a2', tile = '#e9e7e1', marble = '#cfd1cf', white = '#f1f1ee', blue = '#2a49ae', dark = '#39444d';
  const cell = { Y: [0, 0, P0, 10], A: [12.3, 0, 12, 10], G: [0, 10.5, P0, B], Z: [12.3, 10.5, 11.8, 2.6], C: [24.8, 0, 12, 6], P: [37.3, 0, 10, 6], S: [37.3, 6.5, 10, 4], R: [24.8, 13.5, 10, 8], B: [35.3, 13.5, 10, 7],
    T: [0, 17, 12, 8], L: [12.3, 14, 12, 1.1], O: [48, 4.2, 4, 2.4], U: [12.3, 15.6, 9, 6.4], V: [12.3, 22.4, 9, 6.6], W: [61.5, 29.5, 2, 2] };
  const map = wallAtlas(cell, yellow, into => {
    const glass = ['#6f879b', '#5b7084', '#475866', '#38454f', '#7f98ab', '#4e5f6d'], cur = ['#c3c6c4', '#aeb4b5', '#d4d3cc', '#9aa3a8'];
    // Suratdagi plastik oyna: tepasida ikki, pastida to'rt tavaqa
    const win = (r, x, y, w = 2.08, h = 1.6) => {
      r('#c4ab7d', x - .07, y - .02, w + .14, h + .08); r('#f3f4f3', x, y, w, h); r('#c9c7c0', x - .1, y - .1, w + .2, .1); const t = h * .64, one = (a, b, ww, hh) => { r(glass[r0() * 6 | 0], a, b, ww, hh); if (r0() < .5) r(cur[r0() * 4 | 0], a + (r0() < .5 ? 0 : ww * .45), b, ww * .55, hh); r('rgba(210,228,240,.16)', a, b + hh * .55, ww, hh * .45); };
      for (const [a, b] of [[0, .17], [.17, .5], [.5, .83], [.83, 1]]) one(x + w * a + .05, y + .06, w * (b - a) - .09, t - .1); for (const a of [0, .5]) one(x + w * a + .05, y + t + .03, w / 2 - .09, h - t - .09);
    };
    const clad = (r, x0, x1, y0, y1) => { r(tile, x0, y0, x1 - x0, y1 - y0); for (let y = y0, j = 0; y < y1 - .05; y += .55, j++) { for (let x = x0; x < x1 - .05; x += 1.1) if (r0() < .5) r(r0() < .5 ? 'rgba(255,255,255,.16)' : 'rgba(140,138,130,.06)', x, y, Math.min(1.1, x1 - x), Math.min(.55, y1 - y)); r('#b9b6ae', x0, y, x1 - x0, .035); } for (let x = x0 + .02; x < x1; x += 1.1) r('#c6c3bb', x, y0, .03, y1 - y0); };
    const spots = (r, cw, ch, n = 60) => { for (let i = 0; i < n; i++) r(r0() < .5 ? 'rgba(255,244,214,.10)' : 'rgba(170,130,70,.045)', r0() * cw, r0() * ch, .5 + r0() * 3, .1 + r0() * .4); };
    const upper = (r, cw, bays, clads) => {      // 2–4-qavat, tepasi oq plitka
      r(yellow, -.3, -.3, cw + .6, 10.6); spots(r, cw, 8.2); for (const [a, b] of clads) clad(r, a, b, -.3, 8.3); clad(r, -.3, cw + .3, 8.18, 10.3); r('#8f8b82', -.3, 9.3, cw + .6, .06); r('#a19d94', -.3, 8.75, cw + .6, .04);
      for (const y of [.1, 3.37, 6.58]) for (const x of bays) win(r, x - 1.04, y, 2.08, y > 6 ? 1.55 : 1.62);
    };
    into('Y', (r, cw) => upper(r, cw, [1.48, 4.43, 7.38, 10.32], [[8.6, 12.1], [-.3, .16]]));
    into('A', (r, cw) => { upper(r, cw, [3.81, 6.59, 9.5], [[7.8, 12.3]]); for (const y of [.1, 3.37, 6.58]) { r('#a99168', 1.42, y, 1, 1.66); r('#f3f4f3', 1.5, y, .86, 1.58); r(glass[2], 1.57, y + .07, .72, .92); r(glass[1], 1.57, y + 1.06, .72, .45); } });
    into('G', (r, cw) => { r(yellow, -.3, -.3, cw + .6, 6.5); spots(r, cw, B, 30); clad(r, 8.6, 12.1, F + .3, 4.7); clad(r, -.3, .16, F + .3, 4.7); r('#bfc0bc', -.3, -.3, cw + .6, F + .02); for (let x = 0; x < cw; x += 1.18) r('#a3a4a0', x, -.3, .03, F); r('#a9aaa6', -.3, 1, cw + .6, .03); r('#7a3539', -.3, F, cw + .6, .3); r(white, -.3, 4.6, cw + .6, .95); r('#a9a59b', -.3, 4.54, cw + .6, .06); r('#a9a59b', -.3, 5.28, cw + .6, .04);
      for (const x of [1.48, 4.43, 7.38, 10.32]) { win(r, x - 1.04, 2.85, 2.08, 1.62); r('#f0f0ec', x - .75, .5, 1.5, .62); r('#2c343a', x - .68, .56, 1.36, .5); r('#f0f0ec', x - .03, .5, .06, .62); } });
    into('Z', (r, cw, ch) => { r('#d9d2c2', -.3, -.3, cw + .6, ch + .6); r('#eceeec', 0, 0, cw, 2.24); for (let i = 0; i < 10; i++) { const x = i * 1.18 + .04, k = r0(), c = k < .4 ? '#2a3238' : k < .7 ? '#3d4a55' : '#6a8093'; r(c, x, .78, 1.1, 1.05); r(c, x, .06, 1.1, .66); r(['#2a3238', '#47555f'][r0() * 2 | 0], x, 1.9, 1.1, .28); if (r0() < .45) r('rgba(196,200,196,.75)', x + r0() * .5, .78, .5, 1.05); r('rgba(170,196,216,.18)', x, 1.3, 1.1, .53); } });
    into('C', (r, cw, ch) => clad(r, -.3, cw + .3, -.3, ch + .3));
    into('P', (r, cw, ch) => { r(yellow, -.3, -.3, cw + .6, ch + .6); spots(r, cw, ch, 70); });
    into('S', (r, cw, ch) => { r(marble, -.3, -.3, cw + .6, ch + .6); for (let i = 0; i < 150; i++) r(r0() < .5 ? 'rgba(255,255,255,.2)' : 'rgba(120,128,132,.13)', r0() * cw, r0() * ch, .3 + r0() * 1.4, .03 + r0() * .16); for (let x = 0; x < cw; x += 1) r('#a9adac', x, -.3, .025, ch + .6); });
    into('R', (r, cw, ch) => { r('#b8b5ad', -.3, -.3, cw + .6, ch + .6); for (let i = 0; i < 80; i++) r(r0() < .5 ? 'rgba(255,255,255,.12)' : 'rgba(80,78,72,.10)', r0() * cw, r0() * ch, .5 + r0() * 2.5, .2 + r0() * .8); for (let y = 0; y < ch; y += 1) r('rgba(90,88,82,.35)', -.3, y, cw + .6, .04); });
    into('B', (r, cw, ch) => { r('#e2e6e9', -.3, -.3, cw + .6, ch + .6); for (let y = 0; y < ch; y += 1.2) r('#c3c9ce', -.3, y, cw + .6, .025); for (let x = 0; x < cw; x += 2.5) r('#c9cfd3', x, -.3, .025, ch + .6); });
    into('T', (r, cw, ch) => { r(yellow, -.3, -.3, cw + .6, ch + .6); spots(r, cw, ch, 40); r('#bfc0bc', -.3, -.3, cw + .6, 1); r(tile, -.3, 7.2, cw + .6, 1.1); for (let i = 0; i < 4; i++) { r(tile, i * 3 - .2, 1, .55, 6.2); r('#f3f4f3', i * 3 + .75, 1.9, 1.7, 4.4); for (let j = 0; j < 4; j++) for (const a of [0, .85]) r(glass[r0() * 6 | 0], i * 3 + .81 + a, 1.96 + j * 1.09, .74, 1.02); } });
    into('L', (r, cw, ch) => { r('#f0efec', -.3, -.3, cw + .6, ch + .6); for (let x = 0; x < cw; x += 1.2) r('#c4c2bb', x, -.3, .03, ch + .6); });
    into('O', (r, cw, ch) => { r('#2c3238', -.3, -.3, cw + .6, ch + .6); for (let i = 0; i < 4; i++) { r('#56646f', i + .1, .3, .82, ch - .6); r('#7f8f9b', i + .1, ch * .55, .82, ch * .3); } });
    for (const [n, wall, line, ys] of [['U', '#8f9db0', '#7d8a9c', [1.5, 4.5]], ['V', '#e8ebee', '#cdd3d8', [1.1, 4.1]]]) into(n, (r, cw, ch) => { r(wall, -.3, -.3, cw + .6, ch + .6); if (n === 'U') r('#6d788a', -.3, -.3, cw + .6, .9); else r('#d5dade', -.3, ch - .7, cw + .6, 1); for (let i = 0; i < 3; i++) { r(n === 'U' ? '#a3afc0' : '#f6f7f8', i * 3 - .22, -.3, .44, ch + .6); for (const y of ys) win(r, i * 3 + .62, y, 1.76, 1.7); } r(line, -.3, ys[1] - .55, cw + .6, .06); });
    into('W', (r, cw, ch) => r('#ffffff', -.3, -.3, cw + .6, ch + .6));
  });
  // Gullar alohida mayda suratda: 6 metrda takrorlanadi, chap yarmi oq petuniya, o'ng yarmida oqlar orasidan qizil yo'l o'tadi
  const gul = new Sheet(), bloom = cellTexture(low ? 512 : 1024, low ? 128 : 256, 12, 2, (g, w, h) => {
    const u = w / 12, dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x * u, h - y * u, r * u, 0, 6.3); g.fill(); }; g.fillStyle = '#3f6129'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) dot(r0() * 12, r0() * 2, .05 + r0() * .07, ['#4f7434', '#5f8a3c', '#6d9846', '#365623'][r0() * 4 | 0]);
    for (let i = 0; i < 2700; i++) { const x = r0() * 12, y = r0() * 2, r = .05 + r0() * .035, red = x > 6 && Math.abs(y - 1.05 - .12 * Math.sin((x - 6) * 2.094)) < .24 && r0() < .85, c = red ? (r0() < .8 ? ['#c4273c', '#d8334a', '#a81f36'][r0() * 3 | 0] : '#5b2233') : '#fbfbfb'; dot(x + .012, y - .016, r, 'rgba(40,52,40,.35)'); dot(x, y, r, c); if (!red) dot(x, y, r * .28, '#dfe5c9'); }
  });
  const mat = () => new THREE.MeshLambertMaterial({ map, vertexColors: true, color: new THREE.Color(1.16, 1.15, 1.12), side: THREE.DoubleSide, emissive: '#5f666e', emissiveIntensity: .2 });
  const { plain, bx, flat, wl, top, box, solid, thin } = wallKit(s, S, cell), stairs = (x0, x1, z0, dir, y, n, ax = 'z') => { for (let i = 0; i < n; i++) { const y1 = y - i * .15, a = z0 + dir * i * .3, b = a + dir * .32, [p, q] = a < b ? [a, b] : [b, a]; bx(i % 2 ? '#c4beb3' : '#cdc8be', ...(ax === 'z' ? [x0, x1] : [p, q]), 0, y1 - .15, ...(ax === 'z' ? [p, q] : [x0, x1])); } };

  /* ── Bosh bino: uchta qavat sariq, har to'rtinchi oyna oq plitkada ── */
  wl('A', 0, 0, 12, 0, B, C0); wl('Y', 12, 0, X1, 0, B, C0); wl('G', 35.6, 0, X1, 0, 0, B); const off = P0 - (-7.65 - X0) % P0; wl('Y', X0, 0, -7.65, 0, B, C0, off); wl('G', X0, 0, -7.65, 0, 0, B, off);
  for (const [n, y0, y1] of [['Y', B, C0], ['G', 0, B]]) { wl(n, X1, 0, X1, ZB, y0, y1, 1.9); wl(n, X1, ZB, X0, ZB, y0, y1); wl(n, X0, ZB, X0, 0, y0, y1, 1.9); }
  box('C', X0 - .16, X1 + .16, C0, H, ZB - .16, .16); flat('#c9c6be', [X0, C0, 0], [X1, C0, 0], [X1, C0, .16], [X0, C0, .16]); bx('#f4f3ef', X0 - .2, X1 + .2, H - .07, H + .02, -.12, .22); top('R', X0, X1, ZB, .1, H - .45);
  for (const a of [-82, -61, -40, -20, 14, 33, 52]) { bx('#d8d4ca', a, a + 1.6, H - .5, H + .7, -9, -7.2); bx('#8f9698', a - .1, a + 1.7, H + .7, H + .8, -9.1, -7.1); } bx('#d8d4ca', 20, 26, H - .5, H + 1.7, -12, -7); top('R', 20, 26, -12, -7, H + 1.72);
  solid(X0, X1, ZB, 0, H); for (const [a, y] of [[-70.4, 9.6], [-46.4, 6.4], [-32, 12.6], [14.6, 9.05], [31.6, 9.02], [47.2, 9.1], [55, 12.4]]) { bx('#e4e5e1', a, a + .85, y - .62, y, .05, .38); plain('#5a6166', q => q.add(new THREE.CircleGeometry(.24, 10), mat4(a + .32, y - .31, .39))); }
  // Zinapoya minorasi: oq ramka ichida sariq devor, yonida ensiz oynalar
  { const x0 = -7.65, x1 = 0, z = 3.2, h = 18.57; box('C', x0, x1, 0, h - .9, -6, z); box('C', x0 - .28, x1 + .28, h - .9, h, -6.2, z + .28); flat('#c9c6be', [x0 - .28, h - .9, z], [x1 + .28, h - .9, z], [x1 + .28, h - .9, z + .28], [x0 - .28, h - .9, z + .28]); top('R', x0, x1, -6, z, h - .3);
    wl('P', x0 + .95, z + .03, x1 - .95, z + .03, F, 15.6); wl('P', x1 + .03, z - 1.05, x1 + .03, 0, F, 15.6); wl('P', x0 - .03, 0, x0 - .03, z - 1.05, F, 15.6); bx('#7a3539', x0 + .95, x1 - .95, F, F + .3, z, z + .06);
    for (const y of [7.15, 10.35, 13.42]) for (const [x, e] of [[x1 + .06, 1], [x0 - .06, -1]]) for (const [a, b] of [[2.02, 1.12], [1.02, .12]]) { const q = [[x, y, a], [x, y, b], [x, y + .42, b], [x, y + .42, a]]; flat('#3b4247', ...(e > 0 ? q : [q[1], q[0], q[3], q[2]])); }
    solid(x0, x1, 0, z, h); }

  /* ── Peshayvon: ustunlar, oynavand devor, ustida ko'k harflar ── */
  { const a0 = .5, a1 = 37, z = 4.07, y0 = 4.49; for (const [n, x, w] of [['L', a0, a1]]) { wl(n, x, z, w, z, y0, y0 + 1.03); wl(n, w, z, w, 0, y0, y0 + 1.03); wl(n, x, 0, x, z, y0, y0 + 1.03); }
    bx('#85827a', a0 + .06, a1 - .06, 5.5, 5.58, 0, z - .06); bx(white, a0 - .08, a1 + .08, 5.56, B, .02, z + .1); flat('#e9e8e4', [a0, y0, 0], [a1, y0, 0], [a1, y0, z], [a0, y0, z]);
    for (let i = 0; i < 6; i++) { const a = [5.4, 11.3, 17.4, 23.4, 29.4, 35.4][i]; bx('#c4bcad', a - .3, a + .3, F, 4.38, 1.42, 2.02); bx('#968e80', a - .36, a + .36, 4.38, 4.49, 1.36, 2.08); for (const q of [-.1, .14]) bx('#928a7b', a + q - .012, a + q + .012, F, 4.38, 2.02, 2.03); thin(a - .3, a + .3, 1.42, 2.02, 4.4); }
    for (let a = 3; a < 36; a += 4.4) for (const q of [1, 3.2]) plain('#fff6da', k => k.add(new THREE.CircleGeometry(.16, 10), mat4(a, y0 - .02, q, 1, 1, 1, Math.PI / 2)));
    wl('P', a0, .02, 2.7, .02, F, y0); wl('Z', 2.7, .04, 29, .04, F, y0); wl('P', 29, .02, 35.6, .02, F, y0); bx('#7a3539', 29, 35.6, F, F + .3, 0, .08); bx('#f0ead9', 29, 35.6, F + .3, F + .36, 0, .1);
    // Kirish eshigi va o'ngdagi uchta lavha
    bx('#f1f2f0', 26.7, 28.75, F, F + 2.24, 0, .14); for (const a of [26.8, 27.76]) bx('#1e252a', a, a + .9, F + .05, F + 2.12, .1, .17); for (const a of [27.62, 27.84]) bx('#c9ccca', a, a + .05, F + .9, F + 1.3, .17, .24);
    for (let i = 0; i < 3; i++) { const a = 30.8 + i * .66; bx('#23264c', a, a + .55, 3.6, 4.3, 0, .1); bx('#c9b26a', a + .2, a + .35, 4.1, 4.23, .1, .11); for (const y of i < 2 ? [3.98, 3.88, 3.72] : [3.9, 3.8]) bx('#b9bfe0', a + .08, a + .47, y, y + .04, .1, .11); }
    bx('#9ea2a2', 37.05, 37.17, 4.5, 4.62, 1.9, 4.2); bx('#9ea2a2', 37.05, 37.17, T0, 4.62, 1.8, 1.92);
    const word = (g, t, x0, x1, y, size, k) => { g.textAlign = 'center'; [...t].forEach((c, i) => { const x = lerp(x0, x1, i / (t.length - 1)) * k; g.fillText(c, x, y); if (g.lineWidth > 1) g.strokeText(c, x, y); }); }, sign = (w, h, x, y, zz, bg, list) => plaque(s, w, h, x, y, zz, 0, (g, cw, ch) => {
      const k = cw / w; if (bg) { g.fillStyle = '#f0efec'; g.fillRect(0, 0, cw, ch); g.fillStyle = '#c4c2bb'; for (let a = .1; a < w; a += 1.2) g.fillRect(a * k, 0, 2, ch); } g.font = `${ch * (bg ? .9 : .98)}px "Russo One", Rubik, sans-serif`;
      for (const [c, o] of [['#152a6c', 3], ['#1b3687', 1.5], [blue, 0]]) { g.fillStyle = g.strokeStyle = c; g.lineWidth = ch * .06; for (const [t, p, q] of list) word(g, t, p, q, ch * .55 + o, 0, k); }
    }, low ? 2048 : 4096);
    sign(36.4, .98, 18.75, 5, z + .02, true, [['URGANCH', 3.1, 9.3], ['DAVLAT', 11.7, 17.2], ['UNIVERSITETI', 19.4, 31.8]]);
    // Shimoliy qanot tomidagi harflar
    { const W = 40, h = 1.35, c = canvasOf(low ? 1024 : 2048, Math.round((low ? 1024 : 2048) * h / W)), g = c.getContext('2d'), k = c.width / W; g.textBaseline = 'middle'; g.font = `${c.height * .96}px "Russo One", Rubik, sans-serif`; g.fillStyle = blue; for (const [t, p, q] of [['URGANCH', .8, 9.4], ['DAVLAT', 12.4, 19.6], ['UNIVERSITETI', 22.6, 39.2]]) word(g, t, p, q, c.height * .54, 0, k);
      const t = pixelTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; s.mesh(new THREE.PlaneGeometry(W, h), new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: .35, side: THREE.DoubleSide }), -40.5, H + .66, .1).castShadow = false; for (let a = -60; a < -20; a += 3.6) bx('#8d9296', a, a + .07, H - .4, H + .5, -.35, -.05); } }

  /* ── Supa, ikki pog'onali zinapoya, panduslar va marmar gulzorlar ── */
  const slab = (x0, x1, y0, y1, z0, z1) => { box('S', x0, x1, y0, y1, z0, z1); top('S', x0, x1, z0, z1, y1); };
  slab(.3, 37, 0, F, 0, 3.1); slab(.8, 39.5, 0, T0, 3.1, 8.2); stairs(22.6, 28.6, 3.1, 1, F, 7); stairs(19.8, 30.9, 8.2, 1, T0, 6); stairs(5.9, 8.2, 39.5, 1, T0, 6, 'x');
  for (const [a, b] of [[20.5, 21.9], [31.5, 32.9]]) { flat('#5b6064', [a, T0 + .02, 6.4], [b, T0 + .02, 6.4], [b, F + .02, 3.1], [a, F + .02, 3.1]); for (const x of [a - .22, b]) { flat(marble, [x, T0 + .2, 6.5], [x + .22, T0 + .2, 6.5], [x + .22, F + .2, 3.1], [x, F + .2, 3.1]); for (const e of [x, x + .22]) flat('#bcc0bf', [e, T0, 6.5], [e, T0, 3.1], [e, F + .2, 3.1], [e, T0 + .2, 6.5]); flat('#c6c9c8', [x, T0, 6.5], [x + .22, T0, 6.5], [x + .22, T0 + .2, 6.5], [x, T0 + .2, 6.5]); } }
  const pot = (x0, x1, y1, z0, z1, n, [ka, kb, kc, kd] = [.22, .22, .22, .22], h = .34, y0 = T0) => {      // marmar quti: chetlari tekis hoshiya, o'rtasida notekis gul uyumi (hoshiya: chap, o'ng, orqa, old)
    box('S', x0, x1, y0, y1, z0, z1); const a = x0 + ka, b = x1 - kb, c = z0 + kc, d = z1 - kd, U = n === 'E' ? 6 : 0; for (const q of [[x0, x1, d, z1], [x0, x1, z0, c], [x0, a, c, d], [b, x1, c, d]]) top('S', ...q, y1 + .005);
    const N = Math.max(2, Math.round((b - a) / (low ? 1 : .42))), K = [[0, 0], [.1, .62], [.32, 1], [.5, .94], [.68, 1], [.9, .62], [1, 0]], g = []; for (let i = 0; i <= N; i++) { const e = i === 0 || i === N ? .3 : i === 1 || i === N - 1 ? .85 : 1, u = lerp(a, b, i / N); g.push(K.map(([q, v]) => [u + (r0() - .5) * .16 * v, y1 - .02 + h * v * e * (.72 + r0() * .56), d + (c - d) * (.5 + (q - .5) * (e < .5 ? .8 : 1))])); }
    const uv = (i, j) => [U + (i * (b - a) / N) % 6 * .98, .06 + K[j][0] * 1.86]; for (let i = 0; i < N; i++) for (let j = 0; j < 6; j++) { const p = uv(i, j), q = uv(i, j + 1), w = Math.min(.42 * (low ? 2.4 : 1), 6 - (p[0] - U)); gul.quad(g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1], p, [p[0] + w, p[1]], [p[0] + w, q[1]], q); }
    for (const [i, f] of [[0, 1], [N, -1]]) for (let j = 0; j < 3; j++) { const q = [g[i][j], g[i][6 - j], g[i][5 - j], g[i][j + 1]]; gul.quad(...(f > 0 ? [q[1], q[0], q[3], q[2]] : q), [U + .2, .1], [U + 1.8, .1], [U + 1.8, .5], [U + .2, .5]); }
    for (let x = a + .7; x < b - .5; x += n === 'E' ? .7 + r0() * .8 : 2.2 + r0() * 2.4) { const w = .24 + r0() * .22, dk = n === 'E' && r0() < .8; s.put('crown', x, y1 + h * .86, lerp(c, d, .3 + r0() * .4), w * 1.3, w, w * 1.3, dk ? '#5a2a40' : ['#5f8a3c', '#6d9846', '#54773a'][r0() * 3 | 0], { ry: x, shadow: false }); }
  };
  pot(28.8, 31.2, 1.4, 3.1, 5.2, 'F'); pot(33.2, 39.4, 1.4, 3.1, 5.9, 'F', [.22, .4, .3, .5]); pot(11.2, 20.2, 1.4, 3.1, 5.2, 'F'); pot(1, 11, 1.4, 3.1, 5.2, 'E'); slab(21.95, 22.6, T0, 1.4, 3.1, 5.2);
  pot(30.95, 40.6, T0 + .03, 8.2, 10.3, 'E', [.55, .75, .75, .3], .36, 0); pot(.8, 19.75, T0 + .03, 8.2, 10.3, 'E', [.5, .55, .75, .3], .36, 0);
  for (const q of [[28.8, 31.2, 3.1, 5.2], [33.2, 39.4, 3.1, 5.9], [1, 20.2, 3.1, 5.2], [21.95, 22.6, 3.1, 5.2]]) thin(...q, 1.5); for (const q of [[31.4, 40, 8.9, 10.1], [1.2, 19.3, 8.9, 10.1], [.5, .8, 0, 8.3]]) thin(...q, 1.3); thin(37, 37.25, 0, 3.1, F + 1); for (const z of [.4, 1.7, 3]) bx('#b7bcbd', 36.88, 36.94, F, F + 1, z - .03, z + .03); for (const y of [.5, .98]) bx('#c3c8c9', 36.88, 36.94, F + y - .03, F + y + .03, .37, 3.03); thin(39.5, 39.75, 3.1, 5.9, 1.15);
  bx('#3a4044', 21.5, 21.95, T0, T0 + .5, 7.4, 7.75);
  const step = (d, z0, n, y) => y - .15 * Math.min(n, Math.ceil((d - z0) / .3));
  platform(s, 45, (a, d) => {
    if (a < .3 || a > 41.4 || d < -.2 || d > 10.3 || a < .8 && d > 3.1) return 0; if (d <= 3.1) return a <= 37 ? F : 0;
    if (d < 6.4) { if (a > 22.6 && a < 28.6 && d < 5.2) return step(d, 3.1, 7, F); if (a > 20.4 && a < 22 || a > 31.4 && a < 33) return lerp(F, T0, (d - 3.1) / 3.3); }
    if (d <= 8.2) return a <= 39.5 ? T0 : d > 5.9 ? Math.max(0, step(a, 39.5, 6, T0)) : 0; return a > 19.8 && a < 30.9 ? Math.max(0, step(d, 8.2, 6, T0)) : a < 40.6 ? T0 : 0;
  });
  for (const [x0, x1, z0, z1] of [[.3, 37, 0, 3.1], [.8, 39.5, 3.1, 8.2], [.8, 40.6, 8.2, 10.2], [39.5, 41.2, 5.9, 8.2]]) addCollider(...s.world((x0 + x1) / 2, (z0 + z1) / 2), (x1 - x0) * M, (z1 - z0) * M, s.rot, -.1, 2.3 * M, 'zina');

  /* ── Orqadagi majlislar zali: xaritadagi izi bo'yicha ── */
  for (const [x0, x1, z0, z1, h] of [[-12.4, -2.7, -23.4, ZB, 7], [-18.5, .6, -72, -23.4, 10]]) { box('T', x0, x1, 0, Math.min(8, h), z0, z1); if (h > 8) box('C', x0 - .15, x1 + .15, 8, h, z0 - .15, z1 + .15); top('R', x0, x1, z0, z1, h - .2); solid(x0, x1, z0, z1, h); }
  S.mesh(s, mat()); gul.mesh(s, new THREE.MeshLambertMaterial({ map: bloom, emissive: '#7c8074', emissiveIntensity: .3 })).castShadow = false;

  /* ── Darvoza ortidagi korpus (suratda turniketlar ortida): pasti ko'kish, tepasi oq. Devor va tomi 08-binolar da ── */
  { const ring = MAP.polys.map(p => unpack(p, 2)).find(p => Math.hypot(p[0][0] + 648.4, p[0][1] + 428.2) < .2), f = new Sheet(), kf = wallKit(s, f, cell), c = Math.cos(s.rot), n = Math.sin(s.rot);
    if (ring) { const q = ring.map(([x, z]) => { const p = (x - L.x) / M, r = (z - L.z) / M; return [p * c - r * n, p * n + r * c]; }); if (signedArea(ring) < 0) q.reverse();
      q.forEach((a, i) => { const b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = .07, ox = -(b[1] - a[1]) / l * e, oz = (b[0] - a[0]) / l * e, o = l > 6 ? 0 : 1.6; for (const [m, y0, y1] of [['U', 0, 6.4], ['V', 6.4, 12.5]]) kf.wl(m, b[0] - ox, b[1] - oz, a[0] - ox, a[1] - oz, y0, y1, o); }); f.mesh(s, mat()).castShadow = false; } }

  /* ── Sahn: chiroqlar, archalar, binoga suyangan butalar ── */
  const lamp = (st, x, z) => { st.put('cyl', x, 0, z, .12, 3.7, .12, '#2c3236', { shadow: false }).put('ball', x, 3.86, z, .46, .46, .46, '#f7f7f1', { mat: 'glow', shadow: false }); addCollider(...st.world(x, z), .3 * M, .3 * M, st.rot, -.1, 3.8 * M, 'thin'); };
  const bush = (st, prim, x, z, w, h, c) => { const p = st.world(x, z); if (onAsphalt(...p, w * .5 * M)) return; if (prim === 'archa') st.put('archa', x, 0, z, w, h, w, c, { ry: x * 3 }); else { if (h > 2.4) st.put('trunk', x, 0, z, .3, h * .5, .3, '#6d5b45'); st.put('crown', x, h > 2.4 ? h * .62 : h * .46, z, w, h > 2.4 ? h * .76 : h, w, c, { ry: x * 2 + z }); } if (h > 1) addCollider(...p, .5 * M, .5 * M, 0, -.1, Math.min(h, 2.4) * M, 'thin'); };
  for (const x of [-86, -70, -54, -38, -22]) lamp(s, x, 8.2); for (const q of [[2, 18.6], [18, 18.6], [44, 18.6], [58, 18.6], [50, 9]]) lamp(s, ...q);
  const green = ['#5d8038', '#6b8c3e', '#4f7434', '#567c3c'];
  for (let x = -90, i = 0; x < -10; x += 4.1, i++) if (Math.abs(x + 50) > 2.6) bush(s, i % 3 ? 'crown' : 'archa', x, 3.4, i % 3 ? 1.5 : 1.2, i % 3 ? 1.2 : 3.4, green[i % 4]);
  for (let x = 43, i = 0; x < 59; x += 3.2, i++) bush(s, i % 2 ? 'crown' : 'archa', x, 3.2, i % 2 ? 1.4 : 1.1, i % 2 ? 1.1 : 3, green[i % 4]);
  for (const [x0, x1, z0, z1] of [[-108, -8, 23, 36], [2, 27, 24, 33], [37, 59, 24, 32]]) for (let x = x0, i = 0; x <= x1; x += 8.3, i++) { bush(s, i % 2 ? 'archa' : 'crown', x, z0, i % 2 ? 1.6 : 3, i % 2 ? 5 : 4.6, green[i % 4]); bush(s, 'crown', x + 3.6, z1, 3.4, 5.4, green[(i + 2) % 4]); }

  /* ── Kirish darvozasi: 22×7 m, turniketlar, tepasida to'q yashil yozuv ── */
  { const g = new Site(Q.x, Q.z, Q.rot), G = new Sheet(), k = wallKit(g, G, cell), W = 6.2, E = 11, zf = 3.1, zb = -3.2, HB = 4.6, HT = 7, panel = '#e6eaec', grey = '#4b545c', steel = '#a8adb2';
    for (const q of [-1, 1]) { const [a, b] = q < 0 ? [-E, -W] : [W, E]; k.box('B', a, b, 0, HB + .3, zb, zf); k.solid(a, b, zb, zf, HT); const c = q * 8.7; k.bx(grey, c - .3, c + .3, 0, HB + .25, zf - .1, zf + .03);
      if (q < 0) { k.wl('O', -W + .03, 1.1, -W + .03, -2, .85, 2.2); k.bx('#c3c9cd', -W, -W + .16, .76, .85, -2.05, 1.15); } }
    // Peshtoq (qorovulxona oynasi — chap ichki devorda)
    k.box('B', -E - .12, E + .12, HB + .25, HT, zb - .12, zf + .14, .2); k.top('R', -E, E, zb, zf, HT - .25); k.flat('#6d757c', [-W, HB - .02, zb], [W, HB - .02, zb], [W, HB - .02, zf], [-W, HB - .02, zf]); k.flat('#c3c9cd', [-E - .12, HB + .25, zf], [E + .12, HB + .25, zf], [E + .12, HB + .25, zf + .14], [-E - .12, HB + .25, zf + .14]);
    for (let i = 0; i < 3; i++) for (const z of [zf + .02, zb - .06]) k.bx(i % 2 ? '#c4cace' : '#eef1f2', -W, W, HB - .06 + i * .1, HB + i * .1, z - .02, z + .05);
    for (const x of [-3.4, 0, 3.4]) for (const z of [-1.8, 1.4]) k.plain('#fff6da', q => q.add(new THREE.CircleGeometry(.14, 10), mat4(x, HB - .04, z, 1, 1, 1, Math.PI / 2)));
    k.bx('#dfe4e7', -W, W, 2.9, 2.98, 2.42, 2.5); for (let i = 1; i < 6; i++) { const x = -W + i * 2 * W / 6; k.bx('#e8ecee', x - .03, x + .03, 2.98, HB, 2.43, 2.49); }
    // Turniketlar: biri keng, o'yinchi ham shundan o'tadi
    const z1 = 1.15, z0 = .2; for (let i = 0; i < 14; i++) { const x = -5.75 + i * .83; if (x > 6 || i === 5) continue; k.bx(steel, x - .08, x + .08, 0, .93, z0, z1); k.bx('#f3f4f4', x - .1, x + .1, .93, .98, z0 - .03, z1 + .03); k.bx('#5c646b', x - .06, x + .06, .1, .86, z1, z1 + .02); k.bx('#8fd06a', x - .03, x + .03, .84, .88, z1 + .02, z1 + .03); k.thin(x - .1, x + .1, z0, z1, 1); if (i !== 4) k.flat('#c9d4ea', [x + .08, .25, .66], [x + .72, .25, .66], [x + .72, .85, .66], [x + .08, .85, .66]); if (i !== 4) k.thin(x, x + .8, .56, .76, 1); }
    // Terminal, axborot taxtasi
    k.bx('#aeb6bb', -7.5, -7.1, 0, 1.9, zf + .05, zf + .35); k.bx('#7c2f33', -7.46, -7.14, 1.62, 1.86, zf + .35, zf + .37); k.bx('#3a4249', 7.4, 8.1, .9, 2, -5.6, -5.5); k.bx('#5f8f86', 7.46, 8.04, .98, 1.94, -5.5, -5.48); for (const x of [7.45, 8.05]) k.bx('#8f979c', x - .03, x + .03, 0, .9, -5.58, -5.52);
    G.mesh(g, mat());
    plaque(g, 21.6, 1.66, 0, 6.08, zf + .165, 0, (c, w, h) => {
      const u = w / 21.6, X = a => (a + 10.8) * u, Y = y => h - (y - 5.25) * u, ink = '#1f6354'; c.fillStyle = panel; c.fillRect(0, 0, w, h); c.fillStyle = '#d3d8dc'; c.fillRect(0, Y(5.47), w, h); c.fillStyle = '#8f979e'; c.fillRect(0, Y(5.49), w, .035 * u);
      const layers = [['rgba(60,72,80,.3)', 6], ['#12443a', 3], ['#174f43', 1.5], [ink, 0]], font = cap => `800 ${cap / .71 * u}px "Roboto Slab", Rockwell, "Noto Serif", Georgia, serif`;      // harflar qalin: pastki-chap yon tomoni to'qroq
      const put = (t, x0, x1, y, cap, part = t) => { c.font = font(cap); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const q = (x1 - x0) * u / c.measureText(part).width; for (const [col, o] of layers) { c.save(); c.translate(X(x0) - o * w / 4096, Y(y) + o * w / 4096); c.scale(q, 1); c.fillStyle = col; c.fillText(t, 0, 0); c.restore(); } };
      for (const q of [['ABU', -3.87, -2.76], ['RAYHON', -2.44, -.31], ['BERUNIY', 0, 2.3], ['NOMIDAGI', 2.66, 5.19]]) put(...q, 6.57, .3); for (const q of [['URGANÇ', -7.25, -3.46], ['DAVLAT', -2.3, 1.41]]) put(...q, 5.83, .62); put('UNIVERSITETI', 1.86, 7.69, 5.83, .62, 'UNIVERSITE');
      // Belgi: ochiq kitob
      for (const [col, o] of layers.slice(1)) { c.fillStyle = col; const k = o * w / 4096, p = (...q) => { c.beginPath(); q.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](X(a) - k, Y(b) + k)); c.closePath(); c.fill(); }; p([-9.4, 5.72], [-8.05, 5.86], [-8.05, 5.98], [-9.4, 5.84]); p([-9.4, 5.92], [-9, 5.97], [-9, 6.42], [-9.4, 6.32]); p([-8.92, 5.98], [-8.52, 6.04], [-8.52, 6.64], [-8.92, 6.5]); p([-8.44, 6.05], [-8.05, 6.1], [-8.05, 6.89], [-8.44, 6.72]); }
    }, low ? 2048 : 4096);
    for (const q of [[-9.2, -7.4], [9.2, -7.4], [-13.4, 1], [13.4, 1]]) lamp(g, ...q); for (const [x, z] of [[-10.6, -6], [10.6, -6], [-12.4, -3], [12.4, -3]]) bush(g, 'archa', x, z, 1.7, 5.2, '#4a6b36');
    // Ikki yonidagi panjara devor
    const f = new Sheet(), kf = wallKit(g, f, cell); for (const q of [-1, 1]) for (let i = 0; i < 9; i++) { const a = q * (E + i * 3), b = a + q * 3, [x0, x1] = a < b ? [a, b] : [b, a]; if (onAsphalt(...g.world(b, 0), .6 * M)) break; kf.bx('#d9dcdb', b - .16, b + .16, 0, 2, -.16, .16); kf.box('S', x0, x1, 0, .45, -.1, .1); kf.bx('#dfe3e4', x0, x1, .4, .5, -.12, .12); for (const y of [.75, 1.72]) kf.bx('#41525a', x0, x1, y, y + .05, -.03, .03); for (let j = 1; j < (low ? 7 : 13); j++) { const x = lerp(x0, x1, j / (low ? 7 : 13)); kf.bx('#41525a', x - .016, x + .016, .5, 1.86, -.016, .016); } kf.thin(x0, x1, -.12, .12, 2); }
    f.mesh(g, mat()); }
}
