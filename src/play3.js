/* Асық ату: the land of games, part three, the games of the steppe: tug of war, coins from the saddle, the white bone, five stones, wrestling, Хан талапай. The same rules of writing as in play.js */
(function (root) {
  "use strict";
  const A = typeof module !== "undefined" ? require("./engine.js").Asyk : root.Asyk, { GAMES, SURF, sin, cos, len } = A, { slow, go, tell, bounce, aimAt, clamp, fix, pickX, PI, put } = A.toy;
  /* numbers that look like chance and are the same everywhere; unlike the dice of play2.js, neighbours have nothing to do with each other */
  const P9 = 67108859, dice = (seed, n) => { let v = ((Math.floor(seed) % P9 + P9) % P9 + (n % P9) * 40503 + 1) % P9; for (let i = 0; i < 5; i++) v = (v * v + 12345 * v + 77 + i) % P9; return v / P9; };
  const inBox = (T, s, x, y0, y1, e) => { for (const w of [[-x, y1, -x, y0], [x, y1, x, y0], [-x, y0, x, y0], [-x, y1, x, y1]]) bounce(T, s, w, 0, e); }, byThrows = M => M.throws >= 2 ? 3 : M.throws >= 1 ? 2 : 1, byLead = (M, a, b) => { const d = M.score[0] - M.score[1]; return d >= b ? 3 : d >= a ? 2 : 1; };

  /* ---------- Арқан тартыс: the сақа is tied to our end of the rope and is thrown back, away from the rival. Where it comes to rest it holds the rope: earth holds for one, a tuft for two, a stone for three, mud for nothing.
     A hold is torn out once it was used. Then the other side pulls, as strong as it was said beforehand ---------- */
  const ROPE = { mid: 24, gap: 7, long: 67 };
  GAMES.arqan = {
    setup(T, L) { T.g = { k: 0, help: 0 }; const l = (L.spots || []).map(q => [q[0], q[1], q[2], 0]); T.b = (L.duel ? l.concat(l.map(q => [-q[0], 2 * ROPE.mid - q[1], q[2], 1])) : l).map((q, i) => ({ id: i, x: q[0], y: q[1], kind: q[2], own: q[3], q: q[2] === 3 ? 4.4 : q[2] === 9 ? 6 : 5.4 })); },
    from: T => T.who ? [0, ROPE.mid - ROPE.gap, .92] : [0, ROPE.mid + ROPE.gap, .92], stops: (T, p) => 9 + 57 * p, speed(T, p) { return Math.sqrt(160 * this.stops(T, p)); },
    mud: (T, s) => (T.L.mud || []).some(m => len(s.x - m[0], s.y - m[1]) < m[2]),
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = 3.6; s.m = 2; s.k = .92; s.w = 4; s.x0 = s.x; s.y0 = s.y; },
    step(T, dt, s) { slow(s, this.mud(T, s) ? 20 : 80, dt); go(s, dt); inBox(T, s, 33, -44, 93, .35); if ((s.vx || s.vy) && len(s.x - s.x0, s.y - s.y0) > ROPE.long) { s.vx = s.vy = 0; tell(T, "taut", s.x, s.y, 60); } T.rest(!s.vx && !s.vy, dt, .2); },
    hold(T, s, w) { let o = null; for (const b of T.b) if (b.own === w && !b.used && len(s.x - b.x, s.y - b.y) < b.q + 1.4 && (!o || b.kind > o.kind)) o = b; return o ? { n: o.kind === 9 ? 1 : o.kind, b: o } : { n: this.mud(T, s) ? 0 : 1, b: null }; },
    wrong: (w, s) => w ? s.y > ROPE.mid - 2 : s.y < ROPE.mid + 2,
    pull(L, n) { return L.pull ? L.pull[n % L.pull.length] : 0; },
    finish(M, T, s) {
      const L = M.L, g = T.g, w = M.turn, h = this.wrong(w, s) ? { n: 0, b: null } : this.hold(T, s, w), r = { n: h.n, hold: h.b ? h.b.kind : 0, back: this.wrong(w, s) ? 1 : 0 }; if (h.b) { h.b.used = 1; if (h.b.kind === 9) { g.help++; r.friend = 1; } }
      if (!w) M.points += h.n * 60; if (L.duel) { g.k += w ? -h.n : h.n; M.turn = 1 - w; if (T.b.every(b => b.own !== w || b.used)) { for (const b of T.b) if (b.own === w) b.used = 0; r.fresh = 1; } if (g.k >= L.need) M.over = "win"; else if (g.k <= -L.need) M.over = "lose"; else if (M.count >= 23) M.over = g.k > 0 ? "win" : "lose"; M.score = [Math.max(0, g.k), Math.max(0, -g.k)]; return r; }
      M.throws--; g.k += h.n + g.help - (r.friend ? 1 : 0); if (g.k < L.need) { r.pulled = this.pull(L, M.count); g.k -= r.pulled; } M.score[0] = Math.max(0, g.k); if (g.k <= -L.need) M.over = "lose"; else M.end(g.k >= L.need); return r;
    },
    stars: M => M.L.duel ? M.count <= 15 ? 3 : M.count <= 19 ? 2 : 1 : byThrows(M),      // eight throws of one's own and ten
    value(t, T) { const s = t.saka, w = T.who; if (this.wrong(w, s)) return -3; const h = this.hold(T, s, w); return h.n + (h.b && h.b.kind === 9 && T.L.pull ? 2.6 : 0); },
    idea(T, rnd) { const w = T.who, l = T.b.filter(b => b.own === w && !b.used), b = l[Math.floor(rnd() * l.length)], [x, y] = this.from(T); if (!b) return { x: 0, ang: w ? (rnd() - .5) : PI + (rnd() - .5), pow: .3 + rnd() * .5, cur: 0 }; return { x: 0, ang: aimAt(x, y, b.x + (rnd() - .5) * 4, b.y + (rnd() - .5) * 4), pow: clamp((len(b.x - x, b.y - y) - 9) / 57, .02, 1), cur: 0 }; },
  };

  /* ---------- Теңге ілу: the сақа rides at full speed along the line it was sent. A tap makes the rider lean to that side for a moment, and the hand picks up what lies there ---------- */
  const RIDE = { y0: 88, y1: -42, arm: 7.4, grab: 4.4, t0: .03, t1: .25, up: .46, fast: .6 };
  GAMES.tenge = {
    coins(T) { T.b = T.L.coins.map((q, i) => ({ id: i, x: q[0], y: q[1] })); }, setup(T) { T.g = {}; this.coins(T); },
    from: (T, x) => [x, RIDE.y0, .92], speed: (T, p) => 56 + 56 * p, stops: () => 140,
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.ux = sin(ang); s.uy = -cos(ang); s.vx = s.ux * v; s.vy = s.uy * v; s.q = 4; s.k = .92; s.w = 0; s.lt = 9; s.side = 0; s.got = 0; s.fast = pow >= RIDE.fast ? 1 : 0; },
    tap(T, k) { const s = T.saka; if (s.sunk || s.lt < RIDE.up) return; s.side = k; s.lt = 0; tell(T, "lean", s.x, s.y, 0, { k }); },
    hand: s => [s.x - s.uy * RIDE.arm * s.side, s.y + s.ux * RIDE.arm * s.side],
    step(T, dt, s) {
      if (!s.sunk) { go(s, dt); s.lt += dt; if (s.side && s.lt > RIDE.t0 && s.lt < RIDE.t1) { const [x, y] = this.hand(s); for (const b of T.b) if (!b.off && len(b.x - x, b.y - y) < RIDE.grab) { b.off = 1; s.got++; tell(T, "coin", b.x, b.y, 30, { id: b.id, n: s.fast ? 2 : 1 }); } for (const q of T.L.thorns || []) if (len(q[0] - x, q[1] - y) < q[2] + 1) { s.hurt = 1; s.sunk = 1; tell(T, "thorn", q[0], q[1], 60); } }
        for (const q of T.L.thorns || []) if (!s.sunk && len(q[0] - s.x, q[1] - s.y) < q[2] + 2.4) { s.hurt = 1; s.sunk = 1; tell(T, "thorn", q[0], q[1], 80); } if (s.y < RIDE.y1 || s.x > 40 || s.x < -40) s.sunk = 1; if (s.sunk) s.vx = s.vy = 0; }
      T.rest(!!s.sunk, dt, s.hurt ? .5 : .12);
    },
    finish(M, T, s) { const L = M.L, w = M.turn, r = { n: s.got * (s.fast ? 2 : 1), got1: s.got, hurt: s.hurt || 0, fast: s.fast }; M.score[w] += r.n; if (!w) M.points += r.n * 50; T.b = T.b.filter(b => !b.off); if (!T.b.length || L.duel && T.b.length < 2) { this.coins(T); r.fresh = 1; } if (L.duel) { if (M.score[w] >= L.duel) M.over = w ? "lose" : "win"; else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r; },
    /* somebody rides along: when a coin will be beside the hand, it is time to lean */
    auto(t, o) { const s = t.saka; if (s.sunk || s.lt < RIDE.up) return 0; if (o.wait > 0) { o.wait--; return o.wait ? 0 : o.k; } const v = len(s.vx, s.vy); for (const b of t.b) { if (b.off) continue; const dx = b.x - s.x, dy = b.y - s.y, a = dx * s.ux + dy * s.uy, c = -dx * s.uy + dy * s.ux, m = c < 0 ? -1 : 1; if (a > 0 && a < v * .15 && c * m > RIDE.arm - 3.6 && c * m < RIDE.arm + 3.6) { if (o.miss && o.rnd() < o.miss) { o.wait = 60; o.k = m; return 0; } return m; } } return 0; },
    value: (t, T) => t.saka.got * (t.saka.fast ? 2 : 1) - (t.saka.hurt ? .6 : 0),
    idea(T, rnd) { const l = T.b, a = l[Math.floor(rnd() * l.length)], b = l[Math.floor(rnd() * l.length)], m = rnd() < .5 ? 1 : -1, n = rnd() < .5 ? 1 : -1, x = pickX(T, rnd); let ang = aimAt(x, RIDE.y0, a.x + RIDE.arm * m, a.y); if (a !== b && rnd() < .7) { const p = a.y > b.y ? [a, b] : [b, a], x0 = p[0].x + RIDE.arm * m, x1 = p[1].x + RIDE.arm * n, k = (x1 - x0) / Math.min(-1, p[1].y - p[0].y), q = x0 + k * (RIDE.y0 - p[0].y), st = T.L.step || 2, xx = clamp(Math.round(q / st) * st, -(T.L.wide || 24), T.L.wide || 24); return { x: xx, ang: aimAt(xx, RIDE.y0, x1, p[1].y), pow: .02 + rnd() * .98, cur: 0 }; } return { x, ang, pow: .02 + rnd() * .98, cur: 0 }; },
  };

  /* ---------- Ақсүйек: a white bone lies somewhere in the night. Where the сақа stops, the bone answers from as far away as it is: a ring as wide as the way to it. The bone lies on that ring ---------- */
  const NIGHT = { x: 27, y0: -34, y1: 52 };
  GAMES.aqsuiek = {
    setup(T) { T.g = { s: 0, n: 0, bones: [], rings: [] }; T.b = []; },
    place(T, n, not) { const L = T.L; let p = [0, 0]; for (let k = 0; k < 60; k++) { p = [fix((dice(T.seed, n * 131 + k * 2) * 2 - 1) * NIGHT.x), fix(NIGHT.y0 + dice(T.seed, n * 131 + k * 2 + 1) * (NIGHT.y1 - NIGHT.y0))]; if ((L.trees || []).every(q => len(q[0] - p[0], q[1] - p[1]) > q[2] + 6) && not.every(q => len(q[0] - p[0], q[1] - p[1]) > 26)) return p; } return p; },
    ready(M, T) { const g = T.g; if (M.count || g.s === M.seed && g.bones.length) return; g.s = M.seed; g.n = 0; g.rings = []; g.bones = []; for (let i = 0; i < (M.L.two ? 2 : 1); i++) g.bones.push(this.place(T, ++g.n, g.bones)); },
    from: (T, x) => [x, T.L.line, .96], mu: 60, stops: (T, p) => 20 + 104 * p, speed(T, p) { return Math.sqrt(120 * this.stops(T, p)); }, near(T, x, y) { let d = 999; for (const b of T.g.bones) d = Math.min(d, len(b[0] - x, b[1] - y)); return d; },
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = 3.6; s.m = 1; s.k = .96; s.w = 5; s.found = -1; },
    step(T, dt, s) { if (!s.sunk) { slow(s, 60, dt); go(s, dt); inBox(T, s, 33, -41, 97, .6); for (const q of T.L.trees || []) bounce(T, s, [q[0], q[1], q[0], q[1]], q[2], .6); T.g.bones.forEach((b, i) => { if (s.found < 0 && len(b[0] - s.x, b[1] - s.y) < s.q + 3) { s.found = i; s.sunk = 1; s.vx = s.vy = 0; tell(T, "found", b[0], b[1], 80); } }); } T.rest(!!s.sunk || !s.vx && !s.vy, dt, .25); },
    finish(M, T, s) {
      const L = M.L, g = T.g, w = M.turn, r = { n: 0 }; if (s.found >= 0) { r.n = 1; r.bone = g.bones[s.found].slice(); M.score[w]++; if (!w) M.points += 250; g.bones.splice(s.found, 1); const all = M.score[0] + M.score[1]; if (L.two && g.bones.length) { for (const q of g.rings) q[2] = fix(this.near(T, q[0], q[1])); r.again1 = 1; } else { g.rings = []; if (L.duel ? M.score[w] < L.duel : all < M.need) g.bones.push(this.place(T, ++g.n, [])); } }
      else { const d = this.near(T, s.x, s.y); r.far = fix(d); g.rings.push([fix(s.x), fix(s.y), fix(d)]); if (g.rings.length > 6) g.rings.shift(); }
      if (L.duel) { if (M.score[w] >= L.duel) M.over = w ? "lose" : "win"; else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r;
    },
    /* the opponent and the hints know only the rings, never the bone */
    value(t, T) { const s = t.saka, l = T.g.rings; if (!l.length) return -len(s.x, s.y - 8) * .02; let v = 0; for (const q of l) { const e = Math.abs(len(q[0] - s.x, q[1] - s.y) - q[2]); v -= T.L.two ? Math.min(e, 14) : Math.min(e, 40); if (q[2] > 8 && len(q[0] - s.x, q[1] - s.y) < 5) v -= 20; } return v; },
    idea(T, rnd) { const l = T.g.rings, x = pickX(T, rnd); let p = [(rnd() * 2 - 1) * NIGHT.x, NIGHT.y0 + rnd() * (NIGHT.y1 - NIGHT.y0)], top = 1e9; if (l.length) for (let i = 0; i < 40; i++) { const a = rnd() * 2 * PI, q = l[Math.floor(rnd() * l.length)], c = [q[0] + cos(a) * q[2], q[1] + sin(a) * q[2]]; if (c[0] > NIGHT.x + 1 || c[0] < -NIGHT.x - 1 || c[1] < NIGHT.y0 - 1 || c[1] > NIGHT.y1 + 1) continue; let e = 0; for (const z of l) e += Math.abs(len(z[0] - c[0], z[1] - c[1]) - z[2]); if (e < top) { top = e; p = c; } } return { x, ang: aimAt(x, T.L.line, p[0], p[1]), pow: clamp((len(p[0] - x, p[1] - T.L.line) - 20) / 104, .02, 1), cur: 0 }; },
  };

  /* ---------- Бес тас: one stone goes up, and while it is in the air the hand runs along the line and picks up the others: exactly as many as are asked for. Then the first one has to be caught ---------- */
  const HAND5 = 4.2;
  GAMES.bestas = {
    setup(T) { T.g = { s: 0, p: null }; T.b = []; },
    /* four stones for the groups that are to be taken: every group lies along a line of its own, and nothing else lies on that line */
    deal(T, n, groups) {
      let l = []; for (let k = 0; k < 400; k++) { const d = i => dice(T.seed, n * 997 + k * 23 + i); let c = 0; l = []; const ways = []; for (const m of groups) { const x0 = d(c++) * 36 - 18, a = (d(c++) - .5) * 1.1, u = sin(a), v = -cos(a), way = []; let far = 26 + d(c++) * (groups.length > 2 ? 46 : m > 2 ? 6 : 26); for (let i = 0; i < m; i++) { const j = (d(c++) - .5) * 3.4; way.push(l.length); l.push([fix(x0 + u * far - v * j), fix(T.L.line + v * far + u * j)]); far += 13 + d(c++) * (m > 3 ? 5 : 10); } ways.push([x0, a, far - 10, way]); }
        if (!l.every((p, i) => p[0] < 27 && p[0] > -27 && p[1] > -30 && p[1] < 56 && l.every((q, j) => i === j || len(p[0] - q[0], p[1] - q[1]) > 9.5))) continue; if (ways.every(w => l.every((p, i) => { if (w[3].includes(i)) return true; return this.off(T, w[0], w[1], w[2] + 4, p[0], p[1]) > HAND5 + 2; }))) break; }
      return l.map((p, i) => ({ id: i, x: p[0], y: p[1] }));
    },
    off(T, x, a, d, px, py) { const u = sin(a), v = -cos(a), dx = px - x, dy = py - T.L.line, k = clamp(dx * u + dy * v, 0, d); return len(dx - u * k, dy - v * k); },
    ready(M, T) { const L = M.L, g = T.g; if (!M.count && (g.s !== M.seed || !g.p)) { g.s = M.seed; g.n = 0; g.p = [0, 1].map(w => ({ i: 0, j: 0, b: this.deal(T, w * 50 + 1, L.list[0]) })); } if (g.p) T.b = g.p[T.who].b.map(b => Object.assign({}, b)); }, ask(T, w = T.who) { const p = T.g.p && T.g.p[w], l = T.L.list; return p ? l[p.i % l.length][p.j] : 1; },
    from: (T, x) => [x, T.L.line, .92], stops: () => 30, reach: (T, p) => 26 + 78 * p, time: (T, p) => .95 + .95 * p, win: p => .2 - .07 * p,
    launch(T, s, ang, pow) { s.ux = sin(ang); s.uy = -cos(ang); s.D = this.reach(T, pow); s.A = this.time(T, pow); s.W = this.win(pow) * (T.L.ease || 1); s.fl = 0; s.vx = s.vy = 0; s.k = .92; s.q = 3.4; s.w = 7; s.h = 0; s.mine = []; s.ok = 0; },
    tap(T) { const s = T.saka; if (s.done1 || s.fl < s.A - .34) return; s.done1 = 1; const e = s.fl - s.A; s.ok = e <= s.W && e >= -s.W ? 1 : 0; tell(T, s.ok ? "caught" : "slip", s.x, s.y, 40); },
    step(T, dt, s) { s.fl += dt; const o = s.A * .42, k = s.fl / o; s.h = k < 1 ? s.D * k : Math.max(0, s.D * (2 - k)); if (k < 1) for (const b of T.b) if (!b.off) { const dx = b.x - s.x, dy = b.y - s.y, a = dx * s.ux + dy * s.uy, c = dx * s.uy - dy * s.ux; if (a > 0 && a < s.h && c < HAND5 && c > -HAND5) { b.off = 1; s.mine.push(b.id); tell(T, "grab", b.x, b.y, 30, { id: b.id }); } } if (!s.done1 && s.fl > s.A + s.W) { s.done1 = 1; tell(T, "slip", s.x, s.y, 40); } T.rest(!!s.done1 && s.fl > s.A, dt, .2); },
    finish(M, T, s) {
      const L = M.L, g = T.g, w = M.turn, p = g.p[w], n = this.ask(T, w), k = s.mine.length, r = { n: 0, k, ask: n }; if (!s.ok) r.drop = 1; else if (k !== n) r.wrong1 = 1; else { r.n = 1; M.score[w]++; if (!w) M.points += 80 * n; p.b = p.b.filter(b => !s.mine.includes(b.id)); p.j++; if (p.j >= L.list[p.i % L.list.length].length) { p.j = 0; p.i++; r.fresh = 1; p.b = this.deal(T, w * 50 + p.i + 1 + (++g.n) * 100, L.list[p.i % L.list.length]); } }
      if (L.duel) { if (M.score[w] >= L.duel) M.over = w ? "lose" : "win"; else if (!r.n) M.turn = 1 - w; else r.bonus = true; } else { M.throws--; M.end(M.score[0] >= M.need); } if (!M.over && r.wrong1 && p.b.length < 4 && L.list[p.i % L.list.length].length - p.j < 2 && k === 0) r.far1 = 1; return r;
    },
    auto(t, o) { const s = t.saka; if (s.done1) return 0; if (o.at === undefined) { o.at = s.A + (o.sd && o.rnd ? A.gauss(o.rnd) * o.sd : 0); if (o.miss && o.rnd() < o.miss) o.at = s.A + .4; } return s.fl >= o.at ? 1 : 0; },
    value(t, T) { const n = this.ask(T), k = t.saka.mine.length; return k === n ? 6 - t.saka.A : -Math.abs(k - n) * 2 - 1; },
    idea(T, rnd) { const n = this.ask(T), l = T.b, st = T.L.step || 2, W = T.L.wide || 24, a = l[Math.floor(rnd() * l.length)]; if (!a) return { x: 0, ang: 0, pow: .3, cur: 0 }; let x = clamp(Math.round((rnd() * 2 - 1) * W / st) * st, -W, W), ang, far = a; if (n > 1) { const b = l[Math.floor(rnd() * l.length)]; if (b !== a) { const p = a.y > b.y ? [a, b] : [b, a], k = (p[1].x - p[0].x) / Math.min(-.5, p[1].y - p[0].y); x = clamp(Math.round((p[0].x + k * (T.L.line - p[0].y)) / st) * st, -W, W); far = p[1]; ang = aimAt(x, T.L.line, (p[0].x + p[1].x) / 2, (p[0].y + p[1].y) / 2) + (rnd() - .5) * .04; } } if (ang === undefined) ang = aimAt(x, T.L.line, a.x, a.y) + (rnd() - .5) * .06; return { x, ang, pow: clamp((len(far.x - x, far.y - T.L.line) + 2 + rnd() * 10 - 26) / 78, .02, 1), cur: 0 }; },
  };

  /* ---------- Күрес: the балуан stands on his feet and rocks from side to side. A push with the swing makes it bigger, a push against it calms him down ---------- */
  GAMES.kures = {
    setup(T, L) { T.g = {}; T.b = L.men.map((q, i) => ({ id: i, x: q[0], y: q[1], w: q[2], own: q[3] === 0 ? 0 : 1, big: q[4] || 1, p: fix(.1 + .06 * i), v: .1, at: 0 })); },
    lean(b, clk) { const a = b.w * (clk - b.at); return b.p * cos(a) + b.v * sin(a); }, amp: b => len(b.p, b.v),
    place(b, clk) { const k = b.down ? 0 : this.lean(b, clk); return [b.x + k * 5, b.y, k]; }, R: b => 8.2 * b.big,
    from: (T, x) => T.who ? [x, -42, .92] : [x, T.L.line, .92], speed: (T, p) => 60 + 110 * p, stops: () => 130,
    launch(T, s, ang, pow) { const v = this.speed(T, pow), m = T.who ? -1 : 1; s.vx = sin(ang) * v; s.vy = -cos(ang) * v * m; s.q = 3.8; s.m = 1; s.k = .92; s.w = 5; s.met = -1; },
    /* a push: along the line between the two, only what goes sideways rocks him */
    push(T, b, j) { const a = b.w * (T.clk - b.at), p = this.lean(b, T.clk), v = b.v * cos(a) - b.p * sin(a), was = this.amp(b); b.p = p; b.v = v + j / b.big; b.at = T.clk; return this.amp(b) - was; },
    step(T, dt, s) {
      slow(s, 46, dt); go(s, dt); inBox(T, s, 34, -46, 92, .6);
      for (const b of T.b) if (!b.down) { const [x, y, k] = this.place(b, T.clk), dx = x - s.x, dy = y - s.y, d = len(dx, dy), R = this.R(b) + s.q; if (d < R && d > .01) { const nx = dx / d, ny = dy / d, f = s.vx * nx + s.vy * ny; s.x = x - nx * R; s.y = y - ny * R; if (f > 0) { s.vx -= 1.35 * f * nx; s.vy -= 1.35 * f * ny; const j = clamp(f * nx / 150, -.6, .6) * (T.L.push || 1), up = this.push(T, b, j); if (s.met < 0) s.met = b.id; tell(T, "shove", x - nx * this.R(b), y - ny * this.R(b), f, { id: b.id, up: fix(up) }); } } if (k >= 1 || k <= -1) { b.down = k > 0 ? 1 : -1; b.t = T.t; tell(T, "fall", x, y, 90, { id: b.id, own: b.own, k: b.down }); } }
      T.rest(!s.vx && !s.vy && T.b.every(b => b.down || this.amp(b) < 1), dt, .3);
    },
    finish(M, T, s) {
      const L = M.L, g = T.g, w = M.turn, r = { n: 0, met: s.met, falls: [] }; for (const b of T.b) { if (b.down) { r.falls.push(b.id); if (b.own) { M.score[0]++; r.n++; if (!w) M.points += 300; } else M.score[1]++; b.down = 0; b.w = fix(b.w * (L.up || 1)); b.p = .12; b.v = .1; b.at = T.clk; if (!L.duel && L.men.length > 1) b.gone = 1; } else { const a = b.w * (T.clk - b.at), p = this.lean(b, T.clk), v = b.v * cos(a) - b.p * sin(a), k = L.calm || .85; b.p = p * k; b.v = v * k; b.at = T.clk; } b.p = fix(b.p, 1e5); b.v = fix(b.v, 1e5); b.at = fix(b.at, 1e5); delete b.t; }
      T.b = T.b.filter(b => !b.gone); if (L.duel) { if (M.score[0] >= L.duel) M.over = "win"; else if (M.score[1] >= L.duel) M.over = "lose"; else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r;
    },
    value(t, T) { let v = 0; for (const b of t.b) { const o = T.b.find(q => q.id === b.id), foe = T.who ? !b.own : b.own; if (b.down) v += foe ? 9 : -9; else v += (this.amp(b) - this.amp(o)) * (foe ? 4 : -3); } return v; },
    idea(T, rnd) { const l = T.b.filter(b => T.who ? !b.own : b.own), b = l[Math.floor(rnd() * l.length)] || { x: 0, y: 0 }, x = pickX(T, rnd), y = this.from(T, x)[1], m = T.who ? -1 : 1; return { x, ang: aimAt(x, m * y, b.x + (rnd() - .5) * 22, m * b.y), pow: .3 + rnd() * .7, cur: 0 }; },
  };

  /* ---------- Хан талапай: the asyks are strewn on the felt, and everybody grabs at once. The сақа rolls through them, whatever it touches sticks to it, and it grows ---------- */
  const FELT = { x: 31, y0: -39, y1: 55 };
  GAMES.hantal = {
    setup(T) { T.g = { s: 0 }; T.b = []; },
    strew(T, n) { const L = T.L, o = []; for (let k = 0; k < 900 && o.length < L.many; k++) { const x = fix((dice(T.seed, n + k * 2) * 2 - 1) * 26), y = fix(-33 + dice(T.seed, n + k * 2 + 1) * 80); if (o.every(b => len(b.x - x, b.y - y) > 7.4) && (!L.khan || o.length || len(x, y - 2) < 14)) o.push({ id: o.length, x, y, khan: L.khan && !o.length ? 1 : 0, f: Math.floor(dice(T.seed, n + k * 3 + 7) * 4) }); } return o; },
    ready(M, T) { const g = T.g; if (M.count || g.s === M.seed && T.b.length) return; g.s = M.seed; T.b = this.strew(T, 11); },
    from: (T, x) => [x, T.L.line, 1], speed: (T, p) => 50 + 105 * p, stops: () => 130, grow: n => Math.min(8.4, 3.8 + n * .3),
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = 3.8; s.k = 1; s.w = 4; s.mine = []; },
    step(T, dt, s) {
      if (!s.sunk) { slow(s, 42, dt); go(s, dt); if (s.y < FELT.y1 - s.q) s.in1 = 1; for (const w of [[-FELT.x, 99, -FELT.x, FELT.y0], [FELT.x, 99, FELT.x, FELT.y0], [-FELT.x, FELT.y0, FELT.x, FELT.y0]]) bounce(T, s, w, 0, .86); if (s.in1) bounce(T, s, [-FELT.x, FELT.y1, FELT.x, FELT.y1], 0, .86);
        for (const b of T.b) if (!b.off && len(b.x - s.x, b.y - s.y) < s.q + 2.6) { if (b.khan && T.L.last && T.b.some(q => !q.off && !q.khan)) { s.burn = 1; s.sunk = 1; s.vx = s.vy = 0; tell(T, "angry", b.x, b.y, 90); break; } b.off = 1; s.mine.push(b.id); s.q = this.grow(s.mine.length); s.vx *= .92; s.vy *= .92; tell(T, "stick2", b.x, b.y, 30, { id: b.id, khan: b.khan, n: s.mine.length }); } }
      T.rest(!!s.sunk || !s.vx && !s.vy, dt, s.burn ? .5 : .25);
    },
    finish(M, T, s) {
      const L = M.L, w = M.turn, r = { n: 0, k: s.mine.length }; if (s.burn) { r.burn = 1; for (const b of T.b) b.off = 0; } else { for (const b of T.b) if (b.off) r.n += b.khan ? 5 : 1; r.khan = T.b.some(b => b.off && b.khan) ? 1 : 0; M.score[w] += r.n; if (!w) M.points += r.n * 40; T.b = T.b.filter(b => !b.off); }
      if (!L.duel) { M.throws--; r.took = []; if (M.score[0] < M.need) for (let i = 0; i < (L.hands || 0) && T.b.length; i++) { const l = T.b.filter(b => !b.khan), b = l[Math.floor(dice(T.seed, 5000 + M.shots * 7 + i) * l.length)]; if (b) { r.took.push({ id: b.id, x: b.x, y: b.y, f: b.f }); T.b = T.b.filter(q => q !== b); } } }
      const none = !T.b.length; if (L.duel) { if (none || M.count >= 19) M.over = M.score[0] > M.score[1] ? "win" : "lose"; else M.turn = 1 - w; } else { M.end(M.score[0] >= M.need); if (!M.over && none) M.over = "lose"; } return r;
    },
    stars: M => M.L.duel ? byLead(M, 4, 8) : byThrows(M),
    value(t) { const s = t.saka; if (s.burn) return -4; let v = 0; for (const b of t.b) if (b.off) v += b.khan ? 5 : 1; return v; },
    idea(T, rnd) { const b = T.b[Math.floor(rnd() * T.b.length)] || { x: 0, y: 0 }, x = pickX(T, rnd); return { x, ang: rnd() < .5 ? aimAt(x, T.L.line, b.x, b.y) : (rnd() - .5) * 1.5, pow: .3 + rnd() * .7, cur: 0 }; },
  };

  A.toy.dice9 = dice; Object.assign(A.games, { ROPE, RIDE, NIGHT, HAND5, FELT });
/*levels*/
  for (const k of ["garqan", "gtenge", "gaqsui", "gbestas", "gkures", "ghantal"]) SURF[k] = { mu: 100, sakaMu: 60, e: .5 };
  put("garqan", "arqan", { free: 1, sharp: .22, limit: 2400 }, [
    { name: "Первый рывок", need: 6, throws: 8, spots: [[-20, 60, 3], [18, 72, 3], [2, 50, 2], [-8, 80, 2], [22, 48, 2]], pull: [1, 1, 2, 1, 2], tip: "Бросайте сақа назад, к себе: она держит канат. Чем крепче опора, тем сильнее рывок" },
    { name: "Грязь", need: 7, throws: 9, spots: [[-22, 82, 3], [22, 80, 3], [0, 62, 3], [-14, 48, 2], [16, 50, 2]], mud: [[-9, 72, 7], [9, 72, 7]], pull: [1, 2, 1, 2, 1], tip: "В грязи сақа скользит и не держит" },
    { name: "Зовите друзей", need: 8, throws: 10, spots: [[-22, 54, 9], [22, 62, 9], [0, 84, 9], [-10, 74, 2], [12, 46, 2]], pull: [2, 2, 3, 2, 3], tip: "Докиньте сақа до друга, и он встанет к канату. Друг тянет каждый ход" },
    { name: "Нар", foe: "Нар", duel: 1, need: 5, sd: 5.3, tries: 2, spots: [[-20, 60, 3], [22, 70, 3], [0, 64, 3], [9, 48, 2], [-12, 80, 2], [13, 84, 2]], tip: "Нар тянет к себе, вы к себе. Кто первым перетянет узел" },
  ]);
  put("gtenge", "tenge", { wide: 20, step: 4, sharp: .2, limit: 1600 }, [
    { name: "С седла", need: 6, throws: 4, coins: [[-8, 52], [8, 30], [-8, 8], [8, -14], [-8, -32]], tip: "Сақа скачет сама. Тапните слева или справа, и рука достанет монету" },
    { name: "Косой след", need: 9, throws: 5, coins: [[-22, 48], [-10, 20], [2, -8], [14, -34], [22, 40], [12, 6], [-4, 44], [-20, -26]], tip: "Монеты лежат наискось. Выберите линию до того, как поскачете" },
    { name: "Колючки", need: 8, throws: 6, coins: [[-9, 50], [9, 26], [-9, 2], [9, -22], [-24, 30], [24, -6]], thorns: [[9, 50, 3], [-9, 26, 3], [9, 2, 3], [-9, -22, 3]], tip: "Там, где колючки, не наклоняйтесь: конь испугается" },
    { name: "Тұлпар", foe: "Тұлпар", duel: 14, sd: 2, tries: 3, slip: .22, coins: [[-8, 54], [8, 36], [-8, 18], [8, 0], [-8, -18], [8, -34], [-24, 8], [24, 20]], tip: "Скачете по очереди по одному полю. До 14" },
  ]);
  put("gaqsui", "aqsuiek", { wide: 24, step: 4, sharp: .2, limit: 2400 }, [
    { name: "Белая кость", need: 2, throws: 9, tip: "Кость спрятана в темноте. Круг покажет, как далеко она от сақа" },
    { name: "Саксаул", need: 2, throws: 10, trees: [[-16, 34, 3.4], [15, 24, 3.4], [-4, -2, 3.4], [20, -16, 3.4]], tip: "Кость там же, на круге. Только дорогу закрывает саксаул" },
    { name: "Две кости", two: 1, need: 2, throws: 8, tip: "Костей две, и отвечает та, что ближе" },
    { name: "Жапалақ", foe: "Жапалақ", duel: 2, lead: [1, 2], sd: 6, tries: 1, tip: "Круги видят оба. Кто первым найдёт две кости" },
  ]);
  put("gbestas", "bestas", { wide: 24, step: 4, sharp: .1, limit: 1200 }, [
    { name: "Бірлік", list: [[1, 1, 1, 1]], need: 4, throws: 7, ease: 1.25, tip: "Подбросьте сақа, подберите один камень и поймайте её, когда круг сойдётся" },
    { name: "Екілік", list: [[2, 2]], need: 4, throws: 8, ease: 1.15, tip: "Теперь по два камня за раз. Проведите линию через оба" },
    { name: "Үштік", list: [[3, 1], [4]], need: 3, throws: 8, tip: "Три, потом один, потом все четыре. Лишний камень не трогайте" },
    { name: "Тиін", foe: "Тиін", duel: 6, sd: 1.4, tries: 8, slip: .35, list: [[1, 1, 1, 1], [2, 2], [3, 1], [4]], tip: "Пока получается, бросаете дальше. До шести" },
  ]);
  put("gkures", "kures", { wide: 24, step: 4, sway: 1, sharp: .25, limit: 3600 }, [
    { name: "Качни его", need: 1, throws: 8, men: [[0, 0, 1.4]], calm: .95, push: 1.6, tip: "Балуан качается. Толкайте вбок, когда он сам идёт в ту сторону" },
    { name: "Крепкий", need: 2, throws: 11, up: 1.2, calm: .93, push: 1.15, men: [[0, 0, 1.7]], tip: "Положите его дважды. После первого раза он качается быстрее" },
    { name: "Двое", need: 2, throws: 12, calm: .94, push: 1.15, men: [[-17, -6, 1.5], [17, 4, 1.9]], tip: "У каждого свой ритм. Пока толкаете одного, второй успокаивается" },
    { name: "Балуан", foe: "Аю", duel: 2, lead: [1, 2], calm: .95, push: 1.4, sd: 3, tries: 4, men: [[14, -8, 1.8, 1], [-15, 44, 1.8, 0]], tip: "Ваш борец внизу. Аю толкает его, вы толкаете Аю" },
  ]);
  put("ghantal", "hantal", { wide: 24, step: 4, sharp: .3, limit: 3600 }, [
    { name: "Хан талапай!", many: 26, hands: 3, need: 17, throws: 4, tip: "Всё, чего коснётся сақа, ваше. Остальное хватают другие" },
    { name: "Красный хан", many: 26, khan: 1, hands: 4, need: 17, throws: 4, tip: "Красный асык, это хан. За него пять" },
    { name: "Хан последний", many: 15, khan: 1, last: 1, need: 19, throws: 9, tip: "Хана берут последним. Заденете раньше, и бросок не в счёт" },
    { name: "Хан", foe: "Хан", duel: 1, many: 30, khan: 1, sd: 1.2, tries: 8, tip: "Берёте по очереди, пока на войлоке что-то есть. Хан стоит пять" },
  ]);
/*levels end*/
})(typeof module !== "undefined" ? module.exports : globalThis);
