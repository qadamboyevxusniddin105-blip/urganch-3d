/* ════════════════════════════════════════════════════════════════════
   8p. Al-Xorazmiy shohko'chasining Pahlavon Mahmud chorrahasidan shimoldagi uylari — surat bo'yicha.
   Janubiy yuzi oq-sariq suvoq, ko'cha tomoni g'isht rang; har 11 metrda turtib chiqqan ustun: ko'kish koshin hoshiyada
   baland ravoqli oyna. Pastki qavat qizil, do'konlar ustida soyabon; tomda naqshli karniz, burchakda balandroq minora.
   Kontur xaritadan (dunyo o'lchovida), qirralar tashqaridan qaraganda chapdan o'ngga yuradi; qolgan hammasi metrda
   ════════════════════════════════════════════════════════════════════ */
const PROSPEKT = {
  // Uylar oldi: do'konlar yonidagi yo'lka va ko'cha bo'yidagi maysalar (dunyo o'lchovida); qator — yosh daraxtlar chizig'i
  yolka: [
    [[84.7, -276.2], [86.1, -276.2], [85.9, -283], [87.4, -288.4], [85.2, -288.4], [85.2, -281]],
    [[69, -278.2], [69, -276.2], [84.7, -276.2], [85.3, -281], [85.2, -308.9], [82.5, -308.9], [82.9, -279.9], [81.7, -278.2]], [[113, -279.4], [113, -277.6], [106.4, -277.6], [103.6, -281.5], [103.3, -308.9], [105.5, -308.9], [106, -281.2], [107.4, -279.4]],
    [[85.5, -313.2], [84.5, -346.8], [82.6, -346.8], [83.9, -313.2]], [[101.8, -313.8], [101.1, -336.3], [103, -336.3], [103.8, -313.8]]],
  maysa: [
    [[85.4, -288.4], [88.9, -288.4], [88.7, -308.6], [85.3, -308.6]], [[101.9, -282], [103.4, -282], [103.1, -308.6], [101.1, -308.6]], [[85.7, -313.4], [88.7, -313.4], [87.3, -346.4], [84.7, -346.4]], [[99.1, -314], [101.6, -314], [100.9, -336], [98.4, -336]],
    [[70, -276], [84.4, -276], [84.9, -270.4], [70, -270.2]], [[109.9, -277.4], [113.6, -277.4], [113.6, -270.8], [109.9, -270.8]],
    [[87.7, -270.6], [89.3, -270.6], [89.2, -286.6], [88.3, -286.6], [87.2, -283]], [[100.1, -271], [100.9, -271], [100.2, -303], [99.6, -303]]],
  qator: [[86.9, -290, 86.8, -307.6], [102.6, -283.6, 102.1, -307.6], [87.1, -315, 85.9, -345.4], [100.3, -315.4, 99.7, -335], [71.4, -273, 83.6, -273.2]],
  // [qirra boshi, qirra oxiri, turi, ustunlar: [o'rni (qirra bo'ylab 0…1), eni]]; turi: oq, gisht, ravoq (burchak minorasi), orqa
  uylar: [
    { edges: [
      [[69, -283.8], [69.2, -278.3], 'oq'], [[69.2, -278.3], [80.2, -278.3], 'oq', [[.245, 4.4], [.93, 4.2]]], [[80.2, -278.3], [81.7, -278.3], 'oq'], [[81.7, -278.3], [83.1, -279.9], 'ravoq'],
      [[83.1, -279.9], [82.6, -308.9], 'gisht', [[.08, 5.2], [.225, 4.2], [.37, 4.2], [.485, 4.2], [.595, 4.2], [.745, 4.2], [.90, 4.2]]], [[82.6, -308.9], [77.6, -308.7], 'oq'], [[77.6, -308.7], [78.4, -284.1], 'orqa'], [[78.4, -284.1], [69, -283.8], 'orqa']],
      minora: [[80.2, -278.3], [81.7, -278.3], [83.1, -279.9], [83.07, -281.2], [80.2, -281.2]] },
    { edges: [
      [[112.9, -279.5], [112.8, -285.5], 'oq'], [[112.8, -285.5], [110.5, -285.4], 'orqa'], [[110.5, -285.4], [110.4, -310.1], 'orqa'], [[110.4, -310.1], [105.4, -310.1], 'oq'],
      [[105.4, -310.1], [105.9, -281.1], 'gisht', [[.10, 4.2], [.255, 4.2], [.405, 4.2], [.52, 4.2], [.63, 4.2], [.775, 4.2], [.92, 5.2]]], [[105.9, -281.1], [107.4, -279.5], 'ravoq'], [[107.4, -279.5], [108.9, -279.5], 'oq'], [[108.9, -279.5], [112.9, -279.5], 'oq', [[.19, 4.2]]]],
      minora: [[105.9, -281.1], [107.4, -279.5], [108.9, -279.5], [108.9, -282.4], [105.88, -282.4]] },
    { edges: [
      [[77.6, -311.4], [83.9, -311.6], 'oq', [[.5, 4.2]]], [[83.9, -311.6], [83.8, -315.2], 'oq'], [[83.8, -315.2], [82.7, -346.6], 'gisht', [[.05, 4.2], [.18, 4.2], [.31, 4.2], [.44, 4.2], [.57, 4.2], [.70, 4.2], [.83, 4.2], [.95, 4.2]]], [[82.7, -346.6], [82.6, -350], 'oq'],
      [[82.6, -350], [76.3, -349.8], 'orqa'], [[76.3, -349.8], [77.6, -311.4], 'orqa']],
      minora: [[80.4, -311.5], [83.9, -311.6], [83.8, -315.2], [80.3, -315.1]] },
    { edges: [
      [[103.85, -313.7], [110.15, -313.9], 'oq', [[.5, 4.2]]], [[110.15, -313.9], [109.35, -336.5], 'orqa'], [[109.35, -336.5], [103.05, -336.3], 'orqa'], [[103.05, -336.3], [103.15, -333.4], 'oq'],
      [[103.15, -333.4], [103.75, -317.2], 'gisht', [[.08, 4.2], [.36, 4.2], [.64, 4.2], [.92, 4.2]]], [[103.75, -317.2], [103.85, -313.7], 'oq']],
      minora: [[103.75, -317.2], [103.85, -313.7], [107.3, -313.8], [107.2, -317.3]] },
  ],
};
/* Xaritadagi iz bo'yicha devor yig'uvchi. line — p dan q gacha qirra (tashqaridan qaraganda chapdan o'ngga): t — bo'ylab, o — tashqariga, y — balandlik (metrda) */
function edgeKit(kit, X, Z) {
  const { pan, flat } = kit, loc = p => [(p[0] - X) / M, (p[1] - Z) / M];
  const line = (p, q) => { const [a, b] = [loc(p), loc(q)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-d[1], d[0]]; return { L, d, n, at: (t, o, y) => [a[0] + d[0] * t + n[0] * o, y, a[1] + d[1] * t + n[1] * o] }; };
  const wall = (e, c, t0, t1, o, y0, y1, ou = 0, ov = 0) => t1 - t0 > .02 && pan(c, e.at(t0, o, y0), [e.d[0], 0, e.d[1]], [0, 1, 0], t1 - t0, y1 - y0, ou, ov);
  const slab = (e, c, t0, t1, o0, o1, y0, y1, side = c) => { flat(c, e.at(t0, o1, y1), e.at(t1, o1, y1), e.at(t1, o0, y1), e.at(t0, o0, y1)); flat(side, e.at(t0, o0, y0), e.at(t1, o0, y0), e.at(t1, o1, y0), e.at(t0, o1, y0)); flat(side, e.at(t0, o0, y0), e.at(t0, o1, y0), e.at(t0, o1, y1), e.at(t0, o0, y1)); flat(side, e.at(t1, o1, y0), e.at(t1, o0, y0), e.at(t1, o0, y1), e.at(t1, o1, y1)); };
  return { pan, flat, loc, line, wall, slab };
}
function buildProspekt() {
  const low = quality.tex < 1, r0 = makeRng(163), any = l => l[r0() * l.length | 0];
  const G0 = 3.9, FH = 3.3, TOP = 17.1, AT = 17.9, TT = 19, CH = .95;      // pastki qavat, qavat, devor tepasi, ustun, minora, karniz bo'yi
  const cream = '#f1e6cb', brick = '#bf6b45', red = '#9f3e31', wine = '#8a1f24', tent = '#e0473b', frame = '#6d2f1f', tile = '#93a6ab', navy = '#2d4a70';
  const cell = { A: [0, 0, 4.4, AT], P: [28.2, 0, 6, 13.2], Q: [34.7, 0, 6, 13.2], N: [47.7, 0, 4, G0], D: [47.7, 4.4, 4, G0], C: [41.2, 13.4, 6, CH], T: [52.2, 0, 6, 6], W: [59, 0, 2, 2] };
  for (let i = 0; i < 4; i++) cell['V' + i] = [4.9 + i * 3.5, 0, 3, 13.2]; for (let i = 0; i < 3; i++) { cell['O' + i] = [18.9 + i * 3.1, 0, 2.6, 13.2]; cell['R' + i] = [41.2, i * 4.4, 6, G0]; }
  const glow = [];      // kechqurun yonadigan oynalar: [bo'lak, x, y, eni, bo'yi, rangi]
  const map = wallAtlas(cell, cream, into => {
    const wash = (r, cw, ch, base, lit, dim, n) => { r(base, -.3, -.3, cw + .6, ch + .6); for (let i = 0; i < n; i++) r(r0() < .5 ? lit : dim, r0() * cw - .3, r0() * ch, .4 + r0() * 1.6, .08 + r0() * .5); };
    const oq = (r, w, h) => wash(r, w, h, cream, 'rgba(255,255,255,.16)', 'rgba(150,120,70,.06)', w * h * 1.6);
    const gisht = (r, w, h) => { wash(r, w, h, brick, 'rgba(255,190,140,.10)', 'rgba(90,30,10,.09)', w * h * 2.2); for (let y = .3; y < h; y += .3) r('rgba(96,40,20,.17)', -.3, y, w + .6, .025); for (let y = 0; y < h; y += .3) for (let x = (y / .3 | 0) % 2 * .3; x < w; x += .6) r('rgba(96,40,20,.10)', x, y, .02, .3); };
    const qizil = (r, w, h) => { wash(r, w, h, red, 'rgba(255,170,150,.10)', 'rgba(60,0,0,.10)', w * h * 2); for (let y = 0; y < h; y += .65) r('rgba(70,10,8,.30)', -.3, y, w + .6, .025); for (let x = 0; x < w; x += 1) r('rgba(70,10,8,.26)', x, -.3, .025, h + .6); };
    const glass = ['#2a2a2e', '#36383e', '#232327', '#3f444c', '#2e3138'], warm = ['#ffd79c', '#f6c886', '#ffe6bd', '#d9b071', '#a98652'];
    /* Qizil-jigar romli ikki tavaqali deraza */
    const win = (r, name, x, y, w, h) => {
      r('rgba(70,40,20,.30)', x - .09, y - .13, w + .2, h + .2); r(frame, x - .05, y - .05, w + .1, h + .1); const c = any(glass); for (const q of [0, 1]) { r(c, x + .04 + q * w / 2, y + .05, w / 2 - .08, h * .66); r(any(glass), x + .04 + q * w / 2, y + h * .74, w / 2 - .08, h * .26 - .05); }
      r('rgba(190,210,230,.16)', x + .04, y + h * .30, w - .08, h * .24); if (r0() < .55) r('rgba(236,226,206,.34)', x + .05, y + .06, w * (.2 + r0() * .22), h * .62); r('#dccfae', x - .12, y - .17, w + .24, .08); if (r0() < .52) glow.push([name, x + .04, y + .05, w - .08, h - .1, any(warm)]);
    };
    const cond = (r, x, y) => { r('rgba(60,40,20,.35)', x + .05, y - .08, .72, .5); r('#d9d9d4', x, y, .7, .46); r('#8f9290', x + .08, y + .07, .34, .32); };      // konditsioner
    for (let i = 0; i < 4; i++) into('V' + i, (r, w, h) => { oq(r, w, h); for (let f = 0; f < 4; f++) { win(r, 'V' + i, .85, f * FH + .95, 1.3, 1.62); if (r0() < .22) cond(r, 2.2, f * FH + .7); } });
    for (let i = 0; i < 3; i++) into('O' + i, (r, w, h) => { gisht(r, w, h); for (let f = 0; f < 4; f++) { const y = f * FH; if (i === 2) { r('#5b2a1a', .22, y + .30, 2.16, 2.62); win(r, 'O2', .34, y + 1.2, 1.92, 1.6); r('#e6d9ba', .16, y + .22, 2.28, .95); for (let x = .3; x < 2.3; x += .27) r('rgba(120,90,50,.42)', x, y + .32, .12, .72); r('#f6eed9', .12, y + 1.14, 2.36, .09); } else { win(r, 'O' + i, .68, y + .95, 1.24, 1.62); if (r0() < .2) cond(r, 1.9, y + .62); } } });
    into('P', oq); into('Q', gisht); into('N', qizil);
    into('D', (r, w, h) => { qizil(r, w, h); r('#3b2018', 1.2, 0, 1.6, 2.35); r('#54301f', 1.27, .05, .7, 2.2); r('#54301f', 2.03, .05, .7, 2.2); r('#c9b98f', 1.86, 1, .06, .3); r(wine, .9, 2.55, 2.2, .2); });
    /* Do'konlar: katta oyna, eshik va lavha */
    const lavha = [["DORIXONA", '#0d7a4a', '#ffffff'], ["OZIQ-OVQAT", '#1b57a6', '#ffffff'], ["KITOBLAR", '#f2ead6', '#7a1f1f']];
    for (let i = 0; i < 3; i++) into('R' + i, (r, w, h, g) => {
      qizil(r, w, h); for (const [x, ww] of [[.35, 1.95], [3.75, 1.95]]) { r('#241a18', x - .07, .42, ww + .14, 2.1); r(any(['#4a565e', '#3d4850', '#56626a']), x, .5, ww, 1.95); r('rgba(214,228,238,.20)', x, 1.5, ww, .8); r(any(['#b98d5a', '#8fa0a8', '#a86a50']), x + .15, .52, ww * .36, .7); r(any(['#d8c9a0', '#7f9088', '#c08a70']), x + ww * .55, .52, ww * .32, .5); r('#e8e2d2', x + ww / 2 - .03, .5, .06, 1.95); glow.push(['R' + i, x, .5, ww, 1.95, '#ffe3b0']); }
      r('#201816', 2.55, 0, .95, 2.5); r('#5d6a72', 2.62, .08, .81, 1.7); r('#6d7b84', 2.62, 1.86, .81, .56); r('#d9d5c8', 3.25, .95, .05, .5); glow.push(['R' + i, 2.62, .08, .81, 1.7, '#ffdca6']);
      const [t, bg, ink] = lavha[i]; r(bg, .5, 2.78, 5, .72); r('rgba(255,255,255,.35)', .5, 3.46, 5, .04); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 .5px "Exo 2", Arial, sans-serif'; g.save(); g.translate(3, h - 3.13); g.scale(1, 1); g.fillText(t, 0, 0, 4.7); g.restore(); glow.push(['R' + i, .5, 2.78, 5, .72, (bg === '#f2ead6' ? '#ffe9c0' : bg) + '60']);
    });
    /* Ravoqli ustun: ko'kish koshin hoshiya, baland oyna, tepasida ko'k naqsh */
    into('A', (r, w, h, g) => {
      gisht(r, w, h); r('#e9dcbc', .42, G0 + .2, 3.56, AT - G0 - .5); r(tile, .52, G0 + .2, 3.36, AT - G0 - .6);
      for (let y = G0 + .2; y < AT - .5; y += .42) for (const x of [.52, 3.46]) { r('#7d939b', x + .03, y + .03, .36, .36); r('#c7d3d2', x + .12, y + .12, .18, .18); r(navy, x + .17, y + .17, .08, .08); }
      const y0 = AT - 1.75; r(navy, .98, y0, 2.44, 1.16); for (let i = 0; i < 6; i++) { r('#a9bcc4', 1.06 + i * .39, y0 + .14, .27, .27); r('#d9c78f', 1.06 + i * .39, y0 + .72, .27, .27); r('#6f8fae', 1.12 + i * .39, y0 + .46, .16, .16); }
      const arch = (x0, x1, b, t) => { const s = h - t + (x1 - x0) * .72, c = (x0 + x1) / 2; g.beginPath(); g.moveTo(x0, h - b); g.lineTo(x0, s); g.quadraticCurveTo(x0 + (x1 - x0) * .06, h - t + (x1 - x0) * .22, c, h - t); g.quadraticCurveTo(x1 - (x1 - x0) * .06, h - t + (x1 - x0) * .22, x1, s); g.lineTo(x1, h - b); g.closePath(); };
      const T = y0 - .22; g.fillStyle = '#b9552c'; g.fillRect(.98, h - T - .1, 2.44, T - G0 - .1); g.fillStyle = '#efe3c6'; arch(1.02, 3.38, G0 + .2, T); g.fill(); g.fillStyle = frame; arch(1.14, 3.26, G0 + .2, T - .14); g.fill(); g.save(); arch(1.22, 3.18, G0 + .28, T - .24); g.clip();
      g.fillStyle = '#26272c'; g.fillRect(1, 0, 3, h); for (let y = G0 + .3; y < T; y += FH / 3) for (let i = 0; i < 4; i++) { r(any(glass), 1.24 + i * .49, y, .45, FH / 3 - .06); if (r0() < .4) r('rgba(190,210,232,.15)', 1.24 + i * .49, y + .3, .45, .5); } for (let y = G0 + FH; y < T; y += FH) r(frame, 1, y - .22, 3, .4); r(frame, 2.14, 0, .12, h); g.restore();
      for (let f = 0; f < 3; f++) glow.push(['A', 1.3, G0 + .4 + f * FH, 1.8, FH - .75, any(warm)]);
      qizil((c, a, b, u, v) => { if (b < G0) r(c, a, b, u, Math.min(v, G0 - b)); }, w, G0); r('#241a18', .9, 0, 2.6, 2.7); for (const x of [1, 2.24]) { r('#46525a', x, .08, 1.16, 1.9); r('#5d6a72', x, 2.06, 1.16, .55); } r(wine, .6, 2.85, 3.2, .3); glow.push(['A', 1, .08, 2.4, 1.9, '#ffdca6']);
    });
    /* Karniz: mayda ravoqchalar qatori */
    into('C', (r, w, h, g) => { r('#efe3c6', -.3, -.3, w + .6, h + .6); r('#c9763f', -.3, -.3, w + .6, .42); r('#8c6a45', -.3, .12, w + .6, .05); for (let x = .05; x < w; x += .4) { r('#7a5a3c', x, .2, .24, .34); g.fillStyle = '#7a5a3c'; g.beginPath(); g.arc(x + .12, h - .54, .12, 0, 7); g.fill(); r('#b98a52', x + .07, .22, .10, .24); } r('#cdbb95', -.3, .70, w + .6, .035); r('#fbf3de', -.3, .76, w + .6, .5); });
    into('T', (r, w, h) => wash(r, w, h, '#8f8a82', 'rgba(255,255,255,.07)', 'rgba(30,26,22,.10)', 60)); into('W', (r, w, h) => r('#ffffff', -.3, -.3, w + .6, h + .6));
  });
  const lit = wallAtlas(cell, '#000000', into => { for (const [n, x, y, w, h, c] of glow) into(n, r => { r(c, x, y, w, h); r('rgba(80,40,0,.22)', x, y, w, h * .3); if (w < 4.5) r('#0a0705', x + w / 2 - .035, y, .07, h); }); }, 64, low ? 768 : 1024);
  const mat = new THREE.MeshLambertMaterial({ map, vertexColors: true, color: new THREE.Color(1.14, 1.14, 1.14), emissiveMap: lit, emissive: '#ffffff', emissiveIntensity: 0, userData: { tun: 'deraza' } });

  for (const { edges, minora } of PROSPEKT.uylar) {
    const xs = edges.flatMap(e => [e[0][0], e[1][0]]), zs = edges.flatMap(e => [e[0][1], e[1][1]]), X = (Math.min(...xs) + Math.max(...xs)) / 2, Z = (Math.min(...zs) + Math.max(...zs)) / 2, s = new Site(X, Z, 0), S = new Sheet(), { pan, flat, loc, line, wall, slab } = edgeKit(wallKit(s, S, cell), X, Z);
    const karniz = (e, t0, t1, o, y) => { wall(e, 'C', t0, t1, o, y, y + CH); slab(e, '#efe6cf', t0, t1, -.34, o, y, y + CH, '#d8c9a4'); flat('#d9ceb4', e.at(t1, -.34, y - .7), e.at(t0, -.34, y - .7), e.at(t0, -.34, y + CH), e.at(t1, -.34, y + CH)); };
    const plain = { oq: 'P', gisht: 'Q', ravoq: 'Q', orqa: 'P' };
    let v = 0;
    /* Devor bo'lagi: derazali tasmalar o'rtada, chetlari sidirg'a; pastda do'konlar yoki eshik */
    const bay = (e, kind, t0, t1, top) => {
      const L = t1 - t0, w = kind === 'gisht' ? 2.6 : 3, c = kind === 'gisht' ? 'O' : 'V', n = Math.floor((L + .3) / w), m = (L - n * w) / 2, P = plain[kind]; if (n < 1) wall(e, P, t0, t1, 0, G0, TOP);
      else { if (m > 0) { wall(e, P, t0, t0 + m, 0, G0, TOP, v); wall(e, P, t1 - m, t1, 0, G0, TOP, v + 2); } for (let i = 0; i < n; i++) { const a = t0 + m + i * w; wall(e, c + (v = (v + 1 + (r0() * 2 | 0)) % (c === 'O' ? 3 : 4)), Math.max(t0, a), Math.min(t1, a + w), 0, G0, TOP, Math.max(0, t0 - a)); } }
      if (kind === 'orqa') { const k = Math.floor(L / 12), g = L / Math.max(1, k); for (let i = 0; i < Math.max(1, k); i++) { const a = t0 + i * g, x = a + (g - 4) / 2; if (g < 4.2) { wall(e, 'N', a, a + g, 0, 0, G0); continue; } wall(e, 'N', a, x, 0, 0, G0); wall(e, 'D', x, x + 4, 0, 0, G0); wall(e, 'N', x + 4, a + g, 0, 0, G0); } }
      else { const k = Math.floor(L / 6), g = (L - k * 6) / 2; wall(e, 'N', t0, t0 + g, 0, 0, G0); wall(e, 'N', t1 - g, t1, 0, 0, G0, 1.3); for (let i = 0; i < k; i++) wall(e, 'R' + (v = (v + 1) % 3), t0 + g + i * 6, t0 + g + i * 6 + 6, 0, 0, G0); if (k && kind === 'gisht') { const a = t0 + g + .1, b = t1 - g - .1; flat(tent, e.at(a, 1.6, 3.76), e.at(b, 1.6, 3.76), e.at(b, .02, 4.2), e.at(a, .02, 4.2)); flat(wine, e.at(a, .02, 4.18), e.at(b, .02, 4.18), e.at(b, 1.6, 3.74), e.at(a, 1.6, 3.74)); flat(tent, e.at(a, 1.6, 3.5), e.at(b, 1.6, 3.5), e.at(b, 1.6, 3.76), e.at(a, 1.6, 3.76)); flat('#f3e6d2', e.at(a, 1.61, 3.5), e.at(b, 1.61, 3.5), e.at(b, 1.61, 3.57), e.at(a, 1.61, 3.57)); for (const [p, q] of [[a, 0], [b, 1]]) { const f = [e.at(p, .02, 3.8), e.at(p, 1.6, 3.5), e.at(p, 1.6, 3.76), e.at(p, .02, 4.2)]; flat(tent, ...(q ? [f[1], f[0], f[3], f[2]] : f)); } } }
      if (kind !== 'orqa') { flat('#7e2a22', e.at(t0, .1, G0 - .16), e.at(t1, .1, G0 - .16), e.at(t1, .1, G0 + .12), e.at(t0, .1, G0 + .12)); flat('#a5483a', e.at(t0, .1, G0 + .12), e.at(t1, .1, G0 + .12), e.at(t1, 0, G0 + .12), e.at(t0, 0, G0 + .12)); }
      if (top) karniz(e, t0, t1, kind === 'orqa' ? .2 : .36, TOP);
    };
    /* Turtib chiqqan ustun */
    const fin = (e, c, w, D) => {
      const a = c - w / 2, b = c + w / 2, m = (w - 4.4) / 2; if (m > 0) { for (const [p, q] of [[a, a + m], [b - m, b]]) { wall(e, 'Q', p, q, D, G0, AT); wall(e, 'N', p, q, D, 0, G0); } } wall(e, 'A', a + Math.max(0, m), b - Math.max(0, m), D, 0, AT, Math.max(0, -m));
      for (const [x, q] of [[a, 0], [b, 1]]) { const [f, g] = q ? [D, 0] : [0, D], n = q ? -1 : 1, W = (c, y0, y1) => pan(c, e.at(x, f, y0), [e.n[0] * n, 0, e.n[1] * n], [0, 1, 0], D, y1 - y0); W('N', 0, G0); W('Q', G0, AT); }
      const o = .34, k = { ...e }, cap = [[a - o, b + o, D + o]]; for (const [p, q, h] of cap) { wall(k, 'C', p, q, h, AT, AT + CH); slab(k, '#efe6cf', p, q, -1.2, h, AT, AT + CH, '#dccfae'); flat('#d9ceb4', k.at(q, -1.2, TOP), k.at(p, -1.2, TOP), k.at(p, -1.2, AT + CH), k.at(q, -1.2, AT + CH)); for (const [x, r] of [[p, 0], [q, 1]]) { const [f, g] = r ? [h, -1.2] : [-1.2, h]; pan('C', k.at(x, f, AT), [e.n[0] * Math.sign(g - f), 0, e.n[1] * Math.sign(g - f)], [0, 1, 0], h + 1.2, CH); const [u, w] = r ? [b, -1] : [a, 1]; flat(brick, ...(r ? [k.at(u, 0, TOP - .1), k.at(u, -1.2, TOP - .1), k.at(u, -1.2, AT), k.at(u, 0, AT)] : [k.at(u, -1.2, TOP - .1), k.at(u, 0, TOP - .1), k.at(u, 0, AT), k.at(u, -1.2, AT)])); } }
      const m1 = e.at(c, D / 2, 0); addCollider(...s.world(m1[0], m1[2]), w * M, D * M, -Math.atan2(e.d[1], e.d[0]), -.1, AT * M, 'bino');
    };
    const tall = (p, q) => minora.some(a => Math.hypot(a[0] - p[0], a[1] - p[1]) < .02) && minora.some(a => Math.hypot(a[0] - q[0], a[1] - q[1]) < .02);
    for (const [p, q, kind, fins = []] of edges) {
      const e = line(p, q), high = tall(p, q);
      if (kind === 'ravoq') { const m = (e.L - 4.4) / 2; wall(e, 'A', m, m + 4.4, 0, 0, AT); for (const [a, b] of [[0, m], [m + 4.4, e.L]]) { wall(e, 'Q', a, b, 0, G0, AT); wall(e, 'N', a, b, 0, 0, G0); } wall(e, 'Q', 0, e.L, 0, AT, TT); }
      else { let t = 0; for (const [k, w] of [...fins].sort((a, b) => a[0] - b[0])) { const c = clamp(k * e.L, w / 2, e.L - w / 2); if (c - w / 2 - t > .05) bay(e, kind, t, c - w / 2, !high); fin(e, c, w, kind === 'gisht' ? 1.7 : 1.5); t = c + w / 2; } if (e.L - t > .05) bay(e, kind, t, e.L, !high); if (high) wall(e, plain[kind], 0, e.L, 0, TOP, TT); }
      const dx = p[0] - q[0], dz = p[1] - q[1], L = Math.hypot(dx, dz), nx = dz / L, nz = -dx / L; addCollider((p[0] + q[0]) / 2 - nx * .5, (p[1] + q[1]) / 2 - nz * .5, L, 1, -Math.atan2(dz, dx), -.1, TOP * M, 'bino');
    }
    const tom = (ring, y) => { const f = new FlatLayer(1); f.poly(ring); const [cx, cy, cw, ch] = cell.T; for (let i = 0; i < f.pos.length; i += 3) { const [a, b] = loc([f.pos[i], f.pos[i + 2]]); S.p.push(a, y, b); S.n.push(0, 1, 0); S.u.push(cx + .1 + ((a % 5) + 5) % 5 * .001 + cw / 2, cy + ch / 2); S.c.push(1, 1, 1); } };
    tom(edges.map(e => e[0]), TOP + .25); tom(minora, TT + .2);
    minora.forEach((p, i) => { const q = minora[(i + 1) % minora.length], e = line(p, q), old = edges.some(([a, b]) => Math.hypot(a[0] - p[0], a[1] - p[1]) < .02 && Math.hypot(b[0] - q[0], b[1] - q[1]) < .02); if (!old) wall(e, 'P', 0, e.L, 0, TOP - .1, TT); karniz(e, -.3, e.L + .3, .4, TT); });
    // Tomdagi shamollatish quvurlari
    const long = edges.reduce((a, b) => Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) > Math.hypot(b[0][0] - b[1][0], b[0][1] - b[1][1]) ? a : b), e = line(long[0], long[1]); for (let t = 9; t < e.L - 6; t += 9.4) { const o = -5 - r0() * 4; slab(e, '#c9c2b2', t, t + 1.6, o, o + .9, TOP, TOP + 1.5, '#b5ab98'); flat('#b5ab98', e.at(t, o + .9, TOP), e.at(t + 1.6, o + .9, TOP), e.at(t + 1.6, o + .9, TOP + 1.5), e.at(t, o + .9, TOP + 1.5)); flat('#b5ab98', e.at(t + 1.6, o, TOP), e.at(t, o, TOP), e.at(t, o, TOP + 1.5), e.at(t + 1.6, o, TOP + 1.5)); }
    S.mesh(s, mat).name = 'prospekt';
  }
  /* Maysadagi yosh daraxtlar va gullar */
  const s = new Site(95, -300, 0), green = ['#6f8f42', '#7f9c4b', '#5f8440'], gul = ['#c8324a', '#e0a02c', '#d8607e', '#efe6da'];
  for (const [x0, z0, x1, z1] of PROSPEKT.qator) { const L = Math.hypot(x1 - x0, z1 - z0) / M, n = Math.round(L / 6.2); for (let i = 0; i <= n; i++) {
    const k = i / n, x = (lerp(x0, x1, k) - 95) / M, z = (lerp(z0, z1, k) + 300) / M, h = 3.4 + r0() * 1.3; s.put('trunk', x, 0, z, .22, h * .52, .22, '#75644e').put('crown', x, h * .68, z, h * .6, h * .66, h * .6, green[i % 3], { ry: i * 2.1 }); addCollider(...s.world(x, z), .4 * M, .4 * M, 0, -.1, 2.2 * M, 'thin');
    if (i < n) for (let j = 0; j < (low ? 2 : 4); j++) { const q = (i + (j + 1) / 5) / n, a = (lerp(x0, x1, q) - 95) / M, b = (lerp(z0, z1, q) + 300) / M; s.put('crown', a + r0() - .5, .22, b + r0() - .5, .9, .55, .9, gul[(i + j) % 4], { ry: j, shadow: false }); }
  } }
}
