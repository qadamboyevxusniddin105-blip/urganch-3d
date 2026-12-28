// "spark" (Chevrolet Spark M300), muallifi uzb_rx7 (sketchfab.com/uzbek_supra), CC BY 4.0
// https://sketchfab.com/3d-models/spark-9e3184d8352147d7b9e58a13d0961860
export default T => ({
  K: 1, YER: .7604, juft: /^kuzov@(bamper_old|bonnet|tom)$/,
  qoshimcha: [[T.panjara, 0, 'fon', [-.37, .49, 1.50, .37, .685, 1.655], 0], [T.panjara, 0, 'fon', [-.39, .70, 1.45, .39, .77, 1.61], 0]],      // panjara to'ri ortidagi qora fon
  sinf({ ota, mat, q }) {
    const [x0, y0, z0, x1, y1, z1] = q, x = (x0 + x1) / 2, z = (z0 + z1) / 2, en = x1 - x0, yon = x0 > .4 ? 1 : x1 < -.4 ? 2 : 0;
    if (ota === 'rim') return x < 0 || z < 0 ? null : [T.disk, 3, '']; if (ota === 'tire') return [T.shina, 3, '']; if (ota === 'brakedisk') return [T.ostki, 3, ''];
    if (/^(tire|brake|bolt|name|lock|Sphere|lamps|light_detail$|light_detali)/.test(ota) && ota !== 'light_detail') return null;
    if (ota === 'body') {
      const p = yon && z0 > -.5 && z1 < .72 ? y0 > .75 ? 'tutqich' : 'eshik' : 0; if (p) return [T.kuzov, yon, p]; if (yon) return [T.kuzov, 0, y0 > .75 ? 'orqa_tutqich' : 'orqa_eshik'];
      return [T.kuzov, 0, z1 - z0 > 2.5 ? 'yon' : z0 > 1.2 ? 'bamper_old' : z0 > .9 ? 'bonnet' : y0 > 1.3 ? 'tom' : y0 > 1 ? 'spoyler' : y1 < .45 ? 'etak' : z1 < -1.6 && y0 > .55 ? 'bagaj' : 'bamper_orqa'];
    }
    if (ota === 'grill') return mat === 'black' ? [T.panjara, 0, 'old'] : [T.kuzov, 0, 'panjara']; if (ota === 'grill_frame') return [T.xrom, 0, 'old']; if (ota === 'logo') return en > .1 ? [T.xrom, 0, 'belgi'] : null; if (ota === 'pipe') return [T.xrom, 0, 'quvur'];
    if (ota === 'turn_glass' || ota === 'back_turn_glass') return [T.burilish, 0, '']; if (ota === 'rail') return [T.xrom, 0, 'tom']; if (ota === 'antenna') return [T.plastik, 0, 'chotka'];
    if (ota === 'glass') return z0 > .2 && en > 1 ? [T.peshoyna, 4, ''] : [T.oyna, yon && z0 > -.5 ? yon : 0, '']; if (ota === 'glass_base' || ota === 'wiper') return [T.plastik, 0, 'chotka']; if (ota === 'window_frame') return [T.plastik, z0 > -.55 ? yon : 0, 'oyna']; if (ota === 'handles' || ota === 'glass_frame') return [T.plastik, 0, 'oyna'];
    if (ota === 'mirror_base') return [T.plastik, yon, 'koz']; if (ota === 'mirror') return [T.kuzov, yon, 'koz']; if (ota === 'mirror_glass') return [T.fara, yon, 'koz']; if (ota === 'base') return [T.ostki, 0, ''];
    if (ota === 'reflector') return z > 0 ? [z0 > 1.3 && z1 < 1.5 ? T.linza : T.fara, 0, 'fara'] : [y0 > .8 ? T.stopdon : T.stop, 0, '']; if (ota === 'head_light') return [T.fara, 0, 'fara']; if (ota === 'front_light') return [T.linza, 0, 'tuman']; if (ota === 'grill_cup') return [T.panjara, 0, 'tuman'];
    if (ota === 'light_frame') return [T.plastik, 0, 'fara']; if (/^back_lights_glass|^lights_glass/.test(ota)) return [T.stop, 0, '']; if (ota === 'light_detail') return mat === 'black' ? [T.plastik, 0, 'stop'] : null;
    if (ota === 'Object12') return z0 > 1.2 ? [T.panjara, 0, 'old'] : z1 < -1.5 ? [T.plastik, 0, 'orqa'] : [T.ostki, 0, ''];
    if (ota === 'Plane01') return z0 > .4 && en < .4 && x0 > .1 ? null : yon && z1 - z0 > .7 ? [T.salon, z0 > -.5 ? yon : 0, ''] : en < .3 && y0 > 1.2 ? null : [y0 > .9 && en < .3 || y0 > .2 && z1 < .45 && z1 - z0 < .6 && y1 < 1.2 && !yon ? T.orindiq : T.salon, 0, ''];
    return null;
  },
  byudjet: {
    orta: { 'kuzov@bamper_old': [460, .006], 'kuzov@bonnet': [170, .006], 'kuzov@yon': [620, .006], 'kuzov@(bamper_orqa|etak)': [300, .006], 'kuzov@(bagaj|spoyler|tom)': [280, .006], 'kuzov@eshik': [200, .006], 'kuzov@tutqich': [44, .006], 'kuzov@orqa_tutqich': [44, .006], 'kuzov@orqa_eshik': [180, .006], 'kuzov@(koz|panjara)': [90, .006], 'plastik@oyna': [320, .015], 'plastik@(koz|chotka|fara|stop|orqa)': [240, .02], panjara: [260, .01], xrom: [170, .01], oyna: [110, .03], 'fara linza burilish': [260, .008], 'stop stopdon': [200, .008], 'salon orindiq': [220, .05], ostki: [90, .05] },
    uzoq: { kuzov: [500, .03], plastik: [150, .05], panjara: [40, .04], xrom: [24, .04], oyna: [50, .05], 'fara linza': [40, .03], 'stop stopdon': [40, .02] },
    kuzov: { 'kuzov@bamper_old': [1500, .002], 'kuzov@bonnet': [500, .002], 'kuzov@yon': [2000, .003], 'kuzov@(bamper_orqa|etak)': [1000, .002], 'kuzov@(bagaj|spoyler|tom)': [1000, .002], 'kuzov@orqa_eshik': [500, .002], 'kuzov@orqa_tutqich': [200, .002], 'kuzov@panjara': [160, .003], 'plastik@oyna': [900, .005], 'plastik@(chotka|fara|stop|orqa)': [700, .008], panjara: [2400, .002], xrom: [900, .003], oyna: [300, .01], 'fara linza': [1500, .003], burilish: [120, .003], 'stop stopdon': [900, .003], 'salon orindiq': [2400, .012], ostki: [420, .012] },
    eshik: { 'kuzov@eshik': [480, .002], 'kuzov@tutqich': [160, .002], 'kuzov@koz': [160, .003], 'plastik@oyna': [260, .004], 'plastik@koz': [160, .005], fara: [16, .01], oyna: [60, .01], salon: [220, .012] },
    chark: { chek: .4, batafsil: { 'disk ostki': [1600, .002] }, orta: { 'disk ostki': [380, .006] }, uzoq: { 'disk ostki': [30, .02] } },
  },
});
