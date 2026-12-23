// How often does the one who throws first win a duel? Two equal hands. Every duel is played with the last answering turn; up to it both rules are the same,
// so one game tells the winner by the old rule (whoever has eight first) and by the new one. usage: node tools/fair-sim.js seconds [hand in degrees, 1.6] [seed]
const { Asyk: A } = require("../src/engine.js"); const T = +process.argv[2] || 50, sd = +process.argv[3] || 1.6; let s = 11 + (+process.argv[4] || 0) * 7717; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, keys = Object.keys(A.ARENAS), R = {};
const t0 = Date.now(); for (let i = 0; Date.now() - t0 < T * 1000; i++) {
  const k = keys[i % 5], hard = i / 5 & 1, mix = i / 10 & 1, m = new A.Match(mix ? A.mixed(k, hard) : hard ? A.hard(k) : A.ARENAS[k]); m.seed = Math.floor(rnd() * 2e9); m.fair = true; const first = m.turn = i / 20 & 1; m.air(); let n = 0;
  while (!m.over) { if (n++ > 300) throw new Error("endless"); const t = A.think(m.T, m.near, sd * (m.fog ? 1.35 : 1), rnd, 9); t.ang += A.gauss(rnd) * A.spread(t.pow) * .8 * m.sharp * (t.lob ? 1.5 : 1); m.play({ x: t.x, ang: t.ang, pow: t.pow, cur: t.cur, lob: t.lob, clk: rnd() * 9 }); }
  for (const g of [(hard ? "hard " : "plain ") + (mix ? "events" : "calm"), k, "all"]) { const q = R[g] || (R[g] = [0, 0, 0, 0]), w = (m.over === "win" ? 0 : 1) === first; q[0]++; q[1] += w || m.last > 0; q[2] += w; q[3] += n; }
}
if (process.argv[5]) console.log(JSON.stringify(R)); else for (const k in R) { const q = R[k], p = x => (x / q[0] * 100).toFixed(1) + "%"; console.log(k.padEnd(13), "duels", q[0], "the first one wins: before", p(q[1]), "now", p(q[2]), "throws", (q[3] / q[0]).toFixed(1)); }
