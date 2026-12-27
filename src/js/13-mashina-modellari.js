/* ════════════════════════════════════════════════════════════════════
   12. Mashina modellari — o'lchamlar metrda, +Z oldinga, +X chap tomon
   ════════════════════════════════════════════════════════════════════ */
function plateTexture(region, code) {
  const c = canvasOf(256, 56), g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 56); g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(3, 3, 250, 50); g.fillStyle = '#111'; g.font = '700 38px Rubik, Arial'; g.textBaseline = 'middle'; g.fillText(region, 14, 30); g.fillRect(66, 4, 3, 48); g.fillText(code, 78, 30);
  const t = pixelTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* Old eshiklar. Yopiq turganda ular kuzov bilan bitta jism va ortiqcha yuk bermaydi. Ochilganda kuzovdan eshik bo'lagi
   chizilmaydi, o'rnida ilgakda aylanadigan nusxasi ko'rinadi. Kalit: 1 — chap (haydovchi), −1 — o'ng */
function doorKit(shell, { hinge: [hx, hz], angle }) {
  const cuts = [], side = s => { const node = new THREE.Group(); node.position.set(s * hx, 0, hz); node.visible = false; shell.add(node); return { node, open: 0, want: 0, max: 1 }; }, doors = { 1: side(1), [-1]: side(-1) };
  const fuse = list => { const out = new THREE.BufferGeometry(); for (const k in list[0].attributes) { const A = list.map(g => g.attributes[k].array), all = new Float32Array(A.reduce((n, a) => n + a.length, 0)); let o = 0; for (const a of A) { all.set(a, o); o += a.length; } out.setAttribute(k, new THREE.BufferAttribute(all, list[0].attributes[k].itemSize)); } return out; };
  return {
    doors,
    /* chap eshik, kuzov, o'ng eshik → bitta jism; eshik nusxalari mats bilan bo'yaladi */
    add(left, rest, right, mats, shadow = true) {
      const geo = fuse([left, rest, right]); cuts.push([geo, left.attributes.position.count, geo.attributes.position.count - right.attributes.position.count, geo.attributes.position.count]);
      for (const [s, g] of [[1, left], [-1, right]]) { g.translate(-s * hx, 0, -hz); for (const mat of mats) { const m = new THREE.Mesh(g, mat); m.castShadow = shadow; if (mat.transparent) m.renderOrder = 5; doors[s].node.add(m); } }
      return geo;
    },
    swing(dt) {
      let moved = false;
      for (const s of [1, -1]) { const d = doors[s]; if (d.open === d.want) continue; moved = true; d.open = clamp(d.open + Math.sign(d.want - d.open) * dt / (d.want ? .42 : .34), Math.min(d.open, d.want), Math.max(d.open, d.want)); d.node.rotation.y = -s * angle * DEG * d.max * smooth(0, 1, d.open); d.node.visible = d.open > 0; }
      if (moved) for (const [geo, a, b, n] of cuts) { const from = doors[1].open > 0 ? a : 0; geo.setDrawRange(from, (doors[-1].open > 0 ? b : n) - from); }
    },
  };
}
/* Eshik qirralari: tashqi va ichki chiziq orasidagi tasma */
const ribbon = (O, I) => quads(O.slice(1).map((p, i) => [O[i], p, I[i + 1], I[i]]));
const steps = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));

/* Damas: kuzov — bitta egri sirt (4 yon panel + tom). Oynalar va g'ildirak kemerlari
   teksturadagi shaffof joylar (alphaTest) bilan kesiladi, shuning uchun salon ichi ko'rinadi. */
