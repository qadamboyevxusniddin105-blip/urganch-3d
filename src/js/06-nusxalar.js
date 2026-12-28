/* ════════════════════════════════════════════════════════════════════
   5. Instanslash: hamma takroriy jism 125×125 birlikli bo'laklarga
   (chunk) bo'linadi. Har bo'lakda har shakl uchun bitta InstancedMesh.
   ════════════════════════════════════════════════════════════════════ */
const CHUNK = 125;
const cullables = [];                            // {mesh,x,z,far,lod} — uzoqdagisi chizilmaydi yoki soddalashadi
const LOD = {}, FAR = { trunk: 230, lamp: 300, kron: 200, izol: 110 };  // uzoqda: 20 uchburchakli daraxt, tanasi va chiroqlarsiz
const PRIMS = {};
{
  const up = g => g.translate(0, 0.5, 0);
  PRIMS.box = up(new THREE.BoxGeometry(1, 1, 1));
  PRIMS.cyl = up(new THREE.CylinderGeometry(0.5, 0.5, 1, 14));
  PRIMS.taper = up(new THREE.CylinderGeometry(0.34, 0.5, 1, 14));
  PRIMS.cone = up(new THREE.ConeGeometry(0.5, 1, 14));
  PRIMS.ball = new THREE.IcosahedronGeometry(0.5, 2);
  PRIMS.dome = new THREE.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  PRIMS.vault = new THREE.CylinderGeometry(0.5, 0.5, 1, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2);
  // valma tom: asos 1×1, qirra x bo'ylab
  const v = [[-.5, 0, .5], [.5, 0, .5], [.5, 0, -.5], [-.5, 0, -.5], [-.27, 1, 0], [.27, 1, 0]];
  const f = [0, 1, 5, 0, 5, 4, 2, 3, 4, 2, 4, 5, 1, 2, 5, 3, 0, 4];
  PRIMS.hip = new THREE.BufferGeometry();
  PRIMS.hip.setAttribute('position', new THREE.Float32BufferAttribute(f.flatMap(i => v[i]), 3));
  PRIMS.hip.computeVertexNormals();
}
const batches = new Map(), LEAFY = new Set(['crown', 'poplar', 'archa', 'shox', 'yopshox']), BARK = ['#ffffff', '#f3efe8', '#fff6ea', '#e8e4de'];
function putInstance(prim, matrix, color, { mat = 'matte', style = 0, seed = 0, shadow = true } = {}) {
  const x = matrix.elements[12], z = matrix.elements[14]; if (LEAFY.has(prim)) mat = 'barg'; else if (prim === 'trunk') { mat = 'tana'; color = BARK[Math.abs(Math.round(x * 31 + z * 17)) % BARK.length]; } if (foliage.has(prim)) foliage.add(prim, matrix, color);
  const cx = Math.floor(x / CHUNK), cz = Math.floor(z / CHUNK), key = `${prim}|${mat}|${shadow}|${cx}|${cz}`;
  let b = batches.get(key);
  if (!b) batches.set(key, b = { prim, mat, shadow, x: (cx + .5) * CHUNK, z: (cz + .5) * CHUNK, items: [] });
  b.items.push({ matrix, color, style, seed }); nur.lamp(prim, mat, matrix);
}
function flushBatches() {
  const col = new THREE.Color();
  for (const b of batches.values()) {
    let geo = PRIMS[b.prim];
    if (b.mat === 'facade' && PHOTO_WALLS) {
      const s = new WallSheet(); for (const it of b.items) s.box(it.matrix, col.set(it.color), it.style, it.seed);
      addWalls(s.geometry(), b); continue;
    }
    if (b.mat === 'facade') {
      geo = geo.clone();
      geo.setAttribute('aStyle', new THREE.InstancedBufferAttribute(new Float32Array(b.items.flatMap(i => [i.style, i.seed])), 2));
    }
    const mesh = new THREE.InstancedMesh(geo, MATS[b.mat], b.items.length);
    b.items.forEach((it, i) => { mesh.setMatrixAt(i, it.matrix); mesh.setColorAt(i, col.set(it.color)); });
    mesh.castShadow = b.shadow; mesh.name = b.prim;
    mesh.receiveShadow = b.mat !== 'glow';
    mesh.computeBoundingSphere();
    mesh.matrixAutoUpdate = false;
    scene.add(mesh);
    cullables.push({ mesh, x: b.x, z: b.z, far: FAR[b.prim] ?? 1e9, lod: LOD[b.prim] && [geo, LOD[b.prim]] });
  }
  batches.clear();
}

