/* ════════════════════════════════════════════════════════════════════
   8b. Xalq Banki, Hamkorbank va Amir Temur bog'i — suratlar bo'yicha
   O'rni va izi xaritadan, balandligi suratdan taxmin qilingan (metrda)
   ════════════════════════════════════════════════════════════════════ */
/* Yassi va egri sirtlar yig'uvchisi: uv ham metrda, shuning uchun tekstura cho'zilmaydi */
class Sheet {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.k = new THREE.Color('#ffffff'); }
  color(c) { this.k.set(c); return this; }
  /* Keyingi yuzalar qaysi tomonga qarashi: aks ettirilgan qismlarda soya to'g'ri tushsin */
  to(x, y, z) { this.o = x || y || z ? [x, y, z] : null; return this; }
  quad(a, b, c, d, ua, ub, uc, ud, nor) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], x = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...x) || 1, flat = x.map(v => v / l);
    if (this.o && !nor && flat[0] * this.o[0] + flat[1] * this.o[1] + flat[2] * this.o[2] < 0) { const o = this.o; this.o = null; this.quad(d, c, b, a, ud, uc, ub, ua); this.o = o; return this; }
    for (const i of [0, 1, 2, 0, 2, 3]) { this.p.push(...[a, b, c, d][i]); this.u.push(...[ua, ub, uc, ud][i]); this.n.push(...(nor?.[i] ?? flat)); this.c.push(this.k.r, this.k.g, this.k.b); }
    return this;
  }
  /* Tik devor: tashqaridan qaraganda (x0,z0) chapda */
  wall(x0, z0, x1, z1, y0, y1, v = y0) { const L = Math.hypot(x1 - x0, z1 - z0); return this.quad([x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], [0, v], [L, v], [L, v + y1 - y0], [0, v + y1 - y0]); }
  /* Silindr devori; top — balandlik yoki k (0…1) bo'yicha funksiya */
  curve(cx, cz, r, t0, t1, y0, top, n) {
    const y = typeof top === 'function' ? top : () => top, at = k => { const t = lerp(t0, t1, k); return [cx + r * Math.sin(t), cz + r * Math.cos(t), Math.sin(t), Math.cos(t), r * t]; };
    for (let i = 0; i < n; i++) { const a = at(i / n), b = at((i + 1) / n), ya = y(i / n), yb = y((i + 1) / n), na = [a[2], 0, a[3]], nb = [b[2], 0, b[3]]; this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]], [a[4], y0], [b[4], y0], [b[4], yb], [a[4], ya], [na, nb, nb, na]); }
    return this;
  }
  ring(cx, cz, y, r0, r1, n, up = 1, y0 = y) {
    for (let i = 0; i < n; i++) { const a = i / n * 6.28319, b = (i + 1) / n * 6.28319, P = (t, r, h) => [cx + r * Math.sin(t), h, cz + r * Math.cos(t)], q = [P(a, r1, y), P(b, r1, y), P(b, r0, y0), P(a, r0, y0)]; if (up < 0) q.reverse(); this.quad(...q, ...q.map(v => [v[0], v[2]])); }
    return this;
  }
  box(x0, x1, y0, y1, z0, z1) {
    this.wall(x0, z1, x1, z1, y0, y1).wall(x1, z1, x1, z0, y0, y1).wall(x1, z0, x0, z0, y0, y1).wall(x0, z0, x0, z1, y0, y1);
    for (const y of [y1, y0]) { const q = [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]; if (y === y0) q.reverse(); this.quad(...q, ...q.map(v => [v[0], v[2]])); }
    return this;
  }
  /* Tayyor geometriyani teksturasi bilan qo'shadi */
  add(geo, m) {
    const g = (geo.index ? geo.toNonIndexed() : geo).applyMatrix4(m), { position: p, normal: n, uv } = g.attributes;
    for (let i = 0; i < p.count; i++) { this.p.push(p.getX(i), p.getY(i), p.getZ(i)); this.n.push(n.getX(i), n.getY(i), n.getZ(i)); this.u.push(uv.getX(i), uv.getY(i)); this.c.push(this.k.r, this.k.g, this.k.b); }
    return this;
  }
  /* Bir tomonni yana uch marta 90° ga burib takrorlaydi */
  four() {
    const N = this.p.length, u = this.u.slice(), c = this.c.slice();
    for (const [C, S] of [[0, 1], [-1, 0], [0, -1]]) { for (let i = 0; i < N; i += 3) for (const a of [this.p, this.n]) a.push(a[i] * C + a[i + 2] * S, a[i + 1], a[i + 2] * C - a[i] * S); for (const v of u) this.u.push(v); for (const v of c) this.c.push(v); }
    return this;
  }
  shape(s, x, y, z, n = 10) {
    const g = new THREE.ShapeGeometry(s, n).toNonIndexed().attributes, P = g.position.array; for (let i = 0; i < P.length; i += 3) { this.p.push(P[i] + x, P[i + 1] + y, z); this.n.push(0, 0, 1); this.u.push(P[i] + x, P[i + 1] + y); this.c.push(this.k.r, this.k.g, this.k.b); }
    return this;
  }
  /* Kesim (r, y) darvoza yoyi bo'ylab tortiladi; markaz (0, cz) da, oldi markazga qaragan */
  sweep(profile, cz, R, half, n) {
    const P = (k, [r, y]) => { const t = lerp(-half, half, k) / R; return [(R + r) * Math.sin(t), y, cz - (R + r) * Math.cos(t)]; };
    for (let j = 0; j < profile.length; j++) { const a = profile[j], b = profile[(j + 1) % profile.length]; for (let i = 0; i < n; i++) { const k = i / n, l = (i + 1) / n; this.quad(P(k, a), P(l, a), P(l, b), P(k, b), [0, 0], [1, 0], [1, 1], [0, 1]); } }
    const caps = THREE.ShapeUtils.triangulateShape(profile.map(p => new THREE.Vector2(...p)), []);
    for (const k of [0, 1]) for (const f of caps) { const q = (k ? f : [...f].reverse()).map(i => P(k, profile[i])); this.quad(q[0], q[1], q[2], q[2], [0, 0], [0, 0], [0, 0], [0, 0]); }
    return this;
  }
  mesh(site, mat) {
    const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s));
    return site.mesh(g, mat);
  }
}
/* Oq suvoqli sirt: surati soyada ham oqligicha qoladi */
const oq = (map, o = {}) => new THREE.MeshLambertMaterial({ map, emissive: MATS.oq.emissive, emissiveMap: map, emissiveIntensity: MATS.oq.emissiveIntensity, ...o });
/* Takrorlanuvchi tekstura: w×h metrlik katak */
function cellTexture(px, py, w, h, draw) {
  const c = canvasOf(px, py), g = c.getContext('2d'); draw(g, px, py); const t = pixelTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / w, 1 / h); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO > 4 ? 8 : 2; return t;
}
/* Yozuv taxtasi: draw(g, w, h) chizadi */
function plaque(site, w, h, x, y, z, ry, draw, px = 1024) {
  const c = canvasOf(px, Math.round(px * h / w)), g = c.getContext('2d'); g.textBaseline = 'middle'; draw(g, c.width, c.height);
  const t = pixelTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
  const m = site.mesh(new THREE.PlaneGeometry(w, h), oq(t, { userData: { pane: false, tun: 2.4 } }), x, y, z, ry); m.castShadow = false; return m;
}
/* Yozuvni berilgan kenglikka moslab yozadi, keyingi x ni qaytaradi */
function write(g, text, x, y, size, color, squeeze = 1, font = '"Russo One", Rubik, sans-serif', max = 1e9) { g.save(); { const [st, f] = font.includes('|') ? font.split('|') : ['', font]; g.font = `${st} ${size}px ${f}`; } squeeze = Math.min(squeeze, max / g.measureText(text).width); g.translate(x, y); g.scale(squeeze, 1); g.textAlign = 'left'; g.fillStyle = color; g.fillText(text, 0, 0); const w = g.measureText(text).width * squeeze; g.restore(); return x + w; }

/* Devor yig'uvchi: cell — umumiy suratdagi bo'laklar [x, y, eni, bo'yi], S — varaq, s — joy. Hammasi metrda */
function wallKit(s, S, cell) {
  const O = [0, 0], wx = cell.W[0] + cell.W[2] / 2, wy = cell.W[1] + cell.W[3] / 2;
  const k = {
    O,
    /* Rangli oddiy qismlar suratning oq burchagidan rang oladi */
    plain(c, f) { const n = S.u.length; S.color(c); f(S); for (let i = n; i < S.u.length; i += 2) { S.u[i] = wx; S.u[i + 1] = wy; } S.color('#ffffff'); },
    bx: (c, ...b) => k.plain(c, q => q.box(...b)),
    flat: (c, ...p) => k.plain(c, q => q.quad(...p, O, O, O, O)),
    pan(n, o, ex, ey, W, H, ou = 0, ov = 0) {
      const [cx, cy, cw, ch] = cell[n], P = (a, b) => [0, 1, 2].map(i => o[i] + ex[i] * a + ey[i] * b);
      for (let u = 0; u < W - .01;) { let a = (ou + u) % cw; if (cw - a < 1e-3) a = 0; const du = Math.min(cw - a, W - u); for (let v = 0; v < H - .01;) { let b = (ov + v) % ch; if (ch - b < 1e-3) b = 0; const dv = Math.min(ch - b, H - v); S.quad(P(u, v), P(u + du, v), P(u + du, v + dv), P(u, v + dv), [cx + a, cy + b], [cx + a + du, cy + b], [cx + a + du, cy + b + dv], [cx + a, cy + b + dv]); v += dv; } u += du; }
    },
    wl(n, x0, z0, x1, z1, y0, y1, ou = 0, ov = 0) { const L = Math.hypot(x1 - x0, z1 - z0); k.pan(n, [x0, y0, z0], [(x1 - x0) / L, 0, (z1 - z0) / L], [0, 1, 0], L, y1 - y0, ou, ov); },
    top: (n, x0, x1, z0, z1, y) => k.pan(n, [x0, y, z1], [1, 0, 0], [0, 0, -1], x1 - x0, z1 - z0),
    box(n, x0, x1, y0, y1, z0, z1, ov = 0) { k.wl(n, x0, z1, x1, z1, y0, y1, 0, ov); k.wl(n, x1, z1, x1, z0, y0, y1, 0, ov); k.wl(n, x1, z0, x0, z0, y0, y1, 0, ov); k.wl(n, x0, z0, x0, z1, y0, y1, 0, ov); },
    /* Silindr devoriga bitta bo'lakni yoyib o'raydi */
    arc(n, cx, cz, r, t0, t1, y0, y1, seg, ov = 0) {
      const [x, y, cw] = cell[n], P = (i, h) => { const t = lerp(t0, t1, i / seg); return [cx + r * Math.sin(t), h, cz + r * Math.cos(t)]; }, N = i => { const t = lerp(t0, t1, i / seg); return [Math.sin(t), 0, Math.cos(t)]; };
      for (let i = 0; i < seg; i++) { const a = x + cw * i / seg, b = x + cw * (i + 1) / seg, v = y + ov, w = v + y1 - y0; S.quad(P(i, y0), P(i + 1, y0), P(i + 1, y1), P(i, y1), [a, v], [b, v], [b, w], [a, w], [N(i), N(i + 1), N(i + 1), N(i)]); }
    },
    solid: (x0, x1, z0, z1, y1, y0 = -.3) => addCollider(...s.world((x0 + x1) / 2, (z0 + z1) / 2), (x1 - x0) * M, (z1 - z0) * M, s.rot, y0 * M, y1 * M, 'bino'),
    thin: (x0, x1, z0, z1, h = 2.2) => addCollider(...s.world((x0 + x1) / 2, (z0 + z1) / 2), Math.max(.25, x1 - x0) * M, Math.max(.25, z1 - z0) * M, s.rot, -.1, h * M, 'thin'),
    /* Ikki nuqta orasidagi past to'siq */
    rail(a, b, w = .4, h = 2.2) { const dx = b[0] - a[0], dz = b[1] - a[1]; addCollider(...s.world((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), Math.hypot(dx, dz) * M, w * M, s.rot + Math.atan2(-dz, dx), -.1, h * M, 'thin'); },
  };
  return k;
}
/* W×W/2 metrlik umumiy surat; into(nom, chiz) bo'lak ichida metrda, pastdan yuqoriga chizadi */
function wallAtlas(cell, base, paint, W = 64) {
  const px = quality.tex < 1 ? 1536 : 2048;
  return cellTexture(px, px / 2, W, W / 2, (g, w) => {
    const k = w / W; g.fillStyle = base; g.fillRect(0, 0, w, w / 2);
    paint((n, f) => { const [x, y, cw, ch] = cell[n]; g.save(); g.setTransform(k, 0, 0, k, x * k, (W / 2 - y - ch) * k); g.beginPath(); g.rect(-.2, -.2, cw + .4, ch + .4); g.clip(); f((c, a, b, ww, hh) => { g.fillStyle = c; g.fillRect(a, ch - b - hh, ww, hh); }, cw, ch, g); g.restore(); });
  });
}
/* Halqama-halqa silliq sirt. rings — nuqtalar halqasi (old tomondan o'ngga aylanadi), open — yopilmagan mato */
function loft(S, rings, m = new THREE.Matrix4(), { open = false, cap = true, uv = () => [0, 0] } = {}) {
  const n = rings[0].length, pos = [], tex = [], idx = []; rings.forEach((R, j) => R.forEach((p, i) => { pos.push(...p); tex.push(...uv(p, i / n, j)); }));
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < (open ? n - 1 : n); i++) { const a = j * n + i, b = j * n + (i + 1) % n; idx.push(a, b, b + n, a, b + n, a + n); }
  if (cap && !open) for (const [R, j, up] of [[rings[0], 0, 0], [rings.at(-1), rings.length - 1, 1]]) { const c = pos.length / 3; pos.push(...[0, 1, 2].map(q => R.reduce((s, p) => s + p[q], 0) / n)); tex.push(...uv(R[0], 0, j)); for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; idx.push(...(up ? [a, b, c] : [b, a, c])); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(tex, 2)); g.setIndex(idx); g.computeVertexNormals(); return S.add(g, m);
}
const oval = (y, cx, cz, rx, rz = rx, n = 14, f = null) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.28319, k = f ? f(a, y) : 1; return [cx + rx * k * Math.sin(a), y, cz + rz * k * Math.cos(a)]; });
/* Egri naycha: pts = [x, y, z, radius] */
function limb(S, pts, m, n = 8) {
  const V = p => new THREE.Vector3(p[0], p[1], p[2]);
  return loft(S, pts.map((p, i) => { const t = V(pts[Math.min(i + 1, pts.length - 1)]).sub(V(pts[Math.max(0, i - 1)])).normalize(), r = new THREE.Vector3(1, 0, 0); if (Math.abs(t.x) > .8) r.set(0, 0, t.x > 0 ? -1 : 1); r.addScaledVector(t, -r.dot(t)).normalize(); const f = r.clone().cross(t); return Array.from({ length: n }, (_, k) => { const a = k / n * 6.28319, s = Math.sin(a) * p[3], c = Math.cos(a) * (p[4] ?? p[3]); return [p[0] + r.x * s + f.x * c, p[1] + r.y * s + f.y * c, p[2] + r.z * s + f.z * c]; }); }), m);
}

