/* ════════════════════════════════════════════════════════════════════
   4. To'qnashuv dunyosi
   Keng bosqich: katak-grid + AABB. Aniq bosqich: AABB testi qutining
   o'z (burilgan) koordinatasida — Urganchda ko'p uylar o'qqa qiya turadi.
   ════════════════════════════════════════════════════════════════════ */
const CELL = 16;
const grid = new Map();
const cellKey = (i, j) => (i + 512) * 1024 + (j + 512);
let stamp = 0;

function addCollider(x, z, w, d, rotY, y0, y1, tag) {
  const c = Math.cos(rotY), s = Math.sin(rotY), hw = w / 2, hd = d / 2;
  const ex = Math.abs(c) * hw + Math.abs(s) * hd, ez = Math.abs(s) * hw + Math.abs(c) * hd;
  const o = { x, z, hw, hd, c, s, y0, y1, tag, stamp: 0, minX: x - ex, maxX: x + ex, minZ: z - ez, maxZ: z + ez };
  CITY_CONFIG.colliders.push(o);
  for (let i = Math.floor(o.minX / CELL); i <= Math.floor(o.maxX / CELL); i++)
    for (let j = Math.floor(o.minZ / CELL); j <= Math.floor(o.maxZ / CELL); j++) {
      const k = cellKey(i, j);
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(o);
    }
  return o;
}
function nearby(x, z, r, fn) {
  stamp++;
  for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++)
    for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
      const list = grid.get(cellKey(i, j));
      if (list) for (const o of list) if (o.stamp !== stamp) { o.stamp = stamp; fn(o); }
    }
}
const push = { x: 0, z: 0, nx: 0, nz: 0, hit: false, tag: '' };
/* Doirani (x,z,r) hamma to'siqdan tashqariga suradi */
function pushOut(px, pz, r, y0, y1) {
  push.x = px; push.z = pz; push.nx = push.nz = 0; push.hit = false;
  nearby(px, pz, r + 0.5, o => {
    if (y1 < o.y0 || y0 > o.y1 || o.tag === 'zina' && r < .2) return;      // zinapoya faqat mashinani to'xtatadi
    if (push.x + r < o.minX || push.x - r > o.maxX || push.z + r < o.minZ || push.z - r > o.maxZ) return;
    const dx = push.x - o.x, dz = push.z - o.z;
    const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c;
    let ex = lx - clamp(lx, -o.hw, o.hw), ez = lz - clamp(lz, -o.hd, o.hd), d = ex * ex + ez * ez;
    if (d >= r * r) return;
    if (d > 1e-10) { d = Math.sqrt(d); ex /= d; ez /= d; d = r - d; }
    else if (o.hw - Math.abs(lx) < o.hd - Math.abs(lz)) { d = o.hw - Math.abs(lx) + r; ex = Math.sign(lx) || 1; ez = 0; }
    else { d = o.hd - Math.abs(lz) + r; ex = 0; ez = Math.sign(lz) || 1; }
    const wx = ex * o.c + ez * o.s, wz = -ex * o.s + ez * o.c;
    push.x += wx * d; push.z += wz * d; push.nx += wx; push.nz += wz; push.hit = true; push.tag = o.tag;
  });
  const l = Math.hypot(push.nx, push.nz);
  if (l > 0) { push.nx /= l; push.nz /= l; }
  return push;
}
/* Oyoq ostidagi va bosh ustidagi jismlar: past narsaning ustiga chiqsa bo'ladi, pastak shiftga bosh tegadi */
const post = { top: -1e9, roof: 1e9 };
function column(x, z, y) {
  post.top = -1e9; post.roof = 1e9;
  nearby(x, z, .2, o => {
    if (o.tag === 'zina') return;
    const dx = x - o.x, dz = z - o.z; if (Math.abs(dx * o.c - dz * o.s) > o.hw + .05 || Math.abs(dx * o.s + dz * o.c) > o.hd + .05) return;
    if (o.y1 <= y + .3 * M) post.top = Math.max(post.top, o.y1); else if (o.y0 >= y + 1.2 * M) post.roof = Math.min(post.roof, o.y0);
  });
  return post;
}
function solidAt(x, y, z) {                       // kamera nuri uchun: faqat yirik jismlar
  let hit = false;
  nearby(x, z, 0.05, o => {
    if (hit || o.tag === 'thin' || o.tag === 'zina' || y < o.y0 || y > o.y1) return;
    const dx = x - o.x, dz = z - o.z;
    if (Math.abs(dx * o.c - dz * o.s) < o.hw + 0.08 && Math.abs(dx * o.s + dz * o.c) < o.hd + 0.08) hit = true;
  });
  return hit;
}

