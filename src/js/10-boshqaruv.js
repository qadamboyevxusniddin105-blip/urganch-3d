/* ════════════════════════════════════════════════════════════════════
   9. Kiritish (e.code — klaviatura tili ruscha bo'lsa ham ishlaydi)
   ════════════════════════════════════════════════════════════════════ */
const keys = new Set();
const input = {
  yaw: 0, pitch: 0.16, idle: 9,
  axis: (p, n) => (p.some(k => keys.has(k)) ? 1 : 0) - (n.some(k => keys.has(k)) ? 1 : 0),
  get fwd() { return clamp(this.axis(['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown']) + (driving ? touch.gas - touch.brake : -touch.y), -1, 1); },
  get side() { return clamp(this.axis(['KeyD', 'ArrowRight'], ['KeyA', 'ArrowLeft']) + touch.x, -1, 1); },
  get run() { return keys.has('ShiftLeft') || keys.has('ShiftRight') || touch.run || touch.fast; },
  get brake() { return keys.has('Space') || !!touch.hand; },
};
let playing = false;
addEventListener('keydown', e => {
  if (!playing) return;
  if (/^(Arrow|Space|Key[WASDFMHGCEOQ]$)/.test(e.code) && !e.ctrlKey && !e.metaKey) e.preventDefault();
  if (e.repeat) return;
  keys.add(e.code);
  if (e.code === 'KeyF') toggleCar();
  if (e.code === 'Space') player.jump();
  if (e.code === 'KeyC') player.squat();
  if (e.code === 'KeyQ') player.punch();
  if (e.code === 'KeyM' || e.code === 'Escape' && hud.mapOpen) hud.toggleMap(); else if (e.code === 'Escape') gameMenu.pause();
  if (e.code === 'KeyG') nextTier();
  if (e.code === 'KeyO') hud.say(ovoz.mute() ? "Ovoz o'chirildi" : 'Ovoz yoqildi', 1.6);
  if (e.code === 'KeyH') { const h = document.getElementById('help'); h.style.display = h.style.display === 'none' ? '' : 'none'; }
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

const lockMouse = () => { try { canvas.requestPointerLock()?.catch?.(() => {}); } catch { /* ramka ruxsat bermasa — bosib surish ishlaydi */ } };
let dragging = false;
canvas.addEventListener('pointerdown', e => { if (!playing) return; canvas.focus(); dragging = true; if (e.pointerType !== 'mouse') return; if (document.pointerLockElement !== canvas) lockMouse(); else if (e.button === 0) player.punch(); });
addEventListener('pointerup', () => { dragging = false; });
addEventListener('pointermove', e => {
  if (!playing || !(document.pointerLockElement === canvas || dragging)) return;
  input.yaw -= clamp(e.movementX, -120, 120) * 0.0024;
  input.pitch = clamp(input.pitch + clamp(e.movementY, -120, 120) * 0.0019, -0.32, 1.15);
  input.idle = 0;
});

/* Sensorli boshqaruv: chapda joystik (mashinada < > tugmalari), o'ngda kamera va pedallar.
   Har barmoq o'z pointerId'si bilan kuzatiladi, shuning uchun bir vaqtda ishlaydi. */
const touch = { on: false, x: 0, y: 0, gas: 0, brake: 0, hand: 0, signal: 0, run: false, fast: false, stick: null, look: null, steer: null };
const pad = document.getElementById('pad'), stick = document.getElementById('stick'), turn = document.getElementById('burish'), [turnL, turnR] = turn.children;
function releaseStick() {
  Object.assign(touch, { x: 0, y: 0, run: false, stick: null }); stick.className = ''; stick.style.cssText = '';
}
/* Burish tugmalari: barmoq bosilgan holda biridan ikkinchisiga surilsa ham ishlaydi */
function moveSteer(x) {
  const r = turn.getBoundingClientRect(), d = x === null ? 0 : x < (r.left + r.right) / 2 ? -1 : 1;
  touch.x = d; turnL.classList.toggle('on', d < 0); turnR.classList.toggle('on', d > 0);
}
const onSteer = e => { const r = turn.getBoundingClientRect(); return e.clientX < r.right + 26 && e.clientY > r.top - 8; };      // chetidan sal o'tib bosilsa ham
function releaseSteer() { touch.steer = null; moveSteer(null); }
function releasePad() {
  releaseStick(); releaseSteer(); touch.look = null; touch.gas = touch.brake = touch.hand = touch.signal = 0;
  for (const b of pad.querySelectorAll('.on')) b.classList.remove('on');
}
function setTouch(on) {
  if (touch.on === on) return;
  touch.on = on; document.documentElement.classList.toggle('touch', on); releasePad();
  const mini = document.querySelector('#mini canvas'); mini.width = on ? 272 : 464; mini.height = on ? 196 : 336;
}
setTouch(matchMedia('(hover:none) and (pointer:coarse)').matches);
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') setTouch(true); }, true);      // sensorli noutbuk: barmoq bilan —
addEventListener('keydown', e => { if (/^(Key|Arrow|Space)/.test(e.code)) setTouch(false); }, true);   // sensorli, tugma bilan — klaviatura

function moveStick(e) {
  const R = 58, s = touch.stick; let dx = e.clientX - s.x, dy = e.clientY - s.y; const len = Math.hypot(dx, dy), k = Math.min(1, R / (len || 1));
  dx *= k; dy *= k; stick.style.setProperty('--kx', `${dx}px`); stick.style.setProperty('--ky', `${dy}px`);
  const a = Math.min(1, len / R), live = a < .12 ? 0 : (a - .12) / .88, n = Math.hypot(dx, dy) || 1;     // o'rtada kichik sokin zona
  touch.x = dx / n * live; touch.y = dy / n * live; touch.run = len > R * .97; stick.classList.toggle('run', touch.run);
}
pad.addEventListener('pointerdown', e => {
  const arrow = turn.contains(e.target); if (e.target !== pad && !arrow) return;
  pad.setPointerCapture(e.pointerId);
  if (arrow || driving && onSteer(e)) { if (touch.steer === null) { touch.steer = e.pointerId; moveSteer(e.clientX); } }
  else if (!driving && !touch.stick && e.clientX < innerWidth * .45) {
    const w = stick.offsetWidth / 2, h = stick.offsetHeight / 2, x = Math.max(e.clientX, w + 8), y = clamp(e.clientY, h + 8, innerHeight - h - 8);
    touch.stick = { id: e.pointerId, x, y }; stick.style.cssText = `left:${x - w}px;top:${y - h}px;bottom:auto`; stick.classList.add('held'); moveStick(e);
  } else if (!touch.look) touch.look = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
pad.addEventListener('pointermove', e => {
  if (e.pointerId === touch.stick?.id) return moveStick(e);
  if (e.pointerId === touch.steer) return moveSteer(e.clientX);
  const l = touch.look; if (e.pointerId !== l?.id) return;
  input.yaw -= (e.clientX - l.x) * .0056; input.pitch = clamp(input.pitch + (e.clientY - l.y) * .0042, -.32, 1.15); input.idle = 0; l.x = e.clientX; l.y = e.clientY;
});
const padUp = e => { if (e.pointerId === touch.stick?.id) releaseStick(); if (e.pointerId === touch.steer) releaseSteer(); if (e.pointerId === touch.look?.id) touch.look = null; };
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, padUp);
for (const b of pad.querySelectorAll('[data-hold]')) {
  b.addEventListener('pointerdown', () => { touch[b.dataset.hold] = 1; b.classList.add('on'); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { touch[b.dataset.hold] = 0; b.classList.remove('on'); });
}
/* Boshqa barmoq bosib turganda brauzer click yubormaydi, shuning uchun pointerup tinglanadi */
const tap = (id, fn) => { const el = document.getElementById(id); el.addEventListener('pointerup', e => { if (el.contains(document.elementFromPoint(e.clientX, e.clientY))) fn(); }); };
tap('ride', () => { toggleCar(); releasePad(); });
document.getElementById('jump').addEventListener('pointerdown', () => player.jump()); tap('sit', () => player.squat()); document.getElementById('urish').addEventListener('pointerdown', () => player.punch());
tap('dash', () => { touch.fast = !touch.fast; document.getElementById('dash').classList.toggle('lit', touch.fast); });
tap('mini', () => { if (touch.on) hud.toggleMap(); }); tap('closeMap', () => hud.toggleMap());
tap('pauza', () => gameMenu.pause()); tap('gfx', () => nextTier()); tap('full', () => document.fullscreenElement ? document.exitFullscreen() : fullScreen());
pad.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
addEventListener('contextmenu', e => { if (touch.on) e.preventDefault(); });
addEventListener('blur', releasePad); document.addEventListener('visibilitychange', releasePad);
document.getElementById('full').hidden = !document.fullscreenEnabled;
async function fullScreen() {                     // iPhone'da bu imkoniyat yo'q: o'yin oddiy oynada qoladi
  try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* ruxsat berilmadi */ }
}

