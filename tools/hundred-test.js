// Levels 49-100 on the real page: a careful player wins each of them, the server repeats every throw and agrees. usage: node hundred-test.js index.html [levels] [ru|kk]
const S = require("../server/asyk.js"), A = require("../src/engine.js").Asyk, assert = require("assert"), store = require("../server/memory.js")(), boot = require("./harness.js"); const [, , page, only, lang] = process.argv;
(async () => {
  const p = await boot(page, 390, 700, "https://example.test/asyk-atu/", { hook: 1, fetch: async () => ({ json: async () => ({ ok: false }) }), setup: w => { w.localStorage.setItem("asyk-atu-1", JSON.stringify({ stars: Array(100).fill(1), lang: lang || "ru" })); const st = w.setTimeout; w.setTimeout = (f, ms) => st(f, ms > 1000 && ms < 11000 ? ms / 60 : ms); } }), ui = p.win.__ui, M = () => ui("M"), st = () => ui("state"), day = S.day(Date.now()); await p.until(() => ui("picsC && picsG"), "the sheets");
  const run = (f, label, most = 9000) => { let i = 0; while (!f()) { p.step(1); if (++i > most) throw Error("stuck: " + label + " state " + st()); } };
  const list = only && only !== "all" ? only.split(",").map(Number) : Array.from({ length: 52 }, (_, i) => i + 49); let shots = 0;
  for (const n of list) {
    let won = 0; const L0 = A.LEVELS[n - 1];
    for (let tryNo = 1; tryNo <= 12 && !won; tryNo++) {
      ui(`start(${n - 1})`); p.step(3); assert.equal(p.$("goalc").hidden, !(L0.goal || L0.boss), "card " + n); let m = M(), before = null;
      while (!m.over) {
        run(() => st() === "aim" || m.over || M() !== m, "turn of level " + n); if (m.over || M() !== m) break; const T = m.T, live = ui("alive()"), y = T.lineY(m.near), S0 = m.L.sol; let b = null;
        for (let i = 0; i < 70; i++) {
          let Q = T, at = T.clk; if (live) { at = T.clk + .1 + Math.random() * 2; T.at = at; Q = T.copy(); T.at = 0; } const t = T.gates.length && i % 3 === 0 && !m.near ? (([a, c]) => ({ x: a, y: c }))(T.gates[i % T.gates.length].slice(i % 2 ? 0 : 0)) : Q.bones[Math.floor(Math.random() * Q.bones.length)], x = m.near ? 0 : (Math.floor(Math.random() * 7) - 3) * 8, pow = .6 + Math.random() * .4, lob = i % 7 === 6 && T.high ? 1 : 0, ang = m.L.goal === "bank" ? (Math.random() - .5) * 1.7 : Math.atan2(t.x + (Math.random() - .5) * 7 - x, y - t.y) - T.gx * .0025; let v = 0; for (const d of [-.02, 0, .02]) v += m.judge(Q.simulate(x, m.near, ang + d, pow, 0, lob)); if (!b || v > b.v) b = { x, ang, pow, lob, v, at };
        }
        if (S0 && !m.near) b = { x: S0[0], ang: S0[1], pow: S0[2], lob: 0, at: T.clk }; if (live) { T.clk = b.at; T.drift(0); } ui(`sx=${b.x};shoot(${b.ang},${b.pow},0,${b.lob})`); shots++; run(() => st() !== "fly" && st() !== "back", "flight of level " + n);
      }
      if (m.over === "win") { run(() => !p.$("over").hidden, "end card " + n); won = tryNo; const g = { key: "h".repeat(32), a: "game", day, level: n - 1, shots: m.log.map(s => ({ x: s.x, ang: s.ang, pow: s.pow, clk: s.clk, cur: s.cur, lob: s.lob })), tries: m.tries || 1 }; if (m.L.goal === "hat") g.seed = m.seed; const r = await S.handle(g, store); assert(r.json.ok, "server " + n + ": " + r.json.error); const q = new A.Match(n - 1); if (g.seed) { q.seed = g.seed; q.air(); } for (const s of g.shots) q.play(s); assert.equal(q.over, "win", "repeated " + n); console.log(n, L0.name, "won on try", won, "throws", m.log.length, "score", m.score.join(":"), "stars", m.stars(), "|", p.$("op").textContent); }
      else if (L0.goal !== "one") run(() => !p.$("over").hidden, "lost card " + n);
    }
    if (!won) console.log("NOT WON", n, L0.name); await p.wait(1);
  }
  assert(!p.errs.length, p.errs[0]); console.log("ALL OK", shots, "throws"); process.exit(0);
})().catch(e => { console.log("FAIL", e.stack); process.exit(1); });
