/* ════════════════════════════════════════════════════════════════════
   14. ovoz — Web Audio. Motor, shina, signal va menyu musiqasi shu yerda hisoblab yasaladi;
       qadam, eshik, zarba, qush, suv, olomon — CC0 yozuvlar (manbalari README'da)
   ════════════════════════════════════════════════════════════════════ */
const tovush = (() => {                          // sof hisob: Float32Array qaytaradi, brauzerga bog'liq emas
  const SR = 32000, rnd = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const level = (x, db = -17, drive = 0) => {    // o'rtacha balandlikka keltirish, cho'qqilarni yumshatish
    let m = 0, s = 0; for (const v of x) m += v; m /= x.length; for (let i = 0; i < x.length; i++) { x[i] -= m; s += x[i] * x[i]; }
    const g = 10 ** (db / 20) / Math.sqrt(s / x.length + 1e-12), k = 1 + drive; for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * g * k) / k; return x;
  };
  /* Ichki yonuv motori: har bir chaqnash — chiqarish quvuridagi so'nuvchi jaranglash va qisqa shovqin. Silindrlar bir xil emas, shuning uchun ovoz "tirik" */
  function motor({ cyl, rpm, sec, form, hiss, rough, seed, drive = .6 }) {
    const R = rnd(seed), period = SR * 120 / rpm, cycles = Math.max(2, Math.round(sec * rpm / 120)), N = Math.round(cycles * period), out = new Float32Array(N), L = Math.round(.085 * SR), noise = Float32Array.from({ length: 8192 }, () => R() * 2 - 1), env = new Float32Array(L), bank = [];
    for (let i = 0, a = 0; i < 8192; i++) { a += (noise[i] - a) * .72; noise[i] = a; }
    for (let i = 0; i < L; i++) env[i] = Math.exp(-i / SR * 120) * Math.min(1, i / 24);
    for (let q = 0; q < cyl; q++) { const k = new Float32Array(L), g = 1 + (R() - .5) * rough; for (const [f, a, d] of form) { const w = 2 * Math.PI * f * (1 + (R() - .5) * .05) / SR, p = R() * .7, e = Math.exp(-d / SR); let v = a * g; for (let i = 0; i < L; i++) { k[i] += v * Math.sin(w * i + p) * Math.min(1, i / 9); v *= e; } } bank.push(k); }
    for (let c = 0; c < cycles; c++) for (let q = 0; q < cyl; q++) {
      const at = Math.round((c + q / cyl + (R() - .5) * .006 * rough) * period + N) % N, a = 1 + (R() - .5) * .3 * rough, k = bank[q], o = (R() * 8192) | 0, h = hiss * (.7 + .6 * R());
      for (let i = 0, j = at; i < L; i++) { out[j] += a * k[i] + h * env[i] * noise[(o + i) & 8191]; if (++j === N) j = 0; }
    }
    return level(out, -17, drive);
  }
  const BYD = [[78, .62, 34], [150, .8, 46], [285, .7, 66], [520, .55, 100], [930, .40, 150], [1650, .28, 230], [2700, .16, 340]], DAMAS = [[92, .6, 30], [190, .8, 42], [375, .8, 58], [720, .75, 85], [1280, .62, 125], [2150, .45, 190], [3400, .24, 300]], DIZEL = [[52, .5, 28], [98, .9, 36], [185, .8, 55], [360, .65, 80], [820, .55, 130], [1500, .5, 190], [2600, .32, 280]];
  const motors = {
    bydPast: () => motor({ cyl: 4, rpm: 1300, sec: 1.7, form: BYD, hiss: .42, rough: .5, seed: 11, drive: .4 }), bydBaland: () => motor({ cyl: 4, rpm: 3400, sec: 1.1, form: BYD, hiss: .40, rough: .4, seed: 12, drive: .5 }),
    damasPast: () => motor({ cyl: 3, rpm: 1400, sec: 1.7, form: DAMAS, hiss: .75, rough: 1, seed: 21, drive: .9 }), damasBaland: () => motor({ cyl: 3, rpm: 3800, sec: 1.1, form: DAMAS, hiss: .72, rough: .8, seed: 22, drive: 1.1 }),
    elektr: () => { const N = SR * 1.6 | 0, y = shovqin(N / SR, 760, 130, 52), x = new Float32Array(N); for (let i = 0; i < N; i++) { const t = i / SR; x[i] = y[i] * .8 + (.30 * Math.sin(2 * Math.PI * 105 * t) + .22 * Math.sin(2 * Math.PI * 315 * t) + .10 * Math.sin(2 * Math.PI * 945 * t + .4 * Math.sin(2 * Math.PI * 5 * t))) * (1 + .10 * Math.sin(2 * Math.PI * 2.5 * t)); } return level(x); },      // trolleybus: motor g'uvillashi va shina
    dizel: () => motor({ cyl: 6, rpm: 900, sec: 2.2, form: DIZEL, hiss: .95, rough: .9, seed: 31, drive: .5 }),
    /* O'tib ketayotgan mashina: yumshoq motor + shinaning yo'ldagi shovqini */
    yengil: () => { const x = motor({ cyl: 4, rpm: 1900, sec: 1.9, form: BYD, hiss: .35, rough: .7, seed: 41 }), y = shovqin(x.length / SR, 1150, 220, 42); for (let i = 0; i < x.length; i++) x[i] = x[i] * .8 + y[i] * .75; return level(x); },
  };
  /* Halqa bo'ladigan shovqin: uchlari tutashtirilgan, ikki tomondan kesilgan */
  function shovqin(sec, lo, hi, seed) {
    const R = rnd(seed), N = Math.round(sec * SR), X = 3200, x = new Float32Array(N + X), a = 1 - Math.exp(-2 * Math.PI * lo / SR), b = 1 - Math.exp(-2 * Math.PI * hi / SR); let l = 0, l2 = 0, h = 0;
    for (let i = 0; i < N + X; i++) { l += (R() * 2 - 1 - l) * a; l2 += (l - l2) * a; h += (l2 - h) * b; x[i] = l2 - h; }
    const y = x.slice(0, N); for (let i = 0; i < X; i++) { const u = i / X * Math.PI / 2; y[i] = x[i] * Math.sin(u) + x[N + i] * Math.cos(u); } return level(y);
  }
  /* Tosh-tuproq: mayda toshlar tasodifiy chirsillaydi */
  function shagal() {
    const R = rnd(77), N = SR * 1.5 | 0, x = shovqin(1.5, 900, 160, 78); for (let i = 0; i < N; i++) x[i] *= .35;
    for (let n = 0; n < 520; n++) { const at = (R() * N) | 0, f = 700 + R() * 2600, a = .05 + .3 * R() ** 3, w = 2 * Math.PI * f / SR; for (let i = 0; i < 260; i++) x[(at + i) % N] += a * Math.sin(w * i) * Math.exp(-i / (24 + 40 * R())); }
    return level(x);
  }
  /* Signal: ikki tonli elektr karnay — garmonikalarga boy, 2–3 kHz atrofida jarangdor. Chastotalar halqaga butun son marta sig'adi */
  function karnay(tones, bright) {
    const N = SR / 5 | 0, x = new Float32Array(N); for (const f0 of tones) { const f = Math.round(f0 / 5) * 5; for (let k = 1; k * f < 9000; k++) { const F = k * f, a = (1 / k ** .75) * (.35 + bright * Math.exp(-(((F - 2500) / 1300) ** 2)) + .6 * Math.exp(-(((F - 700) / 500) ** 2))), w = 2 * Math.PI * F / SR, p = k * k * .7; for (let i = 0; i < N; i++) x[i] += a * Math.sin(w * i + p); } }
    return level(x, -15, .3);
  }
  /* Tungi chigirtkalar: uch-to'rt qisqa «chir», har biri o'z ohangi va oralig'ida; halqaga butun son marta sig'adi */
  function chigirtka() {
    const N = SR * 4.8 | 0, x = new Float32Array(N), R = rnd(61);
    for (const [f, gap, n, a, o] of [[4180, .60, 3, 1, 0], [4560, .80, 4, .55, .27], [3870, 1.2, 5, .4, .5], [4900, .48, 2, .22, .11]]) for (let t = o; t < 4.8 + o; t += gap) for (let q = 0; q < n; q++) {
      const at = (t + q * .031 + (R() - .5) * .004) * SR | 0, L = .019 * SR | 0, w = 2 * Math.PI * (f + (R() - .5) * 40) / SR, g = a * (.7 + .3 * q / n) * (.85 + .3 * R()); for (let i = 0; i < L; i++) x[(at + i) % N] += g * Math.sin(w * i) * Math.sin(Math.PI * i / L) ** 2;
    }
    return level(x, -24);
  }
  /* Starter: tishli g'ildirak ovlashi */
  function starter() { const N = SR * .75 | 0, x = new Float32Array(N), R = rnd(5); let p = 0, l = 0; for (let i = 0; i < N; i++) { const t = i / SR, beat = .5 + .5 * Math.sin(2 * Math.PI * 9.5 * t), f = 118 + 26 * beat; p += f / SR; l += (R() * 2 - 1 - l) * .3; const s = (p % 1) * 2 - 1; x[i] = (Math.tanh(s * 2) * .5 + Math.sin(2 * Math.PI * 5 * p) * .22 + l * .35) * (.35 + .65 * beat) * Math.min(1, i / 300, (N - i) / 900); } return level(x, -18); }
  /* Qo'ng'iroqsimon ohang: vokzal e'loni oldidan, mashina yoqilganda, manzilga yetganda */
  function jarang(notes, gap, tail) {
    const N = ((notes.length - 1) * gap + tail) * SR | 0, x = new Float32Array(N);
    notes.forEach((m, n) => { const f = 440 * 2 ** ((m - 69) / 12), o = n * gap * SR | 0; for (const [k, a, d] of [[1, 1, 3.2], [2, .32, 4.5], [4, .14, 8], [2.76, .05, 12]]) { const w = 2 * Math.PI * f * k / SR; for (let i = 0; i + o < N; i++) x[o + i] += a * Math.sin(w * i) * Math.exp(-d * i / SR) * Math.min(1, i / 90); } });
    for (let i = 1; i < 1600; i++) x[N - i] *= i / 1600; return level(x, -20, .2);
  }
  /* Menyu kuyi: Xorazm usulidagi 6/8 — ikki torli dutor, doira va past bas. Kuy shu o'yin uchun yozilgan. Bo'lib-bo'lib hisoblanadi (yield), sahifa qotmaydi */
  function* musiqa() {
    const S = 24000, e8 = .205, bars = 16, N = Math.round(bars * 6 * e8 * S), x = new Float32Array(N), R = rnd(99), hz = m => 440 * 2 ** ((m - 69) / 12), plucks = new Map();
    const pluck = m => {                          // tor: Karplus–Strong, kechikish kasr qismi bilan aniq sozlangan
      if (plucks.has(m)) return plucks.get(m); const L = S * 1.5 | 0, y = new Float32Array(L), D = S / hz(m) - .5, n = Math.floor(D), fr = D - n, d = new Float32Array(n + 2); let lp = 0; for (let i = 0; i < n + 2; i++) { lp += (R() * 2 - 1 - lp) * .62; d[i] = lp; }
      for (let i = n + 1; i > n * .18; i--) d[i] -= d[i - Math.floor(n * .18)] * .8; const size = n + 2, keep = .9965 - 22 / S * (hz(m) / 220); let w = 0;
      for (let i = 0; i < L; i++) { const a = d[(w + size - n) % size], b = d[(w + size - n - 1 + size) % size], c = d[(w + size - n - 2 + size * 2) % size], u = a + (b - a) * fr, v = b + (c - b) * fr; y[i] = i < n ? d[i] : (u + v) * .5 * keep; d[w] = y[i]; w = (w + 1) % size; }
      let p = 0; for (const v of y) p = Math.max(p, Math.abs(v)); for (let i = 0; i < L; i++) y[i] *= Math.min(1, (L - i) / 2400) / p; plucks.set(m, y); return y;
    };
    const add = (y, at, g) => { let j = ((at * S | 0) + N) % N; for (let i = 0; i < y.length; i++) { x[j] += y[i] * g; if (++j === N) j = 0; } };
    const dum = Float32Array.from({ length: S * .42 | 0 }, (_, i) => { const t = i / S; return Math.sin(2 * Math.PI * (82 * t + 3.2 * (1 - Math.exp(-t * 34)))) * Math.exp(-t * 11) + (R() * 2 - 1) * .18 * Math.exp(-t * 190); });
    const tak = Float32Array.from({ length: S * .16 | 0 }, (_, i) => { const t = i / S; return (Math.sin(2 * Math.PI * 415 * t) * .5 + Math.sin(2 * Math.PI * 660 * t) * .3 + (R() * 2 - 1) * .55) * Math.exp(-t * 48); });
    const zil = Float32Array.from({ length: S * .14 | 0 }, (_, i) => { const t = i / S; return (Math.sin(2 * Math.PI * 5210 * t) + Math.sin(2 * Math.PI * 6470 * t) + Math.sin(2 * Math.PI * 7930 * t)) * .33 * Math.exp(-t * 42); });
    const kuy = [[69, 2, 69, 1, 72, 1, 70, 1, 69, 1], [67, 1, 69, 1, 70, 1, 69, 3], [67, 2, 67, 1, 70, 1, 69, 1, 67, 1], [65, 1, 67, 1, 69, 1, 67, 3], [65, 2, 69, 1, 67, 1, 65, 1, 64, 1], [65, 1, 64, 1, 65, 1, 67, 3], [64, 2, 65, 1, 64, 1, 62, 1, 60, 1], [62, 6], [74, 2, 74, 1, 76, 1, 74, 1, 72, 1], [74, 3, 69, 3], [72, 2, 72, 1, 74, 1, 72, 1, 70, 1], [72, 3, 67, 3], [70, 2, 70, 1, 72, 1, 70, 1, 69, 1], [69, 1, 70, 1, 69, 1, 67, 3], [65, 1, 67, 1, 65, 1, 64, 1, 65, 1, 64, 1], [62, 6]], bas = [38, 38, 36, 41, 41, 36, 33, 38, 38, 38, 36, 36, 34, 41, 33, 38];
    for (let b = 0; b < bars; b++) {
      const T = b * 6 * e8; let at = 0; const K = kuy[b];
      for (let i = 0; i < K.length; i += 2) { const m = K[i], len = K[i + 1]; for (let k = 0; k < len; k += len > 2 ? .5 : len) { const tr = len > 2 ? .34 + .3 * Math.sin(Math.PI * Math.min(1, k / len + .12)) : .62, t = T + (at + k) * e8 + (R() - .5) * .008; add(pluck(m), t, tr); add(pluck(k % 1 ? 57 : 50), t + .012, tr * .42); } at += len; yield; }
      for (const [s, h, g] of [[0, dum, .75], [2, tak, .20], [3, dum, .5], [4, tak, .26], [5, tak, .13]]) if (b > 3 || s === 0) add(h, T + s * e8, g * (.9 + .2 * R())); if (b > 7) for (const s of [0, 1, 2, 3, 4, 5]) add(zil, T + s * e8, s % 3 ? .035 : .07);
      const f = hz(bas[b]), L = 6 * e8 * S * 1.06 | 0, y = new Float32Array(L); for (let i = 0; i < L; i++) { const t = i / S, v = Math.min(1, t / .12, (L - i) / S / .16); y[i] = (Math.sin(2 * Math.PI * f * t) + .45 * Math.sin(4 * Math.PI * f * t) + .22 * Math.sin(6 * Math.PI * f * t) + .10 * Math.sin(2 * Math.PI * f * 4.003 * t) + .07 * Math.sin(2 * Math.PI * f * 5.99 * t)) * v; } add(y, T, .20); yield;
    }
    const d = [[.137, .22], [.211, .16], [.293, .11]].map(([t, g]) => [t * S | 0, g]), y = x.slice(); yield; for (const [o, g] of d) { for (let i = 0; i < N; i++) y[i] += x[(i + N - o) % N] * g; yield; }      // zalning yengil aks-sadosi
    return { x: level(y, -19, .25), rate: S };
  }
  /* Musht: past «gup» va qisqa teri shovqini; havo — qo'l shuvillashi */
  function zarba(f0, hiss, sec) { const N = SR * sec | 0, x = new Float32Array(N), R = rnd(61 + f0); let p = 0, l = 0, l2 = 0; for (let i = 0; i < N; i++) { const t = i / SR; p += (f0 * (.42 + .58 * Math.exp(-t * 26))) / SR; l += (R() * 2 - 1 - l) * .34; l2 += (l - l2) * .5; x[i] = (Math.sin(2 * Math.PI * p) * Math.exp(-t * 17) + l2 * hiss * Math.exp(-t * 62)) * Math.min(1, i / 28, (N - i) / 500); } return level(x, -15, .5); }
  function shuv() { const N = SR * .20 | 0, x = new Float32Array(N), R = rnd(63); let a = 0, b = 0; for (let i = 0; i < N; i++) { const u = i / N, k = .10 + .22 * Math.sin(Math.PI * u); a += (R() * 2 - 1 - a) * k; b += (a - b) * .07; x[i] = (a - b) * Math.sin(Math.PI * u) ** 2; } return level(x, -20); }
  return { SR, zarba, shuv, motors, shovqin, shagal, karnay, chigirtka, starter, jarang, musiqa };
})();
/*OVOZ*/
const ovoz = (() => {
  const $ = id => document.getElementById(id), KEY = 'urganch-ovoz', set = { oyin: .8, musiqa: .5, yoq: false }, R = Math.random, any = (a, b) => a + (b - a) * R();
  try { const o = JSON.parse(localStorage.getItem(KEY)); for (const k of ['oyin', 'musiqa']) if (o?.[k] >= 0 && o[k] <= 1) set[k] = o[k]; set.yoq = o?.yoq === true; } catch { /* ramkada xotira yopiq bo'lishi mumkin */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch { /* shu safargagina amal qiladi */ } };
  const B = { one: {}, t0: 0 }, G = {}, seen = { shake: new Map(), door: new Map(), step: 0, air: false, sit: false }; let C = null, mode = 'menyu', broken = false, live = 0, wait = 0, slow = 0, clock = 0, hitAt = 0;

  /* ── Tayyorlash: yozuvlar ochiladi, qolganlari bo'lib-bo'lib hisoblanadi, shuning uchun menyu qotmaydi ── */
  const buffer = (x, rate = tovush.SR) => { const b = new AudioBuffer({ length: x.length, sampleRate: rate, numberOfChannels: 1 }); b.copyToChannel(x, 0); return b; }, rest = () => new Promise(r => setTimeout(r, 12));
  async function prepare() {
    try {
      const D = JSON.parse($('ovoz-data').textContent), O = new (window.OfflineAudioContext ?? window.webkitOfflineAudioContext)(1, 1, tovush.SR), open = s => new Promise((ok, no) => { O.decodeAudioData(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, ok, no)?.catch?.(no); });
      const bir = await open(D.bir), x = bir.getChannelData(0); let k = 0; for (let i = 0; i < tovush.SR * .24; i++) if (Math.abs(x[i]) > Math.abs(x[k])) k = i;      // boshidagi belgi: har brauzerda mp3 biroz surilib ochiladi
      B.t0 = k / tovush.SR; B.bir = { buf: bir }; B.one = D.one; await rest();
      for (const n in tovush.motors) { B[n] = { buf: buffer(tovush.motors[n]()) }; await rest(); }
      for (const [n, f] of [['shovqin', () => tovush.shovqin(2.3, 900, 90, 1)], ['shagal', tovush.shagal], ['chigirtka', tovush.chigirtka], ['signalbyd', () => tovush.karnay([415, 520], 1)], ['signaldamas', () => tovush.karnay([465], 1.3)], ['signalbus', () => tovush.karnay([290, 365], .7)], ['starter', tovush.starter], ['musht', () => tovush.zarba(150, 2.4, .20)], ['oyoq', () => tovush.zarba(105, 1.7, .26)], ['shuv', tovush.shuv], ['vokzal', () => tovush.jarang([76, 72, 67], .45, 1.8)], ['yetdi', () => tovush.jarang([67, 72, 76, 79], .13, 1.5)], ['buyurtma', () => tovush.jarang([79, 86, 79, 86], .15, 1.1)], ['pul', () => tovush.jarang([84, 91], .07, .9)], ['yoqildi', () => tovush.jarang([74, 81], .11, .9)]]) { B[n] = { buf: buffer(f()) }; await rest(); }
      for (const n in D.halqa) { const [a, L, s] = D.halqa[n]; B[n] = { buf: await open(s), a, b: a + L }; await rest(); }
      B.ready = true; const g = tovush.musiqa(); let r; do { r = g.next(); await rest(); } while (!r.done); B.musiqa = { buf: buffer(r.value.x, r.value.rate) }; apply();
    } catch (e) { fail(e); }
  }
  const fail = e => { if (!broken) console.warn('Ovoz ishlamadi:', e); broken = true; try { C?.suspend(); } catch { /* ovozsiz davom etadi */ } };

  /* ── Zanjir: dunyo → (tunnel aks-sadosi) → o'yin ┐
                              menyu tovushlari, kuy ┴→ umumiy → cheklagich → karnay ── */
  const gain = (v, to) => { const g = C.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, low = (f, to) => { const q = C.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = f; q.Q.value = .4; q.connect(to); return q; };
  const panner = to => { if (!C.createStereoPanner) return Object.assign(gain(1, to), { pan: null }); const p = C.createStereoPanner(); p.connect(to); return p; };
  const to = (p, v, lag = .06) => { if (!p) return; if (Math.abs((p.want ?? 1e9) - v) < Math.abs(v) * .006 + 1e-5) return; p.want = v; p.setTargetAtTime(v, C.currentTime, lag); };
  function wire() {
    C = new (window.AudioContext ?? window.webkitAudioContext)({ latencyHint: 'balanced' });
    const L = G.chiqish = C.createDynamicsCompressor(); L.threshold.value = -10; L.knee.value = 8; L.ratio.value = 12; L.attack.value = .002; L.release.value = .16; L.connect(C.destination);
    G.usta = gain(1, L); G.oyin = gain(0, G.usta); G.menyu = gain(0, G.usta); G.kuy = gain(0, G.usta); G.dunyo = gain(1, G.oyin);
    G.tunnel = gain(0); const d = C.createDelay(.3), f = low(1900, G.oyin), back = gain(.46, d); d.delayTime.value = .087; G.dunyo.connect(G.tunnel); G.tunnel.connect(d); d.connect(f); f.connect(back);
    C.onstatechange = () => { if (C.state === 'running') apply(); };
  }
  const needed = () => !set.yoq && !broken && !document.hidden && !gone.now;
  function settle() { if (!C) return; if (needed()) { if (C.state !== 'running') C.resume()?.catch?.(() => {}); } else if (C.state === 'running') C.suspend()?.catch?.(() => {}); }
  /* Brauzer ovozga faqat bosish yoki tugmadan keyin ruxsat beradi */
  function wake(e) { if (e.type === 'pointerdown' && e.pointerType !== 'mouse' || broken) return; try { if (!C && !set.yoq) wire(); settle(); apply(); } catch (x) { fail(x); } }
  for (const t of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', settle); addEventListener('pagehide', () => C?.suspend?.()); addEventListener('pageshow', settle);
  let song = null;
  function apply() {
    if (!C || broken) return; const v = set.oyin ** 2 * 1.25, m = set.musiqa ** 2 * .9, on = mode === 'menyu' && m > 0;
    to(G.oyin.gain, mode === 'oyin' ? v : mode === 'xarita' ? v * .14 : 0, mode === 'oyin' ? .16 : .09); to(G.menyu.gain, v * .8, .02); to(G.kuy.gain, on ? m : 0, on ? .5 : .22);
    if (on && !song && B.musiqa) { song = C.createBufferSource(); song.buffer = B.musiqa.buf; song.loop = true; song.connect(G.kuy); song.start(); } else if (!on && song) { song.stop(C.currentTime + 1.4); song = null; }
  }
  const scene = m => { if (mode === m) return; mode = m; apply(); };

  /* ── Bir martalik tovush va halqa ── */
  function play(name, { vol = 1, rate = 1, pan = 0, at = 0, dull = 0, bus = G.dunyo } = {}) {
    if (!C || C.state !== 'running' || live > 26 || vol < .004) return; const c = B.one[name], own = !c && B[name]; if (!c && !own) return;
    const s = C.createBufferSource(), g = gain(vol), t = C.currentTime + at, p = pan ? panner(bus) : bus; s.buffer = own ? own.buf : B.bir.buf; s.playbackRate.value = rate; if (p.pan) p.pan.value = clamp(pan, -1, 1); s.connect(g); g.connect(dull ? low(dull, p) : p);
    live++; s.onended = () => { live--; g.disconnect(); }; if (own) s.start(t); else s.start(t, Math.max(0, B.t0 + c[0] - .002), c[1] + .01);
  }
  function loop(name, out, vol = 0) {
    const s = C.createBufferSource(), g = gain(vol, out), b = B[name], a = b.a ?? 0, e = b.b ?? b.buf.duration; s.buffer = b.buf; s.loop = true; s.loopStart = a; s.loopEnd = e; s.connect(g); s.start(0, a + R() * (e - a));
    return { set(v, rate, lag) { to(g.gain, v, lag); if (rate) to(s.playbackRate, clamp(rate, .1, 4), lag); }, stop(t = .12) { to(g.gain, 0, t / 3); s.stop(C.currentTime + t * 2); s.onended = () => g.disconnect(); } };
  }
  /* Tinglovchi — o'yinchi turgan joy, chap-o'ng tomoni — kameradan */
  const me = () => (driving ? car : player).pos;
  function ear(x, z, y = 0) { const o = me(), e = camera.matrixWorld.elements, dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), m = Math.hypot(d, (y - o.y) * 2.2) / M; return { m, pan: d < .05 ? 0 : (dx * e[0] + dz * e[2]) / d * .85 * clamp(m / 4, 0, 1), dull: 1100 + 12000 / (1 + m / 13) }; }
  const near = (m, r) => 1 / (1 + (m / r) ** 1.6);

  /* Sirli uy: tayyor to'lqinni saqlash, bir marta chalish va joyiga qarab uzluksiz chalish */
  const held = {}, alive = () => C && C.state === 'running' && !broken, keepWave = (name, x, rate) => { try { B[name] = { buf: buffer(x, rate) }; } catch (e) { fail(e); } };
  function at(name, x, z, vol = 1, rate = 1) { if (!alive() || !B[name]) return; const o = ear(x, z, player.pos.y); play(name, { vol: vol * near(o.m, 9), rate, pan: o.pan }); }
  /* O'yinchining o'z qo'shig'i: fayl faqat shu qurilmada (IndexedDB) turadi, plastinkada bizning kuy o'rniga chalinadi */
  const tape = { el: null, name: '', at: 0 }, shelf = (kind, v) => new Promise((ok, no) => { const r = indexedDB.open('urganch', 1); r.onupgradeneeded = () => r.result.createObjectStore('fayl'); r.onerror = () => no(r.error); r.onsuccess = () => { const s = r.result.transaction('fayl', kind).objectStore('fayl'), q = kind === 'readonly' ? s.get('plastinka') : v ? s.put(v, 'plastinka') : s.delete('plastinka'); q.onsuccess = () => { ok(q.result); r.result.close(); }; q.onerror = () => no(q.error); }; });
  function setTape(file) {
    if (held.plastinka) { held.plastinka.stop(.1); delete held.plastinka; } if (tape.el) { tape.el.pause(); URL.revokeObjectURL(tape.el.src); } tape.el = null; tape.src = null; tape.name = file?.name ?? '';
    if (file) { const el = tape.el = new Audio(URL.createObjectURL(file)); el.loop = true; el.preservesPitch = false; el.ontimeupdate = () => { if (performance.now() - tape.at > 900) el.pause(); }; el.onerror = () => { if (tape.el === el) { setTape(null); shelf('readwrite', null).catch(() => {}); $('qoshiq').textContent = "Bu fayl ochilmadi, boshqasini tanlang"; } }; }
    const b = $('qoshiq'); b.textContent = file ? tape.name : "O'z qo'shig'imni qo'yish"; $('qoshiq-yoq').hidden = !file;
  }
  const spin = (el, out) => { tape.src ??= C.createMediaElementSource(el); const g = gain(0, out); tape.src.connect(g); return { set(v, rate) { tape.at = performance.now(); to(g.gain, v * .8, .2); if (rate) el.playbackRate = clamp(rate, .5, 1.5); if (el.paused) el.play().catch(() => {}); }, stop(t = .3) { to(g.gain, 0, t / 3); const s = tape.src; setTimeout(() => { s.disconnect(g); g.disconnect(); if (!held.plastinka) el.pause(); }, t * 1000); } }; };
  function hold(name, vol, x, z, dull = 9000, rate = 0) {
    const own = name === 'plastinka' && tape.el; if (!alive() || !own && !B[name]) return; let q = held[name]; if (vol < .003) { if (q) { q.stop(.4); delete held[name]; } return; }
    if (!q) { const p = panner(G.dunyo), f = low(dull, p); q = held[name] = Object.assign(own ? spin(own, f) : loop(name, f), { p, f }); } q.set(vol, rate, .2); to(q.f.frequency, dull, .2); if (q.p.pan) to(q.p.pan, clamp(ear(x, z, player.pos.y).pan, -1, 1), .15);
  }

  /* Mushtlashish tovushlari */
  function fight(kind, x, z, hard) {
    if (!C || C.state !== 'running' || !B.ready || broken) return; try {
      const o = ear(x, z, player.pos.y), g = near(o.m, 9); if (kind === 'havo') play('shuv', { vol: hard ? .42 : .30, rate: hard ? .72 : any(.95, 1.15), pan: o.pan });
      else { if (kind !== 'yiqilish') play(kind === 'tepki' ? 'oyoq' : 'musht', { vol: .85 * g, rate: any(.9, 1.12), pan: o.pan }); if (kind !== 'zarba' || hard) play('tushish', { vol: .55 * g, rate: any(.8, .95), at: kind === 'yiqilish' ? .12 : .30, pan: o.pan }); play(`mato${R() * 2 | 0}`, { vol: .22 * g, rate: any(1, 1.3), pan: o.pan }); }
    } catch (e) { fail(e); }
  }

  /* ── O'yinchi mashinasi: motor aylanishi, uzatma, shina, shamol ── */
  const GEAR = [1000, 530, 325, 208, 132];       // Damas: 1 m/s ga to'g'ri keladigan aylanish
  let E = null, horn = null;
  function engineOn(q) {
    const snd = q.spec.sound, D = snd !== 'elektr' && !q.spec.hybrid, S = { elektr: ['elektr', 'elektr', 1700, 1700, 1], damas: ['damasPast', 'damasBaland', 1400, 3800, 1], byd: ['bydPast', 'bydBaland', 1300, 3400, 1], dizel: ['dizel', 'dizel', 900, 1500, .46] }[snd], out = gain(1, G.dunyo), lp = low(900, out); E = { q, D, S, out, lp, rpm: D ? 300 : 700, gear: 0, cut: 0, hold: 0, t: 0, load: 0, a: loop(S[0], lp), b: loop(S[1], lp), c: loop('generator', lp), yol: loop('shovqin', out), shamol: loop('shovqin', out), shina: loop('chiyillash', out), tosh: loop('shagal', out) };
    if (D) { if (q.stolen && !q.off) E.t = 1.3; else play('starter', { vol: .34 }); q.off = true; } else {
      play('yoqildi', { vol: .3 }); E.osc = [1, 2.02].map((k, i) => { const o = C.createOscillator(), g = gain(0, out); o.type = i ? 'triangle' : 'sine'; o.frequency.value = 150; o.connect(g); o.start(); return { o, g, k }; });
    }
  }
  function engineOff() { const e = E; E = null; for (const k of ['a', 'b', 'c']) { e[k].set(0, .35, .16); e[k].stop(.5); } for (const k of ['yol', 'shamol', 'shina', 'tosh']) e[k].stop(.25); for (const { o, g } of e.osc ?? []) { to(g.gain, 0, .1); o.stop(C.currentTime + .6); } setTimeout(() => e.out.disconnect(), 1300); }
  function engine(dt) {
    const on = driving && !player.act; if (E && (!on || E.q !== car)) engineOff(); if (!on) return; if (!E) engineOn(car);
    const e = E, q = car, v = Math.abs(q.vf), way = input.fwd, hand = input.brake, push = way > 0 && q.vf > -.4 ? way : way < 0 && q.vf < .4 ? -way * .7 : 0, hard = !player.air && onAsphalt(q.pos.x, q.pos.z, 1.6) || q.pos.y < -.3 || q.pos.y > .5; e.t += dt; e.cut -= dt; e.hold -= dt;
    const catches = e.D ? smooth(.50, .72, e.t) : smooth(.1, .9, e.t); let load = push;
    if (e.D) {                                    // besh pog'onali quti: aylanish ko'tariladi, uzatma almashganda gaz bir lahza uziladi
      const r = v * GEAR[e.gear]; if (q.vf < -.4) e.gear = 0; else if (e.hold < 0) { if (r > lerp(2900, 5000, push) && e.gear < 4) { e.gear++; e.cut = .2; e.hold = .55; } else if (e.gear && r < lerp(1250, 2200, push)) { e.gear--; e.hold = .4; if (push) e.cut = .1; } }
      if (e.cut > 0) load = .08; const flare = e.t < 1.2 ? 1100 * Math.sin(Math.PI * smooth(.5, 1.2, e.t)) : 0; e.rpm = damp(e.rpm, Math.max(880 + flare + load * 1500 * (1 - smooth(2, 7, v)), Math.min(5900, v * GEAR[e.gear])), e.cut > 0 ? 7 : 11, dt);
    } else { const want = 1020 + push * (1050 + 2300 * clamp(v / 36, 0, 1)) + v * 27; e.rpm = damp(e.rpm, want, want > e.rpm ? 2.7 : 2.1, dt); }      // BYD: pog'onasiz gibrid — aylanish gazga ergashadi
    e.load = damp(e.load, load, load > e.load ? 14 : 8, dt); const L = e.load, n = e.rpm * (1 + .006 * Math.sin(e.t * 9.1) + .004 * Math.sin(e.t * 23)), x = e.D ? smooth(2200, 3500, n) : smooth(2000, 3100, n), vol = catches * (e.D ? .10 + .38 * L + .20 * clamp((n - 900) / 4600, 0, 1) : .075 + .32 * L + .16 * clamp((n - 1000) / 3800, 0, 1));
    e.a.set(vol * Math.cos(x * Math.PI / 2), n * e.S[4] / e.S[2], .03); e.b.set(vol * Math.sin(x * Math.PI / 2), n * e.S[4] / e.S[3], .03); e.c.set(vol * (e.D ? .30 : .13) * (.6 + .4 * L), n / (e.D ? 2040 : 2300), .03); to(e.lp.frequency, 850 + 5600 * L ** .8 + n * .32, .06);
    for (const { o, g, k } of e.osc ?? []) { to(o.frequency, (150 + v * 47) * k, .04); to(g.gain, (.007 + .022 * Math.max(L, way < 0 && q.vf > 1 ? .8 : 0)) * smooth(.4, 5, v) * (1 - .6 * smooth(26, 44, v)) / k, .08); }
    e.yol.set((hard ? .30 : .16) * clamp(v / 38, 0, 1.2) ** 1.15, .62 + v / 46, .08); e.shamol.set(.26 * clamp((v - 11) / 34, 0, 1.1) ** 1.8, 1.9 + v / 60, .1);
    const drift = Math.max(smooth(1.6, 5.4, q.slip), hand ? .75 * smooth(3, 9, v) : 0, way < 0 ? .4 * smooth(9, 17, q.vf) : 0, !e.D && push > .8 && q.vf > .2 ? .35 * (1 - smooth(1.5, 5, q.vf)) : 0);
    e.shina.set(hard ? .62 * drift ** 1.2 : 0, .84 + .22 * clamp(v / 32, 0, 1) + .05 * Math.sin(e.t * 13) * drift, .045); e.tosh.set(hard ? .05 * drift : .30 * clamp(v / 11, 0, 1) + .2 * drift, .72 + v / 45, .07);
  }
  function hornKey() {
    const on = driving && !player.act && (keys.has('KeyE') || !!touch.signal); if (on && !horn) horn = loop(car.spec.horn, G.dunyo, 0), horn.set(car.spec.horn === 'signaldamas' ? .34 : .40, 0, .008); else if (!on && horn) { horn.stop(.05); horn = null; }
  }

  /* ── Yurish, eshik, zarba: har kadrda tekshiriladi ── */
  const lawns = MAP.greens.map(g => { const r = unpack(g, 1), xs = r.map(p => p[0]), zs = r.map(p => p[1]); return { r, b: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)] }; }), green = (x, z, m = 0) => lawns.some(({ r, b }) => x > b[0] - m && x < b[2] + m && z > b[1] - m && z < b[3] + m && (m || insideRing(r, x, z)));
  function step(level) { const p = player.pos, soft = p.y < .2 && p.y > -.2 && green(p.x, p.z) && !onAsphalt(p.x, p.z, 1.2); play(soft ? `maysa${R() * 4 | 0}` : `qadam${R() * 5 | 0}`, { vol: level * (soft ? .75 : 1) * any(.8, 1.1), rate: any(.9, 1.12), pan: any(-.12, .12) }); }
  function events() {
    const p = player, now = C.currentTime, walk = !driving && (!p.act || p.act.step === 'walk');
    const k = Math.floor(p.phase / Math.PI - .5); if (k !== seen.step) { if (!p.air && !p.sit && (walk ? p.speed > .4 : !!p.act)) step(walk ? lerp(.34, .85, smooth(1.5, 9, p.speed)) : .24); seen.step = k; }
    if (p.air !== seen.air) { seen.air = p.air; if (p.air && p.vy > 1) { play('mato1', { vol: .22, rate: 1.1 }); step(.5); } else if (!p.air && walk) { step(.6 + .3 * p.land); play('tushish', { vol: .6 * p.land, rate: any(.95, 1.1) }); if (p.land > .6) play('mato0', { vol: .2, at: .04 }); } }
    if (p.sit !== seen.sit) { seen.sit = p.sit; if (walk) play(p.sit ? 'mato0' : 'mato1', { vol: .34, rate: any(.95, 1.1) }); }
    for (const q of cars) {
      const o = ear(q.pos.x, q.pos.z, q.pos.y), g = near(o.m, 9), D = !q.spec.hybrid;
      for (const s of [1, -1]) { const id = q.id * 2 + (s > 0 ? 1 : 0), was = seen.door.get(id) ?? 0, is = q.doors[s].open; if (is !== was) { seen.door.set(id, is); if (!was) { play('dasta', { vol: .42 * g, rate: D ? 1.1 : .85, pan: o.pan }); play('eshik1', { vol: .22 * g, rate: D ? 1.25 : .9, at: .05, pan: o.pan }); } else if (!is) { play('eshik0', { vol: .62 * g, rate: D ? 1.2 : .82, pan: o.pan }); play('gup', { vol: (D ? .25 : .5) * g, rate: D ? 1.5 : 1, pan: o.pan }); if (D) play('tiq0', { vol: .10 * g, rate: .8, pan: o.pan }); } } }
      const was = seen.shake.get(q.id) ?? 0, h = q.shake; seen.shake.set(q.id, h);
      if (h > .035 && h > was + .025 && now - hitAt > .11) {
        hitAt = now; const i = R() * 3 | 0; play('gup', { vol: clamp(.25 + h, 0, .8) * g, rate: any(.85, 1.1), pan: o.pan });
        if (h < .15) play(`tiq${i % 2}`, { vol: (.10 + 1.6 * h) * g, rate: any(.7, 1), pan: o.pan }); else play(`tunuka${i}`, { vol: clamp(.35 + h * .7, 0, .95) * g, rate: any(.86, 1.12), pan: o.pan });
        if (h > .40) play(`avariya${i % 2}`, { vol: clamp(.2 + h * .7, 0, .9) * g, rate: any(.9, 1.08), pan: o.pan }); if (h > .62) play('oyna', { vol: .55 * h * g, at: .05, rate: any(.95, 1.15), pan: o.pan });
      }
    }
  }

  /* ── Atrofdagi mashinalar: eng yaqinlari motor bilan eshitiladi, qolgani umumiy shovqinda ── */
  const POOL = { yengil: 3, tez: 4, orta: 6, chiroyli: 8 }, voices = new Map(), honked = new Map(); let honkAt = 0, noise = 0;
  function honk(n, len, soft = 1) { const o = ear(n.pos.x, n.pos.z, n.pos.y), b = n.k.bus ? 'signalbus' : n.id % 3 ? 'signalbyd' : 'signaldamas', p = panner(G.dunyo), h = loop(b, low(o.dull, p), 0); if (p.pan) p.pan.value = clamp(o.pan, -1, 1); h.set(.42 * near(o.m, 16) * soft, .86 + (n.id * 7 % 11) / 36, .01); setTimeout(() => { h.stop(.05); setTimeout(() => p.disconnect(), 400); }, len * 1000); }
  function street(dt) {
    const o = me(), lv = driving ? car.vel : player.vel, k = driving ? 1 : 0, L = []; let busy = 0;
    for (const n of traffic.npc) if (n.live) { const d = Math.hypot(n.pos.x - o.x, n.pos.z - o.z) + Math.abs(n.pos.y - o.y) * 4; if (d < 42) L.push([d * (n.v < 1 ? 1.35 : 1) * (n.k.bus ? .75 : 1) * (voices.has(n) ? .82 : 1), n]); if (d < 62) busy++; }
    noise = damp(noise, Math.min(1, busy / 16), 1.2, dt); L.sort((a, b) => a[0] - b[0]); const use = new Set(L.slice(0, POOL[tier] ?? 4).map(q => q[1]));
    for (const [n, s] of voices) if (!use.has(n) || !n.live) { s.h.stop(.3); voices.delete(n); setTimeout(() => s.p.disconnect(), 900); }
    for (const n of use) {
      let s = voices.get(n); if (!s) { const p = panner(G.dunyo), f = low(2000, p); voices.set(n, s = { p, f, h: loop(n.k.trolley ? 'elektr' : n.k.bus ? 'dizel' : 'yengil', f), v: n.v, tone: .88 + (n.id * 13 % 17) / 62 }); }
      const e = ear(n.pos.x, n.pos.z, n.pos.y), d = Math.max(e.m, .5) * M, vr = ((n.vel.x - lv.x * k) * (n.pos.x - o.x) + (n.vel.z - lv.z * k) * (n.pos.z - o.z)) / d, acc = clamp((n.v - s.v) / Math.max(dt, .01), -4, 4);
      s.h.set((n.k.bus ? .62 : .42) * (.26 + .74 * clamp(n.v / 11, 0, 1) + (acc > 0 ? .07 * acc : 0)) * near(e.m, 8), s.tone * (.58 + n.v / 19 + Math.max(0, acc) * .05) * 343 / (343 + clamp(vr, -60, 60) * 1.5), .09); to(s.p.pan, clamp(e.pan, -1, 1), .07); to(s.f.frequency, e.dull, .1);
      if (n.v > 3) s.ran = true; else if (n.k.bus && s.ran && n.v < .5) { s.ran = false; play('havo', { vol: .5 * near(e.m, 9), pan: e.pan, rate: .9 }); } s.v = n.v;      // avtobus to'xtaganda havo tormozi
      if (n.blk?.own && !n.red && n.still > 2.4 && clock > honkAt && clock > (honked.get(n) ?? 0)) { honk(n, any(.16, .55)); if (R() < .45) setTimeout(() => { if (mode === 'oyin' && C.state === 'running') honk(n, .18); }, 780); honkAt = clock + any(.9, 2); honked.set(n, clock + any(4, 9)); }      // yo'lini to'sib tursangiz, signal chaladi
    }
  }

  /* ── Shahar: umumiy shovqin, qushlar, favvora va kanal, olomon, vokzal ohangi ── */
  const bed = {}, springs = []; let bird = 3, beep = 9, bell = 5, inPark = false;
  function city(dt) {
    const o = me(), v = driving ? Math.abs(car.vf) : 0, deep = o.y < -.5 || sirli.k > .5, calm = 1 - .55 * smooth(4, 20, v), bedded = (n, vol) => { if (vol > .004 && !bed[n]) { const p = panner(G.dunyo); bed[n] = Object.assign(loop(n, p), { p }); } bed[n]?.set(vol, 0, .5); };
    to(G.tunnel.gain, deep ? .55 : 0, .25); bedded('shahar', (.075 + .115 * noise) * calm * (deep ? .4 : 1) * (.45 + .55 * vaqt.crowd)); bedded('chigirtka', deep ? 0 : (inPark ? .34 : .13) * vaqt.dark * calm);
    if ((slow -= dt) < 0) {
      slow = .3; inPark = green(o.x, o.z, 5);
      if (!springs.length) { for (const f of fountains) springs.push([f[0], f[1], 1]); for (const w of MAP.water) if (!w[0]) { const r = unpack(w[1]); r.forEach((p, i) => { const q = r[(i + 1) % r.length], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 7); for (let j = 0; j < n; j++) springs.push([lerp(p[0], q[0], j / n), lerp(p[1], q[1], j / n), .22]); }); } }
      let best = 0, at = null; for (const s of springs) { const g = s[2] * near(Math.hypot(s[0] - o.x, s[1] - o.z) / M, 15); if (g > best) { best = g; at = s; } } bedded('suv', best > .02 ? .38 * best * calm * (deep ? .1 : 1) : 0); if (at && bed.suv) to(bed.suv.p.pan, clamp(ear(at[0], at[1]).pan * .8, -1, 1), .3);
      let people = 0; for (const p of traffic.peds) if (p.live) people += near(Math.hypot(p.x - o.x, p.z - o.z) / M, 7) ** 1.5; bedded('olomon', .17 * smooth(1.2, 9, people) * calm * (deep ? .3 : 1));
    }
    if (!deep && v < 13 && vaqt.dark < .3 && (bird -= dt) < 0) { play(`qush${R() * 3 | 0}`, { vol: any(.10, .26) * (inPark ? 1 : .5), rate: any(.92, 1.16), pan: any(-.9, .9), dull: any(4500, 11000) }); bird = inPark ? any(2.5, 8) : any(8, 22); }
    if ((beep -= dt) < 0) { beep = any(11, 32); const L = traffic.npc.filter(n => n.live && !n.k.bus && Math.hypot(n.pos.x - o.x, n.pos.z - o.z) > 14 && Math.hypot(n.pos.x - o.x, n.pos.z - o.z) < 46); if (L.length) honk(L[R() * L.length | 0], any(.1, .3), .7); }
    const st = CITY_CONFIG.landmarks.find(l => l.id === 'vokzal'), d = Math.hypot(st.x - o.x, st.z - o.z); if (d < 55 && (bell -= dt) < 0) { play('vokzal', { vol: .5 * near(d / M, 45), pan: ear(st.x, st.z).pan, dull: 3200 }); bell = any(38, 70); }
  }

  function update(dt) {
    if (!C || C.state !== 'running' || !B.ready || broken) return;
    try { clock += dt; hornKey(); events(); if ((wait += dt) > .031) { const t = Math.min(wait, .2); wait = 0; engine(t); street(t); city(t); } } catch (e) { fail(e); }
  }
  /* ── Sozlamalar ── */
  const ui = (name, vol = .5, rate = 1) => { if (C && B.bir) try { play(name, { vol, rate, bus: G.menyu }); } catch (e) { fail(e); } };
  function show() { for (const k of ['oyin', 'musiqa']) { const r = $(`ovoz-${k}`); r.value = Math.round(set[k] * 100); r.style.setProperty('--k', `${r.value}%`); r.nextElementSibling.textContent = `${r.value}%`; } $('jim').textContent = set.yoq ? 'Ovozni yoqish' : "Ovozni o'chirish"; $('ovozlar').classList.toggle('jim', set.yoq); }
  function mute(v = !set.yoq) { set.yoq = v; keep(); show(); try { if (!v && !C) wire(); settle(); apply(); } catch (e) { fail(e); } return v; }
  for (const k of ['oyin', 'musiqa']) { const r = $(`ovoz-${k}`); r.addEventListener('input', () => { set[k] = r.value / 100; if (set.yoq) mute(false); keep(); show(); apply(); }); r.addEventListener('change', () => { if (k === 'oyin') ui('ha', .6); }); }
  $('jim').addEventListener('click', () => { if (!mute()) setTimeout(() => ui('ha', .6), 120); }); show();
  $('qoshiq').addEventListener('click', () => $('qoshiq-fayl').click()); $('qoshiq-fayl').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) { setTape(f); shelf('readwrite', f).catch(() => {}); } });
  $('qoshiq-yoq').addEventListener('click', () => { setTape(null); shelf('readwrite', null).catch(() => {}); }); try { shelf('readonly').then(f => { if (f && !tape.el) setTape(f); }).catch(() => {}); } catch { /* xotira yopiq: qo'shiq shu safargagina qoladi */ }
  return { prepare, scene, update, fight, at, hold, tape, setTape, keep: keepWave, ui, mute, settle, set, B, G, get ctx() { return C; }, get mode() { return mode; }, get motor() { return E; }, get voices() { return voices; }, get bed() { return bed; }, get live() { return live; }, get broken() { return broken; } };
})();

