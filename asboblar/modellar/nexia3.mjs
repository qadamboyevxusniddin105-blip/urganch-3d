// "Chevrolet Nexia3 Midnight", muallifi doniyorgroup (sketchfab.com/doniyorgroup), CC BY 4.0
// https://sketchfab.com/3d-models/chevrolet-nexia3-midnight-94522839a89a468f9cf422724ab7270c
// Asl fayl qiyshaygan holda saqlangan, avval to'g'rilanadi: python3 -I asboblar/modellar/togrila.py <glTF papkasi>
export default T => ({
  K: 1.037, YER: 0, juft: /^kuzov@(b|tom)/,
  sinf({ mat, q }) {
    const [x0, y0, z0, x1, y1, z1] = q, x = (x0 + x1) / 2, z = (z0 + z1) / 2, en = x1 - x0, uz = z1 - z0, katta = Math.hypot(en, y1 - y0, uz), yon = x0 > .25 ? 1 : x1 < -.25 ? 2 : 0, k = mat.replace('Matte_', '');
    if (k === 'crapywheel_env' || k === 'protector' && en < .3) return x < .5 || z < 0 ? null : [k === 'protector' || uz > .5 ? T.shina : T.disk, 3, ''];
    if (k === 'FFFFFFFF') return katta < .25 && z < 1.8 || uz < .3 && z0 > .7 && z1 < .95 ? null : yon ? uz > 2 ? [T.kuzov, 0, 'yon'] : z0 > -.4 && z1 < .95 ? [T.kuzov, yon, 'eshik'] : z1 < -.2 && z0 > -1.4 && y1 > 1.2 ? [T.kuzov, 0, 'orqa_eshik'] : z0 > 1.7 ? [T.kuzov, 0, 'panjara'] : null : [T.kuzov, 0, y0 > 1.3 ? 'tom' : z0 > 1.8 ? 'panjara' : z0 > 1.4 ? 'bamper_old' : z0 > 1 ? 'bonnet' : z1 < -1.6 ? 'bagaj' : z1 < -1 ? 'bamper_orqa' : 'yon'];
    if (k === '827F7F7F') return z0 > .2 && en > 1 ? [T.peshoyna, 4, ''] : y0 < .7 ? null : [T.oyna, yon && z0 > -.35 ? yon : 0, ''];
    if (k === 'FF272727') {
      if (katta < .12 && !yon) return null; if (yon && z0 > .5 && z1 < .8 && y0 > .9 && en > .2) return [T.plastik, yon, 'koz']; if (yon && uz < .3 && uz > .2 && y1 < .95 && y1 - y0 < .1) return [T.plastik, z0 > -.3 ? yon : 0, 'tutqich'];
      if (yon && y1 > 1.3 && uz > .8 && y0 < 1) return [T.plastik, z0 > -.35 ? yon : 0, 'oyna']; if (yon && y0 > 1.3) return [T.plastik, 0, 'tom']; if (yon && y1 < .7 && uz > .6) return [T.ostki, 0, '']; if (yon && z1 < -1.6) return null;
      if (en > 1 && z0 > .8 && y1 < .7) return [T.panjara, 0, 'old']; if (en > 1 && z0 > 1.5) return [T.panjara, 0, 'old']; if (z0 < -1.9 && z1 < -1.4) return [T.plastik, 0, 'orqa']; if (en > 1 && y0 > 1 && z1 < -1) return [T.plastik, 0, 'oyna'];
      if (z0 > .9 && y0 > .9) return [T.plastik, 0, 'chotka']; return katta > .7 ? [T.salon, 0, ''] : null;
    }
    if (k === 'FFB4A177') return y1 < .8 && z0 > 1.5 || katta < .35 ? null : [y0 > 1.1 && uz < .3 || y0 < .35 && y1 > 1 && y1 < 1.3 && z1 < .5 ? T.orindiq : T.salon, yon && z0 > -.4 && y1 > 1.35 ? yon : 0, ''];
    if (k === 'FFBBAD4C') return [T.belgi, 0, '']; if (k === 'vehiclelights12') return [T.stop, 0, '']; if (k === 'vehiclegeneric2') return [T.ostki, 0, ''];
    const n = /^FFFFFF01(?:_(\d+))?$/.exec(k); if (!n) return null; const i = +(n[1] ?? -1);
    if (i >= 5 && i <= 8) return [T.panjara, 0, 'old']; if (i === 9 || i === 10) return [T.fara, yon, 'koz']; if (i === 12 || i === 15) return [T.fara, 0, 'fara']; if (i === 18 || i === 26) return [T.linza, 0, '']; if (i === 19 || i === 27) return [T.linza, 0, ''];
    if (i === 13 || i === 16) return [T.stopdon, 0, '']; if (i === 14 || i === 17) return [T.burilish, 0, '']; if ([21, 23, 29, 31].includes(i)) return [T.stop, 0, '']; if ([22, 24, 30, 32].includes(i)) return [T.xrom, 0, 'stop']; if ([20, 28].includes(i)) return [T.stopoq, 0, ''];
    return null;
  },
  byudjet: {
    orta: { 'kuzov@bamper_old': [300, .006], 'kuzov@bonnet': [110, .006], 'kuzov@yon': [640, .006], 'kuzov@bamper_orqa': [260, .006], 'kuzov@(bagaj|tom|panjara)': [260, .006], 'kuzov@eshik': [200, .006], 'kuzov@orqa_eshik': [220, .006], 'plastik@(oyna|koz)': [300, .02], 'plastik@(tutqich|chotka|tom|orqa)': [280, .02], panjara: [220, .01], xrom: [60, .01], belgi: [40, .003], oyna: [110, .03], 'fara linza burilish': [260, .01], 'stop stopdon stopoq': [220, .006], 'salon orindiq': [220, .05], ostki: [90, .05] },
    uzoq: { kuzov: [480, .03], plastik: [150, .05], panjara: [40, .04], oyna: [50, .05], 'fara linza': [36, .03], 'stop stopdon': [50, .02] },
    kuzov: { 'kuzov@bamper_old': [900, .001], 'kuzov@bonnet': [400, .001], 'kuzov@yon': [2100, .001], 'kuzov@bamper_orqa': [900, .001], 'kuzov@(bagaj|tom|panjara)': [900, .001], 'kuzov@orqa_eshik': [600, .001], 'plastik@oyna': [600, .004], 'plastik@(tutqich|chotka|tom|orqa)': [900, .004], panjara: [1100, .002], xrom: [240, .002], belgi: [130, .001], oyna: [260, .01], 'fara linza burilish': [900, .002], 'stop stopdon stopoq': [600, .002], 'salon orindiq': [2200, .012], ostki: [300, .012] },
    eshik: { 'kuzov@eshik': [400, .001], 'plastik@oyna': [240, .003], 'plastik@koz': [150, .004], 'plastik@tutqich': [210, .003], fara: [24, .01], oyna: [60, .01], salon: [180, .012] },
    chark: { batafsil: { disk: [900, .002] }, orta: { disk: [320, .006] } },
  },
});
