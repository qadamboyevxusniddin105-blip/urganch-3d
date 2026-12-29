/* ════════════════════════════════════════════════════════════════════
   11b. Piyoda yo'laklari grafi
   Yo'lning har ochiq yonidagi trotuar — alohida chiziq. Ikki qarama-qarshi qatnov orasidagi ajratgich, aylanma ichi va
   chorraha ichi trotuar emas. Chorraha atrofida trotuar uchlari halqa bo'lib tizilgan: qo'shni ikki uch orasida yo burchak bor,
   yo ko'cha. Katta ko'cha (BIG va undan yuqori) faqat svetofordagi zebradan, mashinalarga qizil yonganda kesib o'tiladi
   ════════════════════════════════════════════════════════════════════ */
function footGraph({ links, nodes, arcs, clusters, track, shifted, onTrack, band, bank, tick }) {
  const BIG = 3, PACE = 1.6, C = 4, grid = new Map(), q = {}, weight = CITY_CONFIG.traffic.walkWeight;      // PACE — zebradagi eng sekin qadam, m/s
  for (const l of links) if (l.car && !l.deep && !l.high) for (let i = 1; i < l.pts.length; i++) {
    const [a, b] = [l.pts[i - 1], l.pts[i]], h = l.w / 2 * M, dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, g = { l, ax: a[0], az: a[1], dx, dz, q: 1 / (L * L), ux: dx / L, uz: dz / L, h2: h * h }, far = h + C * .7072;
    for (let x = Math.floor((Math.min(a[0], b[0]) - h) / C); x <= Math.floor((Math.max(a[0], b[0]) + h) / C); x++) for (let z = Math.floor((Math.min(a[1], b[1]) - h) / C); z <= Math.floor((Math.max(a[1], b[1]) + h) / C); z++) {
      if (Math.abs(((x + .5) * C - a[0]) * g.uz - ((z + .5) * C - a[1]) * g.ux) > far) continue;      // qiya yo'l katakka tegmaydi
      const k = x * 9973 + z; (grid.get(k) ?? grid.set(k, []).get(k)).push(g);
    }
  }
  /* Nuqta qaysi yo'llarning asfalti ustida: fn(yo'l, yo'nalishi) */
  function over(x, z, fn) {
    const cell = grid.get(Math.floor(x / C) * 9973 + Math.floor(z / C)); if (!cell) return;
    for (let i = 0; i < cell.length; i++) { const g = cell[i], u = x - g.ax, v = z - g.az; let t = (u * g.dx + v * g.dz) * g.q; t = t < 0 ? 0 : t > 1 ? 1 : t; const e = u - g.dx * t, f = v - g.dz * t; if (e * e + f * f < g.h2) fn(g.l, g.ux, g.uz); }
  }
  const along = (t, step, fn) => { for (let k = 0, n = Math.max(1, Math.ceil(t.len / step)); k <= n; k++) { onTrack(t, t.len * k / n, q); fn(q.x, q.z, q.dx, q.dz, t.len * k / n); } };
  const slice = (t, s0, s1) => { const o = [], a = onTrack(t, s0, {}), b = onTrack(t, s1, {}); o.push([a.x, a.z]); for (let i = 1; i < t.n - 1; i++) if (t.c[i] > s0 + .02 && t.c[i] < s1 - .02) o.push([t.p[i * 2], t.p[i * 2 + 1]]); o.push([b.x, b.z]); return track(o); };
  const outward = (l, n) => { const p = l.a === n ? l.pts : [...l.pts].reverse(), L = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) || 1; return [(p[1][0] - p[0][0]) / L, (p[1][1] - p[0][1]) / L]; };

  /* ── Chorrahalar: svetoforli chorraha zebralarigacha bitta tugun bo'lib yig'iladi ── */
  const home = new Map(), hubs = [], inner = new Set(), cuts = new Map(), cutKey = (l, n) => l.id * 2 + +(l.b === n), sidesOf = (l, n) => cuts.get(cutKey(l, n)) ?? n.prad; links.forEach((l, i) => { l.id = i; });
  for (const c of clusters) {
    const sig = arcs.filter(a => a.signal?.c === c); if (!sig.length) continue;
    const hub = { nodes: new Set(c.nodes), legs: [], drawn: !!c.J }; hubs.push(hub); for (const n of c.nodes) home.set(n, hub);
    const starts = c.J ? c.J.legs.map(g => { const e = g.at(.1), E = c.nodes.find(n => Math.hypot(n.x - g.end[0], n.z - g.end[1]) < .3), l = E?.ends.map(([l]) => l).find(l => { const u = outward(l, E); return l.car && u[0] * -e.dx + u[1] * -e.dz > .9; }); return l && [E, l, g.zd]; }).filter(Boolean)
      : c.nodes.flatMap(n => n.ends.filter(([l]) => l.car && l.cls <= BIG && !(hub.nodes.has(l.a) && hub.nodes.has(l.b))).map(([l]) => [n, l, n.prad + .35]));
    for (const [E, first, zd] of starts) {
      const own = sig.find(a => a.link === first && a.to === E), out = outward(first, E), leg = { links: [first], out, sig: [] }; let n = E, l = first, d = zd;
      while (d > l.len - .35) { const m = l.a === n ? l.b : l.a, u = outward(l, m); if (home.has(m) && home.get(m) !== hub) break; const nx = m.ends.map(([k]) => k).filter(k => k.car && k !== l && !hub.nodes.has(k.a === m ? k.b : k.a)).map(k => [k, outward(k, m)]).sort((a, b) => a[1][0] * u[0] + a[1][1] * u[1] - b[1][0] * u[0] - b[1][1] * u[1])[0]; if (!nx || nx[1][0] * u[0] + nx[1][1] * u[1] > -.7) break; inner.add(l); hub.nodes.add(m); home.set(m, hub); d = Math.max(0, d - l.len); n = m; l = nx[0]; leg.links.push(l); }
      cuts.set(cutKey(l, n), Math.max(.05, d));
      // Zebra ikki tomondan bo'sh bo'lsin: shu yo'ldan kelayotganlarga ham, qarshi tomondan shu yo'lga chiqayotganlarga ham qizil
      if (own) { leg.sig.push(own.signal); (hub.stops ??= []).push({ arc: own, stop: zd + .95 }); } for (const a of sig) if (Math.sin(a.h1) * out[0] + Math.cos(a.h1) * out[1] > .8 && !leg.sig.includes(a.signal)) leg.sig.push(a.signal);
      if (leg.sig.length) hub.legs.push(leg);
    }
  }
  for (const n of nodes) if (!home.has(n)) { const hub = { nodes: new Set([n]), legs: [] }; home.set(n, hub); hubs.push(hub); }
  for (const l of links) if (l.car && home.get(l.a) === home.get(l.b)) inner.add(l);

  /* ── Yo'laklar: { link, cls, t: [oldinga, orqaga], wid, ends } ── */
  const edges = [];
  function open(l, s) {                             // yo'lning shu yonida trotuar bormi: 1 — bor, 0 — yo'q, .5 — keng ajratgich (faqat kutish orolchasi)
    if (l.high) return 1; if (bank(l) === s) return 0;
    const ring = CITY_CONFIG.roundabouts.find(r => l.oneway && l.pts.every(p => Math.abs(Math.hypot(p[0] - r.x, p[1] - r.z) - r.r) < 3)), t = shifted(l, 1, s * (l.w / 2 + .3) * M, sidesOf(l, l.a), sidesOf(l, l.b)); let n = 0, shut = 0, wide = 0;
    along(t, 1, (x, z, dx, dz) => {
      n++; if (ring && Math.hypot(x - ring.x, z - ring.z) < ring.r) { shut++; return; }
      for (let d = .1, hit = false; d < 14 && !hit; d += .3) over(x - dz * s * d, z + dx * s * d, (o, ux, uz) => { const k = ux * dx + uz * dz; if (hit || o === l) return; if (l.cls <= BIG && l.oneway && o.oneway && o.cls <= BIG && k < -.55) { hit = true; d < 5 ? shut++ : wide++; } else if (o.cls <= 4 && d < 1.7 && Math.abs(k) > .8) { hit = true; shut++; } });
    });
    return shut > n * .35 ? 0 : shut + wide > n * .5 ? .5 : 1;
  }
  /* Chiziqning katta ko'chaga kirmagan bo'lagi; o'rtasidan ko'cha o'tgan bo'lsa null */
  function dry(t, own, all = false) {
    const free = []; let n = 0; along(t, .25, (x, z, dx, dz, s) => { let hit = false; over(x, z, o => { hit ||= o !== own && (all || o.cls <= BIG); }); if (!hit) free.push([n, s]); n++; });
    return !free.length ? [] : free.at(-1)[0] - free[0][0] === free.length - 1 ? [free[0][1], free.at(-1)[1]] : null;
  }
  /* Yo'lak ajratgich ustidami: ikki yonida qarama-qarshi qatnov */
  function between(t) {
    let n = 0, m = 0; along(t, 1, (x, z, dx, dz) => { n++; const side = [1, -1].map(s => { let u = null; for (let d = 0; d < 5 && !u; d += .3) over(x - dz * s * d, z + dx * s * d, (o, ux, uz) => { if (o.cls <= BIG && o.oneway) u ??= [ux, uz, d]; }); return u; }); if (side[0] && side[1] && side[0][0] * side[1][0] + side[0][1] * side[1][1] < -.55 && side[0][2] + side[1][2] < 5.5) m++; });
    return m > n * .5;
  }
  for (const l of links) {
    l.feet = []; if (l.deep || l.verge || l.cls === 8 || inner.has(l)) continue;      // verge — chetida trotuar o'rniga panjarali maysa
    const add = (t, wid, isle = false) => {
      let tight = false; if (!l.high) along(t, 1, (x, z, dx, dz) => { for (const s of [wid, -wid]) over(x - dz * s * M, z + dx * s * M, o => { tight ||= o.cls <= BIG; }); }); if (tight) wid = Math.min(wid, .25);      // yo'l chetiga taqalgan yo'lakda qator bo'lib yuriladi
      const e = { link: l, cls: l.cls, wid, isle, t: [t, null], ends: [null, null] }; if (!isle) l.feet.push(e); edges.push(e);
    };
    if (l.car) for (const s of [1, -1]) {
      const k = open(l, s); if (!k) continue; const t = shifted(l, 1, s * band(l)[0] * M, sidesOf(l, l.a), sidesOf(l, l.b)), d = l.high ? [0, t.len] : dry(t, l); if (!d?.length || d[1] - d[0] < .05) continue;
      add(d[0] > 0 || d[1] < t.len - .01 ? slice(t, ...d) : t, band(l)[1], k < 1);
    }
    else {
      const t = shifted(l, 1, 0, 0, 0), road = [l.a, l.b].map(n => n.cars > 0); if (l.cls === 9 && road[0] && road[1]) continue;      // zebraning ajratgichdagi qismi
      const d = dry(t, l, l.cls === 9); if (!d || between(t)) continue;      // o'rtasidan katta ko'cha o'tgan yo'lak ishlatilmaydi
      let s0 = road[0] ? Math.min(l.a.prad, t.len) : 0, s1 = road[1] ? t.len - Math.min(l.b.prad, t.len) : t.len;
      if (d.length) { s0 = Math.max(s0, d[0]); s1 = Math.min(s1, d[1]); } else if (l.cls === 9) s1 = s0; else continue;
      if (s1 - s0 < .1) { if (road[0] && road[1]) continue; [s0, s1] = road[0] ? [Math.max(0, t.len - .1), t.len] : [0, Math.min(.1, t.len)]; } add(slice(t, s0, s1), band(l)[1]);
    }
  }

  /* ── Halqalar: chorraha atrofidagi trotuar uchlari va ular orasidagi o'tishlar ── */
  for (const e of edges) [e.link.a, e.link.b].forEach((n, i) => { const o = onTrack(e.t[0], i ? e.t[0].len : 0, {}), hub = home.get(n), k = i ? 1 : -1; (hub.ring ??= []).push(e.ends[i] = { edge: e, i, hub, x: o.x, z: o.z, dx: o.dx * k, dz: o.dz * k }); });
  const windows = new Map(), windowOf = gates => {      // hamma tomonga birdan qizil yonib turadigan eng uzun payt, s
    const key = gates.map(g => g.c.id + '.' + g.ph).join(); if (windows.has(key)) return windows.get(key); let best = 0; for (let t = 0; t < 130; t += .25) { let m = 1e9; for (const g of gates) { const [k, r] = tick(g, t); m = Math.min(m, k ? 0 : r); } best = Math.max(best, m); } windows.set(key, best); return best;
  };
  function bridge(A, B, hub) {                      // A va B uch orasidagi yo'l: { pts, cross, gates } yoki null
    const D = A.dx * B.dz - A.dz * B.dx, ways = [[[A.x, A.z], [B.x, B.z]]];
    if (Math.abs(D) > .35) { const u = ((B.x - A.x) * B.dz - (B.z - A.z) * B.dx) / D, v = ((B.x - A.x) * A.dz - (B.z - A.z) * A.dx) / D; if (u > .1 && v > .1 && u < 9 && v < 9) ways.unshift([[A.x, A.z], [A.x + A.dx * u, A.z + A.dz * u], [B.x, B.z]]); }
    let best = null;
    for (const pts of ways) {
      const t = track(pts), big = new Set(); let wet = 0, n = 0, shut = false; if (t.len > 16) continue;
      along(t, .2, (x, z) => { n++; let hit = false; over(x, z, l => { hit = true; if (l.cls <= BIG) big.add(l); }); wet += hit; if (YOP.inside(x, z)) shut = true; }); if (shut) continue;
      let gates = null; const road = wet / n * t.len;
      if (big.size && road > .35) {
        const legs = hub.legs.filter(g => g.links.some(l => big.has(l))); if (![...big].every(l => legs.some(g => g.links.includes(l))) || legs.some(g => g.out[0] * legs[0].out[0] + g.out[1] * legs[0].out[1] < .75)) continue;
        gates = [...new Set(legs.flatMap(g => g.sig))]; if (!gates.length || t.len / (PACE * M) + 1.2 > windowOf(gates)) continue;
      }
      const o = { t: [t, null], cross: road > .6, gates, road, cost: gates ? 2 : road > .6 ? 1 : 0 }; if (!best || o.cost < best.cost) best = o;
    }
    return best;
  }
  for (const hub of hubs) {
    const r = hub.ring ??= []; if (r.length < 2) continue; let x = 0, z = 0; for (const n of hub.nodes) { x += n.x; z += n.z; } x /= hub.nodes.size; z /= hub.nodes.size;
    r.sort((a, b) => Math.atan2(a.x - x, a.z - z) - Math.atan2(b.x - x, b.z - z)); r.forEach((e, i) => { e.k = i; }); hub.gaps = r.map((e, i) => r.length === 2 && i ? null : bridge(e, r[(i + 1) % r.length], hub));
  }
  // Hech qayoqqa olib bormaydigan mayda orolchalar o'chiriladi
  const root = new Map(edges.map(e => [e, e])), find = e => { while (root.get(e) !== e) { root.set(e, root.get(root.get(e))); e = root.get(e); } return e; }, size = new Map();
  for (const h of hubs) h.gaps?.forEach((g, i) => { if (g) root.set(find(h.ring[i].edge), find(h.ring[(i + 1) % h.ring.length].edge)); });
  for (const e of edges) size.set(find(e), (size.get(find(e)) ?? 0) + e.t[0].len); for (const e of edges) if (size.get(find(e)) < 14) e.link.feet = e.link.feet.filter(k => k !== e);

  const flip = o => o.t[1] ??= (t => track(Array.from({ length: t.n }, (_, i) => [t.p[(t.n - 1 - i) * 2], t.p[(t.n - 1 - i) * 2 + 1]])))(o.t[0]);
  /* i — yo'lak chizig'i bo'ylab oldinga (0) yoki orqaga (1) yurish */
  const lane = (e, i) => ({ t: i ? flip(e) : e.t[0], link: e.link, wid: e.wid, edge: e, way: i, to: e.ends[i ? 0 : 1] });
  /* Uchga yetganda davomi: bo'laklar ro'yxati, yo'l bo'lmasa null (orqaga qaytadi) */
  function next(end, random) {
    const { ring, gaps } = end.hub, n = ring.length, list = [], w = []; let sum = 0; if (!gaps) return null;
    for (const d of [1, -1]) { const path = []; let i = end.k, jumps = 0; for (let k = 1; k < n; k++) {
      const j = d > 0 ? i : (i - 1 + n) % n, g = gaps[j]; if (!g) break; path.push([g, d < 0]); jumps += +g.cross; i = (i + d + n) % n; const e = ring[i]; if (e.edge === end.edge && e.i === end.i) break; if (e.edge.isle) continue;
      sum += (weight[e.edge.cls] || .3) * ([1, .55, .12, .02][jumps] ?? 0) * (e.edge.link === end.edge.link ? .3 : 1) + 1e-6; w.push(sum); list.push([[...path], e]);
    } }
    if (!list.length) return null; const r = random() * sum, [path, e] = list[Math.max(0, w.findIndex(v => v >= r))];
    return [...path.map(([g, back]) => ({ t: back ? flip(g) : g.t[0], link: end.edge.link, wid: g.gates ? 1.15 : .45, cross: g.cross, gates: g.gates })).filter(s => s.t.len > .04), lane(e.edge, e.i)];
  }
  return { edges, hubs, lane, next, PACE };
}
