// "2025 BMW M4 Competition", muallifi Ddiaz Design (sketchfab.com/ddiaz-design), CC BY-NC-SA 4.0: faqat notijorat
// https://sketchfab.com/3d-models/2025-bmw-m4-competition-f8141ecd755547989c9209784b71ad43
export default T => ({
  K: 100, YER: 0, juft: /^kuzov@(bamper_old|bonnet)$/,
  sinf({ ota, qisqa, mat, q }) {
    const [x0, y0, z0, x1, y1, z1] = q, x = (x0 + x1) / 2, z = (z0 + z1) / 2, en = x1 - x0, uz = z1 - z0, katta = Math.hypot(en, y1 - y0, uz), yon = x0 > .3 ? 1 : x1 < -.3 ? 2 : 0;
    if (/BrakeDisc|TireBlur|Garage/.test(mat)) return x < 0 || z < 0 ? null : [/Tire/.test(mat) ? T.shina : /Brake/.test(mat) ? T.ostki : T.disk, 3, ''];
    if (/Capiler|caliper|phong/.test(mat)) return null; const m = mat.replace(/^m4car_|1$/g, ''), e = /right_door|window_Mesh/.test(`${ota}/${qisqa}`) ? 2 : /left_door/.test(`${ota}/${qisqa}`) ? 1 : 0;
    if (e) return m === 'body' ? [T.kuzov, e, y0 > .7 ? 'tutqich' : 'eshik'] : m === 'glass' ? [T.oyna, e, ''] : m === 'interior' ? katta > .3 ? [T.salon, e, ''] : null : katta < .2 ? null : [T.plastik, e, x0 > .85 || x1 < -.85 || Math.max(x1, -x0) > 1 ? 'koz' : 'oyna'];
    if (m === 'body') return z0 > .7 ? [T.kuzov, 0, 'qanot'] : en > 1 ? [T.kuzov, 0, y1 < .9 ? 'bagaj_ich' : 'bagaj'] : y1 < .5 ? [T.kuzov, 0, 'ostona'] : [T.kuzov, 0, 'yon'];
    if (m === 'hood') return [T.kuzov, 0, 'bonnet']; if (m === 'spoiler') return [T.plastik, 0, 'spoyler']; if (m === 'grill') return [T.panjara, 0, 'orqa'];
    if (m === 'bodykit') return katta < .2 ? null : [T.kuzov, 0, z > 0 ? 'bamper_old' : 'bamper_orqa'];
    if (m === 'bodykit_plast') return katta < .1 ? null : z0 < -2.2 && en < .12 ? [T.xrom, 0, 'quvur'] : z0 > 2 ? [T.panjara, 0, 'old'] : [T.plastik, 0, uz > 2 && en > 1.5 ? 'chiziq' : 'etak'];
    if (m === 'glass') return z0 > .2 && z1 < 1.1 ? [T.peshoyna, 4, ''] : y0 > 1.2 && uz > 1 ? [T.plastik, 0, 'tom'] : z0 > 1.7 ? null : z1 < -1.8 ? [T.stop, 0, ''] : [T.oyna, 0, ''];
    if (m === 'emissive') return z < 0 ? [T.stop, 0, ''] : [T.fara, 0, ''];
    if (m === 'interior') return katta < .25 || x0 > .15 && x1 < .6 && z0 > .2 && z1 < .73 && y0 > .6 ? null : [y1 - y0 > .6 && (uz < .9 && en < .6 || z1 < -.4 && uz < 1) ? T.orindiq : T.salon, 0, ''];
    if (m === 'plast') return katta < .12 ? null : uz > 1.2 && y0 < .4 ? [T.salon, 0, ''] : z1 < -1.75 ? [Math.abs(x) < .1 ? T.plastik : T.stopdon, 0, 'mayda'] : z0 > 1.8 ? [T.plastik, 0, 'fara'] : y0 > 1.2 ? [T.plastik, 0, 'tom'] : en > .2 && z0 > .8 ? [T.plastik, 0, 'chotka'] : [T.plastik, 0, z0 > .9 ? 'mayda' : 'oyna'];
    return null;
  },
  byudjet: {
    orta: { 'kuzov@bamper_old': [460, .006], 'kuzov@bonnet': [240, .006], 'kuzov@yon': [620, .006], 'kuzov@qanot': [260, .006], 'kuzov@bamper_orqa': [320, .006], 'kuzov@bagaj': [180, .006], 'kuzov@(eshik|tutqich)': [260, .006], 'kuzov@ostona': [60, .01], 'plastik@(etak|chiziq|spoyler)': [320, .015], 'plastik@(tom|chotka)': [160, .02], 'plastik@(oyna|koz|mayda|fara)': [360, .02], panjara: [420, .012], xrom: [80, .02], 'disk ostki': [60, .03], oyna: [120, .03], 'fara linza': [160, .01], 'stop stopdon': [220, .01], 'salon orindiq': [260, .05] },
    uzoq: { kuzov: [520, .03], plastik: [240, .05], panjara: [70, .05], xrom: [16, .04], oyna: [60, .05], 'fara linza': [30, .02], 'stop stopdon': [40, .02] },
    kuzov: { 'kuzov@bamper_old': [1500, .002], 'kuzov@bonnet': [700, .002], 'kuzov@yon': [2200, .003], 'kuzov@qanot': [900, .002], 'kuzov@bamper_orqa': [1000, .002], 'kuzov@bagaj': [600, .002], 'kuzov@ostona': [240, .003], 'plastik@(etak|chiziq|spoyler)': [1700, .005], 'plastik@(tom|chotka)': [600, .008], 'plastik@(oyna|mayda|fara)': [1200, .006], panjara: [2200, .003], xrom: [420, .004], oyna: [260, .01], 'fara linza': [420, .005], 'stop stopdon': [1100, .004], 'salon orindiq': [2600, .012] },
    eshik: { 'kuzov@eshik': [620, .002], 'kuzov@tutqich': [140, .002], 'plastik@oyna': [160, .006], 'plastik@koz': [340, .004], oyna: [50, .01], salon: [300, .012] },
    chark: { batafsil: { 'disk ostki': [1900, .002] }, orta: { 'disk ostki': [420, .006] }, uzoq: { 'disk ostki': [30, .02] } },
  },
});
