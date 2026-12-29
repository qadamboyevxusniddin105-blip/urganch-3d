/* ════════════════════════════════════════════════════════════════════
   11. playerController — piyoda rejim (tezliklar m/s da)
   ════════════════════════════════════════════════════════════════════ */
/* Piyoda mashina ichidan o'tib ketmasin: har bir mashina — burilgan to'rtburchak */
function pushFromCars(x, z, r, y) {
  const push = q => {
    if (Math.abs(q.pos.y - y) > 1) return;
    const s = Math.sin(q.heading), c = Math.cos(q.heading), dx = x - q.pos.x, dz = z - q.pos.z, a = dx * c - dz * s, b = dx * s + dz * c, w = q.spec.halfW * M, l = q.spec.halfL * M;
    if (Math.abs(a) >= w + r || Math.abs(b) >= l + r) return;
    let na = a, nb = b;
    if (w + r - Math.abs(a) < l + r - Math.abs(b)) na = (Math.sign(a) || 1) * (w + r); else nb = (Math.sign(b) || 1) * (l + r);
    x = q.pos.x + na * c + nb * s; z = q.pos.z - na * s + nb * c;
  };
  cars.forEach(push); traffic?.each(x, z, 2.2, push);
  return { x, z };
}

/* Haydovchi holati: o'tirgan, qo'llari rulda va rul bilan birga buriladi */
function seatHero(h, turn, time, [thigh, shin] = [-1.42, .92]) {
  h.legL.thigh.rotation.set(thigh, 0, 0); h.legR.thigh.rotation.set(thigh, 0, 0); h.legL.shin.rotation.set(shin, 0, 0); h.legR.shin.rotation.set(shin - .06, 0, 0); h.legL.foot.rotation.set(0, 0, 0); h.legR.foot.rotation.set(0, 0, 0);
  h.body.position.y = 0; h.chest.rotation.set(.03, 0, turn * -.05); h.head.rotation.set(.02 + Math.sin(time * .9) * .015, turn * .30, 0);
  const a = clamp(turn, -.75, .75), c = Math.cos(a) * .165, s = Math.sin(a) * .165;
  h.reach(h.armL, c, .355 + s * .75, .375 + s * .5, .05); h.reach(h.armR, -c, .355 - s * .75, .375 - s * .5, -.05);
  h.phone.visible = false;
}

class Player {
  constructor({ x, z, yaw }) {
    this.pos = new THREE.Vector3(x, 0, z); this.vel = { x: 0, z: 0 }; this.heading = yaw * DEG; this.phase = 0; this.radius = 0.34 * M;
    this.hero = buildHero(); this.root = this.hero.root; this.idle = 0; this.pose = 0; this.time = 0; this.speed = 0;
    this.vy = 0; this.air = false; this.airK = 0; this.land = 0; this.lead = false; this.wish = 0; this.floor = 0;      // sakrash
    this.rush = 0; this.sit = false; this.sitK = 0; this.act = this.shut = null;                                      // act — mashinaga chiqish yoki tushish sahnasi
    this.hp = 100; this.calm = 9; this.tense = 0; this.blow = this.ko = null; this.combo = 0; this.next = false; this.guardK = this.blowK = this.sore = this.tilt = 0;      // mushtlashish
    scene.add(this.root);
  }
  jump() { if (!driving && !this.act && !this.ko && !this.blow) this.wish = .14; }        // yerga tushishidan sal oldin bosilsa ham sakraydi
  squat() { if (!driving && !this.act && !this.air && !this.ko && !this.blow) this.sit = !this.sit; }

