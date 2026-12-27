/* ════════════════════════════════════════════════════════════════════
   13d. T1 trolleybusi (Urganch — Xiva): suratdagi yashil 12 metrli Yutong.
   Kuzov yuzasi bitta suratga chiziladi, tom jihozlari, g'ildirak va salon oddiy bo'laklardan. Old +Z, eshiklar −X tomonda, metrda
   ════════════════════════════════════════════════════════════════════ */
const TRL = { w: 1.275, zf: 5.72, zr: -5.87, df: .28, dr: .13, top: 3.24, low: .28, glass: [1.34, 2.60],
  // balandlik, yonga torayish, old va orqa yuzning orqaga yotishi
  rows: [[.28, .05, .05, .02], [.56, 0, 0, 0], [1.02, 0, 0, 0], [1.34, 0, .02, 0], [2.60, .03, .12, .02], [2.96, .05, .17, .03], [3.10, .12, .24, .06], [3.24, .30, .40, .14]],
  // suratdagi joylar: x, y, piksel/metr
  right: [0, 0, 88], left: [0, 264, 88], front: [0, 530, 150], rear: [434, 530, 120], sign: [434, 900, 24, 300],
  // shtangalar: tomdagi o'rni, uzunligi, simlar balandligi va oralig'ining yarmi
  rod: { x: .30, y: 3.70, z: -.30, L: 6 }, wire: 7.25, gap: .30 };

