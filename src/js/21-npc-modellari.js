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
function bowOf(w, d, n = 2.6) {                    // old (yoki orqa) yuzning yoyi, uzunligi bo'yicha; n — burchagi qanchalik kvadrat
  const P = [[-w, 0, 0]]; for (let i = 1; i <= 90; i++) { const a = (i / 45 - 1) * Math.PI / 2, x = w * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** (2 / n), z = d * Math.max(0, Math.cos(a)) ** (2 / n), p = P.at(-1); P.push([x, z, p[2] + Math.hypot(x - p[0], z - p[1])]); }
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

/* Modelni o'yinchi haydagandagi ko'rsatkichlar: tezlik, o'lcham, o'rindiq va eshik joylari */
function driveSpec(k) {
  const [accel, vmax, grip] = k.drive, w = k.W / 2, l = k.L / 2, r = k.W * .46, base = { name: k.name, accel, vmax, grip, r, off: l - r, halfW: w, halfL: l, glow: .32, icon: '#c9d6dd' };
  if (k.bus) { const D = k.door; return { ...base, bus: true, rwd: true, rear: 1.24, dots: [-2, -1, 0, 1, 2].map(i => i / 2 * (l - r)), base: k.ax0 - k.ax1, wheelR: .48, lean: .006, gauge: 100, eye: k.trolley ? 3.5 : 3.25, sound: k.trolley ? 'elektr' : 'dizel', horn: 'signalbus', seat: { x: .64, y: 1.0, z: k.seats[0][2] }, door: { hinge: [w, D + .53], angle: 0, stand: [w + .50, D], gap: [w + .20, D], grip: [w, 1.15, D - .27] } }; }
  const [sx, sy, sz] = k.seats[0], B = k.pillar, tiny = k.L < 4, { legs = [-1.80, .80], ...own } = k.own ?? {};
  return { ...base, base: k.ax0 - k.ax1, wheelR: k.R, lean: .0085, gauge: tiny ? 150 : 180, eye: k.H + .22, sound: tiny ? 'damas' : 'byd', horn: tiny ? 'signaldamas' : 'signalbyd', seat: { x: sx, y: sy + .02, z: sz, legs },
    door: { hinge: [w - .02, k.door], angle: 62, stand: [w + .50, B - .60], gap: [w + .20, B + .12], grip: [w - .01, k.grip, B + .17] }, ...own };
}

