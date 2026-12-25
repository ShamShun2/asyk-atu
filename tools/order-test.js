// The land of games from the first level to the last on the real page: which scenes come before and after each level, each one once, and «Дальше» leads on. usage: node order-test.js index.html [ru|kk]
const assert = require("assert"), A = require("../src/engine.js").Asyk, boot = require("./harness.js"), [, , page, lang = "ru"] = process.argv;
(async () => {
  const p = await boot(page, 384, 760, "https://example.test/asyk-atu/", { hook: 1, tales: 1, fetch: async () => ({ json: async () => ({ ok: false }) }), setup: w => w.localStorage.setItem("asyk-atu-1", JSON.stringify({ stars: A.LEVELS.map((_, i) => i < 412 ? 3 : 0), best: [], tales: Array.from({ length: 412 }, (_, i) => i + 1).concat([902, 903, 904, 905]), lang })) }), ui = p.win.__ui, seen = [];
  ui("window.__plays = []; { const was = Neon.play; Neon.play = (l, t) => { window.__plays.push(l); return was(l, t); }; }"); const plays = () => ui("window.__plays.splice(0)"), shut = () => { let n = 0; while (!p.$("scene").hidden && n++ < 5) { if (p.$("sct").textContent.length < 4) p.$("scg").click(); p.step(60); assert(p.$("sct").textContent.length > 3, "words"); p.$("scx").click(); p.step(2); } };
  ui('menu("solo")'); p.step(2); ui("start(412)");
  for (let l = 413; l <= 512; l++) {
    const S = ui("Object.keys(Scenes.S).map(Number)"), AFTER = { 436: 906, 460: 907, 484: 908, 512: 909 }; p.step(3); await p.wait(1); assert.deepEqual([...plays()], S.includes(l) ? [l] : [], "before " + l); if (S.includes(l)) seen.push(l); shut(); p.step(2); assert.equal(ui("level"), l - 1, "level " + l); assert.equal(ui("mode"), "game");
    if (!p.$("how").hidden) { const b = p.$("how").querySelector("button"); assert(p.$("hwl").children.length >= 2, "rows " + l); b.click(); p.step(2); } else throw Error("no card of the rules at " + l);
    ui('M.over = "win"; M.score[0] = Math.max(M.score[0], M.need || 9); end()'); let g = 0; while (p.$("over").hidden && g++ < 900) p.step(1); assert(!p.$("over").hidden, "the end card of " + l); assert(ui(`save.stars[${l - 1}]`) > 0, "stars of " + l); p.$("onext").click(); p.step(2); await p.wait(1);
    if (AFTER[l]) { assert.deepEqual([...ui("window.__plays")].slice(0, 1), [AFTER[l]], "after " + l); seen.push(AFTER[l]); ui("window.__plays.shift()"); shut(); p.step(2); }
  }
  assert(!p.errs.length, p.errs[0]); ui("start(412)"); p.step(2); assert.deepEqual([...plays()], [], "a scene comes once"); console.log("ALL OK", lang, seen.join(" ")); process.exit(0);
})().catch(e => { console.log("FAIL", e.message.slice(0, 600), (e.stack.split("\n").find(l => /order-test/.test(l)) || "")); process.exit(1); });
