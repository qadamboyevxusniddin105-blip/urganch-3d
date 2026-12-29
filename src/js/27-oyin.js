/* ════════════════════════════════════════════════════════════════════
   16. Yuklash va o'yin sikli
   ════════════════════════════════════════════════════════════════════ */
const res = { dyn: 1, cap: 1.01, sum: 0, n: 0, good: 0, skip: 3, fps: 0 };
function resize() {
  const w = innerWidth, h = innerHeight, base = Math.min(devicePixelRatio, quality.ratio, Math.sqrt(quality.pixels / (w * h)));
  renderer.setDrawingBufferSize(w, h, base * res.dyn);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); screen.orientation?.addEventListener?.('change', () => setTimeout(resize, 250));

/* Aniqlik FPS'ga ergashadi: 46 dan pastda kamayadi, barqaror 56+ bo'lsa qaytib ko'tariladi */
function watchFps(dt) {
  res.sum += dt; if (++res.n < (PHONE ? 28 : 40)) return;
  const avg = res.sum / res.n; res.sum = res.n = 0; res.fps = Math.round(1 / avg);
  document.getElementById('fps').textContent = `${quality.label}, ${res.fps} FPS`; document.getElementById('gfx').textContent = `${quality.label} · ${res.fps} FPS`;
  if (document.hidden || res.skip-- > 0) return;       // birinchi soniyalarda shaderlar yig'iladi
  if (avg > 1 / 46) {
    res.good = 0;
    if (res.dyn > .56) { res.cap = res.dyn; res.dyn = Math.max(.55, res.dyn * clamp(Math.sqrt(1 / 52 / avg), .68, .92)); resize(); }
    else if (avg > 1 / 40 && meadow.live) meadow.live = false;            // maysa tig'lari o'chadi, yer rangi qoladi
    else if (avg > 1 / 34 && traffic.thin()) res.skip = 1;                // odam va mashinalar sal kamayadi
    else if (avg > 1 / 26 && sun.castShadow) sun.castShadow = false;      // oxirgi chora: oyoq ostidagi yumshoq soya qoladi
  } else if (avg < 1 / 56 && res.dyn < 1 && ++res.good >= 8) {
    const next = Math.min(1, res.dyn * 1.1);
    if (next < res.cap - .01 || res.good >= 45) { if (res.good >= 45) res.cap = 1.01; res.good = 0; res.dyn = next; if (next >= 1) meadow.live = true; resize(); }
  }
}

function applyQuality() {
  const s = sun.shadow, R = quality.range;
  renderer.shadowMap.type = quality.soft ? THREE.PCFSoftShadowMap : THREE.BasicShadowMap;
  renderer.shadowMap.autoUpdate = quality.live; sun.castShadow = quality.cast;
  s.mapSize.set(quality.shadow, quality.shadow); s.map?.dispose(); s.map = null;
  Object.assign(s.camera, { left: -R, right: R, top: R, bottom: -R }); s.camera.updateProjectionMatrix();
  scene.fog.density = quality.fog;
  scene.traverse(o => { if (o.userData.live) o.castShadow = quality.live; if (o.material) o.material.needsUpdate = true; });
  meadow.live = true; Object.assign(res, { dyn: PHONE ? .88 : 1, cap: 1.01, sum: 0, n: 0, good: 0, skip: 2 }); shadowAt.set(1e9, 0, 0); traffic?.reset();
  resize();
  document.getElementById('gfx').textContent = quality.label;
  for (const b of document.querySelectorAll('#quality button')) b.setAttribute('aria-checked', b.dataset.q === tier);
}
function setTier(t) { tier = t; quality = CITY_CONFIG.quality[t]; saved.set(t); applyQuality(); }
function nextTier() { setTier(TIERS[(TIERS.indexOf(tier) + 1) % TIERS.length]); guard.clear(); hud.say(`Grafika: ${quality.label}`, 1.6); }

/* "Tez" rejimda soya xaritasi har kadrda emas, nishon 3 birlik siljiganda yangilanadi (shahar qimirlamaydi) */
const shadowAt = new THREE.Vector3(1e9, 0, 0);
function updateShadow() {
  if (quality.live) return aimSun(rig.target);
  if (shadowAt.distanceTo(rig.target) < 3) return;
  shadowAt.copy(rig.target); aimSun(rig.target); renderer.shadowMap.needsUpdate = true;
}

