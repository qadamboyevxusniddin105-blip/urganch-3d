/* ════════════════════════════════════════════════════════════════════
   3. Renderer, sahna, yorug'lik, osmon
   Bitta DirectionalLight — sahnadagi yagona soya manbai.
   ════════════════════════════════════════════════════════════════════ */
const canvas = document.getElementById('game');
/* Videokarta va xotiraga qarab rejim tanlanadi; foydalanuvchi tanlovi (yoki ?sifat=tez) ustun turadi */
const gpuInfo = g => {
  const x = g?.getExtension('WEBGL_debug_renderer_info'), name = g ? String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : '';
  return { name, software: /swiftshader|llvmpipe|basic render|software/i.test(name), weak: /intel.*\bu?hd graphics|radeon(\(tm\))? (vega \d+ |r\d )?graphics|mali|adreno|powervr/i.test(name), strong: /geforce|nvidia|rtx|gtx|quadro|radeon (rx|pro)|arc\W+a\d|apple m\d/i.test(name) };
};
const PHONE = document.documentElement.classList.contains('touch');      // sahifa boshida aniqlanadi; kompyuterda hech qachon
if (PHONE) for (const k in CITY_CONFIG.phone) Object.assign(CITY_CONFIG.quality[k], CITY_CONFIG.phone[k]);
const TIERS = Object.keys(CITY_CONFIG.quality);
const saved = { get() { try { return localStorage.getItem('urganch-grafika'); } catch { return null; } }, set(v) { try { localStorage.setItem('urganch-grafika', v); } catch { /* ramkada xotira yopiq bo'lishi mumkin */ } } };
/* Himoya: videokarta to'xtagan bo'lsa (odatda drayver xatosi), keyingi safar o'yin eng yengil holatda va shoshmasdan ochiladi.
   Chrome bitta to'xtashni kechiradi, 2 daqiqada ikkinchisi bo'lsa saytga WebGL'ni yopadi. Blok muddati tugaganda yoki
   sahifani foydalanuvchining o'zi yangilaganda (F5) ochiladi; location.reload() uni ochmaydi.
   at — to'xtagan vaqtlar, log — qaysi bosqichda, n — nechta (menyuda rejim tanlansa, shular o'chadi).
   bad — videokartani yiqitgan maxsus shaderlar: ular shu qurilmada boshqa ishlatilmaydi, o'rniga oddiy material turadi */
