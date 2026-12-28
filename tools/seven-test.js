/* Жеті қазына: every treasure can be reached from the line, is seldom met by chance, changes no result, and the server gives it only for throws that really came to it.
   usage: node seven-test.js [site.html] */
"use strict";
const A = require("../src/engine.js").Asyk, S = require("../server/asyk.js"), mem = require("../server/memory.js"); let bad = 0;
const ok = (n, v, x = "") => { console.log(v ? "ok " : "BAD", n, x); if (!v) bad++; };
let h = 11; const rnd = () => (h = (h * 16807) % 2147483647) / 2147483647, S1 = [-24, -16, -8, 0, 8, 16, 24];
(async () => {
  const store = (mem.make || mem.store || mem)(), key = c => c.repeat(24), ask = b => S.handle(b, store, Date.UTC(2026, 11, 27, 10)); ok("seven of them", A.GEMS.length === 7 && new Set(A.GEMS.map(g => g[1])).size === 7);
  for (const [id, i, x, y] of A.GEMS) {
    const L = A.LEVELS[i]; ok(`${i + 1} ${L.name}`, L.gem[2] === id && !L.duel && !L.game && !L.boss && L.throws > 4); ok("  beside the circle", Math.hypot(x, y) > L.R + 7 && Math.abs(x) < 32);
    let first = null, near = null, n = 0; const wind = clk => { const M = new A.Match(i); M.T.clk = clk; return M; };
    for (const X of S1) for (let a = -60; a <= 60; a++) for (const pow of [.6, .8, 1]) { const M = wind(3), s = { x: X, ang: a * .02, pow, clk: 3, cur: 0, lob: 0 }; M.play(s); if (M.T.gem) { n++; first = first || s; } }
    ok("  a throw from the line gets there", n > 25, `${(n / (7 * 121 * 3) * 100).toFixed(1)}% of a wide fan`);
    let m = 0; for (let k = 0; k < 400; k++) { const X = S1[Math.floor(rnd() * 7)], M = wind(1 + rnd() * 9), y0 = M.T.lineY(false); M.play({ x: X, ang: Math.atan2(-X, y0) + (rnd() - .5) * .3, pow: .45 + rnd() * .55, clk: M.T.clk, cur: 0, lob: 0 }); if (M.T.gem) m++; }
    ok("  hardly ever by chance", m / 400 < .08, `${(m / 4).toFixed(1)}%`);
    /* the same throws with and without it end the same */
    const G = L.gem; let same = true; for (let k = 0; k < 60; k++) { const s = { x: S1[k % 7], ang: (rnd() - .5) * 1.6, pow: .4 + rnd() * .6, clk: k / 7, cur: 0, lob: k % 5 === 0 ? 1 : 0 }, a = wind(s.clk); a.play(s); delete L.gem; const b = wind(s.clk); b.play(s); L.gem = G; if (JSON.stringify(a.dump()) !== JSON.stringify(b.dump())) same = false; } ok("  no result changes", same);
    const day = "2026-12-27", me = key("a"), send = o => ask(Object.assign({ a: "game", key: me, day, level: i, shots: [first], gem: id }, o));
    const miss = { x: 0, ang: 0, pow: .3, clk: 3, cur: 0, lob: 0 }, other = A.GEMS.find(g => g[0] !== id)[0];
    ok("  the server refuses a miss", !(await send({ shots: [miss] })).json.ok); ok("  and another name", !(await send({ gem: other })).json.ok); ok("  and another level", !(await send({ level: 5 })).json.ok);
    const r = (await send({})).json; ok("  the server gives it", r.ok && r.purse.owned.includes("gem-" + id) && r.purse.coins === 0 && r.purse.list.every(q => !q.got)); const r2 = (await send({ day: "2026-12-20" })).json; ok("  once", r2.ok && r2.purse.owned.filter(o => o === "gem-" + id).length === 1);
  }
  const p = (await ask({ a: "purse", key: key("a"), s: 1 })).json.purse; ok("all seven in the purse", A.GEMS.every(g => p.owned.includes("gem-" + g[0]))); ok("nobody else has them", !(await ask({ a: "purse", key: key("b"), s: 1 })).json.purse.owned.length);
  if (!process.argv[2]) { console.log(bad ? bad + " BAD" : "ALL OK"); process.exit(bad ? 1 : 0); }
  /* the page: the light on the field, what is said, the queue without the network, the shelf, the prize */
  const boot = require("./harness.js"), way = {}; for (const [id, i] of A.GEMS) { for (const X of S1) for (let a = -60; a <= 60 && !way[id]; a++) for (const pow of [.6, .8, 1]) { const M = new A.Match(i), s = { x: X, ang: a * .02, pow }; M.T.clk = 3; M.play(Object.assign({ clk: 3, cur: 0, lob: 0 }, s)); if (M.T.gem && !M.over) { way[id] = s; break; } } }
  for (const lang of ["ru", "kk", "en"]) {
    const store = mem(); let down = false; const fetch = async (u, o) => { if (down) throw Error("offline"); const q = await S.handle(JSON.parse(o.body), store); return { status: q.status, json: async () => JSON.parse(JSON.stringify(q.json)) }; };
    const p = await boot(process.argv[2], 390, 700, "https://example.test/asyk-atu/", { hook: 1, fetch, setup: w => { w.localStorage.setItem("asyk-atu-1", JSON.stringify({ stars: Array(280).fill(1), lang, quiet: true, dye: "red" })); w.localStorage.setItem("asyk-net-1", JSON.stringify({ key: key(lang === "ru" ? "r" : "k"), name: "Проба" })); } }), ui = p.win.__ui, T = (t, ...a) => ui(`tr(${JSON.stringify(t)},${JSON.stringify(a)}[0],${JSON.stringify(a)}[1])`), net = () => JSON.parse(p.win.localStorage.getItem("asyk-net-1")).games || [], disk = () => JSON.parse(p.win.localStorage.getItem("asyk-atu-1"));
    const find = async (id, i) => { ui(`start(${i})`); await p.until(() => ui("state") === "aim", "aim"); ok("  light", ui("!!Gem.live()")); const s = way[id]; ui(`M.T.clk=3;sx=${s.x};saka.x=sx;shoot(${s.ang},${s.pow},0,0)`); await p.until(() => ui("save.gems").includes(id), "found " + id, 20000); }, shelf = () => { ui("menu('home')"); p.$("bdye").click(); p.$("ctasks").click(); return p.$("seven"); };
    ok(lang + " shelf is empty", shelf().querySelectorAll("button.no").length === 8 && shelf().textContent.includes(T("{0} из {1}", 0, 7))); p.$("seven").querySelector('[data-g="tazy"]').click(); ok("riddle", p.$("gemq").textContent.includes(T("Ищи там, где по траве скачут зайцы")), p.$("gemq").textContent); ok("the prize is locked", !ui('has(DYE.find(d => d[7]))')); ok("no light elsewhere", (ui("start(5)"), !ui("Gem.live()")));
    let k = 0; for (const [id, i] of A.GEMS) {
      if (k === 2) down = true; await find(id, i); k++; const b = p.$("gemb"); ok(`${k} said`, b.classList.contains("on") && b.textContent.includes(T(k === 7 ? "Все семь сокровищ найдены!" : "Найдено сокровище")) && !ui("Gem.live()"), b.textContent); await p.wait(420);
      if (k === 1) { ok("told at once, the game goes on", ui("save.purse.owned").includes("gem-" + id) && !net().length && ui("state") !== "done"); ui("M.over='lose';end()"); ok("line after a lost game", !p.$("ogem").hidden && p.$("ogem").textContent.includes("1"), p.$("ogem").textContent); ui(`start(${i})`); ok("not twice", !ui("Gem.live()")); ui("M.over='win';end()"); ok("no line later", p.$("ogem").hidden); }
      if (k === 4) { ok("waits for the network", net().filter(g => g.gem).length === 2 && disk().gems.length === 4 && ui("Gem.count()") === 4); down = false; await ui("Online.fresh()"); await p.until(() => ui("save.purse.owned.filter(o=>o.startsWith('gem-')).length") === 4 && !net().some(g => g.gem), "later"); }
    }
    ui("M.over='win';end()"); ok("the prize on the card", !p.$("ostar").hidden && p.$("ostar").textContent.includes(T("Қазына"))); p.$("ostar").querySelector("button").click(); ok("worn", ui("save.dye") === "qazyna");
    await p.until(() => ui("save.purse.owned.filter(o=>o.startsWith('gem-')).length") === 7, "all on the server"); const z = shelf(); ok("shelf is full", !z.querySelector(".no") && z.textContent.includes(T("Все семь сокровищ степи дома"))); p.$("cshop").click(); ok("in the shop too", p.$("dyes").textContent.includes(T("Жеті қазына")));
    ui("start(41)"); ui("M.over='win';end()"); ok("a level without one says nothing", p.$("ogem").hidden); ui("save.purse.owned=[];save.gems=[];start(60)"); ui("M.over='win';end()"); ok("a hint after a win", p.$("ogem").textContent === T("Здесь спрятано сокровище. Ищите блеск сбоку от круга"), p.$("ogem").textContent); ok("no errors", !p.errs.length, String(p.errs.slice(0, 2))); p.win.close();
  }
  console.log(bad ? bad + " BAD" : "ALL OK"); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.stack); process.exit(1); });
