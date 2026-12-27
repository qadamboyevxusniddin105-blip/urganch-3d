/* ════════════════════════════════════════════════════════════════════
   13b. trafficAI — haydovchili mashinalar va piyodalar
   Yo'llar ROADS'dan grafga aylanadi (tugun → qism → polosa). Mashina va
   odamlar faqat o'yinchi atrofida yashaydi: uzoqlashgani oldinga ko'chadi.
   Har model bitta InstancedMesh, shuning uchun soni ko'p bo'lsa ham arzon.
   ════════════════════════════════════════════════════════════════════ */

/* mergeGeo + bo'lak belgisi. tint: 0 — o'z rangi, 1 — A rang, 2 — B rang; limb: [qo'l/oyoq turi, bo'g'im, tizza] */
function tagged(parts) {
  const g = mergeGeo(parts), tint = [], limb = [];
  for (const p of parts) for (let i = (p.geo.index ?? p.geo.attributes.position).count; i--;) { tint.push(p.tint ?? 0); limb.push(...(p.limb ?? [0, 0, 0])); }
  g.setAttribute('aTint', new THREE.Float32BufferAttribute(tint, 1));
  if (parts.some(p => p.limb)) g.setAttribute('aLimb', new THREE.Float32BufferAttribute(limb, 3));
  return g;
}
function quads(list) {
  const P = []; for (const [a, b, c, d] of list) P.push(...a, ...b, ...c, ...a, ...c, ...d);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
const boxAt = (w, h, d, x, y, z, color, more = {}) => ({ geo: new THREE.BoxGeometry(w, h, d), m: mat4(x, y, z, 1, 1, 1, more.rx ?? 0, more.ry ?? 0), color, ...more });
/* Ikki nuqta orasidagi silindr: qo'l, oyoq */
function bone(a, b, r0, r1, color, more = {}, seg = 5) {
  const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, seg, 1, true).translate(0, L / 2, 0);
  return { geo: g, m: new THREE.Matrix4().compose(A, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), color, ...more };
}

/* ── Shahar avtobusi (10,2 m): kuzov yuzasi bitta suratga chiziladi, tom, g'ildirak va salon oddiy bo'laklardan.
   Old +Z, eshiklar −X (o'ng) tomonda, metrda ── */
const BUS = { w: 1.24, zf: 4.62, zr: -4.95, df: .48, dr: .15, top: 2.98,
  // balandlik, yonga torayish, old va orqa yuzning orqaga yotishi
  rows: [[.30, .05, .06, .02], [.58, 0, 0, 0], [.95, 0, 0, 0], [1.46, 0, .03, 0], [2.56, .05, .19, .03], [2.76, .07, .24, .04], [2.90, .14, .32, .07], [2.98, .27, .42, .11]],
  // suratdagi joylar: x, y, piksel/metr
  right: [0, 0, 106.8], left: [0, 290, 106.8], front: [0, 580, 158], rear: [480, 580, 124], sign: [480, 926, 24] };
const busBow = d => bowOf(BUS.w, d);
function bowOf(w, d) {                             // old (yoki orqa) yuzning yoyi, uzunligi bo'yicha
  const P = [[-w, 0, 0]]; for (let i = 1; i <= 90; i++) { const a = (i / 45 - 1) * Math.PI / 2, x = w * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** (2 / 2.6), z = d * Math.max(0, Math.cos(a)) ** (2 / 2.6), p = P.at(-1); P.push([x, z, p[2] + Math.hypot(x - p[0], z - p[1])]); }
  const A = P.at(-1)[2] / 2;
  return { A, at(s) { s += A; let i = 1; while (i < 90 && P[i][2] < s) i++; const a = P[i - 1], b = P[i], t = clamp((s - a[2]) / (b[2] - a[2]), 0, 1); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; } };
}
const busLean = y => { const R = BUS.rows; let i = 1; while (i < R.length - 1 && R[i][0] < y) i++; const t = clamp((y - R[i - 1][0]) / (R[i][0] - R[i - 1][0]), 0, 1); return [1, 2, 3].map(k => lerp(R[i - 1][k], R[i][k], t)); };
const busFront = (bow, s, y, out = 0) => { const [x, z] = bow.at(s), l = busLean(y); return [x * (1 - l[0] / BUS.w), y, BUS.zf + z * (1 - l[1] / BUS.df) + out]; };

function busCar({ L, W, ax, R = .48 }, lite = false) {
  const { w, zf, zr, rows, top } = BUS, F = busBow(BUS.df), B = busBow(BUS.dr), parts = [], DARK = '#16181b', M4 = mat4, V = [], U = [], S = [], I = [], NF = 14;
  const uv = (r, a, y) => [(r[0] + a * r[2]) / 1024, 1 - (r[1] + (top - y) * r[2]) / 1024];
  const grid = (n, ys, P, T, sign = 0, skip = null) => { const o = V.length / 3; for (const y of ys) for (let i = 0; i <= n; i++) { V.push(...P(i / n, y)); U.push(...T(i / n, y)); S.push(sign); } for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < n; i++) { if (skip?.(i, j)) continue; const a = o + j * (n + 1) + i, d = a + n + 1; I.push(a, a + 1, d + 1, a, d + 1, d); } };
  const Y = rows.map(r => r[0]), wall = (s, z, y) => [s * (w - busLean(y)[0]), y, z];
  grid(1, Y, (t, y) => wall(-1, lerp(zr, zf, t), y), (t, y) => uv(BUS.right, t * (zf - zr), y));
  grid(1, Y, (t, y) => wall(1, lerp(zf, zr, t), y), (t, y) => uv(BUS.left, t * (zf - zr), y));
  grid(NF, Y, (t, y) => busFront(F, (t * 2 - 1) * F.A, y), (t, y) => uv(BUS.front, t * 2 * F.A, y), 0, (i, j) => j === 3 && i > 0 && i < NF - 1);      // peshoyna o'rni ochiq
  grid(8, Y, (t, y) => { const [x, z] = B.at((1 - t * 2) * B.A), l = busLean(y); return [x * (1 - l[0] / w), y, zr - z * (1 - l[2] / BUS.dr)]; }, (t, y) => uv(BUS.rear, t * 2 * B.A, y));
  grid(4, [2.572, 2.752], (t, y) => busFront(F, (t * 2 - 1) * .70, y, .012), (t, y) => [(BUS.sign[0] + 1 + t * 190) / 1024, 1 - (BUS.sign[1] + (y > 2.7 ? .5 : 23.5)) / 1024], 1);      // yo'nalish yozuvi
  const skin = new THREE.BufferGeometry(); skin.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); skin.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); skin.setAttribute('aSign', new THREE.Float32BufferAttribute(S, 1)); skin.setIndex(I); skin.computeVertexNormals();
  const pane = []; for (let i = 1; i < NF - 1; i++) { const a = (i / NF * 2 - 1) * F.A, b = ((i + 1) / NF * 2 - 1) * F.A; pane.push([busFront(F, a, 1.46), busFront(F, b, 1.46), busFront(F, b, 2.56), busFront(F, a, 2.56)]); }
  // Tom: orqadan oldga ko'ndalang tasmalar, old cheti qora
  const roof = [[], []], edge = [...[0, .5, .8, 1].map(t => { const [x, z] = B.at(t * B.A); return [x * (1 - .27 / w), zr - z * (1 - .11 / BUS.dr)]; }), ...[1, .85, .6, .3, 0].map(t => { const p = busFront(F, t * F.A, top); return [p[0], p[2]]; })];
  for (let i = 1; i < edge.length; i++) { const [a, z0] = edge[i - 1], [b, z1] = edge[i]; roof[i > 4 ? 1 : 0].push([[-b, top, z1], [b, top, z1], [a, top, z0], [-a, top, z0]]); }
  parts.push({ geo: quads(roof[0]), color: '#989da5' }, { geo: quads(roof[1]), color: DARK });
  const pod = (list, pw, color) => {               // tomdagi qutilar: [z, balandlik] kesimlari
    const cut = ([z, h]) => [[-pw, 0], [-pw * .95, h * .68], [-pw * .74, h], [pw * .74, h], [pw * .95, h * .68], [pw, 0]].map(([x, y]) => [x, top + y, z]), q = [];
    for (let i = 1; i < list.length; i++) { const a = cut(list[i - 1]), b = cut(list[i]); for (let j = 0; j < 5; j++) q.push([a[j], b[j], b[j + 1], a[j + 1]]); }
    parts.push({ geo: quads(q), color });
  };
  pod([[.25, 0], [.5, .22], [3.0, .20], [3.7, 0]], .93, '#9a9fa6'); pod([[-1.75, .36], [-1.45, .39], [-1.15, .30], [-.85, 0]], .99, '#9ba0a7'); pod([[-4.12, 0], [-4.0, .28], [-3.75, .35], [-1.7, .35], [-1.62, 0]], .98, '#1b2026');
  for (const z of ax) for (const s of [-1, 1]) {
    parts.push({ geo: new THREE.CylinderGeometry(R, R, .28, lite ? 9 : 18, 1, lite).rotateZ(Math.PI / 2), m: M4(s * (w - .13), R, z), color: '#141517' });
    for (const [r, c, o] of lite ? [[.30, '#c3c8cc', .02]] : [[.315, '#b4babf', .018], [.225, '#4d5358', .022], [.19, '#a9afb4', .026], [.085, '#d9dde0', .032]]) parts.push({ geo: new THREE.CircleGeometry(r, lite ? 7 : 16).rotateY(s * Math.PI / 2), m: M4(s * (w + o), R, z), color: c });
  }
  for (const s of [-1, 1]) parts.push(boxAt(.17, .44, .05, s * 1.0, 1.02, -L / 2 + .035, '#ffffff', { tint: 2 }));
  if (lite) { parts.push({ geo: quads(pane), color: '#27323a' }); return { geo: tagged(parts) }; }
  // Konditsioner panjaralari, oyna tozalagichlar, ko'zgular
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) parts.push(boxAt(.02, .07, .24, s * .895, top + .10, 2.75 - i * .32, '#2a2f35', { rz: 0 }));
  const on = (s, y) => busFront(F, s, y, .035), rod = (a, b, r, c = DARK) => parts.push(bone(a, b, r, r, c));
  for (const [a, b, c, d] of [[-.72, 1.26, -.12, 1.47], [.95, 1.28, .52, 1.53]]) { rod(on(a, b), on(c, d), .02); rod(on(c - .42, d + .01), on(c + .42, d + .01), .013); }
  for (const s of [-1, 1]) {
    const x = s * 1.42; rod([s * 1.18, 2.66, 4.70], [x, 2.74, 5.22], .022); rod([s * 1.2, 2.50, 4.70], [x, 2.58, 5.18], .018); rod([x, 2.74, 5.22], [x, 2.38, 5.24], .022);
    parts.push(boxAt(.25, .52, .13, x, 2.12, 5.24, '#33373c'), boxAt(.20, .45, .01, x, 2.12, 5.17, '#8fa3b0')); if (s < 0) { rod([x, 2.74, 5.22], [-1.08, 2.80, 5.28], .015); parts.push(boxAt(.28, .13, .05, -.98, 2.78, 5.29, '#33373c', { ry: .3, rx: .3 })); }
  }
  // Salon: pol, panel, o'rindiqlar, sariq tutqichlar
  const YEL = '#e3cf1e', seats = [[.64, 1.0, 3.95, 1]]; for (const z of [2.0, 1.1, .2, -.7]) seats.push([.80, .80, z, 0], [-.80, .80, z, 0]);
  parts.push({ geo: quads([[[-1.2, .36, 4.6], [1.2, .36, 4.6], [1.2, .36, -4.9], [-1.2, .36, -4.9]]]), color: '#2b2f34' }, boxAt(1.9, .5, .42, 0, 1.16, 4.62, '#1b1e22'), boxAt(.62, .16, .34, .62, 1.44, 4.52, '#24282d', { rx: -.3 }), boxAt(.05, .8, .9, .22, .95, 3.95, '#30353b'), boxAt(1.0, .62, .05, .70, .70, 3.45, '#30353b'));
  for (const [x, y, z] of seats) parts.push(boxAt(.44, .1, .44, x, y - .06, z, '#2f5f9c'), boxAt(.44, .66, .1, x, y + .26, z - .25, '#2f5f9c'));
  parts.push({ geo: new THREE.TorusGeometry(.21, .018, 5, 14), m: M4(.64, 1.50, 4.34, 1, 1, 1, -.75), color: DARK });
  for (const z of [3.3, 1.55, -.25]) for (const x of [-.42, .42]) rod([x, .36, z], [x, 2.6, z], .02, YEL); for (const x of [-.42, .42]) rod([x, 2.3, 3.3], [x, 2.3, -2], .018, YEL);
  return { geo: tagged(parts), skin, axles: ax, glass: quads(pane), seats, hw: W / 2 * M, hl: L / 2 * M, ax: (ax[0] - ax[1]) / 2 * M };
}

