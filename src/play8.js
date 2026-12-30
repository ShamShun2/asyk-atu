/* Асық ату: the road of Ер Төстік, levels 553-572: beads on a string, two make one, the pattern on the felt, sun mirrors, the ice rink.
   The same rules of writing as in play.js and play6.js. In the duels here everybody has a board of his own: g.B holds both, T.who says whose turn it is */
(function (root) {
  "use strict";
  const A = typeof module !== "undefined" ? require("./engine.js").Asyk : root.Asyk, { GAMES, SURF, sin, cos, len, gauss } = A, { slow, go, tell, knock, bounce, clamp, fix, PI, put, dice9: dice, byThrows, byLead, pickX } = A.toy;
  const over = (M, a = M.score[0], b = M.score[1]) => a > b ? "win" : "lose", mine = T => T.g.B[T.L.duel ? T.who : 0], two = (L, f) => L.duel ? [f(0), f(1)] : [f(0)];
  /* the throw that flies and comes down exactly where it was sent */
  const FLY = { from: (T, x) => [x, T.L.line, 1], reach: (T, p) => 24 + 104 * p, stops: (T, p) => 24 + 104 * p, speed: () => 100 };
  const aim9 = (T, x, ang, pow) => { const d = 24 + 104 * pow; return [fix(x + sin(ang) * d), fix(T.L.line - cos(ang) * d)]; };

  /* ---------- Бусины: a bead thrown up sticks to the others; three of a kind next to each other fall, and all that hung on them ---------- */
  const BEAD = { w: 28, y0: -41, dx: 8, dy: 8.2, ky: .84, near: 7.1, rows: 11, v: 190, y: 82, stone: 9 };
  GAMES.monshaq = {
    at: (B, r, i) => [-BEAD.w + i * BEAD.dx + ((r + B.sh) & 1 ? BEAD.dx / 2 : 0), BEAD.y0 + r * BEAD.dy], cols: (B, r) => (r + B.sh) & 1 ? 7 : 8, get: (B, r, i) => B.c[r] && B.c[r][i] || 0,
    round(B, r, i) { const o = (r + B.sh) & 1 ? 0 : -1; return [[r, i - 1], [r, i + 1], [r - 1, i + o], [r - 1, i + o + 1], [r + 1, i + o], [r + 1, i + o + 1]].filter(q => q[0] >= 0 && q[1] >= 0 && q[1] < this.cols(B, q[0])); },
    setup(T, L) { T.g = { s: -1, B: two(L, () => ({ sh: 0, n: 0, c: L.rows9.map(r => r.slice()), q: [1, 2], add: 0, idle: 0 })) }; T.b = []; },
    left: B => B.c.reduce((n, r) => n + r.filter(Boolean).length, 0),
    /* the next bead is one of the colours that still hang there */
    next(T, B, w) { const k = [...new Set(B.c.flat().filter(c => c && c !== BEAD.stone))].sort(); return k.length ? k[Math.floor(dice(T.seed, w * 500 + B.n++) * k.length)] : 1; },
    ready(M, T) { const g = T.g; if (g.s !== M.seed) { g.s = M.seed; g.B.forEach((B, w) => { B.n = 0; B.q = [this.next(T, B, w), this.next(T, B, w)]; }); } g.out = []; },
    from: T => [0, BEAD.y, 1], speed: () => BEAD.v, stops: () => 120, reach: () => 0,
    launch(T, s, ang) { const B = mine(T); s.vx = sin(ang) * BEAD.v; s.vy = -cos(ang) * BEAD.v; s.q = 3.6; s.k = .9; s.w = 0; s.c9 = B.q[0]; s.n9 = 0; s.fell = []; },
    step(T, dt, s) {
      if (s.there) return T.rest(true, dt, s.fell.length ? .45 : .2); const B = mine(T); go(s, dt); for (const m of [-1, 1]) if (s.x * m > BEAD.w && s.vx * m > 0) { s.vx = -s.vx; s.x = m * BEAD.w; tell(T, "side9", s.x, s.y, 30); }
      let hit = s.y <= BEAD.y0; if (!hit) for (let r = 0; r < B.c.length && !hit; r++) { const y = BEAD.y0 + r * BEAD.dy; if (Math.abs(y - s.y) * BEAD.ky < BEAD.near) B.c[r].forEach((c, i) => { if (c) { const [x] = this.at(B, r, i); if (len(x - s.x, (y - s.y) * BEAD.ky) < BEAD.near) hit = true; } }); } if (!hit) { if (s.y > 100) s.there = 1; return T.rest(false, dt); }
      let best = null; for (let r = 0; r <= B.c.length; r++) for (let i = 0; i < this.cols(B, r); i++) { if (this.get(B, r, i) || r && !this.round(B, r, i).some(q => this.get(B, q[0], q[1]))) continue; const [x, y] = this.at(B, r, i), d = len(x - s.x, (y - s.y) * BEAD.ky); if (!best || d < best[0]) best = [d, r, i, x, y]; }
      const [, r, i, x, y] = best; while (B.c.length <= r) B.c.push([]); B.c[r][i] = s.c9; s.x = x; s.y = y; s.vx = s.vy = 0; s.there = 1; s.cell = [r, i]; tell(T, "stuck9", x, y, 40);
      const seen = {}, grow = (l, ok) => { const o = []; while (l.length) { const q = l.pop(), k = q[0] * 10 + q[1]; if (seen[k] || !ok(q)) continue; seen[k] = 1; o.push(q); l.push(...this.round(B, q[0], q[1])); } return o; }, same = grow([[r, i]], q => this.get(B, q[0], q[1]) === s.c9);
      const drop = (q, way) => { const [x, y] = this.at(B, q[0], q[1]); s.fell.push([x, y, B.c[q[0]][q[1]], way]); B.c[q[0]][q[1]] = 0; }; if (same.length >= 3) { for (const q of same) drop(q, 0); for (const k in seen) delete seen[k]; grow(B.c[0].map((c, i) => [0, i]).filter(q => B.c[0][q[1]]), q => this.get(B, q[0], q[1])); for (let r = 0; r < B.c.length; r++) for (let i = 0; i < B.c[r].length; i++) if (B.c[r][i] && !seen[r * 10 + i]) drop([r, i], 1); tell(T, "fall9", x, y, 70, { n: s.fell.length }); }
    },
    finish(M, T, s) {
      const L = M.L, w = M.turn, B = mine(T), n = s.fell.length, st = s.fell.filter(q => q[2] === BEAD.stone).length, r = { n, stones: st, fell: s.fell, down: 0 }; B.q = [B.q[1], this.next(T, B, w)]; while (B.c.length && !B.c[B.c.length - 1].some(Boolean)) B.c.pop(); B.idle = n ? 0 : B.idle + 1;
      if (L.push && B.idle >= L.push) { B.idle = 0; B.sh++; const m = L.cols9 || 4; B.c.unshift(Array.from({ length: this.cols(B, 0) }, (_, i) => 1 + Math.floor(dice(T.seed, 9000 + w * 500 + B.add * 10 + i) * m))); B.add++; r.down = 1; }
      M.score[w] += L.ask === "stones" ? st : n; if (!w) M.points += n * 25 * (n > 5 ? 2 : 1); if (B.c.length > BEAD.rows) { M.over = w ? "win" : "lose"; r.low = 1; return r; } const none = !this.left(B); if (L.duel) { if (none || M.score[w] >= L.duel) M.over = w ? "lose" : "win"; else if (M.count >= 47) M.over = over(M); else M.turn = 1 - w; } else { M.throws--; if (none && M.score[0] < M.need) M.score[0] = M.need; M.end(M.score[0] >= M.need); } return r;
    },
    stars: M => M.L.duel ? byLead(M, 6, 12) : byThrows(M), value(t, T) { const s = t.saka, B = mine(t); let near = 0; if (s.cell && !s.fell.length) near = GAMES.monshaq.round(B, s.cell[0], s.cell[1]).filter(q => GAMES.monshaq.get(B, q[0], q[1]) === s.c9).length * .4 - s.cell[0] * .05; return s.fell.length + s.fell.filter(q => q[2] === BEAD.stone).length * 4 + near; },
    idea(T, rnd) { return { x: 0, ang: (rnd() - .5) * 2.5, pow: .6, cur: 0 }; },
  };

  /* ---------- Два в одно: asyks with a number on them; two of the same that touch become one, a number bigger ---------- */
  const PAIR9 = { x: 31, y0: -42, y1: 47, size: v => 2.9 + .82 * v };
  GAMES.qosu = {
    setup(T, L) { T.g = { s: -1, B: two(L, () => ({ l: L.on.map((q, i) => ({ id: i, x: q[0], y: q[1], v: q[2] })), n: 0, id: 100, q: [1, 1] })) }; T.b = []; },
    piece: q => ({ id: q.id, x: q.x, y: q.y, vx: 0, vy: 0, v: q.v, q: PAIR9.size(q.v), m: .7 + q.v * .45, e: .5, a: q.id * 1.7 }), next(T, B, w) { const m = T.L.mix || [.62, .92], d = dice(T.seed, w * 500 + B.n++); return d < m[0] ? 1 : d < m[1] ? 2 : 3; },
    ready(M, T) { const g = T.g; if (g.s !== M.seed) { g.s = M.seed; g.B.forEach((B, w) => { B.n = 0; B.q = [this.next(T, B, w), this.next(T, B, w)]; }); } T.b = mine(T).l.map(q => this.piece(q)); },
    from: (T, x) => [x, T.L.line, 1], speed: (T, p) => 62 + 118 * p, stops: () => 90,
    launch(T, s, ang, pow) { const B = mine(T), v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.v = B.q[0]; s.q = PAIR9.size(s.v); s.m = .7 + s.v * .45; s.k = s.q / 3.5; s.w = 3; s.id = B.id; s.top = 0; s.n9 = 0; },
    step(T, dt, s) {
      const l = s.gone ? T.b : T.b.concat(s); for (const b of l) { if (b.vx || b.vy) { slow(b, 74, dt); go(b, dt); } const m = PAIR9.x - b.q; if (b.x > m) { b.x = m; b.vx = -.55 * Math.abs(b.vx); } if (b.x < -m) { b.x = -m; b.vx = .55 * Math.abs(b.vx); } if (b.y < PAIR9.y0 + b.q) { b.y = PAIR9.y0 + b.q; b.vy = .55 * Math.abs(b.vy); } }
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (a.gone || b.gone || Math.abs(a.x - b.x) > a.q + b.q || Math.abs(a.y - b.y) > a.q + b.q) continue; if (a.v === b.v && len(a.x - b.x, a.y - b.y) < a.q + b.q + .3) { b.gone = 1; const M9 = a.m + b.m; a.x = (a.x + b.x) / 2; a.y = (a.y + b.y) / 2; a.vx = (a.vx * a.m + b.vx * b.m) / M9; a.vy = (a.vy * a.m + b.vy * b.m) / M9; a.v++; a.q = PAIR9.size(a.v); a.m = .7 + a.v * .45; a.k = a.q / 3.5; a.pop = T.t; s.n9++; s.top = Math.max(s.top, a.v); if (b === s) { a.own = 1; s.x = a.x; s.y = a.y; } tell(T, "merge9", a.x, a.y, 50, { v: a.v, n: s.n9 }); } else knock(T, a, b, .55); }
      /* a grown one pushes its neighbours aside */
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (a.gone || b.gone) continue; const dx = b.x - a.x, dy = b.y - a.y, d = len(dx, dy), o = a.q + b.q - d; if (o > .02 && d > .01) { const k = o * .5 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } }
      if (T.b.some(b => b.gone)) T.b = T.b.filter(b => !b.gone); T.rest((s.gone ? T.b : T.b.concat(s)).every(b => !b.vx && !b.vy), dt, .2);
    },
    finish(M, T, s) {
      const L = M.L, w = M.turn, B = mine(T), l = s.gone ? T.b : T.b.concat(Object.assign({}, s)), out = l.filter(b => b.y > PAIR9.y1), r = { n: s.n9, top: s.top, out9: out.map(b => ({ x: fix(b.x), y: fix(b.y), v: b.v })) }; B.id++; B.l = l.filter(b => b.y <= PAIR9.y1).map(b => ({ id: b.id, x: fix(b.x), y: fix(b.y), v: b.v })); B.q = [B.q[1], this.next(T, B, w)]; const top = B.l.reduce((m, b) => Math.max(m, b.v), 0); r.all = B.l.length; if (!w) M.points += s.n9 * 40 + s.top * 10; M.score[w] = Math.max(M.score[w], top);
      if (L.full && B.l.length > L.full && !(M.score[0] >= M.need)) { M.over = "lose"; r.full = 1; return r; } if (L.duel) { if (w && M.count >= 2 * L.duel - 1) { const sum = q => q.l.reduce((n, b) => n + Math.pow(2, b.v), 0); r.tie = M.score[0] === M.score[1] ? 1 : 0; M.over = r.tie ? over(M, sum(T.g.B[0]), sum(T.g.B[1])) : over(M); } else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r;
    },
    stars: M => M.L.duel ? byLead(M, 1, 2) : byThrows(M),
    value(t, T) { const s = t.saka, l = s.gone ? t.b : t.b.concat(s); let k = s.n9 * 2 + s.top; for (const b of l) { if (b.y > PAIR9.y1) k -= 2; for (const o of l) if (o.id < b.id && o.v === b.v) k += Math.max(0, 1 - len(o.x - b.x, o.y - b.y) / 60) * .7; } return k; },
    idea(T, rnd) { const B = mine(T), x = pickX(T, rnd), same = T.b.filter(b => b.v === B.q[0]), l = same.length && rnd() < .75 ? same : T.b, b = l.length ? l[Math.floor(rnd() * l.length)] : { x: 0, y: 0 }; return { x, ang: Math.atan2(b.x - x, T.L.line - b.y) + (rnd() - .5) * .2, pow: .15 + rnd() * .8, cur: 0 }; },
  };

  /* ---------- Текемет: a throw comes down on a tile and turns it over with its neighbours. The picture has to become like the sample ---------- */
  const FELT9 = { y: 2, w: 60 };
  GAMES.tekemet = Object.assign({}, FLY, {
    size: L => FELT9.w / L.n9, mid(L, i) { const n = L.n9, c = this.size(L); return [(i % n - (n - 1) / 2) * c, FELT9.y + (Math.floor(i / n) - (n - 1) / 2) * c]; },
    turn(L, i) { const n = L.n9, x = i % n, y = Math.floor(i / n), o = []; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = x + a, q = y + b; if (p >= 0 && q >= 0 && p < n && q < n && !(L.lock || []).includes(q * n + p)) o.push(q * n + p); } return o; },
    setup(T, L) { const want = L.want.join("").split("").map(Number); T.g = { want, B: two(L, () => { const s = want.slice(); for (const i of L.press) for (const j of this.turn(L, i)) s[j] ^= 1; return { s, left: L.press.slice() }; }) }; T.b = []; },
    on(T, x, y) { const L = T.L, n = L.n9, c = this.size(L), i = Math.floor(x / c + n / 2), j = Math.floor((y - FELT9.y) / c + n / 2); return i < 0 || j < 0 || i >= n || j >= n ? -1 : j * n + i; },
    launch(T, s, ang, pow) { const p = aim9(T, s.x, ang, pow), d = len(p[0] - s.x, p[1] - s.y), t = .4 + d / 420; s.to = p; s.vx = (p[0] - s.x) / t; s.vy = (p[1] - s.y) / t; s.q = 3; s.k = .9; s.fly = d; s.w = 6; },
    step(T, dt, s) { if (!s.there) { s.fly -= len(s.vx, s.vy) * dt; go(s, dt); if (s.fly <= 0) { s.fly = 0; s.x = s.to[0]; s.y = s.to[1]; s.vx = s.vy = 0; s.there = 1; const i = this.on(T, s.x, s.y); s.i = i < 0 || (T.L.lock || []).includes(i) ? -1 : i; if (s.i >= 0) { const B = mine(T); s.flip = this.turn(T.L, i); for (const j of s.flip) B.s[j] ^= 1; B.left = B.left.includes(i) ? B.left.filter(q => q !== i) : B.left.concat(i); tell(T, "flip9", s.x, s.y, 60, { i, l: s.flip }); } else tell(T, i < 0 ? "miss1" : "lock9", s.x, s.y, 40); } } T.rest(!!s.there, dt, .55); },
    done9: (T, B) => B.s.every((v, i) => v === T.g.want[i]), good: (T, B) => B.s.filter((v, i) => v === T.g.want[i]).length,
    finish(M, T, s) { const L = M.L, w = M.turn, B = mine(T), ok = this.done9(T, B), r = { n: this.good(T, B), miss: s.i < 0 ? 1 : 0, done: ok ? 1 : 0 }; M.score[w] = r.n; if (!w) M.points += ok ? 400 : 20; if (L.duel) { if (ok) M.over = w ? "lose" : "win"; else if (M.count >= 2 * L.duel - 1) M.over = over(M); else M.turn = 1 - w; } else { M.throws--; M.end(ok); } return r; },
    stars: M => M.L.duel ? byLead(M, 3, 5) : byThrows(M), value(t) { const B = mine(t); return -B.left.length + (t.saka.i < 0 ? -.5 : 0); },
    idea(T, rnd) { const L = T.L, B = mine(T), l = B.left, i = l.length && rnd() < (T.who && L.wit || .9) ? l[Math.floor(rnd() * l.length)] : Math.floor(rnd() * L.n9 * L.n9), [x, y] = this.mid(L, i), x0 = pickX(T, rnd), dx = x + (rnd() - .5) * 4 - x0, dy = L.line - y - (rnd() - .5) * 4; return { x: x0, ang: Math.atan2(dx, dy), pow: clamp((len(dx, dy) - 24) / 104, .02, 1), cur: 0 }; },
  });

  /* ---------- Солнечные зеркала: a hit turns a mirror, and the ray goes another way. Cells of a grid; way: 0 up, 1 right, 2 down, 3 left ---------- */
  const SUN = { c: 12, x0: -30, y0: -40, dy: 14, nx: 6, ny: 6, r: 4.1 }, WAY = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  GAMES.aina = {
    pos: (c, r) => [SUN.x0 + c * SUN.c, SUN.y0 + r * SUN.dy],
    setup(T, L) { T.g = { B: two(L, () => ({ m: L.mirrors.map(q => q[2]) })) }; T.b = []; },
    /* where the light goes: the pieces of the ray and the hearths it reaches. "/" is 0, "\\" is 1 */
    ray(L, m) { const o = [], lit = [], todo = [L.sun.slice()], seen = {}; for (let k = 0; todo.length && k < 200; k++) { let [c, r, d] = todo.pop(); const line = [[c, r]]; for (;;) { const key = c + "," + r + "," + d; if (seen[key]) break; seen[key] = 1; const C = c + WAY[d][0], R = r + WAY[d][1]; c = C; r = R; line.push([c, r]); if (c < 0 || r < 0 || c >= SUN.nx || r >= SUN.ny) break; const h = L.hearths.findIndex(q => q[0] === c && q[1] === r); if (h >= 0) { if (!lit.includes(h)) lit.push(h); break; } if ((L.rocks9 || []).some(q => q[0] === c && q[1] === r)) break; const i = L.mirrors.findIndex(q => q[0] === c && q[1] === r); if (i >= 0) { const e = m[i] ? [3, 2, 1, 0][d] : [1, 0, 3, 2][d]; if (L.mirrors[i][3]) todo.push([c, r, d]); d = e; } } o.push(line); } return { o, lit }; },
    from: (T, x) => [x, T.L.line, 1], speed: (T, p) => 60 + 130 * p, stops: () => 100,
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = 3.6; s.k = 1; s.w = 5; s.hit = []; },
    step(T, dt, s) {
      const L = T.L, B = mine(T); slow(s, 62, dt); go(s, dt); L.mirrors.forEach((q, i) => { const [x, y] = this.pos(q[0], q[1]), last = s["t" + i] || -9; if (len(x - s.x, y - s.y) < SUN.r + s.q + .1 && T.t - last > .25 && (s.vx * (x - s.x) + s.vy * (y - s.y)) > 0) { s["t" + i] = T.t; B.m[i] ^= 1; s.hit.push(i); tell(T, "mirror9", x, y, 60, { i }); } bounce(T, s, [x, y, x, y], SUN.r, .22); });
      for (const q of (L.rocks9 || []).concat(L.hearths)) { const [x, y] = this.pos(q[0], q[1]); bounce(T, s, [x, y, x, y], SUN.r, .5); } for (const m of [-1, 1]) if (s.x * m > 37 && s.vx * m > 0) { s.vx *= -.6; } if (s.y < -50 || s.y > 98) s.vx = s.vy = 0; T.rest(!s.vx && !s.vy, dt, .35);
    },
    finish(M, T, s) { const L = M.L, w = M.turn, B = mine(T), n = this.ray(L, B.m).lit.length, r = { n, lit: n, hit: s.hit.length }; M.score[w] = n; if (!w) M.points += n * 60; if (L.duel) { if (n >= L.hearths.length) M.over = w ? "lose" : "win"; else if (w && M.count >= 2 * L.duel - 1 && M.score[0] !== M.score[1] || M.count > 2 * L.duel + 7) M.over = over(M); else M.turn = 1 - w; } else { M.throws--; M.end(n >= M.need); } return r; },
    stars: M => M.L.duel ? M.count <= 7 ? 3 : M.count <= 13 ? 2 : 1 : byThrows(M),
    /* how many mirrors are still to be turned */
    sol(L) { if (L.sol9) return L.sol9; const n = L.mirrors.length, o = []; for (let k = 0; k < 1 << n; k++) { const m = L.mirrors.map((_, i) => k >> i & 1); if (this.ray(L, m).lit.length === L.hearths.length) o.push(m); } Object.defineProperty(L, "sol9", { value: o }); return o; }, away(L, m) { return this.sol(L).reduce((b, q) => Math.min(b, q.reduce((n, v, i) => n + (v !== m[i] ? 1 : 0), 0)), 99); },
    value(t, T) { const m = mine(t).m; return -this.away(T.L, m) + this.ray(T.L, m).lit.length * .1; },
    idea(T, rnd) { const L = T.L, q = L.mirrors[Math.floor(rnd() * L.mirrors.length)], [x, y] = this.pos(q[0], q[1]), x0 = pickX(T, rnd); return { x: x0, ang: Math.atan2(x - x0, L.line - y) + (rnd() - .5) * .14, pow: .2 + rnd() * .75, cur: 0 }; },
  };

  /* ---------- Каток: the сақа slides over the ice until something stops it. "#" a stone, "~" ice that holds once, "S" the start, "E" the way out ---------- */
  const RINK = { c: 9.4, x0: -28.2, y0: -38, nx: 7, ny: 9, v: 120 };
  GAMES.muz9 = {
    pos: (c, r) => [fix(RINK.x0 + c * RINK.c), fix(RINK.y0 + r * RINK.c)], cell: (L, c, r) => c < 0 || r < 0 || c >= RINK.nx || r >= RINK.ny ? "#" : L.map[r][c], find(L, k) { for (let r = 0; r < RINK.ny; r++) { const c = L.map[r].indexOf(k); if (c >= 0) return [c, r]; } return [3, 8]; },
    setup(T, L) { const p = this.find(L, "S"); T.g = { B: two(L, () => ({ p: p.slice(), br: [], n: 0 })) }; T.b = []; },
    from(T) { const p = this.pos(...mine(T).p); return [p[0], p[1], .92]; }, speed: () => RINK.v, stops: () => 40, reach: () => 0,
    /* the way of a slide: the cells passed, how it ends (0 stopped, 1 out, 2 under the ice), what broke */
    slide(L, B, d) { let [c, r] = B.p; const l = [], br = B.br.slice(); for (;;) { const C = c + WAY[d][0], R = r + WAY[d][1], k = this.cell(L, C, R); if (k === "#") return { l, end: 0, br }; const i = R * RINK.nx + C; c = C; r = R; l.push([c, r]); if (br.includes(i)) return { l, end: 2, br }; if (k === "~") br.push(i); if (k === "E") return { l, end: 1, br }; } },
    launch(T, s, ang) { const L = T.L, B = mine(T); s.d = ((Math.round(ang / (PI / 2)) % 4) + 4) % 4; const w = this.slide(L, B, s.d); s.path9 = w.l; s.end = w.end; s.br = w.br; s.i = 0; s.q = 3.4; s.k = .92; s.w = 0; s.vx = WAY[s.d][0] * RINK.v; s.vy = WAY[s.d][1] * RINK.v; s.a = .5 + s.d * PI / 2; if (!w.l.length) { s.vx = s.vy = 0; s.there = 1; tell(T, "bump8", s.x, s.y, 40, { d: s.d }); } },
    step(T, dt, s) { if (s.there) return T.rest(true, dt, s.end === 2 ? .7 : .1); const p = this.pos(...s.path9[s.i]), v = RINK.v * dt, dx = p[0] - s.x, dy = p[1] - s.y, d = len(dx, dy); if (d > v) { s.x += dx / d * v; s.y += dy / d * v; } else { s.x = p[0]; s.y = p[1]; const q = s.path9[s.i]; if (this.cell(T.L, q[0], q[1]) === "~" && !(s.i === s.path9.length - 1 && s.end === 2)) tell(T, "crack9", s.x, s.y, 30, { i: q[1] * RINK.nx + q[0] }); if (++s.i >= s.path9.length) { s.there = 1; s.vx = s.vy = 0; if (s.end === 2) s.sunk = 1; tell(T, s.end === 1 ? "exit9" : s.end === 2 ? "under9" : "stand9", s.x, s.y, 60); } } T.rest(false, dt); },
    finish(M, T, s) { const L = M.L, w = M.turn, B = mine(T), r = { n: 0, end: s.end, stuck: s.path9.length ? 0 : 1 }; if (r.stuck) return r; B.n++; if (s.end === 2) { B.p = this.find(L, "S"); B.br = []; } else { B.p = s.path9[s.path9.length - 1].slice(); B.br = s.br; } if (s.end === 1) { M.score[w] = 1; r.n = 1; if (!w) M.points += 400; } if (L.duel) { const [a, b] = T.g.B; if (w && M.score[0]) M.over = "win"; else if (w && M.score[1]) M.over = "lose"; else if (w && b.n >= L.duel) M.over = "lose"; else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r; },
    stars: M => { if (!M.L.duel) return byThrows(M); const n = M.T.g.B[0].n; return M.score[1] ? 1 : n <= M.L.best + 1 ? 3 : 2; },
    /* moves to the way out from here */
    far(L, B) { const key = b => b.p + "|" + b.br.slice().sort((a, b) => a - b), seen = { [key(B)]: 1 }; let l = [B]; if (this.cell(L, ...B.p) === "E") return 0; for (let n = 1; n < 26 && l.length; n++) { const o = []; for (const b of l) for (let d = 0; d < 4; d++) { const w = this.slide(L, b, d); if (!w.l.length || w.end === 2) continue; if (w.end === 1) return n; const q = { p: w.l[w.l.length - 1], br: w.br }, k = key(q); if (!seen[k]) { seen[k] = 1; o.push(q); } } l = o; } return 30; },
    value(t, T) { const s = t.saka, B = mine(T); if (!s.path9.length) return -99; if (s.end === 1) return 9; if (s.end === 2) return -50; return -this.far(T.L, { p: s.path9[s.path9.length - 1], br: s.br }); },
    idea(T, rnd) { return { x: 0, ang: [0, PI / 2, PI, -PI / 2][Math.floor(rnd() * 4)], pow: .6, cur: 0 }; },
    blur: (T, a) => a,
  };

  Object.assign(A.games, { BEAD, PAIR9, FELT9, SUN, WAY9: WAY, RINK });
/*levels*/
  for (const k of ["tmonshaq", "tqosu", "ttekemet", "taina", "tmuz"]) SURF[k] = { mu: 100, sakaMu: 60, e: .5 };
  /* a row of beads from a word: a letter is a colour, "." nothing, "o" a stone */
  const beads = l => l.map(r => r.split("").map(c => c === "." ? 0 : c === "o" ? BEAD.stone : "abcde".indexOf(c) + 1));
  put("tmonshaq", "monshaq", { wide: 0, step: 4, sharp: .15, limit: 2400 }, [
    { name: "Три в ряд", rows9: beads(["aabbccaa", "abbccaa", "bbccaabb", "bccaabb"]), need: 18, throws: 13, tip: "Бусина прилипает к ряду. Три одинаковые рядом падают вместе с теми, что на них висели" },
    { name: "Каменные бусины", rows9: beads(["aabbccdd", "abbccdd", "ddaabbcc", "daoabbo", "ccddaabb"]), ask: "stones", need: 2, throws: 18, tip: "Серые бусины каменные, их не собрать. Уроните их вместе с соседями. От стен можно отскочить" },
    { name: "Ряды опускаются", rows9: beads(["abcdabcd", "bbccdda", "aabbccdd"]), push: 3, cols9: 4, need: 34, throws: 24, tip: "После трёх бросков без пользы сверху опускается новый ряд. Ниже черты нельзя" },
    { name: "Саққұлақ", foe: "Саққұлақ", duel: 28, sd: 1.5, tries: 5, rows9: beads(["aabbccdd", "abbccdd", "bccddaab", "ccddaab", "aabbccdd"]), tip: "У каждого своя низка. Кто первым снимет двадцать восемь бусин" },
  ]);
  put("tqosu", "qosu", { wide: 24, step: 8, sharp: .25, limit: 3000, line: 84 }, [
    { name: "Два в одно", on: [[-14, -20, 1], [12, -24, 1], [0, -4, 1], [-12, 12, 2], [16, 8, 2]], need: 4, throws: 8, tip: "Два одинаковых асыка столкнулись и стали одним, побольше. Вырастите четвёрку" },
    { name: "Большая пятёрка", on: [[-15, -26, 3], [15, -26, 3], [0, -12, 2], [-18, 4, 2], [18, 4, 1]], mix: [.5, .95], need: 5, throws: 16, tip: "Нужна пятёрка. Следите, какой асык следующий, он показан внизу" },
    { name: "Тесный круг", on: [[-18, -28, 2], [0, -32, 3], [18, -28, 2], [-12, -8, 3], [13, -6, 2], [0, 10, 1]], mix: [.5, .95], full: 9, need: 5, throws: 18, tip: "Больше девяти асыков сюда не влезет. Соединяйте, пока есть место" },
    { name: "Темір хан", foe: "Темір хан", duel: 11, sd: 3, tries: 5, on: [[-16, -24, 1], [16, -24, 1], [0, -8, 2]], tip: "По одиннадцать бросков, у каждого своё поле. У кого вырастет больший" },
  ]);
  put("ttekemet", "tekemet", { wide: 24, step: 8, sharp: .2, limit: 2400, line: 84 }, [
    { name: "Девять плиток", n9: 3, want: ["010", "111", "010"], press: [0, 4, 5], throws: 8, tip: "Сақа падает на плитку и переворачивает её вместе с соседями. Соберите узор, как на образце" },
    { name: "Шестнадцать", n9: 4, want: ["1001", "0110", "0110", "1001"], press: [1, 6, 8, 15], throws: 11, tip: "Плиток стало больше. Два раза по одной плитке, и всё как было" },
    { name: "Золотые плитки", n9: 4, want: ["0110", "1001", "1001", "0110"], lock: [5, 15], press: [2, 4, 9, 11], throws: 11, tip: "Золотые плитки пришиты, они не переворачиваются и бросок по ним пропадает" },
    { name: "Оюшы апа", foe: "Оюшы апа", duel: 11, sd: 1.6, tries: 1, wit: .6, n9: 4, want: ["1010", "0101", "1010", "0101"], press: [0, 3, 5, 10, 13], tip: "Мастерица собирает свой узор рядом. Кто раньше закончит" },
  ].map(L => Object.assign({ need: L.n9 * L.n9 }, L)));
  put("taina", "aina", { wide: 24, step: 8, sharp: .25, limit: 3000, line: 84 }, [
    { name: "Луч в шаңыраке", sun: [1, -1, 2], mirrors: [[1, 3, 0], [4, 3, 1]], hearths: [[4, 0]], rocks9: [[4, 5]], throws: 5, tip: "Удар поворачивает зеркало. Проведите луч к очагу, и он загорится" },
    { name: "Четыре зеркала", sun: [0, -1, 2], mirrors: [[0, 4, 0], [2, 4, 1], [2, 1, 0], [5, 1, 0]], hearths: [[5, 4]], rocks9: [[4, 4], [3, 2]], throws: 11, tip: "Луч идёт по порядку, от зеркала к зеркалу. Не заденьте те, что уже стоят верно" },
    { name: "Луч надвое", sun: [2, -1, 2], mirrors: [[2, 2, 1, 1], [5, 2, 1], [0, 4, 0], [2, 4, 1]], hearths: [[5, 0], [0, 1]], rocks9: [[4, 4]], throws: 8, tip: "Хрустальное зеркало делит луч надвое. Нужно зажечь оба очага" },
    { name: "Күн қызы", foe: "Күн қызы", duel: 9, sd: 2.4, tries: 3, sun: [3, -1, 2], mirrors: [[3, 3, 1, 1], [0, 3, 0], [3, 5, 0], [5, 5, 1]], hearths: [[0, 0], [5, 0]], rocks9: [[1, 4]], tip: "У каждого свой дом и свой луч. Кто раньше зажжёт оба очага" },
  ].map(L => Object.assign({ need: L.hearths.length }, L)));
  put("tmuz", "muz9", { wide: 0, step: 4, sharp: 0, free: 1, swipe: 1, fixed: 1, limit: 1800, line: 60 }, [
    { name: "До упора", map: ["..#...E", "......#", "...#...", "#..#...", "..#.#..", "...##..", ".......", ".......", "...S.#."], need: 1, throws: 11, tip: "Проведите пальцем в сторону, и сақа поедет, пока не упрётся. Доберитесь до огонька" },
    { name: "Десять поворотов", map: [".E#..#.", "#......", ".#.....", ".....##", ".......", "#......", ".......", "...##..", "#..S.##"], need: 1, throws: 15, tip: "Камней больше, дорога длиннее. Начните думать с конца, от огонька" },
    { name: "Тонкий лёд", map: ["..#..E~", "..#.#.#", "~..~~.#", "~~.....", ".#.....", ".~.#...", "#..#.#.", ".......", ".~.S..~"], need: 1, throws: 16, tip: "Голубой лёд держит один раз. Проехали по нему, и второй раз нельзя" },
    { name: "Мұзбала", foe: "Мұзбала", duel: 16, best: 8, tries: 2, map: ["...#..E", ".#.....", ".#.....", "#.....#", ".##....", "...#...", "....#..", ".......", "...S.#."], need: 1, tip: "У каждого свой каток, и он одинаковый. Доберитесь до огонька не позже соперника" },
  ]);
/*levels end*/
  if (typeof module !== "undefined") require("./play9.js");
})(typeof module !== "undefined" ? module.exports : globalThis);
