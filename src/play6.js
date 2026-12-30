/* Асық ату: the road of Ер Төстік, levels 513-532: the yurt that turns, the rope round the horses, a stone that skips over the lake, two сақа on one rope, the well.
   The same rules of writing as in play.js. New here: a throw may carry a line drawn by a finger (T.last.draw, three letters for a point) and a tap may name a thing (G.keys: how many) */
(function (root) {
  "use strict";
  const A = typeof module !== "undefined" ? require("./engine.js").Asyk : root.Asyk, { GAMES, SURF, sin, cos, len, gauss } = A, { slow, go, tell, knock, bounce, clamp, fix, near, PI, put, dice9: dice } = A.toy, TAU = 2 * PI;
  const byThrows = M => M.throws >= 2 ? 3 : M.throws >= 1 ? 2 : 1, byLead = (M, a, b) => { const d = M.score[0] - M.score[1]; return d >= b ? 3 : d >= a ? 2 : 1; }, mod = (a, b) => a - Math.floor(a / b) * b;

  /* ---------- a drawn line as letters: a quarter of a unit fine, x from -45, y from -50 ---------- */
  const L91 = i => String.fromCharCode(i < 57 ? i + 35 : i + 36), N91 = c => { const i = c.charCodeAt(0); return i > 92 ? i - 36 : i - 35; };
  const ink = p => p.map(([x, y]) => { const n = Math.round((clamp(x, -45, 45) + 45) * 4) * 640 + Math.round((clamp(y, -50, 100) + 50) * 4); return L91(Math.floor(n / 8281)) + L91(Math.floor(n / 91) % 91) + L91(n % 91); }).join("");
  const read = s => { const o = []; for (let i = 0; i + 2 < s.length; i += 3) { const n = N91(s[i]) * 8281 + N91(s[i + 1]) * 91 + N91(s[i + 2]), y = n % 640; o.push([(n - y) / 640 / 4 - 45, y / 4 - 50]); } return o; };
  const crossing = (a, b, c, d) => { const X = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return X(a, b, c) * X(a, b, d) < 0 && X(c, d, a) * X(c, d, b) < 0; };
  const inside = (p, x, y) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) k = !k; return k; };
  Object.assign(A.toy, { ink, read, crossing, inside, mod, byThrows, byLead });

  /* ---------- Шаңырақ: the crown of the yurt turns. The pull sends the first pole, every tap one more. A pole that comes to a hole somebody has already filled bounces off, and the throw is over ---------- */
  const CROWN = { n: 16, r: 21, y: 4, from: 66, one: [[0, 4, 21]], two: [[-16.5, 2, 12.5], [16.5, 2, 12.5]] };
  GAMES.shan = {
    setup(T, L) { T.g = { h: this.hubs(L).map((_, i) => (L.full && L.full[i] || []).slice()), fly: [] }; T.b = []; },
    hubs: L => L.two ? CROWN.two : CROWN.one, slots: L => L.two ? 10 : CROWN.n,
    /* how far wheel i has turned */
    turned(L, clk, i) { const q = L.spin[i] || L.spin[0]; return q[0] * clk + (q[1] || 0) * sin(clk * (q[2] || 0)); },
    /* the hole that stands lowest at that moment, and how far from its middle */
    hole(L, clk, i) { const n = this.slots(L), a = mod(PI / 2 - this.turned(L, clk, i), TAU) / TAU * n, k = Math.round(a); return [k % n, a - k]; },
    from: () => [0, 82, 1], speed: (T, p) => 120 + 100 * p, stops: () => 40, 
    launch(T, s, ang, pow) { s.v = this.speed(T, pow); s.w = 0; s.q = 4; s.put9 = 0; s.sent = 0; s.idle = 0; T.g.fly = []; this.send(T, T.L.two && ang > 0 ? 1 : 0); },
    send(T, i) { const s = T.saka, g = T.g; if (s.sunk || s.sent >= (T.L.clip || 6) || g.fly.some(q => q[0] === i)) return; s.sent++; s.idle = 0; g.fly.push([i, CROWN.from]); tell(T, "send", this.hubs(T.L)[i][0], CROWN.from, 30); },
    tap(T, k) { this.send(T, T.L.two ? k > 0 ? 1 : 0 : 0); },
    step(T, dt, s) {
      const g = T.g, L = T.L, H = this.hubs(L); if (s.sunk) return T.rest(true, dt, .5); s.idle += dt;
      for (const q of g.fly) { q[1] -= s.v * dt; const h = H[q[0]]; if (q[1] <= h[1] + h[2]) { const [k] = this.hole(L, T.clk, q[0]); q[2] = 1; if (g.h[q[0]].includes(k)) { s.sunk = 1; s.bad = [q[0], k]; tell(T, "clash", h[0], h[1] + h[2], 80, { i: q[0], k }); } else { g.h[q[0]].push(k); s.put9++; s.idle = 0; tell(T, "slot", h[0], h[1] + h[2], 50, { i: q[0], k, n: s.put9 }); } } } g.fly = g.fly.filter(q => !q[2]);
      if (!s.sunk && !g.fly.length && (s.sent >= (L.clip || 6) || s.idle > 3.2 || g.h.every(h => h.length >= this.slots(L)) || !L.duel && T.done9 + s.put9 >= L.need)) s.sunk = 2; T.rest(false, dt);
    },
    ready(M, T) { T.done9 = M.score[0]; }, copyMore(t, T) { t.done9 = T.done9; },
    finish(M, T, s) { const L = M.L, w = M.turn, r = { n: s.put9, clash: s.sunk === 1 ? 1 : 0 }; T.g.fly = []; M.score[w] += s.put9; if (!w) M.points += s.put9 * 60; const full = T.g.h.every(h => h.length >= this.slots(L)); if (L.duel) { if (full || M.count >= 17) M.over = M.score[0] > M.score[1] ? "win" : "lose"; else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r; },
    stars: M => M.L.duel ? byLead(M, 2, 4) : byThrows(M),
    auto(t, o) {
      const s = t.saka, L = t.L; if (s.sunk || s.sent >= (L.clip || 6)) return 0; if (o.wait > 0) { o.wait--; return o.wait ? 0 : o.k; }
      for (let j = 0; j < this.hubs(L).length; j++) { const i = (s.sent + j) % this.hubs(L).length; if (t.g.fly.some(q => q[0] === i)) continue; const h = this.hubs(L)[i], [k, d] = this.hole(L, t.clk + (CROWN.from - h[1] - h[2]) / s.v, i); if (t.g.h[i].includes(k) || Math.abs(d) > .18 || s.idle < .25) continue; if (o.miss && o.rnd() < o.miss * .06) return 0; o.k = L.two && !i ? -1 : 1; const w = o.sd && o.rnd ? Math.round(Math.abs(gauss(o.rnd)) * o.sd * 240) : 0; if (w < 2) return o.k; o.wait = w; return 0; } return 0;
    },
    value: t => t.saka.put9, idea(T, rnd) { return { x: 0, ang: T.L.two ? (rnd() - .5) : 0, pow: .3 + rnd() * .7, cur: 0 }; },
  };

  /* ---------- Дикий табун: the finger lays a rope round the horses as they run. Whoever is inside when the noose closes is caught ---------- */
  const STEPPE = { x: 31, y0: -36, y1: 66, close: 13 };
  GAMES.arkan = {
    draw: 1, setup(T, L) { T.g = {}; T.b = L.herd.map((q, i) => ({ id: i, x: q[0], y: q[1], kind: q[2] || 0, r: q[3] || [6, 4, 1, i], c: i % 4 })); },
    place(T, b, clk) { const [rx, ry, w, ph] = b.r, a = w * clk + (ph || 0); return [b.x + rx * cos(a), b.y + ry * sin(a), -rx * w * sin(a)]; },
    from: () => [0, 84, 1], speed: () => 60, stops: () => 30,
    /* the rope is only so long: what is drawn past its end does not count */
    cut(L, p) { const o = [p[0]]; let d = 0; for (let i = 1; i < p.length; i++) { const u = len(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d + u > L.rope + 3) break; d += u; o.push(p[i]); } return o; },
    /* the noose: where the line meets itself, or the whole of it when its end has come back to its beginning */
    noose(p) { for (let j = 3; j < p.length; j++) for (let i = 1; i < j - 1; i++) if (crossing(p[i - 1], p[i], p[j - 1], p[j])) { const l = p.slice(i, j); if (this.area(l) > 40) return l; } const a = p[0], b = p[p.length - 1]; return p.length > 3 && len(a[0] - b[0], a[1] - b[1]) < STEPPE.close && this.area(p) > 40 ? p : null; },
    area(p) { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return Math.abs(s) / 2; },
    room(T, p, z) { let d = len(z[0] - p[p.length - 1][0], z[1] - p[p.length - 1][1]); for (let i = 1; i < p.length; i++) d += len(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return d <= T.L.rope; },
    shut9(p) { const n = p.length; if (n < 5) return false; for (let i = 1; i < n - 2; i++) if (crossing(p[i - 1], p[i], p[n - 2], p[n - 1])) return this.area(p.slice(i, n - 1)) > 40; return false; }, fine(T, p) { return p.length > 3 && !!this.noose(p); }, poor: "Петля не замкнулась. Вернитесь пальцем к началу",
    launch(T, s) { s.w = 0; s.q = 4; const p = T.last.draw ? this.cut(T.L, read(T.last.draw)) : [], l = p.length > 3 ? this.noose(p) : null; s.loop = l; s.got = []; s.foal = 0; if (l) for (const b of T.b) { const [x, y] = this.place(T, b, T.clk); if (inside(l, x, y)) { s.got.push(b.id); if (b.kind === 1) s.foal = 1; b.hx = fix(x); b.hy = fix(y); } } tell(T, l ? "noose" : "slack", 0, 20, 40, { n: s.got.length, foal: s.foal }); },
    step(T, dt) { T.rest(T.t > (T.saka.got.length ? 1.05 : .5), dt, .05); },
    finish(M, T, s) {
      const L = M.L, w = M.turn, few = L.pair && s.got.length < L.pair, ok = !s.foal && !few, r = { n: 0, foal: s.foal, few: few && s.got.length ? 1 : 0, got: s.got.slice(), open9: s.loop ? 0 : 1 }; if (ok) { for (const b of T.b) if (s.got.includes(b.id)) { r.n += b.kind === 2 ? 2 : 1; b.off = 1; } T.b = T.b.filter(b => !b.off); }
      M.score[w] += r.n; if (!w) M.points += r.n * 70 * Math.max(1, s.got.length); if (L.duel) { if (M.score[w] >= L.duel) M.over = w ? "lose" : "win"; else if (!T.b.some(b => b.kind !== 1) || M.count >= 25) M.over = M.score[0] > M.score[1] ? "win" : "lose"; else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r;
    },
    stars: M => M.L.duel ? byLead(M, 2, 4) : byThrows(M), value(t, T) { const s = t.saka; if (s.foal) return -1; if (T.L.pair && s.got.length < T.L.pair) return s.got.length * .1; return s.got.reduce((n, id) => n + (T.b.find(b => b.id === id).kind === 2 ? 2 : 1), 0); },
    round(cx, cy, r, k = 1) { const p = []; for (let i = 0; i <= 18; i++) { const a = PI / 2 + i / 18 * TAU; p.push([clamp(cx + r * k * cos(a), -36, 36), cy + r * sin(a)]); } return ink(p); },
    idea(T, rnd) { const l = T.b.filter(b => b.kind !== 1), b = l[Math.floor(rnd() * l.length)], o = l[Math.floor(rnd() * l.length)], R = (T.L.rope - 4) / TAU; if (!b) return { x: 0, ang: 0, pow: .5, cur: 0, draw: this.round(0, 10, 8) }; const p = this.place(T, b, T.clk), q = this.place(T, o, T.clk), k = len(p[0] - q[0], p[1] - q[1]) < R * 1.7 ? .5 : 0, c = [p[0] + (q[0] - p[0]) * k + (rnd() - .5) * 5, p[1] + (q[1] - p[1]) * k + (rnd() - .5) * 5, 7 + rnd() * Math.max(1, R - 7)]; return { x: 0, ang: 0, pow: .5, cur: 0, c9: c, draw: this.round(...c) }; },
    blur(T, a, sd, rnd) { const c = a.c9; if (!c) return a; const d = [c[0] + gauss(rnd) * sd * 1.6, c[1] + gauss(rnd) * sd * 1.6, clamp(c[2] * (1 + gauss(rnd) * sd * .04), 5, (T.L.rope - 4) / TAU)]; return Object.assign({}, a, { c9: d, draw: this.round(...d) }); },
  };

  /* ---------- Блинчики: a lake seen from the side. The сақа is thrown low over the water and jumps off it as long as it is fast and comes in flat. A tap right before the water makes the jump cleaner.
     s.X: how far it has gone; s.x: where that is on the screen, the picture goes along with it ---------- */
  const LAKE = { w: 40, x0: -21, y: 31, g: 150, flat: .62, slow: 40, soft: 9.5, tap: .13, eye: -6 };
  GAMES.blin = {
    setup(T) { T.g = { cam: 0 }; T.b = []; }, from: () => [LAKE.x0, LAKE.y, .82], speed: (T, p) => 62 + 158 * p, stops: () => 60, reach: () => 0,
    wave: (T, X) => (T.L.waves || 0) * sin(X * .06 + T.clk * 1.7), boat(T) { const q = T.L.boat; return q ? [q[0] + (q[3] || 0) * sin(T.clk * .8), q[1], q[2]] : null; },
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = 0; s.vy = -cos(ang) * v; s.u = Math.max(8, sin(ang) * v); s.X = 0; s.q = 3; s.k = .82; s.w = 9; s.hop = 0; s.neat = 0; s.tp = -9; T.g.cam = 0; T.g.sk = []; },
    tap(T) { const s = T.saka; if (!s.sunk) { s.tp = T.t; tell(T, "flick9", s.x, s.y, 10); } },
    step(T, dt, s) {
      const L = T.L, g = T.g; if (s.sunk) { s.y += 9 * dt; return T.rest(true, dt, .55); } s.vy += LAKE.g * dt; s.y += s.vy * dt; s.X += s.u * dt; const cam = Math.max(0, s.X + LAKE.x0 - LAKE.eye); g.cam = cam; s.x = LAKE.x0 + s.X - cam;
      const b = this.boat(T); if (b && !s.over && s.X > b[0] - b[1] && s.X < b[0] + b[1] && s.y > LAKE.w - b[2]) { s.sunk = 3; s.u = 0; tell(T, "thud", s.x, s.y, 60); return; } if (b && !s.over && s.X > b[0] + b[1]) { s.over = 1; tell(T, "over9", s.x, s.y, 40); }
      const r = L.bell9; if (r && !s.rung && len(s.X - r[0], s.y - (LAKE.w - r[1])) < r[2] + 2) { s.rung = 1; s.sunk = 4; s.u = 0; tell(T, "rung", s.x, s.y, 90); return; } if (L.shore && s.X > L.shore && s.y > LAKE.w - 4) { s.sunk = 5; s.u = 0; tell(T, "shore9", s.x, s.y, 40); return; }
      const w = LAKE.w + this.wave(T, s.X); if (s.y > w - 1.2 && s.vy > 0) {
        const neat = T.t - s.tp < LAKE.tap, q = s.vy / s.u; s.y = w - 1.2; if (q > LAKE.flat || s.u < LAKE.slow || s.vy < LAKE.soft && !neat) { s.sunk = q > LAKE.flat ? 1 : 2; tell(T, "plop", s.x, w, q > LAKE.flat ? 90 : 30); return; }
        s.vy = -Math.max(s.vy * (neat ? .92 : .73), neat ? 13 : 0); s.u *= (neat ? .965 : .885) - q * .1; s.hop++; if (neat) s.neat++; s.tp = -9; g.sk.push([fix(s.X), T.t]); tell(T, "skip9", s.x, w, 40, { n: s.hop, neat: neat ? 1 : 0, X: s.X });
      } T.rest(false, dt);
    },
    finish(M, T, s) { const L = M.L, w = M.turn, far = Math.round(s.X / 4), r = { n: s.hop, far, steep: s.sunk === 1 ? 1 : 0, neat: s.neat, hit: s.sunk === 3 ? 1 : 0, rung: s.rung || 0, over: s.over || 0 }; T.g = { cam: 0 }; if (!w) M.points += s.hop * 40; if (L.duel) { M.score[w] += far; if (M.count >= 2 * L.duel - 1) M.over = M.score[0] > M.score[1] ? "win" : "lose"; else M.turn = 1 - w; return r; } M.throws--; if (L.ask === "hops") M.score[0] = Math.max(M.score[0], s.hop); else M.score[0] += L.ask === "bell" ? r.rung : r.over && s.hop >= (L.after || 0) ? 1 : 0; M.end(M.score[0] >= M.need); return r; },
    stars: M => M.L.duel ? byLead(M, 8, 25) : byThrows(M),
    auto(t, o) { const s = t.saka; if (s.sunk || s.vy <= 0) return 0; if (o.wait > 0) { o.wait--; return o.wait ? 0 : 1; } if (o.hop === s.hop) return 0; const T1 = (LAKE.w - 1.2 - s.y) / Math.max(1, s.vy); if (T1 > .075) return 0; o.hop = s.hop; if (o.miss !== undefined && o.rnd && o.rnd() < .25 + o.miss * 1.5) return 0; const w = o.sd && o.rnd ? Math.round((gauss(o.rnd) * o.sd + .01) * 240) : 0; if (w < 2) return 1; o.wait = w; return 0; },
    value(t, T) { const s = t.saka, L = T.L; if (L.ask === "bell") return s.rung ? 50 : -Math.abs(s.X - L.bell9[0]) * .02; if (L.ask === "over") return s.over ? 20 + s.hop : -Math.abs(s.X - L.boat[0]) * .02; return L.duel ? s.X * .05 : s.hop; },
    idea(T, rnd) { return { x: 0, ang: 1.1 + rnd() * .75, pow: .3 + rnd() * .7, cur: 0 }; },
  };

  /* ---------- Қос сақа: two сақа fly apart with a rope between them, and the rope sweeps everything along. A tap pulls the rope short. Round a post the rope winds itself ---------- */
  const PAIR = { y: 8, r: 31, q: 4.4, rope: 46, short: 13, pull: 110, open: .34, b: 3.4 };
  GAMES.qos = {
    setup(T, L) { T.g = { o: null, pv: [], len: PAIR.rope }; T.b = L.ring8.map((q, i) => ({ id: i, x: q[0], y: q[1] + PAIR.y, vx: 0, vy: 0, q: q[3] || (q[2] === 1 ? 4.6 : L.br || PAIR.b), m: q[2] === 1 ? 4.2 : 1, e: 1, khan: q[2] === 1 ? 1 : 0, a: i * 1.3 })); },
    from: (T, x) => [x, T.L.line, 1.06], speed: (T, p) => 78 + 132 * p, stops: () => 80, out: b => len(b.x, b.y - PAIR.y) > PAIR.r + .8,
    launch(T, s, ang, pow) { const v = this.speed(T, pow), o = PAIR.open; s.q = PAIR.q; s.m = 2.2; s.k = 1.06; s.w = 5; const x = s.x; s.x = x - 4.6; s.vx = sin(ang - o) * v; s.vy = -cos(ang - o) * v; T.g.o = { x: x + 4.6, y: s.y, vx: sin(ang + o) * v, vy: -cos(ang + o) * v, q: PAIR.q, m: 2.2, a: 2, rol: 0 }; T.g.pv = []; T.g.len = PAIR.rope; s.tug = 0; },
    tap(T) { const s = T.saka; if (!s.tug) { s.tug = 1; tell(T, "tug9", (s.x + T.g.o.x) / 2, (s.y + T.g.o.y) / 2, 40); } },
    line(T) { const g = T.g; return [T.saka].concat(g.pv.map(i => ({ x: T.L.poles9[i[0]][0], y: T.L.poles9[i[0]][1] })), [g.o]); },
    whole(l) { let d = 0; for (let i = 1; i < l.length; i++) d += len(l[i].x - l[i - 1].x, l[i].y - l[i - 1].y); return d; },
    step(T, dt, s) {
      const g = T.g, o = g.o, all = T.b, P = T.L.poles9 || []; slow(s, 74, dt); slow(o, 74, dt); go(s, dt); go(o, dt); for (const b of all) if (b.vx || b.vy) { slow(b, b.khan ? 70 : 92, dt); go(b, dt); } if (s.tug && g.len > PAIR.short) g.len = Math.max(PAIR.short, g.len - PAIR.pull * dt);
      for (const q of P) { const w = [q[0], q[1], q[0], q[1]]; bounce(T, s, w, 1.7, .5); bounce(T, o, w, 1.7, .5); for (const b of all) if (Math.abs(b.x - q[0]) < 9 && Math.abs(b.y - q[1]) < 9) bounce(T, b, w, 1.7, .4, null, 1); }
      let l = this.line(T), W = this.whole(l); const tight = W > g.len * .9;
      if (tight) { for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i]; P.forEach((q, k) => { if (g.pv.some(p => p[0] === k)) return; const d = near(q[0], q[1], a.x, a.y, b.x, b.y); if (d < 1.4) { const side = (b.x - a.x) * (q[1] - a.y) - (b.y - a.y) * (q[0] - a.x) > 0 ? 1 : -1; g.pv.splice(i - 1, 0, [k, side]); tell(T, "wind9", q[0], q[1], 40); l = this.line(T); } }); }
        for (let i = 0; i < g.pv.length; i++) { const a = l[i], p = l[i + 1], b = l[i + 2], c = (p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x); if (c * g.pv[i][1] > 0 && Math.abs(c) > 30) { g.pv.splice(i, 1); l = this.line(T); break; } }
        W = this.whole(l); if (W > g.len) { const n = l.length, a = l[1], b = l[n - 2], u = len(a.x - s.x, a.y - s.y) || 1, v = len(b.x - o.x, b.y - o.y) || 1, ax = (a.x - s.x) / u, ay = (a.y - s.y) / u, bx = (b.x - o.x) / v, by = (b.y - o.y) / v, e = (W - g.len) / 2; s.x += ax * e; s.y += ay * e; o.x += bx * e; o.y += by * e; const r = -(s.vx * ax + s.vy * ay) - (o.vx * bx + o.vy * by) + (s.tug && g.len > PAIR.short ? PAIR.pull : 0); if (r > 0) { s.vx += ax * r / 2; s.vy += ay * r / 2; o.vx += bx * r / 2; o.vy += by * r / 2; } } }
      if (tight) for (let i = 1; i < l.length; i++) { const p = l[i - 1], q = l[i], dx = q.x - p.x, dy = q.y - p.y, n2 = dx * dx + dy * dy || 1; for (const b of all) { const k = ((b.x - p.x) * dx + (b.y - p.y) * dy) / n2; if (k < .02 || k > .98) continue; const X = p.x + dx * k, Y = p.y + dy * k, ox = b.x - X, oy = b.y - Y, R = b.q + .5, d2 = ox * ox + oy * oy; if (d2 >= R * R || d2 < 1e-9) continue; const d = Math.sqrt(d2), nx = ox / d, ny = oy / d; b.x = X + nx * R; b.y = Y + ny * R; const a0 = p.vx === undefined ? 0 : 1 - k, b0 = q.vx === undefined ? 0 : k, rx = a0 * (p.vx || 0) + b0 * (q.vx || 0), ry = a0 * (p.vy || 0) + b0 * (q.vy || 0), v = (b.vx - rx) * nx + (b.vy - ry) * ny; if (v >= 0) continue; const J = -1.25 * v / (1 / b.m + (a0 * a0 + b0 * b0) / 2.2); b.vx += nx * J / b.m; b.vy += ny * J / b.m; if (a0) { p.vx -= nx * J * a0 / 2.2; p.vy -= ny * J * a0 / 2.2; } if (b0) { q.vx -= nx * J * b0 / 2.2; q.vy -= ny * J * b0 / 2.2; } if (v < -16) tell(T, "sweep", X, Y, -v, { id: b.id }); } }
      knock(T, s, o, .4); for (const b of all) { if (Math.abs(b.x - s.x) < 10 && Math.abs(b.y - s.y) < 10) knock(T, s, b, .5); if (Math.abs(b.x - o.x) < 10 && Math.abs(b.y - o.y) < 10) knock(T, o, b, .5); } for (let i = 0; i < all.length; i++) if (all[i].vx || all[i].vy) for (let j = 0; j < all.length; j++) if (j !== i && Math.abs(all[i].x - all[j].x) < 10) knock(T, all[i], all[j], .5);
      for (const b of [s, o].concat(all)) { if (b.x > 36 - b.q) { b.x = 36 - b.q; b.vx = -.4 * Math.abs(b.vx); } if (b.x < b.q - 36) { b.x = b.q - 36; b.vx = .4 * Math.abs(b.vx); } if (b.y < -44) { b.y = -44; b.vy = .4 * Math.abs(b.vy); } if (b.y > 92) { b.y = 92; b.vy = -.4 * Math.abs(b.vy); } }
      T.rest(!s.vx && !s.vy && !o.vx && !o.vy && (!s.tug || g.len <= PAIR.short) && all.every(b => !b.vx && !b.vy), dt, .2);
    },
    finish(M, T, s) { const L = M.L, w = M.turn, l = T.b.filter(b => this.out(b)), kh = l.some(b => b.khan), r = { n: l.length, khan: kh ? 1 : 0, wound: T.g.pv.length }; r.out9 = l.map(b => ({ x: fix(b.x), y: fix(b.y), a: b.a, id: b.id, khan: b.khan })); T.b = T.b.filter(b => !this.out(b)); T.g = { o: null, pv: [], len: PAIR.rope }; M.score[w] += l.length; if (!w) M.points += l.length * 60; if (L.duel) { if (M.score[w] >= L.duel) M.over = w ? "lose" : "win"; else if (!T.b.length || M.count >= 29) M.over = M.score[0] > M.score[1] ? "win" : "lose"; else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need && !T.b.some(b => b.khan)); } return r; },
    stars: M => M.L.duel ? byLead(M, 2, 4) : byThrows(M), value(t) { const l = t.b.filter(b => this.out(b)); return l.length + l.filter(b => b.khan).length * 2; },
    idea(T, rnd) { const n = Math.floor(rnd() * 5) - 2, l = T.b, b = l[Math.floor(rnd() * l.length)] || { x: 0, y: 0 }; return { x: n * 8, ang: Math.atan2(b.x * .7 - n * 8, T.L.line - b.y) + (rnd() - .5) * .2, pow: .35 + rnd() * .65, cur: 0, tap: rnd() < .75 ? [[60 + Math.floor(rnd() * 160), 1]] : [] }; },
    blur(T, a, sd, rnd) { return Object.assign({}, a, { ang: a.ang + gauss(rnd) * sd * PI / 180, pow: clamp(a.pow + gauss(rnd) * sd * .012, .02, 1), tap: (a.tap || []).map(q => [Math.max(0, Math.round(q[0] + gauss(rnd) * sd * 9)), q[1]]) }); },
  };

  /* ---------- Құдық: a well seen from the side. The сақа hangs on ropes; the pull lets it swing, a finger across a rope cuts it. What falls off the ledges into the water counts ---------- */
  const WELL = { x: 30, y0: -44, water: 84, g: 125, q: 5, b: 3.3 };
  GAMES.qudyq = {
    keys: 3, snip: 1, setup(T, L) { T.g = {}; T.b = L.on.map((q, i) => ({ id: i, x: q[0], y: L.ledges[q[1]][2] - 1 - WELL.b, vx: 0, vy: 0, q: WELL.b, m: 1, e: 1, a: i * 1.7, z9: 1, gold: q[2] || 0 })); },
    from: T => [T.L.hang[0], T.L.hang[1], 1.16], speed: (T, p) => 26 + 104 * p, stops: () => 40,
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = WELL.q; s.m = 3; s.k = 1.16; s.w = 1.5; s.cut = T.L.ropes9.map(() => 0); s.down = 0; s.lie = 0; for (const b of T.b) b.z9 = 1; },
    tap(T, k) { const s = T.saka, i = Math.abs(k) - 1; if (s.cut[i] === 0) { s.cut[i] = 1; tell(T, "snip", T.L.ropes9[i][0] * .5 + s.x * .5, T.L.ropes9[i][1] * .5 + s.y * .5, 50, { i }); } },
    air9: (T, clk) => (T.L.gale || 0) * sin(clk * 1.1),
    step(T, dt, s) {
      const L = T.L, all = T.b, free = s.cut.every(Boolean); if (T.t > 9 && !free) for (let i = 0; i < s.cut.length; i++) if (!s.cut[i]) this.tap(T, i + 1);
      if (!s.down) { s.vy += WELL.g * dt; if (!free) { s.vx += this.air9(T, T.clk) * dt; s.vx *= 1 - .12 * dt; s.vy *= 1 - .12 * dt; } go(s, dt); for (let r = 0; r < 2; r++) L.ropes9.forEach((q, i) => { if (s.cut[i]) return; const dx = s.x - q[0], dy = s.y - q[1], d = len(dx, dy); if (d > q[2]) { const nx = dx / d, ny = dy / d, v = s.vx * nx + s.vy * ny; s.x = q[0] + nx * q[2]; s.y = q[1] + ny * q[2]; if (v > 0) { s.vx -= nx * v; s.vy -= ny * v; } } }); }
      for (const b of all) { if (b.off || b.z9) continue; b.vy += WELL.g * dt; go(b, dt); }
      const W = [[-WELL.x, -99, -WELL.x, 99], [WELL.x, -99, WELL.x, 99]], B = L.ledges.map(q => [q[0], q[2], q[1], q[2]]).concat((L.beams || []).map(q => q.slice(0, 4)));
      const rub = (b, v) => { if (v) { const u = len(b.vx, b.vy), d = 60 * dt; if (Math.abs(b.vy) < 12) { b.vx = Math.abs(b.vx) <= d ? 0 : b.vx - (b.vx > 0 ? d : -d); if (!b.vx && u < 9) { b.still9 = (b.still9 || 0) + dt; } else b.still9 = 0; } } };
      if (!s.down) { for (const w of W) bounce(T, s, w, 0, .5); s.still9 = s.still9 || 0; for (const w of B) rub(s, bounce(T, s, w, 1, .28)); }
      for (const b of all) { if (b.off) continue; if (!s.down && Math.abs(b.x - s.x) < 9 && Math.abs(b.y - s.y) < 9) { const v = knock(T, s, b, .45); if (v > 2) b.z9 = 0; else if (v && b.z9 && free) b.z9 = 0; } if (b.z9) continue; for (const w of W) bounce(T, b, w, 0, .5, null, 1); for (const w of B) rub(b, bounce(T, b, w, 1, .25, null, 1)); }
      for (let i = 0; i < all.length; i++) if (!all[i].off && !all[i].z9) for (let j = 0; j < all.length; j++) if (j !== i && !all[j].off && Math.abs(all[i].x - all[j].x) < 8) { const v = knock(T, all[i], all[j], .4); if (v > 3) all[j].z9 = 0; }
      for (const b of all) { if (!b.off && b.y > WELL.water) { b.off = 1; tell(T, "splash9", b.x, WELL.water, 60, { id: b.id, gold: b.gold }); } if (!b.off && !b.z9 && b.still9 > .3) { b.z9 = 1; b.vx = b.vy = 0; b.still9 = 0; } }
      if (!s.down && (s.y > WELL.water || free && s.still9 > .35)) { s.down = 1; s.wet = s.y > WELL.water ? 1 : 0; s.vx = s.vy = 0; tell(T, s.wet ? "sink9" : "sit9", s.x, WELL.water, 80); } T.rest(s.down && all.every(b => b.off || b.z9), dt, .3); if (T.n > T.L.limit - 40) T.done = true;
    },
    finish(M, T, s) { const L = M.L, w = M.turn, l = T.b.filter(b => b.off), n = l.reduce((k, b) => k + (b.gold ? 2 : 1), 0), r = { n, gold: l.some(b => b.gold) ? 1 : 0 }; T.b = T.b.filter(b => !b.off); for (const b of T.b) b.z9 = 1; M.score[w] += n; if (!w) M.points += n * 70; if (L.duel) { if (M.score[w] >= L.duel) M.over = w ? "lose" : "win"; else if (!T.b.length || M.count >= 25) M.over = M.score[0] > M.score[1] ? "win" : "lose"; else M.turn = 1 - w; } else { M.throws--; M.end(M.score[0] >= M.need); } return r; },
    stars: M => M.L.duel ? byLead(M, 2, 3) : byThrows(M), value(t) { return t.b.filter(b => b.off).reduce((k, b) => k + (b.gold ? 2 : 1), 0) + t.b.filter(b => !b.z9).length * .1; },
    idea(T, rnd) { const n = T.L.ropes9.length, t = []; let a = 40 + Math.floor(rnd() * 340); const o = [1, 2, 3].slice(0, n); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } for (const k of o) { t.push([a, k]); a += 20 + Math.floor(rnd() * 260); } return { x: 0, ang: (rnd() < .5 ? -1 : 1) * (1 + rnd() * .9), pow: rnd() * .98 + .02, cur: 0, tap: t }; },
    blur(T, a, sd, rnd) { let p = 0; return Object.assign({}, a, { ang: a.ang + gauss(rnd) * sd * PI / 180, pow: clamp(a.pow + gauss(rnd) * sd * .012, .02, 1), tap: a.tap.map(q => [p = Math.max(p, Math.round(q[0] + gauss(rnd) * sd * 8)), q[1]]) }); },
  };

  Object.assign(A.games, { CROWN, STEPPE, LAKE, PAIR, WELL });
