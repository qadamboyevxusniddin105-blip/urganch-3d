/* ════════════════════════════════════════════════════════════════════
   8j. G'arbiy mahalla: UrDU, Darital, BYD saloni, Dehqon bozori, Ko'zli ota masjidi, Xorazm stadioni.
   Izi va o'rni xaritadan. Surati yo'q, shuning uchun masjid gumbazi, peshlavha va rastalar taxminiy
   ════════════════════════════════════════════════════════════════════ */
function buildMahalla() {
  const teal = '#17a2ab', gold = '#d6a640', sand = '#e8d9b8';
  /* Devordagi peshlavha: a → b — devor izi, tashqaridan qaraganda a chapda; k — devor bo'ylab o'rni (0…1), y — markazi */
  const board = (a, b, k, y, w, h, text, bg, fg) => {
    const ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), s = new Site(lerp(a[0], b[0], k), lerp(a[1], b[1], k), ry / DEG);
    if (bg) s.put('box', 0, y - h / 2 - .12, .16, w + .24, h + .24, .3, bg); s.sign(text, 0, y, bg ? .34 : .2, w, h, 0, bg, fg); return s;
  };
  // UrDU bosh korpusi, Darital (ikki tomoni), Ishonch va BYD saloni
  board([-687, -315], [-678, -344], .5, 9.9, 30, 2, 'URGANCH DAVLAT UNIVERSITETI', null, '#1c3f7c');
  board([-634, -494], [-612, -486], .5, 7.9, 20, 2.8, 'DARITAL', '#0f8a9a', '#ffffff'); board([-582, -484], [-602, -446], .3, 7.9, 14, 2.2, 'DARITAL', '#0f8a9a', '#ffffff');
  board([-483.6, -438.6], [-489.6, -442.2], .5, 6.6, 11, 1.7, 'ISHONCH', '#23366e', '#ffffff');
  { const a = -.342, b = .94, at = k => [-548.3 + b * k, -497.15 - a * k], s = board(at(1), at(14), .5, 5.05, 30, 1.5, 'BYD', '#15181c', '#f2f4f5');
    const pane = new Sheet(); pane.wall(-14.6, .22, 14.6, .22, .35, 4.15); pane.mesh(s, glossy({ roughness: .12, metalness: .2, map: cellTexture(128, 128, 2.92, 3.8, (g, w, h) => { g.fillStyle = '#2c4456'; g.fillRect(0, 0, w, h); g.fillStyle = '#3f5c70'; g.fillRect(0, 0, w, h * .42); g.fillStyle = '#dfe4e6'; g.fillRect(0, 0, 5, h); g.fillRect(0, 0, w, 4); }) }, .34)).castShadow = false; }

  // Ko'zli ota masjidi: gumbaz, burchak gumbazchalari va minora
  { const s = new Site(-574.6, -267.4, 45);
    s.put('cyl', 0, 7.8, 0, 11.4, 2.8, 11.4, sand).put('cyl', 0, 10, 0, 11.7, .7, 11.7, teal).put('dome', 0, 10.7, 0, 11.4, 12, 11.4, teal).put('cone', 0, 16.6, 0, .5, 2.2, .5, gold, { mat: 'metal' });
    for (const [x, z] of [[-7.5, -6], [7.5, -6], [-7.5, 6], [7.5, 6]]) s.put('cyl', x, 7.8, z, 3.2, 1, 3.2, sand).put('dome', x, 8.8, z, 3.2, 3.6, 3.2, teal);
    const m = new Site(-585.6, -269.6, 0); m.put('box', 0, 0, 0, 3.8, 1.4, 3.8, '#cfc4ae', { solid: true });
    for (let i = 0; i < 6; i++) { const d = 3 - i * .2; m.put('cyl', 0, 1.4 + i * 3, 0, d, 3, d, i % 2 ? '#c99b62' : '#d9b27c').put('cyl', 0, 4 + i * 3, 0, d + .1, .4, d + .1, i % 2 ? teal : '#f2f0e8'); }
    m.put('cyl', 0, 19.4, 0, 3, .6, 3, '#f2f0e8').put('cyl', 0, 20, 0, 1.6, 2, 1.6, '#d9b27c').put('dome', 0, 22, 0, 2.2, 3, 2.2, teal).put('cone', 0, 23.4, 0, .24, 1.4, .24, gold, { mat: 'metal' }); }

  // Dehqon bozori: ikki binoning ko'cha tomonidagi soyabonli rastalar
  board([-464.9, -581.3], [-458.7, -578], .5, 5.2, 14, 1.7, 'DEHQON BOZORI', '#2f7a3d', '#ffffff');
  { const awn = ['#d9483b', '#2f7fb8', '#3f9a52', '#e0a02f', '#f0efe8'], food = ['#d4442f', '#e08a24', '#6fa83a', '#e6c83c', '#8a3f7a', '#c9c2a4'], c = Math.cos(28 * DEG), k = Math.sin(28 * DEG); let n = 0;
    for (let j = 0; j < 7; j++) for (let i = -7; i <= 7; i++) {
      const u = i * 1.5, v = -4 + j * 2.1, x = -464 + u * c - v * k, z = -577 + u * k + v * c;
      if (n >= 26 || ![[0, 0], [.7, 0], [-.7, 0], [0, .7], [0, -.7]].every(([p, q]) => occupancy.free(x + p * c - q * k, z + p * k + q * c)) || onAsphalt(x, z, 1.9 * M)) continue; n++;
      const s = new Site(x, z, -28); s.put('box', 0, 0, 0, 3, .85, 1.5, '#9a7a55', { shadow: false }); for (const q of [-1.4, 1.4]) for (const w of [-.95, .95]) s.put('box', q, 0, w, .07, 2.5, .07, '#8d9296', { shadow: false });
      s.put('box', 0, 2.42, 0, 3.3, .08, 2.5, awn[(i * 3 + j * 2 + 70) % 5], { rx: .14 }); for (let q = 0; q < 5; q++) s.put('box', -1.16 + q * .58, .85, 0, .5, .16, 1.3, food[(q * 2 + i + j * 3 + 60) % 6], { shadow: false });
      addCollider(x, z, 3 * M, 1.6 * M, s.rot, -.1, 1.05 * M, 'thin');
    } }

  // Futbol darvozalari
  for (const t of MAP.yangi.tracks) { const s = new Site(t[2] / 10, t[3] / 10, t[4]); for (const q of [-1, 1]) { const x = q * 46; for (const z of [-3.66, 3.66]) { s.put('box', x, 0, z, .12, 2.44, .12, '#f4f5f4', { shadow: false }); const [a, b] = s.world(x, z); addCollider(a, b, .15 * M, .15 * M, s.rot, -.1, 2.44 * M, 'thin'); } s.put('box', x, 2.4, 0, .12, .12, 7.44, '#f4f5f4', { shadow: false }); } }
}
