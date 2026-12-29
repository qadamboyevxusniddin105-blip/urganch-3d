/* ════════════════════════════════════════════════════════════════════
   14d. Yo'l belgilari. Joyi qo'lda yozilmagan: ko'cha grafidan qoida bilan topiladi (zebra, svetofor, yon ko'cha, bir tomonlama yo'l).
   Katta chorraha oldidagi ko'k taxtada manzil va uning yo'nalishi — u ham graf bo'yicha eng qisqa yo'ldan. Svetofor oldida polosalarga strelka chiziladi.
   Belgi harakatning o'ng chetida turadi va kelayotgan haydovchiga qaraydi. Yaqin belgilar bitta ustunga yig'iladi. Metrda
   ════════════════════════════════════════════════════════════════════ */
const BELGI = {
  size: .9, foot: 2.3, gap: .05, board: [3.1, .5], far: { low: 170, high: 215, board: 290 },
  children: ['urdu', 'urduyangi', 'mamun', 'ranch', 'tibbiyot', 'osiyo'],      // atrofida «bolalar» va 40 km/soat
  // Taxtadagi manzillar: [nomi, o'rni yoki yodgorlik id si, muhimligi]
  manzil: [['Xiva', [-760, 253], 9], ['Aeroport', [81, -760], 8], ['Vokzal', 'vokzal', 9], ['Markaz', 'manguberdi', 7], ['Markaziy bozor', 'bozor', 6], ['UrDU', 'urdu', 6], ["Yoshlar ko'li", 'charxpalak', 5], ['Stadion', 'stadion', 5], ["Amir Temur bog'i", 'temur', 5], ['Oxunbobo masjidi', 'masjid', 5], ['Tibbiyot instituti', 'tibbiyot', 4], ['Osiyo universiteti', 'osiyo', 4], ['Dehqon bozori', 'dehqon', 4], ['RANCH universiteti', 'ranch', 4], ["Ma'mun universiteti", 'mamun', 3], ['Darital', 'darital', 3], ["To'maris Nur", 'tomaris', 3], ['Hokimlik', 'hokimiyat', 3], ['Teatr', 'teatr', 3], ['IT Park', 'itpark', 2]],
  cells: ['asosiy', 'yolbering', 'stop', 'kirish', 'v60', 'v40', 'toxtash', 'ongdan', 'piyoda', 'piyodaL', 'joy', 'birtomon', 'bolalar', 'svetofor', 'orqaO', 'orqaU', 'orqaP', 'orqaK', 'orqaR', 'temir'],
  back: { asosiy: 'orqaR', yolbering: 'orqaP', piyoda: 'orqaK', piyodaL: 'orqaK', joy: 'orqaK', birtomon: 'orqaK', bolalar: 'orqaU', svetofor: 'orqaU' },
};
/* Belgilar surati: har katak 100×100 birlik */
function belgiAtlas(px) {
  const N = 8, rows = 4, c = canvasOf(px * N, px * rows), g = c.getContext('2d'), red = '#c8202a', blue = '#1560b4', white = '#f7f7f4', ink = '#17191c', gray = '#8d9497';
  const disc = (r, col, x = 50, y = 50) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, poly = (col, ...p) => { g.fillStyle = col; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill(); };
  const soft = (col, w, ...p) => { poly(col, ...p); g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); }, sq = (col, e, r = 7) => { g.fillStyle = col; g.beginPath(); g.roundRect(e, e, 100 - 2 * e, 100 - 2 * e, r); g.fill(); }, line = (col, w, ...p) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); };
  const text = (t, size, y = 53, col = ink) => { g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${size}px Rubik, Arial, sans-serif`; g.fillText(t, 50, y); };
  const man = (x, y, s, col = ink) => { g.save(); g.translate(x, y); g.scale(s, s); disc(6.2, col, 1, -27); line(col, 9, [0, -15], [-2, 5]); line(col, 6.5, [-2, 5], [-6, 17], [-15, 28]); line(col, 6.5, [-1, 5], [8, 15], [10, 29]); line(col, 5, [0, -16], [-11, -7], [-14, 2]); line(col, 5, [1, -16], [10, -6], [17, -3]); g.restore(); };
  const xavf = () => { soft(red, 8, [50, 12], [92, 85], [8, 85]); soft(white, 3, [50, 28], [78, 77], [22, 77]); }, kok = () => { disc(47, white); disc(44, blue); }, cheklov = () => { disc(47, red); disc(35, white); };
  const zebra = flip => { sq(white, 3); sq(blue, 6, 5); if (flip) { g.translate(100, 0); g.scale(-1, 1); } soft(white, 4, [50, 17], [84, 80], [16, 80]); man(50, 52, .72); for (let i = 0; i < 4; i++) line(ink, 3.4, [27 + i * 13, 78], [32 + i * 13, 73]); };
  const D = {
    asosiy: () => { soft(white, 4, [50, 5], [95, 50], [50, 95], [5, 50]); soft(ink, 1, [50, 13], [87, 50], [50, 87], [13, 50]); soft('#f4b61a', 2, [50, 17], [83, 50], [50, 83], [17, 50]); }, yolbering: () => { soft(red, 8, [50, 88], [8, 15], [92, 15]); soft(white, 3, [50, 72], [22, 23], [78, 23]); },
    stop: () => { const o = r => Array.from({ length: 8 }, (_, i) => [50 + Math.sin(i * .7854 + .3927) * r, 50 + Math.cos(i * .7854 + .3927) * r]); poly(white, ...o(49)); poly(red, ...o(45)); text('STOP', 31, 52, white); }, kirish: () => { disc(47, white); disc(44, red); g.fillStyle = white; g.fillRect(20, 41, 60, 18); },
    v60: () => { cheklov(); text('60', 45); }, v40: () => { cheklov(); text('40', 45); }, toxtash: () => { disc(47, red); disc(37, blue); line(red, 9, [25, 25], [75, 75]); line(red, 9, [75, 25], [25, 75]); },
    ongdan: () => { kok(); line(white, 11, [31, 31], [58, 58]); poly(white, [76, 76], [72, 42], [42, 72]); }, piyoda: () => zebra(false), piyodaL: () => zebra(true), joy: () => { sq(white, 3); sq(blue, 6, 5); text('P', 72, 54, white); }, birtomon: () => { sq(white, 3); sq(blue, 6, 5); g.fillStyle = white; g.fillRect(42, 40, 16, 44); poly(white, [50, 13], [73, 45], [27, 45]); },
    bolalar: () => { xavf(); man(41, 60, .50); man(60, 58, .56); }, svetofor: () => { xavf(); g.fillStyle = ink; g.beginPath(); g.roundRect(42, 35, 16, 41, 3); g.fill(); disc(5, '#e2242c', 50, 42.5); disc(5, '#f7b81c', 50, 55.5); disc(5, '#1fa34a', 50, 68.5); },
    orqaO: () => disc(47, gray), orqaU: () => soft(gray, 8, [50, 12], [92, 85], [8, 85]), orqaP: () => soft(gray, 8, [50, 88], [8, 15], [92, 15]), orqaK: () => sq(gray, 3), orqaR: () => soft(gray, 4, [50, 5], [95, 50], [50, 95], [5, 50]), temir: () => { g.fillStyle = '#a4abae'; g.fillRect(0, 0, 100, 100); },
  };
  BELGI.cells.forEach((n, i) => { g.save(); g.scale(px / 100, px / 100); g.translate(i % N * 100, (i / N | 0) * 100); g.beginPath(); g.rect(0, 0, 100, 100); g.clip(); D[n](); g.restore(); });
  const t = pixelTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return { t, uv: n => { const i = BELGI.cells.indexOf(n); return [i % N / N, 1 - ((i / N | 0) + 1) / rows, 1 / N, 1 / rows]; } };
}
let belgilar = null;
function buildBelgilar() {
  const B = BELGI, { arcs, nodes, track, onTrack } = traffic, low = quality.tex < 1, posts = [], boards = [], arrows = new FlatLayer(1);
  const feet = ROADS.filter(r => (r.cls === 7 || r.cls === 9) && r.pts.length > 1), cellOf = (x, z) => Math.floor(x / 10) * 997 + Math.floor(z / 10), footGrid = new Map(); for (const r of feet) for (let i = 1; i < r.pts.length; i++) { const [a, b] = [r.pts[i - 1], r.pts[i]]; for (let u = Math.floor((Math.min(a[0], b[0]) - 1) / 10); u <= Math.floor((Math.max(a[0], b[0]) + 1) / 10); u++) for (let v = Math.floor((Math.min(a[1], b[1]) - 1) / 10); v <= Math.floor((Math.max(a[1], b[1]) + 1) / 10); v++) { const k = u * 997 + v; (footGrid.get(k) ?? footGrid.set(k, []).get(k)).push([a, b, (r.cls === 9 ? 1.8 : 1.1) * M]); } }
  const onFoot = (x, z) => (footGrid.get(cellOf(x, z)) ?? []).some(([a, b, w]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < w; });
  const free = (x, z, r = .3) => within(x, z, 2) && !onAsphalt(x, z, .3 * M) && !onFoot(x, z) && !YOP.near(x, z, .4 * M) && groundAt(x, z, 0) >= 0 && !pushOut(x, z, r * M, 0, 2.2 * M).hit;
  const cache = new Map(), line = a => { let t = cache.get(a); if (!t) cache.set(a, t = track(a.dir > 0 ? a.link.pts : [...a.link.pts].reverse())); return t; };
  const fromEnd = a => d => { const t = line(a), q = onTrack(t, t.len - d, {}); return d > t.len || d < 0 ? null : q; }, fromStart = a => d => { const t = line(a); return d > t.len || d < 0 ? null : onTrack(t, d, {}); };

  /* Taxtaga kelayotgan haydovchi ko'zini to'sadigan joy */
  const hides = (x, z, nx, nz) => boards.some(b => { const u = (x - b.x) * b.nx + (z - b.z) * b.nz, v = (x - b.x) * b.nz - (z - b.z) * b.nx; return nx * b.nx + nz * b.nz > .7 && u > -1 * M && u < 20 * M && Math.abs(v) < 2.6 * M; });
  /* 26 metrdan kelayotgan haydovchi bilan belgi orasiga daraxt shoxi kirganmi: wide — belgi yarim eni (metr), k — shoxning hisobga olinadigan ulushi */
  const leafy = (x, z, nx, nz, wide, k) => { const ex = (nx * 26 - nz * 3.5) * M, ez = (nz * 26 + nx * 3.5) * M, L = ex * ex + ez * ez; return TREES.some(([a, b, r]) => { const dx = a - x, dz = b - z; if (Math.abs(dx) > 12 || Math.abs(dz) > 12) return false; const t = clamp((dx * ex + dz * ez) / L, 0, .9); return Math.hypot(dx - ex * t, dz - ez * t) < r * k + wide * (1 - t) * M; }); };
  /* 22 metrdan kelayotgan haydovchi bilan belgi orasida ustun yoki daraxt tanasi bormi */
  const veiled = (x, z, nx, nz, side) => { const ex = nx * 22 - nz * 3.5 * side, ez = nz * 22 + nx * 3.5 * side; for (let k = 1; k < 13; k++) if (pushOut(x + ex * k / 14 * M, z + ez * k / 14 * M, .3 * M, 0, 2.6 * M).hit) return true; return false; };
  /* Ustun qo'yish. at(d) — yo'l o'qidagi nuqta va harakat yo'nalishi, d — birlikda; tries — d ga qo'shimchalar (metr); side: 1 — o'ng, −1 — chap chet; turn: −1 — belgi teskari kelayotganga qaraydi */
  function put(at, d, w, list, { side = 1, turn = 1, tries = [0, 1, -1, 2, 3, 4.5, 6, 8], outs = [.6, .95, 1.4, 1.9] } = {}) {
    for (const strict of [true, false]) for (const e of tries) { const q = at(d + e * M); if (!q) continue; const nx = -q.dx * turn, nz = -q.dz * turn; for (const o of outs) {
      const k = side * (w / 2 + o) * M, x = q.x - q.dz * k, z = q.z + q.dx * k, mate = posts.find(p => Math.hypot(p.x - x, p.z - z) < 3 * M && p.nx * nx + p.nz * nz > .85 && p.list.length + list.length <= 3 && !p.base);
      if (mate) { for (const n of list) if (!mate.list.includes(n)) mate.list.push(n); return mate; } if (!free(x, z) || hides(x, z, nx, nz) || strict && (veiled(x, z, nx, nz, side) || leafy(x, z, nx, nz, .4, .7)) || posts.some(p => Math.hypot(p.x - x, p.z - z) < 1.6 * M)) continue;
      const p = { x, z, nx, nz, list: [...list] }; posts.push(p); addCollider(x, z, .16 * M, .16 * M, 0, -.1, 2.4 * M, 'thin'); return p; } }
    return null;
  }
  const far = (x, z, nx, nz, name, r) => !posts.some(p => p.list.includes(name) && Math.hypot(p.x - x, p.z - z) < r && p.nx * nx + p.nz * nz > .5);

  /* ── Svetoforli chorrahalar: chiqishlar, manzillar taxtasi, polosa strelkalari ── */
  const index = new Map(nodes.map((n, i) => [n, i])), into = nodes.map(() => []); for (const a of arcs) if (!a.link.deep) into[index.get(a.to)].push(a);
  const COST = CITY_CONFIG.nav.cost, routes = B.manzil.map(([name, at, rank]) => {      // manzildan orqaga: har tugundan masofa
    const [x, z] = typeof at === 'string' ? (l => [l.x, l.z])(CITY_CONFIG.landmarks.find(l => l.id === at)) : at, D = new Float64Array(nodes.length).fill(1e9), heap = []; let best = -1, far = 1e9;
    nodes.forEach((n, i) => { const d = Math.hypot(n.x - x, n.z - z); if (d < far && into[i].some(a => a.link.cls <= 4)) { far = d; best = i; } });
    const push = (d, i) => { let k = heap.push([d, i]) - 1; while (k) { const p = k - 1 >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } }, pop = () => { const top = heap[0], end = heap.pop(); if (heap.length) { heap[0] = end; for (let k = 0; ;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[k][0] <= heap[c][0]) break; [heap[k], heap[c]] = [heap[c], heap[k]]; k = c; } } return top; };
    D[best] = 0; push(0, best); while (heap.length) { const [d, i] = pop(); if (d > D[i]) continue; for (const a of into[i]) { const j = index.get(a.from), e = d + a.link.len * COST[Math.min(5, a.link.cls)]; if (e < D[j]) { D[j] = e; push(e, j); } } }
    return { name, rank, x, z, to: n => D[index.get(n)] };
  });
  /* Chorrahadan chiqadigan yo'llar: burilish burchagi bilan (t > 0 — chapga) */
  function exits(a) { const id = a.to.cluster, seen = new Set([a.to]), q = [[a.to, 0]], out = []; for (const [n, d] of q) for (const b of n.out) { if (b.link === a.link) continue; if (id >= 0 && b.to.cluster === id) { if (!seen.has(b.to)) { seen.add(b.to); q.push([b.to, d + b.link.len]); } } else { const t = wrap(b.h0 - a.h1); if (b.link.cls <= 4 && b.link.len > 1.5 && Math.abs(t) < 2.4) out.push({ b, d, way: t > .6 ? 'chap' : t < -.6 ? 'ong' : 'tik' }); } } return out; }
  const short = s => { s = s.replace(" ko'chasi", " ko'ch."); return s.length > 20 ? s.replace(/^(\S)\S+ /, '$1. ') : s; };
  const armArc = (J, arm) => arcs.find(a => a.signal?.c.J === J && Math.hypot(arm.end[0] - a.to.x, arm.end[1] - a.to.z) < .3 && Math.cos(Math.atan2(arm.at(.1).dx, arm.at(.1).dz) - a.h1) > .9);
  for (const J of SIGNALS) for (const arm of J.arms) {
    const a = armArc(J, arm); if (!a || !within(arm.end[0], arm.end[1], 20)) continue; const r = arm.r, out = exits(a), at = d => { const q = arm.at(d); let on = false; onAsphalt.over(q.x, q.z, o => { on ||= o === (r.of ?? r); }); return on ? q : null; };
    /* Polosa strelkalari: to'xtash chizig'idan 4 metr orqada */
    const q = at(arm.s + 9 * M), has = w => out.some(e => e.way === w && e.b.link.cls <= 3); if (q && r.cls <= 2 && out.length) for (let k = 0; k < a.lanes; k++) {
      const W = r.oneway ? r.w / a.lanes : r.w / 2 / a.lanes, o = r.w / 2 - (k + .5) * W, right = k === 0, left = k === a.lanes - 1; let ways = ['tik', right && 'ong', left && 'chap'].filter(w => w && has(w)); if (!ways.length) ways = ['chap', 'ong'].filter(has); if (!ways.length || W < 2.4) continue;
      const P = (u, v) => [q.x + (-q.dz * (o + u) + q.dx * v) * M, q.z + (q.dx * (o + u) + q.dz * v) * M], tri = (...p) => arrows.tri(...p.map(c => P(...c))), quad = (...p) => arrows.quad(...p.map(c => P(...c))), only = !ways.includes('tik');
      quad([-.08, 0], [.08, 0], [.08, only ? 2.3 : 3.3], [-.08, only ? 2.3 : 3.3]); if (!only) tri([-.34, 3.2], [.34, 3.2], [0, 5]);
      for (const w of ways) if (w !== 'tik') { const s = w === 'ong' ? 1 : -1, y = only ? 1.0 : .2; quad([-.08 * s, y + .85], [-.08 * s, y + 1.3], [.62 * s, y + 2.05], [.62 * s, y + 1.65]); tri([.55 * s, y + 1.25], [.55 * s, y + 2.45], [1.12 * s, y + 1.95]); }
    }
    if (r.cls > 1) continue;
    /* Taxta: har yo'nalishga eng muhim manzil, joy qolsa ikkinchisi */
    const rows = { chap: [], tik: [], ong: [] }; for (const T of routes) { if (Math.abs(wrap(Math.atan2(T.x - a.to.x, T.z - a.to.z) - a.h1)) > 2) continue; let best = 1e9, way = null; for (const e of out) { const c = e.d + e.b.link.len + T.to(e.b.to); if (c < best) { best = c; way = e.way; } } if (!way || best < 45 || best > 1e8 || T.to(a.from) + 1 < a.link.len + best) continue; rows[way].push({ ...T, d: best }); }
    let lines = []; for (const w of ['tik', 'chap', 'ong']) { const l = rows[w].sort((p, q) => q.rank - p.rank || p.d - q.d); if (l.length) lines.push([w, l[0].name, l[0].rank + 20]); else { const e = out.find(e => e.way === w && e.b.link.cls <= 2 && e.b.link.name && e.b.link.name !== r.name); if (e) lines.push([w, short(e.b.link.name), 19]); } for (const x of l.slice(1, 3)) lines.push([w, x.name, x.rank]); }
    lines = lines.sort((p, q) => q[2] - p[2]).slice(0, 4); if (lines.length > 1) { const O = ['tik', 'chap', 'ong']; lines.sort((p, q) => O.indexOf(p[0]) - O.indexOf(q[0]) || q[2] - p[2]);
      search: for (const k of [1, .75, .5, 0]) for (const e of [38, 34, 42, 30, 46, 50, 26, 56, 62, 22]) { const q = at(arm.s + e * M); if (!q) continue; for (const o of [2.3, 2.7, 3.2, 3.8]) { const P = u => [q.x - q.dz * (r.w / 2 + o + u) * M, q.z + q.dx * (r.w / 2 + o + u) * M], ends = [P(-1.2), P(1.2)]; if (!ends.every(p => free(...p, .25)) || pushOut(...P(0), 1.1 * M, 2.4 * M, 4 * M).hit) continue;
        if (k && leafy(...P(0), -q.dx, -q.dz, 1.4, k)) continue;
        const [x, z] = P(0); boards.push({ x, z, nx: -q.dx, nz: -q.dz, lines, ends }); for (const p of ends) { addCollider(...p, .18 * M, .18 * M, 0, -.1, 4.4 * M, 'thin'); posts.push({ x: p[0], z: p[1], nx: -q.dx, nz: -q.dz, list: [], base: 1 }); } break search; } }
    }
    if (a.link.name) put(at, arm.s + 78 * M, r.w, ['svetofor'], { tries: [0, 4, -4, 8, -8, 14] });
  }

  /* ── Piyodalar o'tish joyi: har harakat yo'nalishida zebradan oldin ── */
  const marks = SIGNALS.flatMap(J => J.zebras.map(({ r, at, mid }) => at(mid))), cross = feet.filter(r => r.cls === 9);
  for (const a of arcs) { const l = a.link; if (l.cls > 4 || l.high || l.deep || l.len < .5) continue; const t = line(a), hits = [];
    for (let i = 1; i < t.n; i++) { const x = t.p[i * 2 - 2], z = t.p[i * 2 - 1], ux = t.p[i * 2] - x, uz = t.p[i * 2 + 1] - z, L = Math.hypot(ux, uz) || 1;
      for (const r of cross) for (let k = 1; k < r.pts.length; k++) { const c = r.pts[k - 1], vx = r.pts[k][0] - c[0], vz = r.pts[k][1] - c[1], D = ux * vz - uz * vx; if (Math.abs(D) < 1e-6) continue; const s = ((c[0] - x) * vz - (c[1] - z) * vx) / D, u = ((c[0] - x) * uz - (c[1] - z) * ux) / D; if (s >= 0 && s < 1 && u >= 0 && u <= 1) hits.push(t.c[i - 1] + s * L); }
      for (const m of marks) { const s = ((m.x - x) * ux + (m.z - z) * uz) / L; if (s >= 0 && s < L && Math.abs((m.x - x) * uz - (m.z - z) * ux) / L < .12) hits.push(t.c[i - 1] + s); } }
    for (const s of hits) { const at = d => { const q = onTrack(t, clamp(s - d, 0, t.len), {}); q.x -= q.dx * Math.max(0, d - s); q.z -= q.dz * Math.max(0, d - s); return q; }; put(at, 2.7 * M, l.w, ['piyoda'], { tries: [0, .7, 1.4, 2.2, 3.2, 4.5, -.6] }); if (l.oneway && a.lanes > 1) put(at, 2.7 * M, l.w, ['piyodaL'], { side: -1, tries: [0, .7, 1.4, 2.2], outs: [.5, .8] }); }
  }

  /* ── Yon ko'cha va bir tomonlama yo'l ── */
  const dual = a => { const q = onTrack(line(a), line(a).len / 2, {}); let k = false; for (const s of [-1, 1]) for (let d = .6; d < 7; d += .5) onAsphalt.over(q.x - q.dz * s * d, q.z + q.dx * s * d, (o, ux, uz) => { k ||= o.oneway && o.cls < 4 && ux * q.dx + uz * q.dz < -.7; }); return k; };
  for (const a of arcs) {
    const l = a.link, n = a.to, w = l.w; if (l.cls > 4 || l.high || l.deep) continue;
    if (n.cluster < 0 && n.cars > 2 && l.len > (l.cls > 3 ? 20 : 5)) {      // svetoforsiz chorraha: kichik ko'chadan chiquvchi yo'l beradi
      const big = n.ends.filter(([o]) => o !== l && o.car && o.cls < l.cls), top = Math.min(...big.map(([o]) => o.cls)); if (big.length > 1 && top <= (l.cls > 3 ? 1 : 2)) { const half = Math.max(...big.map(([o]) => o.w)) / 2; put(fromEnd(a), (half + 1.4) * M, w, [l.cls > 3 && top === 0 ? 'stop' : 'yolbering'], { tries: [0, .8, 1.6, 2.4, 3.4, 5, 7], outs: [.5, .8, 1.2] }); }
    }
    if (l.oneway && l.cls <= 3 && l.len > 9) {
      const goes = exits(a).some(e => e.way === 'tik' && e.b.link.oneway); if (!goes && n.cars > 2) for (const side of [-1, 1]) if (put(fromEnd(a), n.rad + 2 * M, w, ['kirish'], { side, turn: -1, tries: [0, 1, 2, 3, 5] })) break;
      if (a.from.cars > 2 && !dual(a) && !into[index.get(a.from)].some(b => b.link.oneway && Math.abs(wrap(a.h0 - b.h1)) < .7)) put(fromStart(a), a.from.rad + 5 * M, w, ['birtomon']);
    }
  }

  /* ── Chorrahadan keyin: asosiy yo'l va tezlik; katta ko'chalarda to'xtash taqiqi; o'quv yurtlari yonida bolalar ── */
  for (const a of arcs) { const l = a.link; if (l.cls > 2 || l.high || l.deep || a.from.cluster < 0 || a.to.cluster === a.from.cluster || l.len < 8) continue; const q = fromStart(a)(Math.min(l.len * .6, 20 * M)); if (far(q.x, q.z, -q.dx, -q.dz, l.cls < 2 ? 'v60' : 'v40', 45)) put(fromStart(a), Math.min(l.len * .6, 20 * M), l.w, l.cls < 2 ? ['v60', 'asosiy'] : ['v40']); }
  for (const id of B.children) { const m = CITY_CONFIG.landmarks.find(l => l.id === id), near = []; for (const a of arcs) { if (a.link.cls > 2 || a.link.high || a.link.len < 6) continue; const t = line(a); let D = 1e9, s = 0; for (let k = 0; k <= t.len; k += 2) { const q = onTrack(t, k, {}), d = Math.hypot(q.x - m.x, q.z - m.z); if (d < D) { D = d; s = k; } } near.push([D, s, a]); } near.sort((p, q) => p[0] - q[0]); if (!near[0] || near[0][0] > 70) continue;
    const [D, , f] = near[0]; for (const way of [1, -1]) { const hit = near.find(([d, , a]) => d < D + 9 && Math.cos(a.h0 - f.h0) * way > .7); if (hit) put(fromStart(hit[2]), clamp(hit[1] - 32 * M, 2, line(hit[2]).len - 1), hit[2].link.w, ['bolalar', 'v40'], { tries: [0, 2, -2, 5, -5, 9, -9, 14] }); } }
  for (const a of arcs) { const l = a.link; if (l.cls > 1 || l.high || l.deep || l.len < 20 || !CITY_CONFIG.mainRoads.includes(l.name)) continue; const q = fromStart(a)(l.len * .5); if (far(q.x, q.z, -q.dx, -q.dz, 'toxtash', 95)) put(fromStart(a), l.len * .5, l.w, ['toxtash'], { tries: [0, 3, -3, 7, -7] }); }

  /* ── Avtoturargohlar va Yog'du ko'chasidagi to'siq uchlari ── */
  const spot = (x, z, nx, nz, list, base = 0) => { posts.push({ x, z, nx, nz, list, base }); if (!base) addCollider(x, z, .16 * M, .16 * M, 0, -.1, 2.4 * M, 'thin'); };
  for (const u of YOGDU.uylar) { const { t0, d, at } = joyAt(u); spot(...at(t0 - .7, 10.4), -d[1], d[0], ['joy']); } for (const p of YOGDU.uchlar) spot(...p, ['ongdan'], .47);
  { const l = CITY_CONFIG.landmarks.find(q => q.id === 'darital'), [[x, z]] = front('darital', [[3.6, 36.9]]); spot(x, z, Math.sin(l.rot * DEG), Math.cos(l.rot * DEG), ['joy']); }

  /* ── Chizish: 125 birlikli bo'lakda bitta mesh ── */
  const { t: map, uv } = belgiAtlas(low ? 96 : 160), mat = (map, extra) => new THREE.MeshLambertMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: .10, userData: { tun: 4.2, pane: false }, ...extra });
  const signs = mat(map, { alphaTest: .5 }), steel = uv('temir'), dot = [steel[0] + steel[2] / 2, steel[1] + steel[3] / 2, 0, 0], tiles = new Map(), tile = (kind, x, z) => { const u = Math.floor(x / CHUNK), v = Math.floor(z / CHUNK), k = kind + u * 997 + ',' + v; return tiles.get(k) ?? tiles.set(k, { kind, x: (u + .5) * CHUNK, z: (v + .5) * CHUNK, p: [], n: [], u: [] }).get(k); };
  const face = (T, o, r, up, w, h, n, [a, b, c, d]) => { for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { T.p.push(o[0] + (r[0] * w * (s - .5) + up[0] * h * t) * M, o[1] + (r[1] * w * (s - .5) + up[1] * h * t) * M, o[2] + (r[2] * w * (s - .5) + up[2] * h * t) * M); T.n.push(...n); T.u.push(a + c * s, b + d * t); } }, UP = [0, 1, 0];
  const pole = (T, x, z, y0, y1, e) => { for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) face(T, [x + a * e / 2 * M, y0 * M, z + b * e / 2 * M], [b, 0, -a], UP, e, y1 - y0, [a, 0, b], dot); };
  const S = B.size, C = S + B.gap; for (const p of posts) { if (!p.list.length) continue; const T = tile('b', p.x, p.z), { nx, nz } = p, base = p.base ?? 0, foot = base ? 1.1 : B.foot, r = [nz, 0, -nx], put = (d, y, n, q, r) => face(T, [p.x + nx * d * M, y * M, p.z + nz * d * M], r, UP, S, S, n, uv(q));
    pole(T, p.x, p.z, base, foot + p.list.length * C - .1, .07); p.list.forEach((name, i) => { const y = foot + (p.list.length - 1 - i) * C; put(.06, y, [nx, .15, nz], name, r); put(.045, y, [-nx, 0, -nz], B.back[name] ?? 'orqaO', [-nz, 0, nx]); }); }
  if (boards.length) {
    const [W, H] = B.board, cols = 6, rows = Math.ceil(boards.length / cols), cw = low ? 224 : 340, k = cw / W, ch = Math.ceil((4 * H + .16) * k), c = canvasOf(cols * cw, rows * ch), g = c.getContext('2d');
    boards.forEach((b, i) => { const h = b.lines.length * H + .16, x0 = i % cols * cw, y0 = (i / cols | 0) * ch; g.save(); g.translate(x0, y0); g.scale(k, k); g.fillStyle = '#f7f7f4'; g.fillRect(0, 0, W, h); g.fillStyle = '#1558a6'; g.beginPath(); g.roundRect(.035, .035, W - .07, h - .07, .07); g.fill(); g.fillStyle = g.strokeStyle = '#ffffff'; g.lineWidth = .06; g.textBaseline = 'middle'; g.textAlign = 'left';
      b.lines.forEach(([way, name], j) => { const y = .08 + (j + .5) * H; if (!j || b.lines[j - 1][0] !== way) { g.save(); g.translate(.32, y); g.rotate(way === 'tik' ? 0 : way === 'ong' ? Math.PI / 2 : -Math.PI / 2); g.beginPath(); g.moveTo(0, .17); g.lineTo(0, -.05); g.stroke(); g.beginPath(); g.moveTo(0, -.19); g.lineTo(.13, 0); g.lineTo(-.13, 0); g.fill(); g.restore(); if (j) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(.10, .08 + j * H - .008, W - .2, .016); g.fillStyle = '#ffffff'; } } g.font = '600 .3px Rubik, Arial, sans-serif'; g.fillText(name, .60, y + .01, W - .72); }); g.restore();
      const T = tile('t', b.x, b.z), P = tile('b', b.x, b.z), r = [b.nz, 0, -b.nx], y = 2.45, u = [x0 / c.width, 1 - (y0 + h * k) / c.height, cw / c.width, h * k / c.height]; face(T, [b.x + b.nx * .08 * M, y * M, b.z + b.nz * .08 * M], r, UP, W, h, [b.nx, .15, b.nz], u); face(P, [b.x + b.nx * .06 * M, y * M, b.z + b.nz * .06 * M], [-b.nz, 0, b.nx], UP, W, h, [-b.nx, 0, -b.nz], dot); for (const [x, z] of b.ends) pole(P, x, z, 0, y + h, .10); });
    const t = pixelTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; const m = mat(t); for (const T of tiles.values()) if (T.kind === 't') T.mat = m;
  }
  for (const T of tiles.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(T.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T.u, 2)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, T.mat ?? signs); m.name = 'yolbelgi'; m.castShadow = !low; m.matrixAutoUpdate = false; scene.add(m); cullables.push({ mesh: m, x: T.x, z: T.z, far: T.kind === 't' ? B.far.board : low ? B.far.low : B.far.high }); }
  arrows.addTo(-9.95, '#f3f1e8', null, 280);
  return { posts, boards };
}
