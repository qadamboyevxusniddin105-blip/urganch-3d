/* ════════════════════════════════════════════════════════════════════
   15. HUD — mini-xarita (2D Canvas), katta xarita, spidometr, joy nomi
   ════════════════════════════════════════════════════════════════════ */
const hud = (() => {
  const $ = id => document.getElementById(id);
  const mini = $('mini').querySelector('canvas'), g = mini.getContext('2d', { willReadFrequently: true }), big = $('big').querySelector('canvas'), bg = big.getContext('2d', { willReadFrequently: true });
  const GROUND = '#23404f', S = quality.tex < 1 ? 1.4 : 2, [HUB, WEST, SOUTH] = CITY_CONFIG.areas, [X0, X1, Z0, Z1] = [WEST[0], HUB[1], WEST[2], SOUTH[3]], PAD = 45, BW = X1 - X0 + PAD * 2, BH = Z1 - Z0 + PAD * 2, CX = (X0 + X1) / 2, CZ = (Z0 + Z1) / 2, base = canvasOf(BW * S, BH * S);
  const edge = [[X0, WEST[3], -1, 1], [HUB[0], WEST[3], -1, 1], [HUB[0], HUB[3], -1, 1], [SOUTH[0], HUB[3], -1, 1], [SOUTH[0], Z1, -1, 1], [SOUTH[1], Z1, 1, 1], [SOUTH[1], HUB[3], 1, 1], [X1, HUB[3], 1, 1], [X1, HUB[2], 1, -1], [WEST[1], HUB[2], 1, -1], [WEST[1], Z0, 1, -1], [X0, Z0, -1, -1]];      // o'yin maydonining cheti va tashqi tomoni
  const speed = $('speed'), num = speed.querySelector('b'), bar = speed.querySelector('i'), street = $('street'), hint = $('hint'), place = $('place');
  const named = ROADS.filter(r => r.name && r.cls < 8);
  let clock = 0, miniClock = 0, lastPlace = '', placeUntil = 0, sayUntil = 0, now = 0;

  /* Shahar xaritasi: c allaqachon dunyo koordinatasiga sozlangan. win berilsa, faqat ko'rinadigan qismi chiziladi */
  function paint(c, win) {
    c.lineJoin = c.lineCap = 'round';
    const trace = pts => { pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); }, out = b => win && (b[0] > win[2] || b[2] < win[0] || b[1] > win[3] || b[3] < win[1]);
    const span = pts => { const b = [1e9, 1e9, -1e9, -1e9]; for (const [x, z] of pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], z); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], z); } return b; };
    const fill = (rings, k) => { if (out(span(rings[0]))) return; c.fillStyle = k; c.beginPath(); rings.forEach(r => { trace(r); c.closePath(); }); c.fill('evenodd'); };
    const line = (pts, w, k) => { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); trace(pts); c.stroke(); }, road = (r, w, k) => { if (!out(r.box ??= span(r.pts))) line(r.pts, w, k); };
    for (const F of CITY_CONFIG.fences) fill([fenceRing(F)], F.id === 'temur' ? '#3d7350' : '#2c5a50');
    for (const p of MAP.greens) fill([unpack(p, 1)], p[0] === 2 ? '#3f7d5c' : '#3d7350');
    for (const w of MAP.water) fill(w.slice(1).map(r => unpack(r)), '#3aa6cf');
    for (const r of ROADS) if (r.type.path) road(r, .7, '#5e7f77');
    for (const r of ROADS) if (r.type.rail) road(r, 1, '#12242e');
    const q = MAP.rects;
    c.fillStyle = '#4e6b7a';
    for (let i = 0; i < q.length; i += 7) { const x = q[i] / 10, z = q[i + 1] / 10, e = (q[i + 2] + q[i + 3]) / 20; if (out([x - e, z - e, x + e, z + e])) continue; c.save(); c.translate(x, z); c.rotate(-q[i + 4] * DEG); c.fillRect(-q[i + 2] / 20, -q[i + 3] / 20, q[i + 2] / 10, q[i + 3] / 10); c.restore(); }
    for (const p of MAP.polys) fill([unpack(p, 2)], '#4e6b7a');
    for (const v of Object.values(MAP.lm)) fill([unpack(v[5])], '#e08b57');
    for (let k = 5; k >= 0; k--) for (const r of ROADS) if (r.cls === k) road(r, r.type.mw, r.type.mini);
    for (const b of BRIDGES) line([-1, 1].map(q => [b.x + b.s * b.e * q * M, b.z + b.c * b.e * q * M]), 2.4, '#eef2f0');
    { const P = []; for (let i = 0; i <= 26; i++) P.push(OTP.axisAt(lerp(OTP.z0, OTP.z1, i / 26))); c.lineCap = 'butt'; line(P, 6.4, '#eef2f0'); line(P, 4.9, CITY_CONFIG.roadClasses[1].mini); c.lineCap = 'round'; }
    for (const F of CITY_CONFIG.fences) for (const r of F.runs) line(r, 1, '#b9d8c4');
    if (t1) { for (const p of t1.paths) line(p, 2, '#0f9a55'); for (const s of t1.stops) { c.beginPath(); c.arc(s.x, s.z, 3.6, 0, 7); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(s.x, s.z, 2.6, 0, 7); c.fillStyle = '#0f8a4c'; c.fill(); } }      // T1 trolleybus yo'nalishi va bekatlari
    c.setLineDash([3, 3]); line([[TUN.ax, TUN.az], [TUN.bx, TUN.bz]], 5, '#f6b73c'); c.setLineDash([]);
  }
  function drawBase() {
    base.width = BW * S; base.height = BH * S;
    const c = base.getContext('2d'); c.fillStyle = GROUND; c.fillRect(0, 0, base.width, base.height); c.setTransform(S, 0, 0, S, (PAD - X0) * S, (PAD - Z0) * S); paint(c);
  }
  /* Marshrutning qolgan qismi: to = dunyo → ekran */
  function drawRoute(c, to, w, end = 1e9) {
    const p = nav.path, G = nav.goal, o = driving ? car : player; if (!G) return; c.lineJoin = c.lineCap = 'round';
    const stroke = (pts, dash) => { c.setLineDash(dash ? [.1, w * 1.9] : []); for (const [k, col] of [[1.75, '#fff'], [1, nav.color]]) { c.strokeStyle = col; c.lineWidth = w * k; c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.stroke(); } c.setLineDash([]); };
    if (!p) return stroke([to(o.pos.x, o.pos.z), to(G.x, G.z)], true);
    const t = p.t, a = traffic.onTrack(t, nav.at, {}), first = to(a.x, a.z), pts = [first]; for (let i = 0; i < t.n && t.c[i] < nav.at + end; i++) if (t.c[i] > nav.at) pts.push(to(t.p[i * 2], t.p[i * 2 + 1]));
    if (Math.hypot(a.x - o.pos.x, a.z - o.pos.z) > 4) stroke([to(o.pos.x, o.pos.z), first], true);
    if (p.leg > 2.5 && t.len - nav.at < end) stroke([pts.at(-1), to(G.x, G.z)], true); if (pts.length > 1) stroke(pts);
  }
  const pin = (c, x, y, r) => { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - r * .5, y - r * .9, x - r, y - r * 1.2, x - r, y - r * 1.9); c.arc(x, y - r * 1.9, r, Math.PI, 0); c.bezierCurveTo(x + r, y - r * 1.2, x + r * .5, y - r * .9, x, y); c.closePath(); c.fillStyle = nav.color; c.strokeStyle = '#fff'; c.lineWidth = r * .28; c.fill(); c.stroke(); c.beginPath(); c.arc(x, y - r * 1.9, r * .38, 0, 7); c.fillStyle = '#fff'; c.fill(); };
  const arrow = (c, r, color) => { c.beginPath(); c.moveTo(0, -r); c.lineTo(r * .72, r * .8); c.lineTo(0, r * .42); c.lineTo(-r * .72, r * .8); c.closePath(); c.fillStyle = color; c.strokeStyle = '#0b2f45'; c.lineWidth = r * .22; c.stroke(); c.fill(); };
  const dot = (c, x, y, r, color) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); };
  const carIcon = (c, x, y, a, color) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = color; c.strokeStyle = '#0b2f45'; c.lineWidth = 3; c.beginPath(); c.roundRect(-8, -13, 16, 26, 5); c.fill(); c.stroke(); c.restore(); };

  function drawMini() {
    const o = driving ? car : player, phi = input.yaw - Math.PI, z = (driving ? 1.9 : 2.9) * (touch.on ? .72 : 1), W = mini.width, H = mini.height, cy = H * .62;
    const co = Math.cos(phi), si = Math.sin(phi);
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1b3341'; g.fillRect(0, 0, W, H);
    g.translate(W / 2, cy); g.rotate(phi); g.scale(z, z); g.translate(-o.pos.x, -o.pos.z); g.drawImage(base, X0 - PAD, Z0 - PAD, BW, BH);
    g.setTransform(1, 0, 0, 1, 0, 0);
    const to = (x, y) => { const dx = (x - o.pos.x) * z, dy = (y - o.pos.z) * z; return [W / 2 + dx * co - dy * si, cy + dx * si + dy * co]; };
    drawRoute(g, to, touch.on ? 5 : 7, 220);
    for (const l of CITY_CONFIG.landmarks) { const [x, y] = to(l.x, l.z); if (x > 10 && x < W - 10 && y > 10 && y < H - 10) dot(g, x, y, 8, '#ffc53d'); }
    for (const n of traffic.npc) if (n.live && n.k.trolley) { const [x, y] = to(n.x, n.z); if (x < 8 || x > W - 8 || y < 8 || y > H - 8) continue; g.save(); g.translate(x, y); g.rotate(phi - n.heading + Math.PI); g.scale(.72, 1.15); carIcon(g, 0, 0, 0, '#12a05a'); g.restore(); }
    for (const q of cars) if (!driving || q !== car) { const [x, y] = to(q.pos.x, q.pos.z); carIcon(g, clamp(x, 18, W - 18), clamp(y, 18, H - 18), phi - q.heading + Math.PI, q.spec.icon); }
    if (nav.goal) { const [x, y] = to(nav.goal.x, nav.goal.z), r = touch.on ? 11 : 15; pin(g, clamp(x, 20, W - 20), clamp(y, r * 3 + 4, H - 6), r); }
    const [nx, ny] = to(o.pos.x, o.pos.z - 1000); const k = Math.min((W / 2 - 18) / Math.abs(nx - W / 2 || 1), (ny < cy ? cy - 18 : H - cy - 18) / Math.abs(ny - cy || 1));
    g.fillStyle = '#fff'; g.font = '700 24px Rubik, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = '#0b2f45'; g.lineWidth = 5;
    g.strokeText('Sh', W / 2 + (nx - W / 2) * k, cy + (ny - cy) * k); g.fillText('Sh', W / 2 + (nx - W / 2) * k, cy + (ny - cy) * k);
    g.save(); g.translate(W / 2, cy); g.rotate(phi - o.heading + Math.PI); arrow(g, 15, '#fff'); g.restore();
  }

  /* ── Katta xarita: surish, kattalashtirish (ikki barmoq, g'ildirak, tugma), bosilgan joyga belgi ── */
  const view = { x: 0, z: 0, k: 1, fly: null, still: 0, crisp: false, dirty: true }, sheet = canvasOf(1), fingers = new Map(), spots = []; let VW = 1, VH = 1, pr = 1, moved = 0, since = 0, fresh = false;
  const least = () => Math.min(VW / (X1 - X0 + 30), VH / (Z1 - Z0 + 30)), screen = (x, z) => [(x - view.x) * view.k + VW / 2, (z - view.z) * view.k + VH / 2];
  function settle() {
    view.k = clamp(view.k, least(), 7); const ex = Math.max(0, (X1 - X0) / 2 + 15 - VW / 2 / view.k), ez = Math.max(0, (Z1 - Z0) / 2 + 15 + 100 / view.k - VH / 2 / view.k); view.x = clamp(view.x, CX - ex, CX + ex); view.z = clamp(view.z, CZ - ez, CZ + ez);
    view.dirty = true; view.crisp = false; view.still = 0;
  }
  function sizeBig() { VW = innerWidth; VH = innerHeight; pr = Math.min(devicePixelRatio || 1, quality.tex < 1 ? 1.5 : 2); big.width = VW * pr | 0; big.height = VH * pr | 0; settle(); }
  function zoomAt(x, y, f) { const wx = view.x + (x - VW / 2) / view.k, wz = view.z + (y - VH / 2) / view.k; view.k = clamp(view.k * f, least(), 7); view.x = wx - (x - VW / 2) / view.k; view.z = wz - (y - VH / 2) / view.k; view.fly = null; settle(); }
  function flyTo(x, z, k) { k = clamp(k, least(), 7); if (calm) { Object.assign(view, { x, z, k }); settle(); } else view.fly = { t: 0, from: [view.x, view.z, view.k], to: [x, z, k] }; }
  function frameRoute(force) {                     // marshrut to'liq ko'rinsin
    const o = (driving ? car : player).pos, b = [Math.min(o.x, nav.goal.x), Math.min(o.z, nav.goal.z), Math.max(o.x, nav.goal.x), Math.max(o.z, nav.goal.z)], t = nav.path?.t;
    if (t) for (let i = 0; i < t.n; i++) if (t.c[i] >= nav.at) { b[0] = Math.min(b[0], t.p[i * 2]); b[2] = Math.max(b[2], t.p[i * 2]); b[1] = Math.min(b[1], t.p[i * 2 + 1]); b[3] = Math.max(b[3], t.p[i * 2 + 1]); }
    const top = 78, foot = $('trip').offsetHeight + 40, side = VW > 700 ? 90 : 34, [ax, ay] = screen(b[0], b[1]), [bx, by] = screen(b[2], b[3]); if (!force && ax > side - 12 && bx < VW - side + 12 && ay > top - 12 && by < VH - foot + 12) return;
    const k = Math.min((VW - side * 2) / Math.max(20, b[2] - b[0]), (VH - top - foot) / Math.max(20, b[3] - b[1]), 2.4); flyTo((b[0] + b[2]) / 2, (b[1] + b[3]) / 2 + (foot - top) / 2 / Math.max(k, least()), k);
  }
  function trip() {
    const G = nav.goal, T = G && nav.trip(), way = (label, w) => (w ? `${label} ${metres(w.len)}, ${w.min} daqiqa` : ''); $('trip').classList.toggle('set', !!G);
    $('tripName').textContent = G ? G.title : 'Qayerga boramiz?'; $('tripInfo').textContent = G ? [way('Mashinada', T.car), way('Piyoda', T.walk)][driving ? 'slice' : 'reverse']().filter(Boolean).join('\n') : "Xaritada joyni bosing, yo'lni o'zim chizib beraman";
    $('tripGo').textContent = fresh ? 'Boshlash' : 'Davom etish'; view.dirty = true;
  }
  function pick(x, y) {
    const G = nav.goal, near = touch.on ? 27 : 18; if (G) { const [gx, gy] = screen(G.x, G.z); if (Math.hypot(x - gx, y - gy + 16) < near + 2) { nav.clear(); trip(); ovoz.ui('orqa'); return; } }
    let hit = null, best = near; for (const l of CITY_CONFIG.landmarks) { const [lx, ly] = screen(l.x, l.z), d = Math.hypot(x - lx, y - ly); if (d < best) { best = d; hit = l; } } hit ??= spots.find(s => x > s.b[0] && x < s.b[2] && y > s.b[1] && y < s.b[3])?.l;
    fresh = true; if (hit) nav.set(hit.x, hit.z, hit.name, hit.r); else nav.set(view.x + (x - VW / 2) / view.k, view.z + (y - VH / 2) / view.k);
    trip(); frameRoute(); ovoz.ui('ha', .5);
  }
  big.addEventListener('pointerdown', e => { big.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 1) { moved = 0; since = performance.now(); } else moved = 99; view.fly = null; });
  big.addEventListener('pointermove', e => {
    const f = fingers.get(e.pointerId); if (!f) return; const dx = e.clientX - f[0], dy = e.clientY - f[1];
    if (fingers.size > 1) { const o = [...fingers].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(f[0] - o[0], f[1] - o[1]), d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]); f[0] = e.clientX; f[1] = e.clientY; view.x -= dx / 2 / view.k; view.z -= dy / 2 / view.k; zoomAt((f[0] + o[0]) / 2, (f[1] + o[1]) / 2, d1 / Math.max(d0, 1)); return; }
    if (moved < 8 && Math.hypot(dx, dy) < 8) return; moved = 99; f[0] = e.clientX; f[1] = e.clientY; view.x -= dx / view.k; view.z -= dy / view.k; settle();
  });
  for (const t of ['pointerup', 'pointercancel']) big.addEventListener(t, e => { if (!fingers.delete(e.pointerId)) return; view.still = 0; if (t === 'pointerup' && !fingers.size && moved < 8 && performance.now() - since < 700) pick(e.clientX, e.clientY); });
  big.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-clamp(e.deltaY * (e.deltaMode ? 18 : 1), -240, 240) * .0022)); }, { passive: false });
  $('zin').addEventListener('click', () => flyTo(view.x, view.z, (view.fly?.to[2] ?? view.k) * 1.7)); $('zout').addEventListener('click', () => flyTo(view.x, view.z, (view.fly?.to[2] ?? view.k) / 1.7)); $('zme').addEventListener('click', () => { const o = (driving ? car : player).pos; flyTo(o.x, o.z, Math.max(view.k, 1.4)); });
  $('tripGo').addEventListener('click', () => toggleMap()); $('tripOff').addEventListener('click', () => { nav.clear(); trip(); });

  function tag(c, text, x, y, px, k, color = '#fff') { c.font = `${k} ${px}px Rubik, sans-serif`; c.strokeStyle = '#0b2f45'; c.lineWidth = px * .3; c.strokeText(text, x, y); c.fillStyle = color; c.fillText(text, x, y); }
  function drawBig(dt) {
    if (innerWidth !== VW || innerHeight !== VH) sizeBig();
    if (view.fly) { const f = view.fly; f.t = Math.min(1, f.t + dt / .38); const u = smooth(0, 1, f.t); view.x = lerp(f.from[0], f.to[0], u); view.z = lerp(f.from[1], f.to[1], u); view.k = f.from[2] * (f.to[2] / f.from[2]) ** u; if (f.t === 1) view.fly = null; const done = !view.fly; settle(); if (!done) view.still = -1; else view.still = .2; }
    view.still += dt;
    if (!view.crisp && !fingers.size && view.still > .14 && view.k * pr > S * .9) {      // harakat to'xtagach, xarita shu masshtabda tiniq qayta chiziladi
      if (sheet.width !== big.width || sheet.height !== big.height) { sheet.width = big.width; sheet.height = big.height; }
      const c = sheet.getContext('2d'), k = view.k * pr; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = GROUND; c.fillRect(0, 0, sheet.width, sheet.height); c.setTransform(k, 0, 0, k, sheet.width / 2 - view.x * k, sheet.height / 2 - view.z * k);
      const hw = VW / 2 / view.k + 4, hh = VH / 2 / view.k + 4; paint(c, [view.x - hw, view.z - hh, view.x + hw, view.z + hh]); view.crisp = view.dirty = true;
    }
    if (!view.dirty) return; view.dirty = false;
    const c = bg, o = driving ? car : player, k = view.k, [ox, oy] = screen(X0 - PAD, Z0 - PAD); c.setTransform(pr, 0, 0, pr, 0, 0); c.fillStyle = GROUND; c.fillRect(0, 0, VW, VH); c.imageSmoothingQuality = 'high';
    if (view.crisp) c.drawImage(sheet, 0, 0, VW, VH); else c.drawImage(base, ox, oy, BW * k, BH * k);
    { const ring = () => { edge.forEach(([x, z, a, b], i) => c[i ? 'lineTo' : 'moveTo'](...screen(x + 12 * a, z + 12 * b))); c.closePath(); }; c.beginPath(); c.rect(0, 0, VW, VH); ring(); c.fillStyle = '#152a36'; c.fill('evenodd'); c.strokeStyle = '#4b6a7a'; c.lineWidth = 1.5; c.lineJoin = 'miter'; c.beginPath(); ring(); c.stroke(); }      // o'yin shahri chegarasi
    c.textBaseline = 'middle'; c.lineJoin = 'round'; const names = [], boxes = ['closeMap', 'zoom', 'trip'].map(id => { const b = $(id).getBoundingClientRect(); return [b.left - 4, b.top - 4, b.right + 4, b.bottom + 4]; }), free = b => boxes.every(q => b[0] > q[2] || b[2] < q[0] || b[1] > q[3] || b[3] < q[1]); spots.length = 0;
    drawRoute(c, screen, 5);
    const px = 13, seen = CITY_CONFIG.landmarks.map(l => [l, ...screen(l.x, l.z)]).filter(([, x, y]) => x > -20 && x < VW + 20 && y > -20 && y < VH + 20); c.font = `700 ${px}px Rubik, sans-serif`;
    for (const [, x, y] of seen) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fillStyle = '#ffc53d'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); boxes.push([x - 7, y - 7, x + 7, y + 7]); }
    if (nav.goal) { const [x, y] = screen(nav.goal.x, nav.goal.z); boxes.push([x - 12, y - 36, x + 12, y]); }
    for (const [l, x, y] of seen) {
      c.font = `700 ${px}px Rubik, sans-serif`; const w = c.measureText(l.name).width; for (const [ax, ay] of [[11, 0], [-11 - w, 0], [-w / 2, -16], [-w / 2, 16]]) {
        const b = [x + ax - 2, y + ay - 9, x + ax + w + 2, y + ay + 9]; if (b[0] < 4 || b[2] > VW - 4 || !free(b)) continue; boxes.push(b); spots.push({ l, b }); c.textAlign = 'left'; tag(c, l.name, x + ax, y + ay, px, 700); break;
      }
    }
    for (const s of t1?.stops ?? []) {              // T1 bekati belgisi
      const [x, y] = screen(s.x, s.z), b = [x - 13, y - 9, x + 13, y + 9]; if (x < 0 || x > VW || y < 0 || y > VH || !free(b)) continue; boxes.push(b); c.beginPath(); c.roundRect(x - 11, y - 7.5, 22, 15, 4); c.fillStyle = '#0f8a4c'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); c.font = '800 11px Rubik, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('T1', x, y + .5);
    }
    if (view.crisp || k > .75) for (const r of ROADS) if (r.name && r.cls < 4 && k > (r.cls < 2 ? .75 : 1.3)) {      // ko'cha nomlari yo'l bo'ylab
      const t = r.track ??= traffic.track(r.pts); c.font = '500 11px Rubik, sans-serif'; const w = c.measureText(r.name).width / k; if (t.len < w * 1.15) continue;
      const mid = traffic.onTrack(t, t.len / 2, {}); if (!within(mid.x, mid.z) || names.some(n => n[0] === r.name && Math.hypot(n[1] - mid.x, n[2] - mid.z) * k < 300)) continue;
      const a = traffic.onTrack(t, (t.len - w) / 2, {}), b = traffic.onTrack(t, (t.len + w) / 2, {}); if (Math.hypot(b.x - a.x, b.z - a.z) < w * .97) continue;
      const [ax, ay] = screen(a.x, a.z), [bx, by] = screen(b.x, b.z), q = [Math.min(ax, bx) - 6, Math.min(ay, by) - 6, Math.max(ax, bx) + 6, Math.max(ay, by) + 6]; if (q[2] < 0 || q[0] > VW || q[3] < 0 || q[1] > VH || !free(q)) continue; boxes.push(q); names.push([r.name, mid.x, mid.z]);
      let an = Math.atan2(by - ay, bx - ax); if (Math.abs(an) > Math.PI / 2) an += Math.PI; c.save(); c.translate((ax + bx) / 2, (ay + by) / 2); c.rotate(an); c.textAlign = 'center'; tag(c, r.name, 0, 0, 11, 500, '#eaf3f6'); c.restore();
    }
    for (const q of cars) { const [x, y] = screen(q.pos.x, q.pos.z); c.save(); c.translate(x, y); c.scale(.72, .72); carIcon(c, 0, 0, Math.PI - q.heading, q.spec.icon); c.restore(); }
    if (nav.goal) pin(c, ...screen(nav.goal.x, nav.goal.z), 11);
    const [x, y] = screen(o.pos.x, o.pos.z); c.save(); c.translate(x, y); c.rotate(Math.PI - o.heading); arrow(c, 14, '#fff'); c.restore();
  }
  function toggleMap() {
    const on = $('big').classList.toggle('on'), o = (driving ? car : player).pos; releasePad(); fingers.clear(); ovoz.scene(on ? 'xarita' : 'oyin'); ovoz.ui(on ? 'xarita' : 'orqa', on ? .18 : .3);
    if (!on) { big.width = big.height = sheet.width = sheet.height = 1; canvas.focus(); if (!touch.on) lockMouse(); return; }      // yopiq xarita xotira egallamaydi
    document.exitPointerLock?.(); sayUntil = 0; fresh = false; Object.assign(view, { x: o.x, z: o.z, k: .8, fly: null }); sizeBig(); trip(); if (nav.goal) { frameRoute(true); if (view.fly) view.fly.t = .999; }
  }
  function locate() {
    const p = (driving ? car : player).pos; let best = 15, name = '';
    for (const r of named) for (let i = 0; i < r.pts.length - 1; i++) {
      const [a, b] = [r.pts[i], r.pts[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((p.x - a[0]) * dx + (p.z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
      const d = Math.hypot(p.x - a[0] - dx * t, p.z - a[1] - dz * t); if (d < best) { best = d; name = r.name; }
    }
    street.textContent = p.y < -.5 ? "Al-Xorazmiy ko'chasi (tunnel)" : p.y > 1 && OTP.at(p.x, p.z) ? `${OTP.name} (ko'prik)` : name;
    const l = CITY_CONFIG.landmarks.find(q => Math.hypot(q.x - p.x, q.z - p.z) < q.r);
    if (l && l.name !== lastPlace) { lastPlace = l.name; place.textContent = l.name; place.classList.add('on'); placeUntil = now + 4; }
    if (!l) lastPlace = '';
  }
  let rideText = '', life = -1; const button = $('ride'), jon = $('jon'), zarb = $('zarb');
  return {
    drawBase,
    get mapOpen() { return $('big').classList.contains('on'); },
    toggleMap, screen,
    title(text) { place.textContent = text; place.classList.add('on'); placeUntil = now + 2.6; },
    pain() { zarb.classList.remove('on'); void zarb.offsetWidth; zarb.classList.add('on'); },
    fallen(on) { $('yiqildi').classList.toggle('on', on); },
    get busy() { return now < sayUntil; },
    say(text, sec) { hint.textContent = text; hint.style.visibility = 'visible'; sayUntil = now + sec; },
    update(dt) {
      now += dt; clock -= dt;
      if (clock < 0) { clock = .3; locate(); if (!base.getContext('2d').getImageData(0, 0, 1, 1).data[3]) drawBase(); }   // videokarta to'xtaganda xarita o'chadi
      if (now > placeUntil) place.classList.remove('on');
      if (now > sayUntil) { const w = !touch.on && sirli.near(), { q, n } = !w && !driving && !touch.on && !player.act && !player.ko ? ride() : {}; hint.style.visibility = q || n || w ? 'visible' : 'hidden'; if (w) hint.textContent = `F — ${w.text[0].toLowerCase()}${w.text.slice(1)}`; else if (q) hint.textContent = `F — ${q.spec.name}ga o'tirish`; else if (n) hint.textContent = `F — haydovchini tushirib, ${n.spec.name}ni olish`; }
      if (Math.ceil(player.hp) !== life) { life = Math.ceil(player.hp); jon.firstElementChild.style.width = `${life}%`; jon.classList.toggle('kam', life < 35); jon.hidden = life >= 100; }
      if (touch.on) {                               // telefonda "F" o'rniga tugma
        const w = sirli.near(), { q, n } = !w && !driving && !player.act && !player.ko ? ride() : {}, text = w ? w.text : player.act ? '' : driving ? 'Tushish' : q ? `${q.spec.name}ga o'tirish` : n ? `${n.spec.name}ni olish` : '', key = text + driving + player.sit;
        if (key !== rideText) { rideText = key; button.textContent = text; button.hidden = !text; $('sit').textContent = player.sit ? 'Turish' : "O'tirish"; document.body.classList.toggle('drive', driving); }
      }
      speed.style.visibility = driving ? 'visible' : 'hidden';
      if (driving) { num.textContent = Math.round(car.kmh); bar.style.width = clamp(car.kmh / car.spec.gauge * 100, 0, 100) + '%'; }
      if (this.mapOpen) return drawBig(dt);
      if ((miniClock -= dt) <= 0) { miniClock = quality.hud < 60 ? 1 / quality.hud : 0; drawMini(); }
    },
  };
})();

