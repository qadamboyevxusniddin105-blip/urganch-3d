/* ════════════════════════════════════════════════════════════════════
   10. Qahramon modeli — kepka + oynali ko'zoynak, naqshli ko'ylak,
   chiziqli shim. Hammasi three.js geometriyasi, o'lchamlar metrda.
   +Z — oldinga, −X — qahramonning o'ng tomoni.
   ════════════════════════════════════════════════════════════════════ */
function shirtTexture() {                          // to'q ko'k mato ustida "bodom" naqshi
  const n = 512, c = canvasOf(n), g = c.getContext('2d'), r = makeRng(41);
  g.fillStyle = '#282d4a'; g.fillRect(0, 0, n, n);
  g.fillStyle = 'rgba(8,10,26,.35)'; for (let x = 0; x < n; x += 6) g.fillRect(x, 0, 2, n);
  const drop = s => { g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * .95, -s * .75, s * 1.05, s * .7, s * .1, s * .8); g.bezierCurveTo(-s * .85, s * .8, -s * .95, -s * .25, -s * .15, -s * .3); g.bezierCurveTo(s * .3, -s * .35, s * .3, -s * .85, 0, -s); };
  const paisley = (x, y, s, a) => {
    for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) {
      if (x + ox < -80 || x + ox > n + 80 || y + oy < -80 || y + oy > n + 80) continue;
      g.save(); g.translate(x + ox, y + oy); g.rotate(a);
      g.strokeStyle = '#414b88'; g.lineWidth = 3.2; drop(s); g.fillStyle = 'rgba(62,72,140,.28)'; g.fill(); g.stroke();
      g.lineWidth = 2.2; g.save(); g.translate(s * .06, s * .16); drop(s * .6); g.stroke(); g.fillStyle = '#3d4783'; g.beginPath(); g.arc(0, s * .14, s * .17, 0, 7); g.fill(); g.restore();
      for (let i = 0; i < 9; i++) { const t = i / 9 * 5.2 - .9; g.beginPath(); g.arc(Math.cos(t) * s * 1.12, Math.sin(t) * s * 1.02, s * .075, 0, 7); g.fill(); }
      g.restore();
    }
  };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) paisley(i * 128 + (j % 2) * 64 + 30, j * 128 + 60, 34 + r() * 9, r() * 6.3);
  g.strokeStyle = '#363f76'; g.lineWidth = 2;
  for (let i = 0; i < 44; i++) { const x = r() * n, y = r() * n, a = r() * 6.3; g.beginPath(); g.arc(x, y, 5 + r() * 8, a, a + 3.6); g.stroke(); }
  return c;
}
function stripeTexture() {
  const c = canvasOf(256, 64), g = c.getContext('2d'); g.fillStyle = '#191c33'; g.fillRect(0, 0, 256, 64);
  for (let x = 8; x < 256; x += 32) { g.fillStyle = '#c9c2ae'; g.fillRect(x, 0, 4, 64); g.fillStyle = 'rgba(201,194,174,.25)'; g.fillRect(x - 2, 0, 8, 64); }
  return c;
}
function softShadow(w, d, power = .62) {
  const c = canvasOf(64), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  q.addColorStop(0, `rgba(10,14,24,${power})`); q.addColorStop(.5, `rgba(10,14,24,${power * .6})`); q.addColorStop(1, 'rgba(10,14,24,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: pixelTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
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
  const SKIN = '#cc9973', NAVY = '#1c2542', DARK = '#17191d', GOLD = '#dcae4a', SILVER = '#d8dcdf';
  const shirtCv = shirtTexture(), shirt = clothMaterial(shirtCv, 3, 1, THREE.DoubleSide), sleeve = clothMaterial(shirtCv, 1, 1), pants = clothMaterial(stripeTexture(), 2, 1);
  const paint = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const metal = glossy({ vertexColors: true, metalness: .75, roughness: .28 }, .3);
  const mirror = glossy({ color: '#b4bfc6', metalness: .95, roughness: .12, side: THREE.DoubleSide, envMapIntensity: 2.2 }, .6);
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

  /* Ko'ylak: aylanma profil, etagi yonlarda ko'tarilgan (tashqariga chiqarib kiyilgan) */
  const prof = [[.200, .79], [.206, .87], [.203, .97], [.203, 1.08], [.213, 1.2], [.218, 1.28], [.215, 1.335], [.202, 1.380], [.172, 1.416], [.124, 1.446], [.066, 1.480]];
  const flat = y => (y < 1.3 ? .66 : lerp(.66, .84, clamp((y - 1.3) / .18, 0, 1)));
  const radius = y => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) return lerp(prof[i - 1][0], prof[i][0], (y - prof[i - 1][1]) / (prof[i][1] - prof[i - 1][1])); return .066; };
  const torso = lathe(prof.map(p => new THREE.Vector2(...p)), 36, .42), tp = torso.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i), sn = Math.abs(x) / Math.hypot(x, z), low = clamp((.9 - y) / .11, 0, 1);
    tp.setXYZ(i, x, y + low * (sn * sn * .075 - .025) - .96, z * flat(y));
  }
  torso.computeVertexNormals(); mesh(chest, torso, shirt);
  const front = y => radius(y) * flat(y);
  mesh(chest, mergeGeo([
    { geo: surface(1, 16, (u, v) => { const y = lerp(.775, 1.45, v); return [(u - .5) * .036, y - .96, front(Math.max(y, .79)) + .0035]; }), color: '#20264a' },
    { geo: surface(28, 1, (u, v) => { const a = (u - .5) * 5.75 + Math.PI, r = lerp(.083, .071, v); return [Math.sin(a) * r, lerp(1.462, 1.512, v) - .96 + .008 * Math.cos(a) * -1, Math.cos(a) * r * .98 - .002]; }), color: '#262d55' },
...[-1, 1].map(k => ({ geo: surface(10, 5, (u, v) => { const a = k * lerp(.07, 1.35, u), y = 1.484 - v * .060 * (u < .3 ? .45 + u * 1.83 : 1.43 - u * 1.43), r = radius(Math.min(y, 1.479)) + .005 + .005 * v; return [Math.sin(a) * r, y - .96, Math.cos(a) * r * flat(y)]; }), color: '#2b3158' })),
    cyl(.052, .058, .12, 0, .53, -.006, SKIN),
  ]), paint);
  mesh(chest, mergeGeo([.85, .97, 1.09, 1.21, 1.33].map(y => cyl(.0085, .0085, .006, 0, y - .96, front(y) + .007, SILVER, [Math.PI / 2, 0, 0]))
    .concat(ring(.062, .0028, 0, .515, .006, GOLD, [Math.PI / 2 + .25, 0, 0]))), metal);

  /* Bosh: bitta deformatsiyalangan sfera, soqol va soch vertex-rang bilan */
  const head = group(chest, 0, .688, .004); head.scale.setScalar(1.12);
  const bump = (x, y, cx, cy, w, h) => Math.exp(-(((x - cx) / w) ** 2) - ((y - cy) / h) ** 2);
  const skull = new THREE.SphereGeometry(1, quality.env ? 120 : 84, quality.env ? 90 : 64), sp = skull.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    let x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i); const d = Math.max(0, -y), f = smooth(.1, .5, z);
    x *= 1 + .15 * Math.sin(Math.PI * d) - .10 * d * d; z *= 1 - .10 * d; if (z > 0) z = z * (1 - .10 * (1 - x * x)) + .10 * d * (1 - Math.abs(x)); else z *= 1 + .06 * (y > 0);
    x *= .080; y *= .122; z *= .098; const q = Math.abs(x);
    z += f * (.0050 * bump(q, y, .040, -.030, .020, .018)               // yonoq
      + .0075 * bump(x, y, 0, -.064, .034, .022) + .0080 * bump(x, y, 0, -.102, .022, .015)      // og'iz atrofi, iyak
      - .0075 * bump(q, y, .031, .003, .017, .011) + .0035 * bump(q, y, .030, .024, .024, .008)  // ko'z chuqurligi, qosh usti
      + .0110 * bump(x, y, 0, -.006, .0085, .022) + .0165 * bump(x, y, 0, -.029, .0105, .0105) + .0075 * bump(q, y, .0125, -.033, .0065, .0070)); // burun
    sp.setXYZ(i, x, y, z);
  }
  skull.computeVertexNormals();
  const cSkin = new THREE.Color(SKIN), cBeard = new THREE.Color('#665046'), cHair = new THREE.Color('#1d1917'), cWarm = new THREE.Color('#c07a5c');
  const face = (x, y, z, c) => {
    const q = Math.abs(x), jaw = smooth(-.044, -.074, y) * smooth(-.045, .0, z), lip = bump(x, y, 0, -.0475, .024, .0055) * +(z > .05), side = smooth(.046, .064, q) * smooth(.012, -.03, y) * smooth(-.03, .0, z);
    c.copy(cSkin).lerp(cWarm, .30 * bump(q, y, .044, -.028, .018, .016) + .25 * bump(x, y, 0, -.030, .014, .012))
      .lerp(cBeard, clamp(Math.max(jaw * .66, lip * .74, side * .50), 0, 1)).lerp(cHair, smooth(.0, -.022, z) * smooth(-.062, -.04, y));
  };
  const tube = (pts, r, color, n = 18) => ({ geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 7), color });
  const eyes = [-1, 1].flatMap(s => [
    ball(.0150, .0070, .0070, s * .031, .0032, .0800, '#f1ede6'), ball(.0062, .0066, .0040, s * .0305, .0032, .0848, '#2b1b13'), ball(.0016, .0016, .0012, s * .0305 + .002, .0054, .0885, '#ffffff'),
    tube([[s * .0155, .0015, .0835], [s * .023, .0078, .0870], [s * .032, .0098, .0866], [s * .041, .0072, .0818], [s * .0475, .0015, .0745]], .0024, '#7d5138'),
    tube([[s * .0165, .0005, .0830], [s * .024, -.0040, .0852], [s * .033, -.0052, .0845], [s * .042, -.0030, .0800], [s * .0475, .0010, .0745]], .0017, '#b27a58'),
    tube([[s * .0130, .0235, .0880], [s * .022, .0275, .0885], [s * .034, .0290, .0855], [s * .046, .0245, .0775], [s * .0525, .0185, .0705]], .0028, '#1c1614'),
    ball(.012, .026, .018, s * .081, -.006, -.004, SKIN, [0, s * .35, 0]), ball(.006, .015, .010, s * .088, -.005, .000, '#a86f50', [0, s * .35, 0]),
  ]);
  mesh(head, mergeGeo([{ geo: skull, color: face }, ...eyes,
    // Yengil tabassum: burchaklari ko'tarilgan lablar orasida tishlar
    tube([[-.0275, -.0590, .0755], [-.015, -.0610, .0850], [0, -.0622, .0880], [.015, -.0610, .0850], [.0275, -.0590, .0755]], .0029, '#b0655a'),
    tube([[-.0270, -.0595, .0755], [-.016, -.0700, .0835], [0, -.0738, .0862], [.016, -.0700, .0835], [.0270, -.0595, .0755]], .0036, '#bb6d62'),
    ball(.0195, .0052, .0060, 0, -.0660, .0795, '#efe9df'),
  ]), paint);

  /* Kepka (ko'zoynak bilan birga — hat guruhi) */
  const hat = group(head, 0, .006, -.002); hat.rotation.x = -.07;
  const cap = new THREE.SphereGeometry(1, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2).applyMatrix4(mat4(0, .040, -.004, .0885, .094, .1095));
  const seams = [0, 1, 2].map(i => ({ geo: new THREE.TorusGeometry(1, .012, 4, 40, Math.PI), m: mat4(0, .040, -.004, .0885, .094, .1095).multiply(mat4(0, 0, 0, 1, 1, 1, 0, i * Math.PI / 3, 0)), color: '#121a32' }));
  const brim = lift => surface(22, 5, (u, v) => { const a = (u - .5) * 2.5, k = Math.sqrt(Math.max(0, Math.cos(a / 1.25 * Math.PI / 2))), t = v * k; return [Math.sin(a) * (.0885 + t * .016), .046 + lift - t * .024 - Math.sin(a) ** 2 * .016 * t, Math.cos(a) * (.1055 + t * .076)]; });
  mesh(hat, mergeGeo([{ geo: cap, color: NAVY }, ...seams, ball(.008, .005, .008, 0, .134, -.004, NAVY), { geo: brim(.003), color: '#1a2340' }, { geo: brim(-.002), color: '#10172c' }]), paint);

  /* Kepka ustidagi yaxlit oynali ko'zoynak */
  const lens = (u, v, out = 0) => {
    const a = (u - .5) * 2.7, w = Math.abs(a) / 1.35, notch = Math.max(0, 1 - Math.abs(a) / .22) ** .7, top = .1075 - w * w * .010, bot = .0585 + w ** 3 * .016 + notch * .020, y = lerp(bot, top, v);
    const k = Math.sqrt(Math.max(.2, 1 - ((y - .040) / .094) ** 2)); return [Math.sin(a) * (.0885 * k + .0105 + out), y, Math.cos(a) * (.1095 * k + .0125 + out) - .002];
  };
  mesh(hat, surface(40, 6, (u, v) => lens(u, v)), mirror);
  const rim = []; for (let i = 0; i <= 40; i++) rim.push(new THREE.Vector3(...lens(i / 40, 1, .001))); for (let i = 40; i >= 0; i--) rim.push(new THREE.Vector3(...lens(i / 40, 0, .001)));
  mesh(hat, mergeGeo([{ geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 150, .0032, 6, true), color: DARK },
    ...[-1, 1].map(s => ({ geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.092, .087, .018], [.095, .078, -.03], [.086, .062, -.075], [.066, .046, -.098]].map(p => new THREE.Vector3(p[0] * s, p[1], p[2]))), 16, .0042, 6), color: DARK }))]), paint);

  /* Qo'llar: yelka → tirsak → kaft. Chapda ikkita kumush, o'ngda bitta tilla uzuk */
  const limbCloth = (r0, r1, len) => { const pts = []; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; pts.push(new THREE.Vector2(r1 * Math.sin(a), -len - r1 * .35 * Math.cos(a))); } pts.push(new THREE.Vector2(lerp(r1, r0, .55), -len * .45)); for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(r0 * Math.cos(a), r0 * .8 * Math.sin(a))); } return lathe(pts, 18, .42); };
  const arm = s => {
    const up = group(chest, s * .186, .360, 0); up.rotation.order = 'YXZ'; mesh(up, limbCloth(.061, .051, .275), sleeve);
    const fore = group(up, 0, -.275, 0); fore.rotation.order = 'YXZ'; mesh(fore, limbCloth(.053, .040, .235), sleeve);
    const hand = group(fore, 0, -.245, 0), fing = [], f = i => (i - 1.5) * .0185;
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .0185, l = [.050, .062, .058, .044][s > 0 ? 3 - i : i]; fing.push({ geo: new THREE.CapsuleGeometry(.0092, l, 3, 8), m: mat4(x, -.093 - l / 2, .004, 1, 1, 1, -.10, 0, x * 2.4), color: SKIN }); }
    const palm = mesh(hand, mergeGeo([ball(.040, .050, .019, 0, -.052, 0, SKIN), cyl(.026, .030, .05, 0, -.005, 0, SKIN), ...fing, { geo: new THREE.CapsuleGeometry(.0108, .042, 3, 8), m: mat4(-s * .044, -.058, .012, 1, 1, 1, -.25, 0, -s * .62), color: SKIN },
      cyl(.0435, .0455, .052, 0, .012, 0, '#20264a')]), paint);
    const fist = mesh(hand, mergeGeo([ball(.041, .040, .030, 0, -.058, .006, SKIN), cyl(.026, .030, .05, 0, -.005, 0, SKIN), cyl(.0435, .0455, .052, 0, .012, 0, '#20264a'), ...[0, 1, 2, 3].flatMap(i => [ball(.0118, .0135, .0205, f(i) * 1.04, -.090, .010, SKIN), ball(.0108, .0190, .0110, f(i) * 1.04, -.074, .031, SKIN)]),
      { geo: new THREE.CapsuleGeometry(.0112, .034, 3, 8), m: mat4(-s * .012, -.066, .043, 1, 1, 1, 0, 0, 1.25 * s), color: SKIN }]), paint); fist.visible = false;
    const rings = mesh(hand, mergeGeo(s < 0 ? [ring(.0105, .0036, f(2), -.106, .004, GOLD, [Math.PI / 2, 0, 0])]
      : [ring(.0105, .0034, f(1), -.106, .004, SILVER, [Math.PI / 2, 0, 0]), ring(.0110, .0044, f(2), -.106, .004, SILVER, [Math.PI / 2, 0, 0]), ring(.034, .0022, 0, -.022, 0, GOLD, [Math.PI / 2, 0, 0])]), metal);
    return { up, fore, hand, fist(on) { fist.visible = on; palm.visible = rings.visible = !on; } };
  };
  const armL = arm(1), armR = arm(-1);

  /* Oyoqlar: son → tizza → poyabzal */
  mesh(body, new THREE.SphereGeometry(1, 24, 16).applyMatrix4(mat4(0, .86, 0, .172, .125, .122)), pants);
  const leg = s => {
    const thigh = group(body, s * .092, .88, 0); mesh(thigh, limbCloth(.094, .070, .40), pants);
    const shin = group(thigh, 0, -.40, 0); mesh(shin, limbCloth(.071, .062, .375), pants);
    const foot = group(shin, 0, -.40, 0); mesh(foot, mergeGeo([ball(.050, .042, .130, 0, -.025, .045, '#24272d'), box(.098, .026, .275, 0, -.062, .045, '#e9e7e1'), ball(.048, .05, .06, 0, -.005, -.03, '#24272d')]), paint);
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