function buildDamas(shell) {
  const Y0 = .30, YE = 1.70, RF = .20, RZ = .17, RB = .10, BOW = .055, S = 1024 / 1.92, AW = 2720, AH = 2048;
  const track = pts => { const f = y => { if (y <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (y - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts.at(-1)[1]; }; return y => (f(y - .03) + 2 * f(y) + f(y + .03)) / 4; };
  const zF = track([[.30, 1.63], [.55, 1.66], [.74, 1.66], [.90, 1.625], [1.05, 1.565], [1.14, 1.495], [1.73, .985]]);   // old yuz
  const zR = track([[.30, -1.66], [.60, -1.69], [1.10, -1.685], [1.40, -1.655], [1.70, -1.60]]);                           // orqa yuz
  const hw = track([[.30, .672], [.45, .692], [.92, .700], [1.16, .690], [1.70, .600]]);                                  // yarim eni
  // Panel: 0 old, 1 chap, 2 orqa, 3 o'ng. p — tashqaridan qaraganda chapdan o'ngga
  const wall = (k, p, y) => {
    const W = hw(y), xi = W - RF, zs = zF(y) - BOW * (xi / W) ** 2, zr = zR(y), Q = Math.PI / 4;
    if (k === 0) { const a = Math.abs(p); if (a < .8) { const x = p / .8 * xi; return [x, y, zF(y) - BOW * (x / W) ** 2]; } const f = (a - .8) / .2 * Q; return [Math.sign(p) * (xi + RF * Math.sin(f)), y, zs - RZ * (1 - Math.cos(f))]; }
    if (k === 2) { const a = Math.abs(p); if (a < .9) return [-p / .9 * (W - RB), y, zr]; const f = (a - .9) / .1 * Q; return [-Math.sign(p) * (W - RB + RB * Math.sin(f)), y, zr + RB * (1 - Math.cos(f))]; }
    const q = k === 1 ? p : 1 - p, t = k === 1 ? 1 : -1;
    if (q < .07) { const f = Q + q / .07 * Q; return [t * (xi + RF * Math.sin(f)), y, zs - RZ * (1 - Math.cos(f))]; }
    if (q > .95) { const f = Q + (1 - q) / .05 * Q; return [t * (W - RB + RB * Math.sin(f)), y, zr + RB * (1 - Math.cos(f))]; }
    return [t * W, y, lerp(zs - RZ, zr + RB, (q - .07) / .88)];
  };
  // s: 0…1 — devor, 1…2 — baland tom gumbazi
  const at = (k, p, s) => {
    if (s <= 1) return new THREE.Vector3(...wall(k, p, Y0 + (YE - Y0) * s));
    const e = wall(k, p, YE), t = (s - 1) ** 1.45, m = 1 - t, zc = -.30; return new THREE.Vector3(e[0] * m, YE + .215 * (1 - m ** 4) ** .82, zc + (e[2] - zc) * m);
  };
  const normal = (k, p, s) => {
    const h = .004, n = at(k, p + h, s).sub(at(k, p - h, s)).cross(at(k, p, Math.min(2, s + h)).sub(at(k, p, s - h)));
    return n.lengthSq() < 1e-14 ? n.set(0, 1, 0) : n.normalize();
  };
  const skin = (k, p0, p1, nu, s0, s1, nv, off = 0, uvAt = null, warp = null) => {
    const g = new THREE.PlaneGeometry(1, 1, nu, nv), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, fn = typeof off === 'function';
    for (let i = 0; i < P.count; i++) {
      const [p, s] = warp ? warp(U.getX(i), U.getY(i)) : [lerp(p0, p1, U.getX(i)), lerp(s0, s1, U.getY(i))], n = normal(k, p, s), y = Y0 + (YE - Y0) * s, v = at(k, p, s).addScaledVector(n, fn ? off(y) : off);
      if (fn) n.addScaledVector(at(k, p, s + .01).sub(at(k, p, s - .01)).normalize(), -clamp((off(y + .008) - off(y - .008)) / .016, -3, 3)).normalize();
      P.setXYZ(i, v.x, v.y, v.z); N.setXYZ(i, n.x, n.y, n.z); if (uvAt) U.setXY(i, ...uvAt(k, v));
    }
    return g;
  };
  const S1 = y => (y - Y0) / (YE - Y0), QZ = (z, y) => { const a = wall(1, .07, y)[2], b = wall(1, .95, y)[2]; return .07 + .88 * (a - z) / (a - b); };
  const patch = (k, p0, p1, y0, y1, off, color, nu = 10, nv = 4) => ({ geo: skin(k, p0, p1, nu, S1(y0), S1(y1), nv, off), color });
  const both = (q0, q1, y0, y1, off, color, nu = 8, nv = 4) => [patch(1, q0, q1, y0, y1, off, color, nu, nv), patch(3, 1 - q1, 1 - q0, y0, y1, off, color, nu, nv)];

  /* ── Bo'yoq teksturasi: chap yon, o'ng yon, old, orqa ── */
  const cv = canvasOf(AW * quality.tex, AH * quality.tex), g = cv.getContext('2d'), WHITE = '#f6f7f6', SEAM = '#8d9296', INK = '#141618', ORANGE = '#e8501f';
  g.scale(quality.tex, quality.tex); g.fillStyle = WHITE; g.fillRect(0, 0, AW, AH);
  const board = (X, oy) => {
    const Y = y => oy + (1.92 - y) * S;
    const path = (pts, r = 0) => { const q = pts.map(([a, b]) => [X(a), Y(b)]), n = q.length; g.beginPath(); g.moveTo((q[n - 1][0] + q[0][0]) / 2, (q[n - 1][1] + q[0][1]) / 2); for (let i = 0; i < n; i++) g.arcTo(...q[i], ...q[(i + 1) % n], r * S); g.closePath(); };
    const cut = fn => { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; fn(); g.globalCompositeOperation = 'source-over'; };
    return {
      Y, path, cut,
      fill(pts, color, r) { path(pts, r); g.fillStyle = color; g.fill(); },
      line(pts, color, w) { g.beginPath(); pts.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](X(a), Y(b))); g.strokeStyle = color; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); },
      window(pts, r, frame) { path(pts, r); g.strokeStyle = INK; g.lineWidth = frame * 2 * S; g.lineJoin = 'round'; g.stroke(); g.fillStyle = INK; g.fill(); path(pts, r); g.strokeStyle = '#3d4246'; g.lineWidth = 5; g.stroke(); path(pts, r); cut(() => g.fill()); },
      text(str, a, b, font, color, align = 'left') { g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(str, X(a), Y(b)); return g.measureText(str).width / S; },
    };
  };
  for (const left of [true, false]) {
    const b = board(left ? z => (1.76 - z) * S : z => (z + 1.76) * S, left ? 0 : 1024), seam = pts => { b.line(pts, '#ffffff', 9); b.line(pts, SEAM, 4.5); };
    for (const y of [.52, .475, .43]) { b.line([[.60, y], [.17, y]], '#cfd3d5', 5); b.line([[.08, y], [-.50, y]], '#cfd3d5', 5); }
    b.line([[1.30, .735], [-1.60, .735]], '#e3e6e7', 4);
    seam([[1.245, .60], [1.235, 1.15], [.80, 1.672], [.135, 1.672], [.135, .345], [.62, .345]]);                                  // old eshik
    seam([[.115, 1.672], [.115, .345], [-.50, .345]]); seam([[.115, 1.672], [-.765, 1.672], [-.765, .60]]);                       // suriladigan eshik
    b.fill([[-.43, .975], [-1.70, .975], [-1.70, .885], [-.545, .885]], ORANGE);                                                   // zavod chizig'i
    b.fill([[-.425, .862], [-.69, .862], [-.80, .745], [-.55, .745]], INK); b.fill([[-.735, .80], [-.845, .80], [-.80, .745], [-.795, .745]], ORANGE);
    b.fill([[-.80, .862], [-1.70, .862], [-1.70, .808], [-.845, .808]], INK);
    if (left) { const w = b.text('DAMAS', 1.17, 1.04, '700 36px Rubik, Arial', '#17191b'); b.text('Deluxe', 1.17 - w - .018, 1.04, 'italic 600 25px Rubik, Arial', '#d3321d'); }
    else { const w = b.text('DAMAS', .80, 1.04, '700 36px Rubik, Arial', '#17191b'); b.text('Deluxe', .80 + w + .018, 1.04, 'italic 600 25px Rubik, Arial', '#d3321d'); }
    b.fill([[.30, 1.085], [.18, 1.085], [.18, 1.045], [.30, 1.045]], INK, .012); b.fill([[-.045, 1.075], [-.09, 1.075], [-.09, .925], [-.045, .925]], INK, .015);
    b.fill([[.255, 1.018], [.23, 1.018], [.23, .993], [.255, .993]], '#5b6064', .012);
    b.window([[1.135, 1.205], [.215, 1.205], [.215, 1.630], [.775, 1.630]], .045, .022);
    b.window([[.055, 1.195], [-.715, 1.195], [-.715, 1.630], [.055, 1.630]], .07, .034);
    b.window([[-.835, 1.195], [-1.545, 1.195], [-1.495, 1.625], [-.835, 1.625]], .08, .034);
    b.fill([[-.335, 1.19], [-.36, 1.19], [-.36, 1.635], [-.335, 1.635]], INK);
    for (const z of [.97, -.87]) { const arc = r => { g.beginPath(); g.arc(left ? (1.76 - z) * S : (z + 1.76) * S, b.Y(.272), r * S, 0, 7); }; arc(.352); g.strokeStyle = '#d5d9da'; g.lineWidth = 10; g.stroke(); b.cut(() => { arc(.335); g.fill(); }); }
  }
  {                                                                                 // old tomoni
    const b = board(x => 1900 + (x + .75) * S, 0), shade = (y0, y1, c0, c1) => { const q = g.createLinearGradient(0, b.Y(y1), 0, b.Y(y0)); q.addColorStop(0, c0); q.addColorStop(1, c1); return q; };
    b.fill([[-.64, 1.03], [.64, 1.03], [.70, .95], [.70, .60], [-.70, .60], [-.70, .95]], '#5d6266', .06);
    b.fill([[-.63, 1.022], [.63, 1.022], [.70, .94], [.70, .60], [-.70, .60], [-.70, .94]], shade(.70, 1.02, '#a6aaad', '#74797d'), .06);
    for (const s of [-1, 1]) {
      const L = [[.262, 1.005], [.585, .992], [.640, .905], [.612, .772], [.335, .758], [.232, .868]].map(([x, y]) => [x * s, y]);
      b.fill(L, '#33373a', .045); b.path(L, .045); g.save(); g.clip(); const q = g.createLinearGradient(0, b.Y(1), 0, b.Y(.77)); q.addColorStop(0, '#e6ecee'); q.addColorStop(.45, '#8e999f'); q.addColorStop(1, '#4b5359'); g.fillStyle = q; g.fillRect(1900, 0, 820, 1024);
      for (let i = 0; i < 26; i++) { const fx = 1900 + ((.22 + i * .0175) * s + .75) * S; g.fillStyle = i % 2 ? 'rgba(255,255,255,.20)' : 'rgba(30,38,44,.20)'; g.beginPath(); g.moveTo(fx, b.Y(1.02)); g.lineTo(fx + 7, b.Y(1.02)); g.lineTo(fx + 13 * s, b.Y(.75)); g.lineTo(fx + 13 * s - 7, b.Y(.75)); g.fill(); }
      for (const [x, r] of [[.512, .088], [.350, .074]]) { const cx = 1900 + (x * s + .75) * S, cy = b.Y(.882), h = g.createRadialGradient(cx, cy - 6, 2, cx, cy, r * S); h.addColorStop(0, '#ffffff'); h.addColorStop(.17, '#f4f7f8'); h.addColorStop(.27, '#7c868c'); h.addColorStop(.72, '#cdd6da'); h.addColorStop(1, '#a3aeb4'); g.fillStyle = h; g.beginPath(); g.arc(cx, cy, r * S, 0, 7); g.fill(); g.strokeStyle = '#687278'; g.lineWidth = 2; g.stroke(); }
      g.restore(); b.path(L, .045); g.strokeStyle = '#26292c'; g.lineWidth = 9; g.stroke();
      b.fill([[.10 * s, .735], [.115 * s, .735], [.115 * s, .72], [.10 * s, .72]], '#5a5f63', .006);
    }
    b.fill([[-.70, 1.142], [.70, 1.142], [.60, 1.70], [-.60, 1.70]], INK, .02); b.path([[-.575, 1.185], [.575, 1.185], [.492, 1.655], [-.492, 1.655]], .075); b.cut(() => g.fill());
    for (const [x0, x1] of [[.13, .50], [-.44, -.06]]) { b.line([[x0, 1.165], [(x0 + x1) / 2, 1.205]], INK, 9); b.line([[x0 + .02, 1.20], [x1, 1.235]], INK, 7); }
  }
  {                                                                                 // orqa tomoni
    const b = board(x => 1900 + (.75 - x) * S, 1024), seam = pts => { b.line(pts, '#ffffff', 9); b.line(pts, SEAM, 4.5); };
    seam([[.585, .54], [.585, 1.40], [.525, 1.672], [-.525, 1.672], [-.585, 1.40], [-.585, .54], [.585, .54]]);
    b.window([[.505, 1.185], [-.505, 1.185], [-.455, 1.615], [.455, 1.615]], .07, .034);
    b.line([[.05, 1.20], [-.36, 1.245]], INK, 7);
    b.fill([[.32, .905], [-.32, .905], [-.32, .715], [.32, .715]], '#d8dbdc', .02); b.fill([[.16, .945], [-.16, .945], [-.16, .915], [.16, .915]], INK, .01);
    b.text('DAMAS', .53, 1.03, '700 44px Rubik, Arial', '#17191b'); b.text('Deluxe', -.535, 1.03, 'italic 600 30px Rubik, Arial', '#d3321d', 'right');
  }
  const tex = pixelTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const uv = (k, v) => { const X = [1900 + (v.x + .75) * S, (1.76 - v.z) * S, 1900 + (.75 - v.x) * S, (v.z + 1.76) * S][k]; return [X / AW, 1 - ((k > 1 ? 1024 : 0) + (1.92 - v.y) * S) / AH]; }, plain = () => [(AW - 8) / AW, 1 - 8 / AH];

  const join = list => {
    const out = new THREE.BufferGeometry(), P = [], N = [], U = [];
    for (const q of list.map(q => q.toNonIndexed())) { for (const v of q.attributes.position.array) P.push(Math.round(v * 2e4) / 2e4); N.push(...q.attributes.normal.array); U.push(...q.attributes.uv.array); }
    out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); out.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return out;
  };
  const add = (geo, mat, shadow = true, parent = shell) => { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; parent.add(m); return m; };
  const P0 = [-1, 0, -1, 0], fine = quality.env ? 1 : .6, NU = [30, 48, 24, 48].map(n => Math.round(n * fine)), NW = Math.round(36 * fine), NR = Math.round(14 * fine);
  /* Yon panel to'ri eshik chizig'iga moslanadi: ustunlar CA…CB va qatorlar 1…NW−2 — eshik */
  const kit = doorKit(shell, CITY_CONFIG.vehicles.damas.door), front = y => (y < .6 ? 1.245 : y < 1.15 ? lerp(1.245, 1.235, (y - .6) / .55) : lerp(1.235, .80, (y - 1.15) / .522)), LO = S1(.345), HI = S1(1.672);
  const bend = (k, nu, ca, cb, u, y) => { const c = (k === 1 ? u : 1 - u) * nu, a = QZ(front(y), y), b = QZ(.135, y), q = c <= ca ? a * c / ca : c <= cb ? lerp(a, b, (c - ca) / (cb - ca)) : lerp(b, 1, (c - cb) / (nu - cb)); return k === 1 ? q : 1 - q; };
  const rowS = v => { const j = v * NW; return j <= 1 ? LO * j : j >= NW - 1 ? lerp(HI, 1, j - NW + 1) : lerp(LO, HI, (j - 1) / (NW - 2)); }, CA = Math.round(NU[1] * .11), CB = Math.round(NU[1] * .43);
  const halve = (g, nu, test) => { const I = g.index.array, A = [], B = []; for (let i = 0; i < I.length; i += 6) (test(i / 6 % nu, Math.floor(i / 6 / nu)) ? A : B).push(...I.slice(i, i + 6)); return [A, B].map(ix => { const q = g.clone(); q.setIndex(ix); return q; }); };
  const sideOf = k => halve(skin(k, 0, 1, NU[k], 0, 1, NW, 0, uv, (u, v) => { const s = rowS(v); return [bend(k, NU[k], CA, CB, u, Y0 + (YE - Y0) * s), s]; }), NU[k], (i, j) => { const c = k === 1 ? i : NU[k] - 1 - i; return c >= CA && c < CB && j > 0 && j < NW - 1; }), [doorL, restL] = sideOf(1), [doorR, restR] = sideOf(3);
  const lacquer = glossy({ map: tex, alphaTest: .5, metalness: .05, roughness: .38, clearcoat: .7, clearcoatRoughness: .18 }, .1), lining = new THREE.MeshLambertMaterial({ map: tex, alphaTest: .5, side: THREE.BackSide, color: '#6a6f74' });      // bo'yoq va ichki qoplama
  const body = kit.add(join([doorL]), join([restL, restR, ...[0, 2].map(k => skin(k, P0[k], 1, NU[k], 0, 1, NW, 0, uv, (u, v) => [lerp(P0[k], 1, u), rowS(v)])), ...[0, 1, 2, 3].map(k => skin(k, P0[k], 1, NU[k], 1, 2, NR, 0, plain, k % 2 ? (u, v) => [bend(k, NU[k], CA, CB, u, YE), 1 + v] : null))]), join([doorR]), [lacquer, lining]);
  add(body, lacquer);
  add(body, lining, false);
  const pane = glossy({ color: '#0e161b', transparent: true, opacity: .36, roughness: .04, metalness: .1, envMapIntensity: 2.2, depthWrite: false }, .3), shot = k => halve(skin(k, 0, 1, 16, 0, 1, 8, -.012, null, (u, v) => { const s = lerp(S1(1.13), S1(1.672), v); return [bend(k, 16, 2, 7, u, Y0 + (YE - Y0) * s), s]; }), 16, i => { const c = k === 1 ? i : 15 - i; return c >= 2 && c < 7; }), [paneL, backL] = shot(1), [paneR, backR] = shot(3);
  const glass = add(kit.add(join([paneL]), join([backL, backR, ...[0, 2].map(k => skin(k, P0[k], 1, 16, S1(1.13), S1(1.685), 8, -.012))]), join([paneR]), [pane], false), pane, false);
  glass.renderOrder = 5;

  const box = (w, h, d, x, y, z, color, rx = 0, ry = 0) => ({ geo: new THREE.BoxGeometry(w, h, d), m: mat4(x, y, z, 1, 1, 1, rx, ry), color });
  const BLACK = '#2b2d30', CLOTH = '#3b4046', DARK = '#0f1113';
  const lip = (y0, y1, d) => y => d * smooth(y0, y0 + .05, y) * smooth(y1, y1 - .035, y);
  const seat = (x, z, w) => [box(w, .15, .46, x, .555, z, CLOTH), box(w - .02, .64, .12, x, .915, z - .255, CLOTH, -.16), box(w * .62, .56, .03, x, .925, z - .19, '#4a5057', -.16)];
  const jamb = (s, z, d0, d1) => { const line = d => steps(14, t => { const y = lerp(.35, 1.668, t); return [s * (hw(y) - d), y, z(y)]; }); return ribbon(line(d0), line(d1)); };
  /* Eshikning o'zi: ko'zgu, ichki qoplama, tutqich, qalinlik */
  const panel = s => mergeGeo([
    box(.13, .20, .05, s * .835, 1.375, 1.03, BLACK, 0, s * .16), box(.112, .176, .006, s * .831, 1.375, 1.002, '#a9bcc6', 0, s * .16), box(.16, .022, .022, s * .735, 1.31, 1.045, BLACK), box(.16, .022, .022, s * .725, 1.43, 1.02, BLACK),
    box(.03, .50, 1.06, s * .648, .90, .69, '#565c61'), box(.05, .07, .62, s * .625, .99, .60, BLACK), box(.045, .03, .13, s * .622, 1.08, .34, '#b9bfc3'), box(.03, .20, .44, s * .650, .53, .36, '#565c61'),
    { geo: jamb(s, y => .139, .004, .055), color: '#d9dcdb' }, { geo: jamb(s, y => front(y) - .004, .004, .055), color: '#d9dcdb' }, { geo: ribbon(steps(4, t => [s * (hw(.35) - .004), .349, lerp(.14, .62, t)]), steps(4, t => [s * .63, .349, lerp(.14, .62, t)])), color: '#d9dcdb' }, { geo: ribbon(steps(4, t => [s * (hw(1.668) - .004), 1.668, lerp(.14, .80, t)]), steps(4, t => [s * .555, 1.668, lerp(.14, .80, t)])), color: '#d9dcdb' },
  ]);
  const trims = [
    patch(0, -1, 1, .265, .715, lip(.265, .715, .062), BLACK, 36, 14), ...both(-.012, QZ(1.315, .5), .265, .715, lip(.265, .715, .062), BLACK, 8, 14),        // old bamper
    patch(2, -1, 1, .285, .535, lip(.285, .535, .055), BLACK, 26, 10), ...both(QZ(-1.215, .4), 1.008, .285, .535, lip(.285, .535, .055), BLACK, 10, 10),       // orqa bamper
    ...[-1, 1].flatMap(s => [patch(0, s > 0 ? .16 : -.80, s > 0 ? .80 : -.16, .335, .392, .064, '#101113', 12, 2), patch(0, s > 0 ? .66 : -.885, s > 0 ? .885 : -.66, .535, .598, .066, '#e8741c', 6, 2)]),
    patch(0, -.40, .40, .435, .615, .0645, '#202224', 8, 2),
    box(.022, .07, .048, hw(1.42) - .004, 1.42, .125, '#e8741c'), box(.022, .07, .048, .004 - hw(1.42), 1.42, .125, '#e8741c'),                                                                          // ustundagi burilish chirog'i
    ...both(.02, .97, 1.684, 1.716, .012, '#e4e6e5', 40, 2),                                                                                              // tomchi tarnovi
    ...both(.958, 1, 1.02, 1.13, .009, '#e8741c', 3), ...both(.958, 1, .745, .81, .009, '#e9ecec', 3),
    ...[-1, 1].flatMap(s => { const a = s > 0 ? .86 : -1, b = s > 0 ? 1 : -.86; return [patch(2, a, b, 1.02, 1.13, .009, '#e8741c', 5), patch(2, a, b, .745, .81, .009, '#e9ecec', 5)]; }),
    // Eshik o'rni: ostona, o'rta ustun va old ustunning ichki yuzasi
    ...[-1, 1].flatMap(s => [box(.12, .06, 1.16, s * .60, .375, .69, DARK), { geo: jamb(s, y => .128, .02, .10), color: '#202326' }, { geo: jamb(s, y => front(y) + .008, .02, .10), color: '#202326' }]),
    // Ostki qism, g'ildirak uyalari, loy to'sgichlar
    box(1.16, .16, 2.95, 0, .30, -.02, DARK), box(1.26, .04, 3.05, 0, .42, -.02, '#24272a'),
    ...[.97, -.87].flatMap(z => [-1, 1].flatMap(s => [{ geo: new THREE.CylinderGeometry(.338, .338, .27, 22, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), m: mat4(s * .56, .272, z), color: DARK }, box(.02, .37, .68, s * .43, .44, z, DARK), box(.16, .19, .015, s * .60, .235, z - .345, '#141517')])),
    // Salon
    ...seat(.33, .36, .46), ...seat(-.33, .36, .46), ...seat(0, -.42, 1.12), ...seat(0, -1.16, 1.12),
    ...[[.33, .115], [-.33, .115], [.30, -.665], [-.30, -.665], [.30, -1.405], [-.30, -1.405]].map(([x, z]) => ({ geo: new THREE.CapsuleGeometry(.082, .10, 5, 12).rotateZ(Math.PI / 2), m: mat4(x, 1.335, z - .02, 1, 1, .62), color: CLOTH })),
    box(1.20, .17, .30, 0, 1.03, 1.21, '#2c3034'), box(.36, .07, .16, .33, 1.13, 1.17, '#24282b', .2), box(.20, .10, .02, 0, 1.03, 1.055, '#4b5258'), box(.03, .30, .03, .33, .90, 1.02, '#24282b', .6),
  ];
  const matt = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); add(kit.add(panel(1), mergeGeo(trims), panel(-1), [matt]), matt);
  const tail = add(mergeGeo([...both(.958, 1, .81, 1.02, .009, '#ffffff', 3), patch(2, .86, 1, .81, 1.02, .009, '#ffffff', 5), patch(2, -1, -.86, .81, 1.02, .009, '#ffffff', 5)]), new THREE.MeshLambertMaterial({ color: '#a01813', emissive: '#ff1a10', emissiveIntensity: .12 }));
  add(mergeGeo([-1, 1].map(s => patch(0, s > 0 ? .37 : -.99, s > 0 ? .99 : -.37, .758, 1.004, y => .014 * Math.sin(clamp((y - .758) / .246, 0, 1) * Math.PI) ** .5, '#ffffff', 12, 8))), new THREE.MeshPhongMaterial({ color: '#cfdde4', transparent: true, opacity: .16, specular: '#ffffff', shininess: 160, depthWrite: false }), false);
  const pt = plateTexture('90', 'D 000 MS');
  for (const [z, y, ry] of [[1.732, .525, 0], [-1.700, .81, Math.PI]]) { const m = add(new THREE.PlaneGeometry(.52, .114), new THREE.MeshLambertMaterial({ map: pt }), false); m.position.set(0, y, z); m.rotation.y = ry; }

  // Rul: haydovchi qo'li uni ushlab turadi
  const column = new THREE.Group(); column.position.set(.33, 1.10, .86); column.rotation.x = .72; shell.add(column);
  const rudder = new THREE.Group(); column.add(rudder);
  add(mergeGeo([{ geo: new THREE.TorusGeometry(.185, .014, 8, 30), color: '#16181a' }, { geo: new THREE.CylinderGeometry(.05, .06, .03, 14).rotateX(Math.PI / 2), color: '#202326' }, box(.34, .028, .012, 0, 0, 0, '#202326'), box(.028, .17, .012, 0, -.09, 0, '#202326')]), new THREE.MeshLambertMaterial({ vertexColors: true }), false, rudder);

  const hub = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2; return { geo: new THREE.BoxGeometry(.166, .078, .044), m: mat4(0, Math.cos(a) * .122, Math.sin(a) * .122, 1, 1, 1, a), color: '#3d4246' }; });
  const wheel = mergeGeo([{ geo: new THREE.CylinderGeometry(.272, .272, .13, 28).rotateZ(Math.PI / 2), color: '#17181a' }, { geo: new THREE.CylinderGeometry(.245, .245, .156, 28).rotateZ(Math.PI / 2), color: '#1d1e20' }, { geo: new THREE.CylinderGeometry(.188, .194, .162, 26).rotateZ(Math.PI / 2), color: '#e3e7e9' }, ...hub, { geo: new THREE.CylinderGeometry(.046, .046, .174, 14).rotateZ(Math.PI / 2), color: '#c3c9cc' }]);
  return { kit, tail, wheel, rudder, axles: [[.602, .97], [-.602, .97], [.602, -.87], [-.602, -.87]] };
}

