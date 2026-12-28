// "Chevrolet Damas", muallifi own.guest (sketchfab.com/own.guest), CC BY 4.0
// https://sketchfab.com/3d-models/chevrolet-damas-70f8556e4b3840e7b975f0e000b54757
// Eshiklari alohida; yonidagi to'q sariq yo'l foydalanuvchi yuborgan suratdagi Damas Deluxe'dan
export default T => ({
  K: .4031, YER: .6821, burch: 90, tekis: true, juft: /^kuzov@yon/,
  naqsh: [[T.burilish, [[-.42, 1.03], [-1.62, 1.03], [-1.62, .925], [-.50, .925]]]],
  sinf({ mat, q }) {
    const [x0, y0, z0, x1, y1, z1] = q, x = (x0 + x1) / 2, z = (z0 + z1) / 2, en = x1 - x0, yon = x0 > .5 ? 1 : x1 < -.5 ? 2 : 0, old = yon && z0 > .30 && z1 < 1.40 ? yon : 0, gil = yon && y1 < .58 && z1 - z0 < .6;
    if (gil && !(y0 > .23 && z1 - z0 < .12 && y1 > .45)) return x < 0 || z < 0 || z0 > 1.3 || y1 - y0 < .1 ? null : [mat === '.001' ? T.shina : T.disk, 3, ''];
    if (mat === 'material_3') return [T.kuzov, old, old ? 'eshik' : yon ? 'orqa_eshik' : z1 < 0 ? 'bagaj' : 'yon'];
    if (mat === 'material_5') return z0 > 1.5 || en < .03 ? null : en > 1.2 && z0 > .5 ? [T.peshoyna, 4, ''] : [T.oyna, old, ''];
    if (mat === 'material') return [T.fara, yon, 'koz']; if (mat === 'material_8') return en > 1 ? [T.disk, 0, 'old'] : null;
    if (mat === 'material_13') return y1 - y0 < .02 ? null : [z0 > 1.5 ? y1 > .7 ? T.linza : T.fara : y1 > .9 ? T.stopdon : T.stopoq, 0, '']; if (mat === 'material_2') return [y0 > .6 ? T.stop : T.stopdon, 0, '']; if (mat === 'material_12' || mat === 'material_11') return null; if (mat === 'material_9') return [T.burilish, 0, ''];
    if (mat === 'material_4') return x0 > -.2 && x1 < .2 ? null : y1 - y0 < .1 && en < .1 ? null : [en > .2 && en < .6 ? T.orindiq : T.salon, old && en < .05 ? old : 0, '']; if (mat === 'material_6') return en > 1 ? [T.salon, 0, ''] : null;
    if (mat === 'material_10') return [T.plastik, old, y1 - y0 < .05 ? 'koz' : 'oyna']; if (mat === 'material_15') return old && y0 > 1 ? [T.plastik, old, 'koz'] : null; if (mat === 'material_14') return [T.ostki, 0, ''];
    if (mat === 'material_7') return old && y0 > 1 ? [T.plastik, old, 'koz'] : gil ? [T.plastik, 0, 'loy'] : [T.plastik, old, z0 > 1.3 && y1 < .8 ? 'bamper_old' : z1 < -1.6 && y1 < .7 ? 'bamper_orqa' : y0 > 1.1 && z0 > 1 ? 'chotka' : z1 < -1.4 && en > 1 && y1 > 1.3 ? 'oyna' : 'mayda'];
    return null;
  },
  byudjet: {
    orta: { 'kuzov@yon': [620, .006], 'kuzov@bagaj': [160, .006], 'kuzov@eshik': [170, .006], 'kuzov@orqa_eshik': [260, .006], 'plastik@bamper': [320, .01], 'plastik@(oyna|koz)': [520, .02], 'plastik@(loy|mayda|chotka)': [120, .03], disk: [60, .02], oyna: [90, .03], 'fara linza burilish': [200, .012], 'stop stopdon stopoq': [120, .012], 'salon orindiq': [260, .05], ostki: [80, .05] },
    uzoq: { kuzov: [440, .03], plastik: [200, .05], disk: [16, .05], oyna: [60, .05], 'linza burilish': [40, .02], 'stop stopoq': [30, .03], 'salon orindiq': [30, .1] },
    kuzov: { 'kuzov@yon': [2300, .003], 'kuzov@bagaj': [560, .003], 'kuzov@orqa_eshik': [760, .003], 'plastik@bamper': [1100, .004], 'plastik@oyna': [900, .008], 'plastik@(loy|mayda)': [360, .01], 'plastik@chotka': [160, .015], disk: [160, .008], oyna: [200, .01], 'fara linza': [560, .005], burilish: [100, .004], 'stop stopdon stopoq': [360, .005], 'salon orindiq': [3000, .012], ostki: [380, .015] },
    eshik: { kuzov: [340, .002], 'plastik@oyna': [90, .006], 'plastik@koz': [420, .004], 'plastik@mayda': [80, .006], fara: [40, .008], oyna: [30, .01], salon: [60, .01] },
    chark: { batafsil: { disk: [900, .003] } },
  },
});
