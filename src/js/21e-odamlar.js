/* ── Shahar odamlari: 9 xil model (4 erkak, bobo, 4 ayol), hammasi MakeHuman'ning CC0 bazasidan o'zimiz yasagan.
   Yasash yo'li: asboblar/odamlar. Fayl: [u32 sarlavha uzunligi][JSON][nuqtalar, ustunma-ustun][webp rasm].
   Kiyim suratda kulrang, rangini har odamga o'yin tanlaydi (aTint: 1 — ustki, 2 — pastki kiyim yoki ro'mol) ── */
let folkModels = null;
async function loadFolk() {
  const s = atob(document.getElementById('model-odamlar').textContent.trim()), b = Uint8Array.from(s, c => c.charCodeAt(0)), n = new DataView(b.buffer).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), { nv, ni, lo, hi } = h; let o = 4 + n;
  const take = (T, k) => { const a = new T(b.buffer, o, k); o += Math.ceil(a.byteLength / 4) * 4; return a; }, P = take(Uint16Array, nv * 3), U = take(Uint16Array, nv * 2), I = take(Uint16Array, ni), N = take(Int8Array, nv * 3), W = take(Uint8Array, nv * 4), Q = take(Uint8Array, nv);
  const looks = h.looks.map(q => {
    const [v0, n] = q.v, [i0, a, f] = q.i, rows = (T, A, k, fix) => { const r = new T(n * k); for (let c = 0; c < k; c++) for (let i = 0; i < n; i++) { const v = A[c * nv + v0 + i]; r[i * k + c] = fix ? fix(v, c) : v; } return new THREE.BufferAttribute(r, k, T === Uint8Array); };
    const at = { position: rows(Float32Array, P, 3, (v, c) => lo[c] + v / 65535 * (hi[c] - lo[c])), normal: rows(Float32Array, N, 3, v => v / 127), uv: rows(Float32Array, U, 2, v => v / 65535), aW: rows(Uint8Array, W, 4), aTint: rows(Float32Array, Q, 1) };
    // nuqtalar umumiy, uchburchaklar ro'yxati alohida: yaqindagi va uzoqdagi model
    const geo = (from, k) => { const g = new THREE.BufferGeometry(); for (const n in at) g.setAttribute(n, at[n]); g.setIndex(new THREE.BufferAttribute(I.slice(from, from + k), 1)); return g; };
    return { name: q.name, kind: q.kind, piv: q.piv, near: () => geo(i0, a), far: () => geo(i0 + a, f) };
  });
  const k = quality.tex < .6 ? .5 : 1, c = canvasOf(2048 * k, 1280 * k), g = c.getContext('2d'), url = URL.createObjectURL(new Blob([b.subarray(o, o + h.rasm)], { type: 'image/webp' })), img = new Image(); img.src = url;
  try { await img.decode(); g.drawImage(img, 0, 0, c.width, c.height); } catch { g.fillStyle = '#b9a893'; g.fillRect(0, 0, c.width, c.height); }
  URL.revokeObjectURL(url); const map = pixelTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = Math.min(ANISO, 4); folkModels = { looks, map };
}

/* Yurish vertex shaderda: tirsak → yelka, tizza → son, har biri silliq vaznda (aW: qo'l, bilak, son, boldir ulushi).
   act — mushtlashish va yiqilish holatlari ham qo'shiladi (iArm, iLeg, iBack); 'seat' — mashina va avtobusda o'tirgan odam:
   boshlanish nuqtasi o'rindiq yuzasi, iWalk — [tizza bukilishi, haydovchimi (qo'li rulda) yoki yo'lovchi] */
function folkMaterial(look, act = false) {
  const seat = act === 'seat'; if (seat) act = false; const m = new THREE.MeshLambertMaterial({ map: folkModels.map, alphaTest: .5, side: THREE.DoubleSide }), [hy, ky, sy, ey, hz, kz, sz, ez] = look.piv;
  m.onBeforeCompile = s => {
    nightly(s); s.uniforms.uPy = { value: new THREE.Vector4(hy, ky, sy, ey) }; s.uniforms.uPz = { value: new THREE.Vector4(hz, kz, sz, ez) }; s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aTint; attribute vec4 aW; attribute vec3 iB; attribute vec2 iWalk; uniform vec4 uPy, uPz;
        ${act ? 'attribute vec4 iArm; attribute vec4 iLeg; attribute vec2 iBack;' : ''}
        vec3 bend(vec3 p, float y, float z, float a, float w){ float c=cos(a), s=sin(a), py=p.y-y, pz=p.z-z; return mix(p, vec3(p.x, py*c-pz*s+y, py*s+pz*c+z), w); }`)
      .replace('#include <color_vertex>', 'vColor = aTint > 1.5 ? iB : aTint > .5 ? instanceColor : vec3(1.);')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { bool left = position.x > 0.; float ph = iWalk.x + (left ? 0. : 3.14159), sw = sin(ph) * iWalk.y, run = iWalk.y * iWalk.y;
          ${seat ? 'float elbow = mix(-.80, -1.0, iWalk.y), shoulder = mix(-.42, -.78, iWalk.y), knee = iWalk.x, hip = -1.75 + .21 * knee;' : 'float elbow = -.05 - run * 1.5, shoulder = sw * .8, knee = .04 + max(0., cos(ph)) * iWalk.y * 1.2, hip = -sw;'}
          ${act ? 'elbow += left ? iArm.z : iArm.w; shoulder += left ? iArm.x : iArm.y; knee += left ? iLeg.z : iLeg.w; hip += left ? iLeg.x : iLeg.y;' : ''}
          if (aW.x > 0.) { transformed = bend(transformed, uPy.w, uPz.w, elbow, aW.y); transformed = bend(transformed, uPy.z, uPz.z, shoulder, aW.x); }
          if (aW.z > 0.) { transformed = bend(transformed, uPy.y, uPz.y, knee, aW.w * aW.z); transformed = bend(transformed, uPy.x, uPz.x, hip, aW.z); }
          ${act ? `float up = max(smoothstep(.86, 1.02, position.y), aW.x) * (1. - aW.z), tw = iBack.y * up, ct = cos(tw), st = sin(tw); transformed = bend(transformed, .95, 0., iBack.x * up, 1.);
          transformed.xz = vec2(transformed.x * ct + transformed.z * st, transformed.z * ct - transformed.x * st);` : ''}
          ${seat ? 'transformed = bend(transformed, uPy.x, uPz.x, -.10, max(smoothstep(.86, 1.02, position.y), aW.x) * (1. - aW.z)); transformed.y -= uPy.x - .09; transformed.z -= uPz.x + .05; if (iWalk.x < .6) transformed.y = max(transformed.y, -.20);' : 'transformed.y += abs(cos(iWalk.x)) * .045 * iWalk.y;'} }`);
  };
  m.customProgramCacheKey = () => 'odam' + (seat ? 'O' : act ? 'A' : 'W');
  return m;
}
