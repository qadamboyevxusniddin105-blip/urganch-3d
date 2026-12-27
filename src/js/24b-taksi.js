/* ════════════════════════════════════════════════════════════════════
   14d. Taksi ishi: liniyaga chiqish, buyurtma, mijozni olish va eltish, yo'l haqi, yulduzcha, hamyon.
   Buyurtma joylari trotuar bo'yidan olinadi: mijoz trotuarda, mashina to'xtaydigan joy uning yonidagi polosada
   ════════════════════════════════════════════════════════════════════ */
const taksi = (() => {
  const T = CITY_CONFIG.taksi, KEY = 'urganch-hamyon', R = Math.random, any = a => a[(R() * a.length) | 0], $ = id => document.getElementById(id);
  const purse = { pul: 0, safar: 0, ball: 0 }; try { const o = JSON.parse(localStorage.getItem(KEY)); for (const k in purse) if (o?.[k] >= 0 && Number.isFinite(o[k])) purse[k] = o[k]; } catch { /* ramkada xotira yopiq bo'lishi mumkin */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(purse)); } catch { /* shu safargagina amal qiladi */ } };
  const money = n => `${Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, '\u202f')} so'm`, rating = () => (purse.safar ? purse.ball / purse.safar : 5).toFixed(1).replace('.', ','), clock = s => `${Math.max(0, s) / 60 | 0}:${String(Math.max(0, s) % 60 | 0).padStart(2, '0')}`;
  let on = false, offer = null, job = null, wait = 0, plan = null, spots = null, sure = 0, now = 0, told = false, prev = 0, mutter = 0;

  /* ── Joylar: { x, z — trotuardagi nuqta, h — yo'lga qaragan tomon, cx, cz, ch — to'xtash joyi, arc, title } ── */
  function prepare() {
    const by = new Map(), all = []; for (const a of nav.graph.drive) if (a.through && a.link.cls < 5 && !a.link.deep && !a.link.high) by.set(a.link, [...by.get(a.link) ?? [], a]);
    const o = {}, c = {}; for (const [l, arcs] of by) for (const e of l.feet) {
      const t = e.t[0]; for (let i = 0, n = Math.max(1, Math.floor(t.len / 14)); i < n; i++) {
        traffic.onTrack(t, t.len * (i + .5) / n, o); const { x, z } = o; if (raisedAt(x, z) || pushOut(x, z, .14, .3 * M, 1.7 * M).hit || !within(x, z, 14)) continue;
        for (const arc of arcs) {                  // trotuar shu polosaning o'ng tomonida bo'lsin
          const lane = traffic.laneTrack(arc, 0), [d, s] = nav.project(lane, x, z); if (d > 4.5 || s < 2.4 || s > lane.len - 2.4) continue; traffic.onTrack(lane, s, c); if ((x - c.x) * -c.dz + (z - c.z) * c.dx < 0) continue;
          all.push({ x, z, h: Math.atan2(c.x - x, c.z - z), cx: c.x, cz: c.z, ch: Math.atan2(c.dx, c.dz), arc, street: l.name, title: '' }); break;
        }
      }
    }
    const places = CITY_CONFIG.landmarks.map(l => { let best = null, near = l.r + 20; for (const s of all) { const d = Math.hypot(s.x - l.x, s.z - l.z) + (s.arc.link.cls > 3 ? 4 : 0); if (d < near && !fenced(s.x, s.z, s.cx, s.cz)) { near = d; best = s; } } return best && { ...best, title: l.name, mark: l.id }; }).filter(Boolean);
    const homes = all.filter(s => s.street).map((s, i) => ({ ...s, title: `${s.street.replace(/[‘’ʻʼ]/g, "'")}, ${1 + i * 7 % 96}-uy` })); return { places, homes };
  }
  const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), goalOf = s => ({ x: s.cx, z: s.cz, y: 0, arc: s.arc });
  function choose(from, [lo, hi], avoid) {         // yarmi mashhur joy, yarmi oddiy manzil
    for (const list of R() < .6 ? [spots.places, spots.homes] : [spots.homes, spots.places]) { const ok = list.filter(s => { const d = Math.hypot(s.x - from.x, s.z - from.z); return d > lo && d < hi && s !== avoid && s.title !== avoid?.title; }); if (ok.length) return any(ok); }
    return null;
  }
  const tier = q => T.cars[q.taxi ? 'Taksi' : q.spec.name] ?? 'Start', able = () => driving && !player.act && !car.spec.bus;
  /* Buyurtma ikki kadrda tuziladi: har marshrut alohida kadrda hisoblanadi, o'yin qotmaydi */
  function seek() {
    spots ??= prepare(); if (!plan) { const from = choose(car.pos, T.near); if (!from) return null; const a = nav.plan(true, car, goalOf(from)); if (!a || a.t.len > T.near[1] * 2.4) return null; plan = { from, a }; return null; }
    const { from, a } = plan; plan = null; const to = choose(from, T.far, from), b = to && nav.plan(true, { pos: { x: from.cx, z: from.cz, y: 0 }, heading: from.ch }, goalOf(to)); if (!b) return null;
    const kind = R() < .5 ? 1 : R() < .15 ? 2 : 0, cls = tier(car), km = b.t.len / M / 1000, hot = R() < .18 ? 1.5 : 1;
    return { from, to, cls, hot, kind, name: any([T.erkak, T.ayol, T.bobo][kind]), star: (4.2 + R() * .8).toFixed(1).replace('.', ','), way: a.t.len, len: b.t.len, fare: Math.round((T.base + T.km * km) * T.tarif[cls] * hot / 500) * 500, limit: b.t.len / M / T.pace + 30, left: T.offer };
  }

  /* ── Tomdagi chiroq: taksi bezagi yo'q mashinaga ham qo'yiladi ── */
  const sign = new THREE.Mesh(taxiQuads(taxiSign()), null), ray = new THREE.Raycaster(), roof = new Map();
  function wear() {
    const q = on && driving && !car.spec.bus && !car.taxi ? car : null; if (!q) { if (!on || driving) sign.parent?.remove(sign); return; } if (sign.parent === q.shell) return; sign.material ??= traffic.yellow;
    if (!roof.has(q.spec.name)) { q.root.updateMatrixWorld(true); const at = new THREE.Vector3(0, 4, -.1), hero = player.root; ray.set(q.shell.localToWorld(at), new THREE.Vector3(0, -1, 0)); const hit = ray.intersectObjects(q.shell.children.filter(o => o !== hero), true)[0]; roof.set(q.spec.name, hit ? q.shell.worldToLocal(hit.point.clone()).y : q.spec.eye - .1); }
    sign.position.set(0, roof.get(q.spec.name) - .01, -.1); q.shell.add(sign);
  }

  /* ── Buyurtma kartasi ── */
  const box = $('taksi'), head = $('t-bosh'), price = $('t-narx'), text = $('t-matn'), bar = $('t-vaqt'), button = $('taksi-tugma'); let shown = '';
  function card(state, a = '', b = '', c = '', k = -1) {
    const id = [state, a, b, c].join('|'); if (id !== shown) { shown = id; box.hidden = !state; box.className = `hud ${state}`; head.textContent = a; price.textContent = b; text.textContent = c; document.body.classList.toggle('taklif', state === 'taklif'); document.body.classList.toggle('liniya', !!state); button.classList.toggle('lit', on); }
    bar.style.transform = `scaleX(${k < 0 ? 0 : clamp(k, 0, 1).toFixed(3)})`;
  }
  const lines = (from, to) => `${from}\n${to}`;
  function render() {
    if (!on) return card('');
    if (job) {
      const j = job, d = metres(Math.max(0, (nav.path?.t.len ?? 0) - nav.at));
      if (j.stage === 'yakun') return card('yakun', `+${money(j.sum)}`, '★'.repeat(j.stars) + '☆'.repeat(5 - j.stars), lines(j.word, `Hamyon: ${money(purse.pul)}, reyting ${rating()}`));
      if (j.stage === 'borish') return card('ish', j.ped?.act?.s === 'minish' ? 'Mijoz minyapti' : 'Mijozga boring', money(j.fare), lines(`${j.name}, ★ ${j.star}`, j.near ? "Yonida to'xtang" : j.from.title));
      return card('ish', "Yo'ldasiz", money(j.fare), lines(j.to.title, j.near ? "Shu yerda to'xtang" : j.t < j.limit ? `${d}, ${clock(j.limit - j.t)} qoldi` : `${d}, kechikyapsiz`), 1 - j.t / j.limit);
    }
    if (offer) return card('taklif', `${offer.hot > 1 ? 'Talab yuqori' : 'Yangi buyurtma'} · ${offer.cls}`, money(offer.fare), lines(`${offer.from.title} (${metres(offer.way)})`, `${offer.to.title} (${metres(offer.len)})`), offer.left / T.offer);
    card('kutish', 'Liniyadasiz', money(purse.pul), driving ? `Buyurtma kutilmoqda, reyting ${rating()}` : "Buyurtma olish uchun mashinaga o'tiring");
  }

  /* ── Ish bosqichlari: borish → yolda → yakun ── */
  const rest = () => { wait = lerp(...T.gap, R()); plan = null; };
  function start() {
    if (!offer || !able()) return; const o = offer; offer = null; job = { ...o, stage: 'borish', t: 0, hits: 0, away: 0, ped: null, near: false, patience: o.way / M / 6 + 70 }; ovoz.ui('ha', .6); lead(o.from);
  }
  const lead = s => { job.goal = nav.set(s.cx, s.cz, s.title, 0, { arc: s.arc, hold: true }); };
  function decline() { if (!offer) return; offer = null; ovoz.ui('orqa', .4); rest(); }
  function drop(why, bad) {                        // buyurtma bekor bo'ldi
    const j = job, q = j.car; job = null; if (nav.goal === j.goal) nav.clear(); if (q) { const p = traffic.alight(q); if (!p && q.crew) q.crew = q.crew.filter(m => !m.vip); } if (j.ped?.live && j.ped.vip) { j.ped.vip = false; traffic.settle(j.ped); }
    if (bad) { purse.safar++; purse.ball += 1; keep(); } hud.say(why, 4); ovoz.ui('orqa', .5); rest();
  }
  function finish() {
    const j = job, late = (j.t - j.limit) / j.limit, stars = clamp(Math.round(5 - j.hits - (late > .6 ? 2 : late > .1 ? 1 : 0)), 1, 5), tip = stars === 5 && j.t < j.limit * .8 ? Math.round(j.fare * .2 / 500) * 500 : 0, to = j.to;
    traffic.alight(j.car, [to.x, to.z]); if (nav.goal === j.goal) nav.clear();
    Object.assign(j, { stage: 'yakun', t: 0, stars, sum: j.fare + tip, word: tip ? `Tez yetdik, rahmat! Choychaqa ${money(tip)}` : ['Boshqa chaqirmayman!', 'Ehtiyotroq haydash kerak edi', 'Yetib oldik, rahmat', 'Yaxshi haydadingiz, rahmat', 'Zoʻr haydadingiz, rahmat!'.replace('ʻ', "'")][stars - 1] });
    purse.pul += j.sum; purse.safar++; purse.ball += stars; keep(); ovoz.ui('pul', .7);
  }
  function work(dt) {
    const j = job; j.t += dt;
    if (j.stage === 'yakun') { if (j.t > 5.5) { job = null; rest(); } return; }
    if (nav.goal !== j.goal && !hud.mapOpen) { lead(j.stage === 'borish' ? j.from : j.to); hud.say("Buyurtma tugaguncha yo'l mijozga xizmat qiladi", 3); }
    const spot = j.stage === 'borish' ? j.from : j.to, o = driving ? car : player, far = Math.hypot(o.pos.x - spot.x, o.pos.z - spot.z); j.near = far < 16 && able();
    if (j.stage === 'borish') {
      if (!j.ped && far < Math.min(46, quality.npc[3])) { j.ped = traffic.hail(spot.x, spot.z, spot.h, j.kind); }
      const p = j.ped, s = p?.act?.s; if (p && !p.boarded && (!p.live || s !== 'kutish' && s !== 'minish')) { j.ped = null; return drop('Mijoz ketib qoldi', false); }
      if (s === 'kutish' && able() && Math.hypot(car.pos.x - p.x, car.pos.z - p.z) < 5.6 && car.kmh < 4 && Math.abs(car.pos.y - p.y) < 1) { const q = car; q.crew ??= []; traffic.board(p, q, () => { if (job !== j) { q.crew = q.crew.filter(m => !m.vip); return; } p.boarded = false; Object.assign(j, { stage: 'yolda', t: 0, car: q, ped: null, near: false }); prev = q.shake; lead(j.to); hud.say(`${j.name}: Assalomu alaykum! ${j.to.title}gacha boramiz`, 4.5); }); }
      else if (s === 'minish' && (p.act.q !== car || !driving || car.kmh > 9) && p.act.at === undefined) traffic.unboard(p);
      if (j.t > j.patience && s !== 'minish') return drop("Mijoz kutib charchadi, buyurtma bekor bo'ldi", false);
      return;
    }
    const q = j.car, mine = driving && car === q;
    if (!mine || player.act) { j.away += dt; if (j.away > 1.2 && j.away - dt <= 1.2) hud.say('Mijoz mashinada kutib turibdi', 3); if (j.away > 25) return drop('Mijoz boshqa taksi chaqirdi', true); } else j.away = 0;
    // Zarba: yulduzcha kamayadi, mijoz gapiradi. Yengil tegish sanalmaydi, 2 soniya ichidagi zarbalar bitta hodisa
    const hit = q.shake - prev, loss = hit > .4 ? 1 : hit > .2 ? .5 : 0; prev = q.shake; mutter -= dt; if ((j.calm = (j.calm ?? 0) - dt) < 0) j.last = 0; if (loss) { if (loss > (j.last ?? 0)) { j.hits += loss - (j.last ?? 0); j.last = loss; } j.calm = 2; if (mutter < 0) { mutter = 4; hud.say(`${j.name}: ${any(['Voy, ehtiyot bo\'ling!', 'Sekinroq haydang, iltimos!', "Yo'lga qarang, qo'rqib ketdim!"])}`, 2.6); } }
    if (mine && !player.act && far < 5.6 && q.kmh < 4) finish();
  }

  return {
    get on() { return on; }, get job() { return job; }, get offer() { return offer; }, get purse() { return purse; }, get spots() { return spots ??= prepare(); }, start, decline,
    toggle() {
      if (job && job.stage !== 'yakun') { if (now - sure > 3.5) { sure = now; hud.say(`Buyurtmani bekor qilish uchun yana bir marta ${touch.on ? '«Taksi»ni' : 'T ni'} bosing`, 3.4); return; } sure = 0; return drop('Buyurtma bekor qilindi', !!job.car); }
      if (!on && !able()) return hud.say(driving ? 'Avtobusda taksi ishlab bo\'lmaydi' : "Taksi ishlash uchun mashinaga o'tiring", 2.4);
      on = !on; offer = null; told = true; rest(); if (on) wait = 1.6; ovoz.ui(on ? 'ha' : 'orqa', .5); wear(); render(); if (on) hud.say(`Taksi: ${tier(car)} tarifi. Buyurtma kelishini kuting`, 2.6);
    },
    update(dt) {
      now += dt; if (!told && driving && !player.act && !car.spec.bus && !nav.goal && !hud.busy && (wait -= dt) < -2.5) { told = true; hud.say(touch.on ? "«Taksi» tugmasini bosing: odam tashib, pul ishlang" : 'T — taksi: odam tashib, pul ishlang', 5); }
      if (!on) return; wear();
      if (job) work(dt); else if (offer) { if ((offer.left -= dt) < 0) { offer = null; hud.say("Buyurtma boshqa haydovchiga o'tdi", 2.4); rest(); } else if (!able()) decline(); }
      else if (able() && (wait -= dt) < 0) { offer = seek(); if (offer) ovoz.ui('buyurtma', .75); else wait = plan ? .02 : .4; }
      render();
    },
  };
})();
tap('taksi-tugma', () => taksi.toggle()); tap('t-ha', () => taksi.start()); tap('t-yoq', () => taksi.decline());
