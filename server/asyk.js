/* Асық ату: the server's rules for playing with friends. Knows nothing about Supabase, so node can test it.
   store: see index.ts. A player is a secret key kept on the phone; everybody else sees only a short id made from it.
   raw = the phone's own id. pid = whose records these are: the phone's own, or the cabinet's once an e-mail is bound.
   An e-mail address goes back only to its owner and never into a view, a table or a log. */
(function (root) {
  "use strict";
  const A = typeof module !== "undefined" ? require("../src/engine.js").Asyk : root.Asyk;
  const ALPH = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", TRIES = 3, SEATS = 30, TABLES = 5, PAIR = 5, ENOUGH = 6, THINK = 15000;      // PAIR: counted hard duels a day for the same two; ENOUGH: throws before a walk-out counts
  const ok = json => ({ status: 200, json: Object.assign({ ok: true }, json) }), err = (error, status = 200) => ({ status, json: { ok: false, error } });
  const code = () => Array.from({ length: 5 }, () => ALPH[Math.floor(Math.random() * ALPH.length)]).join("");
  const clean = n => String(n == null ? "" : n).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e<>&"'`]/g, "").replace(/\s+/g, " ").trim().slice(0, 14) || "Игрок";
  const isCode = c => typeof c === "string" && /^[A-Z0-9]{5}$/.test(c), num = (v, a, b) => typeof v === "number" && isFinite(v) && v >= a && v <= b;
  const goodShot = s => s && num(s.x, -24, 24) && s.x % 8 === 0 && num(s.ang, -1.4, 1.4) && num(s.pow, .02, 1) && num(s.clk, 0, 1e7);
  const day = (now, back = 0) => new Date(now + 5 * 36e5 - back * 864e5).toISOString().slice(0, 10);       // Almaty

  const address = m => { m = String(m == null ? "" : m).trim().toLowerCase(); return m.length <= 100 && /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(m) ? m : null; };
  const whole = (v, max) => num(v, 0, max) ? Math.floor(v) : 0, SOLO = ["throws", "out", "top", "alshy", "bots"], KEYS = 24;
  const goodRun = r => ({ day: r && /^\d{4}-\d\d-\d\d$/.test(r.day) ? r.day : "", n: whole(r && r.n, 9999), top: whole(r && r.top, 9999) });      // days in a row
  const run = (a, b) => ({ day: a.day > b.day ? a.day : b.day, n: a.day === b.day ? Math.max(a.n, b.n) : a.day > b.day ? a.n : b.n, top: Math.max(a.top, b.top) });
  const goodSave = d => ({ stars: Array.from({ length: KEYS }, (_, i) => whole(d && d.stars && d.stars[i], 3)), best: Array.from({ length: KEYS }, (_, i) => whole(d && d.best && d.best[i], 1e5)), dye: d && /^[a-z]{1,10}$/.test(d.dye) ? d.dye : "red", run: goodRun(d && d.run) });
  const goodSolo = d => Object.fromEntries(SOLO.map(k => [k, whole(d && d[k], 1e8)]));
  const best = (a, b) => a.map((x, i) => Math.max(x, b[i] || 0));

  const fresh = s => new A.Match(s.hard ? A.hard(s.arena) : A.ARENAS[s.arena]);
  function view(row, own, now) {
    const s = row.state, me = s.p.findIndex(p => own(p.pid));
    return { code: row.code, v: row.version, me, arena: s.arena, phase: s.phase, round: s.round, first: s.first, wins: s.wins, m: s.m, shots: s.shots, left: s.left, hard: !!s.hard, wait: s.until ? s.until - now : null, gone: !!s.gone,
      p: s.p.map(p => ({ name: p.name, pts: p.pts, on: own(p.pid) || now - ((row.seen || {})[p.pid] || 0) < 20000 })) };
  }
  function deal(s, now) { const M = fresh(s); M.turn = s.first; M.seed = s.hard ? Math.floor(Math.random() * 2e9) : 0; s.m = M.dump(); s.shots = []; s.phase = "play"; s.round++; s.gone = false; s.until = s.hard ? now + THINK + 6000 : null; }
  const real = s => s.shots.filter(q => !q.late).length, month = d => d.slice(0, 7), before = m => { const [y, k] = m.split("-").map(Number); return k > 1 ? `${y}-${String(k - 1).padStart(2, "0")}` : `${y - 1}-12`; };

  function late(s, now) { const M = fresh(s).load(s.m), w = M.turn; M.pass(); s.shots.push({ w, late: 1 }); s.m = M.dump(); s.until = now + THINK + 2500; }

  async function handle(b, store, now = Date.now(), ip = "") {
    if (!b || typeof b !== "object" || typeof b.key !== "string" || !/^[A-Za-z0-9_-]{20,64}$/.test(b.key)) return err("Нет ключа игрока", 400);
    const raw = (await store.hash("asyk:" + b.key)).slice(0, 16), pid = await store.who(raw) || raw, own = p => p === pid || p === raw, a = b.a;

    const today = day(now), seat = async () => { const r = await store.season(month(today), pid); return { pid, name: clean(b.name), pts: r ? r.points : 0 }; };

    /* ---- duel ---- */
    if (a === "create") {
      if (!A.ARENAS[b.arena]) return err("Нет такой арены"); await store.cleanup(now);
      for (let i = 0; i < 6; i++) {
        const c = code(), s = { arena: b.arena, hard: !!b.hard, phase: "wait", round: 0, first: Math.random() < .5 ? 0 : 1, wins: [0, 0], m: null, shots: [], p: [await seat()] };
        if (await store.roomNew(c, s, { [pid]: now })) return ok({ view: view({ code: c, state: s, version: 0, seen: { [pid]: now } }, own, now) });
      }
      return err("Не получилось создать игру, попробуйте ещё раз", 500);
    }
    if (["join", "state", "shot", "late", "again", "leave"].includes(a)) {
      const c = String(b.code || "").toUpperCase(); if (!isCode(c)) return err("Код состоит из 5 букв и цифр");
      for (let n = 0; n < 5; n++) {
        const row = await store.room(c); if (!row) return err("Игра с таким кодом не найдена", 404);
        const s = row.state, me = s.p.findIndex(p => own(p.pid)), sid = me < 0 ? pid : s.p[me].pid; let end = null;
        if (a === "state") { if (me < 0) return err("Вы не в этой игре"); if (now - ((row.seen || {})[sid] || 0) > 8000) { await store.seen(c, sid, now); (row.seen = row.seen || {})[sid] = now; } return ok({ view: view(row, own, now) }); }
        if (a === "join") {
          if (me >= 0) return ok({ view: view(row, own, now) });
          if (s.p.length > 1) return err("В этой игре уже двое");
          if (s.hard && !b.hard) return { status: 200, json: { ok: false, hard: true, error: "Это сложная дуэль. Обновите страницу, чтобы сыграть" } };      // it goes into the open table, so the friend agrees first
          s.p.push(await seat()); deal(s, now); row.seen = Object.assign({}, row.seen, { [pid]: now });
        } else {
          if (me < 0) return err("Вы не в этой игре");
          if (a === "shot") {
            if (b.round !== s.round || b.n < s.shots.length) return ok({ view: view(row, own, now) });       // sent twice, already counted
            if (s.phase !== "play" || s.m.turn !== me || b.n !== s.shots.length) return err("Сейчас не ваш ход");
            if (s.hard && now > s.until + 2500) late(s, now);
            else if (!goodShot(b.shot)) return err("Неверный бросок", 400);
            else { const q = { x: b.shot.x, ang: b.shot.ang, pow: b.shot.pow, clk: b.shot.clk }, M = fresh(s).load(s.m); M.play(q); s.shots.push(Object.assign({ w: me }, q)); s.m = M.dump(); if (s.hard) s.until = now + THINK + Math.round(M.T.n / 240 * 1000) + 3500; }      // the friend first sees the throw
          } else if (a === "late") {                      // the clock ran out: own phone says so at once, the friend's may two seconds later
            if (!s.hard || s.phase !== "play" || b.round !== s.round || b.n !== s.shots.length || now < s.until + (s.m.turn === me ? -3000 : 2000)) return ok({ view: view(row, own, now) });
            late(s, now);
          } else if (a === "again") {
            if (s.phase !== "over" || s.p.length < 2) return ok({ view: view(row, own, now) });
            if (A.ARENAS[b.arena]) s.arena = b.arena; s.first = 1 - s.first; deal(s, now);
          } else if (a === "leave") {
            if (s.hard && s.phase === "play" && real(s) >= ENOUGH) { s.wins[1 - me]++; end = [1 - me, me]; s.gone = true; } s.left = me; s.phase = "left"; }
          if ((a === "shot" || a === "late") && s.m.over) { const w = s.m.over === "win" ? 0 : 1; s.phase = "over"; s.until = null; s.wins[w]++; end = [w, 1 - w]; }
        }
        const seen = Object.assign({}, row.seen, { [sid]: now });
        if (await store.roomSet(c, s, row.version, seen)) {
          if (end) {
            const [w, l] = await Promise.all(end.map(async i => await store.who(s.p[i].pid) || s.p[i].pid)); if (w !== l) { await store.duel(w, l); if (s.hard && real(s) >= ENOUGH) await store.rate(month(today), today, w, l, s.p[end[0]].name, s.p[end[1]].name, `${c}-${s.round}`, PAIR); }
          }
          await store.notify(c, row.version + 1); return ok({ view: view({ code: c, state: s, version: row.version + 1, seen }, own, now) });
        }
      }
      return err("Сервер занят, попробуйте ещё раз", 409);
    }

    /* ---- level of the day and the friends' tables ---- */
    const mine = async () => {
      const list = await store.tables(pid), pids = [...new Set(list.flatMap(t => t.members.map(m => m.pid)).concat(pid))], runs = await store.runs([today, day(now, 1)], pids);
      const score = (p, d) => runs.find(r => r.pid === p && r.day === d), my = score(pid, today);
      const rows = (t, d) => t.members.map(m => { const r = score(m.pid, d); return { name: m.name, me: m.pid === pid, best: r ? r.best : null, tries: r ? r.tries : 0 }; }).sort((x, y) => (y.best == null ? -1 : y.best) - (x.best == null ? -1 : x.best) || x.name.localeCompare(y.name));
      return { pid, day: today, tries: my ? my.tries : 0, max: TRIES, best: my ? my.best : null, tables: list.map(t => ({ code: t.code, today: rows(t, today), before: rows(t, day(now, 1)) })) };
    };
    if (a === "me") { if (b.name != null) await store.name(pid, clean(b.name)); return ok({ me: await mine() }); }
    if (a === "table" || a === "enter") {
      await store.name(pid, clean(b.name)); const have = await store.tables(pid); let c = String(b.code || "").toUpperCase();
      if (a === "enter") { if (!isCode(c)) return err("Код состоит из 5 букв и цифр"); if (have.some(t => t.code === c)) return ok({ code: c, me: await mine() }); const n = await store.tableSize(c); if (n == null) return err("Таблица с таким кодом не найдена", 404); if (n >= SEATS) return err("В этой таблице уже 30 игроков"); }
      if (have.length >= TABLES) return err("Можно быть в 5 таблицах, не больше");
      if (a === "table") { c = null; for (let i = 0; i < 6 && !c; i++) { const x = code(); if (await store.tableNew(x)) c = x; } if (!c) return err("Не получилось создать таблицу", 500); }
      await store.enter(c, pid); return ok({ code: c, me: await mine() });
    }
    if (a === "exit") { await store.exit(String(b.code || "").toUpperCase(), pid); return ok({ me: await mine() }); }
    if (a === "begin") { const n = await store.begin(today, pid, TRIES); if (n) await store.dayStat(pid, today, 0); return n ? ok({ day: today, n, max: TRIES }) : err("На сегодня попытки кончились. Завтра будет новый уровень"); }
    if (a === "done") {
      const d = b.day; if (d !== today && d !== day(now, 1)) return err("Этот уровень уже закончился"); if (!num(b.n, 1, TRIES) || !Array.isArray(b.shots) || b.shots.length > 12 || !b.shots.every(goodShot)) return err("Неверный результат", 400);
      const M = new A.Match(A.daily(d)); for (const s of b.shots) { if (M.over) return err("Неверный результат", 400); M.play(s); } if (!M.over) return err("Попытка не закончена", 400);
      const r = await store.result(d, pid, Math.floor(b.n), M.points); if (!r) return err("Эта попытка уже записана или не начата"); await store.dayStat(pid, d, M.points); return ok({ points: M.points, out: M.score[0], me: await mine() });
    }

    /* ---- the season: hard duels of this month, open to everybody ---- */
    if (a === "season") {
      const m = month(today), was = before(m), [my, now1, old] = await Promise.all([store.season(m, pid), store.seasonTop(m, 20), store.seasonTop(was, 20)]), rows = l => l.map(r => ({ name: r.name, points: r.points, wins: r.wins, me: r.pid === pid }));
      return ok({ season: { month: m, was, pair: PAIR, points: my ? my.points : 0, wins: my ? my.wins : 0, duels: my ? my.duels : 0, last: my ? my.last : null, place: my ? await store.place(m, my.points) : null, top: rows(now1), before: rows(old) } });
    }

    /* ---- the player's cabinet: statistics, and an e-mail for those who want their progress on any phone ---- */
    const cabinet = async who => {
      const st = await store.stat(who) || {}, sea = await store.season(month(today), who), acc = who === raw ? null : await store.account(who), more = goodSolo();
      if (acc) for (const k in acc.solo) if (k !== raw) for (const f of SOLO) more[f] = f === "top" ? Math.max(more[f], acc.solo[k][f] || 0) : more[f] + (acc.solo[k][f] || 0);
      return { mail: store.mailOn(), email: acc ? acc.mail : null, save: acc ? acc.save : null, more, duels: st.duels || 0, wins: st.wins || 0, top: st.top || 0, days: st.days || 0, dayTop: st.day_top || 0, points: sea ? sea.points : 0 };
    };
    const keep = async (who, taken) => {               // the best of what the phone and the cabinet know
      const acc = await store.account(who); if (!acc) return; const mine = goodSave(b.save), had = goodSave(acc.save);
      await store.accountSet(who, { stars: best(mine.stars, had.stars), best: best(mine.best, had.best), dye: taken ? had.dye : mine.dye, run: run(mine.run, had.run) }, Object.assign({}, acc.solo, { [raw]: goodSolo(b.solo) }));
    };
    if (a === "cab") { if (pid !== raw) await keep(pid, false); return ok({ cab: await cabinet(pid) }); }
    if (a === "mail") {
      if (!store.mailOn()) return err("Вход по почте ещё не включён"); if (pid !== raw) return err("Почта уже привязана");
      const m = address(b.email); if (!m) return err("Проверьте адрес почты");
      const slot = await store.mailSlot((await store.hash("mail:" + m)).slice(0, 24), (await store.hash("ip:" + today + ":" + ip)).slice(0, 24), now);
      if (slot === "soon") return err("Письмо уже отправлено. Новое можно попросить через минуту"); if (slot !== "ok") return err("Слишком много писем. Попробуйте позже");
      const c = store.digits(); await store.codeSet(raw, m, await store.hash(`code:${raw}:${m}:${c}`), now + 6e5);
      if (!await store.send(m, c)) return err("Письмо не отправилось. Попробуйте позже"); return ok({ sent: true });
    }
    if (a === "code") {
      if (pid !== raw) return ok({ cab: await cabinet(pid) });
      const c = String(b.code || "").replace(/\D/g, ""), row = await store.codeTry(raw, now); if (!row) return err("Код больше не действует. Попросите новый");
      if (await store.hash(`code:${raw}:${row.mail}:${c}`) !== row.hash) return err("Код не подошёл. Проверьте цифры");
      const [who, old] = await store.link(raw, row.mail, TRIES); await keep(who, old); return ok({ cab: await cabinet(who) });
    }
    if (a === "out") { await store.unlink(raw); return ok({ cab: await cabinet(raw) }); }
    if (a === "wipe") { if (pid !== raw) await store.wipe(pid); return ok({ cab: await cabinet(raw) }); }
    return err("Неизвестное действие", 400);
  }
  const api = { handle, day, clean, address };
  if (typeof module !== "undefined") module.exports = api; else root.AsykServer = api;
})(typeof module !== "undefined" ? {} : globalThis);
