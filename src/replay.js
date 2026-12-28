  /* ---------- the best throw once more, slowly ----------
     Not a film: the asyks as they stood and the four numbers of the throw. The rules play it again, so a link to a friend is short and nothing is stored anywhere */
  let best = null, pre = null, rep = null;
  const where = () => net ? Object.assign({ a: net.view.arena, h: net.view.hard ? 1 : 0, x: net.view.mix ? 1 : 0 }, net.view.nw ? { n: 1, u: M.L.rule } : {}) : bot ? { a: bot.arena, h: bot.hard ? 1 : 0, x: bot.mix ? 1 : 0, n: 1, u: M.L.rule } : day ? { d: day.day } : trek ? { t: [trek.seed, trek.k, trek.n] } : { l: level };
  const ground0 = r => r.a && r.n ? Asyk.party(r.a, r.h, r.x, r.u) : r.a ? (r.x ? Asyk.mixed(r.a, r.h) : r.h ? Asyk.hard(r.a) : Asyk.ARENAS[r.a]) : r.d ? Asyk.daily(r.d) : r.t ? Asyk.trek(...r.t) : LEVELS[r.l];
  function noteBest(r) { const v = r.n + r.got.filter(b => b.khan).length; if (r.n && pre && (!best || v > best.v)) best = { v, n: r.n, r: pre.r, m: pre.m, s: M.T.last, c: save.dye }; }
  const repBtn = () => { if (!best) return null; const b = document.createElement("button"); b.className = "soft wide"; b.textContent = tr("Повтор лучшего броска"); b.onclick = () => { press1(); replay(best); }; return b; };
  function replay(b, friend) {
    const from = !$("over").hidden ? "over" : !$("net").hidden ? "net" : "", was = { M, state, sx, level, rim, mode, near: M && M.near }; rep = { b, friend, from, was };
    mode = "game"; level = -1; if (from) show(from, false); show("menu", false); show("hud", false); goalCard(false); Snd.hush(); again1();
  }
  function again1() {                                    // from the beginning
    const b = rep.b; M = new Match(ground0(b.r)); M.log = []; M.load(b.m); if (b.s.tr) M.trick(b.s.tr); ghosts = []; dust = []; floats = []; bird = null; prey = null; mist = 0; slow = jolt = flash = 0; rep.path = []; rep.done = false; rep.hot = 0; rim = M.T.R; dress(); for (const q of M.T.bones) { q.roll = 9; q.z = 0; }
    sx = b.s.x; ang = pow = cur = 0; lob = !!b.s.lob; twist = locked = false; guide = null; drag = null; outs = gain = 0; saka = { saka: true, x: sx, y: M.T.lineY(M.near), a: .5, k: 1.22 * (M.L.saka || 1) * (b.s.tr === "dau" ? 1.4 : 1), roll: M.T.lie || 0, ph: 0, z: 0, dye: b.c || "red" }; M.T.clk = Math.max(0, b.s.clk - 1); state = "show"; t0 = clock; knob(); show("left", false); show("right", false); show("lock", false); $("say").classList.remove("on");
    $("rept").textContent = tr(rep.friend ? "Бросок друга" : "Лучший бросок"); $("reps").textContent = rep.friend && b.w ? b.w : ""; $("ragain").hidden = true; $("rsend").hidden = !!rep.friend || !Online; $("rclose").textContent = tr(rep.friend ? "Играть" : "Закрыть"); show("rep", true); measure();
  }
  function showing() {
    const s = rep.b.s, p = Math.min(1, (clock - t0) / 1), e = p * p * (3 - 2 * p); ang = s.ang * e; pow = s.pow * e; cur = (s.cur || 0) * e; if (p < 1) return;
    const roll = saka.roll, dye = saka.dye; M.T.clk = s.clk; M.T.launch(s.x, M.near, s.ang, s.pow, s.cur, s.lob); saka = M.T.saka; saka.way = saka.fly || 0; saka.roll = roll; saka.dye = dye; saka.ph = 0; saka.z = 0; saka.air = 1; state = "fly"; t0 = clock; acc = 0; Snd.throw(s.pow); pow = 0;
  }
  const pace = () => { if (!M.T.saka) return 1; if (M.T.saka.touched && !rep.hot) rep.hot = clock; return !rep.hot ? .55 : clock - rep.hot < .55 ? .2 : .42; };      // slowest right after the hit
  function shown1() { const n = M.T.bones.filter(b => b.out && !b.white).length; state = "held"; rep.done = true; $("reps").textContent = (rep.friend && rep.b.w ? rep.b.w + ". " : "") + tr("Выбито одним броском: {0}", n); $("ragain").hidden = false; dirty = true; if (n > 1) floats.push({ x: 0, y: -4, l: 1.25, big: 1, text: tr(n > 2 ? "Керемет!" : "Жақсы!") + " ×" + n, c: "#ffd76a" }); }
  function repStop() { rep = null; show("rep", false); }
  function repClose() {                                  // back to where the button was pressed
    const { from, was, friend, b } = rep; repStop(); Snd.hush(); if (!was.M) { menu(friend ? "solo" : pane); return friend ? b : null; }
    M = was.M; level = was.level; sx = was.sx; rim = was.rim; state = "done"; saka = null; ghosts = []; dust = []; floats = []; bird = null; dress(); hud(); show("hud", true); measure(); if (from) show(from, true); return null;
  }
  $("ragain").onclick = () => { Snd.tap(); again1(); }; $("rclose").onclick = () => { Snd.tap(); const f = rep && rep.friend, b = repClose(); if (f && Online) Online.tryIt(b); }; $("rsend").onclick = () => { Snd.tap(); Online.sendThrow(rep.b); };