/* AMD kartalarning Windows drayveri (Direct3D) pastdagi fasad shaderini yig'ayotganda yiqiladi. Bunday kartada (va u yiqitgan
   boshqa har qanday kartada) devorlar shadersiz chiziladi: har qavat alohida to'rtburchak, derazalar bitta suratdan olinadi */
const PHOTO_WALLS = /amd|radeon/i.test(gpu.name) && /direct3d|d3d/i.test(gpu.name) || guard.bad.some(k => k.startsWith('facade'));
const WALL = {                                    // [oraliq, qavat, oyna eni, bo'yi, tokchasi] — fasad shaderidagi sonlar
  kinds: [[4.2, 3.1, .34, .44, .32], [3.3, 2.9, .48, .50, .28], [3.6, 3.5, .54, .60, .20], [6.0, 4.4, .70, .36, .46], [2.6, 3.6, .90, .86, .07]],
  rows: ['hovli', 'panel', 'jamoat', 'savdo', 'oynavand', 'balkon', 'balkonOq', 'dokon', 'tekis', 'koshin'], cols: 6,
};
/* Surat: ustunda oltita oraliq, har qatorda bitta qavat turi. Devor oq qoldiriladi, rangini uchlar beradi */
function wallPicture() {
  const S = quality.tex > .5 ? 192 : 128, cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }), r = makeRng(77), c = new THREE.Color(), Q = S / 2, cl = canvasOf(Q * WALL.cols, Q * WALL.rows.length), gl = cl.getContext('2d', { willReadFrequently: true }), lamp = makeRng(31);
  gl.fillStyle = '#000'; gl.fillRect(0, 0, cl.width, cl.height);                    // ikkinchi surat: kechqurun yonadigan derazalar
  cv.width = S * WALL.cols; cv.height = S * WALL.rows.length; g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
  const tone = (a, k = 1) => c.setRGB(...a.map(v => Math.min(1, v * k))).getStyle(), mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const cell = (row, i, kind, { win = kind, shop = false, deck = null } = {}) => {
    const [, , w, h, sill] = win, X = i * S, Y = (row + 1) * S, box = (x, y, bw, bh, fill) => { g.fillStyle = fill; g.fillRect(X + x * S, Y - (y + bh) * S, bw * S, bh * S); };      // x, y — katakning chap pastidan
    const tint = v => v.map((k, j) => k / [.86, .80, .70][j]);                      // devor rangi ko'paytirilganda oyna sarg'aymasin
    if (kind !== WALL.kinds[0]) box(0, 0, 1, .03, tone([.9, .9, .9]));              // qavatlar orasidagi chok
    const k = r(); if (kind === WALL.kinds[0] && k < .22) return;                   // hovli uyida ayrim oynalar yo'q
    box(.5 - w / 2 - .0175, sill - .015, w + .035, h + .03, tone(tint([.72, .72, .69])));
    const glazed = kind === WALL.kinds[4], lo = glazed ? [.05, .19, .27] : [.075, .105, .125], hi = glazed ? [.24, .48, .57] : [.23, .33, .42], G = g.createLinearGradient(0, Y - sill * S, 0, Y - (sill + h) * S), shade = q => tint(k > .8 && !glazed ? mix(q, [.55, .50, .42], .5) : mix(q, [.26, .38, .46], k * .3));
    G.addColorStop(0, tone(shade(lo))); G.addColorStop(1, tone(shade(hi))); box(.5 - w / 2, sill, w, h, G);
    box(.488, sill, .024, h, tone(tint(mix(hi, [.7, .7, .7], .55))));
    const lit = (x, y, bw, bh, fill) => { gl.fillStyle = fill; gl.fillRect((i + x) * Q, (row + 1 - y - bh) * Q, bw * Q, bh * Q); };
    if (shop || lamp() < .56) { const e = .36 + lamp() * .5, w1 = w / 2 - .012, k = (i * 5 + row * 3) % 8 === 1 ? [.58, .72, .88] : [.96, .54, .19], p = shop ? 0 : .2 + lamp() * .5; for (const [x, q] of [[.5 - w / 2, 0], [.512, 1 - p]]) { lit(x, sill, w1, h, tone(k, e)); lit(x + q * w1, sill, w1 * p, h, tone(k, e * .55)); } }
    if (deck) { lit(.03, .02, .94, .40, '#000'); box(.03, .02, .94, .40, tone(deck)); for (let j = 0; j < 9; j += 2) box(.03 + j * .1044, .02, .1044, .40, tone(deck, .9)); }
    if (shop) { const k = [[.55, .05, .05], [.02, .22, .45], [.03, .30, .16]][i >> 1]; box(0, .77, 1, .20, tone(tint(k))); lit(0, .77, 1, .20, tone(k, 1.5)); }
  };
  for (let i = 0; i < WALL.cols; i++) {
    for (let k = 0; k < 5; k++) cell(k, i, WALL.kinds[k]);
    const deckWin = [0, 0, .92, .50, .44];
    for (const [row, deck] of [[5, [.19, .46, .62]], [6, [.78, .78, .78]]]) if (i % 3) cell(row, i, WALL.kinds[1]); else cell(row, i, WALL.kinds[1], { win: deckWin, deck });
    cell(7, i, WALL.kinds[2], { win: [0, 0, .90, .66, .06], shop: true });
  }
  for (let y = 0; y < 2; y++) for (let x = 0; x < 12; x++) { g.fillStyle = tone(x + y & 1 ? [.70, .78, .80] : [.03, .36, .54]); g.fillRect(x * S / 2, 9 * S + y * S / 2, S / 2, S / 2); }
  return [cv, cl].map((v, i) => { const t = pixelTexture(v); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = i ? 2 : 8; return t; });
}
class WallSheet {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.uv = []; this.index = []; }
  corner(p, n, c, k, u, v) { this.pos.push(...p); this.nor.push(...n); this.col.push(c.r * k, c.g * k, c.b * k); this.uv.push(u, v); }
  /* o — chap pastki burchak, a — eni, e — bo'yi (vektorlar), W, H — metrda; soat miliga teskari tomoni ko'rinadi */
  wall(o, a, e, n, W, H, style, seed, c) {
    const [bay, fl] = WALL.kinds[style], top = style ? .8 : .25, body = Math.max(0, H - top), wide = W >= 2.4, office = style === 2;
    const nb = Math.max(1, Math.floor(W / bay + .3)), nf = Math.max(1, Math.floor(body / fl + .4)), rows = WALL.rows.length, soot = y => lerp(.78, 1, clamp(y / 2.2, 0, 1));
    const band = (row, y0, y1, u0, u1, k0, k1) => {
      const at = (x, y) => o.map((v, i) => v + a[i] * x + e[i] * y / H), i = this.pos.length / 3, v0 = 1 - (row + .996) / rows, v1 = 1 - (row + .004) / rows;
      this.corner(at(0, y0), n, c, k0, u0, v0); this.corner(at(1, y0), n, c, k0, u1, v0); this.corner(at(1, y1), n, c, k1, u1, v1); this.corner(at(0, y1), n, c, k1, u0, v1); this.index.push(i, i + 1, i + 2, i, i + 2, i + 3);
    };
    if (body > .01) {
      if (!wide) band(8, 0, body, 0, .1, soot(0), soot(body));
      else for (let f = 0, h = body / nf; f < nf; f++) {
        const shop = (style === 1 || office) && seed > .62 && !f && H > 5, row = shop ? 7 : style === 1 && f ? (seed * 7.3 % 1 > .5 ? 5 : 6) : style, u = (Math.floor(seed * 97) * 2 + f * 3) % 6 / 6;
        band(row, f * h, (f + 1) * h, u, u + nb / 6, soot(f * h), soot((f + 1) * h));
      }
    }
    if (office && seed > .55) band(9, body, H, 0, W / 9.6, 1, 1); else band(8, body, H, 0, .1, style ? 1.08 : 1, style ? 1.08 : 1);
  }
  /* Yassi tom: uchburchaklar ro'yxati */
  roof(pts, n, c) {
    const k = this.pos.length / 3, q = new THREE.Color().setRGB(.36, .35, .33).lerp(c, .3); pts.forEach((p, i) => { this.corner(p, n, q, .97, .05, 1 - 8.5 / WALL.rows.length); this.index.push(k + i); });
  }
  box(m, c, style, seed) {
    const e = m.elements, X = [e[0], e[1], e[2]], Y = [e[4], e[5], e[6]], Z = [e[8], e[9], e[10]], O = [e[12], e[13], e[14]], len = v => Math.hypot(...v), unit = (v, s) => v.map(k => k * s / len(v)), neg = v => v.map(k => -k), at = (x, y, z) => O.map((v, i) => v + X[i] * x + Y[i] * y + Z[i] * z), W = len(X) / M, D = len(Z) / M, H = len(Y) / M;
    this.wall(at(-.5, 0, .5), X, Y, unit(Z, 1), W, H, style, seed, c); this.wall(at(.5, 0, -.5), neg(X), Y, unit(Z, -1), W, H, style, seed, c);
    this.wall(at(.5, 0, .5), neg(Z), Y, unit(X, 1), D, H, style, seed, c); this.wall(at(-.5, 0, -.5), Z, Y, unit(X, -1), D, H, style, seed, c);
    const lid = y => [at(-.5, y, .5), at(.5, y, .5), at(.5, y, -.5), at(-.5, y, -.5)]; { const [p, q, r, s] = lid(1); this.roof([p, q, r, p, r, s], unit(Y, 1), c); } { const [p, q, r, s] = lid(0); this.roof([p, r, q, p, s, r], unit(Y, -1), c); }
  }
  geometry() {
    const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', this.pos, 3], ['normal', this.nor, 3], ['color', this.col, 3], ['uv', this.uv, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
    g.setIndex(this.index); return g;
  }
}
/* Bo'lakdagi yaxlit devorlar (instanssiz) */
function addWalls(geo, b, mat = MATS.facade) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); cullables.push({ mesh: m, x: b.x, z: b.z, far: 1e9 });
}
/* Fasad shaderi: deraza, balkon, do'kon va karniz bitta materialda, teksturasiz.
   aStyle.x: 0 hovli uyi, 1 ko'p qavatli panel uy, 2 jamoat binosi, 3 savdo/sanoat, 4 oynavand */
