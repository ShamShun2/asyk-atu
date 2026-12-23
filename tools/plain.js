// A plain player: no foresight, no bank shots. Looks for a straight open way to an asyk, aims at it (or at its edge), hand shakes by sd degrees.
// node tools/plain.js [games] [levels] ; "open" is the share of throws for which some straight way was open at all
const { Asyk } = require("../src/engine.js"); const { Match, think, spread, gauss, LEVELS, daily } = Asyk;
let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const N = +process.argv[2] || 200, only = process.argv[3];
const R = 5.6;                                                 // half the width the eye gives to the сақа
const seg = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, q = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - ax - q * dx, py - ay - q * dy); };
function open(T, x, y, tx, ty, pow, near) {                      // free room along the way, less than 0 = shut
  let room = 9; const D = Math.hypot(tx - x, ty - y), h = T.hop(near, pow) / D, sx = x + (tx - x) * h, sy = y + (ty - y) * h; if (h >= 1) return -1;
  for (const r of T.rocks) room = Math.min(room, seg(r.x, r.y, sx, sy, tx, ty) - r.r - R);
  for (const w of T.walls) for (let q = 0; q <= 1; q += .1) room = Math.min(room, seg(w.x + w.dx * q, w.y + w.dy * q, sx, sy, tx, ty) - 2.2 - R);
  return room;
}
function aim(T, near, m, tries) {                                // imagines only straight throws through a visible gap, keeps the best of a few
  const y = T.lineY(near), kings = m.L.khan && !m.khan; let best = null, seen = 0;
  for (let i = 0; i < tries * 12 && seen < tries; i++) {
    const b = T.bones[Math.floor(rnd() * T.bones.length)], x = (Math.floor(rnd() * 7) - 3) * 8, pow = .5 + rnd() * .48, tx = b.x + (rnd() - .5) * 8;
    const room = open(T, x, y, tx, b.y, pow, near); if (room < 0) continue; seen++;
    const ang = Math.atan2(tx - x - T.gx * .0045 * (y - b.y), y - b.y), got = T.simulate(x, near, ang, pow), v = got.length + (kings ? got.filter(g => g.khan).length * 2 : 0) + Math.min(room, 2) * .1 + rnd() * .3;
    if (!best || v > best.v) best = { x, ang, pow, v };
  }
  if (m.L.curl && !process.env.NOCURL) for (let i = 0; i < tries * .7; i++) {                                // a twisted throw is judged by the drawn arc, so less exactly
    const b = T.bones[Math.floor(rnd() * T.bones.length)], x = (Math.floor(rnd() * 7) - 3) * 8, pow = .5 + rnd() * .48, cur = (rnd() < .5 ? -1 : 1) * (.4 + rnd() * .6), d = y - b.y;
    const ang = Math.atan2(b.x + (rnd() - .5) * 8 - x - T.bend(d, pow, cur), d), got = T.simulate(x, near, ang, pow, cur), v = got.length + (kings ? got.filter(g => g.khan).length * 2 : 0) + rnd() * .3 + (got.some(g => g.id === T.mark) ? .5 : 0);
    if (!best || v > best.v) best = { x, ang, pow, cur, v };
  }
  return best;
}
function game(L, sd, tries) {
  const m = new Match(L); let g = 0, o = 0, t = 0, hit = 0;
  while (!m.over && g++ < 200) { let a;
    if (m.turn === 1) a = think(m.T, m.near, m.L.sd, rnd, 26);
    else { t++; a = aim(m.T, m.near, m, tries); if (a) o++; else a = { x: (Math.floor(rnd() * 7) - 3) * 8, ang: (rnd() - .5) * .5, pow: .8 }; a.ang += (gauss(rnd) * sd * (m.near ? .7 : 1) * (m.fog ? 1.35 : 1) * (a.cur ? 1.25 : 1)) * Math.PI / 180 + gauss(rnd) * spread(a.pow) * m.sharp; a.pow = Math.min(1, Math.max(.2, a.pow + gauss(rnd) * .05)); }
    if (m.T.movers.length) m.T.drift(rnd() * 5);
    const me = m.turn === 0; m.T.launch(a.x, m.near, a.ang, a.pow, a.cur); while (m.T.tick()); if (m.finish().n && me) hit++; }
  return { win: m.over === "win", o, t, hit, sc: m.score[0] };
}
module.exports = { game, aim }; if (require.main !== module) return;
const show = (name, L) => { const r = [["novice", 3.2, 4], ["average", 1.6, 8], ["good", .7, 20]].map(([n, sd, k0]) => { let w = 0, o = 0, t = 0, h = 0, sc = 0; for (let k = 0; k < N; k++) { const g = game(L, sd, k0); w += g.win; o += g.o; t += g.t; h += g.hit; sc += g.sc; } return L.attack ? `${n} out ${(sc / N).toFixed(1)} hit ${Math.round(h / t * 100)}%` : `${n} ${String(Math.round(w / N * 100)).padStart(3)}% hit ${Math.round(h / t * 100)}% open ${Math.round(o / t * 100)}%`; }); console.log(name.padEnd(20), r.join(" | ")); };
if (only === "day") for (let d = 0; d < 21; d++) { const day = new Date(Date.UTC(2026, 11, 22 + d)).toISOString().slice(0, 10); const L = daily(day); show(day + " " + L.place, L); }
else LEVELS.forEach((L, i) => { if (only === "solo" && L.duel) return; if (!only || only === "solo" || only.split(",").includes(String(i + 1))) show(String(i + 1).padStart(2) + " " + L.name, L); });
