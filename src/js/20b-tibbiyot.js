/* ════════════════════════════════════════════════════════════════════
   8i. Urganch davlat tibbiyot instituti — bitta surat va xaritadagi iz bo'yicha
   +X — binoga qaraganda o'ngda (sharq), +Z — G'afur G'ulom ko'chasi tomonda, 0 — ikki pavilyonning old chizig'i; hammasi metrda.
   Balandliklar suratdan hisoblangan: kamera o'rni xaritadagi izga moslab topilgan
   ════════════════════════════════════════════════════════════════════ */
function buildTibbiyot() {
  const L = CITY_CONFIG.landmarks.find(l => l.id === 'tibbiyot'), s = new Site(L.x, L.z, L.rot), S = new Sheet(), low = quality.tex < 1;
  const B0 = 12.3, FL = 3.54, SP = 1.7, B1 = B0 + 6 * FL, H = 36.4, zf = -17, zs = zf + .6, zb = -43, ze = -37.5;       // baland bino: qavatlar, old va orqa chizig'i
  const white = '#f3f4f3', cream = '#e3dac5', ink = '#2b3238', grey = '#a9a69f', base = '#8d7f72';
  const cell = { V: [0, 0, 27.2, 5.55], Q: [0, 6, 16, SP], Z: [0, 8.2, 27.2, 3 * FL], D: [0, 19.2, 16, 10], O: [16.4, 19.2, 10.8, 6.7], T: [27.6, 0, 11, 7 * FL], G: [27.6, 25.2, 8, 4], R: [39, 11.3, 12, 8], C: [39, 0, 12, 3.3], E: [39, 3.8, 12, 7.1],
    N: [39, 19.8, 11.6, 5.6], X: [52, 0, 1.8, 8.8], P: [54.2, 0, 5, 9], B: [52, 9.5, 8, 3.2], K: [51.4, 13.2, 12, 9.5], Y: [51.4, 23.3, 6, 8.4], W: [61, 29.5, 2, 2] };
  const map = wallAtlas(cell, '#eceded', into => {
    const r0 = makeRng(57), dark = ['#1f262c', '#28313a', '#232b33', '#2f3b46', '#1b2126'], cur = ['#a7a9a6', '#8f928f', '#bdbdb7', '#7b8082'];
    // Deraza tasmasi: har oraliqda qora oyna, yonida oq parda, oq ustuncha
    const strip = (r, x, y, h, tint) => {
      r('#6b7278', x - .02, y, 3.44, h); const blue = tint ?? r0() < .12;
      for (const [a, w, c] of [[.12, 1.1, 0], [1.26, .95, 0], [2.25, 1.08, 1]]) { const k = c ? cur[r0() * 4 | 0] : blue ? ['#22304f', '#1c2946', '#283a60'][r0() * 3 | 0] : dark[r0() * 5 | 0]; r(k, x + a, y + .06, w, h - .16); if (!c && r0() < .4) r(cur[r0() * 4 | 0], x + a, y + .06, w * (.25 + r0() * .35), h - .16); }
      r('rgba(10,14,18,.45)', x, y + h * .74, 3.4, h * .26); r('#d6d9da', x - .06, y, .12, h); for (const a of [1.2, 2.2]) r('#c3c8ca', x + a, y, .06, h); r('#eef0f0', x, y, 3.4, .07);
    };
    const ribs = (r, cw, y, h) => { r('#f0f1f1', -.3, y, cw + .6, h); for (let x = 0; x < cw; x += .25) { r('#d3d6d8', x, y, .07, h); r('#ffffff', x + .1, y, .05, h); } r('#fbfbfb', -.3, y + h - .16, cw + .6, .16); r('#c9cccd', -.3, y, cw + .6, .06); };
    into('V', (r, cw) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) strip(r, i * 3.4, j * 1.85, 1.86, j === 2 ? r0() < .6 : false); });
    into('Q', (r, cw, ch) => ribs(r, cw, -.2, ch + .4));
    into('Z', (r, cw) => { for (let j = 0; j < 3; j++) { ribs(r, cw, j * FL, SP); for (let i = 0; i < 8; i++) strip(r, i * 3.4, j * FL + SP, FL - SP); } });
    into('D', (r, cw, ch) => { r('#f1f2f1', -.3, -.3, cw + .6, ch + .6); for (let x = 0; x < cw; x += .5) r('#e4e6e6', x, -.3, .04, ch + .6); });
    into('O', (r, cw, ch) => { r('#edeeed', -.3, -.3, cw + .6, ch + .6); r('#b7bbbd', -.3, 4.1, cw + .6, ch); for (let i = 0; i < 2; i++) { const x = i * 5.4 + .5; r('#dfe2e2', x - .1, 2.35, 4.6, 1.9); r('#30393f', x, 2.45, 4.4, 1.7); for (let k = 0; k < 11; k++) { r(cur[r0() * 4 | 0], x + .06 + k * .4, 2.5, .2, 1.6); } for (const a of [1.45, 2.95]) r('#e7e9e9', x + a, 2.45, .08, 1.7); } });
    into('T', (r, cw) => { for (let j = 0; j < 7; j++) { const y = j * FL; r('#535a60', -.3, y, cw + .6, FL + .02); for (let i = 0; i < 11; i++) { r(r0() < .16 ? '#243250' : dark[r0() * 5 | 0], i + .06, y + 1, .9, FL - 1.3); if (r0() < .5) r(cur[r0() * 4 | 0], i + .5, y + 1, .42, FL - 1.3); } r('#e9e7e1', -.3, y, cw + .6, .34); r('#c9c7c0', -.3, y + .34, cw + .6, .5); r('#9b9d9d', -.3, y + .84, cw + .6, .1); } });
    into('G', (r, cw, ch) => { r('#5f6c7a', -.3, -.3, cw + .6, ch + .6); for (let x = 0; x < cw; x += .5) { r('#4f5b68', x, -.3, .07, ch + .6); r('#75828f', x + .07, -.3, .05, ch + .6); } });
    into('R', (r, cw, ch) => { r('#e6e1d6', -.3, -.3, cw + .6, ch + .6); for (let i = 0; i < 90; i++) r(['rgba(255,252,244,.4)', 'rgba(178,168,150,.22)', 'rgba(150,142,128,.14)'][r0() * 3 | 0], r0() * cw, r0() * ch, .4 + r0() * 2.4, .1 + r0() * .5); for (let y = 0; y < ch; y += 1) r('rgba(160,152,138,.35)', -.3, y, cw + .6, .03); });
    into('C', (r, cw, ch) => { r(cream, -.3, -.3, cw + .6, ch + .6); for (let x = 0, i = 0; x < cw - .1; x += 1, i++) { r(['#e6ddc9', '#e0d6c0', '#e5dcc6'][i % 3], x, -.3, 1, ch + .6); r('#c6bca5', x, -.3, .045, ch + .6); } r('#cfc5ae', -.3, -.3, cw + .6, .42); });
    into('E', (r, cw, ch) => { r('#e8dfcb', -.3, -.3, cw + .6, ch + .6); for (let y = 0; y < ch - .1; y += FL) r('#c4baa4', -.3, y, cw + .6, .05); for (let x = 0; x < cw; x += 2) r('#d5cbb5', x, -.3, .035, ch + .6); });
    into('N', (r, cw, ch) => { r('#f0f1f0', -.3, -.3, cw + .6, ch + .6); r(base, -.3, -.3, cw + .6, .75); for (const [x, w] of [[.6, 2.6], [4.4, 4.6], [10, .6]]) { r('#d9dcdc', x - .12, 1.6, w + .24, 2.8); r('#2a3238', x, 1.7, w, 2.6); for (let k = 0; k * .55 < w - .3; k++) r(cur[r0() * 4 | 0], x + .1 + k * .55, 1.78, .24, 2.44); r('#e7e9e9', x, 3.5, w, .07); } });
    into('X', (r, cw, ch) => { r('#dfe2e2', -.3, -.3, cw + .6, ch + .6); r('#1c242b', .05, .05, cw - .1, ch - .1); const Y = [.1, 1.42, 3.45, 4.15, 5.8, ch - .1]; for (let i = 0; i < 5; i++) { r(['#1a2128', '#1d252d', '#232d36', '#1b232a', '#26323c'][i], .1, Y[i], cw - .2, Y[i + 1] - Y[i]); r('rgba(120,140,156,.22)', .1, Y[i] + (Y[i + 1] - Y[i]) * .62, cw - .2, (Y[i + 1] - Y[i]) * .3); if (i) r('#dfe3e4', 0, Y[i] - .05, cw, .1); } });
    into('P', (r, cw, ch) => { r('#e9e1d3', -.3, -.3, cw + .6, ch + .6); for (let i = 0; i < 260; i++) r(r0() > .5 ? 'rgba(255,250,240,.28)' : 'rgba(190,178,158,.20)', r0() * cw, r0() * ch, .1 + r0() * .5, .05 + r0() * .12); });
    into('B', (r, cw, ch) => { r('#d9cbb3', -.3, -.3, cw + .6, ch + .6); for (let y = 0; y < ch; y += .4) { r('#b8a88e', -.3, y, cw + .6, .07); for (let x = (y / .4 | 0) % 2 * .6; x < cw; x += 1.2) r('#c4b59c', x, y, .05, .4); } });
    into('K', (r, cw, ch) => { r('#e8e1d2', -.3, -.3, cw + .6, ch + .6); r(base, -.3, -.3, cw + .6, .9); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const x = i * 3 + .7, y = 1.7 + j * 4; r('#f3f1ea', x - .14, y - .14, 1.88, 2.08); r(dark[r0() * 5 | 0], x, y, 1.6, 1.8); r(cur[r0() * 4 | 0], x + .85, y + .06, .6, 1.68); r('#eceeee', x + .76, y, .08, 1.8); r('#eceeee', x, y + 1.24, 1.6, .07); } r('#d3c9b4', -.3, 8.6, cw + .6, 1.3); });
    into('Y', (r, cw, ch) => { r('#1d252b', -.3, -.3, cw + .6, ch + .6); for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) r(['#25313a', '#1f2a33', '#2d3b46'][r0() * 3 | 0], i * 1.5 + .06, j * 1.4 + .06, 1.38, 1.28); for (let i = 0; i <= 4; i++) r('#dfe3e4', i * 1.5 - .04, -.3, .08, ch + .6); for (let j = 0; j <= 6; j++) r('#dfe3e4', -.3, j * 1.4 - .04, cw + .6, .08); });
    into('W', (r, cw, ch) => r('#ffffff', -.3, -.3, cw + .6, ch + .6));
  });
  const { plain, bx, flat, pan, wl, top, box, solid, thin, rail } = wallKit(s, S, cell);
  const block = (n, x0, x1, z0, z1, y1, roof = 'R', y0 = 0) => { box(n, x0, x1, y0, y1, z0, z1); top(roof, x0, x1, z0, z1, y1 - .35); };

  /* ── Baland bino: ikki qanotda olti qavat deraza tasmasi, orasida qovurg'ali minora ── */
  for (const [x0, x1, e0, e1, k] of [[-22.1, -9.1, -24.1, -9.1, 0], [10.3, 78.4, 10.3, 81.9, 3]]) {
    for (let f = 0; f < 6; f++) {
      const y = B0 + f * FL; wl('V', x0, zf, x1, zf, y + SP, y + FL + .02, f * 6.8 + k * 3.4, (f * 2 + k) % 3 * 1.85); wl('Q', x0, zs, x1, zs, y, y + SP);
      flat(white, [x0, y + SP, zs], [x1, y + SP, zs], [x1, y + SP, zf], [x0, y + SP, zf]); flat('#aeb3b6', [x0, y, zf], [x1, y, zf], [x1, y, zs], [x0, y, zs]); for (const x of [x0, x1]) flat('#dfe2e3', [x, y, zs], [x, y, zf], [x, y + SP, zf], [x, y + SP, zs]);
    }
    wl('C', e0, zs + .25, e1, zs + .25, B1, H); flat('#c9bfa9', [e0, B1, zf], [e1, B1, zf], [e1, B1, zs + .25], [e0, B1, zs + .25]); for (const x of [e0, e1]) wl('C', x, x === e0 ? zf : zs + .25, x, x === e0 ? zs + .25 : zf, B1, H);
  }
  // Chetki ramkalar, yon devorlar va orqa tomon
  wl('E', -24.1, zs + .25, -22.1, zs + .25, B0 - .4, B1); wl('E', 79.8, zs + .25, 81.9, zs + .25, B0 - .4, B1); flat('#c3bba9', [-22.1, B0 - .4, zs + .25], [-22.1, B0 - .4, zf], [-22.1, B1, zf], [-22.1, B1, zs + .25]); flat('#b9b3a4', [79.8, B0 - .4, zf], [79.8, B0 - .4, zs + .25], [79.8, B1, zs + .25], [79.8, B1, zf]); flat('#9aa0a6', [78.4, B0, zf], [79.8, B0, zf], [79.8, B1, zf], [78.4, B1, zf]);
  for (const [n, y0, y1] of [['E', B0 - .4, B1], ['C', B1, H]]) { wl(n, -24.1, zb, -24.1, zs + .25, y0, y1); wl(n, 81.9, zs + .25, 81.9, ze, y0, y1); wl(n, 55.7, ze, 55.7, zb, y0, y1); }
  wl('Z', 81.9, ze, 55.7, ze, B0, B1); wl('Z', 55.7, zb, -24.1, zb, B0, B1); wl('C', 81.9, ze, 55.7, ze, B1, H); wl('C', 55.7, zb, -24.1, zb, B1, H);
  for (const [x0, x1, z0, z1] of [[-24.1, 55.7, zb, zs], [55.7, 81.9, ze, zs]]) top('G', x0, x1, z0, z1, H - .5);
  for (const [x, z] of [[29, -22], [37.5, -30], [55, -22.4], [50, -34], [78, -21], [22.4, -33]]) { bx('#a4afb8', x, x + 1.7, H - .5, H + .25, z, z + 1.2); flat(ink, [x + .2, H - .3, z + 1.22], [x + 1.5, H - .3, z + 1.22], [x + 1.5, H + .1, z + 1.22], [x + .2, H + .1, z + 1.22]); }
  // Tomdagi oq qutilar: minora orqasida keng, sharqda tor
  for (const [x0, x1, z0, z1, y, h] of [[-16.4, 18.7, -36.5, -19, 41.8, 2], [65.5, 73.5, -37, -18, 41.2, 1.6]]) { box('D', x0, x1, H - .5, y - h, z0, z1); box('C', x0 - .2, x1 + .2, y - h, y, z0 - .2, z1 + .2); top('R', x0, x1, z0, z1, y - .3); }
  bx('#9aa1a6', 70.2, 70.45, 41, 48.5, -25, -24.75); bx('#c8ccce', 70.28, 70.37, 48.5, 53, -24.92, -24.83);

  // Minora: ikki oq ustun orasida va yonlarida tik qovurg'alar, ortida oyna
  const Tz = -15.2, Tg = -16.7; for (const [x0, x1] of [[-6.15, -5.2], [7.1, 8.1]]) box('D', x0, x1, 0, 41.2, -19, Tz);
  wl('T', -5.2, Tg, 7.1, Tg, 10.7, 40.6, 0, 1.6); bx('#efe9dc', -6.2, 8.15, 40.5, 41.3, -19, Tz + .05); flat('#d9d3c6', [-5.2, 39.2, Tz - .1], [7.1, 39.2, Tz - .1], [7.1, 40.5, Tz - 1.3], [-5.2, 40.5, Tz - 1.3]);
  const fin = (x, z, y0, y1, d = .55) => bx('#f2ece0', x - .1, x + .1, y0, y1, z - d, z); for (let i = 0; i < 20; i++) fin(-4.98 + i * .628, Tz - .2, 10.7, 40.5, .5);
  for (const [x0, x1, n] of [[-9.1, -6.15, 5], [8.1, 10.3, 4]]) { wl('T', x0, zf - .4, x1, zf - .4, 10.7, 35, 0, 1.6); bx(white, x0, x1, 35, H, -19, zf + .1); for (let i = 0; i < n; i++) fin(lerp(x0 + .35, x1 - .35, i / (n - 1)), zf + .15, 10.7, 35, .4); }

  // Sharqiy qanot osti: ikkinchi qavat orqaroqda, birinchi qavat ustunlarda, chetidan hovliga o'tiladi
  flat('#a7abad', [46.2, B0, -17.9], [81.9, B0, -17.9], [81.9, B0, zs], [46.2, B0, zs]); wl('O', 46.2, -17.9, 80.4, -17.9, 5.6, B0); wl('O', 80.4, -17.9, 80.4, ze, 5.6, B0); wl('O', 80.4, ze, 55.7, ze, 5.6, B0);
  flat('#9a9ea0', [46.2, 5.6, ze], [80.4, 5.6, ze], [80.4, 5.6, -17.9], [46.2, 5.6, -17.9]); bx('#e9ebeb', 46.2, 80.6, 5.2, 5.9, -18.05, -17.7);
  wl('N', 46.2, -20.6, 74.3, -20.6, 0, 5.6); wl('N', 74.3, -20.6, 74.3, ze, 0, 5.6, 6); wl('K', 74.3, ze, 55.7, ze, 0, 5.6); for (const z of [-18.6, -27.5, -36.6]) { bx(white, 79.2, 80.1, 0, 5.6, z - .45, z + .45); thin(79.2, 80.1, z - .45, z + .45, 5.6); }
  solid(-24.1, 55.7, zb, zf + .3, H); solid(55.7, 74.3, ze, -20.6, H); solid(74.3, 81.9, ze, zf + .3, H, 5.6); solid(55.7, 74.3, -20.6, zf + .3, H, 5.6); solid(-6.2, 8.15, -17, Tz, 41); solid(-16.4, 18.7, -36.5, -19, 41.8, H - 1); solid(65.5, 73.5, -37, -18, 41.2, H - 1);

  /* ── Ikki pavilyon: tik qora oynalar, oq qirralar, ustida yozuvli karniz ── */
  const T0 = 9.7, T1 = 12.1, hall = (x0, x1, z) => {
    const W = x1 - x0, step = (W - 1.8) / 4; wl('P', x0, z - .3, x1, z - .3, .5, T0); bx(base, x0 - .05, x1 + .05, 0, .55, z - 1, z + .72);
    for (let i = 0; i < 5; i++) { const c = x0 + .9 + i * step, w = i % 4 ? 1.1 : 1.6; wl('X', c - w / 2, z - .24, c + w / 2, z - .24, .9, T0, 0, 0); for (const q of [-1, 1]) if (c + q * 1.3 > x0 && c + q * 1.3 < x1) bx(white, c + q * (w / 2 + .37) - .37, c + q * (w / 2 + .37) + .37, .5, T0, z - .5, z + .6); }
  };
  hall(-22.7, -6.4, 0); hall(8.8, 25.9, 0);
  box('C', -23, -6.1, T0, T1, zf, .75); top('R', -23, -6.1, zf, .75, T1 - .12); box('C', 8.5, 25.9, T0, T1, zf, .75); top('R', 8.5, 25.9, zf, .75, T1 - .12);
  // O'ng pavilyonning yopiq qismi sal oldinda: xizmat eshigi va konditsionerlar
  wl('P', 25.9, .9, 46.2, .9, .4, T0 + .3); bx(base, 25.8, 46.3, 0, .5, 0, 1.45); flat(white, [25.9, .5, -.3], [25.9, .5, .9], [25.9, T0, .9], [25.9, T0, -.3]); box('C', 25.9, 46.6, T0 + .2, T1 + .25, zf, 1.5); top('R', 25.9, 46.6, zf, 1.5, T1 + .13); bx('#c9c4b8', 25.6, 26.1, T1 - .2, T1 + .35, zf, .6);
  for (const [x0, x1] of [[31.05, 32.7], [37.6, 39.5], [44.2, 46.25]]) bx(white, x0, x1, .45, T0 + .2, .5, 1.4);
  bx(white, 33.2, 34, 0, 3.05, .8, 1.9); bx(white, 36.3, 37.1, 0, 3.05, .8, 1.9); bx(white, 33, 37.3, 2.85, 3.4, .8, 2.1); bx('#5b5f63', 34, 36.3, 0, 2.85, .8, 1.05); bx('#3d4145', 35.11, 35.19, 0, 2.85, 1, 1.08); bx('#cfc8bb', 33, 37.3, 0, .14, 1, 3.2);
  for (const [x, n] of [[31.6, 2], [37.7, 2]]) for (let i = 0; i < n; i++) { const y = .2 + i * 1.05; bx('#e6e6e0', x, x + 1.1, y, y + .95, 1.45, 1.95); plain('#4d5357', q => q.add(new THREE.CircleGeometry(.33, 12), mat4(x + .42, y + .48, 1.97))); plain('#b9bcba', q => q.add(new THREE.CircleGeometry(.1, 8), mat4(x + .42, y + .48, 1.98))); }
  // Yon devorlar: ko'chaga chiqqan tomoni va peshtoq ichi
  wl('D', 46.2, .9, 46.2, zf, 0, T0 + .3); wl('P', -22.7, zf, -22.7, 0, 0, T0); for (const [x, e] of [[-6.4, 1], [8.8, -1]]) { wl('P', x, e > 0 ? 0 : zf, x, e > 0 ? zf : 0, 0, T0); for (let i = 0; i < 5; i++) { const z = -1.1 - i * 3.5; bx(white, ...(e > 0 ? [x, x + .45] : [x - .45, x]), .5, T0, z - .4, z + .4); } bx(base, ...(e > 0 ? [x, x + .5] : [x - .5, x]), 0, .55, zf, .7); }
  solid(-23, -6.1, zf, .6, T1); solid(8.5, 25.9, zf, .6, T1); solid(25.9, 46.4, zf, 1.4, T1 + .2); solid(33, 37.3, 1.4, 1.9, 3.4);
  for (const [x, lines, w] of [[-14.55, ['TOSHKENT TIBBIYOT AKADEMIYASI', 'URGANCH FILIALI'], 12], [17.2, ['URGENCH BRANCH OF TASHKENT', 'MEDICAL ACADEMY'], 11.6]]) plaque(s, w, 2.16, x, (T0 + T1) / 2, .79, 0, (g, W, h) => {
    g.fillStyle = '#e4dbc7'; g.fillRect(0, 0, W, h); for (let i = 1; i < w; i++) { g.fillStyle = '#cbc1ab'; g.fillRect(i * W / w, 0, 3, h); }
    lines.forEach((t, i) => { const size = h * .36, k = i ? .52 : .97; g.font = `${size}px "Russo One", Rubik, sans-serif`; const q = Math.min(1.16, W * k / g.measureText(t).width), x0 = (W - g.measureText(t).width * q) / 2, y = h * (.29 + i * .43); write(g, t, x0 + 3, y + 3, size, 'rgba(60,54,40,.35)', q); write(g, t, x0, y, size, '#1d2168', q); });
  });

  /* ── Kirish: ravoqsimon shaffof soyabon, to'rli ferma va oq ustunlar ── */
  {
    const cx = 1.45, half = 5.8, spring = 10.7, rise = 2.75, R = (half * half + rise * rise) / (2 * rise), A = Math.asin(half / R), cy = spring + rise - R, n = low ? 12 : 18, z0 = -15.1, z1 = 7.2, P = (t, r, z) => [cx + r * Math.sin(t), cy + r * Math.cos(t), z], glass = new Sheet();
    for (let i = 0; i < n; i++) { const a = lerp(-A, A, i / n), b = lerp(-A, A, (i + 1) / n), N = t => [Math.sin(t), Math.cos(t), 0]; glass.quad(P(a, R, z1), P(b, R, z1), P(b, R, z0), P(a, R, z0), [a * R, 0], [b * R, 0], [b * R, z1 - z0], [a * R, z1 - z0], [N(a), N(b), N(b), N(a)]); }
    const roof = glass.mesh(s, new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, emissive: '#8fa59d', emissiveIntensity: .12, map: cellTexture(192, 256, 1.5, 2, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(158,176,168,.90)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(190,206,198,.40)'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); g.fillStyle = 'rgba(222,232,226,.97)'; for (let i = 0; i < 2; i++) g.fillRect(i * w / 2, 0, 8, h); for (let i = 0; i < 2; i++) g.fillRect(0, i * h / 2, w, 8); }) })); roof.castShadow = false; roof.renderOrder = 3;
    const bow = (r, z, h, d, c = white, a0 = -A, a1 = A) => { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / n), b = lerp(a0, a1, (i + 1) / n); for (const [e, r0, r1] of [[1, r, r], [-1, r - h, r - h]]) flat(c, ...(e > 0 ? [P(a, r0, z + d), P(b, r1, z + d), P(b, r1, z), P(a, r0, z)] : [P(a, r0, z), P(b, r1, z), P(b, r1, z + d), P(a, r0, z + d)])); for (const e of [0, d]) { const q = [P(a, r - h, z + e), P(b, r - h, z + e), P(b, r, z + e), P(a, r, z + e)]; flat(c, ...(e ? q : q.reverse())); } } };
    for (const z of [7.05, 4.2, 1.4, -1.4, -4.2, -7, -9.8, -12.6, -15.1]) bow(R - .03, z, .14, .13);
    for (const t of [-.94, -.6, -.3, 0, .3, .6, .94]) { const [x, y] = P(t * A, R - .1, 0); bx('#e4e8e6', x - .05, x + .05, y - .1, y, z0, z1); }
    // Uch ferma, har biri ikki ustunda
    for (const z of [5.6, -3, -11.4]) {
      bx(white, cx - 5, cx + 5, 8.75, 9.25, z - .16, z + .16); for (const q of [-1, 1]) { const x = cx + q * 3.15; bx(white, x - .5, x + .5, 1.65, 8.3, z - .5, z + .5); bx('#dfe3e4', x - .22, x + .22, 1.8, 8.1, z - .53, z + .53); bx(white, x - .66, x + .66, 8.3, 9.7, z - .62, z + .62); bx('#8f7f77', x - .58, x + .58, 0, 1.65, z - .58, z + .58); const [a, b] = q > 0 ? [x + .6, x + 2.1] : [x - 2.1, x - .6]; bx('#f7f8f8', a, b, 8.6, 9.75, z - .34, z + .34); thin(x - .58, x + .58, z - .58, z + .58, 9); }
      const under = x => cy + Math.sqrt((R - .17) ** 2 - (x - cx) ** 2), m = 12; for (let i = 0; i <= m; i++) { const x = cx - 4.8 + i * .8; bx('#eceeed', x - .035, x + .035, 9.2, under(x), z - .04, z + .04); if (i < m) { const u = x + .8, k = i % 2, [ya, yb] = k ? [under(x), 9.25] : [9.25, under(u)], w = .055; for (const e of [-.03, .03]) flat('#e3e6e5', [x, ya - w, z + e], [u, yb - w, z + e], [u, yb + w, z + e], [x, ya + w, z + e]); } }
      for (let i = 0; i < 8; i++) { const x0 = cx - 4.4 + i * 1.1, x1 = x0 + 1.1, y0 = lerp(9.25, under(x0), .5), y1 = lerp(9.25, under(x1), .5); flat('#e3e6e5', [x0, y0 - .04, z + .05], [x1, y1 - .04, z + .05], [x1, y1 + .04, z + .05], [x0, y0 + .04, z + .05]); }
    }
    for (const q of [-1, 1]) bx(white, cx + q * 3.15 - .14, cx + q * 3.15 + .14, 9.3, 9.65, -15.5, 5.6);
    // Ichkari: oynavand devor, eshiklar va zinapoya
    wl('Y', -6.4, -16, 8.8, -16, 0, 10.7); bx('#c9c4b9', -6.4, 8.8, 0, .3, -16, -10.6); bx('#d5d1c7', -6.4, 8.8, 0, .15, -10.6, -10.1); bx(white, -1.3, 4.2, .3, 3.7, -16, -15.6); for (const x of [-1, .35, 1.7, 3.05]) bx('#3b4d5a', x, x + 1.2, .35, 3.3, -15.65, -15.55); bx(cream, -2, 4.9, 3.6, 4, -16, -14.2);
    bx('#c9c4b9', 7.1, 8.3, 0, .5, -9, .6); for (const z of [-9, -5.8, -2.6, .5]) bx('#b7bdbf', 7.1, 7.17, .5, 1.5, z, z + .07); bx('#b7bdbf', 7.08, 7.18, 1.45, 1.53, -9, .6); thin(7, 7.3, -9, .6, 1.5); platform(s, 20, (x, z) => z > -16 && z < -10.6 && x > -6.4 && x < 8.8 ? .3 : 0);
    solid(-6.2, 8.8, zf, -15.9, 10.7);
  }

  /* ── G'arbiy past qismlar: peshayvonli burchak, tomi yassi korpuslar, zina minorasi ── */
  { const x0 = -41.6, x1 = -26, z = 5.7, c = 4.2; box('B', x0 + .2, x1 - .2, 0, 3.1, -8, z - .25); for (const [y0, y1] of [[3.1, 4.9], [7.8, 9.9]]) { wl('V', x0 + 1, c, x1 - 1, c, y0, Math.min(y1, y0 + 1.85), y0 * 3.4); wl('E', x1 - 1, c, x1 - 1, -8, y0, y1); wl('E', x0 + 1, -8, x0 + 1, c, y0, y1); flat('#8d8a83', [x0, y0 + .01, z], [x1, y0 + .01, z], [x1, y0 + .01, c], [x0, y0 + .01, c]); flat('#a39f96', [x0, y1, c], [x1, y1, c], [x1, y1, z], [x0, y1, z]); }
    bx('#a39f96', x0 + 1, x1 - 1, 9.6, 9.95, c - .3, c + .02); for (const [y0, y1] of [[4.9, 7.8], [9.9, T1]]) box('E', x0, x1, y0, y1, -8, z); top('R', x0, x1, -8, z, T1 - .1); for (const x of [x0 + .4, (x0 + x1) / 2, x1 - .4]) for (const [y0, y1] of [[3.1, 4.9], [7.8, 9.9]]) bx('#ded6c6', x - .3, x + .3, y0, y1, z - .9, z - .3);
    solid(x0, x1, -8, z, T1); wl('P', -26, 1.4, -22.7, 1.4, 0, T1 - .6); bx(base, -26, -22.7, 0, 1.2, 1, 1.5); wl('X', -25.2, 1.46, -23.7, 1.46, 7.4, 9.6, .1, 2); bx(white, -25.35, -23.55, 7.25, 7.42, 1.4, 1.6); wl('C', -26, 1.6, -22.7, 1.6, 9.9, T1 - .3); top('R', -26, -22.7, -8, 1.6, T1 - .32); solid(-26, -22.7, -8, 1.5, T1); }
  block('K', -60.2, -41.6, zf, .8, 8.6); block('K', -66, -24.1, -35, zf, 10.2); block('K', -61, -24.1, -54, -35, 9); block('K', -49.8, -18.4, -75.5, -54, 9); block('K', -24.1, 55.7, -51, zb, 9.4); block('D', -41.4, -23, zf, -8, 14.7);
  wl('C', -41.4, -7.96, -23, -7.96, 13.6, 14.7); for (const x of [-30.4, -27.9]) wl('X', x, -7.94, x + 1.3, -7.94, 11.9, 13.4, .2, 2);
  solid(-60.2, -41.6, zf, .8, 8.6); solid(-66, -24.1, -35, zf, 10.2); solid(-61, -24.1, -54, -35, 9); solid(-49.8, -18.4, -75.5, -54, 9); solid(-24.1, 55.7, -51, zb, 9.4); solid(-41.4, -23, zf, -8, 14.7);
  box('D', -39.5, -33, 9, 26.5, -61, -54); box('C', -39.7, -32.8, 26.5, 28.4, -61.2, -53.8); flat('#e4e6e5', [-39.7, 28.4, -53.8], [-32.8, 28.4, -53.8], [-34.6, 30.4, -57.5], [-37.8, 30.4, -57.5]); flat('#d2d5d5', [-32.8, 28.4, -53.8], [-32.8, 28.4, -61.2], [-34.6, 30.4, -57.5], [-34.6, 30.4, -57.5]); flat('#d2d5d5', [-39.7, 28.4, -61.2], [-39.7, 28.4, -53.8], [-37.8, 30.4, -57.5], [-37.8, 30.4, -57.5]); flat('#c6caca', [-32.8, 28.4, -61.2], [-39.7, 28.4, -61.2], [-37.8, 30.4, -57.5], [-34.6, 30.4, -57.5]);
  for (const y of [13, 16.6, 20.2, 23.4]) bx(ink, -36.6, -35.6, y, y + 1.1, -54.02, -53.96); bx('#8c4a50', -40, -32, 8.6, 9.5, -53.9, -50); solid(-39.5, -33, -61, -54, 29);
  // Tomdagi piramida darchalar
  for (const [x, z, y] of [[-34, -29.6, 9.85], [-34, -22.6, 9.85], [-41, -29.6, 9.85], [-41, -22.6, 9.85], [-48, -26, 9.85], [-34, -46, 8.65], [-41, -46, 8.65], [-48, -46, 8.65], [-55, -46, 8.65], [-30, -66, 8.65], [-42, -68, 8.65]]) {
    const a = 1.8, h = y + 1.2, t = [x, y + 2.7, z]; box('D', x - a, x + a, y, h, z - a, z + a); for (const [q, w] of [[z + a + .02, 1], [z - a - .02, -1]]) flat(ink, ...[[x - 1.3 * w, y + .35, q], [x + 1.3 * w, y + .35, q], [x + 1.3 * w, y + .95, q], [x - 1.3 * w, y + .95, q]]);
    const e = a + .2, C = [[x - e, h, z + e], [x + e, h, z + e], [x + e, h, z - e], [x - e, h, z - e]]; for (let i = 0; i < 4; i++) flat(['#f0f1ef', '#dfe1e0', '#cdd0d0', '#e4e6e5'][i], C[i], C[(i + 1) % 4], t, t);
  }

  /* ── Hovli: panjarali devorcha, chiroqlar, daraxtlar va yo'lak bo'yidagi butalar ── */
  bx('#a9a59d', 47.2, 83, 0, 1.75, -13.2, -12.9); bx('#c9c6be', 47.2, 83, 1.75, 1.86, -13.26, -12.84); for (let x = 47.6; x < 83; x += low ? 2.6 : 1.3) bx('#c3c8ca', x - .03, x + .03, 1.86, 2.7, -13.08, -13.02); bx('#c3c8ca', 47.2, 83, 2.66, 2.72, -13.08, -13.02); thin(47.2, 83, -13.25, -12.85, 2.7);
  S.mesh(s, new THREE.MeshLambertMaterial({ map, vertexColors: true, side: THREE.DoubleSide, emissive: '#6c727a', emissiveIntensity: .3 }));
  const lamp = (x, z) => { s.put('cyl', x, 0, z, .12, 3.7, .12, '#2c3236', { shadow: false }).put('ball', x, 3.86, z, .46, .46, .46, '#f7f7f1', { mat: 'glow', shadow: false }); thin(x - .15, x + .15, z - .15, z + .15, 3.8); };
  for (const q of [[-23.2, 8.4], [-8.6, 8.8], [11.4, 9.4], [32.1, 9.2], [38.4, 9.2], [51, 8.6], [66.6, 8.6], [81, 8.6]]) lamp(...q);
  const tree = (x, z, h, w, c) => { const p = s.world(x, z); if (onAsphalt(...p, .6 * M)) return; s.put('trunk', x, 0, z, .34, h * .55, .34, '#6d5b45').put('crown', x, h * .62, z, w, h * .76, w, c, { ry: x * 2 + z }); addCollider(...p, .5 * M, .5 * M, 0, -.1, 2.4 * M, 'thin'); };
  for (const q of [[-18.6, 3.2, 3.6, 2.2, '#5d8038'], [-15.6, 5.6, 5.2, 3.6, '#4f6d3a'], [-13.6, 3, 3.6, 1.9, '#6b8c3e'], [-12, 4, 4.4, 2.9, '#567c3c'], [-9.6, 7.6, 3, 1.9, '#4f7434'], [-20.6, 8, 2.4, 1.6, '#4f7434'], [14.6, 4.2, 2.8, 1.9, '#7a9645'], [15.4, 8.8, 2, 1.4, '#6b8c3e'], [27.6, 4, 4, 3.4, '#6b8c3e'], [29.4, 7, 2.6, 2.4, '#7a9645'], [48.2, -4.4, 6.6, 4.6, '#4f7434'], [50.8, -7.4, 5.4, 4, '#5d8038'], [53.8, -10, 4.4, 3, '#6b8c3e'], [66, -10.8, 4.8, 3.2, '#4f7434'], [81, -10.6, 4.4, 3, '#567c3c']]) tree(...q);
  for (let x = -40, i = 0; x < 84; x += 2.7, i++) {      // kesilgan butalar: dumaloq va archa navbat bilan
    const z = 14.6, p = s.world(x, z); if (onAsphalt(...p, .35 * M)) continue; const k = .8 + Math.abs(Math.sin(x * 5)) * .35;
    if (i % 2) s.put('crown', x, .62 * k, z, 1.5 * k, 1.35 * k, 1.5 * k, '#46702f', { ry: x }); else s.put('archa', x, 0, z, 1.05 * k, 2.3 * k, 1.05 * k, '#3f6138', { ry: x * 3 });
  }
}
