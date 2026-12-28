// "nexia 2", muallifi uzb_rx7 (sketchfab.com/uzbek_supra), CC BY 4.0
// https://sketchfab.com/3d-models/nexia-2-7356a1413a384f7f8290ddfbdee11a7f
// Qismlari nomlangan. Kuzov panellari bir-biriga juda yaqin turgani uchun yopish kichik; yon oynasi yaxlit — old eshik chizig'i bo'yicha kesiladi
export default T => ({
  K: 1.1048, YER: .5584, Z: -.767, yopish: .02, qirrali: /^body\//, tekis: true, teng: true, juft: /^kuzov@/,
  eshik: [[.72, .95], [.74, .75], [.735, .5], [.69, .28], [-.28, .28], [-.245, .60], [-.265, .88], [-.345, 1.39], [.10, 1.39], [.35, 1.25]],
  sinf({ ota, qisqa, mat, q }) {
    const [x0, y0, z0, x1, y1, z1] = q, x = (x0 + x1) / 2, z = (z0 + z1) / 2, yon = x0 > .5 ? 1 : x1 < -.5 ? 2 : 0, old = yon && z0 > -.36 && z1 < .80 ? yon : 0;
    if (/^wheel_/.test(ota)) return !/^wheel_front_left/.test(ota) ? null : /rim$/.test(ota) ? [T.disk, 3, ''] : /tire$/.test(ota) ? [T.shina, 3, ''] : /left_brakedisk/.test(ota) ? [T.xrom, 3, ''] : null;
    if (/control_wheel|_text|logo_rear|lock_part|lock$|spray|headlining|lamp_part|(?<!^body)_parts$|_support|cover_part|down_lamp|glass_red|side_reflector|compactor_side/i.test(ota)) return null;
    if (ota === 'window_front') return z0 > .185 ? [T.peshoyna, 4, ''] : null;
    if (ota === 'window_side') return [T.oyna, 0, 'yon', true]; if (ota === 'window_rear') return [T.oyna, 0, 'orqa'];
    if (/^window_/.test(ota)) return [T.plastik, old, old ? 'oyna' : /edge/.test(ota) ? 'oyna' : 'rezina'];
    if (ota === 'body') return y1 < .38 && x1 - x0 < .9 ? [T.panjara, 0, 'old'] : [T.kuzov, old && x1 - x0 < .4 && y1 > 1.2 ? yon : 0, z1 < -1.5 ? 'bagaj' : y1 > 1.2 ? old ? 'eshik' : 'orqa_eshik' : yon ? 'qanot' : y1 < .7 ? 'bamper_old' : 'bonnet'];
    if (ota === 'body_parts') return [T.kuzov, 0, z1 < -1.4 && y0 < .4 ? 'bamper_orqa' : 'tom'];
    if (ota === 'body_parts_underbody') return [T.ostki, 0, ''];
    if (ota === 'detail_grid_front_body') return [T.kuzov, 0, 'ramka']; if (ota === 'detail_door_handle_rear') return [T.kuzov, 0, 'ramka'];
    if (ota === 'logo_front' || ota === 'detail_grid_front_part') return [T.xrom, 0, 'belgi']; if (/^detail_grid/.test(ota)) return [T.panjara, 0, 'old'];
    if (/^interior/.test(ota)) return [/carchair$/.test(ota) ? T.orindiq : T.salon, 0, ''];
    if (/^light_front/.test(ota)) return mat === 'clearglass' ? null : mat === 'orangeglass' ? [T.burilish, 0, 'old'] : mat === 'black' ? [/down/.test(ota) ? T.plastik : T.fara, 0, 'fara'] : [/down/.test(ota) || Math.abs(x) > .45 && Math.abs(x) < .66 ? T.linza : T.fara, 0, 'fara'];
    if (/^light_side/.test(ota)) return mat === 'orangeglass' && /cover/.test(ota) ? [T.burilish, 0, 'yon'] : mat === 'black' ? [T.plastik, 0, 'mayda'] : null;
    if (/^light_(rear|stop)/.test(ota)) return mat === 'redglass' ? [T.stop, 0, ''] : mat === 'orangeglass' ? [T.burilish, 0, 'orqa'] : mat === 'black' ? [T.plastik, 0, 'chiroq'] : /cover_white/.test(ota) ? [T.stopoq, 0, ''] : [T.stopdon, 0, ''];
    if (/^side_backward/.test(ota)) return [mat === 'mirror' ? T.fara : T.plastik, yon, 'koz'];
    if (/^wiper/.test(ota)) return z1 - z0 < .12 && y1 - y0 < .05 || x1 - x0 > .4 ? [T.plastik, 0, 'chotka'] : null;
    return [T.plastik, /handle_side/.test(ota) ? old : 0, /handle_side/.test(ota) ? 'tutqich' : /mudguard/.test(ota) ? 'loy' : 'mayda'];
  },
  byudjet: {
    orta: { 'kuzov@bamper_old': [460, .006], 'kuzov@(bonnet|ramka)': [230, .006], 'kuzov@tom': [620, .02], 'kuzov@qanot': [200, .006], 'kuzov@bamper_orqa': [220, .006], 'kuzov@bagaj': [160, .006], 'kuzov@eshik': [190, .006], 'kuzov@orqa_eshik': [190, .006], plastik: [560, .03], panjara: [300, .015], xrom: [70, .02], oyna: [90, .03], 'fara linza burilish': [260, .015], 'stop stopdon stopoq': [140, .015], 'salon orindiq': [140, .05], ostki: [60, .05] },
    uzoq: { kuzov: [440, .03], plastik: [120, .06], panjara: [40, .05], oyna: [50, .05], 'fara linza': [30, .03], 'stop': [30, .05] },
    kuzov: { 'kuzov@bamper_old': [1100, .003], 'kuzov@(bonnet|ramka)': [900, .003], 'kuzov@tom': [1500, .02], 'kuzov@qanot': [440, .003], 'kuzov@bamper_orqa': [560, .003], 'kuzov@bagaj': [640, .003], 'kuzov@orqa_eshik': [800, .003], 'plastik@oyna': [900, .01], 'plastik@rezina': [160, .02], 'plastik@chotka': [160, .02], 'plastik@(tutqich|mayda|loy)': [360, .008], 'plastik@(fara|chiroq)': [360, .01], panjara: [800, .006], xrom: [200, .004], oyna: [200, .01], 'fara linza': [1100, .006], burilish: [60, .003], 'stop stopdon stopoq': [420, .006], 'salon orindiq': [1500, .01], ostki: [260, .01] },
    eshik: { kuzov: [800, .002], 'plastik@oyna': [220, .008], 'plastik@koz': [200, .004], 'plastik@tutqich': [90, .004], fara: [12, .01], oyna: [40, .01] },
    chark: { batafsil: { disk: [900, .002], xrom: [60, .02] } },
  },
});