/* Metrda chizish asboblari, y — yuqoriga */
function brush(g) {
  const FONT = 'Rubik, sans-serif';
  const rect = (x, y, w, h, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }, frame = (x, y, w, h, c, lw, r = 0) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); };
  const disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, line = (pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke(); };
  const soft = (pts, c) => { const n = pts.length; g.fillStyle = c; g.beginPath(); g.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2); pts.forEach((p, i) => g.arcTo(p[0], p[1], ...pts[(i + 1) % n].slice(0, 2), p[2] ?? .001)); g.closePath(); g.fill(); };      // burchaklari yumaloq ko'pburchak: [x, y, radius]
  const text = (s, x, y, h, c, font = '700|' + FONT, align = 'center') => { const [w, f] = font.split('|'); g.save(); g.translate(x, y); g.scale(.01, -.01); g.font = `${w} ${h * 100}px ${f ?? FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); };
  const grad = (y0, y1, ...cs) => { const k = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => k.addColorStop(i / (cs.length - 1), c)); return k; };
  const plate = (x, y, reg, no) => { rect(x - .262, y - .059, .524, .118, '#22262a', .012); rect(x - .256, y - .053, .512, .106, '#f5f6f4', .01); line([[x - .155, y - .046], [x - .155, y + .047]], '#22262a', .006); text(reg, x - .206, y - .002, .072, '#15171a', '600|' + FONT); text(no, x + .032, y - .002, .080, '#15171a', '600|' + FONT); rect(x + .205, y + .021, .036, .010, '#2f9bd6'); rect(x + .205, y + .009, .036, .010, '#3aa757'); };
  return { rect, frame, disc, line, soft, text, grad, plate };
}

/* Avtobus surati: ikki yon, old, orqa va yo'nalish yozuvlari. Chizish metrda, y — yuqoriga */
function busPaint(signs, ax) {
  const q = quality.tex < 1 ? 1 : 2, c = canvasOf(1024 * q), g = c.getContext('2d'), { top, zf, zr } = BUS, A = busBow(BUS.df).A, Ar = busBow(BUS.dr).A, SILVER = '#a2a7af', SEAM = '#262b31', FONT = 'Rubik, sans-serif';
  const area = ([x, y, s], w, fn) => { g.save(); g.setTransform(q, 0, 0, q, 0, 0); g.beginPath(); g.rect(x, y - 1.5, w * s, (top - .3) * s + 3); g.clip(); g.transform(s, 0, 0, -s, x, y + top * s); g.fillStyle = SILVER; g.fillRect(-1, 0, w + 2, 4); fn(); g.restore(); };
  const { rect, frame, disc, line, soft, text, grad, plate } = brush(g);
  const badge = (i, x, y, r) => {                  // ko'k belgilar: Wi-Fi, aravacha, bolalar aravachasi, hassali odam
    disc(x, y, r, '#e8f1f8'); disc(x, y, r * .92, '#1b7fd0'); const W = '#ffffff', L = (pts, w = .17) => line(pts.map(([a, b]) => [x + a * r, y + b * r]), W, w * r), O = (a, b, k) => disc(x + a * r, y + b * r, k * r, W), arc = (a, b, k, s, e, w = .15) => { g.strokeStyle = W; g.lineWidth = w * r; g.beginPath(); g.arc(x + a * r, y + b * r, k * r, s, e); g.stroke(); };
    if (i === 0) { O(0, -.42, .12); for (const k of [.36, .64, .92]) arc(0, -.45, k, .8, 2.34); }
    else if (i === 1) { O(-.1, .58, .14); L([[-.1, .35], [-.08, -.05], [.3, -.05], [.45, -.5]]); arc(-.08, -.25, .36, 2.2, 5.9); }
    else if (i === 2) { g.fillStyle = W; g.beginPath(); g.moveTo(x, y + .1 * r); g.arc(x, y + .1 * r, .5 * r, Math.PI * .5, Math.PI * 2); g.fill(); L([[.5, .1], [.65, .4]], .1); O(-.25, -.58, .13); O(.25, -.58, .13); }
    else { O(0, .6, .15); L([[0, .35], [0, -.1], [-.2, -.65]], .22); L([[0, -.1], [.18, -.65]], .2); L([[0, .28], [.35, 0], [.42, -.65]], .09); }
  };
  const arch = (x, y, s) => {                      // tilla ravoqli belgi
    const k = grad(y, y + .7 * s, '#a2713a', '#e2b276', '#c8925a'); g.fillStyle = k; g.beginPath(); g.moveTo(x - .19 * s, y + .13 * s); g.lineTo(x - .19 * s, y + .45 * s); g.quadraticCurveTo(x - .16 * s, y + .62 * s, x, y + .76 * s); g.quadraticCurveTo(x + .16 * s, y + .62 * s, x + .19 * s, y + .45 * s); g.lineTo(x + .19 * s, y + .13 * s); g.fill();
    for (const o of [-.10, 0, .10]) rect(x + o * s - .012 * s, y + .3 * s, .024 * s, .32 * s - Math.abs(o) * .5 * s, '#4a3018'); rect(x - .19 * s, y, .38 * s, .10 * s, k); text('NBU', x, y + .22 * s, .15 * s, '#fff8ec', '600|' + FONT);
  };

  for (const right of [true, false]) area(right ? BUS.right : BUS.left, zf - zr, () => {
    const X = z => right ? z - zr : zf - z, P = list => list.map(([z, y, r]) => [X(z), y, r]), box = (z0, z1, y0, y1, c, r) => rect(Math.min(X(z0), X(z1)), y0, z1 - z0, y1 - y0, c, r), hollow = (z0, z1, y0, y1, c, w, r) => frame(Math.min(X(z0), X(z1)), y0, z1 - z0, y1 - y0, c, w, r), up = (z, y0, y1, c = SEAM, w = .018) => line([[X(z), y0], [X(z), y1]], c, w);
    // Qora lak: pastki cheti g'ildirak ustida ko'tariladi
    soft(P([[-4.90, .74, .05], [-3.62, .74, .2], [-3.22, 1.22, .22], [-1.95, 1.22, .22], [-1.55, .82, .2], [1.52, .82, .2], [1.92, 1.22, .22], [3.12, 1.22, .22], [3.40, .82, .2], [4.46, .82, .05], [4.46, 2.70, .30], [-4.90, 2.70, .08]]), grad(.8, 2.7, '#07090b', '#0b0e12', '#10151b'));
    line([[X(-4.9), 1.27], [X(4.44), 1.27]], '#1a1f25', .014); for (const z of [-4.35, -3.3, -2.05, -.62, .62, 1.9, 3.24]) up(z, 1.27, 2.68);
    for (const [a, b] of [[-4.2, -3.5], [-3.1, -2.4], [.8, 1.7], [2.1, 3.0]]) hollow(a, b, 2.12, 2.52, '#20262d', .02, .05);      // ochiladigan darchalar
    for (let i = 0; i < 11; i++) box(-4.84, -4.42, .86 + i * .066, .895 + i * .066, '#1f242a');
    for (const z of ax) { disc(X(z), .47, .60, '#0a0b0d'); }
    box(zr, zf, .28, .335, '#2c3035'); for (const z of [-4.2, -3.4, 0, 1.6, 3.35]) if (!right || z !== 3.35) up(z, .33, .74, '#8b9198', .012); line([[X(zr), 2.80], [X(zf), 2.80]], '#7d838a', .018);
    if (right) {
      for (const [a, b, n] of [[3.33, 4.40, 1], [-1.98, -.70, 2]]) {      // eshiklar
        box(a, b, .345, 2.60, '#050608', .03); hollow(a, b, .36, 2.59, '#2b3036', .03, .03); const w = (b - a) / n;
        for (let i = 0; i < n; i++) { const z = a + w * i; g.save(); g.beginPath(); g.rect(X(z) + .085, .46, w - .17, 2.04); g.clip(); g.fillStyle = grad(.46, 2.5, '#0a1418', '#14262d', '#2c434c'); g.fillRect(X(z), .4, w, 2.2); if (n === 1) { line([[X(z), 1.52], [X(z) + w, 2.02]], '#d9c61a', .05); line([[X(z), .92], [X(z) + w, 1.28]], '#d9c61a', .05); } else { g.fillStyle = '#05080bb0'; g.fillRect(X(z), .4, w, 2.2); } g.restore(); }
        if (n === 2) for (const o of [-.045, .045]) up((a + b) / 2 + o, .42, 2.55, '#30363c', .03);
      }
      for (let i = 0; i < 3; i++) badge(3 - i, X(-.30 - i * .17), 1.12, .075); disc(X(3.22), 1.12, .06, '#f2a516'); disc(X(3.22), .97, .045, '#e8850f'); disc(X(-2.03), 1.05, .05, '#f2a516');
    } else { box(3.42, 4.38, 1.34, 2.52, '#1b3038', .08); hollow(3.42, 4.38, 1.34, 2.52, '#30363c', .025, .08); up(3.9, 1.36, 2.5, '#30363c', .03); hollow(-1.3, -.7, .42, .70, '#8b9198', .012, .02); }
    g.save(); g.translate(X(3.16), 1.52); g.rotate(Math.PI / 4); rect(-.05, -.05, .1, .1, '#1f9d62', .01); g.restore();
    for (const z of [1.1, -1.7 + (right ? .0 : .3), -3.55]) if (!right || z !== -1.7) box(z, z + .12, .46, .51, '#e0661a', .015);
    arch(X(.1), 1.42, 1.02);
  });

  area(BUS.front, A * 2, () => {
    g.translate(A, 0); const both = fn => { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); fn(); g.restore(); } };      // chap-o'ng simmetriya
    const E = A - .07; g.fillStyle = grad(.56, 1.5, '#0b0d10', '#090b0e'); g.beginPath(); g.moveTo(-E, 3.2); g.lineTo(-E, 1.16); g.bezierCurveTo(-E, .94, -1.05, .80, -.78, .60); g.quadraticCurveTo(-.72, .555, -.6, .55); g.quadraticCurveTo(0, .53, .6, .55); g.quadraticCurveTo(.72, .555, .78, .60); g.bezierCurveTo(1.05, .80, E, .94, E, 1.16); g.lineTo(E, 3.2); g.fill();
    line([[-E, 1.44], [E, 1.44]], '#1c2127', .015); rect(-A, 2.86, A * 2, .3, '#14171b');
    // Panjara: olti burchakli qora panel, xrom chiziq, gerb
    soft([[-.96, .84, .04], [-.68, 1.09, .08], [.68, 1.09, .08], [.96, .84, .04], [.66, .605, .06], [-.66, .605, .06]], '#2b2f35'); soft([[-.90, .84, .04], [-.655, 1.055, .06], [.655, 1.055, .06], [.90, .84, .04], [.635, .64, .05], [-.635, .64, .05]], '#101216');
    line([[-.60, .985], [.60, .985]], '#1d2126', .012); line([[-.60, .70], [.60, .70]], '#1d2126', .012); frame(-.12, .645, .24, .14, '#23272c', .010);
    both(() => { soft([[.09, .875], [.66, .855], [.60, .815], [.09, .825]], grad(.82, .87, '#7f868c', '#f4f6f7', '#aab0b5')); for (let i = 0; i < 4; i++) disc(.835 - i * .045, .775 - i * .035, .013, '#dfe4e8'); });
    rect(-.075, .77, .15, .17, '#d9dde0', .03); rect(-.062, .783, .124, .144, '#9aa1a7', .02); for (const s of [-1, 1]) for (const t of [-1, 1]) line([[s * .02, .855 + t * .052], [s * .045, .855 + t * .052], [s * .045, .855 + t * .022]], '#f3f5f6', .014); line([[0, .81], [0, .90]], '#20358e', .016); line([[-.04, .855], [.04, .855]], '#20358e', .016);
    // Faralar: kumush panelda uchta yumaloq chiroq
    both(() => {
      soft([[A - .05, .88, .02], [1.06, .72, .3], [.80, .50, .02], [.80, .385, .03], [A - .05, .385, .02]], '#70767d'); soft([[A - .065, .855, .02], [1.06, .70, .3], [.815, .49, .02], [.815, .40, .03], [A - .065, .40, .02]], grad(.40, .85, '#c3c8cd', '#e6e9eb'));
      line([[.79, .57], [.79, .30]], '#50565c', .012); for (const [x, y, r, on] of [[1.27, .675, .062, 1], [1.105, .565, .068, 2], [.93, .49, .062, 0]]) { disc(x, y, r * 1.18, '#8d949a'); disc(x, y, r, on ? '#dfeaff' : '#3b4249'); disc(x, y, r * .66, on ? '#ffffff' : '#8a939b'); if (!on) disc(x, y, r * .3, '#2a3036'); }
      rect(1.02, .335, .26, .032, '#858c93', .014); line([[1.05, .351], [1.25, .351]], '#eef2f5', .012);
    });
    // Raqam, belgilar, tilla yozuv
    plate(0, .431, '90', '620 OBA');
    for (let i = 0; i < 4; i++) badge(i, -1.30 + i * .175, 1.355, .082); both(() => {}); for (const x of [-1.02, -.95]) { rect(x - .03, 1.15, .06, .018, '#8b9299'); disc(x, 1.115, .011, '#8b9299'); }
    // "Xorazm": qiya uchli qalam bilan yozilgandek
    const H = .20, ox = -.40, oy = 1.165; g.fillStyle = (() => { const k = g.createLinearGradient(ox, 0, ox + .9, .1); ['#d39c4c', '#ffe09a', '#d09a4a', '#ffdc92', '#d6a052'].forEach((c, i) => k.addColorStop(i / 4, c)); return k; })();
    const pen = (x0, y0, ...cs) => { let a = [x0, y0]; for (const b of cs) { const [x1, y1, x2, y2, x3, y3] = b.length === 2 ? [lerp(a[0], b[0], .33), lerp(a[1], b[1], .33), lerp(a[0], b[0], .67), lerp(a[1], b[1], .67), ...b] : b; for (let i = 0; i <= 26; i++) { const t = i / 26, u = 1 - t, X = u * u * u * a[0] + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, Y = u * u * u * a[1] + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3; g.beginPath(); g.ellipse(ox + X * H, oy + Y * H, .095 * H, .040 * H, .75, 0, 7); g.fill(); } a = [x3, y3]; } };
    pen(-.02, .92, [.18, 1.08, .34, .96, .46, .60], [.54, .34, .62, .06, .86, .10]); pen(1.06, .98, [.80, .92, .56, .62, .40, .36], [.28, .12, .10, -.02, -.12, .08]);
    pen(1.36, .52, [1.08, .50, 1.06, .02, 1.34, .02], [1.62, .02, 1.62, .52, 1.36, .52]); pen(1.78, .52, [1.86, .50, 1.86, .28, 1.80, .02]); pen(1.83, .30, [1.90, .46, 2.00, .56, 2.12, .48]);
    pen(2.62, .50, [2.24, .60, 2.12, .04, 2.38, .03], [2.52, .03, 2.62, .22, 2.66, .50]); pen(2.66, .52, [2.62, .16], [2.64, .02, 2.74, .0, 2.84, .08]); pen(2.98, .48, [3.36, .50], [2.96, .05], [3.40, .05]);
    pen(3.56, .52, [3.64, .48, 3.62, .26, 3.56, .02]); pen(3.60, .28, [3.72, .56, 3.92, .62, 3.86, .02]); pen(3.89, .28, [4.00, .56, 4.20, .62, 4.16, .14], [4.16, .0, 4.26, .0, 4.36, .10]);
  });

  area(BUS.rear, Ar * 2, () => {
    g.translate(Ar, 0); soft([[-1.12, 1.42, .1], [-1.12, 2.72, .15], [1.12, 2.72, .15], [1.12, 1.42, .1]], grad(1.4, 2.7, '#090b0e', '#12171d')); frame(-.98, 1.58, 1.96, .82, '#22282e', .02, .08);
    frame(-.82, .66, 1.64, .66, '#7c838a', .016, .05); for (let i = 0; i < 6; i++) rect(-.55, .74 + i * .05, 1.1, .022, '#4a5056'); rect(-1.3, .28, 2.6, .20, '#8d939a'); line([[-1.2, .50], [1.2, .50]], '#5d646b', .012);
    for (const s of [-1, 1]) { rect(s * 1.0 - .11, .76, .22, .52, '#1b1e22', .03); rect(s * .95 - .08, .53, .16, .05, '#c6462c', .01); }
    rect(-.262, 1.16, .524, .118, '#22262a', .012); rect(-.256, 1.166, .512, .106, '#f5f6f4', .01); text('90 620 OBA', -.01, 1.218, .082, '#15171a', '600|' + FONT);
  });
  g.setTransform(q, 0, 0, q, 0, 0); signs.forEach((s, i) => { const [x, y, h] = BUS.sign; g.fillStyle = '#2a2d33'; g.fillRect(x, y + i * h, 192, h); g.font = `700 ${h * .84}px "Courier New", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff4a36'; const w = g.measureText(s).width; g.save(); g.translate(x + 96, y + (i + .54) * h); g.scale(Math.min(1.5, 176 / w), 1); g.fillText(s, 0, 0); g.restore(); });
  const t = pixelTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t;
}
const GLOSS = 'specularStrength *= mix(.36, 1.25, pow(1. - abs(dot(normal, normalize(vViewPosition))), 3.));\n#include <envmap_fragment>';      // qiya burchakda kuchliroq aks
/* Qora lak va oyna atrofni aks ettiradi: osmon, ufqda daraxt va uylar, pastda yo'l */
function busMirror([top, mid, low] = ['#6f8fb0', '#9db4ca', '#d5dde4']) {
  const n = 128, r = makeRng(41), flat = col => { const c = canvasOf(n), g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, n, n); return c; };
  const side = () => {
    const c = flat('#fff'), g = c.getContext('2d'), k = g.createLinearGradient(0, 0, 0, n); [[0, top], [.32, mid], [.495, low], [.505, '#55565a'], [.7, '#333438'], [1, '#26272a']].forEach(([a, b]) => k.addColorStop(a, b)); g.fillStyle = k; g.fillRect(0, 0, n, n);
    for (let x = 0; x < n;) { const tree = r() < .5, w = tree ? 2 + r() * 5 : 7 + r() * 12, h = tree ? 3 + r() * 4 : 2 + r() * 6; g.fillStyle = tree ? '#3f4a3c' : r() < .5 ? '#a59f94' : '#8b8d90'; g.fillRect(x, n / 2 - h, w - .6, h); x += w; }
    return c;
  };
  const t = new THREE.CubeTexture([side(), side(), flat(top), flat('#26272a'), side(), side()].map(c => pixelTexture(c))); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}
