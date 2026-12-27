/* ════════════════════════════════════════════════════════════════════
   14b. Navigator — xaritada belgilangan joygacha yo'l topadi va olib boradi.
   Mashinada: polosalar grafi (bir tomonlama yo'l, burilish va svetofor hisobda),
   piyoda: yo'lak va ko'chalar grafi. Yo'ldan chiqilsa, marshrut qayta tuziladi
   ════════════════════════════════════════════════════════════════════ */
const metres = u => { const m = u / M; return m >= 995 ? (m / 1000).toFixed(1).replace('.', ',') + ' km' : (m >= 95 ? Math.round(m / 10) * 10 : Math.max(5, Math.round(m / 5) * 5)) + ' m'; };
const nav = (() => {
  const N = CITY_CONFIG.nav, COLOR = N.color, me = () => (driving ? car : player);
  let graph = null, goal = null, path = null, at = 0, lost = 0, wait = 0, mode = false, step = null, version = 0;
  const seat = {};

  /* ── Graf: yopiq (ichida to'siq bor) va shahar bilan bog'lanmagan yo'llar chiqarib tashlanadi ── */
  function prepare() {
    const { arcs, links, nodes } = traffic, E = N.edge, inside = l => l.pts.every(([x, z]) => within(x, z, E));
    /* Chiziq bo'ylab o'tib bo'lmaydigan joy bormi: hamma yon siljishda ham to'siqqa uriladi */
    const shut = (n, at, r, sides) => { for (let k = 0; k <= n; k++) { const [x, z, dx, dz] = at(k); if (within(x, z) && sides.every(o => pushOut(x + dz * o, z - dx * o, r, .1, .5).hit)) return true; } return false; };
    const along = (t, r, sides) => { const n = Math.ceil(t.len / .6), q = {}; return shut(n, k => { traffic.onTrack(t, t.len * k / n, q); return [q.x, q.z, q.dx, q.dz]; }, r, sides); };
    const open = arcs.filter(a => a.link.deep || a.link.high || !along(traffic.laneTrack(a, 0), .3, [0, .35]) || !along(traffic.track(a.link.pts), .33, [0])), free = open.filter(a => inside(a.link)), into = new Map(nodes.map(n => [n, []])), from = new Map(nodes.map(n => [n, []]));
    for (const a of free) { into.get(a.to).push(a.from); from.get(a.from).push(a.to); }
    const flood = (s, next) => { const S = new Set([s]), q = [s]; while (q.length) for (const n of next(q.pop())) if (!S.has(n)) { S.add(n); q.push(n); } return S; };
    const seed = free.filter(a => !a.link.cls && !a.link.deep).sort((a, b) => b.link.len - a.link.len)[0].from, out = flood(seed, n => from.get(n)), back = flood(seed, n => into.get(n)), core = n => out.has(n) && back.has(n);
    // Chegaradan chiqib ketadigan yo'l: u yerdan shaharga qaytish yoki unga borib to'xtash mumkin, lekin orqali o'tilmaydi
    open.forEach((a, i) => { a.id = i; a.through = inside(a.link) && core(a.from) && core(a.to); a.first = a.through || core(a.to); a.last = a.through || core(a.from); });
    nodes.forEach((n, i) => { n.id = i; }); const g = { drive: open, start: [...new Set(open.filter(a => a.first).map(a => a.link))], stop: [...new Set(open.filter(a => a.last).map(a => a.link))] };
    const pass = links.filter(l => {                // o'ng trotuar band bo'lsa chapi, u ham band bo'lsa yo'l cheti
      if (l.cls > 7 || l.deep || !inside(l)) return false; if (l.high) { l.foot = { 1: 1, [-1]: 1 }; return true; } l.foot = {};      // ko'prikda piyoda to'siq ortidagi yo'lakdan yuradi
      for (const d of [1, -1]) l.foot[d] = (side(l) ? [1, -1, .6, -.6] : [0]).find(k => !(k && traffic.bank(l) === d * Math.sign(k)) && !along(footLine(l, d, k), .1, [0, .3, -.3])); return l.foot[1] !== undefined && l.foot[-1] !== undefined;
    }), ends = new Map(nodes.map(n => [n, []])); for (const l of pass) { ends.get(l.a).push(l.b); ends.get(l.b).push(l.a); }
    const feet = flood(seed, n => ends.get(n)), water = MAP.water.map(w => { const r = w.slice(1).map(r => unpack(r)), xs = r[0].map(p => p[0]), zs = r[0].map(p => p[1]); return { r, b: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)] }; }); g.walk = pass.filter(l => feet.has(l.a)); g.size = nodes.length;
    g.wet = (x, z) => YOP.inside(x, z) || water.some(({ r: rings, b }) => x > b[0] && x < b[2] && z > b[1] && z < b[3] && rings.reduce((odd, r) => { for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) odd = !odd; return odd; }, false));
    return g;
  }
  /* Piyoda chizig'i: katta ko'chada o'ng trotuar, qolganida yo'l o'rtasi */
  const side = l => (l.high ? (OTP.wall + OTP.edge) / 2 - .12 : l.car && l.cls < 4 ? l.w / 2 + Math.max(l.sw, 1) * .5 : 0) * M;
  const footLine = (l, d, k = l.foot[d]) => { const o = side(l) * k; return traffic.shifted(l, d, o, o ? Math.min(l.len * .3, (d > 0 ? l.a : l.b).prad) : 0, o ? Math.min(l.len * .3, (d > 0 ? l.b : l.a).prad) : 0); };
  /* Eng yaqin yo'l: orada bino yoki suv bo'lmagani afzal. yaw berilsa, mashina qarab turgan yo'nalishdagisi yaxshiroq */
  function nearest(list, x, z, yaw, y, wide) {           // y berilsa, ko'prik usti va tagi ajratiladi: deck — oyoq ostidagi ko'prik balandligi yoki 0
    const over = y === undefined ? null : OTP.at(x, z), deck = y === undefined ? null : over && y > over.h - .9 * M ? Math.max(over.h, .01) : 0;
    const top = [], most = wide ? 60 : 7; let limit = 1e9;
    for (const l of list) {
      let best = limit, hit = null;
      for (let i = 1; i < l.pts.length; i++) {
        const [a, b] = [l.pts[i - 1], l.pts[i]], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), px = a[0] + dx * t, pz = a[1] + dz * t;
        let d = Math.max(0, Math.hypot(x - px, z - pz) - (l.car ? l.w / 2 * M : 0)); if (d > best) continue;
        if (yaw !== undefined) { const c = Math.cos(yaw - Math.atan2(dx, dz)); d += l.oneway ? (1 - c) * .9 : (1 - Math.abs(c)) * .9; }
        if (deck !== null && (l.high ? !deck && OTP.h(pz) > .35 : deck > .35)) d += 9;
        if (d < best) { best = d; hit = { l, x: px, z: pz, d }; }
      }
      if (hit) { top.push(hit); top.sort((a, b) => a.d - b.d); if (top.length > most) top.pop(); limit = Math.min(wide ? top[0].d + 80 : top[0].d * 1.6 + 6, top.length >= most ? top[most - 1].d : 1e9); }
    }
    const near = top.filter(h => !fenced(h.x, h.z, x, z));      // panjara ortidagi yo'l to'g'ri kelmaydi: kerak bo'lsa uzoqroqdan qidiriladi
    if (!near.length) { if (!wide) return nearest(list, x, z, yaw, y, true); top[0].wall = true; return top[0]; }
    for (const h of near) h.wall = h.d > .3 && walled(h.x, h.z, x, z); return near.find(h => !h.wall && (wide || h.d < top[0].d * 1.6 + 6)) ?? near[0];
  }
  function walled(x0, z0, x1, z1) { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .5), sea = !graph.wet(x0, z0); for (let i = 1; i < n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n); if (solidAt(x, .45, z) || sea && i % 3 === 0 && graph.wet(x, z)) return true; } return solidAt(x1, .45, z1); }
  const project = (t, x, z, from = 0, to = 1e9) => {      // izdagi eng yaqin nuqta: [masofa, s]
    let best = 1e9, s = from; const { p, c, n } = t;
    for (let i = 1; i < n; i++) { if (c[i] < from || c[i - 1] > to) continue; const a = i * 2 - 2, dx = p[a + 2] - p[a], dz = p[a + 3] - p[a + 1], k = clamp(((x - p[a]) * dx + (z - p[a + 1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(x - p[a] - dx * k, z - p[a + 1] - dz * k); if (d < best) { best = d; s = c[i - 1] + (c[i] - c[i - 1]) * k; } }
    return [best, s];
  };
  const heap = () => { const h = []; return { get size() { return h.length; },
    push(k, v) { let i = h.push([k, v]) - 1; while (i) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } },
    pop() { const r = h[0], e = h.pop(); if (h.length) { h[0] = e; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[i][0] <= h[c][0]) break; [h[c], h[i]] = [h[i], h[c]]; i = c; } } return r; } }; };
  const cut = (t, a, b) => { const o = traffic.onTrack(t, a, {}), e = traffic.onTrack(t, b, {}), r = [[o.x, o.z]]; for (let i = 0; i < t.n; i++) if (t.c[i] > a + .01 && t.c[i] < b - .01) r.push([t.p[i * 2], t.p[i * 2 + 1]]); r.push([e.x, e.z]); return r; };
  const whole = t => cut(t, 0, t.len);

  function byCar(x, z, yaw, G, y) {
    const { laneTrack, joint, track } = traffic, A = nearest(graph.start, x, z, yaw, y), B = G.arc ? { l: G.arc.link } : nearest(graph.stop, G.x, G.z, undefined, G.y), of = (l, k) => graph.drive.filter(a => a.link === l && a[k]), ends = new Map(of(B.l, 'last').filter(b => !G.arc || b === G.arc).map(b => [b, project(laneTrack(b, 0), G.x, G.z)[1]]));
    const cost = new Float64Array(graph.drive.length).fill(1e18), prev = new Array(graph.drive.length), h = heap(), w = a => N.cost[a.link.cls]; let best = 1e18, last = null, lastPrev = null;
    const finish = (b, c, p) => { if (c < best) { best = c; last = b; lastPrev = p; } }, start = new Map();
    for (const a of of(A.l, 'first')) {
      const t = laneTrack(a, 0), s = project(t, x, z)[1], q = traffic.onTrack(t, s, {}), against = yaw !== undefined && q.dx * Math.sin(yaw) + q.dz * Math.cos(yaw) < -.2 ? N.turnBack : 0; start.set(a, s);
      if (ends.has(a) && ends.get(a) >= s) finish(a, against + (ends.get(a) - s) * w(a), null);
      const c = against + (t.len - s) * w(a); if (c < cost[a.id]) { cost[a.id] = c; h.push(c, a); }
    }
    while (h.size) {
      const [c, a] = h.pop(); if (c > cost[a.id]) continue; if (c >= best) break;
      for (const b of a.to.out) {
        if (b.id === undefined || graph.drive[b.id] !== b) continue; const t = wrap(b.h0 - a.h1), k = a.to.cars > 2, turn = b.link === a.link ? N.turnBack : Math.abs(t) > 2.6 ? N.turnBack * .7 : !k ? 0 : t > .6 ? N.left : t < -.6 ? N.right : 1;
        const e = c + turn + (a.signal ? N.light : 0); if (ends.has(b)) finish(b, e + ends.get(b) * w(b), a); if (!b.through) continue;
        const f = e + b.link.len * w(b); if (f < cost[b.id]) { cost[b.id] = f; prev[b.id] = a; h.push(f, b); }
      }
    }
    if (!last) return null;
    const list = [last]; for (let a = lastPrev; a; a = prev[a.id]) { list.unshift(a); if (list.length > 4000) return null; }
    // Izlar va burilishlar bitta silliq chiziqqa ulanadi
    const pts = [], marks = [], add = r => { for (const p of r) if (!pts.length || Math.hypot(p[0] - pts.at(-1)[0], p[1] - pts.at(-1)[1]) > .03) pts.push(p); }, length = () => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; };
    let lane = 0, s0 = start.get(list[0]);
    const lanes = list.map((a, i) => { const b = list[i + 1], t = b ? wrap(b.h0 - a.h1) : -1; return lane = b && Math.abs(t) < .6 ? Math.min(lane, a.lanes - 1) : t > 0 ? a.lanes - 1 : 0; });
    list.forEach((a, i) => {
      const t = laneTrack(a, lanes[i]), e = i === list.length - 1 ? clamp(ends.get(a), .05, t.len) : t.len; add(cut(t, i ? 0 : Math.min(s0, e - .02), e));
      const b = list[i + 1]; if (!b) return; const j = joint(t, laneTrack(b, lanes[i + 1])), from = length(); if (j) add(whole(j));
      if (a.to.cars > 2 || b.link === a.link) marks.push({ a: from, b: length(), ring: a.ring || b.ring, name: b.link.name, deep: b.link.deep && !a.link.deep });
      else if (marks.length && !marks.at(-1).name) marks.at(-1).name = b.link.name;
    });
    const T = track(pts), H = s => { const q = traffic.onTrack(T, clamp(s, 0, T.len), {}); return Math.atan2(q.dx, q.dz); }, steps = [];
    for (let i = 0; i < marks.length;) {           // yaqin tugunlar bitta chorraha hisoblanadi
      const g = { ...marks[i++] }; while (i < marks.length && (marks[i].a - g.b < 5 || g.ring && marks[i].ring)) { g.b = marks[i].b; g.ring ||= marks[i].ring; g.deep ||= marks[i].deep; g.name = marks[i].name; i++; }
      let turn = 0, y = H(g.a - 2.5); for (let s = g.a - 2; s <= g.b + 2.5; s += .4) { const v = H(s); turn += wrap(v - y); y = v; }
      if (g.ring) turn = wrap(turn); const k = Math.abs(turn), side = turn > 0 ? 'chap' : "o'ng";
      const kind = g.deep ? 'tunnel' : k > 2.5 ? 'orqa' : k < .5 ? (g.ring ? 'togri' : '') : side, soft = k < .95;
      if (kind) steps.push({ s: g.a, end: g.b, turn, kind, name: g.name, text: kind === 'tunnel' ? 'Tunnelga tushing' : (g.ring ? 'Aylanmadan ' : '') + (kind === 'orqa' ? 'orqaga qayting' : kind === 'togri' ? "to'g'riga" : `${soft && !g.ring ? 'sal ' : ''}${side === 'chap' ? 'chapga' : "o'ngga"} buriling`) });
    }
    return { t: T, steps, leg: Math.hypot(G.x - pts.at(-1)[0], G.z - pts.at(-1)[1]), wall: !!B.wall };
  }

  function onFoot(x, z, G, y) {
    const { walk } = graph, A = nearest(walk, x, z, undefined, y), B = nearest(walk, G.x, G.z, undefined, G.y), { track } = traffic, ok = new Set(walk);
    // Ko'prikda odam (yoki belgi) qaysi yo'lakda bo'lsa, yo'l o'sha yo'lakdan boradi: orada ikkita to'siq bor
    const flank = [[x, z, y], [G.x, G.z, G.y]].reduce((r, [a, b, h]) => { const q = OTP.at(a, b); return r || (q && h > q.h - .9 * M && Math.abs(q.s) > .5 ? Math.sign(q.s) : 0); }, 0), line = (l, d) => footLine(l, d, l.high && flank ? -flank * d : undefined);
    const cost = new Float64Array(graph.size).fill(1e18), prev = [], h = heap(), to = (l, d) => (d > 0 ? l.b : l.a), w = l => (l.cls > 5 ? 1 : l.cls === 0 ? 1.12 : 1.04), dirs = [1, -1]; let best = 1e18, end = null;
    const first = dirs.map(d => { const t = line(A.l, d); return { d, t, s: project(t, x, z)[1] }; }), final = dirs.map(d => { const t = line(B.l, d); return { d, t, s: project(t, G.x, G.z)[1] }; });
    for (const f of first) { const n = to(A.l, f.d), c = (f.t.len - f.s) * w(A.l); if (c < cost[n.id]) { cost[n.id] = c; prev[n.id] = { l: A.l, d: f.d, first: f }; h.push(c, n); } if (A.l === B.l) { const e = final.find(e => e.d === f.d); if (e.s >= f.s && e.s - f.s < best) { best = e.s - f.s; end = { direct: [f, e] }; } } }
    while (h.size) {
      const [c, n] = h.pop(); if (c > cost[n.id]) continue; if (c >= best) break;
      for (const [l, d] of n.ends) if (ok.has(l)) { if (l === B.l) { const e = final.find(e => e.d === d), k = c + e.s; if (k < best) { best = k; end = { n, e }; } } const m = to(l, d), k = c + l.len * w(l); if (k < cost[m.id]) { cost[m.id] = k; prev[m.id] = { l, d, from: n }; h.push(k, m); } }
    }
    if (!end) return null;
    let parts = []; if (end.direct) parts = [cut(end.direct[0].t, end.direct[0].s, end.direct[1].s)];
    else { parts.unshift(cut(end.e.t, 0, end.e.s)); for (let n = end.n, i = 0; n && i < 4000; i++) { const p = prev[n.id]; parts.unshift(p.first ? cut(p.first.t, p.first.s, p.first.t.len) : whole(line(p.l, p.d))); n = p.from; } }
    const pts = []; for (const q of parts.flat()) if (!pts.length || Math.hypot(q[0] - pts.at(-1)[0], q[1] - pts.at(-1)[1]) > .03) pts.push(q); 
    for (let k = 0; k < 3; k++) for (let i = 1; i < pts.length - 1; i++) { const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]], u = Math.hypot(b[0] - a[0], b[1] - a[1]), v = Math.hypot(c[0] - b[0], c[1] - b[1]); if (Math.min(u, v) < 3 && ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) / (u * v || 1) < -.1 && !fenced(...a, ...c)) pts.splice(i--, 1); }
    if (pts.length < 2) pts.push([pts[0][0] + .05, pts[0][1]]);
    return { t: track(pts), steps: [], leg: Math.hypot(G.x - pts.at(-1)[0], G.z - pts.at(-1)[1]), wall: !!B.wall };
  }
  const plan = (byWheels, o, G) => { graph ??= prepare(); return byWheels ? byCar(o.pos.x, o.pos.z, driving ? o.heading : undefined, G, o.pos.y) : onFoot(o.pos.x, o.pos.z, G, o.floor ?? o.pos.y); };
  function route() { const o = me(); mode = driving; path = plan(driving, o, goal); at = lost = 0; step = null; wait = 1; version++; }

  /* ── Yerdagi strelkalar va manzil ustuni ── */
  const chev = new THREE.BufferGeometry(), MAX = 26; { const y = 0, v = [[-1, -1.25], [0, .15], [1, -1.25], [1, -.2], [0, 1.25], [-1, -.2]].map(([x, z]) => [x, y, z]).flat(); chev.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); chev.setIndex([0, 5, 1, 5, 4, 1, 1, 4, 2, 4, 3, 2]); }
  const paint = new THREE.MeshBasicMaterial({ color: COLOR, transparent: true, opacity: .9, depthWrite: false, side: THREE.DoubleSide }), arrows = new THREE.InstancedMesh(chev, paint, MAX); arrows.frustumCulled = false; arrows.count = 0; arrows.renderOrder = 2; arrows.visible = false;
  const pillar = new THREE.CylinderGeometry(1, 1, 1, 24, 1, true).translate(0, .5, 0), tint = new THREE.Color(COLOR), rgba = []; for (let i = 0; i < pillar.attributes.position.count; i++) rgba.push(tint.r, tint.g, tint.b, pillar.attributes.position.getY(i) > .5 ? 0 : .42); pillar.setAttribute('color', new THREE.Float32BufferAttribute(rgba, 4));
  const beam = new THREE.Mesh(pillar, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })), ring = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 36).rotateX(-Math.PI / 2), paint); beam.renderOrder = ring.renderOrder = 6; beam.visible = ring.visible = false; beam.frustumCulled = false;
  scene.add(arrows, beam, ring);
  const m4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), q0 = {}, q1 = {};
  function ground() {
    const o = me(), gap = driving ? 2.7 : 1.3, size = driving ? .66 : .30, near = driving ? 3.2 : 1.6, T = path?.t; let n = 0, y = o.floor ?? o.pos.y;
    if (T) for (let s = at + .8; s < at + near + gap; s += .8) { traffic.onTrack(T, Math.min(T.len, s), q0); y = groundAt(q0.x, q0.z, y); if (s + .8 >= Math.ceil((at + near) / gap) * gap) break; }      // ko'tarilishda strelkalar yo'l ustida qoladi
    if (T) for (let s = Math.ceil((at + near) / gap) * gap; s < T.len - .4 && n < MAX; s += gap) {
      traffic.onTrack(T, s, q0); traffic.onTrack(T, Math.min(T.len, s + .6), q1); y = groundAt(q0.x, q0.z, y); const y1 = groundAt(q1.x, q1.z, y), k = size * clamp((s - at - near + .6) / 1.5, .25, 1) * clamp((MAX - n) / 7, .2, 1);
      E.set(-Math.atan2(y1 - y, .6), Math.atan2(q0.dx, q0.dz), 0); arrows.setMatrixAt(n++, m4.compose(P3.set(q0.x, y + .045, q0.z), Q.setFromEuler(E), S3.set(k, k, k)));
    }
    arrows.count = n; arrows.visible = n > 0; arrows.instanceMatrix.needsUpdate = true;
  }
  function flag() { beam.visible = ring.visible = !!goal; if (!goal) return; const y = goal.y, r = Math.max(1.1, Math.min(goal.free, 6)); beam.position.set(goal.x, y, goal.z); beam.scale.set(r, 62, r); ring.position.set(goal.x, y + .05, goal.z); ring.scale.set(r * 1.25, 1, r * 1.25); }

  const box = document.getElementById('nav'), big = box.querySelector('b'), sub = box.querySelector('p'), left = box.querySelector('small'), icon = box.querySelector('path'); let shown = '';
  const ICON = { chap: 'M17 20v-7a4 4 0 0 0-4-4H5M10 4 5 9l5 5', "o'ng": 'M7 20v-7a4 4 0 0 1 4-4h8M14 4l5 5-5 5', orqa: 'M17 20V10a5 5 0 0 0-10 0v7M3 13l4 4 4-4', togri: 'M12 20V4M6 10l6-6 6 6', tunnel: 'M4 20v-7a8 8 0 0 1 16 0v7M12 10v9M9 16l3 3 3-3', manzil: 'M6 21V4h12l-3 4 3 4H6' };
  function banner(kind, head, text, rest, spin = 0) {
    const k = [kind, head, text, rest, Math.round(spin / 5)].join('|'); if (k === shown) return; shown = k;
    if (icon.getAttribute('d') !== ICON[kind]) icon.setAttribute('d', ICON[kind]); icon.parentNode.style.transform = spin ? `rotate(${Math.round(spin / 5) * 5}deg)` : ''; big.textContent = head; sub.textContent = text; left.textContent = rest;
  }
  function visible() { box.hidden = !goal; document.body.classList.toggle('nav', !!goal); if (!goal) shown = ''; }
  function clear() { goal = path = step = null; arrows.visible = false; version++; flag(); visible(); }

  return {
    color: COLOR, project, get goal() { return goal; }, get path() { return path; }, get at() { return at; }, get version() { return version; }, get step() { return step; }, get graph() { return graph ??= prepare(); }, ready() { graph ??= prepare(); }, plan, clear,
    /* Belgi: bino ichi bo'lsa, yetib borish radiusi bino chetigacha kattalashadi; suv ustida bo'lsa, eng yaqin yo'lga suriladi */
    set(x, z, name = '', reach = 0, more) {        // more: { arc — aynan shu polosada tugasin, hold — yetib kelganda o'zi o'chmasin }
      graph ??= prepare(); [x, z] = hold(x, z, N.edge);
      if (!name && graph.wet(x, z)) { const q = nearest(graph.walk, x, z); x = q.x; z = q.z; }
      const deck = OTP.at(x, z)?.walk ?? 0, y0 = deck + .1, y1 = deck + .6; let free = 0; if (pushOut(x, z, .15, y0, y1).hit) for (free = .5; free < 30; free += .5) { let ok = false; for (let i = 0; i < 16 && !ok; i++) ok = !pushOut(x + Math.cos(i / 8 * Math.PI) * free, z + Math.sin(i / 8 * Math.PI) * free, .15, y0, y1).hit; if (ok) break; }
      const road = nearest(graph.stop, x, z, undefined, deck); goal = { x, z, y: groundAt(x, z, 99), name: name || (road.l.name && Math.hypot(road.x - x, road.z - z) < 14 ? road.l.name : ''), title: name || road.l.name || 'Belgilangan joy', free, r: Math.max(deck > .35 ? 3.4 : 2.2, free + 1.4, Math.min(reach, 18) * .75), ...more };
      route(); flag(); visible(); return goal;
    },
    /* Ikki xil yurish uchun masofa va taxminiy vaqt */
    trip() {
      if (!goal) return null; const o = me(), c = plan(true, o, goal), w = plan(false, o, goal), len = p => p.t.len + p.leg, mins = (p, v) => Math.max(1, Math.round(len(p) / M / v / 60)); return { car: c && { len: c.t.len, min: mins(c, N.pace[0]) }, walk: w && { len: len(w), min: mins(w, N.pace[1]) } };
    },
    update(dt) {
      if (!goal) return; const o = me(), x = o.pos.x, z = o.pos.z, far = Math.hypot(goal.x - x, goal.z - z); wait -= dt;
      if (mode !== driving) route();
      if (path) {
        const off = N.off[driving ? 0 : 1], [d, s] = project(path.t, x, z, at - 3, at + 14), spot = p => (traffic.onTrack(path.t, p, seat), seat), behind = p => fenced(x, z, spot(p).x, spot(p).z), cut = behind(s); if (d < off && !cut) at = Math.max(at - 6, s);
        lost = d > off || cut && (behind(at) || Math.hypot(spot(at).x - x, spot(at).z - z) > 4) || driving && car.vf > 2 && s < at - .5 ? lost + dt : 0; const start = at < .5 && d > 3;      // yo'l boshiga yetguncha qayta tuzilmaydi
        if (lost > (start ? 4 : .9) && wait < 0) route();
      }
      const T = path?.t, rest = T ? T.len - at : far, leg = path?.leg ?? 0;
      const level = goal.y < 1 && o.pos.y < 1 || Math.abs(goal.y - o.pos.y) < 1.2;      // ko'prik tagidan o'tish yetib kelish emas
      if (!goal.hold && (level && far < goal.r + (driving ? 2.5 : 0) || !driving && path?.wall && rest < 1.6 && leg < 34 || driving && rest < 3.2 && leg < goal.r + 9 && car.kmh < 60)) { const n = goal.name; clear(); ovoz.ui('yetdi', .6); hud.say(n ? `Yetib keldingiz: ${n}` : 'Yetib keldingiz', 4.5); return; }
      if (goal.hold) beam.visible = Math.hypot(goal.x - camera.position.x, goal.z - camera.position.z) > beam.scale.x + 6;      // mijoz oldida to'xtaganda ustun ko'rinishni to'smaydi
      ground(); step = path?.steps.find(g => g.end > at + .2) ?? null; const total = metres(rest + leg);
      if (driving && step) banner(step.kind, metres(Math.max(0, step.s - at)), step.text[0].toUpperCase() + step.text.slice(1) + (step.name && step.kind !== 'orqa' ? `, ${step.name}` : ''), total);
      else if (driving && rest < 6 && leg >= goal.r + 9) banner('manzil', metres(far), "Yo'l shu yerda tugaydi, u yog'iga piyoda boring", total);
      else if (driving) banner('manzil', metres(rest), goal.title, total);
      else {                                       // piyoda: strelka kameraga nisbatan qayerga yurishni ko'rsatadi
        let tx = goal.x, tz = goal.z; if (T && rest > 2.5) { traffic.onTrack(T, Math.min(T.len, at + 4), q0); tx = q0.x; tz = q0.z; }
        const a = wrap(Math.atan2(tx - x, tz - z) - input.yaw); banner('togri', total, goal.title, 'piyoda', -a / DEG);
      }
    },
  };
})();


