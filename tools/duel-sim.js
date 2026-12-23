// hard duels between simulated hands. usage: node duel-sim.js N
const { Asyk: A } = require("../src/engine.js"); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, N = +process.argv[2] || 30;
const P = { novice: [3.2, 4], average: [1.6, 8], good: [.7, 26], batyr: [+process.argv[3] || 1.3, 27], mergen: [+process.argv[4] || .8, 40] };
function play(L, a, b) {
  const m = new A.Match(L); m.seed = Math.floor(rnd() * 2e9); m.air(); m.turn = rnd() < .5 ? 0 : 1; let n = 0, lead = 0, back = false, king = -1;
  while (!m.over && n++ < 200) { const w = m.turn, p = P[[a, b][w]], t = A.think(m.T, m.near, p[0], rnd, p[1]); if (["novice", "average", "good"].includes([a, b][w])) t.ang += A.gauss(rnd) * A.spread(t.pow) * .8; m.T.clk = rnd() * 9; const k = m.khans; m.play({ x: t.x, ang: t.ang, pow: t.pow, clk: m.T.clk }); if (m.khans > k) king = w; const d = m.score[0] - m.score[1]; if (lead && Math.sign(d) === -lead) back = true; if (d) lead = Math.sign(d); }
  return { w: m.over === "win" ? 0 : 1, n, back, king, sc: m.score };
}
const pairs = process.argv[5] ? [process.argv[5].split(",")] : [["average", "average"], ["good", "good"], ["average", "batyr"], ["good", "batyr"], ["average", "mergen"], ["good", "mergen"]], arenas = (process.argv[6] || "felt,ice,jailau,sand,night").split(",");
for (const hard of [false, true]) for (const [a, b] of pairs) { const o = []; for (const k of arenas) { let w = 0, n = 0, back = 0, kw = 0, kt = 0; for (let i = 0; i < N; i++) { const r = play(hard ? A.hard(k) : A.ARENAS[k], a, b); w += !r.w; n += r.n; back += r.back; if (r.king >= 0) { kt++; kw += r.king === r.w; } } o.push(`${k} win ${Math.round(w / N * 100)}% thr ${(n / N).toFixed(0)} swing ${Math.round(back / N * 100)}%${hard ? ` khan ${kt}/${N} his ${Math.round(kw / Math.max(1, kt) * 100)}%` : ""}`); } console.log(hard ? "HARD " : "plain", a, "vs", b, "|", o.join(" | ")); }