function busSkin(map, envMap) {
  const skin = new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, envMap, combine: THREE.MixOperation, reflectivity: .8 });
  skin.onBeforeCompile = s => {                    // to'q joylar yaltiraydi; yo'nalish yozuvi har avtobusda har xil
    nightly(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSign; attribute vec3 iB; varying vec2 vBus;').replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv.y -= aSign * iB.x * ${(BUS.sign[2] / 1024).toFixed(6)}; vBus = vec2(aSign, position.y);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vBus;')
      .replace('#include <specularmap_fragment>', `float lum = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), specularStrength = mix(.05, .46, 1. - smoothstep(.006, .035, lum)) * (1. - vBus.x);
        if (!gl_FrontFacing) { bool w = vBus.y > 1.3 && vBus.y < 2.62; diffuseColor.rgb = w ? vec3(.10, .135, .15) : vec3(.05, .055, .06); specularStrength = 0.; if (w) totalEmissiveRadiance += uNight * vec3(.62, .50, .32); }      // salon ichidan, kechqurun chirog'i yoniq
        else totalEmissiveRadiance += uNight * vec3(.34, .23, .11) * smoothstep(1.3, 1.36, vBus.y) * (1. - smoothstep(2.5, 2.56, vBus.y)) * (1. - smoothstep(.006, .035, lum)) * (1. - vBus.x) + diffuseColor.rgb * max(vBus.x, .55 * step(.985, min(diffuseColor.r, diffuseColor.g)));      // yozuv va yoniq faralar`)
      .replace('#include <envmap_fragment>', GLOSS);
  };
  return skin;
}
function busMaterials(signs, spec, envMap) {
  return { skin: busSkin(busPaint(signs, spec.axles), envMap), glass: new THREE.MeshLambertMaterial({ color: '#141d22', transparent: true, opacity: .34, depthWrite: false, side: THREE.DoubleSide, envMap, combine: THREE.MixOperation, reflectivity: .45 }) };
}