let last = 0;
/* Yaltiroq sirtlar aks ettiradigan osmon. Kechqurun osmon o'zgargan sari qayta olinadi */
const envSet = { scene: null, floor: null, pm: null, rt: null };
function buildEnv() {
  if (envSet.scene) return updateEnv(NIGHT.uAmb.value);
  const env = envSet.scene = new THREE.Scene(), dome = new THREE.Mesh(sky.geometry, sky.material); dome.renderOrder = -1; dome.frustumCulled = false;
  envSet.floor = new THREE.Mesh(new THREE.CircleGeometry(500, 24).rotateX(-Math.PI / 2).translate(0, -6, 0), new THREE.MeshBasicMaterial()); env.add(dome, envSet.floor); updateEnv(NIGHT.uAmb.value);
}
function updateEnv(amb) {
  if (!envSet.scene || gone.now) return; envSet.floor.material.color.set('#8d836e').multiplyScalar(lerp(.05, 1, amb));
  if (!rich) return new THREE.CubeCamera(.1, 1000, skyCube).update(renderer, envSet.scene);
  envSet.pm ??= new THREE.PMREMGenerator(renderer); const old = envSet.rt; envSet.rt = envSet.pm.fromScene(envSet.scene, 0, .1, 1000); scene.environment = envSet.rt.texture; scene.environmentIntensity = .55; old?.dispose();
}
const rich = quality.env;                         // materiallar turi sahifa ochilganda tanlanadi

/* Shaderlar bittalab yig'iladi: hammasi birdan yig'ilsa, kuchsiz kompyuterda brauzer grafikani to'xtatib qo'yishi mumkin */
async function warmUp(report = () => {}) {
  const gl = renderer.getContext();
  const first = new Map(); let i = 0, since = 0;
  scene.traverse(o => { if (o.material && !first.has(o.material)) first.set(o.material, o); });
  for (const o of first.values()) {
    if (gone.now) return;
    const m = o.material, own = m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile ? m.customProgramCacheKey().slice(0, 40) : '';
    if (own && guard.bad.includes(own)) { m.onBeforeCompile = THREE.Material.prototype.onBeforeCompile; m.customProgramCacheKey = () => 'oddiy'; m.needsUpdate = true; }      // shu kartani yiqitgan shader: oddiysi bilan
    if (own) { guard.part = own; since = i; } else if (i - since > 8) guard.part = '';      // yiqilish xabari bir necha qadam kechikishi mumkin
    guard.step = `shader ${++i}/${first.size} ${own.split('\n')[0].slice(0, 12) || m.type?.replace(/^Mesh|Material$/g, '') || ''}`; report(i / first.size); await Promise.race([renderer.compileAsync(o, camera, scene), new Promise(r => setTimeout(r, 8000))]);
    if (guard.level || PHOTO_WALLS) gl.finish();                          // xavfli kartada har qadam tugatib olinadi: yiqilsa, qaysi shaderligi aniq bo'ladi
    if (guard.level) await new Promise(r => setTimeout(r, 8));
  }
  guard.part = '';
}

/* Videokarta to'xtab qolsa (xotira tugashi, drayver qayta yonishi). Og'ir materiallar bilan ochilgan bo'lsa, sahifa himoyalangan
   yengil holatda qayta ochiladi va o'yinchi turgan joyida qoladi; yengil bo'lsa, shu yerning o'zida davom etadi.
   Ikkinchi to'xtashdan keyin brauzer grafikani qaytarmaydi: lostBox.blocked() */
