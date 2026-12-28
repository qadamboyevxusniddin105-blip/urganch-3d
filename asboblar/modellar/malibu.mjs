// "Chevrolet Malibu 2022", muallifi Glory Hunter (slavanik24250794), CC BY 4.0
// https://sketchfab.com/3d-models/chevrolet-malibu-2022-a155e069dbf84db0b3454ba313d0e79f
// Bu modelda qismlar nomlanmagan: har bo'lak materiali va turgan joyidan (q — qutisi, metrda) tanib olinadi
export default T => ({
  K: .9096, YER: .01, Z: -.018, juft: /^kuzov@(b|tom)/,
  sinf({ ota, mat, q }) {
    const [x0, y0, z0, x1, y1, z1] = q, x = (x0 + x1) / 2, z = (z0 + z1) / 2, en = x1 - x0, yon = x0 > .5 ? 1 : x1 < -.5 ? 2 : 0;
    if (/wheel/.test(ota)) return /\.00/.test(ota) || z < 0 ? null : mat === 'malibutyre' ? [T.shina, 3, ''] : [T.disk, 3, ''];
    if (mat === 'malibu_rim') return null;
    if (mat === 'malibuglass') return z0 > 1.7 || z1 < -1.25 && en < .5 && y0 > 1.28 ? null : en > 1.4 && z0 > .2 ? [T.peshoyna, 4, ''] : [T.oyna, yon && z0 > -.3 && z1 < .75 ? yon : 0, ''];      // chiroqning shisha qopqog'i tashlanadi: ichi ko'rinsin
    if (mat === 'malibuleather') return y0 > .74 && z0 > .3 && z1 < .5 && en < .4 ? null : [z1 < -.1 && en < .6 && y0 < 1.1 ? T.orindiq : T.salon, 0, ''];      // rulni o'yinning o'zi chizadi
    const eshik = yon && z0 > -.32 && z1 < 1.2 && y1 < 1.4 && (z1 - z0 < 1.35) ? yon : 0;
    if (mat === 'malibupaint') return [T.kuzov, eshik, eshik ? 'eshik' : yon ? z1 < -.15 && z0 > -1.35 ? 'orqa_eshik' : 'yon' : z0 > 1.7 && y0 < .3 ? 'bamper_old' : z0 > 1 ? 'bonnet' : y0 > 1.2 ? 'tom' : y0 < .3 ? 'bamper_orqa' : 'bagaj'];
    if (mat === 'tled') return [T.stop, 0, '']; if (mat === 'malibured') return [y0 > 1.2 ? T.stop : T.stopdon, 0, '']; if (mat === 'material') return [T.linza, 0, '']; if (mat === 'malibuorange') return [T.burilish, 0, ''];
    if (Math.abs(x) < .02 && en < .3 && y1 - y0 < .15 && Math.abs(z) > 2.2 && y0 > .5) return [T.belgi, 0, ''];
    const joy = z0 > 1.7 ? yon ? 'fara' : 'old' : z1 < -1.9 ? 'orqa' : 'yon';
    if (mat === 'malibuchrome') {
      if (y1 - y0 < .035 && (z1 < -2.2 && y0 > .89 && en < .2 || yon && Math.abs(x) > .9 && y1 < .65 && z > .5 && z < .95)) return null;      // yopishtirma harflar: siqilganda o'qilmaydi
      return [y1 - y0 > .22 && z1 - z0 < .21 ? T.plastik : T.xrom, eshik, joy];      // oynalar orasidagi ustun qora
    }
    return [y1 < .32 && en > 1 ? T.ostki : joy === 'old' ? T.panjara : T.plastik, eshik, joy];
  },
  /* { 'tur nomlari@panel': [uchburchak soni, shundan mayda bo'laklar tashlanadi (m)] } */
  byudjet: {
    orta: { 'kuzov@bamper_old': [460, .006], 'kuzov@bonnet': [140, .006], 'kuzov@tom': [60, .006], 'kuzov@yon': [420, .008], 'kuzov@bamper_orqa': [260, .006], 'kuzov@bagaj': [140, .006], 'kuzov@eshik': [170, .006], 'kuzov@orqa_eshik': [170, .006], plastik: [420, .02], panjara: [260, .02], belgi: [130, .004], 'xrom@old': [340, .02], 'xrom@(yon|orqa|fara)': [260, .02], oyna: [90, .03], 'linza burilish': [90, .01], 'stop stopdon': [320, .015], 'salon orindiq': [160, .05], ostki: [60, .05] },
    uzoq: { kuzov: [460, .03], plastik: [90, .06], panjara: [50, .05], xrom: [70, .06], oyna: [50, .05], 'linza burilish': [24, .02], 'stop stopdon': [50, .05] },
    kuzov: { 'kuzov@bamper_old': [1300, .003], 'kuzov@bonnet': [360, .003], 'kuzov@tom': [160, .003], 'kuzov@yon': [860, .004], 'kuzov@bamper_orqa': [560, .003], 'kuzov@bagaj': [380, .003], 'kuzov@orqa_eshik': [500, .003], 'plastik@fara': [900, .008], 'plastik@(yon|orqa)': [900, .010], panjara: [1700, .006], belgi: [220, .003], 'xrom@old': [1900, .006], 'xrom@(yon|orqa|fara)': [900, .010], oyna: [260, .01], 'linza burilish': [500, .004], 'stop stopdon': [1200, .006], 'salon orindiq': [1700, .01], ostki: [300, .01] },
    eshik: { kuzov: [460, .002], 'plastik xrom': [420, .008], oyna: [50, .01] },
  },
});
