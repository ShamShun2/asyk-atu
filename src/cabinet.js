    /* ----- my cabinet: statistics, and an e-mail for those who want the same progress on any phone ----- */
    let cab = null, later = 0;
    const pack = () => ({ save: { stars: save.stars, best: save.best, dye: save.dye, set: save.set, run: save.run, fx: save.fx }, solo: save.stat });
    function took(c) { cab = c; if (c.purse) got(Object.assign({}, save.purse, c.purse), true); id.acc = !!c.email; keepId(); if (!c.save) return; load(Object.assign({ mute: save.mute }, c.save)); keep(); if (mode === "menu" && !net) { const on = !$("net").hidden, two = !$("sheet").hidden, f = up; menu(); show("net", on); show("sheet", two); up = on ? f : null; } }
    async function pull() { if (!id.acc) return; const r = await call("cab", pack()); if (r.ok) took(r.cab); }
    function saved() { if (id.acc) { clearTimeout(later); later = setTimeout(pull, 1200); } }
    const tile = (v, t) => el("div", {}, el("b", { cls: String(v).length > 6 ? "l" : "", text: String(v) }), el("span", { text: t }));
    const day5 = n => plural(n, "день", "дня", "дней"), nums5 = groups => groups.flatMap(([h, l]) => [el("h3", { text: h }), el("div", { cls: "st" }, ...l.filter(Boolean))]);
    /* four numbers in the profile, the rest on a page of its own */
    const four = p => el("div", { cls: "st four" }, tile(tr("{0} из {1}", p.stars, LEVELS.length * 3), "звёзд"), tile(tr("{0} из {1}", p.levels, LEVELS.length), "уровней"), tile(p.wins || 0, plural(p.wins || 0, "победа в дуэлях", "победы в дуэлях", "побед в дуэлях")), tile(p.arcs || 0, plural(p.arcs || 0, "победа в аркадах", "победы в аркадах", "побед в аркадах")));
    const mine5 = () => ({ stars: total(), levels: save.stars.filter(x => x).length, wins: cab ? cab.wins : 0, arcs: prof ? prof.arcs : 0 });
    function stats(back) {
      const s = save.stat, m = cab ? cab.more : { throws: 0, out: 0, top: 0, alshy: 0, bots: 0 }, throws = s.throws + m.throws, out = s.out + m.out, top = Math.max(s.top, m.top), al = s.alshy + m.alshy, bots = s.bots + (m.bots || 0), run = streak(), p = mine5(), c = cab;
      card("Статистика", under(back, [!c && el("p", { cls: "mid", text: "Дуэли и уровень дня появятся, когда будет связь." }), ...nums5([
        ["Уровни", [tile(tr("{0} из {1}", p.stars, LEVELS.length * 3), "звёзд"), tile(tr("{0} из {1}", p.levels, LEVELS.length), "уровней"), c && tile(c.dayTop, "рекорд уровня дня"), c && tile(c.days, tr("{0} с уровнем дня", day5(c.days))), c && tile(Math.max(c.trek || 0, (id.trek || {}).best || 0), "полей в походе, рекорд"), tile(run, tr("{0} подряд в игре", day5(run))), tile(save.run.top, "лучшая серия дней")]],
        ["Дуэли", [c && tile(c.duels ? tr("{0} из {1}", c.wins, c.duels) : "0", c.duels ? "дуэлей выиграно" : "дуэлей сыграно"), c && tile(c.top, "побед подряд"), c && tile(RANKS[rank(c.points)][1], tr("{0} сезона", points(c.points || 0))), tile(bots, tr("{0} над ботами", plural(bots, "победа", "победы", "побед")))]],
        c && ["Аркады и турниры", [tile(p.arcs, "побед в аркадах"), tile(c.cups || 0, "турниров выиграно")]],
        ["Броски", [tile(throws, plural(throws, "бросок", "броска", "бросков")), tile(out, tr("{0} выбито", plural(out, "асык", "асыка", "асыков"))), tile(top, "лучший бросок"), tile(al, tr("{0} сақа лёг алшы", plural(al, "раз", "раза", "раз")))]]].filter(Boolean))])); closing(back);
    }
    async function cabinet() {
      room(); const on = now(); await flush(); const [r, q] = await Promise.all([call("cab", pack()), call("prof", { me: brief() })]); if (q.ok) mineIs(q.prof); if (r.ok) took(r.cab); if (on() && (r.ok || q.ok)) room();
    }
    /* my profile: who I am, four numbers, and the ways further */
    function room() { card("Мой профиль", mine4()); }
    const seen5 = () => !id.open ? "Видите только вы" : id.open === 1 ? "Видят все, с кем играю" : "Видят только друзья", bound = () => cab ? cab.email : id.acc ? tr("Привязана") : "";
    /* one place for the sound, the language, the profile and the mail */
    function setup() {
      const row = (a, b, f) => el("button", { cls: "sw go", on: () => { Snd.tap(); f(); } }, el("span", {}, tr(a)), el("i", {}, b)), top = !$("net").hidden && $("nt").textContent === tr("Настройки") ? $("net").scrollTop : 0;
      card("Настройки", [prefs(setup), row("Профиль", tr(seen5()), () => intro(setup, setup)), row("Почта", bound() || tr("Не привязана"), () => post5(setup))]); $("net").scrollTop = top;
    }
    /* the mail: bind it, leave, or delete everything */
    let from5 = null;
    /* once, when there is something to lose: the progress lives in this browser only until a mail is bound */
    let ask9 = 0; function mailTip() {
      if (ask9 || save.tips.mail || id.acc || save.stars.filter(Boolean).length < 15) return; ask9 = setTimeout(() => {
        ask9 = 0; if (save.tips.mail || id.acc || mode !== "menu" || pane !== "home" || ["net", "sheet", "tale", "over"].some(i => !$(i).hidden)) return; save.tips.mail = 1; keep();
        card("Сохранить прогресс?", [el("p", { text: tr("У вас уже {0}. Они лежат только в этом телефоне и пропадут, если очистить браузер. Привяжите почту, и всё останется с вами.", `${total()} ${plural(total(), "звезда", "звезды", "звёзд")}`) }), big("Привязать почту", () => { Snd.tap(); post5(setup); }), el("p", { cls: "gap" }), soft("Не сейчас", () => { Snd.tap(); show("net", false); })]);
      }, 1500);
    }
    async function post5(back, note) {
      if (back) from5 = back; const again = () => post5(); if (!cab) { card("Почта", under(from5, [el("p", { text: "Загружаю…" })])); closing(from5); const on = now(), r = await call("cab", pack()); if (r.ok) took(r.cab); if (!on()) return; if (!r.ok) { card("Почта", under(from5, [el("p", { text: "Нет связи, почту сейчас не проверить." }), act(soft("Обновить"), again)])); return closing(from5); } }
      const kids = note ? [el("p", { cls: "mid", role: "status", text: note })] : [];
      if (cab.email) kids.push(el("p", { text: tr("Личный кабинет: {0}. Звёзды, монеты и статистика сохраняются, на другом телефоне войдите с этой же почтой.", cab.email) }), el("div", { cls: "two" }, act(soft("Выйти"), async () => { const r = await call("out"); if (!r.ok) return oops(r.error); id.acc = false; took(r.cab); post5(null, "Вы вышли. Звёзды остались и на этом телефоне, и в кабинете, а монеты и коллекция ждут в кабинете."); }), soft("Удалить кабинет", () => { Snd.tap(); wipe(); })));
      else if (cab.mail) kids.push(el("p", { text: "Привяжите почту, и звёзды, монеты и статистика не пропадут при смене телефона. Играть можно и без неё." }), ...ask1());
      else kids.push(el("p", { text: "Пока прогресс привязан к этому телефону. Скоро здесь можно будет сохранить его по почте." }));
      card("Почта", under(from5, kids)); closing(from5);
    }
    function ask1() {
      const i = el("input", { id: "nmail", type: "email", maxlength: "100", placeholder: "Ваша почта", autocomplete: "email", autocapitalize: "none", spellcheck: "false", "aria-label": "Ваша почта" }); i.value = id.mail || "";
      return [i, el("div", { cls: "two" }, act(soft("Получить код"), async () => { const m = i.value.trim(); if (!/^\S+@\S+\.\S+$/.test(m)) { oops("Проверьте адрес почты"); return i.focus(); } const r = await call("mail", { email: m, lang: save.lang }); if (!r.ok) return oops(r.error); id.mail = m; ask2(m); }))];
    }
    function ask2(m) {
      const i = el("input", { id: "npin", inputmode: "numeric", maxlength: "7", placeholder: "6 цифр из письма", autocomplete: "one-time-code", "aria-label": "Код из письма" });
      const go = act(big("Войти"), async () => { if (i.value.replace(/\D/g, "").length !== 6) { oops("В коде 6 цифр"); return i.focus(); } await flush(); const r = await call("code", Object.assign({ code: i.value }, pack())); if (!r.ok) return oops(r.error); delete id.mail; took(r.cab); post5(null, "Готово, почта привязана."); });
      i.onkeydown = e => { if (e.key === "Enter") go.click(); };
      card("Код из письма", [el("p", { text: tr("Мы отправили код на {0}. Он действует 10 минут. Если письма нет, загляните в спам.", m) }), i, el("p", { cls: "gap" }), go, el("div", { cls: "two" }, act(soft("Ещё письмо"), async () => { const r = await call("mail", { email: m, lang: save.lang }); oops(r.ok ? "Отправили новый код, прежний больше не действует" : r.error); }), soft("Другая почта", () => { Snd.tap(); post5(); }))]); deeper(() => post5()); i.focus();
    }
    function wipe() {
      card("Удалить кабинет?", [el("p", { text: "Почта, дуэли, уровень дня, монеты, коллекция и места в таблицах друзей удалятся насовсем. Звёзды на этом телефоне останутся." }), act(big("Удалить насовсем"), async () => { const r = await call("wipe"); if (!r.ok) return oops(r.error); id.acc = false; took(r.cab); post5(null, "Кабинет удалён."); }), el("div", { cls: "two" }, soft("Оставить", () => { Snd.tap(); post5(); }))]); deeper(() => post5());
    }
    show("bme", true); $("bme").onclick = $("tstar").onclick = () => { press1(); cabinet(); };