/* ── Yengil mashinalar: suratlardagi Nexia, Cobalt, Gentra, Malibu, Matiz, Tico.
   Kuzov silliq yuza, old, orqa va yon ko'rinishi bitta suratga chizilgan. Surat shaffof joyda mashina o'z rangida qoladi.
   Old +Z, metrda. O'lchamlar CITY_CONFIG.traffic.models da ── */
const CAR_ROWS = { t: [0, .22, .45, .72, .90, 1], s: [.05, .01, 0, 0, .02, .065], f: [.07, 0, 0, .035, .07, .15], r: [.06, 0, 0, .03, .05, .09] };
function carShape(k, i) {
  const { L, W, H, df, dr, edge, cab } = k, h = L / 2, w = W / 2, y0 = .18, F = bowOf(w, df), B = bowOf(w, dr), zf = h - df, zr = dr - h, x0 = i % 3 * 682, Y = (i / 3 | 0) * 512;
  const E = z => { let j = 1; while (j < edge.length - 1 && edge[j][0] > z) j++; const a = edge[j - 1], b = edge[j]; return lerp(a[1], b[1], clamp((a[0] - z) / (a[0] - b[0]), 0, 1)); };
  const C = (f, t) => { const z = lerp(cab.zA, cab.zC, f); return [lerp(z, lerp(cab.z0, cab.z1, f), t), lerp(E(z), H - .13, t)]; };      // yon oyna tekisligi: f — olddan orqaga, t — pastdan tepaga
  return { h, w, y0, F, B, zf, zr, E, C, wb: w - .065, side: [x0, Y, 160], front: [x0, Y + 215, Math.min(145, 169 / F.A)], rear: [x0 + 340, Y + 215, Math.min(145, 169 / B.A)], wheel: [x0 + 2, Y + 412, 96], blank: [x0 + 400, Y + 460] };
}

/* drive — o'yinchi haydaydigan nusxa: old eshiklar, g'ildirak va rul alohida bo'lak */
function carModel(k, i, lite = false, drive = false) {
  const { H, W, cab, ax, R } = k, S = carShape(k, i), { h, w, y0, F, B, zf, zr, E, wb } = S, sink = () => ({ V: [], N: [], U: [], I: [], parts: [] }), main = sink(), leaf = { 1: sink(), [-1]: sink() }, parts = main.parts, fB = k.win[0][1] + .02, zF = cab.zA - .09, zB = lerp(cab.zA, cab.zC, fB), M4 = mat4, DARK = '#17191c';
  const at = (a, t) => { let j = 1; while (j < 5 && CAR_ROWS.t[j] < t) j++; const f = k[a] ?? CAR_ROWS[a]; return lerp(f[j - 1], f[j], clamp((t - CAR_ROWS.t[j - 1]) / (CAR_ROWS.t[j] - CAR_ROWS.t[j - 1]), 0, 1)); };
  const px = ([x, y, s], a, b) => [(x + a * s) / 2048, 1 - (y + (H - b) * s) / 1024], blank = [S.blank[0] / 2048, 1 - S.blank[1] / 1024];
  /* Yarim yuza (+X): P[qator][ustun], cell(i, j) — surat bo'lagi yoki null; ikkinchi yarmi ko'zgudagidek */
  const emit = (P, cell, uv, door = null) => {
    const n = P[0].length, m = P.length, Q = P.map(r => r.map(() => [0, 0, 0]));
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < n - 1; i++) { const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i + 1], d = P[j + 1][i], p = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], q = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], x = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; for (const v of [Q[j][i], Q[j][i + 1], Q[j + 1][i + 1], Q[j + 1][i]]) for (let e = 0; e < 3; e++) v[e] += x[e]; }
    for (const s of [1, -1]) { const seen = new Map(), vert = (i, j, c, { V, N, U }, d) => { const key = c + i * 64 + j * 4096 + d * 1e6, o = seen.get(key); if (o !== undefined) return o; const p = P[j][i], q = Q[j][i], nx = p[0] < .001 ? 0 : q[0], l = Math.hypot(nx, q[1], q[2]) || 1, id = V.length / 3; V.push(p[0] * s, p[1], p[2]); N.push(nx / l * s, q[1] / l, q[2] / l); U.push(...uv(i, j, c, s, p)); seen.set(key, id); return id; };
      for (let j = 0; j < m - 1; j++) for (let i = 0; i < n - 1; i++) { const c = cell(i, j); if (c === null) continue; const q = drive && door?.(i, j) ? 1 : 0, T = q ? leaf[s] : main, { I } = T, a = vert(i, j, c, T, q), b = vert(i + 1, j, c, T, q), d = vert(i + 1, j + 1, c, T, q), e = vert(i, j + 1, c, T, q); s > 0 ? I.push(a, b, d, a, d, e) : I.push(a, d, b, a, e, d); } }
  };
  // Pastki kuzov: old yoy, yon, orqa yoy
  const NF = lite ? 3 : 6, col = []; for (let i = 0; i <= NF; i++) { const s = F.A * i / NF, [x, z] = F.at(s); col.push({ x, z: zf + z, k: z / k.df, s, e: 1 }); }
  for (const z of drive ? [(zf + cab.zA) / 2, cab.zA, zF, zB, (zB + cab.zC) / 2, cab.zC] : lite ? [cab.zA, cab.zC] : [(zf + cab.zA) / 2, cab.zA, (cab.zA + cab.zC) / 2, cab.zC]) if (z < zf - .05 && z > zr + .05) col.push({ x: w, z, k: 0 });
  const n1 = col.length; for (let i = NF; i >= 0; i--) { const s = B.A * i / NF, [x, z] = B.at(s); col.push({ x, z: zr - z, k: -z / k.dr, s, e: -1 }); }
  const T = drive ? [0, .14, .45, .72, .90, 1] : lite ? [0, .3, .72, 1] : CAR_ROWS.t, body = T.map(t => col.map(c => [c.x * (1 - at('s', t) / w), lerp(y0, E(c.z), t), c.z - (c.k > 0 ? at('f', t) * c.k : at('r', t) * c.k)]));
  emit(body, i => i < NF ? 0 : i < n1 ? 1 : 2, (i, j, c, s, p) => c === 1 ? px(S.side, col[i].z - zr, p[1]) : c ? px(S.rear, B.A - col[i].s * s, p[1]) : px(S.front, F.A + col[i].s * s, p[1]), (i, j) => j > 0 && col[i].z === zF && col[i + 1].z === zB);
  // Kapot va yukxona: ko'ndalang chiziqlar, o'rtasi qavariq
  const deck = (list, cr) => emit(list.map(([x, y, z]) => (lite ? [0, 1] : [0, .6, 1]).map(q => [x * q, y + cr * (1 - q * q) * Math.min(1, x / w * 1.2), z])), () => 0, () => blank), top = body.at(-1);
  deck(top.filter((p, i) => col[i].z >= cab.zA - .01), k.crown ?? .055); deck(top.filter((p, i) => col[i].z <= cab.zC + .01), .03);
  // Salon ustki qismi: peshona, yon va orqa oynalar, tom
  const cs = []; for (const q of [0, .5, .87, 1]) cs.push([q, 0, 1]); for (const f of drive ? [fB, (fB + 1) / 2] : lite ? [] : [.33, .66]) cs.push([1, f, 0]); for (const q of [1, .87, .5, 0]) cs.push([q, 1, -1]);
  const yA = E(cab.zA), yC = E(cab.zC), g = cs.map(([q, f, e]) => {
    const u = 1 - q * q, zb = lerp(cab.zA, cab.zC, f), zt = lerp(cab.z0, cab.z1, f), a = [wb * q, (e > 0 ? yA + (k.crown ?? .055) * u : e < 0 ? yC + .03 * u : E(zb)) - .035, zb + (e > 0 ? cab.bF : e < 0 ? -cab.bR : 0) * u], b = [(cab.wr + .035) * q, H - .13 + .035 * u * Math.abs(e), zt + e * .09 * u];
    const c = [lerp(a[0], b[0], .55) + .028 * q, lerp(a[1], b[1], .55) + .022 * Math.abs(e), lerp(a[2], b[2], .55) + e * .045]; return [a, c, b, [(cab.wr - .06) * q, H - .03 + .012 * u * Math.abs(e), zt + e * (.09 * u - .13)]];
  });
  const nc = cs.length, cabin = (lite ? [0, 2, 3] : [0, 1, 2, 3]).map(j => g.map(p => p[j])), lip = cabin.length - 2;
  emit(cabin, (i, j) => j === lip ? 3 : i < 2 ? null : i === 2 ? 3 : i < nc - 4 ? 1 : 2, (i, j, c, s, p) => c === 3 ? blank : c === 1 ? px(S.side, p[2] - zr, p[1]) : px(S.rear, B.A - p[0] * s, p[1]), (i, j) => i === 3 && j < lip);
  deck(cabin.at(-1).map(p => [Math.max(p[0], 1e-4), p[1], p[2]]), .03);
  const pane = []; for (const s of [1, -1]) for (let j = 0; j < lip; j++) for (let i = 0; i < 2; i++) pane.push([cabin[j][i], cabin[j][i + 1], cabin[j + 1][i + 1], cabin[j + 1][i]].map(p => [p[0] * s, p[1], p[2]]));
  // G'ildiraklar: diski suratdan, shinasi oddiy silindr
  const disc = ({ V, N, U, I }, s, X, z, y = R) => {
    const n = lite ? 8 : 16, o = V.length / 3, r = R * .70, [wx, wy, ws] = S.wheel; V.push(X + s * .002, y, z); N.push(s, 0, 0); U.push((wx + ws / 2) / 2048, 1 - (wy + ws / 2) / 1024);
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), d = Math.sin(a); V.push(X, y + d * r, z + c * r); N.push(s, 0, 0); U.push((wx + ws / 2 + c * s * ws * .49) / 2048, 1 - (wy + ws / 2 - d * ws * .49) / 1024); if (i) s > 0 ? I.push(o, o + i + 1, o + i) : I.push(o, o + i, o + i + 1); }
  };
  if (!drive) for (const z of ax) for (const s of [-1, 1]) {
    disc(main, s, s * (w + .004), z); parts.push({ geo: new THREE.CylinderGeometry(R, R, .19, lite ? 8 : 16, 1, lite).rotateZ(Math.PI / 2), m: M4(s * (w - .095), R, z), color: '#151618' });
  }
  // Rasmli yuza va oddiy bo'laklar bitta geometriyaga: aFlat — bo'lak rangi (a = 1) yoki rasm (a = 0)
  const fuse = ({ V, N, U, I, parts } = main) => {
    const g = new THREE.BufferGeometry(), F4 = new Float32Array(V.length / 3 * 4), e = tagged(parts), a = e.attributes, n = a.position.count, o = V.length / 3, f = []; for (let i = 0; i < n; i++) { const t = a.aTint.getX(i); f.push(...t ? [0, 0, 0, 0] : [a.color.getX(i), a.color.getY(i), a.color.getZ(i), 1]); U.push(...blank); I.push(o + i); }
    const set = (k, d, s) => g.setAttribute(k, new THREE.Float32BufferAttribute(d, s)); set('position', V.concat(Array.from(a.position.array)), 3); set('normal', N.concat(Array.from(a.normal.array)), 3); set('uv', U, 2); set('aFlat', Array.from(F4).concat(f), 4); g.setIndex(I); return g;
  };
  if (lite) { parts.push({ geo: quads(pane), color: '#1d262c' }); return { geo: fuse() }; }
  const mc = k.mirror ?? { color: '#ffffff', tint: 1 }, my = E(cab.zA) + .075, mz = cab.zA - .16;
  for (const s of [-1, 1]) (drive ? leaf[s] : main).parts.push({ geo: new THREE.SphereGeometry(1, 8, 5), m: M4(s * (w + .055), my, mz, .105, .068, .062), ...mc }, boxAt(.10, .03, .05, s * (w - .02), my - .06, mz, DARK));
  // Old oyna ostidagi qora tasma, tozalagichlar, lyuk
  const cowl = []; for (const s of [1, -1]) for (let i = 0; i < 2; i++) { const a = g[i][0], b = g[i + 1][0]; cowl.push([[a[0] * s, a[1] + .044, a[2] + .05], [b[0] * s, b[1] + .044, b[2] + .05], [b[0] * s, b[1] + .055, b[2] - .02], [a[0] * s, a[1] + .055, a[2] - .02]]); }
  parts.push({ geo: quads(cowl), color: '#1a1c1f' }); for (const x of [-.17, .34]) parts.push(boxAt(.46, .014, .02, x, yA + .07, cab.zA + cab.bF * (1 - (x / wb) ** 2) - .07 * (cab.zA - cab.z0) / (H - .13 - yA) + .045, '#0e0f11', { ry: (cab.bF * 2 * x) / wb / wb * .9 }));
  if (k.sunroof) { const y = x => H - .022 + .021 * (1 - (x / (cab.wr - .06)) ** 2), zs = lerp(cab.z0, cab.z1, .28); parts.push({ geo: quads([-.36, -.12, .12].map(x => [[x, y(x), zs + .22], [x + .24, y(x + .24), zs + .22], [x + .24, y(x + .24), zs - .22], [x, y(x), zs - .22]])), color: '#0c0e11' }); }
  // Salon: pol, panel, rul, o'rindiqlar
  const sx = W * .21, sz = cab.z0 - .38, sy = H - 1.0, seats = [[sx, sy, sz, 1], [-sx, sy, sz, 0]];
  parts.push({ geo: quads([[[-w + .1, .32, cab.zA + .1], [w - .1, .32, cab.zA + .1], [w - .1, .32, cab.zC], [-w + .1, .32, cab.zC]]]), color: '#1d1f22' }, boxAt(W - .22, .22, .42, 0, yA - .045, cab.zA - .10, '#24272b'), boxAt(W * .72, .55, .12, 0, sy + .22, sz - 1.0, '#3a3e44'));
  for (const [x, y, z] of seats) parts.push(boxAt(.44, .1, .44, x, y - .06, z, '#3f444b'), boxAt(.44, .56, .1, x, y + .22, z - .24, '#3f444b'), boxAt(.24, .15, .08, x, y + .60, z - .27, '#3f444b'));
  if (drive) {                                    // eshikning ichki qoplamasi, g'ildirak uyasi, ostona; tutqich va ilgak joyi
    for (const s of [1, -1]) leaf[s].parts.push(boxAt(.05, E(zB) - .44, zF - zB - .12, s * (w - .075), (E(zB) + .30) / 2, (zF + zB) / 2, '#4b5056'), boxAt(.05, .05, .34, s * (w - .115), E(zB) - .20, lerp(zF, zB, .55), '#17191c'));
    for (const s of [1, -1]) { for (const z of ax) parts.push({ geo: new THREE.CylinderGeometry(R + .05, R + .05, .30, 14, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), m: M4(s * (w - .16), R, z), color: '#0b0c0d' }); parts.push(boxAt(.16, .07, zF - zB, s * (w - .19), .27, (zF + zB) / 2, '#17191c')); }
    parts.push(boxAt(W - .16, E(zF) - .30, .04, 0, (E(zF) + .22) / 2, zF + .05, '#141618'));      // motor to'sig'i
    const wheel = sink(); for (const s of [1, -1]) disc(wheel, s, s * .101, 0, 0); wheel.parts.push({ geo: new THREE.CylinderGeometry(R, R, .19, 18).rotateZ(Math.PI / 2), m: M4(0, 0, 0), color: '#151618' });
    const slab = s => fuse(leaf[s]).translate(-s * (w - .02), 0, -zF);
    return { body: fuse(), doors: { 1: slab(1), [-1]: slab(-1) }, wheel: fuse(wheel), seats, hinge: [w - .02, zF], edge: zB, belt: E(zB), hub: w - .095 };
  }
  parts.push({ geo: new THREE.RingGeometry(.145, .185, 10), m: M4(sx, Math.max(yA + .06, sy + .4), sz + .46, 1, 1, 1, -.45), color: DARK });
  return { geo: fuse(), glass: quads(pane), seats, hw: w * M, hl: h * M, ax: (ax[0] - ax[1]) / 2 * M };
}

