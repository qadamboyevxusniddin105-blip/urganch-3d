/* ════════════════════════════════════════════════════════════════════
   8o. Osiyo xalqaro universiteti, Xorazm filiali — surat va xaritada belgilangan joy bo'yicha (Yangiariq ko'chasi).
   +X — fasadga qaraganda o'ngda (shimol), +Z — ko'cha (sharq), 0 tekisligi — qanotlar devori. Hammasi metrda.
   Besh qavat: ikki qanotda oq ustun va to'q devor navbatlashadi, o'rtadagi chiqiqda ko'k shisha va tirqish derazalar
   ════════════════════════════════════════════════════════════════════ */
function buildOsiyo() {
  const L = CITY_CONFIG.landmarks.find(l => l.id === 'osiyo'), low = quality.tex < 1, r0 = makeRng(151), s = new Site(L.x, L.z, L.rot), S = new Sheet(), gl = new Sheet();
  const F = 1.5, FH = 3.3, SILL = .85, WH = 1.75, BAY = 1.62, HR = 9.2, ZR = .9, ZB = -16, TW = 18.6, TR = 19, RY = 18.5;      // kursi, qavat, deraza osti va bo'yi, to'q oraliq eni; chiqiq yarim eni va bo'rtishi, orqa devor, karniz ostlari, tom
  const PW = [1.02, 1.36], H = HR + 7 * BAY + 4 * PW[0] + 4 * PW[1];      // oq ustunlar goh ingichka, goh keng; H — bino yarim eni
  const white = '#e4e7e5', dark = '#4d5051', trim = '#2f3132', stone = '#8d9193', steel = '#3a4045', ink = '#1d2a8c';
  const TONE = ['#ffffff', '#fff0cc', '#e9ebea', '#dfe2e0', '#d0d2d0', '#c9cccb', '#a8adb0', '#a6a9a9', '#989c9d', stone, '#8f9293', '#898d8e', '#7d8182', '#3a3c3d', trim, '#262829'];      // sodda qismlar rangi ham suratda: soyadagi nuri o'z rangida qoladi
  const cell = { P: [16.4, 0, 9.6, 17.2], Q: [26.4, 0, 8, 8], N: [26.4, 8.4, 12, F], R: [26.4, 10.4, 8, 6], D: [34.8, 0, 5.9, 2.9], S: [34.8, 3.3, 3.05, .45], G: [41.2, 0, 6, 6], C: [34.8, 4.2, 6, 3.9], T: [0, 18.6, 25.6, 1.6], W: [45, 20.5, 2, 2] }, tone = c => [(TONE.indexOf(c) + .5) * 1.6, 19.4]; for (let i = 0; i < 8; i++) cell['B' + i] = [i * 2.04, 0, BAY, 17.1];
  const glow = [];      // kechqurun yonadigan oynalar: [bo'lak, x, y, eni, bo'yi, rangi, tavaqalar chegarasi]
  const map = wallAtlas(cell, white, into => {
    const any = l => l[r0() * l.length | 0];
    /* Cho'tka bilan surilgan bo'rtma suvoq: mayda soya va yorug' chiziqlar, plita choklari */
    const plaster = (r, cw, ch, base, lit, shade, seam, n) => { r(base, -.3, -.3, cw + .6, ch + .6); for (let i = 0; i < n; i++) { const w = .05 + r0() * .22, h = .08 + r0() * .5; r(r0() < .5 ? lit : shade, r0() * cw, r0() * ch, w, h); } for (let y = 1.1; y < ch; y += 1.1) r(seam, -.3, y, cw + .6, .025); };
    const pale = (r, cw, ch) => plaster(r, cw, ch, white, 'rgba(255,255,255,.26)', 'rgba(140,148,148,.11)', 'rgba(120,128,128,.15)', cw * ch * 22), coal = (r, cw, ch, n = 22) => plaster(r, cw, ch, dark, 'rgba(132,134,134,.09)', 'rgba(20,21,22,.10)', 'rgba(20,21,22,.20)', cw * ch * n);
    /* To'q romli deraza: tepada ikki kichik, pastda uch tavaqa. Yuqori qavatlarda osmon aksi, pastda parda va soya */
    const win = (r, x, y, w, f, name) => {
      const sky = ['#2c60be', '#2858b2', '#3167c6', '#2653ae'], low1 = ['#16315e', '#1b3a70', '#12274a', '#20457f'], P = f > 2 || r0() < [.05, .3, .75][f] ? sky : low1, g = (a, b, u, v) => { r(any(P), x + a, y + b, u, v); r('rgba(200,220,250,.10)', x + a, y + b + v * .55, u, v * .45); };
      r('rgba(16,17,18,.55)', x - .05, y - .04, w + .1, WH + .1); r('#1d1e1f', x, y, w, WH); const a = [.05, w * .36, w * .64], b = [w * .36 - .05, w * .64 - .04, w - .05], t = WH * .73;
      for (let i = 0; i < 3; i++) g(a[i], .05, b[i] - a[i] - .01, t - .08); g(.05, t + .03, w / 2 - .08, WH - t - .08); g(w / 2 + .03, t + .03, w / 2 - .08, WH - t - .08);
      if (f < 3 && r0() < .7) for (let i = 0, k = 2 + (r0() * 3 | 0); i < k; i++) { const u = .1 + r0() * (w - .4); r('rgba(170,190,215,.20)', x + u, y + .06, .05 + r0() * .12, t * (.4 + r0() * .55)); }      // pardalar
      r('#5b6063', x - .05, y - .1, w + .1, .06); if (r0() < .56) glow.push([name, x + .05, y + .05, w - .1, WH - .1, any(['#ffd79c', '#f6c886', '#ffe6bd', '#d9b071', '#a98652']), [w * .36 - .05, w * .64 - .05], t - .05]);
    };
    for (let i = 0; i < 8; i++) into('B' + i, (r, cw, ch) => { coal(r, cw, ch); r('rgba(12,14,16,.34)', -.3, -.3, .36, ch + .6); r('rgba(12,14,16,.20)', cw - .05, -.3, .36, ch + .6); for (let f = 0; f < 5; f++) win(r, .06, f * FH + SILL, cw - .12, f, 'B' + i); });
    into('P', pale); into('Q', (r, cw, ch) => coal(r, cw, ch, 26));
    into('N', (r, cw, ch) => { r(stone, -.3, -.3, cw + .6, ch + .6); for (let i = 0; i < 90; i++) r(r0() < .5 ? 'rgba(255,255,255,.10)' : 'rgba(50,56,60,.09)', r0() * cw, r0() * ch, .3 + r0() * 1.2, .06 + r0() * .3); for (const x of [1.5, 5.5, 9.5]) { r('#2c2d2e', x - .75, .34, 1.5, .5); for (const q of [-.68, -.2, .28]) r(any(['#14253f', '#1a2f50', '#101c30']), x + q, .4, .42, .38); } r('#a3a7a8', -.3, ch - .07, cw + .6, .1); });
    into('R', (r, cw, ch) => { r('#9b9c9b', -.3, -.3, cw + .6, ch + .6); for (let i = 0; i < 60; i++) r(r0() < .5 ? 'rgba(255,255,255,.1)' : 'rgba(60,60,60,.08)', r0() * cw, r0() * ch, 1 + r0() * 2, .4 + r0()); });
    into('D', (r, cw, ch) => {      // to'rt juft shisha eshik, tepasida ko'k oynalar
      r('#17181a', -.3, -.3, cw + .6, ch + .6); const n = 8, w = cw / n; for (let i = 0; i < n; i++) { r(any(['#27405a', '#1f3348', '#2e4d68', '#243c50']), i * w + .04, .08, w - .08, 2.1); r('rgba(190,214,232,.16)', i * w + .04, 1.2, w - .08, .95); r(any(['#2c5290', '#23457e', '#34609f']), i * w + .04, 2.27, w - .08, .56); if (i % 2) r('#cfd5d8', i * w - .03, .95, .06, .55); }
      r('#c9b98f', .3, .9, .5, .7); r('#8c6d4a', 1.8, .1, .4, 1.2); r('#a7b9a0', 4.4, .1, .5, .9);
    });
    into('S', (r, cw, ch) => { r('#17181a', -.3, -.3, cw + .6, ch + .6); for (let i = 0; i < 4; i++) r(any(['#234c9c', '#1b3a70', '#2a5cb8', '#16315e']), i * cw / 4 + .04, .05, cw / 4 - .08, ch - .1); });
    into('G', (r, cw, ch) => { r('#a9abab', -.3, -.3, cw + .6, ch + .6); for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) r(any(['#b3b5b4', '#a5a8a8', '#adafae', '#b8bab8']), i * .6 + .01, j * .6 + .01, .575, .575); });
    into('C', (r, cw, ch) => { r('#d9dbd9', -.3, -.3, cw + .6, ch + .6); for (let x = 0; x < cw; x += 1) r('rgba(90,96,100,.35)', x, -.3, .02, ch + .6); for (let y = 0; y < ch; y += .98) r('rgba(90,96,100,.35)', -.3, y, cw + .6, .02); });
    into('W', (r, cw, ch) => r('#ffffff', -.3, -.3, cw + .6, ch + .6)); into('T', (r, cw, ch) => TONE.forEach((c, i) => r(c, i * 1.6 - (i ? 0 : .3), -.3, 2, ch + .6)));
  }, 48);
  glow.push(['D', .04, .08, 5.82, 2.75, '#ffe2b4', [1, 2, 3, 4, 5, 6, 7].map(i => i * .7375 - .04), 2.12], ['S', .05, .05, 1.45, .35, '#e6bd80', [.7], 9], ['N', 4.82, .4, 1.36, .38, '#c79c62', [.46, .94], 9], ['T', 1.62, 0, 1.56, 1.6, '#fff0cc', [], 9]);
  const lit = wallAtlas(cell, '#000000', into => { for (const [n, x, y, w, h, c, cols, bar] of glow) into(n, r => { r(c, x, y, w, h); r('rgba(80,40,0,.20)', x, y, w, h * .3); for (const q of cols) r('#0a0705', x + q - .03, y, .07, Math.min(h, bar)); if (bar < h) r('#0a0705', x, y + bar, w, .08); }); }, 48, low ? 768 : 1024);
  const { pan, wl, top, solid, thin, rail } = wallKit(s, S, cell);
  const plain = (c, f) => { const n = S.u.length, [u, w] = tone(c); f(S); for (let i = n; i < S.u.length; i += 2) { S.u[i] = u; S.u[i + 1] = w; } }, bx = (c, ...b) => plain(c, o => o.box(...b));
  /* Yo'nalgan devor bo'lagi: old tomonda chapdan o'ngga, orqada teskari */
  const face = (n, a, b, z, y0, y1, back, ou = 0, ov = 0) => back ? wl(n, b, z, a, z, y0, y1, ou, ov) : wl(n, a, z, b, z, y0, y1, ou, ov);
  let shift = 0; const pier = (a, b, z, y0, y1, back) => { const o = back ? -.14 : .14; shift = (shift + 2.3) % 7; face('P', a, b, z + o, y0, y1, back, shift); for (const x of [a, b]) wl('P', ...((x === b) !== !!back ? [x, z + o, x, z] : [x, z, x, z + o]), y0, y1, shift + 1); };

  /* ── Qanotlar: old va orqa devor ── */
  let v = 0; const bays = (x0, q, n, z, back, first = 0) => { let x = x0; for (let i = 0; i <= n; i++) { const w = PW[(i + first) % 2], E = (a, b) => q > 0 ? [a, b] : [-b, -a]; pier(...E(x, x + w), z, F, TW, back); x += w; if (i < n) { face('B' + (v = (v + 3) % 8), ...E(x, x + BAY), z, F, TW, back); x += BAY; } } return x; };
  for (const q of [-1, 1]) { bays(HR, q, 7, 0); bays(0, q, 10, ZB, true, 1);
    const E = (a, b) => q > 0 ? [a, b] : [-b, -a], x = q * H, side = (z0, z1, n, y0, y1, u = 0) => q > 0 ? wl(n, x, z1, x, z0, y0, y1, u) : wl(n, x, z0, x, z1, y0, y1, u);      // yon devor: oq suvoq o'rtasida bitta derazali tasma
    side(ZB, -8.8, 'P', F, TW, 1); side(-8.8, -8.8 + BAY, 'B' + (q > 0 ? 2 : 5), F, TW); side(-8.8 + BAY, 0, 'P', F, TW, 4); side(ZB, 0, 'N', 0, F);
    // Kursi va chiqiqning yoni
    face('N', ...E(HR, H), .12, 0, F, false, q > 0 ? 0 : 2); q > 0 ? wl('P', HR, ZR, HR, 0, F, TR) : wl('P', -HR, 0, -HR, ZR, F, TR); bx(stone, ...E(HR, H + .12), F - .03, F + .03, 0, .2); bx(stone, ...E(H, H + .12), F - .03, F + .03, ZB, .2);
    // Karniz: uch pog'onali to'q hoshiya
    for (const [y0, y1, o] of [[TW, TW + .28, .16], [TW + .28, TW + .5, .3], [TW + .5, TW + .78, .46]]) { bx(trim, ...E(HR, H + o), y0, y1, -.25, o); bx(trim, ...E(H - .25, H + o), y0, y1, ZB - o, -.25); bx(trim, ...E(0, H + o), y0, y1, ZB - o, ZB + .25); }
    for (const [y0, y1, o] of [[TR, TR + .3, .16], [TR + .3, TR + .52, .3], [TR + .52, TR + .82, .46]]) { bx(trim, ...E(0, HR + o), y0, y1, ZR - .3, ZR + o); bx(trim, ...E(HR - .3, HR + o), y0, y1, -3, ZR - .3); }
    bx('#8f9293', ...E(HR - .3, HR), RY, TR + .1, -3, 0); solid(...E(HR, H), ZB, .1, TW + .7);
  }
  face('N', -H, H, ZB - .1, 0, F, true); top('R', -H, H, ZB, 0, RY + .02); top('R', -HR, HR, -3, ZR, TR + .3); bx('#8f9293', -HR, HR, RY, TR + .3, -3.05, -3); solid(-HR, HR, ZB, ZR, TR + .7);
  for (const [x, z, w, d, h] of [[-15, -11, 5.4, 4, 2.6], [16, -10.5, 5.4, 4, 2.6]]) { bx('#c9cccb', x, x + w, RY, RY + h, z, z + d); bx(trim, x - .15, x + w + .15, RY + h, RY + h + .18, z - .15, z + d + .15); } for (let i = 0; i < 6; i++) bx('#a8adb0', -26 + i * 10.4, -25.1 + i * 10.4, RY, RY + .8, -4.6, -3.9);

  /* ── O'rtadagi chiqiq: ko'k shisha, oq maydonlar, yon tomonlarda to'q taxtalar va tirqish derazalar ── */
  const GX = 2.95, BX = 6.12, GT = F + 4 * FH + SILL + WH + .22, KT = 5.62;      // shisha yarim eni, to'q taxta boshi, shisha tepasi, soyabon tepasi
  face('P', -HR, HR, ZR, GT + .02, TR, false, 0, 16.2);
  for (const q of [-1, 1]) { const E = (a, b) => q > 0 ? [a, b] : [-b, -a]; face('P', ...E(GX, BX), ZR, F, GT + .02, false, q > 0 ? 0 : 5);
    let hi = GT; for (let f = 4; f >= -1; f--) {      // tirqish deraza, ostida bo'rtgan taxta
      const slit = F + f * FH + SILL + WH + .1, lo = f >= 0 ? slit - .36 : F; if (f === 4) face('P', ...E(BX, HR), ZR, slit, GT + .02, false, 3);
      if (f < 4) { const y0 = f >= 0 ? slit : F, y1 = hi, z1 = ZR + .34, [a, b] = E(BX, HR); face('Q', a, b, z1, y0, y1, false, f + 2, f * 1.7 + 2); wl('Q', a, ZR, a, z1, y0, y1); wl('Q', b, z1, b, ZR, y0, y1); bx('#3a3c3d', a, b, y1 - .03, y1, ZR, z1); bx(trim, a, b, y0, y0 + .03, ZR, z1); }
      if (f >= 0) { face('S', ...E(BX, HR), ZR + .02, lo, slit); hi = lo; } }
  }
  const pw = GX / 3, ph = (GT - KT + .6) / 8; { const u = pw / 2, w = ph / 2; gl.quad([-GX, KT - .6, ZR + .06], [GX, KT - .6, ZR + .06], [GX, GT, ZR + .06], [-GX, GT, ZR + .06], [u, w], [u + 6 * pw, w], [u + 6 * pw, w + 8 * ph], [u, w + 8 * ph]); }      // yarim katak siljish: tunda har tavaqa alohida yonadi
  bx(trim, -GX - .05, GX + .05, GT - .02, GT + .06, ZR, ZR + .12); for (const x of [-GX, GX]) bx(trim, x - .04, x + .04, KT, GT, ZR, ZR + .1);
  face('N', -HR - .2, HR + .2, ZR + .4, 0, F); for (const q of [-1, 1]) wl('N', ...(q > 0 ? [HR + .2, ZR + .4, HR + .2, 0] : [-HR - .2, 0, -HR - .2, ZR + .4]), 0, F); bx(stone, -HR - .2, HR + .2, F - .04, F + .03, ZR, ZR + .46);

  /* ── Kirish: to'q soyabon, ikki ustun, oq yon devorlar va shisha eshiklar ── */
  const ZK = ZR + 2.7, KX = 3.95, KB = 4.55, z0 = ZR + .4;
  bx(trim, -KX, KX, KB + .14, KT - .12, ZR, ZK); bx('#262829', -KX - .1, KX + .1, KT - .16, KT, ZR, ZK + .1); bx('#e9ebea', -KX - .03, KX + .03, KB, KB + .14, ZR, ZK + .03); pan('C', [-KX + .1, KB - .01, ZR], [1, 0, 0], [0, 0, 1], 2 * KX - .2, ZK - ZR - .05);
  face('D', -GX, GX, ZR + .05, F, F + 2.9); bx('#dfe2e0', -GX, GX, F + 2.9, KB, ZR, ZR + .5); bx(trim, -GX, GX, F + 2.84, F + 2.92, ZR, ZR + .14);
  for (const q of [-1, 1]) { const E = (a, b) => q > 0 ? [a, b] : [-b, -a]; bx('#dfe2e0', ...E(GX, GX + .62), F, KB, ZR, ZR + .62); bx(trim, ...E(KX - .34, KX - .06), F, KB, ZK - .34, ZK - .06); thin(...E(KX - .34, KX - .06), ZK - .34, ZK - .06, 5); }
  for (const x of [-2, 0, 2]) plain('#fff0cc', o => o.add(new THREE.CircleGeometry(.17, 10), mat4(x, KB - .03, ZR + 1.7, 1, 1, 1, Math.PI / 2)));

  /* ── Zinapoya: o'n pog'ona, uch tomonga yoyilgan ── */
  const LX = 4, LZ = ZR + 3.2, N = 10, TX = .2, TZ = .3, RI = F / N;
  top('G', -LX, LX, z0, LZ, F);
  for (let i = 1; i < N; i++) { const y = F - i * RI, x = LX + i * TX, z = LZ + i * TZ; bx(i % 2 ? '#7d8182' : '#898d8e', -x, x, y - RI, y, z0, z); bx('#d0d2d0', -x, x, y - .025, y + .004, z - .06, z + .01); }
  bx('#7d8182', -LX, LX, F - RI, F - .004, z0, LZ);

  /* ── Pandus: devor yonida pastga tushib, orqaga qaytadi; metall tutqichlar ── */
  const A0 = -LX, A1 = -13.4, A2 = -14.9, B1 = -6.1, MID = .74, ZA = z0 + 1.45, ZC = z0 + 2.95, yA = x => lerp(F, MID, (A0 - x) / (A0 - A1)), yB = x => lerp(MID, 0, (x - A1) / (B1 - A1));
  { const flat = (c, ...p) => plain(c, o => o.quad(...p, [0, 0], [0, 0], [0, 0], [0, 0])), slab = (xa, xb, ya, yb, za, zb) => { const c = '#a6a9a9', w = '#989c9d'; flat(c, [xa, ya, zb], [xb, yb, zb], [xb, yb, za], [xa, ya, za]); flat(w, [xa, 0, zb], [xb, 0, zb], [xb, yb, zb], [xa, ya, zb]); flat(w, [xb, 0, za], [xa, 0, za], [xa, ya, za], [xb, yb, za]); };
    slab(A1, A0, MID, F, z0, ZA); slab(A1, B1, MID, 0, ZA, ZC); bx('#a6a9a9', A2, A1, 0, MID, z0, ZC); }
  const tube = (x0, y0, za, x1, y1, zb, r = .045) => { const d = [x1 - x0, y1 - y0, zb - za], l = Math.hypot(...d), sz = Math.abs(d[2]) > .01; s.put('cyl', x0, y0, za, r, l, r, steel, { shadow: false, ...(sz ? { rx: Math.PI / 2 * Math.sign(d[2]) } : { rz: Math.atan2(d[1], d[0]) - Math.PI / 2 }) }); };
  const guard = (x0, x1, f, z) => { const n = Math.max(1, Math.round(Math.abs(x1 - x0) / 1.9)); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); s.put('cyl', x, f(x), z, .06, 1, .06, steel, { shadow: false }); } for (const h of low ? [1, .5] : [1, .72, .44]) tube(x0, f(x0) + h, z, x1, f(x1) + h, z); rail([x0, z], [x1, z], .16, 2.4); };
  guard(A1, A0, yA, ZA); guard(A1, B1, yB, ZC - .06); guard(A2, A1, () => MID, z0 + .06); guard(A2, A1, () => MID, ZC - .06); for (const h of [1, .5]) tube(A2, MID + h, z0 + .06, A2, MID + h, ZC - .06); rail([A2, z0], [A2, ZC], .16, 2.4);
  platform(s, 18, (a, d) => {
    if (d < z0 - .2 || d > LZ + N * TZ || a < A2 || a > LX + N * TX) return 0;
    const k = Math.max(0, Math.ceil((Math.abs(a) - LX) / TX), Math.ceil((d - LZ) / TZ)), y = k < N ? F - k * RI : 0; if (a > A0 || d > ZC) return y;
    return Math.max(y, a < A1 ? MID : d < ZA ? yA(a) : a < B1 ? yB(a) : 0);
  });
  for (const [a, b, c, d] of [[-LX - 1.6, LX + 1.6, z0, LZ + 2.6], [A2, A0, z0, ZC]]) addCollider(...s.world((a + b) / 2, (c + d) / 2), (b - a) * M, (d - c) * M, s.rot, -.1, (F + .4) * M, 'zina');

  /* ── Tomdagi yozuv: oq hoshiyali ko'k harflar va qalqon belgi, temir romda ── */
  const words = [['OSIYO', -18.3, -10.9], ['XALQARO', -9.35, 2.15], ['UNIVERSITETI', 3.6, 21.2]], X0 = -22.1, X1 = 21.5, YL = TR + .98, LH = 1.62, ZL = ZR + .36;
  { const px = low ? 1536 : 3072, k = px / (X1 - X0), ph = Math.round(3.2 * k), c = canvasOf(px, ph), g = c.getContext('2d'), Y = y => ph - (y - YL + .35) * k, X = x => (x - X0) * k; g.lineJoin = 'round';
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `700 ${LH / .69 * k}px "Noto Serif", Cambria, Georgia, "Times New Roman", serif`;
    for (const [t, a, b] of words) { const m = g.measureText(t).width; g.save(); g.translate(X(a), Y(YL + .06)); g.scale((b - a) * k / m, 1); g.strokeStyle = '#f4f6fa'; g.lineWidth = .26 * k; g.strokeText(t, 0, 0); g.fillStyle = ink; g.fillText(t, 0, 0); g.restore(); }
    // Qalqon: globus, dafna chambari va OXU
    const cx = X(-20.5), shield = e => { const w = (1.32 - e) * k, y0 = Y(YL + 2.55 - e), y1 = Y(YL + 2.05 - e * .6), y2 = Y(YL + .42), y3 = Y(YL - .25 + e); g.beginPath(); g.moveTo(cx, y0); g.lineTo(cx + w, y1); g.lineTo(cx + w * .97, y2); g.quadraticCurveTo(cx + w * .8, lerp(y2, y3, .45), cx, y3); g.quadraticCurveTo(cx - w * .8, lerp(y2, y3, .45), cx - w * .97, y2); g.lineTo(cx - w, y1); g.closePath(); g.fill(); };
    g.fillStyle = '#2a3560'; shield(0); g.fillStyle = '#f4f6fa'; shield(.07); g.fillStyle = '#26337f'; shield(.15);
    const gy = Y(YL + 1.5); g.strokeStyle = g.fillStyle = '#f4f6fa'; g.lineWidth = .045 * k; g.beginPath(); g.arc(cx, gy, .46 * k, 0, 7); g.stroke(); for (const e of [.16, .34]) { g.beginPath(); g.ellipse(cx, gy, e * k, .46 * k, 0, 0, 7); g.stroke(); } for (const o of [-.22, 0, .22]) { const w = Math.sqrt(.46 ** 2 - o * o); g.beginPath(); g.moveTo(cx - w * k, gy + o * k); g.lineTo(cx + w * k, gy + o * k); g.stroke(); }
    for (let i = 0; i < 22; i++) { const a = lerp(-.35, 3.49, i / 21), x = cx + Math.cos(a) * .72 * k, y = gy + Math.sin(a) * .72 * k; g.save(); g.translate(x, y); g.rotate(a + (i < 11 ? .7 : -.7)); g.beginPath(); g.ellipse(0, 0, .13 * k, .045 * k, 0, 0, 7); g.fill(); g.restore(); }
    g.textAlign = 'center'; g.font = `700 ${.46 * k}px "Noto Serif", Cambria, Georgia, serif`; g.fillText('O X U', cx, Y(YL + .26));
    const t = pixelTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; const W = X1 - X0, XM = -10.2, y0 = YL - .35;
    for (const [z, col] of [[.0, '#30343c'], [.12, '#ffffff']]) { const T = new Sheet(); for (const [a, b, o] of [[X0, XM, .3], [XM, X1, ZL]]) { const u = (a - X0) / W, v = (b - X0) / W; const P = [[a, y0, z + o], [b, y0, z + o], [b, y0 + 3.2, z + o], [a, y0 + 3.2, z + o]], U = [[u, 0], [v, 0], [v, 1], [u, 1]]; T.quad(...P, ...U); if (!z) T.quad(...P.reverse(), ...U.reverse()); }
      const m = T.mesh(s, oq(t, { alphaTest: .42, color: col, userData: { pane: false, tun: col === '#ffffff' ? 2.2 : 1 }, ...(z ? {} : { emissiveIntensity: 0 }) })); m.castShadow = false; m.name = 'osiyo-yozuv'; }
    const leg = x => { const z = x < XM ? .22 : ZL - .08; for (const [a, b] of [[x - .28, x], [x + .28, x]]) tube(a, TW + .75, z - .5, b, YL + .5, z - .5, .07); tube(x, YL + .5, z - .5, x, YL + .5, z, .06); }; for (const x of [-21.3, -19.7, -17.8, -14.6, -11.6, 9.6, 12, 14.6, 17.6, 20.6]) leg(x); for (const [, a, b] of words) for (const h of [.35, .95]) tube(a, YL + h, (a < XM ? .3 : ZL) - .06, b, YL + h, (a < XM ? .3 : ZL) - .06, .05); }

  /* ── Sahn: maysa ustida yosh daraxtlar va chiroqlar ── */
  const G = ['#6f8f42', '#7f9c4b', '#5f8440']; let i = 0; for (const [a, b] of [[13.6, 29], [-28.8, -17.6]]) for (let x = a; x < b; x += 3.7, i++) { const h = 3 + r0() * .9, z = 7.9 + r0() * .4; s.put('trunk', x, 0, z, .2, h * .5, .2, '#75644e').put('crown', x, h * .66, z, h * .62, h * .66, h * .62, G[i % 3], { ry: x }); addCollider(...s.world(x, z), .4 * M, .4 * M, 0, -.1, 2.2 * M, 'thin'); }
  for (const x of [-16, 9.6, 21.4, -23.2]) { s.put('cyl', x, 0, 9.9, .12, 3.7, .12, steel, { shadow: false }).put('ball', x, 3.86, 9.9, .46, .46, .46, '#f7f7f1', { mat: 'glow', shadow: false }); addCollider(...s.world(x, 9.9), .3 * M, .3 * M, s.rot, -.1, 3.8 * M, 'thin'); }

  S.mesh(s, new THREE.MeshLambertMaterial({ map, vertexColors: true, color: new THREE.Color(1.24, 1.24, 1.26), emissiveMap: lit, emissive: '#ffffff', emissiveIntensity: 0, userData: { tun: 'deraza' } })).name = 'osiyo';
  gl.mesh(s, glossy({ roughness: .1, metalness: .1, side: THREE.DoubleSide, emissive: '#0e419a', emissiveIntensity: .46, map: cellTexture(low ? 768 : 1536, low ? 384 : 768, 23 * pw, 11 * ph, (g, W, V) => {      // ko'zgudek ko'k shisha: tepada osmon, pastda uylar aksi
    const w = W * 6 / 23, h = V * 8 / 11; g.fillStyle = '#1c4296'; g.fillRect(0, 0, W, V); g.translate(W * .5 / 23, V * 2.5 / 11);
    const r = makeRng(157), q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#1b4298'); q.addColorStop(.45, '#234fa8'); q.addColorStop(.72, '#2e5fae'); q.addColorStop(1, '#264c8c'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.fillStyle = '#152c50'; g.fillRect(0, h * .80, w * .33, h); g.fillRect(w * .84, h * .62, w, h); g.beginPath(); g.moveTo(0, h * .8); g.lineTo(w * .16, h * .755); g.lineTo(w * .36, h * .8); g.fill(); g.fillStyle = 'rgba(214,228,244,.75)'; g.beginPath(); g.moveTo(w * .84, h * .64); g.quadraticCurveTo(w * .7, h * .84, w * .8, h * .97); g.lineTo(w * .84, h * .97); g.fill(); g.fillStyle = '#1b3a66'; g.fillRect(w * .33, h * .9, w * .51, h * .1);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { g.fillStyle = r() < .5 ? `rgba(255,255,255,${r() * .07})` : `rgba(6,16,48,${r() * .16})`; g.fillRect(i * w / 6, j * h / 8, w / 6, h / 8); } g.fillStyle = '#1b1c1e'; for (let i = 0; i <= 6; i++) g.fillRect(i * w / 6 - w * .004, 0, w * .008, h); for (let j = 0; j <= 8; j++) g.fillRect(0, j * h / 8 - w * .004, w, w * .008);
  }) }, .2));

  buildGaz();
}

