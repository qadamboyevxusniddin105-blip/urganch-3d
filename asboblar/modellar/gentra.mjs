// "Gentra", muallifi uzb_rx7 (sketchfab.com/uzbek_supra), CC BY 4.0
// https://sketchfab.com/3d-models/gentra-99f158337e2741ac9af2848675f9128a
// Old +Z emas, -Z ga qaragan. Eshiklari alohida; dvigatel, amortizator va yuk xonasidagi antennalar tashlanadi
export default T => ({
  K: .9516, YER: .6931, Z: -.14, burch: 180, tekis: true, juft: /^kuzov@(b|yon)/,
  qoshimcha: [[T.panjara, 0, 'old', [-.40, .50, 1.96, .40, .70, 2.02], 0], ...[.632, .668].map(y => [T.xrom, 0, 'old', [-.34, y, 2.045, .34, y + .008, 2.05], 0])],      // panjara orqasi ochiq edi: yopiladi va ikki xrom chiziq qo'yiladi
  sinf({ ota, mat, q }) {
    const [x0, y0, z0, x1, y1, z1] = q, x = (x0 + x1) / 2, z = (z0 + z1) / 2, en = x1 - x0, yon = x0 > .5 ? 1 : x1 < -.5 ? 2 : 0;
    if (/^unnamed(\.00\d)?$/.test(ota)) return x < 0 || z < 0 ? null : /[1357]$/.test(mat) ? [T.disk, 3, ''] : [T.shina, 3, ''];
    if (/^door_/.test(ota)) {
      const e = /^door_l?r?f/.test(ota) ? /^door_lf/.test(ota) ? 1 : 2 : 0, p = e ? 'eshik' : 'orqa_eshik';
      if (mat === 'primary') return z0 > .4 && y1 > 1 ? [T.kuzov, e, 'koz'] : z1 - z0 < .3 && y0 > .7 ? [T.kuzov, e, 'tutqich'] : [T.kuzov, e, p];
      if (mat === 'glass.004' || mat === 'chassis.0') return [T.oyna, e, '']; if (/povorot/.test(mat)) return [T.burilish, e, '']; if (mat === 'door_lf_ok.6') return [T.fara, e, 'koz']; if (mat === 'door_lf_ok.7') return z1 - z0 > .05 ? [T.plastik, e, 'koz'] : null;
      if (mat === 'chassis.4') return z1 - z0 > .7 ? [T.xrom, e, 'yon'] : null; if (mat === 'chassis.5') return y1 > 1.2 ? [T.plastik, e, 'oyna'] : z1 - z0 > .6 && y1 - y0 < .05 ? [T.plastik, e, 'oyna'] : z1 - z0 > .4 ? [T.salon, e, ''] : null;
      return z1 - z0 > .4 ? [T.salon, e, ''] : null;
    }
    if (mat === 'primary') return [T.kuzov, 0, ota === 'boot' ? 'bagaj' : ota === 'kapot' ? 'bonnet' : ota === 'bumper_r' ? z1 < 0 ? 'bamper_orqa' : 'bamper_old' : y1 - y0 > 1 ? 'yon' : z0 > 1 ? 'bonnet_ich' : 'bamper_ich'];
    if (/amartizator|^Fara$|^st(\.00\d)?$|chassis\.002/.test(ota)) return null; if (ota === 'Faralar_on') return [T.linza, 0, '']; if (ota === 'isiq') return [T.fara, 0, 'tuman']; if (/^povorot/.test(ota)) return [T.burilish, 0, '']; if (ota === 'arxa stop') return [T.stop, 0, ''];
    if (ota === 'rear_light') return mat === 'right_rear_light' ? [T.stop, 0, ''] : null; if (ota === 'povo') return mat === 'povo.2' ? [T.stopoq, 0, ''] : [T.burilish, 0, ''];
    if (ota === 'boot') return mat === 'chassis.4' && en > .5 ? [T.xrom, 0, 'orqa'] : null;
    if (ota === 'bumper_f') return [T.panjara, 0, 'old']; if (ota === 'bumper_r') return mat === 'bumper_r.4' ? [T.plastik, 0, 'orqa'] : null;
    if (ota === 'chassis.001') return [T.oyna, 0, '']; if (ota === 'chassis.003') return [T.peshoyna, 4, ''];
    if (ota === 'salon') return mat === 'chassis.7' ? [en > .5 && en < 1.45 && z1 < .6 || y0 > 1 ? T.orindiq : T.salon, 0, ''] : mat === 'chassis.5' && en > .25 && !(z1 - z0 < .02) ? [T.salon, 0, ''] : null;
    if (z0 > .4 && z1 < .62 && x0 > .1 && y0 > .6) return null;      // rul
    if (mat === 'chassis.4') return z0 > 1.6 ? yon || Math.abs(x) > .3 ? [T.fara, 0, 'fara'] : [T.xrom, 0, 'old'] : z1 < -1.7 ? [T.stopdon, 0, ''] : null;
    if (mat === 'chassis.5') return en > 1 || yon ? [T.plastik, 0, 'oyna'] : null; if (mat === 'chassis.6') return y0 > .9 && z0 > .9 ? [T.plastik, 0, 'chotka'] : y0 > 1.1 ? [T.salon, 0, ''] : null;
    if (mat === 'chassis.7' || mat === 'chassis.11') return [T.salon, 0, '']; if (mat === 'chassis.8') return y0 < .5 ? [T.ostki, 0, ''] : null; if (mat === 'chassis.10') return [T.ostki, 0, ''];
    return null;
  },
  byudjet: {
    orta: { 'kuzov@bamper_old': [460, .006], 'kuzov@(bonnet|bonnet_ich)$': [200, .006], 'kuzov@yon': [420, .006], 'kuzov@bamper_(orqa|ich)': [240, .006], 'kuzov@bagaj': [140, .006], 'kuzov@eshik': [170, .006], 'kuzov@orqa_eshik': [170, .006], 'kuzov@(koz|tutqich)': [260, .006], plastik: [340, .02], panjara: [80, .02], xrom: [90, .02], oyna: [90, .03], 'fara linza burilish': [160, .015], 'stop stopdon stopoq': [260, .012], 'salon orindiq': [160, .05], ostki: [80, .05] },
    uzoq: { kuzov: [500, .03], plastik: [90, .06], panjara: [30, .05], xrom: [20, .05], oyna: [50, .05], 'fara linza': [30, .03], 'stop stopdon': [40, .03] },
    kuzov: { 'kuzov@bamper_old': [1300, .003], 'kuzov@(bonnet|bonnet_ich)$': [1000, .003], 'kuzov@yon': [1300, .004], 'kuzov@bamper_(orqa|ich)': [760, .003], 'kuzov@bagaj': [360, .003], 'kuzov@(orqa_eshik|tutqich)': [700, .003], 'plastik@(oyna|chotka)': [800, .008], 'plastik@orqa': [360, .006], panjara: [300, .006], xrom: [160, .006], oyna: [260, .01], 'fara linza': [420, .006], burilish: [200, .003], 'stop stopdon stopoq': [1200, .004], 'salon orindiq': [2000, .01], ostki: [420, .01] },
    eshik: { 'kuzov@eshik': [360, .002], 'kuzov@koz': [240, .002], 'kuzov@tutqich': [160, .002], 'plastik@oyna': [100, .008], 'plastik@koz': [120, .008], 'xrom fara burilish': [80, .01], oyna: [50, .01], salon: [220, .01] },
    chark: { batafsil: { disk: [1500, .002] }, orta: { disk: [360, .006] } },
  },
});
