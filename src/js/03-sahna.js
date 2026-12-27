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
scene.add(new THREE.HemisphereLight('#cfe5f7', '#a89a80', 1.55));

/* Soya kamerasi nishonga ergashadi; tekselga yaxlitlash soyaning "qaltirashi"ni yo'qotadi */
const _r = new THREE.Vector3(), _u = new THREE.Vector3(), _t = new THREE.Vector3();
_r.crossVectors(new THREE.Vector3(0, 1, 0), SUN).normalize();
_u.crossVectors(SUN, _r).normalize();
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
const SKY = { value: null }, SKY_AT = 'uniform sampler2D uSky; vec3 skyAt(vec3 v){ return texture2D(uSky, vec2(atan(v.z, v.x) * .15915494, sqrt(max(v.y, 0.)))).rgb; }';
async function loadSky() {
  const img = new Image(); img.src = 'data:image/webp;base64,' + document.getElementById('osmon').textContent.trim(); let W = 4, H = 4;
  try { await img.decode(); [W, H] = quality.tex < .6 ? [2048, 360] : [4096, 720]; } catch { /* surat o'qilmasa — tekis osmon */ }
  const c = canvasOf(W, H), g = c.getContext('2d'); g.fillStyle = '#6fa3d6'; g.fillRect(0, 0, W, H); if (W > 4) g.drawImage(img, 0, 0, W, H);
  const t = pixelTexture(c); t.flipY = t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; SKY.value = t;
}
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(600, 24, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false, ...UNPAINTED,
    uniforms: { sunDir: { value: SUN }, uSky: SKY, haze: { value: new THREE.Vector3(...[1, 3, 5].map(i => parseInt(HAZE.slice(i, i + 2), 16) / 255)) } },
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 sunDir,haze; ${SKY_AT}
      void main(){ vec3 v=normalize(d);
        vec3 c=mix(skyAt(v),haze,exp(-max(v.y,0.)*22.));
        float s=max(dot(v,sunDir),0.); c+=vec3(1.,.88,.66)*(smoothstep(.99945,.99975,s)+pow(s,700.)*.55+pow(s,60.)*.12);
        gl_FragColor=vec4(c,1.); }`,
  }));
sky.renderOrder = 40;
sky.frustumCulled = false;
scene.add(sky);

