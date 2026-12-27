/* ════════════════════════════════════════════════════════════════════
   8c. Shovot kanali sohili va ikki piyodalar ko'prigi — suratlar bo'yicha
   ════════════════════════════════════════════════════════════════════ */
function buildCanal() {
  const black = '#1d1f22', maroon = '#7d423a', world = new Site(0, 0, 0), KERB = .2, HI = 1.1;
  // Quyma naqshli panjara: bitta bo'lak = ikki ustun orasi
  const lace = cellTexture(256, 128, 1, 1, (g, w, h) => {
    g.strokeStyle = g.fillStyle = black; g.lineCap = 'round'; for (const [y, t] of [[2, 9], [24, 5], [110, 6]]) g.fillRect(0, y, w, t);
    for (let i = 0; i <= 8; i++) g.fillRect(i * w / 8 - 2, 4, 4, h - 12);
    g.lineWidth = 4.5; for (let i = 0; i < 4; i++) { const x = (i + .5) * w / 4, q = i % 2 ? 1 : -1; for (const [y, k] of [[49, 1], [87, -1]]) { g.beginPath(); g.arc(x, y, 17, 0, 7); g.stroke(); g.beginPath(); g.arc(x + q * 4, y, 7, 0, 4.6 * k, k < 0); g.stroke(); } }
    for (let i = 0; i < 8; i++) { g.beginPath(); g.arc((i + .5) * w / 8, 17, 5, 0, 7); g.stroke(); }
  });
  const iron = dims(new THREE.MeshBasicMaterial({ map: lace, transparent: true, alphaTest: .08, side: THREE.DoubleSide }));      // qora temir: yorug'lik hisobi ortiqcha
  PRIMS.ustuncha = mergeGeo([{ geo: new THREE.BoxGeometry(.12, 1.2, .12), m: mat4(0, .6, 0) }, { geo: new THREE.BoxGeometry(.2, .16, .2), m: mat4(0, .08, 0) }, { geo: new THREE.OctahedronGeometry(.11, 0), m: mat4(0, 1.3, 0) }]); FAR.ustuncha = quality.view * .6; LOD.ustuncha = new THREE.BoxGeometry(.13, 1.36, .13).translate(0, .68, 0);
  const lampGeo = (n, d) => mergeGeo([{ geo: new THREE.CylinderGeometry(.045, .06, 2.7, n, 1, true), m: mat4(0, 1.35, 0), color: black }, { geo: new THREE.CylinderGeometry(.08, .13, .7, n, 1, true), m: mat4(0, .35, 0), color: black }, ...d ? [{ geo: new THREE.CylinderGeometry(.13, .07, .12, n), m: mat4(0, 2.74, 0), color: black }] : [], { geo: new THREE.IcosahedronGeometry(.23, d), m: mat4(0, 2.98, 0), color: '#fbf5e2' }]);
  PRIMS.shar = lampGeo(6, 1); LOD.shar = lampGeo(3, 0); FAR.shar = quality.view * .7;
  PRIMS.sohil = mergeGeo([{ geo: new THREE.CylinderGeometry(.06, .11, 8.4, 6, 1, true), m: mat4(0, 4.2, 0), color: black }, { geo: new THREE.CylinderGeometry(.14, .18, 1, 6), m: mat4(0, .5, 0), color: black }, { geo: new THREE.OctahedronGeometry(.13, 0), m: mat4(0, 8.5, 0), color: black },
    ...[[[0, 5.6, .06], [0, 7.4, .32]], [[0, 7.4, .32], [0, 8.6, 1.1]], [[0, 8.6, 1.1], [0, 8.95, 2.1]]].map(([a, b]) => bone(a, b, .045, .045, black, {}, 4)), { geo: new THREE.SphereGeometry(1, 7, 4), m: mat4(0, 8.98, 2.6, .19, .12, .62), color: '#f4f5f2' }]); FAR.sohil = quality.view * .8;
  const post = (x, y, z, r) => putInstance('ustuncha', mat4(x, y, z, M, M, M, 0, r), black), ball = (x, y, z) => putInstance('shar', mat4(x, y, z, M), '#ffffff', { mat: 'lamp' });

  // Qirg'oq panjarasi: ko'prik og'zida ochiq
  const strips = new Map(); let stub = false;      // stub — oldingi bo'lak ko'prik og'zidagi kalta qoldiq edi, ustuni bor
  const fence = (a, b, cutA, cutB, run, lamps) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, rot = -Math.atan2(dz, dx), n = Math.max(1, Math.round(L / M / 2.3)), key = Math.floor((a[0] + b[0]) / 2 / CHUNK), S = strips.get(key) ?? strips.set(key, Object.assign(new Sheet(), { x: (key + .5) * CHUNK, z: 0, k0: 0 })).get(key);
    S.z += (a[1] + b[1]) / 2; S.k0++;
    putInstance('box', mat4((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, L + .1, KERB * M, .36 * M, 0, rot), maroon);
    const A = [a[0] / M, a[1] / M], B = [b[0] / M, b[1] / M]; S.quad([A[0], KERB, A[1]], [B[0], KERB, B[1]], [B[0], KERB + HI, B[1]], [A[0], KERB + HI, A[1]], [0, 0], [n, 0], [n, 1], [0, 1]);
    for (let k = 0; k < n + (cutB ? 1 : 0); k++, run++) { const t = k / n, x = a[0] + dx * t, z = a[1] + dz * t; if (!k && (stub || cutB && L < 1.7 * M)) { stub = false; continue; } if (lamps && run % 3 === 1) ball(x, KERB * M * .5, z); else post(x, KERB * M * .5, z, rot); }
    stub = cutA && L < 1.7 * M;
    const p = cutA ? .55 * M : 0, q = L - (cutB ? .55 * M : 0), m = (p + q) / 2, T = 1.2, o = T / 2 - .06;      // to'siq suv tomonda: qalin, tez mashina ham o'tib ketmaydi
    if (q > p) addCollider(a[0] + ux * m - uz * o, a[1] + uz * m + ux * o, q - p + .06, T, rot, -.5, 2.8 * M, 'thin');
    return run;
  };
  const lanes = ROADS.filter(r => r.cls > 5 && !r.type.rail).flatMap(r => r.pts.slice(1).map((b, i) => [r.pts[i], b, r.w / 2 * M]));
  const open = (x, z, gap) => !onAsphalt(x, z, gap) && !pushOut(x, z, .35 * M, 0, 2 * M).hit && lanes.every(([a, b, w]) => { const ux = b[0] - a[0], uz = b[1] - a[1], t = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1), 0, 1); return Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t) > w + gap; });
  for (const C of CANAL) {
    let run = 0; const n = C.top.length;
    for (let i = 0; i < n; i++) {
      const a = C.top[i], b = C.top[(i + 1) % n], P = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; if (Math.min(Math.abs(a[0]), Math.abs(b[0])) > 640) continue;
      let parts = [[0, 1]];
      for (const B of BRIDGES) {
        const p = B.local(...a), q = B.local(...b); if (Math.min(Math.abs(p[1]), Math.abs(q[1])) > 90 || C.end[i]) continue;
        const [lo, hi] = [-BR.half, BR.half].map(x => (x - p[0]) / (q[0] - p[0])).sort((x, y) => x - y); if (hi <= 0 || lo >= 1) continue;
        parts = [[0, lo], [hi, 1]].filter(([s, e]) => e - s > .002);
      }
      for (const [s, e] of parts) run = fence(P(s), P(e), s > 0, e < 1, run, C.central);
    }
    // Sohil chiroqlari va archalar: yo'lakning bog' tomonida
    if (C.central) for (const [ring, step, kind] of [[C.post, 9.4, 1], [C.bush, 4.1, 0]]) for (let i = 0, next = step / 2, len = 0; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; if (C.end[i]) continue;
      for (; next < len + L; next += step) {
        const k = next - len, x = a[0] + ux * k, z = a[1] + uz * k; if (!open(x, z, kind ? .18 : .5)) continue;
        if (kind) { putInstance('sohil', mat4(x, 0, z, M, M, M, 0, Math.atan2(-uz, ux)), '#ffffff', { mat: 'lamp' }); addCollider(x, z, .4 * M, .4 * M, 0, -.1, 8 * M, 'thin'); }
        else { const q = .85 + .3 * Math.abs(Math.sin(next * 7)); putInstance('archa', mat4(x, 0, z, 1.25 * q * M, 2.5 * q * M, 1.25 * q * M, 0, next), '#3f6338'); addCollider(x, z, .4 * M, .4 * M, 0, -.1, 1.8 * M, 'thin'); }
      }
      len += L;
    }
  }

  // ── Ko'priklar ──
  const tile = cellTexture(128, 128, 1.2, 1.2, (g, w, h) => { const r = makeRng(9); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = 214 + r() * 36; g.fillStyle = `rgb(${k},${k},${k})`; g.fillRect(i * 32, j * 32, 32, 32); } g.fillStyle = '#a9a5a0'; for (let i = 0; i < 4; i++) { g.fillRect(i * 32, 0, 1.6, h); g.fillRect(0, i * 32, w, 1.6); } });
  const slab = cellTexture(128, 64, 2, 1, (g, w, h) => { g.fillStyle = '#f4f1e9'; g.fillRect(0, 0, w, h); g.fillStyle = '#b9b5ab'; g.fillRect(0, 0, 2.2, h); });
  const floor = new THREE.MeshLambertMaterial({ map: tile, vertexColors: true, side: THREE.DoubleSide }), pale = oq(slab, { side: THREE.DoubleSide, userData: { pane: false } }), O = [1, .5];
  for (const B of BRIDGES) {
    const s = new Site(B.x, B.z, B.rot / DEG), H = B.deck, E = B.e, end = E + .8, deck = new Sheet(), white = new Sheet(), net = new Sheet(), W = 3.2, I = 2.86;
    const low = [E - BR.ramp, E, end], Z = [...low.map(v => -v).reverse(), -BR.foot, -BR.mid, -4, 0, 4, BR.mid, BR.foot, ...low], h = z => Math.max(.02, H(z));
    for (let i = 0; i < Z.length - 1; i++) {
      const a = Z[i], b = Z[i + 1], ya = h(a), yb = h(b), stair = Math.min(Math.abs(a), Math.abs(b)) >= BR.mid && Math.max(Math.abs(a), Math.abs(b)) <= BR.foot;
      if (stair) {                               // 20 pog'ona
        const N = 20; for (let k = 0; k < N; k++) {
          const z0 = lerp(a, b, k / N), z1 = lerp(a, b, (k + 1) / N), y = lerp(ya, yb, (k + .5) / N), d = (yb - ya) / N; deck.color(k % 2 ? '#a5604c' : '#b26c57').quad([-I, y, z0], [-I, y, z1], [I, y, z1], [I, y, z0], [0, z0], [0, z1], [2 * I, z1], [2 * I, z0], Array(4).fill([0, 1, 0]));
          const zr = d > 0 ? z0 : z1; deck.color('#8d4f3f').quad([-I, y - Math.abs(d), zr], [I, y - Math.abs(d), zr], [I, y, zr], [-I, y, zr], [0, 0], [2 * I, 0], [2 * I, .3], [0, .3], Array(4).fill([0, 0, d > 0 ? -1 : 1]));
        }
      } else deck.color('#c9b3a3').quad([-I, ya, a], [-I, yb, b], [I, yb, b], [I, ya, a], [0, a], [0, b], [2 * I, b], [2 * I, a]);
      deck.color('#8b8c88').to(0, -1, 0).quad([-I, ya - .55, a], [I, ya - .55, a], [I, yb - .55, b], [-I, yb - .55, b], [0, a], [2 * I, a], [2 * I, b], [0, b]).to();
      for (const x of [-1, 1]) for (const q of [-.17, .17]) { deck.color('#9a9b96').to(q, 0, 0).quad([x + q, ya - .9, a], [x + q, yb - .9, b], [x + q, yb - .5, b], [x + q, ya - .5, a], [0, 0], [1, 0], [1, .4], [0, .4]).to(); if (q > 0) deck.quad([x - q, ya - .9, a], [x + q, ya - .9, a], [x + q, yb - .9, b], [x - q, yb - .9, b], [0, 0], [.3, 0], [.3, 1], [0, 1]); }
      for (const q of [-1, 1]) {                 // oq yon to'sin, qirg'oq chizig'ida tugaydi
        const [a, b] = [Z[i], Z[i + 1]].map(z => clamp(z, ...B.bank[q])), ya = h(a), yb = h(b); if (b - a < .01) continue;
        white.to(q, 0, 0).quad([q * W, ya - .95, a], [q * W, yb - .95, b], [q * W, yb + .14, b], [q * W, ya + .14, a], [a, 0], [b, 0], [b, .99], [a, .99]).to(-q, 0, 0).quad([q * I, ya - .95, a], [q * I, yb - .95, b], [q * I, yb + .14, b], [q * I, ya + .14, a], O, O, O, O);
        white.to(0, 1, 0).quad([q * I, ya + .14, a], [q * W, ya + .14, a], [q * W, yb + .14, b], [q * I, yb + .14, b], O, O, O, O).to(0, -1, 0).quad([q * I, ya - .95, a], [q * W, ya - .95, a], [q * W, yb - .95, b], [q * I, yb - .95, b], O, O, O, O).to();
      }
    }
    // Tayanchlar: o'rtada uchta yumaroq ustun, chetlarda to'rttadan kalta qoziq
    const plainBox = (...b) => { const n = white.u.length; white.box(...b); for (let i = n; i < white.u.length; i += 2) { white.u[i] = O[0]; white.u[i + 1] = O[1]; } };
    for (const q of [-1, 1]) {
      const z = q * 7.4, y = BR.top - 1.25; s.put('box', 0, y - .5, z, 6, .55, 1.1, '#a6a7a2');
      for (const x of [-2.3, 0, 2.3]) s.put('cyl', x, -2.6, z, .86, y + 2.15, .86, '#a3a5a1').put('cyl', x, -1.35, z, .9, .36, .9, '#84705d');
      for (const x of [-1, 1]) plainBox(Math.min(x * 2.8, x * 3.28), Math.max(x * 2.8, x * 3.28), y, H(7.4) + .16, z - .85, z + .85);
      for (let k = 0; ; k++) {
        const a = 16.2 + k * 8.4; if (a > E - 2.6) break; const v = q * a, t = H(a);
        s.put('box', 0, t - 1.12, v, 6.2, .6, .7, '#d8d4c9'); for (const x of [-2.4, -.8, .8, 2.4]) s.put('box', x, -2.6, v, .42, t + 1.5, .42, '#dcd8cd').put('box', x, -1.35, v, .46, .4, .46, '#93775d');
        for (const x of [-1, 1]) plainBox(Math.min(x * 2.8, x * 3.28), Math.max(x * 2.8, x * 3.28), t - 1.12, t + .16, v - .65, v + .65);
      }
    }
    // Panjara, ustunchalar va sharli chiroqlar
    for (const q of [-1, 1]) {
      const x = q * 3.03, zs = []; const span = (a, b, n, lit) => { for (let i = 0; i < n; i++) zs.push([lerp(a, b, i / n), lit(i)]); };
      const [z0, z1] = B.bank[q]; for (const z of [z0, z1]) plainBox(Math.min(q * 2.78, q * 3.34), Math.max(q * 2.78, q * 3.34), -1.1, .34, z - .3, z + .3);
      const n0 = Math.round((-BR.foot - z0) / 2.4), n1 = Math.round((z1 - BR.foot) / 2.4);
      span(z0, -BR.foot, n0, i => i > 0 && (n0 - i) % 3 === 0); span(-BR.foot, -BR.mid, 4, i => i % 2 === 0); span(-BR.mid, BR.mid, 6, i => i % 2 === 0); span(BR.mid, BR.foot, 4, i => i % 2 === 0); span(BR.foot, z1, n1, i => i % 3 === 0); zs.push([z1, false]);
      zs.forEach(([z, lit], i) => {
        const y = H(z) + .14, [wx, wz] = s.world(x, z); if (i && i < zs.length - 1) lit ? ball(wx, y * M, wz) : post(wx, y * M, wz, s.rot);
        if (i === zs.length - 1) return; const b = zs[i + 1][0], yb = H(b) + .14; net.quad([x, y, z], [x, yb, b], [x, yb + HI, b], [x, y + HI, z], [0, 0], [1, 0], [1, 1], [0, 1]);
        addCollider(...s.world(q * 3.65, (z + b) / 2), 1.5 * M, (b - z + .1) * M, s.rot, (Math.min(y, yb) - .5) * M, (Math.max(y, yb) + 2.8) * M, 'thin');
      });
    }
    deck.mesh(s, floor); white.mesh(s, pale); net.mesh(s, iron).castShadow = false;
    platform(s, E + 3, (x, z) => Math.abs(x) < 3.4 ? H(z) : 0);
    addCollider(B.x, B.z, 6 * M, 2 * (BR.foot - .4) * M, s.rot, -.1, (BR.low + .7) * M, 'zina');
  }
  for (const S of strips.values()) { const m = S.mesh(world, iron); m.castShadow = false; m.geometry.computeBoundingSphere(); cullables.push({ mesh: m, x: S.x, z: S.z / S.k0, far: 420 }); }
}

