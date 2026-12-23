    /* ----- the endless march: field after field from one seed, three lost fields end it -----
       The phone plays by itself and remembers every throw, so it goes on without the network and after the page was closed.
       Finished fields wait in q until the server has repeated them; only its count gets into the friends' table */
    const FAR = n => `${n} ${plural(n, "поле", "поля", "полей")}`, hearts = n => `<i class="lf" role="img" aria-label="${tr("Жизней: {0}", n)}">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? "on" : ""}"><path d="M12 20.500S3.500 15.500 3.500 9.300A4.600 4.600 0 0112 6.700a4.600 4.600 0 018.500 2.600c0 6.200-8.500 11.200-8.500 11.200z"/></svg>`).join("")}</i>`;
    const HASF = { rocks: "камни", slope: "склон", pools: "лужи", patch: "лёд и песок", weed: "перекати-поле", eagle: "беркут", wind: "ветер", ram: "баран", fog: "туман", shrink: "круг сужается" };
    let ahead1 = null, sending = false; const field = (k, n) => { const c = `${id.trek.seed}/${k}/${n}`; if (!ahead1 || ahead1.c !== c) ahead1 = { c, L: Asyk.trek(id.trek.seed, k, n) }; return ahead1.L; };
    function marchTip(L) { const N = L.set.length, A = L.goal === "white" ? tr("Выбейте {0}, а белый пусть останется в круге.", L.need) : L.goal === "order" ? tr("Выбейте по номерам, нужно {0}.", L.need) : L.khan ? tr("Выбейте {0} из {1}, хан обязательно.", L.need, N) : tr("Выбейте {0} из {1}.", L.need, N); return A + (L.has.length ? " " + tr("На поле: {0}.", L.has.map(w => tr(HASF[w])).join(", ")) : ""); }
    async function trekHome() {
      const t = id.trek, on = t && t.life > 0, top = t ? Math.max(t.best || 0, t.n) : 0; card("Бесконечный поход", [el("p", { text: "Поле за полем, каждое новое и чуть труднее. Проиграли три поля, и поход окончен. Друзья видят, как далеко вы дошли." }),
        on ? el("div", { cls: "big2", text: tr("Поле {0}", t.n + 1) }) : top ? el("div", { cls: "big2", text: FAR(top) }) : null, on ? (p => { p.innerHTML = hearts(t.life) + `<span>${top ? tr("Ваш рекорд: {0}", FAR(top)) : tr("Первый поход")}</span>`; return p; })(el("p", { cls: "mid lives" })) : top ? el("p", { cls: "mid", text: "Ваш рекорд" }) : null,
        on ? big("Продолжить", () => { press1(); march(); }) : act(big("В поход"), trekNew), el("p", { cls: "gap" }), el("div", { cls: "two" }, on && act(soft("Начать заново"), async () => { card("Начать заново?", [el("p", { text: tr("Этот поход закончится на поле {0}. Рекорд останется.", t.n + 1) }), act(big("Начать заново"), trekNew), el("div", { cls: "two" }, soft("Назад", () => { Snd.tap(); trekHome(); }))]); deeper(trekHome); }), act(soft("Рекорды друзей"), () => far()))]);
      const now1 = now(); await deliver(); const r = await call("trekme"); if (r.ok) heard(r.trek); if (now1() && r.ok && !t && id.trek) trekHome();
    }
    async function far() { when = "trek"; const f = up; await daily("pals"); if (!f) deeper(trekHome); }
    async function trekNew() {
      await deliver(); const on = now(), r = await call("trekgo"); if (!on()) return; if (!r.ok) return oops(r.lost ? "Для нового похода нужна связь. Дальше можно играть и без неё." : r.error);
      const q = r.trek; id.trek = { seed: q.seed, k: 0, n: 0, life: 3, pts: 0, was: Math.max(q.best, (id.trek || {}).best || 0), best: Math.max(q.best, (id.trek || {}).best || 0), q: [], log: [] }; keepId(); march();
    }
    /* what the server knows about the run. It may have gone on on another phone of the same cabinet */
    function heard(q) {
      const t = id.trek; if (!q) return; if (!t || t.seed !== q.seed && !(t.q || []).length && !trek) { id.trek = { seed: q.seed, k: q.k, n: q.n, life: q.life, pts: q.pts, best: q.best, was: q.best, q: [], log: [] }; return keepId(); }
      t.best = Math.max(t.best || 0, q.best); if (t.seed !== q.seed) { if (!trek) Object.assign(t, q, { was: q.best, q: [], log: [] }); } else { t.q = t.q.filter(f => f.k >= q.k); if (!trek && (q.k > t.k || q.k < t.k && !t.q.length)) Object.assign(t, { k: q.k, n: q.n, life: q.life, pts: q.pts, q: [], log: [] }); } keepId();
    }
    async function deliver() {                           // false: nobody has answered
      const t = id.trek; if (sending || !t || !t.q || !t.q.length) return true; sending = true;
      try { for (let i = 0; i < 60 && id.trek === t && t.q.length; i++) { const had = t.q.length, r = await call("trek", { seed: t.seed, list: t.q.slice(0, 3) }); if (r.lost) return false; if (!r.ok) { t.q = []; keepId(); return true; } if (r.purse) got(r.purse); if (!r.trek || r.trek.seed !== t.seed) t.q = []; heard(r.trek); if (t.q.length >= had) t.q = []; keepId(); } } finally { sending = false; } return true;
    }
    function march() {
      const t = id.trek; show("net", false); net = day = bot = null; pane = "solo"; const L = field(t.k, t.n), log = t.log || []; open(L, "", t); $("name").innerHTML = `<span>${tr("Поле {0}", t.n + 1)}</span>${hearts(t.life)}`;
      if (log.length) { if (KIND[t.kind]) { M.kinds = [t.kind, "usual"]; M.air(); } M.mine = true; for (const s of log) if (!M.over) { M.log.push(s); M.play(s); } dress(); rim = M.T.R; $("say").classList.remove("on"); if (M.over) { hud(); state = "wait"; t0 = clock; return; } }
      hud(); turn(); if (!log.length) goalCard(true); else say(marchTip(L), 4200);
    }
    function marched() { const t = id.trek; t.log = M.log.map(thin); t.kind = M.kinds[0]; keepId(); }
    function trekEnd(gift) {
      const t = id.trek, win = M.over === "win", top = t.was || 0; t.q.push({ k: t.k, shots: t.log, kind: t.kind }); t.log = []; t.k++; if (win) { t.n++; t.pts += M.points; } else t.life--; const over = t.life < 1, fresh1 = t.n > top; if (over) t.best = Math.max(t.best || 0, t.n); keepId();
      win ? Snd.win() : Snd.lose(); const p = el("p", { cls: "mid lives" }); p.innerHTML = hearts(t.life) + `<span>${tr("Очки: {0}", t.pts)}</span>`; const wait = el("p", { cls: "mid", role: "status" });
      const why = M.fault ? tr("Белый за кругом.") : M.L.khan && !M.khan && M.score[0] >= M.need ? tr("Хан остался в круге.") : tr("Выбито {0} из {1}.", M.score[0], M.need), kids = over
        ? [el("div", { cls: "big2", text: FAR(t.n) }), el("p", { cls: "mid", text: why + " " + (fresh1 && t.n ? tr("Это ваш новый рекорд!") : tr("Ваш рекорд: {0}", FAR(t.best)) + ".") }), gift && el("p", { cls: "mid", text: gift }), wait, act(big("Новый поход"), trekNew), repBtn(), el("div", { cls: "two" }, act(soft("Рекорды друзей"), () => far()), soft("Закончить", () => { Snd.tap(); leave(); }))]
        : [p, el("p", { cls: "mid", text: win ? t.n === 1 ? "Дальше поля будут труднее." : fresh1 && top && t.n === top + 1 ? tr("Вы прошли дальше, чем когда-либо: {0}.", FAR(t.n)) : tr("Пройдено: {0}.", FAR(t.n)) : why + " " + tr("Следующее поле будет другим.") }), gift && el("p", { cls: "mid", text: gift }), big("Дальше", () => { Snd.tap(); march(); }), repBtn(), el("div", { cls: "two" }, soft("Отдохнуть", () => { Snd.tap(); leave(); }))];
      if (over && fresh1 && t.n) Snd.bonus(); card(over ? "Поход окончен" : win ? "Поле пройдено" : "Поле не пройдено", kids, leave); if (!over) setTimeout(() => { if (id.trek === t && t.life > 0) field(t.k, t.n); }, 350);
      deliver().then(ok => { if (over && !ok) wait.textContent = tr("Рекорд попадёт в таблицу друзей, когда будет связь."); });
    }
    function trekChip() { const t = id.trek; $("btrek").hidden = !save.purse.march && !t; $("btrek").textContent = tr("Бесконечный поход"); if (t && t.life > 0 && (t.k || t.log.length)) { const s = document.createElement("small"); s.textContent = tr("Вы на поле {0}", t.n + 1); $("btrek").append(s); } else if (t && t.best) { const s = document.createElement("small"); s.textContent = tr("Рекорд: {0}", FAR(t.best)); $("btrek").append(s); } }
