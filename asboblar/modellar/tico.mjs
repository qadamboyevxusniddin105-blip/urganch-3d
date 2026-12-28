// "Tico car", muallifi Jamshidbek (sketchfab.com/Jamshidbek), CC BY 4.0
// https://sketchfab.com/3d-models/tico-car-d9c29cddd29847b49682be539fa79cfc
// Model qiyshiq burilgan va markazdan uzoqda saqlangan; balandligi haqiqiysidan past edi (kuzov: 4% baland, 2 sm ko'tarilgan).
// Kuzovi yaxlit — old eshik chizig'i bo'yicha kesiladi. Saloni yo'q: pol, panel va o'rindiqlar shu yerda qo'shiladi
const Y = y => y * 1.04 + .02, C = L => L.map(([z, y]) => [z, Y(y)]);
export default T => ({
  K: .00411, YER: -.9841, X: -4.0975, Z: 2.515, burch: -55.76, kuzov: [1.04, .02], tekis: true, juft: /^kuzov@/, astar: [.045, .27, Y(.80)],
  eshik: C([[.72, .86], [.72, .60], [.745, .38], [.745, .235], [-.20, .235], [-.20, .60], [-.175, .80], [-.265, 1.245], [.13, 1.245], [.27, 1.215], [.61, .93]]),
  chok: [C([[.62, .925], [.72, .86], [.72, .60], [.745, .38], [.745, .235], [-.20, .235], [-.20, .60], [-.175, .80], [-.265, 1.245]]), C([[-.20, .235], [-.86, .235], [-.90, .40], [-.985, .56], [-.985, .80], [-.93, 1.245]]), C([[.70, .47], [.87, .47]])],
  qoshimcha: [
    [T.salon, 0, '', [-.58, .19, -1.30, .58, Y(.78), .80], 0, true], [T.salon, 0, '', [-.56, .62, .52, .56, .86, .78], 0], [T.salon, 0, '', [-.50, 1.33, -1.20, .50, 1.335, .15], 0],
    ...[-1, 1].flatMap(s => [[T.orindiq, 0, '', [s * .32 - .22, .28, -.22, s * .32 + .22, .50, .28], 0], [T.orindiq, 0, '', [s * .32 - .21, .46, -.32, s * .32 + .21, .98, -.20], -.10], [T.orindiq, 0, '', [s * .32 - .12, .97, -.42, s * .32 + .12, 1.14, -.34], -.02]]),
    [T.orindiq, 0, '', [-.54, .28, -.98, .54, .50, -.52], 0], [T.orindiq, 0, '', [-.54, .46, -1.08, .54, .92, -.96], -.08],
  ],
  sinf({ mat, q }) {
    const [x0, y0, z0, x1, y1, z1] = q, x = (x0 + x1) / 2, z = (z0 + z1) / 2, en = x1 - x0, yon = x0 > .45 ? 1 : x1 < -.45 ? 2 : 0, old = yon && z0 > -.29 && z1 < .80 ? yon : 0;
    if (mat === 'Rims') return x > 0 && z > 0 ? [T.disk, 3, ''] : null; if (mat === 'Tires') return x > 0 && z > 0 ? [T.shina, 3, ''] : null;
    if (/222-1901/.test(mat)) return [(y, z) => y > Y(.625) ? T.burilish : T.stop, 0, '']; if (/^s_MLV/.test(mat)) return [T.linza, 0, ''];
    if (mat === 'RandomColor_3') return y1 - y0 > .9 ? [T.kuzov, 0, 'yon', true] : yon && y0 > .36 && y1 < .45 && z1 - z0 > .3 ? [T.plastik, 0, 'yon', true] : yon && z0 > .8 && z1 < .95 ? [T.burilish, 0, ''] : yon && y0 > .8 && y1 < .9 ? [T.plastik, old, 'koz'] : y1 < .24 && !yon && z1 < -1.2 ? [T.plastik, 0, 'mayda'] : null;
    if (mat === 'RandomColor_4') return en > 1 && z0 > 0 ? [T.peshoyna, 4, ''] : en < .05 ? null : [T.oyna, old, '']; if (mat === 'RandomColor_5') return en > .3 ? [T.plastik, 0, 'chotka'] : null;
    if (mat === 'RandomColor_6') return en > 1 ? [T.plastik, 0, z > 0 ? 'bamper_old' : 'bamper_orqa'] : yon ? y1 < .45 ? [T.plastik, 0, 'yon', true] : [T.plastik, old, y1 > .8 ? 'koz' : 'tutqich'] : [T.panjara, 0, ''];
    if (mat === 'RandomColor_7') return [T.plastik, old, y1 < 1 ? 'koz' : 'oyna']; return null;
  },
  byudjet: {
    orta: { 'kuzov@yon': [900, .006], 'kuzov@eshik': [170, .006], 'plastik@bamper': [420, .01], 'plastik@(oyna|koz)': [460, .02], 'plastik@(yon|mayda|chotka|tutqich)': [160, .02], panjara: [60, .02], oyna: [90, .03], 'linza burilish': [110, .012], stop: [40, .02], 'salon orindiq': [120, .05] },
    uzoq: { kuzov: [440, .03], plastik: [200, .05], oyna: [50, .05], linza: [20, .03], 'stop burilish': [24, .03] },
    kuzov: { 'kuzov@yon': [3000, .003], 'plastik@bamper': [1700, .004], 'plastik@oyna': [700, .008], 'plastik@(yon|mayda|tutqich)': [300, .008], 'plastik@chotka': [240, .012], panjara: [220, .008], oyna: [260, .01], linza: [360, .005], burilish: [160, .004], stop: [200, .006], 'salon orindiq': [400, .02] },
    eshik: { kuzov: [420, .002], 'plastik@oyna': [110, .006], 'plastik@koz': [300, .004], 'plastik@(yon|tutqich)': [80, .004], oyna: [30, .01], salon: [100, .02] },
    chark: { batafsil: { disk: [1100, .002] } },
  },
});