const guard = {
  at: [], log: [], bad: [], n: 0, step: 'ochilish', part: '',
  read() {
    try {
      if (localStorage.getItem('urganch-himoya')) for (const k of ['urganch-himoya', 'urganch-grafika']) localStorage.removeItem(k);      // eski nusxadagi to'xtashlar: sababi tuzatilgan, hammasi boshidan
      const s = JSON.parse(localStorage.getItem('urganch-himoya2')); if (['at', 'log', 'bad'].every(k => Array.isArray(s?.[k]))) Object.assign(this, { at: s.at, log: s.log, bad: s.bad, n: +s.n || 0 });
    } catch { /* xotira yopiq */ }
    this.level = Math.min(2, this.n); return this;
  },
  write() { try { if (this.at.length || this.bad.length) localStorage.setItem('urganch-himoya2', JSON.stringify({ at: this.at, log: this.log, bad: this.bad, n: this.n })); else localStorage.removeItem('urganch-himoya2'); } catch { /* xotira yopiq */ } },
  add() { if (this.part && !document.hidden && !this.bad.includes(this.part)) this.bad.push(this.part); this.at = [...this.at, Date.now()].slice(-3); this.log = [...this.log, `${this.step}, ${Math.round(performance.now() / 1000)} s`].slice(-3); if (!document.hidden) this.n++; this.write(); },
  clear() { this.at = this.log = []; this.n = 0; this.write(); },
  wait() { return Math.max(0, (this.at.at(-2) ?? 0) + 122000 - Date.now()); },      // blok ochilishigacha, ms
}.read();
if (guard.level) Object.assign(CITY_CONFIG.quality.yengil, CITY_CONFIG.guarded[guard.level - 1]);
/* Xabar oynasi. Brauzer grafikani yopgan bo'lsa, F5 kutiladi; bosilmasa, blok ochilishi bilan sahifa o'zi yangilanadi */
const lostBox = {
  show(text, button = false, name = '', label = '') {
    const $ = id => document.getElementById(id), b = $('reload'); clearInterval(this.timer); $('lostText').textContent = text; $('lost').hidden = false; b.hidden = !button;
    $('lostInfo').textContent = [name, label, ...guard.log.map((s, i) => `${i + 1}) ${s}`), `${navigator.deviceMemory ?? '?'} GB`].filter(Boolean).join(' · ');
  },
  blocked(name, label) {
    const maker = /direct3d|d3d/i.test(name) && name.match(/amd|nvidia|intel/i)?.[0].toUpperCase();
    this.show(`${PHONE ? 'Brauzer menyusidan sahifani yangilang' : 'Klaviaturada F5 ni bosing'}, o'yin yengilroq holatda ochiladi.${maker ? ` Takrorlanaversa, ${maker} videokarta drayverini yangilang.` : ''}`, false, name, label);
    this.timer = setInterval(() => { if (!guard.wait()) location.reload(); }, 1000);
  },
  hide() { clearInterval(this.timer); document.getElementById('lost').hidden = true; },
};
document.getElementById('reload').addEventListener('click', () => location.reload());
const chosen = guard.level ? 'yengil' : [new URLSearchParams(location.search).get('sifat'), saved.get()].find(t => TIERS.includes(t));
let tier = chosen ?? ((navigator.deviceMemory ?? 8) <= (PHONE ? 2 : 4) ? 'yengil' : (g => g.software ? 'yengil' : g.weak || PHONE ? 'tez' : g.strong ? 'chiroyli' : 'orta')(gpuInfo(document.createElement('canvas').getContext('webgl'))));
let quality = CITY_CONFIG.quality[tier];
const ANISO = quality.env ? 8 : 4;

/* Yengil soya: 17–25 o'rniga 4 ta o'qish, chetlari baribir silliq (tekis interpolyatsiya) */
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace('shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );', `
  vec2 sP = shadowCoord.xy * shadowMapSize - .5, sF = fract( sP ), sT = 1. / shadowMapSize, sB = ( floor( sP ) + .5 ) * sT;
  shadow = mix( mix( texture2DCompare( shadowMap, sB, shadowCoord.z ), texture2DCompare( shadowMap, sB + vec2( sT.x, 0. ), shadowCoord.z ), sF.x ),
    mix( texture2DCompare( shadowMap, sB + vec2( 0., sT.y ), shadowCoord.z ), texture2DCompare( shadowMap, sB + sT, shadowCoord.z ), sF.x ), sF.y );`);

// Ogohlantirish chiqsa, menyu uning balandligicha yuqoriga suriladi
new ResizeObserver(([e]) => { if (e.target.offsetHeight) document.getElementById('menu').style.setProperty('--ogoh', `${e.target.offsetHeight}px`); }).observe(document.getElementById('slow'));

const renderer = (() => {
  let why = ''; canvas.addEventListener('webglcontextcreationerror', e => { why = e.statusMessage ?? ''; });
  try { return new THREE.WebGLRenderer({ canvas, antialias: quality.aa, stencil: true, powerPreference: guard.level ? 'default' : 'high-performance' }); }
  catch (err) {
    if (guard.wait() || /blocked/i.test(why)) { lostBox.blocked(''); window.menuFail('Videokarta ishlamayapti'); throw err; }
    const slow = document.getElementById('slow'); slow.hidden = false;
    slow.textContent = "Brauzer videokartani ishga tushira olmadi. Brauzerni to'liq yoping va qayta oching. Yordam bermasa, uning sozlamalarida, «Tizim» bo'limida grafik tezlashtirishni yoqing.";
    window.menuFail('Videokarta ishlamayapti'); throw err;
  }
})();
const gpu = gpuInfo(renderer.getContext());