function trolleyCar({ L, W, ax, R = .48 }, lite = false) {
  const { w, zf, zr, df, dr, rows, top, glass } = TRL, F = bowOf(w, df), B = bowOf(w, dr), parts = [], DARK = '#15171a', GREEN = '#2c9f61', M4 = mat4, V = [], U = [], S = [], I = [], NF = 14;
  const lean = y => { let i = 1; while (i < rows.length - 1 && rows[i][0] < y) i++; const t = clamp((y - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]), 0, 1); return [1, 2, 3].map(k => lerp(rows[i - 1][k], rows[i][k], t)); };
  const face = (s, y, out = 0) => { const [x, z] = F.at(s), l = lean(y); return [x * (1 - l[0] / w), y, zf + z * (1 - l[1] / df) + out]; };
  const uv = (r, a, y) => [(r[0] + a * r[2]) / 1024, 1 - (r[1] + (top - y) * r[2]) / 1024];
  const grid = (n, ys, P, T, sign = 0, skip = null) => { const o = V.length / 3; for (const y of ys) for (let i = 0; i <= n; i++) { V.push(...P(i / n, y)); U.push(...T(i / n, y)); S.push(sign); } for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < n; i++) { if (skip?.(i, j)) continue; const a = o + j * (n + 1) + i, d = a + n + 1; I.push(a, a + 1, d + 1, a, d + 1, d); } };
  const Y = rows.map(r => r[0]), wall = (s, z, y) => [s * (w - lean(y)[0]), y, z];
  grid(1, Y, (t, y) => wall(-1, lerp(zr, zf, t), y), (t, y) => uv(TRL.right, t * (zf - zr), y));
  grid(1, Y, (t, y) => wall(1, lerp(zf, zr, t), y), (t, y) => uv(TRL.left, t * (zf - zr), y));
  grid(NF, Y, (t, y) => face((t * 2 - 1) * F.A, y), (t, y) => uv(TRL.front, t * 2 * F.A, y), 0, (i, j) => j === 3 && i > 0 && i < NF - 1);
  grid(8, Y, (t, y) => { const [x, z] = B.at((1 - t * 2) * B.A), l = lean(y); return [x * (1 - l[0] / w), y, zr - z * (1 - l[2] / dr)]; }, (t, y) => uv(TRL.rear, t * 2 * B.A, y));
  { const [x, y, h, wd] = TRL.sign; grid(6, [2.665, 2.875], (t, v) => face((t * 2 - 1) * .87, v, .012), (t, v) => [(x + 1 + t * (wd - 2)) / 1024, 1 - (y + (v > 2.8 ? .5 : h - .5)) / 1024], 1); }      // peshonadagi yo'nalish yozuvi
  const skin = new THREE.BufferGeometry(); skin.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); skin.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); skin.setAttribute('aSign', new THREE.Float32BufferAttribute(S, 1)); skin.setIndex(I); skin.computeVertexNormals();
  const pane = []; for (let i = 1; i < NF - 1; i++) { const a = (i / NF * 2 - 1) * F.A, b = ((i + 1) / NF * 2 - 1) * F.A; pane.push([face(a, glass[0]), face(b, glass[0]), face(b, glass[1]), face(a, glass[1])]); }
  // Tom: orqadan oldga ko'ndalang tasmalar
  const roof = [], edge = [...[0, .5, .8, 1].map(t => { const [x, z] = B.at(t * B.A); return [x * (1 - .30 / w), zr - z * (1 - .14 / dr)]; }), ...[1, .85, .6, .3, 0].map(t => { const p = face(t * F.A, top); return [p[0], p[2]]; })];
  for (let i = 1; i < edge.length; i++) { const [a, z0] = edge[i - 1], [b, z1] = edge[i]; roof.push([[-b, top, z1], [b, top, z1], [a, top, z0], [-a, top, z0]]); }
  parts.push({ geo: quads(roof), color: GREEN });
  const pod = (list, pw, color) => { const cut = ([z, h]) => [[-pw, 0], [-pw * .96, h * .7], [-pw * .78, h], [pw * .78, h], [pw * .96, h * .7], [pw, 0]].map(([x, y]) => [x, top - .01 + y, z]), q = []; for (let i = 1; i < list.length; i++) { const a = cut(list[i - 1]), b = cut(list[i]); for (let j = 0; j < 5; j++) q.push([a[j], b[j], b[j + 1], a[j + 1]]); } parts.push({ geo: quads(q), color }); };
  pod([[.95, 0], [1.05, .24], [3.35, .22], [3.85, 0]], .84, '#dfe3e2'); pod([[-5.30, 0], [-5.15, .26], [-1.75, .28], [-1.6, 0]], .86, '#cfd5d4');      // konditsioner va akkumulyator qutilari
  for (const z of ax) for (const s of [-1, 1]) {
    parts.push({ geo: new THREE.CylinderGeometry(R, R, .28, lite ? 9 : 18, 1, lite).rotateZ(Math.PI / 2), m: M4(s * (w - .13), R, z), color: '#141517' });
    for (const [r, c, o] of lite ? [[.30, '#c9ced1', .02]] : [[.32, '#c3c9cc', .018], [.23, '#50565b', .022], [.195, '#b4babe', .026], [.085, '#e0e4e6', .032]]) parts.push({ geo: new THREE.CircleGeometry(r, lite ? 7 : 16).rotateY(s * Math.PI / 2), m: M4(s * (w + o), R, z), color: c });
  }
  for (const s of [-1, 1]) parts.push(boxAt(.13, .50, .05, s * 1.06, 1.02, -L / 2 + .035, '#ffffff', { tint: 2 }));
  // Shtanga tayanchi: tomdagi rama va ikki burilma ustuncha
  const T = TRL.rod; parts.push(boxAt(1.15, .10, 1.05, 0, top + .09, T.z + .05, '#3b4045')); for (const s of [-1, 1]) parts.push(boxAt(.16, T.y - top - .08, .20, s * T.x, (T.y + top + .08) / 2, T.z, '#2a2e32'));
  if (lite) { parts.push({ geo: quads(pane), color: '#27323a' }); return { geo: tagged(parts) }; }
  const on = (s, y) => face(s, y, .035), rod = (a, b, r, c = DARK) => parts.push(bone(a, b, r, r, c));
  for (const s of [-1, 1]) parts.push(boxAt(.05, .05, 1.2, s * .30, top + .33, -4.85, '#2a2e32'));      // tushirilgan shtanga ilgagi
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) parts.push(boxAt(.02, .08, .30, s * .82, top + .10, 2.9 - i * .40, '#3a4046'));
  for (const [a, b, c, d] of [[-.95, 1.27, -.22, 1.46], [.95, 1.27, .22, 1.46]]) { rod(on(a, b), on(c, d), .02); rod(on(c * 2.7, d - .02), on(c * .1, d + .06), .013); }
  for (const s of [-1, 1]) {                       // osma qora ko'zgular
    const x = s * 1.47; rod([s * 1.16, 2.82, 5.72], [x, 2.76, 5.86], .028); rod([x, 2.76, 5.86], [x, 2.50, 5.86], .026);
    parts.push(boxAt(.17, .62, .20, x, 2.24, 5.84, '#24272b'), boxAt(.13, .54, .01, x, 2.24, 5.735, '#8fa3b0'));
  }
  // Salon: pol, haydovchi paneli, o'rindiqlar, tutqichlar
  const YEL = '#e3cf1e', seats = [[.64, 1.0, 4.62, 1]]; for (const z of [2.15, 1.3, .45, -.4, -1.25, -4.2, -5.0]) { seats.push([.82, .80, z, 0]); if (Math.abs(z) > .7 && z > -3) seats.push([-.82, .80, z, 0]); }
  parts.push({ geo: quads([[[-1.22, .36, 5.6], [1.22, .36, 5.6], [1.22, .36, -5.8], [-1.22, .36, -5.8]]]), color: '#3a3e42' }, boxAt(2.0, .46, .42, 0, 1.08, 5.50, '#1b1e22'), boxAt(.62, .16, .34, .62, 1.38, 5.32, '#24282d', { rx: -.3 }), boxAt(.05, .8, .9, .20, .95, 4.62, '#30353b'), boxAt(1.0, .62, .05, .70, .70, 4.10, '#30353b'));
  for (const [x, y, z] of seats) parts.push(boxAt(.44, .1, .44, x, y - .06, z, '#2d7f58'), boxAt(.44, .66, .1, x, y + .26, z - .25, '#2d7f58'));
  parts.push({ geo: new THREE.TorusGeometry(.21, .018, 5, 14), m: M4(.64, 1.48, 5.02, 1, 1, 1, -.75), color: DARK });
  for (const z of [3.8, 1.75, 0, -1.7]) for (const x of [-.42, .42]) rod([x, .36, z], [x, 2.75, z], .02, YEL); for (const x of [-.42, .42]) rod([x, 2.4, 3.8], [x, 2.4, -3.2], .018, YEL);
  return { geo: tagged(parts), skin, axles: ax, glass: quads(pane), seats, hw: W / 2 * M, hl: L / 2 * M, ax: (ax[0] - ax[1]) / 2 * M };
}

