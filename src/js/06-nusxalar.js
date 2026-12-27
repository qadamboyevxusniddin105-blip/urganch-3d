/* ════════════════════════════════════════════════════════════════════
   5. Instanslash: hamma takroriy jism 125×125 birlikli bo'laklarga
   (chunk) bo'linadi. Har bo'lakda har shakl uchun bitta InstancedMesh.
   ════════════════════════════════════════════════════════════════════ */
const CHUNK = 125;
const cullables = [];                            // {mesh,x,z,far,lod} — uzoqdagisi chizilmaydi yoki soddalashadi
const LOD = {}, FAR = { trunk: 230, lamp: 300 };  // uzoqda: 20 uchburchakli daraxt, tanasi va chiroqlarsiz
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
const batches = new Map(), LEAFY = new Set(['crown', 'poplar', 'archa', 'shox', 'yopshox']);
function putInstance(prim, matrix, color, { mat = 'matte', style = 0, seed = 0, shadow = true } = {}) {
  const x = matrix.elements[12], z = matrix.elements[14]; if (LEAFY.has(prim)) mat = 'barg'; if (foliage.has(prim)) foliage.add(prim, matrix, color);
  const cx = Math.floor(x / CHUNK), cz = Math.floor(z / CHUNK), key = `${prim}|${mat}|${shadow}|${cx}|${cz}`;
  let b = batches.get(key);
  if (!b) batches.set(key, b = { prim, mat, shadow, x: (cx + .5) * CHUNK, z: (cz + .5) * CHUNK, items: [] });
  b.items.push({ matrix, color, style, seed });
}
function flushBatches() {
  const col = new THREE.Color();
  for (const b of batches.values()) {
    let geo = PRIMS[b.prim];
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

/* Fasad shaderi: deraza, balkon, do'kon va karniz bitta materialda, teksturasiz.
   aStyle.x: 0 hovli uyi, 1 ko'p qavatli panel uy, 2 jamoat binosi, 3 savdo/sanoat, 4 oynavand */
function facadeMaterial(params) {
  const m = new THREE.MeshLambertMaterial(params);
  m.onBeforeCompile = s => {
    s.uniforms.uSky = SKY; s.uniforms.uN = { value: NOISE };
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
        varying vec4 vWall; varying vec2 vSty; varying float vTop; varying vec2 vXZ; float gGlass = 0.; uniform sampler2D uN; ${SKY_AT}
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
          if (balcony) {
            float p = rectMask(f, vec2(.5, .22), vec2(.47, .20), aa);
            vec3 pc = fract(sd * 7.3) > .5 ? vec3(.16, .37, .45) : c * .78;
            o = mix(o, pc * (.9 + .1 * step(.5, fract(f.x * 9.)) * (1. - far)), p); gGlass *= 1. - p;
          }
          if (shop) {
            float b = rectMask(f, vec2(.5, .87), vec2(.5, .10), aa);
            float hue = fh(vec2(floor(id.x * .5), floor(sd * 331.)));
            vec3 sc = hue < .25 ? vec3(.55, .05, .05) : hue < .5 ? vec3(.02, .22, .45) : hue < .75 ? vec3(.75, .42, .03) : vec3(.03, .30, .16);
            o = mix(o, sc, b); gGlass *= 1. - b;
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
        }`);
  };
  m.customProgramCacheKey = () => 'facade' + (params?.vertexColors ? 'V' : 'I');
  return m;
}
const MATS = {
  matte: new THREE.MeshLambertMaterial(), barg: foliage.core,
  oq: new THREE.MeshLambertMaterial({ emissive: '#7f8a9c', emissiveIntensity: .5 }),     // oq suvoq: soyada ham kulrang bo'lib qolmaydi
  metal: glossy({ metalness: 0.55, roughness: 0.42 }, .16),
  bronze: glossy({ metalness: 0.35, roughness: 0.55 }, .08),
  glow: new THREE.MeshBasicMaterial(),
  facade: facadeMaterial(),
};

