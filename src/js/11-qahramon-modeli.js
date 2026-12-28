/* ════════════════════════════════════════════════════════════════════
   10. Qahramon modeli — Sardor: orqaga taralgan soch, qisqa soqol, koshin
   naqshli feruza kurtka, kulrang shim, oq krossovka. Tanasi, kiyim bichimi va
   sochi MakeHuman (CC0) bazasidan; yuzi, ranglari, naqshi va yozuvi o'zimizniki.
   src/malumot/sardor.bin: 47 bo'g'im, ~12,5 ming uchburchak, bitta umumiy rasm.
   O'lchamlar metrda. +Z — oldinga, −X — qahramonning o'ng tomoni.
   ════════════════════════════════════════════════════════════════════ */
function softShadow(w, d, power = .62) {
  const c = canvasOf(64), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  q.addColorStop(0, `rgba(10,14,24,${power})`); q.addColorStop(.5, `rgba(10,14,24,${power * .6})`); q.addColorStop(1, 'rgba(10,14,24,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), dims(new THREE.MeshBasicMaterial({ map: pixelTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
}

/* Fayl: [u32 sarlavha uzunligi][JSON][nuqtalar, ustunma-ustun][webp rasm]. Sahifa ochilganda bir marta o'qiladi */
let sardor = null;
async function loadHero() {
  const s = atob(document.getElementById('model-sardor').textContent.trim()), b = Uint8Array.from(s, c => c.charCodeAt(0)), n = new DataView(b.buffer).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), { nv, ni, lo, hi } = h; let o = 4 + n;
  const take = (T, k) => { const a = new T(b.buffer, o, k); o += Math.ceil(a.byteLength / 4) * 4; return a; };
  const rows = (T, a, k, fix) => { const r = new T(nv * k); for (let c = 0, j = 0; c < k; c++) for (let i = 0; i < nv; i++, j++) r[i * k + c] = fix ? fix(a[j], c) : a[j]; return r; };
  const g = new THREE.BufferGeometry(), set = (name, a, k, norm) => g.setAttribute(name, new THREE.BufferAttribute(a, k, norm));
  set('position', rows(Float32Array, take(Uint16Array, nv * 3), 3, (v, c) => lo[c] + v / 65535 * (hi[c] - lo[c])), 3); set('uv', rows(Float32Array, take(Uint16Array, nv * 2), 2, v => v / 65535), 2); g.setIndex(new THREE.BufferAttribute(take(Uint16Array, ni).slice(), 1));
  set('normal', rows(Float32Array, take(Int8Array, nv * 3), 3, v => v / 127), 3); set('skinIndex', rows(Uint8Array, take(Uint8Array, nv * 4), 4), 4); set('skinWeight', rows(Uint8Array, take(Uint8Array, nv * 4), 4), 4, true);
  const [W, H] = quality.tex < .6 ? [1024, 512] : [2048, 1024], c = canvasOf(W, H), q = c.getContext('2d'), url = URL.createObjectURL(new Blob([b.subarray(o, o + h.rasm)], { type: 'image/webp' })), img = new Image(); img.src = url;
  try { await img.decode(); q.drawImage(img, 0, 0, W, H); } catch { q.fillStyle = '#8a7a68'; q.fillRect(0, 0, W, H); }      // rasm o'qilmasa — bir xil rang
  URL.revokeObjectURL(url); const map = pixelTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = ANISO; sardor = { g, map, joints: h.joints, info: h.info };
}

