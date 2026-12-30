// three stars in the duels of the games: what was won under the old rules is raised once and never drops, and the end of a level says what three stars take. usage: node stars-test.js site.html
const assert = require("assert"), boot = require("./harness.js"), page = process.argv[2], KEY = "asyk-atu-1", AT = [463, 471, 479, 559, 599];
const open = (d, bak) => boot(page, 360, 640, "https://example.test/asyk-atu/", { hook: 1, setup: w => { if (d) w.localStorage.setItem(KEY, JSON.stringify(d)); if (bak) w.localStorage.setItem(KEY + "-b", JSON.stringify(bak)); } });
const save = (l, v) => { const stars = Array(612).fill(3); AT.forEach((i, k) => stars[i] = l[k]); const d = { stars, best: [], lang: "ru" }; if (v) d.v = v; return d; };
(async () => {
  for (const [d, bak, want] of [[save([1, 2, 2, 2, 1], 2), null, [1, 3, 3, 3, 2]], [save([2, 1, 3, 0, 0], 2), null, [3, 2, 3, 0, 0]], [save([2, 2, 2, 2, 2], 3), null, [2, 2, 2, 2, 2]], [save([1, 1, 0, 0, 0]), null, [1, 2, 0, 0, 0]], [save([0, 2, 2, 2, 2], 3), save([2, 1, 1, 0, 0], 2), [3, 2, 2, 2, 2]]]) {
    const p = await open(d, bak); await p.wait(20); const s = p.win.__ui("save.stars"), got = AT.map(i => s[i]); assert.deepEqual(got, want); assert(s.every((n, i) => n >= d.stars[i]), "nothing drops"); p.win.__ui("keep()"); const k = JSON.parse(p.win.localStorage.getItem(KEY)); assert.equal(k.v, 3);
    const q = await open(k, JSON.parse(p.win.localStorage.getItem(KEY + "-b"))); await q.wait(20); assert.deepEqual(AT.map(i => q.win.__ui("save.stars")[i]), want, "once only"); assert.deepEqual(p.errs.concat(q.errs), []); p.win.close(); q.win.close();
  }
  for (const lang of ["ru", "kk", "en"]) { const p = await open({ stars: Array(612).fill(1), best: [], lang, v: 3 }), ui = p.win.__ui; for (const n of [444, 464, 472, 480, 504, 508, 560, 568, 572, 600, 484]) { ui(`start(${n - 1})`); await p.wait(5); const t = ui("Oyin.result(true, 2)"); assert(!/undefined|NaN|\{\d\}/.test(t), t); if (lang !== "en") console.log(n, t); else assert(!/[а-яё]/i.test(t), t); assert(!/\.$/.test(ui("Oyin.result(true, 3)")) || ui("Oyin.result(true, 3)").length < t.length); } p.win.close(); }
  console.log("ok: old stars raised once, none dropped, the words fit");
})().catch(e => { console.error(e); process.exit(1); });