/* Yaltiroq sirtlar. Kuchli rejimda fizik (PBR) material; yengil rejimda Phong va kichik osmon kubi:
   shaderi bir necha barobar qisqa, shuning uchun kuchsiz videokartada tez yig'iladi */
const skyCube = new THREE.WebGLCubeRenderTarget(64, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
function glossy(o, reflectivity) {
  if (quality.env) return new THREE[o.clearcoat ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial'](o);
  const { metalness = 0, roughness = .5, clearcoat, clearcoatRoughness, envMapIntensity, ...rest } = o, k = (.55 - roughness * .6) * (1 - metalness * .7);
  rest.color = new THREE.Color(rest.color ?? '#ffffff').multiplyScalar(1 - metalness * .5);
  return new THREE.MeshPhongMaterial({ ...rest, specular: new THREE.Color(k, k, k), shininess: 12 + 110 * (1 - roughness) ** 2, envMap: skyCube.texture, combine: THREE.MixOperation, reflectivity });
}
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;

renderer.setClearColor('#000000', 0);

/* Kecha-kunduz sonlari hamma shaderga umumiy: vaqt (03b) va nur (03c) ularni o'zgartirib turadi, shaderlar qayta yig'ilmaydi.
   uNight — chiroqlar kuchi, uNur va uNurAt — yerga tushgan nurlar xaritasi va uning joyi, uSkyK — osmon aksining rangi,
   uLit — yonib turgan derazalar ulushi, uAmb — kunduzgi yorug'lik ulushi. O'z shaderi bor material nightly(s) ni o'zi chaqiradi */
const NIGHT = { uNight: { value: 0 }, uNur: { value: null }, uNurAt: { value: new THREE.Vector4(0, 0, 1, 0) }, uSkyK: { value: new THREE.Vector3(1, 1, 1) }, uLit: { value: 0 }, uAmb: { value: 1 } };
const nightly = s => { Object.assign(s.uniforms, NIGHT); };
THREE.Material.prototype.onBeforeCompile = nightly;
const waterTime = { value: 0 };                     // sekundlarda: suv, barg, bayroq va yulduzlar qimirlashi
const dims = m => { m.userData.dim = true; return m; };      // yorug'lik hisobisiz material: qorong'ida rangi pasayadi
/* Ko'cha chirog'i va fara nuri: har sirt o'zi turgan joydagi nurni bitta suratdan o'qiydi, chiroqlar soni narxini oshirmaydi */
THREE.ShaderChunk.lights_pars_begin = `
uniform float uNight; uniform sampler2D uNur; uniform vec4 uNurAt;
vec3 lampLight( vec3 v, vec3 n ) {
  if ( uNight < .01 ) return vec3( 0. );
  vec3 w = cameraPosition - ( vec4( v, 0. ) * viewMatrix ).xyz; vec2 p = ( w.xz - uNurAt.xy ) * uNurAt.z, e = abs( p - .5 );
  vec4 g = textureLod( uNur, p, 0. ) * ( 1. - smoothstep( .38, .495, max( e.x, e.y ) ) ); float up = dot( n, viewMatrix[ 1 ].xyz );
  return g.rgb * ( .66 + .34 * up ) * exp( - max( w.y - 2.6, 0. ) * .26 ) * smoothstep( -.9, -.2, w.y )
    + vec3( 1., .93, .80 ) * uNight * g.a * ( 1. - smoothstep( .35, 1.4, abs( w.y - uNurAt.w ) ) ) * ( .50 + .75 * max( up, 0. ) );
}
` + THREE.ShaderChunk.lights_pars_begin;
THREE.ShaderChunk.lights_fragment_end = `
#if defined( RE_IndirectDiffuse )
  irradiance += lampLight( vViewPosition, normal );
#endif
` + THREE.ShaderChunk.lights_fragment_end;

/* Suratli binolarning oynasi: suratdagi to'q ko'k shisha kechqurun ichidan yonadi. PANE belgisini vaqt.ready() qo'yadi, userData.pane = false — kerak emas */
THREE.ShaderChunk.map_pars_fragment += `
#ifdef PANE
uniform float uLit;
float paneHash( vec2 i ) { return fract( sin( dot( i, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
vec3 paneLight( vec3 c, vec2 u ) {
  float g = uLit * smoothstep( .003, .020, c.b - c.r * 1.12 ) * ( 1. - smoothstep( .24, .42, c.b ) ); if ( g < .004 ) return vec3( 0. );
  vec2 p = u * vec2( 23., 11. ), i = floor( p ), f = smoothstep( .35, .65, fract( p ) );
  return vec3( 1., .54, .18 ) * g * ( .12 + 1.75 * mix( mix( paneHash( i ), paneHash( i + vec2( 1., 0. ) ), f.x ), mix( paneHash( i + vec2( 0., 1. ) ), paneHash( i + 1. ), f.x ), f.y ) );
}
#endif
`;
THREE.ShaderChunk.opaque_fragment = `
#if defined( PANE ) && defined( USE_MAP )
  outgoingLight += paneLight( sampledDiffuseColor.rgb, vMapUv );
#endif
` + THREE.ShaderChunk.opaque_fragment;

const HAZE = '#c3d6e2';
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(HAZE, 0.0046);
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 900);

const SUN = new THREE.Vector3(-0.62, 0.74, 0.52).normalize();
const sun = new THREE.DirectionalLight('#fff0d4', 3.3);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { near: 10, far: 420 });        // o'lcham va radius: applyQuality()
sun.shadow.bias = -0.00012;
sun.shadow.normalBias = 0.05;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#cfe5f7', '#a89a80', 1.55); scene.add(hemi);

