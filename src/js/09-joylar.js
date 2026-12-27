/* ════════════════════════════════════════════════════════════════════
   8. landmarks — taniqli joylar (o'lchamlar metrda, joy — haqiqiy xaritada)
   ════════════════════════════════════════════════════════════════════ */
class Site {
  constructor(x, z, rotDeg) { this.rot = rotDeg * DEG; this.m = mat4(x, 0, z, M, M, M, 0, this.rot); }
  put(prim, x, y, z, w, h, d, color, o = {}) {
    const m = this.m.clone().multiply(mat4(x, y, z, w, h, d, o.rx ?? 0, o.ry ?? 0, o.rz ?? 0));
    putInstance(prim, m, color, o);
    if (o.solid) addCollider(m.elements[12], m.elements[14], w * M, d * M, this.rot + (o.ry ?? 0), y * M, (y + h) * M, 'bino');
    return this;
  }
  world(x, z) { const c = Math.cos(this.rot), s = Math.sin(this.rot), e = this.m.elements; return [e[12] + (x * c + z * s) * M, e[14] + (z * c - x * s) * M]; }
  wall(x, y, z, w, h, d, color, style, o = {}) { return this.put('box', x, y, z, w, h, d, color, { mat: 'facade', style, seed: .58, solid: true, ...o }); }
  mesh(geo, mat, x = 0, y = 0, z = 0, ry = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.applyMatrix4(this.m.clone().multiply(mat4(x, y, z, 1, 1, 1, 0, ry)));
    m.castShadow = m.receiveShadow = true; scene.add(m); return m;
  }
  sign(text, x, y, z, w, h, ry = 0, bg = null, fg = '#ffffff') {
    const c = canvasOf(1024, Math.round(1024 * h / w)), g = c.getContext('2d');
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
    let size = c.height * .78; g.textAlign = 'center'; g.textBaseline = 'middle';
    do { g.font = `${size}px "Russo One", Rubik, sans-serif`; size *= .95; } while (g.measureText(text).width > 970);
    g.fillStyle = fg; g.fillText(text, 512, c.height * .53);
    const t = pixelTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = this.mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: !bg, alphaTest: bg ? 0 : .3 }), x, y, z, ry);
    m.castShadow = false; return m;
  }
}
let flagCloth;                                   // hilpiraydigan bayroq matosi: vokzal tomida ham shu
const animated = [];                             // (t, dt) => void
/* Ustiga chiqsa bo'ladigan supa: f(x, z) — joy koordinatasida balandlik, hammasi metrda */
function platform(s, reach, f) {
  const c = Math.cos(s.rot), n = Math.sin(s.rot), e = s.m.elements;
  PLATFORMS.push({ x: e[12], z: e[14], r2: (reach * M) ** 2, h: (dx, dz) => f((dx * c - dz * n) / M, (dx * n + dz * c) / M) * M });
}

