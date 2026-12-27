    /* ----- tasks of the day and coins. The server repeats every finished game itself, so a phone can't make coins up ----- */
    const TASK = { day: "Сыграйте уровень дня", duel: "Сыграйте дуэль: с другом, ботом или чемпионом уровней", out: "Выбейте 20 асыков", win: "Победите 3 раза", stars: "Возьмите три звезды на двух уровнях", pair: "Выбейте два асыка одним броском, два раза", khan: "Выбейте хана: он есть на уровне 6 и в сложной дуэли", chain: "Сделайте три метких броска подряд" };
    let looked = 0, busy = false, toastT = 0; const ready = () => save.purse.day === dayOf() ? save.purse.list.filter(q => q.got >= q.n).length : 0;
    function toast(t) { $("toast").textContent = t; $("toast").classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => $("toast").classList.remove("on"), 3600); }
    function chips() { trekChip(); festChip(); $("coins").textContent = save.purse.coins; $("sm3").textContent = save.purse.day === dayOf() ? tr("Задания дня: {0} из {1}", ready(), 3) : tr("Сақа, асыки и задания дня"); flag(); if (Date.now() - looked > 12e4) fresh(); }
    function flag() { for (const b of ["bcup", "go2"]) $(b).classList.toggle("on", !!id.turn); $("scup").textContent = tr(id.turn ? "Вас ждёт матч" : "3–8 друзей"); $("sm2").textContent = tr(id.turn ? "Вас ждёт матч турнира" : "Дуэль, турнир, таблица и сезон"); flag4(); }
    function got(p, quiet, lvl = 0) {
      if (p.now) { const d = p.now - Date.now(); skew = Math.abs(d) > 9e4 ? d : 0; if (Math.abs(skew - (id.skew || 0)) > 9e4) { id.skew = skew; keepId(); } delete p.now; }
      const old = save.purse, had = q => old.day === p.day && old.list.some(o => o.id === q.id && o.got >= o.n), n = p.list.filter(q => q.got >= q.n && !had(q)).length, plus = p.coins - old.coins - lvl; save.purse = p; save.gems = save.gems.filter(g => p.owned.includes("gem-" + g) || (id.games || []).some(q => q.gem === g));
      if (!has(DYE.find(x => x[0] === save.dye))) save.dye = "red"; if (!has(SETS.find(x => x[0] === save.set))) save.set = "bone"; keep(); if (!quiet && old.day && n && plus > 0) { toast(tr("Задание выполнено! Монет: +{0}, асыков: +{1}", plus, plus / 10)); Snd.bonus(); }
      if (mode === "menu") { chips(); dirty = true; } if (!$("sheet").hidden && !$("ctabs").hidden && !wish) sheet("dyes");
    }
    async function fresh() {                             // what waited for the network goes first, then the purse and the tournament
      if (busy) return; busy = true; looked = Date.now(); let told = false;
      try {
        while (id.games && id.games.length) { const r = await call("game", id.games[0]); if (r.lost) return; id.games.shift(); keepId(); if (r.ok) { got(r.purse, false, r.plus | 0); told = true; } }
        if (!told) { const r = await call("purse", { s: 1 }); if (r.lost) return; if (r.ok) got(r.purse); } if (id.cup) { const c = await call("cup", { code: id.cup }); if (c.ok) heed(c.cup); else if (!c.lost) heed(null); }
      } finally { busy = false; }
    }
    /* coins for a level come once for each of its stars. What the server has paid stands in the purse, what still waits for the network in the queue; a win is sent even when the tasks of the day are done */
    const PAY = Asyk.PAY, paid = i => Math.max(+(save.purse.lv || "")[i] || 0, ...(id.games || []).filter(g => g.pay && g.level === i).map(g => g.pay)), earned = () => [...save.purse.lv || ""].reduce((a, c) => a + PAY[+c], 0);
    function tell() {
      const n = bot || M.over !== "win" ? 0 : M.stars(), due = n && M.log.length <= 80 ? Math.max(0, PAY[n] - PAY[paid(level)]) : 0;
      if ((ready() < 3 || due) && M.log.length <= 80) { const g = { day: dayOf(), shots: M.log.map(s => s.late ? { late: 1 } : bot && s.k ? Object.assign(thin(s), { k: s.k }) : thin(s)) }; if (bot) Object.assign(g, { arena: bot.arena, hard: !!bot.hard, mix: !!bot.mix, seed: M.seed, first: bot.first, fair: 1, nw: 1, rl: bot.rl }); else { g.level = level; if (M.tries) g.tries = M.tries; if (M.L.goal === "hat" || M.L.game) g.seed = M.seed; } if (M.kinds[0] !== "usual") g.kind = M.kinds[0]; if (due) g.pay = n; const l = (id.games || []).concat(g), more = l.filter(q => !q.pay && !q.gem).slice(0, -6); id.games = l.filter(q => !more.includes(q)).slice(-40); keepId(); }
      setTimeout(fresh, 300); return due;
    }
    /* a treasure is told of at once, with the throws so far: the game may be left or lost, what was found stays found */
    function dug(gem) { const g = { day: dayOf(), level, gem, shots: M.log.map(s => thin(s)) }; if (M.tries) g.tries = M.tries; if (M.kinds[0] !== "usual") g.kind = M.kinds[0]; id.games = (id.games || []).concat(g); keepId(); setTimeout(fresh, 300); }
    async function buy(item) { const r = await call("buy", { item }); if (r.ok) { got(r.purse, true); Snd.bonus(); return ""; } return r.error; }
    async function buyFx(item) { const r = await call("fx", { item }); if (r.ok) { got(r.purse, true); return ""; } if (r.lost) setTimeout(fresh, 1500, true); return r.error; }
    function today(box, sum, part) {                           // the three tasks at the top of the collection
      const p = save.purse, on = p.day === dayOf(), h = el("h3", { text: "Задания дня" }); h.insertAdjacentHTML("beforeend", sum);
      if (part === "bag") return box.replaceChildren(sack()); box.replaceChildren(h, el("p", { text: "За каждое задание 20 монет и 2 асыка в мешочек, за все три ещё столько же. Завтра будут новые." }), ...on ? p.list.map(q => { const bar = el("s", {}); bar.style.width = `${q.got / q.n * 100}%`; return el("div", { cls: "task" + (q.got >= q.n ? " ok" : "") }, el("span", { text: TASK[q.id] }), el("b", { text: q.got >= q.n ? "✓" : `${q.got}/${q.n}` }), el("u", {}, bar)); }) : [el("p", { text: "Загружаю…" })], el("p", { cls: "gap2", text: "Считаются уровни, дуэли и уровень дня, если доиграть до конца. Без интернета игра запомнит их и засчитает позже." }), el("h3", { text: "Монеты за уровни" }), el("p", { text: "Победа приносит 3 монеты, вторая и третья звезда ещё по одной. Каждый уровень платит один раз. Пройденные раньше тоже: просто сыграйте их снова." }), (() => { const n = earned(), top = PAY[3] * LEVELS.length, bar = el("s", {}); bar.style.width = `${n / top * 100}%`; return el("div", { cls: "task" }, el("span", { text: "Собрано за уровни" }), el("b", { text: `${n}/${top}` }), el("u", {}, bar)); })());
    }
    function sack() {                                   // the bag of asyks: what it is for
      const p = save.purse; return el("div", { cls: "bag" }, el("i", {}), el("span", {}, el("b", { text: tr("В мешочке {0}", asyks(p.bag)) }), el("small", { text: tr("Их ставят в дуэли с другом и меняют на анимации. Больше всего было: {0}. Если осталось меньше 5, на другой день снова будет 5.", p.top) })));
    }

    /* ----- tournament: 3 to 8 friends, one link, the loser is out ----- */
    let cup = null, cupT = 0; const CUPTIP = "Играют от 3 до 8 друзей, проигравший выбывает. Если вас не 4 и не 8, кто-то проходит первый круг без игры. На каждый матч есть сутки.";
    const mineNow = c => c && c.phase === "play" ? c.m.findIndex(m => m.room) : -1, nameOf = k => k == null ? "…" : k < 0 ? tr("нет соперника") : cup.p[k].name;
    function heed(c) { cup = c; if (!c) id.cup = null; id.turn = mineNow(c) >= 0; keepId(); if (mode === "menu") flag(); }
    async function tourney() { if (id.cup) return openCup(id.cup); newCup(); }
    let cupGame = "";                                    // a tournament may be played in one of the arcades too
    function newCup() {
      const what = el("div", { cls: "seg s4", role: "group", "aria-label": "Во что играть" }), rest1 = el("div", {}, modes("В обычном турнире можно играть по очереди: бросили и ушли. В сложном соперники играют одновременно, партии идут в таблицу сезона."), el("label", { text: "Арена" }), arenas()), tip = el("p", { cls: "ask" });
      const pick = k => { cupGame = k; what.replaceChildren(...["", ...Object.keys(Arc.names)].map(q => el("button", { "aria-pressed": String(q === k), text: q ? Arc.names[q][0] : "Асық ату", on: () => { Snd.tap(); pick(q); } }))); rest1.hidden = !!k; tip.textContent = k ? tr(Arc.names[k][1]) + ". " + tr(k === "eki" ? "Заходите на матч вместе, в одно время." : "Ходить можно по очереди: сделали ход и ушли.") : ""; }; pick(cupGame);
      card("Турнир", [el("p", { text: CUPTIP }), el("label", { text: "Во что играть" }), what, tip, rest1, ...nameBox(), el("p", { cls: "gap" }),
        act(big("Создать турнир"), async () => { if (!named()) return; const r = await call("cupnew", { ...myself(), arena, duo: 1, game: cupGame, hard: !!id.hard, mix: mixing() }); r.ok ? inCup(r.cup) : oops(r.error); }),
        ...haveCode(joinCup, "ccode", "Код турнира")]);
    }
    function inCup(c) { id.cup = c.code; heed(c); if (mode === "menu" && pane !== "pals") menu("pals"); drawCup(); }
    async function joinCup(c, yes) {
      const r = await call("cupin", { code: String(c).trim().toUpperCase(), hard: !!yes, ev: 1, arc: 1, duo: 1, ...myself() }); if (r.ok) return inCup(r.cup); if (!r.hard) return oops(r.error); const own = $("nt").textContent === tr("Турнир");
      card("Сложный турнир", [el("p", { text: tr(HARDTIP) + " " + tr("Соперники играют матч одновременно, поэтому договоритесь о времени.") }), el("p", { text: OPEN }), act(big("Играть"), () => joinCup(c, true)), el("div", { cls: "two" }, soft("Не сейчас", () => { Snd.tap(); show("net", false); }))]); if (own) deeper(newCup);
    }
    function called(c) { if (id.cup === c.toUpperCase()) return openCup(id.cup); card("Вас зовут в турнир", [el("p", { text: CUPTIP }), ...nameBox(), el("p", { cls: "gap" }), act(big("Войти в турнир"), async () => { if (named()) await joinCup(c); })]); }
    async function openCup(c, note) {
      card("Турнир", [note && el("p", { text: note }), el("p", { text: "Загружаю…" })]); $("nb").dataset.k = "cup"; const r = await call("cup", { code: c }); if ($("net").hidden || $("nb").dataset.k !== "cup") return;
      if (r.ok) { inCup(r.cup); if (note) $("nb").prepend(el("p", { text: note })); } else if (r.lost) { oops(r.error); $("nb").append(act(soft("Обновить"), () => openCup(c, note))); } else { heed(null); newCup(); oops(r.error); }
    }
    function watch() { clearTimeout(cupT); const v = cup.v, lives = c => JSON.stringify(c.m.map(m => m.live)), old = lives(cup); cupT = setTimeout(async () => { if ($("net").hidden || $("nb").dataset.k !== "cup" || !id.cup) return; if (document.hidden) return watch(); const r = await call("cup", { code: id.cup }); if ($("net").hidden || $("nb").dataset.k !== "cup") return; if (r.ok) { heed(r.cup); if (r.cup.v !== v || lives(r.cup) !== old) { const y = $("net").scrollTop; drawCup(); $("net").scrollTop = y; return; } } watch(); }, 8000); }
    const quit = async o => { const r = await call("cupout", Object.assign({ code: cup.code }, o)); if (!r.ok) return oops(r.error); if (o) { heed(r.cup); return drawCup(); } heed(null); leave(); };
    function drawCup() {
      const c = cup, me = c.p[c.me], kids = [], kind = c.game ? tr(Arc.names[c.game][0]) : `${tr(c.hard ? "Сложная" : c.mix ? "С событиями" : "Обычная")}, ${tr("арена: {0}", tr(ARENA[c.arena].name))}`;
      if (c.phase === "wait") {
        kids.push(el("p", { cls: "mid", text: `${kind}. ${tr("Отправьте друзьям ссылку или код:")}` }), el("div", { cls: "code", text: c.code }), callBox(c.code, "cup"), ...invite(link("c", c.code), c.hard ? "Турнир по асыкам, сложная дуэль. Заходи!" : "Турнир по асыкам. Заходи!"), el("label", { cls: "gap", text: tr("Игроков: {0} из 8", c.p.length) }),
          el("ul", {}, ...c.p.map((p, i) => el("li", { cls: i === c.me ? "me" : "" }, el("i", { text: String(i + 1) }), i === c.me ? el("span", { text: `${p.name} (${tr("вы")})` }) : el("span", {}, nameBtn(p.name, { cup: c.code, i })), c.boss && i !== c.me && act(el("button", { cls: "x", "aria-label": "Убрать", text: "×" }), () => quit({ i, name: p.name }))))),
          el("p", { cls: "mid gap", text: c.boss ? c.p.length < 3 ? "Нужно хотя бы трое. Когда зайдёт восьмой, турнир начнётся сам." : "Ждёте ещё кого-то или начинаем?" : tr("Турнир начнёт {0}. Страницу можно закрыть и зайти позже.", c.p[0].name) }),
          c.boss && c.p.length > 2 && act(big("Начать турнир"), async () => { const r = await call("cupgo", { code: c.code }); if (!r.ok) return oops(r.error); heed(r.cup); drawCup(); }), el("div", { cls: "two" }, act(soft("Выйти из турнира"), () => quit())));
      } else {
        const my = mineNow(c), names = c.size > 4 ? ["Четвертьфинал", "Полуфинал", "Финал"] : ["Полуфинал", "Финал"], WHY = { free: "без игры", late: "время вышло", out: "соперник вышел" }; let at = 0;
        if (c.phase === "over") kids.push(el("div", { cls: "big2", text: c.champ === c.me ? "Вы чемпион!" : c.champ < 0 ? "Без победителя" : c.p[c.champ].name }), el("p", { cls: "mid", text: c.champ < 0 ? "В финал никто не вышел." : c.champ === c.me ? "Турнир ваш. Он записан в статистику." : "Победитель турнира" }));
        else if (my >= 0) { const m = c.m[my], foe = c.p[m.a === c.me ? m.b : m.a].name; kids.push(el("p", { cls: "mid", text: tr("Ваш соперник: {0}. На матч осталось часов: {1}.", foe, Math.max(1, Math.ceil(m.wait / 36e5))) + (c.hard || c.game === "eki" ? " " + tr("Зайдите одновременно.") : "") }), act(big("Играть матч"), async () => { const r = await call("join", { code: m.room }); if (!r.ok) return oops(r.error); clearTimeout(cupT); enter(r.view); })); }
        else kids.push(el("p", { cls: "mid", text: me.out || c.m.some(m => m.mine && m.w != null && m.w !== c.me) ? "Вы выбыли. Матчи других можно смотреть ниже." : "Вы прошли дальше. Соперник станет известен, когда доиграют другие. Пока можно посмотреть их матч." }));
        for (let n = c.size / 2, r = 0; n >= 1; n /= 2, r++) { kids.push(el("label", { cls: "gap", text: names[r] })); for (let i = 0; i < n; i++, at++) { const m = c.m[at], line = k => el("div", { cls: m.w == null ? "" : m.w === m[k] && m.w >= 0 ? "won" : "lost" }, m[k] == null || m[k] < 0 || m[k] === c.me ? el("span", { text: nameOf(m[k]) + (m[k] === c.me ? ` (${tr("вы")})` : "") }) : el("span", {}, nameBtn(nameOf(m[k]), { cup: c.code, i: m[k] })), m.sc || m.live && m.live.sc ? el("b", { text: String((m.sc || m.live.sc)[k === "a" ? 0 : 1]) }) : m.w != null && m.w === m[k] && WHY[m.why] ? el("em", { text: WHY[m.why] }) : null); kids.push(el("div", { cls: "pair" + (at === my ? " me" : "") }, line("a"), line("b"), my < 0 && m.look && lookRow(m, at))); } }
        kids.push(el("p", { cls: "ask gap", text: `${kind}. ${tr("Код: {0}", c.code)}` }));
        const live = c.p.map((p, i) => i).filter(i => i !== c.me && !c.p[i].out && c.m.some(m => m.w == null && (m.a === i || m.b === i)));
        if (c.phase === "over") kids.push(big("Новый турнир", () => { Snd.tap(); heed(null); newCup(); }));
        else if (c.boss && live.length) { const s = el("select", { "aria-label": "Кого убрать" }, el("option", { value: "", text: "Убрать пропавшего игрока" }), ...live.map(i => el("option", { value: String(i), text: c.p[i].name }))); s.onchange = () => { const i = +s.value; if (s.value !== "") sure4("Убрать игрока?", tr("{0} проиграет свой матч, соперник пройдёт дальше.", c.p[i].name), "Убрать", () => quit({ i, name: c.p[i].name }), drawCup); }; kids.push(s); }
        if (c.phase === "play" && !me.out && !c.m.some(m => m.mine && m.w != null && m.w !== c.me)) kids.push(el("div", { cls: "two" }, soft("Выйти из турнира", () => { Snd.tap(); sure4("Выйти из турнира?", "Ваш матч будет проигран, вернуться нельзя.", "Выйти", () => quit(), drawCup); })));
      }
      card("Турнир", kids, () => { clearTimeout(cupT); show("net", false); if (mode !== "menu") menu(); }); $("nb").dataset.k = "cup"; if (c.phase !== "over") watch();
    }
    const toCup = (kind, v) => kind("К турниру", () => { Snd.tap(); menu(); openCup(v.cup); });
    function meet(v) { const foe = v.p[1 - v.me].name; card("Ждём соперника", [el("p", { cls: "mid", text: tr("{0} ещё не в игре. В сложном турнире часы идут, поэтому играют вместе. Матч начнётся сам, как только соперник зайдёт.", foe) }), toCup(soft, v)], leave); }
    function cupEnd(v, win, gift) {
      if (M.over === "draw") return card("Ничья", [el("div", { cls: "big2", text: `${M.score[net.me]}:${M.score[1 - net.me]}` }), el("p", { cls: "mid", text: "Дальше проходит один, поэтому матч играют ещё раз." }), emoRow(), act(big("Сыграть ещё раз"), askGame("again", { fair: 1, fx: save.fx })), toCup(soft, v)], leave);
      const last = cup && cup.size && cup.m.findIndex(m => m.room === v.code) === cup.size - 2; if (win) Snd.bonus(); card(win ? "Жеңіс! Победа" : tr("Победил {0}", net.foe), [el("div", { cls: "big2", text: `${M.score[net.me]}:${M.score[1 - net.me]}` }), el("p", { cls: "mid", text: last ? win ? "Это был финал, турнир ваш!" : "Это был финал, у вас второе место." : win ? "Вы проходите дальше." : "На этом турнир для вас закончен, но можно посмотреть, кто победит." }), v.game === "kerl" && M.score[0] === M.score[1] && el("p", { cls: "mid", text: "Счёт равный, решил самый близкий камень." }), v.hard && gained(`${v.code}-${net.round}`), gift && el("p", { cls: "mid", text: gift }), emoRow(), toCup(big, v), !v.game && repBtn(), foeBtn(v)], leave);
    }

