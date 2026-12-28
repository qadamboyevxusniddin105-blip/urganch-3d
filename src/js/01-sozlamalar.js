import * as THREE from 'three';

/* ════════════════════════════════════════════════════════════════════
   1. CITY_CONFIG — shahar konfiguratsiyasi
   Markaz (0,0), Y yuqoriga, −Z shimol, +X sharq. 1 metr = 0.36 birlik.
   Asosiy maydon 1000×1000 birlik (2778 × 2778 m), g'arbida Marifatchilar mahallasi qo'shilgan (areas).
   ════════════════════════════════════════════════════════════════════ */
const MAP = JSON.parse(document.getElementById('map-data').textContent);
/* MAP.yangi — keyin qo'shilgan mahallalar. Ular umumiy ro'yxatlar oxiriga ulanadi, OLD esa avvalgi shaharning uzunligini saqlaydi:
   eski qism oldingi tasodifiy sonlar bilan quriladi va o'zgarmaydi, yangisi keyin alohida sonlar bilan */
const OLD = {};
for (const k of ['roads', 'greens', 'rects', 'polys', 'jm', 'jn']) { OLD[k] = MAP[k].length; MAP[k] = MAP[k].concat(MAP.yangi[k]); }
const M = 0.36;
const DEG = Math.PI / 180;

