/* ════════════════════════════════════════════════════════════════════
   13. vehicleSystem — haydaladigan mashinalar (BYD Song Plus va Damas)
   Burilishni shinalar qiladi: old va orqa o'qning har biri sirg'anish
   burchagiga qarab yon kuch beradi, shu kuchlar mashinani buradi va suradi.
   Gaz va tormoz shinaning kuchidan ulush oladi, og'irlik oldinga-orqaga
   o'tadi, qo'l tormozi orqa g'ildiraklarni qulflaydi, kuzov prujinada og'adi.
   Har bir turning tezlanishi, o'lchami va og'ishi CITY_CONFIG.vehicles'da,
   hammasiga umumiy raqamlar CITY_CONFIG.tyre'da.
   ════════════════════════════════════════════════════════════════════ */
const cars = []; let carId = 0;
/* Shina: sirg'anish burchagi → yon kuch ulushi (−1…1). Avval tik o'sadi, 5° atrofida to'ladi, keyin sekin kamayadi: mashina birdan emas, asta sirg'ana boshlaydi */
const TY = CITY_CONFIG.tyre, tyre = a => Math.sin(TY.curve * Math.atan(TY.stiff * a));
class Car {
  constructor(kind, place, made) {                // made — tayyor kuzov: NPC'dan olingan mashina
    this.spec = made?.spec ?? CITY_CONFIG.vehicles[kind]; this.kind = kind; this.id = carId++;
    this.pos = new THREE.Vector3(); this.vel = { x: 0, z: 0 }; this.heading = 0;
    this.steer = 0; this.yawRate = 0; this.spin = 0; this.pitch = 0; this.lean = 0; this.squat = 0; this.shake = 0; this.vf = 0; this.slip = 0;
    this.pedal = 0; this.acc = 0; this.ay = 0; this.leanV = 0; this.squatV = 0; this.spinR = 0; this.hands = 0; this.drift = 0;      // pedal bosilishi, tezlanishlar, prujina tezliklari, orqa g'ildirak, haydovchi qo'li, sirg'anish burchagi
    this.root = new THREE.Group(); this.root.scale.setScalar(M); this.root.rotation.order = 'YXZ'; scene.add(this.root);
    this.shell = new THREE.Group(); this.root.add(this.shell);
    const { tail, wheel, axles, rudder, kit } = (made?.build ?? (kind === 'damas' ? buildDamas : buildByd))(this.shell), wm = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.tail = tail; this.rudder = rudder; this.kit = kit; this.doors = kit.doors;
    this.wheels = axles.map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, this.spec.wheelR, z); const m = made ? wheel(x) : new THREE.Mesh(wheel, wm); if (!made) m.castShadow = true; p.add(m); this.root.add(p); return p; });
    const under = softShadow(this.spec.halfW * 3, this.spec.halfL * 2.55, .72); under.position.y = .015; this.root.add(under);
    if (place) this.place(place); cars.push(this);
  }
  place({ x, z, yaw }) { this.pos.set(x, 0, z); this.vel.x = this.vel.z = 0; this.heading = yaw * DEG; this.sync(); }
  /* Mashinalar bir-birini doiralar bilan itaradi, zarba ikkalasiga teng bo'linadi */
  bump(q) {
    const s = Math.sin(this.heading), c = Math.cos(this.heading), s2 = Math.sin(q.heading), c2 = Math.cos(q.heading), R = (this.spec.r + q.spec.r) * M;
    for (const o of this.spec.dots ?? [this.spec.off, 0, -this.spec.off]) for (const o2 of q.spec.dots ?? [q.spec.off, 0, -q.spec.off]) {
      const dx = this.pos.x + s * o * M - q.pos.x - s2 * o2 * M, dz = this.pos.z + c * o * M - q.pos.z - c2 * o2 * M, d = Math.hypot(dx, dz);
      if (d >= R || d < 1e-5) continue;
      const nx = dx / d, nz = dz / d, h = (R - d) / 2, vn = (this.vel.x - q.vel.x) * nx + (this.vel.z - q.vel.z) * nz;
      this.pos.x += nx * h; this.pos.z += nz * h; q.pos.x -= nx * h; q.pos.z -= nz * h;
      if (vn < 0) { const j = -vn * .6; this.vel.x += nx * j; this.vel.z += nz * j; q.vel.x -= nx * j; q.vel.z -= nz * j; this.yawRate += clamp((c * nx - s * nz) * o * j * .3, -1.4, 1.4); q.yawRate -= clamp((c2 * nx - s2 * nz) * o2 * j * .3, -1.4, 1.4); this.shake = Math.max(this.shake, clamp(-vn / 16, 0, 1)); }
    }
  }
  get kmh() { return Math.hypot(this.vel.x, this.vel.z) * 3.6; }
  world(x, z) { const s = Math.sin(this.heading), c = Math.cos(this.heading); return [this.pos.x + (c * x + s * z) * M, this.pos.z + (c * z - s * x) * M]; }      // mashinadagi nuqta (m) → dunyo
  local(x, z) { const s = Math.sin(this.heading), c = Math.cos(this.heading), a = (x - this.pos.x) / M, b = (z - this.pos.z) / M; return [a * c - b * s, a * s + b * c]; }
  /* Rul: g'ildirak birdan burilmaydi, qo'yib yuborilsa o'zi to'g'rilanadi. Burchak shu tezlikda shina ko'taradigan chegaragacha */
  helm(dt, side) {
    const T = this.spec, v = Math.hypot(this.vel.x, this.vel.z), most = Math.min(TY.lock, T.base * T.grip / Math.max(v * v, 1) + TY.extra);
    let goal = side * most;
    if (v > 4 && this.vf > 1) goal += (this.drift - clamp(this.drift, -TY.free, TY.free)) * TY.catch;      // orqasi surilsa, haydovchi rulni surilgan tomonga beradi
    goal = clamp(goal, -TY.lock, TY.lock);
    const back = Math.abs(goal) < Math.abs(this.steer) || goal * this.steer < 0, step = Math.max(most, .16) / ((back ? TY.back : TY.turn) + v * .006) * dt;      // katta tezlikda rul og'irroq
    this.steer += clamp(goal - this.steer, -step, step);
    this.hands = Math.sign(this.steer) * TY.lock * (Math.abs(this.steer) / TY.lock) ** .6;
  }
  /* Bitta kichik qadam: ikki o'qdagi shina kuchlaridan tezlik va burilish. push — dvigatel yoki tormoz (m/s²), hand — qo'l tormozi */
  roll(h, push, hand) {
    const T = this.spec, G = T.grip, a = T.base / 2, s = Math.sin(this.heading), c = Math.cos(this.heading), sd = Math.sin(this.steer), cd = Math.cos(this.steer);
    let vf = this.vel.x * s + this.vel.z * c, vl = this.vel.x * c - this.vel.z * s, r = this.yawRate; const v = Math.hypot(vf, vl), stop = push * vf < 0;
    const front = clamp(.5 - this.acc * TY.shift, .4, .6), use = Math.min(1, Math.abs(push) / G), uf = use * (stop ? .66 : T.rwd ? 0 : .6), ur = use * (stop ? .3 : T.rwd ? .6 : 0);      // gaz va tormoz olgan ulush
    const fl = vl + a * r, wl = fl * cd - vf * sd, wf = vf * cd + fl * sd, rl = vl - a * r, af = Math.atan2(wl, Math.abs(wf)), ar = Math.atan2(rl, Math.abs(vf));
    const Ff = -G * front * Math.sqrt(1 - uf * uf) * tyre(af), N = G * (1 - front); let Fr = -N * (T.rear ?? TY.rear) * Math.sqrt(1 - ur * ur) * tyre(ar), drag = 0;
    if (hand) { const q = Math.max(Math.hypot(vf, rl), .6); Fr = -N * TY.locked * rl / q; drag = -N * TY.locked * vf / q; }
    // Juda sekin yurganda shina hisobi titraydi: g'ildirak izidan burilishga silliq o'tiladi
    const k = smooth(1.4, 4.6, v), rk = vf * sd / cd / T.base, grab = G * 1.2 * h, spin = Math.max(a * a * 1.05, (T.halfL * .54) ** 2);
    const dv = (drag - Ff * sd * k) * h; vf = vf > 0 ? Math.max(0, vf + dv) : Math.min(0, vf + dv);
    if (stop) vf -= Math.sign(vf) * Math.min(Math.abs(vf), Math.abs(push) * h); else vf += push * h;
    vl = lerp(vl + clamp(rk * a - vl, -grab, grab), vl + (Ff * cd + Fr) * h, k);
    r = lerp(damp(r, rk, 14, h), r + a * (Ff * cd - Fr) / spin * h, k);
    if (!hand) { const most = G * 1.12 / Math.max(v, 3); if (Math.abs(r) > most) r = damp(r, Math.sign(r) * most, TY.esp, h); if (Math.abs(ar) > TY.free) r = damp(r, 0, TY.calm, h); }      // barqarorlik tizimi: aylanib ketishdan saqlaydi
    this.yawRate = r; this.ay = lerp(vf * r, Ff * cd + Fr, k); this.heading += r * h;
    this.vel.x = s * vf + c * vl; this.vel.z = c * vf - s * vl;
    const wail = (x, y) => Math.abs(x) * smooth(1.6, 3.4, Math.abs(y) * TY.stiff); this.slip = v > 3 ? Math.max(wail(wl, af), hand ? Math.hypot(vf, rl) * .6 : wail(rl, ar)) : 0; this.drift = v > 3 && vf > 0 ? ar : 0;
  }
  update(dt, drive) {
    const T = this.spec;
    const gas = drive ? input.fwd : 0, hand = drive ? input.brake : 0, still = !drive && Math.hypot(this.vel.x, this.vel.z) < 6;
    let s = Math.sin(this.heading), c = Math.cos(this.heading), vf = this.vel.x * s + this.vel.z * c; const v0 = vf;
    this.pedal = gas ? this.pedal + clamp(gas - this.pedal, -dt / .12, dt / (gas * vf < 0 ? .12 : .22)) : 0; if (gas * this.pedal < 0) this.pedal = 0;      // oyoq pedalni bosib ulguradi
    this.helm(dt, drive ? -input.side : 0);
    const p = this.pedal, B = G => G * TY.brake;
    let push = p > 0 ? (vf < -.4 ? B(T.grip) * p : T.accel * p * Math.max(0, 1 - (vf / T.vmax) ** 2)) : p < 0 ? (vf > .4 ? B(T.grip) * p : vf > -9 ? 4.2 * p : 0) : 0;
    if (still) push = -Math.sign(vf) * 6.2;
    if (Math.hypot(this.vel.x, this.vel.z) > .02 || Math.abs(this.yawRate) > .002 || push) { const n = Math.ceil(dt * 125); for (let i = 0; i < n; i++) this.roll(dt / n, push, hand); }
    s = Math.sin(this.heading); c = Math.cos(this.heading); vf = this.vel.x * s + this.vel.z * c; const vl = this.vel.x * c - this.vel.z * s;
    vf -= Math.sign(vf) * Math.min(Math.abs(vf), (.35 + .0016 * vf * vf + (gas ? 0 : .9)) * dt);
    vf -= Math.sin(this.pitch) * 9.8 * dt * (Math.abs(vf) > .3 || gas ? 1 : 0);
    this.vf = vf; this.vel.x = s * vf + c * vl; this.vel.z = c * vf - s * vl;
    // Kichik qadamlarda siljitish + uchta doira bilan to'qnashuv
    const dist = Math.hypot(this.vel.x, this.vel.z) * M * dt, n = Math.max(1, Math.ceil(dist / .2));
    for (let i = 0; i < n; i++) {
      [this.pos.x, this.pos.z] = hold(this.pos.x + this.vel.x * M * dt / n, this.pos.z + this.vel.z * M * dt / n, 3);
      for (const q of cars) if (q !== this && Math.abs(q.pos.y - this.pos.y) < 1) this.bump(q);
      if (drive || Math.abs(vf) > .3) traffic?.touch(this);
      for (const o of T.dots ?? [T.off, 0, -T.off]) {
        const ox = s * o * M, oz = c * o * M, p = pushOut(this.pos.x + ox, this.pos.z + oz, T.r * M, this.pos.y + .3 * M, this.pos.y + 1.4 * M);
        if (!p.hit) continue;
        this.pos.x = p.x - ox; this.pos.z = p.z - oz;
        const vn = this.vel.x * p.nx + this.vel.z * p.nz;
        if (vn < 0) {
          this.vel.x -= p.nx * vn * 1.22; this.vel.z -= p.nz * vn * 1.22; this.vel.x *= .985; this.vel.z *= .985;
          this.yawRate += clamp((oz * p.nx - ox * p.nz) * -vn * .55, -1.1, 1.1); this.shake = Math.max(this.shake, clamp(-vn / 14, 0, 1));
        }
      }
    }
    const ax = T.base / 2, gf = groundAt(this.pos.x + s * ax * M, this.pos.z + c * ax * M, this.pos.y), gb = groundAt(this.pos.x - s * ax * M, this.pos.z - c * ax * M, this.pos.y);
    this.pos.y = damp(this.pos.y, (gf + gb) / 2, 26, dt); this.pitch = damp(this.pitch, Math.atan2(gf - gb, T.base * M), 16, dt);
    // Kuzov prujinada: tezlansa orqasi, tormozda oldi cho'kadi, burilishda tashqariga og'ib, to'g'rilanganda sal chayqaladi
    this.acc = damp(this.acc, clamp((vf - v0) / Math.max(dt, .001), -12, 12), 9, dt); const W = TY.sway, m = Math.min(dt, .04);
    this.squatV += ((clamp(-this.acc * TY.dive, -.05, .05) - this.squat) * W * W - this.squatV * W * .9) * m; this.squat += this.squatV * m;
    this.leanV += ((clamp(this.ay, -14, 14) * T.lean * TY.lean - this.lean) * W * W - this.leanV * W * .8) * m; this.lean += this.leanV * m;
    this.shake = damp(this.shake, 0, 6, dt); this.spin += vf / T.wheelR * dt; if (!hand) this.spinR += vf / T.wheelR * dt;
    this.braking = drive && ((gas < 0 && vf > .4) || hand); this.tail.material.emissiveIntensity = this.braking ? 2.4 : Math.min(.95, this.spec.glow + (drive ? NIGHT.uNight.value : 0));
    this.kit.swing(dt); this.sync();
  }
  sync() {
    this.root.position.copy(this.pos); this.root.rotation.set(-this.pitch, this.heading, 0);
    this.shell.rotation.set(this.squat, 0, this.lean);
    const k = Math.tan(this.steer) / this.spec.base;      // burilishda ichki g'ildirak ko'proq buriladi
    this.wheels.forEach((w, i) => { w.rotation.y = i < 2 ? Math.atan(k * this.spec.base / (1 - w.position.x * k)) : 0; w.children[0].rotation.x = i < 2 ? this.spin : this.spinR; });
    if (this.rudder) this.rudder.rotation.z = -this.hands * 2.6;
  }
}

