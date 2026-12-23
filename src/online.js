/* ---------- playing with friends (only in the site's build; this file sits inside game.js) ----------
     The server (server/asyk.js) plays every throw itself by the same rules, so its word is final. A phone shows its own
     throw at once and the friend's throw from the same four numbers. */
  Online = (() => {
    const API = "https://kzbiskmpmswegnovvpno.supabase.co/functions/v1/asyk", WS = "wss://kzbiskmpmswegnovvpno.supabase.co/realtime/v1/websocket", PUB = "sb_publishable_70M4nR8EGiwH8awft-h70Q_Z0gmhguv";
    const Q = new URLSearchParams(location.search), KEY2 = "asyk-net-1" + (Q.get("me") ? "-" + Q.get("me") : ""), ARENA = Asyk.ARENAS;
    let id = {}; try { id = JSON.parse(localStorage.getItem(KEY2)) || {}; } catch (e) {}
    const keepId = () => { try { localStorage.setItem(KEY2, JSON.stringify(id)); } catch (e) {} };
    if (!/^[a-f0-9]{32}$/.test(id.key || "")) { id.key = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, "0")).join(""); keepId(); }
    let arena = ARENA[id.arena] ? id.arena : "felt", timer = 0, ws = null, beat = 0, asking = false, my = null, when = "today", tab = 0;

    async function call(a, o) {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
      try { const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.assign({ key: id.key, a }, o)), signal: c.signal }); return await r.json(); }
      catch (e) { return { ok: false, lost: true, error: "Нет связи. Проверьте интернет и попробуйте ещё раз" }; } finally { clearTimeout(t); }
    }
    const rest = ms => new Promise(r => setTimeout(r, ms));
    async function sure(a, o, alive) { for (let i = 0; ; i++) { const r = await call(a, o); if (!r.lost || !alive()) return r; if (mode === "game") say("Нет связи, пробую ещё раз", 2500); await rest(Math.min(6000, 1200 + i * 800)); } }

    /* small helper: elements are built from text, never from markup, because names come from other people */
    function el(tag, o, ...kids) { const e = document.createElement(tag); for (const k in o || {}) k === "on" ? e.onclick = o.on : k === "cls" ? e.className = o.cls : k === "text" ? e.textContent = o.text : k in e && typeof o[k] === "boolean" ? e[k] = o[k] : e.setAttribute(k, o[k]); e.append(...kids.filter(Boolean)); return e; }
    let shut = null;
    function card(title, kids, close) { $("nt").textContent = title; $("nb").replaceChildren(...kids.filter(Boolean), el("p", { cls: "err", id: "nerr", role: "alert" })); shut = close || (() => { show("net", false); }); show("net", true); $("net").scrollTop = 0; }
    const oops = t => { const e = $("nerr"); if (e) e.textContent = t || ""; };
    const big = (text, on) => el("button", { cls: "big", text, on }), soft = (text, on) => el("button", { cls: "soft", text, on });
    async function press(b, f) { Snd.wake(); Snd.tap(); oops(""); b.disabled = true; try { await f(); } finally { b.disabled = false; } }
    const act = (b, f) => { b.onclick = () => press(b, f); return b; };
    function nameBox() { const i = el("input", { id: "nname", maxlength: "14", placeholder: "Имя или прозвище", autocomplete: "off" }); i.value = id.name || ""; return [el("label", { for: "nname", text: "Как вас зовут в игре" }), i]; }
    function named() { const v = $("nname").value.replace(/\s+/g, " ").trim(); if (!v) { oops("Напишите имя, чтобы друг вас узнал"); $("nname").focus(); return false; } id.name = v.slice(0, 14); keepId(); return true; }
    function arenas() { const box = el("div", { cls: "ar" }); const draw = () => box.replaceChildren(...Object.keys(ARENA).map(k => el("button", { cls: k, text: ARENA[k].name, "aria-pressed": String(k === arena), on: () => { arena = id.arena = k; keepId(); Snd.wake(); Snd.tap(); draw(); } }))); draw(); return box; }
    const link = (k, c) => location.origin + location.pathname + `?${k}=${c}`;
    function invite(url, text) {
      const say2 = el("p", { cls: "mid", role: "status" }), copy = act(soft("Скопировать ссылку"), async () => { try { await navigator.clipboard.writeText(url); say2.textContent = "Ссылка скопирована"; } catch (e) { say2.textContent = url; } });
      const send = navigator.share ? act(soft("Отправить"), async () => { try { await navigator.share({ title: "Асық ату", text, url }); } catch (e) {} }) : null;
      return [el("div", { cls: "two" }, copy, send), say2];
    }

    /* ----- duel ----- */
    function duel() {
      if (id.room) return back();
      const code = el("input", { id: "ncode", maxlength: "5", placeholder: "Код", autocomplete: "off", autocapitalize: "characters", "aria-label": "Код игры" });
      card("Дуэль с другом", [...nameBox(), el("label", { cls: "gap", text: "Арена" }), arenas(),
        act(big("Создать игру"), async () => { if (!named()) return; const r = await call("create", { name: id.name, arena }); r.ok ? enter(r.view) : oops(r.error); }),
        el("p", { cls: "or", text: "Друг уже прислал код?" }), el("div", { cls: "in" }, code, act(soft("Войти"), async () => { if (named()) await join(code.value); }))]);
    }
    async function join(c) { const r = await call("join", { code: String(c).trim().toUpperCase(), name: id.name }); r.ok ? enter(r.view) : oops(r.error); }
    async function back() { card("Дуэль с другом", [el("p", { text: "Ищу вашу игру…" })]); const r = await call("state", { code: id.room }); if (r.ok && r.view.phase !== "left") return enter(r.view); if (r.lost) return oops(r.error); id.room = null; keepId(); duel(); }
    function enter(v) { id.room = v.code; keepId(); net = { code: v.code, me: v.me, foe: "", round: 0, done: 0, v: -1, view: null, sending: false }; wire(); sync(v); }
    function forget() { const c = net ? net.code : id.room; id.room = null; keepId(); if (c) call("leave", { code: c }); }
    function close() { clearTimeout(timer); clearInterval(beat); if (ws) { const w = ws; ws = null; w.onclose = null; try { w.close(); } catch (e) {} } }
    function wire() {
      close(); const n = net; poll(2500); if (!window.WebSocket) return;
      try { ws = new WebSocket(`${WS}?apikey=${encodeURIComponent(PUB)}&vsn=1.0.0`); } catch (e) { return; }
      const w = ws, send = (topic, event, payload) => { if (w.readyState === 1) w.send(JSON.stringify({ topic, event, payload, ref: "1" })); };
      w.onopen = () => { send(`realtime:asyk-${n.code}`, "phx_join", { config: { broadcast: { self: false, ack: false }, presence: { key: "" }, private: false } }); clearInterval(beat); beat = setInterval(() => send("phoenix", "heartbeat", {}), 25000); };
      w.onmessage = e => { try { if (JSON.parse(e.data).event === "broadcast") ask(); } catch (x) {} };
      w.onclose = () => { if (ws === w) { ws = null; setTimeout(() => { if (net === n && !ws) wire(); }, 4000); } };
    }
    function poll(ms) { clearTimeout(timer); timer = setTimeout(async () => { if (!document.hidden) await ask(); if (net) poll(state === "aim" || state === "done" ? 8000 : 3000); }, ms); }
    async function ask() { if (!net || asking) return; asking = true; const n = net, r = await call("state", { code: n.code }); asking = false; if (net !== n) return; if (r.ok) sync(r.view); else if (!r.lost) { id.room = null; keepId(); menu(); card("Дуэль с другом", [el("p", { text: "Эта игра уже закончилась." }), big("Новая дуэль", duel)]); } }
    document.addEventListener("visibilitychange", () => { if (!document.hidden && net) { ask(); if (!ws) wire(); } });

    function sync(v) {
      if (!net || v.code !== net.code || v.v < net.v) return; const fresh = v.v > net.v; net.v = v.v; net.view = v; net.me = v.me; const f = v.p[1 - v.me]; if (f) { net.foe = f.name; if (net.on !== f.on && net.round) { net.on = f.on; if (!f.on && state === "net") say(`${f.name} не в сети. Игра подождёт`, 6000); } }
      if (v.phase === "wait") { if (fresh) lobby(v); return; }
      if (v.phase === "left") { if (v.left === v.me) return; id.room = null; keepId(); const n = net; close(); menu(); card("Дуэль закончилась", [el("p", { text: `Игрок ${n.foe} вышел из игры. Счёт партий ${v.wins[v.me]}:${v.wins[1 - v.me]}.` }), big("Новая дуэль", duel)]); return; }
      if (["fly", "foe", "back", "wait"].includes(state) && mode === "game" && net.round) return;      // next() looks again when the throw has ended
      if (v.round !== net.round) return deal(v); pump();
    }
    function lobby(v) {
      card("Ждём друга", [el("p", { cls: "mid", text: `Арена: ${ARENA[v.arena].name}. Отправьте другу ссылку или код:` }), el("div", { cls: "code", text: v.code }), ...invite(link("d", v.code), "Сыграем в асыки? Заходи в дуэль"), el("p", { cls: "mid", text: "Игра начнётся сама, когда друг зайдёт. Эту страницу не закрывайте." }), soft("Отменить игру", () => { Snd.tap(); forget(); menu(); show("net", false); })], () => { menu(); show("net", false); });
    }
    function deal(v) {                                   // a new round, or coming back into a running one
      show("net", false); net.round = v.round; net.done = v.shots.length; net.sending = false; open(ARENA[v.arena], `Дуэль: ${ARENA[v.arena].name}`); M.turn = v.first; if (v.shots.length) M.load(v.m); hud();
      if (M.over) { state = "wait"; t0 = clock; } else { turn(); if (!v.shots.length) say(M.turn === net.me ? "Вы бросаете первым номером. " + M.L.tip : `Первым номером бросает ${net.foe}. ` + M.L.tip, 5500); }
    }
    function pump() { const v = net.view; if (state !== "net" || v.round !== net.round || v.shots.length <= net.done) return; const s = v.shots[net.done++]; ai = { a: s, x0: sx }; M.T.clk = Math.max(0, s.clk - .85); $("say").classList.remove("on"); state = "foe"; t0 = clock; dirty = true; }
    async function sent(s) {
      const n = net, k = n.done++; n.sending = true; const shot = { x: s.x, ang: s.ang, pow: s.pow, clk: s.clk }, r = await sure("shot", { code: n.code, round: n.round, n: k, shot }, () => net === n); if (net !== n) return;
      n.sending = false; if (r.ok) sync(r.view); else { n.round = 0; ask(); } if (state === "hold") next();
    }
    function next() {
      const v = net.view; if (net.sending) { state = "hold"; return; }
      if (v.round === net.round && v.shots.length === net.done) { const a = M.dump(), b = v.m; if (a.alive.join() !== b.alive.join() || a.score.join() !== b.score.join() || a.turn !== b.turn || a.near !== b.near || a.over !== b.over) { console.warn("asyk: match reloaded from the server"); M = new Match(ARENA[v.arena]); M.turn = v.first; M.load(b); dress(); } }
      if (M.over) { state = "wait"; t0 = clock; return; } if (v.round !== net.round) return deal(v); turn(); pump();
    }
    function duelEnd() {
      const v = net.view, win = (M.over === "win" ? 0 : 1) === net.me; if (v.round !== net.round && v.phase === "play") return deal(v); win ? Snd.win() : Snd.lose();
      const w = v.phase === "over" ? v.wins : v.wins; card(win ? "Жеңіс! Победа" : `Победил игрок ${net.foe}`, [el("div", { cls: "big2", text: `${M.score[net.me]}:${M.score[1 - net.me]}` }), el("p", { cls: "mid", text: `Счёт партий: ${w[net.me]}:${w[1 - net.me]}` }), el("label", { text: "Арена для новой партии" }), arenas(),
        act(big("Ещё партию"), async () => { const n = net, r = await call("again", { code: n.code, arena }); if (net !== n) return; r.ok ? sync(r.view) : oops(r.error); }), el("div", { cls: "two" }, soft("Закончить дуэль", () => { Snd.tap(); forget(); menu(); show("net", false); }))], () => { menu(); show("net", false); });
      arena = v.arena; $("nb").querySelectorAll(".ar button").forEach(b => b.setAttribute("aria-pressed", String(b.className === arena)));
    }

    /* ----- level of the day and the friends' table ----- */
    const MON = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"], date = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`;
    const tries = n => n === 1 ? "Осталась 1 попытка" : n ? `Осталось ${n} попытки` : "Попытки на сегодня кончились, завтра новый уровень";
    async function daily() { card("Уровень дня", [el("p", { text: "Загружаю…" })]); await flush(); const r = await call("me", id.name ? { name: id.name } : {}); if ($("net").hidden) return; if (!r.ok) return oops(r.error); my = r.me; board(); }
    async function flush() { const p = id.wait; if (!p) return null; const r = await call("done", p); if (r.lost) return r; id.wait = null; keepId(); return r; }
    function rows() {
      const t = my.tables[Math.min(tab, my.tables.length - 1)], list = when === "today" ? t.today : t.before;
      return el("ul", {}, ...list.map((p, i) => el("li", { cls: p.me ? "me" : "" }, el("i", { text: p.best == null ? "" : String(1 + list.filter(q => q.best > p.best).length) }), el("span", { text: p.name + (p.me ? " (вы)" : "") }), p.best == null ? el("em", { text: when === "today" ? "ещё без результата" : "без результата" }) : el("b", { text: String(p.best) }))));
    }
    function board(res) {
      const left = my.max - my.tries, play = left > 0 ? act(big(my.tries ? "Ещё попытка" : "Играть"), begin) : null, kids = [];
      if (res) kids.push(el("div", { cls: "big2", text: String(res.points) }), el("p", { cls: "mid", text: `Выбито ${res.out} из ${Asyk.daily(res.day).set.length}. Ваш лучший результат сегодня: ${my.best || 0}` }));
      else kids.push(el("p", { text: `${date(my.day)}. У всех один и тот же уровень: 5 бросков, чем больше асыков, тем больше очков.${my.best != null ? ` Ваш лучший результат: ${my.best}.` : ""}` }));
      kids.push(play, el("p", { cls: "mid gap", text: tries(left) }));
      if (my.tables.length) {
        const t = my.tables[tab = Math.min(tab, my.tables.length - 1)], seg = (items, cur, on) => el("div", { cls: "seg" }, ...items.map((x, i) => el("button", { text: x, "aria-pressed": String(i === cur), on: () => { Snd.tap(); on(i); board(res); } })));
        if (my.tables.length > 1) kids.push(seg(my.tables.map((x, i) => `Таблица ${i + 1}`), tab, i => { tab = i; }));
        kids.push(seg(["Сегодня", "Вчера"], when === "today" ? 0 : 1, i => { when = i ? "before" : "today"; }), rows(), el("p", { cls: "mid gap", text: `Код таблицы: ${t.code}. Кто откроет ссылку, попадёт в неё.` }), ...invite(link("t", t.code), "Заходи в нашу таблицу по асыкам, сравним, кто больше выбьет"));
      } else kids.push(el("p", { cls: "or", text: "Соревнуйтесь с друзьями: создайте таблицу и отправьте им ссылку." }));
      if (!my.tables.length) kids.push(...nameBox(), el("div", { cls: "two" }, act(soft("Создать таблицу"), async () => { if (!named()) return; const r = await call("table", { name: id.name }); if (!r.ok) return oops(r.error); my = r.me; tab = my.tables.length - 1; board(res); })), el("p", { cls: "or", text: "Есть код от друга?" }), codeBox());
      card(res ? "Результат" : "Уровень дня", kids, () => { show("net", false); if (mode !== "menu") menu(); });
    }
    function codeBox() { const i = el("input", { id: "tcode", maxlength: "5", placeholder: "Код таблицы", autocomplete: "off", "aria-label": "Код таблицы" }); return el("div", { cls: "in" }, i, act(soft("Войти"), async () => { if (named()) await intoTable(i.value); })); }
    async function intoTable(c) { c = String(c).trim().toUpperCase(); const r = await call("enter", { code: c, name: id.name }); if (!r.ok) return oops(r.error); my = r.me; tab = Math.max(0, my.tables.findIndex(t => t.code === r.code)); when = "today"; board(); }
    async function begin() { const r = await call("begin"); if (!r.ok) { oops(r.error); return; } show("net", false); net = null; open(Asyk.daily(r.day), `Уровень дня, ${date(r.day)}`); day = { day: r.day, n: r.n, shots: [] }; hud(); turn(); say(M.L.tip, 5200); }
    async function dayEnd() {
      M.points ? Snd.win() : Snd.lose(); id.wait = { day: day.day, n: day.n, shots: day.shots.map(s => ({ x: s.x, ang: s.ang, pow: s.pow, clk: s.clk })) }; keepId(); const res = { day: day.day, points: M.points, out: M.score[0] };
      card("Результат", [el("div", { cls: "big2", text: String(res.points) }), el("p", { cls: "mid", text: "Сохраняю результат…" })], () => { menu(); show("net", false); }); store(res);
    }
    async function store(res) {
      const r = await flush(); if ($("net").hidden) return; if (r && r.ok) { my = r.me; return board(Object.assign(res, { points: r.points, out: r.out })); }
      if (r && r.lost) { card("Результат", [el("div", { cls: "big2", text: String(res.points) }), el("p", { cls: "mid", text: "Результат пока только на этом устройстве." }), act(big("Сохранить ещё раз"), () => store(res))], () => { menu(); show("net", false); }); return oops(r.error); }
      const m = await call("me", {}); if (m.ok) { my = m.me; board(); if (r) oops(r.error); } else oops(m.error);
    }

