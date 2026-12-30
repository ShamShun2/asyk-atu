// The land of games on the real page: a careful player wins every level with throws and taps, the server repeats it and agrees. usage: node games-test.js index.html [levels] [ru|kk]
const S = require("../server/asyk.js"), A = require("../src/engine.js").Asyk, assert = require("assert"), store = require("../server/memory.js")(), boot = require("./harness.js"); const [, , page, only, lang] = process.argv;
(async () => {
  const p = await boot(page, 384, 760, "https://example.test/asyk-atu/", { hook: 1, fetch: async () => ({ json: async () => ({ ok: false }) }), setup: w => { w.localStorage.setItem("asyk-atu-1", JSON.stringify({ stars: Array(412).fill(1), quiet: true, lang: lang || "ru" })); const st = w.setTimeout; w.setTimeout = (f, ms) => st(f, ms > 1000 && ms < 11000 ? ms / 60 : ms); } }), ui = p.win.__ui, M = () => ui("M"), st = () => ui("state"), day = S.day(Date.now());
  const run = (f, label, most = 12000) => { let i = 0; while (!f()) { p.step(1); if (++i > most) throw Error("stuck: " + label + " state " + st() + " " + p.errs.slice(0, 2).join(" ; ")); } };
  const list = only && only !== "all" ? only.split(",").map(Number) : A.LEVELS.map((L, i) => L.game ? i + 1 : 0).filter(Boolean); let shots = 0, bad = 0;
  for (const n of list) {
    let won = 0; const L0 = A.LEVELS[n - 1], seen = new Set();
    for (let tryNo = 1; tryNo <= 14 && !won; tryNo++) {
      ui(`start(${n - 1})`); p.step(3); await p.wait(1); p.step(2);
      if (tryNo > 1) assert(!p.$("goalc").hidden, "the small card of " + n); else { assert(!p.$("how").hidden, "the card of " + n); assert(p.$("hwl").textContent.length > 20, "rows of " + n); if (/\{\d\}|undefined|NaN/.test(p.$("how").textContent)) throw Error("text " + p.$("how").textContent); p.$("hwg").click(); p.step(2); assert(p.$("how").hidden, "the card leaves"); } const m = M();
      while (!m.over) {
        run(() => st() === "aim" || m.over || M() !== m, "turn of level " + n); if (m.over || M() !== m) break; const T = m.T; seen.add(p.$("mood").textContent + "|" + p.$("goal").textContent);
        let b = null; for (let i = 0; i < (process.env.T || 40); i++) { const q = A.idea(T, Math.random); if (!b || q.v > b.v) b = q; }
        ui(`sx=${b.x};shoot(${b.ang},${b.pow},${b.cur || 0},0${b.draw ? "," + JSON.stringify(b.draw) : ""})`); if (b.tap && !T.G.auto) T.queue = b.tap.map(q => q.slice()); if (b.clk !== undefined) T.last.clk = T.last.clk; shots++; const auto = { sd: .015, miss: 0, rnd: Math.random, led: T.last.way !== undefined && (T.G.span || T.G.two) ? 1 : 0 }; let g = 0;
        while (st() === "fly") { const n0 = T.n; if (auto.led) T.n = g % 3 ? 1 : 0; const k = T.G.auto && T.G.auto(T, auto); T.n = n0; if (k && T.last.way !== undefined) T.wish = T.g.to / (T.G.span || 1) + k * T.G.pace; else if (k) p.fire ? p.fire(k) : T.press(k); p.step(1); if (++g > 6000) throw Error("flight of " + n); }
      }
      if (m.over === "win") { run(() => !p.$("over").hidden, "end card " + n); won = tryNo; assert(!/\{\d\}|undefined|NaN/.test(p.$("over").textContent), p.$("over").textContent); const g = { key: "h".repeat(32), a: "game", day, level: n - 1, seed: m.seed, shots: m.log.map(s => ({ x: s.x, ang: s.ang, pow: s.pow, clk: s.clk, cur: s.cur, lob: s.lob, tap: s.tap, way: s.way, draw: s.draw })), tries: 1 }; const r = await S.handle(JSON.parse(JSON.stringify(g)), store); if (!r.json.ok) { bad++; console.log("SERVER", n, r.json.error); } const q = new A.Match(n - 1); q.seed = g.seed; q.air(); for (const s of g.shots) q.play(s); if (q.over !== "win" || JSON.stringify(q.dump()) !== JSON.stringify(m.dump())) { bad++; console.log("DIFFERS", n); } console.log(n, L0.name, "try", won, "throws", m.log.length, "score", m.score.join(":"), "stars", m.stars(), "|", p.$("ot").textContent, "|", p.$("op").textContent, "|", JSON.stringify(g).length, "bytes"); if (process.env.HUD) console.log("   ", [...seen].slice(0, 5).join("  //  ")); }
      else { run(() => !p.$("over").hidden, "lost card " + n); if (tryNo === 1) console.log("   lost", n, p.$("ot").textContent, "|", p.$("op").textContent); }
    }
    if (!won) { console.log("NOT WON", n, L0.name); bad++; } await p.wait(1);
  }
  assert(!p.errs.length, p.errs[0]); assert(!bad, bad + " bad"); console.log("ALL OK", shots, "throws"); process.exit(0);
})().catch(e => { console.log("FAIL", e.stack); process.exit(1); });
