// "Lixiang L9" (Li Auto), muallifi Marlinjinx (sketchfab.com/maruksavi), CC BY 4.0
// https://sketchfab.com/3d-models/lixiang-l9-b41869017aa4455788afdcf99bec5f30
// Kuzovi yaxlit, panellar orasi 5 mm tirqish: avval ular yopiladi va o'rta chiziqlari choklar.json ga olinadi, eshik shu chiziq bo'yicha kesiladi:
//   python3 -I asboblar/modellar/choklarni-yop.py <asl papka> <toza papka> L9_Paint
export default T => ({
  K: 1, YER: 0, tekis: true, silliq: true, juft: /^kuzov@yon/,
  eshik: [[.943, 1.216], [.972, 1.19], [.984, 1.167], [.990, 1.141], [1.003, 1.044], [1.006, .922], [1.004, .801], [1.0, .715], [.984, .489], [.978, .345], [-.077, .345], [-.075, .458], [-.071, .707], [-.073, .801], [-.079, .922], [-.088, 1.001], [-.105, 1.084], [-.130, 1.171], [-.147, 1.225], [-.30, 1.719], [-.10, 1.710], [.04, 1.695], [.18, 1.662], [.32, 1.603], [.46, 1.508], [.56, 1.423], [.66, 1.343], [.680, 1.219]],
  qoshimcha: [[T.salon, 0, 'pol', [-.87, .40, -1.02, .87, .447, 1.06], 0]],      // salon poli yaxlit bo'lsin
  chok3: [1, -1].flatMap(s => [[.922, .036, .240, 1.086, 1.138], [.936, -1.126, -.924, 1.102, 1.154]].map(([x, a, b, y, h]) => [[a, y + .012], [a + .012, y], [b - .012, y], [b, y + .012], [b, h - .012], [b - .012, h], [a + .012, h], [a, h - .012], [a, y + .012]].map(([z, y]) => [x * s, y, z]))),      // kuzovga tekis tutqichlar
  sinf({ ota, qisqa, mat, q }) {
    const [x0, y0, z0, x1, y1, z1] = q, x = (x0 + x1) / 2, y = (y0 + y1) / 2, z = (z0 + z1) / 2, en = x1 - x0, uz = z1 - z0, yon = x0 > .4 ? 1 : x1 < -.4 ? 2 : 0, old = yon && z0 > -.36 && z1 < 1.1 ? yon : 0, id = +/(\d+)$/.exec(qisqa)[1], m = mat.slice(3);
    if (id >= 30 && id <= 64) return x < 0 || z < 0 || m === 'Caliper' ? null : [{ Rubber: T.shina, Rim: T.disk, Steel: T.ostki, GlossBlack: T.plastik }[m], 3, ''];
    if (id >= 159 || m === 'Stitch' || m === 'Carpet' || m === 'Plate' || m === 'Screen') return null;      // rul va davlat raqamini o'yinning o'zi chizadi
    if (m === 'Glass') return z1 > 1.1 ? [T.peshoyna, 4, ''] : [T.oyna, old, ''];
    if (m === 'Paint') return id === 65 ? [T.kuzov, 0, 'yon', true] : id === 156 ? [T.kuzov, 0, 'tom'] : id === 99 ? [T.kuzov, old, 'tutqich'] : [T.kuzov, yon, 'koz'];
    if (m === 'LampWhite' || m === 'LampLens') return [T.linza, 0, '']; if (m === 'LampRed') return [T.stop, 0, ''];
    if (id >= 104 && id <= 110) return [m === 'Steel' ? T.fara : T.plastik, yon, 'koz'];                  // ko'zgu
    if (id === 66) return uz > 2.5 && yon ? [T.plastik, 0, 'oyna', true] : y0 > 1.7 ? [T.plastik, 0, 'tom'] : y0 > 1.19 ? [T.plastik, 0, 'oyna'] : y1 - y0 < .06 ? null : y1 < .5 ? [T.plastik, old, 'ostona'] : [T.panjara, 0, z > 0 ? 'fara' : 'stop'];
    if (id === 100) return [T.plastik, 0, 'mayda']; if (id === 101) return [T.panjara, 0, 'old']; if (id === 116) return [T.plastik, 0, 'lidar'];
    if (id === 67) return en > 1.9 ? [T.plastik, 0, 'etak'] : y0 > 1.19 && uz < .1 && en > 1 ? [T.plastik, 0, 'chotka'] : y0 > 1.19 ? [T.plastik, old, 'oyna'] : null;
    if (id === 68) return en > 1.9 && uz > 4 ? [T.ostki, 0, ''] : y0 > .3 && y1 < .54 && z1 < -1.7 ? [T.plastik, 0, 'bamper'] : z0 > 2.4 && en > 1 ? [T.panjara, 0, 'old'] : null;
    if (/^Leather/.test(m)) return [T.charm, 0, id >= 118 ? 'orindiq' : 'salon', id === 90]; if (m === 'Headliner' || m === 'DashTop' || m === 'Dark' || m === 'GlossBlack' || m === 'Display') return [T.salon, 0, 'salon', id > 87 || id === 69];
    return null;
  },
  byudjet: {
    orta: { 'kuzov@yon': [1700, .006], 'kuzov@eshik': [200, .006], 'kuzov@(koz|tom|tutqich)': [190, .006], 'plastik@etak': [620, .01], 'plastik@(oyna|koz|eshik)': [420, .02], 'plastik@(mayda|chotka|tom|lidar|bamper|ostona)': [300, .02], panjara: [320, .02], disk: [60, .03], oyna: [150, .03], 'fara linza': [260, .008], stop: [180, .008], 'salon charm': [260, .05], ostki: [120, .05] },
    uzoq: { kuzov: [520, .03], plastik: [260, .05], panjara: [60, .05], oyna: [70, .05], linza: [60, .02], stop: [40, .02], ostki: [30, .05] },
    kuzov: { 'kuzov@yon': [4600, .003], 'kuzov@(tom|tutqich)': [260, .003], 'plastik@etak': [1700, .004], 'plastik@(oyna|eshik)': [900, .006], 'plastik@(mayda|ostona)': [640, .004], 'plastik@(chotka|tom|lidar|bamper)': [700, .008], panjara: [1500, .005], oyna: [420, .01], linza: [700, .004], stop: [560, .003], 'charm@orindiq': [2200, .015], 'salon charm@salon': [1300, .012], 'salon@pol': [12, .1], ostki: [500, .02] },
    eshik: { 'kuzov@eshik': [520, .002], 'kuzov@(koz|tutqich)': [300, .003], 'plastik@(oyna|ostona|eshik)': [360, .005], 'plastik@koz': [120, .005], fara: [40, .006], oyna: [80, .01], 'salon charm': [320, .015] },
    chark: { chek: .4, batafsil: { 'disk ostki plastik': [1700, .002] }, orta: { 'disk ostki plastik': [420, .006] }, uzoq: { 'disk ostki plastik': [30, .02] } },
  },
});
