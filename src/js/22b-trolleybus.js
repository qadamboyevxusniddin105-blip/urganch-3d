/* ════════════════════════════════════════════════════════════════════
   13e. T1 trolleybus yo'nalishi: aeroport — vokzal — Xiva
   Yo'lning o'zi ko'cha grafidan topiladi. Kontakt simlar ko'cha chiroqlari ustunlariga osilgan. Tunnelda va shimolda sim yo'q:
   u yerda, xuddi yangi mashinalardagidek, shtangalar tushib, trolleybus akkumulyatorda yuradi
   ════════════════════════════════════════════════════════════════════ */
const LAMPS = [];                                 // ko'cha chiroqlari o'rni: [x, z]
let t1 = null;
function buildTrolley() {
  const C = CITY_CONFIG.t1, { arcs, laneTrack, joint, track, onTrack } = traffic, R = TRL.rod, HW = TRL.wire * M, GAP = TRL.gap * M, low = quality.tex < 1, main = arcs.filter(a => a.link.cls === 0), nodes = [...new Set(main.flatMap(a => [a.from, a.to]))];
  const node = ([x, z]) => nodes.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a)), out = new Map(); for (const a of main) (out.get(a.from) ?? out.set(a.from, []).get(a.from)).push(a);
  function reach(from, to) {                       // eng qisqa yo'l, faqat katta ko'chalardan
    const best = new Map([[from, 0]]), via = new Map(), open = [from]; while (open.length) { open.sort((a, b) => best.get(b) - best.get(a)); const n = open.pop(); if (n === to) break; for (const a of out.get(n) ?? []) { const d = best.get(n) + a.link.len; if (d < (best.get(a.to) ?? 1e9)) { best.set(a.to, d); via.set(a.to, a); if (!open.includes(a.to)) open.push(a.to); } } }
    const L = []; for (let n = to; n !== from;) { const a = via.get(n); if (!a) throw new Error('T1 yo\'li topilmadi'); L.unshift(a); n = a.from; } return L;
  }
  /* Polosadan polosaga silliq o'tish: chapga burilishdan oldin va keyin */
  const slide = (arc, k0, k1) => { const a = laneTrack(arc, k0), b = laneTrack(arc, k1), n = Math.ceil(a.len / 1.2), p = {}, r = {}; return track(Array.from({ length: n + 1 }, (_, i) => { const u = i / n, w = smooth(.2, .8, u); onTrack(a, u * a.len, p); onTrack(b, u * b.len, r); return [lerp(p.x, r.x, w), lerp(p.z, r.z, w)]; })); };
  const lines = C.lines.map(({ sign, via, left }) => {
    const list = via.slice(1).flatMap((p, i) => reach(node(via[i]), node(p))), at = left ? list.findIndex(a => a.to === node(left)) : -9;
    const legs = list.map((arc, i) => { const last = arc.lanes - 1; return i === at ? { arc, lane: last, t: slide(arc, 0, last) } : i === at + 1 ? { arc, lane: last, t: laneTrack(arc, last) } : i === at + 2 ? { arc, lane: 0, t: slide(arc, last, 0) } : { arc, lane: 0, t: laneTrack(arc, 0) }; });
    legs.forEach((g, i) => { if (i) { g.turn = Math.abs(wrap(g.arc.h0 - list[i - 1].h1)); g.j = joint(legs[i - 1].t, g.t); } }); return { sign, legs };
  });

  /* ── Simlar: har polosa ustida juft sim ── */
  const wires = [], W = new Map(), G = 12, seen = new Set(), wired = (x, z) => z > C.wireFrom && x > C.wireTo, runs = [];
  for (const { legs } of lines) for (const g of legs) for (const t of [g.j, g.t]) {
    if (!t) continue; const id = [0, t.len].map(s => { const p = onTrack(t, s, {}); return Math.round(p.x * 4) + '_' + Math.round(p.z * 4); }).join('|'); if (seen.has(id)) continue; seen.add(id);
    const p = []; for (let i = 0; i < t.n; i++) { const x = t.p[i * 2], z = t.p[i * 2 + 1]; if (i) { const a = p.at(-1), L = Math.hypot(x - a[0], z - a[1]), n = Math.ceil(L / 6); for (let k = 1; k < n; k++) p.push([lerp(a[0], x, k / n), lerp(a[1], z, k / n)]); } p.push([x, z]); }
    let run = []; for (const q of p) { if (wired(...q)) run.push(q); else { if (run.length > 1) runs.push(run); run = []; } } if (run.length > 1) runs.push(run);
  }
  for (const p of runs) {
    const n = p.length, side = p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / L * GAP, -(b[0] - a[0]) / L * GAP]; });
    for (let i = 1; i < n; i++) {
      const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-3) continue; for (const s of [-1, 1]) wires.push(a[0] + side[i - 1][0] * s, HW, a[1] + side[i - 1][1] * s, b[0] + side[i][0] * s, HW, b[1] + side[i][1] * s);
      const e = { a, dx: (b[0] - a[0]) / L, dz: (b[1] - a[1]) / L, L }; for (let u = Math.floor((Math.min(a[0], b[0]) - 2) / G); u <= Math.floor((Math.max(a[0], b[0]) + 2) / G); u++) for (let v = Math.floor((Math.min(a[1], b[1]) - 2) / G); v <= Math.floor((Math.max(a[1], b[1]) + 2) / G); v++) { const k = u * 4099 + v; (W.get(k) ?? W.set(k, []).get(k)).push(e); }
    }
  }
  /* (x, z) ga eng yaqin sim nuqtasi: yo'nalishi (hx, hz) ga mos bo'lsin */
  function near(x, z, hx, hz, o) {
    let best = null, D = 2.1; for (const e of W.get(Math.floor(x / G) * 4099 + Math.floor(z / G)) ?? []) { if (e.dx * hx + e.dz * hz < .35) continue; const t = clamp((x - e.a[0]) * e.dx + (z - e.a[1]) * e.dz, 0, e.L), px = e.a[0] + e.dx * t, pz = e.a[1] + e.dz * t, d = Math.hypot(px - x, pz - z); if (d < D) { D = d; best = e; o.x = px; o.z = pz; o.d = d; } }
    if (best) { o.dx = best.dx; o.dz = best.dz; } return best;
  }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#33383b', transparent: true, opacity: .85 })); m.name = 'sim'; m.matrixAutoUpdate = false; scene.add(m); }
  // Kronshteynlar: chiroq ustunidan sim ustigacha
  PRIMS.kron = mergeGeo([{ geo: new THREE.BoxGeometry(1, .07, .07), m: mat4(.5, 0, 0), color: '#ffffff' }, { geo: new THREE.BoxGeometry(.72, .03, .03), m: mat4(.36, .26, 0, 1, 1, 1, 0, 0, -.62), color: '#ffffff' }]); PRIMS.izol = mergeGeo([{ geo: new THREE.BoxGeometry(.05, .30, .05), m: mat4(-TRL.gap, -.15, 0), color: '#3a2c26' }, { geo: new THREE.BoxGeometry(.05, .30, .05), m: mat4(TRL.gap, -.15, 0), color: '#3a2c26' }, { geo: new THREE.BoxGeometry(TRL.gap * 2 + .1, .04, .04), color: '#5a6166' }]).scale(M, M, M);
  let hung = 0; const o = {}; for (const [x, z] of LAMPS) {
    let q = null; for (const a of [0, 1, 2, 3, 4, 5]) if (near(x, z, Math.sin(a * Math.PI / 3), Math.cos(a * Math.PI / 3), o) && (!q || o.d < q.d)) q = { ...o }; if (!q || q.d < .45) continue;
    const h = Math.atan2(-(q.z - z), q.x - x), y = HW + .30 * M, len = q.d + (TRL.gap + .1) * M; putInstance('kron', mat4(x, y, z, len, M, M, 0, h), '#c9cfcd', { mat: 'lamp', shadow: false }); putInstance('izol', mat4(q.x, y, q.z, 1, 1, 1, 0, h), '#ffffff', { mat: 'lamp', shadow: false }); hung++;
  }

  /* ── Bekatlar ── */
  const stops = [];
  for (const [x, z, name] of C.stops) {
    let hit = null, D = 6; for (const { legs } of lines) for (const g of legs) { const t = g.t, p = {}; if (g.lane || t.len < 14) continue; for (let s = 8; s < t.len - 1; s += .5) { onTrack(t, s, p); const d = Math.hypot(p.x - x, p.z - z); if (d < D) { D = d; hit = { t, s, arc: g.arc }; } } } if (!hit) continue;
    const w = hit.arc.link; let spot = null; const lane = (w.oneway ? w.w / hit.arc.lanes : w.w / 2 / hit.arc.lanes) / 2, clear = (cx, cz, dx, dz) => { for (let u = -3; u <= 3; u += 1) for (const v of [-1, 0, 1]) { const px = cx + (dx * u - dz * v) * M, pz = cz + (dz * u + dx * v) * M; if (onAsphalt(px, pz, .25 * M) || pushOut(px, pz, .3 * M, 0, 2.4 * M).hit || YOP.inside(px, pz)) return false; } return true; };
    for (const ds of [0, 1.5, -1.5, 3, -3, 4.5, -4.5, 6, -6, 8, -8, 10, -10]) { for (const off of [4.4, 4.9, 5.5, 6.3, 7.2]) { const s = hit.s + ds, p = {}; if (s < 7 || s > hit.t.len - 1) continue; onTrack(hit.t, s - 2.2, p); const e = (lane + off) * M, cx = p.x - p.dz * e, cz = p.z + p.dx * e; if (clear(cx, cz, p.dx, p.dz)) { spot = { s, cx, cz, h: Math.atan2(p.dx, p.dz) }; break; } } if (spot) break; } if (!spot) continue;
    // Oynali ayvon: +Z — yo'l tomonda, +X — trolleybus yuradigan tomon
    const st = new Site(spot.cx, spot.cz, spot.h / DEG + 90), P = (k, ...a) => st.put(k, ...a), G1 = '#1f9b56', S1 = '#8d979c'; P('box', 0, 2.52, .05, 5.4, .12, 1.9, G1); P('box', 0, 2.46, .05, 5.2, .06, 1.8, '#f2f4f2'); for (const u of [-2.4, 0, 2.4]) P('box', u, 0, -.72, .09, 2.5, .09, S1); for (const u of [-2.4, 2.4]) P('box', u, 0, .62, .07, 2.5, .07, S1);
    P('box', 0, .35, -.72, 4.7, 1.85, .03, '#a9c4cc'); P('box', -2.42, .35, -.1, .03, 1.85, 1.1, '#a9c4cc'); P('box', -.6, .44, -.36, 3, .07, .42, '#b98b54'); for (const u of [-1.8, .6]) P('box', u, 0, -.36, .06, .44, .36, S1);
    P('box', -3.4, 0, .55, .08, 3.05, .08, S1); const board = f => plaque(st, .86, 1.06, -3.4 + f * .05, 2.5, .55, f * Math.PI / 2, (g, w, h) => { g.fillStyle = '#12834a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(w * .04, h * .60, w * .92, h * .36); g.textAlign = 'center'; g.font = `800 ${h * .48}px Rubik, sans-serif`; g.fillText('T1', w / 2, h * .33); g.fillStyle = '#12834a'; g.font = `700 ${h * .115}px Rubik, sans-serif`; g.fillText('Aeroport', w / 2, h * .675); g.fillText('Vokzal', w / 2, h * .785); g.fillText('Xiva', w / 2, h * .895); }, low ? 128 : 256); board(1); board(-1);
    plaque(st, 4.6, .40, 0, 2.60, 1.02, 0, (g, w, h) => { g.fillStyle = '#12834a'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `700 ${h * .66}px Rubik, sans-serif`; g.fillText(name, w / 2, h * .54, w * .94); }, low ? 384 : 640);
    { const [a, b] = st.world(0, -.72), [c, d] = st.world(-3.4, .55); addCollider(a, b, 4.9 * M, .3 * M, st.rot, -.1, 2.5 * M, 'thin'); addCollider(c, d, .2 * M, .2 * M, st.rot, -.1, 3 * M, 'thin'); }
    const halt = { name, x: spot.cx, z: spot.cz, s: spot.s }; stops.push(halt); for (const { legs } of lines) for (const g of legs) if (g.t === hit.t) g.halt = halt; CITY_CONFIG.traffic.crowds.push({ x: spot.cx, z: spot.cz, r: .9, weight: 46 });
  }

  /* ── Shtangalar: har trolleybusda ikkita, uchi sim ostida sirpanadi ── */
  const rods = new THREE.InstancedMesh(mergeGeo([{ geo: new THREE.CylinderGeometry(.028, .045, R.L, 6).rotateX(Math.PI / 2), m: mat4(0, 0, R.L / 2), color: '#3b4247' }, { geo: new THREE.CylinderGeometry(.075, .075, .9, 6).rotateX(Math.PI / 2), m: mat4(0, -.02, .35), color: '#6d767c' }, { geo: new THREE.BoxGeometry(.09, .10, .30), m: mat4(0, .03, R.L), color: '#8a5a34' }]), MATS.lamp, 24);
  rods.name = 'shtanga'; rods.count = 0; rods.frustumCulled = false; rods.matrixAutoUpdate = false; rods.instanceMatrix.setUsage(THREE.DynamicDrawUsage); rods.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(72).fill(1), 3); scene.add(rods);
  const reachXZ = Math.sqrt(R.L ** 2 - (TRL.wire - .05 - R.y) ** 2) * M, foot = {}, tip = {}, X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), mx = new THREE.Matrix4();
  /* v — trolleybus: joyi, sinusi, kosinusi. Holat v.owner.rod da: u — ko'tarilganlik, (a, b) — sim nuqtasi mashina o'qida */
  function place(o, x, y, z, s, c, dt) {
    const r = o.rod ??= { u: -1, a: 0, b: -reachXZ, on: false }, bx = x + s * R.z * M, bz = z + c * R.z * M; let on = !!near(bx, bz, s, c, foot) && y > -.4;
    if (on) { const w = Math.sqrt(Math.max(.2, reachXZ ** 2 - foot.d ** 2)); on = !!near(foot.x - foot.dx * w, foot.z - foot.dz * w, foot.dx, foot.dz, tip); }
    if (on) { const dx = tip.x - bx, dz = tip.z - bz, d = Math.hypot(dx, dz), a = dx * c - dz * s, b = dx * s + dz * c; on = d > reachXZ * .72 && d < reachXZ * 1.2 && b < -reachXZ * .5; if (on) { const k = r.u <= 0 ? 1 : 1 - Math.exp(-14 * dt); r.a += (a - r.a) * k; r.b += (b - r.b) * k; r.dx = tip.dx * c - tip.dz * s; r.dz = tip.dx * s + tip.dz * c; } }
    if (r.u < 0) r.u = on ? 1 : 0; if (o === car && driving) { r.told ??= on; if (r.told === on) r.new = 0; else if ((r.new = (r.new ?? 0) + dt) > .7) { r.told = on; r.new = 0; if (!hud.busy) hud.say(on ? 'Shtangalar simga ulandi' : "Sim tugadi: akkumulyatorda yuribsiz", 2.2); } }
    r.u = clamp(r.u + (on ? dt / 1.5 : -dt / 1.1), 0, 1); r.on = on; return r;
  }
  function draw(list, dt) {
    rods.count = 0; const A = rods.instanceMatrix; for (const [o, x, y, z, s, c, pitch, show] of list) {
      const r = place(o, x, y, z, s, c, dt), e = smooth(0, 1, r.u), sp = Math.sin(pitch), cp = Math.cos(pitch); if (!show) continue;
      for (const q of [-1, 1]) { if (rods.count > 23) break;
        const lx = q * R.x * M, ly = (R.y * cp + R.z * sp) * M, lz = (R.z * cp - R.y * sp) * M, ea = lerp(q * .30 * M, r.a + q * (r.dz ?? 1) * GAP, e), eb = lerp((R.z - R.L) * cp * M, r.b - q * (r.dx ?? 0) * GAP, e), ey = lerp(ly + (R.L * -sp + .02) * M, HW - .04 * M - y, e);      // mashina o'qida: tayanch va uch
        const dx = ea - lx, dy = ey - ly, dz = eb - lz, L = Math.hypot(dx, dy, dz) / M / R.L; Z.set(dx * c + dz * s, dy, dz * c - dx * s).normalize(); X.crossVectors(up, Z).normalize(); Y.crossVectors(Z, X); mx.makeBasis(X.multiplyScalar(M), Y.multiplyScalar(M), Z.multiplyScalar(M * L)); mx.setPosition(x + lx * c + lz * s, y + ly, z + lz * c - lx * s); mx.toArray(A.array, rods.count++ * 16);
      }
    }
    rods.visible = rods.count > 0; if (rods.count) { A.clearUpdateRanges(); A.addUpdateRange(0, rods.count * 16); A.needsUpdate = true; }
  }
  const paths = lines.map(({ legs }) => legs.flatMap(g => [g.j, g.t].flatMap(t => (t ? Array.from({ length: t.n }, (_, i) => [t.p[i * 2], t.p[i * 2 + 1]]) : []))));
  return { lines, paths, stops, near, draw, wires: runs, hung, rods };
}
