/* ════════════════════════════════════════════════════════════════════
   10. Qahramon modeli — Sardor: orqaga taralgan soch, qisqa soqol, koshin
   naqshli feruza kurtka, kargo shim, oq krossovka. Hammasi three.js
   geometriyasi, o'lchamlar metrda. +Z — oldinga, −X — qahramonning o'ng tomoni.
   ════════════════════════════════════════════════════════════════════ */
const SARDOR = { skin: '#c68d64', teal: '#14828c', deep: '#0d5a66', cream: '#efe2c4', ochre: '#e0a03a', tee: '#b4502f', cargo: '#44474b', hair: '#1b1512' };
/* Kurtka: u — gavda atrofi (0 — old o'rtasi, .5 — orqa), Y(m) — balandlikning tuvaldagi o'rni */
function jacketTexture(Y, open) {
  const W = 1024, H = 512, c = canvasOf(W, H), g = c.getContext('2d'), r = makeRng(41), K = SARDOR;
  g.fillStyle = K.teal; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, l = 30 + r() * 90; g.strokeStyle = i % 2 ? 'rgba(4,40,48,.13)' : 'rgba(190,240,240,.07)'; g.lineWidth = 5 + r() * 9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14 - r() * 28, y + l / 2, x + 10 - r() * 20, y + l); g.stroke(); }
  // Ko'krak atrofidagi koshin belbog'i: sakkiz qirrali yulduzlar
  const a = Y(1.215), b = Y(1.125), m = (a + b) / 2, h = b - a, n = 26; g.fillStyle = K.cream; g.fillRect(0, a, W, h); g.fillStyle = K.deep; g.fillRect(0, a + 4, W, 4); g.fillRect(0, b - 8, W, 4);
  for (let i = 0; i < n; i++) {
    const x = (i + .5) * W / n, s = h * .23; g.save(); g.translate(x, m); g.fillStyle = K.deep; for (const q of [0, Math.PI / 4]) { g.save(); g.rotate(q); g.fillRect(-s, -s, s * 2, s * 2); g.restore(); }
    g.fillStyle = K.ochre; g.rotate(Math.PI / 4); g.fillRect(-s * .5, -s * .5, s, s); g.restore(); g.fillStyle = K.tee; g.beginPath(); g.arc(x + W / n / 2, m, h * .07, 0, 7); g.fill();
  }
  g.fillStyle = K.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 58px "Russo One", Rubik, sans-serif'; g.fillText('URGANCH', W / 2, Y(1.295), 300);
  // Ochiq old tomoni: ichidagi futbolka
  g.fillStyle = K.tee; for (const s of [0, 1]) { g.beginPath(); g.moveTo(s * W, 0); for (let y = 1.48; y > .82; y -= .02) g.lineTo(s * W + (s ? -1 : 1) * open(y) / (2 * Math.PI) * W, Y(y)); g.lineTo(s * W, H); g.fill(); }
  g.strokeStyle = 'rgba(50,14,6,.28)'; g.lineWidth = 4; for (const s of [0, 1]) for (const y of [.93, 1.02, 1.1]) { g.beginPath(); g.moveTo(s * W, Y(y)); g.lineTo(s * W + (s ? -1 : 1) * 30, Y(y + .03)); g.stroke(); }
  return c;
}
function twillTexture(color, line) {
  const c = canvasOf(128), g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, 128, 128); g.strokeStyle = line; g.lineWidth = 2;
  for (let x = -128; x < 128; x += 8) { g.beginPath(); g.moveTo(x, 128); g.lineTo(x + 128, 0); g.stroke(); } return c;
}
function softShadow(w, d, power = .62) {
  const c = canvasOf(64), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  q.addColorStop(0, `rgba(10,14,24,${power})`); q.addColorStop(.5, `rgba(10,14,24,${power * .6})`); q.addColorStop(1, 'rgba(10,14,24,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), dims(new THREE.MeshBasicMaterial({ map: pixelTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
}
function clothMaterial(cv, u, v, side = THREE.FrontSide) {
  const t = pixelTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(u, v); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.MeshLambertMaterial({ map: t, side });
}
/* Lathe UV'si nuqta raqamiga bog'liq — profil uzunligiga o'tkazamiz, naqsh cho'zilmaydi */
function lathe(pts, seg, size) {
  const g = new THREE.LatheGeometry(pts, seg), uv = g.attributes.uv, len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]) / size);
  for (let i = 0; i < uv.count; i++) uv.setY(i, len[Math.round(uv.getY(i) * (pts.length - 1))]);
  return g;
}
/* Parametrik sirt: fn(u,v) → [x,y,z], u,v ∈ [0,1] */
function surface(nu, nv, fn) {
  const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(uv.getX(i), uv.getY(i)));
  g.computeVertexNormals(); return g;
}

