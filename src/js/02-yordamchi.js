/* ════════════════════════════════════════════════════════════════════
   2. Yordamchilar: tasodif, matematika, teksturalar, geometriya
   ════════════════════════════════════════════════════════════════════ */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/* Nuqta o'yin maydonidami; m — chetidan masofa (manfiy bo'lsa, tashqariga ham). hold — chetdan chiqqan nuqtani eng yaqin joyga qaytaradi */
const within = (x, z, m = 0) => CITY_CONFIG.areas.some(([a, b, c, d]) => x > a + m && x < b - m && z > c + m && z < d - m);
function hold(x, z, m) {
  if (within(x, z, m)) return [x, z]; let best = 1e9, r = null;
  for (const [a, b, c, d] of CITY_CONFIG.areas) { const X = clamp(x, a + m, b - m), Z = clamp(z, c + m, d - m), l = Math.hypot(X - x, Z - z); if (l < best) { best = l; r = [X, Z]; } }
  return r;
}

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let dice = makeRng(90);
const rng = () => dice();
/* fn ichidagi rng va pick boshqa urug'dan son oladi: umumiy tartib siljimaydi */
const withDice = (seed, fn) => { const d = dice; dice = makeRng(seed); try { fn(); } finally { dice = d; } };
const pick = a => a[(rng() * a.length) | 0];
const unpack = (arr, from = 0) => {          // [x*10,z*10,…] → [[x,z],…]
  const out = [];
  for (let i = from; i < arr.length; i += 2) out.push([arr[i] / 10, arr[i + 1] / 10]);
  return out;
};

/* Panjarali hududning yopiq chegarasi */
const fenceRing = F => F.runs.flatMap((r, i) => [...r, ...F.joins[i]]);

const canvasOf = (w, h = w) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); c.getContext('2d', { willReadFrequently: true }); return c; };
/* Tekstura oddiy piksel massividan yuklanadi: videokarta to'xtab qayta yonsa, brauzer canvas'larni
   tozalab yuboradi, massiv esa qoladi va tekstura o'zi tiklanadi */
function pixelTexture(c, fix) {
  const d = new Uint8Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer); fix?.(d); const t = new THREE.DataTexture(d, c.width, c.height);
  t.flipY = t.generateMipmaps = t.needsUpdate = true; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

