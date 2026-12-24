    /* ----- two on two: friends in two teams, everybody on his own phone. The field knows two sides as in a duel; whose turn it is inside a side says the server ----- */
    const sideNames = (v, k, you) => v.team.filter(p => p.side === k).map(p => you && p.u === v.u ? tr("Вы") : p.name).join(", "), byU = u => (net.view.team || []).find(p => p.u === u);
    function team() {
      if (id.room) return back(); const code = el("input", { id: "ncode", maxlength: "5", placeholder: "Код", autocomplete: "off", autocapitalize: "characters", "aria-label": "Код игры" }), ev1 = el("div", { cls: "seg" }), pick = on => { id.mix = on; keepId(); ev1.replaceChildren(...["С событиями", "Без событий"].map((t, i) => el("button", { text: t, "aria-pressed": String(on === !i), on: () => { press1(); pick(!i); } }))); }; pick(id.mix !== false);
      card("Двое на двое", [el("p", { text: "Две команды, каждый со своего телефона. Друзья из одной команды бросают по очереди, а кто выбил асык, бросает ещё раз сам. До 8 асыков на команду." }), ev1, el("label", { text: "Арена" }), arenas(), ...nameBox(), el("p", { cls: "gap" }),
        act(big("Позвать друзей"), async () => { if (!named()) return; const on = now(), r = await call("team", { name: id.name, arena, mix: id.mix !== false, dye: save.dye, fx: save.fx }); r.ok ? enter(r.view, on) : on() && oops(r.error); }),
        el("p", { cls: "or", text: "Друг уже прислал код?" }), el("div", { cls: "in" }, code, act(soft("Войти"), async () => { if (named()) await join(code.value); }))]);
    }
    const askTeam = (a, o) => async () => { const n = net, r = await call(a, Object.assign({ code: n.code }, o)); if (net !== n) return; r.ok ? sync(r.view) : oops(r.error); };
    function teams(v) {                                  // both teams, one beside the other
      return el("div", { cls: "tms" }, ...[0, 1].map(k => { const l = v.team.filter(p => p.side === k); return el("div", { cls: k === v.me ? "me" : "" }, el("b", { text: k === v.me ? "Ваша команда" : "Соперники" }), ...[0, 1].map(i => l[i] ? l[i].u === v.u ? el("span", { text: `${l[i].name} (${tr("вы")})` }) : el("span", { cls: l[i].on ? "" : "off" }, nameBtn(l[i].name, { room: v.code, u: l[i].u })) : el("span", { cls: "free", text: "Свободно" })), v.phase !== "play" && k !== v.me && l.length < 2 && act(soft("Перейти сюда"), askTeam("side"))); }));
    }
    const ready4 = v => v.team.length > 2 && [0, 1].every(k => v.team.some(p => p.side === k)), quit4 = () => soft("Уйти из игры", () => { Snd.tap(); forget(); leave(); });
    function lobby4(v) {
      const was = v.round > 0, one = v.team.length === 3; card("Двое на двое", [v.note && el("p", { cls: "mid", text: tr("{0} выходит из игры, и соперников не осталось.", v.note) }), teams(v), el("p", { cls: "mid gap", text: `${tr("арена: {0}", tr(ARENA[v.arena].name)).replace(/^./, c => c.toUpperCase())}. ${tr("Отправьте друзьям ссылку или код:")}` }), el("div", { cls: "code", text: v.code }), v.team.length < 4 && callBox(v.code, "team"), ...invite(link("d", v.code) + "&m=2", "Сыграем в асыки двое на двое? Заходи"),
        el("p", { cls: "mid", role: "status", text: !ready4(v) ? "Нужно четверо. Можно и втроём, тогда один бросает за двоих." : one ? "Вас трое: можно начинать, один бросает за двоих, или подождать четвёртого." : v.boss ? "Все в сборе!" : "" }), v.boss ? ready4(v) && act(big("Начать игру"), askTeam("teamgo")) : el("p", { cls: "mid", text: tr("Игру начнёт {0}.", v.team[0].name) }), was && el("p", { cls: "mid", text: tr("Счёт партий: {0}:{1}", v.wins[v.me], v.wins[1 - v.me]) }), el("p", { cls: "gap" }), quit4()], leave);
    }
    function teamEnd(v, win, gift) {
      const k = win ? v.me : 1 - v.me; card(win ? "Жеңіс! Победа" : tr("Победили: {0}", sideNames(v, k)), [el("div", { cls: "big2", text: `${M.score[v.me]}:${M.score[1 - v.me]}` }), win && el("p", { cls: "mid", text: tr("Победили: {0}", sideNames(v, k)) }), el("p", { cls: "mid", text: tr("Счёт партий: {0}:{1}", v.wins[v.me], v.wins[1 - v.me]) }), gift && el("p", { cls: "mid", text: gift }), emoRow(), el("div", { id: "tmbox" }, teams(v)), el("p", { cls: "gap" }), act(big("Ещё партию"), askTeam("again")), el("p", { cls: "gap" }), quit4()], leave);
    }
    /* before every turn: is it me who throws for my side, and what to call the one who does */
    function seat4() {
      const v = net.view; if (!v || !v.team) return; const mine1 = M.turn === v.me; net.off = mine1 && !v.may; const p = byU(v.act); net.actor = p && p.side === M.turn ? p.name : sideNames(v, M.turn); net.took = mine1 && v.may && p && p.u !== v.u ? p.name : "";
    }
    function sync4(v) {                                  // called with every word from the server while nothing flies
      net.foe = sideNames(v, 1 - v.me); if (v.phase === "over" && $("tmbox")) $("tmbox").replaceChildren(teams(v)); if (v.phase !== "play" || v.round !== net.round || v.shots.length !== net.done || net.sending || !["net", "aim"].includes(state) || M.turn !== v.me || net.off === !v.may) return false; if (state === "aim" && drag) return false; turn(); return true;
    }

