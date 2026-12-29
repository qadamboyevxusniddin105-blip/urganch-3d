/* ════════════════════════════════════════════════════════════════════
   13n. Arvoh — sirli uy ichida yashaydi. Birdan chiqmaydi: avval ovozi eshitiladi, keyin asta-sekin ko'rinadi, goh yo'qolib goh yaqinroqda paydo bo'ladi.
   Tanasi shaffof (orqasidagi narsalar ko'rinib turadi), ba'zan o'yinchining orqasida turadi: burilib qaralsa, yo'qoladi. O'yinchiga zarar yetkazmaydi
   ════════════════════════════════════════════════════════════════════ */
const ARVOH = {
  boy: 1.70, birinchi: 11, kutish: [9, 19], chiqish: 5.5, turish: [6, 10], ortda: .45,      // sekundlar; ortda — orqadan chiqish ehtimoli
  // Xonalardagi joylari (uy koordinatasi, metr); birinchisi — shu xonada birinchi marta chiqadigan joyi
  joy: { sir: [[-8.5, -4.5], [-5.6, -5.4], [-6.3, -8.7]], yolak: [[-3.7, -8.3], [-3.7, -4.6], [-3.7, 2.0]], yotoq: [[-9.0, -1.2], [-6.6, -2.6], [-9.1, 2.6]], mehmon: [[4.3, 8.4], [4.6, 1.6], [.3, 1.4], [-1.8, 6.9]], zal: [[-8.3, 3.9], [-3.4, 4.2], [-9.0, 8.7]] },
};
let arvohRasm = null;
/* Kichik zal aks-sadosi: to'rtta taroqsimon va ikkita o'tkazgich filtr; ring — boshi oxiriga ulanadigan (uzluksiz) to'lqin uchun */
function* hall(x, wet, ring = false) {
  const D = [1557, 1423, 1277, 1116], F = [.86, .85, .84, .83], A = [556, 225], c = D.map(n => new Float32Array(n)), l = D.map(() => 0), a = A.map(n => new Float32Array(n)), N = x.length, dry = ring ? x.slice() : null, from = ring ? -Math.min(N, 44000) : 0;
  for (let i = from, n = 0; i < N; i++, n++) { const v = dry ? dry[(i + N) % N] : x[i]; let o = 0; for (let k = 0; k < 4; k++) { const j = n % D[k], y = c[k][j]; l[k] = y * .72 + l[k] * .28; c[k][j] = v + l[k] * F[k]; o += y; } o *= .25; for (let k = 0; k < 2; k++) { const j = n % A[k], y = a[k][j]; a[k][j] = o + y * .5; o = y - o * .5; } if (i >= 0) x[i] = v * (1 - wet * .4) + o * wet; if (n % 60000 === 59999) yield; }
}

