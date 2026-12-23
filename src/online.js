/* ---------- playing with friends (only in the site's build; this file sits inside game.js) ----------
     The server (server/asyk.js) plays every throw itself by the same rules, so its word is final. A phone shows its own
     throw at once and the friend's throw from the same four numbers. */
  Online = (() => {
    const API = "https://kzbiskmpmswegnovvpno.supabase.co/functions/v1/asyk", WS = "wss://kzbiskmpmswegnovvpno.supabase.co/realtime/v1/websocket", PUB = "sb_publishable_70M4nR8EGiwH8awft-h70Q_Z0gmhguv";
    const Q = new URLSearchParams(location.search), KEY2 = "asyk-net-1" + (Q.get("me") ? "-" + Q.get("me") : ""), ARENA = Asyk.ARENAS;
    let id = {}; try { id = JSON.parse(localStorage.getItem(KEY2)) || {}; } catch (e) {}
    const keepId = () => { try { localStorage.setItem(KEY2, JSON.stringify(id)); } catch (e) {} };
    if (!/^[a-f0-9]{32}$/.test(id.key || "")) { id.key = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, "0")).join(""); keepId(); }
    addEventListener("storage", e => { if (e.key !== KEY2 || !e.newValue) return; try { const n = JSON.parse(e.newValue); if (!/^[a-f0-9]{32}$/.test(n.key)) return; for (const k in id) if (!(k in n)) delete id[k]; Object.assign(id, n); } catch (x) {} });      // another tab of the same player
    skew = +id.skew || 0;
    let arena = ARENA[id.arena] ? id.arena : "felt", timer = 0, ws = null, beat = 0, asking = false, my = null, when = "today", tab = 0;

    async function call(a, o) {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
      try { const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.assign({ key: id.key, a }, o)), signal: c.signal }); const j = await r.json(); return typeof j.ok === "boolean" && !(r.status >= 500 || r.status === 409 || r.status === 429) ? j : { ok: false, lost: true, busy: true, error: "Сервер занят. Попробуйте ещё раз через минуту" }; }      // the platform answers in its own words when it is overloaded
      catch (e) { return { ok: false, lost: true, error: "Нет связи. Проверьте интернет и попробуйте ещё раз" }; } finally { clearTimeout(t); }
    }
    const rest = ms => new Promise(r => setTimeout(r, ms));
    async function sure(a, o, alive) { for (let i = 0; ; i++) { const r = await call(a, o); if (!r.lost || !alive()) return r; if (mode === "game") say(tr(r.busy ? "Сервер занят, пробую ещё раз" : "Нет связи, пробую ещё раз"), 2500); await rest(Math.min(6000, 1200 + i * 800)); } }

    /* small helper: elements are built from text, never from markup, because names come from other people */
    function el(tag, o, ...kids) { const e = document.createElement(tag); for (const k in o || {}) k === "on" ? e.onclick = o.on : k === "cls" ? e.className = o.cls : k === "text" ? e.textContent = tr(String(o.text)) : /^(placeholder|aria-label)$/.test(k) ? e.setAttribute(k, tr(o[k])) : k in e && typeof o[k] === "boolean" ? e[k] = o[k] : e.setAttribute(k, o[k]); e.append(...kids.filter(Boolean)); return e; }
    let shut = null, cards = 0; const now = () => { const k = cards; return () => k === cards && !$("net").hidden; };
    function card(title, kids, close) { cards++; up = null; delete $("nb").dataset.k; $("nt").textContent = tr(title); $("nb").replaceChildren(...kids.filter(Boolean), el("p", { cls: "err", id: "nerr", role: "alert" })); shut = close || (() => { show("net", false); }); show("net", true); $("net").scrollTop = 0; }
    const oops = t => { const e = $("nerr"); if (e) e.textContent = t ? tr(t) : ""; };
    const leave = () => { menu(); show("net", false); };
    const big = (text, on) => el("button", { cls: "big", text, on }), soft = (text, on) => el("button", { cls: "soft", text, on });
    async function press(b, f) { press1(); oops(""); b.disabled = true; try { await f(); } finally { b.disabled = false; } }
    const act = (b, f) => { b.onclick = () => press(b, f); return b; };
    function nameBox() { const i = el("input", { id: "nname", maxlength: "14", placeholder: "Имя или прозвище", autocomplete: "off" }); i.value = id.name || ""; return [el("label", { for: "nname", text: "Как вас зовут в игре" }), i]; }
    function named() { const v = $("nname").value.replace(/\s+/g, " ").trim(); if (!v) { oops("Напишите имя, чтобы друг вас узнал"); $("nname").focus(); return false; } id.name = v.slice(0, 14); keepId(); return true; }
    function arenas() { const box = el("div", { cls: "ar" }); const draw = () => box.replaceChildren(...Object.keys(ARENA).map(k => el("button", { cls: k, text: ARENA[k].name, "aria-pressed": String(k === arena), on: () => { arena = id.arena = k; keepId(); press1(); draw(); } }))); draw(); return box; }
    const link = (k, c) => location.origin + location.pathname + `?${k}=${c}`;
    function invite(url, text) {
      const say2 = el("p", { cls: "mid", role: "status" }), copy = act(soft("Скопировать ссылку"), async () => { try { await navigator.clipboard.writeText(url); say2.textContent = tr("Ссылка скопирована"); } catch (e) { say2.textContent = url; } });
      const send = navigator.share ? act(soft("Отправить"), async () => { try { await navigator.share({ title: "Асық ату", text: tr(text), url }); } catch (e) {} }) : null;
      return [el("div", { cls: "two" }, copy, send), say2];
    }

    /* ----- duel ----- */
    const HARDTIP = "Без линии прицела, 15 секунд на бросок, ветер, хан за 3 очка и случайные события.", EVTIP = "По ходу игры случается разное, у обоих одинаково: туман, беркут, узкий круг или сильный сақа.", mixing = () => !!id.hard || id.mix !== false, thin = s => ({ x: s.x, ang: s.ang, pow: s.pow, clk: s.clk, cur: s.cur || 0, lob: s.lob ? 1 : 0 }), OPEN = "Партия идёт в таблицу сезона, ваше имя увидят все игроки.";
    function modes(tip, alone) {
      const box = el("div", {}), draw = () => box.replaceChildren(...[el("div", { cls: "seg" }, ...["Обычная", "Сложная"].map((t, i) => el("button", { text: t, "aria-pressed": String(!!id.hard === !!i), on: () => { id.hard = !!i; keepId(); press1(); draw(); } }))),
        el("p", { cls: "ask", text: id.hard ? tr(HARDTIP) + (alone ? "" : " " + tr(OPEN)) : "Видна линия прицела, думать можно сколько угодно." }),
        !id.hard && el("div", { cls: "seg" }, ...["С событиями", "Без событий"].map((t, i) => el("button", { text: t, "aria-pressed": String(mixing() === !i), on: () => { id.mix = !i; keepId(); press1(); draw(); } }))), !id.hard && mixing() && el("p", { cls: "ask", text: EVTIP }), tip && el("p", { cls: "ask", text: tip })].filter(Boolean)); draw(); return box;
    }
    function duel() {
      if (id.room) return back();
      const code = el("input", { id: "ncode", maxlength: "5", placeholder: "Код", autocomplete: "off", autocapitalize: "characters", "aria-label": "Код игры" });
      card("Дуэль", [modes(), el("label", { text: "Арена" }), arenas(), ...nameBox(), el("p", { cls: "gap" }),
        act(big("Позвать друга"), async () => { if (!named()) return; const on = now(), r = await call("create", { name: id.name, arena, hard: !!id.hard, mix: mixing(), fair: 1 }); r.ok ? enter(r.view, on) : on() && oops(r.error); }),
        el("p", { cls: "or", text: "Друг уже прислал код?" }), el("div", { cls: "in" }, code, act(soft("Войти"), async () => { if (named()) await join(code.value); }))]);
    }
    async function join(c, yes) { const on = now(), r = await call("join", { code: String(c).trim().toUpperCase(), name: id.name, hard: !!yes, ev: 1, fair: 1 }); if (r.ok) enter(r.view, on); else if (!on()) return; else if (r.hard) agree(c); else oops(r.error); }
    function agree(c) { const own = $("nt").textContent === tr("Дуэль"); card("Сложная дуэль", [el("p", { text: tr(HARDTIP) + " " + tr("Игра до 8 очков, у второго есть ответный ход.") }), el("p", { text: OPEN }), act(big("Играть"), () => join(c, true)), el("div", { cls: "two" }, soft("Не сейчас", () => { Snd.tap(); show("net", false); }))]); if (own) deeper(duel); }

    /* ----- strong rivals without the network ----- */
    const BOTS = { batyr: { name: "Батыр", sd: 1.3, tries: 27 }, mergen: { name: "Мерген-ата", sd: .8, tries: 40 } };
    function rival(k) { card(tr("Соперник: {0}", tr(BOTS[k].name)), [modes("", true), el("label", { text: "Арена" }), arenas(), el("p", { cls: "gap" }), big("Играть", () => { press1(); fight(k); })]); }
    function fight(k) {
      show("net", false); net = day = null; pane = "solo"; const h = !!id.hard, n = bot && bot.k === k ? bot.n + 1 : 0, first = bot && bot.k === k ? 1 - bot.first : Math.random() < .5 ? 0 : 1, wins = bot && bot.k === k ? bot.wins : [0, 0]; bot = { k, n, first, wins };
      const mix = mixing(); open(Object.assign({}, mix ? Asyk.mixed(arena, h) : h ? Asyk.hard(arena) : ARENA[arena], { curl: true }, BOTS[k]), tr(h ? "Сложная дуэль: {0}" : "Дуэль: {0}", tr(ARENA[arena].name))); Object.assign(bot, { arena, hard: h, mix }); M.seed = Math.floor(Math.random() * 2e9); M.turn = first; M.fair = true; M.air(); hud(); turn(); say((first ? tr("Первым бросает {0}.", foeName()) : tr("Вы бросаете первым.")) + " " + tr(M.L.tip), 5200);
    }
    function botEnd(gift) {
      const win = M.over === "win", b = bot; b.wins[win ? 0 : 1]++; if (win) { save.stat.bots++; keep(); saved(); Snd.win(true); } else Snd.lose();
      card(win ? "Жеңіс! Победа" : tr("Победил {0}", foeName()), [el("div", { cls: "big2", text: `${M.score[0]}:${M.score[1]}` }), el("p", { cls: "mid", text: (M.miss[0] > 2 ? tr("Время вышло три раза подряд.") + " " : "") + tr("Счёт партий: {0}:{1}", ...b.wins) }), gift && el("p", { cls: "mid", text: gift }), modes("", true), el("label", { text: "Арена для новой партии" }), arenas(),
        big("Ещё партию", () => { Snd.tap(); fight(b.k); }), el("div", { cls: "two" }, soft("Закончить", () => { Snd.tap(); leave(); }))], leave);
    }

    /* ----- the season: points of hard duels, a new table every month ----- */
    const RANKS = [[0, "Новичок", ""], [30, "Шәкірт", "ученик"], [80, "Ойыншы", "игрок"], [140, "Шебер", "мастер"], [230, "Мерген", "меткий стрелок"]], rank = p => RANKS.filter(x => x[0] <= (p || 0)).length - 1;
    const MONTH = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"], points = n => `${n} ${plural(n, "очко", "очка", "очков")}`;
    const ahead = p => { const r = RANKS[rank(p) + 1]; return r ? tr("До звания «{0}» ещё {1}.", tr(r[1]), points(r[0] - p)) : tr("Это высшее звание."); };
    let was = false;
    async function season() { card("Сезон", [el("p", { text: "Загружаю…" })]); const on = now(), r = await call("season"); if (!on()) return; if (!r.ok) return oops(r.error); was = false; table(r.season); }
    function table(q) {
      const list = was ? q.before : q.top, name = m => tr(MONTH[+m.slice(5) - 1]), me = RANKS[rank(q.points)];
      card(tr("Сезон: {0}", name(q.month)), [el("div", { cls: "big2", text: me[1] }), el("p", { cls: "mid", text: `${points(q.points)}${q.duels ? ", " + tr("место {0}", q.place) : ""}. ${ahead(q.points)}` }),
        el("div", { cls: "seg" }, ...[name(q.month), name(q.was)].map((t, i) => el("button", { text: t[0].toUpperCase() + t.slice(1), "aria-pressed": String(was === !!i), on: () => { Snd.tap(); was = !!i; table(q); } }))),
        list.length ? el("ul", {}, ...list.map((p, i) => el("li", { cls: p.me ? "me" : "" }, el("i", { text: String(1 + list.filter(z => z.points > p.points).length) }), el("span", { text: p.name + (p.me ? ` (${tr("вы")})` : "") }), el("em", { text: RANKS[rank(p.points)][1] }), el("b", { text: String(p.points) })))) : el("p", { cls: "mid gap", text: was ? "В прошлом месяце партий не было." : "Пока никто не сыграл. Станьте первым!" }),
        el("p", { cls: "gap" }), big("Сложная дуэль", () => { Snd.tap(); id.hard = true; keepId(); duel(); deeper(season); }),
        el("p", { cls: "or ask", text: tr("Очки приносит победа над другом в сложной дуэли: чем сильнее соперник, тем больше. За поражение снимается вдвое меньше. С одним и тем же соперником считаются {0} партий в день, партии с ботами не считаются. Первого числа счёт начинается заново.", q.pair) }),
        el("p", { cls: "ask", text: tr("Звания: {0}.", RANKS.slice(1).map(x => save.lang === "kk" ? `${tr(x[1])} ${x[0]}+` : `${x[1]} (${x[2]}) от ${x[0]}`).join(", ")) })]);
    }
    function gained(tag) {                               // fills itself when the server has counted the points
      const p = el("p", { cls: "mid", role: "status", text: "Считаю очки сезона…" });
      (async () => {
        await rest(500); const r = await call("season"); if (!r.ok) { p.textContent = tr("Очки сезона появятся, когда будет связь."); return; } const q = r.season, l = q.last;
        if (!l || l.tag !== tag) { p.textContent = tr("Партия не идёт в сезон: она слишком короткая или сегодня с этим соперником уже сыграно {0}.", q.pair); return; }
        p.textContent = `${l.d > 0 ? "+" : l.d ? "−" : ""}${points(Math.abs(l.d))}, ${tr("всего {0}", q.points)}. ${rank(q.points) > rank(q.points - l.d) ? tr("Новое звание: {0}!", tr(RANKS[rank(q.points)][1])) : `${tr("Звание: {0}.", tr(RANKS[rank(q.points)][1]))} ${ahead(q.points)}`}`;
      })(); return p;
    }
    async function back() { card("Дуэль", [el("p", { text: "Ищу вашу игру…" })]); const on = now(), r = await call("state", { code: id.room }); if (!on()) return; if (r.ok && r.view.phase !== "left") return enter(r.view); if (r.lost) return oops(r.error); id.room = null; keepId(); duel(); }
    function enter(v, on) { if (!v.cup) { id.room = v.code; keepId(); } if (on && !on()) return; pane = "pals"; net = { code: v.code, me: v.me, foe: "", round: 0, done: 0, v: -1, view: null, sending: false }; wire(); sync(v); }
    function forget() { const c = net ? net.code : id.room; id.room = null; keepId(); if (c) call("leave", { code: c }); }
    function close() { clearTimeout(timer); clearInterval(beat); if (ws) { const w = ws; ws = null; w.onclose = null; try { w.close(); } catch (e) {} } }
    function wire() {
      close(); const n = net; n.live = false; poll(2500); if (!window.WebSocket) return;
      try { ws = new WebSocket(`${WS}?apikey=${encodeURIComponent(PUB)}&vsn=1.0.0`); } catch (e) { return; }
      const w = ws, send = (topic, event, payload) => { if (w.readyState === 1) w.send(JSON.stringify({ topic, event, payload, ref: "1" })); };
      w.onopen = () => { send(`realtime:asyk-${n.code}`, "phx_join", { config: { broadcast: { self: false, ack: false }, presence: { key: "" }, private: false } }); clearInterval(beat); beat = setInterval(() => send("phoenix", "heartbeat", {}), 25000); };
      w.onmessage = e => { try { const m = JSON.parse(e.data), p = m.payload || {}; if (m.event === "phx_reply" && p.status === "ok" && /^realtime:/.test(m.topic)) n.live = true; if (m.event === "broadcast" && !(p.payload && p.payload.v <= n.v)) ask(); } catch (x) {} };
      w.onclose = () => { if (ws === w) { ws = null; n.live = false; setTimeout(() => { if (net === n && !ws) wire(); }, 4000); } };
    }
    function poll(ms) { clearTimeout(timer); timer = setTimeout(async () => { if (!document.hidden) await ask(); if (net) poll(net.live ? net.until ? 7000 : 15000 : state === "aim" || state === "done" ? 8000 : net.until ? 2000 : 3000); }, ms); }
    async function ask() { if (!net || asking || net.sending) return; asking = true; const n = net, r = await call("state", { code: n.code }); asking = false; if (net !== n) return; if (r.ok) sync(r.view); else if (!r.lost) { id.room = null; keepId(); menu(); card("Дуэль", [el("p", { text: "Эта игра уже закончилась." }), big("Новая дуэль", duel)]); } }
    document.addEventListener("visibilitychange", () => { if (!document.hidden && net) { ask(); if (!ws) wire(); } });

    function sync(v) {
      if (!net || v.code !== net.code || v.v < net.v) return; const fresh = v.v > net.v; net.v = v.v; net.view = v; net.me = v.me; net.until = v.wait == null ? null : Date.now() + v.wait; const f = v.p[1 - v.me]; if (f) { net.foe = f.name; if (net.on !== f.on && net.round) { net.on = f.on; if (!f.on && state === "net") say(tr(v.hard ? "{0} не в сети. Три пропуска подряд, и победа ваша" : "{0} не в сети. Игра подождёт", f.name), 6000); } }
      if (v.phase === "wait") { if (fresh) v.cup ? meet(v) : lobby(v); return; }
      if (v.phase === "left" && v.cup) { const n = net; close(); menu(); openCup(v.cup, tr(v.left === v.me ? "Матч закончен, дальше проходит {0}." : "{0} выбывает, вы проходите дальше.", n.foe)); return; }
      if (v.phase === "left") { if (v.left === v.me) return; id.room = null; keepId(); const n = net; close(); menu(); card("Дуэль закончилась", [el("p", { text: tr(v.gone ? "{0} выходит из игры, победа ваша." : "{0} выходит из игры.", n.foe) + " " + tr("Счёт партий: {0}:{1}", v.wins[v.me], v.wins[1 - v.me]) }), v.gone && gained(`${v.code}-${v.round}`), v.gone && (g => g && el("p", { cls: "mid", text: g }))(played()), big("Новая дуэль", duel)]); return; }
      if (["fly", "foe", "back", "wait"].includes(state) && mode === "game" && net.round) return;      // next() looks again when the throw has ended
      if (v.round !== net.round) return deal(v); if (state === "aim" && v.shots.length > net.done) { drag = null; pow = 0; state = "net"; show("left", false); show("right", false); } pump();      // the clock ran out while this phone was away
    }
    function lobby(v) {
      card("Ждём друга", [el("p", { cls: "mid", text: `${tr(v.hard ? "Сложная дуэль" : v.mix ? "Дуэль с событиями" : "Обычная дуэль")}, ${tr("арена: {0}", tr(ARENA[v.arena].name))}. ${tr("Отправьте другу ссылку или код:")}` }), el("div", { cls: "code", text: v.code }), ...invite(link("d", v.code), v.hard ? "Сыграем в асыки? Заходи в сложную дуэль" : "Сыграем в асыки? Заходи в дуэль"), el("p", { cls: "mid", text: "Игра начнётся сама, когда друг зайдёт. Эту страницу не закрывайте." }), soft("Отменить игру", () => { Snd.tap(); forget(); leave(); })], leave);
    }
    const rules = v => v.mix ? Asyk.mixed(v.arena, v.hard) : v.hard ? Asyk.hard(v.arena) : ARENA[v.arena];
    function deal(v) {                                   // a new round, or coming back into a running one
      show("net", false); net.round = v.round; net.done = v.shots.length; net.sending = false; open(rules(v), tr(v.cup ? "Турнир: {0}" : v.hard ? "Сложная дуэль: {0}" : "Дуэль: {0}", tr(ARENA[v.arena].name))); M.turn = v.first; if (v.shots.length || v.hard || v.mix || v.m.fair) M.load(v.m); hud();
      if (M.over) { state = "wait"; t0 = clock; } else { turn(); if (!v.shots.length) say((M.turn === net.me ? tr("Вы бросаете первым.") : tr("Первым бросает {0}.", net.foe)) + " " + (v.hard ? tr("Звание соперника: {0}.", tr(RANKS[rank(v.p[1 - v.me].pts)][1])) + " " : "") + tr(M.L.tip), 5500); }
    }
    function pump() { const v = net.view; if (state !== "net" || v.round !== net.round || v.shots.length <= net.done) return; const s = v.shots[net.done++];
      if (s.late) { M.pass(); hud(); next(); if (!M.over) say(s.w === net.me ? tr("Время вышло, ход переходит") : tr("{0} не успевает бросить", net.foe), 2600); return; } ai = { a: s, x0: sx }; M.T.clk = Math.max(0, s.clk - .85); $("say").classList.remove("on"); state = "foe"; t0 = clock; dirty = true; }
    async function sent(s) {
      const n = net, k = n.done++; n.sending = true; const shot = thin(s), r = await sure("shot", { code: n.code, round: n.round, n: k, shot, fair: 1 }, () => net === n); if (net !== n) return;
      n.sending = false; if (r.ok) sync(r.view); else { n.round = 0; ask(); } if (state === "hold") next();
    }
    async function late() {                              // the 15 seconds are over: ask the server to pass the turn
      const n = net; if (!n || n.sending || Date.now() - (n.lateAt || 0) < 2500) return; n.lateAt = Date.now(); const r = await call("late", { code: n.code, round: n.round, n: n.done }); if (net === n && r.ok) sync(r.view);
    }
    function next() {
      const v = net.view; if (net.sending) { state = "hold"; return; }
      if (v.round === net.round && v.shots.length === net.done) { const a = M.dump(), b = v.m; if (a.alive.join() !== b.alive.join() || a.score.join() !== b.score.join() || a.turn !== b.turn || a.near !== b.near || a.over !== b.over) { if (!v.hard) console.warn("asyk: match reloaded from the server"); M = new Match(rules(v)); M.log = []; M.turn = v.first; M.load(b); dress(); const z = v.shots[v.shots.length - 1]; if (z && z.late && z.w === net.me) { turn(); say(tr("Время вышло, бросок не засчитан")); return; } } }
      if (M.over) { state = "wait"; t0 = clock; return; } if (v.round !== net.round) return deal(v); turn(); pump();
    }
    function duelEnd(gift) {
      const v = net.view, w = v.wins, win = (M.over === "win" ? 0 : 1) === net.me; if (v.round !== net.round && v.phase === "play") return deal(v); win ? Snd.win() : Snd.lose(); setTimeout(fresh, 700, true); if (v.cup) return cupEnd(v, win, gift);
      card(win ? "Жеңіс! Победа" : tr("Победил {0}", net.foe), [el("div", { cls: "big2", text: `${M.score[net.me]}:${M.score[1 - net.me]}` }), el("p", { cls: "mid", text: (M.miss.some(x => x > 2) ? tr(win ? "Соперник три раза подряд не успел бросить." : "Время вышло три раза подряд.") + " " : "") + tr("Счёт партий: {0}:{1}", w[net.me], w[1 - net.me]) }), v.hard && gained(`${v.code}-${net.round}`), gift && el("p", { cls: "mid", text: gift }), el("label", { text: "Арена для новой партии" }), arenas(),
        act(big("Ещё партию"), async () => { const n = net, r = await call("again", { code: n.code, arena, fair: 1 }); if (net !== n) return; r.ok ? sync(r.view) : oops(r.error); }), el("div", { cls: "two" }, soft("Закончить дуэль", () => { Snd.tap(); forget(); leave(); }))], leave);
      arena = v.arena; $("nb").querySelectorAll(".ar button").forEach(b => b.setAttribute("aria-pressed", String(b.className === arena)));
    }

    /* ----- level of the day and the friends' table ----- */
    const MON = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"], date = d => `${+d.slice(8)} ${tr(MON[+d.slice(5, 7) - 1])}`;
    const tries = n => n === 1 ? "Осталась 1 попытка" : n ? tr("Осталось попыток: {0}", n) : "Попытки на сегодня кончились, завтра новый уровень";
    let by = "solo";                                     // the same day seen from two sides: my attempts, or the friends' table
    async function daily(side) { by = side; card(side === "pals" ? "Таблица друзей" : "Уровень дня", [el("p", { text: "Загружаю…" })]); const on = now(); await flush(); const r = await call("me", id.name ? { name: id.name } : {}); if (!on()) return; if (!r.ok) return oops(r.error); my = r.me; board(); }
    async function flush() { const p = id.wait; if (!p) return null; const r = await call("done", p); if (r.lost) return r; id.wait = null; keepId(); return r; }
    function rows() {
      const t = my.tables[Math.min(tab, my.tables.length - 1)], list = when === "today" ? t.today : t.before;
      return el("ul", {}, ...list.map((p, i) => el("li", { cls: p.me ? "me" : "" }, el("i", { text: p.best == null ? "" : String(1 + list.filter(q => q.best > p.best).length) }), el("span", { text: p.name + (p.me ? ` (${tr("вы")})` : "") }), p.best == null ? el("em", { text: when === "today" ? "ещё без результата" : "без результата" }) : el("b", { text: String(p.best) }))));
    }
    function board(res) {
      const left = my.max - my.tries, pals = by === "pals", play = left > 0 ? act(big(my.tries ? "Ещё попытка" : pals ? "Играть уровень дня" : "Играть"), begin) : null, kids = [];
      if (res) kids.push(el("div", { cls: "big2", text: String(res.points) }), el("p", { cls: "mid", text: tr("Выбито {0} из {1}.", res.out, Asyk.daily(res.day).set.length) + " " + tr("Ваш лучший результат сегодня: {0}", my.best || 0) }), res.gift && el("p", { cls: "mid", text: res.gift }));
      else if (pals) kids.push(el("p", { text: "Каждый день новый уровень, один на всех. В таблице видно, кто выбил больше." }));
      else kids.push(el("p", { text: `${date(my.day)}. ${tr("У всех один и тот же уровень: 5 бросков, чем больше асыков, тем больше очков.")}${my.best != null ? " " + tr("Ваш лучший результат сегодня: {0}", my.best) : ""}` }));
      if (!pals) kids.push(play, el("p", { cls: "mid gap", text: tries(left) }), soft("Таблица друзей", () => { Snd.tap(); by = "pals"; board(); deeper(() => { by = "solo"; board(res); }); }));
      else if (my.tables.length) {
        const t = my.tables[tab = Math.min(tab, my.tables.length - 1)], seg = (items, cur, on) => el("div", { cls: "seg" }, ...items.map((x, i) => el("button", { text: x, "aria-pressed": String(i === cur), on: () => { const f = up; Snd.tap(); on(i); board(res); if (f) deeper(f); } })));
        if (my.tables.length > 1) kids.push(seg(my.tables.map((x, i) => tr("Таблица {0}", i + 1)), tab, i => { tab = i; }));
        kids.push(seg(["Сегодня", "Вчера"], when === "today" ? 0 : 1, i => { when = i ? "before" : "today"; }), rows(), el("p", { cls: "mid gap", text: tr("Код таблицы: {0}. Кто откроет ссылку, попадёт в неё.", t.code) }), ...invite(link("t", t.code), "Заходи в нашу таблицу по асыкам, сравним, кто больше выбьет"));
      } else kids.push(el("p", { cls: "or", text: "Соревнуйтесь с друзьями: создайте таблицу и отправьте им ссылку." }));
      if (pals && !my.tables.length) kids.push(...nameBox(), el("div", { cls: "two" }, act(soft("Создать таблицу"), async () => { if (!named()) return; const r = await call("table", { name: id.name }); if (!r.ok) return oops(r.error); my = r.me; tab = my.tables.length - 1; board(res); })), el("p", { cls: "or", text: "Есть код от друга?" }), codeBox());
      if (pals) kids.push(el("p", { cls: "gap" }), play, el("p", { cls: "mid gap", text: tries(left) }));
      card(res ? "Результат" : pals ? "Таблица друзей" : "Уровень дня", kids, () => { show("net", false); if (mode !== "menu") menu(); });
    }
    function codeBox() { const i = el("input", { id: "tcode", maxlength: "5", placeholder: "Код таблицы", autocomplete: "off", "aria-label": "Код таблицы" }); return el("div", { cls: "in" }, i, act(soft("Войти"), async () => { if (named()) await intoTable(i.value); })); }
    async function intoTable(c) { c = String(c).trim().toUpperCase(); const r = await call("enter", { code: c, name: id.name }); if (!r.ok) return oops(r.error); my = r.me; by = pane = "pals"; if (mode === "menu") menu(); show("net", true); tab = Math.max(0, my.tables.findIndex(t => t.code === r.code)); when = "today"; board(); }
    async function begin() { const r = await call("begin"); if (!r.ok) return oops(r.error); if (mode !== "menu" && !day) return; show("net", false); net = null; pane = by; open(Asyk.daily(r.day), tr("Уровень дня, {0}", date(r.day))); day = { day: r.day, n: r.n, shots: [] }; hud(); turn(); say(tr(M.L.tip), 5200); }
    async function dayEnd(gift) {
      M.points ? Snd.win() : Snd.lose(); id.wait = { day: day.day, n: day.n, shots: day.shots.map(thin) }; keepId(); const res = { day: day.day, points: M.points, out: M.score[0], gift };
      card("Результат", [el("div", { cls: "big2", text: String(res.points) }), el("p", { cls: "mid", text: "Сохраняю результат…" })], leave); store(res);
    }
    async function store(res) {
      const on = now(), r = await flush(); if (!on()) return; if (r && r.ok) { fresh(true); my = r.me; return board(Object.assign(res, { points: r.points, out: r.out })); }
      if (r && r.lost) { card("Результат", [el("div", { cls: "big2", text: String(res.points) }), el("p", { cls: "mid", text: "Результат пока только на этом устройстве." }), act(big("Сохранить ещё раз"), () => store(res))], leave); return oops(r.error); }
      const m = await call("me", {}); if (m.ok) { my = m.me; board(); if (r) oops(r.error); } else oops(m.error);
    }

