/* Асық ату: the land of games. Every place of the last hundred is another game with rules and movement of its own; the сақа plays in all of them.
   Like engine.js this runs on the page and on the server and has to give the very same result there: only + - * / and sqrt, the engine's own sin and cos, a step of 1/240 s.
   A game is an object in GAMES: setup(T, L) puts the pieces down (T.b: the pieces, T.g: everything else that has to be remembered, plain values only), from(T, x) says where the сақа starts,
   launch, step(T, dt), tap(T, k) for a finger while it is on its way, finish(M, T) for the score, value(t, T) and idea(T, rnd) for the opponent and the hints */
(function (root) {
  "use strict";
  const A = typeof module !== "undefined" ? require("./engine.js").Asyk : root.Asyk, { Table, Match, LEVELS, SURF, sin, cos, len, gauss } = A, PI = 3.141592653589793, DT = 1 / 240, TAPS = 90, SLOT = 6;
  const fix = (v, k = 1000) => Math.round(v * k) / k, deep = o => JSON.parse(JSON.stringify(o)), GAMES = {}, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  /* a place from -22.5 to 22.5 by halves as one letter from # to ~, without the backslash */
  const letter = x => { if (x === null) return "!"; const i = 35 + Math.round((clamp(x, -22.5, 22.5) + 22.5) * 2); return String.fromCharCode(i < 92 ? i : i + 1); }, place = c => { const i = c.charCodeAt(0); return (i > 92 ? i - 36 : i - 35) / 2 - 22.5; };

  /* ---------- what all the games share: round bodies that slide, knock and bounce. q: radius, m: weight ---------- */
  const slow = (b, mu, dt) => { const v = len(b.vx, b.vy), d = mu * dt; if (v <= d) { b.vx = b.vy = 0; return 0; } const f = 1 - d / v; b.vx *= f; b.vy *= f; return v - d; };
  const go = (b, dt) => { b.x += b.vx * dt; b.y += b.vy * dt; };
  const tell = (T, t, x, y, v, o) => { T.events.push(Object.assign({ t, x, y, v: v || 0 }, o)); };
  /* two bodies: pushed apart, the blow along the line between them. Gives how hard it was, 0 when they don't touch */
  function knock(T, p, q, e, quiet) {
    const dx = p.x - q.x, dy = p.y - q.y, R = p.q + q.q, d2 = dx * dx + dy * dy; if (d2 >= R * R || d2 < 1e-9) return 0;
    const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, im = p.fast ? 0 : 1 / p.m, jm = q.fast ? 0 : 1 / q.m, s = im + jm; if (!s) return 0;
    const o = (R - d) / s; p.x += nx * o * im; p.y += ny * o * im; q.x -= nx * o * jm; q.y -= ny * o * jm;
    const v = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny; if (v >= 0) return .001; const J = -(1 + e) * v / s; p.vx += nx * J * im; p.vy += ny * J * im; q.vx -= nx * J * jm; q.vy -= ny * J * jm;
    if (!quiet && v < -5) tell(T, "clack", q.x + nx * q.q, q.y + ny * q.q, -v, { p: p.id, o: q.id }); return -v;
  }
  /* a wall from one point to another, w: [x, y, x, y], r: half its thickness, u: how fast the touched point itself moves */
  function bounce(T, p, w, r, e, u, quiet) {
    const dx = w[2] - w[0], dy = w[3] - w[1], n = dx * dx + dy * dy, k = n ? clamp(((p.x - w[0]) * dx + (p.y - w[1]) * dy) / n, 0, 1) : 0, x = w[0] + dx * k, y = w[1] + dy * k, ox = p.x - x, oy = p.y - y, R = p.q + r, d2 = ox * ox + oy * oy;
    if (d2 >= R * R || d2 < 1e-9) return 0; const d = Math.sqrt(d2), nx = ox / d, ny = oy / d; p.x = x + nx * R; p.y = y + ny * R; const ux = u ? u(x, y)[0] : 0, uy = u ? u(x, y)[1] : 0, v = (p.vx - ux) * nx + (p.vy - uy) * ny; if (v >= 0) return .001;
    p.vx -= (1 + e) * v * nx; p.vy -= (1 + e) * v * ny; if (!quiet && v < -7) tell(T, "rock", x, y, -v); return -v;
  }
  /* how the сақа turns over on its way, only for the eye */
  const turnOver = (s, dt) => { const v = len(s.vx, s.vy); s.rol = (s.rol || 0) - v * dt / 14; s.a += (s.w || 0) * dt; };
  const still = l => l.every(b => !b.vx && !b.vy), aimAt = (x, y, tx, ty) => Math.atan2(tx - x, y - ty);

  class Field extends Table {
    constructor(L) { super(L); this.G = GAMES[L.game]; this.b = []; this.g = {}; this.who = 0; this.seed = 0; this.queue = []; this.qi = 0; this.done = true; this.hold = 0; this.G.setup(this, L); this.events.length = 0; }
    get limit() { return this.L.limit || 4800; }
    get high() { return false; }
    copy() { const t = super.copy(); t.G = this.G; t.b = this.b.map(o => Object.assign({}, o)); t.g = deep(this.g); t.who = this.who; t.seed = this.seed; t.queue = []; t.qi = 0; t.done = true; t.hold = 0; return t; }
    all() { return this.saka ? [this.saka] : []; }
    lineY() { return this.L.line; }
    launch(x, near, ang, pow, cur, lob, draw) {
      ang = fix(ang, 1e4); pow = fix(pow); cur = this.L.curl ? fix(cur || 0, 100) : 0; this.clk = fix(this.clk); this.last = { x, ang, pow, clk: this.clk, cur, lob: 0, tap: [] }; if (this.G.draw || this.G.kit) this.last.draw = draw || ""; this.n = 0; this.t = 0; this.qi = 0; this.queue = []; this.done = false; this.hold = 0; this.events.length = 0; this.met = false; this.wish = null; this.trail = null;
      const p = this.G.from(this, x); this.saka = { saka: true, id: -1, x: p[0], y: p[1], a: ang * .6 + .5, vx: 0, vy: 0, w: 0, m: 2.3, k: 1.22, q: 5, e: 1, r: 1, rol: 0, c: 0, s: 0, out: false, curl: cur, fly: 0 }; this.G.launch(this, this.saka, ang, pow, cur);
    }
    press(k) { if (this.last && this.last.way !== undefined) return; if (this.moving() && this.G.tap && this.last.tap.length + this.queue.length - this.qi < TAPS) this.queue.push([this.n, k]); }
    /* a finger that is held and led: SLOT steps apart one letter is written down, where the finger wants the thing to be, "!" when it has not come yet. The same letters play the throw again */
    leads(trail) { this.last.way = ""; this.trail = trail === undefined ? null : trail; if (this.G.led) this.G.led(this); }
    tick() {
      if (this.done || !this.saka) return false; if (this.last.way !== undefined && this.n % (this.G.two ? SLOT * 2 : SLOT) === 0) if (this.G.two) { const i = this.n / SLOT, w = this.wish, c = this.trail === null ? w ? letter(w[0]) + letter(w[1]) : "!!" : this.trail.slice(i, i + 2) || "!!"; this.last.way += c; if (c.length === 2 && c[0] !== "!" && c[1] !== "!") this.G.lead2(this, place(c[0]), place(c[1])); } else { const c = this.trail === null ? letter(this.wish) : this.trail[this.n / SLOT] || "!"; this.last.way += c; if (c !== "!") this.G.lead(this, place(c)); }
      while (this.qi < this.queue.length && this.queue[this.qi][0] <= this.n) { const k = this.queue[this.qi++][1]; this.last.tap.push([this.n, k]); if (this.G.tap) this.G.tap(this, k); }
      this.n++; this.step(DT); if (this.n >= this.limit) this.done = true; return true;
    }
    moving() { return !!this.saka && !this.done; }
    step(dt) { if (!this.G || !this.saka) return; this.t += dt; this.clk += dt; this.G.step(this, dt, this.saka); turnOver(this.saka, dt); }
    /* the throw is over when nothing has moved for a moment */
    rest(calm, dt, wait = .25) { this.hold = calm ? this.hold + dt : 0; if (this.hold > wait) this.done = true; }
    settle() { this.saka = null; return []; }
    fold() {}
    pose() { return 0; }
    /* plays a throw on a copy; auto: somebody taps along, for the opponent, the hints and the tests */
    simulate(x, near, ang, pow, cur, lob, auto, draw) { const t = this.copy(); t.launch(x, near, ang, pow, cur, 0, draw); if (auto && auto.led) t.leads(); if (Array.isArray(auto)) t.queue = auto; for (;;) { if (auto && !Array.isArray(auto) && t.G.auto) { const k = t.G.auto(t, auto); if (k && auto.led) t.wish = t.g.to / (t.G.span || 1) + k * t.G.pace; else if (k) t.press(k); } if (!t.tick()) break; } return t; }
    speed(pow) { return this.G.speed ? this.G.speed(this, pow) : 60 + 140 * pow; }
    stops(near, pow) { return this.G.stops ? this.G.stops(this, pow) : 0; }
    reach(near, pow) { return this.G.reach ? this.G.reach(this, pow) : 0; }
    hop() { return 0; }
  }

  class Play extends Match {
    table() { return new Field(this.L); }
    air() {
      const T = this.T, L = this.L; T.who = this.turn; T.seed = this.seed; T.sn = this.shots; this.fog = false; this.grip = this.ev = this.tag = this.tk = ""; this.breeze = 0; this.sharp = L.sharp === undefined ? .5 : L.sharp; T.boost = 1; T.lie = 0; T.mark = -1; T.R = L.R; if (T.G.ready) T.G.ready(this, T);
    }
    trick() { return false; }
    judge(t) { return this.T.G.value(t, this.T); }
    pass() {}
    finish() {
      const T = this.T, who = this.turn, r = Object.assign({ game: 1, n: 0, got: [], who, style: "", alarm: false, bonus: false, prey: false, taken: null, set: false, gone: [], wrong: 0, spoilt: false, steal: 0, again: false }, T.G.finish(this, T, T.saka) || {});
      T.saka = null; T.done = true; for (const b of T.b) { b.x = fix(b.x); b.y = fix(b.y); b.vx = b.vy = 0; } this.count++; this.shots++; if (!who) this.best = Math.max(this.best, r.n); if (this.over === "win" && !this.L.duel) this.points += this.throws * 150; this.air(); return r;
    }
    play(s) { this.T.clk = s.clk; this.T.launch(s.x, false, s.ang, s.pow, s.cur, 0, s.draw); this.T.queue = (s.tap || []).map(q => q.slice()); if (s.way !== undefined && (this.T.G.lead || this.T.G.two)) this.T.leads(s.way); while (this.T.tick()); return this.finish(); }
    /* the usual end of a level with a number of throws */
    end(done) { if (done) this.over = "win"; else if (this.throws <= 0) this.over = "lose"; }
    stars() { const L = this.L; if (this.over !== "win") return 0; if (this.T.G.stars) return this.T.G.stars(this); if (L.st) return this.score[0] >= L.st[1] ? 3 : this.score[0] >= L.st[0] ? 2 : 1; if (L.duel) { const d = this.score[0] - this.score[1], q = L.lead || [2, 4]; return d >= q[1] ? 3 : d >= q[0] ? 2 : 1; } return this.throws >= 2 ? 3 : this.throws >= 1 ? 2 : 1; }
    dump() { const T = this.T; return { game: this.L.game, g: deep(T.g), b: deep(T.b), alive: [], score: this.score.slice(), turn: this.turn, near: false, khans: 0, throws: this.throws, points: this.points, best: this.best, over: this.over, seed: this.seed, count: this.count, shots: this.shots, miss: [0, 0], leg: 0 }; }
    load(d) { this.T.g = deep(d.g); this.T.b = deep(d.b); this.score = d.score.slice(); for (const k of ["turn", "throws", "points", "best", "over", "seed", "count", "shots"]) this[k] = d[k]; this.air(); return this; }
  }

  /* ---------- Боулинг: ten pins at the end of a lane, gutters on both sides, the frames are counted as they really are ---------- */
  const PIN = [[0, -4], [-4.9, -12.5], [4.9, -12.5], [-9.8, -21], [0, -21], [9.8, -21], [-14.7, -29.5], [-4.9, -29.5], [4.9, -29.5], [14.7, -29.5]], LANE = 17.4, DEEP = -44, TALL = 8.6;
  /* the frames of one player: r is what every ball knocked down, F how many frames there are. s: the sum up to here, null while it is still open */
  const frames = (r, F) => { const o = []; let i = 0, sum = 0; for (let f = 0; f < F; f++) { const a = r[i], b = r[i + 1], c = r[i + 2], last = f === F - 1; let n = 2, s = null; if (a === 10) { n = last ? 3 : 1; if (c !== undefined) s = 10 + b + c; } else if (a + b === 10) { n = last ? 3 : 2; if (c !== undefined) s = 10 + c; } else if (b !== undefined) s = a + b; if (s !== null) sum += s; o.push({ a: r.slice(i, i + n), s: s === null ? null : sum }); i += n; } return o; };
  const now = (r, F) => { let i = 0, sum = 0; const q = k => r[k] || 0; for (let f = 0; f < F && r[i] !== undefined; f++) { const last = f === F - 1; if (r[i] === 10) { sum += 10 + q(i + 1) + q(i + 2); i += 1; } else if (q(i) + q(i + 1) === 10) { sum += 10 + q(i + 2); i += 2; } else { sum += q(i) + q(i + 1); i += 2; } if (last) break; } return sum; };
  const rack = (T, ids) => { T.b = (ids || PIN.map((_, i) => i)).map(i => ({ id: i, x: PIN[i][0], y: PIN[i][1], hx: PIN[i][0], hy: PIN[i][1], q: 1.95, m: 1.15, up: 1, vx: 0, vy: 0, t: 0, fx: 0, fy: -1 })); };
  GAMES.bowl = {
    setup(T, L) { T.g = { r: [[], []], f: [0, 0], k: 0, l: 0 }; rack(T, L.lays && L.lays[0]); },
    from: (T, x) => [x, T.L.line, 1.12], speed: (T, p) => 92 + 88 * p, stops: () => 125,
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = 4.7; s.m = 5.2; s.k = 1.12; s.w = s.curl ? 20 * s.curl : 6; },
    fall(T, p, v) { if (!p.up) return; p.up = 0; const u = len(p.vx, p.vy) || 1; p.fx = p.vx / u; p.fy = p.vy / u; tell(T, "pin", p.x, p.y, v, { id: p.id }); },
    step(T, dt, s) {
      const L = T.L; if (!s.sunk) {
        const v = slow(s, 10, dt); if (s.curl && !s.gut && v > 20) s.vx += s.curl * dt * (s.y < 46 ? 210 : 26); go(s, dt);
        if (!s.gut && (s.x > LANE || s.x < -LANE) && s.y > -38) { s.gut = s.x > 0 ? 1 : -1; s.vx = 0; tell(T, "gutter", s.x, s.y, 40); } if (s.gut) { s.x += (s.gut * 20.6 - s.x) * Math.min(1, dt * 14); s.vx = 0; }
        if (L.posts) for (const w of L.posts) { const x = this.post(T, w), o = { x, y: w[1], q: w[2], m: 1, fast: 1, vx: 0, vy: 0 }; knock(T, s, o, .55); }
        if (s.y < DEEP || v < 4) { s.sunk = s.y < DEEP; s.vx = s.vy = 0; }
      }
      for (const p of T.b) {
        if (p.up) { if (!s.sunk && !s.gut && (s.vx || s.vy)) { const v = knock(T, s, p, .5, 1); if (v > 2) this.fall(T, p, v); else if (v) { p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; } } continue; }
        if (p.t < 1) p.t = Math.min(1, p.t + dt * 3.6); slow(p, 62, dt); go(p, dt); if (p.x > 21 || p.x < -21) { p.x = p.x > 0 ? 21 : -21; p.vx *= -.45; } if (p.y < -47) { p.vx = p.vy = 0; p.y = -47; }
        if (p.vx || p.vy || p.t < 1) for (const o of T.b) if (o.up) { const h = TALL * p.t, k = clamp((o.x - p.x) * p.fx + (o.y - p.y) * p.fy, 0, h), z = { x: p.x + p.fx * k, y: p.y + p.fy * k, q: 1.6, m: 1.15, vx: p.vx * (1 + k * .05), vy: p.vy * (1 + k * .05) }, x0 = z.x, y0 = z.y, vx = z.vx, vy = z.vy, v = knock(T, z, o, .4, 1); if (v) { p.x += z.x - x0; p.y += z.y - y0; p.vx += z.vx - vx; p.vy += z.vy - vy; if (v > 4) this.fall(T, o, v); else { o.x = o.hx; o.y = o.hy; o.vx = o.vy = 0; } } }
      }
      T.rest((s.sunk || !s.vx && !s.vy) && T.b.every(p => p.up || p.t >= 1 && !p.vx && !p.vy), dt, .3);
    },
    post: (T, w) => w[0] + (w[3] ? sin(T.clk * w[4] + (w[5] || 0)) * w[3] : 0),
    finish(M, T) {
      const g = T.g, L = M.L, w = M.turn, n = T.b.filter(p => !p.up).length, left = T.b.length - n, r = { n, left }; T.b = T.b.filter(p => p.up); for (const p of T.b) { p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; } if (!w) M.points += n * 20;
      if (L.lays) { M.throws--; if (!left) { M.score[0]++; r.spare = 1; M.points += 200; g.l++; } M.end(M.score[0] >= M.need); if (!M.over) { r.fresh = 1; rack(T, L.lays[g.l % L.lays.length]); } return r; }
      const F = L.frames, last = g.f[w] === F - 1, R = g.r[w]; R.push(n); g.k++; const a = R[R.length - g.k], b = g.k > 1 ? R[R.length - g.k + 1] : 0; let end = last ? g.k === 3 || g.k === 2 && a !== 10 && a + b < 10 : !left || g.k === 2;
      if (!left) { r[T.b.length + n === 10 && n === 10 ? "strike" : "spare"] = 1; if (!w) M.points += n === 10 ? 200 : 100; } M.score[w] = now(R, F); if (end || !left) { rack(T); r.fresh = 1; } if (end) { g.f[w]++; g.k = 0; if (L.duel) M.turn = 1 - w; }
      M.throws = F - g.f[0]; if (g.f[0] >= F && (!L.duel || g.f[1] >= F)) M.over = L.duel ? M.score[0] > M.score[1] ? "win" : "lose" : M.score[0] >= M.need ? "win" : "lose"; return r;
    },
    value(t, T) { const n = t.b.filter(p => !p.up).length; return n + (n === T.b.length ? 5 : 0); },
    idea(T, rnd) { const x = pickX(T, rnd), up = T.b, b = up[Math.floor(rnd() * up.length)], cur = T.L.curl && rnd() < .4 ? (rnd() < .5 ? -1 : 1) * (.3 + rnd() * .7) : 0; return { x, ang: aimAt(x, T.L.line, b.x + (rnd() - .5) * 7 - cur * 13, b.y), pow: .4 + rnd() * .6, cur }; },
  };
  const pickX = (T, rnd) => { const w = T.L.wide || 24, s = T.L.step || 8, n = Math.floor(w / s); return (Math.floor(rnd() * (2 * n + 1)) - n) * s; };

  /* ---------- Бильярд: the сақа is the cue ball. It stays where it stopped, and any direction is allowed ---------- */
  const BX = 31, B0 = -33, B1 = 83, MID = 25, HOLES = [[-BX - .6, B0 - .6, 7], [BX + .6, B0 - .6, 7], [-BX - 2.4, MID, 5.6], [BX + 2.4, MID, 5.6], [-BX - .6, B1 + .6, 7], [BX + .6, B1 + .6, 7]], JAWS = [[-BX - .8, MID - 6.2], [-BX - .8, MID + 6.2], [BX + .8, MID - 6.2], [BX + .8, MID + 6.2]];
  GAMES.bil = {
    setup(T, L) { T.g = { at: [0, 62], lit: L.lit ? L.lit[0] : -1, foul: 0 }; T.b = L.balls.map((q, i) => ({ id: i, x: q[0], y: q[1], hx: q[0], hy: q[1], c: q[2], q: 3.1, m: 1, vx: 0, vy: 0, a: 0 })); },
    from: T => [T.g.at[0], T.g.at[1], .92], speed: (T, p) => 24 + 206 * p,
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = 3.4; s.m = 1.15; s.k = .92; s.w = 4; },
    rail(T, b) {
      for (let i = 0; i < 6; i++) { const h = HOLES[i], dx = b.x - h[0], dy = b.y - h[1]; if (dx * dx + dy * dy < h[2] * h[2]) { b.sunk = true; b.pit = [h[0], h[1]]; b.hole = i; b.vx = b.vy = 0; tell(T, "pot", h[0], h[1], 60, { id: b.id, hole: i }); return; } }
      const open = b.y > MID - 5 && b.y < MID + 5; if (!open) { if (b.x > BX - b.q && b.vx > 0) { if (b.vx > 8) tell(T, "rail", BX, b.y, b.vx); b.x = BX - b.q; b.vx *= -.8; T.banked = true; } else if (b.x < b.q - BX && b.vx < 0) { if (b.vx < -8) tell(T, "rail", -BX, b.y, -b.vx); b.x = b.q - BX; b.vx *= -.8; T.banked = true; } } else for (const j of JAWS) bounce(T, b, [j[0], j[1], j[0], j[1]], 1.1, .6, 0, 1);
      if (b.y > B1 - b.q && b.vy > 0) { if (b.vy > 8) tell(T, "rail", b.x, B1, b.vy); b.y = B1 - b.q; b.vy *= -.8; T.banked = true; } else if (b.y < B0 + b.q && b.vy < 0) { if (b.vy < -8) tell(T, "rail", b.x, B0, -b.vy); b.y = B0 + b.q; b.vy *= -.8; T.banked = true; }
    },
    step(T, dt, s) {
      const l = T.b.concat(s); for (const b of l) if (!b.sunk && (b.vx || b.vy)) { slow(b, 38 + .16 * len(b.vx, b.vy), dt); go(b, dt); this.rail(T, b); }
      for (let i = 0; i < l.length; i++) if (!l[i].sunk) for (let j = i + 1; j < l.length; j++) if (!l[j].sunk) { const v = knock(T, l[i], l[j], .94); if (v && !T.met) { T.met = true; T.g.first = l[i].id; } }
      T.rest(still(l), dt, .15);
    },
    /* a ball that may not go now comes back to its place, or beside it when somebody stands there */
    back(T, b) { b.sunk = false; b.pit = null; for (let k = 0; k < 30; k++) { const x = b.hx + (k % 5 - 2) * 6.6 * (k ? 1 : 0), y = b.hy + Math.floor(k / 5) * 6.6; if (x > -26 && x < 26 && !T.b.some(o => o !== b && !o.sunk && len(o.x - x, o.y - y) < 6.4)) { b.x = x; b.y = y; return; } } },
    finish(M, T, s) {
      const g = T.g, L = M.L, w = M.turn, down = T.b.filter(b => b.sunk), r = { n: 0, back: [] }, foul = !!s.sunk; let again = false; const mine = L.duel ? w + 1 : 0, own = T.b.filter(b => b.c === mine && !b.sunk).length;
      for (const b of down) {
        if (b.c === 8) { const free = L.duel ? !own : !T.b.some(o => o !== b && o.c !== 8 && !o.sunk); if (!free || foul) { this.back(T, b); r.back.push(b.id); r.early = 1; continue; } if (L.duel) { M.score[w]++; M.over = w ? "lose" : "win"; } else M.score[0]++; r.n++; continue; }
        if (L.lit) { const hot = b.hole === g.lit; M.score[0] += hot ? 2 : 1; r.n++; if (hot) r.hot = 1; continue; }
        if (L.duel) { M.score[b.c - 1]++; if (b.c === mine) { r.n++; again = true; } else r.gift = 1; } else { M.score[0]++; r.n++; }
      }
      T.b = T.b.filter(b => !b.sunk); if (!w) M.points += r.n * 100; if (foul) { r.foul = 1; g.at = [0, 62]; for (let k = 0; k < 9 && T.b.some(b => len(b.x - g.at[0], b.y - g.at[1]) < 7); k++) g.at = [(k & 1 ? 1 : -1) * 7 * Math.ceil((k + 1) / 2), 62]; } else g.at = [fix(s.x), fix(s.y)];
      if (L.duel) { if (!M.over && !(again && !foul)) M.turn = 1 - w; else r.bonus = !M.over; } else { M.throws--; M.end(M.score[0] >= M.need); if (!M.over && !T.b.length) M.over = "lose"; } if (L.lit) g.lit = L.lit[(M.shots + 1) % L.lit.length]; g.foul = r.foul || 0; return r;
    },
    value(t, T) { const w = T.who, L = T.L; let v = t.saka.sunk ? -3 : 0; const left = L.duel ? T.b.filter(b => b.c === w + 1).length : T.b.filter(b => b.c !== 8).length; for (const b of t.b) { const own = L.duel ? b.c === w + 1 : b.c !== 8, last = b.c === 8 && !left; if (b.sunk) v += own || last ? L.lit && b.hole === T.g.lit ? 5 : 3 : b.c === 8 ? -.5 : -2.4; else if (own || last) { let d = 99; for (const h of HOLES) d = Math.min(d, len(b.x - h[0], b.y - h[1])); v += Math.max(0, 14 - d) * .02; } } return v; },
    idea(T, rnd) {
      const w = T.who, L = T.L, own = T.b.filter(b => L.duel ? b.c === w + 1 : b.c !== 8), l = own.length ? own : T.b.filter(b => b.c === 8), [x, y] = T.g.at; let best = null; const from = l.length ? l : T.b; if (!from.length) return { x: 0, ang: 0, pow: .5, cur: 0 };
      for (let i = 0; i < 7; i++) { const b = from[Math.floor(rnd() * from.length)], h = HOLES[L.lit && rnd() < .5 ? T.g.lit : Math.floor(rnd() * 6)], dx = b.x - h[0], dy = b.y - h[1], d = len(dx, dy), gx = b.x + dx / d * 6.5, gy = b.y + dy / d * 6.5, D = len(gx - x, gy - y) || 1, c = -((gx - x) * dx + (gy - y) * dy) / D / d, v = c - d * .004 - D * .002 - (T.b.some(o => o !== b && near(o.x, o.y, x, y, gx, gy) < 6.3) ? .6 : 0) - (T.b.some(o => o !== b && near(o.x, o.y, b.x, b.y, h[0], h[1]) < 6) ? .5 : 0); if (!best || v > best.v) best = { v, ang: aimAt(x, y, gx, gy), d: d / Math.max(.25, c) + D * .7 }; }
      return { x: 0, ang: best.ang + (rnd() - .5) * .02, pow: clamp(.12 + best.d / 300 + rnd() * .25, .1, 1), cur: 0 };
    },
  };
  const near = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, q = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return len(px - ax - q * dx, py - ay - q * dy); };

  /* ---------- Кёрлинг: the stones stay on the ice, the сақа is the handle of ours. A finger that taps sweeps the ice before it ---------- */
  const HOUSE = [0, -4], RING = [23, 15.5, 8.4, 2.4], SHEET = 28, HOG = 40;
  GAMES.kerl = {
    setup(T, L) { T.g = { left: [L.stones, L.stones] }; T.b = (L.rival || []).map((q, i) => ({ id: i, own: q[2] === undefined ? 1 : q[2], x: q[0], y: q[1], q: 4.5, m: 1, vx: 0, vy: 0, a: i })); },
    from: (T, x) => [x, T.L.line, 1.02], mu: 21, stops(T, p) { return 34 + 74 * p + 96 * p * p; }, speed(T, p) { return Math.sqrt(2 * this.mu * this.stops(T, p)); },
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = 4.5; s.m = 1; s.k = 1.02; s.w = s.curl ? s.curl * 2.2 : .5; s.sweep = 0; },
    tap(T) { const s = T.saka; if (!s.off && (s.vx || s.vy)) { s.sweep = Math.min(.6, s.sweep + .3); tell(T, "sweep", s.x, s.y - 7, 20); } },
    step(T, dt, s) {
      const l = T.b.concat(s); for (const b of l) if (!b.off && (b.vx || b.vy)) {
        const sw = b === s && s.sweep > 0; if (sw) s.sweep -= dt; const v = slow(b, this.mu * (sw ? .66 : 1), dt); if (b === s && s.curl && v > 3) { const c = s.curl * 5.2 * (sw ? .45 : 1) * dt / v, ox = s.vx; s.vx -= s.vy * c; s.vy += ox * c; } go(b, dt);
        if (b.x > SHEET || b.x < -SHEET || b.y < -36) { b.off = 1; b.vx *= .2; b.vy *= .2; tell(T, "gone", b.x, b.y, 30); }
      }
      if (!s.vx && !s.vy) s.w = 0; for (let i = 0; i < l.length; i++) if (!l[i].off) for (let j = i + 1; j < l.length; j++) if (!l[j].off) knock(T, l[i], l[j], .9);
      T.rest(l.every(b => b.off || !b.vx && !b.vy), dt, .2);
    },
    /* who lies nearest to the middle, and with how many stones */
    count(b) { const l = b.filter(q => !q.off).map(q => ({ o: q.own, d: len(q.x - HOUSE[0], q.y - HOUSE[1]) })).sort((x, y) => x.d - y.d); if (!l.length) return { who: -1, n: 0, in: [0, 0] }; const w = l[0].o; let n = 0; for (const q of l) { if (q.o !== w || q.d > RING[0] + 4.5) break; n++; } return { who: w, n, in: [0, 1].map(o => l.filter(q => q.o === o && q.d < RING[0] + 4.5).length), mid: l.filter(q => q.o === 0 && q.d < RING[2] + 4.5).length }; },
    points(T, b, w) { const c = this.count(b), A1 = T.L.ask; return A1 === "in" ? c.in[w] : A1 === "mid" ? c.mid : c.who === w ? c.n : 0; },
    finish(M, T, s) {
      const L = M.L, g = T.g, w = M.turn, r = { n: 0 }; if (s.y > HOG && !s.off) { s.off = 1; r.hog = 1; } const before = this.points(T, T.b.map(b => b), w); if (s.off) r.lost = 1; T.b = T.b.filter(b => !b.off); if (!s.off) T.b.push({ id: 20 + M.shots, own: w, x: s.x, y: s.y, q: 4.5, m: 1, vx: 0, vy: 0, a: fix(s.a) }); g.left[w]--;
      const c = this.count(T.b); if (L.duel) M.score = [0, 1].map(o => c.who === o ? c.n : 0); else M.score = [this.points(T, T.b, 0), c.who === 1 ? c.n : 0]; r.n = Math.max(0, M.score[w] - before); if (!w) M.points += r.n * 100;
      if (L.duel) { M.turn = 1 - w; if (!g.left[0] && !g.left[1]) { if (c.who < 0) { g.left = [1, 1]; r.more = 1; } else M.over = c.who === 0 ? "win" : "lose"; } } else { M.throws = g.left[0]; M.end(M.score[0] >= M.need); } return r;
    },
    stars(M) { return M.L.duel ? Math.min(3, Math.max(1, M.score[0])) : M.throws >= 2 ? 3 : M.throws >= 1 ? 2 : 1; },
    value(t, T) { const w = T.who, l = t.b.concat(t.saka.off || t.saka.y > HOG ? [] : Object.assign({}, t.saka, { own: w })), c = this.count(l), p = this.points(t, l, w), s = t.saka, d = s.off ? 60 : len(s.x - HOUSE[0], s.y - HOUSE[1]); return p * 3 - (c.who === 1 - w ? c.n * 2 : 0) - Math.min(60, d) * .02; },
    idea(T, rnd) { const x = pickX(T, rnd), hit = T.b.filter(b => b.own !== T.who), b = hit.length && rnd() < .5 ? hit[Math.floor(rnd() * hit.length)] : null, tx = b ? b.x : (rnd() - .5) * 14, ty = b ? b.y : HOUSE[1] + (rnd() - .5) * 12, D = len(tx - x, ty - T.L.line), cur = T.L.curl && rnd() < .55 ? (rnd() < .5 ? -1 : 1) * (.2 + rnd() * .8) : 0; let p = 0; const want = D + (b ? 20 + rnd() * 50 : rnd() * 6 - 3); while (p < 1 && this.stops(T, p) < want) p += .01; return { x, ang: aimAt(x, T.L.line, tx, ty) - cur * .19, pow: Math.min(1, p), cur }; },
  };

  /* ---------- Мини-гольф: the сақа itself has to go into the hole, from where it lies, in any direction. A level is a few holes one after another ---------- */
  const CUP = 3.7;
  GAMES.golf = {
    lay(T, i) { const h = T.L.holes[i], W = (h.walls || []).slice(); for (let k = 0; k < h.path.length; k++) { const p = h.path[k], q = h.path[(k + 1) % h.path.length]; W.push([p[0], p[1], q[0], q[1]]); } T.h = h; T.w1 = W; },
    setup(T, L) { T.g = { i: 0, at: L.holes[0].tee.slice(), n: 0 }; this.lay(T, 0); },
    ready(M, T) { this.lay(T, Math.min(T.g.i, M.L.holes.length - 1)); },
    cup(T, n) { const h = T.h, c = h.cups; return c ? c[(n === undefined ? T.g.n : n) % c.length] : h.cup; },
    from: T => [T.g.at[0], T.g.at[1], .8], speed: (T, p) => 16 + 186 * p, stops(T, p) { const v = this.speed(T, p); return v * v / 116; },
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = 3; s.m = 1; s.k = .8; s.w = 3; if (!T.h) this.lay(T, T.g.i); },
    blades(T, m) { const l = []; for (let i = 0; i < m[4]; i++) { const a = T.clk * m[3] + i * 2 * PI / m[4]; l.push([m[0], m[1], m[0] + cos(a) * m[2], m[1] + sin(a) * m[2]]); } return l; },
    step(T, dt, s) {
      const h = T.h, inn = q => (s.x - q[0]) * (s.x - q[0]) + (s.y - q[1]) * (s.y - q[1]) < q[2] * q[2]; if (!s.sunk) {
        let mu = 58; if (h.sand && h.sand.some(inn)) mu = 330; if (h.ice && h.ice.some(inn)) mu = 14; const v = slow(s, mu, dt); if (h.hill && v) for (const q of h.hill) if (s.x > q[0] && s.x < q[2] && s.y > q[1] && s.y < q[3]) { s.vx += q[4] * dt; s.vy += q[5] * dt; } go(s, dt);
        for (const w of T.w1) bounce(T, s, w, .6, .72); for (const q of h.posts || []) bounce(T, s, [q[0], q[1], q[0], q[1]], q[2], .8); for (const m of h.mills || []) { const u = (x, y) => [-(y - m[1]) * m[3], (x - m[0]) * m[3]]; for (const w of this.blades(T, m)) bounce(T, s, w, 1.1, .5, u); bounce(T, s, [m[0], m[1], m[0], m[1]], 2.4, .5); }
        const c = this.cup(T), dx = s.x - c[0], dy = s.y - c[1], d = len(dx, dy); if (d < CUP && v < 112 || d < 1.7 && v < 150) { s.sunk = true; s.pit = [c[0], c[1]]; s.cup = 1; s.vx = s.vy = 0; tell(T, "cup", c[0], c[1], 40); }
        else if (h.water && h.water.some(q => (s.x - q[0]) * (s.x - q[0]) + (s.y - q[1]) * (s.y - q[1]) < (q[2] - 1.4) * (q[2] - 1.4))) { s.sunk = true; s.pit = [s.x, s.y]; s.wet = 1; s.vx = s.vy = 0; tell(T, "splash", s.x, s.y, 40); }
      }
      T.rest(s.sunk || !s.vx && !s.vy, dt, s.sunk ? .5 : .12);
    },
    finish(M, T, s) {
      const g = T.g, L = M.L, r = { n: 0 }; M.throws--; if (s.wet) r.wet = 1; if (s.cup) { r.n = 1; M.score[0]++; M.points += 200; g.i++; if (g.i < L.holes.length) { g.at = L.holes[g.i].tee.slice(); this.lay(T, g.i); r.fresh = 1; } g.n = 0; } else { if (!s.wet) g.at = [fix(s.x), fix(s.y)]; g.n++; if (T.h.cups) r.dug = 1; } M.end(M.score[0] >= M.need); return r;
    },
    /* how far it still is to the hole round the corners: the points of the way are given with the hole */
    way(T, x, y) { const c = this.cup(T), W = (T.h.way || []).concat([c]), see = (a, b, p, q) => !T.w1.some(w => cross(a, b, p, q, w)); let best = 1e9, at = c; for (let i = W.length - 1; i >= 0; i--) { if (!see(x, y, W[i][0], W[i][1])) continue; let d = len(W[i][0] - x, W[i][1] - y); for (let k = i; k < W.length - 1; k++) d += len(W[k + 1][0] - W[k][0], W[k + 1][1] - W[k][1]); if (d < best) { best = d; at = W[i]; } } return { d: best > 1e8 ? 300 : best, at }; },
    value(t, T) { const s = t.saka; if (s.cup) return 9; if (s.wet) return -3; const a = this.way(T, T.g.at[0], T.g.at[1]).d, keep = t.g.n; t.g.n = T.g.n + 1; const b = this.way(t, s.x, s.y).d; t.g.n = keep; return (a - b) / 40; },
    idea(T, rnd) { const [x, y] = T.g.at, q = this.way(T, x, y), D = len(q.at[0] - x, q.at[1] - y), free = rnd() < .45; let p = 0; const want = free ? 40 + rnd() * 160 : D + 4 + rnd() * 26; while (p < 1 && this.stops(T, p) < want) p += .01; return { x: 0, ang: free ? rnd() * 2 * PI - PI : aimAt(x, y, q.at[0], q.at[1]) + (rnd() - .5) * .12, pow: clamp(p, .02, 1), cur: 0 }; },
  };
  const cross = (ax, ay, bx, by, w) => { const f = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px), a = f(ax, ay, bx, by, w[0], w[1]), b = f(ax, ay, bx, by, w[2], w[3]), c = f(w[0], w[1], w[2], w[3], ax, ay), d = f(w[0], w[1], w[2], w[3], bx, by); return a * b < 0 && c * d < 0; };

  /* ---------- Дартс: the сақа flies and sticks where it comes down. The hand sways, the cross on the board shows where it would hit just now ---------- */
  const FACE = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], BOARD = [0, 6], DR = { bull: 2.8, ring: 6.6, t0: 16.2, t1: 20, d0: 27.4, d1: 31 };
  GAMES.dart = {
    setup(T, L) { T.g = { v: 0, from: [0, 0], i: 0, last: [] }; T.b = []; },
    ready(M, T) { if (M.L.rest) { if (!M.count) { M.score = [0, 0]; T.g.rest = [M.L.rest, M.L.rest]; } } },
    from: (T, x) => [x, T.L.line, 1], reach: (T, p) => 42 + 82 * p,
    sway(T, clk) { const a = T.L.sway || 0; return [sin(clk * 1.9) * a + sin(clk * 3.1 + 1) * a * .35, cos(clk * 1.4) * a * .8 + sin(clk * 2.7) * a * .3]; },
    /* where a throw of this moment comes down */
    aim(T, x, ang, pow, clk) { const d = this.reach(T, pow), w = this.sway(T, clk); return [x + sin(ang) * d + w[0], T.L.line - cos(ang) * d + w[1]]; },
    launch(T, s, ang, pow) { const p = this.aim(T, s.x, ang, pow, T.clk), d = len(p[0] - s.x, p[1] - s.y), t = .42 + d / 600; s.to = [fix(p[0]), fix(p[1])]; s.vx = (p[0] - s.x) / t; s.vy = (p[1] - s.y) / t; s.q = 2; s.k = 1; s.fly = d; s.dart = 1; },
    hit(x, y) { const dx = x - BOARD[0], dy = y - BOARD[1], d = len(dx, dy); if (d < DR.bull) return { p: 50, s: 25, k: 2 }; if (d < DR.ring) return { p: 25, s: 25, k: 1 }; if (d > DR.d1) return { p: 0, s: 0, k: 0 }; let a = 0, top = -1e9; for (let i = 0; i < 20; i++) { const v = dx * sin(i * PI / 10) - dy * cos(i * PI / 10); if (v > top) { top = v; a = i; } } const s = FACE[a], k = d > DR.t0 && d < DR.t1 ? 3 : d > DR.d0 ? 2 : 1; return { p: s * k, s, k }; },
    step(T, dt, s) { if (!s.stuck) { s.fly -= len(s.vx, s.vy) * dt; go(s, dt); if (s.fly <= 0) { s.fly = 0; s.x = s.to[0]; s.y = s.to[1]; s.vx = s.vy = 0; s.stuck = 1; const h = this.hit(s.x, s.y); tell(T, h.p ? "stick1" : "miss1", s.x, s.y, 40, { h }); } } T.rest(!!s.stuck, dt, .35); },
    finish(M, T, s) {
      const L = M.L, g = T.g, w = M.turn, h = this.hit(s.x, s.y), r = { n: h.p ? 1 : 0, h, p: h.p }; if (g.clear) { T.b = []; g.clear = 0; } T.b.push({ id: 100 + M.shots, own: w, x: s.x, y: s.y, vx: 0, vy: 0 }); if (!w) M.points += h.p * 5; let done = false;
      if (L.rest) { const left = g.rest[w] - h.p; if (left < 0) { r.bust = 1; r.n = 0; } else { g.rest[w] = left; g.v += h.p; } M.score[w] = L.rest - g.rest[w]; done = !g.rest[w]; }
      else if (L.nums) { if (h.s === L.nums[g.i]) { g.i++; M.score[0]++; r.yes = 1; done = g.i >= L.nums.length; } else r.n = 0; } else { M.score[0] += h.p; done = M.score[0] >= M.need; }
      if (!L.duel) { M.throws--; M.end(done); return r; } if (done) { M.over = w ? "lose" : "win"; return r; } g.d = (g.d || 0) + 1; if (g.d === 3) { g.d = 0; M.turn = 1 - w; g.clear = 1; } else r.bonus = true; return r;
    },
    value(t, T) { const h = this.hit(t.saka.x, t.saka.y), L = T.L; if (L.nums) return h.s === L.nums[T.g.i] ? 5 : 0; if (L.rest) { const left = T.g.rest[T.who] - h.p; return left < 0 ? -1 : left === 0 ? 99 : h.p / 6 - (left === 1 ? .5 : 0); } return h.p / 6; },
    idea(T, rnd) {
      const L = T.L, x = 0, c = T.clk, want = L.nums ? L.nums[T.g.i] : L.rest && T.g.rest[T.who] <= 40 ? (rnd() < .6 ? Math.min(20, T.g.rest[T.who]) : 0) : rnd() < .5 ? 25 : [20, 19, 18][Math.floor(rnd() * 3)]; let q; if (want === 25 || !want) q = [BOARD[0], BOARD[1]]; else { const a = FACE.indexOf(want) / 10 * PI, d = L.rest && T.g.rest[T.who] > 60 && rnd() < .6 ? 18.1 : rnd() < .5 ? 11.5 : 23.5; q = [BOARD[0] + sin(a) * d, BOARD[1] - cos(a) * d]; }
      const w = this.sway(T, c), tx = q[0] - w[0], ty = q[1] - w[1], D = len(tx - x, ty - L.line); return { x, ang: aimAt(x, L.line, tx, ty), pow: clamp((D - 42) / 82, .02, 1), cur: 0 };
    },
    stars(M) { const L = M.L; return L.duel ? (d => d > 60 ? 3 : d > 25 ? 2 : 1)(L.rest - M.score[1]) : M.throws >= 2 ? 3 : M.throws >= 1 ? 2 : 1; },
  };

  /* ---------- Пинбол: the table is steep, the сақа rolls back down. A tap on the left or right half of the screen throws up that flipper ---------- */
  const PX = 32, P0 = -37, FL = [[-15.5, 74], [15.5, 74]], FLEN = 10.8, REST = .42, UP = -.52, FW = 21;
  const PWALL = [[-PX, 58, -PX, -24], [-PX, -24, -20, P0], [-20, P0, 20, P0], [20, P0, PX, -24], [PX, -24, PX, 58], [-PX, 58, -17.5, 72.6], [PX, 58, 17.5, 72.6]], SLING = [[-22.5, 44, -16, 58], [22.5, 44, 16, 58]];
  GAMES.pin = {
    setup(T, L) { T.g = { lit: (L.lamps || []).map(() => 0), hp: L.boss ? L.boss[4] : 0 }; T.fl = [0, 0]; T.ft = [0, 0]; },
    copyMore(t, T) { t.fl = T.fl.slice(); t.ft = T.ft.slice(); },
    from: (T, x) => [x, T.L.line, .86], speed: (T, p) => 120 + 95 * p,
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = 3; s.m = 1; s.k = .74; s.w = 5; s.rise = 1; s.sc = 0; T.fl = [0, 0]; T.ft = [0, 0]; },
    tap(T, k) { const i = k < 0 ? 0 : 1; T.ft[i] = .17; tell(T, "flip", FL[i][0], FL[i][1], 20, { i }); },
    /* a flipper: 0 lies, 1 is up. The point (x, y) of it moves so */
    arm(i, u) { const a = REST + (UP - REST) * u, m = i ? -1 : 1; return [FL[i][0], FL[i][1], FL[i][0] + cos(a) * FLEN * m, FL[i][1] + sin(a) * FLEN]; },
    boss(T) { const b = T.L.boss; return [b[0] + sin(T.clk * b[3]) * b[5], b[1], b[2]]; },
    pay(T, s, n, x, y, k) { s.sc += n; tell(T, "pay", x, y, 40, { n, k }); },
    step(T, dt, s) {
      const L = T.L, W = [0, 0]; for (const i of [0, 1]) { T.ft[i] = Math.max(0, T.ft[i] - dt); const to = T.ft[i] > 0 ? 1 : 0, u = T.fl[i], d = dt * FW / .94; T.fl[i] = to > u ? Math.min(1, u + d) : Math.max(0, u - d * .6); W[i] = (T.fl[i] - u) / dt; }
      if (s.sunk) { T.rest(true, dt, .35); return; } s.vy += (L.steep || 82) * dt; const v = len(s.vx, s.vy); if (v > 235) { s.vx *= 235 / v; s.vy *= 235 / v; } slow(s, 3, dt); go(s, dt); if (s.y < 54 || s.vy > 0 && s.y < 60) s.rise = 0;
      if (!s.rise) {
        for (const w of PWALL) bounce(T, s, w, .8, .55); for (const w of SLING) { const q = bounce(T, s, w, 1, .7, 0, 1); if (q > 18) { const m = w[0] < 0 ? 1 : -1; s.vx += m * 58; s.vy -= 34; this.pay(T, s, 10, s.x, s.y, "sling"); } }
        for (const i of [0, 1]) { const w = this.arm(i, T.fl[i]), o = W[i] * (UP - REST) * (i ? -1 : 1), u = (x, y) => [-(y - FL[i][1]) * o, (x - FL[i][0]) * o]; bounce(T, s, w, 1.7, W[i] > 0 ? .35 : .3, u, 1); }
        (L.bumps || []).forEach((b, i) => { const x = b[0] + (b[4] ? sin(T.clk * b[5]) * b[4] : 0), q = bounce(T, s, [x, b[1], x, b[1]], b[2], .9, 0, 1); if (q) { const dx = s.x - x, dy = s.y - b[1], d = len(dx, dy) || 1, k = Math.max(0, 118 - (s.vx * dx + s.vy * dy) / d); s.vx += dx / d * k; s.vy += dy / d * k; this.pay(T, s, b[3], x, b[1], i); } });
        (L.lamps || []).forEach((b, i) => { if (T.g.lit[i]) return; const dx = s.x - b[0], dy = s.y - b[1]; if (dx * dx + dy * dy < 44) { T.g.lit[i] = 1; this.pay(T, s, 50, b[0], b[1], "lamp"); tell(T, "lamp", b[0], b[1], 40, { i }); if (T.g.lit.every(Boolean)) { this.pay(T, s, 300, 0, 0, "all"); if (L.ask !== "lamps") T.g.lit = T.g.lit.map(() => 0); } } });
        for (const q of L.tubes || []) if (!s.tube || s.tube !== q) { const dx = s.x - q[0], dy = s.y - q[1]; if (dx * dx + dy * dy < 16) { s.x = q[2]; s.y = q[3]; s.vx = q[4]; s.vy = q[5]; s.tube = q; this.pay(T, s, 80, q[2], q[3], "tube"); break; } } if (s.tube && len(s.x - s.tube[2], s.y - s.tube[3]) > 12) s.tube = null;
        if (L.boss && T.g.hp > 0) { const b = this.boss(T), q = bounce(T, s, [b[0], b[1], b[0], b[1]], b[2], .9, 0, 1); if (q > 12) { const dx = s.x - b[0], dy = s.y - b[1], d = len(dx, dy) || 1; s.vx += dx / d * 60; s.vy += dy / d * 60; T.g.hp--; this.pay(T, s, 100, b[0], b[1], "boss"); tell(T, "hurt", b[0], b[1], 80, { hp: T.g.hp }); if (!T.g.hp) { s.sunk = true; s.won = 1; } } }
      }
      if (s.y > 91) { s.sunk = true; s.vx = s.vy = 0; tell(T, "drain", s.x, 90, 40); }
      if (L.ask === "lamps" && T.g.lit.every(Boolean) || L.ask === "points" && T.base1 + s.sc >= L.need) { s.sunk = true; s.won = 1; }
    },
    ready(M, T) { T.base1 = M.score[0]; },
    finish(M, T, s) { const L = M.L, g = T.g; M.throws--; M.points += s.sc; const r = { n: Math.min(9, Math.floor(s.sc / 100)), p: s.sc }; M.score[0] = L.ask === "lamps" ? g.lit.filter(Boolean).length : L.boss ? L.boss[4] - g.hp : M.score[0] + s.sc; M.end(M.score[0] >= M.need); return r; },
    stars(M) { const n = M.throws + (M.L.throws < 3 ? 1 : 0); return n >= 2 ? 3 : n >= 1 ? 2 : 1; },      // with two balls the first one has to do it all for three stars
    value(t) { return t.saka.sc / 100 + t.g.lit.filter(Boolean).length; },
    idea(T, rnd) { return { x: pickX(T, rnd), ang: (rnd() - .5) * .9, pow: rnd(), cur: 0 }; },
    /* somebody who watches the сақа come down and taps when it is over the flipper; auto.sd: how late or early in seconds */
    auto(t, o) { const s = t.saka; if (s.sunk || s.rise || s.vy <= 0) return 0; if (!o.g) o.g = 0; const T1 = (72 - s.y) / s.vy, x = s.x + s.vx * Math.max(0, T1); if (o.wait > 0) { o.wait--; if (!o.wait) return o.k; return 0; } if (t.n < (o.free || 0)) return 0; if (s.y > 58 && T1 < .1 && x > -16 && x < 16) { o.k = x < 0 ? -1 : 1; o.free = t.n + 60; if (o.miss && o.rnd() < o.miss) return 0; o.wait = Math.max(0, Math.round((o.sd ? gauss(o.rnd) * o.sd : 0) * 240 + (T1 > 0 ? T1 * 240 * .5 : 0))); if (!o.wait) return o.k; } return 0; },
  };
  const copy0 = Field.prototype.copy; Field.prototype.copy = function () { const t = copy0.call(this); if (this.G.copyMore) this.G.copyMore(t, this); if (this.G.lay) this.G.lay(t, Math.min(t.g.i, t.L.holes.length - 1)); if (this.base1 !== undefined) t.base1 = this.base1; return t; };

  /* ---------- the opponent and the hints ---------- */
  /* one more try of the opponent: an idea of the game, played to its end on a copy */
  function idea(T, rnd) { if (T.at) T = T.copy(); const a = T.G.idea(T, rnd), t = T.simulate(a.x, false, a.ang, a.pow, a.cur, 0, T.G.auto ? { sd: .03, rnd } : a.tap || null, a.draw); a.lob = 0; a.tap = t.last.tap; a.v = T.G.value(t, T) + rnd() * .01; return a; }
  const waver = (T, a, sd, rnd) => T.G.blur ? T.G.blur(T, a, sd, rnd) : Object.assign({}, a, { ang: a.ang + gauss(rnd) * sd * PI / 180, pow: clamp(a.pow + gauss(rnd) * sd * .008, .02, 1) }, T.L.slip && a.tap && a.tap.length && rnd() < T.L.slip ? { tap: a.tap.slice(0, -1) } : null);
  Match.Game = Play; Object.assign(A, { Play, Field, GAMES, idea, waver, toy: { slow, go, tell, knock, bounce, still, aimAt, near, cross, clamp, fix, pickX, PI }, games: { PIN, LANE, TALL, frames, BX, B0, B1, MID, HOLES, HOUSE, RING, SHEET, HOG, CUP, FACE, BOARD, DR, PX, P0, PWALL, SLING, FL } });

  /* ---------- the places ---------- */
  Object.assign(SURF, { gbowl: { mu: 100, sakaMu: 30, e: .5 }, gbil: { mu: 100, sakaMu: 40, e: .5 }, gkerl: { mu: 60, sakaMu: 21, e: .5 }, ggolf: { mu: 100, sakaMu: 58, e: .5 }, gdart: { mu: 100, sakaMu: 80, e: .5 }, gpin: { mu: 100, sakaMu: 80, e: .5 } });
  const put = (place, game, base, list) => { for (const L of list) LEVELS.push(Object.assign({ name: "", place, game, set: [], R: 34, line: 84 }, base, L)); };
  A.toy.put = put;
