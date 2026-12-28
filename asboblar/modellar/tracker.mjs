// "Chevrolet Tracker 2" (2021), asli SketchUp modeli, foydalanuvchi bergan faylda muallifi yozilmagan
// Fayl ImageToStl'dan o'tgan: har yuza ikki marta yozilgan, o'lchami dyuymda — avval tozalangan (takrori olib tashlangan, metrga o'tkazilgan)
// Qismlar guruh raqami, materiali va joyidan tanib olinadi. Eshik qoplamasi salon bilan yaxlit: eshik chizig'i bo'yicha kesiladi
export default T => ({
  K: 1, YER: -.0003, tekis: true, silliq: true,
  eshik: [[.80, 1.075], [.825, .85], [.815, .55], [.78, .30], [-.20, .30], [-.225, .60], [-.235, 1.075]],
  qoshimcha: [1, -1].flatMap(s => [[.70, .31, .822, .90, .78], [.67, .90, .738, 1.04, .76]].map(([a, y0, b, y1, z1]) => [T.salon, s > 0 ? 1 : 2, 'ich', [Math.min(a * s, b * s), y0, -.205, Math.max(a * s, b * s), y1, z1]])),      // eshikning ichi: tashqi yuza bilan qoplama orasini to'ldiradi
  sinf({ ota, mat, q }) {
    const [x0, y0, z0, x1, y1, z1] = q, x = (x0 + x1) / 2, y = (y0 + y1) / 2, z = (z0 + z1) / 2, en = x1 - x0, yon = x0 > .4 ? 1 : x1 < -.4 ? 2 : 0, old = yon && z0 > -.32 && z1 < .9 ? yon : 0, id = +mat.slice(2);
    const chark = yon && y1 < .66 && z1 - z0 < .7 && (Math.abs(z - 1.255) < .36 || Math.abs(z + 1.305) < .36) && !/group_(29|32)$/.test(ota) && ![437, 986, 1053].includes(id);
    if (chark) return x < 0 || z < 0 ? null : [id === 157 ? T.shina : T.disk, 3, ''];
    if (/^(Agrupar|Component)/.test(ota) || [593, 612, 2202, 1894].includes(id)) return null;      // xorijiy raqam va chiroqlarning shisha qopqog'i: ichi ko'rinsin
    if (id === 1159) return old ? [T.fara, old, 'koz'] : null;                                       // ko'zgu oynasi
    if (id === 986) {
      if (/_36$/.test(ota)) return [T.kuzov, old, 'koz']; if (/_31$/.test(ota)) return [T.kuzov, old, 'koz'];
      if (en < .05 || y1 - y0 < .07 && z > 1.9) return null;
      return [T.kuzov, old, old ? 'eshik' : yon ? z1 < -.15 && z0 > -1.3 ? 'orqa_eshik' : z1 - z0 < .3 ? 'mayda' : 'qanot' : z0 > 1.5 ? 'bamper_old' : z0 > 1 ? 'bonnet' : z1 < -1.9 ? 'bagaj' : z1 - z0 > 2 ? 'tom' : 'mayda'];
    }
    if (id === 486) return z0 > .3 && en > 1 ? [T.peshoyna, 4, ''] : en < .1 && !old || /_4$|_6$/.test(ota) ? null : [T.oyna, old, ''];
    if (id === 521) return /_4$/.test(ota) ? null : [T.plastik, 0, 'oyna'];
    if (id === 1053) return x0 > .1 && x1 < .7 && z0 > .3 && y0 > .7 ? null : /_39$/.test(ota) ? [T.orindiq, 0, ''] : [T.salon, 0, '', /_28$/.test(ota) && z1 - z0 > 2];      // rulni o'yinning o'zi chizadi
    if (id === 1128) return [T.belgi, 0, '']; if (id === 443) return z > 0 ? [T.disk, 0, 'old'] : null;
    if (id === 69) return en < .05 ? old ? null : [T.xrom, 0, 'yozuv'] : [T.xrom, 0, en < .3 ? 'belgi' : 'old'];
    if (id === 16) return null;
    if (id === 1298) return y1 - y0 < .06 && en < .25 ? [T.plastik, 0, 'belgi'] : y0 > 1.45 && yon ? [T.disk, 0, 'tom'] : z1 < -1.5 ? [T.plastik, 0, 'oyna'] : [T.panjara, 0, 'fara'];
    if (id === 1479) return [T.plastik, 0, z > 0 ? 'fara' : 'stop'];
    if ([1905, 1938, 1961].includes(id)) return [T.fara, 0, '']; if ([1811, 1923, 2296, 2311, 2327].includes(id)) return [T.linza, 0, ''];
    if (id === 1554) return [T.stopdon, 0, '']; if ([1827, 573, 1745].includes(id)) return [T.stop, 0, '']; if ([1862, 1878, 2045].includes(id)) return [T.stopoq, 0, '']; if (id === 2343) return old ? [T.burilish, old, 'koz'] : null;
    if (id === 437) {
      if (en < .035 && y0 > 1.5 || /_30$/.test(ota)) return y1 > 1.7 && z1 - z0 > .1 ? [T.plastik, 0, 'mayda'] : null;
      if (/_29$/.test(ota)) return en > 1.5 ? [T.ostki, 0, ''] : null; if (/_8$/.test(ota)) return [T.salon, 0, ''];
      if (/_34$/.test(ota)) return [T.plastik, old, old && z0 > .5 ? 'koz' : 'oyna'];
      if (yon) return [T.plastik, old, old ? 'etak' : 'etak'];
      if (y0 > .9) return [T.plastik, 0, z1 < -1.4 || z0 > 1 ? 'chotka' : 'tom'];
      if (z1 < -1.5) return en > 1 ? [T.plastik, 0, 'bamper_orqa'] : null;
      if (en > 1.5) return [T.plastik, 0, 'bamper_old'];
      return z0 > 1.5 && y1 - y0 > .012 ? [T.panjara, 0, 'old'] : null;
    }
    return null;
  },
  byudjet: {
    orta: { 'kuzov@tom': [420, .006], 'kuzov@bamper_old': [360, .006], 'kuzov@bonnet': [170, .006], 'kuzov@qanot': [360, .006], 'kuzov@bagaj': [170, .006], 'kuzov@eshik': [170, .006], 'kuzov@orqa_eshik': [170, .006], 'kuzov@koz': [70, .006], 'plastik@(bamper_old|bamper_orqa)': [460, .01], 'plastik@(oyna|etak|koz)': [520, .02], 'plastik@(fara|stop|mayda|chotka|tom)': [160, .03], panjara: [420, .02], 'xrom belgi': [160, .006], disk: [120, .03], oyna: [120, .03], 'fara linza burilish': [260, .012], 'stop stopdon stopoq': [240, .015], 'salon orindiq': [260, .05], ostki: [60, .05] },
    uzoq: { kuzov: [500, .03], plastik: [260, .05], panjara: [60, .05], disk: [24, .1], oyna: [60, .05], 'fara linza': [40, .02], 'stop stopdon': [50, .04] },
    kuzov: { 'kuzov@tom': [900, .003], 'kuzov@bamper_old': [1300, .003], 'kuzov@bonnet': [460, .003], 'kuzov@qanot': [1000, .003], 'kuzov@bagaj': [460, .003], 'kuzov@orqa_eshik': [600, .003], 'kuzov@mayda': [130, .003], 'plastik@bamper_old': [600, .004], 'plastik@bamper_orqa': [600, .004], 'plastik@oyna': [620, .008], 'plastik@etak': [520, .006], 'plastik@(fara|stop)': [640, .008], 'plastik@(mayda|chotka|tom|belgi)': [260, .01], panjara: [1100, .006], 'xrom@yozuv': [300, .002], 'xrom@(old|belgi)': [300, .003], belgi: [90, .002], disk: [300, .006], oyna: [240, .01], 'fara linza': [1000, .005], 'stop stopdon stopoq': [900, .005], 'salon orindiq': [1000, .012], ostki: [180, .02] },
    eshik: { 'kuzov@eshik': [600, .002], 'kuzov@koz': [220, .003], 'plastik@(oyna|etak)': [420, .005], 'plastik@koz': [240, .005], 'fara burilish': [60, .006], oyna: [40, .01], salon: [160, .02] },
    chark: { chek: .4, batafsil: { disk: [1300, .002] }, orta: { disk: [380, .006] }, uzoq: { disk: [24, .02] } },
  },
});
