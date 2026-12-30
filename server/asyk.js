/* Асық ату: the server's rules for playing with friends. Knows nothing about Supabase, so node can test it.
   store: see index.ts. A player is a secret key kept on the phone; everybody else sees only a short id made from it.
   raw = the phone's own id. pid = whose records these are: the phone's own, or the cabinet's once an e-mail is bound.
   An e-mail address goes back only to its owner and never into a view, a table or a log. */
(function (root) {
  "use strict";
  const A = typeof module !== "undefined" ? require("../src/engine.js").Asyk : root.Asyk;
  const Q = typeof module !== "undefined" ? require("../src/arcade.js").Arcade : root.Arcade;      // «Аркады»
  const Team = typeof module !== "undefined" ? require("./team.js") : root.AsykTeam;      // two on two
  const Social = typeof module !== "undefined" ? require("./social.js") : root.AsykSocial;      // profiles and friends
  const Players = typeof module !== "undefined" ? require("./players.js") : root.AsykPlayers;      // who comes, for the owner of the game
  const ALPH = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", TRIES = 3, SEATS = 30, TABLES = 5, PAIR = 5, ENOUGH = 6, THINK = 15000, DAY = 864e5, SHOTS = 80, BAG = 20, LOW = 5, STAKES = [3, 5, 10], POTS = 10, AWAY = 3e5, IDLE = 9e4, HERE = 15000;      // PAIR: counted hard duels a day for the same two; ENOUGH: throws before a walk-out counts
  const ok = json => ({ status: 200, json: Object.assign({ ok: true }, json) }), err = (error, status = 200) => ({ status, json: { ok: false, error } });
  const code = () => Array.from({ length: 5 }, () => ALPH[Math.floor(Math.random() * ALPH.length)]).join("");
  const clean = n => String(n == null ? "" : n).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e<>&"'`]/g, "").replace(/\s+/g, " ").trim().slice(0, 14) || "Игрок";
  const isCode = c => typeof c === "string" && /^[A-Z0-9]{5}$/.test(c), num = (v, a, b) => typeof v === "number" && isFinite(v) && v >= a && v <= b;
  const plain = s => ({ x: s.x, ang: s.ang, pow: s.pow, clk: s.clk, cur: s.cur || 0, lob: s.lob ? 1 : 0 });      // the numbers of a throw and nothing else from the phone
  const goodShot = s => s && num(s.x, -24, 24) && s.x % 8 === 0 && num(s.ang, -1.4, 1.4) && num(s.pow, .02, 1) && num(s.clk, 0, 1e7) && (s.cur == null || num(s.cur, -1, 1)) && [undefined, null, 0, 1].includes(s.lob);
  const goodPlay = (s, L) => s && num(s.x, -24, 24) && s.x % 4 === 0 && num(s.ang, L.free ? -3.6 : -1.4, L.free ? 3.6 : 1.4) && num(s.pow, .02, 1) && num(s.clk, 0, 1e7) && (s.cur == null || num(s.cur, -1, 1)) && (s.tap == null || Array.isArray(s.tap) && s.tap.length <= 90 && s.tap.every((q, i) => Array.isArray(q) && q.length === 2 && Number.isInteger(q[0]) && q[0] >= (i ? s.tap[i - 1][0] : 0) && q[0] < 12001 && (Math.abs(q[1]) === 1 || Number.isInteger(q[1]) && q[1] > 0 && q[1] <= (A.GAMES[L.game].keys || 1) || L.game === "jyl" && Number.isInteger(q[1]) && q[1] > 10 && q[1] < 15))) && (s.way == null || !!(A.GAMES[L.game].lead || A.GAMES[L.game].two) && typeof s.way === "string" && /^[!#-\[\]-~]{0,2402}$/.test(s.way)) && (s.draw == null || !!(A.GAMES[L.game].draw || A.GAMES[L.game].kit) && typeof s.draw === "string" && /^([#-\[\]-~]{3}){0,140}$/.test(s.draw));      // a throw of the land of games: any direction where the game has it, the taps on the way or the way a finger was led
  const day = (now, back = 0) => new Date(now + 5 * 36e5 - back * 864e5).toISOString().slice(0, 10);       // Almaty

  const address = m => { m = String(m == null ? "" : m).trim().toLowerCase(); return m.length <= 100 && /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(m) ? m : null; };
  const whole = (v, max) => num(v, 0, max) ? Math.floor(v) : 0, SOLO = ["throws", "out", "top", "alshy", "bots"], KEYS = A.LEVELS.length;
  const goodRun = r => ({ day: r && /^\d{4}-\d\d-\d\d$/.test(r.day) ? r.day : "", n: whole(r && r.n, 9999), top: whole(r && r.top, 9999) });      // days in a row
  const run = (a, b) => ({ day: a.day > b.day ? a.day : b.day, n: a.day === b.day ? Math.max(a.n, b.n) : a.day > b.day ? a.n : b.n, top: Math.max(a.top, b.top) });
  const goodSave = d => ({ stars: Array.from({ length: KEYS }, (_, i) => whole(d && d.stars && d.stars[i], 3)), best: Array.from({ length: KEYS }, (_, i) => whole(d && d.best && d.best[i], 1e5)), dye: d && /^[a-z]{1,10}$/.test(d.dye) ? d.dye : "red", set: d && /^[a-z]{1,10}$/.test(d.set) ? d.set : "bone", run: goodRun(d && d.run), fx: A.wear(d && d.fx) });
  const goodSolo = d => Object.fromEntries(SOLO.map(k => [k, whole(d && d[k], 1e8)]));
  const best = (a, b) => a.map((x, i) => Math.max(x, b[i] || 0));

  const kind = k => typeof k === "string" && Object.prototype.hasOwnProperty.call(A.KINDS, k), field = k => typeof k === "string" && Object.prototype.hasOwnProperty.call(A.ARENAS, k);
  const dye = d => typeof d === "string" && /^[a-z]{1,10}$/.test(d) ? d : "";      // how a player's сақа looks: only a name, each page paints what it knows
  const rules = (arena, hard, mix) => mix ? A.mixed(arena, hard) : hard ? A.hard(arena) : A.ARENAS[arena], duo = g => typeof g === "string" && Object.prototype.hasOwnProperty.call(A.DUO, g), played = g => Q.NETS.includes(g) || duo(g), fresh = s => duo(s.game) ? A.duo(s.game, s.first) : s.game ? Q.match(s.game, s.first) : new A.Match(s.nw ? A.party(s.arena, s.hard, s.mix, s.rl) : rules(s.arena, s.hard, s.mix));      // duo: a game of the land of games for two (src/play5.js), only for pages that know it; mix: a duel with events; fair: the one who throws second has a last answering turn, only when both pages know it
  const POOR = "В вашем мешочке меньше асыков, чем ставка", OLD = "Игра обновилась. Обновите страницу и зайдите ещё раз";
  /* a game with a stranger: neither sees the other's name, only a made-up one, and only the friendly emotions are let through */
  const NICK = ["Бүркіт", "Тұлпар", "Барыс", "Қыран", "Арлан", "Сұңқар", "Құлан", "Марал", "Аққу", "Лашын", "Қарлығаш", "Арқар"], KIND_EMO = [0, 1, 2, 3, 11], nick = (n, not) => { let x; do x = NICK[n(NICK.length)]; while (not && not.startsWith(x)); return x + " " + (10 + n(90)); };
  function view(row, own, now) {
    if (row.state.t) return Team.view(row, own, now); const s = row.state, me = s.p.findIndex(p => own(p.pid));
    return { code: row.code, v: row.version, now, me, arena: s.arena, game: s.game || "", phase: s.phase, round: s.round, first: s.first, wins: s.wins, m: s.m, shots: s.shots, left: s.left, hard: !!s.hard, mix: !!s.mix, wait: s.until ? s.until - now : null, gone: !!s.gone, stake: s.stake || 0, pot: s.pot || 0, many: !!s.many, open: !!s.open, pal: s.open && me >= 0 ? s.pal ? [s.pal[me], s.pal[1 - me]] : [0, 0] : null, idle: s.open && s.phase === "play" && s.game !== "eki" ? IDLE - (now - s.at) : null, emo: [0, 1].map(k => { const x = (row.seen || {})["e" + k] || 0; return now - Math.floor(x / 100) < 12000 ? x : 0; }), want: me >= 0 && s.want ? [s.want[me], s.want[1 - me]] : null, kn: !!s.kn, nw: !!s.nw, tk: me >= 0 && s.p[me].tk || null, ser: s.ser ? { sw: s.sw, rl: s.rl, nx: A.RULES[s.rn % A.RULES.length], end: done(s) } : null, pair: s.pr && me >= 0 && !s.open ? me ? [s.pr[1], s.pr[0], -s.pr[2]] : s.pr : null, away: me >= 0 && gone(row, me, now) > 45000 ? (s.open ? IDLE : AWAY) - gone(row, me, now) : null, cup: s.cup || null, pend: s.pend && me === s.m.turn ? s.pend : null,
      p: s.p.map(p => ({ name: p.name, pts: p.pts, dye: p.dye || "", fx: p.fx || {}, on: own(p.pid) || now - ((row.seen || {})[p.pid] || 0) < 45000 })) };
  }
  /* a game for asyks: how long everybody has been waiting for the friend who must throw and is not here. After five minutes the stake is lost.
     A hard duel has its own clock for that */
  const gone = (row, me, now) => { const s = row.state; if (s.open) return s.phase !== "play" || me < 0 ? 0 : s.game === "eki" ? s.m.t0 || !s.m.go[me] || s.m.go[1 - me] ? 0 : now - s.at + 5e4 : s.m.turn !== me ? now - s.at : 0;      // a stranger who doesn't throw loses in a minute and a half
    return s.pot && !s.hard && s.game !== "eki" && s.phase === "play" && (s.shots.length || begun(s)) && s.m.turn !== me ? now - Math.max(s.at || 0, (row.seen || {})[s.p[1 - me].pid] || 0) : 0; };
  function deal(s, now) { if (s.ser) { if (done(s)) s.sw = [0, 0]; s.rl = A.RULES[s.rn % A.RULES.length]; s.rn = (s.rn + 1) % A.RULES.length; } if (s.nw) for (const p of s.p) p.tk = null; const M = s.game === "eki" ? { dump: () => ({ t0: 0, go: [0, 0], score: [0, 0], over: null }) } : fresh(s); if (!s.game) { M.turn = s.first; M.fair = !!s.fair; M.seed = s.hard || s.mix || s.nw || M.L.wind ? Math.floor(Math.random() * 2e9) : 0; } s.m = M.dump(); s.shots = []; s.pend = null; s.phase = "play"; s.round++; s.gone = false; s.at = now; s.q = [A.tally(), A.tally()]; s.until = s.hard ? now + THINK + 6000 : null; }
  /* a series: up to two wins, every game with the next rule of A.RULES. What is at stake goes to whoever wins the series. nw: the room knows the golden asyk and the tricks */
  const done = s => !s.ser || Math.max(...s.sw) > 1, begun = s => !!s.ser && !done(s) && s.sw[0] + s.sw[1] > 0, serial = (b, n) => ({ nw: 1, ser: b.ser ? 1 : 0, rl: "", rn: (Number.isInteger(b.rn) && b.rn >= 0 ? b.rn : n) % A.RULES.length, sw: [0, 0] });
  const met = (s, w) => { if (!s.pr) return; s.pr[w]++; s.pr[2] = w ? Math.min(0, s.pr[2]) - 1 : Math.max(0, s.pr[2]) + 1; };      // the score of these two: wins of the first, of the second, and who has won how many in a row
  const real = s => s.shots.filter(q => !q.late).length, month = d => d.slice(0, 7), before = m => { const [y, k] = m.split("-").map(Number); return k > 1 ? `${y}-${String(k - 1).padStart(2, "0")}` : `${y - 1}-12`; };

  function late(s, now) { const M = fresh(s).load(s.m), w = M.turn; M.pass(); s.shots.push({ w, late: 1 }); s.m = M.dump(); s.until = now + THINK + 2500; }

  async function handle(b, store, now = Date.now(), ip = "", robot = false) {
    if (!b || typeof b !== "object" || typeof b.key !== "string" || !/^[A-Za-z0-9_-]{20,64}$/.test(b.key)) return err("Нет ключа игрока", 400);
    const at = ["state", "shot", "late", "emo", "go"].includes(b.a) && isCode(b.code) ? store.room(b.code) : null; if (at) at.catch(() => {});      // asked at the same time as the player, half the waiting
    const raw = (await store.hash("asyk:" + b.key)).slice(0, 16), whose = async p => await store.who(p) || p, pid = await whose(raw), own = p => p === pid || p === raw, a = b.a;

    /* the animations a player has switched on, seen by the friend too: only those that are really theirs */
    const looks = async () => { if (!b.fx || !Object.keys(A.wear(b.fx)).length) return {}; const w = await store.wallet(pid); return A.wear(b.fx, w ? w.owned : []); };
    const today = day(now), seat = async () => { const [r, fx] = await Promise.all([store.season(month(today), pid), looks()]); return { pid, name: clean(b.name), pts: r ? r.points : 0, dye: dye(b.dye), fx }; };

    /* ---- who comes: a page tells that it was opened (k empty) and what was played first today. Test pages and robots aren't counted ---- */
    const visit = (k, n) => robot || b.t ? null : store.visit(Players.day(now), pid, k ? 0 : n, k, clean(b.name) === "Игрок" ? "" : clean(b.name), Players.from(b.f));
    if (a === "seen") { const k = b.k || ""; if (k && !Players.KINDS.includes(k)) return err("Неверный запрос", 400); await visit(k, 1); return ok({}); }
    if (a === "beat") { const q = Players.beat(b, Players.day(now), KEYS); if (!q) return err("Неверный запрос", 400); if (!robot && !b.t && (q.s || q.l.length)) store.beat(q.d, pid, q.s, q.l); return ok({}); }      // how long the game was played and what became of the levels; sent now and then and when the page is left
    if (a === "players") { if (pid === raw || !await store.owner(pid)) return err("Этот раздел видит только автор игры"); const d = Players.day(now), since = Players.day(now - Players.KEEP * 864e5), [l, t] = await Promise.all([store.visits(since), store.tried(since, Players.back(d, 1))]); return ok({ players: Players.sum(l, d, 30, t) }); }

    if (Social.ACTS.includes(a)) return await Social.handle({ a, b, store, now, pid, own, ok, err, clean, dye, month: month(today) });

    /* ---- coins: only for games that were repeated here throw by throw ---- */
    const earn = async (who, d, tag, t) => { const add = {}, need = {}; for (const q of A.quests(d)) { need[q.id] = q.n; add[q.id] = Math.min(999, t[q.id] | 0); } return await store.quest(d, who, tag, add, need, A.COIN); };
    const purse = async () => { const [q, w, march, lv] = await Promise.all([store.quests(today, pid), store.wallet(pid), store.march(), store.levels(pid)]); return { lv, day: today, now, march, list: A.quests(today).map(t => ({ id: t.id, n: t.n, got: Math.min(t.n, (q || {})[t.id] | 0) })), coins: w ? w.coins : 0, owned: w ? w.owned : [], bag: w && w.bag < LOW ? await bagOf(pid, w) : w ? w.bag : BAG, top: w ? w.bag_top : BAG }; };
    /* the bag of asyks for games with a stake. Whoever has almost nothing left gets five, once a day */
    const bagOf = async (who, w) => { w = w || await store.wallet(who); return !w ? BAG : w.bag < LOW && w.bag_day !== today ? await store.refill(who, today) : w.bag; };
    const bet = async s => {                             // what the next game is played for: never more than either has
      s.pot = 0; s.many = false; if (!s.stake) return; const [x, y] = await Promise.all(s.p.map(p => whose(p.pid))); if (x === y) return;
      const [i, j, k] = await Promise.all([bagOf(x), bagOf(y), store.staked(today, x, y)]); if (k >= POTS) s.many = true; else s.pot = Math.min(s.stake, i, j);
    };
    if (a === "purse") { if (!b.s) await visit("", 0); return ok({ purse: await purse() }); }      // s: the page tells of its visits itself
    if (a === "buy") {
      const cost = Object.prototype.hasOwnProperty.call(A.SHOP, b.item) ? A.SHOP[b.item] : 0; if (!cost) return err("Такого в коллекции нет");
      if (!await store.buy(pid, b.item, cost)) { const w = await store.wallet(pid); if (!w || !w.owned.includes(b.item)) return err("Не хватает монет"); } return ok({ purse: await purse() });
    }
    if (a === "fx") {                                    // an animation for asyks from the bag; a few always stay for games with a stake
      const own1 = "fx-" + b.item, q = typeof b.item === "string" && Object.prototype.hasOwnProperty.call(A.FX, b.item) ? A.FX[b.item] : null; if (!q) return err("Такой анимации нет");
      for (let n = 0; n < 4; n++) { const w = await store.wallet(pid); if (w && w.owned.includes(own1)) return ok({ purse: await purse() }); if ((w ? w.bag : BAG) - q[1] < A.CARE) return err("Не хватает асыков в мешочке"); if (await store.paid(pid, w, q[1], own1)) return ok({ purse: await purse() }); }
      return err("Сервер занят, попробуйте ещё раз", 409);
    }
    if (a === "gift") {                                  // New Year: one present a day, and which one depends only on how many days the player has come
      for (let n = 0; n < 4; n++) {
        const w = await store.wallet(pid), had = w ? w.owned : [], f = A.fest(today, had); if (!f.on) return err("Подарки открываются с 28 декабря по 3 января"); if (f.done || !f.next) return err("Сегодняшний подарок уже открыт. Приходите завтра");
        const g = f.next, owned = had.concat(f.mark, g.item && !had.includes(g.item) ? g.item : []); if (await store.gift(pid, w, g.coins || 0, g.bag || 0, owned)) return ok({ gift: g, n: f.n + 1, purse: await purse() });
      }
      return err("Сервер занят, попробуйте ещё раз", 409);
    }
    if (a === "box") {                                   // the chest: the lot is drawn here, so a page can't choose what comes out
      const B = A.BOX, list = Object.keys(B.items); for (let n = 0; n < 4; n++) {
        const w = await store.wallet(pid); if (!w || w.coins < B.cost) return err("Не хватает монет"); let x = store.lot(list.reduce((q, i) => q + B.items[i][0], 0)), item = list[0]; for (const i of list) { if (x < B.items[i][0]) { item = i; break; } x -= B.items[i][0]; }
        const dup = w.owned.includes(item); if (await store.boxed(pid, w.coins, w.coins - B.cost + (dup ? B.back : 0), dup ? w.owned : w.owned.concat(item))) return ok({ item, dup, purse: await purse() });
      }
      return err("Сервер занят, попробуйте ещё раз", 409);
    }
    if (a === "game") {                                  // a level or a match against a bot: the phone sends the throws, the result is worked out here
      const d = b.day, bad = () => err("Неверный результат", 400), old = d !== today && d !== day(now, 1); if (old && (b.arena || typeof d !== "string")) return err("Этот день уже закончился");      // a level won long ago without the network still brings its own coins, only the tasks of that day are over
      const L = b.arena ? field(b.arena) && (b.nw ? A.party(b.arena, !!b.hard, !!b.mix, A.RULES.includes(b.rl) ? b.rl : "") : rules(b.arena, !!b.hard, !!b.mix)) : num(b.level, 0, A.LEVELS.length - 1) ? A.LEVELS[Math.floor(b.level)] : null;
      if (!L || !Array.isArray(b.shots) || !b.shots.length || b.shots.length > SHOTS) return bad();
      const M = new A.Match(L), t = A.tally(); if (kind(b.kind)) { M.kinds = [b.kind, "usual"]; M.air(); } if (b.arena) { M.seed = whole(b.seed, 2147483646); M.turn = b.first ? 1 : 0; M.fair = !!b.fair; M.air(); } if (L.goal === "hat" || L.game) { M.seed = whole(b.seed, 2147483646); M.air(); } M.tries = whole(b.tries, 999) || 1;
      for (const s of b.shots) { const w = M.turn; if (M.over) return bad(); if (s && s.late) { if (!L.hard) return bad(); M.pass(); if (!w) t.run = 0; } else { if (!(L.game ? goodPlay(s, L) : goodShot(s))) return bad(); if (!w && b.arena && kind(s.k) && M.kinds[0] !== s.k) { M.kinds[0] = s.k; M.air(); } const r = M.play(s); if (!w) A.count(t, r); } }
      if (b.gem) { if (b.arena || !L.gem || L.gem[2] !== b.gem || !M.T.gem) return bad(); await store.found(pid, "gem-" + b.gem); return ok({ plus: 0, purse: await purse() }); }      // a treasure: the throws really came to it, whether the game was finished or not
      if (!M.over) return bad(); t.win = M.over === "win" ? 1 : 0; t.stars = !b.arena && M.stars() === 3 ? 1 : 0; t.duel = L.duel ? 1 : 0;
      if (!old) await earn(pid, d, "g" + (await store.hash(JSON.stringify(b.shots))).slice(0, 12), t); const plus = !b.arena && M.over === "win" ? await store.level(pid, Math.floor(b.level), M.stars(), A.PAY) : 0; return ok({ plus, purse: await purse() });
    }

    /* ---- tournament: 3 to 8 friends, whoever loses is out. Empty places of the table are free passes ----
       p: players; m: matches, first round first, the winner of match i goes to match size/2 + i/2; a and b are places in p, -1 = nobody, null = not known yet */
    const other = async (m, k, s) => ({ pid: s.p[m[k]].pid, name: s.p[m[k]].name, dye: s.p[m[k]].dye || "", fx: s.p[m[k]].fx || {}, pts: ((await store.season(month(today), s.p[m[k]].pid)) || {}).points || 0 });
    async function settle(c, now) {
      for (let n = 0; n < 6; n++) {
        const row = await store.cup(c); if (!row) return null; const s = row.state, live = row.live = {}; if (s.phase !== "play") return row; let any = false, more = true;
        const done = (i, w, why, sc) => { const m = s.m[i]; m.w = w; m.why = why; if (sc) m.sc = sc; any = more = true; const to = s.size / 2 + (i >> 1); if (i === s.size - 2) { s.phase = "over"; s.champ = w; } else s.m[to][i & 1 ? "b" : "a"] = w; };
        while (more) {
          more = false;
          for (let i = 0; i < s.m.length; i++) {
            const m = s.m[i]; if (m.w != null || m.a == null || m.b == null) continue;
            const here = k => k >= 0 && !s.p[k].out, A1 = here(m.a), B1 = here(m.b);
            if (!A1 || !B1) { if (m.room) { const r = await store.room(m.room); if (r && r.state.phase !== "over" && r.state.phase !== "left") { r.state.phase = "left"; r.state.left = A1 ? 1 : 0; r.state.until = null; if (await store.roomSet(m.room, r.state, r.version, r.seen)) await store.notify(m.room, r.version + 1); } } done(i, A1 ? m.a : B1 ? m.b : -1, m.room ? "out" : "free"); continue; }
            if (!m.room) {
              const q = { arena: s.arena, game: s.game || "", hard: s.hard, mix: !!s.mix, fair: !!s.fair, kn: !!s.kn, phase: "wait", round: 0, first: Math.random() < .5 ? 0 : 1, wins: [0, 0], m: null, shots: [], p: [await other(m, "a", s), await other(m, "b", s)], cup: c, here: [0, 0] }; if (!s.hard) deal(q, now);      // without a clock the two may throw whenever they like
              for (let k = 0; k < 6 && !m.room; k++) { const x = code(); if (await store.roomNew(x, q, {})) m.room = x; } if (!m.room) throw new Error("no room"); m.until = now + DAY; any = true; continue;
            }
            const r = await store.room(m.room), q = r && r.state;
            if (q && q.game === "eki" && q.phase === "play" && q.m.t0 && now > q.m.t0 + 62500) { Object.assign(q.m, Q.sum(q.shots)); q.phase = "over"; if (!await store.roomSet(m.room, q, r.version, r.seen)) { more = true; continue; } r.version++; await store.notify(m.room, r.version); }      // both have gone before the minute was counted
            const even = q && q.phase === "over" && q.m.over === "draw";      // an arcade may end so: the match is played again
            if (q && q.phase === "over" && !even) { done(i, q.m.over === "win" ? m.a : m.b, "", q.m.score); continue; }
            if (q && q.phase === "left") { done(i, q.left === 0 ? m.b : m.a, "out"); continue; }
            if (q) live[i] = { sc: q.m ? q.m.score : null, n: q.shots.length, on: q.p.map(p => now - ((r.seen || {})[p.pid] || 0) < 45000) };      // for those who only look at the table
            if (now <= m.until) continue;
            const came = k => q && !!(r.seen || {})[q.p[k].pid], w = !q || !came(0) && !came(1) ? -1 : !came(0) ? 1 : !came(1) ? 0 : q.phase === "play" && q.game === "eki" ? (q.m.go[0] === q.m.go[1] ? Math.random() < .5 ? 0 : 1 : q.m.go[0] ? 0 : 1) : q.phase === "play" ? 1 - q.m.turn : Math.random() < .5 ? 0 : 1;      // the time is over: whoever did not come, or whose throw everybody waits for
            if (q) { q.phase = "left"; q.left = w < 0 ? 0 : 1 - w; q.until = null; if (!await store.roomSet(m.room, q, r.version, r.seen)) { more = true; continue; } await store.notify(m.room, r.version + 1); }
            done(i, w < 0 ? -1 : w ? m.b : m.a, "late");
          }
        }
        if (!any) return row;
        if (await store.cupSet(c, s, row.version)) { if (s.phase === "over" && s.champ >= 0) await store.cupWin(await whose(s.p[s.champ].pid)); await store.notify(c, row.version + 1); return { code: c, state: s, version: row.version + 1, live }; }
      }
      return await store.cup(c);
    }
    const cupView = row => { const s = row.state, me = s.p.findIndex(p => own(p.pid)); return { code: row.code, v: row.version, me, boss: me === 0, arena: s.arena, game: s.game || "", hard: !!s.hard, mix: !!s.mix, phase: s.phase, size: s.size, champ: s.champ == null ? null : s.champ, p: s.p.map(p => ({ name: p.name, out: !!p.out })), m: s.m.map((m, i) => { const mine = me >= 0 && (m.a === me || m.b === me); return { look: me >= 0 && !mine && m.w == null && !!m.room, live: m.w == null && row.live && row.live[i] || null, a: m.a, b: m.b, w: m.w == null ? null : m.w, why: m.why || "", sc: m.sc || null, wait: m.w == null && m.until ? m.until - now : null, mine, room: mine && m.w == null ? m.room || null : null }; }) }; };
    function begin(s) {
      const n = s.p.length, size = s.size = n > 4 ? 8 : 4, o = s.p.map((_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
      s.m = Array.from({ length: size - 1 }, (_, i) => i < size / 2 ? { a: o[i], b: size / 2 + i < n ? o[size / 2 + i] : -1, w: null } : { a: null, b: null, w: null }); s.phase = "play";
    }
    if (a === "cupnew") {
      if (!field(b.arena)) return err("Нет такой арены"); await store.cleanup(now); const game = played(b.game) && (!duo(b.game) || b.duo) ? b.game : "", s = { arena: game ? "felt" : b.arena, game, hard: !game && !!b.hard, mix: !game && !!b.mix, fair: !!b.fair, kn: !!b.kn, phase: "wait", size: 0, p: [{ pid, name: clean(b.name), dye: dye(b.dye), fx: await looks() }], m: [] };
      for (let i = 0; i < 6; i++) { const c = code(); if (await store.cupNew(c, s)) return ok({ cup: cupView({ code: c, state: s, version: 0 }) }); } return err("Не получилось создать турнир, попробуйте ещё раз", 500);
    }
    /* a match of the tournament seen by somebody who doesn't play it: only to look, nothing they send can touch the game */
    if (a === "watch") {
      const c = String(b.code || "").toUpperCase(), row = isCode(c) && await store.cup(c); if (!row) return err("Турнир с таким кодом не найден", 404); const s = row.state, me = s.p.findIndex(p => own(p.pid)); if (me < 0) return err("Вы не в этом турнире");
      const m = Number.isInteger(b.i) && s.m[b.i], mine = q => q.a === me || q.b === me; if (!m || !m.room) return err("Этот матч ещё не начался"); if (mine(m)) return err("Это ваш матч"); const r = await store.room(m.room); if (!r) return err("Этот матч уже закончился", 404);
      return ok({ view: view(r, () => false, now), turn: !s.p[me].out && s.m.some(q => q.w == null && q.room && mine(q)) });
    }
    if (["cup", "cupin", "cupgo", "cupout"].includes(a)) {
      const c = String(b.code || "").toUpperCase(); if (!isCode(c)) return err("Код состоит из 5 букв и цифр");
      for (let n = 0; n < 6; n++) {
        const row = a === "cup" ? await settle(c, now) : await store.cup(c); if (!row) return err("Турнир с таким кодом не найден", 404); const s = row.state, me = s.p.findIndex(p => own(p.pid));
        if (a === "cup" || a === "cupin" && me >= 0) return me < 0 ? err("Вы не в этом турнире") : ok({ cup: cupView(row) });
        if (a === "cupin") {
          if (s.phase !== "wait") return err("Этот турнир уже начался"); if (s.p.length > 7) return err("В этом турнире уже 8 игроков"); if (s.mix && !b.ev || s.fair && !b.fair || s.kn && !b.kn || s.arena === "live" && !b.lv || s.game && !b.arc || duo(s.game) && !b.duo) return err(OLD); if (s.hard && !b.hard) return { status: 200, json: { ok: false, hard: true, error: "Это сложный турнир" } };
          s.p.push({ pid, name: clean(b.name), dye: dye(b.dye), fx: await looks() }); if (s.p.length === 8) begin(s);
        } else if (me < 0) return err("Вы не в этом турнире");
        else if (a === "cupgo") { if (s.phase !== "wait") return ok({ cup: cupView(row) }); if (me) return err("Начать может только тот, кто создал турнир"); if (s.p.length < 3) return err("Для турнира нужно хотя бы трое"); begin(s); }
        else { const i = b.i == null ? me : b.i; if (!num(i, 0, s.p.length - 1) || i !== me && me) return err("Убрать игрока может только тот, кто создал турнир"); if (b.i != null && s.p[i].name !== b.name) return ok({ cup: cupView(row) }); if (s.phase === "wait") s.p.splice(i, 1); else s.p[i].out = true; }
        if (await store.cupSet(c, s, row.version)) { let r = { code: c, state: s, version: row.version + 1 }; if (s.phase === "play") r = await settle(c, now) || r; await store.notify(c, r.version); return ok({ cup: cupView(r) }); }
      }
      return err("Сервер занят, попробуйте ещё раз", 409);
    }

    /* ---- duel ---- */
    const open = async s => { for (let i = 0; i < 6; i++) { const c = code(); if (await store.roomNew(c, s, { [pid]: now })) return ok({ view: view({ code: c, state: s, version: 0, seen: { [pid]: now } }, own, now) }); } return err("Не получилось создать игру, попробуйте ещё раз", 500); };      // a new room under a code nobody has
    if (a === "create") {
      if (!field(b.arena)) return err("Нет такой арены"); const game = played(b.game) ? b.game : ""; if (b.game && !game) return err("Такой аркады нет"); const stake = STAKES.includes(b.stake) ? b.stake : 0; if (stake && await bagOf(pid) < stake) return err(POOR); await store.cleanup(now);
      const s = { arena: b.arena, game, hard: !game && !!b.hard, mix: !game && !!b.mix, fair: !!b.fair, kn: !!b.kn, lv: !!b.lv, stake, phase: "wait", round: 0, first: Math.random() < .5 ? 0 : 1, wins: [0, 0], m: null, shots: [], p: [await seat()] }; if (!game && b.nw) Object.assign(s, serial(b, 0)); return await open(s);
    }
    /* a stranger to play with. Whoever comes first waits in an open room and asks again every few seconds; whoever comes next is seated there at once. If two came in the same moment, the later one moves over.
       game: "" for a duel, or one of the arcades */
    if (a === "find") {
      const game = played(b.game) ? b.game : "", mine = isCode(b.code) ? await store.room(b.code) : null, sit = async not => Object.assign(await seat(), { name: nick(store.lot, not), pts: 0 });
      if (mine && mine.state.p.some(p => own(p.pid)) && (!mine.state.open || mine.state.phase !== "wait")) return ok({ view: view(mine, own, now) });      // somebody has come already
      let w = mine && mine.state.open && mine.state.phase === "wait" && own(mine.state.p[0].pid) ? mine : null;
      for (const c of await store.open(game || "duel", now - HERE)) {
        if (w && (c.code === w.code || c.at > w.state.at || c.at === w.state.at && c.code > w.code)) continue; const row = await store.room(c.code), s = row && row.state; if (!s || s.phase !== "wait" || !s.open || own(s.p[0].pid) || now - ((row.seen || {})[s.p[0].pid] || 0) > HERE || await store.blocked(pid, s.p[0].pid)) continue;
        if (s.arena === "live" && !b.lv || s.nw && !b.nw) continue; if (w) { w.state.phase = "left"; w.state.left = 0; if (!await store.roomSet(w.code, w.state, w.version, w.seen)) return ok({ view: view(await store.room(w.code), own, now) }); w = null; }      // first out of the own room, or somebody could be left there alone
        s.p.push(await sit(s.p[0].name)); deal(s, now); const seen = Object.assign({}, row.seen, { [pid]: now }); if (!await store.roomSet(c.code, s, row.version, seen)) continue;
        await store.notify(c.code, row.version + 1); return ok({ view: view({ code: c.code, state: s, version: row.version + 1, seen }, own, now) });
      }
      if (w) { if (now - ((w.seen || {})[w.state.p[0].pid] || 0) > 5000) { await store.seen(w.code, w.state.p[0].pid, now); w.seen[w.state.p[0].pid] = now; } return ok({ view: view(w, own, now) }); }
      await store.cleanup(now); const list = Object.keys(A.ARENAS).filter(k => k !== "live");
      const s = { arena: game ? "felt" : list[store.lot(list.length)], game, open: game || "duel", hard: false, mix: !game, fair: true, kn: true, lv: true, stake: 0, phase: "wait", at: now, round: 0, first: store.lot(2), wins: [0, 0], m: null, shots: [], p: [await sit()] }; if (!game && b.nw) Object.assign(s, serial({ ser: 1 }, store.lot(4))); return await open(s);
    }
    /* two on two: a room with a list of seats, the rest is in team.js */
    if (a === "team") {
      if (!field(b.arena)) return err("Нет такой арены"); await store.cleanup(now); const s = { arena: b.arena, game: "", mix: !!b.mix, fair: true, kn: true, lv: true, phase: "wait", at: now, round: 0, first: store.lot(2), wins: [0, 0], turns: [0, 0], nu: 1, note: "", m: null, shots: [], p: [], t: [Object.assign(await seat(), { side: 0, u: 1, q: A.tally() })] };
      return await open(s);
    }
    /* an emotion is a number from a ready list, so nobody can write words here. It isn't part of the game: the version stays, a throw is never disturbed */
    if (a === "emo") {
      const c = String(b.code || "").toUpperCase(), row = isCode(c) && await (at || store.room(c)); if (!row) return err("Игра с таким кодом не найдена", 404); const s = row.state, mate = s.t && s.t.find(p => own(p.pid)), me = s.t ? mate ? mate.side : -1 : s.p.findIndex(p => own(p.pid));
      if (me < 0) return err("Вы не в этой игре"); if (!Number.isInteger(b.e) || b.e < 0 || b.e > 49 || s.phase !== "play" && s.phase !== "over" || s.open && !KIND_EMO.includes(b.e)) return err("Сейчас нельзя", 400);
      if (now - Math.floor(((row.seen || {})["e" + me] || 0) / 100) < 2000) return ok({ x: 0 }); const x = now * 100 + b.e; if (mate) await store.seen(c, "u" + me, mate.u); await store.seen(c, "e" + me, x); await store.notify(c, row.version, mate ? { w: me, x, u: mate.u } : { w: me, x }); return ok({ x });
    }
    if (["join", "state", "shot", "late", "again", "leave", "go", "side", "teamgo"].includes(a)) {
      const c = String(b.code || "").toUpperCase(); if (!isCode(c)) return err("Код состоит из 5 букв и цифр");
      for (let n = 0; n < 5; n++) {
        const row = at && !n ? await at : await store.room(c); if (!row) return err("Игра с таким кодом не найдена", 404);
        if (row.state.t) {
          const s = row.state, me = s.t.find(p => own(p.pid)), sid = me ? me.pid : pid; if (a === "state" && me) { if (now - ((row.seen || {})[sid] || 0) > 8000) { await store.seen(c, sid, now); (row.seen = row.seen || {})[sid] = now; } return ok({ view: view(row, own, now) }); }
          const bad = Team.step(row, a, b, me, now, { OLD, seat: a === "join" && !me ? await seat() : null, tally: A.tally, count: A.count, good: goodShot, plain, kind, dye, fresh, deal }); if (bad === "same") return ok({ view: view(row, own, now) }); if (bad) return err(bad, bad === "Неверный бросок" ? 400 : 200);
          const seen = Object.assign({}, row.seen, { [sid]: now }); if (!await store.roomSet(c, s, row.version, seen)) continue;
          if (a === "shot" && s.phase === "over") {
            const won = s.m.over === "win" ? 0 : 1, id = p => whose(p.pid), W = await Promise.all(Team.of(s, won).map(id)), L = await Promise.all(Team.of(s, 1 - won).map(id));
            for (const p of s.t) await earn(await id(p), today, `${c}-${s.round}`, Object.assign({}, p.q, { duel: 1, win: p.side === won ? 1 : 0 })); for (let i = 0; i < Math.min(W.length, L.length); i++) if (W[i] !== L[i]) await store.duel(W[i], L[i]);
          }
          await store.notify(c, row.version + 1); return ok({ view: view({ code: c, state: s, version: row.version + 1, seen }, own, now) });
        }
        const s = row.state, me = s.p.findIndex(p => own(p.pid)), sid = me < 0 ? pid : s.p[me].pid; let end = null, pay = null, fin = false;
        if (me >= 0 && s.game === "eki" && s.phase === "play" && s.m.t0 && a !== "leave" && now > s.m.t0 + 62500) { Object.assign(s.m, Q.sum(s.shots)); fin = true; }      // both throw at once for a minute, then the server plays it all again and counts
        if (fin); else if (a === "state") { if (me < 0) return err("Вы не в этой игре"); if (gone(row, me, now) > (s.open ? IDLE : AWAY)) { s.wins[me]++; s.left = 1 - me; s.phase = "left"; s.gone = true; if (s.pot) pay = [me, 1 - me]; } else { if (now - ((row.seen || {})[sid] || 0) > 8000) { await store.seen(c, sid, now); (row.seen = row.seen || {})[sid] = now; } return ok({ view: view(row, own, now) }); } }
        if (fin); else if (a === "join") {
          if (me >= 0 && s.cup && s.phase === "wait" && s.p.length > 1) {      // a hard match of a tournament begins when both are here
            s.here = s.here || [0, 0]; const met = s.here[1 - me] && now - ((row.seen || {})[s.p[1 - me].pid] || 0) < 45000; if (s.here[me] && !met) { await store.seen(c, sid, now); return ok({ view: view(row, own, now) }); }
            s.here[me] = 1; if (met) deal(s, now);
          } else if (me >= 0) return ok({ view: view(row, own, now) });
          else if (s.open || s.p.length > 1) return err("В этой игре уже двое");
          else if (s.mix && !b.ev || s.stake && !b.kn || s.arena === "live" && !b.lv || s.game && !b.arc || duo(s.game) && !b.duo || s.nw && !b.nw) return err(OLD);      // a page opened before the update doesn't know the events
          else if (s.hard && !b.hard || s.stake && b.stake !== s.stake) return { status: 200, json: { ok: false, hard: !!s.hard, stake: s.stake || 0, error: "Это сложная дуэль. Обновите страницу, чтобы сыграть" } };      // it goes into the open table, or asyks are at stake: the friend agrees first
          else if (s.stake && await bagOf(pid) < s.stake) return err(POOR);
          else { s.p.push(await seat()); s.fair = !!s.fair && !!b.fair; s.kn = !!s.kn && !!b.kn; s.lv = !!s.lv && !!b.lv; await bet(s); s.pr = await store.pair(...await Promise.all(s.p.map(p => whose(p.pid)))); deal(s, now); row.seen = Object.assign({}, row.seen, { [pid]: now }); }
        } else if (a !== "state") {
          if (me < 0) return err("Вы не в этой игре"); if (b.fair) (s.know = s.know || [0, 0])[me] = 1;      // a room older than the answering turn: from the next game on, once both pages know it
          if (a === "go") {                               // Екі жақ begins when both phones say they are looking
            if (s.game !== "eki" || s.phase !== "play" || b.round !== s.round || s.m.go[me]) return ok({ view: view(row, own, now) }); s.m.go[me] = 1; if (s.m.go[1 - me]) { s.m.t0 = now + 3600; s.at = now; }
          } else if (a === "shot" && s.game === "eki") {
            const q = Q.good("eki", b.shot), t = (now - s.m.t0) * .24; if (b.round !== s.round || s.phase !== "play" || !s.m.t0) return ok({ view: view(row, own, now) }); if (!q) return err("Неверный бросок", 400); if (q.n > t + 120 || q.n < t - 600) return err("Бросок опоздал");
            if (s.shots.length > 160 || s.shots.some(z => z.w === me && Math.abs(z.n - q.n) < 60)) return ok({ view: view(row, own, now) }); s.shots.push(Object.assign({ w: me }, q)); s.at = now;
          } else if (a === "shot") {
            if (b.round !== s.round || b.n < s.shots.length) return ok({ view: view(row, own, now) });       // sent twice, already counted
            if (s.phase !== "play" || s.m.turn !== me || b.n !== s.shots.length) return err("Сейчас не ваш ход");
            if (s.hard && now > s.until + 2500) late(s, now);
            else if (duo(s.game)) {                       // open: the stone has left the hand and is still being swept; what comes later may only add the taps
              const L = A.DUO[s.game]; if (!goodPlay(b.shot, L)) return err("Неверный бросок", 400); const q = Object.assign(plain(b.shot), !L.curl && { cur: 0 }, s.pend); if (b.dye) s.p[me].dye = dye(b.dye); s.at = now;
              if (b.open) { if (s.pend) return ok({ view: view(row, own, now) }); s.pend = q; }
              else { if (A.GAMES[L.game].tap && b.shot.tap && b.shot.tap.length) q.tap = b.shot.tap.map(z => [z[0], z[1]]); const M = fresh(s).load(s.m); M.play(q); s.shots.push(Object.assign({ w: me }, q)); s.m = M.dump(); s.pend = null; }
            }
            else if (s.game) { const q = Q.good(s.game, b.shot); if (!q) return err("Неверный бросок", 400); if (b.dye) s.p[me].dye = dye(b.dye); const M = fresh(s).load(s.m); M.play(q); s.shots.push(Object.assign({ w: me }, q)); s.m = M.dump(); s.at = now; }
            else if (!goodShot(b.shot)) return err("Неверный бросок", 400);
            else { const q = plain(b.shot); if (b.dye) s.p[me].dye = dye(b.dye); if (s.kn && kind(b.kind)) (s.m.kinds = s.m.kinds || ["usual", "usual"])[me] = b.kind; const M = fresh(s).load(s.m), p = s.p[me]; if (s.nw) { p.tk = p.tk || A.picked(b.tk); if (p.tk.includes(b.shot.tr) && !M.used[me].includes(b.shot.tr)) q.tr = b.shot.tr; } const r = M.play(q); if (s.q) A.count(s.q[me], r); s.shots.push(Object.assign({ w: me }, q, s.kn ? { k: M.kinds[me] } : {})); s.m = M.dump(); s.at = now; if (s.hard) s.until = now + THINK + Math.round(M.T.n / 240 * 1000) + 3500; }      // the friend first sees the throw
          } else if (a === "late") {                      // the clock ran out: own phone says so at once, the friend's may two seconds later
            if (!s.hard || s.phase !== "play" || b.round !== s.round || b.n !== s.shots.length || now < s.until + (s.m.turn === me ? -3000 : 2000)) return ok({ view: view(row, own, now) });
            late(s, now);
          } else if (a === "again") {
            if (s.phase !== "over" || s.p.length < 2 || s.cup && s.m.over !== "draw" || b.round && b.round !== s.round) return ok({ view: view(row, own, now) }); const mid = begun(s);      // mid: the series goes on, nothing is asked again
            if (b.fx) s.p[me].fx = await looks(); if (!mid && field(b.arena) && (b.arena !== "live" || s.lv)) s.arena = b.arena; if (!mid && s.stake) { (s.want = s.want || [0, 0])[me] = 1; }      // nobody puts asyks at stake for the other one: both have to say yes
            if (mid || !s.stake || s.want[1 - me]) { s.want = null; s.first = 1 - s.first; if (s.know && s.know[0] && s.know[1]) s.fair = true; if (!mid) await bet(s); deal(s, now); }
          } else if (a === "leave") {
            if (s.hard && s.phase === "play" && real(s) >= ENOUGH) { s.wins[1 - me]++; end = [1 - me, me]; s.gone = true; } if (s.pot && (s.phase === "play" && (real(s) || begun(s)) || s.phase === "over" && begun(s))) { if (!s.gone && s.phase === "play") s.wins[1 - me]++; s.gone = true; pay = [1 - me, me]; } if (s.open && s.phase === "play" && real(s)) { s.wins[1 - me]++; s.gone = true; } s.left = me; s.phase = "left"; }
          }
          if ((a === "shot" || a === "late" || fin) && s.m.over === "draw") { s.phase = "over"; s.until = null; }      // only an arcade can end so: nobody wins, everybody keeps their asyks
          else if ((a === "shot" || a === "late" || fin) && s.m.over) { const w = s.m.over === "win" ? 0 : 1; s.phase = "over"; s.until = null; s.wins[w]++; end = [w, 1 - w]; if (s.ser) s.sw[w]++; if (s.pot && done(s)) pay = end; }
        if (end && !s.open) met(s, end[0]);
        const seen = Object.assign({}, row.seen, { [sid]: now });
        if (await store.roomSet(c, s, row.version, seen)) {
          if (end && s.q) for (const i of end) { const q = s.q[i]; await earn(await whose(s.p[i].pid), today, `${c}-${s.round}`, Object.assign({}, q, { duel: 1, win: i === end[0] ? 1 : 0 })); }
          if (pay) { const [w, l] = await Promise.all(pay.map(i => whose(s.p[i].pid))); await store.stake(w, l, s.pot, today, POTS); }
          if (s.cup && (s.phase === "over" || s.phase === "left")) await settle(s.cup, now);
          if (end) {
            const [w, l] = await Promise.all(end.map(i => whose(s.p[i].pid))); if (w !== l) { await store.duel(w, l); if (!s.open) await store.pairWon(w, l); if (s.game) { await Social.ensure(store, w); await store.arc(w); } if (s.hard && real(s) >= ENOUGH) await store.rate(month(today), today, w, l, s.p[end[0]].name, s.p[end[1]].name, `${c}-${s.round}`, PAIR); }
          }
          await store.notify(c, row.version + 1); return ok({ view: view({ code: c, state: s, version: row.version + 1, seen }, own, now) });
        }
      }
      return err("Сервер занят, попробуйте ещё раз", 409);
    }

    /* ---- level of the day and the friends' tables ---- */
    const mine = async () => {
      const list = await store.tables(pid), pids = [...new Set(list.flatMap(t => t.members.map(m => m.pid)).concat(pid))], [runs, far] = await Promise.all([store.runs([today, day(now, 1)], pids), store.treks(pids)]);
      const score = (p, d) => runs.find(r => r.pid === p && r.day === d), my = score(pid, today);
      const at = (t, m) => t.members.map(q => q.pid).sort().indexOf(m.pid);      // the place by which a profile can be asked for
      const rows = (t, d) => t.members.map(m => { const r = score(m.pid, d); return { i: at(t, m), name: m.name, me: m.pid === pid, best: r ? r.best : null, tries: r ? r.tries : 0 }; }).sort((x, y) => (y.best == null ? -1 : y.best) - (x.best == null ? -1 : x.best) || x.name.localeCompare(y.name));
      const march = t => t.members.map(m => { const r = far.find(q => q.pid === m.pid); return { i: at(t, m), name: m.name, me: m.pid === pid, best: r && r.best ? r.best : null, pts: r ? r.best_pts : 0 }; }).sort((x, y) => (y.best || 0) - (x.best || 0) || y.pts - x.pts || x.name.localeCompare(y.name));
      return { pid, day: today, tries: my ? my.tries : 0, max: TRIES, best: my ? my.best : null, tables: list.map(t => ({ code: t.code, today: rows(t, today), before: rows(t, day(now, 1)), trek: march(t) })) };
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
      const M = new A.Match(A.daily(d)), t = A.tally(); for (const s of b.shots) { if (M.over) return err("Неверный результат", 400); A.count(t, M.play(s)); } if (!M.over) return err("Попытка не закончена", 400);
      const r = await store.result(d, pid, Math.floor(b.n), M.points); if (!r) return err("Эта попытка уже записана или не начата"); await store.dayStat(pid, d, M.points); await earn(pid, d, "d" + Math.floor(b.n), Object.assign(t, { day: 1 })); return ok({ points: M.points, out: M.score[0], me: await mine() });
    }

    /* ---- the endless march: the phone plays on by itself and sends finished fields, here every throw is repeated. Not more than three fields at once ---- */
    const run1 = t => t ? { seed: Number(t.seed), k: t.k, n: t.n, life: t.life, pts: t.pts, best: t.best, top: t.best_pts, runs: t.runs } : null;
    if (a === "trekme") return ok({ trek: run1(await store.trek(pid)) });
    if (a.startsWith("trek") && !await store.march()) return err("Поход скоро откроется");
    if (a === "trekgo") return ok({ trek: run1(await store.trekNew(pid, Math.floor(Math.random() * 2e9))) });
    if (a === "trek") {
      const row = await store.trek(pid), list = Array.isArray(b.list) ? b.list.slice(0, 3) : []; if (!row || !list.length || Number(row.seed) !== b.seed || row.life < 1) return ok({ trek: run1(row) });
      let { k, n, life, pts } = row; const t = A.tally(), first = k, t0 = Date.now();
      for (const f of list) {
        if (k > first && Date.now() - t0 > 500) break;      // the rest comes with the next call: one call must not think too long
        if (!f || f.k !== k || life < 1) { if (f && f.k < k) continue; break; } const bad = () => err("Неверный результат", 400); if (!Array.isArray(f.shots) || !f.shots.length || f.shots.length > 40 || !f.shots.every(goodShot)) return bad();
        const M = new A.Match(A.trek(b.seed, k, n)); if (kind(f.kind)) { M.kinds = [f.kind, "usual"]; M.air(); } for (const s of f.shots) { if (M.over) return bad(); A.count(t, M.play(s)); } if (!M.over) return bad();
        k++; if (M.over === "win") { n++; pts += M.points; } else life--; t.run = 0;
      }
      if (k === first) return ok({ trek: run1(row) }); const now1 = await store.trekOn(pid, b.seed, first, k, n, life, pts); if (now1) await earn(pid, today, `t${b.seed}-${k}`, t); return ok({ trek: run1(now1 || await store.trek(pid)), purse: now1 ? await purse() : undefined });
    }

    /* ---- the season: hard duels of this month, open to everybody ---- */
    if (a === "season") {
      const m = month(today), was = before(m), [my, now1, old] = await Promise.all([store.season(m, pid), store.seasonTop(m, 20), store.seasonTop(was, 20)]), rows = l => l.map(r => ({ name: r.name, points: r.points, wins: r.wins, me: r.pid === pid }));
      return ok({ season: { month: m, was, pair: PAIR, points: my ? my.points : 0, wins: my ? my.wins : 0, duels: my ? my.duels : 0, last: my ? my.last : null, place: my ? await store.place(m, my.points) : null, top: rows(now1), before: rows(old) } });
    }

    /* ---- the player's cabinet: statistics, and an e-mail for those who want their progress on any phone ---- */
    const cabinet = async who => {
      const st = await store.stat(who) || {}, tr = await store.trek(who), sea = await store.season(month(today), who), acc = who === raw ? null : await store.account(who), more = goodSolo();
      if (acc) for (const k in acc.solo) if (k !== raw) for (const f of SOLO) more[f] = f === "top" ? Math.max(more[f], acc.solo[k][f] || 0) : more[f] + (acc.solo[k][f] || 0);
      return { boss: who !== raw && await store.owner(who), mail: store.mailOn(), email: acc ? acc.mail : null, save: acc ? acc.save : null, more, purse: (w => w ? { coins: w.coins, owned: w.owned, bag: w.bag, top: w.bag_top } : { coins: 0, owned: [], bag: BAG, top: BAG })(await store.wallet(who)), cups: st.cups || 0, duels: st.duels || 0, wins: st.wins || 0, top: st.top || 0, days: st.days || 0, dayTop: st.day_top || 0, trek: tr ? tr.best : 0, points: sea ? sea.points : 0 };
    };
    const keep = async (who, taken) => {               // the best of what the phone and the cabinet know
      const acc = await store.account(who); if (!acc) return; const mine = goodSave(b.save), had = goodSave(acc.save);
      await store.accountSet(who, { stars: best(mine.stars, had.stars), best: best(mine.best, had.best), dye: taken ? had.dye : mine.dye, set: taken ? had.set : mine.set, run: run(mine.run, had.run), fx: taken || !(b.save && b.save.fx) ? had.fx : mine.fx }, Object.assign({}, acc.solo, { [raw]: goodSolo(b.solo) }));
    };
    if (a === "cab") { if (pid !== raw) await keep(pid, false); return ok({ cab: await cabinet(pid) }); }
    if (a === "mail") {
      if (!store.mailOn()) return err("Вход по почте ещё не включён"); if (pid !== raw) return err("Почта уже привязана");
      const m = address(b.email); if (!m) return err("Проверьте адрес почты");
      const slot = await store.mailSlot((await store.hash("mail:" + m)).slice(0, 24), (await store.hash("ip:" + today + ":" + ip)).slice(0, 24), now);
      if (slot === "soon") return err("Письмо уже отправлено. Новое можно попросить через минуту"); if (slot !== "ok") return err("Слишком много писем. Попробуйте позже");
      const c = store.digits(); await store.codeSet(raw, m, await store.hash(`code:${raw}:${m}:${c}`), now + 6e5);
      if (!await store.send(m, c, ["kk", "en"].includes(b.lang) ? b.lang : "ru")) return err("Письмо не отправилось. Попробуйте позже"); return ok({ sent: true });
    }
    if (a === "code") {
      if (pid !== raw) return ok({ cab: await cabinet(pid) });
      const c = String(b.code || "").replace(/\D/g, ""), row = await store.codeTry(raw, now); if (!row) return err("Код больше не действует. Попросите новый");
      if (await store.hash(`code:${raw}:${row.mail}:${c}`) !== row.hash) return err("Код не подошёл. Проверьте цифры");
      const [who, old] = await store.link(raw, row.mail, TRIES); await keep(who, old); return ok({ cab: await cabinet(who) });
    }
    if (a === "out") { await store.unlink(raw); return ok({ cab: await cabinet(raw) }); }
    if (a === "wipe") { if (pid !== raw) { await store.unvisit(pid); await store.wipe(pid); await store.socialWipe(pid); } return ok({ cab: await cabinet(raw) }); }
    return err("Неизвестное действие", 400);
  }
  const api = { handle, day, clean, address };
  if (typeof module !== "undefined") module.exports = api; else root.AsykServer = api;
})(typeof module !== "undefined" ? {} : globalThis);
