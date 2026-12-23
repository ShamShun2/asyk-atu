/* Асық ату: screens, controls and the loop. Rules are in engine.js, painting in art.js. */
{
  const { LEVELS, Match, spread, tryAim, shake } = Asyk, K = Art.K, $ = id => document.getElementById(id);
  const app = $("app"), cv = $("c"), g = cv.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DYE = [["red", 0, "Красный"], ["blue", 6, "Бирюзовый"], ["green", 12, "Зелёный"], ["violet", 20, "Фиолетовый"], ["gold", 28, "Золотой"], ["silver", 0, "Серебряный", 3], ["dawn", 0, "Зарево", 7], ["aurora", 0, "Сияние", 30]];      // the last number: days in a row
  const WHO = new URLSearchParams(location.search).get("me"), KEY = "asyk-atu-1" + (WHO ? "-" + WHO : ""), save = { stars: Array(LEVELS.length).fill(0), best: Array(LEVELS.length).fill(0), dye: "red", mute: false, stat: { throws: 0, out: 0, top: 0, alshy: 0, bots: 0 }, run: { day: "", n: 0, top: 0 } };
  /* days in a row: any game played to its end counts, a day is Almaty's, like the level of the day */
  const dayOf = back => new Date(Date.now() + 5 * 36e5 - (back || 0) * 864e5).toISOString().slice(0, 10), streak = () => save.run.day >= dayOf(1) ? save.run.n : 0;
  const blend = q => { if (!q || !/^\d{4}-\d\d-\d\d$/.test(q.day)) return; const a = save.run, n = q.n | 0; a.top = Math.max(a.top, q.top | 0); if (q.day === a.day) a.n = Math.max(a.n, n); else if (q.day > a.day) { a.day = q.day; a.n = n; } };
  const has = d => d[3] ? save.run.top >= d[3] : d[1] <= total(), days = n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "день" : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? "дня" : "дней"}`;
  function played() {                                  // returns what to tell the player, if anything
    const a = save.run, t = dayOf(); if (a.day >= t) return ""; const old = a.top; a.n = streak() + 1; a.day = t; a.top = Math.max(a.top, a.n); keep(); const got = DYE.find(d => d[3] && d[3] > old && d[3] <= a.top);
    return got ? `${days(a.n)} подряд! Открыт редкий сақа: ${got[2].toLowerCase()}.` : "";
  }
  const load = d => { if (d && Array.isArray(d.stars)) { LEVELS.forEach((_, i) => { save.stars[i] = Math.max(save.stars[i], d.stars[i] | 0); save.best[i] = Math.max(save.best[i], (d.best || [])[i] | 0); }); if (DYE.some(x => x[0] === d.dye)) save.dye = d.dye; save.mute = !!d.mute; for (const k in save.stat) save.stat[k] = Math.max(save.stat[k], (d.stat || {})[k] | 0); blend(d.run); } };
  try { load(JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  function total() { return save.stars.reduce((a, b) => a + b, 0); } const next = () => { const i = save.stars.indexOf(0); return i < 0 ? LEVELS.length - 1 : i; };

  let W = 0, H = 0, D = 1, V = null, bg = null, mode = "menu", M = null, level = 0, dirty = true;
  let bones = [], saka = null, ghosts = [], dust = [], floats = [], state = "idle", t0 = 0, clock = 0, slow = 0, flash = 0, jolt = 0;
  let sx = 0, ang = 0, pow = 0, drag = null, ai = null, outs = 0, lesson = false, ctrlKeys = false, page = -1;
  let Online = null, net = null, day = null, bot = null, gain = 0, shown = -1;           // online.js fills these in on the site: a duel with a friend, the level of the day
  const me = () => net ? net.me : 0, foeName = () => net ? net.foe : M.L.name, esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  /* ---------- layout ---------- */
  function measure() {
    const r = app.getBoundingClientRect(); if (r.width < 60 || r.height < 60) return; W = Math.round(r.width); H = Math.round(r.height); D = Math.min(2, Math.max(1, devicePixelRatio || 1));
    cv.width = Math.round(W * D); cv.height = Math.round(H * D); app.classList.toggle("wide", W > H * 1.05); app.classList.toggle("tiny", H < 610 && W <= H * 1.05); app.classList.toggle("short", H < (W > H * 1.05 ? 620 : 700));
    paint();
  }
  function paint() {
    if (mode === "menu") {
      const b = $("hero").getBoundingClientRect(), a = app.getBoundingClientRect(), box = { x: (b.left - a.left) * D, y: (b.top - a.top) * D, w: b.width * D, h: b.height * D };
      const s = Math.max(box.h / 88, Math.min(box.w, 560 * D) / 124); V = { w: cv.width, h: cv.height, s, cx: box.x + box.w / 2, cy: box.y + box.h / 2 };
      bg = Art.ground("felt", V, 34, [], 0); V.box = box;
    } else {
      const L = M.L, top = W > H * 1.05 && H < 620 ? 4 : 126, span = (L.R + 9 + L.line + 21) * K, s = Math.max(1, Math.min((H - top - 6) / span, W / (2 * L.R + 8))), left = H - top - 6 - span * s;
      V = { w: cv.width, h: cv.height, s: s * D, cx: W / 2 * D, cy: (top + left * .42 + (L.R + 9) * s * K) * D };
      bg = Art.ground(L.place, V, L.R, M.T.rocks, L.line, { pools: L.pools, slope: L.slope }); place();
    }
    dirty = true;
  }
  const px = (x, y) => [(V.cx + x * V.s) / D, (V.cy + y * V.s * K) / D];
  function place() {                                   // arrows beside the сақа
    if (!M) return; const y = M.T.lineY(M.near);
    [["left", -1], ["right", 1]].forEach(([id, m]) => { const p = px(m * Math.min(33, (W / 2 - 30) * D / V.s), y); $(id).style.transform = `translate(${p[0] - 24}px,${p[1] - 24}px)`; });
  }

  /* ---------- screens ---------- */
  const show = (id, on) => { $(id).hidden = !on; };
  const star = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="${on ? "on" : ""}" d="M12 2.2l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.3l-6 3.3 1.3-6.7-5-4.7 6.8-.8z"/></svg>`;
  function menu() {
    mode = "menu"; if (Online) Online.close(); net = day = bot = null; M = null; state = "idle"; ghosts = []; dust = []; floats = [];
    show("menu", true); show("hud", false); show("over", false); show("sheet", false); show("left", false); show("right", false); $("say").classList.remove("on");
    const run = streak(), goal = DYE.find(d => d[3] > save.run.top); $("sub").textContent = run > 1 ? `Серия: ${days(run)} подряд${goal ? `, редкий сақа за ${goal[3]}` : ""}` : "Выбейте асыки из круга";
    const n = next(), names = { felt: "Войлок", steppe: "Степь", ice: "Лёд", jailau: "Жайлау", sand: "Пески", night: "Ночь" };
    if (page < 0) page = n > 11 ? 1 : 0; document.querySelectorAll("#tabs button").forEach((b, i) => b.setAttribute("aria-pressed", i === page));
    $("play").innerHTML = `Играть<small>${n + 1}. ${LEVELS[n].name}</small>`; $("play").onclick = () => start(n);
    $("total").textContent = `${total()} из ${LEVELS.length * 3}`;
    $("levels").innerHTML = (page ? ["jailau", "sand", "night"] : ["felt", "steppe", "ice"]).map(p => `<section class="${p}"><h2>${names[p]}</h2>` + LEVELS.map((L, i) => L.place !== p ? "" :
      `<button data-l="${i}" ${i > n ? "disabled" : ""} class="${i === n && !save.stars[i] ? "now" : ""}" aria-label="Уровень ${i + 1}, ${L.name}${i > n ? ", закрыт" : ", звёзд: " + save.stars[i]}"><b>${L.duel ? "<i></i>" : i + 1}</b><span>${[1, 2, 3].map(k => star(save.stars[i] >= k)).join("")}</span></button>`).join("") + "</section>").join("");
    measure();
  }
  $("tabs").onclick = e => { const b = e.target.closest("button"); if (b) { page = +b.dataset.p; Snd.wake(); Snd.tap(); menu(); } };
  function open(i, title) {                             // i: a level's number, or a whole level made for friends
    Snd.hush(); level = typeof i === "number" ? i : -1; M = new Match(i); mode = "game"; sx = 0; lesson = i === 0 && !save.stars[0]; ghosts = []; dust = []; floats = []; saka = null; slow = 0;
    show("menu", false); show("hud", true); show("over", false); show("sheet", false); show("again", level >= 0); show("air", !!M.L.hard); app.classList.toggle("hard", !!M.L.hard); shown = -1; $("name").textContent = title; dress(); measure(); say(M.L.tip, 5200);
  }
  function start(i) {
    net = day = bot = null; page = i > 11 ? 1 : 0; open(i, `${i + 1}. ${LEVELS[i].duel ? "Дуэль: " + LEVELS[i].name : LEVELS[i].name}`); hud(); turn();
  }
  function dress() { for (const b of M.T.bones) if (b.roll === undefined) { b.roll = 9; b.ph = 0; b.z = 0; b.dye = b.khan ? "gold" : "bone"; } }
  function hud() {
    const L = M.L, pip = (n, of, c) => Array.from({ length: of }, (_, k) => `<i class="${c}${k < n ? " on" : ""}"></i>`).join("");
    const a = me(), b = 1 - a;
    if (L.duel) $("goal").innerHTML = `<div class="side ${M.turn === a ? "act" : ""}"><b>Вы ${M.score[a]}</b><p>${pip(M.score[a], L.duel, "b")}</p></div><div class="side foe ${M.turn === b ? "act" : ""}"><b>${M.score[b]} ${esc(foeName())}</b><p>${pip(M.score[b], L.duel, "b")}</p></div>`;
    else if (L.attack) $("goal").innerHTML = `<div class="side"><b>Очки: ${M.points}</b><p>${pip(M.khans, M.kings, "b khan")}${pip(M.score[0] - M.khans, M.need - M.kings, "b")}</p></div><div class="side foe"><b>Броски: ${M.throws}</b><p>${pip(M.throws, L.throws, "s")}</p></div>`;
    else $("goal").innerHTML = `<div class="side"><b>Выбить ${Math.min(M.score[0], M.need)} из ${M.need}</b><p>${pip(M.khans, M.kings, "b khan")}${pip(M.score[0] - M.khans, M.need - M.kings, "b")}</p></div><div class="side foe"><b>Броски: ${M.throws}</b><p>${pip(M.throws, L.throws, "s")}</p></div>`;
  }
  const wing = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 6l6 6-6 6"/></svg>';
  function air() {                                     // the wind of this throw
    if (!M.L.hard) return; const w = M.breeze, e = $("wind"); e.className = w < 0 ? "l" : ""; e.innerHTML = w ? "<span>Ветер</span>" + wing.repeat(Math.abs(w)) : "<span>Штиль</span>";
    e.setAttribute("aria-label", w ? `Ветер ${w < 0 ? "влево" : "вправо"}, сила ${Math.abs(w)} из 3` : "Ветра нет");
  }
  /* seconds left for the throw. In a duel with a friend the server keeps the time, against a bot the game does */
  const left = () => !M || !M.L.hard ? null : net ? net.until && (state === "aim" || state === "net") ? (net.until - Date.now()) / 1000 : null : state === "aim" ? 15 - (clock - t0) : null;
  function tick() {
    const v = left(); if (v === null) { if (shown >= 0 && M && M.L.hard) { shown = -1; $("tick").className = "off"; } return; }
    const n = Math.max(0, Math.min(15, Math.ceil(v))); if (n !== shown) { shown = n; $("tick").textContent = n; $("tick").className = n < 6 ? "low" : ""; if (n && n < 6 && state === "aim") Snd.tap(); }
    if (v > 0) return;
    if (state === "net") { if (v < -2.2) Online.late(); return; }
    if (pow > 0 && (drag || ctrlKeys)) { drag = null; return fire(); }          // already pulled back: the сақа flies as it is
    drag = null; pow = 0; if (net) { state = "net"; show("left", false); show("right", false); say("Время вышло, ход переходит"); return Online.late(); }
    M.pass(); if (M.over) { state = "wait"; t0 = clock; } else { turn(); say("Время вышло, ход переходит"); }
  }
  let sayT = 0; function say(text, ms = 2600) { $("sayt").textContent = text; $("say").classList.add("on"); clearTimeout(sayT); sayT = setTimeout(() => $("say").classList.remove("on"), ms); }

  /* ---------- the turn ---------- */
  function turn() {
    ang = 0; pow = 0; drag = null; outs = gain = 0; ctrlKeys = false; air(); if (M.near) sx = 0;
    saka = { x: sx, y: M.T.lineY(M.near), a: .5, k: 1.22, roll: 0, ph: 0, z: 0, dye: M.turn !== me() ? foeDye() : save.dye };
    const mine = M.turn === me(); show("left", mine && level !== 0); show("right", mine && level !== 0); place(); hud();
    state = mine ? "aim" : net ? "net" : "think"; ai = null; t0 = clock; dirty = true;
    if (!mine) say(M.near ? `${foeName()} бросает ещё раз` : `Ходит ${foeName()}`, 1800); else if (M.near) say("Ещё бросок, теперь с края круга", 2600); else if (M.L.duel && M.score[0] + M.score[1]) say("Ваш ход", 1500);
  }
  const foeDye = () => save.dye === "blue" ? "violet" : "blue";
  function shoot(a, p) {
    lesson = false; show("left", false); show("right", false);
    const roll = saka.roll, dye = saka.dye; M.T.launch(sx, M.near, a, p); saka = M.T.saka; saka.roll = roll; saka.dye = dye; saka.ph = 0; saka.z = 0; saka.air = 1;
    state = "fly"; t0 = clock; acc = 0; Snd.throw(p); if (day) day.shots.push(M.T.last); if (net && M.turn === me() && !ai) Online.sent(M.T.last);
    if (navigator.vibrate && M.turn === me()) try { navigator.vibrate(12); } catch (e) {}
  }
  function shift(d) { if (state === "aim" && level !== 0) { sx = Math.max(-24, Math.min(24, sx + d * 8)); saka.x = sx; Snd.tap(); dirty = true; } }

  function puff(x, y, n, v) {
    if (calm) return; const c = { felt: ["#9fe6d6", "#f8ecd0"], steppe: ["#e8b27a", "#c98a56"], ice: ["#ffffff", "#c9efff"], jailau: ["#d6f29a", "#7fc04b"], sand: ["#fff0c4", "#e2b26c"], night: ["#ffbd7a", "#8d86c9"] }[M.L.place];
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = Math.random() * v; dust.push({ x, y, z: 1, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 8 + Math.random() * 24, r: .25 + Math.random() * .6, o: .8, l: 1, c: c[i % 2] }); }
    if (dust.length > 160) dust.splice(0, dust.length - 160);
  }
  function roll(b, dt) {
    const v = Math.hypot(b.vx, b.vy), per = -b.vx * Math.sin(b.a) + b.vy * Math.cos(b.a);
    if (v > 26) { b.roll -= per * dt / (4.4 * b.k) / .5236; b.ph += v * dt * .13; b.z = Math.abs(Math.sin(b.ph)) * Math.min(4.6, v * .027); }
    else { const to = Math.round(b.roll / 3) * 3; b.roll += (to - b.roll) * Math.min(1, dt * 16); b.z *= Math.max(0, 1 - dt * 12); }
  }
  let acc = 0;
  function fly(dt) {
    acc += dt; const T = M.T;
    while (acc > 1 / 240) {
      acc -= 1 / 240; if (!T.tick()) { acc = 0; break; }                                     // exactly the same steps as on the server
      for (const e of T.events) {
        if (e.t === "out") {
          Snd.out(outs++); gain += e.b.khan ? M.worth : 1; flash = 1; floats.push({ x: e.b.x, y: e.b.y, l: 1, text: e.b.khan ? (M.worth > 1 ? `Хан! +${M.worth}` : "Хан!") : net || bot || M.turn ? "+1" : "+100", c: e.b.khan ? "#ffc845" : M.turn !== me() ? "#9ff0ea" : undefined }); puff(e.b.x, e.b.y, 8, 26);
          if (M.score[M.turn] + gain >= M.need && !calm) slow = .5;
        } else { (e.t === "rock" ? Snd.rock : Snd.clack)(e.v); puff(e.x, e.y, Math.min(9, 2 + e.v / 16), 8 + e.v * .22); if (e.v > 90 && !calm) jolt = Math.min(1, e.v / 170); }
      }
      T.events.length = 0;
    }
    for (const b of T.all()) roll(b, dt);
    if ((T.n >= 2160 || !T.moving()) && T.all().every(b => Math.abs(b.roll - Math.round(b.roll / 3) * 3) < .12)) land();
  }
  function land() {
    const T = M.T, who = M.turn, pose = ((Math.round(saka.roll / 3) * 3) % 12 + 12) % 12, last = saka;
    for (const b of T.bones) { b.roll = Math.round(b.roll / 3) * 3; b.fx = b.x; b.fy = b.y; b.fa = b.a; b.fr = b.roll; }
    const r = M.finish(); ghosts = r.got.concat(last).map(b => Object.assign(b, { fade: 0 })); saka = null;
    for (const b of T.bones) { const tw = Math.PI * 2; b.fa = b.ha + ((((b.fa - b.ha) % tw) + tw * 1.5) % tw) - Math.PI; b.fr = 9 + ((((b.fr - 9) % 12) + 18) % 12) - 6; }
    if (who === me()) {
      const s = save.stat; s.throws++; s.out += r.n; s.top = Math.max(s.top, r.n); if (pose === 9) s.alshy++; keep();
      if (r.n > 1) floats.push({ x: 0, y: -4, l: 1.25, big: 1, text: (r.n > 2 ? "Керемет!" : "Жақсы!") + " ×" + r.n, c: "#ffd76a" });
      if (pose === 9 && level >= 0) { M.points += 50; floats.push({ x: last.x, y: last.y, l: 1.2, text: "Алшы! +50", c: "#ffd76a" }); Snd.bonus(); } else if (r.bonus) Snd.bonus();
    }
    hud(); state = "back"; t0 = clock;
  }
  function back() {
    const p = Math.min(1, (clock - t0) / .45), e = p * p * (3 - 2 * p);
    for (const b of M.T.bones) { b.x = b.fx + (b.hx - b.fx) * e; b.y = b.fy + (b.hy - b.fy) * e; b.a = b.fa + (b.ha - b.fa) * e; b.roll = b.fr + (9 - b.fr) * e; b.z = Math.hypot(b.hx - b.fx, b.hy - b.fy) > 1 ? Math.sin(p * Math.PI) * 5 : 0; }
    for (const b of ghosts) { b.fade = e; b.z = e * 9; }
    if (p === 1) { for (const b of M.T.bones) { b.x = b.hx; b.y = b.hy; b.a = b.ha; b.roll = 9; b.z = 0; } ghosts = []; if (net) Online.next(); else if (M.over) { state = "wait"; t0 = clock; } else turn(); }
  }
  function end() {
    state = "done"; const gift = played(); if (net) return Online.duelEnd(gift); if (day) return Online.dayEnd(gift); if (bot) return Online.botEnd(gift);
    const win = M.over === "win", n = M.stars(), L = M.L, miss = M.need - M.score[0], dyes = () => DYE.filter(has).length, before = dyes();
    if (win) { save.stars[level] = Math.max(save.stars[level], n); save.best[level] = Math.max(save.best[level], M.points); keep(); if (Online) Online.saved(); Snd.win(level === LEVELS.length - 1 || L.duel === 8); } else Snd.lose();
    const last = level === LEVELS.length - 1;
    $("ot").textContent = win ? (last ? "Чемпион!" : "Жеңіс! Победа") : L.duel ? `${L.name} впереди` : "Броски кончились";
    $("os").innerHTML = [1, 2, 3].map(k => star(n >= k)).join(""); $("os").hidden = !win;
    const ask = n === 3 ? "" : L.duel ? " Три звезды даются за большой отрыв." : " Три звезды: останьтесь с двумя бросками.";
    $("op").textContent = win ? `${L.duel ? `Счёт ${M.score[0]}:${M.score[1]}. ` : ""}Очки: ${M.points}.${ask}` : L.duel ? `Счёт ${M.score[0]}:${M.score[1]}. Не хватило: ${miss}.` : L.khan && !M.khan ? (M.kings > 1 ? "Не все ханы выбиты." : "Хан остался в круге.") : `Выбито ${M.score[0]} из ${M.need}.`;
    if (win && dyes() > before) $("op").textContent += " Открыт новый цвет сақа."; if (gift) $("op").textContent += " " + gift;
    const main = $("onext"), again = $("oagain"); main.textContent = win ? (last ? "К уровням" : "Дальше") : "Ещё раз"; main.onclick = () => { Snd.tap(); win ? (last ? menu() : start(level + 1)) : start(level); };
    again.hidden = !win; show("over", true); main.focus({ preventScroll: true });
  }

  /* ---------- the opponent ---------- */
  function think() {
    if (!ai) ai = { n: 0, best: null };
    for (let i = 0; i < 3 && ai.n < (M.L.tries || 27); i++, ai.n++) { const a = tryAim(M.T, M.near, Math.random); if (!ai.best || a.v > ai.best.v) ai.best = a; }
    if (ai.n >= (M.L.tries || 27) && clock - t0 > .7) { ai.a = shake(ai.best, M.near, M.L.sd, Math.random); state = "foe"; t0 = clock; ai.x0 = sx; }
  }
  function foe() {
    const p = Math.min(1, (clock - t0) / .85), e = p * p * (3 - 2 * p); sx = saka.x = ai.x0 + (ai.a.x - ai.x0) * Math.min(1, e * 1.6); ang = ai.a.ang * e; pow = ai.a.pow * e;
    if (p === 1) { sx = ai.a.x; if (net) M.T.clk = ai.a.clk; shoot(ai.a.ang, ai.a.pow); }
  }

  /* ---------- controls: pull back like a slingshot, or push forward, both work ---------- */
  const full = () => Math.max(95, Math.min(165, H * .2)), lim = 1.2;
  function setAim(x, y) {
    const dx = x - drag.x, dy = y - drag.y, d = Math.hypot(dx, dy), m = dy >= 0 ? -1 : 1;
    pow = d < 16 ? 0 : Math.min(1, (d - 16) / (full() - 16) * .94 + .06); if (d > 5) ang = Math.max(-lim, Math.min(lim, Math.atan2(dx * m, -dy * m || 1e-6))); dirty = true;
  }
  cv.addEventListener("pointerdown", e => { Snd.wake(); if (state !== "aim" || (e.button || 0) > 0) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; pow = 0; ctrlKeys = false; try { cv.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
  cv.addEventListener("pointermove", e => { if (drag && e.pointerId === drag.id) setAim(e.clientX, e.clientY); });
  cv.addEventListener("pointerup", e => { if (!drag || e.pointerId !== drag.id) return; setAim(e.clientX, e.clientY); drag = null; if (state === "aim" && pow > 0) fire(); dirty = true; });
  cv.addEventListener("pointercancel", () => { drag = null; pow = 0; dirty = true; });
  cv.addEventListener("contextmenu", e => e.preventDefault());
  function fire() { shoot(ang + Asyk.gauss(Math.random) * spread(pow) * .8, pow); }
  addEventListener("keydown", e => {
    if (!$("net").hidden || mode !== "game" || !$("sheet").hidden || !$("over").hidden) { if (e.key === "Escape" && !$("sheet").hidden) show("sheet", false); return; }
    const k = e.key.toLowerCase(), big = e.shiftKey ? 3 : 1; Snd.wake();
    if (k === "escape") return menu(); if ((k === "r" || k === "к") && level >= 0) return start(level);
    if (state !== "aim") return;
    if (k === "a" || k === "ф") return shift(-1); if (k === "d" || k === "в") return shift(1);
    if (k.startsWith("arrow")) { if (!pow) pow = .6; if (k === "arrowleft") ang = Math.max(-lim, ang - .012 * big); if (k === "arrowright") ang = Math.min(lim, ang + .012 * big); if (k === "arrowup") pow = Math.min(1, pow + .03 * big); if (k === "arrowdown") pow = Math.max(.08, pow - .03 * big); ctrlKeys = true; dirty = true; e.preventDefault(); }
    if ((k === " " || k === "enter") && pow > 0 && ctrlKeys && !(document.activeElement && document.activeElement.closest("#hud"))) { e.preventDefault(); fire(); }
  });
  $("levels").addEventListener("click", e => { const b = e.target.closest("button"); if (b && !b.disabled) { Snd.wake(); Snd.tap(); start(+b.dataset.l); } });
  $("play").addEventListener("pointerdown", () => Snd.wake());
  $("home").onclick = () => { Snd.tap(); Snd.hush(); menu(); }; $("again").onclick = () => { Snd.tap(); start(level); }; $("oagain").onclick = () => { Snd.tap(); start(level); }; $("omenu").onclick = () => { Snd.tap(); menu(); };
  $("left").onclick = () => shift(-1); $("right").onclick = () => shift(1);
  const mutes = document.querySelectorAll(".mute"); function mute() { Snd.on = !save.mute; mutes.forEach(b => { b.classList.toggle("off", save.mute); b.setAttribute("aria-label", save.mute ? "Включить звук" : "Выключить звук"); }); }
  mutes.forEach(b => b.onclick = () => { save.mute = !save.mute; keep(); mute(); Snd.wake(); Snd.tap(); });

  /* ---------- help and the choice of сақа ---------- */
  function pic(name, dye, size) { const c = document.createElement("canvas"); c.width = c.height = size; c.getContext("2d").drawImage(Art.big(name, dye), 0, 0, size, size); return c; }
  function sheet(kind) {
    $("st").textContent = kind === "help" ? "Как играть" : "Ваш сақа"; $("help").hidden = kind !== "help"; $("dyes").hidden = kind === "help"; show("sheet", true);
    if (kind === "help" && !$("poses").children.length) [["alshy", "Алшы", "на гладкий бок, +50 очков"], ["taike", "Тәйке", "на бок с ямкой"], ["buk", "Бүк", "спинкой вверх"], ["shik", "Шік", "на спинку"]].forEach(p => { const d = document.createElement("div"); d.append(pic(p[0], save.dye, 184)); d.insertAdjacentHTML("beforeend", `<b>${p[1]}</b><span>${p[2]}</span>`); $("poses").append(d); });
    if (kind !== "help") { $("dyes").textContent = ""; DYE.forEach(d => { const [id, need, name, run] = d; const b = document.createElement("button"), ok = has(d); b.disabled = !ok; b.className = save.dye === id ? "sel" : ""; b.setAttribute("aria-pressed", save.dye === id); b.append(pic("buk", id, 184)); b.insertAdjacentHTML("beforeend", `<b>${name}</b><span>${ok ? (save.dye === id ? "Выбран" : "Выбрать") : run ? `Дней подряд: ${run}` : `Нужно звёзд: ${need}`}</span>`); b.onclick = () => { save.dye = id; keep(); $("poses").textContent = ""; Snd.tap(); sheet("dyes"); dirty = true; }; $("dyes").append(b); }); $("dyes").insertAdjacentHTML("beforeend", `<p>Сейчас ${streak() ? days(streak()) + " подряд" : "серии нет"}. День засчитывается, если сыграть хотя бы одну игру до конца. Открытый сақа остаётся навсегда.</p>`); }
    $("close").focus({ preventScroll: true });
  }
  $("bhelp").onclick = () => sheet("help"); $("bdye").onclick = () => sheet("dyes"); $("close").onclick = () => show("sheet", false);
  $("sheet").onclick = e => { if (e.target.id === "sheet") show("sheet", false); };

  /* ---------- the loop ---------- */
  let prev = 0;
  function frame(now) {
    requestAnimationFrame(frame); let dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; if (!V) return;
    if (slow > 0) { slow -= dt; dt *= .32; } clock += dt;
    if (mode === "menu") { if (dirty) { Art.hero(g, bg, V.box, save.dye); dirty = false; } return; }
    const busy = !["aim", "done", "net", "hold"].includes(state) || dust.length || floats.length || flash > 0 || jolt > 0 || lesson || M.L.hard && state !== "done" || M.T.movers.length && (state === "aim" || state === "net"); if (!busy && !dirty) return; dirty = false;
    if (state !== "fly") M.T.drift(dt); if (M.L.hard) tick();
    if (state === "fly") fly(dt); else if (state === "back") back(); else if (state === "think") think(); else if (state === "foe") foe(); else if (state === "wait" && clock - t0 > .55) end();
    for (const p of dust) { p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); p.vz -= 90 * dt; p.vx *= 1 - 3 * dt; p.vy *= 1 - 3 * dt; p.l -= dt * 1.9; } dust = dust.filter(p => p.l > 0);
    for (const f of floats) f.l -= dt * (f.big ? .75 : 1.05); floats = floats.filter(f => f.l > 0); flash = Math.max(0, flash - dt * 2.4); jolt = Math.max(0, jolt - dt * 5);
    let hand = null, aim = null;
    if (saka && (state === "aim" || state === "foe" || state === "net")) {
      let a = ang, p = pow;
      if (lesson && !drag && !pow) { const c = (clock - t0) % 2.8, e = Math.max(0, Math.min(1, (c - .5) / 1.1)), q = e * e * (3 - 2 * e); p = q * .66; const o = px(sx, saka.y); hand = { x: o[0] * D, y: (o[1] + 14 + q * Math.min(74, H - o[1] - 34)) * D, k: D }; if (c > 2.3) { p = 0; hand = null; } }
      saka.y = M.T.lineY(M.near) + p * 5; saka.x = sx - Math.sin(a) * p * 5; saka.a = .5 + a * .6;
      aim = { x: sx, y: M.T.lineY(M.near), ang: a, pow: p, reach: p ? 24 + 34 * p : 0.01, spread: spread(p), slope: M.L.slope, blind: !!M.L.hard };
    }
    Art.scene(g, V, bg, { R: M.L.R, bones: M.T.bones.concat(saka || [], ghosts), aim: aim && aim.pow ? aim : null, movers: M.T.movers, dust, floats, flash: flash * .8, hand, wind: M.L.hard && !calm ? M.breeze : 0, time: clock, shake: jolt ? Math.sin(clock * 90) * jolt * 1.6 * D : 0 });
  }

  /*online.js*/

  /* ---------- begin ---------- */
  const m = /^#phone(\d+)$/.exec(location.hash); if (m) { app.style.cssText = `width:${m[1]}px;height:min(100%,${Math.round(m[1] * 1.95)}px);margin:0 auto`; }     // a phone-sized preview on a computer
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const names = Object.keys(ASSETS);
  Promise.all(names.map(n => loadImg(ASSETS[n]))).then(list => {
    const I = {}; names.forEach((n, i) => I[n] = list[i]);
    Art.init((w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }, I, ATLAS);
    const icon = (dye, r, y) => { const c = document.createElement("canvas"); c.width = c.height = 64; const q = c.getContext("2d"); Art.bone(q, 32, 38, 4.6, y, r, 1, dye, 0); return `url(${c.toDataURL()})`; };
    app.style.setProperty("--b", icon("bone", 9, 1.2)); app.style.setProperty("--k", icon("gold", 9, 1.2)); app.style.setProperty("--s", icon("red", 0, .5));
    mute(); const go = d => { if (d && d.save) load(d.save); $("load").remove(); if (d && d.level >= 0 && d.level <= next()) start(d.level); else menu(); if (Online) { Online.arrive(); Online.pull(); } new ResizeObserver(() => { const r = app.getBoundingClientRect(); if (Math.round(r.width) !== W || Math.round(r.height) !== H) measure(); }).observe(app); requestAnimationFrame(frame); };
    const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ save, level: mode === "game" ? level : -1 }));
    if (hot && hot.ready) hot.ready(go); else go(hot && hot.data);
    if (document.fonts && document.fonts.load) document.fonts.load("800 20px Unbounded", "Жақсы").then(() => { dirty = true; }).catch(() => {});
  }).catch(e => { console.error(e); $("load").textContent = "Не удалось загрузить игру. Обновите страницу."; });
}