/* ═══ Qirg'iz yop qirg'oqlari: oq bordyur ustida sharli past panjara, tuproq nishab, sariq quvur, poyasi oqlangan daraxtlar ═══ */
function buildYop() {
  const low = quality.tex < 1, world = new Site(0, 0, 0), R = makeRng(41), WET = 1.7, BED = 2.35, KERB = .26, HI = 1.05, STEP = 2.5;
  // Bitta surat: pastda oq bo'yoqli beton, o'rtada nishab, tepada barg to'kilgan tuproq
  const paint = cellTexture(256, 512, 1, 1, (g, w, h) => {
    const r = makeRng(19), Y = v => (1 - v) * h, dots = (n, v0, v1, cols, a, b) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[(r() * cols.length) | 0]; g.fillRect(r() * w, lerp(Y(v1), Y(v0) - b, r()), a + r() * b, a + r() * b * .7); } };
    g.fillStyle = '#fbf8f1'; g.fillRect(0, Y(.14), w, h); dots(420, 0, .13, ['#d8cdba', '#c9bba6', '#ece5d8', '#b7a893'], 1, 4);
    const s = g.createLinearGradient(0, Y(.58), 0, Y(.14)); for (const [k, c] of [[0, '#4f3d2c'], [.035, '#7d6248'], [.1, '#cfae8b'], [.35, '#dabb9a'], [.6, '#c9a783'], [.75, '#94795c'], [1, '#6d5b46']]) s.addColorStop(k, c); g.fillStyle = s; g.fillRect(0, Y(.58), w, h * .44);
    dots(900, .3, .57, ['rgba(236,212,184,.55)', 'rgba(176,140,106,.5)', 'rgba(150,116,86,.4)'], 2, 7);
    for (let i = 0; i < 44; i++) { const x = r() * w, y = lerp(Y(.52), Y(.3), r()), a = 8 + r() * 22; for (const o of [0, -w, w]) { g.fillStyle = `rgba(${i % 2 ? '150,118,88' : '232,208,180'},${.12 + r() * .14})`; g.beginPath(); g.ellipse(x + o, y, a, a * .5, r() - .5, 0, 7); g.fill(); } }      // o'nqir-cho'nqir dog'lar
    g.fillStyle = '#cdae8b'; g.fillRect(0, 0, w, Y(.58)); dots(700, .59, 1, ['#bf9d78', '#d9bd9c', '#b08e6a'], 2, 7); dots(420, .59, 1, ['#a8792f', '#8a6a34', '#c39a3f', '#7d8240', '#94602c'], 2, 4);
  });
  const net = cellTexture(512, 256, 1, 1, (g, w, h) => {
    const y = v => (1 - v) * h, top = u => .97 - .25 * (1 - (2 * u - 1) ** 2), iron = '#6e6257'; g.strokeStyle = g.fillStyle = iron;
    for (let i = 1; i < 22; i++) { const u = i / 22, t = y(top(u)); g.fillRect(u * w - 2.5, t, 5, y(.05) - t); }
    g.fillRect(0, y(.08), w, 7); for (const x of [0, w - 9]) g.fillRect(x, 0, 9, h);
    g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(i / 24 * w, y(top(i / 24) - .09)); g.stroke();
    g.lineWidth = 5; for (const [a, b] of [[84, .33], [58, .21]]) { g.beginPath(); g.ellipse(w / 2, y(.06), a, b * h, 0, Math.PI, 0); g.stroke(); }
  });
  const V = new THREE.MeshLambertMaterial({ vertexColors: true, map: paint, ...PAINTS }), iron = new THREE.MeshLambertMaterial({ map: net, transparent: true, alphaTest: .08, side: THREE.DoubleSide });
  const rust = '#75685c', tube = (r0, r1, y0, y1, n, color, x = 0) => ({ geo: new THREE.CylinderGeometry(r1, r0, y1 - y0, n, 1, true), m: mat4(x, (y0 + y1) / 2, 0), color });
  PRIMS.yoppost = mergeGeo([tube(.066, .06, 0, 1.12, low ? 4 : 7, rust), ...(low ? [] : [tube(.085, .085, 1.08, 1.14, 7, '#6a5e53')]), { geo: new THREE.IcosahedronGeometry(.115, low ? 0 : 1), m: mat4(0, 1.21, 0), color: '#84766a' }]); FAR.yoppost = low ? 95 : 170;
  {
    const oq = '#eeebe3', bark = '#6f604e', n = low ? 5 : 7, arm = (a, y0, y1, d, r) => bone([Math.sin(a) * .08, y0, Math.cos(a) * .08], [Math.sin(a) * d, y1, Math.cos(a) * d], r, r * .55, bark, {}, low ? 3 : 5);
    PRIMS.yoptana = mergeGeo([tube(.2, .165, -.5, 1.35, n, oq), tube(.165, .14, 1.35, 2.5, n, bark), arm(.4, 2.3, 4.6, 1.3, .1), arm(2.6, 2.2, 4.3, 1.4, .1), arm(4.6, 2.4, 5, 1, .09)]); LOD.yoptana = mergeGeo([tube(.2, .165, -.5, 1.35, 4, oq), tube(.165, .1, 1.35, 4.4, 4, bark)]); FAR.yoptana = 260;
    const full = [[0, 5.9, 0, 4.3, 3.5], [1.45, 4.9, .8, 3.2, 2.7], [-1.4, 4.6, -.7, 3.3, 2.8], [.5, 5.2, -1.6, 3, 2.7], [-.6, 5.4, 1.6, 3.1, 2.6]], lite = [[0, 5.7, 0, 4.7, 3.8], [1.35, 4.8, .7, 3.5, 2.9], [-1.3, 4.7, -.8, 3.6, 3]];
    PRIMS.yopshox = foliage.clump(1, 1, low ? lite : full); LOD.yopshox = foliage.clump(0, 1.09, low ? [[-.3, 5.6, -.2, 4.7, 3.8], [1.4, 4.7, .7, 3.6, 3]] : full); foliage.dress('yopshox', () => foliage.cards((low ? lite : full).map(([x, y, z, d, e]) => [x, y, z, d, e, d]), low ? 17 : 14, 1.9, 1, 12), 5.2 * M);
  }
  const LEAF = ['#68803f', '#737f42', '#5f763b', '#7f8748', '#918d50', '#6f8042', '#576d38'];
  const sheets = new Map(), of = (x, kind) => { const key = Math.floor(x / CHUNK) + kind; return sheets.get(key) ?? sheets.set(key, Object.assign(new Sheet(), { kind, z: 0, k: new THREE.Color('#ffffff'), n0: 0 })).get(key); };
  const seen = (S, x, z) => { S.x = ((S.x ?? 0) * S.n0 + x) / (S.n0 + 1); S.z = (S.z * S.n0 + z) / ++S.n0; };
  for (const { rows, side } of YOP.parts) {
    /* Nishab: panjara tagidan tuproq tokcha, keyin tik qirg'oq, suv va tub */
    const cut = rows.map((r, i) => [-1, 1].map(q => {
      const t = r.t[q > 0 ? 1 : 0] / M, h = r.h / M, free = t - h, wave = i && i < rows.length - 1 ? Math.sin(r.p[0] * 1.7 + q) * .16 + Math.sin(r.p[0] * .61 - q * 2) * .14 : 0, e = h + clamp(Math.min(2.6, free * .62) + wave, .2, free - .1), b = Math.max(.08, h - (e - h) * .45);
      const P = (d, y) => [r.p[0] / M + r.n[0] * q * d, y, r.p[1] / M + r.n[1] * q * d]; return { P, t, e, top: P(t, -.08), brow: P(e, -.38 + wave * .4), bed: P(b, -BED), w: t - e, l: Math.hypot(e - b, BED - .4) };
    }));
    for (let i = 1, run = 0; i < rows.length; i++) {
      const a = cut[i - 1], b = cut[i], L = Math.hypot(b[0].top[0] - a[0].top[0], b[0].top[2] - a[0].top[2]), S = of(rows[i].p[0], 'V').color('#ffffff'), u0 = run / 5, u1 = (run += L) / 5; seen(S, ...rows[i].p);
      a.forEach((A, k) => { const B = b[k]; S.to(0, 1, 0); S.quad(A.top, B.top, B.brow, A.brow, [u0, .98], [u1, .98], [u1, .98 - Math.min(.38, B.w * .1)], [u0, .98 - Math.min(.38, A.w * .1)]).quad(A.brow, B.brow, B.bed, A.bed, [u0, .575], [u1, .575], [u1, .15], [u0, .15]);
        if (k) return; S.color('#dfc06c');       // sariq quvur shimoliy tokcha chetida
        const ring = (c, f) => { const o = c.P(c.e + .1, 0), n = c.P(c.e + 1.1, 0), y = c.brow[1] + .2; return [o[0] + (n[0] - o[0]) * Math.cos(f) * .16, y + Math.sin(f) * .16, o[2] + (n[2] - o[2]) * Math.cos(f) * .16]; }, F = low ? [3.6, 2.2, 1, -.4] : [4, 3.2, 2.4, 1.6, .8, 0, -.8];
        for (let j = 1; j < F.length; j++) S.to(0, Math.sin((F[j] + F[j - 1]) / 2), 0).quad(ring(A, F[j - 1]), ring(B, F[j - 1]), ring(B, F[j]), ring(A, F[j]), [u0, .06], [u1, .06], [u1, .03], [u0, .03]); S.color('#ffffff');
      });
    }
    /* Ikki boshidagi tik beton devor va quvur og'zi */
    for (const [c, q, r] of [[cut[0], 1, rows[0]], [cut.at(-1), -1, rows.at(-1)]]) {
      const S = of(rows[q > 0 ? 1 : rows.length - 1].p[0], 'V'), N = c[0].P(c[0].t, 0), Z = c[1].P(c[1].t, 0), out = [r.n[1] * q, -r.n[0] * q], w = c[0].t + c[1].t, m = r.h / M * .75; S.to(out[0], 0, out[1]);
      const at = (d, y, f = 0) => [r.p[0] / M + r.n[0] * d + out[0] * f, y, r.p[1] / M + r.n[1] * d + out[1] * f];
      S.color('#c4b8a4').quad([N[0], -BED, N[2]], [Z[0], -BED, Z[2]], [Z[0], 0, Z[2]], [N[0], 0, N[2]], [0, .02], [w / 5, .02], [w / 5, .12], [0, .12]);
      S.color('#2a2723').quad(at(-m, -BED, .04), at(m, -BED, .04), at(m, -.95, .04), at(-m, -.95, .04), [0, .05], [.1, .05], [.1, .06], [0, .06]); S.to(0, 0, 0).color('#ffffff');
    }
    /* Bordyur, panjara va to'siq: to'rt tomon */
    const [A, B] = side, loop = [...A, ...[...B].reverse()], area = signedArea(loop) > 0 ? 1 : -1, n = loop.length, norm = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l * area, -(b[0] - a[0]) / l * area]; };      // tashqariga
    const off = d => loop.map((p, i) => { const u = norm(loop[(i + n - 1) % n], p), v = norm(p, loop[(i + 1) % n]), k = d * M / Math.max(.4, 1 + u[0] * v[0] + u[1] * v[1]); return [(p[0] + (u[0] + v[0]) * k) / M, (p[1] + (u[1] + v[1]) * k) / M]; }), O = off(.17), I = off(-.17);
    for (let i = 0, run = 0; i < n; i++) {
      const j = (i + 1) % n, a = loop[i], b = loop[j], u = norm(a, b), L = Math.hypot(b[0] - a[0], b[1] - a[1]), K = Math.max(1, Math.ceil(L / 60)), u0 = run / 3, u1 = (run += L / M) / 3;
      for (let k = 0; k < K; k++) {               // uzun bo'lak o'z chunkiga bo'linadi
        const f = k / K, g = (k + 1) / K, P = (Q, t, y) => [lerp(Q[i][0], Q[j][0], t), y, lerp(Q[i][1], Q[j][1], t)], S = of(lerp(a[0], b[0], (f + g) / 2), 'V').color('#ffffff'), v = lerp(u0, u1, f), w = lerp(u0, u1, g);
        S.to(u[0], 0, u[1]).quad(P(O, f, 0), P(O, g, 0), P(O, g, KERB), P(O, f, KERB), [v, .01], [w, .01], [w, .06], [v, .06]).to(0, 1, 0).quad(P(O, f, KERB), P(O, g, KERB), P(I, g, KERB), P(I, f, KERB), [v, .06], [w, .06], [w, .12], [v, .12]).to(-u[0], 0, -u[1]).quad(P(I, f, -.35), P(I, g, -.35), P(I, g, KERB), P(I, f, KERB), [v, .01], [w, .01], [w, .1], [v, .1]).to(0, 0, 0);
      }
      const T = 1.1, o = T / 2 - .17 * M; addCollider((a[0] + b[0]) / 2 - u[0] * o, (a[1] + b[1]) / 2 - u[1] * o, L + .1, T, -Math.atan2(b[1] - a[1], b[0] - a[0]), -.5, 2.8 * M, 'thin');
    }
    const walk = (pts, step, put, ends = 1) => {   // chiziq bo'ylab teng qadamda
      const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const N = Math.max(1, Math.round(c.at(-1) / step)), P = s => { let i = 1; while (i < c.length - 1 && c[i] < s) i++; const t = (s - c[i - 1]) / (c[i] - c[i - 1] || 1); return [lerp(pts[i - 1][0], pts[i][0], t), lerp(pts[i - 1][1], pts[i][1], t)]; };
      for (let k = 0; k < N + ends; k++) put(P(k / N * c.at(-1)), P(Math.min(k + 1, N) / N * c.at(-1)), k < N);
    };
    for (const line of [A, [A.at(-1), B.at(-1)], [...B].reverse(), [B[0], A[0]]]) walk(line, STEP * M, (p, q) => {
      putInstance('yoppost', mat4(p[0], KERB * M, p[1], M, M, M, 0, Math.atan2(q[0] - p[0], q[1] - p[1])), '#ffffff', { mat: 'lamp', shadow: !low });
      const S = of((p[0] + q[0]) / 2, 'net'); seen(S, ...p); S.quad([p[0] / M, KERB, p[1] / M], [q[0] / M, KERB, q[1] / M], [q[0] / M, KERB + HI, q[1] / M], [p[0] / M, KERB + HI, p[1] / M], [0, 0], [1, 0], [1, 1], [0, 1]);
    }, 0);
    /* Daraxtlar: Ma'mun ro'parasida zichroq */
    side.forEach((line, k) => walk(line, 6.4 * M, ([x, z], b, inner) => {
      const near = Math.abs(x + 115) < 90; if (!inner || Math.min(Math.abs(x - line[0][0]), Math.abs(x - line.at(-1)[0])) < 5 * M || R() > (near ? .82 : .5)) return; const r = rows.reduce((m, q) => (Math.abs(q.p[0] - x) < Math.abs(m.p[0] - x) ? q : m)), d = (.7 + R() * .5) * M * (k ? -1 : 1), s = .82 + R() * .42, yaw = R() * 6.3, X = x + (R() - .5) * 2.4 * M + r.n[0] * d, Z = z + r.n[1] * d;
      if (Math.abs(X) > 700) return; const m = mat4(X, -.22 * M, Z, s * M, s * M * (.92 + R() * .2), s * M, (R() - .5) * .12, yaw, (R() - .5) * .12); putInstance('yoptana', m, '#ffffff', { mat: 'lamp' }); putInstance('yopshox', m, LEAF[(R() * LEAF.length) | 0], { mat: 'barg' });
    }));
  }
  for (const S of sheets.values()) { const m = S.mesh(world, S.kind === 'V' ? V : iron); m.renderOrder = S.kind === 'V' ? 1 : 0; m.castShadow = false; m.geometry.computeBoundingSphere(); cullables.push({ mesh: m, x: S.x, z: S.z, far: S.kind === 'V' ? 1e9 : low ? 150 : 420 }); }
}

