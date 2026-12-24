// A beginner on a phone, and nothing more than that: looks where a straight line to an asyk is open, aims at its middle, the hand shakes.
// It never tries a throw out in its head, unlike plain.js: that one said "passable" about levels where people got stuck (27, 37).
// usage: node novice.js [games] [levels 1-based or all] [ways: straight,lob,curl] ; ENGINE=path takes another engine
const { Asyk: A } = require(process.env.ENGINE || "../src/engine.js"); let s = 17, R = 5.6; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const seg = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, q = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - ax - q * dx, py - ay - q * dy); };
function room(T, x, y, b, fly) {                          // free width along the straight line, less than 0 = a stone is in the way
  const D = Math.hypot(b.x - x, b.y - y), h = Math.min(1, fly / D), sx = x + (b.x - x) * h, sy = y + (b.y - y) * h; let r = 9; if (h >= 1) return -1;
  for (const q of T.rocks) if (!T.near || q.y < y) r = Math.min(r, seg(q.x, q.y, sx, sy, b.x, b.y) - q.r - R); for (const q of T.bones) if (q.dumb && !q.mirage && q !== b) r = Math.min(r, seg(q.x, q.y, sx, sy, b.x, b.y) - 4.2 - R); if (T.L && T.L.goal === "keep") for (const q of T.bricks) r = Math.min(r, seg(q.x, q.y, sx, sy, b.x, b.y) - q.r - R); for (const w of T.walls.concat(T.bars.filter(q => !q.per && !T.near))) for (let k = 0; k <= 1; k += .1) r = Math.min(r, seg(w.x + w.dx * k, w.y + w.dy * k, sx, sy, b.x, b.y) - 2.2 - R); return r;
}
const XS = [0, 8, -8, 16, -16, 24, -24];
function pick(m, way) {
  const T = m.T, y = T.lineY(m.near), kings = m.L.khan && !m.khan ? T.bones.filter(b => b.khan) : [], list0 = kings.length && rnd() < .5 ? kings : T.bones, pow = .6 + rnd() * .38, ways = [];
  if (T.pads.length && !T.rung && !m.near) { const q = T.pads[T.lit]; return { x: Math.max(-24, Math.min(24, Math.round(q[0] / 8) * 8)), b: { x: q[0], y: q[1] }, pow: .45 + rnd() * .3, open: 1 }; }
  if (m.L.bell && !T.rung && !m.near) { const q = m.L.bell; return { x: Math.max(-24, Math.min(24, Math.round(q[0] / 8) * 8)), b: { x: q[0], y: q[1] }, pow, open: 1 }; }
  const goal = m.L.goal, W = T.bones.find(b => b.white), list = goal === "order" ? T.bones.filter(b => b.num === m.score[0] + 1) : list0.filter(b => !b.white && !b.dumb);
  // with a white asyk or numbers people look at what else stands on the line
  const clean = (x, b) => { const D = Math.hypot(b.x - x, b.y - y), ex = b.x + (b.x - x) / D * 45, ey = b.y + (b.y - y) / D * 45; if (goal === "white" && W && seg(W.x, W.y, x, y, ex, ey) < 9) return false; if (goal === "order") for (const o of T.bones) if (o !== b && seg(o.x, o.y, x, y, b.x, b.y) < 9) return false; return true; };
  const shut0 = (x, b) => !m.near && T.bars.some(w => { const q = (y - w.y) / (y - b.y), at = x + (b.x - x) * q; if (at < w.x - 5 || at > w.x + w.dx + 5) return false; const t = T.copy(); t.clk += (y - w.y) / (T.speed(pow) * .9); return !t.ajar(w); });      // a gate: whoever stands before it waits until it opens
  // one that comes and goes: a person waits a little and throws when it should be there; every fourth time it goes wrong
  const gone = (x, b) => b.mist !== undefined && rnd() < .75 && (() => { const t = T.copy(), v = T.speed(pow), D = Math.hypot(b.x - x, b.y - y), u = T.S.sakaMu; t.clk += (v - Math.sqrt(Math.max(0, v * v - 2 * u * D))) / u; return !t.solid(b); })();
  for (const x of XS) for (const b of list) if (!shut0(x, b) && !gone(x, b) && room(T, x, y, b, T.hop(m.near, pow)) >= 0) ways.push([x, b]);
  // a cannon: somebody who sees no way through, or is just curious, rolls into it
  if (T.guns.length && !m.near && (!ways.length || rnd() < .3)) { const q = T.guns[Math.floor(rnd() * T.guns.length)]; return { x: Math.max(-24, Math.min(24, Math.round(q[0] / 8) * 8)), b: { x: q[0], y: q[1] }, pow: .7 + rnd() * .3, open: 1, gun: q, to: list }; }
  if (goal === "wake") { const c = ways.filter(w => !W || seg(W.x, W.y, w[0], y, w[1].x, w[1].y) > 9.5); if (c.length) { const w = c[Math.floor(rnd() * c.length)], D = Math.hypot(w[1].x - w[0], w[1].y - y); let q = .2; while (q < 1 && T.speed(q) ** 2 / 2 / T.S.sakaMu < D + 4) q += .02; return { x: w[0], b: w[1], pow: Math.min(1, q + rnd() * .12), open: 1 }; } }
  if (goal === "white" || goal === "order") { const c = ways.filter(w => clean(...w)); if (c.length) { const mid = c.filter(w => Math.abs(w[0]) < 9), l = mid.length && rnd() < .6 ? mid : c, w = l[Math.floor(rnd() * l.length)]; return { x: w[0], b: w[1], pow, open: 1 }; } }
  // the later goals: what a person looks for in the line from the сақа through an asyk and on
  const beyond = (x, b, px, py) => { const D = Math.hypot(b.x - x, b.y - y), ex = b.x + (b.x - x) / D * 40, ey = b.y + (b.y - y) / D * 40; return seg(px, py, b.x, b.y, ex, ey); }, best = f => { const l = ways.map(w => [f(...w), w]).sort((p, q) => p[0] - q[0]).slice(0, 4); if (!l.length) return null; const w = l[Math.floor(rnd() * Math.min(l.length, 3))][1]; return { x: w[0], b: w[1], pow, open: 1 }; };
  // the burrows: one end lies on this side of the circle, somebody who cannot get through otherwise aims at it, or just tries it
  const G = T.gates.filter(q => q[1] > m.T.R && !m.near); if (G.length && (!ways.length || rnd() < .35)) { const q = G[Math.floor(rnd() * G.length)], x = Math.max(-24, Math.min(24, Math.round(q[0] / 8) * 8)); return { x: goal === "kazan" || q[5] ? x : XS[Math.floor(rnd() * 5)], b: { x: q[0], y: q[1] }, pow: .75 + rnd() * .25, open: 1 }; }
  const king = T.bones.find(b => b.khan); let c1 = null;
  // the pen: a sheep goes straight on from the сақа, so one is chosen whose way leads into the circle, and it must not be hit too hard
  if (goal === "fold") { const c = best((x, b) => beyond(x, b, 0, 0) + Math.abs(x) * .02), W = T.bones.find(b => b.white); if (c) { const l = ways.filter(w => !W || seg(W.x, W.y, w[0], y, w[1].x, w[1].y) > 9).map(w => [beyond(w[0], w[1], 0, 0), w]).sort((p, q) => p[0] - q[0]).slice(0, 4), w = l.length ? l[Math.floor(rnd() * Math.min(3, l.length))][1] : [c.x, c.b]; return { x: w[0], b: w[1], pow: .3 + rnd() * .5, open: 1 }; } }
  if (goal === "hat") { const b = rnd() < .8 ? king : T.bones[Math.floor(rnd() * T.bones.length)]; return { x: 0, b, pow, open: 1 }; }
  if (goal === "rico" && king) c1 = best((x, b) => b === king ? 99 : beyond(x, b, king.x, king.y) + Math.abs(x) * .05);
  if (goal === "gol") c1 = best((x, b) => (b.ball ? 0 : 60) + beyond(x, b, 0, -T.R - 2) + Math.abs(x) * .03);
  if (goal === "kazan" && !(m.L.once && rnd() < .6)) { c1 = best((x, b) => Math.min(...T.pits.map(q => beyond(x, b, q[0], q[1]))) + Math.abs(x) * .03); if (c1) c1.pow = .45 + rnd() * .35; }
  if (goal === "twins") c1 = best((x, b) => { const o = T.bones.find(q => q !== b && q.num === b.num); return o ? Math.min(beyond(x, b, o.x, o.y), Math.hypot(o.x - b.x, o.y - b.y) * .6) : 99; });
  if (goal === "pairs" || T.bones.some(b => b.boom)) c1 = rnd() < .75 ? best((x, b) => (b.boom ? -6 : 0) + Math.min(...T.bones.map(o => o === b ? 99 : Math.min(beyond(x, b, o.x, o.y), Math.hypot(o.x - b.x, o.y - b.y) * .55)))) : null;
  if (goal === "exact" && m.need - m.score[0] < 3) c1 = best((x, b) => -Math.min(...T.bones.map(o => o === b ? 99 : Math.min(beyond(x, b, o.x, o.y), Math.hypot(o.x - b.x, o.y - b.y)))));
  if (m.L.boss && king && rnd() < .85) c1 = best((x, b) => b === king ? Math.abs(x) * .04 : 50 + Math.abs(b.x - king.x)); if (c1) return c1;
  const calm = ways.filter(w => !w[0]), from = calm.length && rnd() < .75 ? calm : ways, any = () => [rnd() < .7 ? 0 : XS[Math.floor(rnd() * 7)], list[Math.floor(rnd() * list.length)]];
  const shut = !calm.length;                               // from the middle everything is behind stones: that is where a beginner tries the button
  if (way === "lob" && shut && !T.L.hop) { const [x, b] = any(), D = y - b.y; let p = .6; if (T.reach) for (let q = .3; q <= 1; q += .05) if (T.reach(m.near, q) < D - 9) p = q; return { x, b, pow: p, lob: 1, open: 1 }; }
  if (way === "curl" && shut && !m.near) { let x, b, cur, P; for (let i = 0; i < 12; i++) { [x, b] = any(); cur = (rnd() < .5 ? -1 : 1) * (.5 + rnd() * .5); P = .6 + rnd() * .35;      // the whole arc is drawn on the screen, so a few are looked at
      const D = y - b.y, a = Math.atan2(b.x - x - T.bend(D, P, cur), D); let ok = true; for (let d = 6; d < D - 6; d += 4) { const o = T.bend(d, P, cur), qx = x + Math.sin(a) * d + Math.cos(a) * o, qy = y - Math.cos(a) * d + Math.sin(a) * o; if (T.rocks.some(q => Math.hypot(q.x - qx, q.y - qy) < q.r + R - 1)) ok = false; } if (ok) break; } return { x, b, pow: P, cur, open: 1 }; return { x, b, pow: .55 + rnd() * .35, cur, open: 1 }; }
  const w = from.length ? from[Math.floor(rnd() * from.length)] : any(); return { x: w[0], b: w[1], pow, open: from.length ? 1 : 0 };
}
function game(L, sd, way) {
  R = 5.6 * (L.saka || 1);
  if (L.goal === "one") { const t = puzzle(L, sd); return { w: t <= 8, t, o: t, h: 1 }; }
  const m = new A.Match(L); if (L.kinds) { m.kinds = L.kinds; m.air(); } let g = 0, t = 0, o = 0, h = 0;
  while (!m.over && g++ < 160) {
    let a; if (m.T.movers.length || m.L.ride || m.T.guns.length || m.T.clams.length) m.T.drift(rnd() * 5); if (m.T.bars.length && !m.turn) { m.T.drift(rnd() * 5); for (let w = 0; w < 30 && !m.near; w++) { const T = m.T, y = T.lineY(false), t = T.copy(); t.clk += (y - T.bars[0].y) / (T.speed(.8) * .9) + .1; if (T.bars.some(q => q.per && t.ajar(q))) break; T.drift(.15); } }
    if (m.turn === 1) { a = A.think(m.T, m.near, m.L.sd * (m.fog ? 1.35 : 1), rnd, m.L.tries || 27); }
    else { t++; const p = pick(m, way); if (p.b.ride) { const T = m.T, v = T.speed(p.pow), D = T.lineY(m.near) - p.b.y, q = T.copy(); q.drift(D / (v * .86) * (.75 + rnd() * .5)); const o = q.bones.find(b => b.id === p.b.id); p.b = { x: o.x, y: o.y }; } if (m.L.gust && !m.near) { const G = m.L.gust; for (let w = 0; w < 30 && rnd() < .93; w++) { const t = m.T.clk / G[0], f = t - Math.floor(t); if (f > G[1] && (1 - f) * G[0] > .5) break; m.T.drift(.15); } } for (let w = 0; w < 14 && m.T.arms.length && !m.near && rnd() < .93; w++) { const T = m.T, y0 = T.lineY(false), v = T.speed(p.pow) * .88, hot = T.arms.some(q => { if (q[1] < 10) return false; const a = (T.clk + (y0 - q[1]) / v) * q[3] + q[4], x = p.x + (p.b.x - p.x) * (y0 - q[1]) / (y0 - p.b.y); for (let d = 0; d <= q[2]; d += 2) if (Math.abs(q[0] + Math.cos(a) * d - x) < 9 && Math.abs(Math.sin(a) * d) < 12) return true; return false; }); if (!hot) break; T.drift(.25); } for (let w = 0; w < 9 && m.T.movers.some(q => (q.orb || q.run || q.snake) && (!m.near || q.y < m.T.R)) && rnd() < .85; w++) { const T = m.T, y0 = T.lineY(m.near), v = T.speed(p.pow) * .85, hot = T.movers.some(q => { const c = T.copy(), t = (y0 - q.y) / v; c.drift(t); const o = c.movers[T.movers.indexOf(q)], x = p.x + (p.b.x - p.x) * (y0 - o.y) / (y0 - p.b.y); return Math.abs(o.x - x) < o.r + 6; }); if (!hot) break; T.drift(.3); } if (p.gun) for (let w = 0; w < 60 && rnd() < .985; w++) { const T = m.T, t = T.copy(), q = p.gun; t.clk += Math.hypot(p.x - q[0], T.lineY(false) - q[1]) / (T.speed(p.pow) * .9) + A.gauss(rnd) * .08; const a = t.aimed(q); t.drift(.18); if (t.bones.some(b => p.to.some(o => o.id === b.id) && Math.abs(Math.atan2(b.x - q[0], q[1] - b.y) - a) < .07)) break; T.drift(.1); }
      for (const q of m.T.clams) if (q[6] === p.b.id && !m.near) for (let w = 0; w < 40 && rnd() < .97; w++) { const T = m.T, t = T.copy(); t.clk += (T.lineY(false) - q[1]) / (T.speed(p.pow) * .84) + A.gauss(rnd) * .08; const f = t.clk / q[3] + (q[5] || 0), g1 = f - Math.floor(f); if (g1 > .06 && g1 < q[4] - .12) break; T.drift(.1); }
      const y = m.T.lineY(m.near) - p.b.y; o += p.open; const err = sd * (m.near ? .75 : 1) * (m.fog ? 1.4 : m.L.lamp ? 1.25 : 1) * (p.cur ? 1.3 : p.lob ? 1.2 : 1) * Math.PI / 180;
      a = { x: p.x, pow: p.pow, cur: p.cur || 0, lob: p.lob, ang: Math.atan2(p.b.x - p.x - m.T.gx * .003 * y - (p.cur ? m.T.bend(y, p.pow, p.cur) * (.9 + rnd() * .2) : 0), y) + A.gauss(rnd) * err + A.gauss(rnd) * A.spread(p.pow) * .8 * (m.sharp == null ? 1 : m.sharp) * (p.lob ? 1.5 : 1) }; }
    if (m.T.mills.length && !m.turn && !m.near) { const T = m.T.copy(), y = T.lineY(false); T.bones = []; T.rocks = []; T.bricks = []; T.walls = []; T.launch(a.x, false, a.ang, a.pow, a.cur, a.lob); const p = T.saka, y1 = Math.max(0, m.T.mills[0][1] - 30); let g2 = 0; while (T.tick() && p.y > y1 && g2++ < 900); const D = y - p.y; if (D > 10) a.ang -= (Math.atan2(p.x - a.x, D) - a.ang) * (.45 + rnd() * .6); }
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