  /* ── Mushtlashish: ketma-ket bosilsa chap, o'ng, tepki; eng yaqin odamga o'zi buriladi ── */
  punch() {
    if (driving || this.act || this.air || this.ko) return; this.sit = false; if (this.blow) { if (this.blow.t > .10) this.next = true; return; }
    this.strike();
  }
  strike() {
    const B = CITY_CONFIG.blows, len = Math.hypot(input.fwd, input.side), yaw = len > .3 ? Math.atan2(Math.sin(input.yaw) * input.fwd - Math.cos(input.yaw) * input.side, Math.cos(input.yaw) * input.fwd + Math.sin(input.yaw) * input.side) : this.tense > 0 ? this.heading : input.yaw, foe = traffic.target(2.7, yaw, 1.5) ?? traffic.target(1.6, yaw);
    this.combo = this.tense > 3 ? (this.combo + 1) % B.length : 0; this.blow = { ...B[this.combo], i: this.combo, t: 0, foe, aim: foe ? Math.atan2(foe.x - this.pos.x, foe.z - this.pos.z) : yaw, done: false }; this.next = false; this.tense = 3.6; ovoz.fight('havo', this.pos.x, this.pos.z, this.combo === 2);
  }
  swing(dt) {
    const b = this.blow, f = b.foe?.live ? b.foe : null, P = this.pos; b.t += dt; let d = 9; if (f) { d = Math.hypot(f.x - P.x, f.z - P.z) / M; if (!b.done) b.aim = Math.atan2(f.x - P.x, f.z - P.z); }
    const v = f && !b.done ? clamp((d - b.near) / .08, 0, 7) : 0; this.move(dt, Math.sin(b.aim) * v, Math.cos(b.aim) * v); this.heading += wrap(b.aim - this.heading) * (1 - Math.exp(-20 * dt));
    if (!b.done && b.t >= b.hit) { const ok = f && d < b.near + .42 && f.live && Math.abs(f.y - P.y) < .5 && Math.abs(wrap(b.aim - this.heading)) < .9 && !['fall', 'down', 'rise', 'drag', 'exit'].includes(f.act?.s); if (ok || b.t > b.hit + .09) b.done = true; if (ok) { const out = traffic.strike(f, b.power, b.heavy); ovoz.fight(b.heavy ? 'tepki' : 'zarba', f.x, f.z, out); this.jolt = b.heavy ? .5 : .28; } }
    if (this.next && b.t > b.hit + .12 && b.t > b.len * .6) return this.strike(); if (b.t >= b.len) this.blow = null; this.animate(dt, 0);
  }
  /* NPC zarbasi tegdi */
  harm(n, p) {
    if (this.ko || driving || this.act && this.act.step !== 'walk') return; this.hp = Math.max(0, this.hp - n); this.calm = 0; this.tense = 3.6; this.sore = 1; this.sit = false; this.jolt = .5; const a = Math.atan2(this.pos.x - p.x, this.pos.z - p.z); this.vel.x += Math.sin(a) * 1.6; this.vel.z += Math.cos(a) * 1.6; ovoz.fight('zarba', this.pos.x, this.pos.z); hud.pain();
    if (this.hp <= 0) { this.act = this.blow = null; this.ko = { t: 0, shown: false }; this.heading = wrap(a + Math.PI); this.vel.x = Math.sin(a) * 2.6; this.vel.z = Math.cos(a) * 2.6; ovoz.fight('yiqilish', this.pos.x, this.pos.z); }
  }
  knocked(dt) {                                    // yiqildi: ekran qorayadi, kuchi tiklanib turadi
    const k = this.ko; k.t += dt; const h = this.heading; this.move(dt, 0, 0); this.heading = h; const down = smooth(0, .5, k.t) ** 1.4, up = smooth(4.1, 5.1, k.t); this.tilt = -Math.PI / 2 * down * (1 - smooth(.15, .8, up)); k.k = k.t < 4 ? down : 1 - up; k.up = k.t > 4;
    if (!k.shown && k.t > .9) { k.shown = true; hud.fallen(true); } if (k.t > 3.7 && this.hp < 100) { this.hp = 100; hud.fallen(false); } if (k.t > 5.15) { this.ko = null; this.tilt = this.tense = 0; } this.animate(dt, 0);
  }

