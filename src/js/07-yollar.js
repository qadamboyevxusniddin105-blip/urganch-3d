/* ════════════════════════════════════════════════════════════════════
   6. roadNetwork — yo'l, trotuar, chiziq, zebra, temir yo'l
   Yassi qatlamlar y = 0 da ustidan pastga qarab bo'yaladi: stencil tufayli
   har piksel bir marta hisoblanadi, z-fighting ham bo'lmaydi.
   ════════════════════════════════════════════════════════════════════ */
/* Yer: tekstura takrori ikki o'lchamdagi shovqin bilan yashiriladi. look — [katta dog', kichik dog', dog' rangi] */
function groundMaterial(o, look) {
  const m = new THREE.MeshLambertMaterial(o); if (!look || !quality.fine) return m;
  m.onBeforeCompile = s => {
    nightly(s); s.uniforms.uN = { value: NOISE }; s.uniforms.uLook = { value: new THREE.Vector2(look[0], look[1]) }; s.uniforms.uTint = { value: new THREE.Color(look[2]) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vG; uniform sampler2D uN; uniform vec2 uLook; uniform vec3 uTint;').replace('#include <map_fragment>', `#include <map_fragment>
      vec3 nA = texture2D(uN, vG * .0147).rgb, nB = texture2D(uN, vG.yx * .117 + .37).rgb;
      diffuseColor.rgb *= 1. + (nA.r - .5) * uLook.x + (nB.b - .5) * uLook.y;
      diffuseColor.rgb *= mix(vec3(1.), uTint, smoothstep(.48, .80, nA.b * .45 + nB.r * .55));`);
  };
  m.customProgramCacheKey = () => 'yer'; return m;
}
class FlatLayer {
  constructor(tile) { this.tile = tile; this.pos = []; this.uv = []; }
  vert(p, u, v) { this.pos.push(p[0], 0, p[1]); this.uv.push(u ?? p[0] / this.tile, v ?? p[1] / this.tile); }
  tri(a, b, c, ua, ub, uc) {
    const s = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    if (s < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; }
    this.vert(a, ua?.[0], ua?.[1]); this.vert(b, ub?.[0], ub?.[1]); this.vert(c, uc?.[0], uc?.[1]);
  }
  quad(a, b, c, d, ua, ub, uc, ud) { this.tri(a, b, c, ua, ub, uc); this.tri(a, c, d, ua, uc, ud); }
  poly(ring, holes = []) {
    const V = p => new THREE.Vector2(p[0], p[1]), all = [ring, ...holes].flat();
    for (const f of THREE.ShapeUtils.triangulateShape(ring.map(V), holes.map(h => h.map(V)))) this.tri(all[f[0]], all[f[1]], all[f[2]]);
  }
  ribbon(pts, w, along = 0) {
    const n = pts.length, h = w / 2, L = [], R = [], len = [0];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[Math.min(n - 1, i + 1)];
      let ax = b[0] - a[0], az = b[1] - a[1], bx = c[0] - b[0], bz = c[1] - b[1];
      const la = Math.hypot(ax, az) || 1, lb = Math.hypot(bx, bz) || 1;
      if (i) len.push(len[i - 1] + la);
      ax /= la; az /= la; bx /= lb; bz /= lb;
      if (!i) { ax = bx; az = bz; } if (i === n - 1) { bx = ax; bz = az; }
      let nx = -(az + bz), nz = ax + bx; const ln = Math.hypot(nx, nz) || 1; nx /= ln; nz /= ln;
      const k = h / Math.max(0.5, nx * -az + nz * ax);
      L.push([b[0] + nx * k, b[1] + nz * k]); R.push([b[0] - nx * k, b[1] - nz * k]);
    }
    for (let i = 0; i < n - 1; i++) {
      if (along) { const v0 = len[i] / along, v1 = len[i + 1] / along; this.quad(L[i], L[i + 1], R[i + 1], R[i], [0, v0], [0, v1], [1, v1], [1, v0]); }
      else this.quad(L[i], L[i + 1], R[i + 1], R[i]);
    }
  }
  disc(p, r, n = 10) {
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.2832, b = (i + 1) / n * 6.2832;
      this.tri(p, [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r], [p[0] + Math.cos(b) * r, p[1] + Math.sin(b) * r]);
    }
  }
  geometry() {
    const g = new THREE.BufferGeometry(), nor = new Float32Array(this.pos.length);
    for (let i = 1; i < nor.length; i += 3) nor[i] = 1;
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    return g;
  }
  /* Shahar bo'ylab cho'zilgan qatlam 300 birlikli bo'laklarga ajraladi: orqadagisi chizilmaydi.
     far — shundan uzoqda bo'lak ko'rsatilmaydi (ingichka chiziqlar u yerda baribir ko'rinmaydi) */
  addTo(order, color, tex, far = 1e9) {
    const mat = groundMaterial({ color, map: tex ?? null, depthTest: false, depthWrite: false, ...UNPAINTED, ...PAINTS, stencilFunc: THREE.NotEqualStencilFunc }, tex?.look);
    const T = 300, tiles = new Map(), P = this.pos, U = this.uv;
    for (let i = 0, k = 0; i < P.length; i += 9, k += 6) {
      const x = Math.floor((P[i] + P[i + 3] + P[i + 6]) / 3 / T), z = Math.floor((P[i + 2] + P[i + 5] + P[i + 8]) / 3 / T), key = x * 99 + z;
      let t = tiles.get(key); if (!t) { tiles.set(key, t = new FlatLayer(1)); t.x = (x + .5) * T; t.z = (z + .5) * T; }
      for (let j = 0; j < 9; j++) t.pos.push(P[i + j]);
      for (let j = 0; j < 6; j++) t.uv.push(U[k + j]);
    }
    for (const t of tiles.values()) {
      const mesh = new THREE.Mesh(t.geometry(), mat);
      mesh.renderOrder = 10 - order;             // ustki qatlam birinchi: pastdagisi faqat ochiq joyga tushadi
      mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.geometry.computeBoundingSphere();
      scene.add(mesh); if (far < 1e9) cullables.push({ mesh, x: t.x, z: t.z, far });
    }
  }
}

/* Band joylar niqobi: daraxt va hovlilar yo'l/bino/suv ustiga tushmasin. Avvalgi shaharning alohida niqobi bor: unda yangi
   mahallalar ko'rinmaydi, shuning uchun eski daraxt va uylar o'z joyida qoladi. young — yangi mahalla qurilayotgan payt: 1 — g'arbiy, 2 — janubiy */
const occupancy = (() => {
  const S = 1.5, layer = (x0, z0, W, H) => {
    const w = W * S, h = H * S, c = canvasOf(w, h), g = c.getContext('2d', { willReadFrequently: true }); let data = null;
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.setTransform(S, 0, 0, S, -x0 * S, -z0 * S); g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = '#f00';
    const path = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
    /* 1 — bo'sh, 0 — band, -1 — niqobdan tashqarida */
    const at = (x, z) => { data ??= g.getImageData(0, 0, w, h).data; const i = Math.round((x - x0) * S), j = Math.round((z - z0) * S); return i >= 0 && j >= 0 && i < w && j < h ? +(data[(j * w + i) * 4] < 40) : -1; };
    return { at, line(pts, t) { path(pts); g.lineWidth = t; g.stroke(); }, fill(pts, grow) { path(pts); g.closePath(); g.fill(); if (grow) { g.lineWidth = grow * 2; g.stroke(); } }, close() { data = null; c.width = c.height = 1; } };
  };
  const old = layer(-700, -700, 1400, 1400), west = layer(-1010, -970, 1030, 1130), south = layer(-450, 430, 240, 230), now = (x, z) => (z > 300 ? south : west).at(x, z);
  return {
    young: 0,
    line(pts, w) { if (!this.young) old.line(pts, w); west.line(pts, w); south.line(pts, w); },
    fill(pts, grow = 0) { if (!this.young) old.fill(pts, grow); west.fill(pts, grow); south.fill(pts, grow); },
    free(x, z) { return (this.young ? now : old.at)(x, z) === 1; },
    taken: (x, z) => now(x, z) === 0,           // eski niqobda bo'sh ko'rinsa ham, yangi mahalla egallagan
    close() { old.close(); west.close(); south.close(); },
  };
})();

const ROADS = MAP.roads.map((r, i) => ({
  young: +(i >= OLD.roads) + (i >= MID.roads), cls: r[0], type: CITY_CONFIG.yogdu.includes(i) ? { ...CITY_CONFIG.roadClasses[r[0]], sw: 0 } : CITY_CONFIG.roadClasses[r[0]], verge: CITY_CONFIG.yogdu.includes(i), oneway: r[1] === 1, w: r[2] / 10, name: MAP.names[r[3]] ?? '', pts: unpack(r, 4),
}));

/* Yo'l sifatida chiziladigan va yuriladigan bo'laklar. Yangiariq ko'chasi 4 polosali: ikki uchi yerda, o'rtasi (high) ko'prikda;
   ikki yon yo'l unga xarita chetidan ichkarida qo'shiladi, sharqdagisi ko'tarma devoridan sal nariga surilgan */
const LANES = (() => {
  const O = CITY_CONFIG.overpass, J = O.join, end = O.axis.at(-1), find = (a, b) => ROADS.find(r => r.cls < 6 && Math.hypot(r.pts[0][0] - a[0], r.pts[0][1] - a[1]) < .2 && Math.hypot(r.pts.at(-1)[0] - b[0], r.pts.at(-1)[1] - b[1]) < .2);
  const part = (r, pts, o = {}) => ({ ...r, of: r, pts, ...o }), wide = { w: O.road * 2, lanes: 2 }, main = find(end, O.axis[0]), tail = find([-325.3, 499.9], end), far = find([-341.8, 695.6], [-325.3, 499.9]);
  const deck = []; for (let i = 0; i <= 26; i++) deck.push(OTP.axisAt(lerp(O.z0, O.z1, i / 26)));
  main.parts = [part(main, [O.axis[0], deck[0]], wide), part(main, deck, { ...wide, high: true }), part(main, [deck.at(-1), J, end], wide)];
  for (const r of [tail, far]) r.parts = [part(r, r.pts, wide)]; for (const r of [main, tail, far]) r.name = O.name;
  const east = find([-325.3, 499.9], [-314.3, 433.4]), west = find([-328.1, 464.9], end);
  east.parts = [part(east, [J, [-322.2, 486.8], [-319.7, 482], [-318.3, 476], [-316.3, 452], [-315.3, 439.4], [-314.3, 433.4]])]; west.parts = [part(west, [[-328.1, 464.9], [-328.8, 480], [-327.2, 487], J])];
  // Shimolda bir tomonlama ikki yo'l bitta nuqtada tutashadi: kelish va ketish qismi tutashishdan oldin ikki yonga ajratiladi
  const A = O.axis[0], down = find([-330.5, 296.5], A), up = find(A, [-320.9, 322]);
  down.parts = [part(down, [...down.pts.slice(0, -1), [-320.3, 344.6], A])]; up.parts = [part(up, [A, [-317.2, 344.6], [-317.8, 337.7], up.pts.at(-1)])];
  MAP.jm.push(Math.round(J[0] * 10), Math.round(J[1] * 10));
  return ROADS.flatMap(r => r.parts ?? [r]);
})();

/* Nuqta asfalt ustidami? (chorrahada chiroq/daraxt turib qolmasin) */
const onAsphalt = (() => {
  const C = 20, m = new Map();
  for (const r of ROADS) if (r.cls < 6) for (let i = 0; i < r.pts.length - 1; i++) {
    const [a, b] = [r.pts[i], r.pts[i + 1]], h = r.w / 2 * M, seg = [a[0], a[1], b[0] - a[0], b[1] - a[1], h, r.young, r];
    for (let x = Math.floor((Math.min(a[0], b[0]) - 3) / C); x <= Math.floor((Math.max(a[0], b[0]) + 3) / C); x++)
      for (let z = Math.floor((Math.min(a[1], b[1]) - 3) / C); z <= Math.floor((Math.max(a[1], b[1]) + 3) / C); z++) { const k = x + ',' + z; (m.get(k) ?? m.set(k, []).get(k)).push(seg); }
  }
  const at = (x, z) => m.get(Math.floor(x / C) + ',' + Math.floor(z / C)) ?? [], fn = (x, z, gap, old = false) => at(x, z).some(([ax, az, dx, dz, h, young]) => {      // old — faqat avvalgi yo'llar
    if (old && young) return false;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
    return Math.hypot(x - ax - dx * t, z - az - dz * t) < h + gap;
  });
  /* Nuqta ustidagi har bir yo'l: fn(yo'l, yo'nalishi) */
  fn.over = (x, z, each) => { for (const [ax, az, dx, dz, h, , r] of at(x, z)) { const q = dx * dx + dz * dz || 1, t = clamp(((x - ax) * dx + (z - az) * dz) / q, 0, 1); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < h) each(r, dx / Math.sqrt(q), dz / Math.sqrt(q)); } };
  return fn;
})();

/* Sanagichli svetofor chorrahalari: har kirish yo'lida to'xtash chizig'i kesib o'tuvchi zebra yoki yo'lakdan oldin turadi.
   s — chiziqdan chorraha nuqtasigacha, in0 — zebraning ichki cheti (birlikda). Xaritada zebrasi yo'q shoxga zebra qo'shiladi (zebras) */
const SIGNALS = (() => {
  const key = p => Math.round(p[0] * 10) * 20011 + Math.round(p[1] * 10), use = new Map(), cars = LANES.filter(r => r.cls <= 5); for (const r of cars) for (const p of r.pts) use.set(key(p), (use.get(key(p)) ?? 0) + 1);
  return CITY_CONFIG.signals.map(J => {
    const near = p => Math.hypot(p[0] - J.x, p[1] - J.z) < J.r, knot = p => near(p) && use.get(key(p)) > 1, arms = [], zebras = [], legs = [], feet = ROADS.filter(r => (r.cls === 9 || r.cls === 7) && r.pts.some(p => Math.hypot(p[0] - J.x, p[1] - J.z) < J.r + 17));
    for (const r of cars) if (r.cls <= 4 && !r.high) for (const [F, into] of [[r.pts, true], [[...r.pts].reverse(), !r.oneway]]) {
      let out = false; const e = F.findIndex(p => (out ||= !near(p)) && knot(p)); if (e < 1) continue;      // qayrilma yo'l chorrahadan chiqib, yana qaytishi mumkin
      const P = F.slice(0, e + 1), E = P[e], half = r.w / 2 * M, o = Math.hypot(P[e - 1][0] - E[0], P[e - 1][1] - E[1]), ox = (P[e - 1][0] - E[0]) / o, oz = (P[e - 1][1] - E[1]) / o;
      // Kesuvchi ko'chaning cheti: undan narida zebra va chiziq bo'lishi mumkin
      let edge = .9; for (const q of cars) { const k = q.pts.findIndex(p => key(p) === key(E)); if (k < 0 || q.cls > 4) continue; for (const n of [q.pts[k - 1], q.pts[k + 1]]) if (n) { const L = Math.hypot(n[0] - E[0], n[1] - E[1]) || 1, vx = (n[0] - E[0]) / L, vz = (n[1] - E[1]) / L, D = Math.abs(ox * vz - oz * vx); if (D > .5) edge = Math.max(edge, (q.w / 2 * M + Math.abs(ox * vx + oz * vz) * half * .6) / D); } }
      let s = 0, in0 = 0, run = 0, path = null; const cross = [];
      for (let i = P.length - 1; i > 0 && run < 12; i--) {
        const b = P[i], a = P[i - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (a[0] - b[0]) / L, uz = (a[1] - b[1]) / L;
        for (const f of feet) for (let k = 1; k < f.pts.length; k++) {
          const c = f.pts[k - 1], vx = f.pts[k][0] - c[0], vz = f.pts[k][1] - c[1], D = ux * vz - uz * vx; if (Math.abs(D) < 1e-6) continue;
          const t = ((c[0] - b[0]) * vz - (c[1] - b[1]) * vx) / D, u = ((c[0] - b[0]) * uz - (c[1] - b[1]) * ux) / D; if (t < 0 || t > L || u < 0 || u > 1 || run + t > 12 || run + t < 1) continue;
          if (f.cls === 7) { if (run + t > edge + .2 && run + t < edge + 3.4 && run + t < (path ?? 99)) path = run + t; continue; }
          const sin = Math.abs(D) / Math.hypot(vx, vz), w = 1.7 * M / sin + Math.sqrt(1 - sin * sin) / sin * r.w * (r.oneway ? .5 : .25) * M;
          if (run + t + w + .35 > s) { s = run + t + w + .35; in0 = run + t - w; } cross.push(f);
        }
        run += L;
      }
      const at = d => { let q = d, j = P.length - 1; for (;; j--) { const L = Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]); if (q <= L || j === 1) { const dx = (P[j][0] - P[j - 1][0]) / L, dz = (P[j][1] - P[j - 1][1]) / L; return { x: P[j][0] - dx * q, z: P[j][1] - dz * q, dx, dz }; } q -= L; } };
      if (!cross.length) { const mid = Math.max(path ?? 0, edge + .85); in0 = mid - .55; s = mid + .9; if (run > s + .6) zebras.push({ r, at, mid }); }
      if (into) arms.push({ r, end: E, s, in0, cross, at }); legs.push({ end: E, at, zd: (in0 + s - .35) / 2 });      // zd — chorrahadan zebra o'rtasigacha
    }
    return { ...J, arms, zebras, legs };
  });
})();

/* Manguberdi maydoni o'z koordinatasida: metrda, markaz — haykal */
const SQ = (() => {
  const { x: X, z: Z, rot } = CITY_CONFIG.square, c = Math.cos(rot * DEG), s = Math.sin(rot * DEG), toWorld = (x, z) => [X + (x * c + z * s) * M, Z + (z * c - x * s) * M];
  /* Halqa bo'lagi: burchaklar gradusda, 0 — janub, 90 — sharq */
  const sector = (r0, r1, t0, t1, n) => { const at = (r, k) => { const a = lerp(t0, t1, k / n) * DEG; return toWorld(Math.sin(a) * r, Math.cos(a) * r); }, o = []; for (let i = 0; i <= n; i++) o.push(at(r1, i)); if (r0) for (let i = n; i >= 0; i--) o.push(at(r0, i)); else o.push(toWorld(0, 0)); return o; };
  // Kesilgan butalar maydonchasi: [x0, x1, [[z0, z1], …]] — oraliqlaridan xaritadagi yo'laklar o'tadi
  const hedges = [[-58.5, -47.5, [[-108, -75], [-69, -35.5], [-28.5, -15.6]]], [46.5, 57.5, [[-110, -77.5], [-70.5, -39.5], [-32.5, -6]]]];
  return { toWorld, sector, hedges };
})();
/* Xiva gilami naqshi: 8×8 metrlik katak */
function carpetTexture() {
  const N = quality.tex < 1 ? 256 : 512, c = canvasOf(N), g = c.getContext('2d'), k = N / 8, r = makeRng(14); g.scale(k, k);
  g.fillStyle = '#c4a294'; g.fillRect(0, 0, 8, 8);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.fillStyle = `rgba(${r() < .5 ? '70,40,30' : '255,240,230'},${.03 + r() * .07})`; g.fillRect(i / 2, j / 2, .5, .5); }
  const romb = (x, y, a, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - a); g.lineTo(x + a, y); g.lineTo(x, y + a); g.lineTo(x - a, y); g.fill(); }, star = (x, y, a, col) => { romb(x, y, a * 1.414, col); g.fillRect(x - a, y - a, 2 * a, 2 * a); };
  for (const [x, y] of [[0, 0], [8, 0], [0, 8], [8, 8], [4, 4]]) { romb(x, y, 3.05, '#e6d6ca'); romb(x, y, 2.78, '#b88d7e'); romb(x, y, 2.25, '#d2b5a7'); star(x, y, 1.02, '#a27363'); star(x, y, .74, '#e2cfc2'); star(x, y, .4, '#b07b69'); }
  for (const [x, y] of [[4, 0], [4, 8], [0, 4], [8, 4]]) { romb(x, y, .82, '#eadcd1'); romb(x, y, .56, '#94604f'); }
  g.fillStyle = 'rgba(80,55,45,.28)'; for (let i = 0; i < 8; i++) { g.fillRect(i, 0, .035, 8); g.fillRect(0, i, 8, .035); }
  const t = pixelTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t;
}

function buildRoadNetwork() {
  const T = { asphalt: groundTexture('asphalt'), soil: groundTexture('soil'), grass: groundTexture('grass'), pave: groundTexture('pave'), rail: groundTexture('rail') };
  const soil = new FlatLayer(3.1), park = new FlatLayer(2.6), lawn = new FlatLayer(2.6), pitch = new FlatLayer(2.6);
  const prom = new FlatLayer(4), walk = new FlatLayer(2.3), path = new FlatLayer(2.3), curb = new FlatLayer(1), road = new FlatLayer(2.2), paint = new FlatLayer(1), rail = new FlatLayer(1), och = [new FlatLayer(2.2), new FlatLayer(2.2)], yoriq = new FlatLayer(1);

  soil.quad([-1300, -1250], [-1300, 1100], [1100, 1100], [1100, -1250]);
  for (const g of MAP.greens) [park, lawn, pitch][g[0]].poly(unpack(g, 1));

  // Chorrahalar: chiziqlar shu nuqtalar yaqinida uziladi
  const near = (list, cell = 12) => {
    const m = new Map();
    for (const [x, z] of unpack(list)) { const k = Math.floor(x / cell) + ',' + Math.floor(z / cell); (m.get(k) ?? m.set(k, []).get(k)).push([x, z]); }
    return (x, z, r) => {
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++)
        for (const p of m.get((Math.floor(x / cell) + i) + ',' + (Math.floor(z / cell) + j)) ?? []) if (Math.hypot(p[0] - x, p[1] - z) < r) return true;
      return false;
    };
  };
  const major = near(MAP.jm), minor = near(MAP.jn);

  for (const r of ROADS) if (r.parts) occupancy.line(r.pts, r.w * M + 2 * (r.type.sw + .6) * M);
  for (const r of LANES) {
    if (r.high) continue;                        // buildOverpass chizadi
    occupancy.young = r.young;
    const { type: t, pts } = r, w = r.w * M;
    if (t.rail) { rail.ribbon(pts, 4.4 * M, 2.4 * M); occupancy.line(pts, 6 * M); continue; }
    if (t.zebra) {
      for (let i = 0; i < pts.length - 1; i++) {
        const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
        for (let s = 0.2; s + 0.2 < L; s += 1.05 * M) {
          const x = a[0] + dx * s, z = a[1] + dz * s, h = 1.7 * M, e = 0.5 * M; if (!onAsphalt(x + dx * e / 2, z + dz * e / 2, 0)) continue;      // chiziq faqat asfaltda
          paint.quad([x - dz * h, z + dx * h], [x + dz * h, z - dx * h], [x + dz * h + dx * e, z - dx * h + dz * e], [x - dz * h + dx * e, z + dx * h + dz * e]);
        }
      }
      path.ribbon(pts, 3.4 * M); occupancy.line(pts, 4 * M); continue;
    }
    if (t.path) { path.ribbon(pts, w); if (pts.length > 1) { path.disc(pts[0], w / 2); path.disc(pts.at(-1), w / 2); } occupancy.line(pts, w + 1.2 * M); continue; }

    if (t.sw) walk.ribbon(pts, w + 2 * t.sw * M);
    if (t.curb) curb.ribbon(pts, w + 2 * t.curb * M);
    const top = r.verge ? och[0] : road; top.ribbon(pts, w);
    for (const p of [pts[0], pts.at(-1)]) { road.disc(p, w / 2); if (t.sw) walk.disc(p, w / 2 + t.sw * M); if (t.curb) curb.disc(p, w / 2 + t.curb * M); }
    if (!r.of) occupancy.line(pts, w + 2 * ((r.verge ? 3.4 : t.sw) + 0.6) * M);

    if (!t.line) continue;
    // Bo'laklar chizig'i: [siljish, uzuq?]
    const q = r.w / 2, lanes = r.oneway ? (r.w > 9 ? [[-r.w / 6, 1], [r.w / 6, 1]] : r.w > 7 ? [[0, 1]] : []) : r.lanes ? [[0, 0], [-r.w / 4, 0], [r.w / 4, 0]] : r.cls === 0 ? [[0, 0], [-r.w / 4, 1], [r.w / 4, 1]] : [[0, 1]];
    const edges = [[-q + 0.45, 0], [q - 0.45, 0]], step = 3 * M;
    let run = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
      for (let s = 0; s < L; s += step, run++) {
        const e = Math.min(step, L - s), x = a[0] + dx * s, z = a[1] + dz * s;
        if (major(x + dx * e / 2, z + dz * e / 2, (q + 6.5) * M)) continue;
        const nearSide = minor(x + dx * e / 2, z + dz * e / 2, (q + 3) * M);
        for (const [list, skip] of [[lanes, false], [edges, nearSide]]) if (!skip) for (const [off, dashed] of list) {
          if (dashed && run % 3) continue;
          const ox = -dz * off * M, oz = dx * off * M, h = 0.075 * M;
          paint.quad([x + ox - dz * h, z + oz + dx * h], [x + ox + dz * h, z + oz - dx * h], [x + ox + dx * e + dz * h, z + oz + dz * e - dx * h], [x + ox + dx * e - dz * h, z + oz + dz * e + dx * h]);
        }
      }
    }
  }
  occupancy.young = 0; layYogdu({ road: och, crack: yoriq, lawn });
  for (const J of SIGNALS) for (const { r, at, mid } of J.zebras) {      // zebra: 3 m kenglikda, ko'cha bo'ylab
    const { x, z, dx, dz } = at(mid), P = (o, f) => [x - dz * o * M + dx * f, z + dx * o * M + dz * f], n = Math.floor((r.w - .7) / 1.05), o0 = -(n * 1.05 - .55) / 2;
    for (let i = 0; i < n; i++) { const a = o0 + i * 1.05, b = a + .5; paint.quad(P(a, .55), P(b, .55), P(b, -.55), P(a, -.55)); }
  }
  for (const J of SIGNALS) for (const { r, s, at } of J.arms) {      // to'xtash chizig'i
    const { x, z, dx, dz } = at(s), P = (o, f) => [x - dz * o * M + dx * f * M, z + dx * o * M + dz * f * M], a = r.oneway ? .55 - r.w / 2 : .1, b = r.w / 2 - .55;
    paint.quad(P(a, 0), P(b, 0), P(b, -.4), P(a, -.4));
  }
  // Manguberdi maydoni: tosh yotqizilgan sahn
  const plaza = new FlatLayer(2.3);
  const Q = CITY_CONFIG.square, gilam = new FlatLayer(1), terra = new FlatLayer(2.3), beds = new FlatLayer(6), gravel = new FlatLayer(1.6);
  {
    const P = SQ.toWorld, W = SQ.sector, rect = (x0, x1, z0, z1) => [P(x0, z0), P(x1, z0), P(x1, z1), P(x0, z1)], disc = r => Array.from({ length: 64 }, (_, i) => P(Math.sin(i / 64 * 6.28319) * r, Math.cos(i / 64 * 6.28319) * r));
    // Qatlamlar ustma-ust tushmaydi: pastdagisida ustkisining o'rni ochiq qoladi, shunda bir joy ikki marta bo'yalmaydi
    const halves = [[9, 161], [199, 351]].map(t => W(18.4, 29.4, ...t, 24)), arcs = []; for (const [r0, r1, g] of [[34, 43.6, 5], [48, 62.6, 3.6]]) for (const [t0, t1] of [[-69, -45 - g], [-45 + g, -g], [g, 45 - g], [45 + g, 87]]) arcs.push(W(r0, r1, t0, t1, 10));      // g'arbda Al-Xorazmiy haykali oldi ochiq
    const [e0, e1, h0, h1] = Q.carpet, edge = [e0 - .9, e1 + .9, h0 - .9, h1 + .9]; walk.poly([P(45.4, -113.6), P(45.4, -1.8), ...W(65.4, 65.4, 92, -92, 40).slice(0, 41), P(-44, -1.4), P(-44, -113.6)], [rect(...edge), disc(30.4), ...arcs]);
    plaza.poly([[76, -151], P(-43.6, -111), P(-43.6, .4), P(-65, .4), [76, -111]]); plaza.poly([P(45, -111), [126, -151], [126, -111], P(65, .4), P(45, .4)]); plaza.poly(W(65, 69, -90, 90, 40));
    // Gilam: 8 metrlik naqsh, atrofida hoshiya
    const [a, b, c, d] = Q.carpet, uv = (x, z) => [(x - a) / 8, (z - c) / 8]; terra.poly(rect(...edge), [rect(a, b, c, d)]);
    gilam.quad(P(a, c), P(b, c), P(b, d), P(a, d), uv(a, c), uv(b, c), uv(b, d), uv(a, d));
    // Haykal atrofi: g'ishtrang sahn, ikki yarim halqa maysa
    terra.poly(disc(30.4), halves); for (const r of [...halves, ...arcs]) beds.poly(r);
    for (const [x0, x1, cells] of SQ.hedges) for (const [z0, z1] of cells) beds.poly(rect(x0 - 1, x1 + 1, z0, z1));
    // Ko'cha o'rtasi, rampa yonlari va pavilyonlar oldi
    const [f0, f1, g0, g1] = Q.fence; for (const [z0, z1] of [[g0, g0 + .8], [g1 - .8, g1]]) gravel.quad([f0, z0], [f1, z0 - .9], [f1, z1 - .9], [f0, z1]); lawn.quad([f0, g0 + .8], [f1, g0 - .1], [f1, g1 - 1.7], [f0, g1 - .8]);
    lawn.poly([[80, -98], [122.4, -98], [123, -80.6], [114.5, -76.6], [109.6, -61.2], [107.4, -55], [107, -28.8], [104.5, -20], [100, -8], [94.5, -8], [93.6, -63], [92.6, -80.6], [80.4, -80.6]]);
    lawn.poly([[89.2, -215.9], [89.3, -187.8], [87.3, -180], [84.3, -173.8], [80, -170], [114.5, -170], [110.8, -175.4], [108.3, -180.8], [106.3, -187.8], [105.1, -195.5], [102.6, -218.8]]);
    lawn.poly([[56.7, -141.4], [74.2, -141.8], [75.6, -111], [76.4, -107.4], [78, -103], [80, -98.6], [79.9, -85.6], [51.6, -85.6], [51.4, -91.4], [56.9, -101.9], [57, -109]]); lawn.poly([[47, -137.4], [54.5, -137.6], [55, -102.5], [50.6, -95.4], [47, -95.4]]); for (const z of Q.kiosks.z) walk.poly(rect(Q.kiosks.x - 9, Q.kiosks.x + 13, z - 8.4, z + 8.4));
    walk.poly(round(Q.dome.x, Q.dome.z, (Q.dome.r + 5) * M, 48)); plaza.disc([Q.dome.x, Q.dome.z], 16.5, 48);
  }
  plaza.disc([57, 24], 11.5, 40);                 // Avesto sahni va ko'chadan ko'rinadigan yo'lak
  plaza.quad([57, 21.6], [57, 26.4], [97, 26.4], [97, 21.6]);
  occupancy.line([[57, 24], [57, 24.1]], 31); occupancy.line([[57, 24], [101, 22]], 17);
  occupancy.line([[90, 6], [57, 24]], 9); occupancy.line([[90, 5.5], [70, 5.5]], 5);
  occupancy.line([[92, -128], [125, -127]], 24); occupancy.line([[80, -66], [98, -66]], 22);
  plaza.quad([57, 397], [57, 428], [182, 431], [182, 403]);
  // Vokzal oldi: ikki xizmat yo'li orasi yaxlit g'isht, maysazorlar o'rni ochiq qoladi
  const gisht = new FlatLayer(.72), tosh = new FlatLayer(.72); gisht.poly(XOR.sahn.map(p => XOR.world(...p))); { const R = g => g.map(p => VOKZAL.world(...p)); gisht.poly(R([[-73.8, 11], [63.6, 11], [62.7, 77.2], [-72, 76]]), VOKZAL.lawns.map(R)); for (const g of VOKZAL.extra) lawn.poly(R(g)); }
  occupancy.fill([[84, -152], [118, -152], [120, -108], [101, -88], [82, -108]]);
  occupancy.fill([[90, 402], [150, 402], [152, 432], [88, 430]]);

  // Panjara bilan o'ralgan hududlarning yeri: sahn, maysa va yo'laklar shuning ustiga tushadi
  const yard = new FlatLayer(2.6); for (const F of CITY_CONFIG.fences) yard.poly(fenceRing(F));
  // Amir Temur bog'i oldidagi favvora maydoni va Xalq Banki yonidagi maysa (Yandex xaritasidagi shaklda)
  plaza.poly(temurPlaza);
  park.poly([[-253.6, -411], [-249.4, -409.6], [-244.6, -404.3], [-239.5, -399.9], [-233.6, -394.6], [-229, -385], [-231.5, -380], [-252, -384.5], [-253.6, -388]]);
  lawn.poly([[-218.2, -421.8], [-219.6, -415.9], [-222.8, -410.5], [-225.7, -402.4], [-227.6, -396.9], [-226, -394], [-223.5, -402], [-218.4, -411], [-213.6, -420], [-214.4, -424.8], [-227.6, -432.8], [-248.6, -441.6], [-246.6, -435.7], [-242.1, -434.6]]);
  walk.poly([[-222.2, -417], [-215.2, -418.2], [-216.6, -414.6], [-221.2, -413.3]]);
  walk.poly(round(57.2, 23.9, 6.1, 36)); walk.poly(front('avesto', [[-17, 36], [17, 36], [17, 46.5], [-17, 46.5]]));
  plaza.poly(front('tomaris', [[-36, -36], [41.5, -36], [41.5, 71], [-36, 71]])); park.poly(front('tomaris', [[41.5, -36], [57, -36], [57, 62], [41.5, 62]])); for (const q of [-1, 1]) lawn.poly(front('tomaris', [[q * 9, 42.6], [q * 30, 42.6], [q * 30, 56.4], [q * 9, 56.4]]));
  // RANCH universiteti hovlisi, maysalari va ko'cha bo'yidagi avtoturargoh
  { const R = (x0, x1, z0, z1) => front('ranch', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
    plaza.poly(R(-60, 59.5, -36, 47.5)); plaza.poly(R(-60, 27.5, 47.5, 52.6)); plaza.poly(R(27.5, 60, 41.5, 42)); road.poly(R(27.9, 60, 42, 50)); road.poly(R(51, 59, 50, 55)); walk.poly(R(-60, 60, 52.4, 54));
    for (let i = 0; i < 10; i++) paint.poly(R(28.5 + i * 3, 28.62 + i * 3, 42.3, 47.2)); for (const q of [[-58, -14], [14, 27.4], [28, 50.6]]) lawn.poly(R(...q, 50.3, 52.3)); for (const q of [-1, 1]) lawn.poly(R(q * 10.5 - 2.4, q * 10.5 + 2.4, 50.4, 52));
    for (const q of [[-54, -38, 32.6, 44], [36, 57.5, 32.4, 40], [54, 57.5, -30, 31], [-34.5, -28.4, 26.6, 31.4], [28.4, 31.8, 26.6, 31.8], [-26, -10, 43.8, 46.6], [10, 26, 43.8, 46.6]]) lawn.poly(R(...q)); }
  // Ma'mun universiteti oldi: eshik oldidagi yo'lak va maysalar
  { const R = (x0, x1, z0, z1) => front('mamun', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]); plaza.poly(R(-3, 7.6, 7, 13.4)); plaza.poly(R(16, 18, -8, 13.4)); lawn.poly(R(-16.4, -3, 7, 12.8)); lawn.poly(R(7.6, 16, 7, 13)); lawn.poly(R(18, 41.6, -8, 14)); lawn.poly(R(-16.4, 41, 15.4, 24)); }
  // Yangi mahalladagi ko'p qavatli uylar oldida gulzor: yo'l kesib o'tgan joyi ochiq qoladi
  for (let i = OLD.rects, r = MAP.rects; i < r.length; i += 7) {
    if (r[i + 6] !== 1) continue; const x = r[i] / 10, z = r[i + 1] / 10, w = r[i + 2] / 20 - 1.5 * M, d = r[i + 3] / 20, c = Math.cos(r[i + 4] * DEG), s = Math.sin(r[i + 4] * DEG), P = (a, b) => [x + a * c + b * s, z + b * c - a * s]; if (!within(x, z, -30)) continue;
    for (const q of [-1, 1]) { const b0 = q * (d + 1.4 * M), b1 = q * (d + 6 * M); let from = null; for (let a = -w; ; a += 3 * M) { const e = Math.min(a, w), ok = a < w + 3 * M && [b0, (b0 + b1) / 2, b1].every(b => !onAsphalt(...P(e, b), 1.6 * M)); if (ok) from ??= e; else { if (from !== null && e - from > 6 * M) lawn.poly([P(from, b0), P(e - 3 * M, b0), P(e - 3 * M, b1), P(from, b1)]); from = null; } if (a >= w + 3 * M) break; } }
  }
  // Stadionlar: yugurish yo'lagi va futbol maydoni chiziqlari (metrda, 92×60)
  for (const [out, inn, X, Z, rot] of MAP.yangi.tracks) {
    terra.poly(unpack(out, 0), [unpack(inn, 0)]); const c = Math.cos(rot * DEG), s = Math.sin(rot * DEG), P = (a, d) => [X / 10 + (a * c + d * s) * M, Z / 10 + (d * c - a * s) * M], bar = (x0, x1, z0, z1) => paint.quad(P(x0, z0), P(x1, z0), P(x1, z1), P(x0, z1)), w = .16;
    for (const q of [-1, 1]) { bar(-46, 46, q * 30 - w / 2, q * 30 + w / 2); bar(q * 46 - w / 2, q * 46 + w / 2, -30, 30); for (const [d, h] of [[16.5, 20.2], [5.5, 9.2]]) { bar(q * (46 - d) - w / 2, q * (46 - d) + w / 2, -h, h); for (const e of [-1, 1]) bar(Math.min(q * 46, q * (46 - d)), Math.max(q * 46, q * (46 - d)), e * h - w / 2, e * h + w / 2); } }
    bar(-w / 2, w / 2, -30, 30); for (let i = 0; i < 32; i++) { const a = i / 32 * 6.28319, b = (i + 1) / 32 * 6.28319, r = 9.15; paint.quad(P(r * Math.cos(a), r * Math.sin(a)), P(r * Math.cos(b), r * Math.sin(b)), P((r - w) * Math.cos(b), (r - w) * Math.sin(b)), P((r - w) * Math.cos(a), (r - w) * Math.sin(a))); }
  }
  // Tibbiyot instituti hovlisi: sahn, old maysalar (suratdagi qiya burchaklari bilan), yon va orqa ko'kalamzor
  { const T = r => front('tibbiyot', r), beds = [[[-23.7, 1.7], [-7, 2.1], [-6.8, 6.3], [-8.5, 10.2], [-23.7, 10.2]], [[11.8, 2.3], [32.2, 2.6], [32.2, 10.2], [11.3, 10.2], [9.6, 5.1]], [[37.8, 2.6], [47.2, 1.2], [47.2, -12.8], [83, -12.8], [83, 10.2], [37.8, 10.2]], [[-84, 10.2], [-84, -76], [-68, -76], [-68, 2], [-61.6, 2], [-61.6, 10.2]], [[24, -53.4], [55.4, -53.4], [55.4, -42], [82.6, -42], [82.6, -65], [24, -65]], [[-68, -78], [-51, -78], [-51, -56], [-63, -56], [-63, -37], [-68, -37]]].map(T);
    plaza.poly(T([[-84.6, 11], [-84.6, -78.4], [83.2, -78.4], [83.2, 11]]), beds); for (const b of beds) lawn.poly(b); lawn.poly(T([[-84, 13.6], [84, 13.6], [84, 16.6], [-84, 16.6]])); }
  // UrDU: bosh bino oldidagi sahn va maysalar, darvoza maydonchasi
  { const U = r => front('urdu', r), R = (a, b, c, d) => U([[a, c], [b, c], [b, d], [a, d]]), beds = [R(-91.5, -52.5, 1.2, 5.6), R(-47.5, -9.6, 1.2, 5.6), R(41.8, 59, 1.2, 5.2), R(.5, 29.4, 21.6, 35), R(34, 60, 21.6, 33.6)];
    plaza.poly(U([[-112, 0], [62, 0], [62, 35.4], [-3, 35.4], [-3, 18.6], [-112, 18.6]]), beds); for (const b of beds) lawn.poly(b); plaza.poly(U([[-346, -72], [-112, -72], [-112, 45], [-346, 45]])); tosh.poly(front('urdudarvoza', [[-14, -13], [14, -13], [14, 6.4], [-14, 6.4]])); }
  // Darital: old yo'lak, avtoturargoh va joy chiziqlari, EVOS terrasi
  plaza.poly(front('teatr', [[7, 0], [37.4, 0], [37.4, 27.6], [7, 27.6]])); lawn.poly(front('teatr', [[-37, 6.4], [7, 6.4], [7, 27.4], [-37, 27.4]]));
  { const D = (a, b, c, d) => front('darital', [[a, c], [b, c], [b, d], [a, d]].map(([x, z]) => [x - 37.5, z])); tosh.poly(D(5, 42, 0, 38)); tosh.poly(D(42, 109, 0, 20)); tosh.poly(D(108, 127, 14, 40)); tosh.poly(D(-33, 5, 18.8, 38)); road.poly(D(42, 107, 20, 36)); walk.poly(D(42, 107, 36, 38)); plaza.poly(D(-33, 127, 36, 44.6)); lawn.poly(D(-30, 125, 45.2, 50.4));
    for (let i = 0; i < 21; i++) for (const [z0, z1] of [[21.7, 26.7], [30.5, 35.6]]) paint.poly(D(44 + i * 3 - .06, 44 + i * 3 + .06, z0, z1)); }
  // UrDU yangi binosi: kirish sahni, gulzorlar, bog' va hovli tomoni
  { const N = (a, b, c, d) => front('urduyangi', [[a, c], [b, c], [b, d], [a, d]]), beds = [N(-29.4, -8.6, -1.7, 7.2), N(8.6, 29.4, -1.7, 7.2)]; plaza.poly(N(-30.4, 30.4, -2.2, 9), beds); for (const b of beds) lawn.poly(b); plaza.poly(N(-30.4, 30.4, -33, -16.4)); plaza.poly(N(-3, 3, 9, 38)); for (const q of [[-28.6, -3.2], [3.2, 28.6]]) lawn.poly(N(...q, 11.6, 37)); }
  // Osiyo xalqaro universiteti: old sahn va maysalar, orqa hovli; gaz shoxobchasi maydoni
  { const N = (a, b, c, d) => front('osiyo', [[a, c], [b, c], [b, d], [a, d]]), beds = [N(12.5, 29.6, 6.2, 9.4), N(-29.6, -17, 6.2, 9.4)]; plaza.poly(N(-30.6, 30.6, -.4, 10.4), beds); for (const b of beds) lawn.poly(b); tosh.poly(N(-30.6, 30.6, -25, -15)); road.poly([[-348.6, 552.6], [-335.4, 551.2], [-334.2, 560.2], [-347.6, 562.4]]); }
  // Al-Xorazmiy shohko'chasidagi g'isht rang uylar oldi
  sahnYogdu({ plaza, tosh, paint }); for (const g of PROSPEKT.yolka) plaza.poly(g); for (const g of PROSPEKT.maysa) lawn.poly(g);
  // IT Park oldi; Manguberdi bog'i: favvora maydoni, xiyobon, haykal atrofi
  plaza.poly(front('itpark', [[-28.7, -1], [28.5, -1], [47, -25], [59, -20], [4.3, 45.9], [-61, -19.5], [-49.3, -22]]));
  for (const q of [[[-31.5, 1.2], [-51, -18.6], [-59.5, -20], [-22, 17.6], [-16.8, 22.6], [-15.2, 20.4], [-22, 12]], [[31, 2], [48.6, -21.2], [57.6, -18], [27, 18.6], [20.6, 25], [19.6, 22.6], [20.4, 14.4], [24, 9]]]) lawn.poly(front('itpark', q));
  walk.poly(round(130.3, 128.4, 8.5, 40)); walk.poly(round(200.1, 127.1, 8.5, 40)); walk.poly(front('mbog', [[-13, 20], [13, 20], [13, 47.5], [-13, 47.5]])); walk.poly(front('mbog', [[-5, -22], [4.4, -22], [.6, -171], [-9, -171]]));
  plaza.poly(front('xalqbank', [[-27, 14], [27, 14], [27, 31], [-27, 31]])); lawn.poly(front('xalqbank', [[-27, 31], [27, 31], [27, 43], [-27, 50]]));
  plaza.poly(front('hamkor', [[-17, 10], [27, 10], [27, 27], [-17, 27]])); lawn.poly(front('hamkor', [[-17, 27], [27, 27], [27, 32], [-6, 43], [-17, 36]])); walk.poly(front('hamkor', [[7, 12], [14.4, 12], [14.4, 36], [7, 39]]));
  for (const bed of [
    [[-242.1, -432.6], [-239.9, -422.1], [-240.8, -421.3], [-246.6, -421.2], [-246, -423.9], [-243.9, -428.6]], [[-240.6, -433.4], [-232.4, -428.7], [-232.5, -427.1], [-238.9, -426]], [[-230, -428.1], [-227.4, -425.7], [-226.9, -424], [-229.4, -424]],
    [[-238, -423.8], [-236.8, -425.1], [-232.2, -425.7], [-231.4, -423.4], [-233.2, -423.2], [-235.6, -423.3], [-237.6, -422.2]], [[-228.4, -421.7], [-227.2, -421.6], [-225.7, -419.3], [-225.2, -416.9], [-226.2, -415.4], [-227.4, -415.4], [-227.6, -418]],
    [[-235, -411.3], [-232.5, -411], [-228.9, -412.6], [-228.5, -411], [-230.4, -410.6], [-232.4, -409.9], [-234.6, -409.6]], [[-245, -410.4], [-237.4, -411.8], [-235.2, -401.6], [-238.3, -403.2], [-243, -406.6]],
    [[-235.2, -406.9], [-228.4, -408.4], [-227.2, -401.6], [-228.1, -398.4], [-233.8, -400.4]], [[-227.1, -413.4], [-224.2, -414], [-223.8, -409.8], [-225.4, -406.8], [-226, -407.2]],
    [[-209.7, -398.6], [-195.4, -389.6], [-203.5, -386.7], [-204.3, -383], [-204, -382.3], [-210.6, -376.3], [-215, -376.3], [-216, -381.4], [-214.4, -389.4], [-211.8, -396]],
  ]) lawn.poly(bed);

  // Kanal sohili: panjara yonida asfalt yo'lak, narida hoshiya va maysa
  for (const C of CANAL) if (C.central) C.top.forEach((a, i) => {
    const j = (i + 1) % C.top.length; if (C.end[i]) return;
    prom.quad(a, C.top[j], C.walk[j], C.walk[i]); walk.quad(C.walk[i], C.walk[j], C.edge[j], C.edge[i]); lawn.quad(C.edge[i], C.edge[j], C.lawn[j], C.lawn[i]);
  });

  soil.addTo(-20, '#cbb994', T.soil);
  yard.addTo(-19.5, '#86a350', T.grass);
  plaza.addTo(-19, '#d9d0bf', T.pave);
  park.addTo(-18, '#86a350', T.grass);
  lawn.addTo(-17, '#7fa04c', T.grass);
  pitch.addTo(-16, '#6b9a50', T.grass);
  rail.addTo(-15, '#ffffff', T.rail);
  walk.addTo(-14, '#c3bfb4', T.pave);
  path.addTo(-13, '#d8cdb8', T.pave);
  buildYolaklar();
  { const g = groundTexture('gisht'); gisht.addTo(-12.95, '#bdb4a9', g); tosh.addTo(-12.94, '#84868d', g); }
  terra.addTo(-12.9, '#a2705f', T.pave);
  gilam.addTo(-12.8, '#ffffff', carpetTexture());
  beds.addTo(-12.7, '#7fa04c', T.grass);
  gravel.addTo(-12.6, '#e6e4dd', T.soil);
  prom.addTo(-12.5, '#9b9990', T.asphalt);
  curb.addTo(-12, '#e9e6dc', null, 330);
  road.addTo(-11, '#5d6064', T.asphalt);
  yoriq.addTo(-10.6, '#3a3a3a', null, 260); och[1].addTo(-10.8, '#a0a3a6', T.asphalt); och[0].addTo(-10.9, '#8e9194', T.asphalt);
  paint.addTo(-10, '#f3f1e8', null, 330);
  for (const [l, k] of [[yard, 2], [plaza, 3], [park, 2], [lawn, 1], [pitch, 3], [rail, 3], [walk, 3], [path, 3], [gisht, 3], [tosh, 3], [terra, 3], [gilam, 3], [beds, 1], [gravel, 3], [prom, 3], [curb, 3], [road, 3], [och[0], 3]]) meadow.paint(l, k);
  return T;
}

/* Teshiklar: stencil=1 bo'lgan joyda yer chuqurlik yozmaydi, pastdagi suv/tunnel ko'rinadi */
function buildGroundMask(holes) {
  const flat = new FlatLayer(1);
  for (const h of holes) flat.poly(h[0], h.slice(1)); meadow.paint(flat, 3);
  const hole = new THREE.Mesh(flat.geometry(), new THREE.MeshBasicMaterial({
    colorWrite: false, depthWrite: false, depthTest: false, stencilWrite: true, stencilRef: 1,
    stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }));
  hole.renderOrder = -6; hole.frustumCulled = false;
  const plane = new FlatLayer(1), D = 40;       // mayda kataklar: ulkan uchburchak kamera yonida chuqurlik aniqligini buzadi
  for (let x = -1120; x < 1120; x += D) for (let z = -1120; z < 1120; z += D) plane.quad([x, z], [x, z + D], [x + D, z + D], [x + D, z]);
  const ground = new THREE.Mesh(plane.geometry(), new THREE.MeshBasicMaterial({
    colorWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc }));
  ground.renderOrder = -5; ground.frustumCulled = false;
  scene.add(hole, ground);
}

const signedArea = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

/* Piyodalar ko'prigi: x — ko'ndalang, z — bo'ylama (metrda, markazdan). Balandlik: pastki sahn, zina, baland o'rta oraliq */
const BR = { top: 3.35, arch: .25, low: .45, mid: 8, foot: 15.6, ramp: 3.5, half: 2.95 };
const BRIDGES = CITY_CONFIG.footbridges.map(({ a, b }) => {
  const rot = Math.atan2(b[0] - a[0], b[1] - a[1]), B = { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, rot, c: Math.cos(rot), s: Math.sin(rot), e: 0, bank: {} };
  B.local = (x, z) => [((x - B.x) * B.c - (z - B.z) * B.s) / M, ((x - B.x) * B.s + (z - B.z) * B.c) / M];
  B.deck = z => { const l = Math.abs(z); return l < BR.mid ? BR.top + BR.arch * (1 - (l / BR.mid) ** 2) : l < BR.foot ? BR.low + (BR.top - BR.low) * (BR.foot - l) / (BR.foot - BR.mid) : BR.low * clamp((B.e - l) / BR.ramp, 0, 1); };
  return B;
});
/* Shovot kanali. Ko'prik ostida suv uzluksiz, qirg'oqning yuqori cheti esa qiya beton nishab uchun tashqariga surilgan.
   top — panjara chizig'i, toe — tubi, walk/edge/lawn — sohil yo'lagi, hoshiya va maysaning narigi cheti; end[i] — yo'l ko'prigiga tutash ko'ndalang devor */
const CANAL = (() => {
  const isEnd = (a, b) => Math.abs(b[1] - a[1]) > 2 * Math.abs(b[0] - a[0]) && Math.hypot(b[0] - a[0], b[1] - a[1]) > 15;
  let rings = [];
  MAP.water = MAP.water.filter(w => { const r = unpack(w[1]); if (w[0] || r.reduce((s, p) => s + p[1], 0) < 0) return true; rings.push(signedArea(r) < 0 ? r.reverse() : r); return false; });
  for (const B of BRIDGES) {
    const cut = []; rings.forEach((r, k) => r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if (isEnd(a, b) && Math.hypot((a[0] + b[0]) / 2 - B.x, (a[1] + b[1]) / 2 - B.z) < 3) cut.push([k, i]); }));
    if (cut.length !== 2) continue;
    const joined = cut.flatMap(([k, i]) => [...rings[k].slice(i + 1), ...rings[k].slice(0, i + 1)]); rings = rings.filter((_, k) => !cut.some(c => c[0] === k)); rings.push(joined);
  }
  const shift = (r, d) => r.map((p, i) => {
    const n = r.length, side = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z); return [z / l, -x / l, isEnd(a, b) ? 0 : d]; }, u = side(r[(i + n - 1) % n], p), v = side(p, r[(i + 1) % n]), k = u[0] * v[1] - u[1] * v[0];
    return Math.abs(k) < .08 ? [p[0] + (u[0] + v[0]) / 2 * d, p[1] + (u[1] + v[1]) / 2 * d] : [p[0] + (u[2] * v[1] - v[2] * u[1]) / k, p[1] + (u[0] * v[2] - v[0] * u[2]) / k];
  });
  const list = rings.map(ring => {
    const xs = ring.map(p => p[0]), central = Math.min(...xs) > -395 && Math.max(...xs) < 465, out = central ? .8 : .2, C = { ring, central, end: ring.map((a, i) => isEnd(a, ring[(i + 1) % ring.length])), top: shift(ring, out), toe: shift(ring, -.6) };
    if (central) { C.walk = shift(ring, out + 3.15); C.edge = shift(ring, out + 3.25); C.lawn = shift(ring, out + 4.4); C.post = shift(ring, out + 3.55); C.bush = shift(ring, out + 3.9); }
    const w = [0, ring.flatMap(p => p.map(v => Math.round(v * 10)))]; w.canal = C; MAP.water.push(w); return C;
  });
  // Ko'prikning har chetida qirg'oq chizig'i qayerda: o'rtasi ikki qirg'oqning o'rtasiga suriladi
  for (const B of BRIDGES) {
    const at = x => { const z = []; for (const C of list) C.top.forEach((a, i) => { const p = B.local(...a), q = B.local(...C.top[(i + 1) % C.top.length]), t = (x - p[0]) / (q[0] - p[0]), v = p[1] + (q[1] - p[1]) * t; if (t >= 0 && t < 1 && Math.abs(v) < 60) z.push(v); }); return z.sort((a, b) => a - b); };
    const [n, s] = at(0), k = (n + s) / 2; B.x += B.s * k * M; B.z += B.c * k * M; B.e = (s - n) / 2;
    for (const q of [-1, 1]) B.bank[q] = at(q * BR.half);
  }
  return list;
})();

/* Qirg'iz yop: ikki yo'l orasidagi ariq. Xaritadagi bo'laklari bitta o'qqa yig'iladi, ikki cheti esa suratdagidek yo'l bordyuriga
   suriladi: panjara shu yerda turadi, ichki tomonda trotuar yo'q. Har bo'lak qatorlardan iborat: p — o'qdagi nuqta, n — janubga normal,
   h — suv yarim eni, t — o'qdan shimoliy va janubiy panjaragacha (birlikda) */
const YOP = (() => {
  const [F0, F1] = CITY_CONFIG.square.fence, rects = [], GAP = .5 * M, CAP = 12.2 * M, SIDE = 1.9 * M, parts = [];
  for (const w of MAP.water) {
    if (w[0] !== 1) continue; const r = unpack(w[1]), xs = r.map(p => p[0]), zs = r.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    if (z0 < -180 || z1 > -60 || x1 - x0 < 2 || x1 - x0 < z1 - z0 || (x0 + x1) / 2 > F0 && (x0 + x1) / 2 < F1) continue; w.yop = true;      // Manguberdi maydoni oldi o'z holicha: buildSquare'da
    rects.push({ r, x0, x1 });
  }
  rects.sort((a, b) => a.x0 - b.x0);
  const cut = [];                                // o'q bo'ylab o'lchovlar: [x, z, yarim en]
  for (const { r, x0, x1 } of rects) for (let k = 0, n = Math.max(1, Math.floor(x1 - x0 - 1)); k <= n; k++) {
    const x = x1 - x0 < 1.6 ? (x0 + x1) / 2 : lerp(x0 + .5, x1 - .5, k / n), z = []; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if (a[0] > x !== b[0] > x) z.push(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); });
    if (z.length > 1) cut.push([x, (Math.min(...z) + Math.max(...z)) / 2, (Math.max(...z) - Math.min(...z)) / 2]);
  }
  cut.sort((a, b) => a[0] - b[0]);
  const at = (x, k) => { let i = 1; while (i < cut.length - 1 && cut[i][0] < x) i++; const a = cut[i - 1], b = cut[i]; return lerp(a[k], b[k], clamp((x - a[0]) / (b[0] - a[0] || 1), -2, 3)); };
  const reach = (x, z, nx, nz, d) => { for (; d < CAP; d += .12) if (onAsphalt(x + nx * d, z + nz * d, GAP)) { let a = d - .12, b = d; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (onAsphalt(x + nx * m, z + nz * m, GAP)) b = m; else a = m; } return a; } return CAP; };
  const paths = ROADS.filter(r => r.cls > 5 && r.cls < 10 && !r.deep).flatMap(r => r.pts.slice(1).map((b, i) => [r.pts[i], b])).filter(([a, b]) => Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]) && Math.min(a[1], b[1]) < -55 && Math.max(a[1], b[1]) > -185);
  const crossed = (x, z) => paths.some(([a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < 2.3 * M; });      // yopdan o'tuvchi piyoda yo'lagi
  const row = x => {
    const z = at(x, 1), k = (at(x + 1, 1) - at(x - 1, 1)) / 2, l = Math.hypot(k, 1), n = [-k / l, 1 / l]; if (onAsphalt(x, z, SIDE)) return null;
    const t = [reach(x, z, -n[0], -n[1], .1), reach(x, z, ...n, .1)], h = Math.min(Math.max(at(x, 2), .22), t[0] - .7 * M, t[1] - .7 * M); if (h < .2) return null;
    for (const [q, d1] of [[-1, t[0]], [1, t[1]]]) for (let d = .3; d < d1 - 1.7 * M; d += .3) if (onAsphalt(x + n[0] * q * d, z + n[1] * q * d, SIDE)) return null;      // kesib o'tuvchi ko'cha va uning trotuari
    for (let d = -t[0]; d <= t[1]; d += .4) if (crossed(x + n[0] * d, z + n[1] * d)) return null;
    return { p: [x, z], n, t, h };
  };
  const edge = (r, q) => [r.p[0] + r.n[0] * r.t[q > 0 ? 1 : 0] * q, r.p[1] + r.n[1] * r.t[q > 0 ? 1 : 0] * q];
  const keep = (P, a, b, set) => { let far = .012, m = -1; const [p, q] = [P[a], P[b]], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz) || 1; for (let i = a + 1; i < b; i++) { const d = Math.abs((P[i][0] - p[0]) * dz - (P[i][1] - p[1]) * dx) / L; if (d > far) { far = d; m = i; } } if (m > 0) { set.add(m); keep(P, a, m, set); keep(P, m, b, set); } return set; };
  const close = list => {                         // to'g'ri joylarda ortiqcha qatorlar tashlanadi
    if (list.length < 7) return; const e = list.length - 1, S = [-1, 1].map(q => keep(list.map(r => edge(r, q)), 0, e, new Set([0, e]))), all = new Set([...S[0], ...S[1]]); for (let i = 6; i < e - 2; i += 6) all.add(i);
    const pick = s => [...s].sort((a, b) => a - b).map(i => list[i]), rows = pick(all), side = [pick(S[0]).map(r => edge(r, -1)), pick(S[1]).map(r => edge(r, 1))];
    parts.push({ rows, side, ring: [...rows.map(r => edge(r, -1)), ...rows.map(r => edge(r, 1)).reverse()], x0: Math.min(side[0][0][0], side[1][0][0]), x1: Math.max(side[0].at(-1)[0], side[1].at(-1)[0]) });
  };
  for (let i = 0; i < rects.length;) {
    const x0 = rects[i].x0; let x1 = rects[i].x1; while (++i < rects.length && rects[i].x0 - x1 < .6) x1 = Math.max(x1, rects[i].x1);
    let run = []; const n = Math.ceil((x1 - x0) / .5); for (let k = 0; k <= n; k++) { const r = row(lerp(x0, x1, k / n)); if (r) run.push(r); else { close(run); run = []; } } close(run);
  }
  const inRing = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  const inside = (x, z) => z > -185 && z < -55 && parts.some(p => x > p.x0 && x < p.x1 && inRing(p.ring, x, z));
  for (const w of MAP.water) if (w[0] === 1 && !w.yop) { const r = unpack(w[1]); w.yop = inside(r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length); }      // qirg'oqqa tushib qolgan kichik ariqcha
  return { parts, inside, near: (x, z, r) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([a, b]) => inside(x + a, z + b)) };
})();

/* Shovot kanali, Yoshlar ko'li, ariqlar, favvora hovuzlari */
/* Suvdagi aks: qaytgan nur ko'prikning yon tomoni bilan qayerda kesishishi shaderda hisoblanadi, sahna ikkinchi marta chizilmaydi */
const MIRROR = `
  uniform vec4 uB[2]; uniform vec2 uE;
  vec4 bridgeMirror(vec3 P, vec3 R){
    bool k = P.x > 72.; vec4 b = k ? uB[1] : uB[0]; float e = k ? uE.y : uE.x;
    vec2 d = (P.xz - b.xy) / ${M}, l = vec2(d.x * b.w - d.y * b.z, d.x * b.z + d.y * b.w), r = vec2(R.x * b.w - R.z * b.z, R.x * b.z + R.z * b.w);
    float q = l.x < 0. ? -1. : 1., g = -r.x * q, x = abs(l.x);
    if (x < 3.2) return vec4(.10, .11, .11, .75);
    if (x > 170. || g < 1e-3) return vec4(0.);
    float t = (x - 3.2) / g, y = -1.25 + R.y * t, a = abs(l.y + r.y * t);
    if (a > e || y > 5.2) return vec4(0.);
    float h = a < 8. ? ${BR.top} + ${BR.arch} * (1. - a * a / 64.) : a < 15.6 ? .45 + 2.9 * (15.6 - a) / 7.6 : .45 * clamp((e - a) / 3.5, 0., 1.);
    float f = .05 + t * .003; vec3 lit = q < 0. ? vec3(.80, .77, .69) : vec3(.36, .39, .43), iron = vec3(.02, .022, .025);
    if (y > h - .4) { float m = smoothstep(h + .14 - f, h + .14 + f, y); return vec4(mix(lit, iron, m), mix(1., (y > h + 1.1 || y < h + .3 ? .8 : .4) * (1. - smoothstep(h + 1.25 - f, h + 1.25 + f, y)), m)); }
    float u = smoothstep(h - .95 - f, h - .95 + f, y); if (u > .5) return vec4(lit, u);
    float c = a < 12. ? step(abs(a - 7.4), .45) : step(abs(mod(a - 12., 8.4) - 4.2), .3);
    if (c > .5) return vec4(q < 0. ? vec3(.38, .38, .36) : vec3(.20, .21, .22), 1.);
    return -1.25 + R.y * (t + 6.4 / g) > h - .95 ? vec4(.13, .14, .14, .85) : vec4(0.);
  }`;
const fountains = [[123, 413, 0], [130.3, 128.4, 3.6, undefined, 1.5], [-273, 72, 3], [101, -140, 0], [-233.6, -416.9, 3.1, makeRng(8)]];
function buildWater() {
  const holes = [], surf = [new FlatLayer(7), new FlatLayer(7), new FlatLayer(7), new FlatLayer(7)], wallPos = [], bank = [], bankUv = [];
  for (const w of MAP.water) {
    if (w.canal) {                               // qiya beton qirg'oq
      const { top, toe, central } = w.canal; holes.push([top]); surf[2].poly(top); occupancy.fill(top, central ? 3.4 : 1.2);
      for (let i = 0, run = 0; i < top.length; i++) {
        const j = (i + 1) % top.length, a = top[i], b = top[j], c = toe[j], d = toe[i], y = -1.9 * M, L = Math.hypot(b[0] - a[0], b[1] - a[1]) / M / 5, P = [[a, 0, 0, 1], [b, 0, L, 1], [c, y, L, 0], [d, y, 0, 0]];
        for (const k of [0, 1, 2, 0, 2, 3]) { bank.push(P[k][0][0], P[k][1], P[k][0][1]); bankUv.push(run + P[k][2], P[k][3]); } run += L;
      }
      continue;
    }
    const kind = w[0], rings = w.slice(1).map(r => unpack(r)).map(r => r.filter((p, i) => { const q = r[(i + 1) % r.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.02; }));
    if (kind === 2) { const c = rings[0].reduce((s, p) => [s[0] + p[0] / rings[0].length, s[1] + p[1] / rings[0].length], [0, 0]); fountains.push([c[0], c[1], Math.max(...rings[0].map(p => Math.hypot(p[0] - c[0], p[1] - c[1]))) * .9]); continue; }
    if (w.yop) { occupancy.fill(rings[0], 1.2); continue; }      // qirg'og'i buildYop'da
    holes.push(rings);
    surf[kind].poly(rings[0], rings.slice(1));
    occupancy.fill(rings[0], 1.2);
    const depth = (kind ? 1.3 : 1.9) * M;
    rings.forEach((ring, ri) => { const cw = (signedArea(ring) > 0) !== ri > 0 ? 1 : -1; for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      wallPos.push(a[0], 0, a[1], b[0], 0, b[1], b[0], -depth, b[1], a[0], 0, a[1], b[0], -depth, b[1], a[0], -depth, a[1]);
      if (Math.min(Math.max(Math.abs(a[0]), Math.abs(a[1])), Math.max(Math.abs(b[0]), Math.abs(b[1]))) > 640) continue;
      const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, rot = -Math.atan2(b[1] - a[1], b[0] - a[0]);
      const T = kind ? .5 : 1.2, ix = -(b[1] - a[1]) / L * cw, iz = (b[0] - a[0]) / L * cw;   // suv tomonga normal
      addCollider(mx + ix * (T / 2 - .06), mz + iz * (T / 2 - .06), L + .06, T, rot, -.5, 2.8 * M, 'thin');          // ko'rinishidan baland: suvga sakrab bo'lmaydi
      if (kind) putInstance('box', mat4(mx, 0, mz, L + .08, .45 * M, .28 * M, 0, rot), '#d9d5ca');
      else {                                     // panjara: past devorcha + ikki quvur + ustunchalar
        putInstance('box', mat4(mx, 0, mz, L + .1, .28 * M, .4 * M, 0, rot), '#d6d1c4');
        for (const y of [.62, .98]) putInstance('box', mat4(mx, y * M, mz, L + .03, .07 * M, .07 * M, 0, rot), '#eef2f0');
        const n = Math.max(1, Math.round(L / (2.6 * M)));
        for (let k = 0; k < n; k++) { const t = k / n; putInstance('box', mat4(lerp(a[0], b[0], t), 0, lerp(a[1], b[1], t), .16 * M, 1.06 * M, .16 * M, 0, rot), '#0f8f98'); }
      }
    } });
  }
  for (const { rows, ring } of YOP.parts) {
    holes.push([ring]); const at = (r, q) => { const d = Math.min(r.h + .22, r.t[q > 0 ? 1 : 0] - .05) * q; return [r.p[0] + r.n[0] * d, r.p[1] + r.n[1] * d]; };
    for (let i = 1; i < rows.length; i++) surf[3].quad(at(rows[i - 1], -1), at(rows[i], -1), at(rows[i], 1), at(rows[i - 1], 1));
  }
  const wg = new THREE.BufferGeometry();
  wg.setAttribute('position', new THREE.Float32BufferAttribute(wallPos, 3)); wg.computeVertexNormals();
  scene.add(new THREE.Mesh(wg, new THREE.MeshLambertMaterial({ color: '#b9b3a4', side: THREE.DoubleSide })));

  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bank, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(bankUv, 2)); bg.computeVertexNormals();
  const slope = new THREE.Mesh(bg, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, ...PAINTS, map: cellTexture(256, 256, 1, 1, (g, w, h) => {      // plitalar, choklar, suv chizig'idagi dog'
    const r = makeRng(17); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const k = r() * 12; g.fillStyle = `rgb(${206 + k},${194 + k},${176 + k})`; g.fillRect(i * w / 2, j * h / 2, w / 2, h / 2); }
    for (let i = 0; i < 900; i++) { const k = 150 + r() * 80; g.fillStyle = `rgba(${k},${k - 8},${k - 20},.22)`; g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 3); }
    const q = g.createLinearGradient(0, h * .52, 0, h * .7); q.addColorStop(0, 'rgba(96,84,66,0)'); q.addColorStop(1, 'rgba(96,84,66,.75)'); g.fillStyle = q; g.fillRect(0, h * .52, w, h * .48);
    g.fillStyle = '#948a78'; for (const x of [0, w / 2]) g.fillRect(x, 0, 3, h); g.fillRect(0, h * .33, w, 3); g.fillStyle = '#e6decd'; g.fillRect(0, 0, w, 8);
  }) }));
  slope.receiveShadow = true; slope.renderOrder = 1; scene.add(slope);

  const water = (color, haze, mirror) => { const mat = new THREE.MeshPhongMaterial({ color, specular: '#cfe6ea', shininess: 70, ...PAINTS });
  mat.customProgramCacheKey = () => 'suv' + mirror + quality.fine;
  mat.onBeforeCompile = s => {
    nightly(s); s.uniforms.uSky = SKY; s.uniforms.uT = waterTime; s.uniforms.uHaze = { value: new THREE.Vector3(...haze) };
    s.uniforms.uB = { value: BRIDGES.map(b => new THREE.Vector4(b.x, b.z, b.s, b.c)) }; s.uniforms.uE = { value: new THREE.Vector2(...BRIDGES.map(b => b.e)) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uT; uniform vec3 uHaze;' + (quality.fine ? SKY_AT : 'uniform vec3 uSkyK;') + ' uniform float uAmb;' + (mirror ? MIRROR : ''))
      .replace('#include <normal_fragment_maps>', `vec2 p=vW.xz; float k=1./(1.+.02*distance(vW,cameraPosition));
        vec2 w=vec2(sin(p.x*3.1+uT*1.3+sin(p.y*2.2)),cos(p.y*3.7-uT*1.1+sin(p.x*1.7)))*.05+vec2(sin(p.y*8.+p.x*5.+uT*2.6),cos(p.x*9.-p.y*4.+uT*2.1))*.03;
        normal=normalize((viewMatrix*vec4(normalize(vec3(w.x*k,1.,w.y*k)),0.)).xyz); diffuseColor.rgb*=.22+.78*uAmb;`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),4.);
        ${quality.fine ? `vec3 sR=reflect(normalize(vW-cameraPosition),normalize(vec3(w.x*k*.8,1.,w.y*k*.8))); sR=skyAt(vec3(sR.x,max(sR.y,.035),sR.z)); outgoingLight=mix(outgoingLight,sR*sR*1.05,.07+fr*.80);`
        : 'outgoingLight=mix(outgoingLight,uHaze*uSkyK*uSkyK,fr*.62);'}
        ${mirror ? `vec4 bb=vW.x>72.?uB[1]:uB[0]; float bx=(vW.x-bb.x)*bb.w-(vW.z-bb.y)*bb.z;      // faqat ko'prikka yaqin va unga qaragan nurlar
        if(abs(bx)<45.&&bx*((vW.x-cameraPosition.x)*bb.w-(vW.z-cameraPosition.z)*bb.z)<.5){
          vec3 vD=normalize(vW-cameraPosition); vec4 br=bridgeMirror(vW,reflect(vD,normalize(vec3(w.x*.08,1.,w.y*.08))));
          outgoingLight=mix(outgoingLight,br.rgb,br.a*mix(.34,.86,pow(1.+vD.y,1.6))); }` : ''}
        #include <opaque_fragment>`);
  }; return mat; };
  const mats = [water('#3a7772', [.42, .60, .70], 0)]; mats.push(mats[0], water('#24658f', [.36, .59, .80], 1), water('#5a6b55', [.50, .58, .60], 0));
  surf.forEach((l, i) => { const m = new THREE.Mesh(l.geometry(), mats[i]); m.position.y = -[1.25, .95, 1.25, 1.7][i] * M; m.receiveShadow = true; m.renderOrder = 2; scene.add(m); });      // jismlardan keyin: ko'prik va daraxt ortidagi suv hisoblanmaydi
  occupancy.line([TUN.toWorld(-2, 0), TUN.toWorld(TUN.L + 2, 0)], 2 * TUN.hw + 1.6);      // tunnel rampasida daraxt o'smaydi
  return holes;
}