function buildHero() {
  const SILVER = '#d8dcdf', { info } = sardor, [L1, L2] = info.arm, [T1, T2] = info.leg, hip = info.hip;
  const root = new THREE.Group(), bone = {}, list = []; root.scale.setScalar(M);
  for (const [name, up, at] of sardor.joints) { const j = new THREE.Bone(); j.name = name; j.position.set(...at); (up < 0 ? root : list[up]).add(j); list.push(bone[name] = j); }
  const mesh = new THREE.SkinnedMesh(sardor.g, new THREE.MeshLambertMaterial({ map: sardor.map, alphaTest: .5, side: THREE.DoubleSide })); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.name = 'sardor'; root.add(mesh);
  mesh.bind(new THREE.Skeleton(list, sardor.joints.map(q => new THREE.Matrix4().set(...q[3], 0, 0, 0, 1))), new THREE.Matrix4());
  const { body, chest, head } = bone;

  /* Oyoq ostidagi yumshoq soya: soya xaritasining bitta nuqtasi ~17 sm, ingichka oyoqlar unda yo'qoladi */
  const blob = softShadow(.95, .80); blob.position.set(0, .015, .03); root.add(blob);

  /* Qo'l: yelka → tirsak → kaft; twist — bilak, kaft burilishining yarmini oladi (yeng uchi buralib qolmaydi).
     Barmoqlar: grip 0 — bo'sh, 1 — musht; grab — holat so'ragan qisim (rul, telefon) */
  const arm = (S, s) => {
    const a = { up: bone['up' + S], fore: bone['fore' + S], hand: bone['hand' + S], twist: bone['twist' + S], grip: 0, grab: 0, clench: false, s }; a.up.rotation.order = a.fore.rotation.order = 'YXZ';
    a.fing = [2, 3, 4, 5].map(j => [1, 2, 3].map(q => bone[`f${j}${q}${S}`])); a.thumb = [1, 2, 3].map(q => bone[`f1${q}${S}`]); return a;
  };
  const armL = arm('L', 1), armR = arm('R', -1), leg = S => ({ thigh: bone['thigh' + S], shin: bone['shin' + S], foot: bone['foot' + S] }), legL = leg('L'), legR = leg('R');
  const THUMB = [[-.05, -.10, .12, 0, 0, .05, 0, 0, .05], [.12, -.34, -.10, -.25, -.36, .80, -.10, .16, -.07], [-.45, -.48, .14, .17, -.39, -.19, .90, -.20, 1.20]];      // bosh barmoq: bo'sh, ushlash, musht (barmoqlar ustiga yotadi)
  const curl = a => {
    const k = a.grip, s = a.s; a.fing.forEach((f, i) => { const e = i * .05; f[0].rotation.set(lerp(.22 + e, 1.42, k), 0, s * lerp(.10 - i * .06, 0, k)); f[1].rotation.x = lerp(.34 + e, 1.72, k); f[2].rotation.x = lerp(.20, 1.05, k); });
    const u = k < .5 ? k * 2 : k * 2 - 1, A = THUMB[k < .5 ? 0 : 1], B = THUMB[k < .5 ? 1 : 2]; a.thumb.forEach((t, i) => { const r = q => lerp(A[i * 3 + q], B[i * 3 + q], u); t.rotation.set(r(0), s * r(1), s * r(2)); });
  };
  const place3 = root.updateMatrixWorld;
  root.updateMatrixWorld = function (force) {        // har kadrda bir marta, chizishdan oldin
    for (const a of [armL, armR]) { const q = a.hand.quaternion; a.twist.rotation.y = wrap(2 * Math.atan2(q.y, q.w)) * .5; const to = a.clench ? 1 : a.grab; if (Math.abs(to - a.grip) > .004) { a.grip += (to - a.grip) * .30; curl(a); } }
    place3.call(this, force);
  };
  curl(armL); curl(armR);

  /* Telefon: kumush qirrali g'ilof, uchta kamera (orqa tomoni −Z ga) */
  const part = (parent, geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; parent.add(m); return m; }, box = (w, h, d, x, y, z, color, o = [0, 0, 0]) => ({ geo: new THREE.BoxGeometry(w, h, d), m: mat4(x, y, z, 1, 1, 1, ...o), color });
  const phone = new THREE.Group(), edge = (x, y, l, a) => box(.0045, l, .003, x, y, -.0065, SILVER, [0, 0, a]); armR.hand.add(phone);
  part(phone, mergeGeo([box(.076, .158, .010, 0, 0, 0, '#7d8076'), box(.036, .038, .006, .016, .054, -.007, '#4c4f49'), edge(.012, .02, .075, .7), edge(-.018, .012, .07, -.45), edge(-.018, .052, .045, .5), edge(-.02, -.045, .06, .35), edge(.022, -.012, .05, -1.1),
    ...[[.008, .046], [.008, .063], [.024, .055]].map(([x, y]) => ({ geo: new THREE.CylinderGeometry(.0072, .0072, .006, 16), m: mat4(x, y, -.011, 1, 1, 1, Math.PI / 2, 0, 0), color: '#101216' }))]), glossy({ vertexColors: true, metalness: .75, roughness: .28 }, .3));
  part(phone, mergeGeo([box(.070, .150, .002, 0, 0, .006, '#1d2f45')]), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); phone.visible = false;

  /* Selfi holati bir marta hisoblanadi (chest fazosida): bilak nuqtasi va kaft yo'nalishi berilsa,
     yelka/tirsak/kaft burilishlarini ikki bo'g'inli IK topadi */
  const V = (x, y, z) => new THREE.Vector3(x, y, z), DOWN = V(0, -1, 0), Q = () => new THREE.Quaternion();
  const solve = (a, wrist, pole, fingers, palm, key = 'wheel') => {
    const S = a.up.position, to = wrist.clone().sub(S), d = Math.min(to.length(), L1 + L2 - .002), dir = to.normalize();
    const k = (L1 * L1 - L2 * L2 + d * d) / (2 * d), side = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
    const elbow = S.clone().addScaledVector(dir, k).addScaledVector(side, Math.sqrt(Math.max(0, L1 * L1 - k * k)));
    const up = Q().setFromUnitVectors(DOWN, elbow.clone().sub(S).normalize()), fore = Q().setFromUnitVectors(DOWN, wrist.clone().sub(elbow).normalize());
    const y = fingers.clone().normalize().negate(), z = palm.clone().negate(); z.addScaledVector(y, -z.dot(y)).normalize();
    const hand = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z));
    a[key] = [up, up.clone().invert().multiply(fore), fore.clone().invert().multiply(hand)]; return hand;
  };
  const wristR = V(-.118, .500, .290), handR = solve(armR, wristR, V(-.9, -1, -.1), V(1, .16, .02), V(0, 0, -1), 'pose');
  solve(armL, V(.300, .560, .235), V(.9, -1, -.1), V(-.10, 1, .10), V(-.15, 0, 1), 'pose');
  // Rul uchun: bilakni berilgan nuqtaga olib borib, burilishni darhol qo'llaydi
  const reach = (a, x, y, z, tilt) => { solve(a, V(x, y, z), V(Math.sign(x) * .30, -1, -.10), V(-tilt * 3, .55, .84), V(-Math.sign(x) * .35, -.75, .45)); [a.up, a.fore, a.hand].forEach((j, i) => j.quaternion.copy(a.wheel[i])); a.grab = .66; };
  // Qo'lni ko'krak fazosidagi nuqtaga uzatish; oyoqlar chordana (bir marta hisoblanadi)
  solveFist = (a, w, s, e) => { solve(a, w, V(s * lerp(.55, .95, e), -1, -.15), palmTo, V(-s * (1 - e), -e, 0)); [a.up, a.fore, a.hand].forEach((j, i) => j.quaternion.copy(a.wheel[i])); };
  const place = (a, w, pole, fingers, palm, grab = 0) => { a.grab = grab; solve(a, w, V(...pole), fingers, V(...palm)); [a.up, a.fore, a.hand].forEach((j, i) => j.quaternion.copy(a.wheel[i])); };
  const cross = (l, s) => {
    const top = V(s * .104, 0, 0), knee = V(s * .66, -.15, .74).normalize().multiplyScalar(T1).add(top), foot = s > 0 ? V(-.22, -.050, .40) : V(.22, -.075, .20), thigh = Q().setFromUnitVectors(DOWN, knee.clone().sub(top).normalize());
    l.cross = [thigh, thigh.clone().invert().multiply(Q().setFromUnitVectors(DOWN, foot.sub(knee).normalize()))];
  };
  cross(legL, 1); cross(legR, -1);
  phone.position.copy(V(-.004, .548, .262).sub(wristR).applyQuaternion(handR.clone().invert()));
  phone.quaternion.copy(handR).invert().multiply(Q().setFromAxisAngle(V(0, 1, 0), Math.PI));
  const joints = [legL.thigh, legL.shin, legR.thigh, legR.shin, chest, head, armL.up, armL.fore, armL.hand, armR.up, armR.fore, armR.hand, legL.foot, legR.foot];
  root.rotation.order = 'YXZ';
  return { root, body, chest, head, armL, armR, legL, legR, phone, blob, reach, place, joints, hip, fists(on) { armL.clench = armR.clench = on; }, from: joints.map(Q) };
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
    a.fore.rotation.set(el, 0, 0); a.hand.rotation.set(0, a.s * 1.20, 0); a.grab = 0;      // tinch holatda kaft songa qaragan
    if (e > .001) [a.up, a.fore, a.hand].forEach((j, i) => j.quaternion.slerp(a.pose[i], e));
  }
  h.armL.hand.rotateZ(Math.sin(time * 3.1) * .10 * e);                                            // chap qo'l bilan salom
  h.phone.visible = pose > .35; if (pose > .35) h.armR.grab = .42;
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
  for (const [a, q] of [[h.armL, 1], [h.armR, -1]]) { a.up.rotation.set(lerp(lift, lift * .45 + q * l * .85, run), 0, q * lerp(.42, .55, 1 - up)); a.fore.rotation.set(lerp(-.55, -1.1, run), 0, 0); a.hand.rotation.set(0, q * 1.20, 0); }
}
/* Yerda chordana qurib o'tirish: kaftlar tizzada */
function crossPose(h, time) {
  const b = Math.sin(time * 1.5) * .012; h.body.position.y = -(h.hip - .140); h.chest.rotation.set(.07 + b, 0, 0); h.head.rotation.set(-.02, Math.sin(time * .45) * .24, 0);
  for (const l of [h.legL, h.legR]) { l.thigh.quaternion.copy(l.cross[0]); l.shin.quaternion.copy(l.cross[1]); l.foot.rotation.set(1.25, 0, 0); }      // tovon ichkarida, uchi narigi tizza tomonda
  for (const [a, s] of [[h.armL, 1], [h.armR, -1]]) h.place(a, grip.set(s * .300, .105, .250), [s * .9, -.5, -.5], palmTo.set(s * .25, -.45, .85), [0, -1, -.3]);
}
const grip = new THREE.Vector3(), palmTo = new THREE.Vector3();
/* Mushtlashish turishi: chap oyoq oldinda, mushtlar iyak oldida */
function guardPose(h, time) {
  const b = Math.sin(time * 5.2) * .014; h.body.position.y = -.035 + b; h.legL.thigh.rotation.set(-.34, 0, .06); h.legL.shin.rotation.set(.38, 0, 0); h.legL.foot.rotation.set(-.04, 0, 0); h.legR.thigh.rotation.set(.20, 0, -.08); h.legR.shin.rotation.set(.34, 0, 0); h.legR.foot.rotation.set(-.40, 0, 0);
  h.chest.rotation.set(.16, -.30, 0); h.head.rotation.set(.02, .28, 0); fistAt(h.armL, 1, .110, .420 + b, .300, .5); fistAt(h.armR, -1, -.095, .400 - b, .215, .5);
}
/* Musht (x, y, z) nuqtada, ko'krak fazosida; e — qo'l qanchalik uzatilgan: kaft pastga buriladi */
function fistAt(a, s, x, y, z, e) { const S = a.up.position; palmTo.set(x - S.x, (y + .10 - S.y) + (1 - e) * .5, z - S.z).normalize(); solveFist(a, grip.set(x, y + .10, z), s, e); }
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
  h.chest.rotation.set(-.05 + c * .6, .08, 0); h.head.rotation.set(.12, .25, 0); for (const [a, s] of [[h.armL, 1], [h.armR, -1]]) { a.up.rotation.set(-.25 - c * .6, 0, s * .75); a.fore.rotation.set(-.55, 0, 0); a.hand.rotation.set(0, s * 1.20, 0); }
}
/* Eshikni ushlash: p — dunyo nuqtasi, w — qo'lning unga yetgan ulushi */
function handTo(h, left, p, w) {
  if (w < .01) return; const a = left ? h.armL : h.armR, first = left ? 6 : 9; h.chest.updateWorldMatrix(true, false); h.chest.worldToLocal(grip.copy(p));
  palmTo.copy(grip).sub(a.up.position).normalize(); grip.addScaledVector(palmTo, -.09);
  mixPose(h, i => (i >= first && i < first + 3 ? w : 0), () => h.place(a, grip, [left ? .7 : -.7, -1, 0], palmTo, [0, -1, .2], .75));
}

