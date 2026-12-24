// «Игроки»: what is counted, who may read it, and that test pages and robots stay out. usage: node players-test.js
const S = require("../server/asyk.js"), P = require("../server/players.js"), assert = require("assert"), store = require("../server/memory.js")(), K = c => c.repeat(32);
let now = Date.parse("2026-12-20T10:00:00Z"); const call = async (k, a, o, robot) => (await S.handle(Object.assign({ key: K(k), a }, o), store, now, "1.1.1.1", robot)).json, day = n => { now += n * 864e5; };
(async () => {
  const pid = async k => (await store.hash("asyk:" + K(k))).slice(0, 16), rows = () => Object.values(store.VS);
  // a guest looks and goes, another one plays, a test page and a robot come too
  await call("a", "seen", { k: "" }); await call("b", "seen", { k: "", name: "Алия" }); await call("b", "seen", { k: "lv" }); await call("b", "seen", { k: "lv" }); await call("c", "seen", { k: "", t: 1 }); await call("d", "seen", { k: "" }, true); await call("e", "purse"); await call("f", "purse", { s: 1 });
  assert.equal(rows().length, 3); assert(!(await call("a", "seen", { k: "hack" })).ok);
  // the owner: a cabinet bound by mail and written into the table by hand
  await call("o", "seen", { k: "" }); const none = await call("o", "players"); assert(!none.ok && !none.players); await call("o", "mail", { email: "o@example.test", lang: "ru" }); const L = store.letters[store.letters.length - 1]; const me = await call("o", "code", { code: L.code }); assert.equal(me.cab.boss, false); store.OW.add(store.DV[await pid("o")]); assert.equal((await call("o", "cab", {})).cab.boss, true); assert.equal((await call("a", "cab", {})).cab.boss, false);
  for (const k of ["a", "b"]) { const r = await call(k, "players"); assert(!r.ok && !JSON.stringify(r).includes("Алия")); }
  let r = (await call("o", "players")).players; assert.equal(r.all, 3); assert.deepEqual(r.days, [{ d: "2026-12-20", n: 3, nw: 3, idle: 2 }]); assert.deepEqual([r.stay, r.gone, r.early], [0, 0, 3]); assert.deepEqual(r.kinds, { lv: 1 });
  // half past midnight in Almaty is still the same evening
  now = Date.parse("2026-12-20T19:30:00Z"); await call("b", "seen", { k: "duel" }); r = (await call("o", "players")).players; assert.equal(r.days.length, 1);
  day(1); await call("b", "seen", { k: "" }); await call("g", "seen", { k: "" }); r = (await call("o", "players")).players; assert.deepEqual(r.days[0], { d: "2026-12-21", n: 2, nw: 1, idle: 2 }); assert.deepEqual([r.stay, r.gone, r.early], [1, 0, 3]);
  day(1); r = (await call("o", "players")).players; assert.deepEqual([r.stay, r.gone, r.early, r.all], [1, 2, 1, 4]); assert.equal(r.list.find(x => x.n).n, "Алия"); assert(!/pid|key|@|[a-f0-9]{16}/.test(JSON.stringify(r)), "nothing that names a phone");
  // the cabinet is deleted, and its visits with it; a phone bound to another cabinet counts once
  assert(rows().some(v => v.p === store.DV[Object.keys(store.DV)[0]] || store.DV[v.p])); await call("o", "wipe"); const o = await pid("o"); assert(!rows().some(v => v.p === o)); assert(!(await call("o", "players")).ok);
  const many = []; for (let i = 0; i < 3000; i++) many.push({ d: P.day(now - (i % 40) * 864e5), p: "p" + i % 700, o: 1, k: i % 3 ? ["lv"] : [], n: "", b: P.day(now - (i % 40) * 864e5) }); const t = Date.now(), q = P.sum(many, P.day(now)); assert(q.list.length === 60 && q.days.length === 30 && Date.now() - t < 200); console.log("players ok");
})().catch(e => { console.log("FAIL", e.stack); process.exit(1); });