function buildHero() {
  const { skin: SKIN, teal: TEAL, deep: DEEP, cream: CREAM, ochre: OCHRE, tee: TEE, cargo: CARGO } = SARDOR, SILVER = '#d8dcdf', DARK = '#17191d';
  const sleeve = clothMaterial(twillTexture(TEAL, 'rgba(4,40,48,.16)'), 3, 2), pants = clothMaterial(twillTexture(CARGO, 'rgba(12,13,15,.22)'), 3, 2);
  const paint = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const metal = glossy({ vertexColors: true, metalness: .75, roughness: .28 }, .3);
  const group = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const mesh = (parent, geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const ball = (rx, ry, rz, x, y, z, color, o = [0, 0, 0]) => ({ geo: new THREE.SphereGeometry(1, 18, 14), m: mat4(x, y, z, rx, ry, rz, ...o), color });
  const cyl = (a, b, h, x, y, z, color, o = [0, 0, 0]) => ({ geo: new THREE.CylinderGeometry(a, b, h, 16), m: mat4(x, y, z, 1, 1, 1, ...o), color });
  const ring = (r, t, x, y, z, color, o = [0, 0, 0]) => ({ geo: new THREE.TorusGeometry(r, t, 6, 18), m: mat4(x, y, z, 1, 1, 1, ...o), color });
  const box = (w, h, d, x, y, z, color, o = [0, 0, 0]) => ({ geo: new THREE.BoxGeometry(w, h, d), m: mat4(x, y, z, 1, 1, 1, ...o), color });

  const root = new THREE.Group(); root.scale.setScalar(M);
  const body = group(root, 0, 0, 0), chest = group(body, 0, .96, 0);         // chest — beldan yuqori qism

  /* Oyoq ostidagi yumshoq soya: soya xaritasining bitta nuqtasi ~17 sm, ingichka oyoqlar unda yo'qoladi */
  const blob = softShadow(.95, .80);
  blob.position.set(0, .015, .03); root.add(blob);

  /* Kurtka: aylanma profil, yelkasi keng, etagi rezinkali; oldi ochiq — orasidan futbolka ko'rinadi */
  const prof = [[.196, .835], [.214, .860], [.221, .92], [.217, 1.02], [.219, 1.12], [.231, 1.22], [.237, 1.29], [.231, 1.342], [.213, 1.386], [.177, 1.420], [.126, 1.448], [.070, 1.480]];
  const flat = y => (y < 1.3 ? .66 : lerp(.66, .84, clamp((y - 1.3) / .18, 0, 1)));
  const radius = y => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) return lerp(prof[i - 1][0], prof[i][0], (y - prof[i - 1][1]) / (prof[i][1] - prof[i - 1][1])); return .070; };
  const run = [0]; for (let i = 1; i < prof.length; i++) run.push(run[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]));
  const along = y => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) return lerp(run[i - 1], run[i], clamp((y - prof[i - 1][1]) / (prof[i][1] - prof[i - 1][1]), 0, 1)) / run.at(-1); return 1; };
  const open = y => lerp(.16, .46, smooth(.86, 1.42, y));                          // kurtka ochiq joyining yarim burchagi
  const shirt = clothMaterial(jacketTexture(y => (1 - along(y)) * 512, open), 1, 1, THREE.DoubleSide);
  const torso = lathe(prof.map(p => new THREE.Vector2(...p)), 40, run.at(-1)), tp = torso.attributes.position;
  for (let i = 0; i < tp.count; i++) tp.setXYZ(i, tp.getX(i), tp.getY(i) - .96, tp.getZ(i) * flat(tp.getY(i)));
  torso.computeVertexNormals(); mesh(chest, torso, shirt);
  const onBody = (a, y, out = 0) => { const r = radius(y) + out; return [Math.sin(a) * r, y - .96, Math.cos(a) * (radius(y) * flat(y) + out)]; };
  const wrap = (a0, a1, y0, y1, out, n = 40) => surface(n, 3, (u, v) => onBody(lerp(a0, a1, u), lerp(y0, y1, v), out + .004 * Math.sin(v * Math.PI)));
  const edge2 = k => surface(3, 22, (u, v) => { const y = lerp(.842, 1.452, v), a = k * open(y); return onBody(a + k * (u - .35) * .13, y, .003 + .012 * Math.sin(Math.PI * clamp(u * .8 + .2, 0, 1))); });
  mesh(chest, mergeGeo([
    { geo: wrap(open(.85) + .02, Math.PI * 2 - open(.85) - .02, .832, .884, .004), color: DEEP },                    // rezinka etak
    { geo: edge2(1), color: DEEP }, { geo: edge2(-1), color: DEEP },
    { geo: surface(30, 2, (u, v) => { const a = lerp(.50, Math.PI * 2 - .50, u), r = lerp(.094, .082, v) + .004 * Math.sin(v * Math.PI), front = Math.cos(a); return [Math.sin(a) * r, lerp(1.440, 1.512, v) - .96 - .012 * Math.max(0, front), Math.cos(a) * r * .96 - .004]; }), color: DEEP },
    { geo: surface(30, 1, (u, v) => { const a = lerp(.46, Math.PI * 2 - .46, u), r = lerp(.0925, .0895, v); return [Math.sin(a) * r, lerp(1.484, 1.494, v) - .96 - .012 * Math.max(0, Math.cos(a)), Math.cos(a) * r * .96 - .004]; }), color: CREAM },
    { geo: new THREE.TorusGeometry(.072, .0065, 6, 28), m: mat4(0, .502, .006, 1, 1, 1, Math.PI / 2 + .22), color: '#8f3c22' },                       // futbolka yoqasi
    cyl(.057, .066, .13, 0, .53, -.006, SKIN),
    ...[-1, 1].map(k => box(.052, .008, .006, ...onBody(k * .98, 1.02, .006), CREAM, [0, k * 1.15, k * .5])),             // yon cho'ntaklar
  ]), paint);
  mesh(chest, mergeGeo([-1, 1].map(k => ({ geo: surface(1, 22, (u, v) => { const y = lerp(.85, 1.44, v); return onBody(k * (open(y) - .012 - u * .022), y, .0065); }), color: SILVER }))), metal);

  /* Bosh: bitta deformatsiyalangan sfera, soqol va soch vertex-rang bilan */
  const head = group(chest, 0, .688, .004); head.scale.setScalar(1.12);
  const bump = (x, y, cx, cy, w, h) => Math.exp(-(((x - cx) / w) ** 2) - ((y - cy) / h) ** 2);
  const skull = new THREE.SphereGeometry(1, quality.env ? 120 : 84, quality.env ? 90 : 64), sp = skull.attributes.position;
  const shape = (x, y, z) => {
    const d = Math.max(0, -y), f = smooth(.1, .5, z);
    x *= 1 + .17 * Math.sin(Math.PI * d) - .05 * d * d; z *= 1 - .10 * d; if (z > 0) z = z * (1 - .10 * (1 - x * x)) + .10 * d * (1 - Math.abs(x)); else z *= 1 + .06 * (y > 0);
    x *= .080; y *= .122; z *= .098; const q = Math.abs(x);
    z += f * (.0050 * bump(q, y, .040, -.030, .020, .018)               // yonoq
      + .0075 * bump(x, y, 0, -.064, .034, .022) + .0080 * bump(x, y, 0, -.102, .022, .015)      // og'iz atrofi, iyak
      - .0075 * bump(q, y, .031, .003, .017, .011) + .0035 * bump(q, y, .030, .024, .024, .008)  // ko'z chuqurligi, qosh usti
      + .0110 * bump(x, y, 0, -.006, .0085, .022) + .0165 * bump(x, y, 0, -.029, .0105, .0105) + .0075 * bump(q, y, .0125, -.033, .0065, .0070)); // burun
    return [x, y, z];
  };
  for (let i = 0; i < sp.count; i++) sp.setXYZ(i, ...shape(sp.getX(i), sp.getY(i), sp.getZ(i)));
  skull.computeVertexNormals();
  const cSkin = new THREE.Color(SKIN), cBeard = new THREE.Color('#3a2a22'), cHair = new THREE.Color(SARDOR.hair), cFade = new THREE.Color('#4b372b'), cWarm = new THREE.Color('#b9704f');
  const face = (x, y, z, c) => {
    const q = Math.abs(x), jaw = smooth(-.044, -.074, y) * smooth(-.045, .0, z), lip = bump(x, y, 0, -.0475, .024, .0055) * +(z > .05), side = smooth(.046, .064, q) * smooth(.012, -.03, y) * smooth(-.03, .0, z);
    c.copy(cSkin).lerp(cWarm, .30 * bump(q, y, .044, -.028, .018, .016) + .25 * bump(x, y, 0, -.030, .014, .012))
      .lerp(cBeard, clamp(Math.max(jaw * .82, lip * .86, side * .72), 0, 1)).lerp(cHair, smooth(.0, -.022, z) * smooth(-.062, -.04, y));
  };
  const tube = (pts, r, color, n = 18) => ({ geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 7), color });
  const eyes = [-1, 1].flatMap(s => [
    ball(.0150, .0070, .0070, s * .031, .0032, .0800, '#f1ede6'), ball(.0062, .0066, .0040, s * .0305, .0032, .0848, '#2b1b13'), ball(.0016, .0016, .0012, s * .0305 + .002, .0054, .0885, '#ffffff'),
    tube([[s * .0155, .0015, .0835], [s * .023, .0078, .0870], [s * .032, .0098, .0866], [s * .041, .0072, .0818], [s * .0475, .0015, .0745]], .0024, '#7d5138'),
    tube([[s * .0165, .0005, .0830], [s * .024, -.0040, .0852], [s * .033, -.0052, .0845], [s * .042, -.0030, .0800], [s * .0475, .0010, .0745]], .0017, '#b27a58'),
    tube([[s * .0130, .0235, .0880], [s * .022, .0275, .0885], [s * .034, .0290, .0855], [s * .046, .0245, .0775], [s * .0525, .0185, .0705]], .0036, '#17100d'),
    ball(.012, .026, .018, s * .081, -.006, -.004, SKIN, [0, s * .35, 0]), ball(.006, .015, .010, s * .088, -.005, .000, '#a86f50', [0, s * .35, 0]),
  ]);
  mesh(head, mergeGeo([{ geo: skull, color: face }, ...eyes,
    // Yengil tabassum: burchaklari ko'tarilgan lablar orasida tishlar
    tube([[-.0275, -.0590, .0755], [-.015, -.0610, .0850], [0, -.0622, .0880], [.015, -.0610, .0850], [.0275, -.0590, .0755]], .0029, '#b0655a'),
    tube([[-.0270, -.0595, .0755], [-.016, -.0700, .0835], [0, -.0738, .0862], [.016, -.0700, .0835], [.0270, -.0595, .0755]], .0036, '#bb6d62'),
    ball(.0195, .0052, .0060, 0, -.0660, .0795, '#efe9df'),
  ]), paint);

  /* Soch: bosh shaklining ustiga qo'yilgan qatlam — yonlari qisqa, tepasi qalin va orqaga taralgan */
  const mane = new THREE.SphereGeometry(1, quality.env ? 110 : 72, quality.env ? 72 : 48, 0, Math.PI * 2, 0, Math.PI * .8), hp = mane.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i), f = z / (Math.hypot(x, z) || 1), line = lerp(lerp(-.52, .0, smooth(-.50, -.10, f)), .55, smooth(.16, .50, f)) + .05 * smooth(.6, 1, f);
    const k = smooth(line - .02, line + .09, y), top = smooth(.40, .74, y + .10 * Math.max(0, z)), wave = Math.sin(x * 30 + Math.sin(z * 5) * 1.4) * .0019 + Math.sin(x * 67 + z * 3) * .0009;
    const thick = lerp(.0032, .019 + .012 * smooth(-.1, .75, z) + wave, top), out = lerp(-.012, thick, k), [a, b, c] = shape(x, y, z), nx = x / .08, ny = y / .122, nz = z / .098, l = Math.hypot(nx, ny, nz);
    hp.setXYZ(i, a + nx / l * out, b + ny / l * out + k * top * .006 * smooth(.1, .7, z), c + nz / l * out);
  }
  mane.computeVertexNormals();
  mesh(head, mergeGeo([{ geo: mane, color: (x, y, z, c) => c.copy(cFade).lerp(cHair, smooth(.012, .062, y + (z < -.03 ? .03 : 0))).multiplyScalar(1 + .55 * Math.max(0, Math.sin(x * 420 + z * 40)) * smooth(.08, .12, y)) }]), paint);

  /* Qo'llar: yelka → tirsak → kaft. Yengi tirsakkacha shimarilgan; chapda soat, o'ngda charm bilaguzuk */
  const limbCloth = (r0, r1, len) => { const pts = []; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; pts.push(new THREE.Vector2(r1 * Math.sin(a), -len - r1 * .35 * Math.cos(a))); } pts.push(new THREE.Vector2(lerp(r1, r0, .55), -len * .45)); for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(r0 * Math.cos(a), r0 * .8 * Math.sin(a))); } return lathe(pts, 18, .42); };
  const arm = s => {
    const up = group(chest, s * .194, .360, 0); up.rotation.order = 'YXZ'; mesh(up, limbCloth(.069, .058, .250), sleeve); mesh(up, mergeGeo([cyl(.0605, .0625, .040, 0, -.236, 0, DEEP), cyl(.0628, .0628, .006, 0, -.236, 0, CREAM)]), paint);
    const fore = group(up, 0, -.275, 0); fore.rotation.order = 'YXZ'; mesh(fore, mergeGeo([{ geo: lathe([[.0001, -.250], [.029, -.248], [.031, -.215], [.037, -.150], [.0455, -.075], [.047, -.030], [.044, .012], [.030, .040], [.0001, .050]].map(q => new THREE.Vector2(...q)), 16, .42), color: SKIN }]), paint);
    const hand = group(fore, 0, -.245, 0), fing = [], f = i => (i - 1.5) * .0185;
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .0185, l = [.050, .062, .058, .044][s > 0 ? 3 - i : i]; fing.push({ geo: new THREE.CapsuleGeometry(.0092, l, 3, 8), m: mat4(x, -.093 - l / 2, .004, 1, 1, 1, -.10, 0, x * 2.4), color: SKIN }); }
    const palm = mesh(hand, mergeGeo([ball(.040, .050, .019, 0, -.052, 0, SKIN), cyl(.026, .030, .05, 0, -.005, 0, SKIN), ...fing, { geo: new THREE.CapsuleGeometry(.0108, .042, 3, 8), m: mat4(-s * .044, -.058, .012, 1, 1, 1, -.25, 0, -s * .62), color: SKIN }]), paint);
    const fist = mesh(hand, mergeGeo([ball(.041, .040, .030, 0, -.058, .006, SKIN), cyl(.026, .030, .05, 0, -.005, 0, SKIN), ...[0, 1, 2, 3].flatMap(i => [ball(.0118, .0135, .0205, f(i) * 1.04, -.090, .010, SKIN), ball(.0108, .0190, .0110, f(i) * 1.04, -.074, .031, SKIN)]),
      { geo: new THREE.CapsuleGeometry(.0112, .034, 3, 8), m: mat4(-s * .012, -.066, .043, 1, 1, 1, 0, 0, 1.25 * s), color: SKIN }]), paint); fist.visible = false;
    mesh(hand, mergeGeo(s > 0 ? [cyl(.0335, .0345, .020, 0, .012, 0, DARK), box(.010, .034, .030, .034, .012, 0, SILVER), box(.004, .026, .023, .039, .012, 0, '#0f2f36')] : [cyl(.0335, .0345, .010, 0, .014, 0, '#6b3f22'), cyl(.0335, .0345, .006, 0, .000, 0, OCHRE)]), paint);
    return { up, fore, hand, fist(on) { fist.visible = on; palm.visible = !on; } };
  };
  const armL = arm(1), armR = arm(-1);

  /* Oyoqlar: son → tizza → poyabzal */
  mesh(body, new THREE.SphereGeometry(1, 24, 16).applyMatrix4(mat4(0, .86, 0, .182, .128, .130)), pants);
  const leg = s => {
    const thigh = group(body, s * .092, .88, 0); mesh(thigh, limbCloth(.103, .080, .40), pants);
    mesh(thigh, mergeGeo([box(.030, .150, .118, s * .078, -.255, .004, '#3d4044', [0, 0, s * .06]), box(.036, .040, .126, s * .081, -.188, .004, '#34373b', [0, 0, s * .06]), box(.004, .012, .012, s * .1005, -.196, .004, OCHRE, [0, 0, s * .06])]), paint);
    const shin = group(thigh, 0, -.40, 0); mesh(shin, limbCloth(.080, .064, .365), pants);
    const foot = group(shin, 0, -.40, 0); const sole = (w, l, h, y, color) => ({ geo: new THREE.CylinderGeometry(1, 1, 1, 26), m: mat4(0, y, .040, w, h, l), color }); mesh(foot, mergeGeo([ball(.053, .052, .134, 0, -.028, .042, '#ece8df'), sole(.057, .142, .022, -.066, '#f4f1ea'), sole(.0575, .1425, .007, -.054, TEE), ball(.050, .060, .060, 0, .000, -.028, '#ece8df'), cyl(.052, .054, .022, 0, .030, -.016, DEEP), box(.030, .040, .012, 0, .000, -.088, TEAL),
      ...[0, 1, 2, 3].map(i => box(.046 - i * .003, .006, .009, 0, .024 - i * .011, .046 + i * .021, '#c9c4b8', [.5, 0, 0])), ...[-1, 1].map(q => box(.004, .010, .070, q * .0485, -.022, .040, TEAL, [.35, 0, 0]))]), paint);
    return { thigh, shin, foot };
  };
  const legL = leg(1), legR = leg(-1);

  /* Telefon: kumush qirrali g'ilof, uchta kamera (orqa tomoni −Z ga) */
  const phone = group(armR.hand, 0, 0, 0), edge = (x, y, l, a) => box(.0045, l, .003, x, y, -.0065, SILVER, [0, 0, a]);
  mesh(phone, mergeGeo([box(.076, .158, .010, 0, 0, 0, '#7d8076'), box(.036, .038, .006, .016, .054, -.007, '#4c4f49'), edge(.012, .02, .075, .7), edge(-.018, .012, .07, -.45), edge(-.018, .052, .045, .5), edge(-.02, -.045, .06, .35), edge(.022, -.012, .05, -1.1),
    ...[[.008, .046], [.008, .063], [.024, .055]].map(([x, y]) => cyl(.0072, .0072, .006, x, y, -.011, '#101216', [Math.PI / 2, 0, 0]))]), metal);
  mesh(phone, mergeGeo([box(.070, .150, .002, 0, 0, .006, '#1d2f45')]), paint);
  phone.visible = false;

  /* Selfi holati bir marta hisoblanadi (chest fazosida): bilak nuqtasi va kaft yo'nalishi berilsa,
     yelka/tirsak/kaft burilishlarini ikki bo'g'inli IK topadi */
  const V = (x, y, z) => new THREE.Vector3(x, y, z), DOWN = V(0, -1, 0), Q = () => new THREE.Quaternion();
  const solve = (a, wrist, pole, fingers, palm, key = 'wheel') => {
    const S = a.up.position, L1 = .275, L2 = .245, to = wrist.clone().sub(S), d = Math.min(to.length(), L1 + L2 - .002), dir = to.normalize();
    const k = (L1 * L1 - L2 * L2 + d * d) / (2 * d), side = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
    const elbow = S.clone().addScaledVector(dir, k).addScaledVector(side, Math.sqrt(Math.max(0, L1 * L1 - k * k)));
    const up = Q().setFromUnitVectors(DOWN, elbow.clone().sub(S).normalize()), fore = Q().setFromUnitVectors(DOWN, wrist.clone().sub(elbow).normalize());
    const y = fingers.clone().normalize().negate(), z = palm.clone().negate(); z.addScaledVector(y, -z.dot(y)).normalize();
    const hand = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z));
    a[key] = [up, up.clone().invert().multiply(fore), fore.clone().invert().multiply(hand)]; return hand;
  };
  const wristR = V(-.118, .444, .268), handR = solve(armR, wristR, V(-.9, -1, -.1), V(1, .16, .02), V(0, 0, -1), 'pose');
  solve(armL, V(.112, .408, .252), V(.9, -1, -.1), V(-.10, 1, .10), V(-.15, 0, 1), 'pose');
  // Rul uchun: bilakni berilgan nuqtaga olib borib, burilishni darhol qo'llaydi
  const reach = (a, x, y, z, tilt) => { solve(a, V(x, y, z), V(Math.sign(x) * .8, -1, 0), V(-tilt * 3, .55, .84), V(-Math.sign(x) * .35, -.75, .45)); [a.up, a.fore, a.hand].forEach((j, i) => j.quaternion.copy(a.wheel[i])); };
  // Qo'lni ko'krak fazosidagi nuqtaga uzatish; oyoqlar chordana (bir marta hisoblanadi)
  solveFist = (a, w, s, e) => { solve(a, w, V(s * lerp(.55, .95, e), -1, -.15), palmTo, V(-s * (1 - e), -e, 0)); [a.up, a.fore, a.hand].forEach((j, i) => j.quaternion.copy(a.wheel[i])); };
  const place = (a, w, pole, fingers, palm) => { solve(a, w, V(...pole), fingers, V(...palm)); [a.up, a.fore, a.hand].forEach((j, i) => j.quaternion.copy(a.wheel[i])); };
  const cross = (l, s) => {
    const hip = V(s * .092, 0, 0), knee = V(s * .66, -.15, .74).normalize().multiplyScalar(.40).add(hip), foot = s > 0 ? V(-.22, -.050, .40) : V(.22, -.075, .20), thigh = Q().setFromUnitVectors(DOWN, knee.clone().sub(hip).normalize());
    l.cross = [thigh, thigh.clone().invert().multiply(Q().setFromUnitVectors(DOWN, foot.sub(knee).normalize()))];
  };
  cross(legL, 1); cross(legR, -1);
  phone.position.copy(V(0, .480, .238).sub(wristR).applyQuaternion(handR.clone().invert()));
  phone.quaternion.copy(handR).invert().multiply(Q().setFromAxisAngle(V(0, 1, 0), Math.PI));
  const joints = [legL.thigh, legL.shin, legR.thigh, legR.shin, chest, head, armL.up, armL.fore, armL.hand, armR.up, armR.fore, armR.hand, legL.foot, legR.foot];
  root.rotation.order = 'YXZ'; let clench = false;
  return { root, body, chest, head, armL, armR, legL, legR, phone, blob, reach, place, joints, fists(on) { if (on !== clench) { clench = on; armL.fist(on); armR.fist(on); } }, from: joints.map(Q) };
}

