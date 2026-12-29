/* ════════════════════════════════════════════════════════════════════
   6b. Piyoda yo'laklari — surat bo'yicha
   Ko'cha tomoni qizil g'isht, o'rtasida ko'zi ojizlar uchun sariq bo'rtma chiziq, narigi yarmi kulrang plitka, chetida oq bordyur.
   Qoplama yo'nalishi ko'cha bo'ylab: u — ko'ndalang, v — bo'ylama; plitkalar hamma joyda bir xil o'lchamda, enli yo'lakda ko'proq qator.
   ════════════════════════════════════════════════════════════════════ */
const YOLAK = { W: 4, V: 2.4, mid: 1.6, half: 1.6, stripe: .15, edge: 3.5, curb: .15 };      // surat 4 × 2,4 m; mid — sariq chiziq o'rtasi, edge — bordyur ustuni
function yolakTexture() {
  const N = quality.tex < .6 ? 512 : quality.tex < 1 ? 1024 : 2048, c = canvasOf(N, N / 2), g = c.getContext('2d'), r = makeRng(71), { W, V, mid, stripe } = YOLAK, px = W / N, box = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  g.scale(N / W, N / 2 / V); box('#5b4a45', 0, 0, W, V); box('#6b6864', mid, 0, W, V);
  /* Plitka: usti har xil tusda, yorug' va soya qirrasi bor */
  const tile = (rgb, x, y, w, h, spread) => {
    const k = 1 - spread / 2 + r() * spread, e = Math.max(.008, px), d = .006; for (const o of [0, -V, V]) if (y + o < V && y + o + h > 0) {
      box(`rgb(${rgb.map(v => Math.min(255, v * k) | 0)})`, x + d, y + o + d, w - 2 * d, h - 2 * d); box('rgba(255,245,235,.20)', x + d, y + o + d, w - 2 * d, e); box('rgba(255,245,235,.14)', x + d, y + o + d, e, h - 2 * d); box('rgba(30,18,14,.22)', x + d, y + o + h - d - e, w - 2 * d, e); box('rgba(30,18,14,.18)', x + w - d - e, y + o + d, e, h - 2 * d); }
  };
  for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) tile([162, 98, 89], mid - stripe - (i + 1) * .2, j * .4 + (i % 2) * .2, .2, .4, .20);      // qizil: 20×40 sm, qatorlari yarim g'ishtga siljigan
  for (let i = 0; i < 8; i++) for (let j = 0; j < 12; j++) tile([166, 164, 163], mid + stripe + i * .2, j * .2, .2, .2, .16);
  box('#6b6864', YOLAK.edge - .15, 0, .65, V);
  for (let j = 0; j < 8; j++) {                  // sariq: har plitkada ikki qator, beshtadan bo'rtma chiziq
    const x = mid - stripe, y = j * .3; tile([222, 164, 62], x, y, .3, .3, .10);
    for (let q = 0; q < 2; q++) for (let i = 0; i < 5; i++) { const a = x + .026 + i * .054, b = y + .022 + q * .136, w = .030, h = .118; box('rgba(84,46,6,.50)', a + .006, b + .006, w + .004, h + .004); box('#e9b250', a, b, w, h); box('rgba(255,238,190,.55)', a, b, w * .34, h); }
  }
  for (let j = 0; j < 3; j++) tile([226, 223, 215], YOLAK.edge - .1, j * .8, .55, .8, .06);
  for (let i = 0; i < 2600; i++) { const v = r() < .5 ? '40,26,20' : '255,248,238', s = .006 + r() * .012; box(`rgba(${v},${.08 + r() * .14})`, r() * W, r() * V, s, s); }
  const t = pixelTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO > 4 ? 8 : 4; t.look = [.12, .18, '#e4dcd0']; return t;
}
/* Yo'lning tekis tasmalari: har uchida ko'ndalang yo'nalish, markazdan o metr naridagi nuqta */
function lane(pts) {
  const n = pts.length, at = [], len = [0];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[Math.min(n - 1, i + 1)]; let ax = b[0] - a[0], az = b[1] - a[1], bx = c[0] - b[0], bz = c[1] - b[1]; const la = Math.hypot(ax, az) || 1, lb = Math.hypot(bx, bz) || 1;
    if (i) len.push(len[i - 1] + la); ax /= la; az /= la; bx /= lb; bz /= lb; if (!i) { ax = bx; az = bz; } if (i === n - 1) { bx = ax; bz = az; }
    let nx = -(az + bz), nz = ax + bx; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const k = M / Math.max(.5, nx * -az + nz * ax); at.push([nx * k, nz * k]);
  }
  return { len: len[n - 1],
    /* [s0, s1] oralig'ida o0…o1 metr orasidagi tasma; u — suratdagi o'rni (metrda) */
    strip(layer, s0, s1, o0, o1, u0, u1) {
      const P = (i, o) => [pts[i][0] + at[i][0] * o, pts[i][1] + at[i][1] * o], mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], { W, V } = YOLAK;
      for (let i = 0; i < n - 1; i++) {
        const L = len[i + 1] - len[i]; if (L < 1e-4 || len[i + 1] <= s0 || len[i] >= s1) continue; const t0 = Math.max(0, (s0 - len[i]) / L), t1 = Math.min(1, (s1 - len[i]) / L), v0 = (len[i] + L * t0) / M / V, v1 = (len[i] + L * t1) / M / V, [A, B, C, D] = [P(i, o0), P(i + 1, o0), P(i + 1, o1), P(i, o1)];
        layer.quad(mix(A, B, t0), mix(A, B, t1), mix(D, C, t1), mix(D, C, t0), [u0 / W, v0], [u0 / W, v1], [u1 / W, v1], [u1 / W, v0]);
      }
    },
    point(s) { let i = 1; while (i < n - 1 && len[i] < s) i++; const L = len[i] - len[i - 1] || 1, t = (s - len[i - 1]) / L, a = pts[i - 1], b = pts[i]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), (b[0] - a[0]) / L, (b[1] - a[1]) / L]; } };
}
/* Qoplama: i — ko'cha tomondagi chet, o — narigi chet (metrda, ishorasi bilan). O'rtasidan sariq chiziq o'tadi, surat enidan keng joy qatorlarni takrorlaydi */
function yolak(layer, l, s0, s1, i, o, kerb) {
  const { mid, half, edge, curb } = YOLAK, q = Math.sign(o - i), W = Math.abs(o - i), m = (i + o) / 2, cut = (a, b, shift) => l.strip(layer, s0, s1, m + q * a, m + q * b, mid + a + shift, mid + b + shift), h = W / 2;
  if (W < 1.3) { const e = W * .11, t = YOLAK.stripe; l.strip(layer, s0, s1, i, m - q * e, mid - t - h + e, mid - t); l.strip(layer, s0, s1, m - q * e, m + q * e, mid - t, mid + t); l.strip(layer, s0, s1, m + q * e, o, mid + t, mid + t + h - e); }      // tor yo'lakda sariq chiziq ham ingichka
  else cut(-Math.min(h, half), Math.min(h, half), 0);
  for (let a = half, k = 1; a < h - .01; a += 1.2, k++) { const b = Math.min(h, a + 1.2); cut(-b, -a, 1.2 * k); cut(a, b, -1.2 * k); }
  if (kerb & 1) l.strip(layer, s0, s1, o, o + q * curb, edge, edge + curb); if (kerb & 2) l.strip(layer, s0, s1, i - q * curb, i, edge, edge + curb);
}
function buildYolaklar() {
  const layer = new FlatLayer(1), { curb } = YOLAK, rings = MAP.greens.filter(g => !g[0]).map(g => { const r = unpack(g, 1), xs = r.map(p => p[0]), zs = r.map(p => p[1]); return { r, b: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)] }; });
  const Q = CITY_CONFIG.square, garden = (x, z) => Math.hypot(x - Q.x, z - Q.z) < 46 || rings.some(({ r, b }) => x > b[0] && x < b[2] && z > b[1] && z < b[3] && insideRing(r, x, z)), order = r => r.cls < 6 ? r.cls : 9;
  for (const r of [...LANES].sort((a, b) => order(a) - order(b))) {      // katta ko'cha yo'lagi uzilmay o'tadi
    const { type: t, pts, w } = r; if (r.high || t.rail || t.zebra || !t.path && !t.sw || pts.length < 2) continue; const l = lane(pts), mine = r.of ?? r;
    if (t.path) {                                // alohida yo'lak: bog' ichidagisi o'z holicha; qizil yarmi yaqin ko'cha tomonda
      const [x, z, dx, dz] = l.point(l.len / 2); if (garden(x, z)) continue; let side = -1; for (let d = .6; d < 9; d += .6) { const a = onAsphalt(x - dz * d, z + dx * d, 0), b = onAsphalt(x + dz * d, z - dx * d, 0); if (a || b) { side = a ? 1 : -1; break; } }
      yolak(layer, l, 0, l.len, side * (w / 2 - curb), -side * (w / 2 - curb), 3); continue;
    }
    const n = Math.max(1, Math.ceil(l.len / 2)), ring = CITY_CONFIG.roundabouts.find(q => r.oneway && pts.every(p => Math.abs(Math.hypot(p[0] - q.x, p[1] - q.z) - q.r) < 3));
    for (const s of [-1, 1]) {
      /* Shu yonda trotuar bormi: qarama-qarshi ikki qatnov (U shaklidagi yo'lda — o'zining ikki yelkasi) orasidagi ajratgich va aylanma ichi yo'lak emas */
      const open = k => {
        const [cx, cz, dx, dz] = l.point((k + .5) / n * l.len), x = cx - dz * s * w / 2 * M, z = cz + dx * s * w / 2 * M; if (ring && Math.hypot(x - ring.x, z - ring.z) < ring.r) return false;
        let hit = 0; for (let d = .15, far = r.oneway && r.cls < 4 ? 14 : 1.7; d < far && !hit; d += .4) onAsphalt.over(x - dz * s * d, z + dx * s * d, (o, ux, uz) => { const c = ux * dx + uz * dz; if (hit || o === mine && c > -.55) return; if (r.oneway && o.oneway && o.cls < 4 && c < -.55) hit = 1; else if (o.cls < 5 && d < 1.7 && Math.abs(c) > .8) hit = 1; else if (o.cls < 4 && d > 1.7) hit = 2; });
        return hit !== 1;
      }, F = Array.from({ length: n }, (_, k) => open(k)); for (let k = 0; k < n;) { let e = k; while (e < n && F[e] === F[k]) e++; if (e - k < 4 && k && e < n) F.fill(F[k - 1], k, e); k = e; }
      for (let k = 0; k < n;) { let e = k; while (e < n && F[e] === F[k]) e++; if (F[k]) yolak(layer, l, k / n * l.len, e / n * l.len, s * (w / 2 + t.curb), s * (w / 2 + t.sw - curb), 1); k = e; }
    }
  }
  layer.addTo(-12.97, '#ffffff', yolakTexture());
}
