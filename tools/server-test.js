// rules of the server, checked in memory: two players, cheating, tables, attempts
const S = require("../server/asyk.js"), A = require("../src/engine.js").Asyk, assert = require("assert"), store = require("../server/memory.js")();
const k1 = "a".repeat(32), k2 = "b".repeat(32), k3 = "c".repeat(32), call = async (key, a, o) => (await S.handle(Object.assign({ key, a }, o), store, now)).json; let now = Date.parse("2026-12-23T10:00:00Z");
(async () => {
  for (const arena of Object.keys(A.ARENAS)) {
    let v1 = (await call(k1, "create", { lv: 1, arena, name: "Алия<b>" })).view, c = v1.code; assert.equal(v1.phase, "wait"); assert.equal(v1.p[0].name, "Алияb");
    let r = await call(k2, "join", { lv: 1, code: c.toLowerCase(), name: "Шамс" }); assert(r.ok); assert.equal(r.view.phase, "play"); assert.equal(r.view.me, 1); assert(!(await call(k3, "join", { lv: 1, code: c, name: "x" })).ok);
    let v = r.view, n = 0; const wait = [k1, k2][1 - v.m.turn]; assert(!(await call(wait, "shot", { code: c, round: 1, n: 0, shot: { x: 0, ang: 0, pow: .7, clk: 1 } })).ok);
    while (v.phase === "play") { const M = new A.Match(A.ARENAS[arena]).load(v.m); M.T.clk = n * 1.7; const t = A.think(M.T, M.near, 1.2, Math.random, 5); M.play({ x: t.x, ang: t.ang, pow: t.pow, clk: M.T.clk }); const s = M.T.last, k = [k1, k2][v.m.turn];
      r = await call(k, "shot", { code: c, round: v.round, n, shot: s }); assert(r.ok, r.error); assert.deepEqual(r.view.m, M.dump()); const again = await call(k, "shot", { code: c, round: v.round, n, shot: s }); assert.equal(again.view.v, r.view.v); v = r.view; n++; if (n > 90) throw Error("too long " + arena); }
    assert.equal(v.wins[0] + v.wins[1], 1); const f = v.first; v = (await call(k1, "again", { code: c })).view; assert.equal(v.phase, "play"); assert.equal(v.first, 1 - f); assert.equal(v.m.turn, 1 - f); assert.equal((await call(k2, "again", { code: c })).view.round, 2);
    v = (await call(k2, "leave", { code: c })).view; assert.equal(v.phase, "left"); console.log(arena, "duel ok,", n, "throws");
  }
  assert(!JSON.stringify((await call(k1, "create", { lv: 1, arena: "ice", name: "z" }))).includes(k1));
  let r = await call(k1, "table", { name: "Алия" }); const c = r.code; r = await call(k2, "enter", { code: c, name: "Шамс" }); assert.equal(r.me.tables[0].today.length, 2); assert(!(await call(k3, "enter", { code: "ZZZZZ", name: "q" })).ok);
  for (let n = 1; n <= 3; n++) { const b = await call(k2, "begin"); assert.equal(b.n, n); const M = new A.Match(A.daily(b.day)), shots = []; while (!M.over) { const t = A.think(M.T, M.near, 1, Math.random, 6); M.play({ x: t.x, ang: t.ang, pow: t.pow, clk: 3 }); shots.push(M.T.last); }
    assert(!(await call(k2, "done", { day: b.day, n, shots: shots.slice(0, -1) })).ok); r = await call(k2, "done", { day: b.day, n, shots }); assert(r.ok, r.error); assert.equal(r.points, M.points); assert(!(await call(k2, "done", { day: b.day, n, shots })).ok); }
  assert(!(await call(k2, "begin")).ok); assert.equal(r.me.tables[0].today[0].name, "Шамс"); assert.equal(r.me.tables[0].today[1].best, null);
  now += 864e5; r = await call(k1, "me", {}); assert.equal(r.me.tables[0].before[0].name, "Шамс"); assert.equal(r.me.tables[0].today[0].best, null); assert.equal(S.day(Date.parse("2026-12-23T19:30:00Z")), "2026-12-24"); console.log("level of the day and table ok");
})().catch(e => { console.log("FAIL", e.stack); process.exit(1); });