/* Haydovchi holati: o'tirgan, qo'llari rulda va rul bilan birga buriladi */
function seatHero(h, turn, time, [thigh, shin] = [-1.42, .92]) {
  h.legL.thigh.rotation.set(thigh, 0, 0); h.legR.thigh.rotation.set(thigh, 0, 0); h.legL.shin.rotation.set(shin, 0, 0); h.legR.shin.rotation.set(shin - .06, 0, 0); h.legL.foot.rotation.set(0, 0, 0); h.legR.foot.rotation.set(0, 0, 0);
  h.body.position.y = 0; h.chest.rotation.set(.03, 0, turn * -.05); h.head.rotation.set(.02 + Math.sin(time * .9) * .015, turn * .30, 0);
  const a = clamp(turn, -.75, .75), c = Math.cos(a) * .165, s = Math.sin(a) * .165;
  h.reach(h.armL, c, .285 + s * .75, .375 + s * .5, .05); h.reach(h.armR, -c, .285 - s * .75, .375 - s * .5, -.05);
  h.phone.visible = false;
}

/* BYD Song Plus — o'yinchining asosiy mashinasi. Kuzov egri yuzalardan yig'iladi: pastki qism (old yoy, yon, orqa yoy),
   kapot, salon va tom. Chiroq, yozuv va panjaralar bitta suratda, old eshik oynasi va g'ildirak o'rni shaffof (alphaTest).
   Old +Z, chap +X, metrda */