const gone = { now: false, count: 0, timer: 0, redo: false, loaded: false, heavy: quality.env || quality.aa, get reload() { return (this.heavy || guard.part) && !this.aside; } };      // part: shader yiqitgan, u faqat qayta ochilganda almashadi
const RESUME = 'urganch-davom';
canvas.addEventListener('webglcontextlost', e => {
  e.preventDefault(); gone.now = true; gone.count++; gone.aside = document.hidden; ovoz.settle(); keys.clear();
  guard.add(); saved.set('yengil'); clearTimeout(gone.timer); const about = [gpu.name, quality.label + (guard.level ? ' (himoya)' : '')];
  if (guard.wait()) { document.exitPointerLock?.(); return lostBox.blocked(...about); }
  lostBox.show(gone.reload ? "O'yin yengil holatda qayta ochilyapti, joyingiz saqlanadi." : "Qayta yoqilyapti, o'yin shu joydan davom etadi.", false, ...about);
  gone.timer = setTimeout(() => { document.exitPointerLock?.(); lostBox.show(`Brauzer grafikani qaytarmadi. ${PHONE ? 'Sahifani' : 'F5 ni bosib, sahifani'} yangilang. Yordam bermasa, brauzerni to'liq yopib qayta oching.`, true, ...about); }, 8000);
});
canvas.addEventListener('webglcontextrestored', async () => {
  clearTimeout(gone.timer); gone.now = false;
  if (gone.reload) {
    const at = driving ? car : player;
    if (gameMenu.begun && Math.abs(at.pos.y) < .3) try { sessionStorage.setItem(RESUME, JSON.stringify({ x: at.pos.x, z: at.pos.z, yaw: (driving ? car.heading : input.yaw) / DEG, car: driving })); } catch { /* xotira yopiq */ }
    return location.reload();
  }
  ovoz.settle(); setTier('yengil'); envSet.pm = envSet.rt = null; if (SKY.value) buildEnv();
  if (!gone.loaded) { gone.redo = true; return lostBox.hide(); }      // yuklash davom etadi, shaderlar boshidan yig'iladi
  gone.paused = true; await warmUp(); gone.paused = false; for (const c of cullables) c.ready = false;
  if (!gone.now) lostBox.hide();
});
/* Qayta ochilganda o'yinchi turgan joy (bir martalik) */
function resumeSpot() {
  try { const s = JSON.parse(sessionStorage.getItem(RESUME)); sessionStorage.removeItem(RESUME); return s && [s.x, s.z, s.yaw].every(Number.isFinite) ? s : null; } catch { return null; }
}

const frames = { menu: 0, play: 0 };
function frame(ms) {
  requestAnimationFrame(frame);
  if (touch.on && ms - last < 10) return;         // 120 Hz ekranli telefonda batareya va qizishni tejash
  const raw = (ms - last) / 1000; last = ms;
  if (gone.now || gone.paused || !playing && rig.still > 40) return;      // menyu ekranni to'liq yopadi: orqada shahar chizilmaydi
  const dt = Math.min(Math.max(raw, 0), 0.05);
  if (playing && hud.mapOpen) return hud.update(dt);      // xarita ochiq: o'yin kutib turadi
  waterTime.value += dt; guard.step = playing ? `o'yinda ${++frames.play}-kadr` : `menyuda ${++frames.menu}-kadr`;
  for (const f of animated) f(waterTime.value, dt);
  if (playing) { if (!driving || player.act) player.update(dt); for (const q of cars) q.update(dt, driving && q === car && !player.act); if (driving && !player.act) player.ride(dt, car); }
  else player.animate(dt, 0);
  if (playing) { vaqt.update(dt); sirli.update(dt); arvoh.update(dt); } updateCamera(dt); traffic.update(dt);
  updateShadow(); foliage.update(rig.target); meadow.update(playing);
  sky.position.copy(camera.position);
  const FRESH = guard.level ? 3 : 12; let fresh = FRESH;                                 // yangi bo'laklar videokartaga birdan emas, kadrma-kadr yuklanadi
  for (const c of cullables) {
    const d = Math.hypot(c.x - camera.position.x, c.z - camera.position.z);
    const near = d < Math.min(c.far, quality.view + 60);
    if (near && !c.ready && fresh-- > 0) { c.ready = true; if (d < quality.range + 130) shadowAt.x = 1e9; }      // yaqin bo'lak endi chiqdi: soya qayta chiziladi
    c.mesh.visible = near && !!c.ready;
    if (c.lod) c.mesh.geometry = c.lod[d < quality.lod ? 0 : 1];
  }
  if (playing) { nav.update(dt); taksi.update(dt); hud.update(dt); if (raw < .5) watchFps(raw); ovoz.update(dt); } else rig.still = fresh < FRESH ? 0 : rig.still + 1;      // start atrofi videokartaga yuklanib bo'lguncha
  nur.update(); renderer.render(scene, camera);
}

