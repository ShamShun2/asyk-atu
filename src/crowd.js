    /* ----- emotions: a greeting or a friendly tease from a ready list. Only its number travels, so each side reads it in its own language and nobody can write anything else ----- */
    const EMO = [["👋", "Сәлем!"], ["🤝", "Удачи!"], ["👏", "Красивый бросок!"], ["😱", "Вот это да!"], ["😎", "Смотри и учись"], ["😂", "Ты куда целился?"], ["🐢", "Эй, не усни там"], ["☕", "Попей чаю, я доиграю"], ["😅", "Повезло тебе!"], ["😤", "Рано радуешься"], ["🔥", "Сейчас отыграюсь"], ["🙏", "Хорошая игра!"]], emoT = [0, 0]; let said = 0;
    function bubble(k, e, ms) { if (Fx.staged()) return void Fx.then(() => bubble(k, e, ms)); const b = $("emo" + k); b.replaceChildren(el("i", { "aria-hidden": "true" }, EMO[e][0]), el("span", { text: EMO[e][1] })); b.classList.remove("on"); void b.offsetWidth; b.classList.add("on"); clearTimeout(emoT[k]); emoT[k] = setTimeout(() => b.classList.remove("on"), ms); }
    function hear(w, x, u) {                                // from the server: whose, and the moment with the number at its end
      const e = x % 100, h = net.heard = net.heard || [0, 0]; if (w !== 0 && w !== 1 || !EMO[e] || !(x > h[w]) || Math.abs(Math.floor(x / 100) - Date.now() - skew) > 12e4) return; h[w] = x;
      const v4 = net.view && net.view.team; if (v4 ? u === net.view.u : w === net.me) return; if (id.deaf) return; bubble(net.watch ? w : v4 && w === net.me ? 0 : 1, e, 3600); Snd.tap();
    }
    async function emote(e) { const n = net; show("emos", false); if (!n || n.watch || Date.now() - said < 3000) return; said = Date.now(); cool(); bubble(0, e, 2000); const r = await call("emo", { code: n.code, e }); if (!r.ok && net === n) { $("emo0").classList.remove("on"); toast(tr(r.lost ? "Не отправилось, нет связи" : r.error)); } }
    function cool() { const l = [$("emob"), ...$("nb").querySelectorAll(".erow button")]; for (const b of l) b.classList.add("cool"); setTimeout(() => { for (const b of l) b.classList.remove("cool"); }, Math.max(0, said + 3000 - Date.now())); }
    function emoPanel() {
      const s = el("button", { cls: "sw", "aria-pressed": String(!id.deaf), on: () => { Snd.tap(); id.deaf = !id.deaf; keepId(); if (id.deaf) $("emo1").classList.remove("on"); emoPanel(); } }, el("span", { text: "Эмоции соперника" }), el("i", { text: id.deaf ? "Нет" : "Да" }));
      $("emos").replaceChildren(...EMO.map((q, e) => net && net.view && net.view.open && !EMO_OPEN.includes(e) ? "" : el("button", { cls: "soft", on: () => emote(e) }, el("i", { "aria-hidden": "true" }, q[0]), el("span", { text: q[1] }))), s);
    }
    $("emob").onclick = () => { Snd.tap(); if (!$("emos").hidden) return show("emos", false); emoPanel(); show("emos", true); };
    const emoRow = () => el("div", { cls: "erow" }, ...(net && net.view && net.view.open ? [11, 2, 3, 1] : [11, 2, 4, 8, 10]).map(e => el("button", { cls: "soft", "aria-label": EMO[e][1], on: () => emote(e) }, EMO[e][0])));

    /* ----- a match of the tournament for those who are out or wait for the next one: the same page plays both sides' throws, and none of its buttons work ----- */
    async function look(i) {
      const c = cup.code, r = await call("watch", { code: c, i, arc: 1 }); if ($("net").hidden) return; if (!r.ok) return oops(r.error); clearTimeout(cupT); pane = "pals"; net = { code: r.view.code, me: -1, watch: { cup: c, i }, foe: "", names: [], round: 0, done: 0, v: -1, view: null, sending: false }; wire(); mine(r); sync(r.view);
    }
    function mine(r) { if (!r.turn || net.told) return; net.told = true; id.turn = true; keepId(); toast(tr("Ваш матч готов! Нажмите «назад», чтобы сыграть")); }
    function unlook(note) { const c = net.watch.cup; close(); menu("pals"); openCup(c, note); }
    const pairOf = v => `${v.p[0].name} · ${v.p[1].name}`;
    function gather(v) { card("Матч скоро начнётся", [el("p", { cls: "mid", text: pairOf(v) }), el("p", { text: "Соперники ещё собираются. Матч откроется сам, как только оба зайдут." }), toCup(soft, v)], unlook); }
    function lookEnd(v) { if (M.over === "draw") return card("Ничья", [el("div", { cls: "big2", text: M.score.join(":") }), el("p", { cls: "mid", text: pairOf(v) }), el("p", { text: "Матч сыграют ещё раз, он откроется сам." }), toCup(soft, v)], unlook); const w = M.over === "win" ? 0 : 1; Snd.win(); card(tr("Победил {0}", net.names[w]), [el("div", { cls: "big2", text: M.score.join(":") }), el("p", { cls: "mid", text: pairOf(v) }), toCup(big, v)], unlook); }
    function lookRow(m, i) {                             // under a pair in the table: how it goes and the button
      const q = m.live, now1 = q && q.on.some(Boolean); return el("div", { cls: "look" }, el("em", { text: !q || !q.sc ? "Соперники собираются" : now1 ? "Играют сейчас" : "Сейчас не бросают" }), act(soft("Смотреть"), () => look(i)));
    }

