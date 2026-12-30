/* Асық ату: the road of Ер Төстік, levels 533-552: down the mountain, wolves from every side, you are the asyk, freeze, the way back.
   The same rules of writing as in play.js and play6.js. New here: a finger may lead in two directions (G.two: two letters every SLOT steps) */
(function (root) {
  "use strict";
  const A = typeof module !== "undefined" ? require("./engine.js").Asyk : root.Asyk, { GAMES, SURF, sin, cos, len, gauss } = A, { slow, go, tell, knock, bounce, clamp, fix, PI, put, dice9: dice, byThrows, byLead } = A.toy, TAU = 2 * PI, sign = v => v < 0 ? -1 : 1;
  const over = (M, a = M.score[0], b = M.score[1]) => a > b ? "win" : "lose";

  /* ---------- Спуск: the сақа runs down a mountain and the field comes towards it. d: how far down a thing stands; on the screen it is at y = SLOPE.y - (d - s.d) ---------- */
  const SLOPE = { x: 31, y: 62, side: 96, q: 3.6, far: 112, gate: 9, fly: .95 };
  GAMES.tusu = {
    span: 1.36, pace: 3, px: T => T.saka ? T.saka.x : 0,
    setup(T, L) { T.g = { to: 0, gh: null }; T.b = []; }, from: (T, x) => [x, SLOPE.y, .9], speed: (T, p) => T.L.v * (.55 + .45 * p), stops: () => 60, reach: () => 0,
    launch(T, s, ang, pow) { s.v = this.speed(T, pow); s.d = 0; s.got = 0; s.gn = 0; s.air9 = 0; s.hurt = 0; s.lane = 0; s.k = .9; s.q = SLOPE.q; s.w = 0; T.g.to = clamp(s.x + sin(ang) * 26, -SLOPE.x, SLOPE.x); T.g.sn = T.L.snow ? -T.L.snow[0] : null; T.g.log = []; T.g.hit = []; },
    lead(T, x) { T.g.to = clamp(x * this.span, -SLOPE.x, SLOPE.x); }, tap(T, k) { T.g.to = clamp(T.g.to + k * 5, -SLOPE.x, SLOPE.x); },
    step(T, dt, s) {
      const L = T.L, g = T.g; if (s.sunk) return T.rest(true, dt, .6); const top = L.v * (s.hurt > 0 ? .5 : 1); s.v += clamp(top - s.v, -150 * dt, (T.L.snow ? 90 : 34) * dt); if (s.hurt > 0) s.hurt -= dt; if (s.air9 > 0) { s.air9 -= dt; if (s.air9 <= 0) tell(T, "land9", s.x, s.y, 30); }
      const m = SLOPE.side * dt * (s.air9 > 0 ? .55 : 1), dx = clamp(g.to - s.x, -m, m); s.x += dx; s.vx = dx / dt; s.vy = 0; s.lean = clamp((g.to - s.x) / 14, -1, 1); const d0 = s.d; s.d += s.v * dt;
      L.doors.forEach((q, i) => { if (q[0] > d0 && q[0] <= s.d) { s.gn = i + 1; if (Math.abs(s.x - q[1]) < (q[2] || SLOPE.gate)) { s.got++; if (L.snow) s.v = Math.min(L.v * 1.25, s.v + 14); tell(T, "gate9", q[1], s.y, 40, { i, n: s.got }); } else tell(T, "miss9", s.x, s.y, 20, { i }); } });
      for (const q of L.ramps || []) if (q[0] > d0 && q[0] <= s.d && Math.abs(s.x - q[1]) < 7 && s.air9 <= 0) { s.air9 = SLOPE.fly; tell(T, "jump9", s.x, s.y, 40); }
      if (s.air9 <= 0) (L.trees || []).forEach((q, i) => { if (g.hit.includes(i) || Math.abs(q[0] - s.d) > q[2] + s.q || Math.abs(q[1] - s.x) > q[2] + s.q) return; if (len(q[0] - s.d, q[1] - s.x) < q[2] + s.q) { g.hit.push(i); tell(T, "bump9", s.x, s.y - 3, 90, { i }); if (L.snow || L.duel) { s.v *= .35; s.hurt = .7; } else s.sunk = 1; } });
      if (g.sn !== null) { g.sn = Math.max(g.sn + L.snow[1] * dt, s.d - 62); if (g.sn > s.d - 5) { s.sunk = 3; tell(T, "snow9", s.x, s.y, 90); } }
      if (L.duel && T.n % 60 === 0) g.log.push(Math.round(s.d)); if (!s.sunk && (L.duel ? T.t >= L.secs : s.d >= L.run)) { s.sunk = 2; tell(T, "done9", s.x, s.y, 40); } T.rest(false, dt);
    },
    finish(M, T, s) {
      const L = M.L, w = M.turn, m = Math.round(s.d / 5), r = { n: s.got, crash: s.sunk === 1 ? 1 : 0, snow: s.sunk === 3 ? 1 : 0, end: s.sunk === 2 ? 1 : 0, m }; if (!w) M.points += s.got * 40; if (L.duel) { T.g.gh = { w, l: T.g.log }; T.g.log = []; M.score[w] += m; if (M.count >= 2 * L.duel - 1) M.over = over(M); else M.turn = 1 - w; return r; }
      T.g.log = []; M.throws--; M.score[0] = Math.max(M.score[0], L.snow ? r.end : s.got); M.end(M.score[0] >= M.need); return r;
    },
    stars: M => M.L.duel ? byLead(M, 6, 18) : byThrows(M),
    /* the best place to be a moment later: through the next gate, round the trees */
    plan(t, o) { const s = t.saka, L = t.L, e = o.sd && o.rnd ? o.sd : 0; if (o.gn !== s.gn) { o.gn = s.gn; o.err = e ? gauss(o.rnd) * e * 95 : 0; o.blind = o.miss && o.rnd && o.rnd() < o.miss * .22; } const q = L.doors.find((q, i) => i >= s.gn && q[0] > s.d); let want = q ? q[1] + o.err : s.x; if (q && q[0] - s.d > 90) want = (want + s.x) / 2; if (o.blind) return want;
      const near = (L.trees || []).filter((p, i) => !t.g.hit.includes(i) && p[0] > s.d - 4 && p[0] < s.d + Math.min(s.v * .75, q && q[0] - s.d > 8 ? q[0] - s.d + 14 : 99)); let best = null; for (let i = -10; i <= 10; i++) { const x = clamp(want + i * 3.2, -SLOPE.x, SLOPE.x); let c = Math.abs(i) * 1.1; for (const p of near) { const d = Math.abs(p[1] - x) - p[2] - s.q - 1.6, cross = (p[1] - x) * (p[1] - s.x) < 0 && p[0] - s.d < 26; if (d < 0) c += 40 - (p[0] - s.d) * .3; if (cross) c += 12; } if (!best || c < best[1]) best = [x, c]; } return best[0]; },
    auto(t, o) { const s = t.saka; if (s.sunk) return 0; if (o.led ? t.n % 6 : t.n % 14) return 0; const d = this.plan(t, o) - t.g.to; return Math.abs(d) > (o.led ? 1.6 : 2.6) ? o.led ? clamp(d / this.pace, -6, 6) / this.span : sign(d) : 0; },
    value(t, T) { const s = t.saka, L = T.L; return L.duel || L.snow ? s.d * .02 + (s.sunk === 2 ? 9 : 0) : s.got + (s.sunk === 1 ? -.5 : 0); }, idea(T, rnd) { return { x: (Math.floor(rnd() * 5) - 2) * 8, ang: (rnd() - .5) * .8, pow: .5 + rnd() * .5, cur: 0 }; },
  };

  /* ---------- Волчья ночь: you stand in the middle by the sheep and the wolves come from every side. After every throw each of them is a leap closer ---------- */
  const PACK = { y: 12, r: 47, near: 14, hurt: 24, q: 4.6, out: 60 };
  GAMES.bori = {
    setup(T, L) { T.g = { w: 0, n: 0, sheep: L.sheep }; T.b = []; this.wave(T); },
    /* the next pack comes out of the dark */
    wave(T) { const L = T.L, g = T.g, l = L.waves[g.w % L.waves.length]; g.w++; g.n = 0; for (const q of l) T.b.push({ id: T.b.reduce((m, b) => Math.max(m, b.id + 1), 0), a: q[0] * PI / 180 + (g.w > L.waves.length || L.duel ? g.w * .7 : 0), r: q[1] || PACK.r, hp: q[2] || 1, sw: q[3] || .1, sp: q[4] || 1.3, x: 0, y: 0, run: 0 }); for (const b of T.b) this.pose9(T, b, T.clk); },
    pose9(T, b, clk) { const a = b.a + b.sw * sin(clk * b.sp + b.id * 1.9); b.x = b.r * sin(a) * .74; b.y = PACK.y - b.r * cos(a); return [b.x, b.y]; },
    from: () => [0, PACK.y, 1.05], speed: (T, p) => 70 + 120 * p, stops: (T, p) => 26 + 60 * p, reach: () => 8,
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = PACK.q; s.m = 2.4; s.w = 7; s.hits = 0; s.leap = 0; s.k = 1.05; s.x += sin(ang) * 6; s.y -= cos(ang) * 6; for (const b of T.b) b.r0 = b.r; s.ate = 0; },
    step(T, dt, s) {
      const L = T.L, g = T.g; for (const b of T.b) { if (b.run) { b.run += dt; b.x += b.fx * 90 * dt; b.y += b.fy * 90 * dt; } else this.pose9(T, b, T.clk); }
      if (!s.down) { slow(s, 88, dt); go(s, dt); for (const q of L.stones || []) bounce(T, s, [q[0], q[1], q[0], q[1]], q[2], .72); for (const b of T.b) { if (b.run) continue; const dx = b.x - s.x, dy = b.y - s.y, d = len(dx, dy); if (d < s.q + (b.hp > 1 || b.big ? 6 : 5) && !(T.t - b.last < .3) && len(s.vx, s.vy) > PACK.hurt) { b.hp--; b.last = T.t; b.big = b.big || b.hp ? 1 : 0; tell(T, b.hp ? "bite9" : "howl", b.x, b.y, 70, { id: b.id, hp: b.hp }); if (!b.hp) { b.run = .001; b.fx = dx / d; b.fy = dy / d; s.hits++; s.vx *= .82; s.vy *= .82; } else { b.r = Math.min(PACK.r, b.r + 9); s.vx = -dx / d * 46; s.vy = -dy / d * 46; } } } if (Math.abs(s.x) > 44 || s.y < -52 || s.y > 98 || !s.vx && !s.vy) { s.down = 1; s.t9 = T.t; } return T.rest(false, dt); }
      /* the leap */
      const u = Math.min(1, (T.t - s.t9) / .55); if (!s.fed) { for (const b of T.b) if (!b.run) b.r = b.r0 && b.r <= b.r0 ? b.r0 - (L.pace || 6) * u : b.r; } if (u >= 1 && !s.fed) { s.fed = 1; for (const b of T.b) if (!b.run && b.r < PACK.near) { s.ate++; b.run = .001; b.fx = b.x > 0 ? 1 : -1; b.fy = -.3; b.ate = 1; tell(T, "ate9", b.x, b.y, 80, { id: b.id }); } } T.rest(u >= 1, dt, s.ate ? .7 : .2);
    },
    finish(M, T, s) {
      const L = M.L, w = M.turn, g = T.g, r = { n: s.hits, ate: s.ate }; T.b = T.b.filter(b => !b.run); for (const b of T.b) { b.r = fix(b.r); delete b.r0; delete b.last; } M.score[w] += s.hits; if (!w) M.points += s.hits * 60 * Math.max(1, s.hits); g.sheep -= s.ate; g.n++;
      if (g.sheep <= 0 && !L.duel) { g.sheep = 0; M.over = "lose"; return r; } if (L.duel) { if (M.score[w] >= L.duel) M.over = w ? "lose" : "win"; else if (M.count >= 27) M.over = over(M); else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } if (!M.over && (!T.b.length || g.n >= (L.gap || 99))) { const k = g.w; this.wave(T); if (g.w !== k) r.wave = g.w; } return r;
    },
    stars: M => M.L.duel ? byLead(M, 2, 3) : M.T.g.sheep >= M.L.sheep ? 3 : M.T.g.sheep >= 2 ? 2 : 1,
    value(t, T) { const s = t.saka; return s.hits * 3 - s.ate + t.b.reduce((n, b) => n + (b.big && b.hp ? .8 : 0), 0) + (s.hits ? T.b.reduce((n, b) => n + (t.b.find(q => q.id === b.id).run && b.r < 26 ? 1.5 : 0), 0) : 0); },
    idea(T, rnd) { const l = T.b, b = l[Math.floor(rnd() * l.length)] || { x: 0, y: 0 }; return { x: 0, ang: Math.atan2(b.x, PACK.y - b.y) + (rnd() - .5) * .3, pow: .4 + rnd() * .6, cur: 0 }; },
  };

  /* ---------- Теперь асык это вы: another one throws, and you are the asyk in the ring that gets out of the way ---------- */
  const DODGE = { y: 12, r: 27, q: 4.2, v: 78, warn: .85 };
  GAMES.jaltar = {
    two: 1, pace: 2, copyMore(t, T) { t.sn = T.sn; }, setup(T) { T.g = { x: 0, y: DODGE.y, tx: 0, ty: DODGE.y, sh: [] }; T.b = []; }, from: () => [0, DODGE.y, .95], speed: () => 60, stops: () => 30, reach: () => 0,
    launch(T, s) { const g = T.g; g.x = g.tx = 0; g.y = g.ty = DODGE.y; g.sh = []; s.w = 0; s.q = DODGE.q; s.k = .95; s.won = 0; s.i = 0; s.next = .5; },
    lead2(T, x, y) { let dx = x * 1.2, dy = y * 1.2; const d = len(dx, dy), R = DODGE.r - DODGE.q; if (d > R) { dx *= R / d; dy *= R / d; } T.g.tx = dx; T.g.ty = DODGE.y + dy; },
    tap(T, k) { const g = T.g, m = k === 1 ? [6, 0] : k === -1 ? [-6, 0] : k === 2 ? [0, -6] : [0, 6]; this.lead2(T, (g.tx + m[0]) / 1.2, (g.ty + m[1] - DODGE.y) / 1.2); }, keys: 3,
    /* throw number i of this round: from which side, how fast, how it bends */
    shot(T, i) { const L = T.L, z = k => dice(T.seed, (T.sn || 0) * 97 + i * 7 + k), n = L.pack ? L.pack[i % L.pack.length] : 1, o = []; const a0 = z(1) * TAU; for (let j = 0; j < n; j++) { const a = a0 + (n > 1 ? (j - (n - 1) / 2) * (L.fan || .5) : 0), g = T.g, X = 50 * sin(a), Y = DODGE.y - 50 * cos(a), aim = j === Math.floor(n / 2) ? 1 : .55, tx = g.x * aim + (z(2 + j) - .5) * 9, ty = DODGE.y + (g.y - DODGE.y) * aim + (z(9 + j) - .5) * 9, d = len(tx - X, ty - Y), v = Math.min(L.vm || 150, (L.v0 || 62) + i * (L.vi || 3)); o.push({ x: X, y: Y, vx: (tx - X) / d * v, vy: (ty - Y) / d * v, wait: DODGE.warn - Math.min(.35, i * .02), c: L.bend ? (z(20 + j) < .5 ? -1 : 1) * L.bend : 0, a: a * 3, t: 0, i }); } return o; },
    step(T, dt, s) {
      const g = T.g, L = T.L, m = DODGE.v * dt, dx = g.tx - g.x, dy = g.ty - g.y, d = len(dx, dy); if (d > .01 && !s.sunk) { const k = Math.min(1, m / d); g.x += dx * k; g.y += dy * k; } s.x = g.x; s.y = g.y; s.vx = d > .5 ? .01 : 0;
      for (const q of g.sh) { if (q.wait > 0) { q.wait -= dt; continue; } q.t += dt; if (q.c) { const v = q.c * dt, x = q.vx; q.vx -= q.vy * v; q.vy += x * v; } q.x += q.vx * dt; q.y += q.vy * dt; q.a += 6 * dt; if (!s.sunk && len(q.x - g.x, q.y - g.y) < DODGE.q + 4) { s.sunk = 1; s.fx = q.vx; s.fy = q.vy; tell(T, "ouch9", g.x, g.y, 90); } }
      const n0 = g.sh.length; g.sh = g.sh.filter(q => q.wait > 0 || len(q.x, q.y - DODGE.y) < 58 || q.t < .4); if (!s.sunk && n0 && !g.sh.length) { s.won++; tell(T, "whew", g.x, g.y, 30, { n: s.won }); s.next = Math.max(.12, .45 - s.won * .03); }
      if (!s.sunk && !g.sh.length) { s.next -= dt; if (s.next <= 0) { if (s.won >= (L.most || 30)) { s.sunk = 2; return; } g.sh = this.shot(T, s.i++); tell(T, "warn9", g.sh[0].x, g.sh[0].y, 20); } } if (T.n > L.limit - 200 && !s.sunk) s.sunk = 2; T.rest(!!s.sunk, dt, .7);
    },
    finish(M, T, s) { const L = M.L, w = M.turn, r = { n: s.won, hit: s.sunk === 1 ? 1 : 0 }; T.g = { x: 0, y: DODGE.y, tx: 0, ty: DODGE.y, sh: [] }; if (!w) M.points += s.won * 40; if (L.duel) { M.score[w] += s.won; if (M.count >= 2 * L.duel - 1 && w && (M.score[0] !== M.score[1] || M.count > 10)) M.over = over(M); else M.turn = 1 - w; return r; } M.throws--; M.score[0] = Math.max(M.score[0], s.won); M.end(M.score[0] >= M.need); return r; },
    stars: M => M.L.duel ? byLead(M, 3, 7) : byThrows(M),
    /* where it is safest in a moment */
    safe(t, o) { const g = t.g, R = DODGE.r - DODGE.q; let best = null; const e = o.err || [0, 0]; for (let i = 0; i < 25; i++) { const a = i * 2.39996, r = i ? R * Math.sqrt(i / 24) : 0, x = i === 24 ? g.x : r * sin(a), y = i === 24 ? g.y : DODGE.y + r * cos(a); let c = len(x - g.x, y - g.y) * .16 + len(x, y - DODGE.y) * .05; for (const q of g.sh) { const v = len(q.vx, q.vy), u = clamp(((x - q.x) * q.vx + (y - q.y) * q.vy) / (v * v), 0, 2), d = len(q.x + q.vx * u - x + e[0], q.y + q.vy * u - y + e[1]); if (d < 13) c += (13 - d) * 6; } if (!best || c < best[2]) best = [x, y, c]; } return best; },
    auto(t, o) { const s = t.saka, g = t.g; if (s.sunk || !g.sh.length || t.n % 12) return 0; const q = g.sh[0]; if (o.i !== q.i) { o.i = q.i; o.slow = o.rnd ? (o.miss || 0) * .5 * o.rnd() : 0; o.err = o.sd && o.rnd ? [gauss(o.rnd) * o.sd * 60, gauss(o.rnd) * o.sd * 60] : [0, 0]; o.cool = o.miss && o.rnd && o.rnd() < o.miss * .16 * Math.min(3, .5 + s.won * .1); } if (DODGE.warn - q.wait < o.slow || o.cool) return 0; const b = this.safe(t, o); if (o.led) { t.wish = [b[0] / 1.2, (b[1] - DODGE.y) / 1.2]; return 0; } const dx = b[0] - g.tx, dy = b[1] - g.ty; return Math.abs(dx) > Math.abs(dy) ? Math.abs(dx) > 4 ? sign(dx) : 0 : Math.abs(dy) > 4 ? dy < 0 ? 2 : 3 : 0; },
    value: t => t.saka.won, idea() { return { x: 0, ang: 0, pow: .55, cur: 0 }; },
  };

  /* ---------- Замри: a tap stops everything but the сақа for two seconds, once in a throw. Time of the field is its own: T.clk without what was frozen away ---------- */
  const STILL = { y: -10, r: 25, sec: 2, q: 4.6 };
  GAMES.toqta = {
    setup(T, L) { T.g = { lag: 0 }; T.b = L.on.map((q, i) => ({ id: i, x: q[0], y: q[1] + STILL.y, vx: 0, vy: 0, q: 3.5, m: 1, e: 1, khan: q[2] || 0, a: i * 1.7 })); if (L.disc) T.b.forEach(b => { b.ra = Math.atan2(b.y - STILL.y, b.x); b.rr = fix(len(b.x, b.y - STILL.y)); b.on = 1; }); this.carry(T); },
    now: T => T.clk - T.g.lag, from: (T, x) => [x, T.L.line, 1.06], speed: (T, p) => 74 + 130 * p, stops: () => 80,
    /* the things that move: carts between two ends of a rail, hammers on a rope, a wall that turns with a gap in it */
    cart(q, t) { const w = q[2] - q[1], u = (t * q[3] / w + (q[4] || 0)) % 2, k = u < 0 ? u + 2 : u; return q[1] + w * (k > 1 ? 2 - k : k); }, bob(q, t) { const a = q[3] * sin(t * q[4] + (q[5] || 0)); return [q[0] + q[2] * sin(a), q[1] + q[2] * cos(a)]; },
    carry(T) { const L = T.L; if (L.disc) for (const b of T.b) if (b.on) { const a = b.ra + L.disc * this.now(T); b.x = b.rr * cos(a); b.y = STILL.y + b.rr * sin(a); } },
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = STILL.q; s.m = 2.4; s.k = 1.06; s.w = 5; s.ice = 0; s.used = 0; },
    tap(T) { const s = T.saka; if (!s.used) { s.used = 1; s.ice = STILL.sec; tell(T, "freeze9", s.x, s.y, 40); } },
    step(T, dt, s) {
      const L = T.L, g = T.g; if (s.ice > 0) { s.ice -= dt; g.lag += dt; if (s.ice <= 0) tell(T, "thaw9", 0, STILL.y, 20); } const t = this.now(T); this.carry(T); slow(s, 52, dt); go(s, dt); for (const b of T.b) if (b.vx || b.vy) { slow(b, 80, dt); go(b, dt); }
      const froze = s.ice > 0; for (const q of L.carts || []) { const x = this.cart(q, t), v = froze ? 0 : (this.cart(q, t + .01) - this.cart(q, t - .01)) / .02, h = q[5] || 7, w = [x - h, q[0], x + h, q[0]]; const u = () => [v, 0]; bounce(T, s, w, 2.6, .55, u); for (const b of T.b) if (!b.on && Math.abs(b.y - q[0]) < 9) bounce(T, b, w, 2.6, .5, u, 1); }
      for (const q of L.bobs || []) { const [x, y] = this.bob(q, t), [x1, y1] = this.bob(q, t + .01), v = froze ? [0, 0] : [(x1 - x) / .01, (y1 - y) / .01], w = [x, y, x, y], u = () => v; bounce(T, s, w, q[6] || 5, .5, u); for (const b of T.b) if (!b.on && Math.abs(b.x - x) < 12 && Math.abs(b.y - y) < 12) bounce(T, b, w, q[6] || 5, .5, u, 1); }
      if (L.gate) { const [R, sp, half] = L.gate, a0 = sp * t, dx = s.x, dy = s.y - STILL.y, d = len(dx, dy); if (Math.abs(d - R) < s.q + 1.4) { let a = Math.atan2(dy, dx) - a0; a = a - Math.floor(a / TAU + .5) * TAU; if (Math.abs(a) > half) { const o = d > R ? 1 : -1, nx = dx / d * o, ny = dy / d * o, v = s.vx * nx + s.vy * ny; s.x = dx / d * (R + o * (s.q + 1.4)); s.y = STILL.y + dy / d * (R + o * (s.q + 1.4)); if (v < 0) { s.vx -= 1.6 * v * nx; s.vy -= 1.6 * v * ny; tell(T, "rock", s.x, s.y, -v); } } } }
      for (const b of T.b) if (Math.abs(b.x - s.x) < 10 && Math.abs(b.y - s.y) < 10) { const v = knock(T, s, b, .6); if (v) b.on = 0; } for (let i = 0; i < T.b.length; i++) if (T.b[i].vx || T.b[i].vy) for (let j = 0; j < T.b.length; j++) if (j !== i && Math.abs(T.b[i].x - T.b[j].x) < 8 && knock(T, T.b[i], T.b[j], .6)) T.b[j].on = 0;
      for (const b of [s].concat(T.b)) { if (b.x > 36 - b.q) { b.x = 36 - b.q; b.vx = -.5 * Math.abs(b.vx); } if (b.x < b.q - 36) { b.x = b.q - 36; b.vx = .5 * Math.abs(b.vx); } } if (s.y > 98 || s.y < -52) { s.vx = s.vy = 0; } T.rest(!s.vx && !s.vy && T.b.every(b => !b.vx && !b.vy), dt, .2);
    },
    out: b => len(b.x, b.y - STILL.y) > STILL.r + 1,
    finish(M, T, s) { const L = M.L, w = M.turn, l = T.b.filter(b => this.out(b)), n = l.reduce((k, b) => k + (b.khan ? 2 : 1), 0), r = { n, khan: l.some(b => b.khan) ? 1 : 0, froze: s.used }; r.out9 = l.map(b => ({ x: fix(b.x), y: fix(b.y), a: b.a, id: b.id, khan: b.khan })); T.b = T.b.filter(b => !this.out(b)); T.g.lag = fix(T.g.lag); if (L.disc) for (const b of T.b) if (!b.on) { b.on = 1; b.rr = fix(len(b.x, b.y - STILL.y)); b.ra = fix(Math.atan2(b.y - STILL.y, b.x) - L.disc * this.now(T)); } M.score[w] += n; if (!w) M.points += n * 60; if (L.duel) { if (M.score[w] >= L.duel) M.over = w ? "lose" : "win"; else if (!T.b.length || M.count >= 29) M.over = over(M); else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r; },
    ready(M, T) { this.carry(T); }, stars: M => M.L.duel ? byLead(M, 2, 4) : byThrows(M), value(t) { return t.b.filter(b => this.out(b)).reduce((k, b) => k + (b.khan ? 2 : 1), 0); },
    idea(T, rnd) { const n = Math.floor(rnd() * 7) - 3, l = T.b, b = l[Math.floor(rnd() * l.length)] || { x: 0, y: STILL.y }; return { x: n * 8, ang: Math.atan2(b.x - n * 8, T.L.line - b.y) + (rnd() - .5) * .16, pow: .45 + rnd() * .55, cur: 0, tap: rnd() < .8 ? [[Math.floor(rnd() * 170), 1]] : [] }; },
    blur(T, a, sd, rnd) { return Object.assign({}, a, { ang: a.ang + gauss(rnd) * sd * PI / 180, pow: clamp(a.pow + gauss(rnd) * sd * .012, .02, 1), tap: (a.tap || []).map(q => [Math.max(0, Math.round(q[0] + gauss(rnd) * sd * 9)), q[1]]) }); },
  };

  /* ---------- Обратный путь: the сақа flies high over the field and touches nobody. A tap brings it down and sends it home by the same road, along the ground. The second tap stops it ---------- */
  const BACK = { y: -4, r: 26, q: 4.8, v: 118, home: 150 };
  GAMES.qait = {
    setup(T, L) { T.g = { p: [] }; T.b = L.on.map((q, i) => ({ id: i, x: q[0], y: q[1] + BACK.y, vx: 0, vy: 0, q: 3.5, m: 1, e: 1, white: q[2] === 1 ? 1 : 0, gold: q[2] === 2 ? 1 : 0, a: i * 1.3 })); },
    from: (T, x) => [x, T.L.line, 1.06], speed: (T, p) => 60 + 50 * p, stops: (T, p) => 60 + 70 * p, reach: () => 0, bendAt: (T, d) => (T.L.bend || 0) * sin(d * PI / 118),
    /* the road: d is how far along it, the place on it */
    road(T, s, d) { const b = this.bendAt(T, d); return [s.x0 + sin(s.an) * d + cos(s.an) * b, s.y0 - cos(s.an) * d + sin(s.an) * b]; },
    launch(T, s, ang, pow) { s.an = ang; s.x0 = s.x; s.y0 = s.y; s.d = 0; s.v = this.speed(T, pow); s.far = 74 + 62 * pow; s.home = 0; s.q = BACK.q; s.m = 2.6; s.k = 1.06; s.w = 4; s.z9 = 0; s.touch = 0; },
    tap(T) { const s = T.saka; if (!s.home && s.d > 12) { s.home = 1; s.top = s.d; s.v = BACK.home; tell(T, "turn8", s.x, s.y, 60); } else if (s.home === 1) { s.home = 2; tell(T, "stop8", s.x, s.y, 40); } },
    step(T, dt, s) {
      if (!s.home) { s.d += s.v * dt; const [x, y] = this.road(T, s, s.d); s.vx = .01; s.x = x; s.y = y; s.z9 = Math.min(1, s.d / 16); if (s.d > s.far || y < -50 || Math.abs(x) > 42) this.tap(T); return T.rest(false, dt); }
      if (s.z9 > 0) s.z9 = Math.max(0, s.z9 - dt * 7); if (s.home === 1) { const d0 = s.d; s.d -= s.v * dt; const [x, y] = this.road(T, s, s.d), [x1, y1] = this.road(T, s, s.d - .5), n = len(x1 - x, y1 - y) || 1; s.vx = (x1 - x) / n * s.v; s.vy = (y1 - y) / n * s.v; s.x = x; s.y = y; s.v -= 26 * dt; if (s.d <= 0 || s.v < 30) { s.home = 2; } } else { s.vx = s.vy = 0; s.v = 0; }
      for (const b of T.b) if (b.vx || b.vy) { slow(b, 52, dt); go(b, dt); } if (s.home === 1 && s.z9 < .4) for (const b of T.b) if (Math.abs(b.x - s.x) < 10 && Math.abs(b.y - s.y) < 10) { const v = knock(T, s, b, .95); if (v > 2) { s.v = Math.max(34, s.v - 9); if (b.white && !s.touch) { s.touch = 1; tell(T, "white9", b.x, b.y, 60, { id: b.id }); } } }
      for (let i = 0; i < T.b.length; i++) if (T.b[i].vx || T.b[i].vy) for (let j = 0; j < T.b.length; j++) if (j !== i && Math.abs(T.b[i].x - T.b[j].x) < 8) knock(T, T.b[i], T.b[j], .7);
      for (const b of T.b) { if (b.x > 36 - b.q) { b.x = 36 - b.q; b.vx = -.4 * Math.abs(b.vx); } if (b.x < b.q - 36) { b.x = b.q - 36; b.vx = .4 * Math.abs(b.vx); } } T.rest(s.home === 2 && T.b.every(b => !b.vx && !b.vy), dt, .25);
    },
    out: b => len(b.x, b.y - BACK.y) > BACK.r + 1,
    ready(M, T) { T.g.p = T.b.map(b => [b.x, b.y]); },
    finish(M, T, s) { const L = M.L, w = M.turn, bad = s.touch, l = bad ? [] : T.b.filter(b => this.out(b)), n = l.reduce((k, b) => k + (b.gold ? 2 : 1), 0), r = { n, white: bad, late: s.top >= s.far - 1 ? 1 : 0 }; r.out9 = l.map(b => ({ x: fix(b.x), y: fix(b.y), a: b.a, id: b.id, khan: b.gold })); if (bad) T.b.forEach((b, i) => { b.x = T.g.p[i][0]; b.y = T.g.p[i][1]; }); else T.b = T.b.filter(b => !this.out(b)); M.score[w] += n; if (!w) M.points += n * 60; if (L.duel) { if (M.score[w] >= L.duel) M.over = w ? "lose" : "win"; else if (!T.b.some(b => !b.white) || M.count >= 29) M.over = over(M); else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r; },
    stars: M => M.L.duel ? byLead(M, 2, 4) : byThrows(M), value(t) { return t.saka.touch ? -1 : t.b.filter(b => this.out(b)).reduce((k, b) => k + (b.gold ? 2 : 1), 0) + t.b.filter(b => b.vx || b.vy).length * .01; },
    idea(T, rnd) { const n = Math.floor(rnd() * 7) - 3, l = T.b.filter(b => !b.white), b = l[Math.floor(rnd() * l.length)] || { x: 0, y: 0 }, pow = rnd(), v = this.speed(T, pow), ang = Math.atan2(b.x - n * 8, T.L.line - b.y) + (rnd() - .5) * .22, d = len(b.x - n * 8, T.L.line - b.y), t1 = Math.round((d + 4 + rnd() * 26) / v * 240), t = [[t1, 1]]; if (rnd() < .6) t.push([t1 + 14 + Math.floor(rnd() * 90), 1]); return { x: n * 8, ang, pow, cur: 0, tap: t }; },
    blur(T, a, sd, rnd) { let p = 0; return Object.assign({}, a, { ang: a.ang + gauss(rnd) * sd * PI / 180, pow: clamp(a.pow + gauss(rnd) * sd * .01, .02, 1), tap: (a.tap || []).map(q => [p = Math.max(p + 1, Math.round(q[0] + gauss(rnd) * sd * 7)), q[1]]) }); },
  };

  Object.assign(A.games, { SLOPE, PACK, DODGE, STILL, BACK });
/*levels*/
  for (const k of ["ttusu", "tbori", "tjaltar", "ttoqta", "tqait"]) SURF[k] = { mu: 100, sakaMu: 60, e: .5 };
  /* a mountain: gates that wander from side to side, trees that leave a way between them */
  const hill = (n, step, wide, seed, trees) => { const g = [], t = []; let x = 0; for (let i = 0; i < n; i++) { const d = 95 + i * step; x = clamp((dice(seed, i) - .5) * 2 * wide, -24, 24); g.push([d, fix(x, 1)]); for (let j = 0; j < trees; j++) { const u = dice(seed, 100 + i * 9 + j), X = fix((dice(seed, 400 + i * 9 + j) - .5) * 62, 1), D = Math.round(d + 16 + u * (step - 32)); if (t.every(q => len(q[0] - D, q[1] - X) > 17)) t.push([D, X, 3.2]); } } return [g, t]; };
  const [g1, t1] = hill(10, 78, 20, 11, 1), [g2, t2] = hill(12, 72, 24, 23, 2), [g3, t3] = hill(16, 84, 22, 37, 2), [g4, t4] = hill(24, 80, 22, 53, 2);
  put("ttusu", "tusu", { wide: 0, fixed: 1, step: 8, sharp: 0, limit: 7200, line: 62 }, [
    { name: "Первые ворота", v: 92, doors: g1, trees: t1, run: 860, need: 7, throws: 4, tip: "Бросьте сақа вниз с горы, потом зажмите экран и ведите палец вбок. Нужно семь ворот за один спуск" },
    { name: "Ельник", v: 104, doors: g2, trees: t2, ramps: [[175, 0], [392, -8], [610, 10], [820, 0]], run: 960, need: 9, throws: 5, tip: "Ёлки стоят густо. С трамплина сақа летит над ними" },
    { name: "Лавина", v: 112, doors: g3, trees: t3, ramps: [[300, 6], [720, -6], [1130, 0]], snow: [60, 104], run: 1420, need: 1, throws: 4, tip: "Сзади идёт лавина. Ворота разгоняют сақа, ёлки тормозят. Доберитесь до низа" },
    { name: "Желаяқ", foe: "Желаяқ", duel: 2, secs: 14, sd: 2, tries: 1, slip: .9, v: 116, doors: g4, trees: t4, ramps: [[240, 0], [640, 8], [1040, -8]], tip: "По два спуска. За четырнадцать секунд надо уехать дальше Желаяқа" },
  ]);
  put("tbori", "bori", { wide: 0, step: 4, sharp: .4, free: 1, limit: 2400, line: 50 }, [
    { name: "Глаза в темноте", sheep: 3, pace: 7, waves: [[[0], [62, 50], [130, 44], [200, 52], [265, 46], [318, 40]]], need: 6, throws: 9, tip: "Вы стоите в середине у отары. Тяните в любую сторону. После каждого броска волки прыгают ближе" },
    { name: "Три волны", sheep: 3, pace: 8.5, gap: 4, stones: [[-22, -16, 4], [22, 42, 4]], waves: [[[20, 47, 1, .22], [140, 47, 1, .22], [250, 47, 1, .22]], [[-30, 47, 1, .25], [75, 50, 1, .25], [180, 47, 1, .25], [290, 44, 1, .25]], [[5, 44, 1, .25], [60, 47, 1, .25], [120, 50, 1, .25], [215, 47, 1, .25], [305, 47, 1, .25]]], need: 12, throws: 14, tip: "Стая приходит волнами. Одним броском можно спугнуть двоих" },
    { name: "Вожак", sheep: 3, pace: 7, gap: 6, dark: 1, waves: [[[180, 48, 3, .4, 1.1], [40], [300]], [[90, 46], [350, 50], [230, 44]]], need: 6, throws: 11, tip: "Вожака надо задеть трижды. А далеко от костра видны только глаза" },
    { name: "Две отары", foe: "Желаяқ", duel: 8, sheep: 9, pace: 4.5, sd: 5, tries: 1, waves: [[[10, 50, 1, .34, 1.5], [70, 48, 1, .3, 1.8], [130, 47, 1, .34, 1.4], [190, 50, 1, .3, 1.7], [250, 48, 1, .36, 1.5], [310, 47, 1, .3, 1.9]], [[40, 50, 1, .36, 1.6], [100, 48, 1, .32, 1.8], [160, 47, 1, .36, 1.5], [220, 49, 1, .32, 1.7], [280, 50, 1, .36, 1.6], [340, 48, 1, .3, 1.8]]], tip: "Бросаете по очереди. Кто первым прогонит восьмерых" },
  ]);
  put("tjaltar", "jaltar", { wide: 0, fixed: 1, step: 4, sharp: 0, limit: 14400, easy: 1, line: 50 }, [
    { name: "Уворачивайтесь", need: 8, throws: 4, most: 12, v0: 58, vi: 3, tip: "Теперь асык это вы. Тапните, потом зажмите экран и ведите палец. Полоса покажет, откуда летит сақа" },
    { name: "Сразу три", need: 8, throws: 4, most: 12, pack: [1, 3, 2, 3], fan: .62, v0: 56, vi: 2.5, tip: "Летят по две и по три. Ищите просвет между полосами" },
    { name: "С закруткой", need: 9, throws: 5, most: 13, pack: [1, 2, 1, 3], bend: .75, v0: 62, vi: 2, tip: "Эти сақа заворачивают в полёте. Полоса показывает только начало пути" },
    { name: "Қырағы", foe: "Қырағы", duel: 2, most: 30, sd: 1, tries: 1, slip: .75, pack: [1, 2, 1, 2, 3], bend: .35, v0: 64, vi: 3, tip: "По два раза в круге. Кто увернётся чаще" },
  ]);
  const crowd9 = (n, r, a0 = 0) => Array.from({ length: n }, (_, i) => [fix(r * cos(a0 + i * TAU / n)), fix(r * sin(a0 + i * TAU / n))]);
  put("ttoqta", "toqta", { wide: 24, step: 8, sharp: .3, limit: 3600, line: 84 }, [
    { name: "Вагонетки", on: crowd9(6, 11).concat([[0, 0]]), carts: [[24, -26, 26, 34, 0, 9], [42, -26, 26, 42, .9, 9]], need: 5, throws: 6, tip: "Вагонетки закрывают дорогу. Тапните в полёте, и всё, кроме сақа, замрёт на две секунды" },
    { name: "Молоты", on: crowd9(8, 13, .3), bobs: [[-13, -2, 34, .75, 2.1, 0, 5], [13, -2, 34, .75, 2.1, 1.6, 5]], need: 6, throws: 5, tip: "Молоты качаются прямо на пути. Остановите их, когда проход открыт" },
    { name: "Крутящаяся стена", on: crowd9(6, 12).concat([[0, 0, 1]]), disc: .9, gate: [29, 1.0, .55], need: 5, throws: 7, tip: "В стене одна дыра, и она крутится. Золотой асык стоит двух" },
    { name: "Мыстан", foe: "Мыстан", duel: 6, sd: 2.4, tries: 3, on: crowd9(9, 14).concat([[0, 0, 1]]), disc: -.7, carts: [[30, -26, 26, 38, 0, 10]], tip: "До шести. Замирать может каждый, один раз за бросок" },
  ]);
  put("tqait", "qait", { wide: 24, step: 8, sharp: .3, limit: 3000, line: 84 }, [
    { name: "Со спины", on: [[-14, -10], [0, -14], [14, -10], [-9, 4], [9, 4], [0, 12]], need: 5, throws: 6, tip: "Сақа летит над полем и никого не задевает. Тапните, и она вернётся той же дорогой по земле" },
    { name: "Мимо белого", on: [[-12, -12], [2, -17], [14, -8], [-16, 2], [7, 0], [-5, 14, 1], [10, 16, 1], [-1, -4, 1]], need: 4, throws: 6, tip: "Белых трогать нельзя. Второй тап останавливает сақа" },
    { name: "Кривая дорога", bend: 17, on: [[-14, -14], [0, -18], [14, -12], [-18, 2], [18, 3], [3, 0, 2], [-6, 13, 1], [10, 15, 1]], need: 5, throws: 7, tip: "Дорога здесь изгибается. Золотой асык стоит двух" },
    { name: "Жаңғырық", foe: "Жаңғырық", duel: 6, sd: 2.6, tries: 3, on: [[-16, -12], [-5, -18], [7, -18], [17, -11], [-20, 0], [20, 1], [-8, -4], [8, -4], [0, 6, 2], [-10, 15, 1], [10, 15, 1]], tip: "До шести. Жаңғырық это эхо, оно повторяет всё, что слышит, но бросает само" },
  ]);
/*levels end*/
  if (typeof module !== "undefined") require("./play8.js");
})(typeof module !== "undefined" ? module.exports : globalThis);
