/* ════════════════════════════════════════════════════════════════════
   8e. Yangiariq ko'chasining temir yo'l ustidan o'tuvchi ko'prigi — suratlar bo'yicha
   O'rni va yo'nalishi xaritadan, balandligi va kesimi suratdan taxmin qilingan (metrda).
   Kesim: s — o'qdan ko'ndalang, y — shu joydagi qatnov qismidan balandlik
   ════════════════════════════════════════════════════════════════════ */
function buildOverpass(tex) {
  const O = OTP, low = quality.tex < 1, world = new Site(0, 0, 0), R = makeRng(43), W0 = O.road, W1 = O.wall, E = O.edge;
  const PAR = .85, CURB = .14, RAIL = E - .16, SLAB = .45, BEAM = 1.35, OPEN = O.z0 + 1.2, SHUT = O.z1 - 1.2;      // to'siq, bordyur, panjara o'qi, plita, to'sin osti
  const at = (z, s, y) => { const [x, w] = O.toWorld(z, s * M); return [x / M, O.h(z) / M + y, w / M]; };
  const onGround = (z, s, y = 0) => { const p = at(z, s, 0); p[1] = y; return p; };
  const put = (prim, z, s, y, sx, sy, sz, color, o = {}) => { const [x, w] = O.toWorld(z, s * M); putInstance(prim, mat4(x, (o.ground ? 0 : O.h(z)) + y * M, w, sx * M, sy * M, sz * M, 0, Math.atan(O.slope(z)) + (o.ry ?? 0)), color, o); };
  const solid = (z, dz, s, w, y0, y1, tag) => { const g = O.slope(z), [x, k] = O.toWorld(z, s * M); addCollider(x, k, w * M, dz * Math.hypot(1, g) + .06, Math.atan(g), y0, y1, tag); };

  // Bo'ylama kesmalar va ularning boshidan uzunligi
  const Z = [OPEN, SHUT, ...O.span]; for (let i = 0; i <= 65; i++) { const z = lerp(O.z0, O.z1, i / 65); if (Z.slice(0, 4).every(q => Math.abs(q - z) > .5)) Z.push(z); } Z.sort((a, b) => a - b);
  const run = [0]; for (let i = 1; i < Z.length; i++) { const a = at(Z[i - 1], 0, 0), b = at(Z[i], 0, 0); run.push(run[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }

  const road = new Sheet(), beton = new Sheet(), wall = new Sheet(), paint = new Sheet(), net = new Sheet();
  const lift = z => O.lift(z);
  for (let i = 0; i < Z.length - 1; i++) {
    const a = Z[i], b = Z[i + 1], la = run[i], lb = run[i + 1], mid = (a + b) / 2, span = mid > O.span[0] && mid < O.span[1], ha = O.h(a) / M, hb = O.h(b) / M, La = lift(a), Lb = lift(b);
    /* Kesimdagi (s0, y0)–(s1, y1) chizig'ini bo'ylama tortadi; y — [a dagi, b dagi] */
    const band = (S, s0, y0, s1, y1, nx, ny, v0 = 0, v1 = Math.hypot(s1 - s0, (y1[0] ?? y1) - (y0[0] ?? y0))) => {
      const [p, q] = [y0, y1].map(y => Array.isArray(y) ? y : [y, y]);
      S.to(nx, ny, 0).quad(at(a, s0, p[0]), at(b, s0, p[1]), at(b, s1, q[1]), at(a, s1, q[0]), [la, v0], [lb, v0], [lb, v1], [la, v1]).to();
    };
    { const A = at(a, -W1, 0), B = at(b, -W1, 0), C = at(b, W1, 0), D = at(a, W1, 0), t = 5.2, uv = p => [p[0] / t, p[2] / t]; road.color('#5d6064').k.lerp(new THREE.Color('#7a7d80'), smooth(0, 14, Math.min(mid - O.z0, O.z1 - mid))); road.to(0, 1, 0).quad(A, B, C, D, uv(A), uv(B), uv(C), uv(D)).to(); }
    for (const s of [0, -W0 / 2, W0 / 2]) band(paint.color('#c8c8c2'), s - .07, .02, s + .07, .02, 0, 1);
    const low0 = [Math.max(-SLAB, -ha), Math.max(-SLAB, -hb)], floor = [-ha, -hb];
    for (const q of [-1, 1]) {
      const x = s => q * s, face = [x(E), x(E - .2), x(E - .3)];
      if (a >= OPEN - .01 && b <= SHUT + .01) {     // oq beton to'siq
        band(wall, x(W0), 0, x(W0), PAR, -q, 0, 0, PAR); band(wall, x(W0), PAR, x(W1), PAR, 0, 1, .9, 1); band(wall, x(W1), [La, Lb], x(W1), PAR, q, 0, .18, PAR);
      }
      beton.color('#b7b2a7'); band(beton, x(W1), [La, Lb], x(face[2] * q), [La, Lb], 0, 1); band(beton, x(W1), 0, x(W1), [La, Lb], -q, 0);
      beton.color('#d3cec2'); band(beton, face[2], [La, Lb], face[2], [La + CURB, Lb + CURB], -q, 0); band(beton, face[2], [La + CURB, Lb + CURB], face[0], [La + CURB, Lb + CURB], 0, 1);
      beton.color('#c4bfb3'); band(beton, face[0], low0, face[0], [La + CURB, Lb + CURB], q, 0);
      if (span) { beton.color('#8f8c84'); band(beton, x(E), -SLAB, x(7.5), -SLAB, 0, -1); }
      else if (Math.max(ha, hb) > SLAB) { beton.color('#b9b4a8'); band(beton, x(E), low0, face[1], low0, 0, -1); band(beton, face[1], floor, face[1], low0, q, 0, ha, SLAB); }
    }
    if (span) {
      beton.color('#7f7d76'); band(beton, -7.5, -SLAB, 7.5, -SLAB, 0, -1);
      for (let k = 0; k < 6; k++) { const s = -7.2 + k * 2.88; beton.color('#a7a399'); band(beton, s - .3, -BEAM, s - .3, -SLAB, -1, 0); band(beton, s + .3, -BEAM, s + .3, -SLAB, 1, 0); beton.color('#96938a'); band(beton, s - .3, -BEAM, s + .3, -BEAM, 0, -1); }
    }
  }
  // Ko'tarma uchidagi devorlar, to'siq va plita uchlari
  O.span.forEach((z, i) => { const f = i ? -1 : 1; beton.color('#aaa69b').to(0, 0, f).quad(onGround(z, -E + .2), onGround(z, E - .2), at(z, E - .2, -SLAB), at(z, -E + .2, -SLAB), [0, 0], [2 * E, 0], [2 * E, 6], [0, 6]).to(); });
  for (const [z, f] of [[OPEN, -1], [SHUT, 1]]) for (const q of [-1, 1]) wall.to(0, 0, f).quad(at(z, q * W0, 0), at(z, q * W1, 0), at(z, q * W1, PAR), at(z, q * W0, PAR), [.4, .3], [.8, .3], [.8, .8], [.4, .8]).to();
  for (const z of O.piers) {                     // ustunlar va rigel
    put('box', z, 0, -BEAM - .75, 15.6, .75, 1.3, '#9f9c93');
    const top = O.h(z) / M - BEAM - .7; for (const s of [-5.7, -1.9, 1.9, 5.7]) { put('cyl', z, s, 0, .95, top, .95, '#aaa79e', { ground: true }); solid(z, .95 * M, s, .95, -.1, top * M, 'bino'); }
  }

  // Deformatsiya choklari, yoriqlar va yamoqlar
  const across = (z, w, c, s0 = -W0, s1 = W0, bend = 0, y = .014) => { paint.color(c).to(0, 1, 0); const n = bend ? 6 : 1, P = Array.from({ length: n + 1 }, (_, i) => [lerp(s0, s1, i / n), z + (i % n ? (R() - .5) * bend : 0)]); for (let i = 0; i < n; i++) { const [p, q] = [P[i], P[i + 1]]; paint.quad(at(p[1], p[0], y), at(q[1], q[0], y), at(q[1] + w * M, q[0], y), at(p[1] + w * M, p[0], y), [0, 0], [0, 0], [0, 0], [0, 0]); } paint.to(); };
  for (const z of [O.span[0], ...O.piers, O.span[1]]) { across(z - .12, .45, '#4d4f52', -W0, W0, 0, .01); across(z - .02, .1, '#1f2123'); }
  for (let z = O.z0 + 6; z < O.z1 - 4; z += 5 + R() * 6) { const s = (R() - .5) * 8, w = 2 + R() * 5; across(z, .05, '#3a3c3f', Math.max(-W0, s - w), Math.min(W0, s + w), .5); }
  for (const [s0, z0, z1] of [[.55, 374, 431], [-3.9, 398, 446]]) {      // bo'ylama yoriq: chiziq yonidan ilon izi bo'lib ketadi
    paint.color('#3b3d41').to(0, 1, 0); let s = s0, w = .02; for (let z = z0; z < z1; z += .4) { const t = s + (R() - .5) * .13 + (s0 - s) * .16, e = z > z1 - 1 ? .005 : .012 + R() * R() * .05; paint.quad(at(z, s, .013), at(z + .4, t, .013), at(z + .4, t + e / M, .013), at(z, s + w / M, .013), [0, 0], [0, 0], [0, 0], [0, 0]); s = t; w = e; } paint.to();
  }
  if (!low) for (let i = 0; i < 9; i++) { const z = lerp(O.z0 + 8, O.z1 - 8, R()), s = -5 + R() * 9; across(z, 2 + R() * 4, i % 2 ? '#5b5d60' : '#696b6e', s, s + .9 + R() * 1.3, 0, .008); }

  // Panjara: har 3 m da ustun
  const full = run.at(-1), zOf = l => { let i = 1; while (i < run.length - 1 && run[i] < l) i++; return lerp(Z[i - 1], Z[i], (l - run[i - 1]) / (run[i] - run[i - 1])); }, first = 3.6, n = Math.round((full - 2 * first) / 3), foot = z => lift(z) + CURB;
  PRIMS.temirustun = mergeGeo([
    { geo: new THREE.BoxGeometry(.13, 1.16, .13), m: mat4(0, .58, 0), color: '#4a372b' }, { geo: new THREE.BoxGeometry(.22, .1, .22), m: mat4(0, .05, 0), color: '#44322a' }, { geo: new THREE.BoxGeometry(.2, .06, .2), m: mat4(0, 1.16, 0), color: '#523d30' },
    ...(low ? [] : [{ geo: new THREE.BoxGeometry(.17, .05, .17), m: mat4(0, .16, 0), color: '#523d30' }]), { geo: new THREE.IcosahedronGeometry(.095, low ? 0 : 1), m: mat4(0, 1.27, 0), color: '#523d30' }]).scale(M, M, M);
  FAR.temirustun = low ? 60 : 130;
  for (const q of [-1, 1]) for (let i = 0; i <= n; i++) {
    const z = zOf(first + (full - 2 * first) * i / n), [x, w] = O.toWorld(z, q * RAIL * M); putInstance('temirustun', mat4(x, O.h(z) + foot(z) * M, w, 1, 1, 1, 0, Math.atan(O.slope(z))), '#ffffff', { mat: 'lamp', shadow: !low });
    if (i < n) { const b = zOf(first + (full - 2 * first) * (i + 1) / n), y = foot(z), t = foot(b), u = q > 0 ? [1, 0] : [0, 1]; net.quad(at(z, q * RAIL, y), at(b, q * RAIL, t), at(b, q * RAIL, t + 1.1), at(z, q * RAIL, y + 1.1), [u[0], 0], [u[1], 0], [u[1], 1], [u[0], 1]); }
  }
  // Baland chiroqlar: bitta qiya yelka, ikki tomonda
  PRIMS.kopchiroq = mergeGeo([
    { geo: new THREE.CylinderGeometry(.075, .13, 9.6, low ? 5 : 8), m: mat4(0, 4.8, 0), color: '#aeb4b6' }, { geo: new THREE.CylinderGeometry(.16, .18, .5, low ? 5 : 8), m: mat4(0, .25, 0), color: '#9ba1a3' },
    { geo: new THREE.BoxGeometry(2.7, .075, .075), m: mat4(-1.28, 10.02, 0, 1, 1, 1, 0, 0, -.33), color: '#aeb4b6' }, { geo: new THREE.BoxGeometry(.75, .1, .27), m: mat4(-2.72, 10.5, 0, 1, 1, 1, 0, 0, -.25), color: '#6f777a' }]).scale(M, M, M);
  FAR.kopchiroq = 300;
  for (let z = O.z0 + 5; z < O.z1 - 3; z += 11.6) for (const q of [-1, 1]) { const [x, w] = O.toWorld(z, q * (E - .02) * M); putInstance('kopchiroq', mat4(x, O.h(z) + (lift(z) - .3) * M, w, 1, 1, 1, 0, Math.atan(O.slope(z)) + (q > 0 ? 0 : Math.PI)), '#ffffff', { mat: 'lamp' }); }

  // To'qnashuv: ko'tarma tanasi yoki plita, to'siq, panjara. Pastdan yurgan odamga plita — shift
  const parts = 50;
  for (let i = 0; i < parts; i++) {
    const a = lerp(O.z0, O.z1, i / parts), b = lerp(O.z0, O.z1, (i + 1) / parts), z = (a + b) / 2, dz = b - a, lo = Math.min(O.h(a), O.h(b)), hi = Math.max(O.h(a), O.h(b));
    const open = z > O.span[0] && z < O.span[1]; if (lo > .35 * M) solid(z, dz, 0, 2 * E - .1, open ? lo - BEAM * M : -1, lo - .12 * M, 'bino');
    const p = Math.max(a, OPEN), e = Math.min(b, SHUT), k = (p + e) / 2, d = e - p; if (d < .05) continue;
    for (const q of [-1, 1]) {
      solid(k, d, q * (W0 + W1) / 2, W1 - W0, lo - .2 * M, hi + PAR * M, 'thin'); solid(k, d, q * (W0 + 1.05), 2.1, lo - .2 * M, hi + 1.2 * M, 'zina');
      solid(k, d, q * (E - .14), .3, lo - .2 * M, hi + 3 * M, 'thin');
    }
  }

  /* ── Teksturalar ── */
  const mark = cellTexture(256, 128, 6, 3, (g, w, h) => { const r = makeRng(71); g.fillStyle = '#eceae4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const v = 150 + r() * 90; g.fillStyle = `rgba(${v},${v - 4},${v - 12},.10)`; g.fillRect(r() * w - 20, r() * h - 10, 10 + r() * 60, 4 + r() * 26); } for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(70,62,52,.06)'; g.fillRect(r() * w, 0, 1 + r() * 3, r() * h); } g.fillStyle = 'rgba(80,74,66,.35)'; g.fillRect(0, 0, 1.5, h); g.fillRect(0, h - 1, w, 1); });
  const barrier = cellTexture(256, 96, 3, 1, (g, w, h) => {
    const r = makeRng(72), y = v => (1 - v) * h; g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, w, h);
    const d = g.createLinearGradient(0, y(.3), 0, y(0)); d.addColorStop(0, 'rgba(120,112,100,0)'); d.addColorStop(1, 'rgba(112,104,94,.5)'); g.fillStyle = d; g.fillRect(0, y(.3), w, h);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(110,102,92,${.08 + r() * .2})`; g.fillRect(r() * w, y(r() * .84), 1 + r() * 5, 1 + r() * 3); }
    for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(96,88,78,.13)'; g.fillRect(r() * w, y(.85), 1 + r() * 2, h * (.2 + r() * .5)); }
    g.fillStyle = '#5b554d'; g.fillRect(0, y(.86), 4.5, h); g.fillStyle = '#8d6a4c'; g.fillRect(0, y(.42), 5.5, h * .08); g.fillStyle = 'rgba(90,84,76,.35)'; g.fillRect(4.5, y(.86), 3, h);
  });
  const lace = cellTexture(low ? 256 : 512, low ? 96 : 192, 1, 1, (g, w, h) => {
    const k = w / 3, y = v => h - v * k, X = v => v * k, line = (t, f) => { g.lineWidth = Math.max(low ? 1.5 : 1.7, t * k); g.beginPath(); f(); g.stroke(); }, arc = (cx, cy, rx, ry, a, b) => g.ellipse(X(cx), y(cy), rx * k, ry * k, 0, a, b); g.clearRect(0, 0, w, h); g.strokeStyle = '#4c392d'; g.fillStyle = '#4c392d';
    for (const [v, t] of [[1.06, .06], [.9, .03], [.17, .03], [.05, .035]]) line(t, () => { g.moveTo(0, y(v)); g.lineTo(w, y(v)); });
    for (const x of [.16, .92, 1.5, 2.08, 2.84]) line(.024, () => { g.moveTo(X(x), y(1.06)); g.lineTo(X(x), y(.05)); });
    for (const c of [.54, 1.21, 1.79, 2.46]) {     // yelpig'ichsimon gul: tik o'q, ikki yonga ochilgan yoylar va pastda jingalak
      const o = c === .54 || c === 2.46 ? .36 : .28; line(.024, () => { g.moveTo(X(c), y(.9)); g.lineTo(X(c), y(.17)); }); g.beginPath(); g.ellipse(X(c), y(.24), .05 * k, .09 * k, 0, 0, 7); g.fill();
      for (const s of [-1, 1]) { line(.02, () => { g.moveTo(X(c), y(.26)); g.bezierCurveTo(X(c + s * .06), y(.62), X(c + s * o * .6), y(.86), X(c + s * o), y(.82)); }); line(.02, () => { g.moveTo(X(c), y(.24)); g.bezierCurveTo(X(c + s * .1), y(.5), X(c + s * o * .8), y(.62), X(c + s * o), y(.5)); }); line(.02, () => { g.moveTo(X(c), y(.2)); g.bezierCurveTo(X(c + s * o * .4), y(.42), X(c + s * o), y(.42), X(c + s * (o - .02)), y(.28)); }); line(.018, () => arc(c + s * (o - .09), .285, .07, .08, 0, 5.2)); }
    }
  }); lace.wrapS = lace.wrapT = THREE.ClampToEdgeWrapping;
  if (low) for (const t of [mark, barrier, lace]) t.anisotropy = 2;

  const add = (S, mat, name, cast = false) => { const m = S.mesh(world, mat); m.name = name; m.castShadow = cast; m.geometry.computeBoundingSphere(); return m; };
  add(road, new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.asphalt }), 'kop-asfalt');
  add(beton, new THREE.MeshLambertMaterial({ map: mark, vertexColors: true }), 'kop-beton', true);
  add(wall, new THREE.MeshLambertMaterial({ map: barrier, emissive: '#6d7686', emissiveIntensity: .22, userData: { pane: false } }), 'kop-tosiq', true);
  add(paint, new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 'kop-chiziq');
  { const m = add(net, new THREE.MeshLambertMaterial({ map: lace, transparent: !low, alphaTest: low ? .4 : .1, forceSinglePass: true, side: THREE.DoubleSide, emissive: '#8a7a6c', emissiveIntensity: .12 }), 'kop-panjara'), c = m.geometry.boundingSphere.center; cullables.push({ mesh: m, x: c.x * M, z: c.z * M, far: low ? 170 : 300 }); }
  buildRailYard(low);
  // Ko'tarma ostida yer chizilmaydi: qatnov qismi uchlarida yer bilan talashmasin
  return [[O.ring(O.z0, O.span[0] - .3, (E - .02) * M)], [O.ring(O.span[1] + .3, O.z1, (E - .02) * M)]];
}

/* Ko'prik tagidagi stansiya yo'llari: elektr tarmog'i, devorlar va to'xtab turgan furalar */
function buildRailYard(low) {
  const put = (prim, x, y, z, w, h, d, color, ry = 0, o) => putInstance(prim, mat4(x, y * M, z, w * M, h * M, d * M, 0, ry), color, o), thin = (x, z, h) => addCollider(x, z, .36 * M, .36 * M, 0, -.1, h * M, 'thin');
  for (const { pts, h } of OTP_WALLS) for (let i = 0; i < pts.length - 1; i++) {      // sarg'ish devor, ustunchalar orasi 6 m
    const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, n = Math.round(L / M / 6);
    put('box', x, 0, z, L / M + .1, h, .2, '#e6d5a6', ry); put('box', x, h, z, L / M + .2, .12, .34, '#d5c598', ry); addCollider(x, z, L, .34 * M, ry, -.1, h * M, 'bino');
    for (let k = 0; k <= n; k++) put('box', lerp(a[0], b[0], k / n), 0, lerp(a[1], b[1], k / n), .34, h + .06, .34, '#dccb9c', ry);
  }

  // Kontakt tarmog'i: [x, shimoliy ustun, janubiy ustun]
  const G = [[-471, 398.8, 406.7], [-453, 400.3, 408.3], [-435, 401.9, 409.9], [-417, 403.4, 411.5], [-399, 404.9, 413.2], [-381, 406.5, 414.8], [-363, 408, 416.3], [-345, 409.6, 418.9], [-327, 411.2, 420.4], [-309, 412.8, 421], [-291, 414.4, 421.2], [-273, 416, 422.6], [-255, 417.6, 423.9]];
  const lerpZ = (T, x) => { let i = 1; while (i < T.length - 1 && x > T[i][0]) i++; const [a, b] = [T[i - 1], T[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
  const LINES = [[[-760, 375.1], [-359.8, 409.4], [-193.2, 424.2]], [[-760, 377], [-208.1, 424.7]], [[-760, 378.9], [-573.7, 395.1], [-291.3, 419.4], [-248.6, 423.3]], [[-560.8, 397.5], [-369.8, 414.7], [-331.8, 417.7], [-309, 419.85]]];
  const TOP = 9.4, wires = [], seg = (a, b) => wires.push(a[0], a[1] * M, a[2], b[0], b[1] * M, b[2]);
  PRIMS.rama = (() => { const T = []; const bar = (y, z, h, d) => T.push({ geo: new THREE.BoxGeometry(1, h, d), m: mat4(0, y, z), color: '#8d9496' }); for (const z of [-.2, .2]) { bar(0, z, .07, .07); bar(.5, z, .07, .07); }
    for (let i = 0; i < 12; i++) for (const z of low ? [0] : [-.2, .2]) T.push({ geo: new THREE.BoxGeometry(.004, .62, .04), m: mat4((i + .5) / 12 - .5, .25, z).multiply(new THREE.Matrix4().makeShear(0, 0, (i % 2 ? 1 : -1) * .13, 0, 0, 0)), color: '#8d9496' }); return mergeGeo(T); })(); FAR.rama = 260;
  G.forEach(([x, n, s], i) => {
    const w = (s - n) / M;
    for (const z of [n, s]) { put('taper', x, 0, z, .42, TOP + .7, .42, '#a9aca8'); put('box', x, 0, z, .7, .35, .7, '#8f8d86'); thin(x, z, TOP); }
    putInstance('rama', mat4(x, (TOP - 1.6) * M, (n + s) / 2, w * M, M, M, 0, Math.PI / 2), '#ffffff', { mat: 'lamp', shadow: !low });
    LINES.forEach((T, k) => {
      const end = T.at(-1)[0]; if (x > end + .1) return; const z = lerpZ(T, x); seg([x, TOP - 1.6, z], [x, 7, z]); seg([x, 7, z], [x, 5.75, z]);
      const b = G[i + 1]; if (!b || b[0] > end + .1) return; const N = low ? 6 : 10, P = j => { const u = j / N, X = lerp(x, b[0], u); return [X, 7 - 4 * u * (1 - u) * .95, lerpZ(T, X)]; };
      for (let j = 0; j < N; j++) { const p = P(j), q = P(j + 1); seg(p, q); seg([p[0], 5.75, p[2]], [q[0], 5.75, q[2]]); if (j) seg(p, [p[0], 5.75, p[2]]); }
    });
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3));
  const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#4a4e50', transparent: true, opacity: .8 })); m.name = 'sim'; scene.add(m); cullables.push({ mesh: m, x: -345, z: 412, far: low ? 230 : 330 });

  // Yonidagi beton simyog'och
  for (const [x, z] of [[-324.4, 407.6], [-341, 407.7]]) { put('taper', x, 0, z, .36, 10.5, .36, '#b3afa4'); put('box', x, 9.6, z, 2, .12, .12, '#8b7a63'); put('box', x, 9, z, 1.5, .1, .1, '#8b7a63'); thin(x, z, 10); }

  // Furalar: oq tirkama va shatakchi, uzunligi x bo'ylab, oldi +x
  const wheel = x => ({ geo: new THREE.CylinderGeometry(.5, .5, 2.46, low ? 8 : 12).rotateX(Math.PI / 2), m: mat4(x, .5, 0), color: '#1d1e20' }), box = (x0, x1, y0, y1, w, color) => ({ geo: new THREE.BoxGeometry(x1 - x0, y1 - y0, w), m: mat4((x0 + x1) / 2, (y0 + y1) / 2, 0), color });
  PRIMS.fura = mergeGeo([box(-8, 5.4, 1.25, 3.95, 2.5, '#f1f1ee'), box(-8.02, 5.42, 1.12, 1.28, 2.54, '#9aa0a4'), box(-8.02, 5.42, 3.9, 3.99, 2.54, '#c9cdcf'), box(-7.6, 7.6, .75, 1.12, 1, '#2b2d30'), box(5.9, 8, .75, 3.35, 2.44, '#f4f4f2'), box(5.9, 7.2, 3.3, 3.8, 2.3, '#ecedeb'),
    box(7.98, 8.05, 2.05, 3.05, 2.2, '#1f2a33'), box(7.98, 8.08, .95, 1.75, 1.7, '#3a3d41'), box(7.95, 8.12, .55, .95, 2.44, '#c9ccce'), box(6.9, 7.7, 2.1, 2.95, 2.47, '#26323b'), box(-8.05, -7.98, 1.1, 1.24, 2.3, '#a5302a'), box(-2.5, 3, .55, 1.1, 2.3, '#6d7276'), wheel(-6.9), wheel(-5.6), wheel(-4.3), wheel(4.5), wheel(7)]).scale(M, M, M);
  FAR.fura = low ? 240 : 360;
  [[-345.4, 432.6, .02], [-345.9, 434.4, .03], [-344.9, 436.2, 0], [-346.1, 438, .04], [-354.6, 432.2, .05], [-355.2, 434.1, .02], [-354.2, 438.3, .03], [-363.4, 433.4, -.03]].forEach(([x, z, ry], i) => { putInstance('fura', mat4(x, 0, z, 1, 1, 1, 0, ry), ['#ffffff', '#f3f0e8', '#eef2f6'][i % 3], { mat: 'lamp' }); addCollider(x, z, 16.2 * M, 2.5 * M, ry, -.1, 3.95 * M, 'bino'); });
}

