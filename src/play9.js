/* Асық ату: the road of Ер Төстік, levels 573-592: the ditch for the water, the workshop, a road that is drawn, the load on the camel, the ice hole.
   The same rules of writing as in play.js, play6.js and play8.js */
(function (root) {
  "use strict";
  const A = typeof module !== "undefined" ? require("./engine.js").Asyk : root.Asyk, { GAMES, SURF, sin, cos, len, gauss } = A, { slow, go, tell, bounce, clamp, fix, PI, put, ink, read, dice9: dice, crossing, byThrows, byLead, pickX } = A.toy;
  const over = (M, a = M.score[0], b = M.score[1]) => a > b ? "win" : "lose", mine = T => T.g.B[T.L.duel ? T.who : 0], two = (L, f) => L.duel ? [f(0), f(1)] : [f(0)];

  /* ---------- Арық: a finger digs, and the water runs after it. It starts at the spring or at a ditch that is already there, it never runs uphill, stones stop it, sand drinks three times as much ---------- */
  const DITCH = { x: 36, y0: -44, y1: 82, near: 9, v: 58, r: 5.6, c: 3 };
  GAMES.aryq = {
    draw: 1, setup(T, L) { T.g = { B: two(L, () => ({ net: [], ok: [] })) }; T.b = []; }, from: T => [T.L.spring[0], T.L.spring[1], .82], speed: () => 60, stops: () => 30, reach: () => 0,
    /* the nearest place where there is water already: x, y and how much of it has been used up on the way there */
    root(T, x, y) { const B = mine(T), L = T.L; let o = null, d = DITCH.near; for (const p of [[[L.spring[0], L.spring[1], 0]]].concat(B.net)) for (const q of p) { const e = len(q[0] - x, q[1] - y); if (e < d) { d = e; o = q; } } return o; },
    sand: (L, x, y) => (L.sand || []).some(q => x > q[0] && x < q[2] && y > q[1] && y < q[3]), stone: (L, x, y, k = 1.4) => L.rocks9.some(q => len(q[0] - x, q[1] - y) < q[2] + k),
    /* the ditch as far as it is any good, and why it ends there */
    cut(T, p) {
      const L = T.L, B = mine(T), r = p.length ? this.root(T, p[0][0], p[0][1]) : null; if (!r) return null; const l = [r.slice()]; let d = 0, low = r[1], w = r[2], a = r, why = "", tree = -1;
      for (const z of p) { const D = len(z[0] - a[0], z[1] - a[1]), n = Math.ceil(D / 1.6); if (!n) continue; const u = D / n, a0 = a; for (let i = 1; i <= n && !why; i++) { const x = a0[0] + (z[0] - a0[0]) * i / n, y = a0[1] + (z[1] - a0[1]) * i / n; d += u; if (d > L.rope + 1) why = "rope"; else if (this.stone(L, x, y)) why = "rock"; else if (y < low - 3) why = "up"; else { low = Math.max(low, y); w += u * (this.sand(L, x, y) ? 3 : 1); if (L.water && w > L.water) why = "dry"; else { l.push([fix(x, 100), fix(y, 100), fix(w, 100)]); a = [x, y]; tree = L.trees.findIndex((q, k) => !B.ok.includes(k) && len(q[0] - x, q[1] - y) < DITCH.r); if (tree >= 0) why = "tree"; } } } if (why) break; }
      return { l, why, tree };
    },
    room(T, p, z) { let d = len(z[0] - p[p.length - 1][0], z[1] - p[p.length - 1][1]); for (let i = 1; i < p.length; i++) d += len(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return d <= T.L.rope; },
    shut9(p, T) { if (!T || p.length < 3) return false; const z = p[p.length - 1], B = mine(T); return T.L.trees.some((q, k) => !B.ok.includes(k) && len(q[0] - z[0], q[1] - z[1]) < 3.4) && !!this.root(T, p[0][0], p[0][1]); },
    fine(T, p) { return p.length > 2 && !!this.root(T, p[0][0], p[0][1]); }, poor: "Начните от родника или от арыка, где уже есть вода",
    launch(T, s) { const p = T.last.draw ? read(T.last.draw) : [], c = p.length > 1 ? this.cut(T, p) : null; s.l = c ? c.l : []; s.why = c ? c.why : "none"; s.tree = c ? c.tree : -1; s.i = 0; s.q = 3; s.k = .8; s.w = 0; if (c) { s.x = c.l[0][0]; s.y = c.l[0][1]; tell(T, "dig9", s.x, s.y, 40); } },
    step(T, dt, s) { if (s.there || !s.l.length) return T.rest(true, dt, .6); let m = DITCH.v * dt; while (m > 0 && s.i < s.l.length - 1) { const q = s.l[s.i + 1], d = len(q[0] - s.x, q[1] - s.y); if (d > m) { s.vx = (q[0] - s.x) / d * DITCH.v; s.vy = (q[1] - s.y) / d * DITCH.v; s.x += (q[0] - s.x) * m / d; s.y += (q[1] - s.y) * m / d; m = 0; } else { s.x = q[0]; s.y = q[1]; s.i++; m -= d; } } if (s.i >= s.l.length - 1) { s.there = 1; s.vx = s.vy = 0; tell(T, s.tree >= 0 ? "bloom9" : "stop9", s.x, s.y, 60, { i: s.tree, why: s.why }); } T.rest(false, dt); },
    finish(M, T, s) {
      const L = M.L, w = M.turn, B = mine(T), q = s.tree >= 0 ? L.trees[s.tree] : null, r = { n: q ? q[2] || 1 : 0, why: s.why, tree: s.tree }; if (s.l.length > 1) B.net.push(s.l); if (q) B.ok.push(s.tree); M.score[w] += r.n; if (!w) M.points += r.n * 80;
      if (L.duel) { const all = T.g.B.every(b => b.ok.length === L.trees.length); if (w && (all || M.count >= 2 * L.duel - 1)) { const dug = b => b.net.reduce((n, l) => n + l[l.length - 1][2] - l[0][2], 0); r.tie = M.score[0] === M.score[1] ? 1 : 0; M.over = r.tie ? over(M, dug(T.g.B[1]), dug(T.g.B[0])) : over(M); } else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r;
    },
    stars: M => M.L.duel ? byLead(M, 2, 4) : byThrows(M),
    /* the cheapest way for the water from what is wet to tree k, over a grid, only down and to the sides */
    path(T, k, rnd) {
      const L = T.L, B = mine(T), c = DITCH.c, nx = Math.floor(2 * DITCH.x / c) + 1, ny = Math.floor((DITCH.y1 - DITCH.y0) / c) + 1, C = [], F = [], cx = i => i * c - DITCH.x, cy = j => DITCH.y0 + j * c, W = [];
      for (let i = 0; i < nx * ny; i++) { C.push(1e9); F.push(-1); const x = cx(i % nx), y = cy(Math.floor(i / nx)); W.push(this.stone(L, x, y, 3.2) ? 1e9 : (this.sand(L, x, y) && L.water ? 3 : 1) * (1 + rnd() * .35)); }
      for (const p of [[[L.spring[0], L.spring[1], 0]]].concat(B.net)) for (const q of p) { const i = clamp(Math.round((q[0] + DITCH.x) / c), 0, nx - 1) + nx * clamp(Math.round((q[1] - DITCH.y0) / c), 0, ny - 1), w = L.water ? q[2] : 0; if (w < C[i]) C[i] = w; }
      const ease = (a, b, m) => { const v = C[a] + m * c * (W[a] + W[b]) / 2; if (W[b] < 1e8 && v < C[b]) { C[b] = v; F[b] = a; } }; for (let j = 0; j < ny; j++) { for (let i = 1; i < nx; i++) ease(j * nx + i - 1, j * nx + i, 1); for (let i = nx - 2; i >= 0; i--) ease(j * nx + i + 1, j * nx + i, 1); if (j < ny - 1) for (let i = 0; i < nx; i++) { const a = j * nx + i; ease(a, a + nx, 1); if (i) ease(a, a + nx - 1, 1.42); if (i < nx - 1) ease(a, a + nx + 1, 1.42); } }
      const q = L.trees[k]; let i = clamp(Math.round((q[0] + DITCH.x) / c), 0, nx - 1) + nx * clamp(Math.round((q[1] - DITCH.y0) / c), 0, ny - 1); if (C[i] > 1e8) return null; const o = []; for (let n = 0; i >= 0 && n < 200; n++) { o.unshift([cx(i % nx), cy(Math.floor(i / nx))]); i = F[i]; } const z = this.root(T, o[0][0], o[0][1]); if (z) o[0] = z.slice(0, 2); return o;
    },
    idea(T, rnd) { const L = T.L, B = mine(T), l = L.trees.map((q, k) => k).filter(k => !B.ok.includes(k)), k = l[Math.floor(rnd() * l.length)], p = k === undefined ? null : this.path(T, k, rnd); return { x: 0, ang: 0, pow: .5, cur: 0, p9: p, draw: ink(p && p.length > 1 ? p : [[L.spring[0], L.spring[1]], [L.spring[0] + 6, L.spring[1] + 8]]) }; },
    blur(T, a, sd, rnd) { if (!a.p9) return a; let x = 0, y = 0; const p = a.p9.map((q, i) => { if (!i) return q; x = x * .8 + gauss(rnd) * sd * .55; y = y * .8 + gauss(rnd) * sd * .3; return [q[0] + x, q[1] + y]; }); return Object.assign({}, a, { p9: p, draw: ink(p) }); },
    value(t, T) { const s = t.saka, L = T.L, B = mine(T); if (s.tree >= 0) return (L.trees[s.tree][2] || 1) * 3 + 1; let d = 99; L.trees.forEach((q, k) => { if (!B.ok.includes(k)) d = Math.min(d, len(q[0] - s.x, q[1] - s.y)); }); return s.why === "rock" || s.why === "up" || s.why === "none" ? -2 - d * .01 : s.why === "dry" ? -1 : 1 - d * .02; },
  };

  /* ---------- Мастерская: before a throw things are put on the marked places: a board turns the сақа aside, a trampoline throws it over a wall, a drum beats it away.
     The things go with the throw as a word, a letter for a place: 0 nothing, 1 a board "/", 2 a board "\", 3 a trampoline, 4 a drum ---------- */
  const SHOP = { x: 36, y0: -46, h: 5, fly: 33, drum: 5, beat: 165, q: 3.2 };
  GAMES.sheber = {
    kit: 1, setup(T, L) { T.g = { kit: L.kit0 || "0".repeat(L.spots.length) }; T.b = L.on.map((q, i) => ({ id: i, x: q[0], y: q[1], q: 3.1, m: 1, vx: 0, vy: 0, a: i * 1.9 })); },
    from: (T, x) => [x, T.L.line, 1], speed: (T, p) => 70 + 120 * p, stops: () => 90,
    count: k => [0, 1, 2].map(i => k.split("").filter(c => i ? +c === i + 2 : c === "1" || c === "2").length),
    /* what may stand there: no more of a thing than there is, and in a duel only one thing is moved */
    fit(T, k) { const L = T.L, g = T.g, n = L.spots.length; if (typeof k !== "string" || k.length < n) return g.kit; k = k.slice(0, n); if (!/^[0-4]+$/.test(k) || this.count(k).some((c, i) => c > L.items[i])) return g.kit; if (L.one) { let d = 0; for (let i = 0; i < n; i++) if (k[i] !== g.kit[i]) d++; if (d > 2 || d > 1 && !this.moved(g.kit, k)) return g.kit; } return k; },
    moved(a, b) { const s = k => this.count(k).join(); return s(a) === s(b); },
    word: k => k + "0".repeat((3 - k.length % 3) % 3), board: (q, c) => c === "1" ? [q[0] - SHOP.h, q[1] + SHOP.h, q[0] + SHOP.h, q[1] - SHOP.h] : [q[0] - SHOP.h, q[1] - SHOP.h, q[0] + SHOP.h, q[1] + SHOP.h],
    launch(T, s, ang, pow) { T.g.kit = this.fit(T, T.last.draw); T.last.draw = this.word(T.g.kit); const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = SHOP.q; s.k = .92; s.w = 5; s.got = 0; s.fly9 = 0; s.on9 = -1; s.used = 0; },
    step(T, dt, s) {
      const L = T.L, S = SHOP, v = len(s.vx, s.vy); if (s.fly9 > 0) { s.fly9 -= v * dt; go(s, dt); if (s.fly9 <= 0) { s.fly9 = 0; tell(T, "land9", s.x, s.y, 30); } } else { slow(s, 78, dt); go(s, dt); }
      for (const m of [-1, 1]) if (s.x * m > S.x - s.q && s.vx * m > 0) { s.x = m * (S.x - s.q); s.vx *= -.7; tell(T, "side9", s.x, s.y, 30); } if (s.y < S.y0 + s.q && s.vy < 0) { s.y = S.y0 + s.q; s.vy *= -.7; tell(T, "side9", s.x, s.y, 30); } if (s.y > 98) s.vx = s.vy = 0;
      if (!s.fly9) {
        for (const w of L.walls) bounce(T, s, w, 1.4, .6);
        L.spots.forEach((q, i) => { const c = T.g.kit[i]; if (c === "0") return; const d = len(s.x - q[0], s.y - q[1]); if (c === "3") { if (d > 7) { if (s.on9 === i) s.on9 = -1; } else if (d < 4.8 && s.on9 !== i && len(s.vx, s.vy) > 12) { s.on9 = i; s.used++; s.fly9 = S.fly; const k = Math.max(1, 90 / len(s.vx, s.vy)); s.vx *= k; s.vy *= k; tell(T, "tramp9", q[0], q[1], 60, { i }); } }
          else if (c === "4") { if (d < S.drum + s.q && d > .01) { const nx = (s.x - q[0]) / d, ny = (s.y - q[1]) / d; s.x = q[0] + nx * (S.drum + s.q); s.y = q[1] + ny * (S.drum + s.q); s.vx = nx * S.beat; s.vy = ny * S.beat; s.used++; tell(T, "drum9", q[0], q[1], 80, { i }); } }
          else { const hit = bounce(T, s, this.board(q, c), .9, .96, 0, 1); if (hit > 4) { s.used++; tell(T, "plank9", s.x, s.y, hit, { i }); } } });
        for (const b of T.b) if (!b.off && len(b.x - s.x, b.y - s.y) < s.q + b.q) { b.off = 1; s.got++; b.kx = fix(s.vx); b.ky = fix(s.vy); s.vx *= .88; s.vy *= .88; tell(T, "clack", b.x, b.y, 80, { id: b.id }); }
      } T.rest(!s.vx && !s.vy && !s.fly9, dt, .35);
    },
    finish(M, T, s) { const L = M.L, w = M.turn, r = { n: s.got, used: s.used }; T.b = T.b.filter(b => !b.off); M.score[w] += s.got; if (!w) M.points += s.got * 80 * Math.max(1, s.used); if (L.duel) { const left = T.b.length; if (M.score[w] >= L.duel) M.over = w ? "lose" : "win"; else if (!left || M.count >= 25) M.over = over(M); else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r; },
    stars: M => M.L.duel ? byLead(M, 1, 3) : byThrows(M), value(t, T) { const s = t.saka; let d = 60; for (const b of T.b) d = Math.min(d, len(b.x - s.x, b.y - s.y)); return s.got * 3 - d * .01; },
    some(T, rnd) { const L = T.L, n = L.spots.length; if (L.one) { const k = T.g.kit.split(""), full = k.map((c, i) => c !== "0" ? i : -1).filter(i => i >= 0), free = k.map((c, i) => c === "0" ? i : -1).filter(i => i >= 0), c = this.count(T.g.kit), more = L.items.map((m, i) => c[i] < m ? i : -1).filter(i => i >= 0); const z = i => i ? "" + (i + 2) : rnd() < .5 ? "1" : "2"; if (more.length && free.length && rnd() < .6) k[free[Math.floor(rnd() * free.length)]] = z(more[Math.floor(rnd() * more.length)]); else if (full.length && free.length && rnd() < .6) { const a = full[Math.floor(rnd() * full.length)]; k[free[Math.floor(rnd() * free.length)]] = k[a]; k[a] = "0"; } else if (full.length) { const a = full[Math.floor(rnd() * full.length)]; if (k[a] < "3") k[a] = k[a] === "1" ? "2" : "1"; } return k.join(""); }
      const k = Array(n).fill("0"); L.items.forEach((m, i) => { for (let j = 0; j < m; j++) { const a = Math.floor(rnd() * n); if (k[a] === "0") k[a] = i ? "" + (i + 2) : rnd() < .5 ? "1" : "2"; } }); return k.join(""); },
    /* a throw that sees its goal: of a few places on the line the one with no wall in between */
    idea(T, rnd) { const g = T.L.good; if (g && rnd() < .45) { const q = g[Math.floor(rnd() * g.length)]; return { x: q[1], ang: q[2] + (rnd() - .5) * .06, pow: q[3], cur: 0, draw: this.word(q[0]) }; } const k = this.some(T, rnd), l = T.L.spots.filter((q, i) => k[i] !== "0"), w = l.length && rnd() < .75 ? l : T.b.map(b => [b.x, b.y]), q = w[Math.floor(rnd() * w.length)] || [0, 0], e = rnd() < .75 ? 0 : (rnd() - .5) * 1.2; let x = pickX(T, rnd); for (let i = 0; i < 6 && T.L.walls.some(m => crossing([x, T.L.line], q, [m[0], m[1]], [m[2], m[3]])); i++) x = pickX(T, rnd); return { x, ang: clamp(Math.atan2(q[0] - x + (rnd() - .5) * 5, T.L.line - q[1]) + e, -1.35, 1.35), pow: .2 + rnd() * .8, cur: 0, draw: this.word(k) }; },
  };

  /* ---------- Нарисуй дорогу: seen from the side. The line that is drawn becomes a slide, and the сақа rolls down it into the asyks ---------- */
  const ROLL = { g: 135, q: 3, x: 43, down: 92 };
  GAMES.syzba = {
    draw: 1, setup(T, L) { T.g = { ink: [], lay: 0 }; this.lay9(T, 0); }, lay9(T, k) { const L = T.L, l = L.sets ? L.sets[k % L.sets.length] : L.on; T.g.lay = k; T.b = l.map((q, i) => ({ id: i, x: q[0], y: q[1], q: 3, a: i * 1.3 })); },
    from: T => [T.L.at9[0], T.L.at9[1], .84], speed: () => 60, stops: () => 30, reach: () => 0,
    /* the line as it is used: as long as the paint lasts, its corners rubbed off */
    cut(L, p) { const o = []; let d = 0; for (const q of p) { if (o.length) { const u = len(q[0] - o[o.length - 1][0], q[1] - o[o.length - 1][1]); if (d + u > L.rope + 2) break; d += u; } o.push(q); } let l = o; for (let k = 0; k < 3; k++) l = l.map((q, i) => !i || i === l.length - 1 ? q : [(l[i - 1][0] + 2 * q[0] + l[i + 1][0]) / 4, (l[i - 1][1] + 2 * q[1] + l[i + 1][1]) / 4]); return { l, d }; },
    room: (T, p, z) => GAMES.aryq.room(T, p, z), fine: (T, p) => p.length > 2, poor: "Линия слишком короткая",
    launch(T, s) { const L = T.L, c = this.cut(L, T.last.draw ? read(T.last.draw) : []); T.g.ink = c.l; s.used = c.d; s.q = ROLL.q; s.k = .84; s.w = 0; s.vx = L.push9 === undefined ? 20 : L.push9; s.vy = 0; s.got = 0; s.close = 99; s.segs = []; for (const p of [c.l].concat(L.land)) for (let i = 1; i < p.length; i++) s.segs.push([p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]]); },
    step(T, dt, s) {
      const L = T.L; if (s.sunk) return T.rest(true, dt, .5); s.vy += ROLL.g * dt; go(s, dt); s.vx *= 1 - .02 * dt;
      for (const w of s.segs) { if (Math.min(w[0], w[2]) > s.x + 5 || Math.max(w[0], w[2]) < s.x - 5 || Math.min(w[1], w[3]) > s.y + 5 || Math.max(w[1], w[3]) < s.y - 5) continue; const v = bounce(T, s, w, .6, .06, 0, 1); if (v > 45) tell(T, "thump9", s.x, s.y + 3, v); }
      (L.tramps || []).forEach((q, i) => { if (s.vy > 0 && Math.abs(s.x - q[0]) < q[2] && s.y > q[1] - s.q && s.y < q[1] + 4) { s.y = q[1] - s.q; s.vy = -q[3]; tell(T, "tramp9", s.x, q[1], 70, { i }); } });
      for (const b of T.b) if (!b.off) { const d = len(b.x - s.x, b.y - s.y); if (d < s.close) s.close = d; if (d < s.q + b.q) { b.off = 1; s.got++; b.kx = fix(s.vx); b.ky = fix(s.vy); s.vx *= .92; tell(T, "clack", b.x, b.y, 80, { id: b.id }); } }
      if (T.b.every(b => b.off)) s.done9 = (s.done9 || 0) + dt; s.calm = len(s.vx, s.vy) < 3 ? (s.calm || 0) + dt : 0; if (s.y > ROLL.down || s.x > ROLL.x || s.x < -ROLL.x) { s.sunk = 1; s.vx = s.vy = 0; if (s.y > ROLL.down) tell(T, "deep9", s.x, 88, 40); } else if (s.done9 > .5 || s.calm > .5 || T.t > 9) { s.sunk = 2; s.vx = s.vy = 0; } T.rest(false, dt);
    },
    finish(M, T, s) {
      const L = M.L, w = M.turn, r = { n: s.got, used: Math.round(s.used), pit: s.sunk === 1 ? 1 : 0, near: s.close < 9 && !s.got ? 1 : 0 }; T.b = T.b.filter(b => !b.off); T.g.ink = []; if (!w) M.points += s.got * 90;
      if (L.duel) { const all = !T.b.length; r.save = all ? Math.max(1, Math.round(100 * (1 - s.used / L.rope))) : 0; r.n = r.save; M.score[w] += r.save; const k = Math.floor((M.count + 1) / 2); if (w && M.count >= 2 * L.duel - 1 && (M.score[0] !== M.score[1] || M.count > 12)) M.over = over(M); else M.turn = 1 - w; this.lay9(T, k); return r; }
      M.score[0] += s.got; M.throws--; M.end(M.score[0] >= M.need); return r;
    },
    stars: M => M.L.duel ? byLead(M, 15, 45) : byThrows(M), value(t, T) { const s = t.saka; return s.got * 5 - s.close * .05 + (T.L.duel && t.b.every(b => b.off) ? 6 - s.used / T.L.rope * 5 : 0); },
    curve(L, c) { const p = []; for (let i = 0; i <= 26; i++) { const u = i / 26, v = 1 - u; p.push([v * v * c[0] + 2 * u * v * c[2] + u * u * c[4], v * v * c[1] + 2 * u * v * c[3] + u * u * c[5]]); } let d = 0; const o = [p[0]]; for (let i = 1; i < p.length; i++) { d += len(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d > L.rope) break; o.push(p[i]); } return ink(o.map(q => [clamp(q[0], -42, 42), clamp(q[1], -48, 90)])); },
    idea(T, rnd) { const L = T.L, b = T.b[Math.floor(rnd() * T.b.length)] || { x: 20, y: 30 }, h = L.hint9 && rnd() < .35 ? L.hint9[Math.floor(rnd() * L.hint9.length)] : null, z = k => (rnd() - .5) * k; let c; if (h) c = h.map(v => v + z(3)); else { const e = L.land[0][L.land[0].length - 1], x0 = e[0] - 1 + rnd() * 26, y0 = e[1] + 1 + rnd() * 46 * (rnd() < .5 ? 0 : 1), k = .3 + rnd() * .75, x1 = x0 + (b.x - x0) * k, y1 = y0 + (b.y + 4 - y0) * k + z(16); c = [x0, y0, (x0 + x1) / 2 + z(16), (y0 + y1) / 2 + rnd() * 26, x1, y1]; } return { x: 0, ang: 0, pow: .5, cur: 0, c9: c, draw: this.curve(L, c) }; },
    blur(T, a, sd, rnd) { if (!a.c9) return a; const c = a.c9.map((v, i) => v + gauss(rnd) * sd * (i < 2 ? .5 : .9)); return Object.assign({}, a, { c9: c, draw: this.curve(T.L, c) }); },
  };

  /* ---------- Вьюк: things swing over the camel's back, a tap lets one go. What does not stand firm slides down ---------- */
  const LOAD = { y: 48, half: 17, top: -36, g: 260 }, GOODS = [[15, 8.6, 3], [20, 5.4, 1.2], [12, 8.4, 2.2], [11, 10, 2], [10, 7, 1.4]];
  GAMES.juk = {
    setup(T) { T.g = { l: [], k: 0, now: null, ph: 0, wait: 0 }; T.b = []; }, from: () => [0, LOAD.top, .7], speed: () => 60, stops: () => 30, reach: () => 0,
    base(L, clk) { return L.walk ? L.walk[0] * sin(clk * L.walk[1]) : 0; }, tilt: L => L.hill || 0, what: (L, k) => GOODS[L.goods[k % L.goods.length]],
    /* what lies under the stretch from a to b: how high it is there and who carries */
    under(l, a, b) { let y = 1e9, on = []; for (const q of l) { const w = GOODS[q.k][0] / 2; if (q.x + w > a + .5 && q.x - w < b - .5) { if (q.y < y - .01) { y = q.y; on = [q.id]; } else if (q.y < y + .01) on.push(q.id); } } if (LOAD.half > a + .5 && -LOAD.half < b - .5 && y > LOAD.y) return { y: LOAD.y, on: [] }; return y > 1e8 ? null : { y, on }; },
    /* does everything stand? Every piece carries itself and what is on it; the middle of that weight has to be over what it stands on. y of a piece is its upper side */
    fall(L, l) {
      const m = {}, by = id => l.find(q => q.id === id), t = this.tilt(L); for (const q of l) { const G = GOODS[q.k]; m[q.id] = [G[2], G[2] * q.x, G[2] * (q.y + G[1] / 2)]; }
      for (let i = l.length - 1; i >= 0; i--) {
        const q = l[i], G = GOODS[q.k], w = G[0] / 2, W = m[q.id], Y = q.y + G[1], X = W[1] / W[0] + (Y - W[2] / W[0]) * t; let a = 1e9, b = -1e9; const c = q.on.map(id => { const o = by(id), u = GOODS[o.k][0] / 2, p = Math.max(q.x - w, o.x - u), r = Math.min(q.x + w, o.x + u); a = Math.min(a, p); b = Math.max(b, r); return [id, (p + r) / 2]; }); if (!q.on.length) { a = Math.max(q.x - w, -LOAD.half); b = Math.min(q.x + w, LOAD.half); }
        if (X < a || X > b) { const out = [q.id]; for (let j = i + 1; j < l.length; j++) if (l[j].on.some(id => out.includes(id))) out.push(l[j].id); return { out, way: X < a ? -1 : 1 }; }
        if (c.length === 1) { const o = m[c[0][0]]; o[0] += W[0]; o[1] += W[0] * X; o[2] += W[0] * Y; } else if (c.length > 1) { c.sort((p, r) => p[1] - r[1]); const p = c[0], r = c[c.length - 1], k = clamp((X - p[1]) / Math.max(.01, r[1] - p[1]), 0, 1); for (const [z, f] of [[p, 1 - k], [r, k]]) { const o = m[z[0]]; o[0] += W[0] * f; o[1] += W[0] * f * z[1]; o[2] += W[0] * f * Y; } }
      } return null;
    },
    launch(T, s) { const g = T.g; g.l = []; g.k = 0; g.now = null; g.ph = 0; g.wait = .15; s.lost = 0; s.w = 0; s.q = 3; s.k = .7; s.high = 0; },
    tap(T) { const c = T.g.now; if (c && !c.v) { c.v = 1; tell(T, "loose9", c.x, c.y, 20); } },
    step(T, dt, s) {
      const L = T.L, g = T.g, A9 = L.swing; if (s.sunk) return T.rest(true, dt, .9); if (!g.now) { g.wait -= dt; if (g.wait > 0) return T.rest(false, dt); if (g.k >= L.goods.length) { s.sunk = 2; return; } g.now = { k: L.goods[g.k], x: 0, y: LOAD.top, v: 0, t: 0, id: g.k }; g.k++; }
      const c = g.now, G = GOODS[c.k]; c.t += dt; if (!c.v) { g.ph += dt * (A9[1] + (g.k - 1) * (A9[2] || 0)); c.x = A9[0] * sin(g.ph); s.x = c.x; if (c.t > 6) this.tap(T); return T.rest(false, dt); }
      c.v += LOAD.g * dt; c.y += c.v * dt; const x = c.x - this.base(L, T.clk), u = this.under(g.l, x - G[0] / 2, x + G[0] / 2); s.x = c.x; s.y = LOAD.top;
      if (u && c.y + G[1] >= u.y) { const q = { id: c.id, k: c.k, x: fix(x), y: fix(u.y - G[1]), on: u.on }; g.l.push(q); g.now = null; g.wait = .28; tell(T, "load9", c.x, u.y, 50, { k: c.k, x }); for (let i = 0; i < 9; i++) { const f = this.fall(L, g.l); if (!f) break; const gone = g.l.filter(q => f.out.includes(q.id)); g.l = g.l.filter(q => !f.out.includes(q.id)); s.lost += gone.length; tell(T, "slide9", c.x, u.y, 80, { way: f.way, l: gone, base: fix(this.base(L, T.clk)) }); g.wait = .8; } }
      else if (c.y > 92) { s.lost++; tell(T, "slide9", c.x, 90, 60, { way: x < 0 ? -1 : 1, l: [], base: 0 }); g.now = null; g.wait = .4; }
      if (!g.now) { s.high = g.l.reduce((m, q) => Math.max(m, LOAD.y - q.y), 0); if (s.lost > (L.spare || 0)) s.sunk = 1; else if (!L.duel && g.l.length >= L.need) s.sunk = 2; } T.rest(false, dt);
    },
    finish(M, T, s) { const L = M.L, w = M.turn, n = T.g.l.length, r = { n, high: Math.round(s.high), lost: s.lost, bad: s.sunk === 1 ? 1 : 0 }; T.g = { l: [], k: 0, now: null, ph: 0, wait: 0 }; if (!w) M.points += n * 50; if (L.duel) { M.score[w] += r.high; if (w && M.count >= 2 * L.duel - 1 && (M.score[0] !== M.score[1] || M.count > 7)) M.over = over(M); else M.turn = 1 - w; return r; } M.throws--; M.score[0] = Math.max(M.score[0], n); M.end(M.score[0] >= M.need); return r; },
    stars: M => M.L.duel ? byLead(M, 5, 14) : byThrows(M),
    /* the best place for the piece that swings now */
    best(L, l, k) { const G = GOODS[k]; let b = null; for (let i = -28; i <= 28; i++) { const x = i * .5, u = this.under(l, x - G[0] / 2, x + G[0] / 2); if (!u) continue; let c = 0; for (const e of [0, -1.6, 1.6]) { const v = this.under(l, x + e - G[0] / 2, x + e + G[0] / 2); if (!v || this.fall(L, l.concat({ id: 99, k, x: x + e, y: v.y - G[1], on: v.on }))) c += e ? 30 : 100; } c -= u.y * (L.duel ? -.15 : .3); c += Math.abs(x) * .15; if (!b || c < b[1]) b = [x, c]; } return b ? b[0] : 0; },
    auto(t, o) { const g = t.g, c = g.now, L = t.L; if (!c || c.v || t.saka.sunk) return 0; if (o.k !== c.id) { o.k = c.id; o.to = this.best(L, g.l, c.k) + (o.sd && o.rnd ? gauss(o.rnd) * o.sd * 46 : 0) + (o.miss && o.rnd && o.rnd() < o.miss * .2 ? 5 : 0); } if (c.t < .35) return 0; const u = LOAD.y - 12 - LOAD.top, T1 = Math.sqrt(2 * u / LOAD.g), x = c.x - this.base(L, t.clk + T1) - o.to; return Math.abs(x) < .35 ? 1 : 0; },
    value: t => t.g.l.length + t.saka.high * .05, idea: () => ({ x: 0, ang: 0, pow: .55, cur: 0 }),
  };

  /* ---------- Зимняя рыбалка: the сақа sinks through the hole and a fish takes it. Held, the line is wound in and tightens; let go, it slackens. It snaps when it is too tight, and the fish slips off when it hangs loose ----------
     a fish: x and depth where it lives, how heavy, how strong, how long between its jerks, how short the warning */
  const ICE = { y: -6, y1: 92, reel: 21, near: 10 };
  GAMES.muzbaliq = {
    lead: 1, hold: 1, span: 1, pace: 3, setup(T, L) { T.g = { to: 0, off: [] }; T.b = []; }, from: () => [0, -20, .8], speed: () => 60, stops: () => 30, reach: () => 0, deep: p => 14 + 74 * p,
    who(T, y) { let k = -1, d = ICE.near; T.L.pond.forEach((q, i) => { const e = Math.abs(q[1] - y); if (!T.g.off.includes(i) && e < d) { d = e; k = i; } }); return k; },
    lead() {}, tap(T, k) { T.saka.hand = k > 0 ? 1 : 0; },
    launch(T, s, ang, pow) { s.y9 = this.deep(pow); s.fish = this.who(T, s.y9); s.x = 0; s.y = ICE.y; s.q = 3; s.k = .8; s.w = 0; s.ten = 0; s.loose = 0; s.hand = 0; s.mode = 0; s.left = 0; s.i = 0; s.d = 0; s.f = 0; s.out = 0; s.d0 = 1; },
    step(T, dt, s) {
      const L = T.L; if (s.sunk) return T.rest(true, dt, s.sunk === 1 ? .9 : .6); if (!s.bite) { if (s.y < s.y9) { s.y = Math.min(s.y9, s.y + 62 * dt); return T.rest(false, dt); } s.out += dt; if (s.out > .45) { if (s.fish < 0) { s.sunk = 4; tell(T, "empty9", s.x, s.y, 20); return; } s.bite = 1; const q = L.pond[s.fish]; s.d = s.d0 = q[1] - ICE.y; s.ten = .3; s.left = 1; tell(T, "bite9", q[0], q[1], 60, { i: s.fish }); } return T.rest(false, dt); }
      const q = L.pond[s.fish], z = k => dice(T.seed, T.sn * 61 + s.i * 5 + k + s.fish * 17), way = T.last.way, hold = way !== undefined ? way !== "" && way[way.length - 1] !== "!" : s.hand; s.held = hold ? 1 : 0;
      /* it rests, it gathers itself, it jerks */
      s.left -= dt; if (s.left <= 0) { s.i++; if (s.mode === 0) { s.mode = 1; s.left = q[5] || .4; tell(T, "warn8", s.x, s.y, 30); } else if (s.mode === 1) { s.mode = 2; s.left = .5 + z(1) * .55; tell(T, "jerk9", s.x, s.y, 60); } else { s.mode = 0; s.left = q[4] * (.6 + z(2) * .8); } }
      s.tire = Math.max(q[6] || .5, 1 - (s.out - .45) * .04); s.out += dt; const F = q[3] * s.tire * (s.mode === 2 ? 1 : s.mode === 1 ? .45 : .28); s.f = F; if (hold) { s.ten += (.22 + F * 1.25) * dt; s.d -= ICE.reel * (1 - F * .62) * dt; } else { s.ten -= (.95 - F * .35) * dt; s.d += F * 13 * dt; } s.d = Math.min(s.d, s.d0 + 6); if (s.ten < 0) s.ten = 0; s.loose = s.ten < .03 && !hold ? s.loose + dt : 0;
      const u = clamp(s.d / s.d0, 0, 1.1); s.x = q[0] * u + sin(T.t * 3) * 3 * u * F; s.y = ICE.y + s.d; if (s.ten >= 1) { s.sunk = 2; tell(T, "snap8", s.x, s.y, 90); } else if (s.loose > 1.1) { s.sunk = 3; tell(T, "slip8", s.x, s.y, 40); } else if (s.d <= 0) { s.sunk = 1; tell(T, "catch9", 0, ICE.y, 70, { i: s.fish, kg: q[2] }); } else if (T.n > L.limit - 300) s.sunk = 3; T.rest(false, dt);
    },
    copyMore(t, T) { t.sn = T.sn; },
    finish(M, T, s) { const L = M.L, w = M.turn, q = s.sunk === 1 ? L.pond[s.fish] : null, r = { n: q ? q[2] : 0, fish: s.fish, snap: s.sunk === 2 ? 1 : 0, slip: s.sunk === 3 ? 1 : 0, none: s.sunk === 4 ? 1 : 0 }; if (q) T.g.off.push(s.fish); M.score[w] += r.n; if (!w) M.points += r.n * 30; const left = L.pond.some((_, i) => !T.g.off.includes(i)); if (L.duel) { if (!left || M.count >= 2 * L.duel - 1 && w && (M.score[0] !== M.score[1] || M.count > 2 * L.duel + 5)) M.over = over(M); else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); if (!M.over && !left) M.over = "lose"; } return r; },
    stars: M => M.L.duel ? byLead(M, 6, 18) : byThrows(M),
    auto(t, o) { const s = t.saka, L = t.L; if (!s.bite || s.sunk || s.out < (o.at9 || 0)) return 0; if (o.i !== s.i) { o.i = s.i; const late = (o.sd && o.rnd ? o.sd * 1.6 : 0) + (o.miss && o.rnd && o.rnd() < o.miss * .5 ? .3 : 0); if (late > .02) { o.at9 = s.out + late; return 0; } } const q = L.pond[s.fish], hot = s.mode === 2 ? .52 : s.mode === 1 ? .55 : .8, want = o.on ? s.ten < hot + (s.mode === 0 ? .06 : 0) : s.ten < hot - .3; if (want === !!o.on) return 0; o.on = want ? 1 : 0; o.at9 = s.out + .05; if (o.led) { t.wish = want ? 0 : null; return 0; } return want ? 1 : -1; },
    value(t, T) { const s = t.saka; return s.sunk === 1 ? T.L.pond[s.fish][2] : s.fish < 0 ? -1 : 0; },
    idea(T, rnd) { const l = T.L.pond.map((q, i) => i).filter(i => !T.g.off.includes(i)), q = T.L.pond[l[Math.floor(rnd() * l.length)]] || [0, 30]; return { x: 0, ang: 0, pow: clamp((q[1] - 14) / 74, .02, 1), cur: 0 }; },
  };

  Object.assign(A.games, { DITCH, SHOP, ROLL, LOAD, GOODS, ICE });
/*levels*/
  for (const k of ["taryq", "tsheber", "tsyzba", "tjuk", "tbaliq"]) SURF[k] = { mu: 100, sakaMu: 60, e: .5 };
  put("taryq", "aryq", { wide: 0, step: 4, sharp: .2, fixed: 1, limit: 2400, line: 84 }, [
    { name: "Первый арық", spring: [-8, -36], trees: [[18, 62, 1]], rocks9: [[-2, -6, 8], [16, 20, 7], [-18, 30, 7]], rope: 90, need: 1, throws: 4, tip: "Ведите пальцем от родника вниз, к яблоне. Вода бежит по канаве и несёт сақа" },
    { name: "Воду надвое", spring: [0, -38], trees: [[-26, 60, 1], [26, 58, 1]], rocks9: [[0, -8, 7], [-16, 16, 7], [16, 14, 7], [0, 38, 8], [-32, 34, 5]], rope: 74, need: 2, throws: 5, tip: "Второй арық можно начать от первого, там, где уже есть вода" },
    { name: "Успеть до жары", spring: [-26, -38], trees: [[26, 34, 1], [-22, 68, 1], [12, 72, 1]], rocks9: [[-10, -14, 7], [8, 4, 7], [-22, 22, 7], [4, 46, 7], [32, 8, 5]], sand: [[-36, 32, -8, 46], [12, 10, 36, 20]], rope: 80, water: 150, need: 3, throws: 6, tip: "Воды немного, а песок выпивает втрое больше. Ведите коротко и мимо песка" },
    { name: "Таусоғар", foe: "Таусоғар", duel: 5, sd: 1.5, tries: 4, spring: [0, -40], trees: [[-28, 10, 2], [29, 6, 2], [-10, 44, 3], [27, 50, 4], [-28, 70, 5], [6, 74, 5]], rocks9: [[-8, -16, 6], [12, -14, 6], [-16, 28, 7], [10, 24, 7], [16, 64, 5], [-8, 60, 5]], rope: 62, tip: "У каждого свой сад. Чем дальше яблоня, тем больше на ней яблок. При равном счёте побеждает тот, кто копал меньше" },
  ].map(L => Object.assign({ need: L.trees.length }, L)));
  put("tsheber", "sheber", { wide: 24, step: 8, sharp: .22, limit: 3600, line: 86 }, [
    { name: "Одна доска", items: [1, 0, 0], walls: [[-36, -8, 16, -8]], spots: [[26, -28], [26, 6], [-14, 24], [6, 40]], good: [["2000", 24, .19, .9]], on: [[-6, -28], [-20, -28]], throws: 5, tip: "Тапните по кругу, и там появится доска. Ещё тап, и она повернётся. Потом бросайте" },
    { name: "Доска и батут", items: [1, 1, 0], walls: [[-36, 22, 36, 22], [-36, -12, 14, -12]], spots: [[-24, 40], [0, 40], [25, 40], [25, -28], [25, 4], [-4, 4]], good: [["003200", 24, -.02, .9], ["300000", -24, 0, .75]], on: [[-2, -28], [-20, -28], [-26, 4]], throws: 7, tip: "Батут перебросит сақа через стену. Предметы можно переставлять перед каждым броском" },
    { name: "Полный верстак", items: [1, 1, 1], walls: [[-36, 32, 36, 32], [0, -18, 0, 32], [-36, -18, 0, -18], [16, 14, 36, 14]], spots: [[-20, 48], [8, 48], [8, 0], [8, -34], [30, -20], [-20, 2]], good: [["030200", 8, -.05, .9], ["031000", 8, .02, .5], ["300000", 0, -.55, 1], ["030200", 8, -.04, 1]], on: [[-10, -34], [-26, -34], [28, 4], [-28, 12], [-10, -6]], throws: 9, tip: "Доска поворачивает, батут поднимает, барабан отбивает. Решений несколько" },
    { name: "Ұста", foe: "Ұста", duel: 4, sd: 1.7, tries: 6, one: 1, items: [2, 1, 1], kit0: "000000", walls: [[-36, 24, -10, 24], [10, 24, 36, 24], [-12, -8, 12, -8]], spots: [[-24, 40], [24, 40], [0, 10], [-26, -26], [26, -26], [0, -26]], on: [[-26, 4], [26, 4], [-10, -26], [10, -26], [0, -38], [-28, -40], [28, -40]], tip: "Верстак общий: за ход один предмет. Что вы поставили, поможет и мастеру" },
  ].map(L => Object.assign({ need: L.on.length }, L)));
  put("tsyzba", "syzba", { wide: 0, step: 4, sharp: .2, fixed: 1, limit: 2400, line: 84 }, [
    { name: "Первая горка", at9: [-30, -33], land: [[[-42, -30], [-24, -30]], [[10, 60], [42, 60]]], on: [[18, 57], [25, 57], [32, 57]], rope: 120, throws: 4, tip: "Проведите линию от уступа к асыкам. Сақа покатится по ней, как с горки" },
    { name: "Краски меньше", at9: [-30, -33], land: [[[-42, -30], [-24, -30]], [[13, 30], [42, 30]], [[-42, 74], [-22, 74]]], on: [[19, 27], [26, 27], [33, 27]], rope: 62, throws: 5, tip: "На весь путь краски не хватит. Пусть сақа разгонится и перелетит" },
    { name: "Яма и батут", at9: [-30, -33], land: [[[-42, -30], [-25, -30]], [[20, 6], [42, 6]], [[-8, 78], [-8, 62]], [[16, 78], [16, 62]]], tramps: [[4, 76, 10, 150]], on: [[25, 3], [32, 3], [4, 28]], rope: 35, throws: 7, tip: "Внизу батут. Направьте сақа на него, и он подбросит её до верхнего уступа" },
    { name: "Суретші", foe: "Суретші", duel: 3, sd: 1.6, tries: 12, at9: [-30, -33], land: [[[-42, -30], [-24, -30]], [[0, 64], [42, 64]], [[21, 20], [42, 20]]], sets: [[[10, 61], [18, 61]], [[26, 17], [33, 17]], [[25, 61], [33, 61]]], on: [[10, 61], [18, 61]], rope: 110, tip: "Собьёте оба асыка, и в счёт пойдёт вся краска, что осталась. У кого её больше" },
  ].map(L => Object.assign({ need: L.on.length }, L)));
  put("tjuk", "juk", { wide: 0, step: 4, sharp: 0, fixed: 1, easy: 1, limit: 10800, line: 84 }, [
    { name: "Верблюд стоит", goods: [0, 1, 2, 4, 1, 3, 0, 4], swing: [24, 1.9, .06], spare: 1, need: 7, throws: 3, tip: "Тап начинает, второй тап отпускает вещь. Уложите семь, и чтобы ничего не съехало" },
    { name: "Верблюд идёт", goods: [1, 0, 3, 1, 4, 2, 0, 1, 4], swing: [24, 1.9, .06], walk: [8, 1.4], spare: 1, need: 8, throws: 4, tip: "Верблюд шагает, спина ходит туда и сюда. Отпускайте с опережением" },
    { name: "Дорога в гору", goods: [1, 3, 0, 4, 1, 2, 3, 0, 1, 4], swing: [24, 2, .05], walk: [6, 1.1], hill: .2, spare: 1, need: 9, throws: 5, tip: "На подъёме вьюк тянет назад. Кладите ближе к шее, там он держится" },
    { name: "Керуенбасы", foe: "Керуенбасы", duel: 1, sd: 0, tries: 1, slip: .5, goods: [0, 3, 2, 0, 3, 4, 2, 3, 0, 4], swing: [24, 2, .07], walk: [5, 1.2], spare: 0, need: 9, tip: "Десять вещей у каждого. Чей вьюк встанет выше, но первая упавшая всё кончает" },
  ]);
  put("tbaliq", "muzbaliq", { wide: 0, step: 4, sharp: .1, fixed: 1, limit: 7200, line: 84 }, [
    { name: "Первая поклёвка", pond: [[-14, 26, 2, .4, 1.5, .6], [16, 38, 3, .5, 1.4, .6], [-18, 54, 4, .58, 1.3, .55]], need: 5, throws: 5, tip: "Зажмите палец, чтобы тянуть, отпустите, чтобы леска ослабла. Красное значит, вот-вот лопнет" },
    { name: "Хитрая рыба", pond: [[18, 24, 2, .6, .8, .3], [-20, 42, 5, .78, .75, .28], [14, 60, 7, .85, .7, .28], [-10, 78, 8, .9, .8, .26]], need: 12, throws: 6, tip: "Она притворяется уставшей и сразу рвётся. Следите за поплавком" },
    { name: "Жайын", pond: [[-20, 24, 2, .5, 1.1, .4], [18, 42, 4, .68, 1, .4], [-6, 78, 40, 1.1, .95, .4, .6]], need: 40, throws: 6, tip: "На самом дне лежит огромный сом. Тяните назад до упора, чтобы достать до него" },
    { name: "Көлтаусар", foe: "Көлтаусар", duel: 4, sd: .1, tries: 5, slip: .5, pond: [[-20, 20, 3, .5, 1.2, .4], [20, 28, 5, .6, 1.1, .4], [-14, 38, 8, .7, 1, .38], [18, 48, 11, .78, 1, .36], [-20, 60, 15, .86, .9, .34], [12, 70, 20, .92, .9, .34], [-4, 82, 30, 1.0, .9, .34]], tip: "Озеро одно на двоих. Самую тяжёлую рыбу достать труднее, но и весит она больше" },
  ].map(L => Object.assign({ need: L.duel || 1 }, L)));
/*levels end*/
  if (typeof module !== "undefined") require("./play10.js");
})(typeof module !== "undefined" ? module.exports : globalThis);