  update(dt) {
    this.tense -= dt; if ((this.calm += dt) > 6 && this.hp < 100 && !this.ko) this.hp = Math.min(100, this.hp + 8 * dt);
    if (this.act) return this.scene(dt); if (this.ko) return this.knocked(dt); if (this.blow) return this.swing(dt);
    const W = CITY_CONFIG.walker, f = input.fwd, r = input.side, len = Math.hypot(f, r);
    if (this.sit && (len > .1 || this.wish > 0)) this.sit = false;
    const going = len && this.sitK < .3, fast = going && input.run;                                     // turib olguncha yurmaydi
    this.rush = fast ? Math.min(1, this.rush + dt / W.rush) : Math.max(0, this.rush - dt * 3);
    const speed = !going ? 0 : fast ? lerp(W.run, W.sprint, smooth(.15, 1, this.rush)) : W.walk * Math.min(1, len), s = Math.sin(input.yaw), c = Math.cos(input.yaw);
    if ((this.wish -= dt) > 0 && !this.air && this.sitK < .3) { this.vy = W.jump; this.air = true; this.wish = 0; this.lead = Math.sin(this.phase) > 0; }
    this.move(dt, going ? (s * f - c * r) / len * speed : 0, going ? (c * f + s * r) / len * speed : 0);
    if (this.tense > 0 && !going && !this.air) { const f = traffic.target(4.2, this.heading); if (f) this.heading += wrap(Math.atan2(f.x - this.pos.x, f.z - this.pos.z) - this.heading) * (1 - Math.exp(-8 * dt)); }      // raqibdan ko'z uzmaydi
    this.idle = this.speed > .2 || this.air || this.sit || this.tense > 0 ? 0 : this.idle + dt;         // 4 soniya tursa — telefonini chiqaradi
    this.animate(dt, this.idle > 4 ? 1 : 0);
  }
  /* Berilgan tezlikka intiladi, to'siqdan sirg'alib o'tadi; havoda yo'nalishni sekin o'zgartiradi */
  move(dt, tx, tz) {
    const W = CITY_CONFIG.walker, P = this.pos, grab = this.air ? 1.8 : 11; this.vel.x = damp(this.vel.x, tx, grab, dt); this.vel.z = damp(this.vel.z, tz, grab, dt);
    const v = Math.hypot(this.vel.x, this.vel.z), n = Math.max(1, Math.ceil(v * M * dt / .08)); this.speed = v;                                      // tez yugurganda yupqa devordan o'tib ketmaydi
    if (v > .25) this.heading += wrap(Math.atan2(this.vel.x, this.vel.z) - this.heading) * (1 - Math.exp(-(this.air ? 5 : 13) * dt));
    for (let i = 0; i < n; i++) {
      const [nx, nz] = hold(P.x + this.vel.x * M * dt / n, P.z + this.vel.z * M * dt / n, 2);
      const w = pushFromCars(nx, nz, this.radius, P.y), p = pushOut(w.x, w.z, this.radius, P.y + .3 * M, P.y + 1.7 * M);
      if (p.hit) { const d = this.vel.x * p.nx + this.vel.z * p.nz; if (d < 0) { this.vel.x -= p.nx * d; this.vel.z -= p.nz * d; } }
      P.x = p.x; P.z = p.z;
    }
    const { top, roof } = column(P.x, P.z, P.y), floor = this.floor = Math.max(groundAt(P.x, P.z, P.y), top);
    if (this.air) {
      this.vy -= W.gravity * dt; let y = P.y + this.vy * M * dt; if (this.vy > 0 && y + 1.75 * M > roof) { this.vy = 0; y = P.y; }
      P.y = Math.max(y, floor); if (y <= floor && this.vy <= 0) { this.air = false; this.land = clamp(-this.vy / 7, .2, 1); this.vy = 0; }
    } else if (floor < P.y - .7 * M) { this.air = true; this.vy = 0; this.lead = Math.sin(this.phase) > 0; } else P.y = damp(P.y, floor, 22, dt);
    this.phase += v * dt * (v > 4 ? lerp(1.6, 1.34, smooth(7, 10.4, v)) : 2.25) * (this.air ? .2 : 1);
  }