function buildLandmarks() {
  const LM = Object.fromEntries(CITY_CONFIG.landmarks.map(l => [l.id, l]));
  const at = id => new Site(LM[id].x, LM[id].z, LM[id].rot);
  const real = id => { const v = MAP.lm[LM[id].key]; return { ring: unpack(v[5]), w: v[2], d: v[3] }; };
  const stone = '#ddd3c0', white = '#f3efe6', blue = '#1b7f97', gold = '#d8a93a';
  let s;

  /* — Avesto muzeyi va amfiteatr — */
  let r = real('muzey'); addFootprint(r.ring, 10.5, 2, white, .58);
  s = new Site(-58, 24, 0);
  s.put('cyl', 0, 0, 0, 15, .7, 15, '#d5cab6', { solid: false });
  for (let t = 0; t < 4; t++) for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 1.45 + Math.PI * .27, R = 17 + t * 3;
    s.put('box', Math.sin(a) * -R, 0, Math.cos(a) * R, R * .19, .55 * (t + 1), 3.05, t % 2 ? '#d8cfbd' : '#c6bba6', { ry: -a, solid: t === 0 });
  }

  /* — Temir yo'l vokzali (4 qavat), oldida maydon va favvora — */
  occupancy.fill(real('vokzal').ring, .8);        // bino, supa va favvora buildVokzal da quriladi

  /* — Ogahiy teatri: g'arbga qaragan ustunli peshayvon — */
  r = real('teatr'); addFootprint(r.ring, 13, 2, '#f3ead6', .58);
  s = at('teatr');
  s.put('box', 0, 0, -36, 62, .9, 9, '#cfc4b0').put('box', 0, 14.2, -35.4, 60, 2.8, 8.4, white).put('box', 0, 15, -39.7, 60, 1.2, .2, blue).put('box', 6, 13, 6, 26, 7, 24, '#e6dac0');
  for (let i = 0; i < 12; i++) { const x = -27.5 + i * 5; s.put('cyl', x, .9, -38, 1.25, 13.3, 1.25, white, { solid: true }).put('box', x, 13.3, -38, 1.9, .9, 1.9, '#e2d6bb'); }
  s.sign('OGAHIY TEATRI', 0, 18.9, -38.6, 25, 3.2, Math.PI, null, '#0f4f66');

  /* — Viloyat hokimligi — */
  r = real('hokimiyat'); addFootprint(r.ring, 13.5, 2, '#f7f3ea', .58);

  /* — Khorezm Palace: shimolga qaragan kirish — */
  r = real('palace'); addFootprint(r.ring, 10.5, 2, '#ead9b8', .3);
  s = at('palace');
  s.put('box', 0, 0, -41, 30, .4, 11, '#d9d0bf').put('box', 0, 6, -42, 26, 1, 10, white);
  for (const x of [-11.5, -4, 4, 11.5]) s.put('cyl', x, 0, -45.6, .9, 6, .9, white, { solid: true });
  s.put('box', 0, 10.5, -30, 24, 4.6, 12, '#e3cfa8').put('dome', 0, 15.1, -30, 11, 9, 11, '#169aa4').put('cone', 0, 19.4, -30, .5, 2.2, .5, gold, { mat: 'metal' });
  s.sign('KHOREZM PALACE', 0, 8.6, -47.1, 22, 2.6, Math.PI, null, '#7a1f1a');

  occupancy.fill(real('tomaris').ring, 1);

  /* — Markaziy dehqon bozori: uchta yopiq pavilon, ravoqli tomlar — */
  const hall = (v, h, n, cols) => {
    const S = new Site(v[0], v[1], v[4]), w = v[2], d = v[3] / n;
    S.wall(0, 0, 0, w, h, v[3], '#e4dcc9', 3);
    for (let i = 0; i < n; i++) S.put('vault', 0, h, (i - (n - 1) / 2) * d, w + 1.6, d * .62, d * .98, cols[i % cols.length], { mat: 'metal' });
    occupancy.fill(unpack(v[5]), 1);
    return S;
  };
  hall(MAP.lm.bozorA, 6.5, 4, ['#4f94b8', '#d5dde0']); hall(MAP.lm.bozorB, 6.5, 4, ['#4f94b8', '#d5dde0']);
  s = hall(MAP.lm.bozorC, 7.5, 5, ['#dfe5e6', '#5a9a8c']);
  s.sign('DEHQON BOZORI', 0, 9.6, 34.9, 34, 4, 0, '#0f6f5c');
  s.sign('DEHQON BOZORI', 0, 9.6, -34.9, 34, 4, Math.PI, '#0f6f5c');
  const awn = ['#d8433b', '#f0b429', '#2f8f83', '#3a78b5', '#ece7da'];
  for (const q of [-1, 1]) for (let i = 0; i < 24; i++) {          // rastalar
    const x = -62 + i * 5.4, z = q * (39 + (i % 2)), p = new THREE.Vector3(x, 0, z).applyMatrix4(s.m);
    if (!occupancy.free(p.x, p.z)) continue;
    s.put('box', x, 0, z, 3.4, .95, 1.5, '#a98a5c', { solid: true }).put('box', x, 2.4, z, 4.4, .14, 3.2, awn[(i * 7 + q + 1) % 5], { rx: q * .16 });
    for (const a of [-1.9, 1.9]) s.put('box', x + a, 0, z + q * 1.2, .1, 2.4, .1, '#8b8f92');
    for (let k = 0; k < 4; k++) s.put('ball', x - 1.2 + k * .8, 1.08, z, .62, .5, .8, pick(['#d9902f', '#5f8d3a', '#c2412d', '#e3c44a', '#7a3b5e']), { shadow: false });
  }

  /* — Oxunbobo jome masjidi va 30 m minora — */
  r = real('masjid'); addFootprint(r.ring, 9, 2, '#efe2c6', .58);
  s = at('masjid');
  s.put('cyl', 0, 9, 0, 21, 5, 21, '#e8d9b8').put('cyl', 0, 12.6, 0, 21.4, 1, 21.4, blue).put('dome', 0, 14, 0, 21, 21, 21, '#17a2ab').put('cone', 0, 24.2, 0, .7, 3.4, .7, gold, { mat: 'metal' });
  for (const [x, z] of [[-22, -9], [22, -9], [-22, 9], [22, 9]]) s.put('cyl', x, 9, z, 6.4, 1.6, 6.4, '#e8d9b8').put('dome', x, 10.6, z, 6.2, 7, 6.2, '#17a2ab');
  s = new Site(407.4, -309.4, 0);
  s.put('box', 0, 0, 0, 6.4, 2, 6.4, stone, { solid: true });
  for (let i = 0; i < 7; i++) { const a = 5.2 - i * .36; s.put('cyl', 0, 2 + i * 3.6, 0, a, 3.6, a, i % 2 ? '#c99b62' : '#d9b27c').put('cyl', 0, 5.1 + i * 3.6, 0, a + .12, .5, a + .12, i % 2 ? '#17a2ab' : white); }
  s.put('cyl', 0, 27.2, 0, 4.6, .8, 4.6, white).put('cyl', 0, 28, 0, 2.6, 2.6, 2.6, '#d9b27c').put('dome', 0, 30.6, 0, 3.2, 4.2, 3.2, '#17a2ab').put('cone', 0, 32.5, 0, .3, 1.8, .3, gold, { mat: 'metal' });

  /* — Charxpalak ("Chertovo koleso") — */
  s = at('charxpalak');
  ferris(s, 19, 18, 22.5, ['#e0483e', '#f3b52f', '#2f9aa0', '#3b6fb0'], '#f2f4f2', '#dfe6e6');

  /* — 66 metrli bayroq ustuni — */
  s = new Site(-311, -402, 0);
  s.put('cyl', 0, 0, 0, 12, 1, 12, stone, { solid: true }).put('taper', 0, 1, 0, 1.7, 65, 1.7, '#e9edee', { mat: 'metal' }).put('ball', 0, 66.4, 0, 1.4, 1.4, 1.4, gold, { mat: 'metal' });
  {
    const c = canvasOf(512, 256), g = c.getContext('2d'), band = (y, h, k) => { g.fillStyle = k; g.fillRect(0, y, 512, h); };
    band(0, 80, '#0099b5'); band(80, 5, '#ce1126'); band(85, 86, '#ffffff'); band(171, 5, '#ce1126'); band(176, 80, '#1eb53a');
    g.fillStyle = '#fff'; g.beginPath(); g.arc(72, 40, 27, 0, 7); g.fill(); g.fillStyle = '#0099b5'; g.beginPath(); g.arc(82, 40, 27, 0, 7); g.fill();
    g.fillStyle = '#fff';
    for (const [row, n] of [[0, 3], [1, 4], [2, 5]]) for (let i = 0; i < n; i++) {
      const x = 196 - i * 18, y = 20 + row * 20; g.beginPath();
      for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, q = k % 2 ? 2.6 : 6.6; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill();
    }
    const t = pixelTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const mat = flagCloth = new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide });
    mat.onBeforeCompile = q => { q.uniforms.uT = waterTime; q.vertexShader = 'uniform float uT;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat k=position.x/24.; transformed.z+=sin(position.x*.42-uT*3.2)*1.5*k+sin(position.y*.3+uT*2.)*.5*k; transformed.y-=k*k*1.6;'); };
    s.mesh(new THREE.PlaneGeometry(24, 12, 24, 6).translate(12, 0, 0), mat, .6, 58.5, 0, .5).frustumCulled = false;
  }

  /* — Favvoralar — */
  const jp = [], jd = [];
  for (const [x, z, R, rnd = rng, top] of fountains) {
    if (!R) { for (let i = 0; i < 170; i++) rnd(); continue; }      // olib tashlangan favvora: tasodif tartibi, ya'ni daraxtlar joyi saqlanadi
    const f = new Site(x, z, 0), w = R / M;
    if (!top) f.put('cyl', 0, 0, 0, w * 2, .6, w * 2, '#d9d0bf').put('cyl', 0, .56, 0, w * 1.86, .1, w * 1.86, '#5fa7ad', { mat: 'metal' }).put('cyl', 0, .6, 0, w * .4, .9, w * .4, stone);
    if (!top) for (const a of [0, Math.PI / 4]) addCollider(x, z, R * 1.75, R * 1.75, a, 0, .6 * M, 'thin');
    for (let i = 0; i < 130; i++) { const a = i < 40 ? rnd() * 6.3 : ((i % 12) / 12) * 6.283; jp.push(x, (top ?? .62) * M, z); jd.push(a, i < 40 ? .12 : (top ? .36 : .62) * R, rnd(), top ? (i < 40 ? 4.6 : 3.6) : i < 40 ? 7.4 : 4.6); }
  }
  for (const [p, d] of VOKZAL.jets) { jp.push(...p); jd.push(...d); }
  { const r = makeRng(5); for (const [x, y, z] of sprays) for (let i = 0; i < 14; i++) { jp.push(x, y, z); jd.push(r() * 6.3, .12, r(), 2.7); } }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(jp, 3)); pg.setAttribute('aJet', new THREE.Float32BufferAttribute(jd, 4));
  const jets = new THREE.Points(pg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uT: waterTime, uP: { value: 1 } },
    vertexShader: `attribute vec4 aJet; uniform float uT,uP; varying float vA; void main(){
      float dur=aJet.w*.2, k=fract(uT/dur+aJet.z), q=k*dur; vec3 p=position;
      p.xz+=vec2(cos(aJet.x),sin(aJet.x))*aJet.y*k; p.y+=(aJet.w*q-4.9*q*q)*${M};
      vA=1.-k*.5; vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(uP*.10/-mv.z,1.,24.); }`,
    fragmentShader: 'varying float vA; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(.94,.98,1.,(1.-d*2.)*vA*.8); }',
  }));
  jets.frustumCulled = false; scene.add(jets);
  animated.push(() => { jets.material.uniforms.uP.value = innerHeight * renderer.getPixelRatio(); });

  /* — Perrondagi yo'lovchi poyezdi: eng yaqin haqiqiy yo'l ustida — */
  let best = null;
  for (const q of ROADS) if (q.type.rail) for (let i = 0; i < q.pts.length - 1; i++) {
    const [a, b] = [q.pts[i], q.pts[i + 1]]; if (Math.min(a[0], b[0]) > 121 || Math.max(a[0], b[0]) < 121) continue;
    const z = lerp(a[1], b[1], (121 - a[0]) / (b[0] - a[0])); if (z > 446 && (!best || z < best.z)) best = { z, a, b };
  }
  if (best) {
    const rot = Math.atan2(best.b[0] - best.a[0], best.b[1] - best.a[1]), ux = Math.sin(rot), uz = Math.cos(rot), g = Math.sign(ux);
    for (let i = -3; i <= 3; i++) {
      const o = i * 25.4 * M * g, mid = new Site(121 + ux * o, best.z + uz * o, rot / DEG);
      mid.put('box', 0, .5, 0, 2.6, .7, 23.4, '#3a4046').put('box', 0, 1.2, 0, 3, 1.1, 24.4, '#12708a', { solid: true }).put('box', 0, 2.3, 0, 3.02, 1, 24.4, '#22303a').put('box', 0, 3.3, 0, 3, .75, 24.4, '#f1f3f2').put('vault', 0, 4.05, 0, 24.4, .9, 3, '#c4cacc', { ry: Math.PI / 2 });
      for (let k = -5; k <= 5; k++) mid.put('box', 0, 2.25, k * 2.15, 3.05, 1.1, .5, '#f1f3f2', { shadow: false });
    }
  }
}

