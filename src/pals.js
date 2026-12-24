    /* ----- profiles and friends (server/social.js). Another player is named by the code of his profile or by his place in a game, a tournament or a table.
       Nobody sees a profile before its owner has read what will be seen ----- */
    let prof = null, pals4 = null, popped = 0; const called4 = {}, seenCalls = new Set();
    const brief = () => ({ stars: total(), levels: save.stars.filter(x => x).length, run: save.run.top, dye: save.dye, kit: save.set, name: id.name });
    const known = (id1, of) => of.some(x => x[0] === id1) ? id1 : of[0][0], ava = (d, size) => { const c = pic("buk", known(d || "red", DYE), size * 2); c.className = "ava"; c.style.width = c.style.height = size + "px"; c.setAttribute("aria-hidden", "true"); return c; };
    const dyesOf = p => DYE.filter(d => price(d[0]) || d[4] || d[5] ? p.owned.includes(d[0]) : d[3] ? p.run >= d[3] : d[1] <= p.stars), KINDS5 = { duel: "Дуэль", team: "Двое на двое", cup: "Турнир" }, kindName = k => tr(KINDS5[k] || Arc.names[k] && Arc.names[k][0] || "Дуэль");
    /* a card that comes back exactly as it was */
    const stash = () => { if ($("net").hidden) return null; const t = $("nt").textContent, k = $("nb").dataset.k, kids = [...$("nb").childNodes], f = shut, u = up, y = $("net").scrollTop; return () => { cards++; $("nt").textContent = t; $("nb").replaceChildren(...kids); if (k) $("nb").dataset.k = k; else delete $("nb").dataset.k; shut = f; up = u; show("net", true); $("net").scrollTop = y; if (k === "cup" && cup) watch(); if (net && net.view) wantPal(net.view); }; };
    const under = (back, kids) => back ? [...kids, el("div", { cls: "two" }, soft("Назад", () => { Snd.tap(); back(); }))] : kids, closing = back => { if (back) deeper(back); };
    const nameBtn = (name, ref, cls) => el("button", { cls: "nm " + (cls || ""), "aria-label": tr("Профиль: {0}", name), on: () => { Snd.tap(); profile(ref, stash()); } }, name);

    /* what others will see, before anything is shown */
    function intro(then, back) {
      let open1 = id.open || 1; const seg = el("div", { cls: "seg" }), tip = el("p", { cls: "ask" }), pick = n => { open1 = n; seg.replaceChildren(...["Все, с кем играю", "Только друзья"].map((t, i) => el("button", { text: t, "aria-pressed": String(n === i + 1), on: () => { press1(); pick(i + 1); } }))); tip.textContent = tr(n === 1 ? "Профиль откроет тот, с кем вы играли, и тот, у кого есть ваша ссылка или код." : "Остальные увидят только имя и смогут отправить заявку."); }; pick(open1);
      card("Что увидят другие", under(back, [el("ul", { cls: "sees" }, ...[["Видно", "Имя, сақа, звёзды и уровни, победы, звание и коллекция."], ["Видно друзьям", "Что вы сейчас в игре и ваш счёт друг с другом."], ["Видит автор игры", "Кто заходил и во что играл, без почты."], ["Не видит никто", "Почту, монеты и сколько асыков в мешочке."]].map(([a, b]) => el("li", {}, el("p", {}, el("b", { text: a }), el("span", { text: b }))))),
        ...nameBox(), el("p", { cls: "ask", text: "Имя видят все, с кем вы играете. Лучше прозвище, без фамилии, телефона и школы." }), el("label", { text: "Кто видит профиль" }), seg, tip, act(big(id.open ? "Сохранить" : "Открыть профиль"), async () => { if (!named()) return; const r = await call("profset", { name: id.name, open: open1, me: brief() }); if (!r.ok) return oops(r.error); mineIs(r.prof); then ? then() : cabinet(); }), id.open && el("p", { cls: "gap" }), id.open && soft("Удалить профиль и друзей", () => { Snd.tap(); dropAll(); })])); closing(back);
    }
    function mineIs(p) { prof = p; id.open = p.open; if (p.name && p.name !== "Игрок" && !p.blank) id.name = p.name; keepId(); }
    function dropAll() { card("Удалить профиль?", [el("p", { text: "Профиль, друзья, заявки и список заблокированных удалятся насовсем. Звёзды, монеты и коллекция останутся." }), act(big("Удалить насовсем"), async () => { const r = await call("profdel"); if (!r.ok) return oops(r.error); prof = pals4 = null; delete id.open; delete id.pn; delete id.asks; keepId(); cabinet(); }), el("div", { cls: "two" }, soft("Оставить", () => { Snd.tap(); cabinet(); }))]); deeper(cabinet); }
    const share4 = () => invite(link("p", prof.code), "Это мой профиль в «Асық ату». Добавляйся в друзья!");

    /* the head of a profile, its numbers and its shelf */
    const head4 = p => el("div", { cls: "pf" }, ava(p.dye, 76), el("div", {}, el("b", { text: p.name }), el("span", { text: `${tr(RANKS[rank(p.points)][1])}, ${points(p.points || 0)}` }), p.on && el("em", { text: "Сейчас в игре" })));
    const nums = p => nums5([["Уровни", [tile(tr("{0} из {1}", p.stars, LEVELS.length * 3), "звёзд"), tile(tr("{0} из {1}", p.levels, LEVELS.length), "уровней"), tile(p.dayTop, "рекорд уровня дня"), tile(p.trek, "полей в походе, рекорд")]], ["Дуэли", [tile(p.duels ? tr("{0} из {1}", p.wins, p.duels) : "0", p.duels ? "дуэлей выиграно" : "дуэлей сыграно"), tile(p.top, "побед подряд")]], ["Аркады и турниры", [tile(p.arcs, "побед в аркадах"), tile(p.cups, "турниров выиграно")]]]);
    function shelf(p) {
      const l = dyesOf(p).reverse(), n = p.owned.filter(x => x.startsWith("fx-")).length, show1 = l.slice(0, 10); return el("div", { cls: "shelf" }, el("label", { text: tr("Коллекция: сақа {0} из {1}, анимаций {2}", l.length, DYE.length, n) }), el("div", {}, ...show1.map(d => { const c = ava(d[0], 50); c.setAttribute("title", tr(d[2])); return c; }), l.length > 10 && el("span", { text: "+" + (l.length - 10) })));
    }
    /* my own profile */
    function mine4() {
      const open1 = !!(prof && prof.open), me = open1 ? prof : { name: id.name || tr("Игрок"), points: cab ? cab.points : 0 };
      return [head4(Object.assign({}, me, { dye: save.dye, on: false })), four(mine5()), el("p", { cls: "gap" }),
        open1 ? big(id.asks ? tr("Друзья, новых заявок: {0}", id.asks) : tr("Друзья: {0}", id.pn || 0), () => { press1(); friends(cabinet); }) : big("Открыть профиль", () => { press1(); intro(null, cabinet); }),
        el("p", { cls: "mid gap", text: open1 ? tr("Код профиля: {0}", prof.code) : "Профиль пока видите только вы" }),
        el("div", { cls: "two" }, soft("Статистика", () => { Snd.tap(); stats(room); }), soft("Настройки", () => { Snd.tap(); setup(room); })), cab && cab.boss && el("p", { cls: "gap" }), cab && cab.boss && soft("Игроки", () => { Snd.tap(); crowd9(room); }), el("p", { cls: "gap" }), shelf({ stars: total(), run: save.run.top, owned: save.purse.owned }),
        cab && cab.mail && !cab.email && el("p", { cls: "or", text: "Прогресс хранится только на этом телефоне." }), cab && cab.mail && !cab.email && soft("Привязать почту", () => { Snd.tap(); post5(room); })];
    }

    /* somebody's profile */
    async function profile(ref, back) {
      card("Профиль", under(back, [el("p", { text: "Загружаю…" })])); closing(back); const on = now(), r = await call("prof", Object.assign({ me: brief() }, ref)); if (!on()) return; if (!r.ok) return oops(r.error); shown4(r.prof, ref, back);
    }
    function shown4(p, ref, back) {
      if (p.me) { mineIs(p); return void cabinet(); } const again = () => profile(ref, back), kids = [];
      if (p.nick) kids.push(el("div", { cls: "pf" }, ava("red", 76), el("div", {}, el("b", { text: p.name }), el("span", { text: "Прозвище из «Найти игру»" }))), el("p", { text: "Имя и профиль откроются, когда согласятся оба." }));
      else if (p.closed) kids.push(el("div", { cls: "pf" }, ava("red", 76), el("div", {}, el("b", { text: p.name }), el("span", { text: "Профиль закрыт" }))), el("p", { text: "Его видят только друзья." }));
      else { kids.push(head4(p)); if (p.vs && p.vs[0] + p.vs[1]) kids.push(el("p", { cls: "mid", text: tr("Вы {0}, {1} {2}.", p.vs[0], p.name, p.vs[1]) })); }
      if (p.rel === "yes") kids.push(big("Играть вместе", () => { press1(); play4(p, () => shown4(p, ref, back)); }));
      else if (p.rel === "sent") kids.push(el("p", { cls: "mid", text: "Заявка отправлена. Когда её примут, вы станете друзьями." }));
      else kids.push(act(big(p.rel === "got" ? "Принять заявку" : "Добавить в друзья"), () => ask4(ref, back, q => shown4(q, ref, back))));
      if (!p.nick && !p.closed) kids.push(el("p", { cls: "gap" }), four(p), el("p", { cls: "gap" }), shelf(p));
      if (!p.nick && !p.closed) kids.push(soft("Статистика", () => { Snd.tap(); const b5 = () => shown4(p, ref, back); card(tr("Статистика: {0}", p.name), under(b5, nums(p))); closing(b5); }));
      kids.push(el("div", { cls: "two" }, p.rel === "yes" && soft("Удалить из друзей", () => { Snd.tap(); sure4("Удалить из друзей?", tr("{0} пропадёт из вашего списка, а вы из списка друга. Уведомления не будет.", p.name), "Удалить", async () => { const r = await call("paldel", ref); if (!r.ok) return oops(r.error); heard4(r.pals); friends(); }, again); }), soft("Заблокировать", () => { Snd.tap(); block4(ref, p.name, again); })));
      card("Профиль", under(back, kids)); closing(back);
    }
    async function ask4(ref, back, then) {
      const r = await call("palask", Object.assign({ me: brief() }, ref)); if (r.need) return intro(() => { back ? back() : show("net", false); ask4(ref, back, then); }, back); if (!r.ok) return oops(r.error); if (r.prof.rel === "yes") { Snd.bonus(); id.pn = (id.pn || 0) + 1; keepId(); } then(r.prof);
    }
    function sure4(title, text, yes, f, back) { card(title, [el("p", { text }), act(big(yes), f), el("div", { cls: "two" }, soft("Назад", () => { Snd.tap(); back(); }))]); deeper(back); }
    const block4 = (ref, name, back) => sure4("Заблокировать?", tr("{0} не увидит ваш профиль, не сможет звать вас и отправлять заявки, и «Найти игру» вас не сведёт. Разблокировать можно в «Друзьях».", name), "Заблокировать", async () => { const r = await call("block", ref); if (!r.ok) return oops(r.error); heard4(r.pals); friends(); }, back);

    /* the list of friends */
    const heard4 = l => { pals4 = l; id.pn = l.friends.length; id.asks = l.got.length; id.open = l.me.open; keepId(); flag4(); };
    async function friends(back) {
      if (!id.open) return intro(() => friends(back), back || (() => show("net", false))); card("Друзья", [el("p", { text: "Загружаю…" })]); closing(back); const on = now(), r = await call("pals", { me: brief() }); if (!on()) return; if (!r.ok) return oops(r.error); heard4(r.pals); if (!r.pals.me.open) return intro(() => friends(back)); list4(back);
    }
    function list4(back) {
      const l = pals4, kids = [], redo = () => list4(back), did = (a, o) => async () => { const r = await call(a, Object.assign({ me: brief() }, o)); if (r.need) return intro(() => friends(back), redo); if (!r.ok) return oops(r.error); if (a === "palyes") Snd.bonus(); heard4(r.pals); redo(); }, x = (label, f) => act(el("button", { cls: "x", "aria-label": label, text: "×" }), f);
      for (const c of l.calls) kids.push(callCard(c));
      if (l.got.length) kids.push(el("label", { text: "Хотят дружить" }), ...l.got.map(q => el("div", { cls: "pal new" }, ava(q.dye, 44), el("span", {}, el("b", { text: q.name }), q.nick && el("small", { text: "Из «Найти игру»" })), el("div", { cls: "yn" }, act(soft("Принять"), did("palyes", { id: q.id })), act(soft("Отклонить"), did("palno", { id: q.id })), soft("Заблокировать", () => { Snd.tap(); block4({ id: q.id }, q.name, redo); })))));
      kids.push(el("label", { cls: kids.length ? "gap" : "", text: l.friends.length ? tr("Друзья: {0}", l.friends.length) : "Друзья" }));
      if (l.friends.length) kids.push(...l.friends.map(f => el("div", { cls: "pal" }, ava(f.dye, 44), el("button", { cls: "nm", on: () => { Snd.tap(); profile({ who: f.code }, () => friends(back)); } }, el("b", { text: f.name }), el("small", { cls: f.on ? "on" : "", text: f.on ? "Сейчас в игре" : f.vs && f.vs[0] + f.vs[1] ? tr("Вы {0}, {1} {2}.", f.vs[0], f.name, f.vs[1]) : tr("звёзд: {0}", f.stars) })), soft("Играть", () => { press1(); play4(f, redo); })))); else kids.push(el("p", { text: "Пока никого. Отправьте свою ссылку или код, либо добавьте соперника после дуэли." }));
      const code = el("input", { id: "pcode", maxlength: "6", placeholder: "Код профиля", autocomplete: "off", autocapitalize: "characters", "aria-label": "Код профиля" }), open1 = act(soft("Найти"), async () => { const c = code.value.trim().toUpperCase(); if (!/^[A-Z0-9]{6}$/.test(c)) return oops("В коде профиля 6 букв и цифр"); const r = await call("prof", { who: c }); if (!r.ok) return oops(r.error); shown4(r.prof, { who: c }, () => friends(back)); }); code.onkeydown = e => { if (e.key === "Enter") open1.click(); };
      prof = Object.assign({}, prof, { code: l.me.code, open: l.me.open }); kids.push(el("label", { cls: "gap", text: "Добавить друга" }), el("div", { cls: "in" }, code, open1), el("p", { cls: "mid", text: "Ваш код:" }), el("div", { cls: "code", text: l.me.code }), ...share4());
      if (l.sent.length) kids.push(el("label", { cls: "gap", text: "Ждут ответа" }), el("ul", {}, ...l.sent.map(q => el("li", {}, el("span", { text: q.name }), x("Отозвать заявку", did("palno", { id: q.id }))))));
      if (l.blocks.length) kids.push(el("label", { cls: "gap", text: "Заблокированы" }), el("ul", {}, ...l.blocks.map(q => el("li", {}, el("span", { text: q.name }), act(soft("Разблокировать"), did("unblock", { id: q.id }))))));
      card("Друзья", under(back, kids)); closing(back);
    }

    /* playing together: a game is made, the friend is called into it */
    function play4(f, back) {
      const go = k => act(soft(kindName(k)), () => make4(f, k, back)); card(tr("Играть: {0}", f.name), [el("p", { text: "Во что? Друг увидит приглашение в игре. Если его сейчас нет, отправьте ему ссылку из следующего окна." }), el("div", { cls: "grid2" }, ...["duel", "kokpar", "qamal", "eki", "team", "cup"].map(go)), el("div", { cls: "two" }, soft("Назад", () => { Snd.tap(); back(); }))]); deeper(back);
    }
    async function make4(f, k, back) {
      if (k === "cup") {
        let c = id.cup && cup && cup.code === id.cup ? cup : null; if (id.cup && !c) { const r = await call("cup", { code: id.cup }); if (r.ok) c = r.cup; else if (r.lost) return oops(r.error); } if (c && c.phase === "play") return oops("Ваш турнир ещё идёт, доиграйте его или выйдите"); if (!c || c.phase === "over") { const r = await call("cupnew", { name: id.name, arena, game: "", hard: false, mix: id.mix !== false, fair: 1, kn: 1, lv: 1, dye: save.dye, fx: save.fx }); if (!r.ok) return oops(r.error); c = r.cup; }
        await send4(f, c.code, "cup"); return inCup(c);
      }
      if (id.room) { const r = await call("state", { code: id.room }); if (r.lost) return oops(r.error); const v = r.ok && r.view; if (v && v.phase === "play") return sure4("У вас идёт игра", tr("Чтобы позвать: {0}, нужно выйти из начатой игры.", f.name), "Выйти и позвать", async () => { forget(); await make4(f, k, back); }, back); forget(); }
      const o = { name: id.name, arena, mix: id.mix !== false, fair: 1, kn: 1, lv: 1, dye: save.dye, fx: save.fx }, r = await (k === "team" ? call("team", o) : call("create", Object.assign(o, { hard: false, stake: 0 }, k === "duel" ? { nw: 1, ser: serial() ? 1 : 0, rn: id.rn | 0 } : { game: k, arena: "felt" }))); if (!r.ok) return oops(r.error); await send4(f, r.view.code, k); enter(r.view);
    }
    async function send4(f, code, k) { const r = await call("call", { who: f.code, code, kind: k === "cup" ? "cup" : "" }); if (r.ok) (called4[code] = called4[code] || new Set()).add(f.name); else toast(tr(r.error)); return r.ok; }
    /* in every waiting room: one more friend can be called without a link */
    function callBox(code, k) {
      if (!id.pn) return null; const box = el("div", { cls: "callb" }), said1 = () => { const s = called4[code]; return s && s.size ? el("p", { cls: "mid", role: "status", text: tr("Позвали: {0}", [...s].join(", ")) }) : null; };
      const fold = () => box.replaceChildren(...[said1(), act(soft("Позвать друга из списка"), async () => { const r = await call("pals"); if (!r.ok) return oops(r.error); heard4(r.pals); wide(); })].filter(Boolean)), wide = () => box.replaceChildren(...[said1(), ...pals4.friends.slice(0, 30).map(f => el("div", { cls: "pal" }, ava(f.dye, 36), el("span", {}, el("b", { text: f.name }), el("small", { cls: f.on ? "on" : "", text: f.on ? "Сейчас в игре" : "Не в игре" })), called4[code] && called4[code].has(f.name) ? el("em", { text: "Позвали" }) : act(soft("Позвать"), async () => { if (await send4(f, code, k)) wide(); }))), soft("Свернуть", () => { Snd.tap(); fold(); })].filter(Boolean)); fold(); return box;
    }
    /* somebody calls me */
    const callCard = c => el("div", { cls: "pal new" }, ava(c.dye, 44), el("span", {}, el("b", { text: c.name }), el("small", { text: tr("Зовёт играть: {0}", kindName(c.kind)) })), el("div", { cls: "yn" }, act(soft("Играть"), () => come4(c)), act(soft("Не сейчас"), async () => { await call("callno", { id: c.id }); quiet4(); if (pals4) pals4.calls = pals4.calls.filter(x => x.id !== c.id); $("nt").textContent === tr("Друзья") ? friends() : show("net", false); })));
    const quiet4 = () => { id.ring = 0; keepId(); flag4(); };
    async function come4(c) { if (c.kind === "cup") { if (id.cup && id.cup !== c.code && id.turn) return oops("Ваш турнир ещё идёт, доиграйте его или выйдите"); quiet4(); return joinCup(c.code); } if (id.room && id.room !== c.code) forget(); quiet4(); await join(c.code); }
    function flag4() { const n = id.asks || 0; $("bme").classList.toggle("dot", n > 0 || !!id.ring); $("bpals").classList.toggle("on", n > 0 || !!id.ring); $("spals").textContent = n ? tr("Новых заявок: {0}", n) : id.pn ? tr("Ваших друзей: {0}", id.pn) : tr("Профили и заявки"); if (!id.turn) $("sm2").textContent = tr(id.ring ? "Вас зовут играть" : n ? "Новая заявка в друзья" : "Дуэль, турнир, таблица и сезон"); }
    async function pulse4() {                            // is anybody asking or calling; tells friends that I'm here
      if (!id.open || document.hidden || Date.now() - popped < (mode === "menu" ? 24e3 : 55e3)) return; popped = Date.now(); const r = await call("inbox", { me: brief() }); if (!r.ok) return; const more = id.pn != null && r.friends > id.pn, asks = r.asks > (id.asks || 0); id.pn = r.friends; id.asks = r.asks; id.ring = r.calls.length ? 1 : 0; keepId(); flag4();
      const fresh1 = r.calls.filter(c => !seenCalls.has(c.id + c.code)); if (more) { toast(tr("У вас новый друг!")); Snd.bonus(); } else if (asks && !fresh1.length) toast(tr("Новая заявка в друзья")); if (!fresh1.length) return; for (const c of fresh1) seenCalls.add(c.id + c.code); Snd.bonus(); if (navigator.vibrate) try { navigator.vibrate([30, 60, 30]); } catch (e) {}
      if (mode === "menu" && $("net").hidden && $("sheet").hidden) card("Вас зовут играть", r.calls.map(callCard)); else toast(tr("{0} зовёт играть. Приглашение ждёт в «Друзьях»", fresh1[0].name));
    }
    setInterval(pulse4, 5000); document.addEventListener("visibilitychange", () => { if (!document.hidden) popped = Math.min(popped, Date.now() - 2e4); });

    /* after a game: the rival's profile, and with a stranger the friendship both have to want */
    const foeBtn = v => soft(tr("Профиль: {0}", net ? net.foe : ""), () => { Snd.tap(); profile({ room: v.code }, stash()); });
    const palBox = v => { const e = el("div", { id: "palo", cls: "palo" }); e.dataset.room = v.code; draw4(e, v.pal || [0, 0]); return e; };
    function draw4(e, q) {
      const ref = { room: e.dataset.room }, k = q.join(); if (e.dataset.k === k) return; e.dataset.k = k; const add = label => act(soft(label), async () => { const back = stash(); await ask4(ref, back, p => draw4(e, p.rel === "yes" ? [1, 1] : [1, 0])); }), no = soft("Не играть больше вместе", () => { Snd.tap(); const back = stash(); sure4("Не играть больше вместе?", "«Найти игру» больше не сведёт вас с этим соперником, и он не сможет отправить заявку.", "Больше не играть", async () => { const r = await call("block", ref); if (!r.ok) return oops(r.error); heard4(r.pals); forget(); leave(); toast(tr("Готово, больше не встретитесь")); }, back); });
      e.replaceChildren(...(k === "1,1" ? [el("p", { cls: "mid", text: "Теперь вы друзья!" }), soft("Открыть профиль", () => { Snd.tap(); profile(ref, stash()); })] : k === "1,0" ? [el("p", { cls: "mid", role: "status", text: "Заявка отправлена. Имя откроется, если соперник согласится." })] : [k === "0,1" && el("p", { cls: "mid", role: "status", text: "Соперник хочет дружить. Имена откроются, если вы согласны." }), el("div", { cls: "two" }, add(k === "0,1" ? "Согласиться" : "Добавить в друзья"), no)]).filter(Boolean));
    }
    const wantPal = v => { const e = $("palo"); if (e && v && v.pal && e.dataset.room === v.code) draw4(e, v.pal); };

