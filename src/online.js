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
    if (id.trek && !(Number.isInteger(id.trek.seed) && Array.isArray(id.trek.q))) delete id.trek;
    let arena = ARENA[id.arena] ? id.arena : "felt", timer = 0, ws = null, beat = 0, asking = false, my = null, when = "today", tab = 0;

    let off = 0, ping = null, synced = 0;                               // how far this phone's clock is from the server's, from the quickest answer
    async function call(a, o) {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 12000), t0 = Date.now();
      try { const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.assign({ key: id.key, a }, Q.get("me") ? { t: 1 } : {}, o)), signal: c.signal, keepalive: a === "beat" }); const j = await r.json(); if (j && Array.isArray(j.clock)) { const t1 = Date.now(), [a1, a2] = j.clock, d = t1 - t0 - (a2 - a1); if (ping == null || d < ping + 15 || t1 - synced > 3e5) { ping = d; synced = t1; off = (a1 - t0 + a2 - t1) / 2; } } return typeof j.ok === "boolean" && !(r.status >= 500 || r.status === 409 || r.status === 429) ? j : { ok: false, lost: true, busy: true, error: "Сервер занят. Попробуйте ещё раз через минуту" }; }      // the platform answers in its own words when it is overloaded
      catch (e) { return { ok: false, lost: true, error: "Нет связи. Проверьте интернет и попробуйте ещё раз" }; } finally { clearTimeout(t); }
    }
    const rest = ms => new Promise(r => setTimeout(r, ms));
    /* the author of the game sees how many people come and what they play: the page tells once that it was opened and, once a day, of the first throw of every kind (server/players.js) */
    let told9 = 0; const day9 = () => new Date(Date.now() + skew).toISOString().slice(0, 10);
    async function mark(k) {
      if (!id.mk || id.mk[0] !== day9()) { id.mk = [day9()]; told9 = 0; } if (k ? id.mk.includes(k) : Date.now() - told9 < 18e5) return; if (k) { id.mk.push(k); keepId(); } else told9 = Date.now();
      const r = await call("seen", { k, name: id.name, f: FROM9 }); if (!r.lost) return; if (k) { id.mk = id.mk.filter(x => x !== k); keepId(); } else told9 = 0;
    }
    /* where the page was opened from: the tag of the link (?from=tiktok), a friend's invitation, or the app or site it was opened in. One word goes to the server and nothing else about the phone */
    const APPS9 = { tt: "tiktok", ig: "instagram", insta: "instagram", tg: "telegram", wa: "whatsapp", yt: "youtube", fb: "facebook" }, FROM9 = (() => {
      const t = (Q.get("from") || Q.get("utm_source") || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 16), u = navigator.userAgent || ""; if (t) return APPS9[t] || t; if (["d", "t", "c", "p"].some(k => Q.get(k)) || /^#[rs]=/.test(location.hash)) return "friend";
      let h = ""; try { h = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {} if (h === location.hostname) h = "";
      for (const [k, r] of [["tiktok", /tiktok|musical_ly|bytedance/i], ["instagram", /instagram/i], ["facebook", /facebook|fb\.com|FBAN|FBAV/i], ["telegram", /telegram|(^|\.)t\.me$/i], ["whatsapp", /whatsapp/i], ["youtube", /youtu/i], ["vk", /(^|\.)vk\.(com|ru)$/i], ["google", /(^|\.)google\./i], ["yandex", /(^|\.)(yandex|ya)\./i]]) if (r.test(h) || /tiktok|instagram|facebook|telegram/.test(k) && r.test(u)) return k; return h ? "site" : "none";
    })();
    /* how long the game is played and what became of the levels, counted here by the day and sent now and then, and when the page is left. Only seconds with a finger on the game within the last minute count */
    let hand9 = 0, sending9 = false; const today9 = () => { const l = id.bt = Array.isArray(id.bt) ? id.bt.filter(q => q && q.l && q.d >= new Date(Date.now() + skew - 7 * 864e5).toISOString().slice(0, 10)).slice(-7) : []; let q = l[l.length - 1]; if (!q || q.d !== day9()) l.push(q = { d: day9(), s: 0, l: {} }); return q; };
    for (const t of ["pointerdown", "pointermove", "keydown"]) addEventListener(t, () => { hand9 = Date.now(); }, { passive: true, capture: true });
    let count9 = 0; setInterval(() => { if (document.hidden || Q.get("me") || Date.now() - hand9 > 6e4) return; today9().s += 5; if (!(++count9 % 6)) keepId(); if (!(count9 % 60)) beat9(); }, 5000);
    function tried(i, won) {                             // won: undefined, a game has begun; true or false, how it ended
      if (Q.get("me")) return; const q = today9(), x = q.l[i] || (q.l[i] = [0, 0, 0]); x[won === undefined ? 0 : won ? 1 : 2]++; keepId();
    }
    async function beat9() {
      if (sending9 || Q.get("me") || !id.bt) return; sending9 = true;
      try { for (;;) { const at = id.bt.findIndex(q => q.s > 9 || Object.keys(q.l).length); if (at < 0) return; const q = id.bt.splice(at, 1)[0], some = Object.keys(q.l).slice(0, 60); keepId();
        const r = await call("beat", { d: q.d, s: q.s, l: some.map(i => [+i, ...q.l[i], save.stars[i] > 0 ? 1 : 0]) }); if (!r.lost) { for (const i of some) delete q.l[i]; q.s = 0; if (!Object.keys(q.l).length) continue; }
        const same = id.bt.find(z => z.d === q.d); if (same) { same.s += q.s; for (const i in q.l) same.l[i] = same.l[i] ? same.l[i].map((v, k) => v + q.l[i][k]) : q.l[i]; } else { id.bt.push(q); id.bt.sort((a, b) => a.d < b.d ? -1 : 1); } keepId(); if (r.lost) return; } } finally { sending9 = false; }
    }
    document.addEventListener("visibilitychange", () => { if (document.hidden) beat9(); else mark(""); });
    async function sure(a, o, alive) { for (let i = 0; ; i++) { const r = await call(a, o); if (!r.lost || !alive()) return r; if (mode !== "menu") say(tr(r.busy ? "Сервер занят, пробую ещё раз" : "Нет связи, пробую ещё раз"), 2500); await rest(Math.min(6000, 1200 + i * 800)); } }

    /* small helper: elements are built from text, never from markup, because names come from other people */
    function el(tag, o, ...kids) { const e = document.createElement(tag); for (const k in o || {}) k === "on" ? e.onclick = o.on : k === "cls" ? e.className = o.cls : k === "text" ? e.textContent = tr(String(o.text)) : /^(placeholder|aria-label)$/.test(k) ? e.setAttribute(k, tr(o[k])) : k in e && typeof o[k] === "boolean" ? e[k] = o[k] : e.setAttribute(k, o[k]); e.append(...kids.filter(Boolean)); return e; }
    let shut = null, cards = 0; const now = () => { const k = cards; return () => k === cards && !$("net").hidden; };
    function card(title, kids, close) { cards++; up = null; delete $("nb").dataset.k; $("nt").textContent = tr(title); $("nt").classList.toggle("l", tr(title).split(/[ -]/).some(w => w.length > 11)); $("nb").replaceChildren(...kids.filter(Boolean), el("p", { cls: "err", id: "nerr", role: "alert" })); shut = close || (() => { show("net", false); }); show("net", true); $("net").scrollTop = 0; }
    const oops = t => { const e = $("nerr"); if (e) e.textContent = t ? tr(t) : ""; };
    const leave = () => { menu(); show("net", false); };
    const big = (text, on) => el("button", { cls: "big", text, on }), soft = (text, on) => el("button", { cls: "soft", text, on });
    const backTo = f => el("div", { cls: "two" }, soft("Назад", () => { Snd.tap(); f(); }));
    /* a row of choices, one of them pressed */
    function choice(names, at, pick) { const box = el("div", { cls: "seg" }), draw = n => box.replaceChildren(...names.map((t, i) => el("button", { text: t, "aria-pressed": String(i === n), on: () => { press1(); draw(i); pick(i); } }))); draw(at); return box; }
    /* what the server is told about me before any game, and the field for a code that a friend has sent */
    const myself = () => ({ name: id.name, fair: 1, kn: 1, lv: 1, dye: save.dye, fx: save.fx });
    function haveCode(go, name = "ncode", label = "Код игры") { const i = el("input", { id: name, maxlength: "5", placeholder: "Код", autocomplete: "off", autocapitalize: "characters", "aria-label": label }); return [el("p", { cls: "or", text: "Друг уже прислал код?" }), el("div", { cls: "in" }, i, act(soft("Войти"), async () => { if (named()) await go(i.value); }))]; }
    async function press(b, f) { press1(); oops(""); b.disabled = true; try { await f(); } finally { b.disabled = false; } }
    const act = (b, f) => { b.onclick = () => press(b, f); return b; };
    function nameBox() { const i = el("input", { id: "nname", maxlength: "14", placeholder: "Имя или прозвище", autocomplete: "off" }); i.value = id.name || ""; return [el("label", { for: "nname", text: "Как вас зовут в игре" }), i]; }
    function named() { const v = $("nname").value.replace(/\s+/g, " ").trim(); if (!v) { oops("Напишите имя, чтобы друг вас узнал"); $("nname").focus(); return false; } id.name = v.slice(0, 14); keepId(); return true; }
    function arenas() { const box = el("div", { cls: "ar" }); const draw = () => box.replaceChildren(...Object.keys(ARENA).map(k => el("button", { cls: k, text: ARENA[k].name, "aria-pressed": String(k === arena), on: () => { arena = id.arena = k; keepId(); press1(); draw(); } }))); draw(); return box; }
    const link = (k, c) => location.origin + location.pathname + `?${k}=${c}`;
    function invite(url, text) {
      const say2 = el("p", { cls: "mid", role: "status" }), copy = act(soft("Скопировать ссылку"), async () => { try { await navigator.clipboard.writeText(url); say2.textContent = tr("Ссылка скопирована"); } catch (e) { say2.textContent = url; } });
      const send = navigator.share ? act(soft("Отправить"), async () => { try { await navigator.share({ title: tr("Асық ату"), text: tr(text), url }); } catch (e) {} }) : null;
      return [el("div", { cls: "two" }, copy, send), say2];
    }

    /* ----- duel ----- */
    const HARDTIP = "Без линии прицела, 15 секунд на бросок, ветер, хан за 3 очка и случайные события.", EVTIP = "По ходу игры случается разное, у обоих одинаково: туман, беркут, узкий круг или сильный сақа.", mixing = () => !!id.hard || id.mix !== false, thin = s => ({ x: s.x, ang: s.ang, pow: s.pow, clk: s.clk, cur: s.cur || 0, lob: s.lob ? 1 : 0, ...(s.tr ? { tr: s.tr } : {}), ...(s.tap && s.tap.length ? { tap: s.tap } : {}), ...(s.way ? { way: s.way } : {}) }), asyks = n => `${n} ${plural(n, "асык", "асыка", "асыков")}`, STAKE = [0, 3, 5, 10], stakeOf = () => STAKE.includes(id.stake) && id.stake <= save.purse.bag ? id.stake : 0, OPEN = "Партия идёт в таблицу сезона, ваше имя увидят все игроки.";
    /* a series: whoever is first to win two games, and each game has the next rule. id.rn remembers where this phone stopped, so a new series doesn't begin with the same one again */
    const serial = () => id.ser !== false, RULE1 = r => tr(RULE[r]), nextRule = () => Asyk.RULES[(id.rn | 0) % Asyk.RULES.length], went = r => { const k = Asyk.RULES.indexOf(r); if (k >= 0) { id.rn = (k + 1) % Asyk.RULES.length; keepId(); } }, ruleTip = r => tr(Asyk.party("felt", 0, 1, r).tip);
    const dots = (a, b, na, nb) => { const row = n => el("span", { "aria-hidden": "true" }, ...[0, 1].map(k => el("i", { cls: k < n ? "on" : "" }))); return el("div", { cls: "dots", role: "img", "aria-label": tr("Счёт серии: {0}:{1}", a, b) }, el("span", { text: na }), row(a), row(b), el("span", { text: nb })); };
    const nextBox = r => el("div", { cls: "nextr" }, el("b", { text: tr("Дальше: {0}", RULE1(r)) }), el("span", { text: ruleTip(r) }));
    const bring = () => folded("Ваши приёмы", () => Asyk.picked(save.tk).map(k => tr(TRICK[k][0])).join(", "), [el("p", { cls: "ask", text: "Берёте два, каждый можно применить один раз за партию. Кнопки будут по краям поля." }), picker()]);
    const streak1 = n => n > 1 ? " " + tr("{0} подряд за вами.", `${n} ${plural(n, "победа", "победы", "побед")}`) : n < -1 ? " " + tr("{0} подряд за соперником.", `${-n} ${plural(-n, "победа", "победы", "побед")}`) : "";
    const level1 = who => el("p", { cls: "mid", text: who ? tr("Счёт равный, но {0} набрал его первым.", who) : "Счёт равный, но вы набрали его первым." });
    const versus = v => v.pair && v.pair[0] + v.pair[1] > 0 ? tr("За всё время: вы {0}, {1} {2}.", v.pair[0], net ? net.foe : "", v.pair[1]) + streak1(v.pair[2]) : "";
    function modes(tip, alone) {
      const box = el("div", {}), draw = () => box.replaceChildren(...[!tip && choice(["Серия до двух побед", "Одна партия"], serial() ? 0 : 1, i => { id.ser = !i; keepId(); draw(); }), !tip && el("p", { cls: "ask", text: serial() ? "В каждой партии новое правило: шашу, мельница, белый асык, по порядку." : "Обычные правила, игра до 8." }), choice(["Обычная", "Сложная"], id.hard ? 1 : 0, i => { id.hard = !!i; keepId(); draw(); }),
        el("p", { cls: "ask", text: id.hard ? tr(HARDTIP) + (alone ? "" : " " + tr(OPEN)) : "Видна линия прицела, думать можно сколько угодно." }),
        !id.hard && choice(["С событиями", "Без событий"], mixing() ? 0 : 1, i => { id.mix = !i; keepId(); draw(); }), !id.hard && mixing() && el("p", { cls: "ask", text: EVTIP }), tip && el("p", { cls: "ask", text: tip })].filter(Boolean)); draw(); return box;
    }
    /* the games of the land of games for two (play5.js): they are played on the same field as a duel, with rules of their own */
    const duo = k => Object.prototype.hasOwnProperty.call(Asyk.DUO, k || ""), game9 = k => tr(duo(k) ? "Дуэль: {0}" : "Аркада: {0}", tr(Arc.names[k][0]));
    const LOSE = h => tr(h ? "Кто три раза не успеет бросить, отдаёт ставку." : "Кто пропадёт на своём ходу больше чем на 5 минут, отдаёт ставку.");
    function stakes() {                                  // what the two play for: asyks from their bags, nothing else
      const box = el("div", {}), draw = () => box.replaceChildren(el("label", { cls: "gap", text: "Асыки на кону" }), el("div", { cls: "seg" }, ...STAKE.map(n => el("button", { text: n ? String(n) : "Нет", disabled: n > save.purse.bag, "aria-pressed": String(stakeOf() === n), on: () => { id.stake = n; keepId(); press1(); draw(); } }))),
        el("p", { cls: "ask", text: stakeOf() ? tr("Каждый ставит {0}, победитель забирает всё. В вашем мешочке {1}.", asyks(stakeOf()), save.purse.bag) + " " + tr("Кто надолго пропадёт на своём ходу, отдаёт ставку.") : tr("Играете просто так. В вашем мешочке {0}.", asyks(save.purse.bag)) })); draw(); return box;
    }
    /* the settings of a duel wait behind one button that says what is chosen; the friend can be called at once */
    const chosen = alone => [tr(serial() ? "Серия" : "Одна партия"), tr(id.hard ? "Сложная" : "Обычная").toLowerCase(), id.hard ? "" : tr(mixing() ? "С событиями" : "Без событий").toLowerCase(), tr(ARENA[arena].name).toLowerCase(), stakeOf() && alone !== true ? tr("на кону {0}", asyks(stakeOf())) : ""].filter(Boolean).join(", ");
    function folded(title, sum, kids) {
      const small = el("small", {}), box = el("div", { cls: "fold", hidden: true }, ...kids), b = el("button", { cls: "sw foldb", "aria-expanded": "false", on: () => { Snd.tap(); box.hidden = !box.hidden; b.setAttribute("aria-expanded", String(!box.hidden)); } }, el("span", {}, el("b", { text: title }), small)), say3 = () => { small.textContent = sum(); }; box.addEventListener("click", say3); say3(); return [b, box];
    }
    function duel() {
      if (id.room) return back();
      const met = !!id.name;                          // his name is asked for once, later it waits among the settings
      card("Дуэль", [...(met ? [] : [...nameBox(), el("p", { cls: "gap" })]),
        act(big("Позвать друга"), async () => { if (!named()) return; const on = now(), r = await call("create", { ...myself(), arena, hard: !!id.hard, mix: mixing(), nw: 1, ser: serial() ? 1 : 0, rn: id.rn | 0, stake: stakeOf() }); r.ok ? enter(r.view, on) : on() && oops(r.error); }), el("p", { cls: "gap" }),
        ...folded("Настройки партии", chosen, [modes(), stakes(), el("label", { text: "Арена" }), arenas(), ...(met ? nameBox() : [])]), ...haveCode(join)]);
    }
    async function join(c, yes) { const on = now(), r = await call("join", { code: String(c).trim().toUpperCase(), hard: !!(yes && yes.hard), stake: yes && yes.stake || 0, ev: 1, arc: 1, duo: 1, tm: 1, nw: 1, ...myself() }); if (r.ok) enter(r.view, on); else if (!on()) return; else if (r.hard || r.stake) agree(c, r); else oops(r.error); }
    function agree(c, r) { const own = $("nt").textContent === tr("Дуэль"); card(r.hard ? "Сложная дуэль" : "Асыки на кону", [r.stake && el("div", { cls: "big2", text: asyks(r.stake) }), r.stake && el("p", { text: tr("Друг зовёт сыграть на асыки: каждый ставит {0}, победитель забирает всё. В вашем мешочке {1}.", asyks(r.stake), save.purse.bag) + " " + LOSE(r.hard) }), r.hard && el("p", { text: tr(HARDTIP) + " " + tr("Игра до 8 очков, у второго есть ответный ход.") }), r.hard && el("p", { text: OPEN }), act(big(r.stake ? "Поставить и играть" : "Играть"), () => join(c, r)), el("div", { cls: "two" }, soft("Не сейчас", () => { Snd.tap(); show("net", false); }))]); if (own) deeper(duel); }

    /* ----- strong rivals without the network ----- */
    const BOTS = { batyr: { name: "Батыр", sd: 1.3, tries: 27 }, mergen: { name: "Мерген-ата", sd: .8, tries: 40 } };
    function rival(k) { card(tr("Соперник: {0}", tr(BOTS[k].name)), [big("Играть", () => { press1(); fight(k); }), el("p", { cls: "gap" }), ...folded("Настройки партии", () => chosen(true), [modes("", true), el("label", { text: "Арена" }), arenas()]), ...bring()]); }
    function fight(k) {
      show("net", false); net = day = null; pane = "solo"; const h = !!id.hard, n = bot && bot.k === k ? bot.n + 1 : 0, first = bot && bot.k === k ? 1 - bot.first : Math.random() < .5 ? 0 : 1, wins = bot && bot.k === k ? bot.wins : [0, 0], on = bot && bot.k === k && bot.ser && Math.max(...bot.sw) < 2, ser = on || serial(), sw = on ? bot.sw : [0, 0], rl = ser ? nextRule() : ""; went(rl); bot = { k, n, first, wins, ser, sw, rl, tk: Asyk.TRICKS.slice().sort(() => Math.random() - .5).slice(0, 2) };
      const mix = mixing(); open(Object.assign({}, Asyk.party(arena, h, mix, rl), { name: "" }, BOTS[k]), rl ? tr("Партия {0}: {1}", sw[0] + sw[1] + 1, RULE1(rl)) : tr(h ? "Сложная дуэль: {0}" : "Дуэль: {0}", tr(ARENA[arena].name))); Object.assign(bot, { arena, hard: h, mix }); M.seed = Math.floor(Math.random() * 2e9); M.turn = first; M.fair = true; M.air(); hud(); turn(); say((first ? tr("Первым бросает {0}.", foeName()) : tr("Вы бросаете первым.")) + (rl ? "" : " " + tr(M.L.tip)), 5200);
    }
    function botEnd(gift) {
      const win = M.over === "win", b = bot, fin = !b.ser || ++b.sw[win ? 0 : 1] > 1; b.wins[win ? 0 : 1]++; if (win) { save.stat.bots++; keep(); saved(); Snd.win(true); } else Snd.lose();
      card(b.ser && fin ? win ? "Жеңіс! Серия ваша" : tr("Серию выиграл {0}", foeName()) : win ? "Жеңіс! Победа" : tr("Победил {0}", foeName()), [el("div", { cls: "big2", text: `${M.score[0]}:${M.score[1]}` }), b.ser && dots(b.sw[0], b.sw[1], "Вы", foeName()), M.score[0] === M.score[1] && M.miss.every(x => x < 3) && level1(win ? "" : foeName()), el("p", { cls: "mid", text: (M.miss[0] > 2 ? tr("Время вышло три раза подряд.") + " " : "") + tr("Счёт партий: {0}:{1}", ...b.wins) }), gift && el("p", { cls: "mid", text: gift }), ...(fin ? folded("Настройки партии", () => chosen(true), [modes("", true), el("label", { text: "Арена" }), arenas()]) : [nextBox(nextRule())]), ...bring(), el("p", { cls: "gap" }),
        big(!fin ? "Следующая партия" : b.ser ? win ? "Новая серия" : "Отыграться" : "Ещё партию", () => { Snd.tap(); fight(b.k); }), repBtn(), el("div", { cls: "two" }, soft("Закончить", () => { Snd.tap(); leave(); }))], leave);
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
        el("p", { cls: "ask", text: tr("Звания: {0}.", RANKS.slice(1).map(x => save.lang !== "ru" ? `${tr(x[1])} ${x[0]}+` : `${x[1]} (${x[2]}) от ${x[0]}`).join(", ")) })]);
    }
    function gained(tag) {                               // fills itself when the server has counted the points
      const p = el("p", { cls: "mid", role: "status", text: "Считаю очки сезона…" });
      (async () => {
        await rest(500); const r = await call("season"); if (!r.ok) { p.textContent = tr("Очки сезона появятся, когда будет связь."); return; } const q = r.season, l = q.last;
        if (!l || l.tag !== tag) { p.textContent = tr("Партия не идёт в сезон: она слишком короткая или сегодня с этим соперником уже сыграно {0}.", q.pair); return; }
        p.textContent = `${l.d > 0 ? "+" : l.d ? "−" : ""}${points(Math.abs(l.d))}, ${tr("всего {0}", q.points)}. ${rank(q.points) > rank(q.points - l.d) ? tr("Новое звание: {0}!", tr(RANKS[rank(q.points)][1])) : `${tr("Звание: {0}.", tr(RANKS[rank(q.points)][1]))} ${ahead(q.points)}`}`;
      })(); return p;
    }
    async function back() { card("Дуэль", [el("p", { text: "Ищу вашу игру…" })]); const on = now(), r = await call("state", { code: id.room }); if (!on()) return; if (r.ok && r.view.phase !== "left") return enter(r.view); if (r.lost) return oops(r.error); id.room = null; keepId(); if (r.ok && r.view.gone && r.view.left === r.view.me && r.view.pot) return overdue(r.view); duel(); }
    function overdue(v) { setTimeout(fresh, 300); card("Дуэль закончилась", [el("p", { text: tr("Вас не было больше 5 минут, ставка ушла сопернику: {0}.", asyks(v.pot)) }), big("Новая дуэль", duel)], leave); }
    function enter(v, on) { if (!v.cup) { id.room = v.code; keepId(); } if (on && !on()) return; pane = "pals"; net = { code: v.code, me: v.me, foe: "", round: 0, done: 0, v: -1, view: null, sending: false }; wire(); sync(v); }
    function forget() { const c = net ? net.code : id.room; id.room = null; keepId(); if (c) call("leave", { code: c }); }
    function close() { clearTimeout(timer); clearInterval(beat); if (ws) { const w = ws; ws = null; w.onclose = null; try { w.close(); } catch (e) {} } }
    function wire() {
      close(); const n = net; n.live = false; poll(2500); if (!window.WebSocket) return;
      try { ws = new WebSocket(`${WS}?apikey=${encodeURIComponent(PUB)}&vsn=1.0.0`); } catch (e) { return; }
      const w = ws, send = (topic, event, payload) => { if (w.readyState === 1) w.send(JSON.stringify({ topic, event, payload, ref: "1" })); };
      w.onopen = () => { send(`realtime:asyk-${n.code}`, "phx_join", { config: { broadcast: { self: false, ack: false }, presence: { key: "" }, private: false } }); clearInterval(beat); beat = setInterval(() => send("phoenix", "heartbeat", {}), 25000); };
      w.onmessage = e => { try { const m = JSON.parse(e.data), p = m.payload || {}; if (m.event === "phx_reply" && p.status === "ok" && /^realtime:/.test(m.topic)) n.live = true; if (m.event === "broadcast" && p.event === "q" && p.payload) return void (net === n && (n.watch ? [0, 1].includes(p.payload.w) && Arc.hear(p.payload.w, p.payload) : Arc.hear(1 - n.me, p.payload))); if (m.event === "broadcast" && p.payload && p.payload.e) return void (net === n && hear(p.payload.e.w, +p.payload.e.x, p.payload.e.u)); if (m.event === "broadcast" && !(p.payload && p.payload.v <= n.v)) ask(); } catch (x) {} };
      n.tell = q => send(`realtime:asyk-${n.code}`, "broadcast", { type: "broadcast", event: "q", payload: q });
      w.onclose = () => { if (ws === w) { ws = null; n.live = false; setTimeout(() => { if (net === n && !ws) wire(); }, 4000); } };
    }
    function poll(ms) { clearTimeout(timer); timer = setTimeout(async () => { if (!document.hidden) await ask(); if (net) poll(net.live ? net.until ? 7000 : 15000 : state === "aim" || state === "done" ? 8000 : net.until ? 2000 : 3000); }, ms); }
    async function ask() { if (!net || asking || net.sending) return; asking = true; const n = net, r = await (n.watch ? call("watch", { code: n.watch.cup, i: n.watch.i }) : call("state", { code: n.code })); asking = false; if (net !== n) return; if (r.ok) { if (n.watch) mine(r); sync(r.view); } else if (!r.lost && n.watch) unlook(); else if (!r.lost) { id.room = null; keepId(); menu(); card("Дуэль", [el("p", { text: "Эта игра уже закончилась." }), big("Новая дуэль", duel)]); } }
    document.addEventListener("visibilitychange", () => { if (!document.hidden && net) { ask(); if (!ws) wire(); } });

    function sync(v) {
      if (!net || v.code !== net.code) return; if (v.team && !net.view) net.view = v; if (v.emo) v.emo.forEach((x, w) => { if (x) hear(w, x); }); if (v.v < net.v) return; if (net.watch) net.names = v.p.map(p => p.name); const fresh = v.v > net.v; net.v = v.v; net.view = v; net.me = v.me; net.until = v.wait == null ? null : Date.now() + v.wait; net.idle = v.idle == null ? null : Date.now() + v.idle; const f = v.team ? v.phase === "play" && v.act !== v.u && v.team.find(p => p.u === v.act) : v.p[1 - v.me]; if (f) { net.foe = f.name; if (f.on) net.on = true; else if (net.on !== false && net.round && (state === "net" || state === "arc")) { net.on = false; say(tr(v.pot && !v.hard ? "{0} не в сети. Если не вернётся за 5 минут, ставка ваша" : v.hard ? "{0} не в сети. Три пропуска подряд, и победа ваша" : v.may ? "{0} не в сети, этот бросок за вами" : "{0} не в сети. Игра подождёт", f.name), 6000); } }
      if (v.team && sync4(v)) return;
      if (v.phase === "wait") { if (fresh && v.team) { if (net.round) { net.round = 0; net.done = 0; menu(); } return lobby4(v); } if (fresh) net.watch ? gather(v) : v.cup ? meet(v) : lobby(v); return; }
      if (v.phase === "left" && net.watch) return unlook(tr("{0} выбывает, дальше проходит {1}.", v.p[v.left].name, v.p[1 - v.left].name));
      if (v.phase === "left" && v.cup) { const n = net; close(); menu(); openCup(v.cup, tr(v.left === v.me ? "Матч закончен, дальше проходит {0}." : "{0} выбывает, вы проходите дальше.", n.foe)); return; }
      if (v.phase === "left") { if (v.left === v.me) { if (v.gone && v.open) { id.room = null; keepId(); close(); menu(); setTimeout(fresh, 300); return card("Игра закончилась", [el("p", { text: "Вы полторы минуты не бросали, поэтому победа досталась сопернику." }), again1(v)], leave); } if (v.gone && v.pot) { id.room = null; keepId(); close(); menu(); overdue(v); } return; } id.room = null; keepId(); const n = net; close(); menu(); card("Дуэль закончилась", [el("p", { text: tr(v.gone ? "{0} выходит из игры, победа ваша." : "{0} выходит из игры.", n.foe) + " " + tr("Счёт партий: {0}:{1}", v.wins[v.me], v.wins[1 - v.me]) }), v.gone && v.pot > 0 && pot(true, v.pot), v.gone && v.hard && gained(`${v.code}-${v.round}`), v.gone && (g => g && el("p", { cls: "mid", text: g }))(played()), v.open ? again1(v) : big("Новая дуэль", duel), v.open && v.round && palBox(v)]); return; }
      wanted(v); wantPal(v); if (v.game && !duo(v.game)) { if (mode === "arc" || v.phase === "play" || !net.round) Arc.sync(v); return; } if (["fly", "foe", "back", "wait", "fest"].includes(state) && mode === "game" && net.round) return;      // next() looks again when the throw has ended
      if (v.round !== net.round) return deal(v); if (state === "aim" && v.shots.length > net.done) { drag = null; pow = 0; state = "net"; show("left", false); show("right", false); } pump();      // the clock ran out while this phone was away
    }
    const again1 = v => big("Найти другого", () => { press1(); find(v.game); });
    function lobby(v) {
      card("Ждём друга", [el("p", { cls: "mid", text: v.game ? `${game9(v.game)}. ${v.stake ? tr("На кону у каждого {0}.", asyks(v.stake)) + " " : ""}${tr("Отправьте другу ссылку или код:")}` : `${tr(v.hard ? "Сложная дуэль" : v.mix ? "Дуэль с событиями" : "Обычная дуэль")}, ${tr("арена: {0}", tr(ARENA[v.arena].name))}. ${v.ser ? tr("Серия до двух побед, первой будет «{0}».", RULE1(v.ser.nx)) + " " : ""}${v.stake ? tr("На кону у каждого {0}.", asyks(v.stake)) + " " : ""}${tr("Отправьте другу ссылку или код:")}` }), el("div", { cls: "code", text: v.code }), callBox(v.code, v.game || "duel"), ...invite(link("d", v.code) + (v.game ? "&g=" + v.game : ""), v.game ? tr("Сыграем в «{0}»? Заходи", tr(Arc.names[v.game][0])) : v.stake ? "Сыграем на асыки? Ставь свои, победитель забирает всё" : v.hard ? "Сыграем в асыки? Заходи в сложную дуэль" : "Сыграем в асыки? Заходи в дуэль"), ...(v.nw ? [...bring(), el("p", { cls: "gap" })] : []), el("p", { cls: "mid", text: "Игра начнётся сама, когда друг зайдёт. Эту страницу не закрывайте." }), soft("Отменить игру", () => { Snd.tap(); forget(); leave(); })], leave);
    }
    const rules = v => duo(v.game) ? Object.assign({}, Asyk.DUO[v.game], { first: v.first }) : v.nw ? Asyk.party(v.arena, v.hard, v.mix, v.ser ? v.ser.rl : "") : v.mix ? Asyk.mixed(v.arena, v.hard) : v.hard ? Asyk.hard(v.arena) : ARENA[v.arena];
    function deal(v) {                                   // a new round, or coming back into a running one
      if (v.game && !duo(v.game)) return Arc.sync(v); show("net", false); net.round = v.round; net.done = v.shots.length; net.sending = false; if (v.ser && !net.watch) went(v.ser.rl); open(rules(v), v.ser && v.ser.rl ? tr("Партия {0}: {1}", v.ser.sw[0] + v.ser.sw[1] + (v.phase === "over" ? 0 : 1), RULE1(v.ser.rl)) : v.pot ? tr("На кону: {0}", asyks(v.pot * 2)) : v.game ? tr(Asyk.DUO[v.game].name) : tr(net.watch ? "Вы смотрите" : v.cup ? "Турнир: {0}" : v.team ? "2 на 2: {0}" : v.hard ? "Сложная дуэль: {0}" : "Дуэль: {0}", tr(ARENA[v.arena].name))); M.turn = v.first; if (v.shots.length || v.hard || v.mix || v.m.fair || M.L.wind || v.game) { M.load(v.m); dress(); } if (v.shots.length) goalCard(false); M.mine = v.shots.some(s => s.w === net.me && !s.late); hud();
      if (M.over) { state = "wait"; t0 = clock; } else { turn(); if (net.watch) say(!v.hard && !v.p.some(p => p.on) ? tr("Сейчас никто не бросает. Игра продолжится, когда соперники зайдут") : tr(v.shots.length ? "Сейчас бросает {0}" : "Первым бросает {0}.", foeName()), 4500); else if (!v.shots.length) say((versus(v) ? versus(v) + " " : "") + (v.open ? tr("Ваш соперник: {0}.", net.foe) + " " : "") + (M.turn === me() ? tr("Вы бросаете первым.") : tr("Первым бросает {0}.", net.actor || net.foe)) + " " + (v.hard ? tr("Звание соперника: {0}.", tr(RANKS[rank(v.p[1 - v.me].pts)][1])) + " " : "") + (v.pot ? LOSE(v.hard) : v.open ? "" : v.stake ? tr(v.many ? "Сегодня вы уже 10 раз играли на асыки с этим другом, эта партия без ставки." : "Ставить нечего, эта партия без ставки.") : v.ser || v.game ? "" : tr(M.L.tip)), v.pot ? 7000 : 5500); if (v.pend && M.turn === me()) { ai = { a: v.pend, x0: sx, own: 1 }; state = "foe"; t0 = clock; M.T.clk = Math.max(0, v.pend.clk - .85); dirty = true; } }      // the stone had left the hand when this page was closed
    }
    const dyeOf = k => { const d = net.view && net.view.p[k] && net.view.p[k].dye; if (net.view && duo(net.view.game)) { if (net.watch) { if (k && d === dyeOf(0)) return d === "blue" ? "gold" : "blue"; } else if (d === save.dye) return foeDye(); } return DYE.some(x => x[0] === d) ? d : k || !net.watch ? foeDye() : "red"; };      // the friend's own сақа, as it looks on their phone
    function pump() { const v = net && net.view; if (!v || Fx.staged() || state !== "net" || v.round !== net.round || v.shots.length <= net.done) return; const s = v.shots[net.done++], k = s.k || (v.m.kinds || {})[s.w] || "usual"; let took = ""; if (!s.late && (v.team || s.w !== net.me)) { const by = v.team && byU(s.u); if (v.team) { net.off = s.w === v.me; net.actor = by ? by.name : ""; } if (M.kinds[s.w] !== k) { M.kinds[s.w] = k; M.air(); hud(); took = tr("{0} берёт другую сақа: {1}", net.watch ? net.names[s.w] : net.actor || net.foe, tr(KIND[k][0]).toLowerCase()); } if (saka) saka.dye = by && DYE.some(x => x[0] === by.dye) ? by.dye : dyeOf(s.w); }
      if (!s.late && s.tr && (v.team || s.w !== net.me) && M.trick(s.tr)) { air(); hud(); if (saka) saka.k = 1.22 * (M.L.saka || 1) * (s.tr === "dau" ? 1.4 : 1); took = tr("{0} берёт приём: {1}", net.watch ? net.names[s.w] : net.actor || net.foe, tr(TRICK[s.tr][0]).toLowerCase()); }
      if (s.late) { M.pass(); hud(); next(); if (!M.over) say(s.w === net.me ? tr("Время вышло, ход переходит") : tr("{0} не успевает бросить", net.watch ? net.names[s.w] : net.foe), 2600); return; } ai = { a: s, x0: sx }; M.T.clk = Math.max(0, s.clk - .85); $("say").classList.remove("on"); if (took) say(took, 1700); state = "foe"; t0 = clock; dirty = true; }
    const begun = s => { const n = net; call("shot", { code: n.code, round: n.round, n: n.done, shot: Object.assign(thin(s), { tap: undefined }), dye: save.dye, open: 1 }); };
    async function sent(s) {
      const n = net, k = n.done++; n.sending = true; const shot = thin(s), r = await sure("shot", { code: n.code, round: n.round, n: k, shot, kind: M.kinds[n.me], tk: Asyk.picked(save.tk), dye: save.dye, fair: 1 }, () => net === n); if (net !== n) return;
      n.sending = false; if (r.ok) sync(r.view); else { n.round = 0; ask(); } if (state === "hold") next();
    }
    /* the arcades: what arc.js asks of the network */
    const shot3 = (n, shot) => { const q = net; return sure("shot", { code: q.code, round: q.round, n, shot, dye: save.dye }, () => net === q); }, sure3 = (a, round) => { const q = net; return sure(a, { code: q.code, round }, () => net === q); };
    async function late3(round) { if (net.watch) return ask(); const q = net, r = await call("late", { code: q.code, round }); if (net === q && r.ok) sync(r.view); }
    function arcade(k) {                                 // a duel in one of them
      if (id.room) return back();
      card(tr("Дуэль: {0}", tr(Arc.names[k][0])), [...Arc.names[k][2].map(t => el("p", { text: t })), stakes(), ...nameBox(), el("p", { cls: "gap" }),
        act(big("Позвать друга"), async () => { if (!named()) return; const on = now(), r = await call("create", { ...myself(), arena: "felt", game: k, stake: stakeOf() }); r.ok ? enter(r.view, on) : on() && oops(r.error); }),
        ...haveCode(join)]);
    }
    async function late() {                              // the 15 seconds are over: ask the server to pass the turn
      const n = net; if (!n || n.sending || Date.now() - (n.lateAt || 0) < 2500) return; n.lateAt = Date.now(); if (n.watch) return ask(); const r = await call("late", { code: n.code, round: n.round, n: n.done }); if (net === n && r.ok) sync(r.view);
    }
    const flat = x => JSON.stringify(x, (k, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort((a, b) => a[0] < b[0] ? -1 : 1)) : v);      // the database keeps the parts of an object in an order of its own
    function next() {
      const v = net.view; if (net.sending) { state = "hold"; return; }
      if (v.round === net.round && v.shots.length === net.done) { const a = M.dump(), b = v.m; if (v.game ? flat(a) !== flat(b) : a.alive.join() !== b.alive.join() || a.score.join() !== b.score.join() || a.turn !== b.turn || a.near !== b.near || a.over !== b.over) { if (!v.hard) console.warn("asyk: match reloaded from the server"); M = new Match(rules(v)); M.log = []; M.turn = v.first; M.load(b); M.mine = v.shots.some(s => s.w === net.me && !s.late); dress(); const z = v.shots[v.shots.length - 1]; if (z && z.late && z.w === net.me) { turn(); say(tr("Время вышло, бросок не засчитан")); return; } } }
      if (M.over) { state = "wait"; t0 = clock; return; } if (v.round !== net.round) return deal(v); turn(); pump();
    }
    function pot(win, n) {                               // whose bag is fuller now; the exact number comes from the server
      const b = el("b", { text: `${win ? "+" : "−"}${asyks(n)}` }), t = el("span", {}); (async () => { await rest(900); const r = await call("purse", { s: 1 }); if (r.ok) { got(r.purse, true); t.textContent = " " + tr("В мешочке теперь {0}.", r.purse.bag); } })(); return el("p", { cls: "pot" + (win ? "" : " no"), role: "status" }, b, t);
    }
    function wanted(v) { const e = $("want"); if (!e || v.phase !== "over") return; const w = v.want; e.textContent = w && w[0] ? tr("Ждём ответа, {0} ещё думает.", net.foe) : tr(w && w[1] ? "{0} зовёт сыграть ещё, на кону снова {1}." : "На кону снова будет {1}, если согласны оба.", net.foe, asyks(v.stake)); }
    function duelEnd(gift) {
      show("emos", false); if (net.watch) return lookEnd(net.view); const v = net.view, w = v.wins, even = M.over === "draw", win = !even && (M.over === "win" ? 0 : 1) === net.me; if (v.round !== net.round && v.phase === "play") return deal(v); win || even ? Snd.win() : Snd.lose(); setTimeout(fresh, 700, true); if (v.team) return teamEnd(v, win, gift); if (v.cup) return cupEnd(v, win, gift);
      const S = v.ser, fin = !S || S.end, up1 = versus(v); card(!even && S && fin ? win ? "Жеңіс! Серия ваша" : tr("Серию выиграл {0}", net.foe) : even ? "Ничья" : win ? "Жеңіс! Победа" : tr("Победил {0}", net.foe), [el("div", { cls: "big2", text: `${M.score[net.me]}:${M.score[1 - net.me]}` }), S && dots(S.sw[net.me], S.sw[1 - net.me], "Вы", net.foe), !even && !v.game && M.score[0] === M.score[1] && M.miss.every(x => x < 3) && level1(win ? "" : net.foe), !even && v.game === "kerl" && M.score[0] === M.score[1] && el("p", { cls: "mid", text: "Счёт равный, решил самый близкий камень." }), el("p", { cls: "mid", text: (M.miss.some(x => x > 2) ? tr(win ? "Соперник три раза подряд не успел бросить." : "Время вышло три раза подряд.") + " " : "") + (up1 || tr("Счёт партий: {0}:{1}", w[net.me], w[1 - net.me])) }), v.pot > 0 && !fin && el("p", { cls: "mid", text: tr("На кону {0}, их заберёт тот, кто первым выиграет две партии.", asyks(v.pot * 2)) }), v.pot > 0 && fin && (even ? el("p", { cls: "mid", text: "Ставки остаются у своих." }) : pot(win, v.pot)), v.hard && gained(`${v.code}-${net.round}`), gift && el("p", { cls: "mid", text: gift }), emoRow(), !fin && nextBox(S.nx), !v.game && !v.open && fin && el("label", { text: S ? "Арена для новой серии" : "Арена для новой партии" }), !v.game && !v.open && fin && arenas(), ...(v.nw ? [...bring(), el("p", { cls: "gap" })] : []),
        act(big(!fin ? "Следующая партия" : win || even ? S ? "Новая серия" : "Ещё партию" : "Отыграться"), askGame("again", () => ({ arena: v.open || !fin ? "" : arena, round: v.round, fair: 1, fx: save.fx }))), v.stake > 0 && fin && el("p", { cls: "mid gap", id: "want", role: "status" }), !v.game && repBtn(), el("p", { cls: "gap" }), v.open ? palBox(v) : foeBtn(v), el("p", { cls: "gap" }), el("div", { cls: "two" }, v.open && soft("Найти другого", () => { Snd.tap(); forget(); find(v.game); }), soft("Закончить дуэль", () => { Snd.tap(); forget(); leave(); }))], leave);
      wanted(v); arena = v.arena; $("nb").querySelectorAll(".ar button").forEach(b => b.setAttribute("aria-pressed", String(b.className === arena)));
    }

    /* ----- level of the day and the friends' table ----- */
    const MON = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"], date = d => `${+d.slice(8)} ${tr(MON[+d.slice(5, 7) - 1])}`;
    const tries = n => n === 1 ? "Осталась 1 попытка" : n ? tr("Осталось попыток: {0}", n) : "Попытки на сегодня кончились, завтра новый уровень";
    let by = "solo";                                     // the same day seen from two sides: my attempts, or the friends' table
    async function daily(side) { by = side; card(side === "pals" ? "Таблица друзей" : "Уровень дня", [el("p", { text: "Загружаю…" })]); const on = now(); await flush(); const r = await call("me", id.name ? { name: id.name } : {}); if (!on()) return; if (!r.ok) return oops(r.error); my = r.me; board(); }
    async function flush() { const p = id.wait; if (!p) return null; const r = await call("done", p); if (r.lost) return r; id.wait = null; keepId(); return r; }
    function rows() {
      const t = my.tables[Math.min(tab, my.tables.length - 1)], far1 = when === "trek", list = far1 ? t.trek || [] : when === "today" ? t.today : t.before;
      return el("ul", {}, ...list.map((p, i) => el("li", { cls: p.me ? "me" : "" }, el("i", { text: p.best == null ? "" : String(1 + list.filter(q => q.best > p.best || far1 && q.best === p.best && q.pts > p.pts).length) }), p.me || p.i == null ? el("span", { text: p.name + (p.me ? ` (${tr("вы")})` : "") }) : el("span", {}, nameBtn(p.name, { table: t.code, i: p.i })), p.best == null ? el("em", { text: far1 ? "ещё не ходит" : when === "today" ? "ещё без результата" : "без результата" }) : el("b", { text: far1 ? FAR(p.best) : String(p.best) }))));
    }
    function board(res) {
      const left = my.max - my.tries, pals = by === "pals", play = left > 0 ? act(big(my.tries ? "Ещё попытка" : pals ? "Играть уровень дня" : "Играть"), begin) : null, kids = [];
      if (res) kids.push(el("div", { cls: "big2", text: String(res.points) }), el("p", { cls: "mid", text: tr("Выбито {0} из {1}.", res.out, Asyk.daily(res.day).set.length) + " " + tr("Ваш лучший результат сегодня: {0}", my.best || 0) }), res.gift && el("p", { cls: "mid", text: res.gift }));
      else if (pals) kids.push(el("p", { text: when === "trek" ? "Здесь видно, кто дальше всех ушёл в бесконечном походе." : "Каждый день новый уровень, один на всех. В таблице видно, кто выбил больше." }));
      else kids.push(el("p", { text: `${date(my.day)}. ${tr("У всех один и тот же уровень: 5 бросков, чем больше асыков, тем больше очков.")}${my.best != null ? " " + tr("Ваш лучший результат сегодня: {0}", my.best) : ""}` }));
      if (res) kids.push(repBtn()); if (!pals) kids.push(play, el("p", { cls: "mid gap", text: tries(left) }), soft("Таблица друзей", () => { Snd.tap(); by = "pals"; board(); deeper(() => { by = "solo"; board(res); }); }));
      else if (my.tables.length) {
        const t = my.tables[tab = Math.min(tab, my.tables.length - 1)], seg = (items, cur, on) => el("div", { cls: "seg" }, ...items.map((x, i) => el("button", { text: x, "aria-pressed": String(i === cur), on: () => { const f = up; Snd.tap(); on(i); board(res); if (f) deeper(f); } })));
        if (my.tables.length > 1) kids.push(seg(my.tables.map((x, i) => tr("Таблица {0}", i + 1)), tab, i => { tab = i; }));
        kids.push(seg(["Сегодня", "Вчера", save.purse.march && "Поход"].filter(Boolean), ["today", "before", "trek"].indexOf(when), i => { when = ["today", "before", "trek"][i]; }), rows(), when === "trek" && el("p", { cls: "ask", text: "Сколько полей прошёл каждый за один поход, лучший результат." }), el("p", { cls: "mid gap", text: tr("Код таблицы: {0}. Кто откроет ссылку, попадёт в неё.", t.code) }), ...invite(link("t", t.code), "Заходи в нашу таблицу по асыкам, сравним, кто больше выбьет"));
      } else kids.push(el("p", { cls: "or", text: "Соревнуйтесь с друзьями: создайте таблицу и отправьте им ссылку." }));
      if (pals && !my.tables.length) kids.push(...nameBox(), el("div", { cls: "two" }, act(soft("Создать таблицу"), async () => { if (!named()) return; const r = await call("table", { name: id.name }); if (!r.ok) return oops(r.error); my = r.me; tab = my.tables.length - 1; board(res); })), el("p", { cls: "or", text: "Есть код от друга?" }), codeBox());
      if (pals && when === "trek" && my.tables.length) kids.push(el("p", { cls: "gap" }), big("В поход", () => { Snd.tap(); trekHome(); })); else if (pals) kids.push(el("p", { cls: "gap" }), play, el("p", { cls: "mid gap", text: tries(left) }));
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
/*trek.js*/
/*share.js*/
/*app.js*/
/*crowd.js*/
/*box.js*/
/*fest.js*/
/*find.js*/
/*team.js*/
/*pals.js*/
    /* ----- invitations and stars brought from the first page ----- */
    function arrive() {
      mark(""); beat9();
      const th = /^#r=([\w-]{40,4000})$/.exec(location.hash), st = /^#s=([0-3]{24,199})([a-z]*)$/.exec(location.hash), pc = Q.get("p"), d = Q.get("d"), t = Q.get("t"), q = Q.get("c"), g = Object.prototype.hasOwnProperty.call(Arc.names, Q.get("g")) ? Arc.names[Q.get("g")] : null; if (st) { load({ stars: [...st[1]].map(Number), dye: st[2], mute: save.mute }); keep(); page = -1; menu(); }
      if (st || d || t || q || th || pc || Q.get("from") || Q.get("utm_source")) try { history.replaceState(history.state, "", location.pathname + (Q.get("me") ? "?me=" + Q.get("me") : "")); } catch (e) {}
      if (th) return watchThrow(th[1]); if (pc) return void profile({ who: pc.toUpperCase().slice(0, 6) }); if (d && d.toUpperCase() !== id.room) card(g ? tr("Вас зовут в «{0}»", tr(g[0])) : Q.get("m") === "2" ? "Вас зовут играть двое на двое" : "Вас зовут в дуэль", [...nameBox(), ...(g ? g[2] : Q.get("m") === "2" ? ["Две команды, каждый со своего телефона. Друзья из одной команды бросают по очереди. До 8 асыков на команду."] : ["Бросаете по очереди. До скольких играть и какое правило, скажем перед началом."]).map((x, i) => el("p", { cls: i ? "" : "gap", text: x })), ...(!g && Q.get("m") !== "2" ? [...bring(), el("p", { cls: "gap" })] : []), act(big("Играть"), async () => { if (named()) await join(d); })]);
      else if (d) duel(); else if (q) called(q); else if (t) card("Вас зовут в таблицу", [...nameBox(), el("p", { cls: "gap", text: "Каждый день новый уровень, один на всех. В таблице видно, кто выбил больше." }), act(big("Войти в таблицу"), async () => { if (named()) await intoTable(t); })]);
    }
    for (const [b, f] of [["bfind", () => find("")], ["bduel", duel], ["bteam", team], ["bpals", () => friends()], ["bday", () => daily("solo")], ["btab", () => { when = "today"; daily("pals"); }], ["bbat", () => rival("batyr")], ["bmer", () => rival("mergen")], ["bsea", season], ["bcup", tourney], ["btrek", trekHome]]) $(b).onclick = () => { press1(); f(); };
    $("nx").onclick = () => { Snd.tap(); shut(); }; $("tcoin").hidden = false; $("tcoin").onclick = () => $("bdye").click();
    return { mailTip, pump, mark, tried, beat: beat9, known: () => !!(id.name || id.room || id.cup || id.acc || id.open), settings: setup, arcade, find, seat4, sideNames, pulse: now1 => { if (now1) popped = 0; return pulse4(); }, quitTeam: () => { forget(); leave(); }, festCard, festChip, sync, ask, shot3, sure3, late3, end3: g => duelEnd(g), now: () => Date.now() + off, quick: q => { if (net && net.tell) net.tell(q); }, unlook, openCup, boxRow, boxCard, marched, marchTip, trekEnd, trekChip, sendThrow, tryIt, dyeOf, kinds: () => !!(net && !net.watch && net.view && net.view.kn), sent, begun, duo, next, late, botEnd, duelEnd, dayEnd, close, arrive, saved, pull, chips, fresh, tell, dug, buy, buyFx, today, shut: () => shut() };
  })();
