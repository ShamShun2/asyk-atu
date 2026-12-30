// the land of games: how often a level is won by hands of a different steadiness. usage: node play-sim.js [games] [levels 1-based] ; try: how many ideas a person weighs, sd: how the hand shakes, late: seconds a tap is off
const { Asyk: A } = require("../src/engine.js"); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, WHO = { novice: { t: 2, sd: 3, late: .06 }, average: { t: 5, sd: 1.6, late: .04 }, good: { t: 14, sd: .7, late: .02 } };
function game(i, who) {
  const M = new A.Match(i); M.seed = Math.floor(rnd() * 1e9); M.air(); let n = 0; while (!M.over && n++ < 200) {
    M.T.drift(rnd() * 3); const T = M.T, foe = M.turn === 1, W = foe ? null : WHO[who]; let a = null; for (let k = 0; k < (foe ? M.L.tries : W.t); k++) { const q = A.idea(T, rnd); if (!a || q.v > a.v) a = q; }
    a = A.waver(T, a, foe ? M.L.sd : W.sd * (M.L.free ? .45 : 1), rnd); a.ang += A.gauss(rnd) * A.spread(a.pow) * .8 * M.sharp; if (T.L.sway) T.clk += A.gauss(rnd) * (foe ? .1 : W.late * 3); T.launch(a.x, false, a.ang, a.pow, a.cur, 0, a.draw); const auto = { sd: foe ? .03 : W.late, miss: foe ? M.L.slip || 0 : W.late * 5, rnd }; if (!T.G.auto) T.queue = (a.tap || []).slice(); while (true) { if (T.G.auto) { const k = T.G.auto(T, auto); if (k) T.press(k); } if (!T.tick()) break; } M.finish();
  }
  return { w: M.over === "win", s: M.stars(), n, sc: M.score.slice() };
}
module.exports = { game }; if (require.main !== module) return;
const N = +process.argv[2] || 60, only = process.argv[3] ? process.argv[3].split(",").map(Number) : null;
A.LEVELS.forEach((L, i) => { if (!L.game || only && !only.includes(i + 1)) return; const t = Date.now(), o = Object.keys(WHO).map(w => { let k = 0, st = 0, n = 0, sc = 0; for (let j = 0; j < N; j++) { const g = game(i, w); k += g.w; st += g.s; n += g.n; sc += g.sc[0]; } return `${w} ${String(Math.round(k / N * 100)).padStart(3)}% ★${(st / Math.max(1, k)).toFixed(1)} throws ${(n / N).toFixed(1)} score ${(sc / N).toFixed(0)}`; }); console.log(i + 1, L.name.padEnd(18), o.join(" | "), Math.round((Date.now() - t) / N / 3) + "ms"); });
