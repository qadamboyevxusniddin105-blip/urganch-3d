/* ════════════════════════════════════════════════════════════════════
   3c. Nur — kechki chiroqlar: ko'cha chirog'i, mashina farasi, bezak yorug'i.
   Chiroqlar haqiqiy Light emas (har biri hamma shaderni og'irlashtirardi). O'yinchi atrofidagi nurlar
   tepadan qaralgan bitta kichik suratga chiziladi, sirtlar esa undan o'zi turgan joyni o'qiydi: lampLight() (3-bo'lim).
   Suratda rgb — chiroqlar, a — faralar. Ko'zga ko'rinadigan shu'lalar — nuqtalar (Points)
   ════════════════════════════════════════════════════════════════════ */
const nur = (() => {
  const K = CITY_CONFIG.kun, [SIZE, HALF] = quality.env ? [1024, 130] : [512, 95], gl = renderer.getContext(), fine = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  const rt = new THREE.WebGLRenderTarget(SIZE, SIZE, { type: fine ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); NIGHT.uNur.value = rt.texture;
  const rgb = c => new THREE.Color(c).toArray(), dot = c => { const { r, g, b } = new THREE.Color(c).getRGB({}, THREE.SRGBColorSpace); return [r, g, b]; }, WARM = rgb(K.warm), WARM2 = dot(K.warm), HEAD = dot(K.head), REAR = dot(K.rear), rng = makeRng(88), on = { value: 0 };
  const board = new THREE.Scene(), eye = new THREE.Camera(), v = new THREE.Vector3(), look = new THREE.Vector3(), still = { a: [], b: [], c: [] }, dots = { p: [], c: [], d: [] }; let flip = 0;
  board.matrixWorldAutoUpdate = false;

  /* Yerdagi nur: a — x, z, sin, cos; b — yarim eni, bo'yi (doirada radius), turi (0 doira, 1 fara), yonish navbati; c — rang va fara kuchi */
  const spill = new THREE.ShaderMaterial({
    uniforms: { uOn: on }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    vertexShader: `attribute vec4 iA,iB,iC; uniform vec4 uNurAt; uniform float uOn; varying vec2 vP; varying vec4 vC; varying float vK;
      void main(){ vP=position.xy; vK=iB.z; vec2 o=iB.z>.5?vec2(position.x*iB.x,(position.y*.5+.5)*iB.y):position.xy*iB.xy, w=iA.xy+vec2(iA.w*o.x+iA.z*o.y,iA.w*o.y-iA.z*o.x);
        vC=iC*smoothstep(iB.w,iB.w+.06,uOn); gl_Position=vec4((w-uNurAt.xy)*uNurAt.z*2.-1.,0.,1.); }`,
    fragmentShader: `varying vec2 vP; varying vec4 vC; varying float vK;
      void main(){ float f;
        if(vK<.5){ float d=dot(vP,vP); f=d<1.?(1.-d)*(1.-d)/(1.+d*2.2):0.; }
        else { float v=vP.y*.5+.5, u=vP.x/mix(.30,1.,v); f=exp(-u*u*2.6)*smoothstep(0.,.04,v)*(1.-v)*(.45+.55*exp(-v*3.5))*(1.-smoothstep(.8,1.,abs(vP.x))); }
        gl_FragColor=vC*f; }`,
  });
  const quads = (n, src) => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const [k, s] of [['iA', src?.a], ['iB', src?.b], ['iC', src?.c]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(s ? new Float32Array(s) : new Float32Array(n * 4), 4).setUsage(s ? THREE.StaticDrawUsage : THREE.DynamicDrawUsage));
    g.instanceCount = src ? src.a.length / 4 : 0; const m = new THREE.Mesh(g, spill); m.frustumCulled = m.matrixAutoUpdate = false; board.add(m); return m;
  };

  /* Shu'la: d — qaragan tomoni (x, z; 0 bo'lsa hamma yoqqa), kengligi metrda, yonish navbati */
  const flare = new THREE.ShaderMaterial({
    uniforms: { uOn: on, uP: { value: 500 }, uMin: { value: 2.5 }, uFog: { value: .005 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 aC; attribute vec4 aD; uniform float uOn,uP,uMin,uFog; varying vec3 vC;
      void main(){ vec3 to=cameraPosition-position; float face=aD.x==0.&&aD.y==0.?1.:smoothstep(.0,.6,dot(normalize(to.xz),aD.xy)), l=length(to);
        vec4 mv=viewMatrix*vec4(position+to*min(.4,.16/l),1.); gl_Position=projectionMatrix*mv; float s=uP*aD.z*${M}/max(.05,-mv.z), f=uFog*l;
        gl_PointSize=clamp(s,uMin,uP*.16); vC=aC*face*smoothstep(aD.w,aD.w+.06,uOn)*exp(-f*f*.55)*clamp(s/uMin,.30,1.); if(dot(vC,vC)<.0004) gl_Position=vec4(2.,2.,2.,1.); }`,
    fragmentShader: 'varying vec3 vC; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; float g=(1.-d)*(1.-d), k=(1.-smoothstep(.10,.34,d))*smoothstep(.2,.6,vC.g/max(vC.r,.01)); gl_FragColor=vec4(vC*g*(.55+.35*(1.-k))+mix(vC,vec3(dot(vC,vec3(.34))),.35)*k*.9,1.); }',
  });
  const points = (n, src) => {
    const g = new THREE.BufferGeometry(); for (const [k, s, a] of [['position', 3, src?.p], ['aC', 3, src?.c], ['aD', 4, src?.d]]) g.setAttribute(k, new THREE.BufferAttribute(a ? new Float32Array(a) : new Float32Array(n * s), s).setUsage(a ? THREE.StaticDrawUsage : THREE.DynamicDrawUsage));
    const m = new THREE.Points(g, flare); m.frustumCulled = m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = 6; m.name = 'shula'; if (!src) g.setDrawRange(0, 0); scene.add(m); return m;
  };
  const MAX = 260; let fixed = null, lamps = null, moving = null, halos = null, nq = 0, np = 0;
  function add(x, y, z, { r, k, halo, col = WARM, dotCol = WARM2 }) {
    const turn = .05 + rng() * .85; still.a.push(x, z, 0, 1); still.b.push(r * M, r * M, 0, turn); still.c.push(col[0] * k, col[1] * k, col[2] * k, 0);
    if (halo) { dots.p.push(x, y, z); dots.c.push(...dotCol); dots.d.push(0, 0, halo, turn); }
  }
  const quad = (x, z, s, c, w, l, kind, r, g, b, a) => { if (nq >= MAX * 2) return; const { iA, iB, iC } = moving.geometry.attributes, o = nq++ * 4; iA.array.set([x, z, s, c], o); iB.array.set([w * M, l * M, kind, -.1], o); iC.array.set([r, g, b, a], o); };
  const spot = (x, y, z, dx, dz, size, c, k) => { if (np >= MAX * 4) return; const { position: P, aC, aD } = halos.geometry.attributes; P.array.set([x, y, z], np * 3); aC.array.set([c[0] * k, c[1] * k, c[2] * k], np * 3); aD.array.set([dx, dz, size, -.1], np++ * 4); };
  /* Mashina: old faralar, orqa qizil chiroqlar va ularning yerdagi nuri */
  function vehicle(x, y, z, s, c, w, l, big, brake) {
    const at = (a, f) => [x + (c * a + s * f) * M, z + (c * f - s * a) * M], [fx, fz] = at(0, l), [bx, bz] = at(0, -l - .6), side = w - .26, hy = (big ? .82 : .68) * M, ty = (big ? 1.0 : .90) * M;
    if (Math.abs(x - v.x) < HALF + 14 && Math.abs(z - v.z) < HALF + 14) { quad(fx, fz, s, c, big ? 9 : 8, 46, 1, 0, 0, 0, 6); quad(bx, bz, 0, 1, 3.4, 3.4, 0, brake ? .55 : .16, .012, .006, 0); }
    if (Math.hypot(x - camera.position.x, z - camera.position.z) < quality.view) for (const q of [-side, side]) { const [a, b] = at(q, l + .04), [d, e] = at(q, -l - .04); spot(a, y + hy, b, s, c, big ? 1.5 : 1.3, HEAD, .95); spot(d, y + ty, e, -s, -c, brake ? 1.25 : .8, REAR, brake ? 1 : .6); }
  }
  return {
    level: 0, rt, get count() { return [still.a.length / 4, dots.p.length / 3, nq, np]; }, add,
    /* putInstance orqali qo'yilgan chiroqli jismlar o'zi ro'yxatga tushadi */
    lamp(prim, mat, m) {
      const o = K.heads[prim]; if (!o || prim === 'ball' && mat !== 'glow') return; const baked = prim === 'lamp' || prim === 'yustun' || prim === 'kopchiroq' ? M : 1;
      v.set(...o.at).multiplyScalar(baked).applyMatrix4(m); add(v.x, v.y, v.z, o);
    },
    ready() {
      for (const l of CITY_CONFIG.landmarks) { const [c, k, r] = K.flood[l.id] ?? K.flood.default; add(l.x, 0, l.z, { r: l.r * r / M, k, col: rgb(c) }); }
      fixed = quads(0, still); lamps = points(0, dots); moving = quads(MAX * 2); halos = points(MAX * 4);
    },
    update() {
      if (!fixed) return; const lit = this.level > .001; lamps.visible = halos.visible = lit; on.value = this.level * 1.02; if (!lit) return;
      // Surat kameraning oldidagi maydonni qoplaydi; joyi katakka yaxlitlanadi, aks holda nurlar qaltiraydi
      camera.getWorldDirection(look); const n = Math.hypot(look.x, look.z) || 1, t = 2 * HALF / SIZE; v.set(Math.round((camera.position.x + look.x / n * HALF * .68) / t) * t, 0, Math.round((camera.position.z + look.z / n * HALF * .68) / t) * t);
      nq = np = 0;
      for (const o of traffic.npc) if (o.live) vehicle(o.x, o.y, o.z, o.s, o.c, o.k.W / 2, o.k.L / 2, o.k.bus, o.brake);
      for (const q of cars) if (driving && q === car || q.crew?.length) vehicle(q.pos.x, q.pos.y, q.pos.z, Math.sin(q.heading), Math.cos(q.heading), q.spec.halfW, q.spec.halfL, q.spec.halfL > 4, q.braking);
      const send = (g, names, n) => { for (const k of names) { const a = g.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = n > 0; } };
      send(halos.geometry, ['position', 'aC', 'aD'], np); halos.geometry.setDrawRange(0, np); const U = flare.uniforms; U.uP.value = innerHeight * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * DEG / 2)); U.uMin.value = 2.2 * renderer.getPixelRatio(); U.uFog.value = scene.fog.density;
      if (!quality.env && (flip ^= 1)) return;                          // yengil rejimlarda surat har ikkinchi kadrda yangilanadi
      send(moving.geometry, ['iA', 'iB', 'iC'], nq); moving.geometry.instanceCount = nq; NIGHT.uNurAt.value.set(v.x - HALF, v.z - HALF, 1 / (2 * HALF), rig.target.y);
      renderer.setRenderTarget(rt); renderer.render(board, eye); renderer.setRenderTarget(null);
    },
  };
})();