function buildDowntown() {
  const LM = Object.fromEntries(CITY_CONFIG.landmarks.map(l => [l.id, l])), V = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), VW = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: MATS.oq.emissive, emissiveIntensity: MATS.oq.emissiveIntensity });
  const white = '#f3f4f4', W = '#f5f6f6', cream = '#f1efe8', navy = '#1b2a66', brown = '#6a3a2e';
  const at = id => { const s = new Site(LM[id].x, LM[id].z, LM[id].rot); s.put = (p, x, y, z, w, h, d, c, o = {}) => Site.prototype.put.call(s, p, x, y, z, w, h, d, c, c === white || c === W || c === cream ? { mat: 'oq', ...o } : o); return s; };
  const panes = cellTexture(128, 128, 4.8, 3.6, (g, w, h) => {
    const r = makeRng(11); for (let i = 0; i < 4; i++) { const q = g.createLinearGradient(0, 0, 0, h), k = 190 + r() * 40; q.addColorStop(0, `rgb(${k + 20},${k + 22},${k + 25})`); q.addColorStop(1, `rgb(${k - 38},${k - 32},${k - 22})`); g.fillStyle = q; g.fillRect(i * w / 4, 0, w / 4, h); }
    g.fillStyle = 'rgba(16,24,48,.72)'; for (let i = 0; i < 4; i++) g.fillRect(i * w / 4, 0, 2.4, h); g.fillRect(0, 0, w, 2.6); g.fillRect(0, h * .72, w, 1.6);
  });
  const glass = (color, k = .30) => glossy({ map: panes, color, roughness: .16, metalness: .15, side: THREE.DoubleSide }, k);
  const bars = cellTexture(128, 128, 2, 3, (g, w, h) => { g.fillStyle = '#16181b'; for (let i = 0; i < 8; i++) { g.fillRect(i * w / 8 + 5, 14, 5, h); g.beginPath(); g.moveTo(i * w / 8 + 2, 18); g.lineTo(i * w / 8 + 7.5, 1); g.lineTo(i * w / 8 + 13, 18); g.fill(); } for (const y of [26, 40, 112]) g.fillRect(0, y, w, 6); });
  const iron = new THREE.MeshLambertMaterial({ map: bars, transparent: true, alphaTest: .08, side: THREE.DoubleSide });
  const lanes = ROADS.filter(r => r.cls > 5).flatMap(r => r.pts.slice(1).map((b, i) => [r.pts[i], b])).filter(([a]) => Math.hypot(a[0] + 235, a[1] + 400) < 60 || Math.hypot(a[0] - 57, a[1] - 24) < 32 || Math.hypot(a[0] - 165, a[1] - 127) < 56 || Math.hypot(a[0] + 150, a[1] + 440) < 60);
  const laneGap = (x, z) => Math.min(...lanes.map(([a, b]) => { const ux = b[0] - a[0], uz = b[1] - a[1], t = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz), 0, 1); return Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t); }));
  const aside = (s, x, z) => {                                            // yo'lak ustiga tushgan buta chetga suriladi
    const p = new THREE.Vector3(x, 0, z).applyMatrix4(s.m), need = .78;
    for (let n = 0; n < 4; n++) for (const [a, b] of lanes) { const ux = b[0] - a[0], uz = b[1] - a[1], t = clamp(((p.x - a[0]) * ux + (p.z - a[1]) * uz) / (ux * ux + uz * uz), 0, 1), dx = p.x - a[0] - ux * t, dz = p.z - a[1] - uz * t, l = Math.hypot(dx, dz) || 1e-3; if (l < need) { p.x += dx / l * (need - l + .01); p.z += dz / l * (need - l + .01); } }
    const c = Math.cos(s.rot), k = Math.sin(s.rot), e = s.m.elements, a = (p.x - e[12]) / M, b = (p.z - e[14]) / M; return [p, a * c - b * k, a * k + b * c];
  };
  const plant = (s, x, z, k, kind = 'archa') => {                         // archa yoki kesilgan dumaloq buta
    let p; [p, x, z] = aside(s, x, z); if (onAsphalt(p.x, p.z, .5 * M)) return;
    if (kind === 'archa') { s.put('archa', x, 0, z, 1.5 * k, 3.6 * k, 1.5 * k, k > 1 ? '#3f6138' : '#4a6e40', { ry: x * 3 }); addCollider(p.x, p.z, .5 * M, .5 * M, 0, -.1, 2 * M, 'thin'); }
    else s.put('crown', x, .62 * k, z, 1.5 * k, 1.35 * k, 1.5 * k, '#4c7a34', { ry: x });
  };
  /* Pastdan shoxlagan dumaloq daraxt: h — bo'yi, w — soyaboni */
  const oak = (s, x, z, h, w, c = '#55803a') => { const p = s.world(x, z); if (laneGap(...p) < .8 || onAsphalt(...p, .5 * M)) return; s.put('trunk', x, 0, z, .5, h * .5, .5, '#75624c').put('crown', x, h * .62, z, w, h * .78, w, c, { ry: x * 2 }); addCollider(...p, .5 * M, .5 * M, 0, -.1, 2.4 * M, 'thin'); };
  const globes = (s, x, z) => { let p; [p, x, z] = aside(s, x, z); s.put('globe', x, 0, z, 1, 1, 1, '#ffffff', { mat: 'lamp' }); addCollider(p.x, p.z, .3 * M, .3 * M, 0, -.1, 4 * M, 'thin'); };
  PRIMS.archa = new THREE.LatheGeometry([[0, 0], [.33, .03], [.5, .2], [.42, .45], [.25, .74], [0, 1]].map(p => new THREE.Vector2(...p)), quality.tex < .6 ? 6 : 8); PRIMS.archa = foliage.soft(PRIMS.archa, 4, 4, .60, 1.1); foliage.dress('archa', () => foliage.cards([[0, .46, 0, .84, .92, .84]], 26, .50, 2.2, 8, 1)); FAR.archa = quality.tex < 1 ? 140 : 230;
  PRIMS.globe = mergeGeo([{ geo: new THREE.CylinderGeometry(.05, .09, 3.4, 6), m: mat4(0, 1.7, 0), color: '#2c3236' }, ...[0, 1, 2, 3].flatMap(i => { const a = i * Math.PI / 2, x = Math.cos(a) * .42, z = Math.sin(a) * .42; return [{ geo: new THREE.BoxGeometry(.44, .05, .05), m: mat4(x / 2, 3.3, z / 2, 1, 1, 1, 0, -a), color: '#2c3236' }, { geo: new THREE.IcosahedronGeometry(.2, quality.tex < 1 ? 0 : 1), m: mat4(x, 3.55, z), color: '#ffffff' }]; }), { geo: new THREE.IcosahedronGeometry(.22, quality.tex < 1 ? 0 : 1), m: mat4(0, 3.75, 0), color: '#ffffff' }]);
  FAR.globe = quality.tex < 1 ? 120 : 200;

  /* ═══ Xalq Banki: past oynavand qavat, ustida ko'k kamarli oq silindr ═══ */
  let s = at('xalqbank');
  {
    const F = 17, R = 12.5, cz = F - 14, top = 28.4, blue = new Sheet(), solid = new Sheet(), shell = new Sheet();
    // Supa, zinapoya va oldidagi jigarrang granit devorchalar
    s.put('box', 0, 0, (F - 23.9) / 2, 38.6, 2, F + 23.9, '#8b8a88').put('box', 0, 0, F + 1.5, 26, 2, 3.02, '#b9b7b2');
    for (let i = 0; i < 11; i++) s.put('box', 0, 0, F + 3 + i * .355 + .18, 26, 2 - (i + 1) * .166, .36, i % 2 ? '#8f9498' : '#a2a7aa', { shadow: false });
    for (const q of [-1, 1]) { s.put('box', q * 16.2, 0, F + 2.6, 6.2, 2.5, 5.2, brown, { solid: true }).put('box', q * 16.2, 2.5, F + 2.6, 6.4, .18, 5.4, '#7d4a3c'); addCollider(...s.world(q * 13.2, F + 3.4), .4 * M, 7 * M, s.rot, 0, 3.2 * M, 'thin'); for (const x of [14.4, 16.2, 18]) s.put('crown', q * x, 3, F + 2.6, 1.6, 1.2, 1.6, '#56763c'); }
    platform(s, 32, (x, z) => Math.abs(x) > 13 || z < F ? 0 : z < F + 3 ? 2 : Math.max(0, 2 - (z - F - 3) * 2 / 3.9));
    // Birinchi qavat: ko'k oyna, ustida oq peshtoq
    blue.wall(-18.9, F, 18.9, F, 2, 6.5).wall(18.9, F, 18.9, -23.5, 2, 6.5).wall(-18.9, -23.5, -18.9, F, 2, 6.5).wall(18.9, -23.5, -18.9, -23.5, 2, 6.5);
    s.put('box', 0, 6.4, (F - 23.9) / 2, 38.8, 2.8, F + 24.3, white).put('box', 0, 9.2, (F - 23.9) / 2, 39.1, .3, F + 24.6, navy);
    s.put('box', 0, 9.46, (F - 23.9) / 2, 38.3, .08, F + 23.8, '#b9bdc2', { shadow: false });
    s.put('box', 0, 6.4, F + .2, 18, 3.1, 2.4, white).put('box', 0, 9.5, F + .2, 18.3, .3, 2.7, navy);
    addCollider(...s.world(0, (F - 23.9) / 2), 38.6 * M, (F + 23.9) * M, s.rot, -.1, 9.5 * M, 'bino');
    for (const x of [-13.5, -8.2, 8.2, 13.5]) s.put('box', x, 2, F + .3, .5, 4.4, .6, '#dfe2e4');
    // Kirish: jigarrang soyabon, oq ustunlar, o'rindiqlar
    s.put('box', 0, 5.3, F + .9, 8.6, 1.15, 1.8, '#3a2420').put('box', 0, 2, F + .12, 4.3, 3.3, .2, '#141a3c'); for (const q of [-1, 1]) s.put('box', q * 2.9, 2, F + .7, 1.3, 3.35, 1.2, '#e7e8e8').put('box', q * 9.4, 2.42, F + 1.1, 3.4, .14, .7, '#a5542a').put('box', q * 9.4, 2.55, F + .85, 3.4, .6, .1, '#a5542a').put('box', q * 9.4, 2, F + 1.1, 3, .42, .1, '#33261f');
    // Silindr
    shell.curve(0, cz, R, -Math.PI, Math.PI, 9.2, top - 2.2, 56);
    solid.color(navy).curve(0, cz, R + .32, -Math.PI, Math.PI, top - 2.4, top, 56).ring(0, cz, top - 2.4, R - .1, R + .32, 56, -1);
    solid.color('#e9ecee').curve(0, cz, R + .1, -Math.PI, Math.PI, top, top + .5, 56).ring(0, cz, top + .5, 0, R + .1, 40, 1, top + 1.7);
    // O'rtadagi tik ustun, uning ravoqli oynasi va ikki yondagi chorak ravoq
    s.put('box', 0, 9.2, cz + 10.6, 7.9, 16.6, 4.6, white);
    const arch = (w, h, rise) => { const q = new THREE.Shape(); q.moveTo(-w, 0); q.lineTo(w, 0); q.lineTo(w, h - rise); q.quadraticCurveTo(w * .62, h, 0, h); q.quadraticCurveTo(-w * .62, h, -w, h - rise); q.closePath(); return q; };
    blue.shape(arch(2.35, 14.1, .9), 0, 9.5, cz + 12.95);
    const side = k => 14.8 + 7.4 * Math.sqrt(Math.max(0, 1 - k * k)); blue.curve(0, cz, R + .07, .335, .80, 9.5, side, 12).curve(0, cz, R + .07, -.80, -.335, 9.5, k => side(1 - k), 12);
    // Peshtoq: yoy tomli oq qism, ko'k chekka
    const ped = new THREE.ExtrudeGeometry(arch(5.5, 6.4, 1.9), { depth: 3, bevelEnabled: false, curveSegments: 10 }), cap = new THREE.Shape(); cap.moveTo(-5.85, 4.35); cap.lineTo(-5.85, 4.75); cap.quadraticCurveTo(-3.6, 6.85, 0, 6.85); cap.quadraticCurveTo(3.6, 6.85, 5.85, 4.75); cap.lineTo(5.85, 4.35); cap.quadraticCurveTo(3.5, 6.42, 0, 6.42); cap.quadraticCurveTo(-3.5, 6.42, -5.85, 4.35);
    s.mesh(mergeGeo([{ geo: ped, color: white }]), VW, 0, 24.8, cz + 10); const line = new THREE.Shape(); line.moveTo(-3, 4.3); line.quadraticCurveTo(0, 5.5, 3, 4.3); line.lineTo(3, 4.12); line.quadraticCurveTo(0, 5.32, -3, 4.12);
    s.mesh(mergeGeo([{ geo: new THREE.ExtrudeGeometry(cap, { depth: 3.45, bevelEnabled: false, curveSegments: 10 }), color: navy }, { geo: new THREE.ExtrudeGeometry(line, { depth: 3.05, bevelEnabled: false, curveSegments: 8 }), color: '#a9b0bb' }]), V, 0, 24.8, cz + 10);
    for (const q of [-1, 1]) for (let i = 0; i < 3; i++) s.put('box', q * (4.3 + i * .32), 23.6 + i * .42, cz + 11.4, .8 + i * .3, .44, 3, white, { shadow: false });
    blue.mesh(s, glass('#3557ee', .16)); solid.mesh(s, V);
    shell.mesh(s, oq(cellTexture(128, 128, 5.2, 4.4, (g, w, h) => { g.fillStyle = '#f1f3f5'; g.fillRect(0, 0, w, h); g.fillStyle = '#c3cad2'; g.fillRect(0, 0, w, 1.6); g.fillRect(0, h / 2, w, 1.6); g.fillStyle = '#dde2e7'; g.fillRect(0, 0, 1.2, h / 2); g.fillRect(w / 2, h / 2, 1.2, h / 2); })));
    plaque(s, 13.4, 2.7, 0, 7.98, F + 1.43, 0, (g, w, h) => {
      g.fillStyle = white; g.fillRect(0, 0, w, h); g.strokeStyle = '#202a50'; g.lineCap = 'round'; const x = 128, y = h * .5, u = h * .40;
      for (const q of [-1, 1]) { g.lineWidth = 13; g.beginPath(); g.moveTo(x + q * u * 1.0, y - u * .95); g.quadraticCurveTo(x + q * u * .30, y - u * .62, x + q * u * .10, y - u * .30); g.stroke(); g.lineWidth = 11; g.beginPath(); g.moveTo(x + q * u * .98, y - u * .38); g.quadraticCurveTo(x + q * u * .22, y - u * .10, x + q * u * .26, y + u * .98); g.stroke(); }
      write(g, 'XalqBanki', 262, h * .52, h * .92, '#202a50', .86, 'Rubik, Georgia, serif', w - 282);
    });
    // Ko'cha bo'yidagi maysa, archalar
    for (let i = 0; i < 9; i++) { const x = -21 + i * 5.3; plant(s, x, F + 17 + (i % 2), [.8, 1, .65][i % 3]); if (i % 2) plant(s, x + 2.4, F + 16.6, .7, 'buta'); }
  }

  /* ═══ Hamkorbank: ko'k oynavand bino, burchagida halqa soyabonli minora ═══ */
  s = at('hamkor');
  {
    const X = 19, Z = 12.8, top = 20.4, blue = new Sheet(), dark = new Sheet(), deep = new Sheet(), solid = new Sheet();
    dark.wall(-X + 1, Z - 1.2, X - 1, Z - 1.2, 0, 4.3).wall(X - 1, Z - 1.2, X - 1, -Z + 1, 0, 4.3).wall(X - 1, -Z + 1, -X + 1, -Z + 1, 0, 4.3).wall(-X + 1, -Z + 1, -X + 1, Z - 1.2, 0, 4.3);
    addCollider(...s.world(0, 0), 2 * X * M, 2 * Z * M, s.rot, -.1, top * M, 'bino');
    s.put('box', 0, 4.2, 0, 2 * X, 2.9, 2 * Z, W);
    blue.wall(-X + .2, Z - .15, X - .15, Z - .15, 7, 18.6).wall(X - .15, Z - .15, X - .15, -Z + .15, 7, 18.6).wall(X - .15, -Z + .15, -X + .2, -Z + .15, 7, 18.6).wall(-X + .2, -Z + .15, -X + .2, Z - .15, 7, 18.6);
    for (const y of [10.7, 11.35, 12, 14.9, 15.5, 16.1]) s.put('box', 0, y, 0, 2 * X + .12, .17, 2 * Z + .12, '#e9eff4', { shadow: false });
    // Oq peshtoq va tik ramka (chapdagi tor oyna bilan)
    s.put('box', (X - 8.9) / 2, 17.5, 0, X + 8.9, top - 17.5, 2 * Z + .3, W).put('box', -14, 18.5, 0, 10.2, .9, 2 * Z + .1, W);
    for (const x of [-8.5, -5.7]) s.put('box', x, 4.2, Z - .1, .95, top - 4.2, .9, W);
    s.put('box', 0, top, 0, 2 * X - .6, .25, 2 * Z - .6, '#c9ccce', { shadow: false });
    // Tomdagi pergola
    s.put('box', .2, 23.3, Z - .9, 2 * X + 1.4, .75, 2.5, W).put('box', X - .9, 23.3, 5.4, 2.5, .75, 12.6, W).put('box', -1, 23.35, 4.6, 2 * X - 2, .5, .5, W);
    for (let i = 0; i < 8; i++) { const x = -X + 1 + i * 5.1; s.put('box', x, top, Z - .8, .38, 2.95, .38, '#c3cbd0').put('box', x, 23.4, 8.2, .5, .5, 7.2, W, { shadow: false }); if (i % 2) s.put('box', x, top, 4.6, .3, 2.95, .3, '#c3cbd0', { shadow: false }); }
    for (const z of [8, 3, -1]) s.put('box', X - .8, top, z, .38, 2.95, .38, '#c3cbd0');
    blue.wall(5, 2.4, 16, 2.4, top, 24.4).wall(16, 2.4, 16, -8, top, 24.4).wall(16, -8, 5, -8, top, 24.4).wall(5, -8, 5, 2.4, top, 24.4); s.put('box', 10.5, 24.3, -2.8, 12.4, .8, 11.8, W);
    // Minora va uning halqa soyaboni
    const tx = X - .7, tz = -4.6; deep.curve(tx, tz, 3.1, -Math.PI, Math.PI, 0, 25.4, 24).curve(X - .9, tz - 5.2, 1.7, 0, Math.PI, 7, 23, 10); addCollider(...s.world(tx, tz), 5 * M, 5 * M, s.rot, -.1, 25 * M, 'bino');
    solid.color(W).curve(tx, tz, 3.9, -Math.PI, Math.PI, 25.3, 26, 24).ring(tx, tz, 26, 0, 3.9, 24).ring(tx, tz, 25.3, 0, 3.9, 24, -1).curve(tx, tz, 7.9, -Math.PI, Math.PI, 25.35, 26.05, 40).ring(tx, tz, 26.05, 7, 7.9, 40).ring(tx, tz, 25.35, 7, 7.9, 40, -1);
    for (let i = 0; i < 28; i++) { const a = i / 28 * 6.28319; s.put('box', tx + Math.sin(a) * 5.4, 25.4, tz + Math.cos(a) * 5.4, .42, .5, 3.4, W, { ry: a, shadow: false }); }
    // Kirish ustidagi doira soyabon
    const ez = 1; solid.curve(X, ez, 6.6, -Math.PI, Math.PI, 6.2, 6.9, 32).ring(X, ez, 6.9, 0, 6.6, 32).ring(X, ez, 6.2, 0, 6.6, 32, -1); for (const z of [.6, 4.4]) s.put('cyl', X + 4.2, 0, z, .45, 6.3, .45, W, { solid: true });
    blue.mesh(s, glass('#79b4f2')); dark.mesh(s, glass('#3b4650', .12)); deep.mesh(s, glass('#2c55cf')); solid.mesh(s, VW);
    const hk = (g, x, y, z) => { g.lineCap = 'butt'; for (const [d, c, q] of [[0, '#5ccf2f', 1], [.42, '#1f6b57', .8]]) { g.strokeStyle = c; g.lineWidth = z * .20; g.beginPath(); g.moveTo(x + z * d, y + z * .55 * q); g.lineTo(x + z * (d + .34), y - z * .55 * q); g.stroke(); } return write(g, 'BANK', write(g, 'HAMKOR', x + z * .98, y, z, '#17664f', .9, undefined, z * 4.15), y, z, '#58cc26', .9, undefined, z * 2.9); };
    plaque(s, 17.4, 2.45, 1, 18.95, Z + .19, 0, (g, w, h) => { g.fillStyle = W; g.fillRect(0, 0, w, h); hk(g, 14, h * .53, h * .86); });
    plaque(s, 5.6, 2.3, X + .2, 18.9, 8.6, Math.PI / 2, (g, w, h) => { g.fillStyle = '#e4e6e8'; g.fillRect(0, 0, w, h); write(g, 'TREND', w * .16, h * .36, h * .46, '#74262a', 1.05); write(g, 'RESTORAN', w * .2, h * .74, h * .22, '#74262a', 1.1); }, 512);
    // 24/7 kioski
    s.put('box', -9.5, 0, Z + 9, 11, 3, 4.2, '#3c4347', { solid: true }).put('box', -9.5, 3, Z + 9, 11.8, .5, 5, W).put('box', -9.5, 3.5, Z + 9, 11.6, .9, 4.8, '#1f8f63'); for (const x of [-15, -11.3, -7.7, -4]) s.put('box', x, 0, Z + 11.2, .35, 3, .35, W);
    plaque(s, 10, .82, -9.5, 3.95, Z + 11.43, 0, (g, w, h) => { g.fillStyle = '#eef5ef'; g.fillRect(0, 0, w, h); write(g, '24/7', hk(g, 60, h * .55, h * .74) + 50, h * .55, h * .74, '#1f8f63'); });
    // Yashil robot haykali: suratda kirish oldida turibdi
    {
      const G = '#1d6b55', D = '#17332d', b = (x, y, z, w, h, d, c = G, o = {}) => s.put('box', 11.6 + x, y, Z + 5.2 + z, w, h, d, c, { mat: 'metal', shadow: false, ...o });
      for (const q of [-1, 1]) { b(q * .62, 0, .1, .62, .34, 1.1, D); b(q * .6, .3, 0, .5, 1.25, .55); b(q * .52, 1.5, 0, .42, 1, .46, D); b(q * 1.28, 3.35, 0, .85, .75, .95); b(q * 1.45, 2.3, .1, .4, 1.1, .45, D); b(q * 1.5, 1.6, .32, .5, .85, .55); b(q * 1.05, 3.6, -.55, .16, 1.5, .9, G, { rz: -q * .35 }); }
      b(0, 2.4, 0, 1, .5, .6, D); b(0, 2.85, .05, 1.75, 1.2, .95); b(0, 3.05, .55, 1, .6, .15, '#5ccf2f'); b(0, 4.1, .05, .55, .62, .6); b(0, 4.3, .34, .4, .12, .08, '#bfe9ff'); addCollider(...s.world(11.6, Z + 5.2), 2.2 * M, 1.2 * M, s.rot, 0, 4 * M, 'thin');
    }
    // Sariq soyabon, butalar, metall to'siq
    s.put('cyl', 17.8, 0, Z + 6.4, .1, 2.6, .1, W).put('cone', 17.8, 2.25, Z + 6.4, 3.4, .95, 3.4, '#f2b21c').put('box', 17.8, 0, Z + 6.4, 1.6, .8, .7, '#e9a812', { solid: true });
    for (const [x, z, k] of [[2, 3, 1.1], [5, 3.6, .9], [8, 3, 1.2], [15, 3, 1], [19.5, 4, 1.1], [23, 5, .9]]) plant(s, x, Z + z, k);
    const rail = new Sheet(); for (const [a, b] of [[-3.4, 6], [15.5, 25]]) { rail.wall(a, Z + 12.6, b, Z + 12.6, 0, 1.25); addCollider(...s.world((a + b) / 2, Z + 12.6), (b - a) * M, .12 * M, s.rot, 0, 1.2 * M, 'thin'); }
    const grey = cellTexture(64, 64, 1, 1.25, (g, w, h) => { g.fillStyle = '#b9bfc3'; for (let i = 0; i < 7; i++) g.fillRect(i * w / 7 + 3, 8, 2.6, h - 20); g.fillRect(0, 5, w, 5); g.fillRect(0, h - 14, w, 4); g.fillRect(0, 5, 5, h); });
    rail.mesh(s, new THREE.MeshLambertMaterial({ map: grey, transparent: true, alphaTest: .08, side: THREE.DoubleSide })).castShadow = false;
  }

  /* ═══ Amir Temur istirohat bog'i darvozasi: yoysimon, olti juft ustun ═══ */
  s = at('temur');
  {
    const R = 52, up = .9, y0 = 8.7, half = 14.9, P = (a, r = 0) => [(R + r) * Math.sin(a / R), R - (R + r) * Math.cos(a / R)], put = (prim, a, r, y, w, h, d, c, o = {}) => { const [x, z] = P(a, r); return s.put(prim, x, y, z, w, h, d, c, { ry: -a / R, ...o }); };
    const base = new Sheet(), beam = new Sheet(), stone = '#a5775f';
    for (let i = 0; i < 5; i++) base.color(i % 2 ? '#a8745c' : '#b5826a').sweep([[-3.6 - i * .42, 0], [3.4 + i * .4, 0], [3.4 + i * .4, up - i * .18], [-3.6 - i * .42, up - i * .18]], R, R, 15.6, 12);
    base.mesh(s, V);
    platform(s, 24, (x, z) => { const l = Math.hypot(x, R - z), a = Math.atan2(x, R - z) * R, r = l - R; return Math.abs(a) > 15.6 ? 0 : r < -3.6 ? Math.max(0, up - (-3.6 - r) * up / 2.1) : r > 3.4 ? Math.max(0, up - (r - 3.4) * up / 2) : up; });
    for (const q of [-1, 1]) { for (const r of [-3.6, 2.2]) put('box', q * 16.6, r, 0, 2, 1.75, 5.7, stone, { solid: true }); }
    for (let i = 0; i < 6; i++) {
      const a = (i - 2.5) * 4.9; put('box', a, 0, up, 2.15, .3, 1.5, '#9a6b54'); put('box', a, 0, up + .3, 1.95, 1, 1.3, stone); { const [x, z] = P(a); addCollider(...s.world(x, z), 2 * M, 1.4 * M, s.rot - a / R, 0, 9 * M, 'thin'); }
      for (const q of [-.46, .46]) { put('cyl', a + q, 0, up + 1.3, .8, .16, .8, cream); put('ball', a + q, 0, up + 2.05, .84, 1.5, .84, '#e6e2d8'); put('cyl', a + q, 0, up + 2.6, .56, 5.2, .56, cream); put('cyl', a + q, 0, up + 2.7, .68, .14, .68, cream); put('box', a + q, 0, y0 - .42, .84, .42, .9, cream); }
    }
    beam.color(cream).sweep([[-.95, y0], [.95, y0], [.95, y0 + 1.5], [1.1, y0 + 1.55], [1.1, y0 + 2], [1.55, y0 + 2.05], [1.55, y0 + 2.3], [2.15, y0 + 2.4], [2.15, y0 + 3.05], [-2.15, y0 + 3.05], [-2.15, y0 + 2.4], [-1.55, y0 + 2.3], [-1.55, y0 + 2.05], [-1.1, y0 + 2], [-1.1, y0 + 1.55], [-.95, y0 + 1.5]], R, R, half, 20);
    for (const [r, h] of [[-1, .04], [1, .04], [-2.17, 2.62], [2.17, 2.62]]) beam.color('#c9c6bc').sweep([[r - .05, y0 + h], [r + .05, y0 + h], [r + .05, y0 + h + .1], [r - .05, y0 + h + .1]], R, R, half - .02, 20);
    beam.mesh(s, VW);
    // Yozuv va koshin hoshiya yoy bo'ylab egilgan
    const bent = (r, a0, a1, b0, b1, n, full, back = false) => { const t = new Sheet(); for (let i = 0; i < n; i++) { const k = i / n, l = (i + 1) / n, A = P(lerp(a0, a1, k), r), B = P(lerp(a0, a1, l), r), u = full ? [k, l] : [lerp(a0, a1, k), lerp(a0, a1, l)], v = full ? [0, 1] : [0, b1 - b0]; back ? t.quad([B[0], b0, B[1]], [A[0], b0, A[1]], [A[0], b1, A[1]], [B[0], b1, B[1]], [1 - u[1], 0], [1 - u[0], 0], [1 - u[0], 1], [1 - u[1], 1]) : t.quad([A[0], b0, A[1]], [B[0], b0, B[1]], [B[0], b1, B[1]], [A[0], b1, A[1]], [u[0], v[0]], [u[1], v[0]], [u[1], v[1]], [u[0], v[1]]); } return t; };
    const c = canvasOf(1024, 76), g = c.getContext('2d'); g.fillStyle = cream; g.fillRect(0, 0, 1024, 76); g.textBaseline = 'middle';
    { const words = "AMIR TEMUR ISTIROHAT BOG'I", font = '900 58px Georgia, "Times New Roman", serif'; g.font = font; const gap = (1000 - g.measureText(words).width) / (words.length - 1); let x = 12; for (const l of words) { g.fillStyle = '#0b5236'; g.fillText(l, x + 2, 41); g.fillStyle = '#128353'; g.fillText(l, x, 39); x += g.measureText(l).width + gap; } }
    const tx = pixelTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const sign = oq(tx);
    bent(-.98, -9, 9, y0 + .16, y0 + 1.49, 14, true).mesh(s, sign); bent(.98, -9, 9, y0 + .16, y0 + 1.49, 14, true, true).mesh(s, sign);
    const frieze = cellTexture(128, 64, .84, .42, (g, w, h) => { g.fillStyle = '#24508f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8eef2'; g.lineWidth = 4; for (const x of [0, w / 2, w]) { g.beginPath(); g.arc(x, h / 2, 19, 0, 7); g.stroke(); } g.fillStyle = '#5fb0c9'; for (const x of [0, w / 2, w]) { g.beginPath(); g.arc(x, h / 2, 9, 0, 7); g.fill(); } g.fillStyle = '#e8eef2'; for (const x of [w / 4, w * 3 / 4]) { g.save(); g.translate(x, h / 2); g.rotate(.785); g.fillRect(-6, -6, 12, 12); g.restore(); } g.fillRect(0, 0, w, 4); g.fillRect(0, h - 4, w, 4); }), fm = new THREE.MeshLambertMaterial({ map: frieze, side: THREE.DoubleSide });
    const band = bent(-1.12, -half, half, y0 + 1.57, y0 + 1.99, 20, false), other = bent(1.12, -half, half, y0 + 1.57, y0 + 1.99, 20, false); for (const k of ['p', 'n', 'u', 'c']) for (const v of other[k]) band[k].push(v);
    for (const q of [-1, 1]) { const A = P(q * (half + .02), -1.1), B = P(q * (half + .02), 1.1); band.wall(...A, ...B, y0 + 1.57, y0 + 1.99, 0); } band.mesh(s, fm);
    // Panjara: o'rtadagi darvoza ochiq, qolganlari yopiq; ikki tomonda bog' chegarasi bo'ylab davom etadi
    const net = new Sheet(), bar = (x0, z0, x1, z1) => addCollider(...s.world((x0 + x1) / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, z1 - z0) * M, .14 * M, s.rot - Math.atan2(z1 - z0, x1 - x0), 0, 4.4 * M, 'thin'), block = (...q) => { net.wall(...q, 0, 3); bar(...q); };
    const fan = new THREE.TorusGeometry(1.35, .07, 4, 14, Math.PI), fans = [];
    for (let i = 0; i < 5; i++) { const a = (i - 2) * 4.9, A = P(a - 1.45), B = P(a + 1.45), mid = P(a); if (i !== 2) { net.wall(...A, ...B, up, up + 3, 0); bar(...A, ...B); } else for (const [Q, d] of [[A, -1], [B, 1]]) net.wall(Q[0], Q[1], Q[0] + d * .25, Q[1] - 1.5, up, up + 3, 0);
      if (i % 4) { fans.push({ geo: fan, m: mat4(mid[0], up + 3, mid[1], 1, 1, 1, 0, -a / R), color: '#16181b' }, { geo: fan, m: mat4(mid[0], up + 3, mid[1], .55, .55, .55, 0, -a / R), color: '#16181b' }); for (let k = 1; k < 8; k++) fans.push({ geo: new THREE.BoxGeometry(1.3, .05, .05).translate(.65, 0, 0), m: mat4(mid[0], up + 3, mid[1], 1, 1, 1, 0, -a / R, k / 8 * Math.PI), color: '#16181b' }); } }
    s.mesh(mergeGeo(fans), V).castShadow = false;
    const post = ([x, z]) => s.put('box', x, 0, z, .7, 3.2, .7, stone), local = (x, z) => { const c = Math.cos(s.rot), n = Math.sin(s.rot), e = s.m.elements, a = (x - e[12]) / M, b = (z - e[14]) / M; return [a * c - b * n, a * n + b * c]; };
    block(...P(17.6), ...P(23)); post(P(23));
    { let A = local(-248.5, -407.3); post(A); for (const q of [[-247, -405.7], [-245, -403.7], [-242.6, -401.6], [-240, -399.7]]) { const B = local(...q); block(...B, ...A); post(B); A = B; } }
    net.mesh(s, iron).castShadow = false;
    // Favvora maydoni: archa, dumaloq buta va sharli chiroqlar
    const w = new Site(0, 0, 0), wp = (x, z, k, kind) => plant(w, x / M, z / M, k, kind);
    for (const [x, z, k] of [[-245.3, -422.4, 1.3], [-243.6, -426.3, 1.1], [-241.4, -422.6, 1.4], [-242.2, -430.4, 1], [-238.6, -428, 1.3], [-233.8, -427.6, 1.2], [-239.8, -431.8, 1], [-228.6, -425.4, 1.2], [-243, -409.6, 1.3], [-240.4, -406.6, 1.1], [-236.6, -404.6, 1.3], [-237.8, -410.6, 1.4], [-232.4, -406.8, 1.2], [-227.6, -407.6, 1.4], [-227, -403.2, 1.2], [-230.8, -402.8, 1], [-225.2, -412.2, 1.3], [-224.6, -408.4, 1]]) wp(x, z, k);
    for (const [x, z] of [[-244.4, -424], [-242.6, -424], [-240.4, -429.6], [-236.4, -430.4], [-235.6, -427.4], [-229.4, -424.6], [-227.6, -424.2], [-242, -407.4], [-238.8, -408], [-235.8, -408.4], [-232.8, -404.4], [-229.4, -405.2], [-226.4, -405.4], [-226.2, -410.4], [-227, -418.4], [-234.4, -424.4], [-233, -410.9], [-230.2, -412]]) wp(x, z, .9, 'buta');
    for (const [x, z, k, kind] of [[-219.4, -424.4, .7], [-223.6, -426.8, .9, 'buta'], [-228.4, -429.4, .8], [-233.4, -431.8, .9, 'buta'], [-238.4, -434.6, .75], [-216.8, -421.4, .9, 'buta'], [-217.4, -418.9, .7], [-220.2, -411.8, .9, 'buta'], [-222.6, -407.6, .75], [-224.2, -404, .9, 'buta'], [-225.6, -399.6, .7]]) wp(x, z, k, kind);
    for (const [x, z] of [[-246.8, -418.4], [-246.4, -412.4], [-240.6, -419.6], [-240.3, -413], [-229.4, -423], [-229, -410.8], [-223.8, -417.8], [-232.8, -432], [-229.6, -399.6], [-240.8, -434]]) globes(w, x / M, z / M);
  }

  /* ═══ Avesto yodgorligi: to'rt ustun, halqa va yoylar ichida qoyalar bilan tosh kitob ═══ */
  s = at('avesto');
  {
    const Y = 1.8, up = .45, H = 16.6, st = new Sheet(), g = new Sheet(), gr = new Sheet(), top = new Sheet(), rock = new Sheet();
    const speck = cellTexture(256, 256, 2.2, 2.2, (c, w, h) => { const r = makeRng(21), col = ['#6f5b4f', '#b7a290', '#9d8574', '#54443b', '#cdbbaa', '#8b7263']; c.fillStyle = '#9c8777'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2300; i++) { c.fillStyle = col[r() * 6 | 0]; const x = r() * w, y = r() * h, q = 2 + r() * 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + q, y + q * r()); c.lineTo(x + q * r(), y + q); c.fill(); } });
    const granite = new THREE.MeshLambertMaterial({ map: speck, vertexColors: true, side: THREE.DoubleSide, emissive: '#574a41', emissiveIntensity: .34 });
    // Aylana zinapoya: 12 pog'ona
    for (let i = 0; i < 12; i++) { const r = 14 - i * .4, y = i * .15; st.color('#a3948a').curve(0, 0, r, -Math.PI, Math.PI, y, y + .15, 48); st.color('#ddd0c5').ring(0, 0, y + .15, i === 11 ? 0 : r - .4, r, 48); }
    st.mesh(s, granite);
    // Oldidagi maydoncha va uch keng pog'ona
    for (let i = 0; i < 3; i++) { const e = (2 - i) * .8; gr.color(i === 2 ? '#8b9291' : '#9aa1a0').box(-13.8 - e, 13.8 + e, i * .15, i * .15 + .15, 3, 38.6 + e); }
    gr.mesh(s, V); top.quad([-13.4, up + .012, 38.2], [13.4, up + .012, 38.2], [13.4, up + .012, 3], [-13.4, up + .012, 3], [0, 0], [26.8, 0], [26.8, 35.2], [0, 35.2]);
    top.mesh(s, new THREE.MeshLambertMaterial({ map: cellTexture(256, 256, 3.2, 3.2, (c, w, h) => { const r = makeRng(4), col = ['#cbbfae', '#bfb6a8', '#c6ab9c', '#d3c9b8', '#b9a89a', '#c9b7a6']; c.fillStyle = '#a79c8d'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = col[r() * 6 | 0]; c.fillRect(i * 32 + 1.5, j * 32 + 1.5, 29, 29); } }) })).castShadow = false;
    platform(s, 46, (x, z) => { const m = Y * clamp((14.2 - Math.hypot(x, z)) / 4.8, 0, 1), e = Math.min(15.4 - Math.abs(x), 40.2 - z) / 2.4; return Math.max(m, z > 3 && e > 0 ? up * Math.min(1, e) : 0); });
    // Hovuzlar: yo'lakning ikki yonida
    for (const q of [-1, 1]) {
      const x = q * 8.8, z = 34.3; s.put('box', x, up, z, 8.6, .32, 7, '#2b409c', { shadow: false });
      for (const [a, b, w, d] of [[0, -3.7, 9.4, .4], [0, 3.7, 9.4, .4], [-4.5, 0, .4, 7], [4.5, 0, .4, 7]]) { s.put('box', x + a, up, z + b, w, .52, d, '#a9aca4').put('box', x + a, up + .52, z + b, w + .12, .07, d + .12, '#d4d4cc'); addCollider(...s.world(x + a, z + b), w * M, d * M, s.rot, 0, 1.4 * M, 'thin'); }
    }
    // Ustunlar (tepasi shoxdek qayrilgan) va tashqariga tushgan yoylar
    for (const a of [45, 135, 225, 315]) {
      const t = a * DEG, n = Math.sin(t), c = Math.cos(t), f = Math.sign(n * c), p = new THREE.Shape(), w = .86;
      p.moveTo(-w * f, 0); p.lineTo(w * f, 0); p.lineTo(w * f, H - 5); p.quadraticCurveTo(w * f, H - 2, (w + .3) * f, H); p.bezierCurveTo(w * .3 * f, H - .5, -w * f, H - 1.6, -w * f, H - 3); p.closePath();
      g.add(new THREE.ExtrudeGeometry(p, { depth: .72, bevelEnabled: false, curveSegments: 8 }), mat4(n * 4.7, Y - .1, c * 4.7, 1, 1, 1, 0, t)); addCollider(...s.world(n * 5.06, c * 5.06), 1.8 * M, .8 * M, s.rot + t, 0, H * M, 'thin');
      const q = new THREE.Shape(), N = 16; for (let i = 0; i <= N; i++) { const k = i / N * Math.PI / 2; q[i ? 'lineTo' : 'moveTo'](5 + 7.3 * Math.cos(k), .1 + 11.5 * Math.sin(k)); } for (let i = N; i >= 0; i--) { const k = i / N * Math.PI / 2; q.lineTo(5 + 5.7 * Math.cos(k), .1 + 10.3 * Math.sin(k)); }
      g.add(new THREE.ExtrudeGeometry(q, { depth: 1.2, bevelEnabled: false }).translate(0, 0, -.6), mat4(0, 0, 0, 1, 1, 1, 0, t - Math.PI / 2)); addCollider(...s.world(n * 11.5, c * 11.5), 1.3 * M, 2 * M, s.rot + t, 0, 4 * M, 'thin');
    }
    // Halqa: keng ustki, torroq pastki belbog' va osma bezaklar
    g.color('#c9bdb4').curve(0, 0, 4.85, -Math.PI, Math.PI, 12.8, 15.2, 40).curve(0, 0, 4.55, -Math.PI, Math.PI, 11.1, 12.8, 40).curve(0, 0, 3.95, -Math.PI, Math.PI, 11.1, 15.2, 32).ring(0, 0, 15.2, 3.95, 4.85, 40).ring(0, 0, 12.8, 4.5, 4.85, 40, -1).ring(0, 0, 11.1, 3.95, 4.55, 40, -1);
    for (const a of [-24, 24, 156, 204]) { const t = a * DEG, m = mat4(Math.sin(t) * 4.2, 0, Math.cos(t) * 4.2, 1, 1, 1, 0, t); g.add(new THREE.BoxGeometry(1.1, .6, .6).translate(0, 10.85, 0), m).add(new THREE.BoxGeometry(.55, .55, .5).translate(0, 10.3, 0), m); }
    g.mesh(s, granite);
    // Qoyalar
    const boulder = (x, z, w, h, d, lx, lz, seed) => {
      const r = makeRng(seed), n = 6, col = ['#c49c80', '#b0866b', '#d3ae92', '#a27a62', '#bb9176'], ring = (y, k, ox, oz) => Array.from({ length: n }, (_, i) => { const a = (i + .5 * r()) / n * 6.283, q = k * (.82 + .36 * r()) / 2; return [x + ox + Math.cos(a) * w * q, Y + y * h * (.86 + .28 * r()), z + oz + Math.sin(a) * d * q]; });
      const A = ring(0, 1, 0, 0), B = ring(.5, 1, lx * .4, lz * .4), C = ring(.84, .5, lx * .9, lz * .9), T = [x + lx * 1.5, Y + h, z + lz * 1.5];
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (const [a, b] of [[A, B], [B, C]]) rock.color(col[r() * 5 | 0]).quad(a[j], a[i], b[i], b[j], [0, 0], [0, 0], [0, 0], [0, 0]); rock.color(col[r() * 5 | 0]).quad(C[j], C[i], T, T, [0, 0], [0, 0], [0, 0], [0, 0]); }
    };
    boulder(-1.75, -.1, 1.5, 3.4, 1.7, .5, 0, 3); boulder(-.35, -1, 2, 4, 1.9, .55, 0, 8); boulder(.75, -.9, 1.9, 4.5, 1.7, .7, .1, 12); boulder(1.7, -.3, 2.2, 3.3, 1.9, .4, 0, 17); boulder(2.1, .9, 1.1, 2, 1.1, .4, 0, 23); boulder(-1.9, .9, .9, 1.7, .9, -.1, 0, 31); rock.mesh(s, V);
    addCollider(...s.world(0, .1), 5 * M, 3.6 * M, s.rot, 0, 6 * M, 'thin');
    // Ochiq tosh kitob
    s.put('box', 0, Y, 1.75, 2.7, .16, .9, '#cfd2cc').put('box', -.58, Y + .16, 1.75, 1.2, 1.75, .34, W, { ry: .2 }).put('box', .58, Y + .16, 1.75, 1.2, 1.75, .34, W, { ry: -.2 }).put('cyl', .62, Y + .16, 1.98, .42, 1.82, .42, W).put('box', 0, Y + .16, 1.62, .3, 1.75, .3, '#dfe2dc');
    plaque(s, .96, 1.4, -.55, Y + 1.06, 1.93, .2, (c, w, h) => { c.fillStyle = W; c.fillRect(0, 0, w, h); write(c, 'AVESTO', w * .1, h * .11, h * .13, '#5b6068', 1, 'Georgia, serif', w * .8); c.fillStyle = '#7d838a'; const r = makeRng(6); for (let i = 0; i < 15; i++) c.fillRect(w * .1, h * (.22 + i * .05), w * (.55 + .28 * r()), h * .014); }, 256);
    for (let a = 96; a <= 264; a += 14) plant(s, Math.sin(a * DEG) * 19.4, Math.cos(a * DEG) * 19.4, a % 28 ? .9 : 1.2, a % 42 ? 'archa' : 'buta');
    for (const q of [-1, 1]) { plant(s, q * 17.6, 36, 1.1); plant(s, q * 17.8, 29, .9); plant(s, q * 17.6, 22, 1.2); }
  }

  /* ═══ To'maris Nur: to'rt tomoni birdek — burchak minoralari, ko'k qanotlar, yoy va dumaloq peshtoq ═══ */
  s = at('tomaris');
  {
    const F = 30.4, up = 19.6, fl = 1.3, be = new Sheet(), bl = new Sheet(), tl = new Sheet(), so = new Sheet(), sh = new Sheet(), O = [0, 0], black = '#1b1d20', red = '#6d3d36';
    const bx = (S, u0, u1, y0, y1, z0, z1) => S.box(Math.min(u0, u1), Math.max(u0, u1), y0, y1, z0, z1), arc = (a, b, k) => [4 + a * Math.sin(k), up - b * Math.cos(k)];
    const face = (S, a, b, c, d) => S.to(0, 0, 1).quad(a, b, c, d, [a[0], a[1]], [b[0], b[1]], [c[0], c[1]], [d[0], d[1]]).to(), side = (S, x, p, out) => S.to(out, 0, 0).quad(...p.map(([z, y]) => [x, y, z]), ...p.map(([z, y]) => [z, y])).to();
    for (const q of [-1, 1]) {
      const X = u => q * u, N = 14, wall = (S, u0, u1, y0, y1, z, v) => q > 0 ? S.wall(u0, z, u1, z, y0, y1, v) : S.wall(-u1, z, -u0, z, y0, y1, v);
      for (let i = 0; i < N; i++) {
        const k = i / N * Math.PI / 2, l = (i + 1) / N * Math.PI / 2, a = arc(11, 13.2, k), b = arc(11, 13.2, l), c = arc(13, 14.4, k), d = arc(13, 14.4, l), z = F + .55, w = F - .3;
        face(tl, [X(a[0]), a[1], w], [X(b[0]), b[1], w], [X(b[0]), up, w], [X(a[0]), up, w]);                                            // yoy ichidagi oyna
        face(bl, [X(c[0]), 5.1, F], [X(d[0]), 5.1, F], [X(d[0]), d[1], F], [X(c[0]), c[1], F]);                                        // yoy ostidagi ko'k devor
        face(be, [X(c[0]), c[1], z], [X(d[0]), d[1], z], [X(b[0]), b[1], z], [X(a[0]), a[1], z]);                                      // och rang yoyning o'zi
        for (const [e, f, y] of [[a, b, 1], [c, d, -1]]) be.to(-q * y, y, 0).quad([X(e[0]), e[1], w], [X(f[0]), f[1], w], [X(f[0]), f[1], z], [X(e[0]), e[1], z], O, O, O, O).to();
      }
      bx(be, X(15), X(17), up, 21.7, F - 1.5, F + .56); bx(be, X(3.9), X(15), up - .2, 20.9, F - 2, F + .25); bx(be, X(3.9), X(15), 20.7, 21.2, F - 2, F + .5);
      wall(bl, 17, 20.5, 5.1, 19, F); bx(be, X(17), X(20.9), 18.9, 21.4, F - 3, F + .9); bx(be, X(20.4), X(24.4), 19, 21.4, F - 4, F - .8);
      side(bl, X(20.5), [[F - 1.4, 5.1], [F, 5.1], [F, 19], [F - 1.4, 19]], q); wall(bl, 20.5, 24.3, 5.1, 19, F - 1.4); wall(tl, 21.5, 23.5, 5.7, 18.5, F - 1.32);
      bx(be, X(4.6), X(21), 4.75, 5.15, F - .4, F + .7); wall(sh, 5.6, 20.5, fl, 4.8, F - .35, 0); wall(sh, 20.5, 24.3, fl, 5.1, F - 1.36, 0);
      so.color(black); for (const [a, b] of [[5.4, 6.4], [12.3, 13.1], [17.6, 20.6]]) bx(so, X(a), X(b), fl, 4.8, F - .6, F + .05);
      // Minora: old yuzi, ichki yonlari
      wall(be, 24.3, 28, fl, 25, F + .15); side(be, X(24.3), [[F - 1.4, fl], [F + .15, fl], [F + .15, 25], [F - 1.4, 25]], -q); side(be, X(24.3), [[F - 6.3, 20], [F - 1.4, 20], [F - 1.4, 25], [F - 6.3, 25]], -q);
      // Peshtoqning yon qanotlari
      const pr = [[1.5, 5], [2, 8.5], [2.6, 13.5], [3, 19], ...[1, 2, 3, 4, 5, 6].map(i => [3 * Math.cos(i * .2618), 19 + 3.7 * Math.sin(i * .2618)]), [-5, 22.7]];
      for (let i = 0; i < pr.length - 1; i++) {
        const [a, b] = [pr[i], pr[i + 1]], P = (u, r, e = 0) => [X(u), r[1], F + r[0] - e]; be.to(0, .5, 1).quad(P(2.65, a), P(4, a), P(4, b), P(2.65, b), [0, a[1]], [1.35, a[1]], [1.35, b[1]], [0, b[1]]).to();
        if (i < 9) { side(be, X(4), [[F - .3, a[1]], [F + a[0], a[1]], [F + b[0], b[1]], [F - .3, b[1]]], q); be.to(-q, 0, 0).quad(P(2.65, a, .4), P(2.65, a), P(2.65, b), P(2.65, b, .4), O, O, O, O).to(); }
      }
      side(be, X(4), [[F - 5, 20], [F, 20], [F, 22.7], [F - 5, 22.7]], q);
      if (q > 0) { let L = 0; for (let i = 1; i < pr.length - 1; i++) { const [a, b] = [pr[i], pr[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); tl.quad([-2.65, a[1], F + a[0] - .38], [2.65, a[1], F + a[0] - .38], [2.65, b[1], F + b[0] - .38], [-2.65, b[1], F + b[0] - .38], [0, L], [5.3, L], [5.3, L + l], [0, L + l]); L += l; } }
      // Qora kirish ravoqi
      so.to(0, 0, 1).color(black).quad([X(2.6), fl, F + 3.4], [X(5), fl, F + 3.4], [X(5.6), 5.4, F + 3.4], [X(3.6), 4.9, F + 3.4], O, O, O, O).to(q, 0, 0).quad([X(5), fl, F - .3], [X(5), fl, F + 3.4], [X(5.6), 5.4, F + 3.4], [X(5.6), 5.4, F - .3], O, O, O, O).to(-q, 0, 0).quad([X(2.6), fl, F + .4], [X(2.6), fl, F + 3.4], [X(3.6), 4.9, F + 3.4], [X(3.6), 4.9, F + .4], O, O, O, O);
      so.to(0, 0, 1).color('#c3c7ca').quad([X(2.6), fl, F + 3.43], [X(2.74), fl, F + 3.43], [X(3.76), 4.93, F + 3.43], [X(3.6), 4.93, F + 3.43], O, O, O, O);
      so.to(q, 0, 0).color(black).quad([X(3.32), 5.42, F + 1], [X(3.32), 5.42, F + 3.92], [X(3.02), 9.92, F + 3.12], [X(3.02), 9.92, F + 1], O, O, O, O).to();
    }
    // Burchakning dumaloq oynasi, tomi
    tl.curve(28, F - 2.6, 2.75, 0, Math.PI / 2, fl, 23.4, 8); be.curve(28, F - 2.6, 2.8, 0, Math.PI / 2, 23.4, 25, 8);
    { const R = [[24.3, F - 6.3], [24.3, F + .15], [28, F + .15], ...[1, 2, 3, 4, 5].map(i => [28 + 2.8 * Math.sin(i * .3142), F - 2.6 + 2.8 * Math.cos(i * .3142)]), [F + .15, F - 6.3]]; so.color('#c9c4b8').to(0, 1, 0); for (let i = 1; i < R.length - 1; i++) so.quad(...[R[0], R[i], R[i + 1], R[i + 1]].map(p => [p[0], 24.98, p[1]]), O, O, O, O); }
    // Ekran, ravoq shifti, eshik
    const inch = y => F + 3.92 - (y - 5.4) * .178; so.to(0, .3, 1).color(black).quad([-3.32, 5.4, inch(5.4)], [3.32, 5.4, inch(5.4)], [3.02, 9.92, inch(9.92)], [-3.02, 9.92, inch(9.92)], O, O, O, O).quad([-3.02, 9.92, F + 3.12], [3.02, 9.92, F + 3.12], [3.02, 9.92, F + 1], [-3.02, 9.92, F + 1], O, O, O, O).quad([-5.6, 5.4, F - .3], [5.6, 5.4, F - .3], [5.6, 5.4, F + 3.9], [-5.6, 5.4, F + 3.9], O, O, O, O).quad([-3.6, 4.9, F + 3.4], [3.6, 4.9, F + 3.4], [5.6, 5.4, F + 3.4], [-5.6, 5.4, F + 3.4], O, O, O, O).quad([-3.6, 4.9, F + .4], [3.6, 4.9, F + .4], [3.6, 4.9, F + 3.4], [-3.6, 4.9, F + 3.4], O, O, O, O);
    so.color('#5d544b').quad([-2.6, 6, inch(6) + .04], [2.6, 6, inch(6) + .04], [2.45, 9.4, inch(9.4) + .04], [-2.45, 9.4, inch(9.4) + .04], O, O, O, O);
    so.color('#2b3338').box(-3.6, 3.6, fl, 4.9, F - .2, F + .4); so.color('#d5d8d8'); for (const u of [-1.9, -.07, 1.75]) so.box(u, u + .14, fl, 3.7, F + .4, F + .46); so.box(-1.9, 1.89, 3.6, 3.75, F + .4, F + .46);
    for (const S of [be, bl, tl, so, sh]) S.four();
    be.mesh(s, oq(cellTexture(256, 128, 5, 2, (g, w, h) => { g.fillStyle = '#cfc7b8'; g.fillRect(0, 0, w, h); g.fillStyle = '#d5cdbf'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); g.fillStyle = '#a9a193'; for (const y of [0, h / 2]) g.fillRect(0, y, w, 1.6); g.fillRect(0, 0, 1.4, h / 2); g.fillRect(w / 2, h / 2, 1.4, h / 2); }), { side: THREE.DoubleSide, emissive: '#6c727a', emissiveMap: null, emissiveIntensity: .32 }));
    bl.mesh(s, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: '#24407c', emissiveIntensity: .35, map: cellTexture(256, 128, 6, 1.6, (g, w, h) => { g.fillStyle = '#3e62ad'; g.fillRect(0, 0, w, h); g.fillStyle = '#4468b3'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); g.fillStyle = '#304f93'; for (const y of [0, h / 2]) g.fillRect(0, y, w, 2); g.fillRect(0, 0, 1.6, h / 2); g.fillRect(w / 2, h / 2, 1.6, h / 2); }) }));
    tl.mesh(s, glossy({ roughness: .16, metalness: .15, side: THREE.DoubleSide, map: cellTexture(256, 256, 5.3, 7.6, (g, w, h) => { const r = makeRng(15); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = r() * 26; g.fillStyle = `rgb(${50 + k},${98 + k},${112 + k})`; g.fillRect(i * w / 4, j * h / 4, w / 4, h / 4); } g.fillStyle = '#16262c'; for (let i = 0; i < 4; i++) { g.fillRect(i * w / 4, 0, 4, h); g.fillRect(0, i * h / 4, w, 3); } }) }, .28));
    sh.mesh(s, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: cellTexture(1024, 256, 14.9, 3.5, (g, w, h) => {
      const r = makeRng(9), n = 10, p = w / n; g.fillStyle = '#20272b'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) { const x = i * p, k = [0, 1, 0, 2, 3, 3, 1, 0, 4, 4][i];
        if (k === 1) { g.fillStyle = '#e4e6e5'; g.fillRect(x + 8, 40, p - 16, h); g.fillStyle = '#4a565b'; g.fillRect(x + 16, 50, p / 2 - 20, h); g.fillRect(x + p / 2 + 4, 50, p / 2 - 20, h); }
        else if (k > 1) { g.fillStyle = ['#d9a441', '#d8d2c4', '#2c9c97'][k - 2]; g.fillRect(x + 4, 6, p - 8, h); for (let j = 0; j < 9; j++) { g.fillStyle = [['#c4502e', '#f0d27a', '#7d9a3a'], ['#e4683f', '#e8b04a', '#8a9b4a'], ['#bfe6df', '#f1e3b0', '#1d6f6c']][k - 2][r() * 3 | 0]; g.beginPath(); g.arc(x + 14 + r() * (p - 28), 30 + r() * (h - 50), 9 + r() * 14, 0, 7); g.fill(); } }
        else { g.fillStyle = '#364449'; g.fillRect(x + 5, 8, p - 10, h); g.fillStyle = 'rgba(190,215,220,.16)'; g.beginPath(); g.moveTo(x + 12, h); g.lineTo(x + 46, 8); g.lineTo(x + 70, 8); g.lineTo(x + 36, h); g.fill(); }
        g.fillStyle = '#cfd3d2'; g.fillRect(x, 0, 4, h); } g.fillRect(0, 0, w, 6);
    }) }));
    so.mesh(s, V);
    // Tom, poydevor va to'siqlar
    s.put('box', 0, 0, 0, 57.4, 20.5, 57.4, '#b7b3aa').put('box', 0, 0, 0, 2 * F + 1.6, fl, 2 * F + 1.6, red); for (const [x, z, w, d] of [[-9, -6, 9, 5], [12, 8, 6, 9], [10, -14, 4, 4]]) s.put('box', x, 20.5, z, w, 1.7, d, '#9fa3a4');
    addCollider(...s.world(0, 0), 2 * F * M, 2 * F * M, s.rot, -.1, 25 * M, 'bino'); addCollider(...s.world(0, 0), (2 * F + 1.6) * M, (2 * F + 1.6) * M, s.rot, -.1, fl * M, 'thin');
    const thin = (S, u, z, w, d, h = 2.3) => addCollider(...S.world(u, z), w * M, d * M, S.rot, 0, h * M, 'thin');
    for (let k = 0; k < 4; k++) {
      const S = new Site(LM.tomaris.x, LM.tomaris.z, LM.tomaris.rot + k * 90); addCollider(...S.world(0, F + 1.6), 11 * M, 3.4 * M, S.rot, -.1, 22 * M, 'bino'); if (!k) continue;
      S.put('box', 0, 0, F + 2.6, 14, fl, 5.2, red); for (let i = 0; i < 7; i++) S.put('box', 0, 0, F + 5.4 + i * .4, 14, fl - (i + 1) * .165, .42, i % 2 ? '#7d4a41' : '#8a564c', { shadow: false }); for (const q of [-1, 1]) thin(S, q * 7, F + 4.4, .3, 7);
    }
    platform(s, 62, (x, z) => { for (let k = 0; k < 4; k++) { const [u, d] = [[x, z], [-z, x], [-x, -z], [z, -x]][k]; if (d < F || d > F + 11) continue;
      if (k) return Math.abs(u) > 7 ? 0 : fl * clamp((F + 8.2 - d) / 2.9, 0, 1);
      if (Math.abs(u) > F + .3) continue; if (d < F + 7) return fl; if (Math.abs(u) < 4.7) return fl * clamp((F + 10.7 - d) / 3.6, 0, 1); return u > 6.8 && u < 21 && d < F + 8.9 ? fl * clamp((21 - u) / 13, 0, 1) : 0; } return 0; });
    // Old tomondagi supa, zinapoya, ko'k ayvonchalar, panduslar
    s.put('box', 0, 0, F + 3.5, 2 * F + .6, fl, 7, red); for (let i = 0; i < 8; i++) s.put('box', 0, 0, F + 7 + i * .45 + .22, 9.4, fl - (i + 1) * .145, .46, i % 2 ? '#7d4a41' : '#8a564c', { shadow: false });
    const ex = new Sheet(), g0 = F + 7; ex.color('#b3a99c').quad([-F, fl + .02, g0 - .3], [F, fl + .02, g0 - .3], [F, fl + .02, F - .3], [-F, fl + .02, F - .3], O, O, O, O);
    for (const q of [-1, 1]) { const a = q * 4.7, b = q * 6.6; ex.color('#2f8ecb').quad([a, 2.05, g0 - .5], [b, 2.05, g0 - .5], [b, .55, g0 + 4.2], [a, .55, g0 + 4.2], O, O, O, O).quad([a, 2.05, g0 - .5], [b, 2.05, g0 - .5], [b, 3, g0 - 1.2], [a, 3, g0 - 1.2], O, O, O, O).quad([a, .55, g0 + 4.2], [b, .55, g0 + 4.2], [b, .1, g0 + 4.3], [a, .1, g0 + 4.3], O, O, O, O); for (const u of [a, b]) { ex.color('#2a80b8').quad([u, 2.05, g0 - .5], [u, .55, g0 + 4.2], [u, .2, g0 + 4.2], [u, 1.6, g0 - .5], O, O, O, O); ex.color(red).quad([u, 0, g0 - .5], [u, 0, g0 + 4.1], [u, .3, g0 + 4.1], [u, 1.7, g0 - .5], O, O, O, O); thin(s, u, g0 + 1.9, .3, 4.6); } thin(s, q * 5.65, g0 + 4.2, 1.9, .3); }
    ex.color('#97796c').quad([7, fl, g0], [21, 0.02, g0], [21, 0.02, g0 + 1.9], [7, fl, g0 + 1.9], O, O, O, O); ex.color(red).quad([7, 0, g0 + 1.9], [21, 0, g0 + 1.9], [21, .03, g0 + 1.9], [7, fl, g0 + 1.9], O, O, O, O);
    ex.color('#eef0f0'); for (const z of [g0 + .06, g0 + 1.88]) { for (const h of [.35, .7, 1.05]) ex.quad([7, fl + h, z], [21, h, z], [21, h + .07, z], [7, fl + h + .07, z], O, O, O, O); for (let u = 7; u <= 21; u += 1.75) { const y = fl * (21 - u) / 14; ex.box(u - .035, u + .035, y, y + 1.1, z - .035, z + .035); } }
    ex.mesh(s, V);
    thin(s, 14.6, g0 + 1.9, 12.8, .2); thin(s, 15.1, g0, 12, .2); thin(s, 25.8, g0, 9.8, .3); thin(s, -18.6, g0, 24, .3); for (const q of [-1, 1]) thin(s, q * (F + .3), F + 3.6, .3, 7);
    // Yozuvlar
    const sign = (S, text, w, h, x, y, z, col, font) => { const c = canvasOf(1024, Math.round(1024 * h / w)), g = c.getContext('2d'); g.textBaseline = 'middle'; for (const [d, k] of [[7, '#4b1216'], [0, col]]) write(g, text, 12 + d, c.height * .52 + d, c.height * .82, k, 1.3, font, 985); const t = pixelTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; S.mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .8 }), x, y, z).castShadow = false; };
    const old = 'italic 900|Georgia, "Noto Serif", serif', east = new Site(LM.tomaris.x, LM.tomaris.z, LM.tomaris.rot + 90);
    for (const S of [s, east]) sign(S, "TO'MARIS NUR", 9.9, 1.95, 9.75, 16.7, F + .1, '#f04a50', old);
    sign(s, 'GIPERMARKET', 7, 1.3, 15.4, 6.6, F + .14, '#f04a50', old); sign(s, 'AVIAKASSA', 5, .95, -15.8, 6.4, F + .14, '#f2f5f8', undefined); sign(s, '2006', 4.6, 1.8, 0, 23.6, F + .6, '#e2555c', undefined);
    const poster = (x, a, b) => plaque(s, 3.4, 11.6, x, 17.4, F + .22, 0, (g, w, h) => {
      const skew = (t, y, z, c, m) => { g.save(); g.transform(1, -.10, 0, 1, 0, w * .05); write(g, t, w * .09, y, z, c, 1.15, undefined, m); g.restore(); }; g.fillStyle = '#f4f3f6'; g.fillRect(0, 0, w, h); g.fillStyle = a; g.beginPath(); g.roundRect(w * .1, h * .028, w * .8, h * .05, h * .025); g.fill(); write(g, 'uzum bank', w * .24, h * .054, h * .036, '#ffffff', 1, undefined, w * .6);
      ['BU', 'YERDA', 'UZUM', "TO'LOV", 'BOR'].forEach((t, i) => skew(t, h * (.14 + i * .072), h * .082, a, w * (i % 4 ? .82 : .46))); g.fillStyle = b; g.beginPath(); g.roundRect(w * .07, h * .49, w * .86, h * .47, w * .07); g.fill();
      g.fillStyle = '#7ed23c'; g.beginPath(); g.moveTo(w * .93, h * .5); g.lineTo(w * .93, h * .56); g.lineTo(w * .7, h * .6); g.fill(); g.beginPath(); g.moveTo(w * .55, h * .95); g.lineTo(w * .93, h * .78); g.lineTo(w * .93, h * .85); g.fill(); skew('KESHBEK', h * .62, h * .062, '#ffffff', w * .74); g.save(); g.translate(w * .5, h * .78); g.rotate(-.16); g.fillStyle = a; g.beginPath(); g.roundRect(-w * .42, -h * .068, w * .84, h * .136, w * .05); g.fill(); write(g, 'uzum', -w * .34, -h * .02, h * .06, 'rgba(255,255,255,.55)', 1.1); g.fillStyle = '#d9d2ea'; g.fillRect(w * .2, h * .012, w * .1, h * .02); g.restore();
    }, 384);
    poster(26.2, '#6a3fb0', '#24202b'); poster(-26.2, '#6a3fb0', '#e2562f');
    // Hovli: maysa atrofidagi toshlar, chiroqlar, o'rindiqlar, sharsimon daraxtlar
    for (const q of [-1, 1]) {
      for (const [x, z, w, d] of [[19.5, 42.6, 21.4, .4], [19.5, 56.4, 21.4, .4], [9, 49.5, .4, 14.2], [30, 49.5, .4, 14.2]]) s.put('box', q * x, 0, z, w, .38, d, red);
      for (const [x, z] of [[12.5, 46], [19, 45.4], [25.6, 46.2], [16, 53], [23.5, 53]]) { s.put('cyl', q * x, 0, z, .2, 2, .2, '#6d5743').put('crown', q * x, 2.5, z, 2.3, 1.7, 2.3, x % 2 ? '#7f7a3c' : '#8a7440', { ry: x }); thin(s, q * x, z, .4, .4); }
      for (const [x, z] of [[7.2, 43.4], [7.2, 57], [30.8, 58.4]]) { s.put('cyl', q * x, 0, z, .3, 4.3, .3, '#eceae4').put('cyl', q * x, 3.3, z, .5, .8, .5, W).put('cone', q * x, 4.25, z, 1.7, .5, 1.7, W); thin(s, q * x, z, .4, .4, 4); }
      for (const z of [47, 52]) s.put('box', q * 7.6, .42, z, .6, .1, 2.2, '#ece9e0').put('box', q * 7.9, .5, z, .1, .6, 2.2, '#ece9e0').put('box', q * 7.6, 0, z - 1, .7, .75, .14, '#e2541e').put('box', q * 7.6, 0, z + 1, .7, .75, .14, '#e2541e');
    }
  }

  /* ═══ RANCH universiteti: zinali bosh bino, oynavand peshtoq, ikki baland qanot, ko'prik-ulagichlar, darvoza ═══ */
  s = at('ranch');
  {
    const F = 30.5, F1 = F + 1.4, Fc = F + 3.2, fl = 2.8, H = 14.8, S = new Sheet(), gl = new Sheet(), net = new Sheet(), ink = '#3c474d', dark = '#4a545a', lite = '#e9ebeb', stone = '#94989a', roofC = '#59646b';
    // Barcha devorlar bitta suratda: [x, y, eni, bo'yi] metrda, 64×32 metrlik varaqda
    const cell = { A: [0, 0, 17.2, H], B: [17.6, 0, 30.85, 26.4], C: [49, 0, 13.2, 17.6], D: [0, 15.2, 17.2, 16.4], S: [49, 18, 6, 6], P: [56, 18, 7, 6], K: [49, 24.6, 10.6, 7.2], N: [17.6, 27, 12.6, 3.4], R: [31, 27, 8, 4.6], T: [40, 27, 8, 4.6], W: [61, 26, 2, 2] };
    const atlas = quality.tex < 1 ? 1536 : 2048, map = cellTexture(atlas, atlas / 2, 64, 32, (g, w) => {
      const k = w / 64, rr = makeRng(23); g.fillStyle = lite; g.fillRect(0, 0, w, w / 2);
      const into = (n, f) => { const [x, y, cw, ch] = cell[n]; g.save(); g.setTransform(k, 0, 0, k, x * k, (32 - y - ch) * k); g.beginPath(); g.rect(-.2, -.2, cw + .4, ch + .4); g.clip(); f((c, a, b, ww, hh) => { g.fillStyle = c; g.fillRect(a, ch - b - hh, ww, hh); }, cw, ch); g.restore(); };
      const clad = (r, cw, y0, y1, dy = .62) => { r('#eceeee', -.3, y0, cw + .6, y1 - y0 + .3); for (let y = y0; y < y1; y += dy) r('#dde0e1', -.3, y, cw + .6, .035); };
      const base = (r, cw, h) => { r(dark, -.3, -.3, cw + .6, h + .3); for (let y = .35; y < h; y += .35) for (let x = -.3 - rr() * 2; x < cw; x += 1.6 + rr() * 2) r(['#424c52', '#525d63', '#4a545a', '#566167'][rr() * 4 | 0], x, y - .35, 1.7, .33); };
      const pane = (r, x, y, ww, hh, split = 2) => { r('#cdd1d2', x - .06, y - .12, ww + .12, .12); r('#262c31', x, y, ww, hh); const n = split, u = (ww - .08) / n; for (let i = 0; i < n; i++) { r('#4d5f6d', x + .08 + i * u, y + .08, u - .08, hh - .16); r('#2f3c46', x + .08 + i * u, y + .08, u - .08, (hh - .16) * (.35 + rr() * .3)); } r('#262c31', x, y + hh * .72, ww, .06); };
      into('A', (r, cw, ch) => {
        clad(r, cw, fl, ch); base(r, cw, fl); for (const x of [5.73, 11.47]) r('#59636a', x - .05, fl, .1, ch - fl);
        for (let q = 0; q < 3; q++) for (let f = 0; f < 3; f++) for (let c = 0; c < 3; c++) { const x = q * 5.73 + .72 + c * 1.65, y = 3.75 + f * 3.7; if ((f === 2 && c !== 1) || (f === 1 && c === (q + 1) % 3) || (f === 0 && c === (q ? 1 : 0))) { r(stone, x - .1, y - (f ? .95 : 0), 1.2, 2.15 + (f ? .95 : 0) + (f < 2 ? .75 : .7)); r('#878b8d', x - .1, y + 2.5, 1.2, .04); } pane(r, x, y, 1, 2.15); }
        for (let i = 0; i < 4; i++) pane(r, 1.4 + i * 4.3, 1.25, 1.5, .8);
      });
      into('B', (r, cw, ch) => {
        clad(r, cw, 3.2, ch); base(r, cw, 3.2); for (const x of [5.75, 12.2, 21.9, 30.75]) r('#59636a', x - .05, 3.2, .1, ch);
        for (let f = 0; f < 6; f++) for (const x of [1.1, 3.6, 6.9, 9.6, 13.9, 17.4, 19.6, 23, 25.4, 27.9]) { const small = x === 13.9 || x === 17.4, y = 4.2 + f * 3.55; pane(r, x, y + (small ? .5 : 0), small ? .8 : 1.5, small ? .9 : 1.75, small ? 1 : 2); }
      });
      into('C', (r, cw, ch) => { clad(r, cw, .9, ch, .8); base(r, cw, .9); for (let f = 0; f < 5; f++) for (let i = 0; i < 4; i++) pane(r, 1.05 + i * 3.3, 1.7 + f * 3.1, 1.25, 1.45); });
      into('D', (r, cw, ch) => clad(r, cw, 0, ch));
      into('S', (r, cw, ch) => { for (let y = 0; y < ch; y += .6) for (let x = -.3 - rr(); x < cw; x += 1.2) r(['#989b9d', '#8d9193', '#a2a5a6', '#868a8d'][rr() * 4 | 0], x, y, 1.18, .58); for (let i = 0; i < 60; i++) r('rgba(255,255,255,.10)', rr() * cw, rr() * ch, .6 + rr(), .05); });
      into('P', (r, cw, ch) => base(r, cw, ch));
      into('K', (r, cw, ch) => { clad(r, cw, 0, ch); for (const y of [.9, 4.4]) for (const x of [1.1, 5.7]) pane(r, x, y, 2.9, 1.9, 4); });
      into('N', (r, cw, ch) => { r('#c3c9cc', -.3, -.3, cw + .6, ch + .6); for (let j = 0; j < 2; j++) for (let i = 0; i < 12; i++) { r('#17212c', i * 1.05 + .04, j * 1.7 + .04, .97, 1.62); for (let a = 1; a < 4; a++) r('#2a3846', i * 1.05 + .04, j * 1.7 + a * .42, .97, .025); r('#2a3846', i * 1.05 + .5, j * 1.7 + .04, .025, 1.62); } });
      into('R', (r, cw, ch) => { r('#6b767d', -.3, -.3, cw + .6, ch + .6); for (let x = 0; x < cw; x += .5) { r('#5c676e', x, -.3, .06, ch + .6); r('#78838a', x + .06, -.3, .05, ch + .6); } });
      into('T', (r, cw, ch) => { r('#dcddd8', -.3, -.3, cw + .6, ch + .6); for (let x = 0; x < cw; x += .8) r('#cbccc7', x, -.3, .03, ch + .6); for (let y = 0; y < ch; y += .766) r('#cbccc7', -.3, y, cw + .6, .03); });
      into('W', (r, cw, ch) => r('#ffffff', -.3, -.3, cw + .6, ch + .6));
    });
    // Rangli oddiy qismlar suratning oq burchagidan rang oladi
    const plain = (c, f) => { const n = S.u.length; S.color(c); f(S); for (let i = n; i < S.u.length; i += 2) { S.u[i] = 62; S.u[i + 1] = 27; } S.color('#ffffff'); };
    const bx = (c, ...b) => plain(c, q => q.box(...b)), O = [0, 0], flat = (c, ...p) => plain(c, q => q.quad(...p, O, O, O, O));
    const pan = (n, o, ex, ey, W, Hh, ou = 0, ov = 0, G = S) => { const [cx, cy, cw, ch] = cell[n], P = (a, b) => [0, 1, 2].map(i => o[i] + ex[i] * a + ey[i] * b); for (let u = 0; u < W - .01;) { let a = (ou + u) % cw; if (cw - a < 1e-3) a = 0; const du = Math.min(cw - a, W - u); for (let v = 0; v < Hh - .01;) { let b = (ov + v) % ch; if (ch - b < 1e-3) b = 0; const dv = Math.min(ch - b, Hh - v); G.quad(P(u, v), P(u + du, v), P(u + du, v + dv), P(u, v + dv), [cx + a, cy + b], [cx + a + du, cy + b], [cx + a + du, cy + b + dv], [cx + a, cy + b + dv]); v += dv; } u += du; } };
    const wl = (n, x0, z0, x1, z1, y0, y1, ou = 0, ov = 0) => { const L = Math.hypot(x1 - x0, z1 - z0); pan(n, [x0, y0, z0], [(x1 - x0) / L, 0, (z1 - z0) / L], [0, 1, 0], L, y1 - y0, ou, ov); };
    const top = (n, x0, x1, z0, z1, y) => pan(n, [x0, y, z1], [1, 0, 0], [0, 0, -1], x1 - x0, z1 - z0);
    const box = (n, x0, x1, y0, y1, z0, z1, ov = 0) => { wl(n, x0, z1, x1, z1, y0, y1, 0, ov); wl(n, x1, z1, x1, z0, y0, y1, 0, ov); wl(n, x1, z0, x0, z0, y0, y1, 0, ov); wl(n, x0, z0, x0, z1, y0, y1, 0, ov); };
    const solid = (x0, x1, z0, z1, y1, y0 = -.3) => addCollider(...s.world((x0 + x1) / 2, (z0 + z1) / 2), (x1 - x0) * M, (z1 - z0) * M, s.rot, y0 * M, y1 * M, 'bino');
    const thin = (x0, x1, z0, z1, h = 2.2) => addCollider(...s.world((x0 + x1) / 2, (z0 + z1) / 2), Math.max(.25, x1 - x0) * M, Math.max(.25, z1 - z0) * M, s.rot, -.1, h * M, 'thin');
    const slant = (n, x0, x1, z, y, len, tilt) => { const c = Math.cos(tilt), k = Math.sin(tilt); pan(n, [x0, y, z], [1, 0, 0], [0, k, -c], x1 - x0, len); flat('#8d979c', [x1, y - .12, z], [x0, y - .12, z], [x0, y + k * len - .12, z - c * len], [x1, y + k * len - .12, z - c * len]); };

    // ── Bosh bino: uch qavat, tomida ayvon va zal
    wl('A', -27.5, F, -10.3, F, 0, H); wl('A', 10.3, F, 27.5, F, 0, H); wl('A', 27.5, F, 27.5, -33.6, 0, H); wl('A', -27.5, -33.6, -27.5, F, 0, H); wl('A', 27.5, -33.6, -27.5, -33.6, 0, H);
    for (const [a, b, c, d] of [[-27.65, 27.65, F - .3, F + .12], [-27.65, -27.2, -33.7, F], [27.2, 27.65, -33.7, F], [-27.65, 27.65, -33.75, -33.4]]) bx('#c9ced0', a, b, H - .05, H + .22, c, d);
    top('T', -27.5, 27.5, 17, F, H + .02); top('R', -27.5, 27.5, -33.6, 17, H + .02);
    for (const x of [16.4, 23.6, 25.2, -16.4, -23.6]) for (let z = -31; z < 15; z += 3) flat('#2f3a42', [x, H + .06, z + 1.5], [x + .7, H + .06, z + 1.5], [x + .7, H + .06, z], [x, H + .06, z]);
    for (const [x, z] of [[14.6, 13], [18.6, 6], [-19, 9], [20, -12]]) bx('#dfe3e4', x, x + 1.6, H, H + 1, z, z + .9);
    for (const q of [-1, 1]) {                                             // zal: ikki nishabli tom, yon derazalari bilan
      flat(q > 0 ? '#7d8990' : '#c6cbc8', ...(q > 0 ? [[0, 20.4, 16.5], [11.6, 18.1, 16.5], [11.6, 18.1, -33], [0, 20.4, -33]] : [[-11.6, 18.1, 16.5], [0, 20.4, 16.5], [0, 20.4, -33], [-11.6, 18.1, -33]]));
      for (let z = -31; z < 15; z += 3.4) flat('#36424a', ...[[z + 2.2, 0], [z, 0], [z, 1], [z + 2.2, 1]].map(([v, t]) => [q * 11.03, t ? 17.4 : 15.7, v])); for (let z = -31; z < 14; z += 2.6) flat('#4a565e', [q * 8.6, 18.76, z + 1.4], [q * 9.5, 18.58, z + 1.4], [q * 9.5, 18.58, z], [q * 8.6, 18.76, z]);
    }
    bx(lite, -11, 11, H, 18.2, -33, 16.5); for (const [z, e] of [[16.52, 1], [-33.02, -1]]) flat(lite, [-11.4 * e, 18.1, z], [11.4 * e, 18.1, z], [0, 20.38, z], [0, 20.38, z]);
    solid(-27.5, 27.5, -33.6, F, H); solid(-11, 11, -33, 16.5, 20, H);

    // ── Peshtoq: o'rtada chiqib turgan oynali qism, yonlarida oq ustunlar va oynalar
    const pane = (x0, x1, y0, y1, z) => gl.wall(x0, z, x1, z, y0, y1);
    for (const q of [-1, 1]) {
      const r = (a, b) => q > 0 ? [a, b] : [-b, -a], put = (n, a, b, y0, y1, z0, z1) => { const [x0, x1] = r(a, b); box(n, x0, x1, y0, y1, z0, z1); };
      put('S', 9.5, 10.4, 0, 17.3, F - 9, F1 + .1); put('D', 5.7, 7.6, 0, 17.3, F - 1, F1 + .1); pane(...r(7.6, 9.5), .5, 17.3, F1 - .3); pane(...r(3.9, 5.7), fl, 17.3, F + .2); put('S', 3.2, 3.98, 8, 17.7, F - .5, Fc); put('P', 3.1, 4, fl, 8, F - .5, Fc);
      { const x = q * 4.02, a = [Fc - .02, F], [m, n] = q > 0 ? a : [a[1], a[0]]; wl('D', x, m, x, n, 8, 17.7); }
      bx(ink, ...r(3.9, 11), 17.1, 18.7, F - 10.4, F1 + .75); bx('#8f999d', ...r(3.9, 11.06), 18.7, 18.82, F - 10.4, F1 + .81);
      // Tomdagi ayvoncha: ustunli soyabon va quyosh panellari
      bx(ink, ...r(11, 20.8), 17.9, 18.5, F - 12.4, F - 6.4); for (const [x, z] of [[14.8, F - 7], [19.9, F - 7], [19.9, F - 11.8]]) bx(lite, ...r(x, x + .5), H, 17.9, z - .25, z + .25); { const [x0, x1] = r(11.4, 20.4); slant('N', x0, x1, F - 6.8, 18.65, 3.4, .28); }
      box('D', ...r(10.4, 13), H, 17.9, F - 13, F - 10.4); for (const [z0, z1] of [[17, F]]) { const x = q * 27.35, y = H + .2; net.wall(x, z1, x, z0, y, y + 1.05, 2.1); net.wall(...(q > 0 ? [10.4, F - .1, 27.35, F - .1] : [-27.35, F - .1, -10.4, F - .1]), y, y + 1.05, 2.1); }
      thin(...r(27, 27.4), 17, F, H + 1.2);
    }
    pane(-3.2, 3.2, 8.2, 17.7, Fc - .2); bx(ink, -4.6, 4.6, 17.4, 20.2, F - 6, Fc + .6); bx('#8f999d', -4.68, 4.68, 20.2, 20.32, F - 6, Fc + .68); box('D', -10.3, 10.3, H, 18.7, F - 10, F - .5); flat(roofC, [-10.9, 18.75, F1], [10.9, 18.75, F1], [10.9, 21.8, F - 10.3], [-10.9, 21.8, F - 10.3]); flat(ink, [10.9, 18.6, F - 10.3], [-10.9, 18.6, F - 10.3], [-10.9, 21.8, F - 10.3], [10.9, 21.8, F - 10.3]);
    for (const q of [-1, 1]) flat(ink, [q * 10.9, 18.7, F1], [q * 10.9, 18.7, F - 10.3], [q * 10.9, 21.8, F - 10.3], [q * 10.9, 21.8, F - 10.3]);
    for (let i = 0; i < 3; i++) slant('N', -9.45, 9.45, F + .4 - i * 3.5, 19.6 + i * .92, 3.4, .3);
    solid(-10.4, 10.4, F - 1, F1, 18.5); solid(-4, 4, F, Fc, 20); solid(-10.4, 10.4, F - 10, F, 21, H);
    // Kirish soyaboni: oq tasmali kulrang plita, ostida chiroqlar
    bx('#596266', -5, 5, 6.75, 7.35, Fc - .2, Fc + 3.3); bx('#f1f3f3', -5.04, 5.04, 7.35, 7.62, Fc - .2, Fc + 3.34); bx('#596266', -5.1, 5.1, 7.62, 8.2, Fc - .2, Fc + 3.4); bx('#b9c0c2', -4.8, 4.8, 6.7, 6.76, Fc, Fc + 3.1);
    for (const x of [-3.6, -1.8, 0, 1.8, 3.6]) s.put('box', x, 6.64, Fc + 1.7, .34, .06, .34, '#fff6df', { mat: 'glow', shadow: false });
    // Supa, zinapoya, yon devorchalar va panduslar
    box('S', -7.5, 7.5, 0, fl, F, 38); top('T', -7.5, 7.5, F, 38, fl + .01);
    for (let i = 0; i < 14; i++) { const h = fl - (i + 1) * .1867, z = 38 + i * .364; bx(i % 2 ? '#b9bbb7' : '#c6c8c4', -6.7, 6.7, 0, h + .01, z, z + .364); }
    for (const q of [-1, 1]) {
      const [a, b] = q > 0 ? [6.7, 7.5] : [-7.5, -6.7], Y = [[38, 3.15], [43.4, .42]], u0 = q * 7.5, u1 = q * 23.5, z0 = 33.5, z1 = 35.8;
      S.to(0, 1, 0); flat(lite, [a, .42, 43.4], [b, .42, 43.4], [b, 3.15, 38], [a, 3.15, 38]); S.to(0, 0, 1); flat(lite, [a, 0, 43.4], [b, 0, 43.4], [b, .42, 43.4], [a, .42, 43.4]); for (const x of [a, b]) S.to(x === a ? -1 : 1, 0, 0) && flat('#d5d8d8', [x, 0, 38], [x, 0, 43.4], [x, Y[1][1], 43.4], [x, Y[0][1], 38]);
      S.to(0, 1, 0); flat('#d3d5d1', [u0, fl + .01, z0], [u1, .03, z0], [u1, .03, z1], [u0, fl + .01, z1]); for (const z of [z0, z1]) { S.to(0, 0, z === z1 ? 1 : -1); flat(z === z1 ? '#e4e6e5' : '#c9cccb', [u0, 0, z], [u1, 0, z], [u1, .22, z], [u0, fl + .22, z]); for (const h of [.65, 1.05]) flat('#aeb6b9', [u0, fl + h, z], [u1, h, z], [u1, h + .07, z], [u0, fl + h + .07, z]); S.to(); for (let t = 0; t <= 1; t += .125) { const x = lerp(u0, u1, t), y = fl * (1 - t); bx('#aeb6b9', x - .035, x + .035, y, y + 1.1, z - .035, z + .035); } }
      const rx = (m, n) => q > 0 ? [m, n] : [-n, -m]; thin(...rx(6.7, 7.5), 38, 43.4, 3.7); thin(...rx(7.4, 7.6), 35.8, 38, 3.9); thin(...rx(7.4, 7.6), F1, 33.5, 3.9); thin(...rx(7.5, 22.8), 33.4, 33.5, 3.7); thin(...rx(7.5, 22.8), 35.8, 35.9, 3.7); net.wall(u0, q > 0 ? 38 : 35.9, u0, q > 0 ? 35.9 : 38, fl, fl + 1.05, 2.1);
    }
    platform(s, 52, (x, z) => { const u = Math.abs(x); if (z > F && z <= 38 && u <= 7.5) return fl; if (z > 38 && z < 43.1 && u < 6.9) return fl * (43.1 - z) / 5.1; return u > 7.5 && u < 23.5 && z > 33.5 && z < 35.8 ? fl * (23.5 - u) / 16 : 0; });

    // ── Yon qanotlar: olti qavat, old tomoni yaxlit oq, o'rtasida qora tirqish
    for (const [x0, x1, zb, zf] of [[-53.6, -38.1, -30.8, 30.8], [36.4, 52.2, -31.2, 30.5]]) {
      const w = x1 - x0, a = x0 + w * .42, b = x0 + w * .58, back = zf - 1.3, T = 26.4;
      wl('B', x1, zf, x1, zb, 0, T); wl('B', x0, zb, x0, zf, 0, T); wl('B', x1, zb, x0, zb, 0, T, 6); wl('P', a, back, b, back, 0, T);
      for (const [m, n, e] of [[x0, a, 0], [b, x1, .5]]) { wl('P', m, zf + e, n, zf + e, 0, 3.2); wl('D', m, zf + e, n, zf + e, 3.2, 24); for (const [x, u, v] of [[n, zf + e, back], [m, back, zf + e]]) { wl('P', x, u, x, v, 0, 3.2); wl('D', x, u, x, v, 3.2, 24); }
        bx(ink, m - (m === x0 ? .3 : 0), n + (n === x1 ? .3 : 0), 23.9, 25, zf - 2.4, zf + e + .3); bx('#eef0f0', m - (m === x0 ? .4 : 0), n + (n === x1 ? .4 : 0), 25, 25.2, zf - 2.5, zf + e + .4); bx(ink, m - (m === x0 ? .6 : 0), n + (n === x1 ? .6 : 0), 25.2, 26.5, zf - 2.6, zf + e + .65); }
      for (let i = 0; i < 7; i++) { const y = .9 + i * 3.5; bx('#dfe2e2', a + .45, b - .45, y - .12, y, back, back + .1); bx('#2a333a', a + .5, b - .5, y, y + 1.6, back, back + .06); bx('#5b6e7c', a + .62, b - .62, y + .1, y + 1.5, back + .05, back + .08); }
      for (const [m, n, c, d] of [[x0 - .5, x0 + .1, zb - .5, zf - 2], [x1 - .1, x1 + .5, zb - .5, zf - 2], [x0, x1, zb - .5, zb + .1], [a, b, zf - 2.2, zf - 1]]) bx(ink, m, n, 25.9, 26.5, c, d);
      top('R', x0, x1, zb, zf, 26.46); const c = (x0 + x1) / 2; for (const z of [zf - 13, zb + 17]) { bx(lite, c - 4.6, c + 4.6, 26.4, 27.9, z - 1.7, z + 1.7); flat(roofC, [c - 5, 27.7, z + 2.3], [c + 5, 27.7, z + 2.3], [c + 5, 28.8, z - .2], [c - 5, 28.8, z - .2]); flat(roofC, [c + 5, 27.7, z - 2.3], [c - 5, 27.7, z - 2.3], [c - 5, 28.8, z - .2], [c + 5, 28.8, z - .2]); for (const e of [-4.6, 4.6]) flat(lite, [c + e, 27.8, z - 1.7], [c + e, 27.8, z + 1.7], [c + e, 28.7, z - .2], [c + e, 28.7, z - .2]); }
      for (const [x, z] of [[-3, 6], [4, 1], [-4.5, -8], [2.5, -16]]) bx('#c9ced0', c + x, c + x + .7, 26.4, 27.6, z, z + .7);
      solid(x0, x1, zb, zf + .1, T);
    }
    // Ulagich ko'priklar: tagida hovliga o'tadigan yo'l
    for (const [x0, x1, door] of [[-38.1, -27.5, -1], [27.5, 36.4, 1]]) for (const [z0, z1] of [[16.8, 25.8], [-31, -23]]) {
      const w = x1 - x0, m = door > 0 ? x0 + w - 4.9 : x0 + 4.9, [c0, c1, o0, o1] = door > 0 ? [x0, m, m, x1] : [m, x1, x0, m];
      wl('K', x0, z1, x1, z1, 3.4, 10.6); wl('K', x1, z0, x0, z0, 3.4, 10.6); box('P', c0, c1, 0, 3.4, z0, z1); flat('#cfd3d3', [o0, 3.4, z0], [o1, 3.4, z0], [o1, 3.4, z1], [o0, 3.4, z1]);
      for (const [y0, y1, e] of [[10.6, 11.2, .5], [11.2, 12, .2]]) bx(y1 > 11.5 ? roofC : ink, x0, x1, y0, y1, z0 - e, z1 + e); solid(c0, c1, z0, z1, 12); solid(o0, o1, z0, z1, 12, 3.3);
    }

    // ── Orqa bino va ortdagi besh qavatli yotoqxona
    box('A', -29.7, 4.7, 0, H, -62.2, -33.6); box('D', -29.7, 4.7, H, 17.2, -62.2, -33.8); top('R', -29.7, 4.7, -62.2, -33.8, 17.2); slant('N', -28.5, 3.5, -34.4, 17.4, 3.4, .3); solid(-29.7, 4.7, -62.2, -33.6, 17); bx(ink, 4.7, 11, 16.6, 17.2, -44, -34); bx(lite, 10.3, 10.8, H, 16.6, -34.8, -34.3); for (const z of [-43.6, -34.8]) bx(lite, 10.2, 10.8, 0, 16.6, z, z + .6); thin(10.2, 10.8, -43.6, -43); 
    { const x0 = -44.6, x1 = 11.2, z0 = -107.9, z1 = -92.6, m = -16.7; box('C', x0, x1, 0, 17.6, z0, z1); top('R', x0, x1, z0, z1, 17.62); for (const z of [z1, z0]) { const e = z === z1 ? [z - .1, z + .3] : [z - .3, z + .1]; bx(ink, x0 - .3, x1 + .3, 16.2, 17.9, ...e); bx(ink, x1 - 2, x1 + .3, 0, 16.2, ...e); bx(ink, x0 - .3, x0 + .5, 0, 16.2, ...e); bx(ink, m - 3.9, m - 2.9, 0, 16.2, ...e); bx(ink, m + 2.9, m + 4.6, 0, 17.9, ...e); } bx(ink, x1, x1 + .3, 16.2, 17.9, z0, z1); bx(ink, x0 - .3, x0, 16.2, 17.9, z0, z1); gl.wall(m - 2.9, z1 + .15, m + 2.9, z1 + .15, 3.2, 16.2); bx('#2c353b', m - 1.6, m + 1.6, 0, 3, z1, z1 + .2); solid(x0, x1, z0, z1, 17.6); }

    // ── Darvoza soyaboni va panjara
    bx(ink, -6.4, 6.4, 4.1, 4.75, 44.7, 50); bx('#e6e9e9', -6.46, 6.46, 4.4, 4.52, 44.64, 50.06); pan('R', [-6.2, 4.77, 49.8], [1, 0, 0], [0, 0, -1], 12.4, 4.9); for (const q of [-1, 1]) { const [a, b] = q > 0 ? [5.1, 5.8] : [-5.8, -5.1]; bx('#39434a', a, b, 0, 4.1, 45.1, 46.1); bx('#39434a', a, b, 0, 4.1, 48.6, 49.6); bx('#46515a', a + .2, b - .2, 0, 2.6, 46.1, 48.6); thin(a, b, 45.1, 49.6, 4.1); }
    for (let x = -6; x <= 6; x += .75) bx('#e6e9e9', x - .03, x + .03, 4.75, 5.3, 44.8, 44.86); bx('#e6e9e9', -6.1, 6.1, 5.25, 5.33, 44.78, 44.88);
    const rail = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 3), ux = (x1 - x0) / L, uz = (z1 - z0) / L; net.quad([x0, .3, z0], [x1, .3, z1], [x1, 2, z1], [x0, 2, z0], [0, .15], [n * 3, .15], [n * 3, 1.95], [0, 1.95]);
      for (let i = 0; i <= n; i++) { const x = x0 + ux * L * i / n, z = z0 + uz * L * i / n; bx('#e2e4e2', x - .24, x + .24, 0, 2.2, z - .24, z + .24); bx('#f0f1f0', x - .31, x + .31, 2.2, 2.32, z - .31, z + .31); } const h = Math.abs(ux) > .5 ? [Math.min(x0, x1), Math.max(x0, x1), z0 - .13, z0 + .13] : [x0 - .13, x0 + .13, Math.min(z0, z1), Math.max(z0, z1)]; bx('#cfd2d0', h[0], h[1], 0, .32, h[2], h[3]); thin(...h, 2.3); };
    rail(-60, 47.5, -5.9, 47.5); rail(5.9, 47.5, 27.5, 47.5); rail(27.5, 47.5, 27.5, 41.5); rail(27.5, 41.5, 59.5, 41.5); rail(-60, -33.5, -60, 47.5); bx('#dfe2e1', 59.4, 59.7, 0, 2.5, -36, 41.5); bx('#eef0ef', 59.3, 59.8, 2.5, 2.62, -36, 41.5); thin(59.4, 59.7, -36, 41.5, 2.6);

    // ── Avtoturargohdagi mashinalar
    { const T = pts => { const q = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); return w => new THREE.ExtrudeGeometry(q, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(-Math.PI / 2); }, body = T([[-2.2, .32], [2.2, .3], [2.24, .62], [1.9, .82], [1, .94], [-1.45, .97], [-2.14, .92]]), cab = T([[-1.42, .94], [-.9, 1.38], [.3, 1.38], [1, .92]]), lid = T([[-.92, 1.37], [-.8, 1.44], [.2, 1.44], [.32, 1.37]]);
      for (const [x, z, c, r] of [[45, 44.9, '#f2f3f1', 0], [48, 44.7, '#1d2124', 1], [51, 44.9, '#eceeed', 0], [54, 44.8, '#aab0b3', 0], [36.2, 44.9, '#f0f1ef', 1], [-56, 38, '#f2f3f1', 1], [-56, 34, '#eceeed', 1]]) {
        const m = mat4(x, 0, z, 1, 1, 1, 0, x < 0 ? Math.PI / 2 : r * Math.PI); plain(c, q => q.add(body(1.72), m).add(lid(1.3), m)); plain('#1c262d', q => q.add(cab(1.5), m)); plain('#17191b', q => { for (const a of [-1, 1]) for (const b of [1.33, -1.36]) q.add(new THREE.CylinderGeometry(.31, .31, .2, 10).rotateZ(Math.PI / 2).translate(a * .78, .31, b), m); });
        plain('#e9f2f6', q => q.add(new THREE.BoxGeometry(1.5, .14, .06).translate(0, .64, 2.2), m)); plain('#9c1b16', q => q.add(new THREE.BoxGeometry(1.5, .16, .06).translate(0, .76, -2.16), m)); addCollider(...s.world(x, z), (x < 0 ? 4.5 : 1.8) * M, (x < 0 ? 1.8 : 4.5) * M, s.rot, -.1, 1.45 * M, 'thin');
      } }
    S.mesh(s, new THREE.MeshLambertMaterial({ map, vertexColors: true, side: THREE.DoubleSide, emissive: '#6c727a', emissiveIntensity: .3 }));
    gl.mesh(s, glossy({ roughness: .14, metalness: .15, side: THREE.DoubleSide, map: cellTexture(256, 256, 4.267, 5, (g, w, h) => { const r = makeRng(31); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = r() * 22; g.fillStyle = `rgb(${58 + k},${96 + k},${142 + k})`; g.fillRect(i * w / 4, j * h / 4, w / 4, h / 4); } g.fillStyle = '#1b242b'; for (let i = 0; i < 4; i++) { g.fillRect(i * w / 4, 0, 4, h); g.fillRect(0, i * h / 4, w, 3.4); } }) }, .32));
    const lace = net.mesh(s, new THREE.MeshLambertMaterial({ transparent: true, alphaTest: .1, side: THREE.DoubleSide, map: cellTexture(192, 256, 3, 4, (g, w, h) => {
      const u = w / 3, Y = y => h - y * u, L = (a, b, c, d) => { g.beginPath(); g.moveTo(a * u, Y(b)); g.lineTo(c * u, Y(d)); g.stroke(); }; g.strokeStyle = '#2f383d'; g.lineWidth = 4.6;
      for (const y of [.2, 1.9]) L(0, y, 3, y); g.lineWidth = 3; for (const x of [.5, 1, 2, 2.5]) L(x, .2, x, 1.9); g.lineWidth = 3.6; L(.3, .2, 2.7, 1.9); L(.3, 1.9, 2.7, .2); L(1.5, .55, 2, 1.05); L(2, 1.05, 1.5, 1.55); L(1.5, 1.55, 1, 1.05); L(1, 1.05, 1.5, .55);
      g.strokeStyle = '#5d6a72'; g.lineWidth = 4; for (const y of [2.13, 3.1]) L(0, y, 3, y); L(.03, 2.1, .03, 3.1); L(1.5, 2.1, 1.5, 3.1); g.lineWidth = 1.8; for (let i = -2; i < 8; i++) { L(i * .5, 2.13, i * .5 + 1, 3.1); L(i * .5 + 1, 2.13, i * .5, 3.1); }
    }) })); lace.castShadow = false;

    // ── Yozuv va bayramona bezatilgan eshik
    const crest = (g, x, y, r, col) => { g.save(); g.translate(x, y); g.strokeStyle = g.fillStyle = col; g.lineWidth = r * .30; g.beginPath(); g.moveTo(-r * .74, -r * .25); g.lineTo(-r * .74, r * .18); g.arc(0, r * .18, r * .74, Math.PI, 0, true); g.lineTo(r * .74, -r * .25); g.stroke(); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) g.fillRect(q * r * (.80 - i * .27) - r * .085, -r * (.98 - i * .13), r * .17, r * (.74 + i * .22)); g.fillRect(-r * .06, -r * .62, r * .12, r * 1.02); g.restore(); };
    { const c = canvasOf(1024, 256), g = c.getContext('2d'); g.textBaseline = 'middle'; crest(g, 130, 132, 108, '#ffffff'); write(g, 'RANCH', 262, 104, 168, '#ffffff', 1.25, undefined, 740); write(g, 'TEXNOLOGIYA UNIVERSITETI', 268, 214, 52, '#ffffff', 1.1, '700|Rubik, sans-serif', 730); const t = pixelTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
      s.mesh(new THREE.PlaneGeometry(7.4, 1.85), new THREE.MeshLambertMaterial({ map: t, transparent: true, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .6 }), 0, 18.85, Fc + .63).castShadow = false; }
    plaque(s, 6.4, 3.95, 0, fl + 1.98, Fc + .04, 0, (g, w, h) => {
      const r = makeRng(77), fr = (c, k) => { g.fillStyle = c; g.fillRect(k, k, w - 2 * k, h); }; fr('#f4efe9', 0); fr('#c3202c', 12); fr('#f07a2c', 34); fr('#c3202c', 56); fr('#f6f1ec', 86); fr('#c3202c', 98); fr('#26343d', 196);
      g.fillStyle = '#6d8ba3'; for (let i = 0; i < 4; i++) g.fillRect(208 + i * 154, 206, 144, h); g.fillStyle = '#1b2126'; g.fillRect(196, 300, w - 392, 9); g.fillStyle = 'rgba(255,255,255,.20)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(230 + i * 154, h); g.lineTo(290 + i * 154, 206); g.lineTo(318 + i * 154, 206); g.lineTo(258 + i * 154, h); g.fill(); }
      const bloom = (x, y) => { g.fillStyle = ['#f6e9e6', '#e9a7a8', '#d8434d', '#f3c9a4', '#f7f3ee', '#8a9a72', '#b8323c'][r() * 7 | 0]; g.beginPath(); g.arc(x, y, 9 + r() * 13, 0, 7); g.fill(); g.fillStyle = 'rgba(90,20,30,.25)'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); };
      for (let i = 0; i < 330; i++) { const t = r(), j = (r() - .5) * 62; if (t < .3) bloom(166 + j, 150 + r() * (h - 150)); else if (t < .6) bloom(w - 166 + j, 150 + r() * (h - 150)); else bloom(150 + r() * (w - 300), 166 + j); }
      g.fillStyle = '#f3f0ea'; g.beginPath(); g.arc(w / 2, 108, 96, 0, 7); g.fill(); g.strokeStyle = '#b9b2a6'; g.lineWidth = 8; g.stroke(); g.fillStyle = '#c3202c'; g.beginPath(); g.arc(w / 2, 108, 66, 0, 7); g.fill(); crest(g, w / 2, 108, 44, '#f8efe2');
    });

    // ── Ko'kalamzor: butalar qatori va yosh archalar
    for (const q of [-1, 1]) for (const [x, z, w, d] of [[10.5, 50.3, 5.4, .4], [10.5, 52.1, 5.4, .4], [8, 51.2, .4, 2.1], [13, 51.2, .4, 2.1]]) s.put('box', q * x, 0, z, w, .55, d, '#4c6b34');
    for (let x = -57; x < 27; x += 5.4) if (Math.abs(x) > 15) plant(s, x, 51.3, .55 + Math.abs(Math.sin(x)) * .2); for (let x = 31; x < 49; x += 4.4) plant(s, x, 51.4, .6);
    for (const [x, z] of [[-52, 35], [-47.6, 38], [-43, 35.4], [-40, 39], [-51, 41.5], [-44.6, 42.6], [38, 34.6], [42.4, 37.6], [46.6, 34.8], [50.6, 37.8], [55.6, 36], [55.8, 28], [55.6, 18], [-33, 29.4], [31.6, 29.6]]) plant(s, x, z, .75 + Math.abs(Math.sin(x * z)) * .4);
    for (const [x, z] of [[-24, 45.4], [-15, 45.6], [15, 45.6], [23.6, 45.4]]) plant(s, x, z, .8, 'buta');
  }

  /* ═══ IT Park: zang rang qovurg'alar bilan o'ralgan dumaloq old qism, yonlarida minorachali qanotlar ═══ */
  s = at('itpark');
  {
    const S = new Sheet(), gl = new Sheet(), fin = new Sheet(), H = 16, D = 180 / Math.PI, Z = -1.95, grey = '#5d6266', dark = '#474c50', block = '#bcbab2', granite = '#8c665a', rust = ['#a44e23', '#97451f', '#b05829', '#9d4a21'];
    const cell = { F: [0, 0, 6.2, H], G: [6.4, 0, 6.2, H], M: [50, 0, 6.2, H], D: [13, 0, 4.81, 13.3], H: [18.2, 0, 9.3, H], T: [28, 0, 4.56, 7.5], R: [34, 0, 8, 8], W: [61, 26, 2, 2] };
    const map = wallAtlas(cell, block, into => {
      const rr = makeRng(41), tone = ['#bcbab2', '#b4b2aa', '#c3c1b9', '#b0afa8'];
      const wall = (r, cw, y0, y1, c = tone) => { for (let y = y0; y < y1; y += .52) for (let x = -.3 - rr(); x < cw + .3; x += 1.05) r(c[rr() * c.length | 0], x, y, 1.03, Math.min(.5, y1 - y)); };
      const arch = (g, ch, c, x, y0, w, y1) => { const h = w * .42; g.fillStyle = c; g.beginPath(); g.moveTo(x - w / 2, ch - y0); g.lineTo(x - w / 2, ch - y1 + h); g.ellipse(x, ch - y1 + h, w / 2, h, 0, Math.PI, 0); g.lineTo(x + w / 2, ch - y0); g.fill(); };
      const pane = (r, x, y, w, h) => { r('#50565a', x - .14, y - .14, w + .28, h + .28); r('#24303a', x, y, w, h); r('#4f6474', x + .1, y + h * .35, w / 2 - .15, h * .58); r('#465a69', x + w / 2 + .05, y + h * .35, w / 2 - .15, h * .58); };
      const front = (r, cw, ch, g, wins) => {
        wall(r, cw, .9, ch); for (let i = 0; i < 60; i++) r(['#b9a78a', '#a8967b', '#c6b69a', '#9d8f7c'][rr() * 4 | 0], rr() * cw - .2, rr() * .8 - .1, .5 + rr() * .4, .3);
        for (const [x, w] of wins) { pane(r, x - w * .39, 2, w * .78, 2.1); arch(g, ch, '#8d8f8f', x, 5.9, w + 1.1, 13.7); arch(g, ch, '#5a5f63', x, 5.9, w + .5, 13.35); arch(g, ch, '#2a3640', x, 6.4, w, 13.05); r('#3a4045', x - w / 2, 8.9, w, 1.3); for (const [a, b] of [[6.6, 8.7], [10.4, 12]]) for (let i = 0; i < 2; i++) r(i ? '#5a7181' : '#4c606f', x - w / 2 + .1 + i * w / 2, a, w / 2 - .18, b - a); r('#1f262b', x - .04, 6.4, .08, 6.4); }
        r(grey, -.3, 5.15, cw + .6, .75); r('#8a8e90', -.3, 5.75, cw + .6, .1); r('#696e72', -.3, 13.9, cw + .6, 1.35); for (const [x, w] of wins) { r('#8b8f91', x - w * .6, 14.25, w * 1.2, .62); for (let i = 0; i < 9; i++) r('#555a5e', x - w * .55 + i * w * .13, 14.35 + (i % 2) * .22, w * .08, .2); } r(dark, -.3, 15.2, cw + .6, 1.1); r('#7b8083', -.3, 15.2, cw + .6, .08);
      };
      into('F', (r, cw, ch, g) => front(r, cw, ch, g, [[3.1, 2.2]])); into('G', (r, cw, ch, g) => front(r, cw, ch, g, [[2.1, 2.2], [4.95, 1.05]])); into('M', (r, cw, ch, g) => front(r, cw, ch, g, [[1.25, 1.05], [4.1, 2.2]]));
      into('D', (r, cw, ch, g) => { wall(r, cw, 1.6, ch, ['#cfc9bc', '#c8c2b5', '#d5cfc2', '#c4beb1']); r('#8d9194', -.3, -.3, cw + .6, 1.9); r('#3f4447', -.3, 1.45, cw + .6, .16); arch(g, ch, '#85888b', cw / 2, 1.9, 3, 10.9); arch(g, ch, '#43494d', cw / 2, 2.35, 2.15, 10.45); arch(g, ch, '#7fa0bb', cw / 2, 2.5, 1.9, 10.3); for (let y = 3.6; y < 9.8; y += 1.15) r('#39434a', cw / 2 - .95, y, 1.9, .09); for (const x of [-.36, .3]) r('#39434a', cw / 2 + x, 2.5, .07, 7.6); r('#4a4f53', -.3, 11.4, cw + .6, 2.2); r('#6c7174', -.3, 11.4, cw + .6, .12); r('#6c7174', -.3, 12.3, cw + .6, .08); });
      into('H', (r, cw, ch) => { wall(r, cw, .9, ch); r('#a8967b', -.3, -.3, cw + .6, 1.2); for (let i = 0; i < 3; i++) for (const y of [2, 6.6, 10.3]) pane(r, .75 + i * 3.1, y, 1.6, 2); r(grey, -.3, 5.15, cw + .6, .6); r('#696e72', -.3, 13.9, cw + .6, 1.4); r(dark, -.3, 15.2, cw + .6, 1.1); });
      into('T', (r, cw, ch) => { wall(r, cw, 0, ch, ['#c4c2ba', '#bebcb4']); for (let j = 0; j < 5; j++) for (let i = 0; i < 5 - j; i++) { const x = cw / 2 + (i - (4 - j) / 2) * .5; r('#565b5e', x - .15, ch - .75 - j * .85, .3, .42); r('#6d7275', x - .08, ch - 1 - j * .85, .16, .26); } });
      into('R', (r, cw, ch) => { r('#666c70', -.3, -.3, cw + .6, ch + .6); for (let x = 0; x < cw; x += 1) r('#5b6165', x, -.3, .06, ch + .6); });
    });
    const { plain, bx, flat, pan, wl, arc, solid, thin, rail, O } = wallKit(s, S, cell);
    // Zang rang tik qovurg'alar; ba'zi joyida to'lqinsimon ochiq qoldirilgan
    for (let i = -35; i <= 35; i++) {
      const a = i * 2.8, t = a / D, sn = Math.sin(t), cs = Math.cos(t), y0 = 4.1, y1 = 19.3 + .35 * Math.sin(i * 1.7), cut = [];
      if (a > -58 && a < -8) { const k = (a + 58) / 50; cut.push([15 + k * 1.2, 15 + k * 1.2 + 1.9 * Math.sin(k * Math.PI) ** .7]); }
      if (a < -34) { const k = (a + 98) / 64; cut.push([4.9 + k * 1.9, 5.3 + k * 2.3]); }
      if (a > 16 && a < 66 && i % 2) { const k = (a - 16) / 50; cut.push([5.6, 5.8 + 4.4 * Math.sin(k * Math.PI)]); }
      const P = (r, h) => [r * sn + h * cs, r * cs - h * sn], q = [P(12.75, -.05), P(13.3, -.05), P(13.3, .05), P(12.75, .05)];
      let y = y0; for (const [b, t1] of [...cut.sort((u, v) => u[0] - v[0]), [y1, y1]]) { if (b - y > .15) { fin.color(rust[(i * 7 + 280) % 4]); for (const [j, m] of [[1, 2], [2, 3], [3, 0], [0, 1]]) fin.wall(...q[j], ...q[m], y, b); }; y = Math.max(y, t1); }
    }
    for (const y of [4.12, 6.6, 9.1, 11.6, 14.1, 17]) fin.color('#54301f').curve(0, 0, 12.8, -98 / D, 98 / D, y, y + .09, 24);
    fin.mesh(s, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#6c727a', emissiveIntensity: .16, ...PAINTS })).renderOrder = -1;      // birinchi chiziladi, ortidagi devor to'siladi
    // Bino izi xaritadan: old qirralar va dumaloq joydan boshqasi — oddiy qavatli devor
    const poly = MAP.polys.find(p => Math.hypot(p[2] / 10 + 173.5, p[3] / 10 + 444.7) < .2), c = Math.cos(s.rot), n = Math.sin(s.rot), e = s.m.elements;
    const ring = unpack(poly, 2).map(([x, z]) => [((x - e[12]) * c - (z - e[14]) * n) / M, ((x - e[12]) * n + (z - e[14]) * c) / M]);
    // Qizg'ish granit aylana zina va oldidagi past hovuz
    for (let i = 0; i < 4; i++) { const r = 15.2 - i * .4; plain(i % 2 ? '#7f5b50' : granite, q => q.curve(0, 0, r, -1.72, 1.72, i * .15, i * .15 + .15, 40)); plain(i === 3 ? '#b09a90' : '#a98c80', q => q.ring(0, 0, i * .15 + .15, i === 3 ? 0 : r - .42, r, 44)); }
    platform(s, 17, (x, z) => z > Z ? .6 * clamp((15.3 - Math.hypot(x, z)) / 1.3, 0, 1) : 0);
    for (const [x0, x1, z0, z1] of [[-11, 11, 25.2, 25.8], [-11, 11, 19.2, 19.8], [-11, -10.4, 19.8, 25.2], [10.4, 11, 19.8, 25.2]]) { bx(granite, x0, x1, 0, .55, z0, z1); bx('#b59a8e', x0 - .06, x1 + .06, .55, .63, z0 - .06, z1 + .06); thin(x0, x1, z0, z1, 1.4); }
    bx('#3f78a6', -10.4, 10.4, .1, .36, 19.8, 25.2); for (const x of [-7.5, -2.5, 2.5, 7.5]) bx('#30363a', x - .05, x + .05, .36, .95, 22.45, 22.55);
    wl('F', -28.7, Z, -20.6, Z, 0, H, 4.3); wl('G', -20.6, Z, -14.4, Z, 0, H); wl('F', -14.4, Z, -8, Z, 0, H); wl('F', 8, Z, 14.4, Z, 0, H, 6); wl('M', 14.4, Z, 20.6, Z, 0, H); wl('F', 20.6, Z, 28.5, Z, 0, H);
    for (const x of [-26.8, -20.6, 20.6, 26.8]) {                          // yarim dumaloq minorachalar
      plain('#c9c7be', q => q.box(x - 1.3, x + 1.3, 0, 5.2, Z, Z + 1.1)); plain(grey, q => q.box(x - 1.5, x + 1.5, 5.15, 5.95, Z, Z + 1.35)); arc('T', x, Z, 1.45, -Math.PI / 2, Math.PI / 2, 5.9, 13.4, 8);
      plain(grey, q => q.curve(x, Z, 1.62, -Math.PI / 2, Math.PI / 2, 13.2, 16.2, 10)); plain('#7c8184', q => q.curve(x, Z, 1.68, -Math.PI / 2, Math.PI / 2, 13.1, 13.35, 10)); plain(dark, q => q.curve(x, Z, 1.85, -Math.PI, Math.PI, 16.2, 16.6, 14).ring(x, Z, 16.6, 0, 1.85, 14).ring(x, Z, 16.2, 1.5, 1.85, 14, -1)); thin(x - 1.4, x + 1.4, Z, Z + 1.3, 16);
    }
    // Dumaloq qism: pastda qora oyna, ustida ravoqli derazalar
    for (let i = -3; i <= 3; i++) arc('D', 0, 0, 10.6, (i * 26 - 13) / D, (i * 26 + 13) / D, 4.1, 17.4, 6);
    plain(dark, q => q.curve(0, 0, 10.6, 91 / D, 269 / D, H - .1, 17.4, 20).curve(0, 0, 10.85, -Math.PI, Math.PI, 17.4, 17.75, 40).ring(0, 0, 17.75, 0, 10.85, 40).ring(0, 0, 17.4, 10.5, 10.85, 40, -1)); plain('#a5a8a9', q => q.ring(0, 0, 4.1, 9.6, 13.3, 40, -1));
    gl.curve(0, 0, 9.9, -1.6, 1.6, .6, 4.1, 26); for (let i = -6; i <= 6; i++) { const t = i * 14.5 / D, x = Math.sin(t) * 9.95, z = Math.cos(t) * 9.95; bx('#20272b', x - .07, x + .07, .6, 4.1, z - .07, z + .07); } bx('#2a3237', -2.3, 2.3, 3.2, 3.36, 9.8, 10.05);
    for (const a of [-68, -24, 24, 68]) { const x = Math.sin(a / D) * 12.2, z = Math.cos(a / D) * 12.2; plain('#eceded', q => q.curve(x, z, .34, -Math.PI, Math.PI, .9, 4.12, 12)); plain(granite, q => q.curve(x, z, .42, -Math.PI, Math.PI, .5, .95, 12)); thin(x - .35, x + .35, z - .35, z + .35, 4); }
    for (let a = 0; a < 180; a += 30) addCollider(...s.world(0, 0), 2 * 9.9 * .966 * M, 2 * 9.9 * .259 * M, s.rot + a / D, -.1, 17.5 * M, 'bino');
    // Yozuv, lavha, bayroq ustunlari
    const tree = (g, x, y, r, back, ink) => { g.fillStyle = back; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = r * .11; const L = (a, b, c1, d) => { g.beginPath(); g.moveTo(x + a * r, y + b * r); g.lineTo(x + c1 * r, y + d * r); g.stroke(); }; L(0, .95, 0, -.5); L(0, .35, -.45, -.05); L(0, .35, .45, -.05); L(0, -.02, -.36, -.4); L(0, -.02, .36, -.4); g.fillStyle = ink; for (const [a, b] of [[0, -.55], [-.45, -.08], [.45, -.08], [-.36, -.43], [.36, -.43]]) { g.beginPath(); g.arc(x + a * r, y + b * r, r * .1, 0, 7); g.fill(); } };
    { const cv = canvasOf(1024, 300), g = cv.getContext('2d'); g.textBaseline = 'middle'; tree(g, 150, 150, 142, '#45c526', '#14501a'); write(g, 'IT PARK', 330, 112, 190, '#ffffff', 1.1, '700|Rubik, sans-serif', 660); write(g, 'START local & GO global', 332, 238, 62, '#ffffff', 1.1, '700|Rubik, sans-serif', 650); const t = pixelTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
      s.mesh(new THREE.PlaneGeometry(9.2, 2.7), new THREE.MeshLambertMaterial({ map: t, transparent: true, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .65 }), .2, 19, 13.6).castShadow = false; bx('#3a3f42', -4.2, 4.6, 17.9, 17.98, 13.4, 13.5); }
    bx('#8f4524', 15.2, 19.2, 0, 2.7, 18.6, 19.3); thin(15.2, 19.2, 18.6, 19.3, 2.7);
    plaque(s, 3.7, 2.4, 17.2, 1.42, 19.33, 0, (g, w, h) => { g.fillStyle = '#9a4a27'; g.fillRect(0, 0, w, h); tree(g, w * .17, h * .3, h * .2, '#45c526', '#14501a'); write(g, 'IT-PARK', w * .32, h * .31, h * .27, '#ffffff', 1.1, '700|Rubik, sans-serif', w * .62); g.fillStyle = '#15181a'; g.fillRect(w * .08, h * .56, w * .84, h * .32); write(g, 'XORAZM', w * .2, h * .73, h * .22, '#ffffff', 1.2, '700|Rubik, sans-serif', w * .6); }, 512);
    for (const [x, z] of [[21, 15.5], [23.4, 13], [25.8, 10.5]]) { s.put('cyl', x, 0, z, .14, 10.5, .14, '#eef0f0').put('cyl', x, 0, z, .6, .3, .6, '#a5a8a6'); thin(x - .2, x + .2, z - .2, z + .2, 6); }
    // Orqa devor va tom oxirida: old tomon ularni to'sib, ortiqcha chizilmaydi
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (i > 2 && i < 14) return;
      if (i !== 2 && i !== 14) wl('H', ...a, ...b, 0, H, (9.3 - L % 9.3) / 2);
      const nx = -dz / L, nz = dx / L; addCollider(...s.world((a[0] + b[0]) / 2 - nx * 1.4, (a[1] + b[1]) / 2 - nz * 1.4), L * M, 2.8 * M, s.rot + Math.atan2(-dz, dx), -.1, H * M, 'bino');
      plain(dark, q => { const o = .3; q.quad([a[0] + nx * o, H - .5, a[1] + nz * o], [b[0] + nx * o, H - .5, b[1] + nz * o], [b[0] + nx * o, H + .05, b[1] + nz * o], [a[0] + nx * o, H + .05, a[1] + nz * o], O, O, O, O).quad([a[0] + nx * o, H + .05, a[1] + nz * o], [b[0] + nx * o, H + .05, b[1] + nz * o], [b[0] - nx * .4, H + .05, b[1] - nz * .4], [a[0] - nx * .4, H + .05, a[1] - nz * .4], O, O, O, O); });
    });
    for (const f of THREE.ShapeUtils.triangulateShape(ring.map(p => new THREE.Vector2(...p)), [])) { const [p, q, r] = f.map(i => [ring[i][0], H - .02, ring[i][1]]), up = (q[2] - p[2]) * (r[0] - p[0]) > (q[0] - p[0]) * (r[2] - p[2]); flat('#7b8184', p, ...(up ? [q, r, r] : [r, q, q])); }
    S.mesh(s, new THREE.MeshLambertMaterial({ map, vertexColors: true, side: THREE.DoubleSide, emissive: '#6c727a', emissiveIntensity: .24 }));
    gl.mesh(s, glossy({ roughness: .14, metalness: .2, side: THREE.DoubleSide, map: cellTexture(128, 128, 3, 3.5, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2a3338'); q.addColorStop(1, '#4d5d62'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#1b2125'; g.fillRect(0, 0, 4, h); }) }, .24));
    for (const [x, z, h, w] of [[-31.5, 3.5, 6, 5.6], [-27.6, 8.6, 6.6, 6], [-23, 13.2, 5.8, 5.4], [-19, 18.6, 6.2, 5.6], [-36.5, -3.5, 6.4, 5.8], [-43, -9, 5.8, 5.2], [31.8, 4.4, 6.4, 5.8], [28.6, 10.8, 6.8, 6], [24.6, 17.4, 6, 5.4], [36.6, -3, 6.2, 5.6], [42, -9.6, 5.8, 5.2]]) oak(s, x, z, h, w);
    for (const [x, z] of [[-17.5, 23], [20.4, 22.6], [29, 6], [-29.5, 6.2]]) plant(s, x, z, 1.15);
  }

  /* ═══ Ma'mun universiteti: ko'k oynali sakkiz qavat, tepasida oq ustunchalar, chap ustunida tik yozuv ═══ */
  s = at('mamun');
  {
    // O'lchamlar metrda: X/Z — yarim eni va bo'yi, P — yozuvli ustun cheti, Q — g'arbiy oyna tugaydigan joy
    const X = 15.95, Z = 7.2, P = -11.3, Q = -.8, G = .3, T = 26.6, C = 28.2, H = 31.7, U = -9.9, S = new Sheet(), dk = new Sheet(), gl = new Sheet(), O = [0, 0], low = quality.tex < 1;
    const wall = '#eceae4', shade = '#dcdad3', cap = '#51474a', gx = X - G, gz = Z - G, nw = gx - P, ww = gz - Q, W = nw + ww;
    // Oyna: shimoliy tomonda bulut aksi, g'arbiy tomonda to'q ko'k
    const map = cellTexture(...(low ? [900, 684] : [1400, 1064]), W, T, (g, w, h) => {
      const r = makeRng(29), kx = w / W, ky = h / T, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * clamp(k, 0, 1)), clouds = [[9, 21, 8, 4, .85], [21, 22, 7, 5, .75], [15, 16, 9, 3.2, .8], [24, 12, 5, 4.5, .7], [3.5, 25, 6, 2.6, .7], [13, 10.5, 5, 2, .45], [20, 6.5, 6, 2, .4]];
      const nx = 44, ny = 16, rows = Array.from({ length: ny + 1 }, (_, j) => j * T / ny);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx + 13; i++) {
        const north = i < nx, pw = north ? nw / nx : ww / 13, x = north ? i * pw : nw + (i - nx) * pw, y = rows[j], cx = x + pw / 2, cy = y + T / ny / 2; let k = 0;
        if (north) for (const [a, b, p, q, f] of clouds) k += f * Math.exp(-(((cx - a) / p) ** 2) - ((cy - b) / q) ** 2); else k = .10 * Math.exp(-(((cy - 19) / 5) ** 2));
        const j0 = (r() - .5) * (north ? .34 : .05), low0 = clamp(1 - cy / 9, 0, 1) * .35, a = mix(mix(north ? [92, 118, 164] : [40, 68, 118], [176, 186, 206], k + j0), [62, 86, 130], low0), b = mix(a, [62, 90, 142], north ? .24 : .12), q = g.createLinearGradient(0, h - (y + T / ny) * ky, 0, h - y * ky);
        q.addColorStop(0, `rgb(${a.map(Math.round)})`); q.addColorStop(1, `rgb(${b.map(Math.round)})`); g.fillStyle = q; g.fillRect(x * kx, h - (y + T / ny) * ky, pw * kx + 1, T / ny * ky + 1);
      }
      for (let i = 0; i <= nx; i++) { g.fillStyle = i % 2 ? 'rgba(28,42,84,.42)' : 'rgba(24,36,74,.72)'; g.fillRect(i * nw / nx * kx - .8, 0, 1.7, h); }
      for (let i = 0; i <= 13; i++) { g.fillStyle = 'rgba(22,44,96,.45)'; g.fillRect((nw + i * ww / 13) * kx - .7, 0, 1.4, h); }
      for (const y of rows) { g.fillStyle = 'rgba(22,34,70,.72)'; g.fillRect(0, h - y * ky - .9, nw * kx, 1.8); g.fillStyle = 'rgba(22,44,96,.42)'; g.fillRect(nw * kx, h - y * ky - .7, w, 1.4); }
    });
    gl.wall(P, gz, gx, gz, 0, T).quad([gx, 0, gz], [gx, 0, Q], [gx, T, Q], [gx, T, gz], [nw, 0], [W, 0], [W, T], [nw, T]);
    gl.mesh(s, new THREE.MeshPhongMaterial({ map, side: THREE.DoubleSide, specular: '#5c6f94', shininess: 60, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .30 }));
    // Oq devorlar
    S.color(wall).wall(-X, Z, P, Z, 0, H).wall(P, Z, U, Z, C - .2, H).wall(X, Q, X, -Z, 0, H).wall(-X, -Z, -X, Z, 0, H).wall(X, -Z, -X, -Z, 0, H);
    S.color(shade).wall(P, Z, P, gz, 0, T).wall(gx, Q, X, Q, 0, T).wall(U, Z, U, Z - 1.1, C, H).wall(X - 1.1, Q, X, Q, C, H).to(0, 1, 0).quad([-X, H, Z], [X, H, Z], [X, H, -Z], [-X, H, -Z], O, O, O, O).to();
    S.color('#8f8b84').box(-X - .06, P + .05, 0, .7, Z - .2, Z + .08).box(X - .2, X + .08, 0, .7, -Z - .05, Q); dk.color('#3c4660').box(P, X - .1, 0, .35, gz, Z - .05).box(gx, X - .05, 0, .35, Q, Z - .05);
    // Ustunchalar qatori: ortida qoraygan oyna, burchagi ko'k
    dk.color('#66727c').wall(U, Z - 1.05, X - 1.05, Z - 1.05, C, H).wall(X - 1.05, Z - 1.05, X - 1.05, Q, C, H).color('#4d6fa6').box(X - 1.35, X - .4, C, H - .1, Z - 1.35, Z - .4);
    S.color('#f0eeea'); for (let i = 0, n = 30, a = U + .3, b = X - 1.75; i < n; i++) { const x = lerp(a, b, i / (n - 1)); S.color('#f4f2ee').wall(x - .17, Z - .15, x + .17, Z - .15, C, H).color('#d2d0ca').wall(x + .17, Z - .15, x + .17, Z - .36, C, H).wall(x - .17, Z - .36, x - .17, Z - .15, C, H); }
    for (let i = 0, n = 9; i < n; i++) { const z = lerp(Z - 1.75, Q + .35, i / (n - 1)); S.color('#f4f2ee').wall(X - .15, z + .17, X - .15, z - .17, C, H).color('#d2d0ca').wall(X - .15, z - .17, X - .36, z - .17, C, H).wall(X - .36, z + .17, X - .15, z + .17, C, H); }
    // Karniz: pastdan yuqoriga kengayadi, burchakdan aylanib o'tadi
    { const e = [[-.32, T], [.12, T + .12], [.22, T + .5], [.8, T + 1.02], [1.05, T + 1.1], [1.05, C - .02], [-1.1, C]], x0 = P - 1.4, z1 = -Z - .45, tone = [shade, '#e3e1da', '#dddbd4', '#e9e7e1', '#f6f5f1', '#e6e4de'];
      for (let i = 0; i < e.length - 1; i++) { const [a, y] = e[i], [b, v] = e[i + 1], dy = v - y, dx = b - a, l = Math.hypot(dx, dy) || 1; S.color(tone[i]).to(0, -dx / l, dy / l + .01).quad([x0, y, Z + a], [X + a, y, Z + a], [X + b, v, Z + b], [x0, v, Z + b], O, O, O, O).to(dy / l + .01, -dx / l, 0).quad([X + a, y, Z + a], [X + a, y, z1], [X + b, v, z1], [X + b, v, Z + b], O, O, O, O); }
      for (let i = 1; i < e.length - 2; i++) S.color('#d3d1ca').to(-1, 0, 0).quad([x0, e[0][1], Z], [x0, e[i][1], Z + e[i][0]], [x0, e[i + 1][1], Z + e[i + 1][0]], [x0, C, Z], O, O, O, O).to(0, 0, -1).quad([X, e[0][1], z1], [X + e[i][0], e[i][1], z1], [X + e[i + 1][0], e[i + 1][1], z1], [X, C, z1], O, O, O, O); S.to(); }
    // To'q jigarrang ustyopma
    dk.color(cap).box(U - .55, X + .6, H - .06, H + .55, Z - 1.5, Z + .6).box(X - 1.5, X + .6, H - .06, H + .549, -Z - .5, Z - 1.5); S.color(shade).box(-X, U - .55, H, H + .25, Z - .3, Z).box(-X, -X + .3, H, H + .25, -Z, Z - .3).box(-X + .3, X - 1.5, H, H + .25, -Z, -Z + .3).color('#c9c8c3').box(-6, 2, H, H + 2.3, -4.6, .4);
    // Suratda ko'rinmagan orqa va sharqiy tomon: oddiy derazalar
    for (let f = 0; f < 9; f++) { const y = 1 + f * 3.3; for (let i = 0; i < 9; i++) { const x = -13.6 + i * 3.4; S.color('#c9c7c0').to(0, 0, -1).quad([x - 1.05, y - .1, -Z - .02], [x + 1.05, y - .1, -Z - .02], [x + 1.05, y + 1.9, -Z - .02], [x - 1.05, y + 1.9, -Z - .02], O, O, O, O).color((i + f) % 4 ? '#3f649f' : '#5f7fb4').quad([x - .92, y, -Z - .04], [x + .92, y, -Z - .04], [x + .92, y + 1.8, -Z - .04], [x - .92, y + 1.8, -Z - .04], O, O, O, O); } for (let i = 0; i < 3; i++) { const z = -4.4 + i * 3.6; S.color((i + f) % 3 ? '#3f649f' : '#5f7fb4').to(-1, 0, 0).quad([-X - .03, y, z - .9], [-X - .03, y, z + .9], [-X - .03, y + 1.8, z + .9], [-X - .03, y + 1.8, z - .9], O, O, O, O); } }
    S.to();
    // Kirish: oq soyabon, ikki ustun va oynavand eshik
    S.color('#f3f2ee').box(-1.6, 6, 3.7, 4.15, gz, Z + 3).color('#e4e2dc').box(-1.3, -.95, .2, 3.7, Z + 2.4, Z + 2.75).box(5.35, 5.7, .2, 3.7, Z + 2.4, Z + 2.75).color('#b9aea3').box(-2.2, 6.6, 0, .1, gz, Z + 3.9).color('#a99e93').box(-1.8, 6.2, .1, .2, gz, Z + 3.4);
    dk.color(cap).box(-1.7, 6.1, 4.15, 4.3, gz, Z + 3.1).color('#22304e').box(.2, 4.2, .2, 3.1, gz, gz + .1).color('#8fa4c4'); for (let i = 0; i < 4; i++) dk.box(.3 + i, 1.12 + i, .3, 2.95, gz + .1, gz + .14); S.color('#d8dde2'); for (const x of [2.0, 2.32]) S.box(x, x + .06, 1, 1.9, gz + .14, gz + .24);
    S.mesh(s, VW); dk.mesh(s, V);
    // Belgi va tik yozuv
    { const k = low ? 48 : 72, w = 4.1, h = 13.2, c = canvasOf(Math.round(w * k), Math.round(h * k)), g = c.getContext('2d'), ink = '#3b4576'; g.scale(k, k); g.textBaseline = 'middle'; g.textAlign = 'center';
      g.fillStyle = ink; g.beginPath(); g.arc(1.72, 1.5, 1.36, 0, 7); g.fill(); g.fillStyle = '#eef0f6'; g.beginPath(); g.arc(1.72, 1.5, 1.18, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = .07; g.beginPath(); g.arc(1.72, 1.5, 1.02, 0, 7); g.stroke();
      g.fillStyle = ink; g.beginPath(); g.moveTo(1.0, 1.42); g.quadraticCurveTo(1.05, .75, 1.72, .56); g.quadraticCurveTo(2.39, .75, 2.44, 1.42); g.fill(); g.fillStyle = '#a9b6dc'; g.fillRect(1.26, 1.36, .92, .86); g.fillStyle = '#eef0f6'; for (let i = 0; i < 3; i++) g.fillRect(1.36 + i * .27, 1.5, .17, .62); g.fillStyle = ink; g.fillRect(1.05, 2.2, 1.34, .1);
      const col = (t, x, y0, step, size, sx) => [...t].forEach((q, i) => { g.save(); g.translate(x, y0 + i * step); g.scale(sx, 1); g.font = `700 ${size}px Rubik, sans-serif`; g.fillText(q, 0, 0); g.restore(); });
      col('MAMUN', 1.42, 4.75, 1.8, 1.95, 1.12); col('UNIVERSITY', 3.1, 4.28, .905, .92, 1.08);
      const t = pixelTexture(c, d => { for (let i = 3; i < d.length; i += 4) if (!d[i]) { d[i - 3] = 59; d[i - 2] = 69; d[i - 1] = 118; } }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
      s.mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: .1, polygonOffset: true, polygonOffsetFactor: -2 }), -13.62, 24.2, Z + .06).castShadow = false; }
    addCollider(...s.world(0, 0), 2 * X * M, 2 * Z * M, s.rot, -.1, (H + .5) * M, 'bino'); for (const x of [-1.12, 5.52]) addCollider(...s.world(x, Z + 2.58), .4 * M, .4 * M, s.rot, -.1, 3.7 * M, 'thin');
    // Suratdagi zich daraxtlar: katta tol va to'q yashil daraxtlar
    const bush = (x, z, h, w, c, y = .32) => { const p = s.world(x, z); if (onAsphalt(...p, .7 * M)) return; s.put('trunk', x, 0, z, .5, h * .6, .5, '#6d5b45').put('crown', x, h * (y + .3), z, w, h * .74, w, c, { ry: x * 2 + z }); addCollider(...p, .6 * M, .6 * M, 0, -.1, 2.4 * M, 'thin'); };
    for (const q of [[7.6, 16.8, 11.4, 9.4, '#8aa24a', .26], [11.6, 10.4, 8.2, 5.6, '#4d7a2c'], [18.6, 11, 9.4, 7, '#3f6a28'], [21.5, 5.2, 7.4, 5.4, '#557f30'], [-7, 10, 6.4, 4.8, '#6c9138'], [-13.4, 10.2, 6.8, 5, '#5b8433'], [-3.5, 17.3, 7, 5.4, '#6a8f3a'], [-13, 16.6, 7.6, 5.8, '#557f30'], [27, 9.6, 8, 6, '#6a8f3a'], [34, 9.8, 7.2, 5.6, '#4d7a2c'], [29, -3, 8.4, 6.2, '#5b8433']]) bush(...q);
    for (const [x0, x1, z0, z1] of [[-15.6, -3.4, 11.9, 12.4], [8, 16, 12.1, 12.6], [18.4, 40, 13, 13.5]]) { s.put('box', (x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, .8, z1 - z0, '#55803a'); addCollider(...s.world((x0 + x1) / 2, (z0 + z1) / 2), (x1 - x0) * M, (z1 - z0) * M, s.rot, -.1, .8 * M, 'thin'); }
  }

  /* ═══ Jaloliddin Manguberdi bog'i: yulduz favvora, ustunli ayvon va zangori gumbaz ═══ */
  s = at('mbog');
  {
    const S = new Sheet(), D = 180 / Math.PI, stone = '#dcd9d0', shade = '#c8c4ba', granite = '#8a6459', cap = '#c9b9ae', ink = '#86827d', { plain, bx, flat, thin, rail, O } = wallKit(s, S, { W: [0, 0, 0, 0] });
    // Sakkiz qirrali yulduz hovuz
    const star = k => Array.from({ length: 16 }, (_, i) => { const t = i * 22.5 / D, r = (i % 2 ? 8.95 : 11.7) * k; return [r * Math.sin(t), r * Math.cos(t)]; }), A = star(1), B = star(.94);
    for (let i = 0; i < 16; i++) {
      const j = (i + 1) % 16, a = A[i], b = A[j], c = B[i], d = B[j], V3 = (p, y) => [p[0], y, p[1]];
      flat(granite, V3(a, 0), V3(b, 0), V3(b, .72), V3(a, .72)); flat(cap, V3(a, .72), V3(b, .72), V3(d, .72), V3(c, .72)); flat('#93bddb', V3(d, .1), V3(c, .1), V3(c, .72), V3(d, .72)); flat('#3f7fb0', V3(c, .34), V3(d, .34), [0, .34, 0], [0, .34, 0]); rail(a, b, .7, 1.5);
    }
    // O'rtadagi ko'k hovuzcha va shoxlangan naychalar
    plain('#a9cde6', q => q.curve(0, 0, 5.3, -Math.PI, Math.PI, .3, 1, 24)); plain('#e3ecf1', q => q.ring(0, 0, 1, 4.75, 5.3, 24)); plain('#5a9fcf', q => q.ring(0, 0, .86, 0, 4.8, 24)); loft(S.color('#b7c4d2'), [oval(.8, 0, 0, 2.75, 2.75, 20), oval(1.5, 0, 0, 2.15, 2.15, 20)]);
    for (const [r, n, h, k, c] of [[2, 22, .62, .42, '#c9ccc8'], [1.5, 16, .95, .3, '#bda56c'], [.8, 9, 1.3, .16, '#c8ad70']]) for (let i = 0; i < n; i++) { const t = i / n * 6.2832; limb(S.color(c), [[Math.sin(t) * r, 1.48, Math.cos(t) * r, .07], [Math.sin(t) * (r + h * k), 1.48 + h, Math.cos(t) * (r + h * k), .012]], undefined, 4); }
    // Ustunlar: poyi, sal torayadigan tanasi, yoyilgan boshi
    const pillar = (x, z, y0, y1, r, c = stone) => { const h = y1 - y0; loft(S.color(c), [[0, 1.5], [.14, 1.55], [.3, 1.05], [h * .5, 1], [h - .95, .82], [h - .8, .98], [h - .72, .84], [h - .3, 1.35], [h - .12, 1.95], [h, 2]].map(([y, k]) => oval(y0 + y, x, z, r * k, r * k, 10))); };
    const zc = 13, at2 = (t, r) => [r * Math.sin(t), zc - r * Math.cos(t)];
    for (const q of [-1, 1]) {
      for (const a of [10.6, 17, 23.5, 30.2]) for (const r of [26.6, 29.4]) { const [x, z] = at2(q * a / D, r); pillar(x, z, .85, 6.85, .34); thin(x - .4, x + .4, z - .4, z + .4, 6.8); }
      // Granit poydevor: yoy bo'ylab
      for (let i = 0; i < 6; i++) { const t = (7.6 + i * 4.4) / D * q, u = (7.6 + (i + 1) * 4.4) / D * q, P = (a, r, y) => { const [x, z] = at2(a, r); return [x, y, z]; }; S.to(0, 0, 1); flat(granite, P(t, 25.9, 0), P(u, 25.9, 0), P(u, 25.9, .85), P(t, 25.9, .85)); S.to(0, 0, -1); flat(granite, P(t, 30.1, 0), P(u, 30.1, 0), P(u, 30.1, .85), P(t, 30.1, .85)); S.to(0, 1, 0); flat('#a8877b', P(t, 25.9, .85), P(u, 25.9, .85), P(u, 30.1, .85), P(t, 30.1, .85)); for (const [w, e, f] of [[t, i === 0, -q], [u, i === 5, q]]) if (e) { S.to(f, 0, 0); flat(granite, P(w, 25.9, 0), P(w, 30.1, 0), P(w, 30.1, .85), P(w, 25.9, .85)); } S.to(); rail(at2(t, 28), at2(u, 28), 4.2, 1.6); }
      // Tepasi kengaygan to'sin
      const sec = [[2.2, 8.1, 0], [6.6, 8.1, 0], [9.2, 9.15, 0], [14, 9.2, 0], [19, 9.25, 0], [24, 9.3, 0], [29, 9.35, 0], [33, 9.4, 3.2]].map(([a, y, e]) => [[26.1, 6.85, 0], [29.9, 6.85, 0], [30.35, 7.45, .3], [31.2, y, 1], [24.8, y, 1], [25.65, 7.45, .3]].map(([r, h, k]) => { const [x, z] = at2(q * (a + e * k) / D, r); return [x, h, z]; }));
      for (let i = 0; i < sec.length - 1; i++) for (let j = 0; j < 6; j++) { const k = (j + 1) % 6; S.to(...[[0, -1, 0], [0, -.4, -1], [0, 0, -1], [0, 1, 0], [0, 0, 1], [0, -.4, 1]][j]); flat([shade, '#d2cec4', stone, '#b9b6ae', stone, '#d2cec4'][j], sec[i][j], sec[i + 1][j], sec[i + 1][k], sec[i][k]); }
      for (const [w, f] of [[sec[0], -q], [sec.at(-1), q]]) { S.to(f, 0, 0); flat('#d5d1c8', w[0], w[1], w[2], w[5]); flat(stone, w[5], w[2], w[3], w[4]); } S.to();
      for (const z of [-14, -16.2]) { plain(ink, w => w.curve(q * 2.25, z, .36, -Math.PI, Math.PI, 0, 6.9, 12)); thin(q * 2.25 - .4, q * 2.25 + .4, z - .4, z + .4, 6.8); pillar(q * 2.05, z, 8.05, 9.02, .3); }
    }
    // Uch qavatli ravoq
    for (const [w, i, z, d, c] of [[1.68, 1.42, -14.4, .5, '#8f8378'], [1.5, 1.24, -14.8, .5, '#a0948a'], [1.68, 1.42, -15.2, .5, '#857a70']]) { const p = new THREE.Shape(), y = 5.75; p.moveTo(-w, 0); p.lineTo(-w, y); p.absarc(0, y, w, Math.PI, 0, true); p.lineTo(w, 0); p.lineTo(i, 0); p.lineTo(i, y); p.absarc(0, y, i, 0, Math.PI, false); p.lineTo(-i, 0); p.closePath(); S.color(c).add(new THREE.ExtrudeGeometry(p, { depth: d, bevelEnabled: false, curveSegments: 12 }), mat4(0, 0, z)); }
    for (const q of [-1, 1]) thin(q * 1.46 - .24, q * 1.46 + .24, -15.2, -13.9, 6);
    // Kosasimon halqa, qovurg'ali gumbaz, yozuv
    loft(S.color('#e2dfd7'), [[2.6, 9], [3.45, 9.08], [3.62, 9.4], [4.2, 9.9], [4.38, 10.05], [4.4, 10.85], [4.1, 10.9], [2.3, 10.82]].map(([r, y]) => oval(y, 0, -15, r, r, 40)));
    loft(S.color('#3fb9ae'), Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI / 2; return oval(10.8 + 2.25 * Math.sin(a), 0, -15, 2.35 * Math.cos(a) + .02, undefined, 48, (t, y) => 1 + (Math.round(t / 6.28319 * 48) % 2 ? -.07 : .02)); })); for (let i = 0; i < 24; i++) { const t = i / 24 * 6.28319; limb(S.color('#74d6ca'), [0, .3, .6, .9, 1.2, 1.45].map(a => { const r = 2.38 * Math.cos(a); return [r * Math.sin(t), 10.8 + 2.28 * Math.sin(a), -15 + r * Math.cos(t), .13 * Math.cos(a) + .012]; }), undefined, 4); }
    limb(S.color('#d8b45a'), [[0, 13, -15, .16], [0, 13.2, -15, .2], [0, 13.45, -15, .07], [0, 14, -15, .01]], undefined, 8);
    { const cv = canvasOf(1024, 104), g = cv.getContext('2d'); g.textBaseline = 'middle'; write(g, 'JALOLIDDIN MANGUBERDI', 62, 56, 76, '#4a4a4c', 1.4, undefined, 900); const t = pixelTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const T = new Sheet(), N = 20; for (let i = 0; i < N; i++) { const P = (k, y) => { const a = (k / N - .5) * 1.56; return [4.43 * Math.sin(a), y, -15 + 4.43 * Math.cos(a)]; }; T.quad(P(i, 10.12), P(i + 1, 10.12), P(i + 1, 10.8), P(i, 10.8), [i / N, 0], [(i + 1) / N, 0], [(i + 1) / N, 1], [i / N, 1]); } T.mesh(s, new THREE.MeshLambertMaterial({ map: t, transparent: true })).castShadow = false; }
    // Haykalga boradigan xiyobon o'rtasidagi uchta hovuz
    for (const [x, z] of [[-1.17, -57.5], [-2.2, -96.9], [-3.3, -136.9]]) { for (const [a, b, c, d] of [[-2.9, -2.45, -6.3, 6.3], [2.45, 2.9, -6.3, 6.3], [-2.45, 2.45, -6.3, -5.85], [-2.45, 2.45, 5.85, 6.3]]) bx('#cfc8bd', x + a, x + b, 0, .5, z + c, z + d); bx('#3f7fb0', x - 2.45, x + 2.45, .05, .32, z - 5.85, z + 5.85); thin(x - 2.9, x + 2.9, z - 6.3, z + 6.3, 1.4); }
    S.mesh(s, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#5d6268', emissiveIntensity: .22 }));
    // Qalin yashil butalar: ayvon ortida va xiyobon bo'ylab, kiraverishda ham
    const hedge = (x, z, w, h) => { const p = s.world(x, z); if (laneGap(...p) < (w / 2 + .9) * M) return; s.put('crown', x, h * .44, z, w, h, w, ['#41622c', '#4a6c31', '#3b5a29'][Math.abs(Math.round(x * 3 + z)) % 3], { ry: z }); addCollider(...p, w * .7 * M, w * .7 * M, 0, -.1, 3 * M, 'thin'); };
    for (const q of [-1, 1]) { for (const [a, r] of [[14, 29], [27, 29.5], [40, 29], [53, 29.5], [21, 34], [34, 34.5], [47, 34]]) hedge(q * r * Math.sin(a / D), -r * Math.cos(a / D), 5.4, 4.6); for (let z = -42; z > -152; z -= 6.4) hedge(z * .0265 + q * 10.4, z, 4.8, 3.6); for (const z of [22, 28.5, 35, 41]) oak(s, q * 20.5, z, 5.6, 6.2, '#45652f'); }
  }

  /* ═══ Manguberdi haykali: zinali tepalik, qizil qoya ustida bronza sarkarda ═══ */
  s = at('haykal');
  {
    const S = new Sheet(), D = 180 / Math.PI, b0 = .64, b1 = 2.85, red = '#85503f', redTop = '#b08a7c', gray = '#8b9493', grayTop = '#c2c8c5', { plain, bx, flat, thin, rail, O } = wallKit(s, S, { W: [0, 0, 0, 0] });
    const sector = (c, r0, r1, t0, t1, y, n) => plain(c, q => { S.to(0, 1, 0); for (let i = 0; i < n; i++) { const P = (k, r) => { const t = lerp(t0, t1, k / n); return [r * Math.sin(t), y, r * Math.cos(t)]; }; q.quad(P(i, r1), P(i + 1, r1), P(i + 1, r0), P(i, r0), O, O, O, O); } S.to(); });
    const F = 25 / D, R2 = 2 * Math.PI, half = r => Math.asin(5.35 / r);
    for (let i = 0; i < 4; i++) { const r = 22 - i * .5, y = i * .16; for (const [c, t, a, b, n] of [[i % 2 ? '#7d4a3b' : red, redTop, -F, F, 12], [gray, grayTop, F, R2 - F, 48]]) { plain(c, q => q.curve(0, 0, r, a, b, y, y + .16, n)); sector(t, i === 3 ? 14.6 : r - .52, r, a, b, y + .16, n); } }
    // Tepalik: past devor, o't bosgan yonbag'ir, ustida qizil devorcha
    const grass = new Sheet(), prof = [[15, 1.12], [13, 1.75], [11, 2.35], [9.2, 2.8], [8.6, b1]], N = 40, ring = ([r, y]) => Array.from({ length: N + 1 }, (_, i) => { const t = lerp(half(r), R2 - half(r), i / N); return [r * Math.sin(t), y, r * Math.cos(t)]; });
    for (let j = 0; j < prof.length - 1; j++) { const a = ring(prof[j]), b = ring(prof[j + 1]), U = p => [p[0] * M / 6, p[2] * M / 6]; for (let i = 0; i < N; i++) grass.to(0, 1, 0).quad(a[i], a[i + 1], b[i + 1], b[i], U(a[i]), U(a[i + 1]), U(b[i + 1]), U(b[i])); }
    grass.mesh(s, new THREE.MeshLambertMaterial({ map: groundTexture('grass'), color: '#8ba455', side: THREE.DoubleSide }));
    { const h = half(15.1); plain(gray, q => q.curve(0, 0, 15.1, h, R2 - h, b0, 1.2, N)); sector(grayTop, 14.7, 15.15, h, R2 - h, 1.2, N); const k = half(8.7); plain(red, q => q.curve(0, 0, 8.7, k, R2 - k, b1 - .2, 3.35, 32).curve(0, 0, 8.35, k, R2 - k, b1, 3.35, 32)); sector(redTop, 8.3, 8.75, k, R2 - k, 3.35, 32); sector('#ab8779', 0, 8.6, 0, R2, b1, 32);
      for (const [r, t, n, y] of [[15, h, 26, 2.6], [8.5, k, 18, 5]]) for (let i = 0; i < n; i++) { const P = j => { const a = lerp(t, R2 - t, j / n); return [r * Math.sin(a), r * Math.cos(a)]; }; rail(P(i), P(i + 1), .5, y); } }
    // Zinapoya va yonidagi granit devorlar
    bx('#ab8779', -4.5, 4.5, 0, b1, 7, 10.2); for (let i = 0; i < 13; i++) { const y = b1 - (i + 1) * .17, z = 10.2 + i * .3615; bx(i % 2 ? '#8a5c4e' : '#9a6b5c', -4.5, 4.5, 0, y + .01, z, z + .3615); bx('#bda195', -4.5, 4.5, y - .05, y + .02, z + .26, z + .375); }
    for (const q of [-1, 1]) { const [a, b] = q > 0 ? [4.5, 5.6] : [-5.6, -4.5]; for (const [z0, y0, z1, y1] of [[15.5, 1.5, 12.7, 2.6], [12.7, 2.9, 9.2, 3.75]]) { S.to(0, 1, 0); flat('#a89a96', [a, y0, z0], [b, y0, z0], [b, y1, z1], [a, y1, z1]); S.to(0, 0, 1); flat(red, [a, 0, z0], [b, 0, z0], [b, y0, z0], [a, y0, z0]); for (const [x, f] of [[a, -1], [b, 1]]) { S.to(f, 0, 0); flat(red, [x, 0, z0], [x, 0, z1], [x, y1, z1], [x, y0, z0]); } } S.to(0, 0, -1); flat(red, [a, b1, 9.2], [b, b1, 9.2], [b, 3.75, 9.2], [a, 3.75, 9.2]); S.to(); thin(a, b, 9.2, 15.5, 4.6); rail([q * 5, 9.3], [q * 5.1, 6.6], .5, 5); }
    platform(s, 23, (x, z) => { const u = Math.abs(x), r = Math.hypot(x, z); if (z > 5 && u < 4.6) { if (z < 10.2) return b1; if (z < 14.9) return b0 + (b1 - b0) * (14.9 - z) / 4.7; } return r < 8.6 ? b1 : r < 22.2 ? b0 * clamp((22.1 - r) / 1.7, 0, 1) : 0; });
    // Qora bo'rtma naqshli ikki tosh: qal'a, ustunlar va yelpig'ich
    for (const q of [-1, 1]) {
      const p = new THREE.Shape(), m = mat4(q * 4.9, b1, -1.6, 1, 1, 1, 0, -q * .22), B = (c, x, y, z, w, h, d) => S.color(c).add(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), m); for (let i = 0; i <= 44; i++) { const t = i / 44 * 6.2832, r = 1 + .035 * Math.sin(t * 13); p[i ? 'lineTo' : 'moveTo'](Math.sin(t) * 2.05 * r, Math.max(0, 2.35 - Math.cos(t) * 2.45 * r)); }
      S.color('#24282c').add(new THREE.ExtrudeGeometry(p, { depth: .8, bevelEnabled: false }).translate(0, 0, -.4), m); B('#2f3439', -q * .2, 0, .5, 1.05, 4.3, .5); B('#383e43', -q * .2, 4.2, .5, 1.3, .3, .62); for (const x of [.7, 1, 1.3]) B('#343a3f', q * x, 1.4, .5, .2, 2.4, .3); B('#2b3035', q * 1, 1, .5, 1.1, .4, .5); B('#2b3035', q * 1, 3.8, .5, 1.1, .25, .5);
      loft(S.color('#343a3f'), [[0, .5], [.35, .5], [.7, .36], [.95, .12]].map(([y, r]) => oval(4.5 + y, -q * .2, .5, r, r, 10)), m); loft(S, [[0, .02], [.12, .17], [.3, .17], [.42, .02]].map(([y, r]) => oval(5.4 + y, -q * .2, .5, r, r, 8)), m);
      if (q > 0) { const f = new THREE.Shape(); f.moveTo(.2, 4); f.lineTo(2.5, 5.7); f.lineTo(2.5, 3.6); f.closePath(); S.color('#2b3034').add(new THREE.ExtrudeGeometry(f, { depth: .4, bevelEnabled: false }), m); for (let i = 0; i < 5; i++) limb(S.color('#41484d'), [[.4, 4, .45, .05], [2.45, 3.75 + i * .45, .45, .05]], m, 4); }
    }
    addCollider(...s.world(0, 0), 7.6 * M, 6.8 * M, s.rot, 0, 9 * M, 'bino'); for (const q of [-1, 1]) thin(q * 5 - 2, q * 5 + 2, -2.4, -.8, 7);
    S.mesh(s, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#5d6268', emissiveIntensity: .18 }));
    // Qizil tosh parchalari yopishtirilgan qoya
    const rock = new Sheet(), rn = makeRng(52), jit = Array.from({ length: 10 }, () => Array.from({ length: 18 }, () => .9 + rn() * .2)), lv = [[0, 4.1, 3.6, 0], [.9, 3.95, 3.5, 0], [2, 3.8, 3.3, .05], [2.9, 3.2, 2.9, 0], [3.8, 3.15, 2.8, -.05], [4.8, 2.6, 2.4, -.1], [5.6, 2.05, 2, -.15], [6.2, 1.75, 1.75, -.2], [6.6, 1.2, 1.3, -.25], [6.72, .02, .02, -.25]];
    loft(rock.color('#ffffff'), lv.map(([y, rx, rz, x], j) => Array.from({ length: 19 }, (_, i) => { const a = Math.PI + i / 18 * 6.28319, k = jit[j][i % 18], up = j > 5 ? (Math.sin(a) < 0 ? .45 : -.25) * (j - 5) / 3 : 0; return [x + rx * k * Math.sin(a), b1 + y + up, .1 + rz * k * Math.cos(a)]; })), undefined, { open: true, uv: (p, u) => [u * 22.17, p[1]] });
    rock.mesh(s, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, map: cellTexture(256, 256, 3, 3, (g, w, h) => { const r = makeRng(8), n = 10, q = w / n, P = {}; const at3 = (i, j) => P[((i + n) % n) + ',' + ((j + n) % n)] ??= [r() * .75, r() * .75]; g.fillStyle = '#a08a7c'; g.fillRect(0, 0, w, h); for (let i = -1; i < n; i++) for (let j = -1; j < n; j++) { const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => { const [x, y] = at3(a, b); return [(a + x) * q, (b + y) * q]; }), mx = c.reduce((t, p) => t + p[0], 0) / 4, my = c.reduce((t, p) => t + p[1], 0) / 4; g.fillStyle = ['#93655a', '#84574c', '#a0776a', '#784d43', '#a98778', '#8c6153', '#976f60'][Math.abs(((i + n) % n) * 5 + ((j + n) % n) * 3 + ((i + n) % n) * ((j + n) % n)) % 7]; g.beginPath(); c.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](mx + (x - mx) * .9, my + (y - my) * .9)); g.fill(); } }) }));
    // Sarkarda: odam bo'yida yasalib, kattalashtiriladi
    const br = new Sheet(), K = 6.2, m = mat4(-.1, b1 + 6.05, .1, K, K, K), base = '#47413d', lite = '#5a524b', deep = '#393430', L = (c, p, n) => limb(br.color(c), p, m, n), E = (c, r, open) => loft(br.color(c), r, m, open), egg = (c, x, y, z, a, b, d) => E(c, [-.98, -.8, -.45, 0, .45, .8, .98].map(k => { const w = Math.sqrt(1 - k * k); return oval(y + b * k, x, z, a * w, d * w, 12); }));
    E(base, [[.5, .02, .27, .215], [.62, .015, .255, .2], [.8, .01, .232, .18], [.98, 0, .2, .152], [1.08, 0, .178, .136], [1.2, .005, .2, .148], [1.34, .01, .226, .16], [1.45, 0, .236, .145], [1.52, -.01, .19, .112], [1.57, -.01, .1, .08], [1.66, 0, .068, .068]].map(([y, z, a, b]) => oval(y, 0, z, a, b, 18, t => y < .9 ? 1 + .035 * Math.cos(t * 6) * (.95 - y) * 2 : 1)));
    E(lite, [[1.05, .188, .147], [1.06, .198, .156], [1.105, .196, .155], [1.115, .186, .145]].map(([y, a, b]) => oval(y, 0, 0, a, b, 16))); egg(lite, 0, 1.083, .155, .035, .035, .015);
    L(lite, [[0, 1.24, .165, .012], [0, 1.08, .152, .012], [0, .8, .198, .013], [0, .5, .245, .013]], 5); for (const q of [-1, 1]) { L(lite, [[0, 1.23, .165, .012], [q * .05, 1.42, .148, .02], [q * .085, 1.55, .075, .02]], 6); L(lite, [[q * .02, .505, .24, .012], [q * .17, .505, .17, .013], [q * .262, .505, .04, .012]], 5); }
    L(base, [[-.1, .95, .05, .09], [-.115, .76, .125, .115], [-.12, .56, .13, .1], [-.125, .46, .11, .08], [-.13, .33, .08, .076], [-.13, .18, .045, .054], [-.13, .1, .045, .056]]); egg(deep, -.135, .075, .12, .058, .045, .12);
    L(base, [[.11, .7, .08, .1], [.125, .5, .15, .088], [.13, .34, .165, .08], [.135, .16, .19, .055], [.135, -.02, .205, .056]]); egg(deep, .14, -.045, .275, .06, .046, .125); for (const [x, y, z] of [[-.128, .43, .105], [.128, .43, .16]]) L(lite, [[x, y, z, .09], [x, y - .03, z, .094]], 10);
    // Yelkadan yerga tushgan yopinchiq
    E(deep, [[1.55, .12, .1, 0], [1.5, .235, .14, -.01], [1.42, .29, .17, -.02], [1.25, .325, .205, -.04], [1, .345, .245, -.07], [.7, .36, .28, -.09], [.4, .385, .31, -.11], [.1, .405, .33, -.13]].map(([y, rx, rz, z], j) => Array.from({ length: 23 }, (_, i) => { const a = lerp(62, 298, i / 22) / D, w = 1 + .012 * j * Math.cos(a * 9); return [rx * w * Math.sin(a), y + (j === 7 ? .05 * Math.sin(a * 2.5) : 0), z + rz * w * Math.cos(a)]; })), { open: true });
    // Qo'llar: o'ngi oldinga uzatilgan, chapi qilich dastasida, yelkasida qalqon
    L(base, [[-.2, 1.47, 0, .072], [-.29, 1.36, .02, .083], [-.345, 1.23, .07, .076], [-.41, 1.17, .16, .062], [-.462, 1.155, .235, .046]]); egg(lite, -.5, 1.15, .285, .042, .026, .055); for (let i = 0; i < 4; i++) L(lite, [[-.475 - i * .02, 1.15, .32, .013], [-.49 - i * .022, 1.14, .375, .012], [-.495 - i * .023, 1.105, .4, .009]], 5);
    L(base, [[.2, 1.47, 0, .072], [.31, 1.36, 0, .083], [.355, 1.22, .04, .074], [.305, 1.15, .14, .058], [.25, 1.13, .2, .044]]); egg(lite, .222, 1.13, .222, .048, .044, .045);
    { const a = m.clone().multiply(mat4(.405, 1.2, .1, 1, 1, 1, 0, .8)); for (const [r, z, d, c] of [[.165, 0, .03, '#625b49'], [.135, .02, .02, '#837a58'], [.05, .035, .025, '#9a8f68']]) br.color(c).add(new THREE.CylinderGeometry(r, r, d, 20).rotateX(Math.PI / 2).translate(0, 0, z), a); }
    L(deep, [[.2, 1.25, .235, .016], [.224, 1.13, .235, .014], [.29, .8, .19, .017], [.37, .4, .13, .012]], 6); L(lite, [[.165, 1.18, .235, .011], [.265, 1.17, .23, .011]], 5);
    for (const q of [-1, 1]) egg(deep, q * .215, 1.425, -.012, .115, .105, .12);
    // Bosh: yuz, mo'ylov, yelkagacha soch, dubulg'a
    egg(lite, 0, 1.725, .012, .078, .115, .092); L(lite, [[0, 1.765, .1, .009], [0, 1.72, .118, .016], [0, 1.708, .108, .013]], 6); for (const q of [-1, 1]) { L(deep, [[q * .012, 1.768, .102, .007], [q * .038, 1.775, .096, .008], [q * .064, 1.765, .07, .006]], 5); egg('#2c2620', q * .034, 1.75, .092, .015, .008, .008); L(deep, [[0, 1.694, .108, .008], [q * .024, 1.69, .101, .009], [q * .046, 1.672, .084, .004]], 5); L(deep, [[q * .082, 1.8, -.01, .034], [q * .108, 1.7, 0, .046], [q * .122, 1.6, .012, .05], [q * .115, 1.54, .02, .024]]); }
    egg(deep, 0, 1.66, .075, .03, .03, .025); egg(deep, 0, 1.69, -.045, .118, .15, .085);
    E(base, [[1.785, .106, .114], [1.8, .118, .126], [1.835, .12, .128], [1.85, .11, .118], [1.89, .104, .11], [1.93, .08, .085], [1.955, .045, .048], [1.965, .01, .01]].map(([y, a, b]) => oval(y, 0, 0, a, b, 16))); for (const q of [-1, 1]) egg(lite, q * .016, 1.972, .02, .012, .014, .012); L(lite, [[0, 1.81, .128, .012], [0, 1.88, .112, .012], [0, 1.95, .055, .01]], 5);
    br.mesh(s, new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, specular: '#3d3933', shininess: 20, emissive: '#2b2622', emissiveIntensity: .5 }));
    // Yonbag'irdagi archa va butalar
    for (const [a, r, k] of [[42, 13, 1.1], [58, 11.2, .7], [78, 13.2, 1.1], [104, 11.8, .9], [130, 13.2, 1.25], [160, 11.6, .9], [185, 13, 1.1], [212, 11.6, .8], [236, 13.1, 1.3], [262, 11.6, .9], [288, 13.2, 1.1], [302, 11.2, .7], [318, 13, 1.15]]) { const y = lerp(1.75, 2.8, (13 - r) / 3.8), x = r * Math.sin(a / D), z = r * Math.cos(a / D); s.put('archa', x, y - .1, z, 1.6 * k, 3.9 * k, 1.6 * k, k > 1 ? '#46663a' : '#567a45', { ry: a }); }
    for (let a = 48; a < 320; a += 17) s.put('crown', 9.7 * Math.sin(a / D), 3.3, 9.7 * Math.cos(a / D), 1.9, 1.5, 1.9, a % 2 ? '#7d9c3e' : '#6c8f3a', { ry: a });
  }

  /* ═══ Bog' attraksionlari: charxpalak, mayatnik va zanjirli karusel ═══ */
  ferris(new Site(-315, -377.5, 110), 12.5, 16, 14.8, ['#e9eef0', '#7fb9a4', '#e9eef0', '#5f9fb8'], '#e6ecec', '#dfe6e6');
  s = new Site(-266, -431, 114);
  {
    s.put('box', 0, 0, 0, 13, .5, 9, '#b9b1a2', { solid: true });
    for (const z of [-2.6, 2.6]) for (const q of [-1, 1]) { s.put('box', q * 5.4, .3, z, .7, 13.4, .7, '#f0a52c', { rz: q * .43 }); s.put('box', q * 5.4, .3, z, .8, 4.6, .8, '#c8352b', { rz: q * .43, shadow: false }); const e = new THREE.Vector3(q * 5.2, 0, z).applyMatrix4(s.m); addCollider(e.x, e.z, .9 * M, .9 * M, s.rot, 0, 3 * M, 'thin'); }
    s.put('cyl', 0, 12.1, -3.2, .8, 6.4, .8, '#f0b52c', { rx: Math.PI / 2 });
    const arm = mergeGeo([{ geo: new THREE.BoxGeometry(.5, 8, .5), m: mat4(0, -4, 0), color: '#e9e4d6' }, { geo: new THREE.TorusGeometry(2.7, .5, 6, 22), m: mat4(0, -8.6, 0), color: '#c8352b' }, { geo: new THREE.TorusGeometry(1.7, .16, 5, 18), m: mat4(0, -8.6, 0), color: '#f0b52c' }, { geo: new THREE.CylinderGeometry(.9, .9, .7, 14).rotateX(Math.PI / 2), m: mat4(0, -8.6, 0), color: '#f0b52c' }, ...[0, 1, 2, 3].map(i => ({ geo: new THREE.BoxGeometry(5.2, .22, .22), m: mat4(0, -8.6, 0, 1, 1, 1, 0, 0, i * Math.PI / 4), color: '#f0b52c' }))]);
    const swing = new THREE.Group(), a = new THREE.Mesh(arm, V); swing.add(a); swing.applyMatrix4(s.m.clone().multiply(mat4(0, 12.4, 0))); scene.add(swing); animated.push(t => { a.rotation.z = Math.sin(t * .95) * 1.15; });
  }
  s = new Site(-264.2, -423.4, 0);
  {
    s.put('cyl', 0, 0, 0, 9, .4, 9, '#c9bfab', { solid: false }).put('cyl', 0, .4, 0, 1.6, 6.4, 1.6, '#e9e4d6', { solid: true });
    const top = [], N = 14; for (let i = 0; i < N; i++) { const k = i / N * 6.28319, l = (i + 1) / N * 6.28319, p = (t, r, y) => [Math.sin(t) * r, y, Math.cos(t) * r], col = i % 2 ? '#d8372c' : '#f3b92d'; top.push({ geo: quads([[p(k, 4.6, 0), p(l, 4.6, 0), p(l, .3, 1.9), p(k, .3, 1.9)], [p(k, 4.6, -.7), p(l, 4.6, -.7), p(l, 4.6, 0), p(k, 4.6, 0)]]), color: col }, { geo: new THREE.CylinderGeometry(.03, .03, 3.2, 3), m: mat4(Math.sin(k) * 4.7, -2.2, Math.cos(k) * 4.7, 1, 1, 1, 0, k, 0), color: '#8d959a' }, { geo: new THREE.BoxGeometry(.6, .5, .45), m: mat4(Math.sin(k) * 4.7, -3.9, Math.cos(k) * 4.7, 1, 1, 1, 0, k), color: ['#2f7fae', '#e5e0d2'][i % 2] }); }
    const m = new THREE.Mesh(mergeGeo(top), V); m.castShadow = true; const spin = new THREE.Group(); spin.add(m); spin.applyMatrix4(s.m.clone().multiply(mat4(0, 6.4, 0))); scene.add(spin); animated.push(t => { m.rotation.y = t * .8; });
  }
}
/* Charxpalak: kabinalar bitta InstancedMesh, har kadrda faqat joyi o'zgaradi */
function ferris(s, R, n, hub, colors, rim, spoke, legs = '#2f7f8a') {
  const wheel = new THREE.Group(), parts = [], k = R / 19, vc = new THREE.MeshLambertMaterial({ vertexColors: true });
  for (const z of [-1.3, 1.3]) parts.push({ geo: new THREE.TorusGeometry(R, .22, 6, 48), m: mat4(0, 0, z), color: rim }, { geo: new THREE.TorusGeometry(R * .55, .12, 5, 36), m: mat4(0, 0, z), color: rim });
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; for (const z of [-1.3, 1.3]) parts.push({ geo: new THREE.BoxGeometry(.16, R, .16), m: mat4(Math.sin(a) * -R / 2, Math.cos(a) * R / 2, z, 1, 1, 1, 0, 0, a), color: spoke }); }
  const frame = new THREE.Mesh(mergeGeo(parts), vc); frame.castShadow = true; wheel.add(frame);
  const cab = new THREE.InstancedMesh(mergeGeo([{ geo: new THREE.CylinderGeometry(1.1, .8, 1.3, 8), m: mat4(0, -2.2, 0), color: '#ffffff' }, { geo: new THREE.ConeGeometry(1.35, .8, 8), m: mat4(0, -.1, 0), color: '#ffffff' }, { geo: new THREE.CylinderGeometry(.05, .05, 1.8, 4), m: mat4(0, -1, 0), color: '#ffffff' }]), vc, n), col = new THREE.Color();
  for (let i = 0; i < n; i++) cab.setColorAt(i, col.set(colors[i % colors.length])); cab.castShadow = true; cab.boundingSphere = new THREE.Sphere(new THREE.Vector3(), R + 4); wheel.add(cab);
  wheel.applyMatrix4(s.m.clone().multiply(mat4(0, hub, 0))); scene.add(wheel);
  for (const z of [-3, 3]) for (const q of [-1, 1]) s.put('box', q * 5.2 * k, 0, z, .7, hub + 2.1 * k, .7, legs, { rz: q * .23 });
  s.put('cyl', 0, hub, -3.4, 1.2, 6.8, 1.2, legs, { rx: Math.PI / 2 }).put('box', 0, 0, 0, 16 * Math.max(.75, k), .5, 10, '#c9bfab', { solid: true });
  const E = cab.instanceMatrix.array; for (let i = 0; i < n; i++) E.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], i * 16);
  animated.push(t => { frame.rotation.z = t * .07; for (let i = 0; i < n; i++) { const a = t * .07 + i / n * Math.PI * 2; E[i * 16 + 12] = -Math.sin(a) * R; E[i * 16 + 13] = Math.cos(a) * R; } cab.instanceMatrix.needsUpdate = true; });
}