/* Soya kamerasi nishonga ergashadi; tekselga yaxlitlash soyaning "qaltirashi"ni yo'qotadi */
const _r = new THREE.Vector3(), _u = new THREE.Vector3(), _t = new THREE.Vector3();
function turnSun(v) { SUN.copy(v).normalize(); _r.set(SUN.z, 0, -SUN.x).normalize(); _u.crossVectors(SUN, _r).normalize(); }      // _r = tik o'q × SUN
turnSun(SUN);
function aimSun(p) {
  const texel = 2 * quality.range / sun.shadow.mapSize.x;
  const a = Math.round(p.dot(_r) / texel) * texel, b = Math.round(p.dot(_u) / texel) * texel;
  _t.copy(SUN).multiplyScalar(p.dot(SUN)).addScaledVector(_r, a).addScaledVector(_u, b);
  sun.target.position.copy(_t);
  sun.position.copy(_t).addScaledVector(SUN, 210);
  sun.target.updateMatrixWorld();
}

/* Har piksel bir marta hisoblanadi. Avval jismlar chiziladi va stencil'da 2-bitni yoqadi, keyin yer
   qatlamlari ustidan pastga, oxirida osmon — ular faqat hali bo'yalmagan piksellarga tushadi. */
const UNPAINTED = { stencilWrite: true, stencilRef: 2, stencilFuncMask: 2, stencilFunc: THREE.NotEqualStencilFunc };
const PAINTS = { stencilWrite: true, stencilRef: 2, stencilWriteMask: 2, stencilZPass: THREE.ReplaceStencilOp };
const markOpaque = root => root.traverse(o => { if (o.isMesh && !o.renderOrder && !o.material.transparent) Object.assign(o.material, PAINTS); });

