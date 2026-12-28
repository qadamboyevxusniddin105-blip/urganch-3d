// "chevrolet Cobalt ltz", muallifi uzb_rx7, CC BY 4.0
// https://sketchfab.com/3d-models/chevrolet-cobalt-ltz-6bbacfcb4c224acda978f5ee74554b58
export default T => {
  /* Har bo'lak: [nomi (bo'lak/material), turi] — birinchi mosi olinadi; null — tashlanadi */
  const TUR = [
    [/Gravel|Collision/, null], [/^roda(\.0(01|02|03|05|06|07|08|09|10|11|12|13|14|15|04))?\//, null], [/^bump_front_ok\.005|^bump_rear_ok\.001/, null],      // to'qnashuv qobig'i, ortiqcha g'ildiraklar, chet el raqami
    [/^steering_ok|^pedais/, null], [/^chassis\/.*primary|\/primary$/, T.kuzov], [/^chassis/, T.ostki], [/^windscreen/, T.oyna], [/^bancos/, T.orindiq], [/^(painel|interior)/, T.salon],
    [/^fara\/(left|right)_front/, T.linza], [/^fara\/escape/, T.fara], [/^bump_front_ok\.003\/(left|right)/, T.linza], [/^bump_front_ok\.003/, T.fara], [/^lamp|^Fender_l/, T.plastik], [/^fara\//, T.plastik],
    [/^lanternaa/, T.stopdon], [/^lanterna1/, T.stop], [/^lanterna/, T.stopdon], [/^ascende\/escape/, T.stopoq], [/^ascende|^luzdefreio/, T.stop], [/^freio/, T.plastik],
    [/^boot_ok\/bump_front/, T.belgi], [/^bump_front_ok\/escape|^boot_ok\/escape|^escape/, T.xrom], [/^bump_front_ok\/|^boot_ok\//, T.panjara], [/glass/, T.oyna], [/./, T.plastik],
  ];
  return {
    K: .8556, YER: .8815, yon: -1, juft: /^kuzov@(b|c)/, belgi: true,
    sinf({ ota, qisqa, mat, q }) {
      if (ota === 'roda.004') return [/bump|roda0?1[89]?$/.test(qisqa) || mat.startsWith('bump') ? T.shina : T.disk, 3, ota];
      const [, t] = TUR.find(([r]) => r.test(qisqa) || r.test(`${ota}/${mat}`)); if (t === null) return null;
      if (t === T.oyna && ota.startsWith('windscreen') && q[2] + q[5] > 0) return [T.peshoyna, 4, ota];
      return [t, /^door_[lr]f_ok/.test(ota) ? (q[0] + q[3] > 0 ? 1 : 2) : 0, ota];
    },
    /* { 'tur nomlari@panel': [uchburchak soni, shundan mayda bo'laklar tashlanadi (m)] } */
    byudjet: {
      orta: { 'kuzov@bump_front': [480, .006], 'kuzov@bonnet': [120, .006], 'kuzov@chassis': [430, .008], 'kuzov@bump_rear': [280, .006], 'kuzov@boot': [130, .006], 'kuzov@door_[lr]f': [220, .006], 'kuzov@door_[lr]r': [170, .006], plastik: [300, .02], panjara: [110, .008], belgi: [30, .004], xrom: [150, .035], oyna: [90, .03], 'fara linza': [260, .015], 'stop stopoq stopdon': [300, .02], 'salon orindiq': [160, .05], ostki: [140, .05] },
      uzoq: { kuzov: [460, .03], plastik: [90, .06], panjara: [16, .05], belgi: [4, .02], oyna: [50, .05], 'fara linza': [36, .05], 'stop stopdon': [50, .05] },
      kuzov: { 'kuzov@bump_front': [1060, .003], 'kuzov@bonnet': [260, .003], 'kuzov@chassis': [900, .004], 'kuzov@bump_rear': [540, .003], 'kuzov@boot': [280, .003], 'kuzov@door': [660, .003], 'plastik@door': [420, .008], 'plastik@fara': [120, .012], 'plastik@(chassis|bump|lamp|Fender|interior|freio)': [420, .010], panjara: [620, .002], belgi: [110, .003], xrom: [420, .035], oyna: [220, .01], 'fara linza': [1100, .006], 'stop stopoq stopdon': [1000, .008], 'salon orindiq': [2200, .01], ostki: [400, .01] },
      eshik: { kuzov: [680, .002], plastik: [420, .008], oyna: [50, .01] },
    },
  };
};
