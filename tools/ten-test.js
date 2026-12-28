// passing a level by after five defeats, the second copy of the progress, сақа for stars, the switches for the buzz and the shake, games offered for a tournament. usage: node ten-test.js index.html
const assert = require("assert"), boot = require("./harness.js"), page = process.argv[2], KEY = "asyk-atu-1", SITE = "https://example.test/asyk-atu/";
const open = (d, bak, raw) => boot(page, 360, 740, SITE, { hook: 1, tales: 1, setup: w => { if (raw !== undefined) w.localStorage.setItem(KEY, raw); else if (d) w.localStorage.setItem(KEY, JSON.stringify(d)); if (bak) w.localStorage.setItem(KEY + "-b", JSON.stringify(bak)); w.buzzed = []; w.navigator.vibrate = p => { w.buzzed.push(p); return true; }; } });
const clean = (s, kk) => { assert(!/undefined|NaN|\{\d\}/.test(s), s); if (kk) assert(!/[а-я](ите|ать|ого|ется)\b|ожно|роски|вёзд/i.test(s), s); };
(async () => {
  for (const lang of ["ru", "kk", "en"]) {
    const stars = [2, 2, 2, 2], p = await open({ stars, best: [], lang, quiet: true }), ui = p.win.__ui, lose = () => { ui("M.over='lose';end()"); };
    ui("start(4)"); for (let i = 0; i < 5; i++) { assert(i === 0 || p.$("oskip").hidden, "too early: " + i); lose(); if (i < 4) ui("start(4)"); } assert(!p.$("oskip").hidden, "offered after five"); clean(p.$("over").textContent, lang === "kk");
    p.$("oskip").click(); assert.equal(ui("level"), 5); assert.deepEqual(ui("[...save.skip]").join(), "4"); assert.equal(ui("save.stars[4]"), 0); assert(ui("opened(5)")); assert(!ui("opened(6)")); assert.equal(ui("next()"), 5);
    // the count of defeats outlives a restart; a passed level can still be won
    ui("start(5)"); for (let i = 0; i < 3; i++) { lose(); ui("start(5)"); } const kept = JSON.parse(p.win.localStorage.getItem(KEY)); p.win.close(); const q = await open(kept), u2 = q.win.__ui; assert.equal(u2("fails[5]"), 3); assert(u2("save.skip.includes(4)")); u2("start(4);M.over='win';end()"); assert(u2("save.stars[4]") > 0); assert.equal(u2("next()"), 5); assert.deepEqual(q.errs, []);
    // stars: the next сақа is on the card
    assert(!q.$("ostar").hidden); clean(q.$("ostar").textContent, lang === "kk"); q.win.close();
    const r = await open({ stars: Array(20).fill(3).concat([0]).slice(0, 19).concat([2]), best: [], lang, quiet: true }), u3 = r.win.__ui; assert.equal(u3("total()"), 59); assert(!u3("has(DYE.find(d=>d[0]==='sholpan'))")); u3("start(20);M.over='win';end()"); assert(u3("has(DYE.find(d=>d[0]==='sholpan'))"), "60 stars"); assert(/Шолпан|Sholpan/.test(r.$("ostar").textContent), r.$("ostar").textContent); r.$("ostar").querySelector("button").click(); assert.equal(u3("save.dye"), "sholpan"); clean(r.$("ostar").textContent, lang === "kk");
    r.$("home").click(); u3("menu('home')"); r.$("bset").click(); assert(r.$("pbuzz") && r.$("pstill")); clean(r.$("prefs").textContent, lang === "kk"); r.$("pbuzz").click(); assert(u3("save.nobuzz")); const n = r.win.buzzed.length; u3("buzz(20)"); assert.equal(r.win.buzzed.length, n, "switched off"); r.$("pbuzz").click(); assert(!u3("save.nobuzz")); r.$("pstill").click(); assert(u3("save.still")); assert.deepEqual(r.errs, []); r.win.close();
  }
  { // two copies
    const good = { stars: Array(40).fill(3), best: Array(40).fill(9), purse: { bag: 5, owned: ["buk"], list: [], coins: 77, top: 20 }, tales: [1, 5], dye: "red", quiet: true };
    let p = await open(good); p.win.__ui("keep()"); const b = p.win.localStorage.getItem(KEY + "-b"); assert(b && JSON.parse(b).stars[39] === 3 && JSON.parse(b).v === 2); p.win.close();
    for (const raw of ["", "{\"stars\":[3,3", "null", "[]"]) { p = await open(null, good, raw); assert.equal(p.win.__ui("total()"), 120, "broken: " + raw); assert.equal(p.win.__ui("save.purse.coins"), 77); assert.deepEqual(p.errs, []); p.win.close(); }
    p = await open(null, good); assert.equal(p.win.__ui("total()"), 120, "gone"); p.win.close();
    const less = Object.assign({}, good, { stars: Array(10).fill(1), purse: { bag: 0, owned: [], list: [], coins: 3, top: 20 } }); p = await open(less, good); assert.equal(p.win.__ui("total()"), 120, "stars from both"); assert.equal(p.win.__ui("save.purse.coins"), 3, "money only from the first: nothing spent comes back"); p.win.close(); }
  { // the letter is offered once, and only to those who have something to lose
    let p = await open({ stars: Array(20).fill(2), best: [], quiet: true, stat: { throws: 50 } }); await p.wait(1800); p.step(3); assert(!p.$("net").hidden, "offered"); clean(p.$("nb").textContent); const d = JSON.parse(p.win.localStorage.getItem(KEY)); assert.equal(d.tips.mail, 1); p.win.close(); p = await open(d); await p.wait(1800); assert(p.$("net").hidden, "once"); p.win.close(); p = await open({ stars: [2, 2], best: [], quiet: true, stat: { throws: 50 } }); await p.wait(1800); assert(p.$("net").hidden, "too early"); p.win.close(); }
  console.log("ten-test ok"); process.exit(0);
})().catch(e => { console.error("FAIL", e); process.exit(1); });