/* Yer qoplamalari uchun takrorlanuvchi tekstura; tile = metrda bitta plitka o'lchami */
function groundTexture(kind) {
  const n = kind === 'gisht' || quality.tex < .6 ? 256 : 512, q = n / 256, c = canvasOf(n), g = c.getContext('2d'), r = makeRng(kind.length * 77 + 5);
  g.fillStyle = '#e9e9e9'; g.fillRect(0, 0, n, n);
  const dots = (count, lo, hi, size, alpha) => {
    for (let i = 0; i < count; i++) {
      const v = (lo + r() * (hi - lo)) | 0, s = 1 + r() * size, x = r() * n, y = r() * n;
      g.fillStyle = `rgba(${v},${v},${v},${alpha})`;
      for (const ox of [0, -n]) for (const oy of [0, -n]) if (x + ox + s > 0 && y + oy + s > 0) g.fillRect(x + ox, y + oy, s, s);
    }
  };
  /* Har pikselga bittalab ishlov: f(x, y) — yorug'lik ko'paytmasi yoki [r, g, b] */
  const each = f => { const D = g.getImageData(0, 0, n, n), d = D.data; for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { const k = f(x, y); if (k.length) for (let j = 0; j < 3; j++) d[i + j] *= k[j]; else { d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; } } g.putImageData(D, 0, 0); };
  const wrap = (x, y, m, f) => { for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) if (x + ox > -m && x + ox < n + m && y + oy > -m && y + oy < n + m) f(x + ox, y + oy); };
  if (kind === 'asphalt') {                      // mayda tosh, qora mum, bir-ikki yoriq
    each(() => { const v = r(); return v > .95 ? 1.10 : v < .12 ? .66 + r() * .1 : .82 + r() * .16; }); dots(900 * q * q, 90, 250, 1.6 * q, .5);
    g.lineCap = 'round'; for (let i = 0; i < 3; i++) { let x = r() * n, y = r() * n, a = r() * 6.3; for (let k = 0; k < 26; k++) { const X = x + Math.cos(a) * 7 * q, Y = y + Math.sin(a) * 7 * q; g.strokeStyle = `rgba(60,58,56,${.16 + r() * .2})`; g.lineWidth = (.6 + r() * .7) * q; for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(X + ox, Y + oy); g.stroke(); } x = (X + n) % n; y = (Y + n) % n; a += (r() - .5) * 1.1; } }
  }
  if (kind === 'soil') {                         // qum, tosh va quruq xas
    each(() => .86 + r() * .14); dots(90, 175, 255, 40 * q, .10); dots(2600 * q, 120, 255, 2.2 * q, .30);
    for (let i = 0; i < 90 * q; i++) { const x = r() * n, y = r() * n, s = (.45 + r() * r() * 1.3) * q, v = 175 + r() * 80 | 0; wrap(x, y, 8 * q, (x, y) => { g.fillStyle = 'rgba(90,76,56,.30)'; g.beginPath(); g.ellipse(x + s * .45, y + s * .4, s * 1.1, s * .8, 0, 0, 7); g.fill(); g.fillStyle = `rgb(${v},${v - 4},${v - 12})`; g.beginPath(); g.ellipse(x, y, s, s * .75, 0, 0, 7); g.fill(); }); }
    for (let i = 0; i < 34 * q; i++) { const x = r() * n, y = r() * n; wrap(x, y, 14 * q, (x, y) => { const z = makeRng(i + 1); for (let k = 0; k < 6; k++) { const a = z() * 6.3, l = (2 + z() * 3.4) * q; g.strokeStyle = z() < .5 ? 'rgba(150,140,84,.55)' : 'rgba(226,212,164,.6)'; g.lineWidth = .45 * q; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }); }
  }
  if (kind === 'grass') {                        // yuqoridan ko'ringan o't tig'lari
    g.fillStyle = '#a3a88c'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 8200 * q; i++) { const x = r() * n, y = r() * n, a = r() * 6.3, l = (1.8 + r() * 3.6) * q, k = .62 + i / 8200 / q * .34 + r() * .12, X = Math.cos(a) * l, Y = Math.sin(a) * l, t = r(); g.strokeStyle = `rgb(${255 * Math.min(1, k * (.90 + t * .16)) | 0},${255 * Math.min(1, k) | 0},${255 * Math.min(1, k * (.86 - t * .2)) | 0})`; g.lineWidth = (.45 + r() * .45) * q; wrap(x, y, 6 * q, (x, y) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + X, y + Y); g.stroke(); }); }
  }
  if (kind === 'pave') {                         // plita: chekkasi ochroq, choki to'q
    g.fillStyle = '#aba69c'; g.fillRect(0, 0, n, n); const w = n / 8;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = (212 + r() * 40) | 0, X = x * w + q, Y = y * w + q, W = w - 2 * q; g.fillStyle = `rgb(${v},${v - 1},${v - 4})`; g.fillRect(X, Y, W, W); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(X, Y, W, q); g.fillRect(X, Y, q, W); g.fillStyle = 'rgba(70,64,56,.16)'; g.fillRect(X, Y + W - q, W, q); g.fillRect(X + W - q, Y, q, W); }
    each(() => .93 + r() * .07); dots(700 * q * q, 130, 255, 1.6 * q, .28);
  }
  if (kind === 'gisht') {                   // 25×12,5 sm li yo'lka g'ishti
    g.fillStyle = '#b9b5b1'; g.fillRect(0, 0, n, n);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { const v = (206 + r() * 48) | 0, a = x * 32 + (y % 2) * 16 + 1; g.fillStyle = `rgb(${v},${v - 2},${v - 5})`; g.fillRect(a, y * 16 + 1, 30, 14); if (a > n - 30) g.fillRect(a - n, y * 16 + 1, 30, 14); }
    dots(900, 170, 255, 3, .22);
  }
  if (kind === 'rail') {                    // u — ko'ndalang, v — yo'l bo'ylab
    g.fillStyle = '#9a9288'; g.fillRect(0, 0, n, n);
    dots(5200, 90, 220, 4, .55);
    g.fillStyle = '#5d5248';
    for (let i = 0; i < 4; i++) g.fillRect(46, i * 64 + 16, 164, 26);
    g.fillStyle = '#cfd3d6'; g.fillRect(70, 0, 9, n); g.fillRect(177, 0, 9, n);
    g.fillStyle = '#4b4038'; g.fillRect(66, 0, 4, n); g.fillRect(186, 0, 4, n);
  }
  const t = pixelTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = ANISO > 4 ? 8 : kind === 'gisht' ? 2 : 4; t.look = { asphalt: [.26, .24, '#c2c2c6'], soil: [.24, .24, '#ebe1cd'], grass: [.34, .34, '#e3dba4'], pave: [.10, .16, '#e6e1d7'], gisht: [.12, .18, '#dcd3c6'] }[kind];
  return t;
}

/* Bir nechta geometriyani rangi bilan bitta (non-indexed) geometriyaga birlashtiradi */
function mergeGeo(parts) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (const p of parts) {
    let g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone();
    if (p.m) g.applyMatrix4(p.m);
    if (!g.attributes.normal || p.flat) g.computeVertexNormals();
    const fn = typeof p.color === 'function' ? p.color : null;      // funksiya: har vertexga alohida rang
    if (!fn) c.set(p.color ?? '#fff');
    const P = g.attributes.position.array, N = g.attributes.normal.array;
    for (let i = 0; i < P.length; i += 3) {
      pos.push(P[i], P[i + 1], P[i + 2]); nor.push(N[i], N[i + 1], N[i + 2]);
      fn?.(P[i], P[i + 1], P[i + 2], c); col.push(c.r, c.g, c.b);
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}
const mat4 = (x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));

