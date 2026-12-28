// the wall of bricks played by hands of a different steadiness, the old way (a tap moves the felt by a step) and the new one (the felt follows a finger). usage: node felt-sim.js [games] [levels]
// see: seconds before the сақа lands when the eye catches where; err: how far off the eye is a second ahead, it shrinks as the сақа comes; lag: from the eye to the finger; run: how fast the finger is led; aim: how often one tries to send the сақа at a brick
const { Asyk: A } = require("../src/engine.js"); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, W = A.games.WALL || { w: 8.4, y: 78 };
const WHO = { novice: { see: .55, err: 13, lag: .3, gap: .2, run: 60, aim: 0, slip: .05, off: 3.5 }, average: { see: .7, err: 9, lag: .22, gap: .17, run: 90, aim: .3, slip: .02, off: 2.5 }, good: { see: .95, err: 5, lag: .17, gap: .14, run: 130, aim: .75, slip: .01, off: 1.6 } };
function hand(T, h, lead) {
  let seen = null, pads = -1, finger = null, free = 0, want = null, off = 0; const line = []; const G = T.G;
  return () => {
    const s = T.saka, g = T.g, t = T.n / 240; if (s.sunk) return; if (finger === null) finger = g.px; if (T.n % 24 === 0) { const l = G.land(s); seen = l && l[1] < h.see + h.lag ? [l[0] + A.gauss(rnd) * h.err * Math.min(1, l[1] + .1), t + h.lag] : null; if (seen && pads !== s.pads) { pads = s.pads; off = A.gauss(rnd) * h.off; if (lead && rnd() < h.aim) { const l = T.b.filter(b => !b.off && b.hp < 9 && (!T.L.gold || b.gold)), b = l[Math.floor(rnd() * l.length)]; if (b) { const dx = b.x - seen[0], d = Math.hypot(dx, b.y - 78); off -= Math.max(-6.5, Math.min(6.5, dx / d / .82 * (g.w || W.w))); } } } if (seen) line.push([seen[0] + (lead ? off : 0), seen[1]]); }
    while (line.length && line[0][1] <= t) want = line.shift(); if (!want) return;
    if (lead) { const d = want[0] - finger; finger += Math.max(-h.run / 240, Math.min(h.run / 240, d * .06)); T.wish = finger; }
    else if (t > free) { const d = want[0] - g.to; if (Math.abs(d) > 11 * .56) { free = t + h.gap; T.press(Math.sign(d) * (rnd() < h.slip ? -1 : 1)); } }
  };
}
function game(i, who, lead) {
  const M = new A.Match(i); M.seed = Math.floor(rnd() * 1e9); M.air(); let n = 0, len = 0;
  while (!M.over && n++ < 60) { const T = M.T, foe = M.turn === 1, h = WHO[who]; T.drift(rnd() * 3); let a = null; for (let k = 0; k < (foe ? M.L.tries : 1); k++) { const q = foe ? A.idea(T, rnd) : { x: Math.floor(rnd() * 5 - 2) * 4, ang: (rnd() - .5) * 1.4, pow: .4 + rnd() * .6, cur: 0, v: 0 }; if (!a || q.v > a.v) a = q; } if (foe) a = A.waver(T, a, M.L.sd, rnd); T.launch(a.x, false, a.ang, a.pow, 0); if (lead) T.leads(); const auto = { sd: .03, miss: M.L.slip || 0, rnd }, f = foe ? null : hand(T, h, lead); do { if (foe) { const k = T.G.auto(T, auto); if (k && lead) T.wish = T.g.to + k * T.G.pace; else if (k) T.press(k); } else f(); } while (T.tick()); if (!foe) len = Math.max(len, T.last.way ? T.last.way.length : T.last.tap.length); M.finish(); }
  return { w: M.over === "win", st: M.over === "win" ? M.stars() : 0, n, sc: M.score.slice(), len };
}
module.exports = { game, WHO }; if (require.main !== module) return;
const N = +process.argv[2] || 200, only = (process.argv[3] || "489,490,491,492").split(",").map(Number);
for (const i of only) for (const lead of [false, true]) console.log(i, lead ? "led  " : "taps ", Object.keys(WHO).map(w => { let k = 0, st = 0, n = 0, sc = 0, len = 0; for (let j = 0; j < N; j++) { const g = game(i - 1, w, lead); k += g.w; st += g.st; n += g.n; sc += g.sc[0]; len = Math.max(len, g.len); } return `${w} ${String(Math.round(k / N * 100)).padStart(3)}% ★${(st / Math.max(1, k)).toFixed(1)} score ${(sc / N).toFixed(1)} a throw ${(sc / n).toFixed(1)} len ${len}`; }).join(" | "));
