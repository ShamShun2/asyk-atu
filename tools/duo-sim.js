// the five games for two: does the one who throws first win more often, how long is a game. usage: node duo-sim.js [games] [names] [steadiness] ; two equal players, one after another begins
const { Asyk: A } = require("../src/engine.js"); let s = +process.env.SEED || 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, WHO = { novice: { t: 2, sd: 3 }, average: { t: 5, sd: 1.6 }, good: { t: 14, sd: .7 }, best: { t: 40, sd: .3 } };
function game(k, w0, w1, first, more) {
  const M = A.duo(k, first); if (more) Object.assign(M.L, more); let n = 0; while (!M.over && n++ < 200) {
    const T = M.T, W = WHO[M.turn ? w1 : w0]; let a = null; for (let i = 0; i < W.t; i++) { const q = A.idea(T, rnd); if (!a || q.v > a.v) a = q; }
    a = A.waver(T, a, W.sd * (M.L.free ? .45 : 1), rnd); a.ang += A.gauss(rnd) * A.spread(a.pow) * .8 * M.sharp; const d = M.dump(), S = A.duo(k, first); if (more) Object.assign(S.L, more); S.load(JSON.parse(JSON.stringify(d))); const q = { x: a.x, ang: a.ang, pow: a.pow, clk: n, cur: a.cur || 0, tap: a.tap || [] }; M.play(q); if (n % 5 === 0) { S.play(q); if (JSON.stringify(S.dump()) !== JSON.stringify(M.dump())) throw Error("another result " + k); }
  }
  return { over: M.over, n, score: M.score };
}
module.exports = { game }; if (require.main !== module) return;
const N = +process.argv[2] || 200, names = process.argv[3] ? process.argv[3].split(",") : Object.keys(A.DUO), who = process.argv[4] ? process.argv[4].split(",") : ["novice", "average", "good", "best"], more = process.argv[5] ? JSON.parse(process.argv[5]) : null;
for (const k of names) for (const w of who) { let f = 0, d = 0, n = 0, z = 0, mx = 0; const t = Date.now(); for (let i = 0; i < N; i++) { const first = i & 1, g = game(k, w, w, first, more); n += g.n; mx = Math.max(mx, g.n); if (g.over === "draw") d++; else if ((g.over === "win" ? 0 : 1) === first) f++; if (g.over === "win") z++; } console.log(k.padEnd(6), w.padEnd(8), `first wins ${Math.round(f / (N - d || 1) * 100)}% of ${N - d}, bottom ${Math.round(z / (N - d || 1) * 100)}%, draws ${d}, throws ${(n / N).toFixed(1)} (most ${mx})`, Math.round((Date.now() - t) / N) + "ms"); }
