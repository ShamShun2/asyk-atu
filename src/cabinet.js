    /* ----- my cabinet: statistics, and an e-mail for those who want the same progress on any phone ----- */
    let cab = null, later = 0;
    const pack = () => ({ save: { stars: save.stars, best: save.best, dye: save.dye, run: save.run }, solo: save.stat });
    function took(c) { cab = c; id.acc = !!c.email; keepId(); if (!c.save) return; load(Object.assign({ mute: save.mute }, c.save)); keep(); if (mode === "menu" && !net) { const on = !$("net").hidden; menu(); show("net", on); } }
    async function pull() { if (!id.acc) return; const r = await call("cab", pack()); if (r.ok) took(r.cab); }
    function saved() { if (id.acc) { clearTimeout(later); later = setTimeout(pull, 1200); } }
    const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c, tile = (v, t) => el("div", {}, el("b", { text: String(v) }), el("span", { text: t }));
    function stats() {
      const s = save.stat, m = cab ? cab.more : { throws: 0, out: 0, top: 0, alshy: 0, bots: 0 }, throws = s.throws + m.throws, out = s.out + m.out, top = Math.max(s.top, m.top), al = s.alshy + m.alshy, bots = s.bots + (m.bots || 0), run = streak(), won = save.stars.filter(x => x).length;
      const list = [tile(`${total()} из ${LEVELS.length * 3}`, "звёзд"), tile(`${won} из ${LEVELS.length}`, "уровней")];
      if (cab) list.push(tile(cab.duels ? `${cab.wins} из ${cab.duels}` : "0", cab.duels ? "дуэлей выиграно" : "дуэлей сыграно"), tile(cab.top, "побед подряд"), tile(RANKS[rank(cab.points)][1], `${points(cab.points || 0)} сезона`), tile(bots, `${plural(bots, "победа", "победы", "побед")} над ботами`), tile(cab.dayTop, "рекорд уровня дня"), tile(cab.days, `${plural(cab.days, "день", "дня", "дней")} с уровнем дня`));
      list.push(tile(run, `${plural(run, "день", "дня", "дней")} подряд в игре`), tile(save.run.top, "лучшая серия дней"), tile(throws, plural(throws, "бросок", "броска", "бросков")), tile(out, `${plural(out, "асык", "асыка", "асыков")} выбито`), tile(top, "лучший бросок"), tile(al, `${plural(al, "раз", "раза", "раз")} сақа лёг алшы`));
      return el("div", { cls: "st" }, ...list);
    }
    async function cabinet() {
      card("Моя статистика", [stats(), el("p", { cls: "mid gap", text: "Загружаю дуэли и уровень дня…" })]); await flush(); const r = await call("cab", pack()); if ($("net").hidden || $("nt").textContent !== "Моя статистика") return;
      if (r.ok) { took(r.cab); room(); } else card("Моя статистика", [stats(), el("p", { cls: "mid gap", text: "Дуэли и уровень дня появятся, когда будет связь." }), act(soft("Обновить"), cabinet)]);
    }
    function room(note) {
      const kids = [stats()]; if (note) kids.unshift(el("p", { cls: "mid", role: "status", text: note }));
      if (cab.email) kids.push(el("p", { cls: "or", text: `Личный кабинет: ${cab.email}. Звёзды и статистика сохраняются, на другом телефоне войдите с этой же почтой.` }), el("div", { cls: "two" }, act(soft("Выйти"), async () => { const r = await call("out"); if (!r.ok) return oops(r.error); id.acc = false; took(r.cab); room("Вы вышли. Звёзды остались и на этом телефоне, и в кабинете."); }), soft("Удалить кабинет", () => { Snd.tap(); wipe(); })));
      else if (cab.mail) kids.push(el("p", { cls: "or", text: "Привяжите почту, и звёзды со статистикой не пропадут при смене телефона. Играть можно и без неё." }), ...ask1());
      else kids.push(el("p", { cls: "or", text: "Пока прогресс привязан к этому телефону. Скоро здесь можно будет сохранить его по почте." }));
      card("Моя статистика", kids);
    }
    function ask1() {
      const i = el("input", { id: "nmail", type: "email", maxlength: "100", placeholder: "Ваша почта", autocomplete: "email", autocapitalize: "none", spellcheck: "false", "aria-label": "Ваша почта" }); i.value = id.mail || "";
      return [i, el("div", { cls: "two" }, act(soft("Получить код"), async () => { const m = i.value.trim(); if (!/^\S+@\S+\.\S+$/.test(m)) { oops("Проверьте адрес почты"); return i.focus(); } const r = await call("mail", { email: m }); if (!r.ok) return oops(r.error); id.mail = m; ask2(m); }))];
    }
    function ask2(m) {
      const i = el("input", { id: "npin", inputmode: "numeric", maxlength: "7", placeholder: "6 цифр из письма", autocomplete: "one-time-code", "aria-label": "Код из письма" });
      const go = act(big("Войти"), async () => { if (i.value.replace(/\D/g, "").length !== 6) { oops("В коде 6 цифр"); return i.focus(); } await flush(); const r = await call("code", Object.assign({ code: i.value }, pack())); if (!r.ok) return oops(r.error); delete id.mail; took(r.cab); room("Готово, почта привязана."); });
      i.onkeydown = e => { if (e.key === "Enter") go.click(); };
      card("Код из письма", [el("p", { text: `Мы отправили код на ${m}. Он действует 10 минут. Если письма нет, загляните в спам.` }), i, el("p", { cls: "gap" }), go, el("div", { cls: "two" }, act(soft("Ещё письмо"), async () => { const r = await call("mail", { email: m }); oops(r.ok ? "Отправили новый код, прежний больше не действует" : r.error); }), soft("Другая почта", () => { Snd.tap(); room(); }))]); i.focus();
    }
    function wipe() {
      card("Удалить кабинет?", [el("p", { text: "Почта, дуэли, уровень дня и места в таблицах друзей удалятся насовсем. Звёзды на этом телефоне останутся." }), act(big("Удалить насовсем"), async () => { const r = await call("wipe"); if (!r.ok) return oops(r.error); id.acc = false; took(r.cab); room("Кабинет удалён."); }), el("div", { cls: "two" }, soft("Оставить", () => { Snd.tap(); room(); }))]);
    }
    show("bme", true); $("bme").onclick = $("tstar").onclick = () => { Snd.wake(); Snd.tap(); cabinet(); };