let player, car, driving = false;                 // car — haydalayotgan yoki oxirgi haydalgan mashina
const reachable = () => cars.map(q => [Math.hypot(player.pos.x - q.pos.x, player.pos.z - q.pos.z), q]).filter(([d, q]) => d < 3.4 * M && Math.abs(player.pos.y - q.pos.y) < 1).sort((a, b) => a[0] - b[0])[0]?.[1];
/* Eng yaqin mashina: q — o'ziniki (yoki egasiz qolgani), n — ichida haydovchisi bor NPC mashinasi */
function ride() {
  const q = reachable(), t = traffic.jackable(); if (!t) return { q }; if (!q) return { n: t.n };
  const [a, b] = q.local(player.pos.x, player.pos.z), d = Math.hypot(Math.max(0, Math.abs(a) - q.spec.halfW), Math.max(0, Math.abs(b) - q.spec.halfL)); return d < t.d + .4 ? { q } : { n: t.n };
}
function toggleCar() {
  if (player.ko || player.blow) return; if (player.act) { if (player.act.step === 'walk') player.act = null; return; }      // eshikka yetguncha qayta bosilsa — bekor
  if (!driving) { const { q, n } = ride(); if (q) player.enter(q); else if (n) player.jack(n); return; }
  if (car.kmh > 25) { hud.say("Avval sekinlashtiring", 1.6); return; }
  player.leave();
}