/* Har mashinaning old va orqa ko'rinishi. s — o'rtadan chetga (yoy bo'yicha), y — balandlik; both — chap-o'ng simmetriya */
const CAR_ART = {
  nexia: {
    front(p) {
      p.both(() => { p.soft([[.345, .715, .02], [.70, .75, .05], [.95, .735, .03], [.93, .60, .04], [.72, .575, .03], [.335, .60, .02]], '#24272c'); p.lens([[.40, .695], [.56, .712], [.56, .615], [.385, .612]]); p.lamp(.655, .658, .064); p.soft([[.775, .73, .02], [.93, .722, .03], [.91, .615, .03], [.785, .605, .02]], '#b9561f'); p.line([[.78, .72], [.90, .63]], '#f09a5a', .012);
        p.soft([[.47, .335, .01], [.93, .35, .03], [.88, .235, .02], [.56, .225, .02]], '#101214'); p.disc(.72, .288, .038, '#2d3136'); p.disc(.72, .288, .024, '#555c63'); });
      p.soft([[-.375, .715, .02], [.375, .715, .02], [.235, .525, .04], [-.235, .525, .04]], '#0000003a'); p.soft([[-.36, .712, .02], [.36, .712, .02], [.225, .535, .04], [-.225, .535, .04]], null); p.soft([[-.315, .682, .02], [.315, .682, .02], [.225, .565, .03], [-.225, .565, .03]], '#0c0d0f'); p.bars(-.25, .25, .58, .67, 4, '#3a3f45', .006); p.rect(-.275, .612, .55, .024, '#dfe4e7'); p.daewoo(0, .625, .062);
      p.soft([[-.42, .34, .02], [.42, .34, .02], [.47, .255, .02], [-.47, .255, .02]], '#0d0e10'); for (const x of [-.24, 0, .24]) p.wipe(x - .008, .25, .016, .1); p.line([[-.93, .50], [-.6, .475], [.6, .475], [.93, .50]], '#00000030', .012); p.plate(0, .41, 'A 128 BA');
    },
    rear(p) {
      p.both(() => { p.lampR([[.60, .875, .02], [.92, .885, .04], [.95, .72, .03], [.49, .685, .03]], [[.545, .765, .01], [.80, .775, .01], [.78, .73, .01], [.515, .72, .01]]); p.line([[.60, .94], [.47, .66], [.40, .625], [0, .62]], '#000000a0', .011); p.line([[.95, .60], [.0, .60]], '#0000002c', .012); p.line([[.66, .22], [.50, .335], [.38, .355], [0, .355]], '#00000048', .016); p.line([[.67, .235], [.51, .352], [.38, .372], [0, .372]], '#ffffff50', .010); });
      p.soft([[-.36, .835, .03], [.36, .835, .03], [.31, .665, .03], [-.31, .665, .03]], '#00000030'); p.soft([[-.345, .825, .03], [.345, .825, .03], [.30, .675, .03], [-.30, .675, .03]], '#ffffff18'); p.plate(0, .752, 'A 128 BA'); p.disc(0, .872, .016, '#5b6167'); p.text('NEXIA', -.43, .875, .035, '#3b4046'); p.disc(-.42, .215, .035, '#8d949a'); p.disc(-.42, .215, .024, '#121314');
    } },
  cobalt: {
    front(p) {
      p.both(() => { p.soft([[.46, .565, .02], [.53, .72, .05], [.72, .815, .08], [1.02, .885, .03], [1.0, .71, .05], [.86, .60, .05], [.62, .545, .04]], '#20242a'); p.lens([[.49, .575], [.555, .71], [.73, .795], [1.0, .865], [.98, .72], [.85, .615], [.62, .56]]); p.lamp(.64, .655, .062, 1); p.lamp(.795, .70, .066, 1); p.disc(.70, .35, .072, '#0000002e'); p.disc(.70, .35, .05, '#8f979d'); p.disc(.70, .35, .041, '#d8dee1'); p.disc(.70, .35, .02, '#a9b2b7'); });
      p.soft([[-.42, .80, .03], [.42, .80, .03], [.40, .66, .05], [.30, .505, .05], [-.30, .505, .05], [-.40, .66, .05]], '#c5cbcf'); p.soft([[-.385, .785, .02], [.385, .785, .02], [.365, .738, .01], [-.365, .738, .01]], '#0d0e10'); p.soft([[-.365, .672, .02], [.365, .672, .02], [.275, .525, .03], [-.275, .525, .03]], '#0d0e10'); p.net(-.34, .34, .53, .67); p.bow(0, .70, .20);
      p.soft([[-.44, .405, .02], [.44, .405, .02], [.39, .29, .03], [-.39, .29, .03]], '#0e0f11'); for (const x of [-.23, 0, .23]) p.wipe(x - .009, .285, .018, .125); p.wipe(-.44, .34, .88, .016); p.line([[-.95, .47], [-.45, .45], [.45, .45], [.95, .47]], '#00000024', .012); p.plate(0, .455, 'B 305 AA'); p.rect(-1.1, .18, 2.2, .055, '#17191c');
    },
    rear(p) {
      p.both(() => { p.lampR([[.62, 1.005, .04], [.93, .99, .06], [1.0, .82, .05], [.95, .63, .04], [.565, .635, .03]], [[.60, .80, .01], [.95, .81, .02], [.94, .725, .02], [.585, .72, .01]]); p.line([[.60, 1.03], [.545, .62], [.50, .565], [0, .56]], '#000000a0', .011); p.line([[.95, .595], [.56, .575]], '#00000040', .011); });
      p.bow(0, .905, .17); p.disc(0, .815, .013, '#50565c'); p.text('COBALT', .36, .69, .036, '#7a8188'); p.rect(-.45, .505, .90, .020, '#c9cfd3', .01); p.rect(-.45, .494, .90, .010, '#0005', .004); p.soft([[-.34, .49, .02], [.34, .49, .02], [.30, .325, .05], [-.30, .325, .05]], '#0000001c'); p.plate(0, .42, 'B 305 AA'); p.rect(-1.1, .18, 2.2, .06, '#1a1c1f'); p.disc(-.60, .21, .036, '#aeb5ba'); p.disc(-.60, .21, .024, '#111214');
    } },
  gentra: {
    front(p) {
      p.both(() => { p.soft([[.40, .60, .03], [.47, .70, .05], [.70, .775, .08], [1.04, .825, .03], [1.02, .73, .05], [.84, .625, .06], [.60, .575, .04]], '#1c2025'); p.lens([[.43, .608], [.49, .69], [.70, .757], [1.02, .81], [1.0, .735], [.83, .638], [.60, .59]]); p.lamp(.60, .66, .052, 1); p.lamp(.735, .692, .055, 1); p.soft([[.90, .765, .02], [1.0, .79, .02], [.985, .73, .02], [.90, .70, .02]], '#d98a4a');
        p.soft([[.60, .385, .02], [.93, .40, .02], [.90, .30, .02], [.64, .295, .02]], '#b9c0c5'); p.soft([[.62, .372, .015], [.905, .385, .015], [.88, .315, .015], [.655, .31, .015]], '#eef2f4'); p.line([[.76, .375], [.76, .315]], '#8d959b', .01); p.line([[.62, .255], [1.0, .275]], '#ccd2d6', .014); });
      p.soft([[-.375, .735, .04], [.375, .735, .04], [.285, .575, .05], [-.285, .575, .05]], '#d3d9dc'); p.soft([[-.355, .72, .03], [.355, .72, .03], [.27, .59, .04], [-.27, .59, .04]], '#0c0d0f'); p.clip([[-.355, .72], [.355, .72], [.27, .59], [-.27, .59]], () => { for (const y of [.690, .655, .620]) p.rect(-.4, y - .006, .8, .012, '#c7cdd1'); }); p.bow(0, .657, .15);
      p.soft([[-.58, .37, .03], [.58, .37, .03], [.52, .27, .03], [-.52, .27, .03]], '#0c0d0f'); p.bars(-.55, .55, .28, .36, 3, '#2a2e33', .007); p.line([[-1.0, .52], [-.5, .545], [.5, .545], [1.0, .52]], '#00000030', .012); p.plate(0, .468, 'C 517 DA');
    },
    rear(p) {
      p.both(() => { p.lampR([[.64, .965, .03], [.90, .955, .06], [.96, .82, .05], [.90, .69, .04], [.50, .665, .03]], [[.60, .86, .01], [.665, .85, .01], [.63, .685, .01], [.53, .68, .01]]); p.disc(.785, .885, .046, '#e2333a'); p.disc(.775, .765, .046, '#e2333a'); p.line([[.63, 1.0], [.47, .645], [.42, .60], [0, .595]], '#000000a0', .011); p.line([[1.0, .60], [.55, .565], [0, .565]], '#ffffff2a', .012); p.line([[1.0, .30], [.6, .275], [0, .275]], '#00000050', .014); p.rect(.62, .30, .20, .035, '#a3262c', .01); });
      p.bow(0, .915, .15); p.text('LACETTI', -.40, .905, .036, '#cfd5d9'); p.soft([[-.36, .845, .03], [.36, .845, .03], [.31, .665, .04], [-.31, .665, .04]], '#00000070'); p.plate(0, .755, 'C 517 DA'); p.rect(-1.1, .18, 2.2, .055, '#17191c');
    } },
  malibu: {
    front(p) {
      p.both(() => { p.soft([[.44, .675, .02], [.62, .765, .05], [1.02, .845, .03], [1.16, .855, .02], [1.10, .74, .05], [.86, .69, .05]], '#15181c'); p.lens([[.60, .725], [.68, .755], [1.02, .828], [1.13, .838], [1.08, .755], [.86, .71]]); p.lamp(.80, .748, .032, 1); p.lamp(.92, .772, .034, 1); p.line([[.50, .69], [.86, .70], [1.08, .748]], '#f4f8fa', .012);
        p.soft([[.60, .27, .02], [.70, .40, .05], [1.05, .50, .03], [1.10, .27, .03]], '#0b0c0e'); p.soft([[.62, .285, .01], [.76, .405, .04], [1.05, .49, .02], [1.05, .415, .02], [.86, .36, .03]], '#cfd5d8'); p.line([[.66, .315], [.80, .40], [1.04, .465]], '#ffffff', .014); for (const x of [.74, .84, .94]) p.line([[x, .355 + (x - .74) * .3], [x + .03, .405 + (x - .74) * .3]], '#8b949a', .008);
        p.line([[.02, .628], [.38, .642], [.56, .70], [.66, .745]], '#d9dfe2', .024); });
      p.soft([[-.60, .775, .03], [.60, .775, .03], [.48, .70, .05], [.34, .665, .03], [-.34, .665, .03], [-.48, .70, .05]], '#0c0d0f'); p.bars(-.45, .45, .69, .765, 2, '#30353a', .007);
      const hex = [[-.42, .625, .04], [.42, .625, .04], [.67, .515, .03], [.42, .275, .07], [-.42, .275, .07], [-.67, .515, .03]]; p.soft(hex, '#d6dcdf'); p.soft(hex.map(([x, y, r]) => [x * .965, .45 + (y - .45) * .925, r]), '#0a0b0d'); p.clip(hex.map(([x, y]) => [x * .95, .45 + (y - .45) * .9]), () => { for (let i = 0; i < 5; i++) { const y = .335 + i * .052; for (const s of [-1, 1]) p.line([[0, y - .008], [s * .30, y - .008], [s * .40, y + .012], [s * .66, y + .022]], '#aab2b7', .008); } }); p.bow(0, .632, .15); p.plate(0, .455, 'M 010 AA');
    },
    rear(p) {
      p.both(() => { p.lampR([[.545, .885, .02], [.98, .955, .03], [1.08, .94, .03], [1.04, .77, .04], [.94, .735, .04], [.545, .745, .02]], [[.64, .865, .01], [.90, .895, .01], [.84, .80, .01], [.70, .81, .01]]); p.lampR([[.525, .88, .01], [.28, .845, .02], [.525, .755, .01]], [[.49, .855, .005], [.38, .845, .005], [.49, .81, .005]]); p.line([[.62, 1.05], [.535, .90], [.535, .74], [.44, .62], [0, .60]], '#000000a0', .011); p.line([[1.1, .52], [.6, .47], [0, .46]], '#ffffff24', .012); p.soft([[.46, .275, .02], [.88, .29, .02], [.84, .225, .02], [.50, .215, .02]], '#c9cfd3'); p.soft([[.49, .262, .01], [.85, .275, .01], [.82, .24, .01], [.52, .232, .01]], '#23262a'); p.rect(.62, .33, .26, .022, '#8d1f26', .008); });
      p.bow(0, .955, .16); p.text('MALIBU', -.40, .945, .034, '#cfd5d9'); p.text('TURBO', -.24, .945, .026, '#d02c38'); p.soft([[-.34, .84, .03], [.34, .84, .03], [.30, .655, .05], [-.30, .655, .05]], '#00000060'); p.plate(0, .755, 'M 010 AA'); p.rect(-.44, .18, .88, .10, '#111315', .02);
    } },
  matiz: {
    front(p) {
      p.sand(.485, .525); p.soft([[-.36, .575, .02], [0, .545, .1], [.36, .575, .02], [.34, .535, .015], [0, .505, .1], [-.34, .535, .015]], '#120a0d'); p.daewoo(0, .655, .058);
      p.both(() => { p.disc(.565, .665, .138, '#00000050'); p.disc(.565, .668, .129, '#cfd7dc'); p.disc(.565, .668, .116, '#eef3f5'); p.disc(.565, .668, .070, '#aeb9c0'); p.disc(.565, .668, .052, '#f7fbfc'); p.disc(.565, .668, .020, '#8b969d'); p.line([[.50, .75], [.62, .77]], '#ffffff', .02); p.disc(.425, .552, .046, '#00000050'); p.disc(.425, .552, .040, '#ee7a18'); p.disc(.417, .56, .018, '#ffb25e'); p.disc(.66, .325, .052, '#00000040'); p.disc(.66, .325, .042, '#2c3035'); p.disc(.655, .33, .022, '#5a6168'); });
      p.soft([[-.44, .355, .04], [.44, .355, .04], [.36, .245, .05], [-.36, .245, .05]], '#101214'); p.bars(-.40, .40, .255, .345, 4, '#30343a', .007); p.plate(0, .425, 'D 246 BA');
    },
    rear(p) {
      p.sand(.46, .50); p.both(() => { p.soft([[.58, .98, .05], [.80, .96, .06], [.82, .60, .06], [.58, .58, .05]], '#0000002a'); p.disc(.69, .875, .078, '#7d0e14'); p.disc(.69, .875, .064, '#d9242b'); p.disc(.69, .725, .060, '#8a4a12'); p.disc(.69, .725, .048, '#ec8a2a'); p.disc(.69, .615, .044, '#8d949a'); p.disc(.69, .615, .034, '#eef2f4'); p.line([[.56, 1.0], [.55, .56], [.48, .51], [0, .505]], '#000000a0', .011); p.rect(.52, .30, .16, .035, '#a3262c', .01); });
      p.soft([[-.34, .725, .03], [.34, .725, .03], [.31, .565, .03], [-.31, .565, .03]], '#00000040'); p.plate(0, .645, 'D 246 BA'); p.daewoo(0, .80, .045); p.text('Matiz', -.36, .82, .042, '#d6dcdf'); 
    },
    side(p, S) { p.soft([[-2, .43, .01], [S.zr, .475, .02], [0, .455, .3], [2, .47, .01], [2, .1, .01], [-2, .1, .01]], '#b3a894'); p.line([[-1.6, .478], [0, .458], [1.6, .47]], '#00000038', .012); p.rect(-2, .18, 4, .05, '#8b826f'); p.disc(S.zf - .60, .72, .024, '#ee8a28'); } },
  tico: {
    front(p) {
      p.both(() => { p.soft([[.345, .745, .015], [.665, .745, .03], [.68, .575, .03], [.345, .575, .015]], '#22262a'); p.lens([[.36, .73], [.65, .73], [.665, .59], [.36, .59]]); p.lamp(.50, .66, .058, 1); });
      p.rect(-.345, .585, .69, .075, '#111315', .008); p.bars(-.33, .33, .59, .63, 2, '#3a3f44', .007); p.text('TICO', .24, .645, .040, '#dfe4e7', '700');
      p.rect(-1.2, .18, 2.4, .385, '#1b1d20'); p.line([[-1, .565], [1, .565]], '#34383d', .012); p.line([[-1, .30], [1, .30]], '#0c0d0f', .014); p.both(() => { p.rect(.34, .425, .235, .062, '#d2571a', .008); p.rect(.35, .455, .215, .022, '#f09453', .006); }); p.soft([[-.30, .50, .01], [.30, .50, .01], [.28, .33, .01], [-.28, .33, .01]], '#101113'); p.bars(-.28, .28, .34, .49, 4, '#25282c', .008); p.plate(0, .415, 'E 733 AA');
    },
    rear(p) {
      p.both(() => { p.soft([[.52, .84, .02], [.70, .83, .02], [.71, .56, .02], [.52, .56, .02]], '#22262a'); p.soft([[.535, .825, .01], [.69, .818, .01], [.695, .74, .01], [.535, .74, .01]], '#d98a30'); p.soft([[.535, .735, .01], [.695, .735, .01], [.70, .63, .01], [.535, .63, .01]], '#c21f27'); p.soft([[.535, .625, .01], [.70, .625, .01], [.70, .572, .01], [.535, .572, .01]], '#dfe4e7'); p.line([[.50, .93], [.50, .60], [.46, .565], [0, .565]], '#000000a0', .011); });
      p.rect(-1.2, .18, 2.4, .36, '#1b1d20'); p.line([[-1, .54], [1, .54]], '#34383d', .012); p.soft([[-.33, .73, .02], [.33, .73, .02], [.31, .575, .02], [-.31, .575, .02]], '#00000048'); p.plate(0, .65, 'E 733 AA'); p.text('TICO', -.33, .80, .045, '#dfe4e7', '700');
    },
    side(p, S) { p.rect(S.zf - .10, .18, 1, .385, '#1b1d20'); p.rect(S.zr - 1, .18, 1.06, .36, '#1b1d20'); p.line([[S.zr, .50], [S.zf, .50]], '#00000060', .016); p.line([[S.zr, .36], [S.zf, .36]], '#00000050', .012); p.disc(S.zf - .58, .60, .02, '#e88a30'); } },
};

