/* ════════════════════════════════════════════════════════════════════
   14. Kamera — 3-shaxs, binoga kirib ketmaydi, tezlikda orqaga siljiydi
   ════════════════════════════════════════════════════════════════════ */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rig = { dist: 3.1 * M, target: new THREE.Vector3(), fov: 60, still: 0, side: 0, want: 0, hop: 0, align: 0, slide: new THREE.Vector3(), aim: new THREE.Vector3(), inCar: false };
function updateCamera(dt) {
  input.idle += dt;
  const v = driving ? Math.abs(car.vf) : 0, obj = driving ? car : player;
  if ((rig.align -= dt) > 0 && input.idle > .25) input.yaw += wrap((player.act?.q ?? car).heading - input.yaw) * (1 - Math.exp(-4 * dt));      // mashinaga o'tirganda kamera orqasiga o'tadi
  if (player.act?.take && /open|pull/.test(player.act.step) && input.idle > .25) { const o = wrap(player.act.q.heading - player.act.s * .85 - input.yaw), k = .55; if (Math.abs(o) > k) input.yaw += (o - Math.sign(o) * k) * (1 - Math.exp(-5 * dt)); }      // eshik ochilayotgan tomon ko'rinib turadi
  const drift = driving && car.vf > 4 ? clamp(wrap(Math.atan2(car.vel.x, car.vel.z) - car.heading), -.6, .6) * .45 : 0;      // sirg'anganda kamera mashina ketayotgan tomonga ham qaraydi
  if (driving && input.idle > 1.1 && v > 1.5) input.yaw += wrap(car.heading + drift + (car.vf < -2 ? Math.PI : car.yawRate * .09) - input.yaw) * (1 - Math.exp(-3.4 * dt));
  if (driving && input.idle > 1.6) input.pitch = damp(input.pitch, CITY_CONFIG.camera.pitch, 2, dt);
  if (!driving && touch.stick && !touch.look && input.idle > .8) input.yaw -= touch.x * 1.1 * dt;      // bir qo'lda: yonga yursa, kamera ham buriladi
  const tall = clamp((1 - camera.aspect) / .5, 0, 1);         // tik ushlangan telefonda ko'rish kengroq
  const K = CITY_CONFIG.camera, fast = driving ? clamp(v / 36, 0, 1) : clamp((player.speed - 3.4) / 6.8, 0, 1);      // tezlikda ozgina uzoqlashadi xolos
  const near = player.act && player.act.step !== 'walk' ? player.act.q : null;       // eshik ochilayotganda kamera uzoqroqdan ko'rsatadi
  const full = (driving ? car.spec.halfL + lerp(...K.car, fast) : near ? near.spec.halfL + 2.9 : lerp(...K.walk, fast)) * (1 + .2 * tall), want = rig.want = rig.want ? damp(rig.want, full, 4.5, dt) : full;
  const sy = Math.sin(input.yaw), cy = Math.cos(input.yaw), cp = Math.cos(input.pitch), sp = Math.sin(input.pitch);
  let side = driving ? 0 : K.side * M;                         // yelka ortidan; yonida devor bo'lsa, kamera markazga qaytadi
  if (side && solidAt(obj.pos.x - cy * (side + .12 * M), obj.pos.y + K.eye * M, obj.pos.z + sy * (side + .12 * M))) side = 0;
  const off = rig.side = side < rig.side ? side : damp(rig.side, side, 5, dt);
  // Sakraganda kamera yarmigacha ko'tariladi; mashinaga chiqish-tushishda nishon sakramay, sirg'alib o'tadi
  rig.hop = driving ? 0 : damp(rig.hop, Math.max(0, player.pos.y - player.floor) * -.5, 12, dt);
  rig.aim.set(obj.pos.x - cy * off, obj.pos.y + rig.hop + (driving ? car.spec.eye : lerp(K.eye, .92, Math.max(player.sitK, Math.abs(player.tilt) * .6))) * M, obj.pos.z + sy * off);
  if (rig.inCar !== driving) { rig.inCar = driving; rig.slide.subVectors(rig.target, rig.aim); if (rig.slide.length() > 3) rig.slide.set(0, 0, 0); }
  rig.target.copy(rig.aim).add(rig.slide.multiplyScalar(Math.exp(-5 * dt)));
  let max = want * M;
  for (let i = 1; i <= 14; i++) {
    const k = want * M * i / 14 + .12 * M;
    if (solidAt(rig.target.x - sy * cp * k, rig.target.y + sp * k, rig.target.z - cy * cp * k)) { max = Math.max(.05 * M, want * M * (i - 1) / 14); break; }
  }
  rig.dist = max < rig.dist ? max : damp(rig.dist, max, 3.2, dt);
  camera.position.set(rig.target.x - sy * cp * rig.dist, rig.target.y + sp * rig.dist, rig.target.z - cy * cp * rig.dist);
  if (!driving) player.root.visible = rig.dist > .6 * M;       // devorga taqalganda qahramon ekranni to'smaydi
  const floor = groundAt(camera.position.x, camera.position.z, rig.target.y);
  camera.position.y = Math.max(camera.position.y, floor + .32 * M);
  if (inTunnel(camera.position.x, camera.position.z, obj.pos.y)) camera.position.y = Math.min(camera.position.y, -.46);
  if (driving && car.shake > .02) { camera.position.x += (Math.random() - .5) * car.shake * .1; camera.position.y += (Math.random() - .5) * car.shake * .1; }
  if (player?.jolt > .02 && !calm) { const j = player.jolt * .05; camera.position.x += (Math.random() - .5) * j; camera.position.y += (Math.random() - .5) * j; } if (player) player.jolt = damp(player.jolt ?? 0, 0, 9, dt);
  camera.lookAt(rig.target);
  rig.fov = damp(rig.fov, lerp(...(driving ? K.carFov : K.walkFov), fast) + 13 * tall, 4, dt);
  if (Math.abs(camera.fov - rig.fov) > .02) { camera.fov = rig.fov; camera.updateProjectionMatrix(); }
}

