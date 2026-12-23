/* Асық ату: the server's rules for playing with friends. Knows nothing about Supabase, so node can test it.
   store: see index.ts. A player is a secret key kept on the phone; everybody else sees only a short id made from it. */
(function (root) {
  "use strict";
  const A = typeof module !== "undefined" ? require("../src/engine.js").Asyk : root.Asyk;
  const ALPH = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", TRIES = 3, SEATS = 30, TABLES = 5;
  const ok = json => ({ status: 200, json: Object.assign({ ok: true }, json) }), err = (error, status = 200) => ({ status, json: { ok: false, error } });
  const code = () => Array.from({ length: 5 }, () => ALPH[Math.floor(Math.random() * ALPH.length)]).join("");
  const clean = n => String(n == null ? "" : n).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e<>&"'`]/g, "").replace(/\s+/g, " ").trim().slice(0, 14) || "Игрок";
  const isCode = c => typeof c === "string" && /^[A-Z0-9]{5}$/.test(c), num = (v, a, b) => typeof v === "number" && isFinite(v) && v >= a && v <= b;
  const goodShot = s => s && num(s.x, -24, 24) && s.x % 8 === 0 && num(s.ang, -1.4, 1.4) && num(s.pow, .02, 1) && num(s.clk, 0, 1e7);
  const day = (now, back = 0) => new Date(now + 5 * 36e5 - back * 864e5).toISOString().slice(0, 10);       // Almaty

  const fresh = arena => new A.Match(A.ARENAS[arena]);
  function view(row, pid, now) {
    const s = row.state, me = s.p.findIndex(p => p.pid === pid);
    return { code: row.code, v: row.version, me, arena: s.arena, phase: s.phase, round: s.round, first: s.first, wins: s.wins, m: s.m, shots: s.shots, left: s.left,
      p: s.p.map(p => ({ name: p.name, on: p.pid === pid || now - ((row.seen || {})[p.pid] || 0) < 20000 })) };
  }
  function deal(s) { const M = fresh(s.arena); M.turn = s.first; s.m = M.dump(); s.shots = []; s.phase = "play"; s.round++; }

  async function handle(b, store, now = Date.now()) {
    if (!b || typeof b !== "object" || typeof b.key !== "string" || !/^[A-Za-z0-9_-]{20,64}$/.test(b.key)) return err("Нет ключа игрока", 400);
    const pid = (await store.hash("asyk:" + b.key)).slice(0, 16), a = b.a;

    /* ---- duel ---- */
    if (a === "create") {
      if (!A.ARENAS[b.arena]) return err("Нет такой арены"); await store.cleanup(now);
      for (let i = 0; i < 6; i++) {
        const c = code(), s = { arena: b.arena, phase: "wait", round: 0, first: Math.random() < .5 ? 0 : 1, wins: [0, 0], m: null, shots: [], p: [{ pid, name: clean(b.name) }] };
        if (await store.roomNew(c, s, { [pid]: now })) return ok({ view: view({ code: c, state: s, version: 0, seen: { [pid]: now } }, pid, now) });
      }
      return err("Не получилось создать игру, попробуйте ещё раз", 500);
    }
    if (["join", "state", "shot", "again", "leave"].includes(a)) {
      const c = String(b.code || "").toUpperCase(); if (!isCode(c)) return err("Код состоит из 5 букв и цифр");
      for (let n = 0; n < 5; n++) {
        const row = await store.room(c); if (!row) return err("Игра с таким кодом не найдена", 404);
        const s = row.state, me = s.p.findIndex(p => p.pid === pid); let out = {};
        if (a === "state") { if (me < 0) return err("Вы не в этой игре"); if (now - ((row.seen || {})[pid] || 0) > 8000) { await store.seen(c, pid, now); (row.seen = row.seen || {})[pid] = now; } return ok({ view: view(row, pid, now) }); }
        if (a === "join") {
          if (me >= 0) return ok({ view: view(row, pid, now) });
          if (s.p.length > 1) return err("В этой игре уже двое"); s.p.push({ pid, name: clean(b.name) }); deal(s); row.seen = Object.assign({}, row.seen, { [pid]: now });
        } else {
          if (me < 0) return err("Вы не в этой игре");
          if (a === "shot") {
            if (b.round !== s.round || b.n < s.shots.length) return ok({ view: view(row, pid, now) });       // sent twice, already counted
            if (s.phase !== "play" || s.m.turn !== me || b.n !== s.shots.length) return err("Сейчас не ваш ход");
            if (!goodShot(b.shot)) return err("Неверный бросок", 400);
            const q = { x: b.shot.x, ang: b.shot.ang, pow: b.shot.pow, clk: b.shot.clk }, M = fresh(s.arena).load(s.m); M.play(q); s.shots.push(Object.assign({ w: me }, q)); s.m = M.dump();
            if (M.over) { s.phase = "over"; s.wins[me]++; }
          } else if (a === "again") {
            if (s.phase !== "over" || s.p.length < 2) return ok({ view: view(row, pid, now) });
            if (A.ARENAS[b.arena]) s.arena = b.arena; s.first = 1 - s.first; deal(s);
          } else if (a === "leave") { s.left = me; s.phase = "left"; }
        }
        if (await store.roomSet(c, s, row.version, Object.assign({}, row.seen, { [pid]: now }))) { await store.notify(c, row.version + 1); return ok(Object.assign({ view: view({ code: c, state: s, version: row.version + 1, seen: Object.assign({}, row.seen, { [pid]: now }) }, pid, now) }, out)); }
      }
      return err("Сервер занят, попробуйте ещё раз", 409);
    }

    /* ---- level of the day and the friends' tables ---- */
    const today = day(now), mine = async () => {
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
    if (a === "begin") { const n = await store.begin(today, pid, TRIES); return n ? ok({ day: today, n, max: TRIES }) : err("На сегодня попытки кончились. Завтра будет новый уровень"); }
    if (a === "done") {
      const d = b.day; if (d !== today && d !== day(now, 1)) return err("Этот уровень уже закончился"); if (!num(b.n, 1, TRIES) || !Array.isArray(b.shots) || b.shots.length > 12 || !b.shots.every(goodShot)) return err("Неверный результат", 400);
      const M = new A.Match(A.daily(d)); for (const s of b.shots) { if (M.over) return err("Неверный результат", 400); M.play(s); } if (!M.over) return err("Попытка не закончена", 400);
      const r = await store.result(d, pid, Math.floor(b.n), M.points); if (!r) return err("Эта попытка уже записана или не начата"); return ok({ points: M.points, out: M.score[0], me: await mine() });
    }
    return err("Неизвестное действие", 400);
  }
  const api = { handle, day, clean };
  if (typeof module !== "undefined") module.exports = api; else root.AsykServer = api;
})(typeof module !== "undefined" ? {} : globalThis);