/* Osmon tayyor surat: hajmli bulutlar oldindan hisoblangan (4096×720, u — azimut, v — sqrt(sin balandlik)).
   Shu surat oynalarda ham aks etadi. Sahifa ochilganda loadSky() o'qiydi */
const SKY = { value: null }, SKY_AT = 'uniform sampler2D uSky; uniform vec3 uSkyK; vec3 skyAt(vec3 v){ return texture2D(uSky, vec2(atan(v.z, v.x) * .15915494, sqrt(max(v.y, 0.)))).rgb * uSkyK; }';
async function loadSky() {
  const img = new Image(); img.src = 'data:image/webp;base64,' + document.getElementById('osmon').textContent.trim(); let W = 4, H = 4;
  try { await img.decode(); [W, H] = quality.tex < .6 ? [2048, 360] : [4096, 720]; } catch { /* surat o'qilmasa — tekis osmon */ }
  const c = canvasOf(W, H), g = c.getContext('2d'); g.fillStyle = '#6fa3d6'; g.fillRect(0, 0, W, H); if (W > 4) g.drawImage(img, 0, 0, W, H);
  const t = pixelTexture(c); t.flipY = t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; SKY.value = t;
}
/* Kunduzi surat o'zi, kechqurun va tunda uning bulutlari bo'yalgan osmon ustiga tushadi: uTop — tepasi, uLow — pasti, uGlow — quyosh
   botgan tomon, uCloud — bulut rangi, uDay — suratning ulushi. Ranglarni vaqt beradi */
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(600, 24, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false, ...UNPAINTED,
    uniforms: { uSky: SKY, haze: { value: new THREE.Vector3(...[1, 3, 5].map(i => parseInt(HAZE.slice(i, i + 2), 16) / 255)) }, uDay: { value: 1 }, uSun: { value: new THREE.Vector4(...SUN, 1) }, uMoon: { value: new THREE.Vector4(0, 1, 0, 0) },
      ...Object.fromEntries(['uTop', 'uLow', 'uGlow', 'uCloud', 'uDisc'].map(k => [k, { value: new THREE.Vector3(1, .88, .66) }])) },
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform sampler2D uSky; uniform vec3 haze,uTop,uLow,uGlow,uCloud,uDisc; uniform vec4 uSun,uMoon; uniform float uDay;
      void main(){ vec3 v=normalize(d), c=texture2D(uSky,vec2(atan(v.z,v.x)*.15915494,sqrt(max(v.y,0.)))).rgb; float y=max(v.y,0.);
        float az=max(dot(normalize(v.xz+vec2(1e-5,0.)),normalize(uSun.xz)),0.), cl=smoothstep(.60,.97,c.r/max(c.b,.01))*smoothstep(0.,.05,y);
        vec3 q=mix(uLow,uTop,pow(y,.42))+uGlow*pow(az,5.)*exp(-y*4.2); q=mix(q,uCloud*(.35+.75*c.b)+uGlow*pow(az,3.)*.35*exp(-y*2.5),cl*.82);
        float m=dot(v,uMoon.xyz); q+=uMoon.w*(vec3(.55,.63,.80)*(pow(max(m,0.),900.)*.35+pow(max(m,0.),60.)*.10));
        q=mix(q,vec3(.98,.97,.90)*(.86+.14*sin(v.x*260.+sin(v.y*190.)*1.7)*sin(v.y*230.+v.z*90.)),uMoon.w*smoothstep(.99970,.99977,m)*(1.-cl*.55));
        c=mix(mix(q,c,uDay),haze+uGlow*pow(az,8.)*.22,exp(-y*22.));
        float s=max(dot(v,uSun.xyz),0.); c+=uSun.w*uDisc*(smoothstep(.99945,.99975,s)+pow(s,700.)*.55+pow(s,60.)*.12);
        gl_FragColor=vec4(c,1.); }`,
  }));
sky.renderOrder = 40;
sky.frustumCulled = false;
scene.add(sky);