const CITY_CONFIG = {
  // O'yin maydoni — shu to'rtburchaklar birlashmasi: [x0, x1, z0, z1]. Birinchisi markaz, ikkinchisi g'arbiy mahallalar
  areas: [[-500, 500, -500, 500], [-780, -325, -735, -40]],
  metre: M,
  origin: { lon: 60.62815, lat: 41.5477 },

  // MAP.roads dagi sinf raqami → ko'rinish. sw = trotuar eni (m), line = chiziq turi
  roadClasses: [
    { key: 'primary',     sw: 3.2, curb: 0.35, line: true,  mini: '#f6b73c', mw: 5 },
    { key: 'secondary',   sw: 2.6, curb: 0.35, line: true,  mini: '#f4d58a', mw: 4 },
    { key: 'tertiary',    sw: 2.2, curb: 0.30, line: true,  mini: '#dfe6e8', mw: 3.4 },
    { key: 'residential', sw: 1.2, curb: 0.25, line: false, mini: '#aebcc3', mw: 2.2 },
    { key: 'living',      sw: 0.9, curb: 0,    line: false, mini: '#93a4ad', mw: 1.8 },
    { key: 'service',     sw: 0,   curb: 0,    line: false, mini: '#7f929c', mw: 1.3 },
    { key: 'pedestrian',  path: true },
    { key: 'footway',     path: true },
    { key: 'rail',        rail: true },
    { key: 'crosswalk',   zebra: true },
  ],

  mainRoads: ["Al-Xorazmiy ko'chasi", "Islom Karimov ko'chasi", "Xonqa ko'chasi", "Al-Beruniy ko'chasi",
    "Yog'du ko'chasi", "Yoshlik ko'chasi", "Pahlavon Maxmud ko'chasi", "Abulg'ozi Bahodirxon ko'chasi"],

  // Aylanma maydonlar (haqiqiy xaritadagi halqalar)
  roundabouts: [
    { name: 'Manguberdi maydoni halqasi', x: 101, z: -111, r: 16 },
    { name: 'Vokzal maydoni favvorasi',   x: 123, z: 413,  r: 5 },
  ],

  // Г shaklidagi sanagichli svetoforlar: chorraha markazi, r — shu doiradagi tugunlar bitta chorraha, [katta, kesuvchi] ko'cha yashili (s);
  // to'rtta son bo'lsa, har tomonga navbat bilan alohida yashil yonadi (qiyshiq chorrahada chapga burilganlar qarshi oqimni to'smaydi)
  signals: [
    { x: -225,   z: -376.6, r: 5,   green: [20, 14], clear: 15 },   // Yog'du × O'zbekiston (Xalq Banki)
    { x: 111.9,  z: 207.2,  r: 4,   green: [12, 12, 10, 10] },      // Al-Xorazmiy × Xonqa
    { x: 117.9,  z: 341.6,  r: 5,   green: [22, 18] },              // Al-Xorazmiy × Yoshlik
    { x: 95.2,   z: -265.1, r: 4,   green: [22, 16] },              // Al-Xorazmiy × Pahlavon Mahmud
    { x: 91.5,   z: -383.3, r: 4,   green: [24, 14] },              // Al-Xorazmiy × Babajanov
    { x: 103.2,  z: 1.6,    r: 4,   green: [24, 14] },              // Al-Xorazmiy × kanal bo'yi
    { x: -331,   z: -110.4, r: 8,   green: [20, 20] },              // Islom Karimov × Yog'du
    { x: -60.4,  z: -158.4, r: 5.5, green: [22, 14] },              // Islom Karimov, Ma'mun universiteti yonida
    { x: 251.8,  z: -165.9, r: 6.5, green: [22, 16] },              // Islom Karimov × G'afur G'ulom
    { x: -208.4, z: -423.8, r: 4,   green: [18, 18] },              // Yog'du × Pahlavon Mahmud
    { x: -4,     z: -306.5, r: 3,   green: [20, 14] },              // Pahlavon Mahmud × Sheroziy
    { x: -377,   z: 109.8,  r: 5.5, green: [22, 18] },              // Xonqa × Yangiariq
    { x: 449.1,  z: 346.3,  r: 5,   green: [20, 18] },              // Xonqa × Abulg'ozi Bahodirxon
    { x: 459.2,  z: -170.5, r: 8.5, green: [20, 18] },              // Al-Beruniy × Abulg'ozi Bahodirxon
    { x: 455.2,  z: -309.5, r: 5,   green: [20, 16] },              // Mustaqillik × Abulg'ozi Bahodirxon
    { x: 369.5,  z: -429.9, r: 5,   green: [20, 16] },              // Pahlavon Mahmud × Abulg'ozi Bahodirxon
    { x: -649.7, z: -523.8, r: 5,   green: [22, 16] },              // Fayozov × Marifatchilar
    { x: -463.6, z: -444,   r: 4,   green: [20, 16] },              // Fayozov × Amir Temur
    { x: -410.4, z: -537.8, r: 4,   green: [20, 18] },              // Pahlavon Mahmud × Amir Temur
    { x: -620.9, z: -718.8, r: 4,   green: [18, 18] },              // Pahlavon Mahmud × Baynalminalchilar
    { x: -508.6, z: -84.3,  r: 5.5, green: [22, 14] },              // Islom Karimov × Amir Temur
  ],

  // Kamera (metr, daraja): [turganda, tez harakatda]. Mashinada masofa orqa bamperdan o'lchanadi
  camera: { car: [3.8, 4.2], carFov: [57, 63], walk: [3.1, 3.9], walkFov: [54, 61], eye: 1.46, side: .44, pitch: .19 },

  // Shovot kanali ustidagi piyodalar ko'priklari: xaritadagi yo'lakning ikki uchi (shimol, janub)
  footbridges: [{ a: [-57.8, 41.2], b: [-57.2, 71.1] }, { a: [201.3, 56.5], b: [202.5, 95.1] }],

  greenZones: [
    { name: "Avesto bog'i",        x: -4,   z: 20 },
    { name: "Jaloliddin bog'i",    x: 175,  z: 122 },
    { name: 'Kanal sohili bog\'i', x: -179, z: 84 },
    { name: "Amir Temur bog'i",    x: -348, z: -407 },
    { name: "Yoshlar ko'li",       x: -443, z: -185 },
  ],

  // rot = binoning uzun o'qi burchagi (daraja, three.js rotation.y)
  landmarks: [
    { id: 'xorazmiy',   name: 'Al-Xorazmiy haykali',           x: 70.6,   z: -110.1, rot: 91,  r: 17 },
    { id: 'manguberdi', name: 'Jaloliddin Manguberdi maydoni', x: 100.4,  z: -111,   rot: 180, r: 26 },
    { id: 'avesto',     name: 'Avesto yodgorligi',             x: 57.2,   z: 23.9,   rot: 180, r: 24 },
    { id: 'muzey',      name: 'Avesto muzeyi',                 x: 8.6,    z: 23.8,   rot: 89,  r: 20, key: 'avestoMuzey' },
    { id: 'koprik',     name: "Yangiariq ko'prigi",              x: -318.8, z: 416.0,  rot: 0, r: 26 },
    { id: 'vokzal',     name: "Urganch temir yo'l vokzali",    x: 121.4,  z: 437.0,  rot: 175, r: 34, key: 'vokzal' },
    { id: 'teatr',      name: 'Ogahiy musiqali drama teatri',  x: 131.55, z: -124.65, rot: -86.52, r: 16, key: 'teatr' },
    { id: 'hokimiyat',  name: 'Xorazm viloyati hokimligi',     x: 58.7,   z: -65.5,  rot: 92,  r: 22, key: 'hokimiyat' },
    { id: 'palace',     name: 'Khorezm Palace mehmonxonasi',   x: 186.4,  z: -129.4, rot: 2,   r: 24, key: 'palace' },
    { id: 'tomaris',    name: "To'maris Nur savdo markazi",    x: -82.1,  z: -189.3, rot: 1,   r: 22, key: 'tomaris' },
    { id: 'bozor',      name: 'Markaziy dehqon bozori',        x: -204.2, z: -242.5, rot: 110, r: 44, key: 'bozorC' },
    { id: 'masjid',     name: 'Oxunbobo jome masjidi',         x: 406.3,  z: -324.7, rot: 43,  r: 26, key: 'masjid' },
    { id: 'charxpalak', name: "Yoshlar ko'li charxpalagi",     x: -430,   z: -167,   rot: 20,  r: 30 },
    { id: 'temur',      name: "Amir Temur bog'i",              x: -251.2, z: -415.9, rot: 102, r: 32 },
    { id: 'xalqbank',   name: 'Xalq Banki',                    x: -199.1, z: -400.7, rot: 235, r: 14 },
    { id: 'hamkor',     name: 'Hamkorbank',                    x: -242.7, z: -372.9, rot: 55,  r: 13 },
    { id: 'ranch',      name: 'RANCH texnologiya universiteti', x: -226.1, z: 224.7, rot: 0, r: 26 },
    { id: 'itpark',     name: 'IT Park Xorazm',                x: -183.6, z: -429.4, rot: 280, r: 17 },
    { id: 'mamun',      name: "Ma'mun universiteti",          x: -123.3, z: -138.3, rot: 196, r: 14 },
    { id: 'tibbiyot',   name: 'Urganch davlat tibbiyot instituti', x: 156.07, z: -9.33, rot: 2.29, r: 28 },
    { id: 'urdu',       name: 'Urganch davlat universiteti',  x: -687.97, z: -312.09, rot: -107.95, r: 26 },
    { id: 'urdudarvoza', name: 'UrDU kirish darvozasi',       x: -689.8, z: -382.57, rot: -105.7, r: 10 },
    { id: 'urduyangi',  name: 'UrDU yangi binosi',            x: -695.32, z: -278.90, rot: -107.95, r: 16 },
    { id: 'darital',    name: 'Darital savdo markazi',        x: -608.93, z: -486.1, rot: 160.55, r: 26 },
    { id: 'evos',       name: 'EVOS',                         x: -632.38, z: -507.16, rot: 160.55, r: 8 },
    { id: 'bydsalon',   name: 'BYD avtosaloni',               x: -541,   z: -494.5, rot: 0, r: 13 },
    { id: 'dehqon',     name: 'Dehqon bozori',                x: -462,   z: -578,   rot: 0, r: 20 },
    { id: 'kozliota',   name: "Ko'zli ota masjidi",           x: -576,   z: -264,   rot: 0, r: 20 },
    { id: 'stadion',    name: 'Xorazm stadioni',              x: -701.6, z: -722,   rot: 0, r: 34 },
    { id: 'mbog',       name: "Manguberdi nomidagi bog'",     x: 130.3,  z: 128.4,  rot: 270, r: 17 },
    { id: 'haykal',     name: 'Manguberdi haykali',            x: 200.1,  z: 127.1,  rot: 270, r: 14 },
  ],

  // Bu izlarda oddiy bino o'rniga alohida model turadi (l.js)
  custom: [[-199.1, -400.7], [-242.7, -372.9], [-232.1, 188.6], [-236.7, 208.7], [-173.5, -444.7], [-123.3, -138.3], [42.7, -109.6], [134.2, -14.5], [-674.2, -342.9], [-692.7, -274.4], [-612.2, -485.8]],

  // Navigator: yo'l sinflari narxi (kichigi afzal), burilishlar jarimasi (birlikda), edge — maydon chetidan masofa, yo'ldan chiqish chegarasi
  // [mashina, piyoda], o'rtacha tezlik m/s [mashina, piyoda]
  nav: { color: '#a63dff', cost: [1, 1.04, 1.12, 1.45, 1.9, 2.7], left: 16, right: 7, light: 7, turnBack: 46, off: [6.5, 7.5], pace: [13, 7], edge: 6 },

  // Al-Xorazmiy ko'chasi tunneli: o'q chizig'i, yarim eni va yopiq qismi
  tunnel: { ax: 96.52, az: -221, bx: 102.09, bz: -36, hw: 4.1, depth: 6 * M, roof0: -173.5, roof1: -81 },

  // Yangiariq ko'chasining temir yo'l ustidan o'tuvchi ko'prigi: axis — o'q chizig'i, z0…z1 — uchlari, up…down — baland tekis qismi,
  // span — ochiq oraliq (qolgani devorli ko'tarma), piers — ustun qatorlari, join — yon yo'llar qo'shiladigan joy.
  // Metrda: road — qatnov qismi, wall — beton to'siq orti, edge — chet
  overpass: { name: "Yangiariq ko'chasi", axis: [[-318.6, 346.3], [-316.1, 364.3], [-316.2, 387.1], [-316.4, 390.7], [-319.4, 423.4], [-321.5, 451.3], [-325.3, 498.3]],
    z0: 350, z1: 480, up: 412, down: 430, height: 7.6 * M, span: [392.5, 437], piers: [400.5, 410.4, 423, 430.7], join: [-324.8, 492], road: 6.7, wall: 7.1, edge: 8.6 },

  // Manguberdi maydoni: markazi — haykal, o'lchamlar metrda (x sharqqa, z janubga), rot — maydonning burilishi.
  // heading — ot qaragan tomon, dome — oq gumbazli bino, fence — ko'cha o'rtasidagi sharli panjara (x0, x1, z0, z1 birlikda)
  square: { x: 100.4, z: -111, rot: 1.2, heading: 118, carpet: [-29.5, 26.5, -112, -40], dome: { x: 137, z: -98.3, r: 22, h: 15.5 }, kiosks: { x: -80, z: [-78, -56, -34] }, fence: [77.5, 118.5, -164.3, -159.4] },

  spawn: { player: { x: 86, z: 7, yaw: 284 }, byd: { x: 79.6, z: 3.52, yaw: 91 }, damas: { x: 70.5, z: 3.86, yaw: 91 }, taksi: { x: 61.6, z: 4.18, yaw: 91 } },
  /* Kun va tun. rate — haqiqiy bir soniyada necha o'yin daqiqasi o'tadi (1 bo'lsa, bir sutka 24 daqiqa), start — birinchi kirgandagi soat,
     rise/set — quyosh chiqishi va botishi, tilt — peshindagi balandligi (gradus), moon — oy tomoni, moments — V tugmasi o'tkazadigan vaqtlar.
     lamps — ko'cha chiroqlari [yona boshlaydi, hammasi yondi, o'cha boshlaydi, hammasi o'chdi], windows — yonib turgan derazalar ulushi,
     crowd — ko'chadagi odam va mashinalar ulushi: [soat, ulush] */
  kun: {
    rate: 1, start: 18.4, rise: 6, set: 19.5, tilt: 57, moon: [.60, .40, .69],
    moments: [[6.7, 'Tong'], [12.5, 'Kunduz'], [18.9, 'Kech'], [21.6, 'Tun']], names: [[5, 'Tong'], [9, 'Kunduz'], [17, 'Kech'], [20.5, 'Tun']],
    lamps: [19.05, 19.7, 5.5, 6], windows: [[0, .22], [2, .07], [5, .08], [6.3, .24], [7.6, 0], [18.7, 0], [20, .50], [22.3, .50], [24, .22]],
    crowd: [[0, .35], [2, .22], [5, .25], [7.5, 1], [20.5, 1], [22.5, .7], [24, .35]],
    /* Kun lahzalari, oralig'i silliq o'tadi. sun — quyosh (tunda oy) rangi va kuchi, sky — osmondan tushgan soyadagi yorug'lik [tepadan, pastdan, kuchi],
       haze — ufq va tuman, top/low/glow/cloud — osmon ranglari, day — kunduzgi osmon suratining ulushi, mirror — oyna va suvdagi aks, amb — umumiy yorug'lik ulushi, expo — ekspozitsiya */
    keys: [
      { h: 4.6,  sun: ['#a9c0ee', .85], sky: ['#5e6d98', '#33323f', 1.25], haze: '#1a2440', top: '#070d20', low: '#1b2747', glow: '#000000', cloud: '#222c4c', day: 0,   mirror: [.24, .29, .42], amb: .13, expo: 1.42 },
      { h: 5.5,  sun: ['#9db7ea', .15], sky: ['#6a7bb0', '#3f3a48', .85], haze: '#6b6c8c', top: '#24386c', low: '#8d7894', glow: '#a8583c', cloud: '#75698c', day: 0,   mirror: [.55, .52, .60], amb: .30, expo: 1.26 },
      { h: 6,    sun: ['#ff9a5c', 0],   sky: ['#93a2cc', '#5d5058', .95], haze: '#b0929a', top: '#3f5f9c', low: '#d6a08c', glow: '#d8703c', cloud: '#c4928c', day: .12, mirror: [.72, .64, .64], amb: .44, expo: 1.20 },
      { h: 6.8,  sun: ['#ffb070', 1.9], sky: ['#b5c4e4', '#85725f', 1.15], haze: '#dcbc9c', top: '#5b87c0', low: '#e8c49c', glow: '#f09a4c', cloud: '#ffd8b0', day: .45, mirror: [.92, .84, .74], amb: .70, expo: 1.15 },
      { h: 8.4,  sun: ['#ffe6bf', 3.0], sky: ['#cbe0f5', '#a29276', 1.5], haze: '#c8d5dc', top: '#6fa3d6', low: '#c3d6e2', glow: '#1c1408', cloud: '#ffffff', day: 1,  mirror: [1, 1, 1], amb: 1,   expo: 1.12 },
      { h: 10,   sun: ['#fff0d4', 3.3], sky: ['#cfe5f7', '#a89a80', 1.55], haze: '#c3d6e2', top: '#6fa3d6', low: '#c3d6e2', glow: '#000000', cloud: '#ffffff', day: 1, mirror: [1, 1, 1],       amb: 1,   expo: 1.12 },
      { h: 16.2, sun: ['#fff0d4', 3.3], sky: ['#cfe5f7', '#a89a80', 1.55], haze: '#c3d6e2', top: '#6fa3d6', low: '#c3d6e2', glow: '#000000', cloud: '#ffffff', day: 1, mirror: [1, 1, 1],       amb: 1,   expo: 1.12 },
      { h: 17.8, sun: ['#ffd79a', 3.1], sky: ['#cdd8ea', '#a78c68', 1.35], haze: '#dfcdb0', top: '#5f90c8', low: '#ecd0a0', glow: '#a8703a', cloud: '#fff0d8', day: .72, mirror: [1, .94, .84],  amb: .88, expo: 1.12 },
      { h: 18.7, sun: ['#ffab5e', 2.5], sky: ['#b7bddc', '#8f7258', 1.15], haze: '#dcae84', top: '#4a70ae', low: '#f0b478', glow: '#f08a3c', cloud: '#ffc490', day: .30, mirror: [.94, .80, .68], amb: .68, expo: 1.14 },
      { h: 19.2, sun: ['#ff7c3c', 1.3], sky: ['#9ba3d0', '#735c55', 1.10], haze: '#c08878', top: '#365292', low: '#e88e66', glow: '#f2682c', cloud: '#ea957c', day: .10, mirror: [.80, .62, .60], amb: .48, expo: 1.18 },
      { h: 19.5, sun: ['#ff6a30', 0],   sky: ['#7d8abf', '#584c55', 1.08], haze: '#8f7484', top: '#26407e', low: '#b87480', glow: '#d8542c', cloud: '#a86c80', day: 0,   mirror: [.62, .52, .58], amb: .34, expo: 1.22 },
      { h: 20.1, sun: ['#9db7ea', .22], sky: ['#6074ac', '#3b3844', 1.15], haze: '#46486a', top: '#122450', low: '#4e5280', glow: '#6c3a3c', cloud: '#494a70', day: 0,   mirror: [.36, .38, .50], amb: .20, expo: 1.30 },
      { h: 21,   sun: ['#a9c0ee', .85], sky: ['#5e6d98', '#33323f', 1.25], haze: '#1a2440', top: '#070d20', low: '#1b2747', glow: '#000000', cloud: '#222c4c', day: 0,   mirror: [.24, .29, .42], amb: .13, expo: 1.42 },
    ],
    /* Yonadigan jismlar: at — chiroq boshi (metr, jismning o'zidan), r — yerdagi nur radiusi, k — kuchi, halo — ko'zga ko'rinadigan shu'la kengligi */
    heads: {
      lamp: { at: [-2, 8.4, 0], r: 20, k: 1.35, halo: 2.7 }, kopchiroq: { at: [-2.72, 10.4, 0], r: 20, k: 1.35, halo: 2.7 }, sohil: { at: [0, 8.9, 2.6], r: 15, k: 1.1, halo: 2.4 },
      globe: { at: [0, 3.7, 0], r: 10, k: .9, halo: 2.6 }, uchgul: { at: [0, 3.9, 0], r: 10, k: .9, halo: 2.6 }, shar: { at: [0, 1.2, 0], r: 6, k: .7, halo: 1.3 }, sharcha: { at: [0, .94, 0], r: 5, k: .6, halo: 1.0 }, ball: { at: [0, 0, 0], r: 8, k: .8, halo: 1.6 },
    },
    warm: '#ffb868', head: '#fff2dc', rear: '#ff2a18',
    /* Yodgorlik va jamoat binolarining bezak yorug'i: [rang, kuchi, radiusi — joy radiusiga nisbatan]. Yozilmagani default bilan yoritiladi */
    flood: { default: ['#ffc27a', .55, 1.25], stadion: ['#dfe8ff', .5, .9], temur: ['#ffc27a', .3, 1.1], bozor: ['#ffd9a8', .4, 1], manguberdi: ['#ffcf90', .8, 1], koprik: ['#ffc27a', .15, 1], avesto: ['#ffd49a', .95, 1.2], haykal: ['#ffd08c', 2.0, 1.3], xorazmiy: ['#ffd49a', .9, 1.2], vokzal: ['#ffdcae', .8, 1.2], tibbiyot: ['#e4ecff', .6, 1.2], itpark: ['#cfe0ff', .6, 1.2] },
  },
  /* Grafika rejimlari. pixels — kadrdagi piksellar chegarasi, range — soya radiusi, live — mashina va qahramon
     soyasi har kadrda, npc — [mashina, piyoda, mashina radiusi, piyoda radiusi], lod — daraxt soddalashadigan masofa, tex — katta teksturalar o'lchami, hud — xarita Hz */
  // ratio — ekran zichligining chegarasi, fine — yerdagi dog'lar, fur — bargli daraxtlar [radius, soni], grass — maysa [radius, oraliq]
  quality: {
    yengil:   { label: 'Yengil',    pixels: 0.73e6, ratio: 1.5, fine: false, fur: [0, 0], grass: [0, 1], aa: false, env: false, cast: false, shadow: 512, range: 48, soft: false, live: false, view: 230, fog: 0.0074, lod: 90, tex: .5, hud: 15, npc: [105, 85, 85, 50] },
    tez:      { label: 'Tez',       pixels: 0.92e6, ratio: 1.5, fine: true, fur: [18, 22], grass: [5, .30], aa: false, env: false, cast: true, shadow: 1024, range: 48, soft: false, live: false, view: 260, fog: 0.0066, lod: 130, tex: .5, hud: 20, npc: [125, 105, 92, 56] },
    orta:     { label: "O'rtacha",  pixels: 1.5e6, ratio: 1.5, fine: true, fur: [40, 110], grass: [9, .27],  aa: true,  env: true,  cast: true, shadow: 1536, range: 60, soft: false, live: true,  view: 340, fog: 0.0053, lod: 170, tex: .75, hud: 30, npc: [150, 135, 105, 65] },
    chiroyli: { label: 'Chiroyli',  pixels: 4.5e6, ratio: 2, fine: true, fur: [60, 220], grass: [13, .24],  aa: true,  env: true,  cast: true, shadow: 2048, range: 64, soft: true,  live: true,  view: 400, fog: 0.0046, lod: 230, tex: 1, hud: 60, npc: [195, 190, 120, 78] },
  },
  // Videokarta bir marta to'xtagandan keyin "Yengil" rejim shunday bo'ladi, ikki va undan ko'p bo'lsa — undan ham kichik
  guarded: [
    { aa: false, fine: false, fur: [0, 0], pixels: 0.7e6, npc: [75, 60, 80, 45] },
    { aa: false, fine: false, fur: [0, 0], pixels: 0.5e6, npc: [40, 40, 70, 40], view: 170, fog: 0.0098, tex: .4 },
  ],
  /* Telefonda farqi: ekran mayda va zich, videokarta esa qirralarni deyarli tekinga silliqlaydi */
  phone: {
    yengil:   { pixels: 0.95e6, ratio: 1.75, aa: true, fine: true, fur: [16, 20], view: 250, fog: 0.0066 },
    tez:      { pixels: 1.55e6, ratio: 2.1, aa: true, shadow: 1536, view: 310, fog: 0.0055, fur: [32, 64], grass: [7, .25], tex: .75, npc: [125, 110, 100, 60] },
    orta:     { pixels: 2.0e6, ratio: 2.4, fur: [40, 110] },
    chiroyli: { pixels: 2.7e6, ratio: 3, shadow: 2048, soft: false },
  },
  // Qahramon, m/s: Shift bosib turilsa, rush soniyada run dan sprint ga yetadi. jump — sakrash tezligi (balandligi jump²/2/gravity)
  /* Mushtlashish: len — zarba davomiyligi (s), hit — tegadigan lahza, near — zarba masofasi (m), power — raqibdan ketadigan kuch (erkakda 5) */
  blows: [{ name: 'chap', len: .36, hit: .13, near: .80, power: 1 }, { name: "o'ng", len: .42, hit: .16, near: .80, power: 1.4 }, { name: 'tepki', len: .66, hit: .25, near: .94, power: 2, heavy: true }],
  walker: { walk: 2.9, run: 6.8, sprint: 10.5, rush: .9, jump: 5.3, gravity: 14 },

  /* door — old eshik: hinge — ilgak [x, z], angle — ochilish burchagi, stand — eshik yonida turadigan joy, gap — ochiq eshik oldi,
     grip — tutqich [x, y, z]. Hammasi mashina markazidan, metrda; o'ng tomon oynadagi aksi */
  // Birliklar: m, m/s, m/s². off/r — to'qnashuv doiralari, base — g'ildiraklar orasi, lean — burilishda og'ish
  /* Shina va kuzov, hamma mashinaga umumiy. curve, stiff — yon kuch egri chizig'i; rear — orqa shina oldingisidan necha marta kuchli (1 dan kichik bo'lsa, orqasi qochadi);
     lock — rulning eng katta burchagi, extra — tezlikda chegaradan ortig'i, turn / back — rulni oxirigacha burish va qaytarish (s);
     shift — og'irlikning oldinga-orqaga o'tishi, brake — tormoz (grip'ga nisbatan), locked — qulflangan g'ildirak ishqalanishi;
     free — sirg'anishning erkin burchagi, catch — uni rul bilan tutib olish, esp / calm — barqarorlik tizimi; sway — kuzov tebranishi (rad/s), lean, dive — og'ishi */
  tyre: { curve: 1.35, stiff: 28, rear: 1.18, lock: .60, extra: .05, turn: .16, back: .10, shift: .007, brake: 1.1, locked: .66, free: .14, catch: .75, esp: 6, calm: 1.6, sway: 9.5, lean: 1.15, dive: .0046 },
  vehicles: {
    byd:   { name: 'BYD', accel: 7.4, vmax: 49, grip: 9.4, base: 2.765, wheelR: .365, r: .92, off: 1.46, halfW: .95, halfL: 2.39, lean: .0070, gauge: 180, eye: 1.68, glow: .7, seat: { x: .39, y: .65, z: -.02, legs: [-1.80, .77] }, door: { hinge: [.90, .93], angle: 62, stand: [1.46, -.70], gap: [1.18, -.10], grip: [.95, .965, .02] }, icon: '#ff5a3c' },
    damas: { name: 'Damas', rwd: true, rear: 1.22, accel: 4.4, vmax: 43, grip: 8.0, base: 1.84, wheelR: .272, r: .73, off: 1.02, halfW: .74, halfL: 1.75, lean: .0095, gauge: 130, eye: 1.86, glow: .12, seat: { x: .33, y: .72, z: .36 }, door: { hinge: [.665, 1.215], angle: 64, stand: [1.22, -.16], gap: [.98, .36], grip: [.71, 1.05, .25] }, icon: '#dfe8ec' },
  },

  /* Panjara bilan o'ralgan hududlar (dunyo birligida, bir yo'nalishda). runs — panjara bo'laklari, joins[i] — i-bo'lakdan keyingisigacha
     bino yoki darvoza turgan joy: u yerda panjara yo'q, hudud chegarasi shu nuqtalardan o'tadi. Yo'l kesgan joyni 20g-panjara o'zi ochadi */
  fences: [
    { id: 'temur', style: 'temur', runs: [
      [[-251.1, -424.1], [-250.1, -428.4], [-248.3, -433], [-246.7, -437.3], [-301.1, -468.2], [-318.9, -478.5], [-333, -487.2], [-366.3, -505.3], [-409.3, -528.7], [-422.4, -505.6], [-456.6, -444.9], [-462.6, -434.3], [-472.2, -417.3], [-452.9, -404.5], [-431.1, -391.3], [-417.7, -377.8], [-389.1, -347.4], [-374.6, -331.3], [-368, -325.3], [-366.3, -323.3], [-349.3, -317.5], [-326, -308.2], [-319.3, -310.6], [-297.7, -301.7]],
      [[-267.6, -333.9], [-264.9, -338.2], [-266, -343.9], [-260.5, -365.3], [-255.7, -383.4], [-243.4, -381.05], [-244, -385.6], [-240.8, -392.5], [-239.6, -396.5], [-240, -399.7]]],
      joins: [[[-277.4, -338.9]], [[-245, -403.7], [-248.5, -407.3], [-251.9, -412.5], [-252.2, -419]]] },
    { id: 'urdu', style: 'urdu', runs: [
      [[-690.87, -378.76], [-696.7, -362.7], [-698, -358.6], [-700, -352.1], [-707.8, -321.9], [-709.2, -306.8], [-709.3, -292.3], [-707.7, -281.5], [-704, -264.6], [-664.8, -253.7], [-663.5, -259.8], [-638.3, -253.3], [-637.6, -256.1]],
      [[-633.3, -273], [-627.4, -291.4], [-622.1, -289.9], [-621.9, -296.5], [-612.1, -329], [-611.5, -334.4], [-604.8, -337.1], [-564.7, -361.2], [-569.9, -378.9], [-557.5, -401.2], [-609.6, -430.9]],
      [[-614.8, -426.4], [-619.7, -420.9], [-631.1, -425], [-671.9, -439.5], [-688.73, -386.38]]],
      joins: [[], [], []] },
  ],

  /* Harakat. Massivlar yo'l turi bo'yicha (roadClasses tartibida). speed — m/s, *Weight — qayerda ko'proq bo'lishi.
     Kuzov metrda. df/dr, nf/nr — old va orqa yuz qavariqligi va yoy shakli, foot — ostki chet balandligi [old, yon, orqa], edge — [z, balandlik] oyna osti chizig'i,
     cab — salon (zA/zC oyna tagi, z0/z1 tepasi, bF/bR/bT oyna va tom qavariqligi), rail/wide — tom chetining balandligi va eni [olddan orqaga, metr], side/front/rear — yuzaning
     pastdan tepaga botishi, win — yon oynalar (panes [olddan orqaga, pastdan tepaga, burchak radiusi]), door/shut — eshik chetlari, crown/dome — kapot va tom qavariqligi, rim — disk turi (RIMS),
     drive — o'yinchi haydaganda [tezlanish, eng yuqori tezlik, ushlash], ax — g'ildirak o'qlari. Chiroq, panjara va yozuvlar CAR_ART da chizilgan.
     ready — tayyor 3D model (21e-tayyor-model.js): shakli src/malumot da, pillar — old eshik oxiri, seat — haydovchi joyi, plates — davlat raqamlari [balandlik, z].
     Bitta rang ko'p takrorlansa, ko'chada ko'proq uchraydi */
  traffic: {
    lod: [34, 22, 11],                              // shu masofadan narida mashina va odam soddaroq chiziladi; tayyor model 11 dan yaqinda eng batafsil
    speed: [13.5, 12.5, 11, 8.5, 6, 4.5], carWeight: [2.4, 2.0, 1.5, .5, .12, .02], turnWeight: [1.5, 1.4, 1.1, .5, .16, .03],
    walkWeight: [2.4, 2.2, 1.7, .8, .35, .1, 1.4, .6, 0, 1.4],
    models: [
      { name: 'Nexia', art: 'nexia', weight: 22, drive: [5.0, 46, 8.6], L: 4.52, W: 1.66, H: 1.39, df: .27, nf: 3.2, dr: .22, nr: 3.4, ax: [1.42, -1.10], R: .295, foot: [.185, .215, .22], crown: .045, dome: .05, mast: [0, -.72], pipe: .42, glass0: [.91, .91],
        edge: [[2.26, .715], [2.0, .775], [1.6, .840], [1.0, .905], [0, .905], [-1.0, .925], [-1.6, .960], [-2.26, .955]], cab: { zA: .97, z0: .38, z1: -.98, zC: -1.50, bF: .15, bR: .12, bT: .07 }, rail: [[0, 1.265], [.3, 1.325], [.62, 1.325], [1, 1.270]], wide: [[0, .582], [.5, .600], [1, .575]],
        side: [[0, .055], [.14, .014], [.40, 0], [.60, .002], [.66, .010], [.88, .022], [1, .060]], front: [[0, .06], [.10, .012], [.35, 0], [.60, .006], [.68, .040], [.90, .070], [1, .135]], rear: [[0, .07], [.12, .012], [.40, 0], [.62, .006], [.68, .034], [.93, .050], [1, .085]],
        door: .93, shut: .80, win: { mid: .425, panes: [[.045, .400], [.450, .700], [[.752, .06, .02], [.735, .955, .03], [.835, .955, .04], [.955, .06, .02]]], belt: [.0, .96] }, lines: [[[1.02, .505], [-.72, .505]]], rim: 'temir', grip: '#17191c', mirror: { color: '#17191c' }, colors: ['#f0efe6', '#f0efe6', '#f4f5f3', '#b4babf', '#b4babf'] },
      { name: 'Cobalt', ready: 'cobalt', weight: 30, drive: [5.4, 47, 8.8], L: 4.48, W: 1.69, H: 1.51, ax: [1.383, -1.358], R: .322, door: .935, pillar: -.20, cab: { z0: .34, z1: -1.10 }, seat: [.30, .47, .16],      // tayyor 3D model: 21e-tayyor-model.js
        edge: [[2.24, .78], [1.3, .92], [0, .97], [-1.3, 1.02], [-2.24, 1.06]], plates: [[.400, 2.247], [.486, -2.222]], number: 'B 305 AA', colors: ['#f6f7f5', '#f6f7f5', '#f6f7f5', '#4b5157'] },
      { name: 'Gentra', art: 'gentra', weight: 26, drive: [5.7, 48, 9.0], L: 4.52, W: 1.73, H: 1.45, df: .46, nf: 2.35, dr: .30, nr: 2.7, ax: [1.39, -1.21], R: .305, foot: [.18, .21, .215], crown: .060, dome: .058,
        edge: [[2.26, .790], [2.0, .860], [1.6, .920], [1.18, .955], [.7, .945], [0, .945], [-1.0, .980], [-1.6, 1.030], [-2.1, 1.040], [-2.26, 1.020]], cab: { zA: 1.10, z0: .32, z1: -1.04, zC: -1.70, bF: .25, bR: .14, bT: .11 }, rail: [[0, 1.285], [.32, 1.380], [.58, 1.378], [1, 1.265]], wide: [[0, .595], [.5, .615], [1, .572]],
        side: [[0, .060], [.12, .014], [.38, 0], [.62, .003], [.80, .014], [.93, .036], [1, .075]], front: [[0, .08], [.10, .022], [.32, 0], [.52, .008], [.66, .034], [.86, .085], [1, .175]], rear: [[0, .08], [.10, .018], [.36, 0], [.52, .008], [.60, .026], [.90, .055], [1, .100]],
        door: .985, shut: .84, win: { mid: .420, panes: [[[.045, .06, .02], [.060, .88, .02], [.20, .955, .10], [.400, .955, .02], [.400, .06, .02]], [[.440, .06, .02], [.440, .955, .02], [.60, .955, .05], [.690, .93, .02], [.700, .06, .02]], [[.722, .06, .02], [.712, .90, .02], [.80, .72, .06], [.885, .06, .03]]], belt: [.0, .90] }, lines: [[[1.02, .545], [-.80, .560]], [[1.02, .345], [-.80, .345]]], rim: 'olti', sunroof: true, colors: ['#0b0c0e', '#0b0c0e', '#f4f5f3', '#8f959a'] },
      { name: 'Malibu', art: 'malibu', weight: 9, drive: [8.0, 55, 9.8], L: 4.93, W: 1.85, H: 1.46, df: .52, nf: 2.35, dr: .38, nr: 2.6, ax: [1.50, -1.33], R: .340, foot: [.17, .20, .21], crown: .060, bootCrown: .03, dome: .058, fin: -.86, glass0: [.90, .84],
        edge: [[2.47, .835], [2.2, .910], [1.8, .960], [1.36, .990], [.6, .975], [-.4, .985], [-1.2, 1.025], [-1.9, 1.075], [-2.3, 1.090], [-2.47, 1.070]], cab: { zA: 1.25, z0: .44, z1: -1.22, zC: -1.92, bF: .28, bR: .15, bT: .12 }, rail: [[0, 1.280], [.28, 1.385], [.48, 1.388], [.78, 1.340], [1, 1.262]], wide: [[0, .615], [.5, .636], [1, .580]],
        side: [[0, .070], [.12, .020], [.30, .004], [.48, .010], [.62, 0], [.80, .012], [.93, .038], [1, .085]], front: [[0, .10], [.10, .030], [.32, 0], [.52, .010], [.68, .034], [.86, .085], [1, .175]], rear: [[0, .09], [.10, .030], [.34, 0], [.52, .012], [.62, .040], [.90, .050], [1, .080]],
        door: 1.035, shut: .74, win: { mid: .402, panes: [[[.045, .07, .02], [.090, .78, .03], [.22, .875, .12], [.384, .895, .02], [.384, .07, .02]], [[.416, .07, .02], [.416, .895, .02], [.56, .885, .10], [.655, .83, .02], [.665, .07, .02]], [[.680, .07, .02], [.670, .82, .02], [.76, .62, .10], [.875, .07, .03]]], loop: [[.015, .02, .03], [.068, .82, .05], [.21, .925, .14], [.45, .945, .2], [.60, .925, .2], [.77, .74, .2], [.915, .02, .05]], trim: '#aab3b8', belt: [.02, .90] }, lines: [[[1.05, .790], [-.5, .815], [-1.9, .870]], [[.90, .340], [-.72, .400]]], rim: 'qirrali', sunroof: true, colors: ['#08090b', '#08090b', '#08090b', '#f4f5f3'] },
      { name: 'Matiz', art: 'matiz', weight: 16, drive: [4.3, 40, 8.0], L: 3.50, W: 1.50, H: 1.49, df: .31, nf: 2.15, dr: .22, nr: 2.7, ax: [1.12, -1.22], R: .268, gap: .045, foot: [.18, .21, .21], crown: .085, dome: .055, mast: [.30, .12],
        edge: [[1.75, .755], [1.64, .805], [1.35, .882], [1.0, .945], [0, .950], [-1.2, .975], [-1.75, .990]], cab: { zA: .98, z0: .32, z1: -1.26, zC: -1.55, bF: .22, bR: .07, bT: .09 }, rail: [[0, 1.330], [.30, 1.418], [.70, 1.420], [1, 1.350]], wide: [[0, .535], [.5, .552], [1, .530]],
        side: [[0, .050], [.14, .010], [.36, 0], [.44, .010], [.62, .004], [.82, .012], [.93, .032], [1, .070]], front: [[0, .06], [.12, .008], [.40, 0], [.50, .020], [.66, .050], [.86, .110], [1, .215]], rear: [[0, .06], [.12, .010], [.36, 0], [.44, .018], [.80, .034], [1, .070]], glass0: [.90, .84],
        door: .770, shut: .80, win: { mid: .455, panes: [[[.045, .06, .01], [.105, .86, .02], [.115, .06, .01]], [[.135, .06, .02], [.130, .88, .03], [.23, .955, .08], [.435, .955, .04], [.435, .06, .02]], [[.480, .06, .02], [.480, .955, .04], [.80, .955, .08], [.845, .06, .06]]], trim: '#949da2', belt: [.04, .86] }, rim: 'yulduz', grip: '#17191c', mirror: { color: '#9aa3a8', gloss: true }, mirrorH: .072, colors: ['#6d0f2a', '#6d0f2a', '#6d0f2a', '#f4f5f3', '#b9bfc3'] },
      { name: 'Tico', art: 'tico', weight: 9, drive: [4.2, 38, 7.8], L: 3.34, W: 1.40, H: 1.40, df: .17, nf: 4.2, dr: .13, nr: 4.6, ax: [1.10, -1.23], R: .260, gap: .040, foot: [.20, .215, .22], crown: .030, dome: .045, mast: [-.46, .20],
        edge: [[1.67, .755], [1.50, .785], [1.0, .870], [0, .885], [-1.67, .905]], cab: { zA: .95, z0: .44, z1: -1.27, zC: -1.50, bF: .12, bR: .03, bT: .06 }, rail: [[0, 1.290], [.25, 1.340], [.75, 1.340], [1, 1.310]], wide: [[0, .540], [.5, .550], [1, .535]],
        side: [[0, .040], [.12, .008], [.40, 0], [.70, .004], [.90, .018], [1, .045]], front: [[0, .02], [.10, 0], [.52, 0], [.60, .055], [.90, .070], [1, .110]], rear: [[0, .02], [.10, 0], [.46, 0], [.52, .040], [.92, .046], [1, .060]], glass0: [.92, .88],
        door: .765, shut: .84, win: { mid: .445, panes: [[[.105, .06, .01], [.150, .945, .03], [.422, .955, .02], [.422, .06, .02]], [[.468, .06, .02], [.468, .955, .02], [.835, .945, .04], [.850, .06, .02]]], belt: [.06, .88] }, rim: 'qopqoq', grip: '#17191c', mirror: { color: '#17191c' }, colors: ['#2b4b4c', '#2b4b4c', '#2b4b4c', '#f4f5f3', '#7c2023'] },
      { name: 'Avtobus', weight: 8, drive: [2.6, 25, 6.4], bus: true, door: 3.87, L: 10.2, W: 2.48, ax: [2.55, -2.55], colors: ['#ffffff'] },
      { name: 'Trolleybus', weight: 0, drive: [3.1, 22, 6.2], bus: true, trolley: true, door: 4.91, L: 12, W: 2.55, ax: [2.95, -2.95], colors: ['#ffffff'] },      // faqat T1 yo'nalishida yuradi
    ],
    busSigns: ['SHIFOXONA', 'VOKZAL', 'DEHQON BOZORI', 'MARKAZ'],      // avtobus peshonasidagi yozuvlar (4 tagacha)
    clothes: ['#e8e6e0', '#e8e6e0', '#22262c', '#2d3e57', '#3d6b8c', '#7c2d33', '#b5473c', '#d08a3c', '#4c6b4a', '#8b8f94', '#c9b591', '#5d4a7a', '#c56a86', '#2f7f86'],
    pants: ['#1d2026', '#1d2026', '#2b3a55', '#34486a', '#4a4d52', '#6b5d4a', '#8a7f6b'], hair: ['#1a1613', '#1a1613', '#241c17', '#0f1114', '#8f8a84'],
    scarf: ['#c9ced4', '#b04a5a', '#3b6ea5', '#d8b25a', '#4f8a6c', '#7a5a93', '#e7e1d6', '#1f2228'],
    // Avtoturargohda turgan mashinalar: at — yodgorlik, [x, z, burilish, model, rangi] — uning o'qida, metrda
    parked: [{ at: 'darital', cars: [[11.0, 24.2, 0, 'Cobalt', 1], [17.0, 24.2, 0, 'Nexia', 2], [20.0, 24.2, 0, 'Gentra', 3], [23.0, 24.2, 0, 'Gentra', 0], [29.0, 24.2, 180, 'Malibu', 1], [35.0, 24.2, 0, 'Tico', 2], [38.0, 24.2, 0, 'Nexia', 3], [44.0, 24.2, 0, 'Matiz', 0], [50.0, 24.2, 0, 'Cobalt', 1], [56.0, 24.2, 180, 'Cobalt', 2], [62.0, 24.2, 0, 'Cobalt', 3], [65.0, 24.2, 0, 'Nexia', 0], [14.0, 33, 180, 'Gentra', 1], [20.0, 33, 180, 'Gentra', 2], [26.0, 33, 0, 'Malibu', 3], [32.0, 33, 180, 'Tico', 0], [38.0, 33, 180, 'Nexia', 1], [47.0, 33, 180, 'Matiz', 2], [59.0, 33, 180, 'Cobalt', 3], [-20.5, 23.5, 180, 'Cobalt', 0], [-16.9, 23.2, 0, 'Gentra', 0], [-13.3, 23.6, 180, 'Nexia', 0], [-9.7, 23.4, 0, 'Malibu', 0], [-5.9, 23.5, 180, 'Cobalt', 1], [-2.5, 23.4, 180, 'Matiz', 0]] }],
    // Odam ko'p to'planadigan joylar
    crowds: [
      { x: 99, z: -138, r: 12.5, weight: 190 }, { x: 100.4, z: -111, r: 13, weight: 90 }, { x: 80.4, z: -109.9, r: 4.8, weight: 70 }, { x: 74.3, z: -110.1, r: .9, weight: 14, up: true }, { x: 57, z: 24, r: 11, weight: 110 }, { x: -204, z: -242, r: 42, weight: 700 }, { x: 123, z: 415, r: 15, weight: 260 },
      { x: 125.3, z: -117.4, r: 3.4, weight: 70 }, { x: -82, z: -174, r: 13, weight: 160 }, { x: 66, z: -65, r: 9, weight: 60 }, { x: 406, z: -302, r: 16, weight: 120 }, { x: -412, z: -160, r: 18, weight: 120 }, { x: -238, z: -416, r: 15, weight: 420 }, { x: 57, z: 12.5, r: 6, weight: 130 }, { x: -82, z: -171, r: 7, weight: 200 }, { x: -276, z: -409, r: 14, weight: 160 }, { x: -311, z: -402, r: 16, weight: 90 }, { x: -231, z: -368, r: 5, weight: 60 }, { x: -211, z: -408, r: 4, weight: 50 }, { x: -226.1, z: 238.96, r: 2.35, weight: 95, up: true }, { x: -236.5, z: 239.2, r: 2.4, weight: 80 }, { x: -219.4, z: 239.6, r: 1.7, weight: 60 },
      { x: -676, z: -392, r: 24, weight: 150 }, { x: -696.3, z: -304.2, r: 2.2, weight: 70 }, { x: -694.6, z: -311, r: 1.9, weight: 36 }, { x: -698.4, z: -297.6, r: 1.9, weight: 36 }, { x: -693.2, z: -304, r: .7, weight: 14, up: true }, { x: -684.5, z: -381, r: 2.4, weight: 40 }, { x: -699.3, z: -280.2, r: 2, weight: 60 }, { x: -697.0, z: -279.5, r: 1.2, weight: 26, up: true }, { x: -688.4, z: -276.7, r: 1.2, weight: 50 }, { x: -604.71, z: -489.95, r: 1.5, weight: 70 }, { x: -609.7, z: -490.95, r: 0.5, weight: 20 }, { x: -633.09, z: -508.6, r: 1.4, weight: 90 }, { x: -631.56, z: -507.3, r: 0.45, weight: 24 }, { x: -590.05, z: -488.21, r: 1.3, weight: 50 }, { x: -625.94, z: -496.84, r: 0.6, weight: 20 }, { x: -464, z: -576, r: 13, weight: 240 }, { x: -580, z: -251, r: 9, weight: 80 }, { x: -588, z: -383, r: 13, weight: 50 },
      { x: -188.8, z: -428.5, r: 1, weight: 28, up: true }, { x: -195, z: -427.4, r: 1.7, weight: 24 }, { x: 119.6, z: 125, r: 1.1, weight: 40 }, { x: 119.6, z: 131.8, r: 1.1, weight: 40 }, { x: 193.3, z: 127.1, r: 1.3, weight: 40, up: true },
    ],
  },

  /* Taksi. share — ko'chadagi shu modellarning qancha qismi taksi; base + km × masofa — yo'l haqi (so'm), tarif — mashinaga qarab ko'paytma;
     offer — buyurtmani o'ylash vaqti (s), gap — buyurtmalar orasidagi kutish, near/far — mijozgacha va safar uzunligi (birlikda, to'g'ri chiziqda) */
  taksi: {
    models: ['Cobalt', 'Nexia', 'Gentra'], share: .22, base: 6000, km: 2200, offer: 16, gap: [2.5, 6], near: [35, 210], far: [130, 620], pace: 10.5,
    tarif: { Start: 1, Komfort: 1.3, Biznes: 1.8 }, cars: { Matiz: 'Start', Tico: 'Start', Nexia: 'Start', Damas: 'Start', Cobalt: 'Komfort', Gentra: 'Komfort', Taksi: 'Komfort', Malibu: 'Biznes', BYD: 'Biznes' },
    ayol: ['Dilnoza', 'Madina', 'Gulnora', 'Zulfiya', 'Nodira', 'Iroda', 'Shahnoza', 'Feruza'], erkak: ['Jasur', 'Otabek', 'Sherzod', 'Bekzod', 'Rustam', 'Azamat', 'Sanjar', 'Doniyor'], bobo: ['Matyoqub ota', 'Ibodulla ota', 'Hamid ota'],
  },

  /* T1 trolleybusi: aeroport — vokzal — Xiva. via — yo'nalish o'tadigan tugunlar, left — chapga burilish oldidagi tugun (u yerda chap polosaga o'tadi);
     wireFrom/wireTo — simlar shu z dan janubda va shu x dan sharqda tortilgan; stops — bekatlar [x, z, nomi]; wait — bekatda turish (s), many — atrofda ko'pi bilan nechta, gap — oralig'i */
  t1: {
    lines: [{ sign: 'T1  XIVA', via: [[76, -760], [118, 402], [123, 402], [114, 208], [-760, 253]], left: [114, 208] }, { sign: 'T1  AEROPORT', via: [[-760, 257], [118, 402], [123, 402], [114, 208], [81, -760]] }],
    wireFrom: -14, wireTo: -640, wait: [6, 9], many: [2, 3], gap: 62,
    stops: [[123.6, 372, "Temir yo'l vokzali"], [111.3, 236, "Xonqa ko'chasi"], [111.5, 126, "Manguberdi bog'i"], [102.5, 62, 'Avesto'], [8, 158, "Xonqa ko'chasi"], [22, 171, "Xonqa ko'chasi"], [-206, 112, "Xonqa ko'chasi"], [-318, 115, "Xonqa ko'chasi"], [90, -340, "Al-Xorazmiy ko'chasi"], [95, -325, "Al-Xorazmiy ko'chasi"]],
  },

  // Har bir bino / to'siq / daraxt uchun AABB (minX…maxZ) + aniq burilgan quti. Yuklanishda to'ladi.
  colliders: [],
};