/* Bosh menyu va pauza: strelka yoki sichqoncha bandni tanlaydi, Enter ochadi, Esc orqaga qaytaradi */
const gameMenu = (() => {
  const $ = id => document.getElementById(id), root = $('menu'), go = $('go'), list = [...$('royxat').children], load = $('load'); let at = 0, open = null, begun = false;
  const pick = (k, focus) => { const was = at; at = (k + list.length) % list.length; if (at !== was) ovoz.ui('tanla', .3); list.forEach((b, i) => b.classList.toggle('tanla', i === at)); if (focus) list[at].focus({ preventScroll: true }); };
  function show(id) {
    if (id) ovoz.ui('ha', .4); else if (open) ovoz.ui('orqa', .4);
    if (open) open.hidden = true; open = id ? $(id) : null; root.classList.toggle('ochiq', !!open);
    if (open) { open.hidden = false; open.scrollTop = 0; (open.querySelector('[aria-checked=true]') ?? open.querySelector('.ort')).focus({ preventScroll: true }); } else pick(at, true);
  }
  function play() {
    if (go.disabled || playing || load.className) return;
    if (!begun) setTimeout(() => { if (guard.level) hud.say("Videokarta to'xtagani uchun Yengil rejim yoqildi. Uni menyudagi Grafika bo'limida almashtirasiz", 7); else if (!nav.goal && !hud.mapOpen && !driving) hud.say(touch.on ? "Kichik xaritani bosing: joyni belgilasangiz, yo'l chizib beraman" : "M — xarita: joyni belgilasangiz, yo'l chizib beraman", 6); }, 2500);
    playing = begun = true; rig.still = 0; ovoz.ui('ha', .5); ovoz.scene('oyin'); document.body.classList.add('play'); root.classList.add('off'); go.blur(); canvas.focus(); if (touch.on) screenMode.enter(); else lockMouse();
  }
  function pause() {
    if (!playing || hud.mapOpen || gone.now) return;
    playing = false; rig.still = 1e9; ovoz.scene('menyu'); keys.clear(); releasePad(); document.exitPointerLock?.(); document.body.classList.remove('play'); root.classList.remove('off'); go.textContent = 'Davom etish'; at = 0; show(null);
  }
  list.forEach((b, i) => { b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pick(i); }); b.addEventListener('focus', () => pick(i)); b.addEventListener('click', () => { pick(i); if (b === go) play(); else show(b.dataset.oyna); }); });
  for (const b of root.querySelectorAll('.ort')) b.addEventListener('click', () => show(null));
  $('quality').addEventListener('click', e => { const t = e.target.closest('[data-q]')?.dataset.q; if (!t) return; ovoz.ui('tanla', .4); setTier(t); guard.clear(); if (!begun) rig.still = 0; });      // yangi sozlama uchun orqada bir necha kadr chiziladi
  addEventListener('keydown', e => {
    if (playing || e.ctrlKey || e.metaKey || e.altKey || !$('lost').hidden) return;
    const step = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[e.code];
    if (step) {
      e.preventDefault(); if (!open) return pick(at + step, true);
      const all = [...open.querySelectorAll('button,input')], i = all.indexOf(document.activeElement); all[(i + step + all.length) % all.length].focus();
    } else if (e.code === 'Escape' && !e.repeat) { if (open) show(null); else if (begun) play(); }
    else if (e.code === 'KeyO' && !e.repeat) ovoz.mute();
    else if (e.code === 'Enter' && !e.repeat && document.activeElement === document.body && !open) { e.preventDefault(); list[at].click(); }
  });
  // Esc sichqonchani qo'yib yuborsa yoki boshqa oynaga o'tilsa, o'yin to'xtab turadi
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) pause(); });
  return {
    pause, play, get begun() { return begun; },
    status(text, share) { load.firstElementChild.textContent = text; load.style.setProperty('--foiz', `${Math.round(share * 100)}%`); },
    ready(label = 'Boshlash') { load.hidden = true; go.disabled = false; go.textContent = label; if (!open && at === 0) pick(0, !touch.on); },
  };
})();

