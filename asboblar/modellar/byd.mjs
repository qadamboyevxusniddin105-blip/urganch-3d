// "2024 BYD Seal U", muallifi Ddiaz Design (sketchfab.com/ddiaz-design), CC BY-NC-SA 4.0 — Song Plus'ning eksport nusxasi
// https://sketchfab.com/3d-models/2024-byd-seal-u-dda5d96fa79e42c290a279168126f247
// Litsenziyasi: faqat notijorat foydalanish, undan qilingan byd.bin ham CC BY-NC-SA 4.0. Kuzovi yaxlit: old eshik chizig'i bo'yicha kesib olinadi
export default T => ({
  K: 1.0166, YER: .0349, tekis: true, juft: /^kuzov@(yon|tom)/, astar: [.05, .47, 1.17],
  eshik: [[.915, 1.17], [.89, .75], [.865, .47], [.80, .385], [-.155, .385], [-.157, .80], [-.17, 1.0], [-.195, 1.2], [-.265, 1.63], [0, 1.618], [.15, 1.592], [.35, 1.53], [.55, 1.432]],
  chok: [[[.915, 1.17], [.89, .75], [.868, .47]], [[-.157, .46], [-.157, .80], [-.17, 1.0], [-.194, 1.19]], [[-1.02, 1.21], [-1.07, 1.05], [-1.02, .92], [-.93, .72], [-.90, .60]]],
  sinf({ ota, mat, q }) {
    const [x0, y0, z0, x1, y1, z1] = q, x = (x0 + x1) / 2, z = (z0 + z1) / 2, en = x1 - x0, yon = x0 > .45 ? 1 : x1 < -.45 ? 2 : 0, old = yon && z0 > -.28 && z1 < 1 ? yon : 0;
    if (/^(tyre|rim|crome|blk_bolt|disk|badge\.001)$/.test(ota)) return x < 0 || z < 0 || z1 - z0 < .05 ? null : [ota === 'tyre' ? T.shina : ota === 'crome' ? T.disk : ota === 'disk' ? T.xrom : T.plastik, 3, ''];
    if (/^(caliper|back_reflactore_tex|badge|Badge|camera_lens|corner|defooger|design_tex_alpha|DHL_chrome_mlt|front_camera_tex|in_red_tex|[LR]_cavity|Mr_textue_plain|outer_gls_addtive|outer_gls\.002|plane_tex_alpha|radges|tex(\.00\d)?|texture_plane|inner_gls|white_gls)$/.test(ota)) return null;
    if (ota === 'bodypaint_A') return y1 - y0 < .1 ? null : [T.kuzov, 0, y0 > 1 ? 'tom' : 'yon', true]; if (ota === 'antena') return [T.kuzov, 0, 'mayda']; if (ota === 'DHL_paint') return z1 - z0 < .1 ? null : [T.kuzov, old, 'tutqich']; if (ota === 'MR_paint') return [T.kuzov, yon, 'koz'];
    if (ota === 'f_glss') return en > 1 ? [T.peshoyna, 4, ''] : [T.oyna, old, '']; if (ota === 'b_glss' || ota === 'roof_gls_blk') return [T.oyna, 0, ''];
    if (ota === 'badges') return z0 > 2 ? [T.xrom, 0, 'belgi'] : null; if (/^blk_mat\.001|blk_shiny$/.test(ota)) return [T.plastik, yon, 'koz']; if (ota === 'glass' || ota === 'led_glass') return [ota === 'glass' ? T.fara : T.burilish, yon, 'koz'];
    if (ota === 'blk_mat') return [T.plastik, 0, 'etak', true]; if (ota === 'blk_gloss') return old ? [T.plastik, old, 'oyna'] : [T.panjara, 0, z0 > 1.8 ? 'old' : 'orqa']; if (ota === 'crome.001') return z1 - z0 > .1 ? [T.xrom, 0, 'yon', true] : null; if (ota === 'windo_rubber') return [T.plastik, 0, 'oyna', !!yon]; if (ota === 'cavity') return [T.plastik, 0, 'oyna'];
    if (ota === 'bumper') return [T.disk, 0, z > 0 ? 'old' : 'orqa']; if (/foglight|roof_rail/.test(ota)) return [T.xrom, 0, 'mayda']; if (ota === 'front_grill' || ota === 'raditor') return en > .5 ? [T.panjara, 0, 'old'] : null;
    if (ota === 'LED_gls' || ota === 'led_gls_texture' || ota === 'reflectors') return [T.linza, 0, '']; if (ota === 'chrome_part') return [T.fara, 0, '']; if (ota === 'metal_blk.001') return [T.plastik, 0, 'fara'];
    if (ota === 'outer_gls' || ota === 'chrome_mlt' || ota === 'outer_gls.001') return [T.stop, 0, '']; if (ota === 'metal_blk' || ota === 'red_gls1') return [T.stopdon, 0, ''];
    if (ota === 'interior') return mat === 'mirrors' || x0 > .1 && z0 > .3 && z1 < .6 && en < .5 ? null : [y1 - y0 > .4 && en < .75 || z1 < -.4 ? T.orindiq : T.salon, 0, ''];
    if (ota === 'uc') return y0 < .3 || en > 1.7 && y0 < .8 ? [T.ostki, 0, ''] : [T.panjara, 0, z > 0 ? 'old' : 'orqa']; if (ota === 'wiper') return z1 - z0 > .02 && en > .2 ? [T.plastik, 0, 'chotka'] : null;
    return [T.plastik, 0, 'mayda'];
  },
  byudjet: {
    orta: { 'kuzov@yon': [1100, .006], 'kuzov@tom': [240, .006], 'kuzov@eshik': [180, .006], 'kuzov@(koz|tutqich)': [160, .006], 'plastik@etak': [360, .01], 'plastik@(oyna|koz)': [380, .02], 'plastik@(fara|mayda|chotka)': [160, .03], panjara: [260, .02], 'xrom disk': [300, .02], oyna: [110, .03], 'fara linza burilish': [120, .012], 'stop stopdon': [260, .015], 'salon orindiq': [180, .05], ostki: [60, .05] },
    uzoq: { kuzov: [460, .03], plastik: [200, .05], panjara: [40, .05], 'xrom disk': [60, .05], oyna: [60, .05], linza: [30, .02], stop: [40, .05] },
    kuzov: { 'kuzov@yon': [3000, .003], 'kuzov@tom': [700, .003], 'kuzov@(tutqich|mayda)': [140, .003], 'plastik@etak': [900, .004], 'plastik@oyna': [560, .008], 'plastik@fara': [700, .008], 'plastik@(mayda|chotka)': [260, .012], panjara: [1100, .006], 'xrom@belgi': [220, .004], 'xrom@(yon|mayda)': [560, .006], disk: [700, .006], oyna: [260, .01], 'fara linza': [420, .005], 'stop stopdon': [900, .006], 'salon orindiq': [1800, .012], ostki: [300, .015] },
    eshik: { 'kuzov@eshik': [420, .002], 'kuzov@(koz|tutqich)': [260, .003], 'plastik@(oyna|etak)': [160, .006], 'plastik@koz': [260, .005], xrom: [60, .006], 'fara burilish': [50, .006], oyna: [40, .01], salon: [120, .02] },
    chark: { batafsil: { 'disk plastik': [1500, .002], xrom: [40, .02] }, orta: { 'disk plastik': [380, .006] }, uzoq: { 'disk plastik': [24, .02] } },
  },
});