function facadeMaterial(params) {
  const m = new THREE.MeshLambertMaterial(params);
  m.onBeforeCompile = s => {
    nightly(s); s.uniforms.uSky = SKY; s.uniforms.uN = { value: NOISE };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 aStyle;
        #ifndef USE_INSTANCING
          attribute vec4 aWall;
        #endif
        varying vec4 vWall; varying vec2 vSty; varying float vTop; varying vec2 vXZ;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vSty = aStyle; vTop = step(.5, normal.y);
        #ifdef USE_INSTANCING
          vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)) / ${M};
          bool side = abs(normal.x) > .5;
          float W = side ? sc.z : sc.x;
          vWall = vec4(((side ? position.z : position.x) + .5) * W, position.y * sc.y, W, sc.y);
          vXZ = (instanceMatrix * vec4(position, 1.)).xz;
        #else
          vWall = aWall; vXZ = position.xz;
        #endif`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec4 vWall; varying vec2 vSty; varying float vTop; varying vec2 vXZ; float gGlass = 0.; vec3 gLit = vec3(0.); uniform sampler2D uN; uniform float uLit; ${SKY_AT}
        float fh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float rectMask(vec2 f, vec2 c, vec2 h, vec2 aa){
          vec2 d = smoothstep(h + aa, h - aa, abs(f - c)); return d.x * d.y; }
        vec3 facade(vec3 c){
          float st = vSty.x, sd = vSty.y, u = vWall.x, v = vWall.y, W = vWall.z, H = vWall.w;
          if (vTop > .5) return mix(vec3(.36, .35, .33), c, .3) * (.9 + .14 * fh(floor(vXZ * 1.6)));
          float bay, fl, ww, wh, sill;
          if (st < .5)       { bay = 4.2; fl = 3.1; ww = .34; wh = .44; sill = .32; }
          else if (st < 1.5) { bay = 3.3; fl = 2.9; ww = .48; wh = .50; sill = .28; }
          else if (st < 2.5) { bay = 3.6; fl = 3.5; ww = .54; wh = .60; sill = .20; }
          else if (st < 3.5) { bay = 6.0; fl = 4.4; ww = .70; wh = .36; sill = .46; }
          else               { bay = 2.6; fl = 3.6; ww = .90; wh = .86; sill = .07; }
          float top = st < .5 ? .25 : .8;
          vec3 nz = texture2D(uN, vec2(u + sd * 91., v) * .043).rgb; vec3 wall = c * mix(.74, 1., smoothstep(0., 2.2, v + nz.b * 1.2 - .4)) * (.90 + .20 * nz.r) * (.96 + .08 * nz.g);
          if (v > H - top && st > .5) {
            vec3 k = c * 1.08;
            if (st > 1.5 && st < 2.5 && sd > .55) {        // koshin naqshli karniz
              vec2 q = vec2(u / .8, (v - H + top) / .8 * 2.); float a = step(.5, fract((floor(q.x) + floor(q.y)) * .5));
              k = mix(vec3(.02, .28, .36), vec3(.75, .80, .76), a * .8);
              k = mix(k, vec3(.25, .47, .50), smoothstep(.3, 1., fwidth(q.x)));
            }
            return k;
          }
          if (W < 2.4) return wall;
          float nb = max(1., floor(W / bay + .3)), nf = max(1., floor((H - top) / fl + .4));
          vec2 g = vec2(u / W * nb, v / (H - top) * nf), id = floor(g), f = fract(g), aa = fwidth(g) * .8 + 1e-4;
          float far = smoothstep(.25, .8, max(aa.x, aa.y));
          vec3 mean = vec3(1., .56, .22) * ww * wh * uLit * .46; if (far > .995) gLit = mean;
          if (far > .995) return mix(wall, vec3(.21, .25, .28), ww * wh * .8);      // juda uzoq: o'rtacha rang yetarli
          float r = fh(id + floor(sd * 97.) * 1.7);
          wall *= 1. - .10 * step(.5, st) * (1. - far) * smoothstep(.03 + aa.y, .0, f.y);
          bool balcony = st > .5 && st < 1.5 && mod(id.x + floor(sd * 9.), 3.) < .5 && id.y > .5;
          bool shop = st > .5 && st < 2.5 && sd > .62 && id.y < .5 && H > 5.;
          if (balcony) { ww = .92; wh = .50; sill = .44; }
          if (shop)    { ww = .90; wh = .66; sill = .06; }
          vec2 ctr = vec2(.5, sill + wh * .5), hs = vec2(ww, wh) * .5;
          float win = rectMask(f, ctr, hs, aa), frame = rectMask(f, ctr, hs + vec2(.035, .03), aa);
          float mull = 1. - smoothstep(.012, .012 + aa.x * 1.5, abs(f.x - .5));
          vec3 glass = mix(vec3(.035, .06, .08), vec3(.22, .33, .40), clamp((f.y - sill) / wh, 0., 1.) * .6 + r * .35);
          glass = mix(glass, vec3(.55, .50, .42), step(.80, r) * .55);
          if (st > 3.5) glass = mix(vec3(.03, .16, .24), vec3(.20, .46, .55), f.y * .5 + r * .4);
          glass = mix(glass, vec3(.7), mull * .55 * (1. - far));
          if (st < .5 && r < .22) { win = 0.; frame = 0.; }
          vec3 o = mix(wall, vec3(.72, .72, .69), frame);
          o = mix(o, glass, win); gGlass = win;
          if (uLit > .001) {                             // kechqurun derazalar birin-ketin yonadi
            float k = fh(id * 1.31 + floor(sd * 311.)), q = fract(k * 57.);
            gLit = mix(win * (1. - mull * .8) * step(k, shop ? uLit * 3. : uLit) * mix(vec3(1., .54, .18), vec3(.60, .76, 1.), step(.86, q)) * (.20 + .62 * fract(k * 91.)) * (.62 + .6 * f.y), mean, far);
            float cur = fract(k * 23.); gLit *= 1. - (1. - far) * (cur < .55 ? smoothstep(hs.x * (.35 + cur * .7), hs.x * (.42 + cur * .7), abs(f.x - ctr.x)) * (.42 + .12 * sin(f.x * bay * 38.)) : .10 + .10 * sin(f.x * bay * 30.)) * float(!shop);      // parda
          }
          if (balcony) {
            float p = rectMask(f, vec2(.5, .22), vec2(.47, .20), aa);
            vec3 pc = fract(sd * 7.3) > .5 ? vec3(.16, .37, .45) : c * .78;
            o = mix(o, pc * (.9 + .1 * step(.5, fract(f.x * 9.)) * (1. - far)), p); gGlass *= 1. - p; gLit *= 1. - p;
          }
          if (shop) {
            float b = rectMask(f, vec2(.5, .87), vec2(.5, .10), aa);
            float hue = fh(vec2(floor(id.x * .5), floor(sd * 331.)));
            vec3 sc = hue < .25 ? vec3(.55, .05, .05) : hue < .5 ? vec3(.02, .22, .45) : hue < .75 ? vec3(.75, .42, .03) : vec3(.03, .30, .16);
            o = mix(o, sc, b); gGlass *= 1. - b; gLit = mix(gLit, sc * min(1., uLit * 3.) * 1.4, b);
          }
          return o;
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb = facade(diffuseColor.rgb);`)
      .replace('#include <emissivemap_fragment>', `
        if (gGlass > .02) {                              // oyna: osmon va qarshidagi binolar silueti
          vec3 E = normalize(vViewPosition), Rw = (vec4(reflect(-E, normal), 0.) * viewMatrix).xyz; float F = .20 + .80 * pow(1. - max(dot(E, normal), 0.), 3.);
          vec3 q = skyAt(Rw); q *= q; float rim = texture2D(uN, vec2(floor(atan(Rw.z, Rw.x) * 9.) * .117, .3)).g * .13 + .015;
          q = mix(vec3(.10, .115, .115), q, smoothstep(rim - .012, rim + .012, Rw.y));
          diffuseColor.rgb *= 1. - F * gGlass; totalEmissiveRadiance += q * F * gGlass * .85;
        }
        totalEmissiveRadiance += gLit * 1.15;`);
  };
  m.customProgramCacheKey = () => 'facade' + (params?.vertexColors ? 'V' : 'I');
  return m;
}
const MATS = {
  matte: new THREE.MeshLambertMaterial(), barg: foliage.core,
  oq: new THREE.MeshLambertMaterial({ emissive: '#7f8a9c', emissiveIntensity: .5 }),     // oq suvoq: soyada ham kulrang bo'lib qolmaydi
  metal: glossy({ metalness: 0.55, roughness: 0.42 }, .16),
  bronze: glossy({ metalness: 0.35, roughness: 0.55 }, .08),
  glow: new THREE.MeshBasicMaterial(), kopik: dims(new THREE.MeshBasicMaterial()),
  facade: PHOTO_WALLS ? (([map, emissiveMap]) => new THREE.MeshLambertMaterial({ map, emissiveMap, emissive: '#ffffff', emissiveIntensity: 0, vertexColors: true, userData: { tun: 'deraza' } }))(wallPicture()) : facadeMaterial(),
};