/* Tunnel o'qi koordinatasi: t — bo'ylama, s — ko'ndalang. Yer balandligi shundan chiqadi. */
const TUN = (() => {
  const c = CITY_CONFIG.tunnel, dx = c.bx - c.ax, dz = c.bz - c.az, L = Math.hypot(dx, dz);
  const ux = dx / L, uz = dz / L, tz = z => (z - c.az) / uz;
  const T = { ...c, L, ux, uz, rot: Math.atan2(ux, uz), t0: tz(c.roof0), t1: tz(c.roof1) };
  T.toLocal = (x, z) => ({ t: (x - c.ax) * ux + (z - c.az) * uz, s: (x - c.ax) * uz - (z - c.az) * ux });
  T.toWorld = (t, s) => [c.ax + ux * t + uz * s, c.az + uz * t - ux * s];
  T.floor = t => -c.depth * (t < T.t0 ? smooth(0, T.t0 * 0.96, t) : t > T.t1 ? 1 - smooth(T.t1 + (L - T.t1) * 0.04, L, t) : 1);
  return T;
})();
/* Ko'prik o'qi z bo'yicha teng qadamda saqlanadi, burchaklari silliqlangan. s — o'qdan sharqqa siljish */
const OTP = (() => {
  const c = CITY_CONFIG.overpass, A = c.axis, D = 2, n = (c.z1 - c.z0) / D, raw = z => { let i = 1; while (i < A.length - 1 && z > A[i][1]) i++; const [a, b] = [A[i - 1], A[i]]; return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); };
  const X = Array.from({ length: n + 1 }, (_, i) => { let s = 0; for (let k = -9; k <= 9; k++) s += raw(c.z0 + i * D + k); return s / 19; }), G = X.map((_, i) => i && i < n ? (X[i + 1] - X[i - 1]) / D / 2 : i ? (X[n] - X[n - 1]) / D : (X[1] - X[0]) / D);
  const read = (T, z) => { const k = clamp((z - c.z0) / D, 0, n - 1e-6), i = k | 0; return lerp(T[i], T[i + 1], k - i); }, x0 = Math.min(...X) - 4, x1 = Math.max(...X) + 4, E = c.edge * M, q = { s: 0, z: 0, h: 0, walk: 0 };
  const T = { ...c, h: z => c.height * smooth(c.z0, c.up, z) * (1 - smooth(c.down, c.z1, z)), axisAt: z => [read(X, z), z], slope: z => read(G, z), lift: z => .18 * smooth(c.z0 + .5, c.z0 + 4, z) * (1 - smooth(c.z1 - 4, c.z1 - .5, z)) };
  T.toWorld = (z, s) => { const g = read(G, z), L = Math.hypot(1, g); return [read(X, z) + s / L, z - s * g / L]; };
  /* Nuqta ko'prik soyasidami: null yoki { s, z, h — qatnov balandligi, walk — oyoq ostidagi balandlik } */
  T.at = (x, z) => {
    if (z < c.z0 - 1 || z > c.z1 + 1 || x < x0 || x > x1) return null;
    let v = z, s = 0; for (let k = 0; k < 2; k++) { const g = read(G, v), L = Math.hypot(1, g); s = (x - read(X, v) - (z - v) * g) / L; v = z + s * g / L; }
    if (Math.abs(s) > E || v < c.z0 || v > c.z1) return null; q.s = s; q.z = v; q.h = T.h(v); q.walk = q.h + (Math.abs(s) > c.wall * M ? T.lift(v) * M : 0); return q;
  };
  T.ring = (a, b, w) => { const l = [], r = [], k = Math.ceil((b - a) / 2); for (let i = 0; i <= k; i++) { const z = lerp(a, b, i / k); l.push(T.toWorld(z, -w)); r.unshift(T.toWorld(z, w)); } return [...l, ...r]; };
  return T;
})();
/* Temir yo'l bo'yidagi sarg'ish beton devorlar (ko'prikdan sharqda) */
const OTP_WALLS = [{ pts: [[-315, 411.4], [-248, 417.3]], h: 2.5 }, { pts: [[-315.4, 422.7], [-301, 424.4], [-291, 426.4], [-262, 433.8], [-251, 436.8]], h: 2.5 }];
/* Zinapoyali supalar: h(x, z) — markazdan siljish bo'yicha balandlik */
const PLATFORMS = [];
function raisedAt(x, z) {
  for (const p of PLATFORMS) { const dx = x - p.x, dz = z - p.z; if (dx * dx + dz * dz < p.r2) { const h = p.h(dx, dz); if (h > 0) return h; } }
  return 0;
}
function groundAt(x, z, y) {
  const over = OTP.at(x, z); if (over && y > over.h - .9 * M) return over.walk;      // pastroqdagi odam ko'prik tagida
  const up = raisedAt(x, z); if (up) return up;
  const { t, s } = TUN.toLocal(x, z);
  if (t <= 0 || t >= TUN.L || Math.abs(s) > TUN.hw) return 0;
  if (t > TUN.t0 && t < TUN.t1 && y > -0.5 * TUN.depth) return 0;      // maydon ustida
  return TUN.floor(t);
}
const inTunnel = (x, z, y) => { if (y > -0.3) return false; const { t } = TUN.toLocal(x, z); return t > TUN.t0 && t < TUN.t1; };