/* Universitet janubidagi gaz yonilg'i shoxobchasi: ustunli soyabon, uchta gaz ustuni, yozuv */
function buildGaz() {
  const s = new Site(-341.4, 556.7, -5.4), W = 13, D = 5.2, y = 5, blue = '#1f5fb4', white = '#eef1f2';
  s.put('box', 0, y, 0, 2 * W, .75, 2 * D, white).put('box', 0, y + .16, 0, 2 * W + .1, .42, 2 * D + .1, blue, { shadow: false }).put('box', 0, y - .04, 0, 2 * W - .3, .04, 2 * D - .3, '#dfe3e5', { shadow: false });
  for (const x of [-9, 0, 9]) for (const q of [-1, 1]) { const z = q * 3; s.put('cyl', x, 0, z, .42, y, .42, '#d5dadd'); addCollider(...s.world(x, z), .5 * M, .5 * M, s.rot, -.1, y * M, 'thin'); }
  for (const x of [-9, 0, 9]) { s.put('box', x, 0, 0, 3.4, .18, 1.2, '#b9bcbc').put('box', x, .18, 0, 1.1, 1.75, .6, white, { solid: true }).put('box', x, 1.2, 0, .86, .5, .64, '#1b2730', { shadow: false }).put('box', x, 1.93, 0, 1.1, .3, .64, blue, { shadow: false }); }
  for (const [z, ry] of [[D + .08, 0], [-D - .08, Math.PI]]) plaque(s, 9.6, .62, 0, y + .375, z, ry, (g, w, h) => { g.fillStyle = blue; g.fillRect(0, 0, w, h); write(g, "GAZ YONILG'I SHOXOBCHASI", w * .03, h * .54, h * .66, '#ffffff', 1, undefined, w * .94); }, 768);
}