/*levels*/
  for (const k of ["tshan", "tarkan", "tblin", "tqos", "tqudyq"]) SURF[k] = { mu: 100, sakaMu: 60, e: .5 };
  put("tshan", "shan", { wide: 0, step: 4, sharp: 0, limit: 7200, easy: 1 }, [
    { name: "Купол над головой", spin: [[.9]], full: [[0, 5]], need: 10, throws: 4, clip: 6, tip: "Шаңырақ крутится. Тапайте, и уык полетит в гнездо снизу. В занятое попадать нельзя" },
    { name: "Туда и обратно", spin: [[0, 2.4, .7]], full: [[0, 8]], need: 10, throws: 5, clip: 6, tip: "Шаңырақ замирает и крутится обратно. Ловите миг, когда он почти стоит" },
    { name: "Две юрты", two: 1, spin: [[1.1], [-1.4]], full: [[0], [5]], need: 16, throws: 4, clip: 8, tip: "Тап слева отправляет уык в левый шаңырақ, тап справа в правый" },
    { name: "Ерназар", foe: "Ерназар", duel: 1, sd: 1, tries: 2, slip: .5, spin: [[.6, 1.2, .9]], full: [[0]], clip: 3, tip: "Строите одну юрту по очереди, до трёх уыков за ход. Кто вставит больше" },
  ]);
  const run = (n, rx, ry, w, y = 14, kinds = []) => Array.from({ length: n }, (_, i) => [0, y, kinds[i] || 0, [rx, ry, w, i / n * TAU]]);
  put("tarkan", "arkan", { wide: 0, step: 4, sharp: 0, limit: 600 }, [
    { name: "Первая петля", rope: 130, need: 6, throws: 5, herd: [[-18, -14, 0, [5, 3, .7, 0]], [-8, -22, 0, [5, 3, .7, 1]], [16, -16, 0, [6, 4, .6, 2]], [22, 14, 0, [5, 5, .7, 3]], [12, 24, 0, [6, 3, .6, 4]], [-18, 30, 0, [6, 4, .8, 5]], [-10, 40, 0, [5, 3, .7, 1]], [0, 4, 0, [5, 4, .6, 2]]], tip: "Обведите лошадей пальцем и вернитесь к началу. Кто внутри петли, тот пойман" },
    { name: "Жеребёнок", rope: 110, need: 6, throws: 6, herd: [[-17, -16, 0, [7, 4, .8, 0]], [-6, -8, 1, [5, 5, .9, 1]], [9, -18, 0, [7, 4, .7, 2]], [20, 0, 0, [5, 6, .8, 3]], [6, 12, 1, [6, 4, 1, 4]], [-16, 14, 0, [6, 5, .8, 5]], [-6, 32, 0, [7, 3, .9, 1]], [14, 34, 0, [6, 4, .8, 0]], [21, 50, 0, [5, 3, .8, 2]], [-18, 48, 0, [6, 4, .7, 4]]], tip: "Белых жеребят не ловите: они потеряются без матери. Попадёт в петлю жеребёнок, и все убегут" },
    { name: "Галоп", rope: 100, pair: 2, need: 6, throws: 7, herd: run(10, 24, 34, .75), tip: "Табун скачет по кругу, а верёвка стала короче. Ловите не меньше двух за раз" },
    { name: "Табунщик", foe: "Табунщик", duel: 7, sd: 2.4, tries: 3, rope: 100, herd: run(9, 25, 36, .55, 14, [0, 0, 2, 0, 0, 0, 1, 0, 0]).concat(run(4, 9, 12, -.8)), tip: "До семи голов. Вожак с красной гривой стоит двух, жеребёнка не трогайте" },
  ]);
  put("tblin", "blin", { wide: 0, step: 4, sharp: .15, free: 1, limit: 3600 }, [
    { name: "Плоский бросок", ask: "hops", need: 9, throws: 5, tip: "Тяните назад и отпускайте: сақа полетит низко над водой. Нужно девять касаний за один бросок" },
    { name: "Через лодку", ask: "over", boat: [92, 9, 9, 10], need: 2, after: 3, throws: 7, tip: "Сақа должна перепрыгнуть лодку. Дважды, и каждый раз не меньше трёх касаний" },
    { name: "Колокол на том берегу", ask: "bell", waves: 1.4, bell9: [236, 9, 6], shore: 226, need: 2, throws: 8, tip: "На том берегу висит колокол. Позвоните в него дважды. На озере волны" },
    { name: "Сүңгуір", foe: "Сүңгуір", duel: 3, sd: 2.8, tries: 2, slip: .3, tip: "По три броска. Чья сақа в сумме ускачет дальше" },
  ]);
  const ring8 = (n, r, a0 = 0) => Array.from({ length: n }, (_, i) => [fix(r * cos(a0 + i * TAU / n)), fix(r * sin(a0 + i * TAU / n))]);
  put("tqos", "qos", { wide: 24, step: 8, sharp: .3, limit: 3600, line: 84 }, [
    { name: "Верёвка метёт", ring8: ring8(7, 18).concat([[0, 0]]), need: 8, throws: 4, tip: "Летят две сақа, а между ними верёвка. Тапните, и она стянется вместе со всем, что поймала" },
    { name: "Столбы", ring8: ring8(8, 20, .4), poles9: [[-9, 6], [9, 6]], need: 7, throws: 5, tip: "Верёвка наматывается на столб, и сақа летят вокруг него" },
    { name: "Тяжёлый хан", ring8: [[0, -4, 1]].concat(ring8(6, 21, .5)), need: 7, throws: 5, tip: "Хан тяжёлый, одной сақа его не сдвинуть. Зацепите его верёвкой" },
    { name: "Қос батыр", foe: "Қос батыр", duel: 6, sd: 2.6, tries: 3, br: 2.6, ring8: Array.from({ length: 11 }, (_, i) => [(i - 5) * 5.5, 0]), poles9: [[0, 40]], tip: "До шести. Перед рядом стоит столб, и он мешает обоим" },
  ]);
  const row9 = (l, x0, x1, n) => Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * i / Math.max(1, n - 1), l]);
  put("tqudyq", "qudyq", { wide: 0, step: 4, sharp: .2, free: 1, limit: 4800 }, [
    { name: "Одна верёвка", hang: [0, 6], ropes9: [[0, -44, 50]], ledges: [[-18, 18, 54]], on: row9(0, -14, 14, 5), need: 4, throws: 5, tip: "Потяните, чтобы раскачать сақа, и проведите пальцем поперёк верёвки. Асыки должны упасть в воду" },
    { name: "Две верёвки", hang: [0, -4], ropes9: [[-18, -44, 45], [18, -44, 45]], ledges: [[-20, -3, 40], [3, 20, 58]], on: row9(0, -17, -6, 2).concat(row9(1, 6, 17, 2), []), need: 4, throws: 6, tip: "Режьте верёвки по очереди. Оставшаяся закинет сақа в сторону" },
    { name: "Ветер из глубины", hang: [0, 0], gale: 26, ropes9: [[-22, -44, 50], [0, -44, 45], [22, -44, 50]], ledges: [[-22, -9, 34], [9, 22, 34], [-9, 9, 62]], on: row9(0, -19, -12, 2).concat(row9(1, 12, 19, 2), [[-6, 2], [0, 2, 1], [6, 2]]), need: 6, throws: 7, tip: "Верёвок три, а снизу тянет ветер. Золотой асык стоит двух" },
    { name: "Жалмауыз", foe: "Жалмауыз", duel: 5, sd: 4, tries: 3, hang: [0, -2], ropes9: [[-16, -44, 46], [16, -44, 46]], ledges: [[-22, -9, 36], [9, 22, 36], [-12, 12, 62]], on: row9(0, -19, -12, 2).concat(row9(1, 12, 19, 2), [[-9, 2], [-3, 2], [3, 2, 1], [9, 2]]), tip: "До пяти. Жалмауыз кемпір режет верёвки чем попало" },
  ]);
/*levels end*/
  if (typeof module !== "undefined") require("./play7.js");
})(typeof module !== "undefined" ? module.exports : globalThis);