/* Trolleybus surati: ikki yon, old, orqa va yo'nalish yozuvlari. Chizish metrda, y — yuqoriga */
function trolleyPaint(signs, ax) {
  const q = quality.tex < 1 ? 1 : 2, c = canvasOf(1024 * q), g = c.getContext('2d'), { top, low, zf, zr, glass } = TRL, A = bowOf(TRL.w, TRL.df).A, Ar = bowOf(TRL.w, TRL.dr).A, FONT = 'Rubik, sans-serif', { rect, frame, disc, line, soft, text, grad, plate } = brush(g);
  const green = () => grad(low, top, '#17683c', '#1d8149', '#27985a', '#2aa05f', '#37b06e'), black = () => grad(.7, 3, '#0a0c0e', '#0d1013', '#12161a');
  const area = ([x, y, s], w, fn) => { g.save(); g.setTransform(q, 0, 0, q, 0, 0); g.beginPath(); g.rect(x, y - 1.5, w * s, (top - low) * s + 3); g.clip(); g.transform(s, 0, 0, -s, x, y + top * s); g.fillStyle = green(); g.fillRect(-1, 0, w + 2, 4); fn(); g.restore(); };
  const sqb = (x, y, s) => { g.strokeStyle = '#e4ebee'; g.lineWidth = .055 * s; g.beginPath(); g.ellipse(x, y + .30 * s, .12 * s, .17 * s, 0, .5, 6.0); g.stroke(); line([[x + .02 * s, y + .19 * s], [x + .13 * s, y + .12 * s]], '#e4ebee', .05 * s); text('SQB', x, y - .06 * s, .24 * s, '#e4ebee', '700|' + FONT); };
  for (const right of [true, false]) area(right ? TRL.right : TRL.left, zf - zr, () => {
    const X = z => right ? z - zr : zf - z, P = list => list.map(([z, y, r]) => [X(z), y, r]), box = (z0, z1, y0, y1, c, r) => rect(Math.min(X(z0), X(z1)), y0, z1 - z0, y1 - y0, c, r), hollow = (z0, z1, y0, y1, c, w, r) => frame(Math.min(X(z0), X(z1)), y0, z1 - z0, y1 - y0, c, w, r), up = (z, y0, y1, c = '#23292f', w = .018) => line([[X(z), y0], [X(z), y1]], c, w);
    // Qora oyna: orqada tekis, oldingi g'ildirakdan keyin pastga tushadi. Oldingi burchak yashil qoladi
    soft(P([[-5.78, 1.26, .05], [3.42, 1.26, .34], [3.74, .78, .24], [5.40, .78, .14], [5.44, 2.97, .42], [-5.78, 2.97, .08]]), black());
    line([[X(-5.7), 1.285], [X(3.2), 1.285]], '#2d353b', .012); for (const z of [-4.9, -3.5, -2.1, -.7, .7, 2.0, 3.4]) up(z, 1.3, 2.94); for (const [a, b] of [[-4.7, -3.7], [-1.9, -.9], [.9, 1.8]]) hollow(a, b, 2.42, 2.86, '#252c33', .02, .05);
    for (const [a, b] of [[-4.7, -3.8], [-3.3, -2.4], [-1.8, -1.0], [.9, 1.7], [2.2, 3.1]]) { g.fillStyle = grad(1.4, 2.4, '#141a1f', '#1a2229'); g.fillRect(Math.min(X(a), X(b)), 1.38, b - a, .95); }
    line([[X(zr), 3.06], [X(zf), 3.06]], '#1b6f43', .02); line([[X(zr), .60], [X(3.6), .60]], '#17683d', .014); for (const z of [-4.6, -1.6, 0, 1.6]) up(z, .32, 1.2, '#1a7043', .012); box(zr, zf, low, .34, '#14181a');
    for (const z of ax) { disc(X(z), .47, .62, '#1a6e42'); disc(X(z), .47, .585, '#08090b'); }
    sqb(X(2.62), 2.02, 1.15);
    if (right) {
      for (const [a, b, n] of [[4.40, 5.42, 1], [-.72, .60, 2], [-5.15, -3.86, 2]]) {      // uch eshik
        box(a, b, .345, 2.70, '#050608', .03); hollow(a, b, .36, 2.69, '#343b41', .03, .03); const w = (b - a) / n;
        for (let i = 0; i < n; i++) { const z = a + w * i; g.fillStyle = grad(.46, 2.6, '#0c1518', '#16262c', '#2b4149'); g.fillRect(X(z) + .08, .46, w - .16, 2.12); line([[X(z) + (i ? .13 : w - .13), .95], [X(z) + (i ? .13 : w - .13), 1.75]], '#d9c61a', .035); }
        if (n === 2) up((a + b) / 2, .42, 2.66, '#3a4147', .05);
      }
      box(2.25, 3.95, 2.60, 2.86, '#1c1f22', .02); text('T1  URGANCH — XIVA', X(3.1), 2.725, .15, '#ff8a2a', '700|' + FONT); disc(X(4.18), 1.12, .055, '#f2a516');
    } else { box(4.32, 5.30, 1.30, 2.66, '#17232a', .08); hollow(4.32, 5.30, 1.30, 2.66, '#343b41', .025, .08); up(4.84, 1.32, 2.64, '#343b41', .03); for (const z of [-5.52, -5.06]) { box(z, z + .34, .46, 1.02, '#0b0d0f', .02); for (let i = 0; i < 6; i++) box(z + .03, z + .31, .52 + i * .08, .55 + i * .08, '#1f2529'); } hollow(-1.4, -.4, .66, 1.12, '#1a7043', .014, .02); }
    for (const z of [1.9, -.95, -4.05]) box(z, z + .12, .40, .45, '#e0661a', .015); g.save(); g.translate(X(-3.0), 2.72); text('ELEKTR TRANSPORT', 0, 0, .12, '#8fd9ae', '600|' + FONT); g.restore();
  });

  area(TRL.front, A * 2, () => {
    g.translate(A, 0); const both = fn => { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); fn(s); g.restore(); } }, E = 1.215;
    soft([[-E, .60, .05], [E, .60, .05], [E, 3.02, .26], [-E, 3.02, .26]], black()); rect(-.90, 2.645, 1.80, .25, '#3d4145', .015); for (const s of [-1, 1]) rect(s * 1.06 - .06, 2.93, .12, .02, '#e8edef', .01);
    line([[-E + .02, 1.305], [E - .02, 1.305]], '#aeb7bb', .018); text('Y U T O N G', 0, 1.165, .082, '#98a1a6', '700|' + FONT);
    // Gerb, xrom chiziq va to'rt chiroqli faralar
    disc(0, .87, .098, '#a4adb2'); disc(0, .87, .080, '#23282c'); g.strokeStyle = '#c4ccd0'; g.lineWidth = .022; g.beginPath(); g.arc(0, .855, .045, .3, 2.84); g.stroke(); line([[-.045, .895], [0, .925], [.045, .895]], '#c4ccd0', .02);
    line([[-.84, .985], [-.74, .955], [-.60, .80], [-.50, .762], [.50, .762], [.60, .80], [.74, .955], [.84, .985]], '#b9c2c6', .030); line([[-.72, .93], [-.585, .785], [-.49, .745], [.49, .745], [.585, .785], [.72, .93]], '#5d666b', .014);
    both(() => {
      soft([[.62, .615, .03], [E - .01, .615, .04], [E - .01, 1.0, .05], [.86, 1.0, .06]], '#15181b'); line([[.66, .635], [.87, .975], [E - .04, .975], [E - .04, .635], [.66, .635]], '#8a9398', .014);
      for (const y of [.685, .835]) for (const [x, w] of [[y < .8 ? .76 : .855, .17], [1.02, .15]]) { rect(x, y, w, .115, '#59636a', .02); rect(x + .012, y + .012, w - .024, .091, '#dfe8f2', .015); rect(x + .03, y + .035, w - .06, .045, '#ffffff', .012); }
    });
    line([[-A, .585], [A, .585]], '#1a7a47', .014); plate(0, .445, '90', '019 TBA'); for (const s of [-1, 1]) rect(s * .72 - .08, .36, .16, .05, '#0e1113', .015); rect(-A, low - .02, A * 2, .05, '#14181a');
  });

  area(TRL.rear, Ar * 2, () => {
    g.translate(Ar, 0); soft([[-1.16, 1.40, .1], [1.16, 1.40, .1], [1.16, 3.0, .2], [-1.16, 3.0, .2]], black()); frame(-.98, 1.56, 1.96, .92, '#252c32', .02, .08); rect(-.42, 2.60, .84, .24, '#1c1f22', .02); text('T1', 0, 2.715, .19, '#ff8a2a', '700|' + FONT);
    frame(-.80, .62, 1.60, .66, '#17683c', .016, .05); for (let i = 0; i < 5; i++) rect(-.55, .72 + i * .06, 1.1, .024, '#176038'); rect(-1.35, low, 2.7, .10, '#14181a'); text('YUTONG', 0, 1.33, .07, '#d3dadd', '700|' + FONT);
    for (const s of [-1, 1]) { rect(s * 1.06 - .09, .74, .18, .60, '#1b1e22', .03); rect(s * .95 - .08, .50, .16, .05, '#c6462c', .01); } plate(0, 1.13, '90', '019 TBA');
  });
  g.setTransform(q, 0, 0, q, 0, 0); signs.forEach((s, i) => { const [x, y, h, w] = TRL.sign; g.fillStyle = '#3d4145'; g.fillRect(x, y + i * h, w, h); g.font = `700 ${h * .80}px Rubik, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff6a2c'; g.save(); g.translate(x + w / 2, y + (i + .54) * h); g.scale(Math.min(1.35, (w - 14) / g.measureText(s).width), 1); g.fillText(s, 0, 0); g.restore(); });
  const t = pixelTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t;
}
