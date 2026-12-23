// A beginner on a phone, and nothing more than that: looks where a straight line to an asyk is open, aims at its middle, the hand shakes.
// It never tries a throw out in its head, unlike plain.js: that one said "passable" about levels where people got stuck (27, 37).
// usage: node novice.js [games] [levels 1-based or all] [ways: straight,lob,curl] ; ENGINE=path takes another engine
const { Asyk: A } = require(process.env.ENGINE || "../src/engine.js"); let s = 17; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, R = 5.6;
const seg = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, q = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - ax - q * dx, py - ay - q * dy); };
function room(T, x, y, b, fly) {                          // free width along the straight line, less than 0 = a stone is in the way
  const D = Math.hypot(b.x - x, b.y - y), h = Math.min(1, fly / D), sx = x + (b.x - x) * h, sy = y + (b.y - y) * h; let r = 9; if (h >= 1) return -1;
  for (const q of T.rocks) if (!T.near || q.y < y) r = Math.min(r, seg(q.x, q.y, sx, sy, b.x, b.y) - q.r - R); for (const w of T.walls) for (let k = 0; k <= 1; k += .1) r = Math.min(r, seg(w.x + w.dx * k, w.y + w.dy * k, sx, sy, b.x, b.y) - 2.2 - R); return r;
}
const XS = [0, 8, -8, 16, -16, 24, -24];
function pick(m, way) {
  const T = m.T, y = T.lineY(m.near), kings = m.L.khan && !m.khan ? T.bones.filter(b => b.khan) : [], list0 = kings.length && rnd() < .5 ? kings : T.bones, pow = .6 + rnd() * .38, ways = [];
  const goal = m.L.goal, W = T.bones.find(b => b.white), list = goal === "order" ? T.bones.filter(b => b.num === m.score[0] + 1) : list0.filter(b => !b.white);
  // with a white asyk or numbers people look at what else stands on the line
  const clean = (x, b) => { const D = Math.hypot(b.x - x, b.y - y), ex = b.x + (b.x - x) / D * 45, ey = b.y + (b.y - y) / D * 45; if (goal === "white" && W && seg(W.x, W.y, x, y, ex, ey) < 9) return false; if (goal === "order") for (const o of T.bones) if (o !== b && seg(o.x, o.y, x, y, b.x, b.y) < 9) return false; return true; };
  for (const x of XS) for (const b of list) if (room(T, x, y, b, T.hop(m.near, pow)) >= 0) ways.push([x, b]);
  if (goal) { const c = ways.filter(w => clean(...w)); if (c.length) { const mid = c.filter(w => Math.abs(w[0]) < 9), l = mid.length && rnd() < .6 ? mid : c, w = l[Math.floor(rnd() * l.length)]; return { x: w[0], b: w[1], pow, open: 1 }; } }
  const calm = ways.filter(w => !w[0]), from = calm.length && rnd() < .75 ? calm : ways, any = () => [rnd() < .7 ? 0 : XS[Math.floor(rnd() * 7)], list[Math.floor(rnd() * list.length)]];
  const shut = !calm.length;                               // from the middle everything is behind stones: that is where a beginner tries the button
  if (way === "lob" && shut && !T.L.hop) { const [x, b] = any(), D = y - b.y; let p = .6; if (T.reach) for (let q = .3; q <= 1; q += .05) if (T.reach(m.near, q) < D - 9) p = q; return { x, b, pow: p, lob: 1, open: 1 }; }
  if (way === "curl" && shut && !m.near) { let x, b, cur, P; for (let i = 0; i < 12; i++) { [x, b] = any(); cur = (rnd() < .5 ? -1 : 1) * (.5 + rnd() * .5); P = .6 + rnd() * .35;      // the whole arc is drawn on the screen, so a few are looked at
      const D = y - b.y, a = Math.atan2(b.x - x - T.bend(D, P, cur), D); let ok = true; for (let d = 6; d < D - 6; d += 4) { const o = T.bend(d, P, cur), qx = x + Math.sin(a) * d + Math.cos(a) * o, qy = y - Math.cos(a) * d + Math.sin(a) * o; if (T.rocks.some(q => Math.hypot(q.x - qx, q.y - qy) < q.r + R - 1)) ok = false; } if (ok) break; } return { x, b, pow: P, cur, open: 1 }; return { x, b, pow: .55 + rnd() * .35, cur, open: 1 }; }
  const w = from.length ? from[Math.floor(rnd() * from.length)] : any(); return { x: w[0], b: w[1], pow, open: from.length ? 1 : 0 };
}
function game(L, sd, way) {
  if (L.goal === "one") { const t = puzzle(L, sd); return { w: t <= 8, t, o: t, h: 1 }; }
  const m = new A.Match(L); if (L.kinds) { m.kinds = L.kinds; m.air(); } let g = 0, t = 0, o = 0, h = 0;
  while (!m.over && g++ < 160) {
    let a; if (m.T.movers.length) m.T.drift(rnd() * 5);
    if (m.turn === 1) { a = A.think(m.T, m.near, m.L.sd * (m.fog ? 1.35 : 1), rnd, m.L.tries || 27); }
    else { t++; const p = pick(m, way), y = m.T.lineY(m.near) - p.b.y; o += p.open; const err = sd * (m.near ? .75 : 1) * (m.fog ? 1.4 : 1) * (p.cur ? 1.3 : p.lob ? 1.2 : 1) * Math.PI / 180;
      a = { x: p.x, pow: p.pow, cur: p.cur || 0, lob: p.lob, ang: Math.atan2(p.b.x - p.x - m.T.gx * .003 * y - (p.cur ? m.T.bend(y, p.pow, p.cur) * (.9 + rnd() * .2) : 0), y) + A.gauss(rnd) * err + A.gauss(rnd) * A.spread(p.pow) * .8 * (m.sharp == null ? 1 : m.sharp) * (p.lob ? 1.5 : 1) }; }
    const me = !m.turn; m.T.launch(a.x, m.near, a.ang, a.pow, a.cur, a.lob); while (m.T.tick()); if (m.finish().n && me) h++;
  }
  return { w: m.over === "win", t, o, h, got: m.score[0], left: m.throws };
}
/* «Один бросок»: a person tries an idea (a place and an asyk), does not repeat it, and turns a little when it almost worked. How many tries until it is solved */
function puzzle(L, sd, most = 40) {
  const st = Math.PI / 180, done = {}; let near = null, m, y;
  for (let k = 1; k <= most; k++) {
    m = new A.Match(L); if (L.kinds) { m.kinds = L.kinds; m.air(); } y = m.T.lineY(false); if (m.T.movers.length) m.T.drift(rnd() * 5); let x, ang, pow, id;
    if (near && near.left--) { x = near.x; pow = near.pow; ang = near.ang + (rnd() < .5 ? -1 : 1) * (1 + rnd() * 2.5) * st; } else { near = null; for (let i = 0; i < 30; i++) { x = XS[Math.floor(rnd() * 7)]; const b = m.T.bones[Math.floor(rnd() * m.T.bones.length)]; id = x + "," + b.id; if (done[id] || i < 20 && room(m.T, x, y, b, m.T.hop(false, .9)) < 0) continue; done[id] = 1; ang = Math.atan2(b.x - x, y - b.y) - m.T.gx * .003 + A.gauss(rnd) * sd * .6 * st; break; } if (ang == null) { ang = 0; x = 0; } pow = .78 + rnd() * .22; }
    const got = m.count1(m.T.simulate(x, false, ang + A.gauss(rnd) * .5 * st, pow, 0, 0)).length; if (got >= L.need) return k; if (!near && got === L.need - 1 && got) near = { x, ang, pow, left: 3 };
  }
  return most;
}
function rate(L, sd, way, n) { let w = 0, t = 0, o = 0, h = 0; for (let i = 0; i < n; i++) { const g = game(L, sd, way); w += g.w; t += g.t; o += g.o; h += g.h; } return { win: Math.round(w / n * 100), open: Math.round(o / t * 100), hit: Math.round(h / t * 100) }; }
module.exports = { game, rate, puzzle, A }; if (require.main !== module) return;
const N = +process.argv[2] || 100, only = !process.argv[3] || process.argv[3] === "all" ? null : process.argv[3].split(",").map(Number), ways = (process.argv[4] || "straight").split(",");
A.LEVELS.forEach((L, i) => { if (only && !only.includes(i + 1)) return; console.log(String(i + 1).padStart(2), L.name.padEnd(14), ways.map(w => { const a = rate(L, 3.2, w, N), b = rate(L, 1.7, w, N); return `${w}: novice ${String(a.win).padStart(3)}% average ${String(b.win).padStart(3)}% (hit ${a.hit}/${b.hit}%, way open ${a.open}%)`; }).join(" | ")); });