/* Diskning old ko'rinishi: spitsali (n juft-juft) yoki shtamplangan temir */
function wheelArt(g, x, y, d, [n, twin, tone = '#c4cace']) {
  const r = d / 2, D = (k, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r * k, 0, 7); g.fill(); }; g.save(); g.translate(x + r, y + r); D(1, '#1a1c1e'); D(.97, tone); D(.89, n ? '#22262a' : '#9aa1a6');
  if (n) for (let i = 0; i < n; i++) for (const o of twin ? [-1, 1] : [0]) { g.save(); g.rotate(i / n * Math.PI * 2 + o * twin); g.fillStyle = o < 0 ? '#dfe4e7' : tone; g.beginPath(); g.moveTo(-r * (twin ? .055 : .13), 0); g.lineTo(-r * (twin ? .075 : .17), -r * .93); g.lineTo(r * (twin ? .075 : .17), -r * .93); g.lineTo(r * (twin ? .055 : .13), 0); g.fill(); g.restore(); }
  else { D(.72, tone); for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * Math.PI * 2); g.fillStyle = '#23272b'; g.beginPath(); g.ellipse(0, -r * .60, r * .055, r * .085, 0, 0, 7); g.fill(); g.restore(); } D(.42, '#aab1b6'); }
  D(.24, n ? tone : '#d5dadd'); D(.15, '#6a7177'); for (let i = 0; i < 5; i++) { g.fillStyle = '#4b5157'; g.beginPath(); g.arc(Math.sin(i * 1.2566) * r * .31, Math.cos(i * 1.2566) * r * .31, r * .035, 0, 7); g.fill(); } g.restore();
}