/*levels*/
  put("gbowl", "bowl", { wide: 12, step: 4, curl: true, sharp: .5, frames: 3, throws: 3 }, [
    { name: "Первый страйк", need: 24, st: [32, 45], tip: "Три фрейма, в каждом до двух бросков. Страйк и спэр приносят добавку" },
    { name: "Добить сплит", lays: [[1, 6], [2, 9], [1, 2], [6, 7], [4, 5, 9]], need: 3, throws: 6, tip: "Кегли уже стоят врозь. Одним броском сбейте все, что остались" },
    { name: "Столб на дорожке", posts: [[0, 34, 3.4]], need: 16, st: [22, 32], tip: "Прямо не пройти. Закрутка ловит только у самых кеглей" },
    { name: "Кегля", foe: "Кегля", duel: 1, lead: [6, 15], sd: 2.2, tries: 5, tip: "По три фрейма у каждого. У кого больше очков, тот и победил" },
  ]);
  put("gbil", "bil", { free: 1, sharp: .22, limit: 3600 }, [
    { name: "Первый удар", balls: [[0, -4, 3], [-3.4, -10, 4], [3.4, -10, 5], [-6.8, -16, 6], [0, -16, 7], [6.8, -16, 3], [-20, 30, 4], [20, 30, 5]], need: 5, throws: 12, tip: "Забейте пять шаров в лузы. Бейте в любую сторону" },
    { name: "Чёрный последним", balls: [[-14, 6, 3], [14, 6, 4], [-22, -18, 5], [22, -18, 6], [0, -12, 8]], need: 5, throws: 12, tip: "Сначала четыре цветных, и только потом чёрный" },
    { name: "Горящая луза", lit: [0, 3, 4, 1, 2, 5], balls: [[-12, 0, 3], [0, 0, 4], [12, 0, 5], [-22, 40, 6], [22, 40, 7], [-8, -20, 3], [8, -20, 4], [0, 28, 5]], need: 7, throws: 10, tip: "Горящая луза даёт два очка, остальные одно" },
    { name: "Кий", foe: "Кий", duel: 5, sd: 1.3, tries: 12, balls: [[0, -4, 1], [-3.4, -10, 2], [3.4, -10, 1], [0, -16, 8], [-6.8, -16, 1], [6.8, -16, 2], [-20, 26, 2], [20, 26, 1], [0, 30, 2]], tip: "Ваши красные, у Кия синие. Кто забил свои, забивает чёрный" },
  ]);
  put("gkerl", "kerl", { wide: 16, curl: true, sharp: .35, limit: 3600 }, [
    { name: "Камни в дом", stones: 6, throws: 6, need: 4, ask: "in", tip: "Поставьте четыре камня в круги. Пока камень скользит, тапайте и трите лёд" },
    { name: "Чужие в доме", stones: 6, throws: 6, need: 2, ask: "best", rival: [[-6, -6], [8, 2], [1, 12]], tip: "Считаются только камни ближе самого близкого чужого" },
    { name: "Из-за стражи", stones: 6, throws: 6, need: 2, ask: "mid", rival: [[0, 34], [-9.4, 30], [9.4, 30], [0, -14]], tip: "Поставьте два камня в середину. Дорогу держит стража, зато камень закручивается" },
    { name: "Скип", foe: "Скип", duel: 1, first: 1, stones: 4, sd: 1.5, tries: 9, tip: "По четыре камня. Очки берёт тот, чей камень ближе к центру" },
  ]);
  put("ggolf", "golf", { free: 1, sharp: .22, limit: 2880 }, [
    { name: "Лунка за углом", need: 2, throws: 7, holes: [
      { tee: [-19, 80], cup: [19, -20], path: [[-29, 90], [-9, 90], [-9, 6], [29, 6], [29, -32], [-29, -32]], way: [[-19, -12]] },
      { tee: [0, 82], cup: [0, -22], path: [[-12, 92], [12, 92], [12, 56], [29, 40], [29, 14], [12, -2], [12, -33], [-12, -33], [-12, -2], [-29, 14], [-29, 40], [-12, 56]], posts: [[0, 27, 9]], way: [[-20, 27], [20, 27], [0, -4]] }], tip: "Две лунки, семь ударов на всё. Сақа бьёт оттуда, где легла" },
    { name: "Песок и вода", need: 2, throws: 9, holes: [
      { tee: [0, 82], cup: [0, -20], path: [[-29, 92], [29, 92], [29, -33], [-29, -33]], water: [[0, 26, 13]], sand: [[-21, 2, 8], [21, 2, 8]], way: [[-21, 30], [21, 30]] },
      { tee: [-18, 82], cup: [18, 78], path: [[-29, 92], [-6, 92], [-6, 4], [6, 4], [6, 92], [29, 92], [29, -33], [-29, -33]], water: [[-27, -31, 11], [27, -31, 11]], sand: [[18, 48, 6]], way: [[-17, -12], [17, -12]] }], tip: "Песок держит, а из воды сақа вернётся туда, откуда били" },
    { name: "Мельница", need: 2, throws: 9, holes: [
      { tee: [0, 82], cup: [0, -22], path: [[-14, 92], [14, 92], [14, -33], [-14, -33]], mills: [[0, 26, 12.4, 1.5, 2]], way: [] },
      { tee: [-18, 82], cup: [18, -20], path: [[-29, 92], [-7, 92], [-7, 44], [29, 44], [29, -33], [-29, -33]], mills: [[4, 16, 11, -1.7, 3]], hill: [[-29, 44, -7, 74, 0, 46]], way: [[-18, 30]] }], tip: "Дождитесь, пока лопасти пропустят. На горке бейте сильнее" },
    { name: "Крот", need: 3, throws: 9, holes: [
      { tee: [0, 82], cups: [[0, -22], [-20, 6], [20, 6]], path: [[-29, 92], [29, 92], [29, -33], [-29, -33]], posts: [[0, 40, 6]], way: [[-18, 40], [18, 40]] },
      { tee: [20, 82], cups: [[-20, 76], [-20, 20], [20, -20]], path: [[-29, 92], [-8, 92], [-8, 40], [8, 40], [8, 92], [29, 92], [29, -33], [-29, -33]], way: [[18, 26], [-18, 26]] },
      { tee: [-20, 82], cups: [[20, 80], [0, -22], [-20, -4]], path: [[-29, 92], [29, 92], [29, -33], [-29, -33]], water: [[0, 34, 11]], way: [[-20, 20], [20, 20]] }], tip: "Крот переносит лунку после каждого удара. Видно, куда он пойдёт дальше" },
  ]);
  put("gdart", "dart", { wide: 16, sharp: .12, sway: 4 }, [
    { name: "Верный глаз", need: 150, throws: 7, tip: "Сақа летит туда, где крестик. Рука качается, ловите миг" },
    { name: "Сто один", rest: 101, need: 101, throws: 9, tip: "Снимите ровно 101. Если больше, чем осталось, бросок не в счёт" },
    { name: "По кругу", nums: [20, 6, 3, 11, 25], need: 5, throws: 11, tip: "Попадайте в числа, которые горят, одно за другим" },
    { name: "Стрелка", foe: "Стрелка", duel: 121, rest: 121, sd: 1.5, tries: 4, sway: 4.4, tip: "У каждого 121, по три броска за ход. Кто первым снимет всё до нуля" },
  ]);
  const B3 = [[-12, -8, 5.2, 20], [12, -8, 5.2, 20], [0, 10, 5.2, 30]];
  put("gpin", "pin", { wide: 8, sharp: .6, limit: 12000 }, [
    { name: "Первый шар", ask: "points", need: 3000, throws: 3, bumps: B3, lamps: [[-22, -22], [0, -28], [22, -22]], tip: "Сақа катится вниз. Тапайте слева и справа, лапки её подбросят" },
    { name: "Все лампы", ask: "lamps", need: 7, throws: 2, bumps: [[0, -10, 5.6, 30], [-17, 12, 4.6, 20], [17, 12, 4.6, 20]], lamps: [[-26, -14], [-14, -30], [0, -32], [14, -30], [26, -14], [-26, 32], [26, 32]], tip: "Зажгите все семь ламп. Они горят до конца уровня" },
    { name: "Трубы", ask: "points", need: 5500, throws: 4, bumps: [[-13, 4, 5, 25, 7, 1.1], [13, -14, 5, 25, 7, -1.3]], tubes: [[-26, 24, 24, -26, -50, 60], [26, 24, -24, -26, 50, 60]], lamps: [[-8, -30], [8, -30], [0, 24]], tip: "Кто закатится в трубу, вылетит наверху. Бамперы ездят" },
    { name: "Пружинка", ask: "boss", boss: [0, -10, 7.2, .9, 12, 15], need: 12, throws: 4, bumps: [[-20, 20, 4.6, 20], [20, 20, 4.6, 20]], lamps: [[-12, -30], [12, -30]], tip: "Попадите в Пружинку двенадцать раз. Она бегает туда и обратно" },
  ]);
/*levels end*/
  if (typeof module !== "undefined") { require("./play2.js"); require("./play3.js"); require("./play4.js"); }
})(typeof module !== "undefined" ? module.exports : globalThis);
