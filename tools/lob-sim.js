// Does навес spoil the duels? Two equal hands, only one of them may lob. usage: node lob-sim.js seconds [plain|hard] [seed]
const { Asyk: A } = require("../src/engine.js"); const T = +process.argv[2] || 50, hard = process.argv[3] === "hard"; let s = 11 + (+process.argv[4] || 0) * 7717; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, keys = Object.keys(A.ARENAS), by = {};
let n = 0, w = 0, lobs = 0, all = 0; const t0 = Date.now();
for (; Date.now() - t0 < T * 1000; n++) { const k = keys[n % 5], m = new A.Match(A.mixed(k, hard)); m.seed = Math.floor(rnd() * 2e9); m.turn = n >> 1 & 1; m.air(); Object.defineProperty(m.T, "high", { get: () => m.turn === 0 }); let g = 0;
  while (!m.over && g++ < 200) { const me = !m.turn, t = A.think(m.T, m.near, 1.6 * (m.fog ? 1.35 : 1), rnd, 14); t.ang += A.gauss(rnd) * A.spread(t.pow) * .8 * m.sharp * (t.lob ? 1.5 : 1); if (me) { all++; if (t.lob) lobs++; } m.T.clk = rnd() * 9; m.play({ x: t.x, ang: t.ang, pow: t.pow, cur: t.cur, lob: t.lob, clk: m.T.clk }); }
  const q = by[k] || (by[k] = [0, 0]); q[0]++; if (m.over === "win") { w++; q[1]++; } }
console.log(hard ? "hard" : "plain", "duels", n, "the one with навес wins", (w / n * 100).toFixed(1) + "%", "lobs among his throws", (lobs / all * 100).toFixed(0) + "%", Object.entries(by).map(([k, q]) => k + " " + Math.round(q[1] / q[0] * 100)).join(", "));
