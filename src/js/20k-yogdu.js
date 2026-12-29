/* ════════════════════════════════════════════════════════════════════
   8q. Yog'du ko'chasi: Amir Temur bog'i chorrahasidan kanal bo'yigacha — ko'chadan olingan surat bo'yicha.
   Har tomonga uch polosa, o'rtada past beton to'siq; chetda maysa, ko'chat va temir panjara; oq ustunlarda qo'sh chiroq
   va trolleybus simlari. Bo'ylama masofa birlikda (s), ko'ndalang masofa o'rta chiziqdan metrda (o)
   ════════════════════════════════════════════════════════════════════ */
const YOGDU = {
  uchlar: [],                                      // to'siqning uchlari: [x, z, qaragan tomoni] — «o'ngdan aylanib o'ting» belgisi uchun
  axis: 5.45, half: 5.1, curb: .35, verge: 3, pole: 11.6, wire: 8.25, reach: 3.35, step: 30,      // qatnov o'qi, yarim eni, hoshiya, maysa, ustun, sim, kronshteyn, ustunlar orasi
  // O'rta chiziq (dunyo o'lchovida): kanal bo'yidan Xalq Banki chorrahasigacha, undan Amir Temur bog'i chorrahasigacha
  mid: [
    [[-327.74, -115.36], [-313.47, -136.78], [-304.01, -150.4], [-291.03, -169.69], [-274.76, -192.8], [-273.23, -195.35], [-267.18, -206.12], [-265.96, -208.87], [-262.37, -217.69], [-261.66, -219.61], [-260.78, -222.35], [-258.21, -231.02], [-257.45, -233.87], [-254.43, -247.96], [-250.41, -266.04], [-240.73, -307.86], [-235.01, -331.7], [-227, -367.3], [-225.14, -376.05]],
    [[-225, -376.65], [-221.99, -394.22], [-221.41, -396.49], [-219.81, -401.94], [-218.59, -405.02], [-215.65, -411.52], [-214.69, -413.47], [-213.6, -415.36], [-208.4, -423.8]]],
  /* Ko'cha bo'yidagi uylar: ring — xaritadagi iz, qirralar tashqaridan qaraganda chapdan o'ngga yuradi;
     tur — har qirra: f — ko'cha tomoni (do'konlar), o — orqa, y — yon devor, reklama raqami bilan;
     joy — avtoturargoh: qaysi qirra oldida va qirra bo'ylab qayerdan qayergacha (metrda) */
  uylar: [
    { ring: [[-286.67, -207.11], [-270.23, -231.48], [-274.13, -234.11], [-290.57, -209.74]], tur: ['f', 'y1', 'o', 'y0'], joy: [0, 3, 27.3] },
    { ring: [[-296.64, -182.8], [-284.66, -201.25], [-288.52, -203.76], [-300.5, -185.31]], tur: ['f', 'y2', 'o', 'y1'], joy: [0, 4, 58] },
    { ring: [[-262, -187.7], [-251.3, -203.9], [-238.7, -208.6], [-240.4, -213.1], [-254.3, -207.9], [-265.9, -190.3]], tur: ['o', 'o', 'y3', 'f', 'f', 'y1'], joy: [4, 2, 23.6] },
    { ring: [[-287.7, -130.6], [-289.6, -143.2], [-278.3, -160.2], [-282.5, -163], [-294.4, -145], [-292, -129.9]], tur: ['o', 'o', 'y0', 'f', 'f', 'y2'], joy: [3, 3, 57] },
  ],
};
/* Yer qatlamlari: och kulrang asfalt (ikki xil tusda), yoriqlar, maysa, uylar oldidagi sahn */
function layYogdu({ road, crack, lawn }) {
  const Y = YOGDU, r = makeRng(219), low = quality.tex < 1;
  const tekis = d => ({ quad: (a, b, c, e) => d.quad(a, b, c, e) }), [base, tone, grass] = [road[0], road[1], lawn].map(tekis);      // naqsh cho'zilmasin: koordinata yerdan olinadi
  for (const pts of Y.mid) {
    const l = lane(pts); l.strip(base, 0, l.len, -Y.axis, Y.axis, 0, 1);
    for (const s of [-1, 1]) {
      const at = (d, a, b, i, o) => l.strip(d, a, b, s * (Y.axis + i), s * (Y.axis + o), 0, 1); at(tone, 0, l.len, .25, Y.half); at(grass, 0, l.len, Y.half, Y.half + Y.curb + Y.verge);
      // Polosalar chokidagi uzun yoriq va undan ajragan mayda yoriqlar
      const line = (s0, o0, n, dir, w) => { let [a, o] = [s0, o0]; for (let i = 0; i < n && a < l.len; i++) { const b = a + (.3 + r() * .6) * M, q = clamp(o + dir * r() * .4 + (o0 - o) * .12 + (r() - .5) * .20, -4.8, 4.8), e = w * (.6 + r() * .8) / 2, P = (a, o) => { const [x, z, dx, dz] = l.point(Math.min(a, l.len)), k = s * (Y.axis + o) * M; return [x - dz * k, z + dx * k]; }; crack.quad(P(a, o - e), P(b, q - e), P(b, q + e), P(a, o + e)); a = b; o = q; } return a; };
      for (let a = r() * 4; a < l.len;) { a = line(a, .25, (low ? 14 : 24) + r() * 50, 0, .034); if (r() < .8 && !low) line(a - r() * 5, .3, 7 + r() * 12, r() < .5 ? 1 : -1, .022); a += (2 + r() * 14) * M; }
      if (!low) for (let a = 3; a < l.len; a += (12 + r() * 26) * M) line(a, r() * 9 - 4.5, 6 + r() * 12, (r() - .5) * 1.6, .02);
    }
  }
}
/* Uylar oldidagi sahn, avtoturargoh va joy chiziqlari */
const joyAt = ({ ring, joy: [i, t0, t1] }) => { const p = ring[i], q = ring[(i + 1) % ring.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; return { t0, n: Math.floor((t1 - t0) / 2.7), d, at: (t, o) => [p[0] + (d[0] * t - d[1] * o) * M, p[1] + (d[1] * t + d[0] * o) * M] }; };
function sahnYogdu({ plaza, tosh, paint }) {
  for (const u of YOGDU.uylar) {
    u.ring.forEach((p, i) => { if (u.tur[i] === 'o') return; const q = u.ring[(i + 1) % u.ring.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), d = (u.tur[i] === 'f' ? 5.4 : 2) * M / L, nx = -(q[1] - p[1]) * d, nz = (q[0] - p[0]) * d; plaza.poly([p, q, [q[0] + nx, q[1] + nz], [p[0] + nx, p[1] + nz]]); });
    const { t0, n, at } = joyAt(u), box = (a, b, c, d) => [at(a, c), at(b, c), at(b, d), at(a, d)]; tosh.poly(box(t0, t0 + n * 2.7, 5.4, 10.6)); for (let i = 0; i <= n; i++) paint.poly(box(t0 + i * 2.7 - .06, t0 + i * 2.7 + .06, 5.6, 10.4));
  }
}
function parkYogdu() {
  const r = makeRng(233), C = { x: -278, z: -185, rot: 0 }, cars = [], nomlar = ['Cobalt', 'Gentra', 'Nexia', 'Cobalt', 'Spark'];
  for (const u of YOGDU.uylar) { const { t0, n, d, at } = joyAt(u); for (let i = 0; i < n; i++) if (r() < .5) { const [x, z] = at(t0 + (i + .5) * 2.7 + r() * .3 - .15, 7.9 + r() * .4), out = r() < .3 ? 1 : -1; cars.push([(x - C.x) / M, (z - C.z) / M, Math.atan2(-d[1] * out, d[0] * out) / DEG, nomlar[r() * 5 | 0], r() * 4 | 0]); } }
  CITY_CONFIG.traffic.parked.push({ at: C, cars });
}
function buildYogdu() {
  const Y = YOGDU, low = quality.tex < 1, r = makeRng(223), HW = TRL.wire, walks = ROADS.filter(q => q.cls === 7 || q.cls === 9), wires = [], green = ['#6f8f42', '#7f9c4b', '#5f8440', '#86a04a'];
  const near = walks.filter(q => q.pts.some(p => Y.mid.some(m => m.some(c => Math.hypot(p[0] - c[0], p[1] - c[1]) < 40))));
  const foot = (x, z) => { let D = 1e9; for (const q of near) for (let i = 1; i < q.pts.length; i++) { const [a, b] = [q.pts[i - 1], q.pts[i]], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); D = Math.min(D, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) / M - q.w / 2); } return D; };
  const mesh = (pos, uv, mat, far, name, shadow) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat), c = g.boundingSphere.center; m.name = name; m.castShadow = shadow; m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); cullables.push({ mesh: m, x: c.x, z: c.z, far });
  };

  /* Beton to'siq: usti och, yoni dog'li, har ikki metrda chok */
  const beton = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: cellTexture(low ? 128 : 256, low ? 256 : 512, 1.6, 4, (g, w, h) => {
    const k = w / 1.6, q = makeRng(31); g.scale(k, h / 4); g.fillStyle = '#b4b0a6'; g.fillRect(0, 0, 1.6, 4); g.fillStyle = '#dedbd1'; g.fillRect(.5, 0, .6, 4);
    for (let i = 0; i < 420; i++) { g.fillStyle = q() < .5 ? 'rgba(255,255,250,.10)' : 'rgba(60,56,50,.09)'; g.fillRect(q() * 1.6, q() * 4, .02 + q() * .10, .03 + q() * .3); }
    for (const x of [0, 1.42]) { g.fillStyle = 'rgba(64,58,50,.38)'; g.fillRect(x, 0, .18, 4); } for (let i = 0; i < 40; i++) { const a = q() < .5; g.fillStyle = `rgba(58,52,46,${.08 + q() * .16})`; g.fillRect(a ? .1 : 1.1, q() * 4, .4, .02 + q() * .10); }
    g.fillStyle = 'rgba(40,36,32,.75)'; for (const y of [0, 2]) g.fillRect(0, y, 1.6, .025); g.fillStyle = 'rgba(70,64,56,.45)'; g.fillRect(.49, 0, .02, 4); g.fillRect(1.09, 0, .02, 4);
  }) });
  /* Panjara: ikki sim va tik chiviqlar, bir katagi 2,4 metr */
  const FH = 1.1, temir = new THREE.MeshLambertMaterial({ map: cellTexture(low ? 128 : 256, low ? 64 : 128, 2.4, FH, (g, w, h) => { g.scale(w / 2.4, h / FH); g.clearRect(0, 0, 3, 2); g.fillStyle = '#c9cecf'; for (let x = .15; x < 2.35; x += .15) g.fillRect(x - .013, .08, .026, 1.0); for (const y of [.10, .55, .96]) g.fillRect(0, y, 2.4, .04); g.fillStyle = '#e4e7e6'; g.fillRect(0, 0, .035, 2); g.fillRect(2.365, 0, .035, 2); }), transparent: true, alphaTest: .06, depthWrite: false, forceSinglePass: true, side: THREE.DoubleSide, emissive: '#22282b' });

  /* Ustun: +X — yo'lak, −X — qatnov tomon. Tepada qo'sh chiroq, o'rtada sim ko'targan kronshteyn */
  const iron = '#f3f3ee', bx = (w, h, d, x, y, z, c = iron, rz = 0) => ({ geo: new THREE.BoxGeometry(w, h, d), m: mat4(x, y, z, 1, 1, 1, 0, 0, rz), color: c });
  PRIMS.yustun = mergeGeo([
    { geo: new THREE.CylinderGeometry(.11, .17, 9.4, 8), m: mat4(0, 4.7, 0), color: iron }, { geo: new THREE.CylinderGeometry(.27, .30, .28, 8), m: mat4(0, .14, 0), color: '#b9b7ae' },
    ...[-1, 1].flatMap(s => [bx(1.7, .07, .07, s * .82, 9.62, 0, iron, s * .30), bx(.78, .11, .28, s * 1.95, 9.9, 0, '#c6cbcd', s * .10)]),
    bx(Y.reach + .75, .09, .09, -(Y.reach + .75) / 2, HW + .34, 0), bx(3.3, .035, .035, -1.6, HW + .98, 0, '#d9dbd8', .36), ...[-1, 1].flatMap(s => [bx(.05, .34, .05, -Y.reach + s * TRL.gap, HW + .16, 0, '#3a2c26'), bx(.12, .07, .12, -Y.reach + s * TRL.gap, HW + .28, 0, '#5a6166')]),
  ]).scale(M, M, M); FAR.yustun = 320;

  const chains = Y.mid.map(pts => {
    const l = lane(pts), at = (s, o) => { const [x, z, dx, dz] = l.point(clamp(s, 0, l.len)); return [x - dz * o * M, z + dx * o * M, dx, dz]; };
    // Zebralar: to'siq va panjara ulardan narida tugaydi
    let S0 = 6 * M, S1 = l.len - 6 * M; for (const J of SIGNALS) for (const { at: leg, zd, end } of J.legs) { const { x, z } = leg(zd); let D = 1e9, s = 0; for (let a = 0; a <= l.len; a += .1) { const [px, pz] = l.point(a), d = Math.hypot(px - x, pz - z); if (d < D) { D = d; s = a; } } if (D > 6.2 * M || !end) continue; if (s < l.len / 2) S0 = Math.max(S0, s + 2.5 * M); else S1 = Math.min(S1, s - 2.5 * M); }
    return { l, at, S0, S1 };
  });
  const last = {};
  for (const { l, at, S0, S1 } of chains) {
    /* To'siq */
    const prof = [[-.31, 0], [-.27, .40], [-.21, .47], [.21, .47], [.27, .40], [.31, 0]], us = [0, .42, .5, 1.1, 1.18, 1.6];
    for (let a = S0; a < S1 - .5; a += 60) {
      const b = Math.min(S1, a + 60), pos = [], uv = [], put = (p, y, u, v) => { pos.push(p[0], y * M, p[1]); uv.push(u, v); };
      for (let i = 1; i < prof.length; i++) l.strip({ quad(A, B, C, D, ua, ub, uc, ud) { const [y0, y1, u0, u1] = [prof[i - 1][1], prof[i][1], us[i - 1], us[i]], V = YOLAK.V; put(A, y0, u0, ua[1] * V); put(B, y0, u0, ub[1] * V); put(C, y1, u1, uc[1] * V); put(A, y0, u0, ua[1] * V); put(C, y1, u1, uc[1] * V); put(D, y1, u1, ud[1] * V); } }, a, b, prof[i - 1][0], prof[i][0], 0, 1);
      for (const s of [a === S0 ? S0 : null, b === S1 ? S1 : null]) if (s !== null) for (let i = 1; i < prof.length - 1; i++) for (const k of [0, i, i + 1]) put(at(s, prof[k][0]), prof[k][1], .55 + prof[k][0], prof[k][1]);
      mesh(pos, uv, beton, 420, 'tosiq', false);
    }
    for (const [s, k] of [[S0 + .4 * M, -1], [S1 - .4 * M, 1]]) { const [x, z, dx, dz] = at(s, 0); Y.uchlar.push([x, z, dx * k, dz * k]); }
    for (let a = S0; a < S1 - .05;) { const b = Math.min(S1, a + 7), [x, z] = at(a, 0), [u, w] = at(b, 0); addCollider((x + u) / 2, (z + w) / 2, Math.hypot(u - x, w - z), .56 * M, -Math.atan2(w - z, u - x), -.1, .5 * M, 'thin'); a = b; }

    for (const side of [-1, 1]) {
      const edge = Y.axis + Y.half + Y.curb, P = (s, o) => at(s, side * o), F = [], n = Math.floor((S1 - S0) / (2.4 * M));
      /* Panjara chizig'i: maysaning tashqi cheti, yo'lak yaqin kelgan joyda ichkariroq; ko'cha va yo'lak kesib o'tgan joyda ochiq */
      for (let i = 0; i <= n; i++) { const s = S0 + i * 2.4 * M; let got = 0; for (let o = edge + Y.verge - .1; o > edge + .7 && !got; o -= .2) { const [x, z] = P(s, o); if (!onAsphalt(x, z, .9 * M) && foot(x, z) > .32 && !pushOut(x, z, .25 * M, 0, 2 * M).hit) got = o; } const [x, z] = P(s, edge + .6); F.push(onAsphalt(x, z, .9 * M) && [-1, 1].some(d => { const [a, b] = P(s, edge + .6 + d * .001); let k = 0; onAsphalt.over(a, b, q => { k ||= !q.verge; }); return k; }) ? 0 : got); }
      for (let k = 0; k < 2; k++) for (let i = 1; i < n; i++) if (F[i] && F[i - 1] && F[i + 1]) F[i] = Math.min(F[i], (F[i - 1] + F[i + 1]) / 2 + .1);
      for (let a = 0; a <= n;) { let b = a; while (b <= n && F[b]) b++; if (b - a < 6) F.fill(0, a, b); a = b + 1; }      // kalta bo'laklar kerak emas
      let pos = [], uv = []; const flush = () => { if (pos.length) mesh(pos, uv, temir, low ? 130 : 230, 'panjara', false); pos = []; uv = []; };
      for (let i = 0; i < n; i++) {
        if (F[i] && F[i + 1] && Math.abs(F[i] - F[i + 1]) < 1.2) {
          const s = S0 + i * 2.4 * M, [a, b] = P(s, F[i]), [c, d] = P(s + 2.4 * M, F[i + 1]); for (const [x, y, z, u] of [[a, 0, b, 0], [c, 0, d, 2.4], [c, FH, d, 2.4], [a, 0, b, 0], [c, FH, d, 2.4], [a, FH, b, 0]]) { pos.push(x, y * M, z); uv.push(u, y); }
          addCollider((a + c) / 2, (b + d) / 2, Math.hypot(c - a, d - b), .12 * M, -Math.atan2(d - b, c - a), -.1, FH * M, 'thin');
        }
        if (i % 60 === 59) flush();
      } flush();
      /* Ko'chatlar */
      for (let i = 1, s = S0 + 3 * M; s < S1 - 2 * M; s += (low ? 8 : 4.6) * M * (.8 + r() * .4), i++) {
        const f = F[Math.round((s - S0) / (2.4 * M))]; if (!f || f < edge + 1.5) continue; const o = lerp(edge + .75, f - .7, .3 + r() * .5), [x, z] = P(s, o); if (onAsphalt(x, z, .8 * M) || foot(x, z) < .7) continue; const h = (i % 3 ? 1.3 + r() * .8 : 2.5 + r() * 1.1) * M, w = h * (i % 3 ? .62 : .46);
        putInstance('trunk', mat4(x, 0, z, .07 * M + h * .03, h * .55, .07 * M + h * .03, 0, i), '#75644e'); putInstance('crown', mat4(x, h * .66, z, w, h * .68, w, 0, i * 2.1), green[i % 4]);
      }
      /* Oq ustunlar */
      const K = Math.max(1, Math.round((S1 - S0 - 20 * M) / (Y.step * M))), poles = []; for (let i = 0; i <= K; i++) {
        let s = lerp(S0 + 10 * M, S1 - 10 * M, i / K), hit = true; for (const e of [0, 3, -3, 6, -6, 9, -9]) { const [x, z] = P(s + e * M, Y.pole); if (!onAsphalt(x, z, .5 * M) && foot(x, z) > .25) { s += e * M; hit = false; break; } } if (hit) continue;
        const [x, z, dx, dz] = P(s, Y.pole), ry = Math.atan2(-dx * side, -dz * side); putInstance('yustun', mat4(x, 0, z, 1, 1, 1, 0, ry), '#ffffff', { mat: 'lamp' }); addCollider(x, z, .4 * M, .4 * M, 0, -.1, 8 * M, 'thin'); poles.push(s);
        { const [a, b] = P(s, Y.pole + 1.9); nur.add(a, 9.8 * M, b, { r: 11, k: .7, halo: 2.4 }); }
      }
      /* Simlar: ustunda tarang, o'rtada sal osilgan */
      const run = poles.flatMap((s, i, a) => i ? [[(s + a[i - 1]) / 2, -.14], [s, 0]] : [[s, 0]]), W = run.map(([s, y]) => [-1, 1].map(g => { const [x, z] = P(s, Y.wire + g * TRL.gap); return [x, (HW + y) * M, z]; }));
      for (let i = 1; i < W.length; i++) for (const g of [0, 1]) wires.push(...W[i - 1][g], ...W[i][g]);
      if (last[side] && W.length) for (const g of [0, 1]) wires.push(...last[side][g], ...W[0][g]); last[side] = W.at(-1);      // chorraha ustidan narigi bo'lakka ulanadi
    }
  }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); g.computeBoundingSphere(); const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#33383b', transparent: true, opacity: .85 })), c = g.boundingSphere.center; m.name = 'sim'; m.matrixAutoUpdate = false; scene.add(m); cullables.push({ mesh: m, x: c.x, z: c.z, far: 460 }); }
  buildYogduUylar(); parkYogdu();
}
/* Reklama taxtalari: o'ylab topilgan e'lonlar */
const REKLAMA = [
  (g, w, h) => {                                   // yashil: telefondan to'lov
    const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#0e9a5b'); f.addColorStop(1, '#19b877'); g.fillStyle = f; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.arc(w * .70, h * .55, h * .52, 0, 7); g.fill();
    telefon(g, w * .72, h * .55, h * .80, .10, '#ffb32c', q => { q.fillStyle = '#fff'; q.beginPath(); q.arc(0, -h * .12, h * .10, 0, 7); q.fill(); q.fillStyle = '#0e9a5b'; q.font = `800 ${h * .13}px Rubik, sans-serif`; q.textAlign = 'center'; q.fillText("so'm", 0, h * .10); q.fillStyle = '#fff'; q.fillRect(-h * .13, h * .20, h * .26, h * .07); });
    g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = `800 ${h * .155}px Rubik, sans-serif`; g.fillText("TEZKOR", w * .06, h * .26, w * .46); g.fillText("TO'LOV", w * .06, h * .43, w * .46); g.fillStyle = '#ffe07a'; g.font = `600 ${h * .078}px Rubik, sans-serif`; g.fillText('telefoningizda', w * .06, h * .60, w * .44); g.fillStyle = '#0b7a47'; g.fillRect(w * .06, h * .72, w * .34, h * .13); g.fillStyle = '#fff'; g.fillText('0% komissiya', w * .08, h * .785, w * .30);
  },
  (g, w, h) => {                                   // ko'k: yangi smartfonlar
    const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#0c2f45'); f.addColorStop(.6, '#12708c'); f.addColorStop(1, '#3fb6cf'); g.fillStyle = f; g.fillRect(0, 0, w, h);
    for (const [x, a, c] of [[.60, -.16, '#7fd8ee'], [.80, .06, '#bfefff']]) telefon(g, w * x, h * .54, h * .82, a, c, q => { q.fillStyle = 'rgba(12,60,90,.55)'; for (const [u, v, s] of [[-.07, -.2, .06], [-.07, -.05, .045], [.06, -.2, .03]]) { q.beginPath(); q.arc(h * u, h * v, h * s, 0, 7); q.fill(); } });
    g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = `800 ${h * .14}px Rubik, sans-serif`; g.fillText('YANGI', w * .05, h * .30, w * .36); g.fillText('SMARTFON', w * .05, h * .46, w * .38); g.fillStyle = '#9fe6f5'; g.font = `600 ${h * .075}px Rubik, sans-serif`; g.fillText("12 oyga bo'lib to'lash", w * .05, h * .62, w * .36);
  },
  (g, w, h) => {                                   // sariq: qurilish mollari
    g.fillStyle = '#f5b51e'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0531f'; g.beginPath(); g.moveTo(w * .56, h); g.lineTo(w * .70, 0); g.lineTo(w, 0); g.lineTo(w, h); g.fill(); g.fillStyle = '#fff3d6'; g.beginPath(); g.moveTo(w * .70, h * .52); g.lineTo(w * .83, h * .26); g.lineTo(w * .96, h * .52); g.fill(); g.fillRect(w * .735, h * .52, w * .19, h * .28); g.fillStyle = '#8a2f10'; g.fillRect(w * .80, h * .60, w * .06, h * .20);
    g.fillStyle = '#4a2208'; g.textAlign = 'left'; g.font = `800 ${h * .16}px Rubik, sans-serif`; g.fillText('QURILISH', w * .05, h * .32, w * .52); g.fillText('MOLLARI', w * .05, h * .50, w * .50); g.font = `600 ${h * .08}px Rubik, sans-serif`; g.fillText("G'isht · sement · bo'yoq", w * .05, h * .70, w * .48);
  },
  (g, w, h) => {                                   // qizil: non va shirinliklar
    g.fillStyle = '#b3262e'; g.fillRect(0, 0, w, h); g.fillStyle = '#f7e3c0'; g.beginPath(); g.arc(w * .76, h * .52, h * .36, 0, 7); g.fill(); g.fillStyle = '#d89a4a'; g.beginPath(); g.arc(w * .76, h * .52, h * .31, 0, 7); g.fill(); g.fillStyle = '#f0c987'; g.beginPath(); g.arc(w * .76, h * .52, h * .18, 0, 7); g.fill(); g.fillStyle = '#a8662a'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(w * .76 + Math.sin(i * .524) * h * .11, h * .52 + Math.cos(i * .524) * h * .11, h * .012, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = `800 ${h * .17}px Rubik, sans-serif`; g.fillText('ISSIQ NON', w * .05, h * .36, w * .50); g.fillStyle = '#ffd98a'; g.font = `600 ${h * .09}px Rubik, sans-serif`; g.fillText('har kuni yangi', w * .05, h * .56, w * .44);
  },
];
function telefon(g, x, y, h, a, screen, draw) { const w = h * .50, R = h * .07; g.save(); g.translate(x, y); g.rotate(a); const box = (e, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(-w / 2 + e, -h / 2 + e, w - 2 * e, h - 2 * e, Math.max(1, R - e)); g.fill(); }; box(0, '#15181c'); box(h * .025, screen); draw(g); g.restore(); }
/* To'rt qavatli uylar: g'isht rang tasmalar orasida turtib chiqqan sariq-oq ustunlar, pastda do'konlar va jigarrang soyabon */
function buildYogduUylar() {
  const low = quality.tex < 1, q0 = makeRng(229), any = l => l[q0() * l.length | 0], G0 = 3.7, FL = 3.1, TOP = 13, AT = 14.1, B = 3.2, D = .55;
  const cream = '#f3e8d2', terra = '#c78c74', brown = '#4b2b22', frame = '#7a4a38', cell = { P: [14.8, 0, 6, 10.4], V0: [21.4, 0, B, 9.3], V1: [25.2, 0, B, 9.3], N: [36.4, 0, 6.4, G0], E: [36.4, 4.2, 3.2, G0], K: [36.4, 8.4, 6, .7], T: [43.4, 0, 6, 6], W: [50, 0, 2, 2] };
  for (let i = 0; i < 2; i++) { cell['C' + i] = [i * 3.7, 0, B, AT - G0]; cell['B' + i] = [7.4 + i * 3.7, 0, B, TOP - G0]; } for (let i = 0; i < 6; i++) cell['R' + i] = [29, i * 4.2, 6.4, G0]; const glow = [];
  const map = wallAtlas(cell, cream, into => {
    const wash = (r, w, h, c, a, b, n) => { r(c, -.3, -.3, w + .6, h + .6); for (let i = 0; i < n; i++) r(q0() < .5 ? a : b, q0() * w - .3, q0() * h, .3 + q0() * 1.4, .06 + q0() * .4); }, oq = (r, w, h) => wash(r, w, h, cream, 'rgba(255,255,255,.18)', 'rgba(150,120,80,.07)', w * h * 1.5), loy = (r, w, h) => wash(r, w, h, terra, 'rgba(255,205,180,.12)', 'rgba(110,50,30,.09)', w * h * 1.8);
    const glass = ['#30353c', '#3b434c', '#272b31', '#49535d'], warm = ['#ffd79c', '#f6c886', '#ffe6bd', '#d9b071'];
    const win = (r, n, x, y, w, h) => { r('rgba(70,40,20,.28)', x - .06, y - .14, w + .16, h + .18); r('#fbf4e4', x - .12, y - .12, w + .24, h + .24); r(frame, x - .02, y - .02, w + .04, h + .04); for (const k of [0, 1]) { r(any(glass), x + .05 + k * w / 2, y + .05, w / 2 - .09, h * .68); r(any(glass), x + .05 + k * w / 2, y + h * .75, w / 2 - .09, h * .25 - .05); } r('rgba(190,212,232,.18)', x + .05, y + h * .30, w - .1, h * .28); if (q0() < .5) r('rgba(238,230,212,.36)', x + .06, y + .06, w * (.2 + q0() * .2), h * .6); r('#e2d3b2', x - .16, y - .20, w + .32, .09); if (q0() < .5) glow.push([n, x + .05, y + .05, w - .1, h - .1, any(warm)]); };
    const cond = (r, x, y) => { r('rgba(60,40,20,.32)', x + .05, y - .07, .72, .48); r('#dcdcd7', x, y, .7, .46); r('#8f9290', x + .08, y + .07, .32, .32); };
    for (let i = 0; i < 2; i++) {
      into('C' + i, (r, w, h, g) => { oq(r, w, h); r('#e9dabb', 0, 0, .18, h); r('#e9dabb', w - .18, 0, .18, h); for (let f = 0; f < 3; f++) win(r, 'C' + i, .75, f * FL + .85, 1.7, 1.65); r('#dcc79f', .3, 9.05, w - .6, .1); g.fillStyle = '#d9b48c'; g.beginPath(); g.arc(w / 2, h - 9.35, .55, Math.PI, 0); g.fill(); g.fillStyle = cream; g.beginPath(); g.arc(w / 2, h - 9.35, .34, Math.PI, 0); g.fill(); });
      into('B' + i, (r, w, h) => { loy(r, w, h); for (let f = 0; f < 3; f++) { win(r, 'B' + i, i ? .55 : .85, f * FL + .85, i ? 2.1 : 1.5, 1.65); r('rgba(120,60,40,.35)', -.3, f * FL - .04, w + .6, .07); if (q0() < .3) cond(r, 2.35, f * FL + .25); } });
      into('V' + i, (r, w, h) => { oq(r, w, h); for (let f = 0; f < 3; f++) { win(r, 'V' + i, .9, f * FL + .85, 1.4, 1.6); if (q0() < .35) cond(r, 2.4, f * FL + .5); } });
    }
    into('P', oq); into('N', (r, w, h) => { wash(r, w, h, '#b9795f', 'rgba(255,215,190,.12)', 'rgba(80,30,20,.10)', 40); for (let y = .6; y < h; y += .6) r('rgba(80,36,24,.28)', -.3, y, w + .6, .03); r('#7d6f66', -.3, -.3, w + .6, .8); });
    into('E', (r, w, h) => { r('#b9795f', -.3, -.3, w + .6, h + .6); r('#7d6f66', -.3, -.3, w + .6, .8); r('#3a241c', .85, 0, 1.5, 2.35); r('#5a3a2c', .92, .05, .66, 2.2); r('#5a3a2c', 1.62, .05, .66, 2.2); r(brown, .5, 2.55, 2.2, .18); });
    /* Do'konlar */
    const nomi = [['SUPERMARKET', '#c8202c', '#ffffff'], ['MEBEL SALONI', '#ffffff', '#1f2a44'], ['TELEFON VA TEXNIKA', '#1f58b5', '#ffffff'], ['OPTIKA', '#ffffff', '#c01f5a'], ['MILLIY TAOMLAR', '#0c6b46', '#ffe9a8'], ['KIYIMLAR', '#22252b', '#f2c14e']];
    nomi.forEach(([t, bg, ink], i) => into('R' + i, (r, w, h, g) => {
      r('#8a5846', -.3, -.3, w + .6, h + .6); for (const [x, ww] of [[.2, 2.35], [3.85, 2.35]]) { r('#231a18', x - .06, .30, ww + .12, 2.3); r(any(['#4a565e', '#3d4850', '#56626a']), x, .36, ww, 2.18); r('rgba(214,228,238,.20)', x, 1.5, ww, .95); r(any(['#b98d5a', '#8fa0a8', '#a86a50', '#6f86a8']), x + .15, .4, ww * .36, .8); r(any(['#d8c9a0', '#7f9088', '#c08a70', '#c94a4a']), x + ww * .55, .4, ww * .34, .56); r('#e8e2d2', x + ww / 2 - .03, .36, .06, 2.18); glow.push(['R' + i, x, .36, ww, 2.18, '#ffe3b0']); }
      r('#201816', 2.72, 0, .96, 2.6); r('#5d6a72', 2.79, .08, .82, 1.8); r('#6d7b84', 2.79, 1.95, .82, .58); r('#d9d5c8', 3.42, .95, .05, .5); glow.push(['R' + i, 2.79, .08, .82, 1.8, '#ffdca6']);
      r(bg, .25, 2.78, 5.9, .76); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 .52px "Exo 2", Arial, sans-serif'; g.fillText(t, 3.2, h - 3.15, 5.5); glow.push(['R' + i, .25, 2.78, 5.9, .76, (bg === '#ffffff' ? '#ffe9c0' : bg) + '60']);
    }));
    into('K', (r, w, h) => { r('#efe2c6', -.3, -.3, w + .6, h + .6); r('#c98468', -.3, -.3, w + .6, .42); for (let x = .05; x < w; x += .5) r('#cdb68c', x, .22, .24, .18); r('#fdf6e6', -.3, .5, w + .6, .5); }); into('T', (r, w, h) => wash(r, w, h, '#96918a', 'rgba(255,255,255,.07)', 'rgba(30,26,22,.10)', 60)); into('W', (r, w, h) => r('#ffffff', -.3, -.3, w + .6, h + .6));
  });
  const lit = wallAtlas(cell, '#000000', into => { for (const [n, x, y, w, h, c] of glow) into(n, r => { r(c, x, y, w, h); if (w < 4.5) r('#0a0705', x + w / 2 - .035, y, .07, h); }); }, 64, low ? 768 : 1024), mat = new THREE.MeshLambertMaterial({ map, vertexColors: true, color: new THREE.Color(1.12, 1.12, 1.12), emissiveMap: lit, emissive: '#ffffff', emissiveIntensity: 0, userData: { tun: 'deraza' } });
  let v = 0;
  for (const { ring, tur } of YOGDU.uylar) {
    const X = ring.reduce((a, p) => a + p[0], 0) / ring.length, Z = ring.reduce((a, p) => a + p[1], 0) / ring.length, s = new Site(X, Z, 0), S = new Sheet(), { flat, loc, line, wall, slab } = edgeKit(wallKit(s, S, cell), X, Z);
    ring.forEach((p, i) => {
      const e = line(p, ring[(i + 1) % ring.length]), L = e.L, t = tur[i], cap = (a, b, o, y) => { wall(e, 'K', a, b, o, y, y + .7); slab(e, '#efe2c6', a, b, -.3, o, y, y + .7, '#d8c39a'); };
      if (t === 'f') {                             // navbat bilan: g'isht rang tasma va turtib chiqqan ustun
        const n = Math.max(3, Math.floor((L - B) / (2 * B)) * 2 + 1), m = (L - n * B) / 2;
        if (m > 0) for (const a of [0, L - m]) wall(e, 'P', a, a + m, 0, G0, TOP); for (let k = 0; k < n; k++) {
          const a = m + k * B; if (k % 2) { wall(e, 'B' + (v++ % 2), a, a + B, 0, G0, TOP); continue; }
          wall(e, 'C' + (v % 2), a, a + B, D, G0, AT); for (const [x, q] of [[a, 1], [a + B, 0]]) { const f = [e.at(x, 0, G0), e.at(x, D, G0), e.at(x, D, AT), e.at(x, 0, AT)]; flat('#e4d5b6', ...(q ? f : [f[1], f[0], f[3], f[2]])); } flat('#cdb994', e.at(a, 0, G0), e.at(a + B, 0, G0), e.at(a + B, D, G0), e.at(a, D, G0)); flat('#e4d5b6', e.at(a + B, -.3, TOP), e.at(a, -.3, TOP), e.at(a, -.3, AT), e.at(a + B, -.3, AT)); for (const [x, q] of [[a, 1], [a + B, 0]]) { const f = [e.at(x, -.3, TOP), e.at(x, 0, TOP), e.at(x, 0, AT), e.at(x, -.3, AT)]; flat('#e4d5b6', ...(q ? f : [f[1], f[0], f[3], f[2]])); }
          slab(e, '#f5ecd8', a - .14, a + B + .14, -.44, D + .16, AT, AT + .24, '#dcc9a2');
        }
        cap(0, L, .16, TOP); const c = Math.floor(L / 6.4), g = (L - c * 6.4) / 2; if (g > .02) for (const a of [0, L - g]) wall(e, 'N', a, a + g, 0, 0, G0); for (let k = 0; k < c; k++) wall(e, 'R' + (v = (v + 1 + (q0() * 2 | 0)) % 6), g + k * 6.4, g + k * 6.4 + 6.4, 0, 0, G0);
        slab(e, brown, Math.max(0, g) + .1, L - Math.max(0, g) - .1, 0, 1.5, G0 - .10, G0 + .14, '#3a2019'); for (let a = Math.max(0, g) + 3.2; a < L - 2; a += 12.8) { const [x, y, z] = e.at(a, 1.36, 0); s.put('box', x, 0, z, .10, G0 - .1, .10, '#5a382c'); }
      } else {
        const w = t[0] === 'y', n = w ? 0 : Math.floor(L / B), m = (L - n * B) / 2; if (w) wall(e, 'P', 0, L, 0, G0, TOP); else { for (const a of [0, L - m]) wall(e, 'P', a, a + m, 0, G0, TOP); for (let k = 0; k < n; k++) wall(e, 'V' + (v++ % 2), m + k * B, m + k * B + B, 0, G0, TOP); }
        cap(0, L, .16, TOP); let a = 0; while (a < L - .01) { const door = !w && a > 6 && (a / 3.2 | 0) % 6 === 3 && L - a > 3.2, b = Math.min(L, a + 3.2); wall(e, door ? 'E' : 'N', a, b, 0, 0, G0); a = b; }
        if (w) { const W = Math.min(L - 1.6, 10.6), H = Math.min(7.4, W * .72), y = G0 + .9, [x, , z] = e.at(L / 2, .16, 0); slab(e, '#5b6064', L / 2 - W / 2 - .12, L / 2 + W / 2 + .12, 0, .14, y - .12, y + H + .12, '#4c5155'); flat('#5b6064', e.at(L / 2 - W / 2 - .12, .14, y - .12), e.at(L / 2 + W / 2 + .12, .14, y - .12), e.at(L / 2 + W / 2 + .12, .14, y + H + .12), e.at(L / 2 - W / 2 - .12, .14, y + H + .12)); const m = plaque(s, W, H, x + e.n[0] * .03, y + H / 2, z + e.n[1] * .03, Math.atan2(e.n[0], e.n[1]), REKLAMA[+t[1]], low ? 512 : 1024); cullables.push({ mesh: m, x: X, z: Z, far: low ? 260 : 420 }); }
      }
      const [x, , z] = e.at(L / 2, -.5, 0); addCollider(...s.world(x, z), L * M, 1 * M, -Math.atan2(e.d[1], e.d[0]), -.1, TOP * M, 'bino');
    });
    { const f = new FlatLayer(1); f.poly(ring); const [cx, cy, cw, ch] = cell.T; for (let i = 0; i < f.pos.length; i += 3) { const [a, b] = loc([f.pos[i], f.pos[i + 2]]); S.p.push(a, TOP + .3, b); S.n.push(0, 1, 0); S.u.push(cx + cw / 2 + (((a % 5) + 5) % 5) * .2, cy + ch / 2 + (((b % 5) + 5) % 5) * .2); S.c.push(1, 1, 1); } }
    const uy = S.mesh(s, mat); uy.name = 'yogdu'; cullables.push({ mesh: uy, x: X, z: Z, far: low ? 420 : 620 });
  }
}
