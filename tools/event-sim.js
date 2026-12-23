// Are duels with events fair? Two equal hands play; prints how often the one who throws first wins, without and with events.
// usage: node tools/event-sim.js seconds plain|hard [seed] ; also: which side the сақа comes to rest on, how much each event gives
const { Asyk: A } = require("../src/engine.js"); const T = +process.argv[2] || 50, hard = process.argv[3] === "hard"; let s = 11 + (+process.argv[4] || 0) * 7717; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const keys = Object.keys(A.ARENAS), ev = {}, pose = {}, R = { off: [0, 0, 0], on: [0, 0, 0] }, lead = {}; let caught = 0, marks = 0;
function play(L, on) {
  const m = new A.Match(L); m.seed = Math.floor(rnd() * 2e9); const first = m.turn = rnd() < .5 ? 0 : 1; m.air(); let n = 0;
  while (!m.over && n++ < 200) {
    const e = m.ev || "calm", w = m.turn, mark = m.T.mark, t = A.think(m.T, m.near, 1.6 * (m.fog ? 1.35 : 1), rnd, 9); t.ang += A.gauss(rnd) * A.spread(t.pow) * .8 * m.sharp; m.T.clk = rnd() * 9; const b = m.score[w], r = m.play({ x: t.x, ang: t.ang, pow: t.pow, cur: t.cur, lob: t.lob, clk: m.T.clk });
    if (on) { const q = ev[e] || (ev[e] = [0, 0, 0]); q[0]++; q[1] += m.score[w] - b; q[2] += r.n > 0; pose[m.side[w]] = (pose[m.side[w]] || 0) + 1; if (mark >= 0) { marks++; caught += r.prey; } }
  }
  return [(m.over === "win" ? 0 : 1) === first, n];
}
const t0 = Date.now(); for (let i = 0; Date.now() - t0 < T * 1000; i++) for (const on of [false, true]) { const k = keys[i % 5], [w, n] = play(on ? A.mixed(k, hard) : hard ? A.hard(k) : A.ARENAS[k], on), q = R[on ? "on" : "off"]; q[0]++; q[1] += w; q[2] += n; }
const pc = (a, b) => (a / b * 100).toFixed(1) + "%"; for (const k in R) console.log(hard ? "hard " : "plain", k === "on" ? "with events   " : "without events", "duels", R[k][0], "first thrower wins", pc(R[k][1], R[k][0]), "throws", (R[k][2] / R[k][0]).toFixed(1));
console.log(Object.entries(ev).map(([k, q]) => `${k}: throws ${q[0]} points a throw ${(q[1] / q[0]).toFixed(2)} hit ${pc(q[2], q[0])}`).join("\n")); const all = Object.values(pose).reduce((a, b) => a + b); console.log("sides", Object.entries(pose).map(([k, n]) => k + " " + pc(n, all)).join(", "), "| the eagle's asyk knocked out", pc(caught, marks)); console.log(JSON.stringify(R));
