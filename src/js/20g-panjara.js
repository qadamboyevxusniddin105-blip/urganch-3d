
/* ════════════════════════════════════════════════════════════════════
   8k. Panjara — Amir Temur bog'i va UrDU hududini o'rab turadi.
   Chizig'i CITY_CONFIG.fences da (dunyo birligida). Yo'l yoki yo'lak kesib o'tgan joyda
   o'zi uziladi: ikki ustun va ichkariga ochilgan tabaqalar qoladi. Qolgan o'lchamlar metrda
   ════════════════════════════════════════════════════════════════════ */
const FENCE_STYLES = {
  // Bog' darvozasidagi kabi: qizg'ish tosh ustun, uchi nayzali qora temir
  temur: {
    step: 4.8, h: 2.55, plinth: .4, wide: .34, cell: [2.4, 2.2], stone: '#a5775f', cap: '#8a604c', base: '#96705c', post: .56, top: 2.7, gate: .86, gateTop: 3.3, lamp: true,
    draw(g, w, h) {
      const u = w / 2.4, Y = y => h - y * u; g.fillStyle = '#16181b';
      for (let i = 0; i < 16; i++) { const x = (i + .5) * .15 * u, t = i % 2 ? 2.1 : 1.98; g.fillRect(x - .016 * u, Y(t - .12), .032 * u, h); g.beginPath(); g.moveTo(x - .036 * u, Y(t - .12)); g.lineTo(x, Y(t)); g.lineTo(x + .036 * u, Y(t - .12)); g.fill(); }
      for (const y of [.1, 1.42, 1.72]) g.fillRect(0, Y(y + .05), w, .05 * u);
      g.strokeStyle = '#16181b'; g.lineWidth = .026 * u; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc((i + .5) * .3 * u, Y(1.595), .1 * u, 0, 7); g.stroke(); }
    },
  },
  // Universitet darvozasi yonidagi kabi: oq ustun, oq poydevor, to'q kulrang tik simlar
  urdu: {
    step: 3, h: 1.9, plinth: .48, wide: .2, cell: [1.5, 1.42], stone: '#d9dcdb', cap: '#c3c8c9', base: '#dfe3e4', post: .32, top: 2, gate: .5, gateTop: 2.6, lamp: false,
    draw(g, w, h) { const u = w / 1.5, Y = y => h - y * u; g.fillStyle = '#41525a'; for (let i = 0; i < 12; i++) g.fillRect((i + .5) * .125 * u - .015 * u, Y(1.4), .03 * u, h); for (const y of [.24, 1.21]) g.fillRect(0, Y(y + .06), w, .06 * u); },
  },
};

/* Panjaraning yopiq bo'laklari [x0, z0, x1, z1]: navigator ular orqali yo'l ko'rsatmaydi */
const fenceWalls = [];
const fenced = (x0, z0, x1, z1) => fenceWalls.some(([a, b, c, d]) => {
  if (Math.max(a, c) < Math.min(x0, x1) || Math.min(a, c) > Math.max(x0, x1) || Math.max(b, d) < Math.min(z0, z1) || Math.min(b, d) > Math.max(z0, z1)) return false;
  const s = (x, z) => (c - a) * (z - b) - (d - b) * (x - a) > 0, t = (x, z) => (x1 - x0) * (z - z0) - (z1 - z0) * (x - x0) > 0; return s(x0, z0) !== s(x1, z1) && t(a, b) !== t(c, d);
});