const arvoh = (() => {
  const u = { map: { value: null }, uT: waterTime, uF: { value: 0 }, uG: { value: 0 }, uTilt: { value: 0 }, uC: { value: new THREE.Vector3() }, uL: { value: new THREE.Vector3(0, .5, 1) }, uR: { value: 0 } }, E = [0, 0, 0], q = { x: 0, z: 0, yaw: 0 }, visited = new Set(), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  let body = null, st = 'kut', wait = ARVOH.birinchi, room = null, fade = 0, len = 1, hold = 0, seen = 0, kind = '', gap = 0, off = 0, tilt = 0, drone = 0, mute = 0, soon = false;
  const vert = `uniform float uT, uG, uTilt; varying vec3 vN, vV, vP; varying vec2 vUv;
    void main() { vec3 p = position; float y = p.y, hem = 1. - smoothstep(.05, .60, y);
      p.x += sin(uT * 1.3 + y * 6.) * .013 * hem + sin(uT * .6) * .014 * y; p.z += cos(uT * 1.1 + y * 5. + p.x * 9.) * .017 * hem + sin(uT * .47) * .016 * y;      // etagi suzadi, gavdasi tebranadi
      float a = uTilt * smoothstep(.79, .91, y); vec2 c = vec2(0., .85); p.xy = c + mat2(cos(a), sin(a), -sin(a), cos(a)) * (p.xy - c);      // boshi qiyshayadi
      p.x += (fract(sin(floor(y * 26.) * 12.9 + floor(uT * 13.) * 78.2) * 43758.5) - .5) * uG * .20;
      vP = position; vUv = uv; vN = normalize(normalMatrix * normal); vec4 m = modelViewMatrix * vec4(p, 1.); vV = -m.xyz; gl_Position = projectionMatrix * m; }`;
  const frag = `uniform sampler2D map; uniform float uT, uF, uR; uniform vec3 uC, uL; varying vec3 vN, vV, vP; varying vec2 vUv;
    float h(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
    float n(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h(i), h(i + vec3(1, 0, 0)), f.x), mix(h(i + vec3(0, 1, 0)), h(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h(i + vec3(0, 0, 1)), h(i + vec3(1, 0, 1)), f.x), mix(h(i + vec3(0, 1, 1)), h(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
    void main() { vec3 N = normalize(vN) * (gl_FrontFacing ? 1. : -1.); float rim = pow(1. - abs(dot(N, normalize(vV))), 2.2), l = .38 + .62 * clamp(dot(N, uL) * .5 + .5, 0., 1.), d = n(vP * 11. + vec3(0., -uT * .45, 0.));
      float a = uF * mix(.60, .92, rim) * mix(.10, 1., smoothstep(.0, .26, vP.y)) * smoothstep(d - .22, d + .22, uF * 1.3); if (a < .004) discard;
      gl_FragColor = vec4(texture2D(map, vUv).rgb * uC * l + vec3(.46, .62, .78) * rim * uR, a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  function build() {
    const b = Uint8Array.from(atob(document.getElementById('model-arvoh').textContent.trim()), c => c.charCodeAt(0)), v = new DataView(b.buffer), n = v.getUint16(0, true), P = new Float32Array(n * 3), N = new Float32Array(n * 3), T = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const o = 8 + i * 14; for (let k = 0; k < 3; k++) { P[i * 3 + k] = v.getInt16(o + k * 2, true) / 3e4; N[i * 3 + k] = v.getInt8(o + 10 + k) / 120; } T[i * 2] = v.getUint16(o + 6, true) / 65535; T[i * 2 + 1] = 1 - v.getUint16(o + 8, true) / 65535; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(T, 2)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.buffer.slice(8 + n * 14)), 1));
    const t = pixelTexture(arvohRasm); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; u.map.value = t;
    /* Avval faqat chuqurligi yoziladi: shaffof tananing ichki qatlamlari ko'rinmasin */
    const mat = o => new THREE.ShaderMaterial({ uniforms: u, vertexShader: vert, fragmentShader: frag, transparent: true, side: THREE.DoubleSide, ...o }), deep = new THREE.Mesh(g, mat({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 })), skin = new THREE.Mesh(g, mat({ depthWrite: false }));
    body = new THREE.Group(); body.add(deep, skin); deep.renderOrder = 8; skin.renderOrder = 9; deep.frustumCulled = skin.frustumCulled = false; body.name = 'arvoh'; body.visible = false; body.scale.setScalar(ARVOH.boy * M); scene.add(body);
  }
  const me = () => sirli.local(player.pos.x, player.pos.z), cam = () => sirli.local(camera.position.x, camera.position.z);
  const inRoom = (x, z, r) => { const R = SIRLI.xona[r]; return R && x > R[0] + .35 && x < R[1] - .35 && z > R[2] + .35 && z < R[3] - .35; }, free = (x, z, r) => { if (!inRoom(x, z, r)) return false; const [X, Z] = sirli.world(x, z); return !pushOut(X, Z, .26 * M, 0, 1.4 * M).hit; };
  /* Kamera shu nuqtani ko'ryaptimi */
  const inView = (x, z, cone = .72) => { const [a, b] = cam(), d = Math.hypot(x - a, z - b) || 1, [X, Z] = sirli.world(x, z), e = camera.matrixWorld.elements, L = Math.hypot(e[8], e[10]) || 1; return -((X - camera.position.x) * e[8] + (Z - camera.position.z) * e[10]) / (d * M * L) > cone && sirli.clear(a, b, x, z); };
  function place(how, r) {
    const [x, z] = me(), ok = ([a, b]) => { const d = Math.hypot(a - x, b - z); return d > 1.9 && d < 9 && sirli.clear(x, z, a, b) && free(a, b, r); };
    if (how === 'ortda') { const [a, b] = cam(), d = Math.hypot(x - a, z - b) || 1, fx = (a - x) / d, fz = (b - z) / d; for (const s of [1.5, 1.1, .8]) for (const w of [0, .5, -.5, .9, -.9]) { const p = [a + fx * s - fz * w, b + fz * s + fx * w]; if (ok(p)) return p; } return pick(ARVOH.joy[r].filter(p => ok(p) && !inView(...p))); }
    if (!visited.has(r) && ok(ARVOH.joy[r][0])) return ARVOH.joy[r][0]; const L = ARVOH.joy[r].filter(ok); return pick(L.filter(p => inView(...p))) ?? pick(L);
  }
  const voice = (name, x, z, vol, rate = 1) => ovoz.at?.(name, ...sirli.world(x, z), vol, rate * rnd(.94, 1.06));
  const face = (x, z, k = 1) => { const [X, Z] = sirli.world(q.x, q.z), a = Math.atan2(player.pos.x - X, player.pos.z - Z); q.yaw += wrap(a - q.yaw) * k; };
  function come(how, p) { kind = how; [q.x, q.z] = p; st = 'chiq'; len = how === 'ortda' ? 1.8 : ARVOH.chiqish; hold = rnd(...ARVOH.turish) + (how === 'ortda' ? 7 : 0); seen = off = 0; gap = rnd(1.4, 3); tilt = rnd(-.42, .42); face(0, 0); visited.add(room); sirli.dim(1.1); voice(how === 'ortda' ? 'nafas' : 'ingroq', q.x, q.z, how === 'ortda' ? .85 : .7); }
  function leave(fast) { st = 'ket'; len = fast ? .45 : 2.8; if (!fast) return voice('shivir', q.x, q.z, .4); if (!calm) { u.uG.value = 1; player.jolt = .3; } sirli.dim(.9); voice('zarb', q.x, q.z, .75); }
  function update(dt) {
    if (!body) return; const home = sirli.inside && sirli.k > .8, r = sirli.room; if ((drone = damp(drone, home ? 1 : 0, 1.2, dt)) > .01) ovoz.hold?.('guvullash', .16 * drone * (1 + fade * .8), ...sirli.world(-3.7, -2), 2400); else ovoz.hold?.('guvullash', 0);
    if (!home) { if (!sirli.inside && !fade) { wait = Math.max(wait, 6); room = null; st = 'kut'; } if (fade > 0 && st !== 'ket') { st = 'ket'; len = .8; } if (!fade) return; }
    else if (r && r !== room) {      // yangi xona: avval ovoz, keyin o'zi
      room = r; if (st === 'kut') { const L = ARVOH.joy[r], [a, b] = pick(L); if (mute <= 0) { voice(r === 'yolak' ? pick(['taqilla', 'shivir']) : pick(['shivir', 'nafas', 'taqilla']), a, b, .6); mute = 4; } if (visited.size || r !== 'zal') wait = Math.min(wait, visited.has(r) ? 7 : r === 'sir' ? 3.2 : 4.5); } else soon = !visited.has(r);
    } mute -= dt;
    const [x, z] = me(), far = Math.hypot(q.x - x, q.z - z);
    if (st === 'kut') { if ((wait -= dt) < 0 && room) { const how = visited.has(room) && Math.random() < ARVOH.ortda ? 'ortda' : 'sekin', p = place(how, room); if (p) come(how, p); else wait = 1.2; } return; }
    if (st === 'chiq') { fade = Math.min(1, fade + dt / len); if (fade === 1) st = 'tur'; } else if (st === 'ket') { fade = Math.max(0, fade - dt / len); if (!fade) { st = 'kut'; wait = soon ? 2.6 : rnd(...ARVOH.kutish); soon = false; } }
    if (st === 'tur') {
      hold -= dt; if (inView(q.x, q.z, .80)) seen += dt; if (off > 0 && (off -= dt) <= 0) { const s = clamp((far - 2.3) / 2, 0, 1) * .8, a = q.x + (x - q.x) / far * s, b = q.z + (z - q.z) / far * s; if (free(a, b, room) && sirli.clear(x, z, a, b)) { q.x = a; q.z = b; } if (!calm) u.uG.value = .5; if (Math.random() < .5) voice('shivir', q.x, q.z, .5); }      // yo'qolib, bir qadam yaqinroqda chiqadi
      if (off <= 0 && (gap -= dt) < 0) { off = rnd(.25, 1.1); gap = rnd(1.3, 3.6); tilt = rnd(-.42, .42); }
      if (kind === 'ortda' ? seen > 1.3 || hold < 0 : hold < 0) leave(kind === 'ortda' && seen > 1.3);
    }
    if (st !== 'ket' && (far < 1.45 || room !== r && fade > .3 && !sirli.clear(x, z, q.x, q.z))) leave(far < 1.45);
    face(0, 0, 1 - Math.exp(-2.2 * dt)); u.uF.value = damp(u.uF.value, off > 0 ? 0 : smooth(0, 1, fade), off > 0 || st === 'ket' ? 9 : 5, dt); u.uG.value = damp(u.uG.value, 0, 5, dt); u.uTilt.value = damp(u.uTilt.value, tilt, 1.4, dt);
    if (!(body.visible = fade > 0)) { u.uF.value = 0; return; }
    const [X, Z] = sirli.world(q.x, q.z); body.position.set(X, (.05 + Math.sin(waterTime.value * .9) * .03) * M, Z); body.rotation.y = q.yaw; sirli.light(q.x, 1.2, q.z, E); u.uC.value.set(E[0] * 1.35 + .16, E[1] * 1.35 + .19, E[2] * 1.35 + .23); u.uR.value = .10 + Math.max(...E) * .22; u.uL.value.set(.35, .55, .75).normalize();
  }

  /* ── Qo'rqinchli ovozlar: hammasi kod bilan yaratiladi ── */
  function* sounds() {
    const S = 22050, r = makeRng(41), fit = (x, p, end = true) => { let m = 0; if (end) for (let i = 0, n = S * .4 | 0; i < n; i++) x[x.length - 1 - i] *= i / n; for (const v of x) m = Math.max(m, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i] *= p / (m || 1); return x; };
    const reson = (f0, w) => { let a = 0, b = 0; return (v, f) => { const R = Math.exp(-Math.PI * w / S), y = v * (1 - R) + 2 * R * Math.cos(2 * Math.PI * (f ?? f0) / S) * a - R * R * b; b = a; a = y; return y; }; };
    { const N = S * 3.4 | 0, x = new Float32Array(N), A = reson(900, 260), B = reson(1900, 420), C = reson(3300, 700); for (let i = 0; i < N; i++) { const t = i / S, e = t < 1.25 ? Math.sin(Math.PI * t / 1.25) ** 2 * .55 : t < 2.9 ? Math.sin(Math.PI * Math.min(1, (t - 1.25) / 1.65)) ** 1.4 : 0, w = (r() * 2 - 1) * e, k = t < 1.25 ? 1.25 : 1 - (t - 1.25) * .16; x[i] = A(w, 820 * k) + B(w, 1750 * k) * .8 + C(w) * .35; } yield* hall(x, .55); ovoz.keep('nafas', fit(x, .6), S); } yield;
    { const N = S * 3.6 | 0, x = new Float32Array(N), V = [[720, 1180], [420, 2050], [340, 820], [520, 1650], [300, 2300]]; for (let v = 0; v < 2; v++) { const A = reson(600, 130), B = reson(1500, 190), C = reson(5200, 1500); let at = .1 + v * .21, n = 0, L = .2, now = V[0], f = [600, 1500]; for (let i = 0; i < N; i++) { const t = i / S; if (t > at + L) { at += L; L = .11 + r() * .16 + (n++ % 4 === 3 ? .22 : 0); now = V[r() * 5 | 0]; } const p = (t - at) / L, e = p < 0 ? 0 : Math.sin(Math.PI * clamp(p * 1.15, 0, 1)) * (t > 2.7 ? 0 : 1), s = p > 0 && p < .28 ? .5 : 0, w = r() * 2 - 1; f = [lerp(f[0], now[0], .002), lerp(f[1], now[1], .002)]; x[i] += (A(w * e, f[0]) + B(w * e, f[1]) * .9 + C(w * s * e) * .8) * (v ? .6 : 1); } yield; } yield* hall(x, .5); ovoz.keep('shivir', fit(x, .6), S); } yield;
    { const N = S * 4.6 | 0, x = new Float32Array(N); let ph = 0; const A = reson(420, 90), B = reson(860, 120), C = reson(2500, 260); for (let i = 0; i < N; i++) { const t = i / S, e = smooth(0, .9, t) * (1 - smooth(1.9, 3.5, t)), f = lerp(415, 294, smooth(.5, 3, t)) * (1 + .013 * smooth(.6, 1.6, t) * Math.sin(2 * Math.PI * 5.1 * t)); ph += f / S; ph -= ph | 0; const w = (ph * 2 - 1) * .8 + (r() * 2 - 1) * .5, k = 1 + .25 * Math.sin(t * 1.7); x[i] = (A(w * e, 430 * k) + B(w * e, 900 * k) * .7 + C(w * e) * .16); } yield* hall(x, .75); ovoz.keep('ingroq', fit(x, .6), S); } yield;
    { const N = S * 3.2 | 0, x = new Float32Array(N), F = [58, 87, 311, 330, 349, 466, 494, 698, 740]; F.forEach((f, k) => { const w = 2 * Math.PI * f / S, d = 1.5 + k * .28, p = r() * 6.3; for (let i = 0; i < N; i++) { const t = i / S - .32; x[i] += Math.sin(w * i * (1 - Math.max(0, t) * .012) + p) * (t < 0 ? ((t + .32) / .32) ** 3 * .45 : Math.exp(-t * d)) * (k < 2 ? 1.5 : .55); } }); let l = 0; for (let i = 0; i < N; i++) { const t = i / S - .32; l += (r() * 2 - 1 - l) * .3; if (t > 0) x[i] += l * 2.4 * Math.exp(-t * 14); } yield; yield* hall(x, .45); ovoz.keep('zarb', fit(x, .75), S); } yield;
    { const N = S * 2.2 | 0, x = new Float32Array(N); for (const [at, g] of [[.02, 1], [.42, .85], [.82, 1.1]]) { let l = 0; for (let i = at * S | 0, k = 0; k < S * .3; i++, k++) { const t = k / S; l += (r() * 2 - 1 - l) * .35; x[i] += g * ((Math.sin(2 * Math.PI * 104 * t) + .7 * Math.sin(2 * Math.PI * 187 * t) + .4 * Math.sin(2 * Math.PI * 311 * t)) * Math.exp(-t * 26) + l * 1.5 * Math.exp(-t * 90)); } } yield* hall(x, .4); ovoz.keep('taqilla', fit(x, .7), S); } yield;
    { const N = S * 10, x = new Float32Array(N); for (const [f, g, a] of [[55, 1, .1], [58.2, .8, .2], [110.3, .5, .3], [116.6, .42, .1], [164.9, .22, .2], [233.1, .12, .4]]) { for (let i = 0; i < N; i++) { const t = i / S; x[i] += Math.sin(2 * Math.PI * f * t) * g * (.62 + .38 * Math.sin(2 * Math.PI * a * t + f)); } yield; } const A = reson(330, 60); for (let i = -S; i < N; i++) { const v = A(r() * 2 - 1, 330 + 90 * Math.sin(2 * Math.PI * .1 * i / S)); if (i >= 0) x[i] += v * 1.4 * Math.sin(Math.PI * i / N); } ovoz.keep('guvullash', fit(x, .6, false), S); }
  }
  return { build, update, sounds, come, leave, u, get fade() { return fade; }, get state() { return st; }, get kind() { return kind; }, get at() { return q; }, set wait(v) { wait = v; }, get wait() { return wait; } };
})();
