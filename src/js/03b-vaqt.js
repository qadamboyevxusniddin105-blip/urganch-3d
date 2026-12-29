/* ════════════════════════════════════════════════════════════════════
   3b. Vaqt — o'yin soati va kun-tun almashishi.
   Quyosh yo'li, osmon, tuman, soyadagi yorug'lik va ekspozitsiya CITY_CONFIG.kun.keys
   dagi lahzalar orasida silliq o'zgaradi. Shaderlar qayta yig'ilmaydi: faqat sonlar almashadi
   ════════════════════════════════════════════════════════════════════ */
const vaqt = (() => {
  const K = CITY_CONFIG.kun, KEY = 'urganch-soat', $ = id => document.getElementById(id), wrapH = h => ((h % 24) + 24) % 24;
  const asked = new URLSearchParams(location.search).get('soat'), fixed = asked && Number.isFinite(+asked) ? wrapH(+asked) : null;      // ?soat=21 — vaqt shu soatda to'xtab turadi
  const kept = (() => { try { const v = parseFloat(localStorage.getItem(KEY)); return v >= 0 && v < 24 ? v : null; } catch { return null; } })();
  /* Lahzalar: chiroq ranglari chiziqli fazoda, osmon va tuman ekran rangida aralashadi */
  const lin = c => new THREE.Color(c).toArray(), scr = c => new THREE.Color(c).getRGB({}, THREE.SRGBColorSpace), tri = c => { const { r, g, b } = scr(c); return [r, g, b]; };
  const keys = K.keys.map(k => ({ h: k.h, v: [...lin(k.sun[0]), k.sun[1], ...lin(k.sky[0]), ...lin(k.sky[1]), k.sky[2], ...tri(k.haze), ...tri(k.top), ...tri(k.low), ...tri(k.glow), ...tri(k.cloud), k.day, ...k.mirror, k.amb, k.expo] }));
  const now = new Float32Array(keys[0].v.length), dir = new THREE.Vector3(), moon = new THREE.Vector3(...K.moon).normalize(), col = new THREE.Color();
  let h = fixed ?? kept ?? K.start, goal = null, tick = 0, keep = 0, envAt = -9, mats = null, shown = '';
  const table = (list, h) => { let i = list.findIndex(p => p[0] > h); if (i < 0) return list.at(-1)[1]; if (!i) return list[0][1]; const [a, x] = list[i - 1], [b, y] = list[i]; return lerp(x, y, (h - a) / (b - a)); };

  /* Yulduzlar: osmon bo'yalgan joyga tushadi */
  const stars = (() => {
    const r = makeRng(404), n = PHONE ? 420 : 700, P = [], C = []; for (let i = 0; i < n; i++) { const y = .04 + r() * .95, a = r() * 6.2832, q = Math.sqrt(1 - y * y), k = .25 + r() ** 5 * 1.1, w = r(); P.push(Math.cos(a) * q * 560, y * 560, Math.sin(a) * q * 560); C.push(k * (.82 + .18 * w), k * .92, k * (1.05 - .2 * w), r() * 6.28); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 4));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, ...UNPAINTED, uniforms: { uT: waterTime, uK: { value: 0 }, uP: { value: 1 } },
      vertexShader: 'attribute vec4 aC; uniform float uT,uK,uP; varying vec3 vC; void main(){ vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p; gl_PointSize=uP*(1.1+aC.x*1.1); vC=aC.rgb*uK*(.8+.2*sin(uT*2.1+aC.w)); }',
      fragmentShader: 'varying vec3 vC; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; gl_FragColor=vec4(vC*(1.-d*d*.6),1.); }',
    }));
    m.frustumCulled = false; m.visible = false; m.renderOrder = 41; m.name = 'yulduz'; sky.add(m); return m;
  })();

  /* Yorug'lik hisobidan tashqari yorishadigan materiallar: soyani yumshatgan «o'z nuri» tunda pasayadi, belgi va lavhalar esa yonadi */
  function collect() {
    const tails = new Set(cars.map(q => q.tail?.material)), seen = new Set(); mats = []; for (const q of [player.root, ...cars.map(q => q.root)]) q?.traverse(o => { if (o.material?.map) o.material.userData.pane = false; });
    scene.traverse(o => {
      const m = o.material; if (!m || seen.has(m) || tails.has(m)) return; seen.add(m); const t = m.userData.tun;
      if (m.map && !m.transparent && m.userData.pane !== false && !t && m.onBeforeCompile === nightly && (m.userData.dim || m.emissive?.getHex())) { m.defines = { ...m.defines, PANE: 1 }; m.needsUpdate = true; }      // bino surati: oynalari yonadi
      if (m.userData.dim) mats.push({ m, kind: 'rang', base: m.color.clone() });
      if (m.emissive && (m.emissiveIntensity * Math.max(m.emissive.r, m.emissive.g, m.emissive.b) > 0 || t)) mats.push({ m, kind: t === 'deraza' ? t : t || m.transparent && m.emissiveMap && m.emissive.getHex() === 0xffffff ? 'belgi' : 'soya', base: m.emissiveIntensity, k: typeof t === 'number' ? t : 1.5 });
      if (m.envMap && m.envMap !== skyCube.texture && m.reflectivity !== undefined) mats.push({ m, kind: 'aks', base: m.reflectivity });
    });
  }
  const light = { sun: 0, hemi: 0, exposure: 1, sky: new THREE.Color(), ground: new THREE.Color() };      // tashqaridagi yorug'lik: uy ichi shundan xira tomonga o'tadi
  function apply(quick = false) {
    let i = keys.findIndex(k => k.h > h), b = keys[i < 0 ? 0 : i], a = keys[(i < 0 ? keys.length : i || keys.length) - 1]; const span = (b.h - a.h + 24) % 24 || 24, t = ((h - a.h + 24) % 24) / span; for (let j = 0; j < now.length; j++) now[j] = lerp(a.v[j], b.v[j], t);
    let j = 0; const next = () => now[j++], vec = u => u.value.set(next(), next(), next()), U = sky.material.uniforms;
    // Quyosh sharqdan chiqib, janub orqali g'arbga botadi; botgach o'rnini oy oladi
    const p = (h - K.rise) / (K.set - K.rise) * Math.PI, e = K.tilt * DEG; dir.set(Math.cos(p), Math.sin(p) * Math.sin(e), Math.sin(p) * Math.cos(e)); const up = dir.y > 0;
    U.uSun.value.set(dir.x, dir.y, dir.z, smooth(-.03, .02, dir.y)); sun.color.setRGB(next(), next(), next()); const power = next(); sun.intensity = power;
    const want = up ? dir.set(dir.x, Math.max(dir.y, .10), dir.z).normalize() : moon; if (SUN.angleTo(want) > (quick ? 2.5 : quality.live ? .35 : 1) * DEG) { turnSun(want); shadowAt.x = 1e9; }      // soya har kadrda emas, qadam-baqadam suriladi
    hemi.color.setRGB(next(), next(), next()); hemi.groundColor.setRGB(next(), next(), next()); hemi.intensity = next();
    vec(U.haze); const { x, y, z } = U.haze.value; scene.fog.color.setRGB(x, y, z, THREE.SRGBColorSpace); vec(U.uTop); vec(U.uLow); vec(U.uGlow); vec(U.uCloud); U.uDay.value = next();
    NIGHT.uSkyK.value.set(next(), next(), next()); const amb = NIGHT.uAmb.value = next(); renderer.toneMappingExposure = next();
    light.sun = sun.intensity; light.hemi = hemi.intensity; light.exposure = renderer.toneMappingExposure; light.sky.copy(hemi.color); light.ground.copy(hemi.groundColor);
    const dark = smooth(.36, .16, amb); U.uDisc.value.set(1, lerp(.62, .88, U.uDay.value), lerp(.34, .66, U.uDay.value)); U.uMoon.value.set(moon.x, moon.y, moon.z, dark); stars.visible = dark > .01; stars.material.uniforms.uK.value = dark; stars.material.uniforms.uP.value = renderer.getPixelRatio() * (PHONE ? 1 : 1.25);
    // Chiroqlar shu tartibda, birin-ketin yonadi va o'chadi
    const [on0, on1, off0, off1] = K.lamps; nur.level = h > 12 ? clamp((h - on0) / (on1 - on0), 0, 1) : clamp((off1 - h) / (off1 - off0), 0, 1); NIGHT.uNight.value = smooth(0, .6, nur.level); NIGHT.uLit.value = table(K.windows, h);
    if (mats) for (const { m, kind, base, k } of mats) {
      if (kind === 'rang') m.color.copy(base).multiplyScalar(lerp(.10, 1, amb)); else if (kind === 'aks') m.reflectivity = base * lerp(.12, 1, amb);
      else m.emissiveIntensity = kind === 'soya' ? base * lerp(-.04, 1, amb) : kind === 'belgi' ? base * lerp(1, k, NIGHT.uNight.value) : Math.min(1, NIGHT.uLit.value * 2) * 1.15;
    }
    if (mats && Math.abs(envAt - amb) > (quick ? .3 : .07)) { envAt = amb; updateEnv(amb); }
    const min = Math.floor(h * 60 + .01) % 1440, text = `${String(min / 60 | 0).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`; if (text !== shown) { shown = text; $('soat').querySelector('b').textContent = text; $('soat').querySelector('span').textContent = name(); $('soat').classList.toggle('tun', !up); }
  }
  const name = (at = h) => K.names.findLast(n => at >= n[0])?.[1] ?? K.names.at(-1)[1];
  const save = () => { if (fixed === null) try { localStorage.setItem(KEY, (goal ?? h).toFixed(2)); } catch { /* xotira yopiq */ } };
  return {
    light, get hour() { return h; }, get text() { return shown; }, get name() { return name(); }, get crowd() { return table(K.crowd, h); }, get dark() { return stars.material.uniforms.uK.value; }, get moving() { return goal !== null; },
    set(v) { h = wrapH(v); goal = null; envAt = -9; apply(); },
    /* Keyingi vaqtga: soat bir-ikki soniyada tez aylanib boradi */
    skip() { if (goal !== null) return; const m = K.moments.find(m => m[0] > h + .2) ?? K.moments[0]; goal = m[0]; hud.say(`${m[1]}, soat ${String(m[0] | 0).padStart(2, '0')}:${String(Math.round(m[0] % 1 * 60)).padStart(2, '0')}`, 2.2); this.from = h; this.way = 0; },
    ready() { collect(); envAt = -9; apply(); },
    refresh() { envAt = -9; apply(); },
    update(dt) {
      if (goal !== null) { this.way += dt / 2.2; const span = (goal - this.from + 24) % 24; h = wrapH(this.from + span * smooth(0, 1, this.way)); if (this.way >= 1) { h = goal; goal = null; save(); apply(); } else apply(true); return; }
      if (fixed !== null) return;
      h = wrapH(h + dt * K.rate / 60); if ((tick -= dt) < 0) { tick = .25; apply(); } if ((keep -= dt) < 0) { keep = 8; save(); }
    },
  };
})();