/*cabinet.js*/
    /* ----- invitations and stars brought from the first page ----- */
    function arrive() {
      const st = /^#s=([0-3]{24,48})([a-z]*)$/.exec(location.hash), d = Q.get("d"), t = Q.get("t"), q = Q.get("c"); if (st) { load({ stars: [...st[1]].map(Number), dye: st[2], mute: save.mute }); keep(); page = -1; menu(); }
      if (st || d || t || q) try { history.replaceState(history.state, "", location.pathname + (Q.get("me") ? "?me=" + Q.get("me") : "")); } catch (e) {}
      if (d && d.toUpperCase() !== id.room) card("Вас зовут в дуэль", [...nameBox(), el("p", { cls: "gap", text: "Бросаете по очереди. Кто первым выбьет 8 асыков, тот победил." }), act(big("Играть"), async () => { if (named()) await join(d); })]);
      else if (d) duel(); else if (q) called(q); else if (t) card("Вас зовут в таблицу", [...nameBox(), el("p", { cls: "gap", text: "Каждый день новый уровень, один на всех. В таблице видно, кто выбил больше." }), act(big("Войти в таблицу"), async () => { if (named()) await intoTable(t); })]);
    }
    for (const [b, f] of [["bduel", duel], ["bday", () => daily("solo")], ["btab", () => daily("pals")], ["bbat", () => rival("batyr")], ["bmer", () => rival("mergen")], ["bsea", season], ["bcup", tourney]]) $(b).onclick = () => { press1(); f(); };
    $("nx").onclick = () => { Snd.tap(); shut(); }; $("tcoin").hidden = false; $("tcoin").onclick = () => $("bdye").click();
    return { sent, next, late, botEnd, duelEnd, dayEnd, close, arrive, saved, pull, chips, fresh, tell, buy, today, shut: () => shut() };
  })();
