/* ════════════════════════════════════════════════════════════════════
   13. vehicleSystem — haydaladigan mashinalar (BYD Song Plus va Damas)
   Tezlik vektori dunyo koordinatasida saqlanadi: burilganda mashina
   inertsiya bilan suriladi, yon sirg'anishni shina ushlashi so'ndiradi.
   Har bir turning tezlanishi, o'lchami va og'ishi CITY_CONFIG.vehicles'da.
   ════════════════════════════════════════════════════════════════════ */
const cars = []; let carId = 0;
class Car {
  constructor(kind, place, made) {                // made — tayyor kuzov: NPC'dan olingan mashina
    this.spec = made?.spec ?? CITY_CONFIG.vehicles[kind]; this.kind = kind; this.id = carId++;
    this.pos = new THREE.Vector3(); this.vel = { x: 0, z: 0 }; this.heading = 0;
    this.steer = 0; this.yawRate = 0; this.spin = 0; this.pitch = 0; this.lean = 0; this.squat = 0; this.shake = 0; this.vf = 0; this.slip = 0;
    this.root = new THREE.Group(); this.root.scale.setScalar(M); this.root.rotation.order = 'YXZ'; scene.add(this.root);
    this.shell = new THREE.Group(); this.root.add(this.shell);
    const { tail, wheel, axles, rudder, kit } = (made?.build ?? (kind === 'damas' ? buildDamas : buildByd))(this.shell), wm = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.tail = tail; this.rudder = rudder; this.kit = kit; this.doors = kit.doors;
    this.wheels = axles.map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, this.spec.wheelR, z); const m = made ? wheel() : new THREE.Mesh(wheel, wm); if (!made) m.castShadow = true; p.add(m); this.root.add(p); return p; });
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
      if (vn < 0) { const j = -vn * .6; this.vel.x += nx * j; this.vel.z += nz * j; q.vel.x -= nx * j; q.vel.z -= nz * j; this.shake = Math.max(this.shake, clamp(-vn / 16, 0, 1)); }
    }
  }
  get kmh() { return Math.hypot(this.vel.x, this.vel.z) * 3.6; }
  world(x, z) { const s = Math.sin(this.heading), c = Math.cos(this.heading); return [this.pos.x + (c * x + s * z) * M, this.pos.z + (c * z - s * x) * M]; }      // mashinadagi nuqta (m) → dunyo
  local(x, z) { const s = Math.sin(this.heading), c = Math.cos(this.heading), a = (x - this.pos.x) / M, b = (z - this.pos.z) / M; return [a * c - b * s, a * s + b * c]; }
  update(dt, drive) {
    const T = this.spec;
    const gas = drive ? input.fwd : 0, hand = drive ? input.brake : Math.hypot(this.vel.x, this.vel.z) < 6;
    let s = Math.sin(this.heading), c = Math.cos(this.heading), vf = this.vel.x * s + this.vel.z * c;
    // Rul: tezlik oshgani sari burilish burchagi kichrayadi
    const maxSteer = lerp(.62, .10, clamp(Math.abs(vf) / 36, 0, 1) ** .7);
    this.steer = damp(this.steer, (drive ? -input.side : 0) * maxSteer, 7, dt);
    const limit = (hand ? 1.55 : 1) * T.grip / Math.max(Math.abs(vf), 2.2);
    const want = clamp(vf / T.base * Math.tan(this.steer), -limit, limit);
    this.yawRate = damp(this.yawRate, want + (hand && Math.abs(vf) > 6 ? this.steer * 1.9 : 0), hand ? 5 : 11, dt);
    this.heading += this.yawRate * dt;
    // Yangi yo'nalishga proyeksiya: bo'ylama (vf) va yon (vl) tezlik
    s = Math.sin(this.heading); c = Math.cos(this.heading); vf = this.vel.x * s + this.vel.z * c; let vl = this.vel.x * c - this.vel.z * s; const v0 = vf;
    if (gas > 0) vf += (vf < -.4 ? 12 : T.accel * Math.max(0, 1 - (vf / T.vmax) ** 2)) * dt;
    else if (gas < 0) vf += (vf > .4 ? -12.5 : vf > -9 ? -4.2 : 0) * dt;
    if (hand) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 6.2 * dt);
    vf -= Math.sign(vf) * Math.min(Math.abs(vf), (.35 + .0016 * vf * vf + (gas ? 0 : .9)) * dt);
    vf -= Math.sin(this.pitch) * 9.8 * dt * (Math.abs(vf) > .3 || gas ? 1 : 0);
    vl *= Math.exp(-(hand ? 1.25 : 6.8) * dt);
    this.slip = Math.abs(vl); this.vf = vf;
    this.vel.x = s * vf + c * vl; this.vel.z = c * vf - s * vl;
    // Kichik qadamlarda siljitish + uchta doira bilan to'qnashuv
    const dist = Math.hypot(this.vel.x, this.vel.z) * M * dt, n = Math.max(1, Math.ceil(dist / .2));
    for (let i = 0; i < n; i++) {
      this.pos.x = clamp(this.pos.x + this.vel.x * M * dt / n, -497, 497); this.pos.z = clamp(this.pos.z + this.vel.z * M * dt / n, -497, 497);
      for (const q of cars) if (q !== this && Math.abs(q.pos.y - this.pos.y) < 1) this.bump(q);
      if (drive || Math.abs(vf) > .3) traffic?.touch(this);
      for (const o of T.dots ?? [T.off, 0, -T.off]) {
        const ox = s * o * M, oz = c * o * M, p = pushOut(this.pos.x + ox, this.pos.z + oz, T.r * M, this.pos.y + .3 * M, this.pos.y + 1.4 * M);
        if (!p.hit) continue;
        this.pos.x = p.x - ox; this.pos.z = p.z - oz;
        const vn = this.vel.x * p.nx + this.vel.z * p.nz;
        if (vn < 0) {
          this.vel.x -= p.nx * vn * 1.22; this.vel.z -= p.nz * vn * 1.22; this.vel.x *= .985; this.vel.z *= .985;
          this.yawRate += clamp((oz * p.nx - ox * p.nz) * -vn * .9, -1.6, 1.6); this.shake = Math.max(this.shake, clamp(-vn / 14, 0, 1));
        }
      }
    }
    const ax = T.base / 2, gf = groundAt(this.pos.x + s * ax * M, this.pos.z + c * ax * M, this.pos.y), gb = groundAt(this.pos.x - s * ax * M, this.pos.z - c * ax * M, this.pos.y);
    this.pos.y = damp(this.pos.y, (gf + gb) / 2, 26, dt); this.pitch = damp(this.pitch, Math.atan2(gf - gb, T.base * M), 16, dt);
    const acc = (vf - v0) / Math.max(dt, .001);
    this.squat = damp(this.squat, clamp(-acc * .0042, -.05, .05), 6, dt); this.lean = damp(this.lean, clamp(vf * this.yawRate * T.lean, -T.lean * 14, T.lean * 14), 6, dt);
    this.shake = damp(this.shake, 0, 6, dt); this.spin += vf / T.wheelR * dt;
    this.tail.material.emissiveIntensity = drive && ((gas < 0 && vf > .4) || hand) ? 2.4 : this.spec.glow;
    this.kit.swing(dt); this.sync();
  }
  sync() {
    this.root.position.copy(this.pos); this.root.rotation.set(-this.pitch, this.heading, 0);
    this.shell.rotation.set(this.squat, 0, this.lean);
    this.wheels.forEach((w, i) => { w.rotation.y = i < 2 ? this.steer : 0; w.children[0].rotation.x = this.spin; });
    if (this.rudder) this.rudder.rotation.z = -this.steer * 2.6;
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
