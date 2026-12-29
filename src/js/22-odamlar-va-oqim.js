let traffic = null;
function buildTraffic() {
  const T = CITY_CONFIG.traffic, R = Math.random, any = a => a[(R() * a.length) | 0];

  /* ── Graf ── */
  const nodes = [], links = [], arcs = [];
  {
    const key = p => Math.round(p[0] * 10) * 20011 + Math.round(p[1] * 10), use = new Map(), roads = LANES.filter(r => !r.type.rail && r.pts.length > 1).map(r => ({ r, pts: r.pts.map(p => [p[0], p[1]]) }));
    for (const pts of [[[94.2, -221], [99.9, -36]], [[104.2, -36], [98.9, -221]]]) roads.push({ r: { cls: 0, type: {}, w: 8, oneway: true, deep: true, name: "Al-Xorazmiy ko'chasi" }, pts });      // tunnel ichidagi yo'llar
    const count = p => use.get(key(p)) ?? 0;
    for (const q of roads) for (const p of q.pts) use.set(key(p), count(p) + 1);
    // Boshqa yo'lning o'rtasiga tekkan, lekin umumiy nuqtasi yo'q uchlar: o'sha yo'lga nuqta qo'shiladi
    const grid = new Map(), G = 20, cells = (a, b, fn) => { for (let i = Math.floor((Math.min(a[0], b[0]) - 1) / G); i <= Math.floor((Math.max(a[0], b[0]) + 1) / G); i++) for (let j = Math.floor((Math.min(a[1], b[1]) - 1) / G); j <= Math.floor((Math.max(a[1], b[1]) + 1) / G); j++) fn(i * 999 + j); };
    roads.forEach((q, qi) => { for (let i = 1; i < q.pts.length; i++) cells(q.pts[i - 1], q.pts[i], k => (grid.get(k) ?? grid.set(k, []).get(k)).push([qi, i])); });
    const add = [];
    roads.forEach((q, qi) => { for (const e of [0, q.pts.length - 1]) {
      const p = q.pts[e]; if (count(p) > 1) continue;
      let best = .5, hit = null;
      for (const [o, i] of grid.get(Math.floor(p[0] / G) * 999 + Math.floor(p[1] / G)) ?? []) {
        if (o === qi) continue; const a = roads[o].pts[i - 1], b = roads[o].pts[i], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t);
        if (d < best) { best = d; hit = [o, i, t, t < .02 ? a : t > .98 ? b : [a[0] + dx * t, a[1] + dz * t]]; }
      }
      if (hit) { q.pts[e] = [hit[3][0], hit[3][1]]; use.set(key(hit[3]), count(hit[3]) + 1); if (hit[2] >= .02 && hit[2] <= .98) { use.set(key(hit[3]), 2); add.push(hit); } }
    } });
    add.sort((a, b) => a[0] - b[0] || b[1] - a[1] || b[2] - a[2]).forEach(([o, i, , p]) => roads[o].pts.splice(i, 0, [p[0], p[1]]));
    const at = new Map(), node = p => { const k = key(p); let n = at.get(k); if (!n) { at.set(k, n = { x: p[0], z: p[1], ends: [], out: [], cars: 0, rad: .25, prad: .1, cluster: -1 }); nodes.push(n); } return n; };
    for (const { r, pts } of roads) for (let i = 0, j = 1; j < pts.length; j++) {
      if (j < pts.length - 1 && count(pts[j]) < 2) continue;
      const p = pts.slice(i, j + 1); i = j; let len = 0; for (let k = 1; k < p.length; k++) len += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]);
      if (len < .05) continue;
      const l = { a: node(p[0]), b: node(p.at(-1)), pts: p, cls: r.cls, w: r.w, sw: r.type.sw ?? 0, oneway: r.oneway, len, car: r.cls < 6, deep: r.deep, high: r.high, lanes: r.lanes, verge: r.verge, name: r.name ?? '', tracks: {} };
      links.push(l); l.a.ends.push([l, 1]); l.b.ends.push([l, -1]); if (l.car) { l.a.cars++; l.b.cars++; }
    }
    for (const n of nodes) for (const [l] of n.ends) if (l.car) { if (n.cars > 2) n.rad = Math.max(n.rad, l.w / 2 * M + .45); if (n.ends.length > 2) n.prad = Math.max(n.prad, (l.w / 2 + l.sw * .5) * M); }
    const head = (p, q) => Math.atan2(q[0] - p[0], q[1] - p[1]);
    for (const l of links) if (l.car) for (const dir of l.oneway ? [1] : [1, -1]) {
      const p = l.pts, n = p.length, lanes = l.oneway ? (l.w > 9 ? 3 : l.w > 7 ? 2 : 1) : l.lanes ?? (l.cls === 0 && l.w > 11 ? 2 : 1);
      const a = { link: l, dir, from: dir > 0 ? l.a : l.b, to: dir > 0 ? l.b : l.a, lanes, h0: dir > 0 ? head(p[0], p[1]) : head(p[n - 1], p[n - 2]), h1: dir > 0 ? head(p[n - 2], p[n - 1]) : head(p[1], p[0]), v: T.speed[l.cls], tracks: [], signal: null, ring: false, x: (p[0][0] + p[n - 1][0]) / 2, z: (p[0][1] + p[n - 1][1]) / 2 };
      a.ring = l.oneway && CITY_CONFIG.roundabouts.some(q => l.pts.every(p => Math.abs(Math.hypot(p[0] - q.x, p[1] - q.z) - q.r) < 3));
      arcs.push(a); a.from.out.push(a);
    }
  }

  /* ── Izlar: siljitilgan polilinya, uzunligi bo'yicha o'lchanadi ── */
  function track(pts) {
    const n = pts.length, p = new Float32Array(n * 2), c = new Float32Array(n);
    for (let i = 0; i < n; i++) { p[i * 2] = pts[i][0]; p[i * 2 + 1] = pts[i][1]; if (i) c[i] = c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); }
    return { p, c, n, len: c[n - 1] };
  }
  function shifted(l, dir, off, cut0, cut1) {      // off: harakat yo'nalishidan o'ngga, birlikda
    const src = dir > 0 ? l.pts : [...l.pts].reverse(), n = src.length, out = [];
    for (let i = 0; i < n; i++) {
      const a = src[Math.max(0, i - 1)], b = src[i], c = src[Math.min(n - 1, i + 1)], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1;
      let nx = -(i ? u[1] / lu : 0) - (i < n - 1 ? v[1] / lv : 0), nz = (i ? u[0] / lu : 0) + (i < n - 1 ? v[0] / lv : 0); const k = Math.hypot(nx, nz) || 1, m = i && i < n - 1 ? Math.min(1.6, 2 / k) : 1;
      nx /= k; nz /= k; out.push([b[0] + nx * off * m, b[1] + nz * off * m]);
    }
    const t = track(out), k = Math.min(1, t.len * .7 / (cut0 + cut1 || 1)), s0 = cut0 * k, s1 = t.len - cut1 * k, q = {}, res = [];
    onTrack(t, s0, q); res.push([q.x, q.z]); for (let i = 1; i < n - 1; i++) if (t.c[i] > s0 + .02 && t.c[i] < s1 - .02) res.push(out[i]);
    onTrack(t, s1, q); res.push([q.x, q.z]); return track(res);
  }
  function onTrack(t, s, o) {
    const { p, c } = t; let i = 1; while (i < t.n - 1 && c[i] < s) i++;
    const a = i * 2 - 2, L = c[i] - c[i - 1] || 1, dx = (p[a + 2] - p[a]) / L, dz = (p[a + 3] - p[a + 1]) / L, k = s - c[i - 1];
    o.dx = dx; o.dz = dz; o.x = p[a] + dx * k; o.z = p[a + 1] + dz * k; return o;
  }
  function onPath(n, s, o) { const g = n.segs; let i = 0; while (i < g.length - 1 && s > g[i].t.len) s -= g[i++].t.len; o.seg = i; return onTrack(g[i].t, s, o); }
  const laneTrack = (a, k) => a.tracks[k] ??= shifted(a.link, a.dir, (a.link.oneway ? a.link.w / 2 - (k + .5) * a.link.w / a.lanes : a.link.w / 2 - (k + .5) * a.link.w / 2 / a.lanes) * M, a.from.rad, a.to.rad);
  function joint(t0, t1) {                         // ikki iz orasidagi silliq burilish
    const a = onTrack(t0, t0.len, {}), b = onTrack(t1, 0, {}), d = Math.hypot(b.x - a.x, b.z - a.z); if (d < .04) return null;
    const back = a.dx * b.dx + a.dz * b.dz < -.7, h = back ? d * .5 + 1.6 : d * .4, pts = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8, u = 1 - t, A = u * u * u, B = 3 * u * u * t, C = 3 * u * t * t, D = t * t * t; pts.push([A * a.x + B * (a.x + a.dx * h) + C * (b.x - b.dx * h) + D * b.x, A * a.z + B * (a.z + a.dz * h) + C * (b.z - b.dz * h) + D * b.z]); }
    return track(pts);
  }

  /* ── Svetoforlar: yaqin tugunlar bitta chorrahaga birlashadi, ikki yo'nalish navbat bilan yuradi ── */
  const clusters = [], poles = [];
  /* Г ustun joyi: o'ng trotuarda, zebraning chorraha tomonida; band bo'lsa to'xtash chizig'i yonida */
  function gantry(arm, s) {
    const half = arm.r.w / 2, feet = ROADS.filter(r => r.cls === 9 || r.cls === 7).flatMap(r => r.pts.slice(1).map((b, i) => [r.pts[i], b, r.cls === 9 ? 1.7 * M : 1.2 * M])).filter(([a, b]) => Math.min(Math.hypot(a[0] - arm.end[0], a[1] - arm.end[1]), Math.hypot(b[0] - arm.end[0], b[1] - arm.end[1])) < 40);
    const clear = (x, z, gap) => !onAsphalt(x, z, gap * M) && !pushOut(x, z, .4 * M, 0, 2 * M).hit && feet.every(([a, b, w]) => { const ux = b[0] - a[0], uz = b[1] - a[1], t = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz), 0, 1); return Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t) > w + .35 * M; });
    const list = []; for (const d of [arm.in0 - .4, arm.in0 - .8, arm.in0 - 1.3, arm.in0 - 1.8, arm.s, arm.s + .5, arm.s + 1]) for (const o of [1.3, 1.8, 2.4, 3.1, 4]) if (d > .4) list.push([d, half + o, .45]);
    for (let d = arm.in0 + .4; d > .8; d -= .2) for (const o of [1, 1.3, 1.6, 1.9]) list.push([d, half + o, .22]);      // o'ngga buriladigan yo'l bilan orada tor orolcha
    for (const [d, o, gap] of list) { const q = arm.at(d), x = q.x - q.dz * o * M, z = q.z + q.dx * o * M; if (!clear(x, z, gap)) continue; poles.push({ x, z, h: Math.atan2(q.dx, q.dz) + Math.PI, s, arm: arm.r.oneway ? o + half / 2 : arm.r.w >= 11 ? o - .5 : o - half * .3 }); addCollider(x, z, .4 * M, .4 * M, 0, -.1, 6.4 * M, 'thin'); return true; }
    return false;
  }
  {
    const own = n => SIGNALS.find(J => n.cars > 2 && Math.hypot(n.x - J.x, n.z - J.z) < J.r), big = n => own(n) || !SIGNALS.some(J => Math.hypot(n.x - J.x, n.z - J.z) < J.r + 9) && n.ends.filter(([l]) => l.cls <= 2).length >= 3 && within(n.x, n.z, 5) && !CITY_CONFIG.roundabouts.some(q => Math.hypot(n.x - q.x, n.z - q.z) < q.r + 9);
    for (const n of nodes) {
      if (n.cluster >= 0 || !big(n)) continue;
      const c = { id: clusters.length, nodes: [], phase: 0, state: -1, J: own(n), green: own(n)?.green ?? [9, 9] }, stack = c.J ? nodes.filter(m => own(m) === c.J) : [n]; for (const m of stack) m.cluster = c.id; clusters.push(c);
      while (stack.length) { const m = stack.pop(); c.nodes.push(m); for (const [l, d] of m.ends) { const o = d > 0 ? l.b : l.a; if (l.car && l.len < 9 && o.cluster < 0 && o.cars > 2) { o.cluster = c.id; stack.push(o); } } }
    }
    for (const c of clusters) {
      const inc = arcs.filter(a => a.to.cluster === c.id && a.from.cluster !== c.id && a.link.cls <= 4 && a.link.len > 3); if (!inc.length) continue;
      const main = inc.reduce((a, b) => (b.link.cls - a.link.cls || a.lanes - b.lanes) < 0 ? b : a).h1, ph = inc.map(a => Math.abs(Math.sin(a.h1 - main)) < .707 ? 0 : 1); if (new Set(ph).size < 2) continue;
      const turn = c.green.length > 2 && inc.map((a, i) => i).sort((a, b) => ph[a] - ph[b]);      // avval katta ko'chaning ikki tomoni
      inc.forEach((a, i) => { a.signal = { c, ph: turn ? turn.indexOf(i) : ph[i], minor: ph[i] > 0, h: a.h1 };
        const arm = c.J?.arms.find(q => Math.hypot(q.end[0] - a.to.x, q.end[1] - a.to.z) < .3 && Math.cos(Math.atan2(q.at(.1).dx, q.at(.1).dz) - a.h1) > .9);
        if (arm) { a.signal.back = Math.min(arm.s - a.to.rad, a.link.len * .7); if (gantry(arm, a.signal)) return; }
        if (a.link.cls > 2 && !arm) return;
        const q = onTrack(laneTrack(a, 0), laneTrack(a, 0).len, {}), half = (a.link.oneway ? a.link.w / a.lanes : a.link.w / 2 / a.lanes) / 2;
        const offs = [half + .9, half + 2.2, -(half + .9 + (a.link.oneway ? a.link.w - a.link.w / a.lanes : a.link.w - half * 2))];      // o'ng chet, band bo'lsa chap chet; yop qirg'og'iga tushsa chorraha tomonga suriladi
        let bank = false; for (const [d, off] of [0, .8, 1.6, 2.4, 3.2, 4, -1, -2].flatMap(d => offs.map(o => [d, o]))) {
          const x = q.x + q.dx * d - q.dz * off * M, z = q.z + q.dz * d + q.dx * off * M; if (d && !bank) break; if (onAsphalt(x, z, .25 * M)) continue; if (YOP.near(x, z, .5 * M)) { bank = true; continue; }
          poles.push({ x, z, h: Math.atan2(q.dx, q.dz) + Math.PI, s: a.signal }); addCollider(x, z, .3 * M, .3 * M, 0, -.1, 3.4 * M, 'thin'); break;
        } });
    }
  }
  // tick: [chiroq, almashishigacha necha soniya]; 2 yashil, 1 sariq, 0 qizil
  const GAP = 3.4, YEL = 1.4, tick = (g, now) => { const l = g.c.green, G = l[g.ph]; let all = 0, from = 0; for (let i = 0; i < l.length; i++) { if (i === g.ph) from = all; all += l[i] + GAP; } const k = ((now + g.c.id * 5.3 - from) % all + all) % all; return k < G ? [2, G - k] : k < G + YEL ? [1, G + YEL - k] : [0, all - k]; }, light = (g, now) => tick(g, now)[0];

  /* ── Ko'rinish ── */
  const small = T.models.filter(k => !k.bus), mirror = busMirror(), paint = carMaterial(small, mirror), kinds = T.models.map(k => { const make = k.trolley ? trolleyCar : k.bus ? busCar : (o, lite) => carModel(o, small.indexOf(o), lite); return { ...k, ...make(k), lite: make(k, true).geo, ax0: k.ax[0], ax1: k.ax[1] }; }), MAX = Object.values(CITY_CONFIG.quality).reduce((a, q) => [Math.max(a[0], q.npc[0]), Math.max(a[1], q.npc[1])], [0, 0]);
  for (const k of kinds) k.spec = driveSpec(k);
  const yellow = taxiMaterial(); for (const k of kinds) if (CITY_CONFIG.taksi.models.includes(k.name)) k.livery = taxiLivery(k);
  const crowd = crowdMaterial(), looks = folkModels.looks, big = busMaterials(T.busSigns, kinds.find(k => k.bus), mirror), T1 = CITY_CONFIG.t1, tram = kinds.find(k => k.trolley); tram.paint = busSkin(trolleyPaint(T1.lines.map(l => l.sign), tram.axles), mirror);
  function instanced(geo, mat, max, { color = true, b = false, walk = false, pose = false } = {}) {
    const m = new THREE.InstancedMesh(geo, mat, max); m.count = 0; m.frustumCulled = false; m.receiveShadow = !mat.transparent; m.matrixAutoUpdate = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (color) { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    if (b) geo.setAttribute('iB', m.iB = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3).setUsage(THREE.DynamicDrawUsage));
    if (walk) geo.setAttribute('iWalk', m.iWalk = new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2).setUsage(THREE.DynamicDrawUsage));
    if (pose) for (const [k, s] of [['iArm', 4], ['iLeg', 4], ['iBack', 2]]) geo.setAttribute(k, m[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s).setUsage(THREE.DynamicDrawUsage));
    scene.add(m); return m;
  }
  const flush = m => { for (const a of [m.instanceMatrix, m.instanceColor, m.iB, m.iWalk, m.iArm, m.iLeg, m.iBack]) if (a) { a.clearUpdateRanges(); a.addUpdateRange(0, m.count * a.itemSize); a.needsUpdate = m.count > 0; } m.visible = m.count > 0; };
  function put(m, x, y, z, s, c, sc, pitch = 0, sx = sc) {
    const i = m.count, e = m.instanceMatrix.array, o = i * 16, ca = Math.cos(pitch), sa = -Math.sin(pitch); if (o >= e.length) return -1;
    e[o] = c * sx; e[o + 1] = 0; e[o + 2] = -s * sx; e[o + 4] = s * sa * sc; e[o + 5] = ca * sc; e[o + 6] = c * sa * sc; e[o + 8] = s * ca * sc; e[o + 9] = -sa * sc; e[o + 10] = c * ca * sc; e[o + 12] = x; e[o + 13] = y; e[o + 14] = z; e[o + 15] = 1;
    m.count++; return i;
  }
  const rgb = (a, i, c) => { a.array[i * 3] = c[0]; a.array[i * 3 + 1] = c[1]; a.array[i * 3 + 2] = c[2]; }, lin = h => new THREE.Color(h).toArray(), pal = l => l.map(lin);
  for (const k of kinds) { const mat = k.bus ? crowd : paint; k.mesh = instanced(k.geo, mat, MAX[0], { b: true }); k.far = instanced(k.lite, mat, MAX[0], { b: true }); if (k.top) k.hd = instanced(k.top, mat, 12, { b: true }); if (k.bus) k.body = instanced(k.skin, k.paint ?? big.skin, MAX[0], { color: false, b: true }); k.pane = instanced(k.glass, big.glass, MAX[0], { color: false }); k.pane.renderOrder = 5; k.colors = pal(k.colors); if (k.livery) k.cab2 = instanced(k.livery.all, yellow, MAX[0], { color: false }); }
  const seated = looks.map(l => { const mat = folkMaterial(l, 'seat'); return [[l.near(), 24], [l.far(), MAX[0]]].map(([g, n]) => instanced(g, mat, n, { b: true, walk: true })); }), folk = looks.map(l => { const mat = folkMaterial(l); return [l.near(), l.far()].map(g => instanced(g, mat, MAX[1], { b: true, walk: true })); }), folkNear = quality.tex < .6 ? 5.5 : quality.tex < 1 ? 7.5 : 10;
  const shade = (() => { const s = softShadow(1, 1, .6); return instanced(s.geometry, s.material, MAX[0] + MAX[1], { color: false }); })();
  const TAIL = [[.32, .012, .01], [1.9, .07, .04]], WHITE = lin('#f4f5f3');
  /* Kim qanaqa ko'rinishda va qaysi rangda: turi (0 erkak, 1 ayol, 2 bobo) va yoshiga qarab */
  const WEAR = looks.map(l => { const c = T.looks[l.name]; return { kind: l.kind, share: c.share, kid: !!c.kid, top: pal(c.top), low: pal(c.low) }; });
  function dress(p) {
    const list = WEAR.map((w, i) => [w, i]).filter(([w]) => w.kind === p.kind && (!p.kid || w.kid)); let r = R() * list.reduce((a, [w]) => a + w.share, 0);
    const [w, i] = list.find(([w]) => (r -= w.share) <= 0) ?? list[0]; p.form = i; p.top = any(w.top); p.low = any(w.low); return p;
  }
  // Svetofor ustunlari va chiroqlari
  const post = instanced(tagged([{ geo: new THREE.CylinderGeometry(.05, .07, 3.4, 6), m: mat4(0, 1.7, 0), color: '#4b5358' }, boxAt(.30, .92, .2, 0, 3.0, .06, '#15181b')]), crowd, Math.max(1, poles.length), { b: true });
  const bulbs = [], digits = [], lamp = instanced(new THREE.CircleGeometry(.105, 10), new THREE.MeshBasicMaterial({ toneMapped: false }), Math.max(1, poles.reduce((n, p) => n + (p.arm ? 9 : 3), 0)));
  const led = instanced(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped: false }), Math.max(1, poles.filter(p => p.arm).length * 14));
  let gantryMat; const steel = '#8298a4', dark = '#17191c', white = '#d9dee0', low = quality.tex < 1, Q = 1.22, V = low ? 6 : 10;                       // Q — chiroq va sanagich kattaligi, V — soyabon qirralari
  // Avtoturargohda turgan mashinalar: NPC modelining qimirlamaydigan nusxalari, har modelga ikki chizish
  for (const { at, cars: list } of T.parked) { const l = at.x ? at : CITY_CONFIG.landmarks.find(q => q.id === at), st = new Site(l.x, l.z, l.rot);
    for (const k of kinds) { const own = list.filter(q => q[3] === k.name); if (!own.length) continue; const bare = geo => { const g = new THREE.BufferGeometry(); for (const n in geo.attributes) if (n !== 'iB') g.setAttribute(n, geo.attributes[n]); g.setIndex(geo.index); return g; };
      const g = bare(low ? k.lite : k.geo), body = new THREE.InstancedMesh(g, paint, own.length), pane = new THREE.InstancedMesh(bare(k.glass), big.glass, own.length), tint = new THREE.Color(); g.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(own.length * 3), 3));      // turgan mashina: chiroqlari o'chiq
      own.forEach(([x, z, turn, , c], i) => { const [a, b] = st.world(x, z), rot = st.rot + turn * DEG, m = mat4(a, 0, b, M, M, M, 0, rot); body.setMatrixAt(i, m); pane.setMatrixAt(i, m); body.setColorAt(i, tint.fromArray(k.colors[c % k.colors.length])); addCollider(a, b, k.W * M, k.L * M, rot, -.1, k.H * M, 'thin'); });
      body.castShadow = body.receiveShadow = true; pane.renderOrder = 5; const [a, b] = st.world(own[0][0], own[0][1]); for (const mesh of [body, pane]) { mesh.computeBoundingSphere(); mesh.matrixAutoUpdate = false; scene.add(mesh); cullables.push({ mesh, x: a, z: b, far: low ? 120 : 190 }); } } }
  function gantryModel(p, frames) {              // Г ustun: qirrali ustun va qo'l, ikki chiroq orasida sanagich, kameralar, ustunda yon chiroq va yo'l belgisi
    const A = p.arm, base = mat4(p.x, 0, p.z, M, M, M, 0, p.h), rise = .035, y = x => 5.95 - x * rise, v3 = new THREE.Vector3();
    const add = (geo, color, m, more) => frames.push({ geo, color, m: base.clone().multiply(m), ...more }), box = (w, h, d, x, y, z, color, L, rx = 0, ry = 0) => add(new THREE.BoxGeometry(w, h, d), color, L ? L.clone().multiply(mat4(x, y, z, 1, 1, 1, rx, ry, 0)) : mat4(x, y, z, 1, 1, 1, rx, ry, 0));
    const tube = (r0, r1, h, n, x, y, z, color, rx = 0, rz = 0) => add(new THREE.CylinderGeometry(r0, r1, h, n), color, mat4(x, y, z, 1, 1, 1, rx, 0, rz), { flat: true });
    tube(.135, .205, 6.75, 8, 0, 3.375, 0, steel); tube(.15, .15, .05, 8, 0, 6.77, 0, '#6b7d87'); box(.62, .07, .62, 0, .115, 0, '#6b7d87'); box(.8, .16, .8, 0, 0, 0, '#a3a29c');
    tube(.07, .145, A, 8, -A / 2, y(-A / 2), 0, steel, 0, Math.PI / 2 - rise); box(.07, .5, .42, -.17, y(-.17), 0, '#71858f'); tube(.075, .075, .05, 8, -A, y(-A), 0, '#6b7d87', 0, Math.PI / 2);
    const head = (x, h, z, turn, sig) => {       // uch xonali chiroq: orqasida ko'k tutqich, chuqur soyabonlar
      const L = mat4(x, h, z, 1, 1, 1, 0, turn, 0), a = p.h + turn; box(.46 * Q, 1.3 * Q, .2, 0, 0, .2, dark, L); box(.07, 1.42 * Q, .06, .25 * Q, 0, .06, '#4f8296', L); for (const q of [-1, 1]) box(.3 * Q, .05, .06, .12 * Q, q * .62 * Q, .08, '#4f8296', L);
      for (let j = 0; j < 3; j++) {
        const v = (.42 - j * .42) * Q; add(new THREE.CylinderGeometry(.17 * Q, .2 * Q, .36, V, 1, true, Math.PI / 2 + .25, Math.PI - .5), dark, L.clone().multiply(mat4(0, v, .47, 1, 1, 1, -Math.PI / 2 + .14, 0, 0)));
        v3.set(0, v, .306).applyMatrix4(L).applyMatrix4(base); put(lamp, v3.x, v3.y, v3.z, Math.sin(a), Math.cos(a), M * 1.5 * Q); bulbs.push([sig, j]);
      }
    };
    const camera = (x, h, z, turn) => { const L = mat4(x, h, z, 1, 1, 1, .16, turn, 0); box(.15, .15, .4, 0, 0, .12, white, L); box(.19, .025, .52, 0, .09, .16, '#c3cacd', L); box(.11, .11, .02, 0, 0, .33, '#1a1c1f', L); box(.05, .2, .05, 0, .16, -.02, '#6b7d87', L); };
    const D = clamp((A - 1.4) / 2, 1.2, 2.1), x0 = -A + .3, x1 = x0 + D, x2 = x1 + D, h = y(x1) - .02;
    head(x0, y(x0) - .05, 0, 0, p.s); head(x2, y(x2) - .05, 0, 0, p.s);
    const side = p.s.c.green.length > 2 && poles.map(q => q.s).filter(s => s.c === p.s.c).reduce((a, b) => Math.cos(b.h - p.s.h + Math.PI / 2) > Math.cos(a.h - p.s.h + Math.PI / 2) ? b : a);
    head(-.16, 4.9, 0, -Math.PI / 2, side || { c: p.s.c, ph: 1 - p.s.ph });       // yon chiroq kesuvchi ko'chaga va zebradagi piyodaga qaragan
    box(1.04 * Q, .98 * Q, .16, x1, h, .2, dark); box(1.14 * Q, .05, .46, x1, h + .51 * Q, .38, dark, null, .14); for (const q of [-1, 1]) box(.04, .92 * Q, .34, x1 + q * .54 * Q, h + .04, .36, dark);
    const cells = [], S = Math.sin(p.h), C = Math.cos(p.h); for (const q of [-1, 1]) for (const [u, v, w, t] of [[0, .33, .24, .075], [.15, .165, .075, .26], [.15, -.165, .075, .26], [0, -.33, .24, .075], [-.15, -.165, .075, .26], [-.15, .165, .075, .26], [0, 0, .24, .075]]) {
      v3.set(x1 + (q * .235 + u) * Q, h + v * Q, .29).applyMatrix4(base); cells.push(put(led, v3.x, v3.y, v3.z, S, C, t * Q * M, 0, w * Q * M));
    }
    digits.push({ s: p.s, x: p.x, z: p.z, cells, last: '' });
    camera((x0 + x1) / 2 - .05, y(x0) - .34, .1, 0); camera(-.42, y(0) - .42, .2, -.35); tube(.09, .06, .13, 8, .02, 5.02 - .95, .3, white); box(.05, .05, .3, .02, 4.16, .16, '#6b7d87');
    // Belgi: katta ko'chada «asosiy yo'l», kesuvchisida «yo'l bering»
    const sign = (r, n, turn, z, color) => add(new THREE.CircleGeometry(r, n), color, mat4(0, 2.75, z, 1, 1, 1, 0, 0, turn)); if (p.s.minor) { sign(.46, 3, -Math.PI / 2, .2, '#8b9094'); sign(.46, 3, -Math.PI / 2, .215, '#c8202a'); sign(.29, 3, -Math.PI / 2, .23, '#f4f4f0'); } else { sign(.42, 4, 0, .2, '#8b9094'); sign(.42, 4, 0, .215, '#f4f4f0'); sign(.31, 4, 0, .23, '#f3b516'); }
  }
  for (const c of clusters) {                    // har chorraha bitta mesh: uzoqda butunlay chizilmaydi
    const own = poles.filter(p => p.arm && p.s.c === c), frames = []; if (!own.length) continue; for (const p of own) gantryModel(p, frames);
    const m = new THREE.Mesh(mergeGeo(frames), gantryMat ??= new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.name = 'svetofor'; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.geometry.computeBoundingSphere(); scene.add(m); const b = m.geometry.boundingSphere.center; cullables.push({ mesh: m, x: b.x, z: b.z, far: low ? 230 : 340 });
  }
  led.instanceMatrix.needsUpdate = true;
  for (const p of poles) if (!p.arm) { const s = Math.sin(p.h), c = Math.cos(p.h); rgb(post.instanceColor, put(post, p.x, 0, p.z, s, c, M), [1, 1, 1]); for (let i = 0; i < 3; i++) put(lamp, p.x + s * .17 * M, (3.28 - i * .28) * M, p.z + c * .17 * M, s, c, M); for (let i = 0; i < 3; i++) bulbs.push([p.s, i]); }
  post.frustumCulled = lamp.frustumCulled = false; for (const a of [post.instanceMatrix, post.instanceColor, lamp.instanceMatrix]) a.needsUpdate = true;
  const LAMP = [lin('#ff2a1c'), lin('#ffb310'), lin('#27e06a')], OFF = [lin('#3a0f0c'), lin('#3a2a08'), lin('#0a3318')], DIM = lin('#2b2c30'), SEG = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];

  /* ── Holat ── */
  const npc = [], peds = [], near = { arcs: [], aw: [], links: [], lw: [] }, C = { x: 0, z: 0, fx: 0, fz: 1 }, q = {}, q2 = {}, eye = { on: false };
  let now = 0, scan = 0, scale = 1, enabled = true, lastState = '', ents = [];
  const own = [], me = { x: 0, z: 0, y: 0, s: 0, c: 1, hw: .3 * M, hl: .3 * M, v: 0, own: true };           // o'yinchining mashinalari va o'zi
  const want = () => [Math.round(quality.npc[0] * scale), Math.round(quality.npc[1] * scale)], dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  function seen(x, z, r = 1.2) {                  // ekranda ko'rinadimi
    const dx = x - camera.position.x, dz = z - camera.position.z, f = dx * eye.fx + dz * eye.fz, l = dx * eye.fz - dz * eye.fx;
    return !eye.on || f > -r && Math.abs(l) < f * eye.tan + r * 2.2;
  }
  const choose = (list, w) => { let r = R() * (w.at(-1) ?? 0), a = 0, b = w.length - 1; while (a < b) { const m = (a + b) >> 1; w[m] < r ? a = m + 1 : b = m; } return list[a]; };
  function survey() {                             // atrofdagi ko'chalar, og'irligi bilan
    near.arcs.length = near.aw.length = near.links.length = near.lw.length = 0; let s = 0;
    const RC = quality.npc[2], RP = quality.npc[3];
    for (const a of arcs) if (Math.hypot(a.x - C.x, a.z - C.z) < RC + a.link.len / 2 && a.link.len > 2.5) { s += a.link.len * a.lanes * T.carWeight[a.link.cls]; near.arcs.push(a); near.aw.push(s); }
    s = 0; for (const l of links) { const x = (l.a.x + l.b.x) / 2, z = (l.a.z + l.b.z) / 2; if (l.cls < 8 && l.feet.length && Math.hypot(x - C.x, z - C.z) < RP + l.len / 2 && l.len > 1.5) { s += l.len * T.walkWeight[l.cls] * (l.high ? .22 : 1) * (l.car ? l.feet.length / 2 : 1); near.links.push(l); near.lw.push(s); } }
    for (const c of T.crowds) if (dist(c, C) < RP + c.r) { s += c.weight; near.links.push(c); near.lw.push(s); }
  }

  /* ── Mashinalar ── */
  function nextArc(a, lane, h) {                  // h — chorrahaga kirgandagi yo'nalish: ichkaridagi ketma-ket ikki chapga burilish ham orqaga qayrilish
    const list = a.to.out, w = []; let s = 0;
    for (const b of list) {
      const t = wrap(b.h0 - a.h1), n = a.lanes; let k = b.link === a.link ? 0 : T.turnWeight[b.link.cls];
      if (Math.abs(t) < .5) k *= 1.7; else if (Math.abs(t) > 2.15) k *= lane < n - 1 ? .004 : .06;      // orqaga faqat chap polosadan, kamdan-kam qayriladi
      if (h !== undefined && Math.abs(wrap(b.h0 - h)) > 2.2) k *= .02;
      if (n > 1 && (t > .6 && lane === 0 || t < -.6 && lane === n - 1)) k *= .08;
      if (b.to.out.length < 2 && b.to.cars < 2) k *= .03;
      if (!within(b.to.x, b.to.z, 6)) k *= .02;
      s += k; w.push(s);
    }
    const b = s > 0 ? choose(list, w) : list.find(b => b.link === a.link); if (!b) return null;
    const t = wrap(b.h0 - a.h1); return { b, t, lane: t > .6 ? b.lanes - 1 : t < -.6 ? 0 : a.lanes === 1 ? (R() * b.lanes) | 0 : Math.min(lane, b.lanes - 1) };
  }
  function extend(n) {                            // yo'l oldinga yetarlicha uzun bo'lsin
    let g = n.segs.at(-1), total = 0; for (const s of n.segs) total += s.t.len;
    while (total - n.at < 17 && n.segs.length < 14) {
      if (g.leg !== undefined) { const i = g.leg + 1, L = t1.lines[n.sign].legs[i]; if (!L) return; if (L.j) { n.segs.push({ t: L.j, turn: L.turn, arc: L.arc }); total += L.j.len; } n.segs.push(g = legOf(n.sign, i)); total += g.t.len; continue; }      // trolleybus o'z yo'nalishidan chiqmaydi
      const c = g.arc.to.cluster; if (c >= 0 && g.arc.from.cluster !== c) n.enter = g.arc.h1;
      const nx = nextArc(g.arc, g.lane, c >= 0 && g.arc.from.cluster === c ? n.enter : undefined); if (!nx) return;
      const t = laneTrack(nx.b, nx.lane), j = joint(g.t, t); if (j) { n.segs.push({ t: j, turn: Math.abs(nx.t), arc: nx.b }); total += j.len; }
      g = { t, arc: nx.b, lane: nx.lane, turn: 0 }; n.segs.push(g); total += t.len;
    }
  }
  const legOf = (line, leg) => { const L = t1.lines[line].legs[leg]; return { t: L.t, arc: L.arc, lane: L.lane, turn: 0, leg, halt: L.halt }; };
  function dressCar(n, k) {
    let r = R() * T.models.reduce((a, k) => a + k.weight, 0); k ??= kinds.find(k => (r -= k.weight) <= 0) ?? kinds[0];
    Object.assign(n, { k, hw: k.hw, hl: k.hl, color: any(k.colors), mood: .82 + R() * .34, sign: (R() * T.busSigns.length) | 0, spec: k.spec, taxi: !!k.livery && R() < CITY_CONFIG.taksi.share }); if (n.taxi) n.color = WHITE;
    n.crew = k.seats.filter((s, i) => !i || R() < (k.bus ? .75 : .34)).map((s, i) => { const r = R(), kind = i || k.bus && s[3] !== 1 ? r < .48 ? 1 : r < .60 ? 2 : 0 : r < .14 && !k.bus ? 1 : r < .22 ? 2 : 0; return dress({ s, kind, sc: M * (kind === 1 ? .95 : 1) }); });
  }
  /* T1: yo'nalish yaqindan o'tsa, ikkala tomonga ham trolleybus chiqadi */
  let due = 0; const trams = () => npc.filter(o => o.live && o.k === tram);
  function placeTram(n, open) {
    const L = trams(); if (!t1 || L.length >= T1.many[quality.npc[0] > 110 ? 1 : 0] || now < due) return false; const f = [0, 1].map(k => L.filter(o => o.sign === k).length), line = f[0] === f[1] ? (R() * 2) | 0 : f[0] < f[1] ? 0 : 1, legs = t1.lines[line].legs, pool = []; due = now + (open ? 0 : 1.5);
    legs.forEach((g, i) => { if (g.t.len > 6 && !g.arc.link.deep && Math.hypot(g.arc.x - C.x, g.arc.z - C.z) < quality.npc[2] + g.t.len / 2) pool.push(i); }); if (!pool.length) return false;
    return placeCar(n, open, () => { const i = any(pool), s = R() * legs[i].t.len; onTrack(legs[i].t, s, q); return L.some(o => Math.hypot(o.x - q.x, o.z - q.z) < T1.gap) ? null : { line, seg: legOf(line, i), s }; });
  }
  function placeCar(n, open, tour) {
    if (!near.arcs.length) return false;
    for (let i = 0; i < 12; i++) {
      const own1 = tour?.(); if (tour && !own1) continue;
      const a = own1 ? own1.seg.arc : choose(near.arcs, near.aw), lane = own1 ? own1.seg.lane : (R() * a.lanes) | 0, t = own1 ? own1.seg.t : laneTrack(a, lane), s = own1 ? own1.s : R() * t.len; onTrack(t, s, q);
      const d = Math.hypot(q.x - C.x, q.z - C.z); if (d > quality.npc[2] || !within(q.x, q.z, own1 ? -90 : 6) || !open && d < quality.npc[2] * .72 && seen(q.x, q.z, 3)) continue;
      dressCar(n, own1 && tram); if (n.k.bus && a.link.cls > 2) continue; if (own1) n.sign = own1.line;
      let ok = Math.hypot(q.x - me.x, q.z - me.z) > (open ? 4.5 : 9); for (const o of npc) if (o !== n && o.live && Math.hypot(o.pos.x - q.x, o.pos.z - q.z) < o.hl + n.hl + (open ? .7 : 2.4)) { ok = false; break; }
      for (const o of own) if (Math.hypot(o.x - q.x, o.z - q.z) < 4.2) ok = false;
      if (!ok) continue;
      Object.assign(n, { live: true, rod: null, dwell: 0, served: null, segs: [own1?.seg ?? { t, arc: a, lane, turn: 0 }], at: s, v: a.v * .6 * R(), enter: undefined, gap: 1e9, vl: 0, vmax: a.v, tick: R() * .1, wait: 0, still: 0, blk: null, skip: null, skipT: 0, lat: 0, latT: 0, latS: 0, kx: 0, kz: 0, kvx: 0, kvz: 0, hurt: 0, shake: 0, pitch: 0, brake: 0 });
      n.pos.set(q.x, groundAt(q.x, q.z, a.link.deep ? -9 : a.link.high ? 99 : 0), q.z); extend(n); move(n, 0); return true;
    }
    return false;
  }
  const turning = n => { for (let i = 0; i < 3 && i < n.segs.length; i++) if (n.segs[i].turn > .6) return true; return false; };
  const boss = (o, n) => {                        // o mashina n'dan ustunmi: halqa, to'g'riga yurgan, katta yo'l, keyin o'ng qo'l qoidasi
    if (o.own) return true; const a = o.segs[0].arc, b = n.segs[0].arc, to = turning(o), tn = turning(n);
    if (a.ring !== b.ring) return a.ring; if (a.link.cls !== b.link.cls) return a.link.cls < b.link.cls; if (to !== tn) return tn;
    return (o.x - n.x) * -n.c + (o.z - n.z) * n.s > 0;
  };
  const around = [], toLane = (n, arc, lane) => { let d = -n.at; for (let i = 0; i < 5 && i < n.segs.length; i++) { const g = n.segs[i]; if (g.arc === arc && g.lane === lane) return d; d += g.t.len; } return 1e9; };
  /* Chorrahadan keyin mashinaga joy bormi: to'xtab qolgan mashina ustiga kirib, yo'lni to'smaslik uchun */
  function exitBusy(n, i) {
    const c = n.segs[i].arc.to.cluster; let k = i + 1, last = null;
    for (; k < n.segs.length; k++) { const g = n.segs[k]; if (g.lane === undefined) continue; last = g; if (c < 0 || g.arc.to.cluster !== c) break; }
    if (!last) return false; onTrack(last.t, Math.min(last.t.len, n.hl), q2);
    for (const e of around) if (e.v < 1.2 && !e.ped && e.s * q2.dx + e.c * q2.dz > .5) {
      const dx = e.x - q2.x, dz = e.z - q2.z, f = dx * q2.dx + dz * q2.dz; if (f > -e.hl && f < n.hl + e.hl + .25 && Math.abs(dx * q2.dz - dz * q2.dx) < e.hw + n.hw) return true;
    }
    return false;
  }
  function sense(n) {
    extend(n);
    const seg = n.segs, v = n.v, reach = n.hl + (4 + v * 1.5 + v * v / 9) * M, pushy = n.push > now; around.length = 0; n.gap = 1e9; n.vl = 0; n.blk = null; n.red = n.cross = false;
    for (const e of ents) if (e !== n && Math.abs(e.x - n.x) < reach + 5 && Math.abs(e.z - n.z) < reach + 5 && Math.abs(e.y - n.y) < 1 && !(e === n.skip && now < n.skipT)) around.push(e);
    n.vmax = Math.min(seg[0].arc.v * n.mood, n.k.trolley ? 11.5 : 99);
    let d = -n.at, vg = 1e9, vv = 0;
    for (let i = 0; i < seg.length && d < reach; i++) {
      const g = seg[i], end = d + g.t.len;
      if (g.halt && n.served !== g.halt) {         // bekat: oldi belgilangan joyga yetganda to'xtaydi
        const stop = (d + g.halt.s - n.hl) / M; if (stop < -1.5) n.served = g.halt; else { n.gap = Math.min(n.gap, Math.max(.05, stop + 1.5)); if (stop < 1.4 && v < .6) { n.served = g.halt; n.dwell = now + lerp(...T1.wait, R()); } }
      }
      // Burilish oldidan sekinlash
      if (g.turn > .25) n.vmax = Math.min(n.vmax, Math.sqrt(lerp(8.5, 3.8, clamp((g.turn - .25) / 1.2, 0, 1)) ** 2 + 4.2 * Math.max(0, d) / M));
      if (i + 1 < seg.length && (g.lane !== undefined || !i) && seg[0].arc.to.cars + seg[1].arc.from.cars > 2) {
        // Bir polosaga qo'shilayotganlar: yaqinrog'i oldin o'tadi
        const jn = g.lane !== undefined && seg[i + 1].lane === undefined, o = seg[jn ? i + 2 : i + 1], dn = end + (jn ? seg[i + 1].t.len : 0);
        if (o && dn < (7 + v * 1.4) * M) for (const e of around) if (e.segs && !e.red && (e.v > .5 || e.still < .6)) {
          const de = toLane(e, o.arc, o.lane); if (de > 1e8 || de < -e.hl * 2 || de > dn || de === dn && e.id > n.id) continue;
          const gp = Math.max(.6, (dn - de - e.hl - n.hl) / M); if (gp < vg) { vg = gp; vv = gp > .6 ? e.v : e.v * .7; }
        }
      }
      if (i + 1 < seg.length && g.lane !== undefined && g.arc.to.cars > 2) {
        const sg = g.arc.signal, line = end - (sg?.back ?? 0), past = line <= n.hl - .12, edge = past ? end : line;      // chiziqdan o'tgan mashina chorrahani bo'shatadi
        if (edge > n.hl - .12) {                   // svetofor va chorrahadan chiqish joyi
          const stop = (edge - n.hl) / M, L = sg && !past ? light(sg, now) : 2;
          if (L === 0 || L === 1 && stop > v * v / 7) n.red = true;
          if (n.red || stop < 6 && !g.arc.ring && !pushy && exitBusy(n, i)) { n.gap = Math.max(.05, stop); break; }
        }
      }
      d = end;
    }
    // Oldindagi yo'lak bo'ylab nuqta-nuqta tekshirish
    const w = n.hw + .1 * M, far = Math.min(reach, n.hl + n.gap * M); let al = 1;
    for (let s = n.hl + .12; s < far && around.length; s += .42) {
      onPath(n, n.at + s, q); const lat = n.latT || n.lat, x = q.x + q.dz * lat, z = q.z - q.dx * lat;
      for (const e of around) {
        const dx = x - e.x, dz = z - e.z, a = Math.abs(dx * e.c - dz * e.s); if (a > e.hw + w) continue;
        const b = dx * e.s + dz * e.c, k = q.dx * e.s + q.dz * e.c, cross = k < .8 && k > -.82; let front = e.hl + (cross ? w : .1);
        if (cross && e.v > 1 && !e.ped && boss(e, n)) front += e.v * M * 1.1;
        if (b > front || b < -e.hl - (cross ? w : .1)) continue;
        n.gap = Math.max(.05, (s - n.hl) / M - .2); n.vl = Math.max(0, e.v * k); n.blk = e; n.cross = k < .8; al = k; s = 1e9; break;
      }
    }
    if (vg < n.gap && !n.red) { n.gap = vg; n.vl = vv; }
    // Tiqin: ko'rinmasa boshqa joyga ko'chadi, ko'rinsa biri yo'l beradi
    const b = n.blk;
    if (!n.red && v < .4 && (b && n.cross || n.gap < 1e8 && !b)) n.wait += .12; else if (v > 1) n.wait = 0;
    if (b && al < -.7 && !b.own && !b.ped && !n.latT) { n.latT = -.55 * M; n.latS = 7; }                  // tor ko'chada ikkalasi o'ngga suriladi
    if (b && n.cross && !b.own && !b.ped && n.wait > (b.blk === n ? 4 + n.id % 3 : 9 + n.id % 5)) { n.skip = b; n.skipT = now + 3; n.wait = 0; }
    else if (!b && n.wait > 9) { n.push = now + 2.5; n.wait = 0; }
    // Joyida turgan to'siqni (o'yinchi, uning mashinasi, urilgan mashina) aylanib o'tish
    if (b && !n.latT && v < .6 && b.v < .3 && (b.own || b.hurt > 0 || b.latT > 0)) {
      if ((n.jam = (n.jam ?? 0) + .12) > 1.1) for (const sg of [1, -1]) {
        const L = sg * (b.hw + n.hw + .5 * M), need = n.hl * 2 + b.hl * 2 + 2 * M + n.gap * M; let ok = true;
        for (let s = n.hl; s < need && ok; s += .6) {
          onPath(n, n.at + s, q); const x = q.x + q.dz * L, z = q.z - q.dx * L; if (!onAsphalt(x, z, .6 * M) || pushOut(x, z, n.hw, n.y + .3 * M, n.y + 1.4 * M).hit) ok = false;
          for (const e of around) if (e !== b) { const r = Math.hypot(e.x - x, e.z - z); if (r < e.hw + n.hw + .1 && !(e.v > 1.5 && e.s * q.dx + e.c * q.dz > .5) || r < 4 && e.v > 2 && e.s * q.dx + e.c * q.dz < -.3) ok = false; }
        }
        if (ok) { n.latT = L; n.latS = need + .6; n.jam = 0; break; }
      }
    } else n.jam = 0;
  }
  function move(n, dt) {
    const k = n.k, a = 2.1 * n.mood, step = n.v * M * dt; n.at += step;
    if (n.latT) { n.latS -= step; if (n.latS <= 0) n.latT = 0; }
    n.lat += clamp(n.latT - n.lat, -step * .55, step * .55);
    while (n.segs.length > 1 && n.at - k.ax > n.segs[0].t.len) { n.at -= n.segs[0].t.len; n.segs.shift(); }
    onPath(n, n.at + k.ax, q); onPath(n, Math.max(0, n.at - k.ax), q2);
    let hx = q.x - q2.x, hz = q.z - q2.z; const l = Math.hypot(hx, hz) || 1; hx /= l; hz /= l;
    if (n.at < k.ax) { hx = q2.dx; hz = q2.dz; }
    // Zarbadan keyingi siljish: avval sirpanadi, keyin yurganda o'z iziga qaytadi
    if (n.kvx || n.kvz) { n.kx += n.kvx * M * dt; n.kz += n.kvz * M * dt; const e = Math.exp(-3.2 * dt); n.kvx *= e; n.kvz *= e; if (Math.hypot(n.kvx, n.kvz) < .05) n.kvx = n.kvz = 0; }
    const kk = Math.hypot(n.kx, n.kz); if (kk > 0 && n.hurt <= 0) { const e = Math.max(0, 1 - step * .5 / kk); n.kx *= e; n.kz *= e; }
    const x = (q.x + q2.x) / 2 + hz * n.lat + n.kx, z = (q.z + q2.z) / 2 - hx * n.lat + n.kz;
    let y = 0; n.pitch = 0;
    if (Math.abs(x - 99) < 12 && z > -225 && z < -30 || OTP.at(x, z)) { const f = groundAt(x + hx * k.ax, z + hz * k.ax, n.pos.y), g = groundAt(x - hx * k.ax, z - hz * k.ax, n.pos.y); y = (f + g) / 2; n.pitch = Math.atan2(f - g, k.ax * 2); }
    n.pos.set(x, y, z); n.x = x; n.y = y; n.z = z; n.s = hx; n.c = hz; n.heading = Math.atan2(hx, hz); n.vel.x = hx * n.v + n.kvx; n.vel.z = hz * n.v + n.kvz;
    n.a = a;
  }
  function drive(n, dt) {
    if (n.dwell > now) { n.v = Math.max(0, n.v - 3 * dt); n.brake = 1; n.still = n.wait = 0; n.red = true; return move(n, dt); }      // bekatda turibdi
    if (n.held > now) { n.v = Math.max(0, n.v - 9.5 * dt); n.brake = 1; n.still = n.hurt = 0; return move(n, dt); }      // o'yinchi eshikka kelyapti
    if ((n.tick -= dt) <= 0) { n.tick = .12; sense(n); }
    n.hurt = Math.max(0, n.hurt - dt);
    const v = n.v, v0 = Math.max(.5, n.vmax), gap = Math.max(.1, n.gap), ss = 1.7 + Math.max(0, v * .95 + v * (v - n.vl) / (2 * Math.sqrt(n.a * 3)));
    let acc = n.hurt > 0 ? -7 : n.a * (1 - (v / v0) ** 4 - (n.gap < 1e8 ? (ss / gap) ** 2 : 0)); acc = clamp(acc, -8, n.a);
    n.v = Math.max(0, v + acc * dt); if (n.gap < 1.2 && n.v < .5 && n.vl < .3) n.v = 0;
    n.gap = Math.max(.05, n.gap - (n.v - n.vl) * dt); n.brake = acc < -1.1 || n.v < .15 ? 1 : 0;
    n.still = n.v < .2 ? n.still + dt : 0; move(n, dt);
  }

  /* ── Piyodalar ── */
  const band = l => l.high ? [(OTP.wall + OTP.edge) / 2 - .12, .3] : l.cls > 5 ? [0, Math.min(l.w / 2 - .35, 1.1)] : l.sw >= 2 ? [l.w / 2 + (1.2 + l.sw - .3) / 2, (l.sw - 1.5) / 2] : l.sw ? [l.w / 2 + l.sw * .55 + .1, l.sw * .4] : [l.w / 2 + .25, .15];
  /* Yo'lning qaysi yonida yop panjarasi bor (1 — o'ngda, -1 — chapda, 0 — yo'q): u yoqda trotuar yo'q, piyoda narigi yonidan yuradi */
  const bank = l => l.bank ??= !l.car || l.deep ? 0 : [1, -1].find(s => { const t = shifted(l, 1, s * (l.w / 2 + .9) * M, 0, 0), o = {}; for (let k = 0, n = Math.ceil(t.len / .5); k <= n; k++) { onTrack(t, t.len * k / n, o); if (YOP.inside(o.x, o.z) || YOP.inside(o.x - o.dz * s * 2.2 * M, o.z + o.dx * s * 2.2 * M)) return true; } return false; }) ?? 0;
  const foot = footGraph({ links, nodes, arcs, clusters, track, shifted, onTrack, band, bank, tick });
  {                                               // xaritada zebrasi yo'q svetoforli chorrahalar: zebra chiziladi, mashinalar undan oldin to'xtaydi
    const paint = new FlatLayer(1); for (const h of foot.hubs) if (!h.drawn) for (const g of h.gaps ?? []) if (g?.gates) {
      const a = onTrack(g.t[0], 0, {}), L = g.t[0].len, w = .55; for (let s = .1; s < L - .1; s += 1.05 * M) { const e = .5 * M, x = a.x + a.dx * s, z = a.z + a.dz * s, u = a.dx * e, v = a.dz * e; if (onAsphalt(x + u / 2, z + v / 2, -.15 * M)) paint.quad([x - a.dz * w, z + a.dx * w], [x + a.dz * w, z - a.dx * w], [x + a.dz * w + u, z - a.dx * w + v], [x - a.dz * w + u, z + a.dx * w + v]); }
    }
    if (paint.pos.length) paint.addTo(-10, '#f3f1e8', null, 330);
    for (const h of foot.hubs) if (!h.drawn) for (const { arc, stop } of h.stops ?? []) arc.signal.back = clamp(stop - arc.to.rad, 0, arc.link.len * .7);
  }
  /* c doiradagi nuqta markazdan ko'cha kesmasdan ko'rinadimi: odamlar to'dasi yo'lning narigi yoniga o'tib ketmaydi */
  const sameSide = (a, x, z) => { const d = Math.hypot(x - a.x, z - a.z); for (let s = .5; s < d; s += .5) if (onAsphalt(a.x + (x - a.x) * s / d, a.z + (z - a.z) * s / d, 0)) return false; return true; };
  function walkOn(p) {
    const g = p.segs.at(-1), nx = foot.next(g.to, R); if (nx) p.segs.push(...nx); else { p.jit = -p.jit; p.off = -(p.off ?? 0); p.segs.push(foot.lane(g.edge, 1 - g.way)); }      // yo'l yo'q: orqaga
  }
  /* Ko'chaga tushish mumkinmi: svetoforda — mashinalarga qizil va yetarlicha vaqt bo'lsa, kichik ko'chada — yaqinlashgan mashina bo'lmasa */
  function mayCross(p, s, rest) {
    if (s.gates) { const need = (rest + s.t.len) / (Math.max(p.v0 * 1.35, foot.PACE) * M) + .5; for (const g of s.gates) { const [k, t] = tick(g, now); if (k || t < need) return false; } } else if (p.hold > 6) return true;
    onTrack(s.t, s.t.len / 2, q2);
    for (const e of ents) if (!e.ped && Math.abs(e.v) > 2.5) { const sg = Math.sign(e.v), dx = q2.x - e.x, dz = q2.z - e.z, a = (dx * e.s + dz * e.c) * sg; if (a > 0 && a < Math.abs(e.v) * M * 2.6 && Math.abs(dx * e.c - dz * e.s) < s.t.len / 2 + .5) return false; }
    return true;
  }
  const openAt = (x, z, up) => { const o = pushOut(x, z, .12, .3 * M, 1.7 * M); return !o.hit && !YOP.inside(x, z) && !VOKZAL.pool(x, z) && (up || groundAt(x, z, 0) === 0) && !onAsphalt(x, z, .2); };
  function placePed(p, open) {
    if (!near.links.length) return false;
    for (let i = 0; i < 6; i++) {
      const l = choose(near.links, near.lw); let g = null;
      if (l.weight) { const a = R() * 6.3, d = Math.sqrt(R()) * l.r; q.x = l.x + Math.cos(a) * d; q.z = l.z + Math.sin(a) * d; if (!openAt(q.x, q.z, l.up) || !sameSide(l, q.x, q.z)) continue; }
      else { p.off = undefined; g = foot.lane(any(l.feet), +(R() < .5)); p.s = R() * g.t.len; onTrack(g.t, p.s, q); }
      const d = Math.hypot(q.x - C.x, q.z - C.z); if (d > quality.npc[3] || !open && d < quality.npc[3] * .7 && seen(q.x, q.z, 1) || Math.hypot(q.x - me.x, q.z - me.z) < 1.2 || !within(q.x, q.z, 4)) continue;
      if (!playing && dist(q, CITY_CONFIG.spawn.player) < 3.2) continue;
      const kid = R() < .13, kind = R() < .47 ? 1 : R() < .16 ? 2 : 0;
      Object.assign(p, { live: true, zone: g ? null : l, segs: g ? [g] : null, x: q.x, z: q.z, y: 0, s: g ? p.s : 0, jit: (R() * 2 - 1), v: 0, v0: (kid ? 1.5 : kind === 2 ? .85 : 1.15) + R() * .5, ph: R() * 6.3, h: R() * 6.3, sc: M * (kid ? .66 + R() * .1 : kind === 1 ? .92 + R() * .07 : .97 + R() * .08), kind: kid && kind === 2 ? 0 : kind, kid, act: null, hp: undefined, brave: undefined,
        tx: q.x, tz: q.z, rest: R() * 6, kx: 0, kz: 0, flee: 0, fx: 0, fz: 0, hold: 0, ped: true, hw: .22 * M, hl: .22 * M, road: false, sn: 0, cs: 1 }); dress(p);
      return true;
    }
    return false;
  }
  function danger(p) {                             // o'yinchi mashinasi yo'lidan qochish
    const e = me.car; if (!e || Math.abs(e.v) < 2.5 || Math.abs(e.y - p.y) > 1) return;
    const dx = p.x - e.x, dz = p.z - e.z, sg = Math.sign(e.v), a = (dx * e.s + dz * e.c) * sg, b = dx * e.c - dz * e.s;
    if (a > -e.hl && a < e.hl + (2 + Math.abs(e.v) * 1.25) * M && Math.abs(b) < e.hw + 1.1 * M) { const s = Math.sign(b) || 1; p.flee = .8; p.fx = e.c * s; p.fz = -e.s * s; }
  }
  function stroll(p, dt) {
    let tx = 0, tz = 0, v = p.v0;
    if ((p.look = (p.look ?? R() * .15) - dt) < 0) { p.look = .12; danger(p); }
    if (p.zone) {
      const dx = p.tx - p.x + p.kx, dz = p.tz - p.z + p.kz, d = Math.hypot(dx, dz);
      if (d < .12) { v = 0; if ((p.rest -= dt) < 0) { const c = p.zone; for (let i = 0; i < 5; i++) { const mate = R() < .45 ? any(peds) : null, a = R() * 6.3, r = Math.sqrt(R()) * c.r, x = mate?.live && mate.zone === c && mate !== p && mate.v < .1 ? mate.x + Math.cos(a) * .85 * M : c.x + Math.cos(a) * r, z = mate?.live && mate.zone === c && mate !== p && mate.v < .1 ? mate.z + Math.sin(a) * .85 * M : c.z + Math.sin(a) * r; if (openAt(x, z, c.up) && sameSide(p, x, z)) { p.tx = x; p.tz = z; p.face = mate?.zone === c && mate !== p ? Math.atan2(mate.x - x, mate.z - z) : null; break; } } p.rest = 4 + R() * 11; } else if (p.face != null) { tx = Math.sin(p.face); tz = Math.cos(p.face); } }
      else { tx = dx / d; tz = dz / d; }
      const st = Math.min(d, v * M * dt); p.x += tx * (v ? st : 0); p.z += tz * (v ? st : 0);
      if (v && !p.flee) { const o = pushOut(p.x, p.z, .1, .3 * M, 1.7 * M); if (o.hit) { p.x = o.x; p.z = o.z; if ((p.hold += dt) > 1.5) { p.tx = p.x; p.tz = p.z; p.hold = 0; } } }
    } else {
      const g = p.segs; onPath(p, p.s, q);
      const next = g[1], rest = g[0].t.len - p.s; let wait = false;
      if (next?.cross && p.go !== next && rest < .12 + (p.jit * 37 % 1 + 1) % 1 * .9) { if (mayCross(p, next, rest)) { p.go = next; p.hold = 0; } else { wait = true; v = 0; p.hold += dt; } }      // trotuar chetida kutadi
      if (g[0].cross) v = Math.max(v * 1.35, foot.PACE);
      p.road = !!g[0].cross || p.flee > 0; p.s += v * M * dt;
      while (p.segs.length > 1 && p.s > p.segs[0].t.len) { p.s -= p.segs[0].t.len; p.segs.shift(); }
      if (p.segs.length < 2) walkOn(p);
      onPath(p, p.s, q); const w = p.segs[0].wid * p.jit * M; tx = q.dx; tz = q.dz; if (wait) { onTrack(next.t, 0, q2); tx = q2.dx; tz = q2.dz; } const o = p.off === undefined ? w : damp(p.off, w, 2, dt); p.off = o;
      p.x = q.x - q.dz * o + p.kx; p.z = q.z + q.dx * o + p.kz;
    }
    // Qochish va itarilish: asosiy izdan vaqtinchalik siljish
    if (p.flee > 0) { p.flee -= dt; const k = 5.2 * M * dt; p.kx += p.fx * k; p.kz += p.fz * k; p.x += p.fx * k; p.z += p.fz * k; tx = p.fx; tz = p.fz; v = 5.2; const o = pushOut(p.x, p.z, .1, .3 * M, 1.7 * M); if (o.hit) { p.kx += o.x - p.x; p.kz += o.z - p.z; p.x = o.x; p.z = o.z; } }
    else { const k = Math.hypot(p.kx, p.kz); if (k > .001) { const e = Math.min(k, 1.3 * M * dt) / k; if (p.zone) { p.kx = p.kz = 0; } else { p.kx -= p.kx * e; p.kz -= p.kz * e; } } }
    if (p.zone && p.flee > 0) { p.tx = p.x; p.tz = p.z; p.kx = p.kz = 0; }
    for (const e of own) if (Math.abs(e.x - p.x) < 2.2 && Math.abs(e.z - p.z) < 2.2 && Math.abs(e.y - p.y) < 1) {      // mashina ichiga kirib qolmaydi
      const dx = p.x - e.x, dz = p.z - e.z, a = dx * e.c - dz * e.s, b = dx * e.s + dz * e.c, w = e.hw + .1, l = e.hl + .1; if (Math.abs(a) >= w || Math.abs(b) >= l) continue;
      let na = a, nb = b; if (w - Math.abs(a) < l - Math.abs(b)) na = (Math.sign(a) || 1) * w; else nb = (Math.sign(b) || 1) * l;
      const X = e.x + na * e.c + nb * e.s, Z = e.z - na * e.s + nb * e.c; if (p.zone) { p.x = X; p.z = Z; } else { p.kx += X - p.x; p.kz += Z - p.z; p.x = X; p.z = Z; }
      if (Math.abs(e.v) > 2) { p.flee = 1; p.fx = e.c * Math.sign(na); p.fz = -e.s * Math.sign(na); }
    }
    if (!driving && Math.abs(me.y - p.y) < 1) { const dx = p.x - me.x, dz = p.z - me.z, d = Math.hypot(dx, dz), r = .55 * M; if (d < r && d > 1e-4) { const k = (r - d) / d; p.x += dx * k; p.z += dz * k; if (!p.zone) { p.kx += dx * k; p.kz += dz * k; } } }
    p.v = damp(p.v, v, 8, dt); if (tx || tz) p.h += wrap(Math.atan2(tx, tz) - p.h) * (1 - Math.exp(-8 * dt));
    p.ph += p.v * dt * (p.v > 4 ? 1.6 : 2.35) * M / p.sc; p.sn = Math.sin(p.h); p.cs = Math.cos(p.h); p.y = raisedAt(p.x, p.z) || (p.segs?.[0].link.high ? groundAt(p.x, p.z, 99) : 0);
  }

  /* ── Mashinani olib qo'yish: NPC mashinasi haydaladigan Car'ga aylanadi. Kuzov har model uchun bir marta yig'iladi, uzoqda qolgan nusxa garajga qaytadi ── */
  const garage = new Map(), still = new THREE.Matrix4();
  /* Shader va geometriya NPC niki, faqat rangi o'ziniki: nusxalar soni 1 bo'lgan InstancedMesh */
  function single(geo, mat, tint, b) {
    const g = new THREE.BufferGeometry(); for (const k in geo.attributes) if (k !== 'iB') g.setAttribute(k, geo.attributes[k]); g.setIndex(geo.index); const m = new THREE.InstancedMesh(g, mat, 1); m.setMatrixAt(0, still);
    if (tint) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3).fill(1), 3); if (b) g.setAttribute('iB', m.iB = new THREE.InstancedBufferAttribute(new Float32Array(TAIL[0]), 3));
    m.receiveShadow = !mat.transparent; if (!mat.transparent) { m.castShadow = quality.live; m.userData.live = true; } else m.renderOrder = 5; return m;
  }
  const rudderGeo = mergeGeo([{ geo: new THREE.TorusGeometry(.18, .015, 7, 22), color: '#17191c' }, { geo: new THREE.CylinderGeometry(.055, .06, .03, 10).rotateX(Math.PI / 2), color: '#202326' }, { geo: new THREE.BoxGeometry(.34, .034, .012), color: '#2a2e32' }, { geo: new THREE.BoxGeometry(.03, .17, .012).translate(0, -.09, 0), color: '#2a2e32' }]), rudderMat = new THREE.MeshLambertMaterial({ vertexColors: true, ...PAINTS }), hole = new THREE.MeshBasicMaterial({ color: '#0b0e11', ...PAINTS });
  function kitOf(k) {
    const deco = [];
    const D = k.bus ? null : k.parts ??= carModel(small.find(o => o.name === k.name), small.findIndex(o => o.name === k.name), false, true), tinted = []; let body, sign, lit = 0;
    const add = (geo, mat, parent) => { const m = single(geo, mat, true, true); parent.add(m); tinted.push(m); return m; };
    return {
      spec: k.spec,
      dress(color, s, taxi) { for (const m of deco) m.visible = !!taxi; for (const m of tinted) { m.instanceColor.array.set(color); m.instanceColor.needsUpdate = true; } if (sign) { sign.iB.array[0] = s; sign.iB.needsUpdate = true; } },
      build(shell) {
        const { seat, door } = k.spec, doors = {}; body = add(D ? D.body : k.geo, D ? paint : crowd, shell); if (k.skin) { sign = single(k.skin, k.paint ?? big.skin, false, true); shell.add(sign); } shell.add(single(k.glass, big.glass));
        for (const s of [1, -1]) { const node = new THREE.Group(); node.position.set(s * door.hinge[0], 0, door.hinge[1]); shell.add(node); if (D) add(D.doors[s], paint, node); if (k.livery) { const m = single(k.livery.doors[s], yellow); node.add(m); deco.push(m); } doors[s] = { node, open: 0, want: 0, max: 1 }; }
        if (k.livery) { const m = single(k.livery.shell, yellow); shell.add(m); deco.push(m); }
        let way; if (!D) { way = new THREE.Mesh(new THREE.PlaneGeometry(1, 2.05).rotateY(-Math.PI / 2), hole); way.position.set(-k.W / 2 - .014, 1.42, k.door - .005); way.visible = false; shell.add(way); }      // avtobusning ochiq eshigi
        const column = new THREE.Group(), rudder = new THREE.Group(); column.position.set(seat.x, seat.y + .38, seat.z + .50); column.rotation.x = .72; if (D) shell.add(column); column.add(rudder); rudder.add(new THREE.Mesh(rudderGeo, rudderMat));
        const tail = { material: { set emissiveIntensity(v) { const on = v > 1 ? 1 : 0; if (on !== lit) { lit = on; body.iB.array.set(TAIL[on]); body.iB.needsUpdate = true; } } } };
        return { tail, rudder, wheel: D && (x => { const m = single(D.wheel, paint, true, true); if (D.turn && x < 0) m.rotation.y = Math.PI; tinted.push(m); return m; }), axles: D ? [[D.hub, k.ax0], [-D.hub, k.ax0], [D.hub, k.ax1], [-D.hub, k.ax1]] : [],
          kit: { doors, swing(dt) { for (const s of [1, -1]) { const d = doors[s]; if (d.open === d.want) continue; d.open = clamp(d.open + Math.sign(d.want - d.open) * dt / (d.want ? .42 : .34), Math.min(d.open, d.want), Math.max(d.open, d.want)); d.node.rotation.y = -s * door.angle * DEG * d.max * smooth(0, 1, d.open); if (way && s < 0) { way.visible = d.open > 0; way.scale.z = .98 * smooth(0, 1, d.open) + .001; } } } } };
      },
    };
  }
  function take(n) {
    const k = n.k, pool = garage.get(k) ?? garage.set(k, []).get(k), L = cars.filter(q => q.stolen && q !== car).sort((a, b) => dist(b.pos, me) - dist(a.pos, me)); if (L.length > 2) retire(L[0]);
    let q = pool.pop(); if (q) { cars.push(q); scene.add(q.root); } else { const kit = kitOf(k); q = new Car(kit, null); q.dress = kit.dress; }
    q.root.traverse(o => { if (o.userData.live) o.castShadow = quality.live; }); q.dress(n.color, n.sign, n.taxi); q.taxi = n.taxi; q.rod = n.rod; q.pos.copy(n.pos); q.vel.x = q.vel.z = 0; q.heading = n.heading; for (const s of [1, -1]) { q.doors[s].open = q.doors[s].want = 0; q.doors[s].node.rotation.y = 0; }
    Object.assign(q, { stolen: true, k, crew: n.crew.slice(), steer: 0, yawRate: 0, pitch: n.pitch, lean: 0, squat: 0, shake: 0, vf: 0, slip: 0, pedal: 0, acc: 0, ay: 0, leanV: 0, squatV: 0, hands: 0, drift: 0, shutAt: 0 }); q.sync(); n.live = false; return q;
  }
  /* O'yinchining start joyidagi o'z mashinalari: BYD, Damas, Tracker, Lixiang va taksi. Rangi — modelning birinchi rangi, taksi doim oq */
  function mine(name, place, spec) {
    const k = kinds.find(o => o.name === name), kit = kitOf(k), taxi = spec?.name === 'Taksi', q = new Car({ spec: { ...k.spec, ...spec }, build: kit.build }, null); q.k = k; q.crew = []; q.taxi = taxi; kit.dress(taxi ? WHITE : k.colors[0], 0, taxi); q.place(place); return q;
  }
  function retire(q) { cars.splice(cars.indexOf(q), 1); scene.remove(q.root); garage.get(q.k).push(q); if (car === q) car = cars[0]; }
  /* Yonida turgan mashina: qahramondan kuzov chetigacha 1,7 m */
  function jackable() {
    const p = player.pos; let best = null, near = 1.7;
    if (enabled) for (const n of npc) if (n.live && Math.abs(n.pos.y - p.y) < 1 && Math.abs(n.pos.x - p.x) < 4 && Math.abs(n.pos.z - p.z) < 4 && (n.v < 4 || n.held > now)) { const [a, b] = n.local(p.x, p.z), d = Math.hypot(Math.max(0, Math.abs(a) - n.spec.halfW), Math.max(0, Math.abs(b) - n.spec.halfL)); if (d < near) { near = d; best = n; } }
    return best && { n: best, d: near };
  }

  /* ── Mushtlashish. Janjalga aralashgan odam p.act holatida yashaydi va alohida shaderda chiziladi (tirsak, tizza, bel ham bukiladi).
     Holat: [chap yelka, o'ng yelka, chap tirsak, o'ng tirsak, chap son, o'ng son, chap tizza, o'ng tizza, bel, burilish] ── */
  const acting = looks.map(l => instanced(l.near(), folkMaterial(l, true), 26, { b: true, walk: true, pose: true }));
  const POSE = { stand: [0, 0, -.15, -.15, 0, 0, 0, 0, 0, 0], guard: [-.95, -.80, -1.75, -1.95, -.28, .22, .30, .30, .14, -.25], hitL: [-1.62, -.70, -.05, -2.0, -.42, .30, .35, .25, .24, -.55], hitR: [-.70, -1.62, -2.0, -.05, -.30, .34, .30, .35, .26, .60], hurt: [.35, .10, -.9, -.7, -.22, .18, .35, .15, -.42, .35], bent: [-.4, -.5, -1.1, -.9, -.20, .15, .30, .25, .62, -.3],
    back: [-.35, .25, -.5, -.35, -.22, -.04, .42, .10, .06, .1], front: [-2.3, -2.0, -.9, -1.1, .06, -.06, .12, .30, -.06, .15], crouch: [-.9, -.5, -.6, -.5, -1.35, -1.15, 2.0, 2.1, .62, 0], seat: [-1.0, -1.0, -.7, -.7, -1.45, -1.45, 1.3, 1.3, .05, 0], haul: [-1.5, -1.2, -.5, -.6, -.75, -.35, 1.1, .8, .95, 0], out: [-1.6, -1.3, -.4, -.5, -1.35, -1.15, 1.45, 1.45, .85, 0], wave: [-2.75, -2.75, -.35, -.35, 0, 0, 0, 0, .06, 0], calm: [0, 0, -.15, -.15, 0, 0, 0, 0, .05, 0], fear: [-1.25, -1.25, -2.1, -2.1, -.10, .10, .25, .25, .30, 0], hail: [0, -2.75, -.15, -.30, 0, 0, 0, 0, 0, 0], phone: [-.05, -.75, -.15, -1.75, 0, 0, 0, 0, .05, 0] };
  const fresh = p => { p.P ??= new Float32Array(10); p.P.set(POSE.stand); p.tilt = 0; };
  function begin(p, s, more) { if (!p.act) fresh(p); p.act = { s, t: 0, ...more }; p.road = true; p.flee = 0; p.kx = p.kz = 0; p.hw = p.hl = .22 * M; }
  function settle(p) { p.act = null; p.road = false; p.segs = null; p.zone = { x: p.x, z: p.z, r: 7 }; p.tx = p.x; p.tz = p.z; p.kx = p.kz = 0; p.face = null; p.rest = 1 + R() * 2; }
  function shove(p, vx, vz, dt) {                  // erkin yurish: devor, mashina va suvga kirmaydi
    const w = pushFromCars(p.x + vx * M * dt, p.z + vz * M * dt, .1, p.y), o = pushOut(w.x, w.z, .1, p.y + .3 * M, p.y + 1.7 * M), bad = YOP.inside(o.x, o.z) || VOKZAL.pool(o.x, o.z) || !within(o.x, o.z, 3);
    const hit = o.hit || bad; if (!bad) { p.x = o.x; p.z = o.z; } p.y = raisedAt(p.x, p.z) || groundAt(p.x, p.z, p.y); return hit;
  }
  const crew = () => peds.reduce((n, p) => n + (p.live && p.act?.s === 'foe'), 0);
  const run = (p, len, wave) => begin(p, 'flee', { len, wave, bias: (R() - .5) * .9, v: (p.kind === 2 ? 3.4 : 4.6) + R() * .9, wait: 0 });
  function mood(p) {                               // o'ziga kelgach: qaytarib uradi yoki qochadi
    const d = dist(p, me) / M; if (p.brave && !driving && !player.ko && d < 14 && crew() < 3) begin(p, 'foe', { cool: .3 + R() * .5, blow: 0, lost: 0, hand: 0 }); else run(p, 6 + R() * 4, R() < .4);
  }
  function scare(x, z, r) {                        // atrofdagilar qochadi
    let n = 0; for (const p of peds) if (p.live && p.act) n++;
    for (const p of peds) if (n < 22 && p.live && !p.act && Math.hypot(p.x - x, p.z - z) < r * M && Math.abs(p.y - me.y) < 1 && (p.kid || R() < .6)) { n++; run(p, 3 + R() * 3, !p.kid && R() < .4); p.act.wait = R() * .55; }
  }
  /* Urish mumkin bo'lgan odam: bolalarga va yiqilganlarga tegilmaydi */
  const open = p => p.live && !p.kid && Math.abs(p.y - player.pos.y) < .5 && (!p.act || p.act.s === 'foe' || p.act.s === 'flee' || p.act.s === 'hurt' && p.act.t > .1);
  function target(r, yaw, wide = 7) {              // yaw — qaragan tomoni, r — metr
    const o = player.pos; let best = null, s = 1e9; for (const p of peds) { if (!open(p)) continue; const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz) / M; if (d > r) continue; const a = Math.abs(wrap(Math.atan2(dx, dz) - yaw)); if (a > wide) continue; const k = d + a * .9 + (p.kind ? .7 : 0) - (p.act?.s === 'foe' ? 1.4 : 0); if (k < s) { s = k; best = p; } } return best;
  }
  /* Qahramon zarbasi tegdi: heavy — tepki */
  function strike(p, power, heavy) {
    const o = player.pos, dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz) || 1, nx = dx / d, nz = dz / d, front = (p.act ? Math.sin(p.h) * nx + Math.cos(p.h) * nz : p.sn * nx + p.cs * nz) < .2;
    p.hp = (p.hp ?? (p.kind ? 3 : 5)) - power; p.brave ??= p.kind === 0 && R() < .5; const out = p.hp <= 0;
    if (out || heavy && R() < .8) { begin(p, 'fall', { dir: front ? 1 : -1, vx: nx * 3.6, vz: nz * 3.6, len: out ? 6 + R() * 3 : 1.3 + R() * .9 }); if (out) { p.hp = 3; p.brave = false; } }
    else begin(p, 'hurt', { front, vx: nx * 2.2, vz: nz * 2.2 });
    scare(p.x, p.z, 8); return out;
  }
  /* O'rindiqdan tushgan odam: bo'sh yoki eng uzoqdagi piyoda o'rnini oladi */
  function slot() { let p = null, far = -1; for (const o of peds) { if (!o.live) return o; const d = dist(o, me); if (!o.act && d > far && !(d < 60 && seen(o.x, o.z, 1))) { far = d; p = o; } } return p; }
  function rider(m, q) {
    const p = slot(), [x, z] = q.world(m.s[0], m.s[2]); if (!p) return null;
    Object.assign(p, { live: true, kid: false, zone: null, segs: null, act: null, x, z, y: q.pos.y, s: 0, jit: 0, v: 0, v0: 1.3 + R() * .4, ph: 0, h: q.heading, sc: m.sc, kind: m.kind, form: m.form, top: m.top, low: m.low, tx: x, tz: z, rest: 0, kx: 0, kz: 0, flee: 0, hold: 0, ped: true, hp: undefined, brave: m.kind === 0 && R() < .55, off: undefined, ts: 1 });
    p.sn = Math.sin(p.h); p.cs = Math.cos(p.h); return p;
  }
  function drag(q, s) { const p = rider(q.crew.shift(), q); if (p) { const [lx, lz] = q.local(p.x, p.z); begin(p, 'drag', { q, door: s, lx, lz }); p.P.set(POSE.seat); perform(p, 0); } return p; }
  function bail(q, s) {                            // yo'lovchilar narigi eshikdan chiqib qochadi; avtobusdagilar joyida qoladi
    if (q.k.bus || !q.crew.length) return; q.doors[s].want = 1; q.shutAt = now + 1.7; q.crew.splice(0).forEach((m, i) => { const p = rider(m, q); if (p) { const [lx, lz] = q.local(p.x, p.z); begin(p, 'exit', { q, door: s, lx, lz, wait: .30 + i * .32 }); p.P.set(POSE.seat); } });
  }
  /* ── Taksi mijozi: ko'cha chetida kutadi, mashina to'xtagach old o'ng eshikdan minadi, manzilda o'zi tushadi ── */
  const blank = () => slot() ?? peds[peds.push({ live: false }) - 1];
  function hail(x, z, h, kind) {
    const p = blank(); Object.assign(p, { live: true, vip: true, kid: false, zone: null, segs: null, act: null, x, z, y: raisedAt(x, z), s: 0, jit: 0, v: 0, v0: 1.4, ph: 0, h, sc: M * (kind === 1 ? .95 : 1), kind, tx: x, tz: z, rest: 0, kx: 0, kz: 0, flee: 0, hold: 0, ped: true, hp: undefined, brave: undefined, off: undefined, sn: Math.sin(h), cs: Math.cos(h) });
    dress(p); begin(p, 'kutish', { h }); p.road = false; return p;
  }
  function board(p, q, then) { p.act = { s: 'minish', t: 0, q, then }; p.road = true; }
  function unboard(p) { begin(p, 'kutish', { h: p.act.h ?? p.h }); p.road = false; }
  function alight(q, to) {                         // to — [x, z] trotuardagi joy; berilmasa, shu yerda qoladi
    const i = q.crew?.findIndex(m => m.vip) ?? -1; if (i < 0) return null; const [m] = q.crew.splice(i, 1), p = blank(), [x, z] = q.world(m.s[0], m.s[2]);
    Object.assign(p, m.vip, { live: true, vip: true, x, z, y: q.pos.y, h: q.heading, act: null, zone: null, segs: null, v: 0, flee: 0, kx: 0, kz: 0 }); begin(p, 'tushish', { q, lx: m.s[0], lz: m.s[2], to }); p.P.set(POSE.seat); q.doors[-1].want = 1; q.shutAt = now + 2.1; return p;
  }
  function client(p, a, to, near, dt, turn) {      // [holat, tezlik]
    if (a.s === 'kutish') { shove(p, 0, 0, dt); turn(near < 24 ? to : a.h, 5); return [near < 24 && near > 3 ? POSE.hail : POSE.phone, 0]; }
    if (a.s === 'ketish') {
      const dx = a.to[0] - p.x, dz = a.to[1] - p.z, d = Math.hypot(dx, dz) / M; if (a.t < .7) { turn(to, 8); return [POSE.hail, 0]; }
      if (d < .5 || a.t > 9) { p.vip = false; settle(p); return [POSE.stand, 0]; } turn(Math.atan2(dx, dz), 9); if (shove(p, Math.sin(p.h) * 1.5, Math.cos(p.h) * 1.5, dt)) a.t += dt * 2; return [POSE.calm, 1.5];
    }
    const { q } = a, D = q.spec.door, w = q.spec.halfW, l = q.spec.halfL, X = -(D.gap[0] + .12), Z = D.gap[1] + .06;
    if (a.s === 'tushish') {
      const u = smooth(.35, .85, a.t), e = smooth(.75, 1.25, a.t), [x, z] = q.world(lerp(lerp(a.lx, X, u), -(D.gap[0] + .85), e), lerp(lerp(a.lz, Z, u), Z - .25, e)); p.x = x; p.z = z; p.y = q.pos.y; p.h = q.heading - Math.PI / 2 * u;
      if (a.t > 1.35) p.act = { s: 'ketish', t: 0, to: a.to ?? q.world(-(w + 1.6), Z - .3) }; return [u < .10 ? POSE.seat : u < .85 ? POSE.out : POSE.stand, 0];
    }
    if (a.at === undefined) {                      // mashinani aylanib, eshik oldiga boradi
      const [lx, lz] = q.local(p.x, p.z), past = Math.abs(lz) > l + .15; let x = -D.stand[0], z = D.stand[1];
      if (lx > -w - .10) { a.way ??= lz < 0 ? -1 : 1; if (past && lz * a.way > 0) { x = -(w + .5); z = a.way * (l + .5); } else { x = Math.max(lx, w + .4); z = a.way * (l + .55); } }
      const [wx, wz] = q.world(x, z), dx = wx - p.x, dz = wz - p.z, L = Math.hypot(dx, dz) / M; if (lx < -w && L < .22 || a.t > 11) { a.at = a.t; a.fx = lx; a.fz = lz; a.h0 = p.h; q.doors[-1].want = 1; q.shutAt = 0; return [POSE.stand, 0]; }
      const v = Math.min(2.1, .4 + L * 3), h = Math.atan2(dx, dz); turn(h, 10); shove(p, Math.sin(h) * v, Math.cos(h) * v, dt); return [POSE.calm, v];
    }
    const t = a.t - a.at, S = [-q.spec.seat.x, q.spec.seat.y - .02, q.spec.seat.z], u = smooth(.25, .72, t), e = smooth(.62, 1.12, t), [x, z] = q.world(lerp(lerp(a.fx, X, u), S[0], e), lerp(lerp(a.fz, Z, u), S[2], e)); p.x = x; p.z = z; p.y = q.pos.y; p.h = a.h0 + wrap(q.heading - Math.PI / 2 * (1 - e) - a.h0) * smooth(.1, .7, t);
    if (t > 1.2) { const { kind, form, top, low, sc } = p, who = { kind, form, top, low, sc }; (q.crew ??= []).push({ s: S, ...who, vip: who }); q.shutAt = now + .05; p.live = p.vip = false; p.act = null; a.then(); }
    return [e < .1 ? POSE.stand : e < .9 ? POSE.out : POSE.seat, 0];
  }
  function perform(p, dt) {
    const a = p.act, dx = me.x - p.x, dz = me.z - p.z, d = Math.hypot(dx, dz) / M, to = Math.atan2(dx, dz); let T = POSE.stand, v = 0, rate = 15; a.t += dt;
    const turn = (h, k) => { p.h += wrap(h - p.h) * (1 - Math.exp(-k * dt)); }, fall = dt => { const e = Math.exp(-5.5 * a.t); shove(p, a.vx * e, a.vz * e, dt); };
    if (a.s === 'hurt') { fall(dt); T = a.front ? POSE.hurt : POSE.bent; rate = 26; if (a.t > .36) mood(p); }
    else if (a.s === 'fall') { fall(dt); p.tilt = a.dir * Math.PI / 2 * smooth(0, .44, a.t) ** 1.4; T = a.dir > 0 ? POSE.back : POSE.front; if (a.t > .46) p.act = { s: 'down', t: 0, dir: a.dir, len: a.len }; }
    else if (a.s === 'down') { p.tilt = a.dir * Math.PI / 2; T = a.dir > 0 ? POSE.back : POSE.front; rate = 8; if (a.t > a.len) p.act = { s: 'rise', t: 0, dir: a.dir }; }
    else if (a.s === 'rise') { const k = Math.min(1, a.t / .95); p.tilt = a.dir * Math.PI / 2 * (1 - smooth(.10, .72, k)); T = k < .62 ? POSE.crouch : POSE.stand; rate = 9; if (k === 1) { p.tilt = 0; mood(p); } }
    else if (a.s === 'flee') {
      if ((a.wait -= dt) > 0) { turn(to, 6); T = POSE.fear; }
      else { const h = to + Math.PI + a.bias; v = a.v; turn(h, 9); if (shove(p, Math.sin(p.h) * v, Math.cos(p.h) * v, dt)) a.bias += (a.turn ??= R() < .5 ? 1 : -1) * 3.2 * dt; else a.bias *= Math.exp(-.35 * dt); T = a.wave ? POSE.wave : POSE.calm; if (a.t > a.len && (d > 9 || a.t > 13)) return settle(p); }
    } else if (a.s === 'foe') {
      if (driving || player.ko || d > 15 || a.t > 40) { if ((a.lost += dt) > (player.ko ? .6 : 1.6)) return run(p, 2, false); } else a.lost = 0;
      turn(to, 10); T = POSE.guard;
      if (a.blow) {                                // zarba: qo'l uzatiladi, chorak soniyada tegadi
        a.blow += dt; T = a.blow < .34 ? (a.hand ? POSE.hitR : POSE.hitL) : POSE.guard; rate = 24;
        if (!a.done && a.blow > .22) { a.done = true; if (d < 1.3 && Math.abs(wrap(to - p.h)) < .8) { player.harm(5 + R() * 5, p); scare(p.x, p.z, 6); } } if (a.blow > .52) { a.blow = 0; a.cool = .55 + R() * 1.1; }
      } else if (d > .96) { v = d > 3.2 ? 4.7 : 2.0; const side = (a.side ??= (R() - .5) * 1.1) * clamp(d - 1.6, 0, 1); shove(p, Math.sin(to + side) * v, Math.cos(to + side) * v, dt); if (d > 3.2) T = POSE.calm; a.cool = Math.max(a.cool - dt, .12); }
      else if ((a.cool -= dt) < 0 && !player.act) { a.blow = 1e-3; a.done = false; a.hand ^= 1; }
      for (const o of peds) if (o !== p && o.live && o.act?.s === 'foe') { const x = p.x - o.x, z = p.z - o.z, r = Math.hypot(x, z) / M; if (r < .9 && r > 1e-3) shove(p, x / r / M * (.9 - r) * 3, z / r / M * (.9 - r) * 3, dt); }
    } else if (a.s === 'drag' || a.s === 'exit') { // o'rindiqdan eshik orqali yerga
      const { q, door: s } = a, D = q.spec.door, yank = a.s === 'drag'; if ((a.wait ?? 0) > a.t) a.k = 0; else { const t = a.t - (a.wait ?? 0), u = yank ? smooth(.16, .56, t) : smooth(0, .40, t), w = yank ? smooth(.50, .98, t) : smooth(.34, .62, t), X = s * (D.gap[0] + .12), Z = D.gap[1] + .06; a.k = u;
        const [x, z] = q.world(lerp(lerp(a.lx, X, u), s * (D.gap[0] + (yank ? .62 : .85)), w), lerp(lerp(a.lz, Z, u), Z + (yank ? .02 : -.25), w)); p.x = x; p.z = z; p.h = q.heading + s * Math.PI / 2 * smooth(0, .8, u); p.y = q.pos.y;
        T = u < .10 ? POSE.seat : u < .85 ? POSE.out : POSE.haul; if (yank) { p.tilt = -Math.PI / 2 * smooth(.62, 1.04, t); if (t > .72) T = POSE.front; if (t > 1.06) p.act = { s: 'down', t: 0, dir: -1, len: 1.1 + R() * .7 }; } else if (t > .66) run(p, 6 + R() * 4, R() < .5); }
      if (!a.k) { const [x, z] = q.world(a.lx, a.lz); p.x = x; p.z = z; p.y = q.pos.y; T = POSE.seat; }
    } else if (['kutish', 'minish', 'tushish', 'ketish'].includes(a.s)) { [T, v] = client(p, a, to, d, dt, turn); rate = 9; if (!p.live || !p.act) return; }
    if (!driving && p.act && !['down', 'drag', 'exit', 'minish', 'tushish'].includes(p.act.s) && Math.abs(me.y - p.y) < 1) { const x = p.x - me.x, z = p.z - me.z, r = Math.hypot(x, z), w = .62 * M; if (r < w && r > 1e-4) { p.x += x / r * (w - r); p.z += z / r * (w - r); } }
    const e = 1 - Math.exp(-rate * dt); const robe = p.kind && T[4] > -.8 ? .35 : 1; for (let i = 0; i < 10; i++) p.P[i] += (T[i] * (i > 3 && i < 8 ? robe : 1) - p.P[i]) * e;      // ko'ylak va chopon ostidan tizza chiqib qolmasin
    p.v = damp(p.v, v, 9, dt); p.ph += p.v * dt * (p.v > 4 ? 1.6 : 2.35) * M / p.sc; p.sn = Math.sin(p.h); p.cs = Math.cos(p.h);
  }
  /* Tizzasi bukilgan odam yerdan uzilmasin: tovon balandligidan hisoblanadi */
  const sink = P => { const f = i => .42 * Math.cos(P[4 + i]) + .48 * Math.cos(P[4 + i] + P[6 + i]); return Math.max(f(0), f(1)) - .90; };
  /* Nishon belgisi: raqib tepasidagi uchburchak, kuchi kamaygani sari yashildan qizilga o'tadi */
  const mark = new THREE.Mesh(new THREE.ConeGeometry(.13 * M, .22 * M, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: '#39d353', toneMapped: false })); mark.visible = false; scene.add(mark);
  function aimMark() { const p = playing && !driving && player.tense > 0 && !player.act && !player.ko ? target(4.5, player.heading) : null; mark.visible = !!p; if (p) { const k = clamp((p.hp ?? 5) / (p.kind ? 3 : 5), 0, 1); mark.position.set(p.x, p.y + (1.98 + .05 * Math.sin(now * 5)) * p.sc, p.z); mark.rotation.y = now * 2.4; mark.material.color.setHSL(k * .33, .85, .5); } }

  /* ── Chizish ro'yxati ── */
  const poled = [];
  /* Mashina va avtobus ichidagilar: oldingi chap o'rindiqdagi rulni ushlagan. Uzoqdagi yengil mashinada faqat haydovchi chiziladi */
  function sit(crew, n, x, y, z, s, c, d) {
    const cp = Math.cos(n.pitch), sp = Math.sin(n.pitch), bus = n.k.bus;
    for (const m of crew) {
      const [a, b, e, wheel] = m.s, zz = (e * cp - b * sp) * M; if (d > 24 && !bus && !wheel) continue; const f = seated[m.form][d < folkNear ? 0 : 1], j = put(f, x + c * a * M + s * zz, y + (b * cp + e * sp) * M, z - s * a * M + c * zz, s, c, m.sc, n.pitch); if (j < 0) continue;
      rgb(f.instanceColor, j, m.top); rgb(f.iB, j, m.low); f.iWalk.array[j * 2] = bus && !wheel ? 1.42 : bus ? .85 : .45; f.iWalk.array[j * 2 + 1] = wheel ? 1 : 0;
    }
  }
  function draw(dt = 0) {
    for (const k of kinds) { k.mesh.count = k.far.count = k.pane.count = 0; if (k.hd) k.hd.count = 0; if (k.body) k.body.count = 0; if (k.cab2) k.cab2.count = 0; } shade.count = 0; for (const [a, b] of [...folk, ...seated]) a.count = b.count = 0; for (const f of acting) f.count = 0;
    const cx = camera.position.x, cz = camera.position.z;
    poled.length = 0; for (const n of npc) if (n.live && n.k === tram) poled.push([n, n.x, n.y, n.z, n.s, n.c, n.pitch, seen(n.x, n.z, 5) && Math.hypot(n.x - cx, n.z - cz) < 130]); for (const q of cars) if (q.k === tram) poled.push([q, q.pos.x, q.pos.y, q.pos.z, Math.sin(q.heading), Math.cos(q.heading), q.pitch, true]); t1?.draw(poled, dt);
    for (const n of npc) {
      if (!n.live || !seen(n.x, n.z, n.hl + .6)) continue;
      const d = Math.hypot(n.x - cx, n.z - cz), k = n.k, s = n.s, c = n.c; let m = d >= T.lod[0] ? k.far : k.hd && d < T.lod[2] ? k.hd : k.mesh, i = put(m, n.x, n.y, n.z, s, c, M, n.pitch); if (i < 0 && m === k.hd) i = put(m = k.mesh, n.x, n.y, n.z, s, c, M, n.pitch); if (i < 0) continue;
      rgb(m.instanceColor, i, n.color); rgb(m.iB, i, TAIL[n.brake]); if (k.body) k.body.iB.array[put(k.body, n.x, n.y, n.z, s, c, M, n.pitch) * 3] = n.sign; if (m !== k.far) put(k.pane, n.x, n.y, n.z, s, c, M, n.pitch); if (n.taxi && d < 110) put(k.cab2, n.x, n.y, n.z, s, c, M, n.pitch);
      if (d < 75) { const o = shade.count; put(shade, n.x, n.y + .008, n.z, s, c, k.L * 1.25 * M, n.pitch, k.W * 1.55 * M); shade.instanceMatrix.array[o * 16 + 5] = M; }
      if (m !== k.far) sit(n.crew, n, n.x, n.y, n.z, s, c, d);
    }
    for (const q of cars) if (q.crew?.length) sit(q.crew, q, q.pos.x, q.pos.y, q.pos.z, Math.sin(q.heading), Math.cos(q.heading), Math.hypot(q.pos.x - cx, q.pos.z - cz));
    for (const p of peds) {
      if (!p.live || !seen(p.x, p.z, p.act ? 1.2 : .6)) continue;
      if (p.act) {
        const f = acting[p.form], P = p.P, lie = Math.abs(Math.sin(p.tilt)), i = put(f, p.x, p.y + (sink(P) * (1 - lie) + .11 * lie) * p.sc, p.z, p.sn, p.cs, p.sc, p.tilt); if (i < 0) continue;
        rgb(f.instanceColor, i, p.top); rgb(f.iB, i, p.low); f.iWalk.array[i * 2] = p.ph; f.iWalk.array[i * 2 + 1] = clamp(p.v / 1.5, 0, 1) * (p.v > 3 ? .85 : .4); f.iArm.array.set(P.subarray(0, 4), i * 4); f.iLeg.array.set(P.subarray(4, 8), i * 4); f.iBack.array.set(P.subarray(8, 10), i * 2);
        const o = shade.count, r = -Math.sin(p.tilt) * .8 * M; if (put(shade, p.x + p.sn * r, p.y + .007, p.z + p.cs * r, p.sn, p.cs, lerp(.82, 2.1, lie) * M, 0, .95 * M) >= 0) shade.instanceMatrix.array[o * 16 + 5] = M; continue;
      }
      const d = Math.hypot(p.x - cx, p.z - cz), f = folk[p.form][d < folkNear ? 0 : 1], i = put(f, p.x, p.y, p.z, p.sn, p.cs, p.sc); if (i < 0) continue;
      rgb(f.instanceColor, i, p.top); rgb(f.iB, i, p.low); f.iWalk.array[i * 2] = p.ph; f.iWalk.array[i * 2 + 1] = clamp(p.v / 1.5, 0, 1) * (p.v > 3 ? .85 : p.kind ? .3 : .5);
      if (d < 45) { const o = shade.count; if (put(shade, p.x, p.y + .007, p.z, 0, 1, .82 * M, 0, .95 * M) >= 0) shade.instanceMatrix.array[o * 16 + 5] = M; }
    }
    for (const k of kinds) { flush(k.mesh); flush(k.far); flush(k.pane); if (k.hd) flush(k.hd); if (k.body) flush(k.body); if (k.cab2) flush(k.cab2); } flush(shade); folk.flat().forEach(flush); seated.flat().forEach(flush); acting.forEach(flush); aimMark();
    const st = poles.map(p => light(p.s, now)).join(''); if (st !== lastState && poles.length) { lastState = st; bulbs.forEach(([g, j], i) => rgb(lamp.instanceColor, i, light(g, now) === j ? LAMP[j] : OFF[j])); lamp.instanceColor.needsUpdate = true; }
    for (const d of digits) {                      // sanagich: qizil va yashilda qolgan soniya
      if (Math.abs(d.x - camera.position.x) > 130 || Math.abs(d.z - camera.position.z) > 130) continue;
      const [k, t] = tick(d.s, now), n = Math.min(99, Math.ceil(t)), id = k + '.' + n; if (id === d.last) continue; d.last = id;
      const on = k === 1 ? [0, 0] : [n > 9 ? SEG[n / 10 | 0] : 0, SEG[n % 10]]; d.cells.forEach((c, i) => rgb(led.instanceColor, c, on[i / 7 | 0] >> i % 7 & 1 ? LAMP[k] : DIM)); led.instanceColor.needsUpdate = true;
    }
  }

  function update(dt) {
    if (!enabled) return; now += dt;
    const o = driving ? car : playing ? player : null, ox = o ? o.pos.x : rig.target.x, oz = o ? o.pos.z : rig.target.z, tan = Math.tan(camera.fov * DEG / 2) * camera.aspect;
    camera.getWorldDirection(eyeDir); const fl = Math.hypot(eyeDir.x, eyeDir.z) || 1; eye.fx = eyeDir.x / fl; eye.fz = eyeDir.z / fl; eye.tan = tan / Math.max(.35, fl) * 1.08 + .06; eye.on = fl > .72;
    const lead = quality.npc[2] * .42, nx = ox + eye.fx * lead, nz = oz + eye.fz * lead, jump = Math.hypot(nx - C.x, nz - C.z) > 150 || !npc.length; if (jump) { C.x = nx; C.z = nz; } else { C.x = damp(C.x, nx, 1.4, dt); C.z = damp(C.z, nz, 1.4, dt); }
    // O'yinchi: o'zi va mashinalari to'siq sifatida
    cars.forEach((q, i) => { const e = own[i] ??= { own: true }; e.x = q.pos.x; e.y = q.pos.y; e.z = q.pos.z; e.s = Math.sin(q.heading); e.c = Math.cos(q.heading); e.v = q.vf; e.hw = q.spec.halfW * M; e.hl = q.spec.halfL * M; if (driving && q === car) me.car = e; }); own.length = cars.length; if (!driving) me.car = null;
    me.x = ox; me.z = oz; me.y = o?.pos.y ?? 0; me.s = Math.sin(player.heading); me.c = Math.cos(player.heading); me.v = driving ? 0 : player.speed ?? 0;
    if ((scan -= dt) < 0 || jump) { scan = .4; survey(); for (const q of cars.filter(q => q.stolen && !(driving && q === car) && player.act?.q !== q)) { const d = dist(q.pos, me); if (d > 75 && !seen(q.pos.x, q.pos.z, 3) || d > quality.npc[2]) retire(q); } }
    for (const q of cars) if (q.shutAt && now > q.shutAt) { q.shutAt = 0; q.doors[-1].want = q.doors[1].want = 0; }
    const [N, P] = want(); while (npc.length < N) npc.push({ id: npc.length, pos: new THREE.Vector3(), vel: { x: 0, z: 0 }, live: false, held: 0, world: Car.prototype.world, local: Car.prototype.local, doors: { 1: {}, [-1]: {} } }); while (peds.length < P) peds.push({ live: false });
    let quota = jump ? 1e9 : 5; const calm = vaqt.crowd;      // tunda ko'cha bo'shaydi, lekin hech kim ko'z o'ngida yo'qolmaydi
    const RC = quality.npc[2], RP = quality.npc[3];
    npc.forEach((n, i) => { if (n.live && (i >= N || i >= N * calm && !seen(n.x, n.z, 3) || jump || dist(n, C) > RC + 14 || n.still > 5 && !n.red && dist(n, me) > 9 && !seen(n.x, n.z, 3) || n.still > (n.k === tram ? 140 : 80))) n.live = false; if (!n.live && i < N * calm && quota > 0) { quota--; placeTram(n, jump) || placeCar(n, jump); } });
    quota = jump ? 1e9 : 6; peds.forEach((p, i) => { if (p.live && !p.vip && (i >= P || i >= P * calm && !p.act && !seen(p.x, p.z) || jump || dist(p, C) > RP + 10)) p.live = false; if (!p.live && i < P * calm && quota > 0) { quota--; placePed(p, jump); } });
    ents = own.slice(); if (!driving && playing) ents.push(me); for (const n of npc) if (n.live) ents.push(n); for (const p of peds) if (p.live && p.road) ents.push(p.ent = Object.assign(p.ent ?? { ped: true, hw: p.hw, hl: p.hl }, { x: p.x, z: p.z, y: p.y ?? 0, s: p.sn, c: p.cs, v: 0 }));
    for (const n of npc) if (n.live) drive(n, dt); for (const p of peds) if (p.live) p.act ? perform(p, dt) : stroll(p, dt);
    draw(dt);
  }
  const eyeDir = new THREE.Vector3();

  /* O'yinchi mashinasi urilganda: Car.bump ikkalasini itaradi, bu yerda zarba NPC siljishiga aylanadi */
  function touch(self) {
    if (enabled) for (const n of npc) {
      if (!n.live || Math.abs(n.pos.x - self.pos.x) > 3.4 || Math.abs(n.pos.z - self.pos.z) > 3.4 || Math.abs(n.pos.y - self.pos.y) > 1) continue;
      const x = n.pos.x, z = n.pos.z, vx = n.vel.x, vz = n.vel.z; self.bump(n); const dx = n.pos.x - x, dz = n.pos.z - z; if (!dx && !dz) continue;
      n.kx += dx; n.kz += dz; n.kvx += n.vel.x - vx; n.kvz += n.vel.z - vz; n.hurt = 2.4; n.v *= .6; n.x = n.pos.x; n.z = n.pos.z;
      const k = Math.hypot(n.kx, n.kz), max = 1.15; if (k > max) { const e = (k - max) / k; self.pos.x -= n.kx * e; self.pos.z -= n.kz * e; n.pos.x -= n.kx * e; n.pos.z -= n.kz * e; n.kx -= n.kx * e; n.kz -= n.kz * e; n.kvx = n.kvz = 0; }
    }
  }
  const each = (x, z, r, fn) => { if (enabled) for (const n of npc) if (n.live && Math.abs(n.pos.x - x) < r && Math.abs(n.pos.z - z) < r) fn(n); };
  function clear() { enabled = false; for (const n of npc) n.live = false; for (const p of peds) p.live = false; draw(); }
  return { mine, hail, board, unboard, alight, yellow, take, retire, jackable, hold: n => { n.held = now + .25; }, drag, bail, target, strike, scare, begin, settle, run, get crew() { return crew(); }, get acting() { return acting; }, bank, track, onTrack, shifted, laneTrack, joint, update, touch, each, clear, npc, peds, arcs, links, nodes, clusters, poles, foot, light: g => light(g, now), tick: g => tick(g, now), thin() { if (scale < .45) return false; scale *= .8; return true; }, reset() { scale = 1; }, enable() { enabled = true; }, get C() { return C; } };
}


