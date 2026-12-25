/* Асық ату: the land of games, part two, the yard and the table: flicked draughts, noughts and crosses, dominoes, chess, pairs, the sea battle. The same rules of writing as in play.js */
(function (root) {
  "use strict";
  const A = typeof module !== "undefined" ? require("./engine.js").Asyk : root.Asyk, { GAMES, SURF, sin, cos, len } = A, { slow, go, tell, knock, bounce, still, aimAt, near, clamp, fix, pickX, PI, put } = A.toy;
  /* numbers that look like chance and are the same everywhere: from the seed of the match and a counter */
  const dice = (seed, n) => { let v = (Math.floor(seed) % 2147483646 + 2147483646) % 2147483646 + 1; v = v * 48271 % 2147483647; v = (v + n * 7919) % 2147483647 || 1; for (let i = 0; i < 3; i++) v = v * 48271 % 2147483647; return v / 2147483647; };
  const mix = (l, seed, n) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(dice(seed, n + i) * (i + 1)), q = l[i]; l[i] = l[j]; l[j] = q; } return l; };
  const powFor = (G, T, want) => { let p = 0; while (p < 1 && G.stops(T, p) < want) p += .01; return clamp(p, .02, 1); };

  /* ---------- Щелчки: draughts are flicked at draughts. The сақа is one of ours, whichever is chosen; whoever slides over the edge of the board is out ---------- */
  const TRAY = [30, -32, 68];
  GAMES.flick = {
    setup(T, L) { T.g = {}; const row = (l, own) => l.map((q, i) => ({ id: own * 20 + i, own, x: q[0], y: q[1], q: q[2] ? 4.9 : 4.1, m: q[2] ? 3.4 : 1, big: q[2] || 0, vx: 0, vy: 0, a: i * .7 })); T.b = row(L.mine, 0).concat(row(L.foes, 1)); },
    mine: (T, w) => T.b.filter(b => b.own === w && !b.off),
    /* x of a throw is a multiple of 4: it says which of the own pieces goes */
    pick(T, x) { const l = this.mine(T, T.who); return l.length ? l[((Math.round(x / 4) % l.length) + l.length) % l.length] : null; },
    from(T, x) { const b = this.pick(T, x); return b ? [b.x, b.y, .92] : [0, 60, .92]; }, speed: (T, p) => 22 + 200 * p, stops(T, p) { const v = this.speed(T, p); return v * v / 170; },
    launch(T, s, ang, pow) { const b = this.pick(T, T.last.x), v = this.speed(T, pow); if (b) { T.b = T.b.filter(q => q !== b); s.id = b.id; s.own = b.own; s.big = b.big; s.q = b.q; s.m = b.m; } else { s.q = 4.1; s.m = 1; s.own = T.who; } const f = s.big ? .72 : 1; s.vx = sin(ang) * v * f; s.vy = -cos(ang) * v * f; s.k = .92; s.w = 4; },
    step(T, dt, s) {
      const l = T.b.concat(s); for (const b of l) if (!b.off && (b.vx || b.vy)) { slow(b, 85, dt); go(b, dt); for (const w of T.L.walls || []) bounce(T, b, w, 1.6, .7); if (b.x > TRAY[0] || b.x < -TRAY[0] || b.y < TRAY[1] || b.y > TRAY[2]) { b.off = 1; b.vx *= .35; b.vy *= .35; tell(T, "drop", b.x, b.y, 50, { id: b.id, own: b.own }); } } else if (b.off && (b.vx || b.vy)) { slow(b, 85, dt); go(b, dt); }
      for (let i = 0; i < l.length; i++) if (!l[i].off) for (let j = i + 1; j < l.length; j++) if (!l[j].off) { const v = knock(T, l[i], l[j], .92); if (v && !T.met) { T.met = true; T.g.first = l[i].id; } }
      T.rest(still(l), dt, .15);
    },
    finish(M, T, s) {
      const L = M.L, w = M.turn, r = { n: 0, lost: 0 }; for (const b of T.b.concat(s)) if (b.off) { if (b.own === w) r.lost++; else r.n++; } T.b = T.b.filter(b => !b.off); if (!s.off) T.b.push({ id: s.id, own: s.own, x: s.x, y: s.y, q: s.q, m: s.m, big: s.big, vx: 0, vy: 0, a: fix(s.a) }); T.b.sort((a, b) => a.id - b.id);
      if (!w) M.points += r.n * 100; M.score[w] += r.n; const a = this.mine(T, w).length, b = this.mine(T, 1 - w).length;
      if (L.duel) { if (!w) M.score[1] += r.lost; else M.score[0] += r.lost; if (!b && a) M.over = w ? "lose" : "win"; else if (!a) M.over = w ? "win" : "lose"; else if (!(r.n && !r.lost)) M.turn = 1 - w; else r.bonus = true; }
      else { M.throws--; M.end(M.score[0] >= M.need); if (!M.over && !a) M.over = "lose"; } return r;
    },
    stars(M) { const L = M.L; if (!L.duel) return M.throws >= 2 ? 3 : M.throws >= 1 ? 2 : 1; const n = this.mine(M.T, 0).length; return n >= 3 ? 3 : n >= 2 ? 2 : 1; },
    value(t, T) { const w = T.who; let v = 0; for (const b of t.b.concat(t.saka)) { const mine = b.own === w; if (b.off) v += mine ? -2.4 : 3; else if (!mine) { const e = Math.min(TRAY[0] - b.x, b.x + TRAY[0], b.y - TRAY[1], TRAY[2] - b.y); v += Math.max(0, 12 - e) * .02; } } return v; },
    idea(T, rnd) { const w = T.who, l = this.mine(T, w), f = this.mine(T, 1 - w); if (!l.length || !f.length) return { x: 0, ang: 0, pow: .5, cur: 0 }; const i = Math.floor(rnd() * Math.min(13, l.length)), b = l[i], o = f[Math.floor(rnd() * f.length)]; return { x: (i > 6 ? i - l.length : i) * 4, ang: aimAt(b.x, b.y, o.x + (rnd() - .5) * 4, o.y + (rnd() - .5) * 4), pow: .35 + rnd() * .65, cur: 0 }; },
  };

  /* ---------- Крестики-нолики: chalk squares on the asphalt. The square where the сақа comes to rest gets the cross ---------- */
  const KERB = [33, -37];
  GAMES.ttt = {
    setup(T, L) { const n = L.n || 3; T.g = { c: Array(n * n).fill(0) }; for (const q of L.pre || []) T.g.c[q[0]] = q[1]; T.b = []; },
    /* the square under a point, -1 outside */
    size: L => 54 / (L.n || 3), cell(L, x, y) { const n = L.n || 3, z = this.size(L), c = Math.floor((x + 27) / z), r = Math.floor((y + 30) / z); return c >= 0 && c < n && r >= 0 && r < n ? r * n + c : -1; }, mid(L, i) { const n = L.n || 3, z = this.size(L); return [(i % n + .5) * z - 27, (Math.floor(i / n) + .5) * z - 30]; },
    lines(L) { if (this.key === L) return this.all; const n = L.n || 3, k = L.k || 3, o = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { const e = [c + a * (k - 1), r + b * (k - 1)]; if (e[0] >= 0 && e[0] < n && e[1] < n) o.push(Array.from({ length: k }, (_, i) => (r + b * i) * n + c + a * i)); } this.key = L; this.all = o; return o; },
    won(L, c, w) { return this.lines(L).find(l => l.every(i => c[i] === w)) || null; },
    /* the longest row of w that can still be finished */
    best(L, c, w) { let m = 0; for (const l of this.lines(L)) if (!l.some(i => c[i] === 3 - w)) m = Math.max(m, l.filter(i => c[i] === w).length); return m; },
    from: (T, x) => [x, T.L.line, 1], mu: 70, stops: (T, p) => 38 + 96 * p, speed(T, p) { return Math.sqrt(2 * this.mu * this.stops(T, p)); },
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = 3.6; s.m = 1; s.k = .96; s.w = 5; },
    step(T, dt, s) { slow(s, this.mu, dt); go(s, dt); for (const w of [[-KERB[0], 100, -KERB[0], KERB[1]], [KERB[0], 100, KERB[0], KERB[1]], [-KERB[0], KERB[1], KERB[0], KERB[1]]]) bounce(T, s, w, 0, .72); for (const q of T.L.posts || []) bounce(T, s, [q[0], q[1], q[0], q[1]], q[2], .8); T.rest(!s.vx && !s.vy, dt, .2); },
    /* the answer of the nought when it does not throw: it finishes its row, now and then it stops ours, or takes what the dice say */
    reply(T, c, n) { const L = T.L, free = c.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (!free.length) return -1; for (const w of dice(T.seed, n * 3 + 1) < (L.smart || .5) ? [2, 1] : [2]) for (const i of free) { c[i] = w; const y = this.won(L, c, w); c[i] = 0; if (y) return i; } return free[Math.floor(dice(T.seed, n * 3 + 2) * free.length)]; },
    finish(M, T, s) {
      const L = M.L, g = T.g, w = M.turn, i = this.cell(L, s.x, s.y), r = { n: 0, cell: i }; if (i >= 0 && !g.c[i]) { g.c[i] = w + 1; r.mark = 1; if (!w) M.points += 40; } else r.taken = i >= 0 ? 1 : 0, r.out = i < 0 ? 1 : 0; let line = this.won(L, g.c, w + 1), who = w;
      if (!L.duel) M.throws--; if (!line && L.auto) { const q = this.reply(T, g.c, M.shots); if (q >= 0) { g.c[q] = 2; r.reply = q; const z = this.won(L, g.c, 2); if (z) { line = z; who = 1; } } }
      if (line) { r.line = line; r.who = who; r.n = who === w ? 3 : 0; if (!who) M.points += 300; } const full = g.c.every(Boolean) || !line && !this.lines(L).some(l => !(l.some(q => g.c[q] === 1) && l.some(q => g.c[q] === 2)));
      if (L.duel) { if (line) M.score[who]++; if (M.score[who] >= L.duel) M.over = who ? "lose" : "win"; else { M.turn = 1 - w; if (line || full) { r.was = g.c.slice(); g.c = g.c.map(() => 0); r.fresh = 1; if (!line) r.draw = 1; } } return r; }
      M.score[0] = this.best(L, g.c, 1); if (line && !who) M.score[0] = M.need; if (line && who) M.over = "lose"; else { M.end(!!line); if (!M.over && full) { r.was = g.c.slice(); g.c = g.c.map(() => 0); for (const q of L.pre || []) g.c[q[0]] = q[1]; r.fresh = 1; r.draw = 1; M.score[0] = 0; } } return r;
    },
    value(t, T) { const L = T.L, w = T.who + 1, i = this.cell(L, t.saka.x, t.saka.y); if (i < 0) return -2; if (T.g.c[i]) return -1; const c = T.g.c.slice(); c[i] = w; if (this.won(L, c, w)) return 9; const b = this.best(L, c, w); c[i] = 3 - w; const stop = this.won(L, c, 3 - w) ? 5 : 0, [x, y] = this.mid(L, i), z = this.size(L) / 2; let ways = 0; for (const l of this.lines(L)) if (l.includes(i) && !l.some(q => T.g.c[q] === 3 - w)) ways += 1 + l.filter(q => T.g.c[q] === w).length; return stop + b * .5 + ways * .2 + (1 - Math.max(Math.abs(t.saka.x - x), Math.abs(t.saka.y - y)) / z) * .9; },
    idea(T, rnd) { const L = T.L, free = T.g.c.map((v, i) => v ? -1 : i).filter(i => i >= 0), [tx, ty] = this.mid(L, free[Math.floor(rnd() * free.length)] || 0), x = pickX(T, rnd); return { x, ang: aimAt(x, L.line, tx, ty) + (rnd() - .5) * .03, pow: powFor(this, T, len(tx - x, ty - L.line) + (rnd() - .5) * 4), cur: 0 }; },
  };

  /* ---------- Домино: the pieces stand on end and fall one over another. A piece falls only over its broad side, the way it was pushed ---------- */
  const TALL = 8.4, HALF = 3.3;
  /* pieces along a way of points, the same distance apart; every one stands across the way */
  const row = (T, q, id, more) => { const p = q.p, o = []; let left = 0; for (let i = 0; i + 1 < p.length; i++) { const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], d = len(dx, dy), ux = dx / d, uy = dy / d; let k = left; for (; k <= d + .001; k += 5.6) o.push([p[i][0] + ux * k, p[i][1] + uy * k, ux, uy]); left = k - d; } return o.map((z, i) => { const a = o[Math.max(0, i - 1)], b = o[Math.min(o.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = len(dx, dy) || 1; return Object.assign({ id: id + i, x: fix(z[0]), y: fix(z[1]), nx: fix(dx / d), ny: fix(dy / d), up: 1, t: 0, f: 0, v: (id + i) % 7, vx: 0, vy: 0 }, (q.red || []).includes(i) ? { red: 1 } : {}, more); }); };
  GAMES.domi = {
    build(T) { const L = T.L; T.b = []; (L.rows || []).forEach(q => { T.b = T.b.concat(row(T, q, T.b.length)); }); for (const m of L.ferry || []) T.b.push({ id: T.b.length, x: m[0], y: m[1], hx: m[0], hy: m[1], nx: m[2], ny: m[3], up: 1, t: 0, f: 0, v: 6, vx: 0, vy: 0, go: m.slice(4) }); },
    setup(T) { T.g = { left: [T.L.throws, T.L.throws] }; this.build(T); },
    from: (T, x) => [x, T.L.line, 1], speed: (T, p) => 70 + 110 * p, stops: () => 125,
    /* the piece that rides to and fro over the gap, until something pushes it */
    ride(T, b, clk) { const [dx, dy, w, ph] = b.go, k = sin(clk * w + (ph || 0)); return [b.hx + dx * k, b.hy + dy * k]; },
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = 3.6; s.m = 2; s.k = .96; s.w = 5; },
    push(T, b, vx, vy) { if (!b.up) return 0; const k = vx * b.nx + vy * b.ny; if (k < .3 && k > -.3) return 0; b.up = 0; b.f = k > 0 ? 1 : -1; b.t = .02; b.w = 1.6; tell(T, "tile", b.x, b.y, 40, { id: b.id, red: b.red }); return 1; },
    step(T, dt, s) {
      if (!s.sunk) { slow(s, 46, dt); go(s, dt); for (const w of [[-KERB[0], 100, -KERB[0], -40], [KERB[0], 100, KERB[0], -40], [-KERB[0], -40, KERB[0], -40]]) bounce(T, s, w, 0, .5); if (!s.vx && !s.vy) s.sunk = "stop"; }
      const moving = s.vx || s.vy; for (const b of T.b) if (b.up) {
        if (b.go) { const p = this.ride(T, b, T.clk); b.x = p[0]; b.y = p[1]; }
        if (moving) { const ox = s.x - b.x, oy = s.y - b.y, k = ox * b.nx + oy * b.ny, l = -ox * b.ny + oy * b.nx, e = s.q + .8; if (k < e && k > -e && l < HALF + 2.4 && l > -HALF - 2.4) { const v = len(s.vx, s.vy) || 1; if (this.push(T, b, s.vx / v, s.vy / v)) { s.vx *= .82; s.vy *= .82; T.met = true; } else if (!T.met && l * (-s.vx * b.ny + s.vy * b.nx) < 0) { const m = l > 0 ? 1 : -1; s.vx += -b.ny * m * 14; s.vy += b.nx * m * 14; s.vx *= .7; s.vy *= .7; tell(T, "rock", b.x, b.y, 40); } } }
      } else if (b.t < 1) {
        b.w += 26 * dt; b.t = Math.min(b.stop || 1, b.t + b.w * dt); const h = TALL * sin(Math.min(1, b.t) * 1.5708), dx = b.nx * b.f, dy = b.ny * b.f; if (!b.hit) for (const o of T.b) if (o.up) { const ox = o.x - b.x, oy = o.y - b.y, k = ox * dx + oy * dy, l = -ox * dy + oy * dx; if (k > .5 && k < h + .7 && l < HALF * 1.55 && l > -HALF * 1.55) this.push(T, o, dx, dy); }
      }
      T.rest((s.sunk || !moving) && T.b.every(b => b.up || b.t >= (b.stop || 1)), dt, .3);
    },
    finish(M, T, s) {
      const L = M.L, g = T.g, w = M.turn, down = T.b.filter(b => !b.up), red = down.some(b => b.red), r = { n: 0, k: down.length }; if (red) { r.red = 1; r.fresh = 1; M.score[0] = 0; this.build(T); } else { r.n = down.length; M.score[w] += r.n; if (!w) M.points += r.n * 10; T.b = T.b.filter(b => b.up); } const left = T.b.filter(b => !b.red).length;
      if (L.duel) { g.left[w]--; if (!left || !g.left[0] && !g.left[1]) M.over = M.score[0] > M.score[1] ? "win" : "lose"; else { M.turn = 1 - w; } } else { M.throws--; M.end(!left); } return r;
    },
    stars(M) { const L = M.L; if (!L.duel) return M.throws >= 2 ? 3 : M.throws >= 1 ? 2 : 1; const d = M.score[0] - M.score[1]; return d >= L.lead[1] ? 3 : d >= L.lead[0] ? 2 : 1; },
    value(t) { const d = t.b.filter(b => !b.up); return d.some(b => b.red) ? -3 : d.length / 3; },
    idea(T, rnd) { const l = T.b.filter(b => !b.red), b = l[Math.floor(rnd() * l.length)] || { x: 0, y: 0, nx: 0, ny: 1 }, x = pickX(T, rnd), m = rnd() < .5 ? 1 : -1; return { x, ang: aimAt(x, T.L.line, b.x + b.nx * m * 2 + (rnd() - .5) * 3, b.y + b.ny * m * 2), pow: .4 + rnd() * .6, cur: 0 }; },
  };

  /* ---------- Шахматы: every throw is a move. The сақа goes only the way its piece goes and stops in a square; whoever stands there is taken ---------- */
  const COLS = 6, ROWS = 9, SQ = 10, Y0 = -35, ST = [[0, -1], [0, 1], [-1, 0], [1, 0]], DG = [[-1, -1], [1, -1], [-1, 1], [1, 1]], JUMP = [[1, -2], [2, -1], [2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2]], DIRS = { R: ST, B: DG, Q: ST.concat(DG), N: JUMP, K: ST.concat(DG) };
  GAMES.chess = {
    setup(T, L) { T.g = { at: L.at.slice(), i: 0 }; T.b = L.foes.map((q, i) => ({ id: i, k: q[0], c: q[1], r: q[2], x: (q[1] + .5) * SQ - 30, y: (q[2] + .5) * SQ + Y0, vx: 0, vy: 0 })); },
    pos: (c, r) => [(c + .5) * SQ - 30, (r + .5) * SQ + Y0], kind(T, n = 0) { const l = T.L.seq; return l[(T.g.i + n) % l.length]; }, on: (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS,
    /* all squares a piece may go to from (c, r): [c, r, way, how many steps, who stands there] */
    ways(k, c, r, b, none) { const o = [], at = (x, y) => b.find(q => q.c === x && q.r === y && q !== none); DIRS[k].forEach((d, w) => { for (let n = 1; n < 9; n++) { const x = c + d[0] * n, y = r + d[1] * n; if (!this.on(x, y)) break; const q = at(x, y); o.push([x, y, w, n, q]); if (q || k === "N" || k === "K") break; } }); return o; },
    /* the squares the others watch: whoever stops there is taken */
    watched(T, b) { const s = {}; if (T.L.guard) for (const q of b) for (const z of q.k === "P" ? [-1, 1].map(m => [q.c + m, q.r + 1]).filter(z => this.on(z[0], z[1])) : this.ways(q.k, q.c, q.r, b, q)) s[z[0] + "," + z[1]] = 1; return s; },
    /* where a throw of this direction and strength ends */
    plan(T, ang, pow) { const [c, r] = T.g.at, k = this.kind(T), l = this.ways(k, c, r, T.b); if (!l.length) return null; const sx = sin(ang), sy = -cos(ang); let w = -1, top = -9; for (const z of l) { const d = DIRS[k][z[2]], v = (d[0] * sx + d[1] * sy) / len(d[0], d[1]); if (v > top) { top = v; w = z[2]; } } const q = l.filter(z => z[2] === w); return q[Math.min(q.length - 1, Math.floor(pow * 8.6 * .999))]; },
    from(T) { const p = this.pos(T.g.at[0], T.g.at[1]); return [p[0], p[1], .92]; }, stops: () => 40, speed: () => 100,
    launch(T, s, ang, pow) { const z = this.plan(T, ang, pow); s.k = .92; s.q = 3; s.w = 0; s.to = z ? this.pos(z[0], z[1]) : [s.x, s.y]; s.cell = z ? [z[0], z[1]] : T.g.at.slice(); s.prey = z && z[4] ? z[4].id : -1; s.t = 0; s.jump = this.kind(T) === "N" ? 1 : 0; const d = len(s.to[0] - s.x, s.to[1] - s.y); s.time = .22 + d / 130; s.vx = (s.to[0] - s.x) / s.time; s.vy = (s.to[1] - s.y) / s.time; },
    step(T, dt, s) { if (!s.there) { s.t += dt; go(s, dt); if (s.t >= s.time) { s.x = s.to[0]; s.y = s.to[1]; s.vx = s.vy = 0; s.there = 1; const b = T.b.find(q => q.id === s.prey); if (b) { b.out = 1; tell(T, "take", s.x, s.y, 80, { id: b.id, k: b.k }); } else tell(T, "set", s.x, s.y, 30); } } T.rest(!!s.there, dt, .3); },
    /* the king steps where nobody will reach him with the next piece, as far away as he can; when there is no such square he stays */
    flee(T, seed) { const K = T.b.find(b => b.k === "K"); if (!K) return 0; const [c, r] = T.g.at, k = this.kind(T), hit = (x, y) => { const o = T.b.filter(b => b !== K).concat({ c: x, r: y }); return this.ways(k, c, r, o).some(z => z[0] === x && z[1] === y); }, l = [[0, 0]].concat(DIRS.K).map(d => [K.c + d[0], K.r + d[1]]).filter(z => this.on(z[0], z[1]) && !(z[0] === c && z[1] === r) && !T.b.some(b => b !== K && b.c === z[0] && b.r === z[1]) && !hit(z[0], z[1])); if (!l.length) return 2; const v = z => this.ways("K", z[0], z[1], []).length + dice(seed, z[0] * 9 + z[1]) * 4; l.sort((a, b) => v(b) - v(a)); const q = l[0], p = this.pos(q[0], q[1]); if (q[0] === K.c && q[1] === K.r) return 1; K.c = q[0]; K.r = q[1]; K.x = p[0]; K.y = p[1]; return 1; },
    finish(M, T, s) {
      const L = M.L, g = T.g, r = { n: 0, cell: s.cell, was: g.at.slice() }; g.at = s.cell.slice(); g.i++; M.throws--; const q = T.b.find(b => b.id === s.prey); if (q) { T.b = T.b.filter(b => b !== q); r.n = 1; r.got1 = q.k; M.score[0]++; M.points += q.k === "K" ? 500 : 100; }
      if (T.L.guard && !s.free && this.watched(T, T.b)[g.at.join()] && M.score[0] < M.need) { r.caught = 1; g.at = L.at.slice(); g.i = 0; if (T.b.some(b => b.c === g.at[0] && b.r === g.at[1])) g.at = r.was; }
      M.end(M.score[0] >= M.need); if (!M.over && L.king) r.king = this.flee(T, T.seed + M.shots); return r;
    },
    /* how many moves are left from here at best: all the states of a level worked out once */
    left(L) { if (this.kl === L) return this.kt; const T = { L, b: L.foes.map((q, i) => ({ id: i, k: q[0], c: q[1], r: q[2] })), g: { at: [0, 0], i: 0 } }, N = L.foes.length, S = L.seq.length, D = new Map(), key = (c, r, i, m) => ((m * S + i) * ROWS + r) * COLS + c, next = (c, r, i, m) => { const b = T.b.filter((_, j) => m >> j & 1); return this.ways(L.seq[i], c, r, b).map(z => { const m2 = z[4] ? m & ~(1 << z[4].id) : m, w = m2 && this.watched(T, T.b.filter((_, j) => m2 >> j & 1))[z[0] + "," + z[1]]; return w ? [L.at[0], L.at[1], 0, m2] : [z[0], z[1], (i + 1) % S, m2]; }); }; const seen = [], ed = new Map(), st = [[L.at[0], L.at[1], 0, (1 << N) - 1]]; ed.set(key(...st[0]), []); while (st.length) { const q = st.pop(), k = key(...q); seen.push(k); if (!q[3]) { D.set(k, 0); continue; } for (const z of next(...q)) { const j = key(...z); if (!ed.has(j)) { ed.set(j, []); st.push(z); } ed.get(j).push(k); } } let f = [...D.keys()], d = 0; while (f.length) { d++; const o = []; for (const k of f) for (const p of ed.get(k)) if (!D.has(p)) { D.set(p, d); o.push(p); } f = o; } this.kl = L; this.kt = { D, key }; return this.kt; },
    value(t, T) {
      const L = T.L, s = t.saka, hit = s.prey >= 0; if (L.king) { if (hit) return 9; const o = T.copy(); o.g.at = s.cell.slice(); o.g.i++; const f = this.flee(o, T.seed + T.sn); return f === 2 ? 6 : -this.ways("K", o.b[0].c, o.b[0].r, []).length * .2 - len(s.cell[0] - o.b[0].c, s.cell[1] - o.b[0].r) * .1; }
      const { D, key } = this.left(L), m = T.b.reduce((a, b) => a | (b.id === s.prey ? 0 : 1 << b.id), 0), w = m && this.watched(T, T.b.filter(b => b.id !== s.prey))[s.cell.join()], k = w ? key(L.at[0], L.at[1], 0, m) : key(s.cell[0], s.cell[1], (T.g.i + 1) % L.seq.length, m), d = D.get(k); return d === undefined ? -9 : 9 - d;
    },
    idea(T, rnd) { return { x: 0, ang: rnd() * 2 * PI - PI, pow: .02 + rnd() * .96, cur: 0 }; },
  };

  /* ---------- Память: cards lie face down. The сақа flies to a card and turns it over; two alike in a row are taken ---------- */
  const CW = 12.4, CH = 15.6;
  GAMES.mem = {
    setup(T, L) { T.g = { s: 0, open: [], seen: {} }; T.b = []; },
    /* the cards are dealt from the seed of the match, once */
    ready(M, T) { const L = M.L, g = T.g; if (M.count || g.s === M.seed && T.b.length) return; g.s = M.seed; g.open = []; g.seen = {}; const n = L.rows.reduce((a, b) => a + b, 0), k = L.same || 2, l = mix(Array.from({ length: n }, (_, i) => Math.floor(i / k)), M.seed, 11); let i = 0; T.b = []; L.rows.forEach((c, r) => { for (let x = 0; x < c; x++, i++) T.b.push({ id: i, c: l[i], x: fix((x - (c - 1) / 2) * (CW + 2.2)), y: fix((r - (L.rows.length - 1) / 2) * (CH + 2.2) + 8), up: 0, vx: 0, vy: 0 }); }); if (L.peek) for (const b of T.b) g.seen[b.id] = 1; },
    from: (T, x) => [x, T.L.line, 1], reach: (T, p) => 28 + 100 * p, aim(T, x, ang, pow) { const d = this.reach(T, pow); return [x + sin(ang) * d, T.L.line - cos(ang) * d]; },
    under(T, x, y) { return T.b.find(b => x > b.x - CW / 2 - .6 && x < b.x + CW / 2 + .6 && y > b.y - CH / 2 - .6 && y < b.y + CH / 2 + .6) || null; },
    launch(T, s, ang, pow) { const p = this.aim(T, s.x, ang, pow), d = len(p[0] - s.x, p[1] - s.y), t = .4 + d / 420; s.to = [fix(p[0]), fix(p[1])]; s.vx = (p[0] - s.x) / t; s.vy = (p[1] - s.y) / t; s.q = 3; s.k = .9; s.fly = d; },
    step(T, dt, s) { if (!s.there) { s.fly -= len(s.vx, s.vy) * dt; go(s, dt); if (s.fly <= 0) { s.fly = 0; s.x = s.to[0]; s.y = s.to[1]; s.vx = s.vy = 0; s.there = 1; const b = this.under(T, s.x, s.y); if (b && !b.up) { b.up = 1; s.card = b.id; tell(T, "card", b.x, b.y, 40, { id: b.id }); } else tell(T, "miss1", s.x, s.y, 30); } } T.rest(!!s.there, dt, s.card === undefined ? .3 : .75); },
    finish(M, T, s) {
      const L = M.L, g = T.g, w = M.turn, r = { n: 0 }, k = L.same || 2; if (!L.duel) M.throws--; if (s.card === undefined) { r.miss = 1; if (L.duel && !g.open.length) M.turn = 1 - w; else if (!L.duel) M.end(false); return r; }
      const b = T.b.find(q => q.id === s.card); g.seen[b.id] = 1; g.open.push(b.id); r.card = b.id; const l = g.open.map(i => T.b.find(q => q.id === i)); let shut = false;
      if (l.some(q => q.c !== b.c)) shut = true; else if (l.length === k) { r.n = k; r.pair = g.open.slice(); T.b = T.b.filter(q => !l.includes(q)); g.open = []; M.score[w]++; if (!w) M.points += 150; }
      if (shut) { r.shut = g.open.slice(); for (const q of l) q.up = 0; g.open = []; if (L.swap) { const f = mix(T.b.filter(q => !l.includes(q)), T.seed, 40 + M.shots * 5); if (f.length > 1) { const [p, q] = f, x = p.x, y = p.y; p.x = q.x; p.y = q.y; q.x = x; q.y = y; r.swap = [p.id, q.id]; } } }
      if (L.duel) { if (!T.b.length) M.over = M.score[0] > M.score[1] ? "win" : "lose"; else if (shut) M.turn = 1 - w; else r.bonus = true; } else M.end(M.score[0] >= M.need); return r;
    },
    value(t, T) { const s = t.saka; if (s.card === undefined) return -5; const g = T.g, b = T.b.find(q => q.id === s.card), o = g.open.map(i => T.b.find(q => q.id === i)); if (o.length) return o[0].c === b.c && (g.seen[b.id] || g.wise) ? 9 : g.seen[b.id] ? -1 : 1; const mates = T.b.filter(q => q !== b && q.c === b.c && g.seen[q.id]).length; return g.seen[b.id] ? mates >= (T.L.same || 2) - 1 ? 5 : -.5 : 2; },
    idea(T, rnd) { const b = T.b[Math.floor(rnd() * T.b.length)], x = pickX(T, rnd), D = len(b.x - x, b.y - T.L.line); return { x, ang: aimAt(x, T.L.line, b.x, b.y), pow: clamp((D - 28) / 100, .02, 1), cur: 0 }; },
  };

  /* ---------- Морской бой: the ships are hidden. A torpedo runs straight on until it meets one, and the way behind it is known to be empty ---------- */
  const SEA = [7, 6, 8.6, -34], BAY = [7, 4, 8.6, 32];
  const ships = (seed, n, sizes, w, h) => { const o = [], busy = {}; sizes.forEach((z, i) => { for (let k = 0; k < 400; k++) { const v = dice(seed, n + i * 401 + k) < (h < 5 ? .25 : .45), x = Math.floor(dice(seed, n + i * 401 + k + 50) * (w - (v ? 0 : z - 1))), y = Math.floor(dice(seed, n + i * 401 + k + 90) * (h - (v ? z - 1 : 0))), c = Array.from({ length: z }, (_, j) => v ? [x, y + j] : [x + j, y]); if (c.some(q => busy[q])) continue; for (const q of c) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) busy[[q[0] + a, q[1] + b]] = 1; o.push({ c, hit: c.map(() => 0), v: v ? 1 : 0 }); break; } }); return o; };
  GAMES.sea = {
    setup(T) { T.g = { s: 0, f: [[], []], seen: [{}, {}] }; T.b = []; },
    ready(M, T) { const L = M.L, g = T.g; if (M.count || g.s === M.seed && g.f[1].length) return; g.s = M.seed; g.f = [L.duel ? ships(M.seed, 9000, L.bay, BAY[0], BAY[1]) : [], ships(M.seed, 100, L.fleet, SEA[0], SEA[1])]; g.seen = [{}, {}]; },
    /* w: whose torpedo; it looks into the water of the other one */
    grid: w => w ? BAY : SEA, from: (T, x) => T.who ? [x, -44, .86] : [x, T.L.line, .86], speed: (T, p) => 70 + 40 * p, stops: () => 200,
    launch(T, s, ang, pow) { const v = this.speed(T, pow), m = T.who ? -1 : 1; s.vx = sin(ang) * v; s.vy = -cos(ang) * v * m; s.q = 2.4; s.k = .86; s.w = 0; s.lane = []; s.last = ""; s.turns = 0; },
    step(T, dt, s) {
      if (!s.sunk) {
        go(s, dt); const [n, m, z, y0] = this.grid(T.who); for (const q of T.L.rocks || []) if (bounce(T, s, [q[0], q[1], q[0], q[1]], q[2], .99) && ++s.turns > 8) s.sunk = 1;
        const c = Math.floor((s.x + n * z / 2) / z), r = Math.floor((s.y - y0) / z), k = c + "," + r; if (c >= 0 && c < n && r >= 0 && r < m && k !== s.last) { s.last = k; let f = null; for (const q of T.g.f[T.who ? 0 : 1]) q.c.forEach((p, i) => { if (p[0] === c && p[1] === r && !q.hit[i]) f = [q, i]; }); if (f) { f[0].hit[f[1]] = 1; s.sunk = 1; s.hit = k; const p = [(c + .5) * z - n * z / 2, (r + .5) * z + y0]; s.pit = p; tell(T, "boom", p[0], p[1], 120, { down: f[0].hit.every(Boolean) ? 1 : 0 }); if (f[0].hit.every(Boolean)) s.down = 1; } else s.lane.push(k); }
        if (s.x > 37 || s.x < -37 || s.y < -48 || s.y > 98) { s.sunk = 1; s.gone = 1; } s.vx0 = s.vx; if (s.sunk) s.vx = s.vy = 0;
      }
      T.rest(!!s.sunk, dt, s.hit ? .5 : .2);
    },
    finish(M, T, s) {
      const L = M.L, g = T.g, w = M.turn, o = w ? 0 : 1, r = { n: 0 }; for (const k of s.lane) g.seen[w][k] = 1; if (s.hit) { g.seen[w][s.hit] = 2; r.n = 1; M.score[w]++; if (!w) M.points += 100; if (s.down) { r.down = 1; if (!w) M.points += 100; } } const all = g.f[o].every(q => q.hit.every(Boolean));
      if (L.duel) { if (all) M.over = w ? "lose" : "win"; else M.turn = 1 - w; } else { M.throws--; M.end(all); }
      if (L.sail && !M.over) { const f = g.f[1], free = (c, me) => c[0] >= 0 && c[0] < SEA[0] && !f.some(q => q !== me && q.c.some(p => p[0] === c[0] && p[1] === c[1])); for (const q of f) if (!q.v && !q.hit.every(Boolean)) { if (q.d === undefined) q.d = dice(T.seed, q.c[0][0] + 7 * q.c[0][1]) < .5 ? -1 : 1; for (const d of [q.d, -q.d]) { const c = q.c.map(p => [p[0] + d, p[1]]); if (c.every(p => free(p, q))) { q.c.forEach((p, i) => { if (q.hit[i]) delete g.seen[0][p.join()]; }); q.c = c; q.c.forEach((p, i) => { if (q.hit[i]) g.seen[0][p.join()] = 2; else delete g.seen[0][p.join()]; }); q.d = d; r.sail = 1; for (let x = 0; x < SEA[0]; x++) { const k = x + "," + c[0][1]; if (g.seen[0][k] === 1) delete g.seen[0][k]; } break; } } } }
      return r;
    },
    stars(M) { const L = M.L; if (!L.duel) return M.throws >= 3 ? 3 : M.throws >= 1 ? 2 : 1; const n = M.T.g.f[0].filter(q => !q.hit.every(Boolean)).length; return n >= 2 ? 3 : n ? 2 : 1; },
    /* nobody may see the ships beforehand: a throw is worth what it finds out, and more beside a square that is hit already */
    value(t, T) { const w = T.who, seen = T.g.seen[w], [n, m] = this.grid(w), f = T.g.f[w ? 0 : 1], done = {}; for (const q of f) if (q.hit.every(Boolean)) for (const p of q.c) done[p.join()] = 1; let v = 0, far = 1; for (const k of t.saka.lane.concat(t.saka.hit || [])) { if (seen[k]) continue; const [c, r] = k.split(",").map(Number); let q = 1; for (const [a, b] of ST) { const e = (c + a) + "," + (r + b); if (seen[e] === 2 && !done[e]) q += 5; } v += q * far; far *= .8; } return v; },
    idea(T, rnd) { const w = T.who, [n, m, z, y0] = this.grid(w), x = pickX(T, rnd), y = this.from(T, x)[1], c = [(Math.floor(rnd() * n) + .5) * z - n * z / 2, (Math.floor(rnd() * m) + .5) * z + y0], a = aimAt(0, 0, c[0] - x, -Math.abs(c[1] - y)); return { x, ang: a, pow: .3 + rnd() * .5, cur: 0 }; },
  };

  Object.assign(A.toy, { dice, mix });
  Object.assign(A.games, { TRAY, KERB, TALL2: TALL, HALF, COLS, ROWS, SQ, Y0, DIRS, CW, CH, SEA, BAY });
