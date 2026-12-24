    /* ----- a stranger to play with: the server seats whoever looks at the same time. Nobody sees names here, only made-up ones, and only the friendly emotions work ----- */
    const EMO_OPEN = [0, 1, 2, 3, 11], ALONE = 15e3, GIVEUP = 18e4; let seek = null;
    const idling = v => v && v.open;
    function find(game) {
      if (id.room) return back(); const s = seek = { game: game || "", code: "", t: Date.now(), bot: false }, stop = () => { if (seek !== s) return; seek = null; if (s.code) call("leave", { code: s.code }); }, bye = () => { stop(); show("net", false); };
      const c = el("canvas", { cls: "fspin", "aria-hidden": "true" }), info = el("p", { cls: "mid", role: "status", text: "Ищем, кто сейчас тоже хочет сыграть…" }), room = el("div", {}); c.width = 260; c.height = 200;
      card(s.game ? tr("Поиск: {0}", tr(Arc.names[s.game][0])) : "Поиск соперника", [c, info, room, el("p", { cls: "ask", text: "Вместо имён прозвища, и вам, и сопернику. Из эмоций только дружелюбные." }), soft("Отменить", () => { Snd.tap(); bye(); })], bye);
      const q = c.getContext("2d"), t0 = performance.now(), spin = () => { if (seek !== s || !document.contains(c)) return; const t = (performance.now() - t0) / 1000; q.clearRect(0, 0, 260, 200); for (const m of [-1, 1]) { const x = 130 + m * 52, z = calm ? 0 : Math.abs(Math.sin(t * 2.2 + (m > 0 ? 1.57 : 0))) * 3; Art.shade(q, x + 4, 128, 118, 66); Art.bone(q, x, 118, 7.4, calm ? .5 : .5 + m * t * 1.4, 9, 1.1, m < 0 ? save.dye : foe1(), z); } requestAnimationFrame(spin); }; requestAnimationFrame(spin);
      const alone = () => {                              // nobody yet: a bot may be played meanwhile, or a friend asked
        if (s.bot) return; s.bot = true; info.textContent = tr("Пока никого нет, но мы ищем дальше.");
        room.append(big(s.game ? "Сыграть с компьютером" : "Сыграть с ботом", () => { press1(); stop(); if (s.game) { show("net", false); Arc.bot(s.game); } else fight("batyr"); }), soft("Позвать друга", () => { Snd.tap(); stop(); s.game ? arcade(s.game) : duel(); }), el("p", { cls: "gap" }));
      };
      (async () => {
        while (seek === s) {
          const r = await call("find", { game: s.game, code: s.code, name: id.name || "", ev: 1, fair: 1, kn: 1, lv: 1, arc: 1, nw: 1, dye: save.dye, fx: save.fx }); if (seek !== s) { if (r.ok && !s.code) call("leave", { code: r.view.code }); return; }
          if (r.ok && r.view.phase !== "wait" && r.view.phase !== "left") { seek = null; Snd.bonus(); if (navigator.vibrate) try { navigator.vibrate([30, 60, 30]); } catch (e) {} return enter(r.view); } oops(r.ok ? "" : r.error); if (r.ok) s.code = r.view.phase === "left" ? "" : r.view.code;
          const t = Date.now() - s.t; if (t > ALONE) alone(); if (t > GIVEUP && !document.hidden) { stop(); info.textContent = tr("Сейчас никого нет. Загляните позже или позовите друга."); return; } await rest(2600);
        }
      })();
    }
    const foe1 = () => ["blue", "muiiz", "juldyz", "silver"].includes(save.dye) ? "violet" : "blue";
    /* a stranger may simply go away: whoever doesn't throw for a minute and a half has lost, and both are told in time */
    setInterval(() => {
      const n = net, v = n && n.view; if (!v || !v.open || v.phase !== "play" || !n.idle || document.hidden) return; const left = Math.ceil((n.idle - Date.now()) / 1000), mine1 = v.m.turn === v.me; if (left < 0) return void (mine1 || left % 3 || ask()); if (!["aim", "net", "arc"].includes(state)) return;
      const step = left <= 10 ? 10 : left <= 30 ? 30 : 0; if (!step || n.warned === v.shots.length + ":" + step) return; n.warned = v.shots.length + ":" + step; say(tr(mine1 ? "Бросайте: через {0} с партия достанется сопернику" : "Соперник молчит. Через {0} с победа ваша", left), 5000);
    }, 1000);