function buildByd(shell) {
  const h = 2.39, w = .945, df = .56, dr = .46, y0 = .26, R = .365, ax = [1.46, -1.305], F = bowOf(w, df), B = bowOf(w, dr), zf = h - df, zr = dr - h, EXP = 2.6, PI = Math.PI;
  const zA = 1.10, zC = -2.16, z0 = .26, z1 = -1.80, wb = w - .085, fine = quality.env ? 1 : .7, nn = n => Math.max(2, Math.round(n * fine));
  // Silliq egri chiziq: berilgan nuqtalardan o'tadi, orada to'lqinlanmaydi
  const curve = P => { const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0])); for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); return x => { x = clamp(x, P[0][0], P[n - 1][0]); let i = 0; while (i < n - 2 && x > P[i + 1][0]) i++; const k = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / k, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + t) * k * m[i] + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * k * m[i + 1]; }; };
  const E = curve([[-2.39, 1.165], [-2.1, 1.20], [-1.6, 1.185], [-.6, 1.14], [.5, 1.10], [1.1, 1.09], [1.5, 1.06], [1.9, 1.01], [2.2, .955], [2.39, .910]]);      // oyna osti va kapot cheti balandligi
  const IS = curve([[0, .08], [.08, .032], [.2, .012], [.42, 0], [.62, .004], [.8, .018], [.92, .040], [1, .085]]), IF = curve([[0, .15], [.08, .06], [.2, .008], [.4, 0], [.6, .028], [.78, .075], [.92, .15], [1, .23]]), IR = curve([[0, .11], [.1, .035], [.25, 0], [.38, .006], [.5, .045], [.7, .055], [.80, .022], [.92, .015], [1, .07]]);
  const flank = (z, t) => IS(t) + smooth(.46, .80, ax[0] - z) * smooth(.46, .80, z - ax[1]) * (.030 * Math.exp(-(((t - .30) / .15) ** 2)) - .010 * Math.exp(-(((t - .66) / .07) ** 2)));      // eshikdagi botiq va qirra
  /* Pastki kuzov: z bo'yicha (yon) yoki yoy uzunligi s bo'yicha (old va orqa); t — pastdan tepaga 0…1 */
  const sideT = (z, t) => { const a = z > zf ? (z - zf) / df : z < zr ? (zr - z) / dr : 0, x = w * Math.max(0, 1 - a ** EXP) ** (1 / EXP); return [x * (1 - flank(z, t) / w), lerp(y0, E(z), t), z > zf ? z - IF(t) * a : z < zr ? z + IR(t) * a : z]; };
  const noseT = (s, t) => { const [x, k] = F.at(s), z = zf + k; return [x * (1 - IS(t) / w), lerp(y0, E(z), t), z - IF(t) * k / df]; }, tailT = (s, t) => { const [x, k] = B.at(s), z = zr - k; return [x * (1 - IS(t) / w), lerp(y0, E(z), t), z + IR(t) * k / dr]; };
  const sideY = (z, y) => sideT(z, (y - y0) / (E(z) - y0)), noseY = (s, y) => noseT(s, (y - y0) / (E(zf + F.at(s)[1]) - y0)), tailY = (s, y) => tailT(s, (y - y0) / (E(zr - B.at(s)[1]) - y0));
  // Salon: f — old ustundan orqa ustungacha, q — o'rtadan chetga, v — pastdan tepaga
  const yt = curve([[0, 1.525], [.2, 1.585], [.45, 1.605], [.8, 1.56], [1, 1.505]]), wt = curve([[0, .625], [.3, .66], [.7, .645], [1, .585]]), crown = q => .050 * (1 - q * q) + .018 * Math.exp(-(((Math.abs(q) - .60) / .10) ** 2)) * (1 - Math.abs(q) ** 8), puff = v => Math.sin(PI * clamp(v, 0, 1));
  const cabS = (f, v) => { const zb = lerp(zA, zC, f), yb = E(zb) - .03; return [lerp(wb, wt(f), v) + .034 * puff(v), lerp(yb, yt(f), v), lerp(zb, lerp(z0, z1, f), v)]; };
  const cabF = (q, v) => { const u = 1 - Math.abs(q) ** 2.3; return [q * (lerp(wb, wt(0), v) + .034 * puff(v)), lerp(E(zA) - .03 + crown(q) * u, yt(0) + .045 * u, v) + .012 * puff(v) * u, lerp(zA + .30 * u, z0 + .12 * u, v) + .02 * puff(v) * u]; };
  const cabR = (q, v) => { const u = 1 - Math.abs(q) ** 2.3; return [q * (lerp(wb, wt(1), v) + .034 * puff(v)), lerp(E(zC) - .03 + .02 * u, yt(1) + .045 * u, v) + .01 * puff(v) * u, lerp(zC - .10 * u, z1 - .06 * u, v) - .025 * puff(v) * u]; };
  const rim = (o, r) => {                          // tom cheti: o 0…1 old, 1…2 yon, 2…3 orqa
    const p = o <= 1 ? cabF(o, 1) : o <= 2 ? cabS(o - 1, 1) : cabR(3 - o, 1), a = r * PI / 2, k = 1 - Math.cos(a), f = o - 1, dz = o <= 1 ? -1 : o >= 2 ? 1 : f < .14 ? f / .14 - 1 : f > .86 ? (f - .86) / .14 : 0;
    return [p[0] * (1 - .085 * k / wt(clamp(f, 0, 1))), p[1] + .040 * Math.sin(a), p[2] + dz * .11 * k];
  };

  /* ── Yuza to'ri: normal hosiladan, tashqariga qaraydi. off — sirtdan ko'tarilish ── */
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const sheet = (fn, nu, nv, uv = () => BLANK, off = 0) => {
    const P = [], N = [], U = [], I = [], e = 2e-3; let vote = 0;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, p = fn(u, v), n = cross(sub(fn(Math.min(1, u + e), v), fn(Math.max(0, u - e), v)), sub(fn(u, Math.min(1, v + e)), fn(u, Math.max(0, v - e)))), l = Math.hypot(...n) || 1;
      P.push(p); N.push(n.map(a => a / l)); U.push(...uv(u, v, p)); vote += (n[0] * p[0] + n[1] * (p[1] - .75) + n[2] * p[2] * .3) / l;
    }
    const s = vote < 0 ? -1 : 1, g = new THREE.BufferGeometry(); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; s > 0 ? I.push(a, b, d, a, d, c) : I.push(a, d, b, a, c, d); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap((p, i) => p.map((a, k) => a + N[i][k] * s * off)), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N.flatMap(n => n.map(a => a * s)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
  };
  const both = fn => [1, -1].flatMap(s => fn((...p) => [p[0] * s, p[1], p[2]], s)), flip = (fn, s) => (u, v) => { const p = fn(u, v); return [p[0] * s, p[1], p[2]]; };
  const join = list => { const P = [], N = [], U = []; for (const g of list) { const q = g.index ? g.toNonIndexed() : g; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); U.push(...q.attributes.uv.array); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g; };
  const plain = (geo, m) => { const g = geo.clone().applyMatrix4(m), U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, ...BLANK); return g; };

  /* ── Surat: yon, old, orqa. Har biri [x, y, piksel/metr, tepa balandligi] ── */
  const AW = 2048, AH = 1776, SIDE = [4, 4, 500, 1.64], NOSE = [4, 724, 560, 1.03], TAIL = [4, 1188, 560, 1.25], ZM = -2.05, BLANK = [1800 / AW, 1 - 900 / AH], px = ([x, y, s, top], a, b) => [(x + a * s) / AW, 1 - (y + (top - b) * s) / AH];
  const k = Math.max(.7, quality.tex), cv = canvasOf(AW * k | 0, AH * k | 0), g = cv.getContext('2d'), P = brush(g), { rect, frame, disc, line, soft, text, grad } = P, PAINT = '#07080a', CLAD = '#33373b', STEEL = '#a9afb4';
  g.fillStyle = PAINT; g.fillRect(0, 0, cv.width, cv.height);
  const area = ([x, y, s, top], wide, tall, fn) => { g.save(); g.setTransform(cv.width / AW, 0, 0, cv.height / AH, 0, 0); g.beginPath(); g.rect(x, y, wide * s, tall * s); g.clip(); g.transform(s, 0, 0, -s, x, y + top * s); fn(); g.restore(); }, twin = fn => { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); fn(s); g.restore(); } };
  const hole = fn => { g.globalCompositeOperation = 'destination-out'; fn(); g.globalCompositeOperation = 'source-over'; }, dull = fn => { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .3; fn(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }, cut = (pts, a = .5) => { line(pts.map(([x, y]) => [x + .009, y - .004]), `rgba(190,205,215,${a * .42})`, .006); line(pts, '#000000', .009); }, wide = (s, x, y, hh, ww, c, f = '500') => { g.save(); g.translate(x, y); g.font = `${f} 100px Rubik, sans-serif`; const m = g.measureText(s).width; g.scale(ww / m, -hh / 72); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, 0, 4); g.restore(); };
  const board = (x, y) => { rect(x - .270, y - .062, .540, .124, '#2b2f36', .012); rect(x - .260, y - .054, .520, .108, '#12151c', .008); g.fillStyle = grad(y - .05, y + .05, '#ffffff00', '#ffffff16'); g.fillRect(x - .26, y - .054, .52, .108); text('SONG Plus', x, y - .002, .062, '#e4e8ec', '500|Rubik, sans-serif'); };
  const fin = (x0, x1, y, c = '#3a4148') => { line([[x0, y], [x1, y + .008]], '#000000', .030); line([[x0, y + .012], [x1, y + .020]], c, .008); };

  area(SIDE, 4.0, 1.42, () => {
    g.translate(-ZM, 0); const C = (f, v) => cabS(f, v).slice(1).reverse(), poly = (pts, c, r = .03) => soft(pts.map(([f, v, q]) => [...C(f, v), q ?? r]), c), sill = .40;
    // Plastik himoya: g'ildirak atrofi va eshik osti
    rect(ZM, .2, 4, sill - .2, CLAD); for (const a of ax) disc(a, R, R + .118, CLAD); soft([[ax[1] + .46, .455, .02], [ax[0] - .46, .455, .02], [ax[0] - .36, .39, .02], [ax[1] + .36, .39, .02]], CLAD);
    soft([[ax[1] + .52, .425, .01], [ax[0] - .52, .435, .01], [ax[0] - .60, .385, .01], [ax[1] + .60, .378, .01]], grad(.38, .435, '#5f656a', '#a9afb4', '#80868b'));
    // Oynalar: xrom hoshiya, qora ramka, to'q shisha
    const out = (d, e = 0) => [[.050 - e, .035 - d], [.655, .035 - d], [.80 + e * .6, .20 - d, .10], [.885 + e, .55, .10], [.865 + e, .925 + d, .08], [.075 - e, .925 + d]];
    poly(out(.055, .016), '#b4bbc0', .05); poly(out(.012, .004), '#050607', .045); const tint = grad(1.05, 1.5, '#11181c', '#1a242a', '#2b3a43');
    poly([[.495, .075], [.655, .075], [.745, .17], [.745, .905], [.495, .905]], tint); poly([[.768, .20], [.80, .235, .05], [.862, .56, .08], [.845, .895, .06], [.768, .905]], tint);
    hole(() => { poly([[.085, .075], [.455, .075], [.455, .905], [.10, .905]], '#000', .035); });
    // Eshiklar
    const zB = C(.475, 0)[0], zq = C(.755, 0)[0]; cut([[.98, E(.98)], [.955, .80], [.93, .46], [.90, .31]]); cut([[zB, E(zB)], [zB - .01, .72], [zB + .01, .31]]); cut([[zq, E(zq) + .06], [zq - .02, .98], [zq + .16, .80], [ax[1] + .51, .60], [ax[1] + .52, .31]]); cut([[.90, .31], [ax[1] + .52, .31]], .3);
    line([[ax[1] - .1, 1.0], [-.6, .975], [.6, .935], [1.5, .915]].map(([x, y]) => [x, y + .06]), '#ffffff12', .012); line([[-.75, .60], [0, .575], [.85, .60]], '#ffffff10', .016);
    hole(() => { for (const a of ax) disc(a, R, R + .046, '#000'); });
  });

  area(NOSE, F.A * 2, .81, () => {
    g.translate(F.A, 0); const A = F.A;
    twin(() => {
      rect(.52, .2, 1, .165, CLAD); soft([[.86, .20, .01], [1.4, .20, .01], [1.4, .455, .01], [1.14, .43, .04], [.98, .355, .02]], CLAD); disc(A + zf - ax[0], R, R + .118, CLAD);
      // Fara: ichkariga nayza, pastida oq chiziq
      const lamp = [[.40, .822, .01], [.62, .890, .06], [.86, .955, .08], [A - .10, .982, .02], [A - .02, .955, .02], [A - .10, .878, .04], [.92, .822, .08], [.66, .812, .05]]; soft(lamp, '#4a5158'); soft(lamp.map(([x, y, r]) => [.80 + (x - .80) * .975, .885 + (y - .885) * .90, r]), grad(.81, .98, '#0f1317', '#262d34', '#1a2026'));
      soft([[.92, .925, .01], [1.10, .955, .01], [1.09, .918, .01], [.92, .892, .01]], '#8b99a5'); for (const [x, y] of [[.955, .908], [1.012, .920], [1.066, .932]]) { rect(x - .020, y - .014, .040, .028, '#dfeaf5', .005); rect(x - .010, y - .007, .020, .014, '#ffffff', .003); }
      soft([[.64, .862, .01], [.87, .912, .01], [.87, .878, .01], [.68, .842, .01]], '#66737e'); line([[.68, .856], [.85, .896]], '#8f9ba5', .008); line([[.72, .850], [.86, .882]], '#6d7983', .006);
      line([[.42, .824], [.66, .820], [.92, .842], [A - .10, .896], [A - .05, .935]], '#e9f1f7', .009);
      line([[.55, .785], [.80, .788], [1.0, .815]], '#ffffff16', .014);
      // Yon havo yo'llari va bamper qirralari
      for (const f of [fn => fn(), dull]) f(() => { soft([[.84, .700, .01], [1.12, .722, .03], [1.14, .565, .03], [.90, .580, .02]], '#050607'); soft([[.90, .520, .02], [1.13, .525, .02], [1.08, .435, .03], [.80, .415, .03]], '#050607'); }); for (let i = 0; i < 2; i++) fin(.87 + i * .014, 1.11, .655 - i * .050, '#6d7780'); line([[.900, .535], [.815, .425]], '#b6bdc2', .014); line([[.90, .545], [1.13, .550]], '#ffffff30', .008);
      disc(.76, .52, .013, '#22272c'); disc(.44, .56, .010, '#22272c');
    });
    line([[-.42, .825], [-.2, .802], [.2, .802], [.42, .825]], '#ffffff14', .010); line([[-.80, .640], [-.35, .615], [.35, .615], [.80, .640]], '#ffffff12', .012);
    // Kumush himoya va panjara
    soft([[-.78, .275, .02], [-.54, .440, .05], [.54, .440, .05], [.78, .275, .02], [.62, .275, .02], [.49, .398, .03], [-.49, .398, .03], [-.62, .275, .02]], grad(.28, .43, '#7e858b', '#c6ccd0')); for (const f of [fn => fn(), dull]) f(() => soft([[-.48, .392, .02], [.48, .392, .02], [.58, .300, .02], [-.58, .300, .02]], '#050607'));
    for (let i = 0; i < 3; i++) line([[-.52, .318 + i * .024], [.52, .318 + i * .024]], '#3a4046', .006); rect(-.12, .305, .24, .075, '#0b0d0f', .01); line([[-.59, .300], [-.17, .300], [-.13, .284], [.13, .284], [.17, .300], [.59, .300]], '#a4abb0', .013);
    board(0, .520); disc(0, .625, .009, '#30363c');
    // BYD belgisi
    const m = .052, X = (a, b, o) => [o + a * .088, .848 + (b - .5) * m], L = (o, ...pts) => line(pts.map(([a, b]) => X(a, b, o)), '#eef3f6', .0095);
    L(-.152, [0, 1], [.86, 1], [1, .86], [1, .62], [.88, .5], [.1, .5]); L(-.152, [.88, .5], [1, .38], [1, .14], [.86, 0], [0, 0]); L(-.044, [0, 1], [.06, .62], [.22, .5], [.78, .5], [.94, .62], [1, 1]); L(-.044, [.5, .5], [.5, 0]); L(.064, [.06, 1], [.80, 1], [1, .80], [1, .20], [.80, 0], [.0, 0], [0, .55]);
    hole(() => twin(() => disc(A + zf - ax[0], R, R + .046, '#000')));
  });

  area(TAIL, B.A * 2, 1.03, () => {
    g.translate(B.A, 0); const A = B.A;
    twin(() => {
      // Chiroq bloki va orqadagi yaxlit chiziq foni
      const lampR = [[.30, 1.112, .02], [.66, 1.135, .03], [A + .02, 1.145, .02], [A + .02, 1.015, .02], [A - .16, .990, .04], [.60, .995, .02], [.46, 1.045, .02]]; soft(lampR, '#1a0608'); soft(lampR.map(([x, y, r]) => [x, 1.07 + (y - 1.07) * .88, r]), grad(1.0, 1.14, '#5e0c12', '#2a080b', '#6b1016'));
      line([[.34, 1.100], [.66, 1.122], [A, 1.130]], '#8d1a20', .010); for (let i = 0; i < 5; i++) line([[.70 + i * .08, 1.11], [.74 + i * .08, 1.015]], '#ffffff0c', .02);
      cut([[.665, 1.22], [.672, .990], [.665, .860], [.61, .68], [.40, .585], [0, .575]]); line([[.62, .635], [.47, .655], [.33, .880], [0, .892]], '#ffffff1a', .012); line([[.62, .665], [.50, .68], [.36, .905], [0, .917]], '#000000', .010);
      for (const f of [fn => fn(), dull]) f(() => soft([[.92, .860, .02], [1.02, .875, .02], [1.05, .625, .02], [.90, .610, .02], [.94, .70, .02]], '#020303')); for (let i = 0; i < 7; i++) line([[.955, .635 + i * .025], [1.035, .640 + i * .025]], '#30363c', .006); line([[.915, .855], [.935, .70], [.895, .61]], '#ffffff30', .008);
      line([[1.05, .60], [.80, .590], [.62, .600]], '#ffffff14', .012); soft([[.50, .572, .01], [.84, .560, .01], [.92, .585, .01], [.88, .538, .01], [.53, .540, .01]], '#7a1119'); line([[.53, .556], [.86, .552]], '#c4252f', .012);
      soft([[.60, .20, .01], [1.4, .20, .01], [1.4, .495, .01], [1.0, .485, .03], [.74, .43, .03]], CLAD);
      // Kumush yoy
      soft([[0, .515, .001], [.44, .515, .07], [.56, .455, .05], [.72, .275, .02], [.60, .275, .02], [.49, .420, .05], [.42, .455, .05], [0, .455, .001]], grad(.28, .51, '#6f767c', '#b9bfc4', '#959ba1')); soft([[0, .455, .001], [.42, .455, .05], [.49, .420, .05], [.52, .375, .02], [0, .375, .001]], '#08090b'); soft([[0, .392, .001], [.12, .392, .01], [.16, .415, .01], [.45, .412, .02], [.57, .290, .02], [0, .290, .001]], grad(.29, .41, '#5c6268', '#aeb4b9'));
    });
    rect(-.13, .398, .26, .036, '#030404', .008); for (let i = 0; i < 8; i++) rect(-.115 + i * .030, .402, .016, .028, '#1d2125');
    cut([[-.665, .980], [.665, .980]], 0); wide('BUILD YOUR DREAMS', 0, .985, .034, .56, '#aeb7bd', '400'); board(0, .790); disc(0, .915, .011, '#5a626a'); rect(-.05, .872, .10, .016, '#020202', .006);
    wide('EV', -.545, .805, .024, .050, '#c3cad0'); wide('SONG', .555, .845, .027, .105, '#b4bcc2', '400'); wide('PLUS', .555, .810, .027, .105, '#b4bcc2', '400');
  });
  const map = pixelTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;

  /* ── Materiallar ── */
  const envMap = busMirror(['#7b8590', '#a7afb7', '#d9dde0']), gloss = new THREE.MeshPhongMaterial({ map, alphaTest: .5, side: THREE.DoubleSide, envMap, combine: THREE.MixOperation, reflectivity: .9, specular: '#e8edf0', shininess: 240 });
  gloss.onBeforeCompile = s => {                    // qora lak va oyna yaltiraydi, plastik xira; ichki tomoni to'q kulrang
    nightly(s); s.fragmentShader = s.fragmentShader.replace('#include <specularmap_fragment>', `float lum = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), specularStrength = mix(.05, .5, (1. - smoothstep(.006, .022, lum)) * smoothstep(.8, .95, diffuseColor.a));
      if (!gl_FrontFacing) { diffuseColor.rgb = vec3(.045, .047, .05); specularStrength = 0.; }`).replace('#include <envmap_fragment>', GLOSS.replace('.36, 1.25', '.20, 1.45'));
  };
  gloss.customProgramCacheKey = () => 'byd';
  const add = (geo, mat, shadow = true, parent = shell) => { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; parent.add(m); return m; }, lambert = () => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

  /* ── Kuzov ── */
  const T = [0, .06, .10, .16, .26, .36, .46, .56, .66, .75, .83, .89, .94, .975, 1], row = v => { const i = Math.min(T.length - 2, v * (T.length - 1) | 0); return lerp(T[i], T[i + 1], v * (T.length - 1) - i); }, NT = T.length - 1;
  const hoodO = o => o < .5 ? noseT(o * 2 * F.A, 1) : sideT(lerp(zf, zA, o * 2 - 1), 1), deckO = o => o < .4 ? sideT(lerp(zC + .06, zr, o / .4), 1) : tailT((1 - (o - .4) / .6) * B.A, 1), across = (O, cr) => (u, v) => { const p = O(clamp(v, .004, .996)), q = u * 2 - 1; return [p[0] * q, p[1] + cr(q) * Math.min(1, p[0] / w * 1.25), p[2]]; };
  const pod = (a, b, c, p = 4.5, n = 14) => { const g = new THREE.SphereGeometry(1, n, n * .7 | 0), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const v = [q.getX(i), q.getY(i), q.getZ(i)], l = v.reduce((t, k) => t + Math.abs(k) ** p, 0) ** (-1 / p); q.setXYZ(i, v[0] * l * a / 2, v[1] * l * b / 2, v[2] * l * c / 2); } g.computeVertexNormals(); return g; };      // cheti yumaloq quti
  /* Yon to'r eshik chizig'iga moslanadi: ustunlar a…b — eshik, pastki qator — ostona. dA/dB — eshikning old va orqa cheti (y bo'yicha z) */
  const kit = doorKit(shell, CITY_CONFIG.vehicles.byd.door), zB = lerp(zA, zC, .475), dA = curve([[.31, .90], [.46, .93], [.80, .955], [1.08, .98]]), dB = curve([[.31, zB + .01], [.72, zB - .01], [1.13, zB]]), fA = .037, fB = .475;
  const nS = nn(44), sA = Math.round(nS * .235), sB = Math.round(nS * .606), nC = nn(26), cA = Math.max(1, Math.round(nC * .037)), cB = Math.round(nC * .475), three = (u, n, a, b, v) => { const c = u * n; return c <= a ? lerp(v[0], v[1], c / a) : c <= b ? lerp(v[1], v[2], (c - a) / (b - a)) : lerp(v[2], v[3], (c - b) / (n - b)); };
  const halve = (g, nu, test) => { const I = g.index.array, A = [], D = []; for (let i = 0; i < I.length; i += 6) (test(i / 6 % nu, Math.floor(i / 6 / nu)) ? A : D).push(...Array.from(I.slice(i, i + 6))); return [A, D].map(ix => { const q = g.clone(); q.setIndex(ix); return q; }); };
  const flankOf = s => {
    const low = halve(sheet(flip((u, v) => { const t = row(v), y = y0 + (1.11 - y0) * t; return sideT(three(u, nS, sA, sB, [zf, dA(y), dB(y), zr]), t); }, s), nS, NT, (u, v, p) => px(SIDE, p[2] - ZM, p[1])), nS, (i, j) => i >= sA && i < sB && j > 0);
    const up = halve(sheet(flip((u, v) => cabS(three(u, nC, cA, cB, [0, fA, fB, 1]), v), s), nC, nn(9), (u, v, p) => px(SIDE, p[2] - ZM, p[1])), nC, i => i >= cA && i < cB); return [[low[0], up[0]], [low[1], up[1]]];
  }, [doorL, restL] = flankOf(1), [doorR, restR] = flankOf(-1);
  const mirrorOf = s => [plain(pod(.235, .160, .150, 3.4, 20), mat4(s * 1.045, 1.200, .80, 1, 1, 1, 0, s * .16)), plain(new THREE.BoxGeometry(.16, .028, .055), mat4(s * .91, 1.125, .80))];
  const skins = [
    ...restL, ...restR, ...both((_, s) => [sheet(flip((u, v) => rim(u * 3, v), s), nn(48), 4)]),
    sheet((u, v) => noseT((u * 2 - 1) * F.A, row(v)), nn(56), NT, (u, v, p) => px(NOSE, u * 2 * F.A, p[1])), sheet((u, v) => tailT((u * 2 - 1) * B.A, row(v)), nn(52), NT, (u, v, p) => px(TAIL, (1 - u) * 2 * B.A, p[1])),
    sheet(across(hoodO, crown), 32, nn(34)), sheet(across(deckO, q => .02 * (1 - q * q)), 14, nn(18)), sheet((u, v) => { const o = clamp(v, .002, .998) * 3, p = rim(o, 1), q = u * 2 - 1; return [p[0] * q, p[1] + .038 * (1 - q * q) * Math.min(1, p[0] / .5), p[2]]; }, 12, nn(40)),
    sheet((u, v) => cabR(u * 2 - 1, v), nn(18), nn(8)),
    // Old oynaning qora hoshiyasi, kamera joyi
    sheet((u, v) => cabF(u * 2 - 1, lerp(.93, 1, v)), 18, 2, undefined, .003), sheet((u, v) => cabF(u * 2 - 1, lerp(0, .055, v)), 18, 2, undefined, .003), sheet((u, v) => cabF((u * 2 - 1) * lerp(.10, .22, v), lerp(.80, .95, v)), 6, 3, undefined, .003), ...both((_, s) => [sheet(flip((u, v) => cabF(lerp(.945, 1, u), v), s), 2, nn(9), undefined, .003)]),
    // Orqa qanot
    ...[[(u, v) => [lerp(-1, 1, u) * lerp(.555, .585, v), 1.553 - .028 * v + .038 * (1 - (u * 2 - 1) ** 2), -1.76 - .27 * v - .05 * (1 - (u * 2 - 1) ** 2)], 3], [(u, v) => [lerp(-1, 1, u) * lerp(.585, .565, v), 1.525 - .036 * v + .038 * (1 - (u * 2 - 1) ** 2), -2.03 + .02 * v - .05 * (1 - (u * 2 - 1) ** 2)], 1], [(u, v) => [lerp(-1, 1, u) * lerp(.565, .54, v), 1.489 + .01 * v + .038 * (1 - (u * 2 - 1) ** 2), -2.01 + .22 * v - .05 * (1 - (u * 2 - 1) ** 2)], 2]].map(([f, n]) => sheet(f, 16, n)),
    ...both((_, s) => [plain(new THREE.BoxGeometry(.02, .034, .25), mat4(s * .578, 1.505, -1.90, 1, 1, 1, 0, s * -.02)),]),
    plain(new THREE.ConeGeometry(.045, .10, 8), mat4(0, 1.665, -1.52, .5, 1, 1.5, -.5)),
  ];
  const body = add(kit.add(join([...doorL, ...mirrorOf(1)]), join(skins), join([...doorR, ...mirrorOf(-1)]), [gloss]), gloss); body.receiveShadow = false;
  const pane = new THREE.MeshLambertMaterial({ color: '#16232a', transparent: true, opacity: .34, depthWrite: false, side: THREE.DoubleSide, envMap, combine: THREE.MixOperation, reflectivity: .42 }), window = s => join([sheet(flip((u, v) => cabS(lerp(.05, .47, u), v), s), nn(10), nn(6), undefined, -.010)]);
  const glass = add(kit.add(window(1), join([sheet((u, v) => cabF(u * 2 - 1, v), nn(20), nn(8), undefined, -.004)]), window(-1), [pane], false), pane, false); glass.renderOrder = 5;

  /* ── Plastik, xrom, salon ── */
  const pad = (a, b, c, x, y, z, color, rx = 0, ry = 0) => ({ geo: pod(a, b, c), m: mat4(x, y, z, 1, 1, 1, rx, ry), color }), box = (a, b, c, x, y, z, color, rx = 0, ry = 0) => ({ geo: new THREE.BoxGeometry(a, b, c), m: mat4(x, y, z, 1, 1, 1, rx, ry), color }), arch = (a, s) => ({ geo: sheet(flip((u, v) => { const t = lerp(-.16, PI + .16, u), r = lerp(R + .046, R + .118, v), bulge = .020 * Math.sin(PI * Math.min(1, v * 1.2 + .1)); const p = sideY(a + Math.cos(t) * r, Math.max(y0, R + Math.sin(t) * r)); return [p[0] + bulge, p[1], p[2]]; }, s), nn(30), 4), color: '#2b2f33' });
  const tube = (pts, r, color, n = 24) => ({ geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 6), color }), SEAT = '#6d6a65', SEAT2 = '#5b5853', DARK = '#15171a';
  const seat = (x, z, ww) => [pad(ww, .14, .50, x, .55, z, SEAT), pad(ww - .02, .60, .13, x, .88, z - .27, SEAT, -.18), pad(ww * .64, .50, .02, x, .89, z - .20, SEAT2, -.18), pad(ww * .5, .17, .10, x, 1.26, z - .345, SEAT, -.12)];
  const knob = (z, y, s) => { const p = sideY(z, y); return [{ geo: new THREE.CapsuleGeometry(.017, .165, 4, 8).rotateX(PI / 2), m: mat4(s * (p[0] + .014), y, z), color: '#c5cbd0' }, { geo: new THREE.CircleGeometry(.045, 12).rotateY(s * PI / 2), m: mat4(s * (p[0] + .003), y - .004, z, 1, .8, 1.3), color: '#0b0c0e' }]; };
  const rib = (a, b, s) => ({ geo: sheet(flip((u, v) => { const p = sideY(lerp(a, b, u), lerp(.382, .432, v)); return [p[0] + .022 * Math.sin(PI * v), p[1], p[2]]; }, s), 12, 4), color: '#8d9398' });      // eshik ostidagi kumush chiziq
  const edge = (s, z, d) => steps(9, t => { const y = lerp(.312, 1.10, t), p = sideY(z(y), y); return [s * (p[0] - d), y, p[2]]; }), upper = (s, f, d) => steps(6, t => { const p = cabS(f, t); return [s * (p[0] - d), p[1], p[2]]; });
  /* Eshikning o'zi: tutqich, ko'zgu, kumush chiziq, ichki qoplama, qalinlik */
  const panel = s => mergeGeo([
    ...knob(.02, .965, s), rib(dA(.4) - .008, dB(.4) + .003, s), box(.185, .118, .004, s * 1.034, 1.200, .7245, '#93a5b0', 0, s * .16),
    pad(.07, .70, 1.32, s * .815, .72, .235, '#2a2d31'), box(.05, .20, 1.10, s * .775, .90, .25, SEAT2), pad(.09, .07, .62, s * .755, .80, .12, '#33373b'), box(.03, .035, .15, s * .745, .985, .42, '#c2c8cc'), { geo: new THREE.CylinderGeometry(.095, .095, .02, 20).rotateZ(PI / 2), m: mat4(s * .777, .52, .62), color: '#121416' }, box(.02, .05, .50, s * .776, .50, .05, '#4b4f54'),
    ...[y => dB(y) + .003, y => dA(y) - .003].map(z => ({ geo: ribbon(edge(s, z, .003), edge(s, z, .11)), color: '#0b0c0e' })), ...[fA + .002, fB - .002].map(f => ({ geo: ribbon(upper(s, f, .003), upper(s, f, .045)), color: '#0b0c0e' })),
    { geo: ribbon(steps(6, t => { const p = sideY(lerp(dA(.31), dB(.31), t), .312); return [s * (p[0] - .003), .312, p[2]]; }), steps(6, t => [s * .80, .312, lerp(dA(.31), dB(.31), t)])), color: '#0b0c0e' }, { geo: ribbon(steps(6, t => { const p = cabS(lerp(fA, fB, t), .995); return [s * (p[0] - .004), p[1] - .003, p[2]]; }), steps(6, t => { const p = cabS(lerp(fA, fB, t), .995); return [s * (p[0] - .045), p[1] - .01, p[2]]; })), color: '#0b0c0e' },
  ]);
  const trims = [
    ...both((_, s) => [
      ...ax.map(a => arch(a, s)), ...knob(-.86, 1.005, s), rib(dB(.4) - .003, ax[1] + .56, s),
      tube([[.60, 1.590, -.02], [.612, 1.643, -.16], [.622, 1.667, -.55], [.606, 1.650, -1.05], [.578, 1.608, -1.48], [.560, 1.558, -1.62]].map(([x, y, z]) => [x * s, y, z]), .015, '#c2c8cc', nn(26)),
      ...ax.map(a => ({ geo: new THREE.CylinderGeometry(R + .05, R + .05, .33, nn(24), 1, true, 0, PI).rotateZ(PI / 2), m: mat4(s * .765, R, a), color: '#0c0d0f' })), ...ax.map(a => box(.02, .46, .86, s * .60, .52, a, '#0c0d0f')),
    ]),
    { geo: new THREE.RingGeometry(.090, .095, 28).rotateY(PI / 2), m: mat4(sideY(-1.62, .99)[0] + .004, .99, -1.62, 1, 1, 1, 0, .06), color: '#2f353a' },
    box(1.16, .10, 3.7, 0, .28, -.04, '#0c0d0f'), box(1.16, .04, 3.2, 0, .40, -.3, '#1b1d20'), box(.40, .012, .02, -.22, 1.28, -2.128, '#050506', .5, .08), box(.05, .03, .04, 0, 1.27, -2.15, '#0b0c0e'),
    ...[[-.52, .06], [.10, .66]].map(([a, b]) => tube([0, .33, .66, 1].map(t => { const p = cabF(lerp(a, b, t), .045 + .05 * t); return [p[0], p[1] + .014, p[2] + .010]; }), .008, '#0b0c0e', 10)),
    // Salon: panel, ekran, konsol, o'rindiqlar
    box(1.52, .20, .46, 0, 1.02, .83, '#24272b'), box(1.50, .05, .30, 0, 1.11, .80, '#2e3237', .12), box(1.44, .05, .02, 0, 1.02, .595, '#6f6b65'), box(.36, .21, .02, 0, 1.14, .60, '#0a0d11', -.15), box(.33, .18, .004, 0, 1.14, .588, '#1f4a6d', -.15), box(.30, .09, .10, .39, 1.125, .72, '#1a1d20'), box(.24, .26, 1.05, 0, .52, .08, '#2a2d31'), box(.20, .02, .60, 0, .655, .10, '#5d5a55'),
    ...seat(.39, -.02, .50), ...seat(-.39, -.02, .50), ...seat(0, -.98, 1.30), // Eshik o'rni: ostona, o'rta va old ustunlar; orqa eshik qoplamasi
    ...both((_, s) => [box(.05, .50, .33, s * .80, .72, -.625, '#2a2d31'), box(.28, .09, 1.42, s * .74, .345, .24, '#17191c'), box(.05, .60, .36, s * .60, .62, 1.10, '#17191c'), { geo: ribbon(edge(s, y => dB(y) - .006, .012), edge(s, y => dB(y) - .006, .17)), color: '#17191c' }, { geo: ribbon(edge(s, y => dA(y) + .006, .012), edge(s, y => dA(y) + .006, .30)), color: '#17191c' }]),
  ];
  const matt = lambert(); add(kit.add(panel(1), mergeGeo(trims), panel(-1), [matt]), matt);

  /* ── Chiroqlar ── */
  const strip = (at, s0, s1, a, b, n = 20) => sheet((u, v) => at(lerp(s0, s1, u), lerp(a(u), b(u), v)), n, 1, undefined, .005), c = y => () => y;
  const tail = add(mergeGeo([{ geo: strip(tailY, -B.A, B.A, c(1.064), c(1.078), nn(48)) }, ...[-1, 1].flatMap(s => [strip(tailY, .48 * s, (B.A - .02) * s, u => 1.045 - .012 * Math.min(1, u * 6), c(1.058)), strip(tailY, .70 * s, (B.A - .06) * s, c(1.010), c(1.026), 12), strip(tailY, .93 * s, .955 * s, c(1.010), c(1.115), 3)].map(geo => ({ geo }))), box(.34, .012, .006, 0, 1.541, -2.088, '#ffffff')].map(p => ({ ...p, color: '#ffffff' }))), new THREE.MeshLambertMaterial({ color: '#c01a1c', emissive: '#ff2318', emissiveIntensity: .7, side: THREE.DoubleSide }), false);
  add(mergeGeo([-1, 1].flatMap(s => [strip(noseY, .43 * s, (F.A - .10) * s, u => .8185 + .072 * u ** 2.4, u => .8265 + .074 * u ** 2.4, 16), ...[.955, 1.012, 1.066].map((x, i) => strip(noseY, (x - .013) * s, (x + .013) * s, c(.899 + i * .012), c(.917 + i * .012), 2))].map(geo => ({ geo, color: '#ffffff' })))), new THREE.MeshBasicMaterial({ color: '#f2f8ff', side: THREE.DoubleSide }), false);

  /* ── Rul va g'ildirak: 10 ta qayrilgan pichoqli disk ── */
  const column = new THREE.Group(); column.position.set(.39, 1.03, .48); column.rotation.x = .72; shell.add(column); const rudder = new THREE.Group(); column.add(rudder);
  add(mergeGeo([{ geo: new THREE.TorusGeometry(.182, .015, 8, 28), color: '#17191c' }, { geo: new THREE.CylinderGeometry(.055, .06, .03, 14).rotateX(PI / 2), color: '#202326' }, box(.34, .034, .012, 0, 0, 0, '#2a2e32'), box(.030, .17, .012, 0, -.09, 0, '#2a2e32')]), lambert(), false, rudder);
  const blade = (side, i) => {
    const q = [], at = (r, a, x) => [side * x, Math.cos(a) * r, Math.sin(a) * r], a0 = i / 10 * PI * 2, n = 4; for (let j = 0; j < n; j++) { const e = m => { const t = m / n, r = lerp(.050, .258, t), hw = lerp(.010, .030, t ** 1.3) / r, c = a0 + .34 * t * t, x = lerp(.100, .116, t); return [at(r, c - hw, x), at(r, c + hw, x), at(r, c + hw + lerp(.012, .034, t) / r, x - .022)]; }, A = e(j), D = e(j + 1); q.push([[A[0], A[1], D[1], D[0]], '#8e959a'], [[A[1], A[2], D[2], D[1]], '#24282b']); }
    return q.map(([f, color]) => ({ geo: quads([side > 0 ? [...f].reverse() : f]), color }));
  };
  const tyre = new THREE.LatheGeometry([[.268, -.112], [.30, -.120], [.345, -.112], [.362, -.090], [R, -.05], [R, .05], [.362, .090], [.345, .112], [.30, .120], [.268, .112]].map(p => new THREE.Vector2(...p)), nn(36)).rotateZ(PI / 2);
  const wheel = mergeGeo([{ geo: tyre, color: '#0d0e0f' }, { geo: new THREE.CylinderGeometry(.270, .270, .19, 28, 1, true).rotateZ(PI / 2), color: '#2a2d30' }, { geo: new THREE.CylinderGeometry(.262, .262, .10, 28).rotateZ(PI / 2), color: '#0f1012' }, { geo: new THREE.CylinderGeometry(.165, .165, .13, 24).rotateZ(PI / 2), color: '#565c61' }, { geo: new THREE.CylinderGeometry(.052, .060, .225, 16).rotateZ(PI / 2), color: '#5d6368' }, { geo: new THREE.CylinderGeometry(.034, .034, .232, 14).rotateZ(PI / 2), color: '#16181b' },
    ...[-1, 1].flatMap(s => [{ geo: new THREE.RingGeometry(.256, .270, 36).rotateY(s * PI / 2), m: mat4(s * .118, 0, 0), color: '#7d8489' }, ...Array.from({ length: 10 }, (_, i) => blade(s, i)).flat()])]);
  return { kit, tail, wheel, rudder, axles: [[.815, ax[0]], [-.815, ax[0]], [.815, ax[1]], [-.815, ax[1]]] };
}

