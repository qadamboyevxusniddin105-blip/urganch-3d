/* ════════════════════════════════════════════════════════════════════
   11c. Taksi bezagi: eshiklardagi sariq yozuv, shaxmat katakchalari va tomdagi chiroq.
   Old eshikning yozuvi alohida bo'lak: o'yinchi mashinasida eshik bilan birga ochiladi
   ════════════════════════════════════════════════════════════════════ */
const TAXI_ART = { yozuv: [0, 0, 512, 160], katak: [0, 160, 340, 80], tom: [340, 160, 172, 48], yon: [340, 212, 60, 28] };
function taxiMaterial() {
  const c = canvasOf(512, 256), g = c.getContext('2d'), YEL = '#ffcc00', INK = '#111214', cut = (k, fn) => { const [x, y, w, h] = TAXI_ART[k]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); fn(w, h); g.restore(); };
  const word = (t, x, y, size, color, wide) => { g.fillStyle = color; g.font = `700 ${size}px Rubik, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y, wide); };
  g.fillStyle = YEL; g.fillRect(0, 0, 512, 256);
  cut('yozuv', (w, h) => { word('Yandex Go', w / 2, h * .47, 86, INK, w - 40); g.fillStyle = INK; g.fillRect(0, h - 14, w, 14); });
  cut('katak', (w, h) => { g.fillStyle = INK; const n = h / 4; for (let i = 0; i * n < w; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * n, j * n, n, n); });
  cut('tom', (w, h) => { word('TAKSI', w / 2, h * .54, 40, INK, w - 16); });
  const t = pixelTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
  return new THREE.MeshLambertMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .16, userData: { tun: 4 }, ...PAINTS });
}
/* Rasmning bir bo'lagi tushgan tekisliklar: har biri [chap past, o'ng past, o'ng tepa, chap tepa, bo'lak nomi] */
function taxiQuads(list) {
  const P = [], U = [], I = []; for (const [a, b, c, d, k] of list) { const [x, y, w, h] = TAXI_ART[k], o = P.length / 3, e = 1.5; P.push(...a, ...b, ...c, ...d); const u0 = (x + e) / 512, u1 = (x + w - e) / 512, v0 = 1 - (y + h - e) / 256, v1 = 1 - (y + e) / 256; U.push(u0, v0, u1, v0, u1, v1, u0, v1); I.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/* Tomdagi chiroq: tagi y balandlikda, o'rtasi z da */
const taxiSign = (y = 0, z = 0) => { const w = .31, h = .17, t = .085, q = .05, F = z + t, B = z - t, box = (s, a, k) => a.map(([x, v, d]) => [x * s, y + v, d]);
  return [[...box(1, [[-w, 0, F], [w, 0, F], [w - .02, h, F - q], [-w + .02, h, F - q]]), 'tom'], [...box(1, [[w, 0, B], [-w, 0, B], [-w + .02, h, B + q], [w - .02, h, B + q]]), 'tom'],
    [...box(1, [[w, 0, F], [w, 0, B], [w - .02, h, B + q], [w - .02, h, F - q]]), 'yon'], [...box(1, [[-w, 0, B], [-w, 0, F], [-w + .02, h, F - q], [-w + .02, h, B + q]]), 'yon'], [...box(1, [[-w + .02, h, F - q], [w - .02, h, F - q], [w - .02, h, B + q], [-w + .02, h, B + q]]), 'yon']]; };
/* Bitta NPC modeli uchun: all — butun mashina, shell — eshiksiz qismi, doors — old eshiklarniki (ilgak atrofida) */
function taxiLivery(k) {
  const w = k.W / 2 + .010, { zA, zC, z0, z1 } = k.cab, zF = zA - .09, zB = lerp(zA, zC, k.win[0][1] + .02), rear = k.ax1 + k.R + .07, y0 = .43, y1 = .74, mid = [y0 + .06, y1 - .06];
  const strip = (s, a, b, [lo, hi], art) => { const [p, r] = s > 0 ? [a, b] : [b, a]; return [[s * w, lo, p], [s * w, lo, r], [s * w, hi, r], [s * w, hi, p], art]; };
  const door = s => strip(s, zF - .05, zB + .04, [y0, y1], 'yozuv'), back = s => strip(s, zB - .05, rear, mid, 'katak'), top = taxiSign(k.H - .015, lerp(z0, z1, .38)), shell = [back(1), back(-1), ...top];
  return { all: taxiQuads([door(1), door(-1), ...shell]), shell: taxiQuads(shell), doors: Object.fromEntries([1, -1].map(s => [s, taxiQuads([door(s)]).translate(-s * (k.W / 2 - .02), 0, -zF)])) };
}