/* Yurish / yugurish / kutish holatlari; pose = 1 — ko'zgu oldidagi selfi holati */
function animateHero(h, phase, speed, pose, time) {
  const k = clamp(speed / 2.6, 0, 1), run = smooth(3.6, 6, speed), fast = smooth(7.2, 10.2, speed), swing = k * (lerp(.52, .92, run) + .20 * fast), bend = swing * (lerp(1.0, 1.75, run) + .15 * fast), s = Math.sin(phase), c = Math.cos(phase), breath = Math.sin(time * 1.7) * .012;
  h.legL.thigh.rotation.set(-s * swing - run * .12 - fast * .10, 0, 0); h.legR.thigh.rotation.set(s * swing - run * .12 - fast * .10, 0, 0);
  h.legL.shin.rotation.set(.05 + Math.max(0, c) * bend, 0, 0); h.legR.shin.rotation.set(.05 + Math.max(0, -c) * bend, 0, 0);
  h.legL.foot.rotation.set(0, 0, 0); h.legR.foot.rotation.set(0, 0, 0);
  h.body.position.y = Math.abs(c) * lerp(.022, .06, run) * k - .012 * k - fast * .03;
  h.chest.rotation.set(run * .16 + k * .02 + fast * .16, s * swing * .16, 0);
  h.head.rotation.set(-run * .12 - fast * .13 + pose * .10, -s * swing * .12 + (1 - k) * (1 - pose) * Math.sin(time * .5) * .18, pose * -.05);
  const aL = s * swing * .85, aR = -aL, el = -lerp(.16, 1.45, run) - k * .12, e = pose * pose * (3 - 2 * pose);
  h.armL.up.rotation.set(aL + breath, 0, .10); h.armR.up.rotation.set(aR + breath, 0, -.10);
  for (const a of [h.armL, h.armR]) {
    a.fore.rotation.set(el, 0, 0); a.hand.rotation.set(0, (a === h.armL ? -1 : 1) * 1.15, 0);      // tinch holatda kaft songa qaragan
    if (e > .001) [a.up, a.fore, a.hand].forEach((j, i) => j.quaternion.slerp(a.pose[i], e));
  }
  h.armL.hand.rotateZ(Math.sin(time * 3.1) * .10 * e);                                            // chap qo'l bilan salom
  h.phone.visible = pose > .35;
}

