/* Асық ату: the land of games, part four, inside the old machine: the dust, the bricks, the snake of lamps, the claw, the air table, the tilting maze, and the throw for two. The same rules of writing as in play.js */
(function (root) {
  "use strict";
  const A = typeof module !== "undefined" ? require("./engine.js").Asyk : root.Asyk, { GAMES, SURF, sin, cos, len, gauss } = A, { slow, go, tell, knock, bounce, aimAt, clamp, fix, pickX, near, PI, put, dice9: dice } = A.toy;
  const byThrows = M => M.throws >= 2 ? 3 : M.throws >= 1 ? 2 : 1, byLead = (M, a, b) => { const d = M.score[0] - M.score[1]; return d >= b ? 3 : d >= a ? 2 : 1; }, sign = v => v < 0 ? -1 : 1;

  /* ---------- Нашествие: grey dust comes down in rows. The сақа glides along the bottom, the harder the throw leans the faster; every tap sends a spark straight up. After the throw the dust comes closer ---------- */
  const DUST = { y: 78, x: 29, v: 150, wait: .16, low: 62, long: 3.4 };
  GAMES.nash = {
    setup(T, L) { T.g = { d: 0, sp: [] }; T.b = L.rows.map((q, i) => ({ id: i, x: q[0], y: q[1], hp: q[2] || 1, big: q[3] || 0 })); },
    place: (T, b, clk) => [b.x + (b.big ? 13 : 4.5) * sin(clk * (b.big ? .9 : 1.25)), b.y + T.g.d], wide: b => b.big ? 8.4 : 4,
    from: (T, x) => [x, DUST.y, .9], speed: (T, p) => 26 + 62 * p, stops: () => 30,
    launch(T, s, ang, pow) { s.vx = sin(ang) * this.speed(T, pow); s.vy = 0; s.q = 4; s.k = .9; s.w = 0; s.left = T.L.ammo || 5; s.lt = 9; s.hits = 0; T.g.sp = []; },
    tap(T) { const s = T.saka; if (!s.left || s.lt < DUST.wait) return; s.left--; s.lt = 0; T.g.sp.push([s.x, DUST.y - 5]); tell(T, "spark", s.x, DUST.y - 6, 30); },
    step(T, dt, s) {
      s.lt += dt; s.x += s.vx * dt; if (s.x > DUST.x) { s.x = DUST.x; s.vx = -s.vx; } if (s.x < -DUST.x) { s.x = -DUST.x; s.vx = -s.vx; }
      for (const p of T.g.sp) { if (p[1] < -90) continue; p[1] -= DUST.v * dt; for (const b of T.b) { if (b.off) continue; const [x, y] = this.place(T, b, T.clk); if (len(x - p[0], y - p[1]) < this.wide(b)) { p[1] = -99; b.hp--; s.hits++; if (!b.hp) b.off = 1; tell(T, b.off ? "poof" : "puff", x, y, 40, { id: b.id, big: b.big }); break; } } }
      T.g.sp = T.g.sp.filter(p => p[1] > -50); T.rest(T.t > DUST.long || !s.left && !T.g.sp.length, dt, .15);
    },
    finish(M, T, s) {
      const L = M.L, g = T.g, w = M.turn, k = T.b.filter(b => b.off).length, r = { n: s.hits, k, clean: s.hits >= (L.ammo || 5) ? 1 : 0 }; M.score[w] += L.duel ? k : s.hits; if (!w) M.points += s.hits * 40; g.sp = []; T.b = T.b.filter(b => !b.off); if (L.boss && T.b.every(b => !b.big)) T.b = [];
      if (L.duel) { if (!T.b.length || M.count >= 15) M.over = M.score[0] > M.score[1] ? "win" : "lose"; else M.turn = 1 - w; return r; }
      M.throws--; g.d += L.fall || 5; r.down = L.fall || 5; if (!T.b.length) { M.over = "win"; M.score[0] = M.need; } else if (T.b.some(b => b.y + g.d > DUST.low)) { M.over = "lose"; r.reach = 1; } else if (M.throws < 1) M.over = "lose"; return r;
    },
    stars: M => M.L.duel ? byLead(M, 2, 5) : byThrows(M),
    auto(t, o) { const s = t.saka; if (!s.left || s.lt < DUST.wait + .02 || t.t > DUST.long - .3) return 0; if (o.wait > 0) { o.wait--; return o.wait ? 0 : 1; } o.did = o.did || {}; let a = null; for (const b of t.b) { if (b.off || (o.did[b.id] || 0) >= b.hp && t.clk < o.free) continue; const q = this.place(t, b, t.clk + (DUST.y - 5 - b.y - t.g.d) / DUST.v); if (Math.abs(q[0] - s.x) < this.wide(b) * .55 && (!a || q[1] > a[1])) a = [b.id, q[1]]; } if (!a) return 0; if ((o.did[a[0]] || 0) >= 1) o.did[a[0]]++; else o.did[a[0]] = 1; o.free = t.clk + .9; if (o.miss && o.rnd() < o.miss) return 0; if (o.sd && o.rnd) { const w = Math.round(Math.abs(gauss(o.rnd)) * o.sd * 240); if (w > 1) { o.wait = w; return 0; } } return 1; },
    value: t => t.saka.hits + t.b.filter(b => b.off).length * .5, idea(T, rnd) { return { x: pickX(T, rnd), ang: (rnd() - .5) * 2.6, pow: .02 + rnd() * .98, cur: 0 }; },
  };

  /* ---------- Кирпичи: the сақа flies between the wall of bricks and a rolled-up felt at the bottom. A tap moves the felt to that side. Missed: the throw is over ---------- */
  const WALL = { x: 31, y0: -42, y: 78, w: 8.4, bw: 5, bh: 2.7, step: 11, pads: 6, fast: 220, narrow: 7 };
  GAMES.kirp = {
    setup(T, L) { T.g = { px: 0, to: 0 }; T.b = L.wall.map((q, i) => ({ id: i, x: q[0], y: q[1], hp: q[2] === undefined ? 1 : q[2], gold: q[3] || 0 })); },
    from: (T, x) => [x, WALL.y - 5, .8], speed: (T, p) => 88 + 60 * p, stops: () => 60,
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.v = v; s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = 3.2; s.k = .72; s.w = 6; s.pads = 0; s.br = 0; T.g.px = T.g.to = s.x; },
    tap(T, k) { T.g.to = clamp(T.g.to + k * WALL.step, -WALL.x + WALL.w, WALL.x - WALL.w); },
    /* led by a finger the felt goes where the finger wants it, evenly from letter to letter and never faster than WALL.fast */
    pace: WALL.step, led(T) { T.g.led = 1; T.g.mv = 0; T.g.w = WALL.narrow; }, lead(T, x) { const g = T.g; g.to = clamp(x, -WALL.x + WALL.w, WALL.x - WALL.w); g.mv = Math.min(WALL.fast, Math.abs(g.to - g.px) * 40); },
    step(T, dt, s) {
      const g = T.g, w = g.w || WALL.w, m = (g.led ? g.mv : 130) * dt; g.px += clamp(g.to - g.px, -m, m); if (s.sunk) return T.rest(true, dt, .25); go(s, dt);
      if (s.x > WALL.x - s.q) { s.x = WALL.x - s.q; s.vx = -s.vx; tell(T, "rock", s.x, s.y, 20); } if (s.x < s.q - WALL.x) { s.x = s.q - WALL.x; s.vx = -s.vx; tell(T, "rock", s.x, s.y, 20); } if (s.y < WALL.y0 + s.q) { s.y = WALL.y0 + s.q; s.vy = -s.vy; tell(T, "rock", s.x, s.y, 20); }
      for (const b of T.b) { if (b.off) continue; const dx = s.x - b.x, dy = s.y - b.y, ax = clamp(dx, -WALL.bw, WALL.bw), ay = clamp(dy, -WALL.bh, WALL.bh), ox = dx - ax, oy = dy - ay; if (ox * ox + oy * oy >= s.q * s.q) continue; const px = WALL.bw + s.q - Math.abs(dx), py = WALL.bh + s.q - Math.abs(dy); if (px < py) { s.vx = Math.abs(s.vx) * sign(dx); s.x += px * sign(dx); } else { s.vy = Math.abs(s.vy) * sign(dy); s.y += py * sign(dy); } if (b.hp > 8) { tell(T, "steel", b.x, b.y, 40, { id: b.id }); break; } b.hp--; if (!b.hp) { b.off = 1; s.br++; } tell(T, "brick", b.x, b.y, 40, { id: b.id, off: b.off || 0, gold: b.gold }); break; }
      if (s.vy > 0 && s.y > WALL.y - s.q - 1 && s.y < WALL.y + 2 && s.x > g.px - w - 2 && s.x < g.px + w + 2) { const u = clamp((s.x - g.px) / w, -1, 1) * .82, h = Math.sqrt(1 - u * u); s.vx = u * s.v; s.vy = -h * s.v; s.y = WALL.y - s.q - 1; s.pads++; tell(T, "felt", s.x, WALL.y, 40, { n: s.pads }); if (s.pads > (T.L.pads || WALL.pads)) { s.sunk = 2; s.vx = s.vy = 0; } }
      if (s.y > 94) { s.sunk = 1; s.vx = s.vy = 0; tell(T, "lost9", s.x, 90, 60); } if (T.b.every(b => b.off || b.hp > 8) || T.L.gold && T.b.every(b => b.off || !b.gold)) { s.sunk = 3; s.vx = s.vy = 0; } T.rest(false, dt);
    },
    finish(M, T, s) {
      const L = M.L, w = M.turn, gold = T.b.filter(b => b.off && b.gold).length, r = { n: L.gold ? gold : s.br, k: s.br, miss: s.sunk === 1 ? 1 : 0, tired: s.sunk === 2 ? 1 : 0 }; M.score[w] += r.n; if (!w) M.points += s.br * 25; T.b = T.b.filter(b => !b.off); T.g = { px: 0, to: 0 };
      if (L.duel) { if (!T.b.some(b => b.hp < 9) || M.count >= 13) M.over = M.score[0] > M.score[1] ? "win" : "lose"; else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r;
    },
    stars: M => M.L.duel ? byLead(M, 4, 10) : byThrows(M),
    land(s) { if (s.vy <= 0) return null; const t = (WALL.y - s.q - 1 - s.y) / s.vy, W = WALL.x - s.q; let x = s.x + s.vx * t; for (let i = 0; i < 6 && (x > W || x < -W); i++) x = x > W ? 2 * W - x : -2 * W - x; return [x, t]; },
    auto(t, o) { const s = t.saka, g = t.g; if (s.sunk) return 0; if (o.wait > 0) { o.wait--; return o.wait ? 0 : o.k; } const l = this.land(s); if (!l || l[1] > (o.see || .75)) return 0; if (o.err === undefined || o.pads !== s.pads) { o.pads = s.pads; o.err = o.sd && o.rnd ? gauss(o.rnd) * o.sd * 34 : 0; o.bad = o.miss && o.rnd() < o.miss ? 1 : 0; } if (o.bad) return 0; const d = l[0] + o.err - g.to; if (Math.abs(d) > WALL.step * .56) { o.k = sign(d); o.wait = 8; } return 0; },
    value: (t, T) => T.L.gold ? t.b.filter(b => b.off && b.gold).length * 4 + t.saka.br * .2 : t.saka.br, idea(T, rnd) { return { x: pickX(T, rnd), ang: (rnd() - .5) * 2.2, pow: rnd() * .98 + .02, cur: 0 }; },
  };

  /* ---------- Змейка из ламп: the сақа runs from square to square by itself and a tap turns it to that side. Every lamp it takes joins the tail; into the wall or into its own tail, and the run is over ---------- */
  const COIL = { c: 7, nx: 9, ny: 15, x0: -28, y0: -32 };
  const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  GAMES.jyl = {
    setup(T) { T.g = { n: 0, l: [], t: [], s: 0, p: null }; T.b = []; }, at: (i, j) => [COIL.x0 + i * COIL.c, COIL.y0 + j * COIL.c],
    shut: (T, i, j) => (T.L.stones || []).some(q => q[0] === i && q[1] === j),
    lamp(T) { const g = T.g; for (let k = 0; k < 90; k++) { const n = g.n++, i = Math.floor(dice(T.seed, n * 2) * COIL.nx), j = Math.floor(dice(T.seed, n * 2 + 1) * (COIL.ny - 1)); if (this.shut(T, i, j) || g.l.some(q => Math.abs(q[0] - i) + Math.abs(q[1] - j) < 3) || g.t.some(q => q[0] === i && q[1] === j) || g.p && Math.abs(g.p[0] - i) + Math.abs(g.p[1] - j) < 3) continue; g.l.push([i, j]); return; } },
    ready(M, T) { const g = T.g; if (g.s !== M.seed) { g.s = M.seed; g.n = 0; g.l = []; } g.t = []; g.p = null; while (g.l.length < (T.L.lamps || 3)) this.lamp(T); },
    from: (T, x) => [Math.round(x / COIL.c) * COIL.c, 84, .72], speed: (T, p) => 26 + 24 * p, stops: () => 20,
    launch(T, s, ang, pow) { const g = T.g; s.v = this.speed(T, pow); s.q = 3; s.k = .72; s.w = 0; s.i = clamp(Math.round((s.x - COIL.x0) / COIL.c), 0, COIL.nx - 1); s.j = COIL.ny; s.d = 0; s.u = 0; s.turn = ang < -.5 ? -1 : ang > .5 ? 1 : 0; s.next = 0; s.ate = 0; g.p = [s.i, s.j]; g.t = []; s.x = COIL.x0 + s.i * COIL.c; s.y = COIL.y0 + s.j * COIL.c; },
    /* which side to turn to go up, right, down or left (0..3), after the turns already asked for; 0: it goes there anyway, or straight back, or two turns wait */
    side(T, d) { const s = T.saka, q = (d - s.d - s.turn - s.next + 12) % 4; return s.sunk || s.turn && s.next ? 0 : q === 1 ? 1 : q === 3 ? -1 : 0; },
    tap(T, k) { const s = T.saka; if (s.sunk) return; if (k > 10) k = this.side(T, k - 11); if (!k) return; if (!s.turn) s.turn = k; else if (!s.next) s.next = k; tell(T, "turn9", s.x, s.y, 0, { k }); },
    step(T, dt, s) {
      const g = T.g; if (s.sunk) return T.rest(true, dt, .45); s.u += s.v * dt / COIL.c;
      if (s.u >= 1) { s.u -= 1; g.t.unshift([s.i, s.j]); const D = DIR[s.d]; s.i += D[0]; s.j += D[1]; if (s.wrap9) { s.i += s.wrap9[0]; s.j += s.wrap9[1]; s.wrap9 = null; } g.p = [s.i, s.j]; const h = g.l.findIndex(q => q[0] === s.i && q[1] === s.j); if (h >= 0) { g.l.splice(h, 1); s.ate++; tell(T, "lamp9", ...this.at(s.i, s.j), 40, { n: s.ate }); this.lamp(T); } g.t.length = Math.min(g.t.length, s.ate + 1); if (s.j < COIL.ny && s.turn) { s.d = (s.d + s.turn + 4) % 4; s.turn = s.next; s.next = 0; } }
      let [a, b] = [s.i + DIR[s.d][0], s.j + DIR[s.d][1]]; if (!s.look || s.look[0] !== s.i || s.look[1] !== s.j || s.look[2] !== s.d) { s.look = [s.i, s.j, s.d]; if (T.L.wrap && s.j < COIL.ny && (a < 0 || a >= COIL.nx || b < 0 || b >= COIL.ny)) s.wrap9 = a < 0 ? [COIL.nx, 0] : a >= COIL.nx ? [-COIL.nx, 0] : b < 0 ? [0, COIL.ny] : [0, -COIL.ny]; else s.wrap9 = null; }
      if (s.wrap9) { a += s.wrap9[0]; b += s.wrap9[1]; } const out = a < 0 || a >= COIL.nx || b < 0 || b >= COIL.ny; if (s.u > .5 && (out || this.shut(T, a, b) || g.t.slice(0, -1).some(q => q[0] === a && q[1] === b))) { s.sunk = 1; tell(T, "crash", s.x, s.y, 80, { tail: out ? 0 : 1 }); }
      s.x = COIL.x0 + (s.i + DIR[s.d][0] * s.u) * COIL.c; s.y = COIL.y0 + (s.j + DIR[s.d][1] * s.u) * COIL.c; s.vx = DIR[s.d][0] * .01; s.vy = DIR[s.d][1] * .01; if (T.n > T.L.limit - 140 && !s.sunk) s.sunk = 2; T.rest(false, dt);
    },
    finish(M, T, s) { const L = M.L, w = M.turn, r = { n: s.ate, late: s.sunk === 2 ? 1 : 0 }; M.score[w] += s.ate; if (!w) M.points += s.ate * 40; if (L.duel) { M.throws = undefined; if (M.count >= 2 * L.duel - 1) M.over = M.score[0] > M.score[1] ? "win" : "lose"; else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r; },
    stars: M => M.L.duel ? byLead(M, 2, 5) : byThrows(M),
    /* somebody who looks for the nearest lamp square by square and turns in time. o.see: how many lamps before getting careless */
    auto(t, o) {
      const s = t.saka, g = t.g; if (s.sunk || s.j >= COIL.ny || s.turn || s.u < .06) return 0; const key = s.i + s.j * 50 + s.ate * 5000; if (o.key === key) { if (o.wait > 0) { o.wait--; return o.wait ? 0 : o.k; } return 0; } o.key = key; if (o.miss && o.rnd() < o.miss * .2) return 0;
      const W = COIL.nx, N = COIL.ny, bad = (i, j) => this.shut(t, i, j) || g.t.some(q => q[0] === i && q[1] === j), nx = (i, j, d) => { let a = i + DIR[d][0], b = j + DIR[d][1]; if (t.L.wrap) { a = (a + W) % W; b = (b + N) % N; } return a < 0 || b < 0 || a >= W || b >= N || bad(a, b) ? null : [a, b]; };
      const st = nx(s.i, s.j, s.d); if (!st) { return 0; } let best = null; const seen = {}, q = []; for (const k of [0, -1, 1]) { const d = (s.d + k + 4) % 4, c = nx(st[0], st[1], d); if (c) { q.push([c[0], c[1], d, k, 1]); } } while (q.length) { const [i, j, d, k, n] = q.shift(), id = i + j * 50; if (seen[id]) continue; seen[id] = 1; if (g.l.some(p => p[0] === i && p[1] === j)) { best = k; break; } for (const m of [0, -1, 1]) { const e = (d + m + 4) % 4, c = nx(i, j, e); if (c && !seen[c[0] + c[1] * 50]) q.push([c[0], c[1], e, k, n + 1]); } }
      if (g.l.some(p => p[0] === st[0] && p[1] === st[1]) && nx(st[0], st[1], s.d)) best = 0; if (best === null) { for (const k of [0, -1, 1]) if (nx(st[0], st[1], (s.d + k + 4) % 4)) { best = k; break; } } if (!best) return 0; o.k = best; o.wait = 1 + (o.sd && o.rnd ? Math.min(20, Math.floor(Math.abs(gauss(o.rnd)) * o.sd * 240)) : 0); return 0;
    },
    value: t => t.saka.ate + t.saka.i * .001, idea(T, rnd) { const n = Math.floor(rnd() * 7) - 3; return { x: n * 8, ang: rnd() < .6 ? 0 : (rnd() < .5 ? -1 : 1) * .8, pow: .02 + rnd() * .98, cur: 0 }; },
  };

  /* ---------- Хватайка: the hook hangs over the box and wanders where it was sent. A tap lets it down. It holds what it takes by the middle; by the edge, the thing slips ---------- */
  const BOX9 = { x: 27, y0: -32, y1: 54, down: .42, up: .5 };
  GAMES.kran = {
    setup(T, L) { T.g = {}; T.b = L.toys.map((q, i) => ({ id: i, x: q[0], y: q[1], c: q[2], r: q[3] || 4.6, w: q[4] === undefined ? 1 : q[4] })); },
    place(T, b, clk) { const m = T.L.disk; if (!m || b.stay) return [b.x, b.y]; const a = clk * m[2], c = cos(a), s = sin(a), x = b.x - m[0], y = b.y - m[1]; return [m[0] + x * c - y * s, m[1] + x * s + y * c]; },
    from: (T, x) => [x, 76, .86], speed: (T, p) => 22 + 40 * p, stops: () => 40,
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = 3; s.k = .86; s.w = 0; s.dt9 = -1; s.got = -1; s.z = 16; },
    tap(T) { const s = T.saka; if (s.dt9 >= 0) return; s.dt9 = 0; s.vx = s.vy = 0; tell(T, "hook", s.x, s.y, 20); },
    step(T, dt, s) {
      if (s.dt9 < 0) { go(s, dt); if (s.y < BOX9.y1) s.in1 = 1; if (s.x > BOX9.x) { s.x = BOX9.x; s.vx = -s.vx; } if (s.x < -BOX9.x) { s.x = -BOX9.x; s.vx = -s.vx; } if (s.y < BOX9.y0) { s.y = BOX9.y0; s.vy = -s.vy; } if (s.in1 && s.y > BOX9.y1) { s.y = BOX9.y1; s.vy = -s.vy; } if (T.t > 7) { s.dt9 = 9; s.late = 1; } }
      else { const a = s.dt9; s.dt9 += dt; if (a < BOX9.down && s.dt9 >= BOX9.down) { let o = null, d = 99; for (const b of T.b) { const [x, y] = this.place(T, b, T.clk), e = len(x - s.x, y - s.y); if (e < b.r + 2.4 && e < d) { o = b; d = e; } } s.off9 = fix(d); if (o) { if (d < o.r) { s.got = o.id; o.off = 1; tell(T, "grip", s.x, s.y, 40, { id: o.id }); } else { s.slip9 = o.id; tell(T, "slip9", s.x, s.y, 40, { id: o.id }); } } else tell(T, "hookoff", s.x, s.y, 30); } }
      T.rest(s.dt9 > BOX9.down + BOX9.up, dt, .1);
    },
    finish(M, T, s) { const L = M.L, w = M.turn, b = T.b.find(b => b.id === s.got), r = { n: b ? b.w : 0, got9: b ? 1 : 0, c: b ? b.c : 0, slip: s.slip9 !== undefined ? 1 : 0, late: s.late || 0, dud: b && !b.w ? 1 : 0 }; M.score[w] += r.n; if (!w) M.points += r.n * 120; T.b = T.b.filter(q => !q.off); if (L.duel) { if (M.score[w] >= L.duel) M.over = w ? "lose" : "win"; else if (!T.b.some(q => q.w)) M.over = M.score[0] > M.score[1] ? "win" : "lose"; else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r; },
    stars: M => M.L.duel ? byLead(M, 1, 3) : byThrows(M),
    auto(t, o) { const s = t.saka; if (s.dt9 >= 0) return 0; if (o.wait > 0) { o.wait--; return o.wait ? 0 : 1; } let v = 99; for (const b of t.b) { if (!b.w) continue; const [x, y] = this.place(t, b, t.clk + BOX9.down); v = Math.min(v, len(x - s.x, y - s.y) / b.r); } if (v < .5) { const w = o.sd && o.rnd ? Math.round(Math.abs(gauss(o.rnd)) * o.sd * 240) : 0; if (w < 2) return 1; o.wait = w; } return 0; },
    value(t, T) { const s = t.saka, b = T.b.find(b => b.id === s.got); return b ? b.w * 3 + 1 - s.off9 / 9 : s.slip9 !== undefined ? .3 : 0; },
    idea(T, rnd) { const l = T.b.filter(b => b.w), b = l[Math.floor(rnd() * l.length)] || { x: 0, y: 0 }, x = pickX(T, rnd), p = this.place(T, b, T.clk + 1.4); return { x, ang: aimAt(x, 76, p[0], p[1]), pow: .02 + rnd() * .6, cur: 0 }; },
  };

  /* ---------- Аэрохоккей: the puck floats on air and hardly slows down. The сақа strikes it; where the сақа stops, there it stands and guards. Whose gate the puck enters, that side loses the point ---------- */
  const AIR9 = { x: 30, y0: -40, y1: 74, g: 10, puck: 3.6, bat: 4.4 };
  GAMES.hok = {
    setup(T, L) { T.g = { k: [null, null] }; T.b = [this.puck(0)]; }, puck: w => ({ id: 0, x: 0, y: w ? 30 : 6, vx: 0, vy: 0, q: AIR9.puck, m: 1, e: 1 }),
    gate: T => T.L.wide9 || AIR9.g, keepers(T, clk) { return (T.L.keep || []).map(q => [q[0] * sin(clk * q[2] + (q[3] || 0)), q[1], q[4] || 4.2]); },
    from: (T, x) => [x, T.who ? -50 : 84, .86], speed: (T, p) => 50 + 170 * p, stops: () => 70,
    launch(T, s, ang, pow) { const v = this.speed(T, pow), m = T.who ? -1 : 1; s.vx = sin(ang) * v; s.vy = -cos(ang) * v * m; s.q = AIR9.bat; s.m = 1.5; s.k = .86; s.w = 3; T.g.k[T.who] = null; },
    step(T, dt, s) {
      const b = T.b[0], g = T.g; slow(s, 60, dt); go(s, dt); if (!b.off) { slow(b, 17, dt); go(b, dt); } if (s.y < AIR9.y1 - s.q && s.y > AIR9.y0 + s.q) s.in1 = 1;
      const X = AIR9.x; for (const w of [[-X, 99, -X, -60], [X, 99, X, -60]]) { bounce(T, s, w, 0, .7); if (!b.off) bounce(T, b, w, 0, .94); } if (s.in1) { bounce(T, s, [-X, AIR9.y0, X, AIR9.y0], 0, .7); bounce(T, s, [-X, AIR9.y1, X, AIR9.y1], 0, .7); }
      if (!b.off) { for (const y of [AIR9.y0, AIR9.y1]) for (const w of [[-X, y, -this.gate(T), y], [this.gate(T), y, X, y]]) bounce(T, b, w, 0, .94); if (knock(T, s, b, .92)) { T.met = true; g.first = 0; } for (const q of this.keepers(T, T.clk)) { const k = { x: q[0], y: q[1], vx: 0, vy: 0, q: q[2], m: 1, fast: 1 }; if (knock(T, b, k, .9, 1) > 5) tell(T, "save9", q[0], q[1], 60); knock(T, s, k, .5, 1); }
        for (const w of [0, 1]) if (g.k[w]) { const k = { x: g.k[w][0], y: g.k[w][1], vx: 0, vy: 0, q: AIR9.bat, m: 1, fast: 1 }; if (knock(T, b, k, .9, 1) > 5) tell(T, "save9", k.x, k.y, 60); knock(T, s, k, .5, 1); }
        for (const q of T.L.posts || []) { bounce(T, b, [q[0], q[1], q[0], q[1]], q[2], .95); bounce(T, s, [q[0], q[1], q[0], q[1]], q[2], .7); } if (b.y < AIR9.y0 - 3 || b.y > AIR9.y1 + 3) { b.off = 1; s.goal = b.y < 0 ? 1 : 2; b.vx = b.vy = 0; tell(T, "goal9", b.x, b.y, 90, { w: s.goal }); } }
      T.rest(!s.vx && !s.vy && (b.off || !b.vx && !b.vy), dt, b.off ? .5 : .2);
    },
    finish(M, T, s) {
      const L = M.L, w = M.turn, b = T.b[0], r = { n: 0, goal: s.goal || 0, touch: b.x !== 0 || b.off ? 1 : 0 }; T.g.k[w] = L.duel ? [fix(s.x), fix(s.y)] : null;
      if (s.goal) { const u = s.goal === 1 ? 0 : 1; if (L.duel || !u) M.score[u]++; r.own = u !== w ? 1 : 0; r.n = r.own ? 0 : 1; if (!w && !r.own) M.points += 200; T.b = [this.puck(1 - w)]; T.g.k = [null, null]; }
      if (L.duel) { if (M.score[0] >= L.duel) M.over = "win"; else if (M.score[1] >= L.duel) M.over = "lose"; else if (M.count >= 29) M.over = M.score[0] > M.score[1] ? "win" : "lose"; else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r;
    },
    stars: M => M.L.duel ? byLead(M, 2, 3) : byThrows(M),
    value(t, T) { const s = t.saka, b = t.b[0], w = T.who; if (s.goal) return (s.goal === 1) === !w ? 9 : -8; return w ? (b.y - 17) * .02 : (17 - b.y) * .02; },
    idea(T, rnd) { const b = T.b[0], w = T.who, m = w ? -1 : 1, y0 = w ? -50 : 84, x = pickX(T, rnd), gy = w ? AIR9.y1 : AIR9.y0; let gx = (rnd() - .5) * 1.4 * this.gate(T); if (rnd() < .5) gx = (rnd() < .5 ? 2 : -2) * (AIR9.x - AIR9.puck) - gx; const d = len(gx - b.x, gy - b.y), R = AIR9.puck + AIR9.bat, hx = b.x - (gx - b.x) / d * R, hy = b.y - (gy - b.y) / d * R; return { x, ang: clamp(Math.atan2(hx - x, (y0 - hy) * m), -1.35, 1.35), pow: .35 + rnd() * .65, cur: 0 }; },
  };

  /* ---------- Лабиринт: the whole table is tilted. The сақа rolls that way for as long as it was pulled, then the table is level again. Into a hole: back to the last lamp ---------- */
  const TILT = { x: 30, y0: -40, y1: 80, r: 3.1 };
  GAMES.lab = {
    setup(T, L) { T.g = { p: [L.home.slice(), L.home.slice()], b: [L.home.slice(), L.home.slice()], k: [[], []] }; T.b = []; },
    walls: L => L.maze.concat([[-TILT.x, TILT.y0, TILT.x, TILT.y0], [-TILT.x, TILT.y1, TILT.x, TILT.y1], [-TILT.x, TILT.y0, -TILT.x, TILT.y1], [TILT.x, TILT.y0, TILT.x, TILT.y1]]),
    from: T => [T.g.p[T.who][0], T.g.p[T.who][1], .66], time: p => .35 + 1.15 * p, stops: () => 30,
    launch(T, s, ang, pow) { s.gx = sin(ang) * 72; s.gy = -cos(ang) * 72; s.tm = this.time(pow); s.vx = s.vy = 0; s.q = TILT.r; s.k = .66; s.w = 0; },
    aim9(L, k) { return k.length < (L.keys || []).length ? null : L.exit; },
    step(T, dt, s) {
      const L = T.L, k = T.g.k[T.who]; if (s.sunk) return T.rest(true, dt, .4); if (T.t < s.tm) { s.vx += s.gx * dt; s.vy += s.gy * dt; } else slow(s, 60, dt); slow(s, 9, dt); go(s, dt); for (const w of this.walls(L)) bounce(T, s, w, .8, .25, null, len(s.vx, s.vy) < 14);
      (L.keys || []).forEach((q, i) => { if (!k.includes(i) && len(q[0] - s.x, q[1] - s.y) < 5) { k.push(i); T.g.b[T.who] = [q[0], q[1]]; tell(T, "key9", q[0], q[1], 40, { n: k.length }); } }); for (const h of L.pits || []) if (len(h[0] - s.x, h[1] - s.y) < h[2] - .8) { s.sunk = 1; s.hole9 = 1; s.x = h[0]; s.y = h[1]; s.vx = s.vy = 0; tell(T, "hole9", h[0], h[1], 60); return; }
      if (k.length >= (L.keys || []).length && len(L.exit[0] - s.x, L.exit[1] - s.y) < 4.4) { s.sunk = 1; s.home9 = 1; s.vx = s.vy = 0; tell(T, "exit9", s.x, s.y, 80); return; } T.rest(T.t > s.tm && !s.vx && !s.vy, dt, .15);
    },
    finish(M, T, s) { const L = M.L, w = M.turn, g = T.g, r = { n: s.home9 ? 1 : 0, hole9: s.hole9 || 0, keys: g.k[w].length }; g.p[w] = s.hole9 ? g.b[w].slice() : [fix(s.x), fix(s.y)]; if (!w) M.points += r.n * 400; M.score[w] = g.k[w].length + r.n; if (L.duel) { if (r.n) M.over = w ? "lose" : "win"; else if (M.count >= 59) M.over = "lose"; else M.turn = 1 - w; } else { M.throws--; if (r.n) M.over = "win"; else if (M.throws < 1) M.over = "lose"; } return r; },
    stars: M => M.L.duel ? M.count <= 14 ? 3 : M.count <= 22 ? 2 : 1 : M.throws >= (M.L.good || 6) ? 3 : M.throws >= (M.L.good || 6) / 2 ? 2 : 1,
    /* how far it is to roll from every square to a target, for the opponent and the tests */
    map(L, tx, ty) { const key = tx + "," + ty; L.maps9 = L.maps9 || new Map(); if (L.maps9.has(key)) return L.maps9.get(key); const c = 3, W = 21, H = 41, f = Array(W * H).fill(999), ok = (x, y) => !this.walls(L).some(w => near(x, y, w[0], w[1], w[2], w[3]) < TILT.r + .6) && !(L.pits || []).some(h => len(h[0] - x, h[1] - y) < h[2] + .6), id = (x, y) => clamp(Math.round((x + 30) / c), 0, W - 1) + W * clamp(Math.round((y + 40) / c), 0, H - 1), q = [id(tx, ty)]; f[q[0]] = 0; for (let n = 0; n < q.length; n++) { const i = q[n] % W, j = (q[n] - i) / W; for (const [a, b] of DIR) { const u = i + a, v = j + b, e = u + v * W; if (u < 0 || v < 0 || u >= W || v >= H || f[e] < 999 || !ok(u * c - 30, v * c - 40)) continue; f[e] = f[q[n]] + 1; q.push(e); } } const get = (x, y) => { let m = 999; const i = Math.round((x + 30) / c), j = Math.round((y + 40) / c); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (i + a >= 0 && i + a < W && j + b >= 0 && j + b < H) m = Math.min(m, f[i + a + W * (j + b)]); return m; }; L.maps9.set(key, get); return get; },
    left(T, x, y, k) { const L = T.L; let d = 0; const rest = (L.keys || []).map((q, i) => [q, i]).filter(q => !k.includes(q[1])).map(q => q[0]).concat([L.exit]); let px = x, py = y; for (const q of rest) { d += this.map(L, q[0], q[1])(px, py); px = q[0]; py = q[1]; } return d; },
    value(t, T) { const s = t.saka, k = t.g.k[T.who]; if (s.home9) return 500; const q = s.hole9 ? t.g.b[T.who] : [s.x, s.y]; return -this.left(T, q[0], q[1], k) - (s.hole9 ? 3 : 0); },
    idea(T, rnd) { return { x: 0, ang: rnd() < .5 ? (Math.floor(rnd() * 4) - 1) * PI / 2 : (rnd() * 2 - 1) * PI, pow: .02 + rnd() * .98, cur: 0 }; },
  };

  /* ---------- Вдвоём: you throw into the ring, and from where the сақа stops, the friend throws it on at the nearest asyk by herself. What is out of the ring at the end has got its colour back ---------- */
  const DUO = { y: 12, r: 30, q: 3.4 };
  GAMES.birge = {
    setup(T, L) { T.g = { s: 0 }; T.b = L.ring9.map((q, i) => ({ id: i, x: q[0], y: q[1], vx: 0, vy: 0, q: DUO.q, m: 1, e: 1, f: i % 4, silver: q[2] || 0, a: i * 1.3 })); },
    from: (T, x) => [x, T.L.line, .96], speed: (T, p) => 60 + 130 * p, stops: () => 60,
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = 4; s.m = 2; s.k = .96; s.w = 5; s.ph = 0; s.wt = 0; },
    out: b => len(b.x, b.y - DUO.y) > DUO.r + 1, next(T, s) { let o = null, d = 1e9; for (const b of T.b) if (!this.out(b)) { const e = len(b.x - s.x, b.y - s.y) - (b.silver && T.b.every(q => q === b || this.out(q)) ? 99 : 0); if (e < d) { d = e; o = b; } } return o; },
    step(T, dt, s) {
      const all = T.b; slow(s, 78, dt); go(s, dt); for (const b of all) if (b.vx || b.vy) { slow(b, 88, dt); go(b, dt); }
      for (const b of all) if (Math.abs(b.x - s.x) < 9 && Math.abs(b.y - s.y) < 9) knock(T, s, b, .55); for (let i = 0; i < all.length; i++) if (all[i].vx || all[i].vy) for (let j = 0; j < all.length; j++) if (j !== i && Math.abs(all[i].x - all[j].x) < 8) knock(T, all[i], all[j], .55);
      for (const b of [s].concat(all)) { if (b.x > 33 - b.q) { b.x = 33 - b.q; b.vx = -.4 * Math.abs(b.vx); } if (b.x < b.q - 33) { b.x = b.q - 33; b.vx = .4 * Math.abs(b.vx); } if (b.y < -46) { b.y = -46; b.vy = .4 * Math.abs(b.vy); } }
      const calm = !s.vx && !s.vy && all.every(b => !b.vx && !b.vy); if (calm && !s.ph) { s.wt += dt; if (s.wt > .55) { s.ph = 1; s.n1 = all.filter(b => this.out(b)).length; const b = this.next(T, s); if (b) { const d = len(b.x - s.x, b.y - s.y), v = T.L.her || 90; s.vx = (b.x - s.x) / d * v; s.vy = (b.y - s.y) / d * v; tell(T, "hers", s.x, s.y, 40, { id: b.id }); } } return; }
      T.rest(calm, dt, .25);
    },
    finish(M, T, s) { const L = M.L, l = T.b.filter(b => this.out(b)), k = l.length, r = { n: k, mine9: s.n1 || 0, hers: k - (s.n1 || 0) }; let back = 0; for (const b of l) if (b.silver && (T.b.length > l.length || !this.byHer(T, s, b))) { back = 1; b.x = b.hx === undefined ? 0 : b.hx; b.y = DUO.y; b.keep = 1; } r.out9 = T.b.filter(b => this.out(b)).map(b => ({ x: fix(b.x), y: fix(b.y), a: b.a, f: b.f, id: b.id, silver: b.silver })); T.b = T.b.filter(b => !this.out(b)); if (back) r.back = 1; r.n = k - back; M.score[0] += r.n; M.points += r.n * 60; M.throws--; M.end(M.score[0] >= M.need); return r; },
    byHer: (T, s, b) => s.n1 !== undefined && T.b.filter(q => q !== b && len(q.x, q.y - DUO.y) <= DUO.r + 1).length === 0,
    stars: byThrows, value(t) { return t.b.filter(b => this.out(b)).length; },
    idea(T, rnd) { const l = T.b, b = l[Math.floor(rnd() * l.length)] || { x: 0, y: 0 }, x = pickX(T, rnd); return { x, ang: aimAt(x, T.L.line, b.x + (rnd() - .5) * 5, b.y), pow: .1 + rnd() * .9, cur: 0 }; },
  };

  Object.assign(A.games, { DUST, WALL, COIL, DIR, BOX9, AIR9, TILT, DUO });
/*levels*/
  for (const k of ["gnash", "gkirp", "gjyl", "gkran", "ghok", "glab", "gbirge"]) SURF[k] = { mu: 100, sakaMu: 60, e: .5 };
  const rows = (ys, xs, hp = []) => ys.flatMap((y, j) => xs.map(x => [x, y, hp[j] || 1])), five = [-22, -11, 0, 11, 22], six = [-22, -13.2, -4.4, 4.4, 13.2, 22];
  put("gnash", "nash", { wide: 24, step: 4, sharp: 0, limit: 1200 }, [
    { name: "Первая пыль", rows: rows([-34, -24], five), need: 10, throws: 5, fall: 9, tip: "Сақа скользит понизу. Тапайте, и она пускает искры вверх" },
    { name: "Плотный ряд", rows: rows([-36, -27, -18], five, [1, 1, 2]), need: 20, throws: 7, fall: 8, tip: "Передний ряд плотный: по две искры на каждую" },
    { name: "Туча", boss: 1, rows: [[0, -28, 14, 1], [-20, -10], [-7, -10], [7, -10], [20, -10]], need: 18, throws: 7, fall: 7, tip: "Рассейте тучу, и мелкая пыль улетит за ней" },
    { name: "Пылинка", foe: "Пылинка", duel: 1, sd: 3, tries: 2, slip: .4, rows: rows([-34, -24, -14, -4], five), tip: "Кто рассеет больше пыли" },
  ]);
  const wall = (l, y0, xs = six) => l.flatMap((q, j) => [...q].map((c, i) => c === "." ? null : [xs[i] * 1.14, y0 + j * 6.4, c === "#" ? 9 : +c === 5 ? 1 : +c, c === "5" ? 1 : 0]).filter(Boolean));
  put("gkirp", "kirp", { wide: 20, step: 4, sharp: .15, limit: 7200 }, [
    { name: "Стенка", wall: wall(["111111", "111111", ".1111."], -30), need: 16, throws: 5, tip: "Сақа отскакивает от войлока. Зажмите экран и ведите палец, войлок поедет за ним" },
    { name: "Двойной обжиг", wall: wall(["1.22.1", "122221", ".2222.", "1.11.1"], -32), need: 16, throws: 7, tip: "Тёмные кирпичи бьются со второго раза" },
    { name: "Четыре окна", gold: 1, wall: wall(["511115", "1#11#1", "11#1#1".replace("#1#", "1#1"), "5.11.5"], -32), need: 4, throws: 6, tip: "Разбейте четыре светлых окна. Чёрные кирпичи не бьются" },
    { name: "Кірпіш", foe: "Кірпіш", duel: 1, sd: 2, tries: 3, slip: .3, wall: wall(["112211", "121121", "112211", "111111"], -34), tip: "Стена одна на двоих. Кто разобьёт больше" },
  ]);
  put("gjyl", "jyl", { wide: 24, step: 8, sharp: 0, limit: 8900 }, [
    { name: "Первый хвост", need: 12, throws: 4, tip: "Сақа бежит сама. Зажмите экран и ведите палец туда, куда ей повернуть" },
    { name: "Камни на пути", need: 14, throws: 4, stones: [[2, 4], [2, 5], [2, 6], [6, 4], [6, 5], [6, 6], [4, 9], [4, 10]], tip: "Камни стоят внутри. Планируйте поворот заранее" },
    { name: "Без стен", wrap: 1, need: 18, throws: 4, stones: [[4, 6], [4, 7], [4, 8]], tip: "Стен нет: ушли за край и вышли с другой стороны" },
    { name: "Гирлянда", foe: "Гирлянда", duel: 3, sd: 1, tries: 1, slip: .8, tip: "По три забега. Кто соберёт больше ламп" },
  ]);
  put("gkran", "kran", { wide: 24, step: 4, sharp: .3, limit: 2400 }, [
    { name: "Первый приз", toys: [[-16, -18, 0, 6], [12, -22, 1, 6], [0, 2, 2, 6], [-18, 24, 3, 6], [18, 18, 4, 6], [2, 38, 5, 6]], need: 3, throws: 6, tip: "Крюк едет сам. Тапните, когда он над призом" },
    { name: "Карусель", disk: [0, 10, .5], toys: [[0, -16, 0], [22, 2, 1], [14, 30, 2], [-14, 30, 3], [-22, 2, 4], [0, 10, 5]], need: 4, throws: 8, tip: "Призы едут по кругу. Опускается крюк не сразу, тапайте чуть раньше" },
    { name: "Пустые коробки", toys: [[-20, -20, 0, 4.2], [0, -24, 9, 5, 0], [20, -18, 1, 4.2], [-9, -3, 9, 5, 0], [11, 0, 2, 4.2], [-20, 16, 9, 5, 0], [0, 18, 3, 4.2], [21, 20, 9, 5, 0], [-10, 38, 4, 4.2], [13, 40, 9, 5, 0]], need: 4, throws: 7, tip: "Серые коробки пустые. Берите только подарки, и за середину" },
    { name: "Крюк", foe: "Крюк", duel: 4, sd: 2, tries: 3, disk: [0, 10, -.4], toys: [[0, -18, 0, 4.6, 2], [18, -8, 1], [25, 12, 2], [16, 32, 3], [0, 40, 4], [-16, 32, 5], [-25, 12, 6], [-18, -8, 7], [0, 10, 8, 4, 3]], tip: "Кто первым соберёт четыре. В середине приз за три" },
  ]);
  put("ghok", "hok", { wide: 24, step: 4, sharp: .3, limit: 3600 }, [
    { name: "Первая шайба", keep: [[6, -33, .7]], wide9: 19, need: 2, throws: 9, tip: "Сақа бьёт по шайбе, шайба летит в ворота. Трения почти нет" },
    { name: "Два вратаря", keep: [[9, -33, 1.1], [15, -16, .8, 1.6]], wide9: 14, need: 3, throws: 13, tip: "Вратари ездят каждый в своём ритме. Бейте в просвет или от борта" },
    { name: "Столбики", keep: [[8, -33, 1]], wide9: 14, posts: [[-14, -8, 2.6], [14, -8, 2.6], [0, -20, 2.6]], need: 3, throws: 14, tip: "От столбиков шайба отскакивает. Ищите путь через борт" },
    { name: "Шайба", foe: "Шайба", duel: 3, sd: 3, tries: 4, tip: "Где сақа остановится, там она и вратарь. До трёх голов" },
  ]);
  const H = (y, a, b) => [a, y, b, y], V = (x, a, b) => [x, a, x, b];
  put("glab", "lab", { free: 1, sharp: 0, limit: 1600 }, [
    { name: "Первый наклон", home: [-23, 72], exit: [23, -32], maze: [H(44, -30, 8), H(4, -8, 30)], throws: 22, good: 9, need: 1, tip: "Вы наклоняете весь стол, и сақа катится. Доведите её до выхода" },
    { name: "Ямы", home: [0, 72], exit: [0, -32], keys: [[-22, 24], [22, 24]], maze: [H(58, -12, 12), V(-12, 8, 58), V(12, 8, 58), H(-14, -30, -10), H(-14, 10, 30)], pits: [[-22, 48, 4], [22, 4, 4], [0, 22, 4.4], [-22, -4, 4]], throws: 26, good: 11, need: 3, tip: "Сначала две лампы, потом выход. Из ямы сақа вернётся к последней лампе" },
    { name: "Три поворота", home: [23, 72], exit: [0, 20], keys: [[-23, 72], [-23, -32], [23, -32]], maze: [H(60, -18, 30), V(-18, -18, 60), H(-18, -18, 18), V(18, -18, 42), H(42, -6, 18), V(-6, 0, 42)], pits: [[6, 72, 3.6], [-26, 20, 3.4], [2, -36, 3.4]], throws: 34, good: 12, need: 4, tip: "Дорога закручивается к середине. Наклоняйте понемногу" },
    { name: "Шарик", foe: "Шарик", duel: 1, sd: 8, tries: 5, home: [0, 72], exit: [0, -32], keys: [[0, 20]], maze: [H(58, -20, 20), H(34, -30, -10), H(34, 10, 30), H(6, -18, 18), H(-16, -30, -9), H(-16, 9, 30)], pits: [[-25, 44, 3.6], [25, 44, 3.6], [0, -6, 3.6]], tip: "Один лабиринт, две сақа, ход за ходом. Кто первым выйдет" },
  ]);
  const ring9 = (n, r, a0 = 0) => Array.from({ length: n }, (_, i) => [fix(r * cos(a0 + i * 2 * PI / n)), fix(DUO.y + r * sin(a0 + i * 2 * PI / n))]);
  put("gbirge", "birge", { wide: 24, step: 4, sharp: .3, limit: 3600 }, [
    { name: "Её первый бросок", ring9: ring9(6, 19), her: 95, need: 6, throws: 6, tip: "Где ваша сақа остановится, оттуда бросит она. Выбейте все асыки вдвоём" },
    { name: "Теперь дружно", ring9: ring9(8, 22).concat(ring9(4, 8, .8)), her: 110, need: 12, throws: 8, tip: "Асыков больше. Оставляйте сақа рядом с ними, дальше её ход" },
    { name: "Серебряный асык", ring9: [[0, 12, 1]].concat(ring9(7, 18)), her: 120, need: 8, throws: 7, tip: "Серебряный выбивают последним. Раньше срока он вернётся в середину" },
    { name: "Весь двор", ring9: ring9(12, 25).concat(ring9(7, 14, .4), [[0, 12, 1]]), her: 135, need: 20, throws: 12, tip: "Двадцать асыков на всех. Последний, серебряный, для неё" },
  ]);
/*levels end*/
  if (typeof module !== "undefined") require("./play5.js");
})(typeof module !== "undefined" ? module.exports : globalThis);