/* Al-Xorazmiy ko'chasi tunneli: rampa, devor, shift, ustunlar */
function buildTunnel(tex) {
  const { L, hw, t0, t1, rot } = TUN, W = TUN.toWorld, roof = -0.32, top0 = .9 * M, P = { road: [], wall: [], ceil: [], line: [], yell: [], band: [], med: [] }, uv = [], uvs = { wall: [], band: [], med: [] };
  const q = (arr, a, b, c, d) => arr.push(...a, ...b, ...c, ...a, ...c, ...d);
  const at = (t, s, y) => { const [x, z] = W(t, s); return [x, y, z]; };
  const step = L / 72;
  for (let i = 0; i < 72; i++) {
    const a = i * step, b = a + step, ya = TUN.floor(a), yb = TUN.floor(b);
    q(P.road, at(a, -hw, ya), at(b, -hw, yb), at(b, hw, yb), at(a, hw, ya));
    for (const [t, s] of [[a, -hw], [b, -hw], [b, hw], [a, -hw], [b, hw], [a, hw]]) uv.push(s / 4, t / 4);
    const uvq = (arr, v0, v1, v2, v3) => { for (const [t, v] of [[a, v0], [b, v1], [b, v2], [a, v0], [b, v2], [a, v3]]) arr.push(t / M, v); };
    for (const s of [-1, 1]) {                   // plitka devor, tagida sariq-qora bamper
      const top = (a + b) / 2 > t0 && (a + b) / 2 < t1 ? 0 : top0, o = s * hw, e = s * (hw - .06), h = .5 * M;
      q(P.wall, at(a, o, ya), at(b, o, yb), at(b, o, top), at(a, o, top)); uvq(uvs.wall, ya / M, yb / M, top / M, top / M);
      q(P.band, at(a, e, ya), at(b, e, yb), at(b, e, yb + h), at(a, e, ya + h)); uvq(uvs.band, 0, 0, .5, .5);
      q(P.band, at(a, e, ya + h), at(b, e, yb + h), at(b, o, yb + h), at(a, o, ya + h)); uvq(uvs.band, .5, .5, .5, .5);
      for (const [c, d] of [[hw - .26, hw - .2], [.2, .26]]) q(P.yell, at(a, s * c, ya + .012), at(b, s * c, yb + .012), at(b, s * d, yb + .012), at(a, s * d, ya + .012));
      // Beton ajratgich: yoni qiya, usti tekis
      const f = .32 * M, k = .2 * M, H = .55 * M; q(P.med, at(a, s * f, ya), at(b, s * f, yb), at(b, s * k, yb + H), at(a, s * k, ya + H)); uvq(uvs.med, 0, 0, .8, .8);
      if (s > 0) { q(P.med, at(a, -k, ya + H), at(b, -k, yb + H), at(b, k, yb + H), at(a, k, ya + H)); uvq(uvs.med, .8, .8, 1, 1); }
    }
  }
  for (const t of [.02, L - .02]) { const y = TUN.floor(t), H = .55 * M; q(P.med, at(t, -.32 * M, y), at(t, .32 * M, y), at(t, .2 * M, y + H), at(t, -.2 * M, y + H)); uvs.med.push(...Array(12).fill(.3)); }
  for (let t = 1; t < L - 2; t += 8 * M) for (const s of [-hw / 2, hw / 2]) { const e = t + 3 * M, y = TUN.floor(t) + .012, z = TUN.floor(e) + .012; q(P.line, at(t, s - .03, y), at(e, s - .03, z), at(e, s + .03, z), at(t, s + .03, y)); }
  q(P.ceil, at(t0, -hw, roof), at(t1, -hw, roof), at(t1, hw, roof), at(t0, hw, roof));
  for (const t of [t0, t1]) q(P.ceil, at(t, -hw, roof), at(t, hw, roof), at(t, hw, 0), at(t, -hw, 0));
  const mesh = (arr, mat, cast, map = uv) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals();
    if (mat.map) g.setAttribute('uv', new THREE.Float32BufferAttribute(map, 2));
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = !!cast; scene.add(m);
  };
  const D = THREE.DoubleSide;
  mesh(P.road, new THREE.MeshLambertMaterial({ color: '#5d6064', map: tex.asphalt, side: D }));
  const cell = (px, py, w, h, draw) => { const c = canvasOf(px, py), g = c.getContext('2d'); g.scale(px / w, py / h); draw(g); const t = pixelTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / w, 1 / h); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = quality.aa ? 8 : 2; return t; };
  mesh(P.wall, new THREE.MeshLambertMaterial({ side: D, emissive: '#3b2f28', emissiveIntensity: .55, map: cell(512, 256, 7.2, 3.6, g => { const r = makeRng(6); for (let j = 0; j < 6; j++) for (let i = 0; i < 2; i++) { const v = r() * 10; g.fillStyle = `rgb(${206 + v},${184 + v},${167 + v})`; g.fillRect(i * 3.6 + (j % 2) * 1.8, j * .6, 3.6, .6); if (j % 2) g.fillRect(0, j * .6, 1.8, .6); } g.fillStyle = '#9c8576'; for (let j = 0; j < 6; j++) { g.fillRect(0, j * .6, 7.2, .03); for (const x of j % 2 ? [1.8, 5.4] : [0, 3.6]) g.fillRect(x, j * .6, .03, .6); } }) }), false, uvs.wall);
  mesh(P.band, new THREE.MeshLambertMaterial({ side: D, map: cell(128, 64, 1, .5, g => { g.fillStyle = '#e9b41f'; g.fillRect(0, 0, 1, .5); g.fillStyle = '#23211e'; for (const x of [-.5, 0, .5, 1]) { g.beginPath(); g.moveTo(x, .5); g.lineTo(x + .25, .5); g.lineTo(x + .5, 0); g.lineTo(x + .25, 0); g.fill(); } }) }), false, uvs.band);
  mesh(P.med, new THREE.MeshLambertMaterial({ side: D, map: cell(256, 64, 3, 1, g => { g.fillStyle = '#a9aaa6'; g.fillRect(0, 0, 3, 1); g.fillStyle = '#8f908c'; g.fillRect(0, .82, 3, .18); g.fillStyle = '#6d6e6b'; g.fillRect(0, 0, .05, 1); }) }), false, uvs.med);
  mesh(P.yell, new THREE.MeshLambertMaterial({ color: '#efb820', side: D }));
  mesh(P.ceil, new THREE.MeshLambertMaterial({ color: '#bdbbb4', emissive: '#4a4a49', side: D, shadowSide: D }), true);
  mesh(P.line, new THREE.MeshLambertMaterial({ color: '#f3f1e8', side: D }));

  const seg = (ta, tb, s, w, y0, h, color, y0c, y1c) => {
    const [x, z] = W((ta + tb) / 2, s);
    if (color) putInstance('box', mat4(x, y0, z, w, h, tb - ta, 0, rot), color);
    addCollider(x, z, w, tb - ta, rot, y0c ?? y0, y1c ?? y0 + h, 'tunnel');
  };
  for (const s of [-hw - .1, hw + .1]) {         // rampa parapeti va tunnel devori
    const o = s + Math.sign(s) * .015; seg(0, t0, o, .2, 0, .9 * M, '#cbb5a6', -3, .98 * M); seg(t1, L, o, .2, 0, .9 * M, '#cbb5a6', -3, .98 * M);
    for (const [a, b] of [[0, t0], [t1, L]]) { const [x, z] = W((a + b) / 2, o); putInstance('box', mat4(x, .9 * M, z, .27, .08 * M, b - a + .05, 0, rot), '#a89a8e'); }
    seg(t0, t1, s, .2, 0, 0, null, -3, roof);
  }
  for (const t of [t0, t1]) {                    // portal ustidagi parapet
    const [x, z] = W(t, 0);
    for (const [y, h, d, c] of [[roof - .02, .5 * M, .36, '#9d9a92'], [roof + .5 * M, .42 * M, .3, '#b9b5ab'], [.02, .16 * M, .42, '#8f8c85']]) putInstance('box', mat4(x, y, z, 2 * hw + .4, h, d, 0, rot), c);
    addCollider(x, z, 2 * hw + .4, .3, rot, -.3, 1.3 * M, 'thin');
  }
  for (let t = 3; t < L - 3; t += 3) {           // o'rta to'siq
    const y = Math.min(TUN.floor(t), TUN.floor(t + 3)), [x, z] = W(t + 1.5, 0), covered = t > t0 && t < t1;
    addCollider(x, z, .2, 3.05, rot, y - .2, y + .6 * M, 'thin');
    if (covered) {
      for (const s of [-hw + .03, hw - .03]) { const [lx, lz] = W(t + 1.5, s); putInstance('box', mat4(lx, y + 1.6 * M, lz, .05, 2.6 * M, .12, 0, rot), '#ffdf9a', { mat: 'glow', shadow: false }); }
      for (const s of [-hw / 2, hw / 2]) { const [lx, lz] = W(t + 1.5, s); putInstance('box', mat4(lx, roof - .05, lz, .16, .05, 1.5, 0, rot), '#fff1c9', { mat: 'glow', shadow: false }); }
    }
  }
  const c = (t, s) => W(t, s);
  return [[[c(0, -hw), c(t0, -hw), c(t0, hw), c(0, hw)]], [[c(t1, -hw), c(L, -hw), c(L, hw), c(t1, hw)]]];
}