/* Hozirgi holatdan boshqasiga silliq o'tish: fn yangi holatni qo'yadi, w(i) — har bo'g'imning ulushi */
const toQ = new THREE.Quaternion();
function mixPose(h, w, fn) {
  const at = typeof w === 'function' ? w : () => w, y = h.body.position.y; h.joints.forEach((j, i) => h.from[i].copy(j.quaternion)); fn();
  h.joints.forEach((j, i) => { toQ.copy(j.quaternion); j.quaternion.copy(h.from[i]).slerp(toQ, at(i)); }); h.body.position.y = lerp(y, h.body.position.y, at(4));
}
/* Havoda: turgan joyida — tizzalar yig'iladi, yugurganda — katta qadam. rise: 1 ko'tarilmoqda, −1 tushmoqda */
function airPose(h, lead, speed, rise) {
  const run = smooth(2, 5, speed), up = clamp(rise * .5 + .5, 0, 1), front = lead ? h.legL : h.legR, back = lead ? h.legR : h.legL;
  front.thigh.rotation.set(lerp(lerp(-.42, -.70, up), lerp(-.62, -1.25, up), run), 0, 0); front.shin.rotation.set(lerp(lerp(.45, 1.05, up), lerp(.40, 1.20, up), run), 0, 0);
  back.thigh.rotation.set(lerp(lerp(-.30, -.12, up), lerp(.25, .62, up), run), 0, 0); back.shin.rotation.set(lerp(lerp(.50, .62, up), lerp(.75, .95, up), run), 0, 0);
  h.chest.rotation.set(lerp(.10, .20, run) + .08 * (1 - up), 0, 0); h.head.rotation.set(-.08 + .14 * (1 - up), 0, 0); h.body.position.y = 0; front.foot.rotation.set(.35 * up, 0, 0); back.foot.rotation.set(lerp(.25, .55, up), 0, 0);
  const l = lead ? -1 : 1, lift = lerp(-.25, -1.15, up);
  for (const [a, q] of [[h.armL, 1], [h.armR, -1]]) { a.up.rotation.set(lerp(lift, lift * .45 + q * l * .85, run), 0, q * lerp(.42, .55, 1 - up)); a.fore.rotation.set(lerp(-.55, -1.1, run), 0, 0); a.hand.rotation.set(0, q * -1.15, 0); }
}
/* Yerda chordana qurib o'tirish: kaftlar tizzada */
function crossPose(h, time) {
  const b = Math.sin(time * 1.5) * .012; h.body.position.y = -.735; h.chest.rotation.set(.07 + b, 0, 0); h.head.rotation.set(-.02, Math.sin(time * .45) * .24, 0);
  for (const l of [h.legL, h.legR]) { l.thigh.quaternion.copy(l.cross[0]); l.shin.quaternion.copy(l.cross[1]); l.foot.rotation.set(1.25, 0, 0); }      // tovon ichkarida, uchi narigi tizza tomonda
  for (const [a, s] of [[h.armL, 1], [h.armR, -1]]) h.place(a, grip.set(s * .300, -.010, .235), [s * .9, -.5, -.5], palmTo.set(s * .25, -.45, .85), [0, -1, -.3]);
}
const grip = new THREE.Vector3(), palmTo = new THREE.Vector3();
/* Mushtlashish turishi: chap oyoq oldinda, mushtlar iyak oldida */
function guardPose(h, time) {
  const b = Math.sin(time * 5.2) * .014; h.body.position.y = -.035 + b; h.legL.thigh.rotation.set(-.34, 0, .06); h.legL.shin.rotation.set(.38, 0, 0); h.legL.foot.rotation.set(-.04, 0, 0); h.legR.thigh.rotation.set(.20, 0, -.08); h.legR.shin.rotation.set(.34, 0, 0); h.legR.foot.rotation.set(-.40, 0, 0);
  h.chest.rotation.set(.16, -.30, 0); h.head.rotation.set(.02, .28, 0); fistAt(h.armL, 1, .110, .420 + b, .300, .5); fistAt(h.armR, -1, -.095, .400 - b, .215, .5);
}
/* Musht (x, y, z) nuqtada, ko'krak fazosida; e — qo'l qanchalik uzatilgan: kaft pastga buriladi */
function fistAt(a, s, x, y, z, e) { const S = a.up.position; palmTo.set(x - S.x, (y - S.y) + (1 - e) * .5, z - S.z).normalize(); solveFist(a, grip.set(x, y, z), s, e); }
let solveFist = () => {};
/* k: 0…1 — zarbaning boshidan oxirigacha; kind: 0 chap, 1 o'ng, 2 tepki */
function blowPose(h, kind, k, time) {
  guardPose(h, time); const hit = [.36, .38, .38][kind], e = k < hit ? smooth(0, hit, k) ** 1.5 : 1 - smooth(hit + .10, 1, k);
  if (kind === 0) { h.chest.rotation.set(.22, lerp(-.30, -.72, e), 0); h.head.rotation.set(0, lerp(.28, .66, e), 0); fistAt(h.armL, 1, lerp(.110, .24, e), lerp(.420, .42, e), lerp(.300, .52, e), lerp(.5, 1, e)); h.legL.thigh.rotation.x = lerp(-.34, -.52, e); }
  else if (kind === 1) { h.chest.rotation.set(.26, lerp(-.30, .78, e), 0); h.head.rotation.set(0, lerp(.28, -.66, e), 0); fistAt(h.armR, -1, lerp(-.095, -.24, e), lerp(.400, .42, e), lerp(.215, .52, e), lerp(.5, 1, e)); h.legR.shin.rotation.x = lerp(.34, .62, e); h.legL.thigh.rotation.x = lerp(-.34, -.46, e); }
  else {                                          // tepki: tizza ko'tariladi, keyin oyoq to'g'rilanadi
    const up = k < hit ? smooth(0, hit * .7, k) : 1 - smooth(.60, 1, k), out = k < hit ? smooth(hit * .55, hit, k) : 1 - smooth(hit + .12, .85, k);
    h.legR.thigh.rotation.set(lerp(.20, -1.55, up), 0, -.06); h.legR.shin.rotation.set(lerp(lerp(.34, 1.7, up), .10, out), 0, 0); h.legR.foot.rotation.set(lerp(-.40, -.25, up), 0, 0); h.legL.thigh.rotation.set(lerp(-.34, .10, up), 0, .03); h.legL.shin.rotation.set(lerp(.38, .14, up), 0, 0);
    h.chest.rotation.set(lerp(.16, -.34, out), lerp(-.30, .25, up), 0); h.head.rotation.set(lerp(.02, .30, out), 0, 0); h.body.position.y = lerp(-.035, .0, up);
  }
}
/* Yerga yiqilish va turish: k — 0 tik, 1 yotibdi */
function fallPose(h, k, rise) {
  const c = rise ? Math.sin(Math.PI * clamp(k * 1.25, 0, 1)) : 0; h.legL.thigh.rotation.set(-.30 - c * 1.1, 0, .10); h.legR.thigh.rotation.set(-.08 - c * 1.3, 0, -.12); h.legL.shin.rotation.set(.55 + c * 1.3, 0, 0); h.legR.shin.rotation.set(.18 + c * 1.6, 0, 0); h.body.position.y = -c * .42;
  h.chest.rotation.set(-.05 + c * .6, .08, 0); h.head.rotation.set(.12, .25, 0); for (const [a, s] of [[h.armL, 1], [h.armR, -1]]) { a.up.rotation.set(-.25 - c * .6, 0, s * .75); a.fore.rotation.set(-.55, 0, 0); a.hand.rotation.set(0, -s * 1.15, 0); }
}
/* Eshikni ushlash: p — dunyo nuqtasi, w — qo'lning unga yetgan ulushi */
function handTo(h, left, p, w) {
  if (w < .01) return; const a = left ? h.armL : h.armR, first = left ? 6 : 9; h.chest.updateWorldMatrix(true, false); h.chest.worldToLocal(grip.copy(p));
  palmTo.copy(grip).sub(a.up.position).normalize(); grip.addScaledVector(palmTo, -.09);
  mixPose(h, i => (i >= first && i < first + 3 ? w : 0), () => h.place(a, grip, [left ? .7 : -.7, -1, 0], palmTo, [0, -1, .2]));
}