/* Hamma modelning surati bitta 2048×1024 varaqda */
function carPaint(models) {
  const q = quality.tex < 1 ? 1 : 1.5, c = canvasOf(2048 * q, 1024 * q), g = c.getContext('2d'), P = brush(g), { rect, disc, line, soft, grad } = P;
  models.forEach((k, i) => {
    const S = carShape(k, i), art = CAR_ART[k.art], { H, ax, R, L } = k, area = ([x, y, s], w, fn) => { g.save(); g.setTransform(q, 0, 0, q, 0, 0); g.beginPath(); g.rect(x, y, w * s, (H - .17) * s); g.clip(); g.transform(s, 0, 0, -s, x, y + H * s); fn(); g.restore(); };
    const both = fn => { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); fn(); g.restore(); } }, path = pts => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); }, clip = (pts, fn) => { g.save(); path(pts); g.clip(); fn(); g.restore(); };
    const p = { ...P, both, clip, soft: (pts, c) => { if (c) return soft(pts, c); g.globalCompositeOperation = 'destination-out'; soft(pts, '#000'); g.globalCompositeOperation = 'source-over'; },
      wipe: (x, y, w, h) => g.clearRect(x, y, w, h),      // mashina rangidagi to'siqcha
      bars: (x0, x1, y0, y1, n, c, w) => { for (let i = 0; i < n; i++) rect(x0, lerp(y0, y1, (i + .5) / n) - w / 2, x1 - x0, w, c); }, net: (x0, x1, y0, y1) => { for (let y = y0 + .015; y < y1; y += .03) line([[x0 + (y1 - y) * .5, y], [x1 - (y1 - y) * .5, y]], '#2b2f34', .006); },
      lens: pts => { soft(pts.map(a => [...a, .02]), grad(Math.min(...pts.map(a => a[1])), Math.max(...pts.map(a => a[1])), '#9aa6ad', '#e4ebee', '#b9c4ca')); clip(pts, () => { for (let x = 0; x < 1.3; x += .045) line([[x, .4], [x + .03, 1]], '#ffffff55', .008); }); },
      lamp: (x, y, r, clear) => { disc(x, y, r, clear ? '#8f9ba2' : '#7d868d'); disc(x, y, r * .86, clear ? '#dfe7ea' : '#2b3036'); disc(x, y, r * .60, clear ? '#f6fafb' : '#59646d'); disc(x, y, r * .30, clear ? '#9aa6ad' : '#c3d0d8'); disc(x - r * .25, y + r * .3, r * .16, '#ffffff'); },
      lampR: (pts, white) => { soft(pts.map(([x, y, r]) => [x, y, r + .012]), '#1a0608'); g.save(); const m = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]); soft(pts.map(([x, y, r]) => [m[0] + (x - m[0]) * .95, m[1] + (y - m[1]) * .92, r]), grad(m[1] - .15, m[1] + .15, '#8f0e16', '#d11f29', '#b0141d')); g.restore(); soft(white, grad(m[1] - .1, m[1] + .1, '#b9c2c7', '#f0f4f5')); },
      bow: (x, y, w) => { for (const [k, c] of [[1.14, '#e4e9eb'], [1, '#c99632'], [.8, '#e3b85a']]) { g.fillStyle = c; for (const s of [[[-.5, -.085], [.42, -.085], [.5, .085], [-.42, .085]], [[-.17, -.19], [.11, -.19], [.17, .19], [-.11, .19]]]) { path(s.map(([a, b]) => [x + a * w * (k > 1 ? 1.06 : k < 1 ? .92 : 1), y + b * w * k])); g.fill(); } } },
      daewoo: (x, y, w) => { for (const [k, c] of [[1, '#eef2f3'], [.84, '#2a2f35']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, w * k, w * .56 * k, 0, 0, 7); g.fill(); } for (const s of [-1, 0, 1]) line([[x, y - w * .40], [x + s * w * .42, y + w * (s ? .22 : .34)]], '#eef2f3', w * .17); },
      plate: (x, y, t) => P.plate(x, y, '90', t), sand: (y0, y1) => { const k = '#b3a894'; g.fillStyle = k; g.beginPath(); g.moveTo(-1.4, .1); g.lineTo(-1.4, y1); g.quadraticCurveTo(0, y0 * 2 - y1, 1.4, y1); g.lineTo(1.4, .1); g.fill(); g.strokeStyle = '#00000050'; g.lineWidth = .012; g.beginPath(); g.moveTo(-1.4, y1); g.quadraticCurveTo(0, y0 * 2 - y1, 1.4, y1); g.stroke(); } };
    const shadeLow = w => { rect(-w, .17, w * 2, .055, '#17191c'); g.fillStyle = grad(.22, .44, '#0000004c', '#00000000'); g.fillRect(-w, .22, w * 2, .22); };

    area(S.front, S.F.A * 2, () => { g.translate(S.F.A, 0); shadeLow(1.4); art.front(p); });
    area(S.rear, S.B.A * 2, () => {
      g.translate(S.B.A, 0); shadeLow(1.4); art.rear(p); const y0 = S.E(k.cab.zC) + .055, y1 = H - .15, a = lerp(S.wb, k.cab.wr, .08) * .86, b = (k.cab.wr + .03) * .86;      // orqa oyna
      soft([[-a, y0, .03], [a, y0, .03], [b, y1, .04], [-b, y1, .04]], '#060708'); soft([[-a + .025, y0 + .012, .03], [a - .025, y0 + .012, .03], [b - .02, y1 - .008, .04], [-b + .02, y1 - .008, .04]], grad(y0, y1, '#141c21', '#1f2b32', '#33444e'));
    });
    area(S.side, S.zf - S.zr, () => {
      g.translate(-S.zr, 0); shadeLow(3); art.side?.(p, S); const { C, E } = S, z = f => C(f, 0)[0], CUT = '#000000a8', cut = pts => { line(pts.map(([x, y]) => [x + .012, y - .004]), '#ffffff22', .009); line(pts, CUT, .011); }, zF = k.cab.zA - .09, zB = z(k.win[0][1] + .02), zR = ax[1] + R + .10, ys = E(0) - .20;
      line([[S.zr, ys + .02], [ax[1], ys + .05], [ax[0], ys], [S.zf, ys - .05]], '#ffffff18', .016); line([[S.zr, ys - .005], [ax[1], ys + .025], [ax[0], ys - .025], [S.zf, ys - .075]], '#00000026', .018);
      for (const a of ax) { disc(a, R, R + .075, '#0000002e'); disc(a, R, R + .05, '#090a0b'); }
      cut([[zF + .05, E(zF)], [zF, .74], [zF + .01, .29]]); cut([[zF + .01, .285], [zR + .10, .285]]); cut([[zB, E(zB)], [zB - .01, .285]]); cut([[z(k.win.at(-1)[0] > .75 ? .82 : .90), E(z(.85))], [zR + .02, .76], [zR + .015, .60], [zR + .10, .285]]);
      // Oynalar: qora ramka, to'q shisha
      const win = (a, b, d0, d1, r, c = '#0a0c0e') => soft([[...C(a, d0), r], [...C(a, d1), r], [...C(b, d1), r], [...C(b, d0), r]].reverse(), c);
      const w0 = k.win[0][0], w1 = k.win.at(-1)[1]; if (k.chrome) win(w0 - .018, w1 + .022, .0, 1.03, .05, '#d5dbde'); if (k.chrome || k.pillar) win(w0 - .004, w1 + .006, .035, .99, .045);
      for (const [a, b] of k.win) { win(a, b, .04, .985, .035); const e = .012; soft([[...C(a + e, .085), .03], [...C(a + e, .94), .03], [...C(b - e, .94), .03], [...C(b - e, .085), .03]].reverse(), grad(.9, H - .1, '#1a242a', '#24323a', '#3a4c57')); }
      for (const x of [zB + .10, zR + .13]) { const y = E(x) - .115; rect(x - .008, y - .008, .156, .048, '#00000048', .02); if (k.grip) rect(x, y, .14, .034, k.grip, .015); else { p.wipe(x + .004, y + .004, .132, .024); rect(x, y + .02, .14, .010, '#ffffff50', .005); } }
      if (k.strip) line([[ax[1] + R + .09, .50], [ax[0] - R - .09, .49]], k.strip, .030);
    });
    g.setTransform(q, 0, 0, q, 0, 0); wheelArt(g, S.wheel[0], S.wheel[1], S.wheel[2], k.rim);
  });
  const t = pixelTexture(c, d => { for (let i = 3; i < d.length; i += 4) if (!d[i]) d[i - 3] = d[i - 2] = d[i - 1] = 105; }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t;
}
/* Yaltiroq lak: to'q joylar ko'proq aks ettiradi; tormozda qizil chiroqlar yonadi */
function carMaterial(models, envMap) {
  const m = new THREE.MeshLambertMaterial({ map: carPaint(models), side: THREE.DoubleSide, envMap, combine: THREE.MixOperation, reflectivity: .8 });
  m.onBeforeCompile = s => {
    nightly(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 iB; attribute vec4 aFlat; varying vec3 vCar; varying vec4 vFlat;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvCar = vec3(iB.x, position.y, position.z); vFlat = aFlat;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCar; varying vec4 vFlat;').replace('#include <map_fragment>', 'vec4 tx = texture2D(map, vMapUv);').replace('#include <color_fragment>', 'diffuseColor.rgb = mix(mix(vColor, tx.rgb, tx.a), vFlat.rgb, vFlat.a);')
      .replace('#include <specularmap_fragment>', `float lum = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), specularStrength = mix(.10, .36, 1. - smoothstep(.006, .06, lum)) * (1. - vFlat.a);
        if (!gl_FrontFacing) { diffuseColor.rgb = vCar.y > .98 ? vec3(.085, .11, .12) : vec3(.035, .038, .042); specularStrength = 0.; }
        else if (vCar.z < 0.) totalEmissiveRadiance += tx.rgb * tx.a * smoothstep(.18, .4, tx.r - max(tx.g, tx.b) * 1.6) * (vCar.x + uNight * step(.1, vCar.x) * .8) * .5;
        else totalEmissiveRadiance += uNight * step(.1, vCar.x) * tx.rgb * tx.a * smoothstep(.42, .75, min(tx.r, min(tx.g, tx.b))) * 1.6;      // yoniq faralar`)
      .replace('#include <envmap_fragment>', GLOSS);
  };
  m.customProgramCacheKey = () => 'mashina'; return m;
}

/* O'tirgan odam: bosh, soch (yoki do'ppi), ko'ylak, qo'llari rulda. Boshlanish nuqtasi — o'rindiq */
const SKIN = '#c8946c';
function sitter() {
  return tagged([
    { geo: new THREE.CylinderGeometry(.19, .15, .5, 7), m: mat4(0, .27, -.06, 1, 1, .66), color: '#ffffff', tint: 1 }, bone([0, .5, -.05], [0, .62, -.03], .05, .05, SKIN),
    { geo: new THREE.SphereGeometry(.108, 8, 6), m: mat4(0, .71, -.02, 1, 1.12, 1), color: SKIN }, { geo: new THREE.SphereGeometry(.119, 8, 4, 0, 6.3, 0, 1.5), m: mat4(0, .735, -.035, 1, 1.05, 1), color: '#ffffff', tint: 2 },
    ...[-1, 1].flatMap(s => [bone([s * .19, .47, -.05], [s * .23, .27, .16], .055, .045, '#ffffff', { tint: 1 }), bone([s * .23, .27, .16], [s * .13, .42, .40], .045, .036, SKIN), boxAt(.13, .13, .42, s * .1, .06, .2, '#2a3040')]),
  ]);
}

/* Piyoda, 1,74 m. A — ustki kiyim, B — shim, ro'mol yoki soch */
function walker(kind, lite = false) {
  const leg = (s, k = 0) => [s, .90, k], arm = s => [s * 2, 1.38, 0], W = '#ffffff', out = [];
  const woman = kind === 'ayol', old = kind === 'bobo', n = lite ? 3 : 5, r = lite ? [5, 4] : [8, 6], pants = woman ? { color: SKIN } : { color: W, tint: 2 };
  for (const s of [-1, 1]) out.push(
    bone([s * .09, .92, 0], [s * .09, .48, .01], .085, .062, pants.color, { ...pants, limb: leg(s) }, n), bone([s * .09, .49, .01], [s * .09, .06, -.01], .062, .045, pants.color, { ...pants, limb: leg(s, .48) }, n), boxAt(.095, .07, .25, s * .09, .035, .035, '#1b1c1f', { limb: leg(s, .48) }),
    bone([s * .215, 1.38, 0], [s * .245, 1.11, -.01], .055, .045, W, { tint: 1, limb: arm(s) }, n), bone([s * .245, 1.12, -.01], [s * .235, .87, .05], .044, .034, old || woman ? W : SKIN, { tint: old || woman ? 1 : 0, limb: arm(s) }, n), ...lite ? [] : [boxAt(.05, .10, .07, s * .235, .83, .06, SKIN, { limb: arm(s) })]);
  const trunk = (woman ? [[.135, -.25], [.150, -.06], [.162, .08], [.158, .16], [.120, .225], [.050, .255]] : [[.168, -.25], [.176, -.06], [.200, .10], [.198, .165], [.150, .235], [.055, .268]]).map(p => new THREE.Vector2(...p));
  if (!lite) for (const s of [-1, 1]) out.push({ geo: new THREE.IcosahedronGeometry(woman ? .050 : .060, 1), m: mat4(s * (woman ? .196 : .208), woman ? 1.355 : 1.365, 0, 1, 1.05, 1), color: W, tint: 1, limb: arm(s) });
  out.push({ geo: lite ? new THREE.CylinderGeometry(woman ? .165 : .205, woman ? .135 : .165, .5, 5, 1, true) : new THREE.LatheGeometry(trunk, 9), m: mat4(0, 1.18, 0, 1, 1, .62), color: W, tint: 1 }, bone([0, 1.4, 0], [0, 1.52, .01], .052, .05, SKIN), { geo: new THREE.SphereGeometry(.108, ...r), m: mat4(0, 1.60, .01, 1, 1.14, 1), color: SKIN });
  if (woman) out.push({ geo: new THREE.CylinderGeometry(.135, .27, .66, r[0], 1, true), m: mat4(0, .64, 0, 1, 1, .8), color: W, tint: 1 }, { geo: new THREE.SphereGeometry(.128, r[0], r[1] - 1, 0, 6.3, 0, 1.75), m: mat4(0, 1.605, -.028, 1, 1.12, 1, -.25), color: W, tint: 2 }, { geo: new THREE.SphereGeometry(.10, 7, 4), m: mat4(0, 1.49, -.07, 1, 1, .7), color: W, tint: 2 });
  else if (old) out.push({ geo: new THREE.CylinderGeometry(.17, .235, .62, r[0], 1, true), m: mat4(0, .66, 0, 1, 1, .74), color: W, tint: 1 }, { geo: new THREE.CylinderGeometry(.098, .116, .08, 8), m: mat4(0, 1.71, 0), color: '#15171b' }, { geo: new THREE.SphereGeometry(.07, 6, 4), m: mat4(0, 1.525, .075, 1, 1.2, .7), color: '#e9e7e1' });
  else out.push({ geo: new THREE.CylinderGeometry(.17, .165, .16, 8), m: mat4(0, .90, 0, 1, 1, .66), color: W, tint: 2 }, { geo: new THREE.SphereGeometry(.119, r[0], r[1] - 2 || 2, 0, 6.3, 0, 1.5), m: mat4(0, 1.625, -.018, 1, 1.08, 1), color: '#1d1915' });
  return tagged(out);
}

/* Lambert + ikki rang; WALK bo'lsa qo'l-oyoq vertex shaderda qimirlaydi (protsessorga yuk yo'q) */
function crowdMaterial(walk, act = false) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    nightly(s); s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aTint; attribute vec3 iB;
        ${act ? 'attribute vec4 iArm; attribute vec4 iLeg; attribute vec2 iBack;' : ''}
        ${walk ? `attribute vec3 aLimb; attribute vec2 iWalk;
        vec3 bend(vec3 p, float y, float a){ float c=cos(a), s=sin(a); p.y-=y; return vec3(p.x, p.y*c-p.z*s+y, p.y*s+p.z*c); }` : ''}`)
      .replace('#include <color_vertex>', 'vColor = color * (aTint > 1.5 ? iB : aTint > .5 ? instanceColor : vec3(1.));');
    if (act) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        { float up = smoothstep(.86, 1.02, position.y); bool left = aLimb.x > 0.;
          if (aLimb.x != 0.) {
            float ph = iWalk.x + (left ? 0. : 3.14159), sw = sin(ph) * iWalk.y;
            if (abs(aLimb.x) > 1.5) { if (position.y < 1.118) transformed = bend(transformed, 1.115, left ? iArm.z : iArm.w); transformed = bend(transformed, aLimb.y, sw * .8 + (left ? iArm.x : iArm.y)); up = 1.; }
            else { if (aLimb.z > 0.) transformed = bend(transformed, aLimb.z, .04 + max(0., cos(ph)) * iWalk.y * 1.2 + (left ? iLeg.z : iLeg.w)); transformed = bend(transformed, aLimb.y, (left ? iLeg.x : iLeg.y) - sw); up = 0.; }
          }
          transformed = bend(transformed, .95, iBack.x * up); float tw = iBack.y * up, ct = cos(tw), st = sin(tw); transformed.xz = vec2(transformed.x * ct + transformed.z * st, transformed.z * ct - transformed.x * st);
          transformed.y += abs(cos(iWalk.x)) * .045 * iWalk.y; }`);
    else if (walk) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        if (aLimb.x != 0.) {
          float ph = iWalk.x + (aLimb.x > 0. ? 0. : 3.14159), sw = sin(ph) * iWalk.y;
          if (aLimb.z > 0.) transformed = bend(transformed, aLimb.z, .04 + max(0., cos(ph)) * iWalk.y * 1.2);
          transformed = bend(transformed, aLimb.y, abs(aLimb.x) > 1.5 ? sw * .8 : -sw);
        }
        transformed.y += abs(cos(iWalk.x)) * .045 * iWalk.y;`);
  };
  m.customProgramCacheKey = () => 'olomon' + (act ? 'A' : walk ? 'W' : 'S');
  return m;
}

/* NPC modelini o'yinchi haydaganda: BYD va Damasniki kabi ko'rsatkichlar */
function driveSpec(k) {
  const [accel, vmax, grip] = k.drive, w = k.W / 2, l = k.L / 2, r = k.W * .46, base = { name: k.name, accel, vmax, grip, r, off: l - r, halfW: w, halfL: l, glow: .32, icon: '#c9d6dd' };
  if (k.bus) { const D = k.door; return { ...base, bus: true, rwd: true, rear: 1.24, dots: [-2, -1, 0, 1, 2].map(i => i / 2 * (l - r)), base: k.ax0 - k.ax1, wheelR: .48, lean: .006, gauge: 100, eye: k.trolley ? 3.5 : 3.25, sound: k.trolley ? 'elektr' : 'dizel', horn: 'signalbus', seat: { x: .64, y: 1.0, z: k.seats[0][2] }, door: { hinge: [w, D + .53], angle: 0, stand: [w + .50, D], gap: [w + .20, D], grip: [w, 1.15, D - .27] } }; }
  const [sx, sy, sz] = k.seats[0], { zA, zC } = k.cab, B = lerp(zA, zC, k.win[0][1] + .02), tiny = k.L < 4;
  return { ...base, base: k.ax0 - k.ax1, wheelR: k.R, lean: .0085, gauge: tiny ? 150 : k.name === 'Malibu' ? 220 : 180, eye: k.H + .22, sound: tiny ? 'damas' : 'byd', horn: tiny ? 'signaldamas' : 'signalbyd', seat: { x: sx, y: sy + .02, z: sz, legs: [-1.80, .80] },
    door: { hinge: [w - .02, zA - .09], angle: 62, stand: [w + .50, B - .60], gap: [w + .20, B + .12], grip: [w - .01, carShape(k, 0).E(B) - .10, B + .17] } };
}

