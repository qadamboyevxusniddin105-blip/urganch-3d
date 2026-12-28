// "chevrolet onix", muallifi uzb_rx7 (sketchfab.com/uzbek_supra), CC BY 4.0
// https://sketchfab.com/3d-models/chevrolet-onix-bfd798c2695847b28ab681d42abc7056
// Oldi -Z ga qaragan. Yon oynalarning romi bitta bo'lak: old eshikka tegishlisi POL chizig'i bo'yicha kesib olinadi. Old yo'lovchi o'rindig'i modelda yo'q, qo'shiladi
export default T => ({
  K: .946, YER: .9705, yon: -1, eshik_tashdan: true, astar: [.05, .30, .93], juft: /^kuzov@(b|yon)/,
  eshik: [[1.06, .90], [-.135, .90], [-.144, 1.014], [-.211, 1.45], [-.211, 1.60], [1.06, 1.60]],
  qoshimcha: [[T.orindiq, 0, '', [-.60, .30, -.06, -.14, .47, .42], 0], [T.orindiq, 0, '', [-.59, .44, -.30, -.15, .98, -.16], .06], [T.orindiq, 0, '', [-.50, .98, -.32, -.24, 1.16, -.22], .02]],
  sinf({ ota, mat, q }) {
    const [x0, y0, z0, x1, y1, z1] = q, x = (x0 + x1) / 2, z = (z0 + z1) / 2, en = x1 - x0, uz = z1 - z0, katta = Math.hypot(en, y1 - y0, uz), yon = x0 > .3 ? 1 : x1 < -.3 ? 2 : 0;
    if (/^wheel/.test(ota)) return x < 0 || z < 0 ? null : [[T.disk, T.plastik, T.shina, T.ostki][+/(\d+)$/.exec(mat)[1] % 4], 3, ''];
    if (/^(frontbump|instance_[089]$|group_(2|16|16\.001|8\.002|8\.003)$|onix_90_(4|8|14|18|19|24|30|31|31\.001|1\.006|1\.007|23\.002|23\.003)$)/.test(ota)) return null;
    if (mat === 'primary') return [T.kuzov, /^group_17/.test(ota) ? yon : ota.startsWith('group_11') ? yon : 0, { onix_90_2: 'yon', group_3: 'bonnet', group_4: 'bamper_orqa', 'group_4.001': 'bagaj', 'onix_90_2.001': 'bamper_old' }[ota] ?? (/^group_19/.test(ota) ? 'qanot' : /^group_18/.test(ota) ? 'orqa_eshik' : /^group_17/.test(ota) ? 'eshik' : /^group_11/.test(ota) ? 'koz' : 'orqa_tutqich')];
    if (/^instance_[23]$/.test(ota)) return null;      // eshik qoplamasi tashqi yuzadan chiqib turadi, o'rniga astar
    if (/^instance_[14]$/.test(ota)) return z1 > .95 && z0 > .5 ? [T.plastik, yon, 'koz'] : [T.plastik, 0, 'oyna', true];
    if (ota === 'group_0') return z0 > .2 ? [T.peshoyna, 4, ''] : [T.oyna, 0, '']; if (/^onix_90_22/.test(ota)) return mat === 'glass' ? null : [T.oyna, 0, '', true];
    if (ota === 'onix_90_5') return katta < .7 ? null : [z1 < -.3 && y1 - y0 > .25 ? T.orindiq : T.salon, 0, '']; if (/^group_1[2-5]$/.test(ota)) return [T.orindiq, 0, ''];
    if (ota === 'onix_90_3') return en > 1 && katta > 1 ? [T.salon, 0, ''] : null; if (ota === 'onix_90_12' || ota === 'onix_90_15') return [T.salon, 0, ''];
    if (ota === 'onix_90_20') return y0 > 1.3 ? null : z0 > 1.9 ? [T.panjara, 0, 'old'] : z1 < -1.8 ? [T.plastik, 0, 'orqa'] : [T.plastik, 0, 'chotka'];
    if (ota === 'onix_90_25') return z0 > 1.9 ? [T.panjara, 0, 'old'] : y0 < .3 ? [T.ostki, 0, ''] : [T.plastik, 0, 'oyna']; if (ota === 'onix_90_2') return [T.plastik, 0, 'chotka'];
    if (ota === 'group_1') return mat !== 'group_1.1' ? null : z > 0 ? [T.xrom, 0, 'old'] : [T.xrom, 0, 'belgi']; if (ota === 'onix_90_26') return [T.belgi, 0, '']; if (/^group_[56]$/.test(ota)) return ota === 'group_6' ? [T.stop, 0, ''] : null;
    if (/^onix_90_18\.00[12]$/.test(ota)) return mat === 'group_5.0' ? [T.stop, 0, ''] : katta < .1 ? null : [T.stopdon, 0, 'uy']; if (/^onix_90_19\.00[12]$/.test(ota)) return [T.stop, 0, ''];
    if (/^group_8(\.001)?$/.test(ota)) return [T.panjara, 0, 'tuman']; if (/^group_7/.test(ota)) return [T.plastik, 0, 'fara']; if (/^onix_90_1(\.00[145])?$/.test(ota)) return [T.linza, 0, '']; if (/^onix_90_21/.test(ota)) return [T.linza, 0, '']; if (/^onix_90_23/.test(ota)) return [T.fara, 0, ''];
    if (/^onix_90_1\.00[23]$/.test(ota)) return mat === 'onix_90_1.3' ? [T.burilish, 0, ''] : null;
    return null;
  },
  byudjet: {
    orta: { 'kuzov@bamper_old': [420, .006], 'kuzov@bonnet': [150, .006], 'kuzov@yon': [620, .006], 'kuzov@qanot': [200, .006], 'kuzov@bamper_orqa': [320, .006], 'kuzov@bagaj': [170, .006], 'kuzov@eshik': [190, .006], 'kuzov@orqa': [220, .006], 'kuzov@koz': [70, .006], 'plastik@oyna': [260, .02], 'plastik@(koz|chotka|fara|orqa)': [360, .02], panjara: [420, .012], xrom: [260, .008], belgi: [40, .003], oyna: [100, .03], 'fara linza burilish': [280, .008], 'stop stopdon': [260, .006], 'salon orindiq': [220, .05], ostki: [80, .05] },
    uzoq: { kuzov: [500, .03], plastik: [170, .05], panjara: [50, .05], xrom: [40, .03], oyna: [50, .05], 'fara linza': [36, .02], 'stop stopdon': [40, .02] },
    kuzov: { 'kuzov@bamper_old': [1300, .002], 'kuzov@bonnet': [460, .002], 'kuzov@yon': [2200, .003], 'kuzov@qanot': [700, .002], 'kuzov@bamper_orqa': [1100, .002], 'kuzov@bagaj': [520, .002], 'kuzov@orqa': [760, .002], 'plastik@oyna': [900, .005], 'plastik@(chotka|fara|orqa)': [1300, .006], panjara: [2200, .003], xrom: [900, .002], belgi: [160, .002], oyna: [260, .01], 'fara linza burilish': [1300, .003], 'stop stopdon': [1500, .002], 'salon orindiq': [2200, .012], ostki: [300, .012] },
    eshik: { 'kuzov@eshik': [560, .002], 'kuzov@koz': [160, .003], 'plastik@oyna': [280, .005], 'plastik@koz': [260, .004], oyna: [60, .01], salon: [240, .012] },
    chark: { chek: .4, batafsil: { 'disk plastik ostki': [1500, .002] }, orta: { 'disk plastik ostki': [400, .006] }, uzoq: { 'disk plastik ostki': [30, .02] } },
  },
});