function buildPanjara() {
  const low = quality.tex < 1, C = 60, FAR = low ? 260 : 380;
  const cars = ROADS.filter(r => r.cls < 6), feet = ROADS.filter(r => r.cls === 6 || r.cls === 7);
  for (const F of CITY_CONFIG.fences) {
    const S = FENCE_STYLES[F.style], [cw, ch] = S.cell, ring = fenceRing(F), bits = new Map();
    const iron = new THREE.MeshLambertMaterial({ map: cellTexture(low ? 128 : 256, Math.round((low ? 128 : 256) * ch / cw), cw, ch, S.draw), transparent: true, alphaTest: .06, depthWrite: false, forceSinglePass: true, side: THREE.DoubleSide, emissive: S.lamp ? '#000000' : '#2b353a' });
    const stone = new THREE.MeshLambertMaterial({ vertexColors: true });
    const bit = (x, z) => { const i = Math.floor(x / C), j = Math.floor(z / C), k = i + ',' + j; let b = bits.get(k); if (!b) bits.set(k, b = { s: new Site((i + .5) * C, (j + .5) * C, 0), net: new Sheet(), solid: new Sheet(), x: (i + .5) * C, z: (j + .5) * C }); return b; };
    const loc = (b, [x, z]) => [(x - b.x) / M, (z - b.z) / M];
    /* Ustun: u — panjara yo'nalishi, w — yarim eni */
    const post = (p, u, w, y1, cap, big) => {
      const b = bit(...p), [x, z] = loc(b, p), P = (a, c, y, e = w) => [x + (u[0] * a - u[1] * c) * e, y, z + (u[1] * a + u[0] * c) * e], O = [0, 0], Q = b.solid, ends = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
      const tube = (e, a, c, col) => { Q.color(col); ends.forEach((q, i) => { const n = ends[(i + 3) % 4]; Q.quad(P(...q, a, e), P(...n, a, e), P(...n, c, e), P(...q, c, e), O, O, O, O); }); };
      const lid = (e, y, col) => { Q.color(col).quad(P(-1, 1, y, e), P(1, 1, y, e), P(1, -1, y, e), P(-1, -1, y, e), O, O, O, O); };
      tube(w, 0, y1, S.stone); tube(w + .07, y1, y1 + .12, cap); lid(w + .07, y1 + .12, cap); if (big) { tube(w * .62, y1 + .12, y1 + .24, S.stone); lid(w * .62, y1 + .24, S.stone); if (S.lamp) b.s.put('ball', x, y1 + .46, z, .46, .46, .46, '#f7f7f1', { mat: 'glow', shadow: false }); }
    };
    const net = (p, q, y0, u1) => { const b = bit((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), A = loc(b, p), B = loc(b, q); b.net.quad([A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y0 + ch, B[1]], [A[0], y0 + ch, A[1]], [0, 0], [u1, 0], [u1, ch], [0, ch]); };
    const base = (p, q, u) => { const b = bit((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), A = loc(b, p), B = loc(b, q), n = [-u[1] * S.wide / 2, u[0] * S.wide / 2], O = [0, 0], y = S.plinth, k = (P, s, h) => [P[0] + n[0] * s, h, P[1] + n[1] * s]; b.solid.color(S.base).to(n[0], 0, n[1]).quad(k(A, 1, 0), k(B, 1, 0), k(B, 1, y), k(A, 1, y), O, O, O, O).to(-n[0], 0, -n[1]).quad(k(A, -1, 0), k(B, -1, 0), k(B, -1, y), k(A, -1, y), O, O, O, O).to(0, 1, 0).quad(k(A, 1, y), k(B, 1, y), k(B, -1, y), k(A, -1, y), O, O, O, O).to(); };

    for (const run of F.runs) {
      const at = [0]; for (let i = 1; i < run.length; i++) at.push(at[i - 1] + Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]));
      const total = at.at(-1), leg = s => { let i = 0; while (i < run.length - 2 && s > at[i + 1]) i++; return i; }, dir = i => { const l = at[i + 1] - at[i]; return [(run[i + 1][0] - run[i][0]) / l, (run[i + 1][1] - run[i][1]) / l]; };
      const point = (s, i = leg(s)) => { const u = dir(i); return [run[i][0] + u[0] * (s - at[i]), run[i][1] + u[1] * (s - at[i])]; };
      // Ochiq joylar: panjara chizig'ini kesgan yo'l va yo'laklar
      const gaps = []; for (const [list, half] of [[cars, r => r.w / 2 + (r.type.sw ? r.type.sw + .9 : .8)], [feet, () => 2.05]]) for (const r of list) for (let k = 0; k < r.pts.length - 1; k++) for (let i = 0; i < run.length - 1; i++) {
        const [a, b] = [run[i], run[i + 1]], [c, d] = [r.pts[k], r.pts[k + 1]], ex = b[0] - a[0], ez = b[1] - a[1], fx = d[0] - c[0], fz = d[1] - c[1], D = ex * fz - ez * fx; if (Math.abs(D) < 1e-6) continue;
        const t = ((c[0] - a[0]) * fz - (c[1] - a[1]) * fx) / D, w = ((c[0] - a[0]) * ez - (c[1] - a[1]) * ex) / D; if (t < 0 || t > 1 || w < 0 || w > 1) continue;
        const s = at[i] + t * (at[i + 1] - at[i]), h = half(r) * M / Math.max(.5, Math.abs(D) / Math.hypot(ex, ez) / Math.hypot(fx, fz)); gaps.push([s - h, s + h]);
      }
      gaps.sort((a, b) => a[0] - b[0]); const cuts = []; for (const g of gaps) { const l = cuts.at(-1); if (l && g[0] < l[1] + 2.4 * M) l[1] = Math.max(l[1], g[1]); else cuts.push([...g]); }
      // Darvozalar
      for (const [a, b] of cuts) {
        const A = point(Math.max(0, a)), B = point(Math.min(total, b)), l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], q = insideRing(ring, (A[0] + B[0]) / 2 - u[1] * 1.2, (A[1] + B[1]) / 2 + u[0] * 1.2) ? 1 : -1, n = [-u[1] * q, u[0] * q];
        for (const [P, s] of [[A, 1], [B, -1]]) { post(P, u, S.gate / 2, S.gateTop, S.cap, true); addCollider(...P, S.gate * M, S.gate * M, -Math.atan2(u[1], u[0]), -.1, S.gateTop * M, 'thin'); const w = Math.min(l / 2 - .1, 3 * M), e = (S.gate / 2) * M, p = [P[0] + n[0] * e, P[1] + n[1] * e]; net(p, [p[0] + n[0] * w - u[0] * s * w * .12, p[1] + n[1] * w - u[1] * s * w * .12], .12, Math.max(1, Math.round(w / M / cw)) * cw); }
      }
      // To'g'ri bo'laklar: burchak va darvoza orasida
      let from = 0; for (const [a, b] of [...cuts, [total, total]]) {
        for (let i = 0; i < run.length - 1; i++) {
          const s0 = Math.max(from, at[i]), s1 = Math.min(a, at[i + 1]); if (s1 - s0 < .25 * M) continue;
          const u = dir(i), n = Math.max(1, Math.round((s1 - s0) / M / S.step)), P = k => point(s0 + (s1 - s0) * k / n, i), rot = -Math.atan2(u[1], u[0]), W = (s1 - s0) / n;
          for (let k = 0; k < n; k++) { net(P(k), P(k + 1), S.plinth - .04, Math.max(1, Math.round(W / M / cw)) * cw); if (k || i && s0 === at[i] || !i && !from) post(P(k), u, S.post / 2, S.top, S.cap); }
          fenceWalls.push([...P(0), ...P(n)]);
          if (s1 === total) post(P(n), u, S.post / 2, S.top, S.cap);
          for (let k = 0; k < n; k += 5) { const e = Math.min(n, k + 5), A = P(k), B = P(e); base(A, B, u); addCollider((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, W * (e - k), S.wide * M, rot, -.1, S.h * M, 'thin'); }
        }
        from = b;
      }
    }
    for (const b of bits.values()) for (const [sheet, mat, name] of [[b.solid, stone, 'panjara-ustun'], [b.net, iron, 'panjara']]) {
      if (!sheet.p.length) continue; const m = sheet.mesh(b.s, mat); m.name = name; m.castShadow = sheet === b.solid; m.matrixAutoUpdate = false; m.updateMatrix(); m.geometry.computeBoundingSphere(); cullables.push({ mesh: m, x: b.x, z: b.z, far: FAR });
    }
  }
}
