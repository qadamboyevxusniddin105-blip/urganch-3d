// "Daewoo-matiz", muallifi Serial Designation N-0X0010010 (sketchfab.com/elijahforonda631), CC BY 4.0
// https://sketchfab.com/3d-models/daewoo-matiz-61be0476f0d64a9d8b37e4cdbc430fff
// Kapot ostidagi dvigatel tashlanadi. Qismlar materiali va joyidan tanib olinadi
export default T => ({
  K: 1, YER: -.0013, tekis: true, juft: /^kuzov@(b|yon|tom)/,
  sinf({ mat, q }) {
    const [x0, y0, z0, x1, y1, z1] = q, x = (x0 + x1) / 2, y = (y0 + y1) / 2, z = (z0 + z1) / 2, en = x1 - x0, yon = x0 > .5 ? 1 : x1 < -.5 ? 2 : 0, eshik = yon && z0 > -.46 && z1 < .76 && y1 < 1.4 ? yon : 0;
    if (yon && y0 < .1 && y1 < .6 && z1 - z0 < .6) return x < 0 || z < 0 ? null : [mat === 'material_10' ? T.shina : T.disk, 3, ''];      // g'ildirak
    if (/^(material|B\.00\d|BB\.0(02|05|06|07|09|10)|KP1|material_(3[679]|29|25|8|4))$/.test(mat) || yon && y1 < .45 && z1 - z0 < .3 && (Math.abs(z - 1.05) < .3 || Math.abs(z + 1.3) < .3) && y0 > .1) return null;
    if (z0 > 1 && z1 < 1.64 && y0 > .4 && y1 < .9 && mat === 'material_7' && Math.abs(x) < .56 && !(yon || en > .2 && z0 > 1.37)) return null;      // dvigatel
    if (mat === 'material_1') {
      if (y1 - y0 < .1 && z1 - z0 < .12 && en < .1) return null;
      return [T.kuzov, eshik, eshik ? 'eshik' : yon && z0 > -1.32 && z1 < -.25 && y1 > 1.2 ? 'orqa_eshik' : z1 - z0 > 2 ? 'yon' : yon ? 'yon' : z0 > 1 && z0 < 1.1 ? 'bonnet' : z0 > 1.1 ? 'bamper_old' : y1 < .7 ? 'bamper_orqa' : 'bagaj'];
    }
    if (mat === 'material_14') return z0 > .2 ? [T.peshoyna, 4, ''] : [T.oyna, eshik, '']; if (mat === 'material_15') return [T.plastik, 0, 'oyna'];
    if (mat === 'material_3') return [T.burilish, 0, '']; if (mat === 'material_5') return y1 > .9 ? eshik ? [T.fara, eshik, 'koz'] : null : [y1 > .7 ? T.linza : T.fara, 0, 'fara'];
    if (mat === 'material_9') return [T.stopdon, 0, '']; if (mat === 'material_11') return [T.stop, 0, '']; if (mat === 'material_13') return [en > .1 ? T.stop : T.stopoq, 0, '']; if (mat === 'material_12') return [T.panjara, 0, 'old'];
    if (/^material_2[14]$/.test(mat)) return [T.orindiq, 0, '']; if (/^(material_(16|23)|SR\.001|SB\.00\d|BB\.00\d)$/.test(mat)) return x0 > .1 && x1 < .6 && z0 > .3 && z1 < .6 && y0 > .6 && en < .4 ? null : [T.salon, eshik && x0 > .5 ? eshik : 0, ''];
    if (mat === 'material_20' || mat === 'H.001') return yon && z1 - z0 > .25 ? [T.salon, eshik, ''] : null;
    if (en < .08 && y1 - y0 < .06 && !yon && z1 < -1.5) return null;      // harflar
    if (mat === 'material_6' && y0 > 1.3 && en > .8) return [T.kuzov, 0, 'tom'];
    if (mat === 'material_6') return z0 > 1.6 ? en > .3 ? [T.panjara, 0, 'old'] : [T.xrom, 0, 'belgi'] : z1 < -1.5 && y1 < .4 ? [T.plastik, 0, 'orqa'] : [T.plastik, eshik, yon ? z0 > .3 && y0 > .9 ? 'koz' : z1 - z0 < .2 ? 'tutqich' : 'oyna' : 'orqa'];
    if (mat === 'material_7' && z0 > 1.3 && y0 > .55 && x0 * x1 > 0) return [T.fara, 0, 'fara'];
    if (mat === 'material_7') return y1 < .6 && (en > .3 || z1 - z0 > .3 || y1 < .42) ? [T.ostki, 0, ''] : [T.plastik, eshik, y0 > 1.35 || x1 - x0 < .01 && y1 > 1.5 ? 'tom' : yon || en > .8 ? 'oyna' : z0 > .85 && y0 > .9 && z1 < 1.12 || z1 < -1.5 && y0 > .9 ? 'chotka' : z0 > 1 ? 'fara' : 'orqa'];
    return null;
  },
  byudjet: {
    orta: { 'kuzov@tom': [90, .006], 'kuzov@bamper_old': [340, .006], 'kuzov@bonnet': [160, .006], 'kuzov@yon': [460, .006], 'kuzov@bamper_orqa': [220, .006], 'kuzov@bagaj': [200, .006], 'kuzov@eshik': [200, .006], 'kuzov@orqa_eshik': [190, .006], plastik: [700, .025], panjara: [200, .02], xrom: [30, .01], oyna: [90, .03], 'fara linza burilish': [200, .015], 'stop stopdon stopoq': [260, .012], 'salon orindiq': [220, .05], ostki: [80, .05] },
    uzoq: { kuzov: [460, .03], plastik: [130, .06], panjara: [30, .05], oyna: [50, .05], 'fara linza': [30, .03], 'stop stopdon': [40, .03] },
    kuzov: { 'kuzov@tom': [240, .004], 'kuzov@bamper_old': [1100, .003], 'kuzov@bonnet': [460, .003], 'kuzov@yon': [1500, .004], 'kuzov@bamper_orqa': [700, .003], 'kuzov@bagaj': [560, .003], 'kuzov@orqa_eshik': [420, .003], 'plastik@oyna': [700, .01], 'plastik@(tom|chotka)': [460, .012], 'plastik@(fara|orqa|tutqich)': [560, .01], panjara: [760, .006], xrom: [160, .003], oyna: [160, .01], 'fara linza': [560, .006], burilish: [140, .003], 'stop stopdon stopoq': [760, .005], 'salon orindiq': [1900, .012], ostki: [420, .012] },
    eshik: { kuzov: [440, .002], 'plastik@oyna': [180, .008], 'plastik@koz': [220, .004], 'plastik@tutqich': [80, .004], fara: [16, .01], oyna: [40, .01], salon: [260, .012] },
    chark: { batafsil: { disk: [900, .002] } },
  },
});
