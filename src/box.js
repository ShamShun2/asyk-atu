    /* ----- «Сандық»: a chest for coins that the game itself gives. The server draws the lot; the chances are on the card before anything is opened ----- */
    const RARE = [["Обычная", "#9fd8cf"], ["Редкая", "#5db4ff"], ["Очень редкая", "#c98bff"], ["Легендарная", "#ffc845"]], lot = i => Asyk.BOX.items[i];
    const chest = open => `<img class="chest${open ? " open" : ""}" src="${open ? GFX.chest1 : GFX.chest}" width="300" height="${open ? 330 : 262}" alt="">`;      // tools/gfx/chestart.py
    const html = (cls, t) => { const e = el("div", { cls }); e.innerHTML = t; return e; }, mine1 = () => Object.keys(Asyk.BOX.items).filter(i => save.purse.owned.includes(i)).length, nameOf1 = i => DYE.find(d => d[0] === i)[2];
    function odds() {                                    // what is inside and how often it comes
      const l = RARE.map(([t, c], r) => { const ids = Object.keys(Asyk.BOX.items).filter(i => lot(i)[1] === r), n = ids.reduce((a, i) => a + lot(i)[0], 0), row = el("li", {}, el("i", {}), el("span", { text: `${tr(t)}: ${ids.map(i => tr(nameOf1(i))).join(", ")}` }), el("b", { text: n + "%" })); row.firstChild.style.background = c; return row; });
      return el("ul", { cls: "odds" }, ...l);
    }
    const boxBtn = t => { const b = act(big(tr(t, Asyk.BOX.cost)), boxOpen); if (save.purse.coins < Asyk.BOX.cost) b.disabled = true; return b; };
    const poor = () => save.purse.coins < Asyk.BOX.cost && el("p", { cls: "mid gap", text: tr("Не хватает монет: {0}. Их дают за задания дня и победы на уровнях.", Asyk.BOX.cost - save.purse.coins) });
    function boxCard() {
      new Image().src = GFX.chest1;
      const c = html("mid", coin + save.purse.coins); c.className = "mid purse"; card("Сандық", [html("ch", chest()), c, el("p", { cls: "mid", text: tr(mine1() ? "Внутри одна сақа из {0}. У вас уже {1}." : "Внутри одна сақа из {0}.", Object.keys(Asyk.BOX.items).length, mine1()) }), odds(), boxBtn("Открыть за {0} монет"), poor(),
        el("p", { cls: "ask gap", text: tr("Выпала та, что уже есть, вернём {0} монет. На бросок вид не влияет: редкие сақа отличаются только раскраской и следом в полёте.", Asyk.BOX.back) })]);
    }
    async function boxOpen() {
      const on = now(), box = $("nb").querySelector(".chest"); if (box) box.classList.add("shake"); const [r] = await Promise.all([call("box"), rest(calm ? 200 : 900)]); if (r.ok) got(r.purse, true); if (!on()) return; if (!r.ok) { if (box) box.classList.remove("shake"); if (r.lost) fresh(); return oops(r.error); }
      const [, rare] = lot(r.item), [t, c] = RARE[rare], name = tr(nameOf1(r.item)), stage = html("ch win", chest(true)), p = pic("buk", r.item, 260); p.className = "prize"; stage.style.setProperty("--g", c); stage.append(p); rare > 1 ? Snd.win(rare > 2) : Snd.bonus(); buzz(rare > 1 ? [20, 60, 40] : 20);
      const tag = el("p", { cls: "mid", role: "status", text: r.dup ? tr("Такая уже есть, вернулось {0} монет.", Asyk.BOX.back) : tr("Новая в коллекции!") }), kind = el("p", { cls: "mid", text: t }); kind.style.color = c; const purse1 = html("mid purse", coin + save.purse.coins);
      card(r.dup ? "Повтор" : "Сандық открыт", [stage, el("div", { cls: "big2", text: name }), kind, tag, save.dye !== r.item && big("Взять в игру", () => { save.dye = r.item; keep(); saved(); redye(); if (mode === "menu") dirty = true; Snd.tap(); show("net", false); }), purse1, poor() || el("div", { cls: "two" }, act(soft(tr("Ещё один за {0}", Asyk.BOX.cost)), async () => { boxCard(); await boxOpen(); }))]);
    }
    function boxRow(D) { const b = el("button", { cls: "boxb", on: () => { press1(); boxCard(); } }, html("ch", chest()), el("span", {}, el("b", { text: "Сандық" }), el("small", { text: tr("Разные сақа, есть редкие. Собрано {0} из {1}", mine1(), Object.keys(Asyk.BOX.items).length) })), html("cost", coin + Asyk.BOX.cost)); D.append(b); }
