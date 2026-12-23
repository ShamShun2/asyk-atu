// «Один бросок»: is there a throw that solves the level, is it a path a finger can hit and not a point, how many sensible tries until it is found.
// usage: node puzzle.js levels (1-based) ; as a module: look(L) -> { p: share of sensible tries that solve it, wide: degrees of the widest path, sol }
const { Asyk: A } = require("../src/engine.js"); const XS = [0, 8, -8, 16, -16, 24, -24];
function count(M, x, ang, pow) { return M.count1(M.T.simulate(x, false, ang, pow, 0, 0)).length; }
function look(L, need, fine = 1) {
  const M = new A.Match(L), y = M.T.lineY(false); need = need || L.need; let tries = 0, hit = 0, best = null; const st = Math.PI / 180;
  for (const x of XS) { const aims = M.T.bones.map(b => Math.atan2(b.x - x, y - b.y) - M.T.gx * .0025), lo = Math.min(...aims) - 5 * st, hi = Math.max(...aims) + 5 * st;
    for (const pow of [.7, .8, .9, 1]) { let run = 0; for (let a = lo; a <= hi + fine * st; a += fine * st) { const ok = a <= hi && count(M, x, a, pow) >= need; if (a <= hi) { tries++; if (ok) hit++; } if (ok) run++; else { if (run && (!best || run > best.run)) best = { run, x, ang: a - (run + 1) / 2 * fine * st, pow }; run = 0; } } } }
  if (!best) return { p: 0, wide: 0 }; let firm = 0; for (const dp of [-.06, 0, .06]) for (const da of [-1, 0, 1]) firm += count(M, best.x, best.ang + da * st, Math.min(1, best.pow + dp)) >= need;
  return { p: hit / tries, wide: best.run * fine, firm, sol: [best.x, +best.ang.toFixed(3), best.pow] };
}
module.exports = { look, count, XS, A }; if (require.main !== module) return;
for (const n of process.argv[2].split(",")) { const L = A.LEVELS[n - 1], r = look(L, 0, .5); console.log(n, L.name, "need", L.need, "| share of tries", (r.p * 100).toFixed(1) + "%", "| path", r.wide + "°", "| firm", r.firm + "/9", "| sol", JSON.stringify(r.sol)); }