/*levels*/
  for (const k of ["gflick", "gttt", "gdomi", "gchess", "gmem", "gsea"]) SURF[k] = { mu: 100, sakaMu: 60, e: .5 };
  put("gflick", "flick", { free: 1, pick: 1, sharp: .22, limit: 2400 }, [
    { name: "Первый щелчок", mine: [[-20, 58], [-10, 58], [0, 58], [10, 58], [20, 58]], foes: [[-20, -22], [-10, -14], [0, -22], [10, -14], [20, -22]], need: 5, throws: 7, tip: "Щёлкайте своими шашками по чужим. Кто съехал с доски, выбыл" },
    { name: "Дамки", mine: [[-15, 58], [-5, 58], [5, 58], [15, 58], [0, 48, 1]], foes: [[-18, -20], [18, -20], [-7, -8, 1], [7, -8, 1], [0, 8]], need: 5, throws: 8, tip: "Дамка тяжелее. Её двигает только сильный щелчок, зато и бьёт она крепче" },
    { name: "Книжная стена", mine: [[-20, 58], [-10, 58], [0, 58], [10, 58], [20, 58]], foes: [[-20, -20], [-8, -24], [8, -24], [20, -20], [0, 2]], walls: [[-20, 18, -9.5, 18], [9.5, 18, 20, 18]], need: 5, throws: 10, tip: "Книги не сдвинуть. Проходите между ними или бейте от корешка" },
    { name: "Шашка", foe: "Шашка", duel: 1, sd: 1.6, tries: 6, mine: [[-22, 58], [-11, 58], [0, 58], [11, 58], [22, 58], [0, 46, 1]], foes: [[-22, -22], [-11, -22], [0, -22], [11, -22], [22, -22], [0, -10, 1]], tip: "Сбили чужую и не потеряли свою, щёлкаете ещё раз" },
  ]);
  put("gttt", "ttt", { wide: 16, sharp: .3, limit: 2400 }, [
    { name: "Три в ряд", pre: [[4, 2], [2, 2]], need: 3, throws: 7, tip: "Где сақа остановится, там и крестик. Поставьте три в ряд" },
    { name: "Четыре в ряд", n: 4, k: 4, pre: [[5, 2], [3, 2], [12, 2]], need: 4, throws: 10, tip: "Клетки меньше, а ряд длиннее. От бордюра сақа отскакивает" },
    { name: "Нолик отвечает", auto: 1, smart: .45, need: 3, throws: 14, tip: "После каждого броска нолик ставит свой знак. Не дайте ему ряд" },
    { name: "Нолик", foe: "Нолик", duel: 2, sd: 2.3, tries: 5, lead: [1, 2], tip: "Нолик тоже бросает. Побеждает тот, кто первым соберёт два ряда" },
  ]);
  put("gdomi", "domi", { wide: 20, step: 4, sharp: .35, limit: 6000 }, [
    { name: "Падай, первая", rows: [{ p: [[-24, 52], [-24, 20], [-10, 6], [10, 6], [24, -8], [24, -26], [-20, -26]] }], need: 1, throws: 4, tip: "Толкните крайнюю кость, и ряд уложит сам себя" },
    { name: "Паром", rows: [{ p: [[-24, 50], [-24, 18], [-16.5, 9]] }, { p: [[8.5, 9], [22, 9], [25, 0], [25, -26], [-8, -26]] }], ferry: [[-4, 9, 1, 0, 9.5, 0, 1.3, 0]], need: 1, throws: 5, tip: "Кость на пароме ездит через разрыв. Толкните ряд вовремя" },
    { name: "Красная кость", rows: [{ p: [[-26, 46], [-26, -8], [-12, -26]] }, { p: [[26, 46], [26, -8], [12, -26]] }, { p: [[-8, 30], [8, 30]], red: [0, 1, 2] }, { p: [[0, 14], [0, -18]] }], need: 1, throws: 9, tip: "Красные кости не ронять. Упадёт хоть одна, и всё встанет заново" },
    { name: "Дупель", foe: "Дупель", duel: 1, throws: 5, sd: 2, tries: 5, lead: [8, 18], rows: [{ p: [[-27, 50], [-27, 8]] }, { p: [[27, 50], [27, 8]] }, { p: [[-16, 28], [16, 28]] }, { p: [[-24, -6], [-8, 8], [8, -8], [24, 6]] }, { p: [[-26, -26], [26, -26]] }, { p: [[0, 52], [0, 38]] }], tip: "Каждая упавшая кость даёт очко. У обоих по пять бросков" },
  ]);
  put("gchess", "chess", { free: 1, sharp: 0, limit: 1200 }, [
    { name: "Ход ладьи", seq: ["R"], at: [0, 8], foes: [["P", 0, 3], ["P", 4, 3], ["P", 4, 6], ["P", 2, 6], ["P", 2, 1]], need: 5, throws: 8, tip: "Ладья ходит прямо. Соберите все пешки" },
    { name: "Три фигуры", seq: ["R", "B", "N"], at: [2, 8], foes: [["P", 2, 4], ["P", 4, 2], ["P", 3, 6], ["P", 1, 1], ["P", 5, 5]], need: 5, throws: 11, tip: "Сақа по очереди ходит ладьёй, слоном и конём" },
    { name: "Под боем", seq: ["N"], guard: 1, at: [2, 8], foes: [["P", 4, 3], ["P", 3, 1], ["P", 2, 4], ["B", 1, 1]], need: 4, throws: 12, tip: "Красные клетки под боем. Встанете там, и сақа вернётся на старт" },
    { name: "Король", foe: "Король", king: 1, seq: ["Q", "R", "N", "B"], at: [2, 8], foes: [["K", 3, 1], ["P", 1, 2], ["P", 4, 3]], need: 1, throws: 14, tip: "Король шагает после каждого хода. Загоните его туда, откуда не уйти" },
  ]);
  put("gmem", "mem", { wide: 16, sharp: .12, limit: 1200 }, [
    { name: "Шесть пар", rows: [4, 4, 4], peek: 5, need: 6, throws: 20, tip: "Карты покажут на пять секунд. Запомните и собирайте пары" },
    { name: "Карты гуляют", rows: [4, 4, 4], peek: 5, swap: 1, need: 6, throws: 22, tip: "После ошибки две карты меняются местами. Следите, какие" },
    { name: "Тройки", rows: [4, 4, 4], same: 3, peek: 7, need: 4, throws: 21, tip: "Теперь нужны три одинаковые подряд" },
    { name: "Сорока", foe: "Сорока", duel: 1, rows: [3, 4, 4, 3], sd: .5, tries: 7, lead: [2, 4], tip: "Кто собрал пару, бросает ещё. Сорока помнит почти всё" },
  ]);
  put("gsea", "sea", { wide: 24, step: 4, sharp: .2, limit: 2400 }, [
    { name: "Торпеда", fleet: [3, 2, 2], need: 7, throws: 15, tip: "Корабли спрятаны в тумане. Найдите и потопите все" },
    { name: "Скалы", fleet: [3, 2, 2, 1], rocks: [[-13, 28, 3.6], [13, 28, 3.6]], need: 8, throws: 20, tip: "От скал торпеда отскакивает. Так можно зайти сбоку" },
    { name: "Конвой", fleet: [3, 2, 2], sail: 1, need: 7, throws: 20, tip: "Корабли, что стоят поперёк, после каждого пуска сдвигаются на клетку" },
    { name: "Капитан", foe: "Капитан", duel: 1, fleet: [3, 2, 2, 1], bay: [3, 2, 2, 1], sd: 2, tries: 2, tip: "Ваши корабли внизу. Капитан их тоже не видит" },
  ]);
/*levels end*/
})(typeof module !== "undefined" ? module.exports : globalThis);