/*cabinet.js*/
    /* ----- invitations and stars brought from the first page ----- */
    function arrive() {
      const st = /^#s=([0-3]{24})([a-z]*)$/.exec(location.hash), d = Q.get("d"), t = Q.get("t"); if (st) { load({ stars: [...st[1]].map(Number), dye: st[2], mute: save.mute }); keep(); menu(); }
      if (st || d || t) try { history.replaceState(null, "", location.pathname + (Q.get("me") ? "?me=" + Q.get("me") : "")); } catch (e) {}
      if (d && d.toUpperCase() !== id.room) card("Вас зовут в дуэль", [...nameBox(), el("p", { cls: "gap", text: "Бросаете по очереди. Кто первым выбьет 8 асыков, тот победил." }), act(big("Играть"), async () => { if (named()) await join(d); })]);
      else if (d) duel(); else if (t) card("Вас зовут в таблицу", [...nameBox(), el("p", { cls: "gap", text: "Каждый день новый уровень, один на всех. В таблице видно, кто выбил больше." }), act(big("Войти в таблицу"), async () => { if (named()) await intoTable(t); })]);
    }
    show("friends", true); $("bduel").onclick = () => { Snd.wake(); Snd.tap(); duel(); }; $("bday").onclick = () => { Snd.wake(); Snd.tap(); daily(); }; $("nx").onclick = () => { Snd.tap(); shut(); };
    return { sent, next, duelEnd, dayEnd, close, arrive, saved, pull };
  })();
