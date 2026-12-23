// two separate players against the real server: a duel on every arena, compared throw by throw with the local rules, then the level of the day. usage: node live-test.js arena...
const A = require("../src/engine.js").Asyk, assert = require("assert"), API = "https://kzbiskmpmswegnovvpno.supabase.co/functions/v1/asyk", crypto = require("crypto"), key = () => crypto.randomBytes(16).toString("hex");
const { execFile } = require("child_process"); let slow = 0, calls = 0, sum = 0;
const call = (key, a, o) => new Promise((yes, no) => { const t = Date.now(); execFile("curl", ["-sS", "-m", "20", "-X", "POST", API, "-H", "content-type: application/json", "--data-binary", JSON.stringify(Object.assign({ key, a }, o))], (e, out) => { const d = Date.now() - t; slow = Math.max(slow, d); sum += d; calls++; if (e) return no(e); try { yes(JSON.parse(out)); } catch (x) { no(Error(out.slice(0, 300))); } }); });
module.exports = { call, key };
if (require.main === module) (async () => {
  for (const arena of process.argv.slice(2)) {
    if (arena === "daily") {
      const k1 = key(), k2 = key(); let r = await call(k1, "table", { name: "Проверка 1" }); assert(r.ok, r.error); const c = r.code; r = await call(k2, "enter", { code: c, name: "Проверка 2" }); assert(r.ok, r.error);
      for (const k of [k1, k2]) { const b = await call(k, "begin"); assert(b.ok, b.error); const M = new A.Match(A.daily(b.day)), shots = []; while (!M.over) { const t = A.think(M.T, M.near, 1, Math.random, 6); M.play({ x: t.x, ang: t.ang, pow: t.pow, clk: 3 }); shots.push(M.T.last); } r = await call(k, "done", { day: b.day, n: b.n, shots }); assert(r.ok, r.error); assert.equal(r.points, M.points); }
      for (let i = 0; i < 2; i++) assert((await call(k2, "begin")).ok); assert(!(await call(k2, "begin")).ok); console.log("daily ok", JSON.stringify(r.me.tables[0].today)); for (const k of [k1, k2]) await call(k, "exit", { code: c }); continue;
    }
    const k = [key(), key()]; let v = (await call(k[0], "create", { arena, name: "Проверка 1" })).view; const c = v.code; let r = await call(k[1], "join", { code: c, name: "Проверка 2" }); assert(r.ok, r.error); v = r.view; let n = 0;
    while (v.phase === "play") { const M = new A.Match(A.ARENAS[arena]).load(v.m); M.T.clk = n * 1.7 + .123; const t = A.think(M.T, M.near, 1.2, Math.random, 8); M.play({ x: t.x, ang: t.ang, pow: t.pow, clk: M.T.clk }); r = await call(k[v.m.turn], "shot", { code: c, round: v.round, n, shot: M.T.last }); assert(r.ok, r.error); assert.deepEqual(r.view.m, M.dump()); v = r.view; n++; }
    const other = (await call(k[0], "state", { code: c })).view; assert.equal(other.v, v.v); r = await call(k[1], "again", { code: c }); assert.equal(r.view.round, 2); await call(k[0], "leave", { code: c }); console.log(arena, "ok:", n, "throws, all equal to the local rules, score", v.m.score.join(":"));
  }
  console.log("calls", calls, "average", Math.round(sum / calls), "ms, slowest", slow, "ms");
})().catch(e => { console.log("FAIL", e.message.slice(0, 600)); process.exit(1); });
