/* ════════════════════════════════════════════════════════════════════
   8c. Jaloliddin Manguberdi maydoni va tunnel bezagi — suratlar bo'yicha
   Haykal qoyasi bilan 25 m. O'lchamlar metrda, tomonlar SQ koordinatasida
   ════════════════════════════════════════════════════════════════════ */
function buildSquare() {
  const Q = CITY_CONFIG.square, low = quality.tex < 1, s = new Site(Q.x, Q.z, Q.rot), world = new Site(0, 0, 0), D = Math.PI / 180;
  const V = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const thin = (x, z, w, d, h) => addCollider(...s.world(x, z), w * M, d * M, s.rot, -.1, h * M, 'thin');

  /* ── Takroriy buyumlar ── */
  const FLAG = ['#f26a21', '#2f8fd0', '#f07fb0', '#f3f4f2', '#c6e339', '#2aa851', '#b23a7a', '#f7941d', '#5fb7e6'];
  {
    const W = low ? 3 : 5, cloth = []; for (let i = 0; i < W; i++) { const P = k => [.05 + k / W * .82, Math.sin(k / W * 5.2) * .10 * (k / W + .25)], [xa, za] = P(i), [xb, zb] = P(i + 1), d = k => .16 * k * k / W / W; cloth.push([[xa, 1.55 - d(i), za], [xb, 1.55 - d(i + 1), zb], [xb, 4.25 - d(i + 1), zb], [xa, 4.25 - d(i), za]]); }
    const flag = quads([...cloth, ...cloth.map(q => [...q].reverse().map(p => [p[0], p[1], p[2] - .004]))]);
    PRIMS.flag = mergeGeo([{ geo: flag, color: '#ffffff' }, { geo: new THREE.CylinderGeometry(.025, .035, 4.4, 4), m: mat4(0, 2.2, 0), color: '#8d9296' }]); FAR.flag = low ? 105 : 190;
    PRIMS.ballpost = mergeGeo([...(low ? [] : [{ geo: new THREE.BoxGeometry(.42, .1, .42), m: mat4(0, .05, 0), color: '#8b8580' }]), { geo: new THREE.BoxGeometry(.32, 1.1, .32), m: mat4(0, .6, 0), color: '#c3b6aa' }, { geo: new THREE.BoxGeometry(.42, .1, .42), m: mat4(0, 1.2, 0), color: '#a59a90' }, { geo: new THREE.IcosahedronGeometry(.2, low ? 0 : 1), m: mat4(0, 1.42, 0), color: '#bdb1a7' }]); FAR.ballpost = low ? 90 : 170;
    PRIMS.refl = mergeGeo([[.17, .05, '#d9301f'], [.09, .08, '#f4f1e8']].map(([r, d, color]) => ({ geo: new THREE.CylinderGeometry(r, r, d, 3).rotateX(-Math.PI / 2), m: mat4(0, 0, 0), color }))); FAR.refl = low ? 60 : 120;
    const lamps = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return { geo: new THREE.BoxGeometry(.5, .16, .34), m: mat4(Math.sin(a) * .95, 21.6, Math.cos(a) * .95, 1, 1, 1, 0, a), color: '#f4f2e6' }; });
    PRIMS.mast = mergeGeo([{ geo: new THREE.CylinderGeometry(.09, .22, 22, 6), m: mat4(0, 11, 0), color: '#8f979c' }, { geo: new THREE.CylinderGeometry(1.05, 1.05, .1, 12), m: mat4(0, 21.75, 0), color: '#5b6267' }, { geo: new THREE.CylinderGeometry(.35, .45, .5, 8), m: mat4(0, .25, 0), color: '#6d6a66' }, ...lamps]); FAR.mast = 420;
  }
  const put = (prim, x, z, ry, color, y = 0, k = 1) => putInstance(prim, mat4(x, y, z, k * M, k * M, k * M, 0, ry), color, { mat: 'lamp' });

  /* ── Panjara to'ri: qora temir, o'rtasida naqsh ── */
  const net = new Sheet(), iron = new THREE.MeshLambertMaterial({ transparent: true, alphaTest: .08, side: THREE.DoubleSide, map: cellTexture(256, 128, 1, 1, (g, w, h) => {
    g.strokeStyle = g.fillStyle = '#1b1d20'; for (const y of [4, 22, 104]) g.fillRect(0, y, w, 6); for (let i = 0; i < 16; i++) g.fillRect(i * 16 + 6, 6, 4, i % 4 === 0 ? 122 : 100);
    g.lineWidth = 5; for (const x of [64, 192]) { g.beginPath(); g.arc(x, 66, 26, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, 42); g.lineTo(x + 24, 66); g.lineTo(x, 90); g.lineTo(x - 24, 66); g.closePath(); g.stroke(); }
  }) });
  /* a dan b gacha sharli ustunlar va ular orasidagi to'r; nuqtalar birlikda */
  const fence = (a, b, step, y = 0, solid = true) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / (step * M))), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), P = i => [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)];
    for (let i = 0; i <= n; i++) { const p = P(i); put('ballpost', p[0], p[1], ry, '#ffffff', y); if (i < n) { const q = P(i + 1); net.quad([p[0] / M, y / M + .12, p[1] / M], [q[0] / M, y / M + .12, q[1] / M], [q[0] / M, y / M + 1.12, q[1] / M], [p[0] / M, y / M + 1.12, p[1] / M], [0, 0], [1, 0], [1, 1], [0, 1]); } }
    if (solid) addCollider((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L, .3 * M, ry, y - .1, y + 1.3 * M, 'thin');
  };

  /* ── Tunnel bezagi: bayroqlar, devor chiroqlari, portal panjarasi, qaytargichlar ── */
  {
    const { L, hw, t0, t1, rot } = TUN, W = TUN.toWorld; let n = 0;
    for (const [a, b] of [[1.2, t0 - 1], [t1 + 1, L - 1.2]]) for (const q of [-1, 1]) {
      for (let t = a; t < b; t += 3.6 * M) { const [x, z] = W(t, q * (hw + .52)); put('flag', x, z, rot + (q > 0 ? 1.35 : 1.75) + Math.sin(n * 2.4) * .3, FLAG[(n++ * 4) % 9]); }
      for (let t = a + 1; t < b; t += 5 * M) { const [x, z] = W(t, q * (hw - .035)); putInstance('box', mat4(x, .5 * M, z, .09, .16 * M, .3 * M, 0, rot), '#fbf7e8', { mat: 'glow', shadow: false }); }
      addCollider(...W((a + b) / 2, q * (hw + .52)), .1, b - a, rot, -.1, .02, 'zina');
    }
    for (const [t, d] of [[t0, 1], [t1, -1]]) {
      fence(W(t, -hw - .1), W(t, hw + .1), 3.6, .17 * M, false);
      for (let i = 0; i < 9; i++) { const [x, z] = W(t + d * 1.1, lerp(-hw + .3, hw - .3, i / 8)); put('flag', x, z, rot + 1.5 + Math.sin(i * 1.7) * .4, FLAG[(i * 5 + 2) % 9]); }
      const [x, z] = W(t + d * .62, 0); putInstance('box', mat4(x, 0, z, 2 * hw - .3, .55 * M, .9 * M, 0, rot), '#7aa03f', { shadow: false });
    }
    for (let t = 1.5; t < L - 1; t += 6 * M) { const [x, z] = W(t, 0), y = TUN.floor(t) + .55 * M; putInstance('refl', mat4(x, y + .1 * M, z, M, M, M, 0, rot), '#ffffff', { mat: 'lamp', shadow: false }); }
  }
  /* ── Ko'cha o'rtasidagi sharli panjara ── */
  { const [x0, x1, z0, z1] = Q.fence, k = -.9; fence([x0, z0], [x1, z0 + k], 3); fence([x0, z1], [x1, z1 + k], 3); fence([x0, z0], [x0, z1], 3); fence([x1, z0 + k], [x1, z1 + k], 3); }
  net.mesh(world, iron).castShadow = false;

  /* ── Ko'kalamzor ── */
  const tuft = ['#6f9a34', '#7fa83a', '#6a9438'], free = (x, z, r) => !onAsphalt(...s.world(x, z), r);
  const archa = (x, z, k = 1) => { if (!free(x, z, .5 * M)) return; s.put('archa', x, 0, z, 1.7 * k, 4.2 * k, 1.7 * k, k > 1 ? '#3f6138' : '#4a7040', { ry: x * 3 }); thin(x, z, .5, .5, 2); };
  const tree = (x, z, k = 1) => { if (!free(x, z, .7 * M)) return; s.put('trunk', x, 0, z, .42 * k, 3.4 * k, .42 * k, '#7d6750').put('crown', x, 4.9 * k, z, 4.6 * k, 4.2 * k, 4.6 * k, ['#5d8038', '#6b8c3e', '#4f7434'][Math.abs(x * 7 + z | 0) % 3], { ry: x + z }); thin(x, z, .5, .5, 2.4); };
  for (const [x0, x1, cells] of SQ.hedges) for (const [z0, z1] of cells) {
    const n = Math.round((z1 - z0) / 9.5), d = (z1 - z0) / n, w = (x1 - x0) / 2; let c = 0;
    for (let i = 0; i < n; i++) for (const j of [0, 1]) {
      const x = x0 + w * (j + .5), z = z0 + d * (i + .5), a = w - 1.1, b = d - 1.7;
      s.put('box', x, 0, z, a, .62, b, '#8fb648', { shadow: false }); for (const q of [-1, 1]) s.put('box', x + q * (a / 2 - .3), 0, z, .6, .95, b, tuft[c % 3]).put('box', x, 0, z + q * (b / 2 - .3), a, .95, .6, tuft[c % 3]); s.put('box', x, 0, z, .4, .85, b, tuft[++c % 3], { shadow: false });
      thin(x, z, a, b, .95);
    }
    const out = x0 < 0 ? x0 - 2.6 : x1 + 1.6; for (let z = z0 + 2; z < z1; z += 5.5) archa(out, z, 1.15);
  }
  // Yoy xiyobonlar: ichkisida archalar, tashqarisida daraxtlar
  for (let a = -70; a <= 84; a += 7) { const u = a * D, g = Math.min(Math.abs(a), Math.abs(Math.abs(a) - 45)); if (g > 6) { archa(Math.sin(u) * 38.8, Math.cos(u) * 38.8, a % 2 ? .95 : 1.2); (a % 2 ? tree : archa)(Math.sin(u) * 51.4, Math.cos(u) * 51.4, 1); tree(Math.sin(u + .05) * 59, Math.cos(u + .05) * 59, 1.1); } }
  for (const q of [-1, 1]) for (let i = 0; i < 6; i++) archa(q * 58 + i * q * -7.4, 74.5 + (i % 2) * 3, 1.1);
  // Granit supalar: o'rtasida gulzor
  for (const x of [Q.carpet[0] - 7.2, Q.carpet[1] + 7]) for (let i = 0; i < 5; i++) { const z = -103 + i * 14.2; if (Math.abs(z + 74) < 2) continue; s.put('box', x, 0, z, 3.4, .48, 10.4, '#6d382d').put('box', x, .48, z, 2.5, .04, 9.4, '#854a3c', { shadow: false }).put('box', x, .48, z, 1.2, .26, 8, i % 2 ? '#c9506a' : '#e2b13a', { shadow: false }); thin(x, z, 3.4, 10.4, .5); }
  // Chiroqlar va baland machtalar
  const globes = (x, z) => { s.put('globe', x, 0, z, 1, 1, 1, '#ffffff', { mat: 'lamp' }); thin(x, z, .3, .3, 4); };
  for (const x of [-44.4, 41.6]) for (let z = -104; z < -4; z += 16) globes(x + (x < 0 ? 1.8 : -1.8), z);
  for (const a of [-70, -30, -13, 13, 30, 62, 80]) globes(Math.sin(a * D) * 44.4, Math.cos(a * D) * 44.4);
  for (const [x, z] of [[-31.5, -114], [28, -114], [-32, -37], [29, -37], [-47, 34], [47, 34], [-24, 66.6], [24, 66.6]]) { const [wx, wz] = s.world(x, z); put('mast', wx, wz, 0, '#ffffff'); thin(x, z, .6, .6, 8); }

  /* ── Pavilyonlar: yog'och panjarali oynavand kiosklar ── */
  for (const z of Q.kiosks.z) {
    const x = Q.kiosks.x, wood = '#6f4633', dark = '#4f3125'; s.put('box', x, 0, z, 9.4, .25, 14.4, '#8d857b').wall(x, .25, z, 7.4, 3.7, 12.4, '#93705a', 4).put('box', x, 3.95, z, 9.2, .7, 14.2, wood).put('box', x + .4, 4.65, z, 6.4, .9, 9, dark);
    for (const a of [-1, 1]) for (const b of [-1, 1]) s.put('box', x + a * 4.3, .25, z + b * 6.8, .34, 3.7, .34, dark); for (let i = 0; i < 9; i++) for (const b of [-1, 1]) s.put('box', x + 3.8, .25, z + b * (2.6 + i * .42), .16, 3.7, .14, wood, { shadow: false });
  }
  for (const z of Q.kiosks.z) for (const q of [-1, 1]) { archa(Q.kiosks.x + 8.6, z + q * 9.8, 1.05); archa(Q.kiosks.x - 7, z + q * 9.8, 1.2); }

  /* ── Oq gumbaz: qatma-qat chig'anoqqa o'xshash qobiq ── */
  {
    const { x, z, r: R, h: H } = Q.dome, d = new Site(x, z, 232), S = new Sheet(), N = low ? 36 : 60, T = 6.28319;
    const rad = v => R * (v < .3 ? lerp(.9, 1, Math.sin(v / .3 * Math.PI / 2)) : Math.sqrt(Math.max(0, 1 - ((v - .3) / .78) ** 2))), edge = [0, .22, .42, .62, .82, 1], at = (i, a) => i === 0 ? .07 : i === 5 ? 1 : edge[i] + (.085 - i * .008) * Math.sin(a + .4 + i * .55);
    const P = (v, a, o = 0) => { const r = rad(v) + o; return [r * Math.sin(a), .6 + v * H, r * Math.cos(a)]; }, O = [0, 0];
    for (let i = 0; i < 5; i++) for (let k = 0; k < N; k++) {
      const a = k / N * T, b = (k + 1) / N * T, K = low ? 2 : 3, va = at(i, a), vb = at(i, b), wa = at(i + 1, a), wb = at(i + 1, b), gap = i < 4 ? .028 : 0;
      for (let j = 0; j < K; j++) { const f = j / K, g = (j + 1) / K, lift = q => .75 * (1 - q); S.color('#f4f5f4').to(Math.sin(a), .4, Math.cos(a)).quad(P(lerp(va, wa - gap, f), a, lift(f)), P(lerp(vb, wb - gap, f), b, lift(f)), P(lerp(vb, wb - gap, g), b, lift(g)), P(lerp(va, wa - gap, g), a, lift(g)), O, O, O, O); }
      S.color('#c9ced2').to(0, -1, 0).quad(P(va, a, .75), P(vb, b, .75), P(vb, b, -.6), P(va, a, -.6), O, O, O, O); if (i < 4) S.color('#33404c').to(Math.sin(a), .3, Math.cos(a)).quad(P(wa - gap, a), P(wb - gap, b), P(wb + .01, b, -.1), P(wa + .01, a, -.1), O, O, O, O);
    }
    S.color('#e9ecec').to(0, 1, 0).ring(0, 0, .6 + H, 0, rad(1), N, 1, .6 + H + 1.1); S.to();
    S.color('#2c3a46').curve(0, 0, R * .9, 0, T, 0, 2.2, N); S.color('#d6d8d6'); for (let k = 0; k < 20; k++) { const a = k / 20 * T, q = R * .9 + .35; S.box(Math.sin(a) * q - .16, Math.sin(a) * q + .16, 0, 2.2, Math.cos(a) * q - .16, Math.cos(a) * q + .16); }
    // Kirish: ko'tarilgan qanot-soyabon
    for (let i = 0; i < 10; i++) { const X = k => lerp(-9, 9, k / 10), Y = k => 3.6 + 2.4 * Math.sin(k / 10 * Math.PI), F = k => R + 1.5 + 4.5 * Math.sin(k / 10 * Math.PI); for (const [o, up] of [[0, 1], [-.45, -1]]) S.color(up > 0 ? '#f4f5f4' : '#d3d7da').to(0, up, 0).quad([X(i), Y(i) + o, F(i)], [X(i + 1), Y(i + 1) + o, F(i + 1)], [X(i + 1), Y(i + 1) + o + .8, R * .8], [X(i), Y(i) + o + .8, R * .8], O, O, O, O); S.color('#e6e9ea').to(0, 0, 1).quad([X(i), Y(i) - .45, F(i)], [X(i + 1), Y(i + 1) - .45, F(i + 1)], [X(i + 1), Y(i + 1), F(i + 1)], [X(i), Y(i), F(i)], O, O, O, O); }
    S.to(); S.color('#22303b').box(-5.4, 5.4, 0, 4.2, R * .8, R + .6); S.mesh(d, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: MATS.oq.emissive, emissiveIntensity: MATS.oq.emissiveIntensity }));
    for (let i = 0; i < 4; i++) addCollider(x, z, 2 * R * M, R * .84 * M, i * Math.PI / 4, -.1, 9 * M, 'bino');
    for (let k = 0; k < 20; k++) { const a = k / 20 * T, p = [x + Math.sin(a) * (R + 3.6) * M, z + Math.cos(a) * (R + 3.6) * M]; if (k % 5 && !onAsphalt(...p, .4 * M)) { putInstance('crown', mat4(p[0], .6 * M, p[1], 1.6 * M, 1.4 * M, 1.6 * M, 0, k), '#5f8d3a', { shadow: false }); } }
  }

  /* ── Haykal: qizg'ish qoya, orqa oyoqqa turgan ot, qilich ko'targan sarkarda ── */
  {
    const h = new Site(Q.x, Q.z, Q.heading), rock = new Sheet(), rn = makeRng(77), n = low ? 14 : 20, O = [0, 0];
    const lv = [[0, 5.6, 6.6, 0, -1], [1.1, 5.2, 6.1, 0, -1], [2.4, 4.3, 5.2, .1, -.8], [3.8, 3.7, 4.1, 0, -.3], [5.2, 2.9, 3.2, -.1, .1], [6.5, 2.3, 2.6, 0, .5], [7.5, 1.75, 2, 0, .7], [8, 1.2, 1.35, 0, .6]];
    const pts = lv.map(([y, rx, rz, x, z], j) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.28319 + (j % 2) * .16, k = .86 + rn() * .28; return [x + Math.sin(a) * rx * k, y + (j && j < 7 ? (rn() - .5) * .9 : 0), z + Math.cos(a) * rz * k]; }));
    for (let j = 0; j < lv.length - 1; j++) for (let i = 0; i < n; i++) { const l = (i + 1) % n, a = pts[j][i], b = pts[j][l], c = pts[j + 1][l], d = pts[j + 1][i], A = (i + .5) / n * 6.28319; for (const t of [[a, b, c, c], [a, c, d, d]]) rock.color(['#9c4f36', '#8a4430', '#ab5d42', '#7a3b2b', '#a3573c'][(rn() * 5) | 0]).to(Math.sin(A), .3, Math.cos(A)).quad(...t, O, O, O, O); }
    rock.to(0, 1, 0).color('#94503a'); for (let i = 0; i < n; i++) rock.quad([0, 8.1, .6], pts[7][i], pts[7][(i + 1) % n], pts[7][(i + 1) % n], O, O, O, O); rock.to();
    // Gulzor va tosh lavha
    for (const [r, y, c] of [[9.6, .3, '#8f5a49'], [9, .55, '#7a9c3c']]) rock.color(c).curve(0, -.6, r, 0, 6.28319, 0, y, 36).ring(0, -.6, y, 0, r, 36);
    rock.mesh(h, V); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28319; h.put('crown', Math.sin(a) * 8.1, .75, Math.cos(a) * 8.1 - .6, 1.5, .9, 1.5, ['#d8455f', '#f0b93a', '#e8e3da'][i % 3], { ry: i, shadow: false }); }
    for (const a of [0, 45]) addCollider(...h.world(0, -.7), 9.4 * M, 11 * M, h.rot + a * D, 0, 8 * M, 'bino'); addCollider(...h.world(0, -.6), 17 * M, 17 * M, h.rot, 0, .5 * M, 'thin'); addCollider(...h.world(0, -.6), 17 * M, 17 * M, h.rot + 45 * D, 0, .5 * M, 'thin');
    s.put('box', 0, 0, -13.4, 7.6, 1.9, 1.1, '#5a2e25', { solid: true }).put('box', 0, 0, -13.4, 8.4, .3, 1.9, '#7d4637'); plaque(s, 7, 1.3, 0, 1.08, -13.98, Math.PI, (g, w, q) => { g.fillStyle = '#5a2e25'; g.fillRect(0, 0, w, q); write(g, 'JALOLIDDIN MANGUBERDI', 60, q * .54, q * .5, '#e6b866', 1, undefined, w - 120); });

    const br = new Sheet(), K = 4.72, m = mat4(0, 7.9, 2.55, K, K, K), base = '#b27a34', lite = '#cf9a4c', deep = '#87581f', seg = low ? 8 : 12;
    const L = (c, p, k = seg) => limb(br.color(c), p, m, k), E = (c, r, open) => loft(br.color(c), r, m, open), egg = (c, x, y, z, a, b, d) => E(c, [-.98, -.8, -.45, 0, .45, .8, .98].map(k => { const w = Math.sqrt(1 - k * k); return oval(y + b * k, x, z, a * w, d * w, 10); }));
    const H = (t, u = 0, x = 0) => [x, 1.2 + t * .643 + u * .766, -.45 + t * .766 - u * .643];      // tana o'qi: 40° ko'tarilgan
    // Ot: tana, bo'yin, bosh
    L(base, [[...H(-.36), .05, .07], [...H(-.30), .17, .21], [...H(-.12), .255, .315], [...H(.14), .27, .305], [...H(.45), .262, .29], [...H(.78), .275, .335], [...H(1.02), .245, .33], [...H(1.2), .16, .23], [...H(1.28), .04, .06]], seg + 6);
    L(base, [[...H(.82, .02), .2, .36], [0, 1.98, .36, .165, .29], [0, 2.26, .47, .128, .225], [0, 2.52, .60, .102, .165], [0, 2.70, .74, .092, .135], [0, 2.74, .82, .05, .07]]);
    L(base, [[0, 2.72, .70, .07, .10], [0, 2.67, .84, .092, .135], [0, 2.54, 1.0, .082, .115], [0, 2.39, 1.14, .062, .082], [0, 2.27, 1.25, .056, .066], [0, 2.22, 1.30, .04, .04]]);
    for (const q of [-1, 1]) { L(base, [[q * .055, 2.74, .74, .034], [q * .075, 2.86, .73, .028], [q * .07, 2.95, .75, .004]], 6); egg(deep, q * .083, 2.62, .90, .014, .022, .026); egg(deep, q * .045, 2.28, 1.27, .014, .018, .018); }
    // Yol va dum — orqaga uchgan tutamlar
    for (let i = 0; i < 9; i++) { const t = i / 8, y = lerp(2.80, 1.92, t), z = lerp(.68, .10, t), q = i % 2 ? .03 : -.03; L(i % 2 ? deep : base, [[q, y - .06, z + .04, .035, .06], [q * 1.6, y + .05, z - .13, .034, .075], [q * 2.4, y + .02, z - .29, .024, .06], [q * 3, y - .10, z - .40 - (i % 3) * .04, .004]], 6); }
    for (let i = 0; i < 5; i++) { const q = (i - 2) * .045, k = 1 + (i % 2) * .12; L(i % 2 ? deep : base, [[q * .4, 1.10, -.68, .05], [q, 1.18, -.86 * k, .062], [q * 1.6, .98, -1.10 * k, .066], [q * 2, .62, -1.24 * k, .058], [q * 2.2, .30, -1.22 * k, .034], [q * 2.2, .10, -1.12 * k, .005]], 7); }
    // Oyoqlar: orqa ikkisi qoyada, old ikkisi havoda
    for (const [q, d] of [[-1, -.10], [1, .08]]) { L(base, [[q * .13, 1.18, -.46, .16, .25], [q * .17, .98, -.30 + d * .4, .145, .21], [q * .185, .76, -.16 + d, .098, .125], [q * .185, .60, -.38 + d, .068, .085], [q * .18, .47, -.60 + d, .056, .07], [q * .175, .28, -.53 + d, .042, .046], [q * .17, .13, -.45 + d, .047, .05], [q * .17, .07, -.42 + d, .05, .055]]); L(deep, [[q * .17, .09, -.42 + d, .052, .058], [q * .17, -.03, -.37 + d, .074, .086]], 10); }
    for (const [q, p] of [[1, [[1.66, .48, .125, .19], [1.52, .68, .095, .12], [1.64, .90, .068, .078], [1.72, 1.07, .062, .066], [1.50, 1.20, .042, .045], [1.32, 1.22, .045, .048], [1.27, 1.19, .046, .05]]], [-1, [[1.66, .46, .125, .19], [1.44, .62, .095, .12], [1.42, .86, .068, .078], [1.46, 1.03, .062, .066], [1.24, 1.08, .042, .045], [1.07, 1.02, .045, .048], [1.03, .98, .046, .05]]]]) { L(base, p.map(([y, z, a, b], i) => [q * (.15 + Math.min(i, 2) * .018), y, z, a, b])); const e = p.at(-1), f = p.at(-2), dy = e[0] - f[0], dz = e[1] - f[1], l = Math.hypot(dy, dz); L(deep, [[q * .186, e[0], e[1], .05, .055], [q * .186, e[0] + dy / l * .11, e[1] + dz / l * .11, .07, .078]], 10); }
    // Egar-jabduq
    E(deep, [.16, .28, .52, .64].map((t, j) => Array.from({ length: 15 }, (_, i) => { const a = lerp(-112, 112, i / 14) * D, w = j % 3 ? 1 : .985, c = H(t); return [Math.sin(a) * .288 * w, c[1] + Math.cos(a) * .325 * w * .766, c[2] - Math.cos(a) * .325 * w * .643]; })), { open: true });
    const belt = (t, rx, ry, r, c = deep) => L(c, Array.from({ length: 17 }, (_, i) => { const a = i / 16 * 6.28319, p = H(t); return [Math.sin(a) * rx, p[1] + Math.cos(a) * ry * .766, p[2] - Math.cos(a) * ry * .643, r]; }), 5);
    belt(.4, .275, .305, .017, lite); belt(.98, .262, .345, .018, lite); belt(-.1, .268, .325, .014, lite); for (const q of [-1, 1]) L(lite, [[q * .06, 2.30, 1.23, .010], [q * .094, 2.55, 1.0, .011], [q * .1, 2.70, .80, .011]], 5); L(lite, [[.1, 2.36, 1.14, .009], [.14, 2.24, .72, .009], [.13, 2.12, .30, .009]], 5); L(lite, [[-.1, 2.36, 1.14, .009], [-.13, 2.2, .7, .009], [.09, 2.10, .28, .009]], 5);
    // Sarkarda: oldinga engashgan
    E(base, [[1.70, -.36, .19, .17], [1.82, -.33, .2, .165], [1.96, -.29, .172, .135], [2.08, -.25, .162, .122], [2.22, -.2, .188, .14], [2.36, -.15, .205, .142], [2.45, -.12, .17, .112], [2.50, -.1, .085, .08], [2.58, -.07, .062, .064]].map(([y, z, a, b]) => oval(y, 0, z, a, b, 14)));
    E(lite, [[2.03, -.27, .176, .136], [2.06, -.262, .18, .14], [2.1, -.25, .176, .136]].map(([y, z, a, b]) => oval(y, 0, z, a, b, 14)));
    for (const q of [-1, 1]) { L(base, [[q * .12, 1.80, -.34, .125], [q * .27, 1.72, -.10, .118], [q * .325, 1.60, .10, .088], [q * .33, 1.42, .06, .076], [q * .325, 1.20, -.02, .056], [q * .32, 1.12, -.01, .052]]); L(deep, [[q * .32, 1.13, -.05, .056], [q * .325, 1.10, .06, .05], [q * .33, 1.11, .17, .034], [q * .33, 1.14, .23, .008]], 8); egg(lite, q * .205, 2.40, -.13, .088, .08, .1); L(deep, [[q * .33, 1.66, .02, .012], [q * .34, 1.3, .06, .012], [q * .335, 1.06, .06, .014]], 5);
      E(deep, [[1.94, .19, .03], [1.8, .235, .05], [1.62, .29, .06]].map(([y, x, r], j) => Array.from({ length: 7 }, (_, i) => [q * (x + .05 * Math.sin(i / 6 * Math.PI) * j), y - Math.abs(i - 3) * .012, -.42 + i * .085 + j * .02])), { open: true }); }
    L(base, [[.2, 2.40, -.13, .074], [.33, 2.25, -.05, .074], [.36, 2.12, .05, .064], [.26, 2.10, .19, .05], [.15, 2.11, .29, .04]]); egg(lite, .12, 2.11, .32, .045, .042, .05);
    L(base, [[-.2, 2.41, -.13, .076], [-.33, 2.50, -.19, .076], [-.44, 2.60, -.24, .064], [-.47, 2.76, -.18, .05], [-.46, 2.87, -.12, .04]]); egg(lite, -.455, 2.91, -.10, .044, .048, .044);
    L(deep, [[-.455, 2.88, -.18, .016], [-.455, 2.93, -.02, .016]], 5); E(lite, [[2.93, -.09, .030], [3.10, -.02, .034], [3.28, .09, .036], [3.44, .24, .034], [3.55, .40, .026], [3.62, .54, .004]].map(([y, z, w]) => [[-.465, y - w * .5, z + w], [-.449, y, z], [-.465, y + w * .5, z - w], [-.481, y, z]]), { cap: true });
    egg(lite, 0, 2.70, -.02, .078, .11, .092); E(lite, [[2.56, .055, .03], [2.6, .06, .045], [2.65, .045, .035]].map(([y, z, r]) => oval(y, 0, z, r, r * .8, 8)));
    E(base, [[2.70, .105, .118], [2.73, .118, .13], [2.77, .112, .122], [2.85, .092, .1], [2.93, .05, .055], [2.98, .018, .018], [3.1, .008, .008]].map(([y, a, b]) => oval(y, 0, -.03, a, b, 12))); E(deep, [[2.72, .108], [2.6, .118], [2.48, .14]].map(([y, r]) => Array.from({ length: 11 }, (_, i) => { const a = lerp(75, 285, i / 10) * D; return [Math.sin(a) * r, y, -.035 + Math.cos(a) * r]; })), { open: true });
    // Orqaga uchgan yopinchiq
    E(deep, [[2.45, -.17, .20], [2.40, -.30, .25], [2.28, -.50, .32], [2.18, -.74, .39], [2.14, -1.0, .45], [2.07, -1.26, .49], [1.93, -1.48, .50]].map(([y, z, w], j) => Array.from({ length: 13 }, (_, i) => { const k = i / 6 - 1; return [k * w, y - Math.abs(k) * k * k * .05 * (6 - j) + Math.sin(k * 5 + j * .7) * .035 * Math.min(1, j / 3), z + (j < 2 ? k * k * .10 : 0) + Math.cos(k * 4 + j) * .03 * Math.min(1, j / 2)]; })), { open: true });
    egg(deep, .24, 2.02, -.42, .06, .19, .07); for (let i = 0; i < 4; i++) L(lite, [[.22 + i * .018, 2.18, -.44 + i * .02, .007], [.23 + i * .02, 2.34, -.50 + i * .02, .007]], 4);
    br.mesh(h, new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, specular: '#7a5a2c', shininess: 26, emissive: '#3a2410', emissiveIntensity: .55 }));
  }
}