async function boot() {
  let done = 0; const step = async (label, fn) => { guard.step = label.replace('…', ''); gameMenu.status(label, ++done * .06); await new Promise(r => setTimeout(r, 20)); return fn(); };
  await Promise.race([Promise.all([document.fonts.load('40px "Russo One"'), document.fonts.load('700 20px Rubik'), document.fonts.load('30px Qol1'), document.fonts.load('30px Qol2'), document.fonts.load('800 40px "Roboto Slab"')]).catch(() => {}), new Promise(r => setTimeout(r, 1800))]);
  applyQuality();
  if (gpu.software) document.getElementById('slow').hidden = false;
  await Promise.all([loadSky(), loadHero(), loadFolk(), loadSirli()]); buildEnv();

  const tex = await step("Ko'chalar yotqizilmoqda…", buildRoadNetwork);
  await step('Shovot kanali toʻldirilmoqda…'.replace('ʻ', "'"), () => buildGroundMask([...buildWater(), ...buildTunnel(tex), ...buildOverpass(tex)]));
  await step('Binolar qurilmoqda…', buildBlocks);
  await step("Yodgorliklar o'rnatilmoqda…", () => { buildLandmarks(); buildDowntown(); buildSquare(); buildCanal(); buildYop(); buildVokzal(); buildXorazmiy(); buildTibbiyot(); buildMahalla(); buildUrdu(); buildUrduYangi(); buildDarital(); buildTeatr(); buildOsiyo(); buildProspekt(); buildPanjara(); buildYogdu(); sirli.build(); arvoh.build(); });
  await step('Daraxtlar ekilmoqda…', () => { buildLamps(); buildOutskirts(); buildTrees(); occupancy.close(); });
  traffic = await step("Mashina va odamlar ko'chaga chiqmoqda…", buildTraffic); t1 = buildTrolley(); belgilar = buildBelgilar();
  await step('Oxirgi tayyorgarlik…', () => { flushFootprints(); flushBatches(); foliage.ready(); meadow.ready(); nur.ready(); hud.drawBase(); nav.ready(); });
  const { spawn } = CITY_CONFIG, back = resumeSpot();
  car = traffic.mine('BYD', back?.car ? back : spawn.byd); traffic.mine('Damas', spawn.damas); traffic.mine('Tracker', spawn.tracker); traffic.mine('Lixiang', spawn.lixiang); traffic.mine('Cobalt', spawn.taksi, { name: 'Taksi', icon: '#ffcc00' }); player = new Player(spawn.player); player.animate(1, 0); input.yaw = spawn.player.yaw * DEG;
  if (back) { const [x, z] = back.car ? car.world(car.spec.halfW + .8, 0) : [back.x, back.z]; player.pos.set(x, 0, z); input.yaw = back.yaw * DEG; }
  for (const r of [player.root, ...cars.map(q => q.root)]) r.traverse(o => { if (o.castShadow) { o.userData.live = true; o.castShadow = quality.live; } });
  markOpaque(scene); vaqt.ready(); updateCamera(0); updateShadow(); traffic.update(0);
  do { gone.redo = false; await warmUp(k => gameMenu.status(`Grafika tayyorlanmoqda… ${Math.round(k * 100)}%`, .5 + k * .5)); while (gone.now) await new Promise(r => setTimeout(r, 200)); } while (gone.redo);
  gone.loaded = true; gameMenu.ready(back ? 'Davom etish' : undefined);
  window.URGANCH = { CITY_CONFIG, YOP, VOKZAL, XOR, OTP, THREE, scene, renderer, camera, input, keys, touch, player, cars, traffic, t1, belgilar, sirli, arvoh, nav, taksi, vaqt, nur, NIGHT, hud, rig, ovoz, menu: gameMenu, res, gone, setTier, cullables, gpu, get tier() { return tier; }, get car() { return car; }, get driving() { return driving; } };
  requestAnimationFrame(t => { last = t; frame(t); }); ovoz.prepare();
}
boot().catch(err => {
  console.error(err);
  window.menuFail('Xatolik: ' + (err?.message ?? err));
});