  /* ── Mashinaga chiqish va tushish: eshik yoniga boradi, ochadi, o'tiradi; eshik o'zi yopiladi ── */
  freeSide(q, first) {                              // eshik yonida joy bormi
    for (const s of q.spec.bus ? [-1] : [first, -first]) {      // avtobusga o'ng tomondagi old eshikdan chiqiladi
      const [x, z] = q.world(s * q.spec.door.stand[0], q.spec.door.stand[1]), y = q.pos.y, p = pushOut(x, z, this.radius, y + .3 * M, y + 1.7 * M), moved = Math.hypot(p.x - x, p.z - z), w = pushFromCars(x, z, this.radius, y);
      if (moved > .2 * M || Math.hypot(w.x - x, w.z - z) > .2 * M) continue;
      const [tx, tz] = q.world(s * (q.spec.door.hinge[0] + 1.15), q.spec.door.hinge[1] - .6); q.doors[s].max = pushOut(tx, tz, .1 * M, y + .4 * M, y + 1.4 * M).hit ? .55 : 1; return s;      // tor joyda eshik chala ochiladi
    }
    return 0;
  }
  enter(q) {
    const [lx] = q.local(this.pos.x, this.pos.z), s = this.freeSide(q, lx < -q.spec.halfW * .6 ? -1 : 1); this.sit = false; this.shut = null;
    if (!s) return this.board(q); this.act = { q, s, step: 'walk', t: 0 };
  }
  /* NPC mashinasini olish: haydovchi to'xtaydi, qahramon uni eshikdan tortib tushiradi */
  jack(n) {
    const s = this.freeSide(n, 1); if (!s) return hud.say("Eshik ochilmaydi: joy tor", 1.8);
    this.sit = false; this.shut = this.blow = null; this.act = { q: n, s, step: 'walk', t: 0, take: true, tries: 0 }; traffic.hold(n);
  }
  /* Mashinani aylanib, eshik oldiga borish; yetib kelganda true */
  approach(a, dt) {
    const { q, s } = a, D = q.spec.door, w = q.spec.halfW, l = q.spec.halfL, [lx, lz] = q.local(this.pos.x, this.pos.z), T = D.stand; if (!q.live || Math.hypot(lx, lz) > l + 7 || a.t > 10) { this.act = null; hud.say(a.t > 10 ? "Yo'l to'silgan, eshikka o'tib bo'lmaydi" : "Mashina ketib qoldi", 1.8); return false; }
    traffic.hold(q); let x = s * T[0], z = T[1]; const direct = s * lx >= w + .12, past = Math.abs(lz) > l + .20;
    if (!direct) { a.way ??= past ? Math.sign(lz) : l - lz + (l - T[1]) < l + lz + (l + T[1]) ? 1 : -1; if (past && lz * a.way > 0) { x = s * (w + .55); z = a.way * (l + .52); } else { x = -s * (w + .45); z = past && s * lx > -w - .15 ? lz : a.way * (l + .60); } }
    const d = Math.hypot(x - lx, z - lz); if (direct && d < .16 && q.v < .3 && !this.air) return true;
    if (a.t - (a.seen ??= { t: a.t, x: this.pos.x, z: this.pos.z }).t > .55) {      // yo'l to'silgan: narigi uchidan yoki narigi eshikdan
      const still = Math.hypot(this.pos.x - a.seen.x, this.pos.z - a.seen.z) < .35 * M && !(direct && d < .5); a.seen = null; if (still) { a.stuck = (a.stuck ?? 0) + 1; if (a.stuck > (q.spec.bus ? 2 : 4)) { this.act = null; hud.say("Yo'l to'silgan, eshikka o'tib bo'lmaydi", 1.8); return false; } if (a.stuck % 2) a.way = -(a.way ?? 1); else if (!q.spec.bus && this.freeSide(q, -s) === -s) { a.s = -s; a.way = undefined; } }
    } const [wx, wz] = q.world(x, z), dx = wx - this.pos.x, dz = wz - this.pos.z, L = Math.hypot(dx, dz) || 1, v = direct ? Math.min(5.4, d * 7) : 5.4; this.move(dt, dx / L * v, dz / L * v); this.animate(dt, 0); return false;
  }
  leave() { this.act = { q: car, s: 0, step: 'stop', t: 0 }; }
  attach(q) { const r = this.root, [x, z] = q.local(this.pos.x, this.pos.z); q.shell.add(r); r.scale.setScalar(1); r.position.set(x, 0, z); r.rotation.set(0, wrap(this.heading - q.heading), 0); }
  detach(q) { const r = this.root, [x, z] = q.world(r.position.x, r.position.z); this.pos.set(x, q.pos.y, z); this.floor = q.pos.y; this.heading = wrap(q.heading + r.rotation.y); this.board(null); this.vel.x = this.vel.z = this.speed = this.vy = 0; this.air = false; }
  hand(q, s, w) { const [x, y, z] = q.spec.door.grip, [hx, hz] = q.spec.door.hinge, n = q.doors[s].node; n.updateWorldMatrix(true, false); handTo(this.hero, s > 0, n.localToWorld(gripAt.set(s * (x - hx), y, z - hz)), w); }
  haul(a, q, r) {
    const D = q.spec.door, h = this.hero, t = a.t, p = a.foe, s = a.s, lean = smooth(0, .16, t) * (1 - smooth(.20, .52, t)), back = smooth(.20, .55, t) * (1 - smooth(.80, 1.10, t)); animateHero(h, this.phase, 0, 0, this.time); h.fists(false);
    r.position.set(s * (D.stand[0] - .16 * lean + .10 * back), 0, D.stand[1] + .16 * lean - .26 * back); r.rotation.y = -s * Math.PI / 2 + s * (.55 * lean - .75 * back);
    mixPose(h, i => (i < 4 || i > 11 ? 1 : i < 6 ? 1 : 0), () => { h.legL.thigh.rotation.set(lerp(-.05, s > 0 ? .28 : -.5, back), 0, .08); h.legR.thigh.rotation.set(lerp(-.05, s > 0 ? -.5 : .28, back), 0, -.08); h.legL.shin.rotation.set(.15 + .35 * back, 0, 0); h.legR.shin.rotation.set(.15 + .35 * back, 0, 0); h.body.position.y = -.05 * back - .03 * lean; h.chest.rotation.set(.62 * lean - .20 * back, -s * .55 * back, 0); h.head.rotation.set(.1 * lean, s * .3 * back, 0); });
    if (p) { const w = smooth(.02, .16, t) * (1 - smooth(.52, .72, t)); for (const L of [true, false]) handTo(h, L, gripAt.set(p.x + p.sn * .1 * M, p.y + (1.12 - .22 * smooth(.16, .5, t)) * M, p.z + p.cs * .1 * M), w); }
  }
  /* k: 0 — eshik yonida tik turibdi, 1 — o'rindiqda */
  slip(q, s, k, dt) {
    const { stand, gap } = q.spec.door, S = q.spec.seat, r = this.root, h = this.hero, a = smooth(0, .46, k), b = smooth(.36, .96, k), inner = s > 0 ? 2 : 0, duck = Math.sin(clamp((k - .22) / .74, 0, 1) * Math.PI);
    r.position.set(s * lerp(lerp(stand[0], gap[0], a), S.x, b), (S.y - this.hero.hip) * smooth(.44, .92, k), lerp(lerp(stand[1], gap[1], a), S.z, b)); r.rotation.set(0, -s * Math.PI / 2 * (1 - smooth(.04, .60, k)), 0);
    this.phase += dt * 6.5 * (1 - smooth(.3, .5, k)); animateHero(h, this.phase, 1.9 * smooth(0, .1, k) * (1 - smooth(.3, .5, k)), 0, this.time);
    const near = smooth(.22, .62, k), far = smooth(.42, .95, k), top = smooth(.45, 1, k); mixPose(h, i => (i < 4 ? (i >> 1 << 1 === inner ? near : far) : top), () => seatHero(h, q.hands * 1.6, this.time, S.legs));
    h.chest.rotation.x += duck * .55; h.chest.rotation.z += s * duck * .22; h.head.rotation.x += duck * .18; h.blob.visible = k < .4;
  }
  scene(dt) {
    const a = this.act, { q } = a, r = this.root, S = q.spec.seat, door = q.doors[a.s], next = step => { a.step = step; a.t = 0; }; a.t += dt; this.idle = this.pose = 0;
    if (a.step === 'walk' && a.take) {
      if (!this.approach(a, dt)) return; const side = this.freeSide(q, a.s); if (side !== a.s) { if (!side || a.tries++ > 1) { this.act = null; return hud.say("Eshik ochilmaydi: joy tor", 1.8); } a.s = side; a.way = undefined; return; }
      const car = a.q = traffic.take(q); this.freeSide(car, a.s); this.airK = this.sitK = this.land = 0; this.tense = Math.min(this.tense, 0); this.attach(car); a.from = [r.position.x, r.position.z, r.rotation.y]; return next('open');
    }
    if (a.step === 'walk') {
      const [x, z] = q.world(a.s * q.spec.door.stand[0], q.spec.door.stand[1]), dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz) / M;
      if ((d > .14 || this.air) && a.t < 1.8) { const v = Math.min(4.4, d * 6) / Math.max(d * M, 1e-4); this.move(dt, dx * v, dz * v); return this.animate(dt, 0); }
      this.airK = this.sitK = this.land = 0; this.air = false; this.attach(q); a.from = [r.position.x, r.position.z, r.rotation.y]; next('open');
    }
    this.time += dt;
    if (a.step === 'open') {                        // tashqaridan ochish
      const k = smooth(0, .22, a.t), D = q.spec.door; animateHero(this.hero, this.phase, 0, 0, this.time);
      r.position.set(lerp(a.from[0], a.s * D.stand[0], k), 0, lerp(a.from[1], D.stand[1], k)); r.rotation.y = a.from[2] + wrap(-a.s * Math.PI / 2 - a.from[2]) * k;
      this.hand(q, a.s, smooth(.04, .20, a.t) * (1 - smooth(.45, .85, door.open))); if (a.t > .17) door.want = 1; if (door.open > .8 || q.spec.bus && a.t > .4) { if (a.take && q.crew.length) { a.foe = traffic.drag(q, a.s); if (a.s > 0) traffic.bail(q, -1); next('pull'); } else { next('in'); rig.align = 2; } }
    } else if (a.step === 'pull') {                 // yoqasidan ushlab tashqariga tortadi
      this.haul(a, q, r); if (a.t > 1.12) { if (a.s < 0) traffic.bail(q, -1); next('in'); rig.align = 2; }
    } else if (a.step === 'in') { const k = Math.min(1, a.t / .78); this.slip(q, a.s, k, dt); if (k === 1) { if (a.s > 0) return this.board(q); next('slide'); } }
    else if (a.step === 'slide') {                  // o'ng eshikdan kirsa yoki tushsa, o'rindiqlar bo'ylab suriladi
      const k = Math.min(1, a.t / .45), e = smooth(0, 1, k); r.position.set(S.x * (a.out ? lerp(1, -1, e) : lerp(-1, 1, e)), S.y - this.hero.hip + .06 * Math.sin(e * Math.PI), S.z); seatHero(this.hero, 0, this.time, S.legs);
      if (k === 1) { if (!a.out) return this.board(q); next('push'); }
    } else if (a.step === 'stop') {                 // mashina to'xtaguncha kutadi, keyin tomonni tanlaydi
      seatHero(this.hero, q.hands * 1.6, this.time, S.legs); if (q.kmh > 2.5 && a.t < 2.5) return this.pos.copy(q.pos);
      a.s = this.freeSide(q, 1); a.out = true; if (!a.s) return this.squeeze(q); next(a.s > 0 ? 'push' : 'slide');
    } else if (a.step === 'push') {                 // ichkaridan ochish
      seatHero(this.hero, q.hands * 1.6, this.time, S.legs); this.hand(q, a.s, smooth(0, .14, a.t) * (1 - smooth(.35, .7, door.open))); if (a.t > .12) door.want = 1; if (door.open > .75) { next('out'); driving = false; }
    } else if (a.step === 'out') {
      const k = Math.max(0, 1 - a.t / .70); this.slip(q, a.s, k, dt);
      if (k === 0) { this.detach(q); this.act = null; door.want = 0; this.shut = { q, s: a.s, t: 0 }; return this.animate(0, 0); }
    }
    const [x, z] = q.world(r.position.x, r.position.z); this.pos.set(x, q.pos.y, z); this.floor = q.pos.y;
  }
  /* Ikkala eshik ham to'silgan: old yoki orqa tomondagi bo'sh joyga tushadi */
  squeeze(q) {
    this.act = null;
    for (const f of [-3, 3]) {
      const [x, z] = q.world(0, f), y = q.pos.y, p = pushOut(x, z, this.radius, y + .3 * M, y + 1.7 * M), moved = Math.hypot(p.x - x, p.z - z), w = pushFromCars(x, z, this.radius, y); if (moved > .25 * M || Math.hypot(w.x - x, w.z - z) > .25 * M) continue;
      this.root.position.set(0, 0, f); this.root.rotation.y = 0; this.detach(q); driving = false; return;
    }
    hud.say("Eshik ochilmayapti: joy tor", 1.8);
  }
  /* Rulga o'tirdi (q) yoki yerga tushdi (null) */
  board(q) {
    const seat = q?.spec.seat, r = this.root; this.idle = this.pose = 0; this.hero.blob.visible = !q; r.visible = true;
    if (!q) { scene.add(r); r.scale.setScalar(M); return; }
    if (this.act) q.doors[this.act.s].want = 0; this.act = null; car = q; driving = true; this.vel.x = this.vel.z = this.speed = 0;
    hud.title(q.spec.name); q.shell.add(r); r.scale.setScalar(1); r.position.set(seat.x, seat.y - this.hero.hip, seat.z); r.rotation.set(0, 0, 0); this.ride(0, q); rig.align = 1.4;
  }
  ride(dt, q) { this.time += dt; this.pos.copy(q.pos); seatHero(this.hero, q.hands * 1.6, this.time, q.spec.seat.legs); }
  animate(dt, pose) {
    const h = this.hero; this.time += dt; this.pose = damp(this.pose, pose, pose ? 5 : 11, dt);
    this.airK = damp(this.airK, this.air ? 1 : 0, this.air ? 16 : 13, dt); this.sitK = clamp(damp(this.sitK, this.sit ? 1.03 : -.03, 6.5, dt), 0, 1); this.land = damp(this.land, 0, 8, dt);
    animateHero(h, this.phase, this.speed, this.pose, this.time);
    const low = this.land * lerp(1, .55, smooth(2, 6, this.speed));                                // yerga tushganda tizzalar bukiladi
    if (low > .01) { for (const l of [h.legL, h.legR]) { l.thigh.rotation.x -= .75 * low; l.shin.rotation.x += 1.45 * low; } h.body.position.y -= .20 * low; h.chest.rotation.x += .32 * low; }
    if (this.airK > .01) mixPose(h, this.airK, () => airPose(h, this.lead, this.speed, this.vy / 5));
    if (this.sitK > .002) mixPose(h, smooth(0, 1, this.sitK), () => crossPose(h, this.time));
    // Mushtlashish holatlari: himoya, zarba, zarbadan silkinish, yiqilish
    this.guardK = damp(this.guardK, this.tense > 0 && !this.air && !this.act && !this.ko ? 1 : 0, 9, dt); this.blowK = damp(this.blowK, this.blow ? 1 : 0, this.blow ? 34 : 12, dt); this.sore = damp(this.sore, 0, 7, dt); const go = 1 - smooth(.6, 2.2, this.speed); h.fists(this.guardK > .35);
    if (this.guardK > .01) { const run = 1 - .75 * smooth(3.6, 6, this.speed); mixPose(h, i => this.guardK * (i < 4 || i > 11 ? go : i < 6 ? .4 + .6 * go : run), () => guardPose(h, this.time)); }
    if (this.blow) this.last = [this.blow.i, this.blow.t / this.blow.len]; if (this.blowK > .02 && this.last) mixPose(h, this.blowK, () => blowPose(h, this.last[0], this.blow ? this.last[1] : 1, this.time));
    if (this.sore > .02) { h.chest.rotation.x -= .45 * this.sore; h.chest.rotation.y += .35 * this.sore; h.head.rotation.x -= .35 * this.sore; }
    if (this.ko) mixPose(h, clamp(this.ko.k * 1.6, 0, 1), () => fallPose(h, this.ko.k, this.ko.up));
    this.root.position.copy(this.pos); if (this.tilt) this.root.position.y += .13 * M * Math.abs(Math.sin(this.tilt)); this.root.rotation.set(this.tilt, this.heading, 0);
    if (this.shut) { const u = this.shut; u.t += dt; if (u.t > .5 || this.speed > .6 || this.air) this.shut = null; else this.hand(u.q, u.s, smooth(0, .1, u.t) * (1 - smooth(.26, .5, u.t))); }
    const hop = Math.max(0, this.pos.y - this.floor) / M; h.blob.visible = Math.abs(this.tilt) < .3 && !sirli.inside; h.blob.position.y = .015 - hop; h.blob.scale.setScalar(1 - Math.min(.5, hop * .3));
  }
}
const gripAt = new THREE.Vector3();

