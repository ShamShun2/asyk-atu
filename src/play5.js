/* Асық ату: five games of the land of games for two people, each with a phone of his own. The bodies, the ice and the cloth are the same as on the levels (play.js to play4.js),
   here are the rules between two people. L.face: a throw is told from the side of the one who throws, so x, the angle and the whole field are the same for both of them;
   L.net: nobody has an edge from throwing first (measured by tools/duo-sim.js) */
(function (root) {
  "use strict";
  const A = typeof module !== "undefined" ? require("./engine.js").Asyk : root.Asyk, { GAMES, LEVELS, Field, Match } = A, { len, sin, cos } = A, { PI, fix, clamp, aimAt, pickX } = A.toy, G = A.games;
  const turned = T => !!T.L.face && T.who === 1, win = w => w ? "lose" : "win", ahead = (a, b) => a === b ? null : a > b ? "win" : "lose";
  /* the other side of the field: everything goes round by half a turn */
  const go0 = Field.prototype.launch; Field.prototype.launch = function (x, near, ang, pow, cur, lob, draw) { if (!turned(this)) return go0.call(this, x, near, ang, pow, cur, lob, draw); const G1 = this.G, way = Object.create(G1); way.launch = (T, s, a, p, c) => { G1.launch(T, s, a + PI, p, c); s.a += PI; }; this.G = way; try { go0.call(this, x, near, ang, pow, cur, lob, draw); } finally { this.G = G1; } };
  const back1 = a => { a -= PI; return a < -PI ? a + 2 * PI : a; };
  /* rules of its own for a live game; without L.net everything stays as it was on the levels */
  const own = (name, o) => { const g = GAMES[name]; for (const k in o) { const was = g[k]; if (!was) { g[k] = o[k]; continue; } g[k] = function (...a) { const T = a[0] && a[0].T && a[0].score ? a[1] : a[0]; return (T.L.net ? o[k] : was).apply(this, a); }; g[k].was = was; } };

  /* ---------- Аэрохоккей: up to three goals, and the second one always answers ---------- */
  const AIR = G.AIR9, MIDY = (AIR.y0 + AIR.y1) / 2, puck = (w, d = 11) => ({ id: 0, x: 0, y: MIDY + (w ? d : -d), vx: 0, vy: 0, q: AIR.puck, m: 1, e: 1 });
  const goalies = () => [[0, AIR.y1 - 9], [0, AIR.y0 + 9]];      // at the start and after a goal both stand before their own gates
  own("hok", {
    setup(T, L) { T.g = { k: goalies() }; T.b = [puck(L.first || 0)]; },
    from: (T, x) => T.who ? [-x, 2 * MIDY - 84, .86] : [x, 84, .86],
    launch(T, s, ang, pow) { const v = this.speed(T, pow); s.vx = sin(ang) * v; s.vy = -cos(ang) * v; s.q = AIR.bat; s.m = 1.5; s.k = .86; s.w = 3; T.g.k[T.who] = null; },
    finish(M, T, s) {
      const L = M.L, w = M.turn, b = T.b[0], r = { n: 0, goal: s.goal || 0, touch: s.goal || T.met ? 1 : 0 }, pair = M.count % 2 === 1; T.g.k[w] = [fix(s.x), fix(s.y)];
      if (s.goal) { const u = s.goal === 1 ? 0 : 1; M.score[u]++; r.own = u !== w ? 1 : 0; r.n = r.own ? 0 : 1; T.b = [puck(1 - w)]; T.g.k = goalies(); }
      const [x, y] = M.score, top = Math.max(x, y); if (top >= L.duel && x !== y && (pair || Math.abs(x - y) > 1)) M.over = ahead(x, y); else if (M.count >= 39) M.over = ahead(x, y) || "draw"; else { M.turn = 1 - w; if (top >= L.duel && !pair) r.reply = 1; } return r;
    },
    idea(T, rnd) { const b = T.b[0], w = T.who, x = pickX(T, rnd), [x0, y0] = this.from(T, x), gy = w ? AIR.y1 : AIR.y0; let gx = (rnd() - .5) * 1.4 * this.gate(T); if (rnd() < .5) gx = (rnd() < .5 ? 2 : -2) * (AIR.x - AIR.puck) - gx; const d = len(gx - b.x, gy - b.y), R = AIR.puck + AIR.bat, hx = b.x - (gx - b.x) / d * R, hy = b.y - (gy - b.y) / d * R, a = aimAt(x0, y0, hx, hy); return { x, ang: clamp(w ? back1(a) : a, -1.2, 1.2), pow: .35 + rnd() * .65, cur: 0 }; },
  });

  /* ---------- Бильярд: four of one's own, then the black one ---------- */
  own("bil", { finish(M, T, s) { const first = !M.count, w = M.turn, r = GAMES.bil.finish.was.call(this, M, T, s); if (first && M.L.calm && !M.over && r.bonus) { M.turn = 1 - w; r.bonus = false; } if (!M.over && M.count >= 69) M.over = ahead(M.score[0], M.score[1]) || "draw"; return r; } });

  /* ---------- Щелчки шашками ---------- */
  own("flick", {
    launch(T, s, ang, pow) { GAMES.flick.launch.was.call(this, T, s, ang, T.sn ? pow : Math.min(pow, T.L.soft || 1)); },
    finish(M, T, s) {
      const L = M.L, w = M.turn, first = !M.count, r = GAMES.flick.finish.was.call(this, M, T, s); if (r.bonus && (L.one || first && L.calm)) { M.turn = 1 - w; r.bonus = false; }
      if (!M.over && M.count >= 69) M.over = ahead(this.mine(T, 0).length, this.mine(T, 1).length) || "draw"; return r;
    },
    idea(T, rnd) { const a = GAMES.flick.idea.was.call(this, T, rnd); if (T.who) a.ang = back1(a.ang); return a; },
  });

  /* ---------- Кёрлинг: two ends, each of the two has the last stone once. An equal score is settled by the stone that lay nearest to the middle ---------- */
  const near1 = (b, w) => b.reduce((d, q) => q.own === w && !q.off ? Math.min(d, len(q.x - G.HOUSE[0], q.y - G.HOUSE[1])) : d, 99);
  own("kerl", {
    setup(T, L) { T.g = { left: [L.stones, L.stones], end: 0, sum: [0, 0], best: [99, 99], first: L.first || 0 }; T.b = []; },
    finish(M, T, s) {
      const L = M.L, g = T.g, w = M.turn, r = { n: 0 }; if (s.y > G.HOG && !s.off) { s.off = 1; r.hog = 1; } const was = M.score[w]; if (s.off) r.lost = 1; T.b = T.b.filter(b => !b.off); if (!s.off) T.b.push({ id: 20 + M.shots, own: w, x: s.x, y: s.y, q: 4.5, m: 1, vx: 0, vy: 0, a: fix(s.a) }); g.left[w]--;
      const c = this.count(T.b); M.score = [0, 1].map(o => g.sum[o] + (c.who === o ? c.n : 0)); r.n = Math.max(0, M.score[w] - was); M.turn = 1 - w; if (g.left[0] || g.left[1]) return r;
      g.sum = M.score.slice(); g.best = [0, 1].map(o => fix(Math.min(g.best[o], near1(T.b, o)))); r.endof = [c.who, c.who < 0 ? 0 : c.n]; g.end++; if (g.end < L.ends) { r.was = T.b; T.b = []; g.left = [L.stones, L.stones]; M.turn = g.end & 1 ? 1 - g.first : g.first; r.nextend = g.end + 1; return r; }
      M.over = ahead(...g.sum) || ahead(g.best[1], g.best[0]) || "draw"; if (g.sum[0] === g.sum[1]) r.near = 1; return r;
    },
    /* the last stones of an end are worth what the end gives, the others are worth a good place */
    value(t, T) { return GAMES.kerl.value.was.call(this, t, T); },
  });

  /* ---------- Арқан тартыс: both pull, then the knot is looked at. A stone met right in the middle holds better by one ---------- */
  own("arqan", {
    from: T => T.who ? [0, G.ROPE.mid - G.ROPE.gap, .92] : [0, G.ROPE.mid + G.ROPE.gap, .92],
    finish(M, T, s) {
      const L = M.L, g = T.g, w = M.turn, bad = this.wrong(w, s), h = bad ? { n: 0, b: null } : this.hold(T, s, w), r = { n: h.n, hold: h.b ? h.b.kind : 0, back: bad ? 1 : 0 }, pair = M.count % 2 === 1; if (h.b) { h.b.used = 1; r.mid = this.hit(L, len(s.x - h.b.x, s.y - h.b.y)); r.n += r.mid; }
      g.k += w ? -r.n : r.n; M.turn = 1 - w; if (T.b.every(b => b.own !== w || b.used)) { for (const b of T.b) if (b.own === w) b.used = 0; r.fresh = 1; }
      if (pair) { if (g.k >= L.need) M.over = "win"; else if (g.k <= -L.need) M.over = "lose"; else if (M.count >= L.most - 1) { M.over = ahead(g.k, 0); if (!M.over && M.count >= L.most + 11) M.over = "draw"; } } else if (Math.abs(g.k) >= L.need) r.reply = 1; M.score = [Math.max(0, g.k), Math.max(0, -g.k)]; return r;
    },
    hit: (L, d) => d < L.mark[1] ? 2 : d < L.mark[0] ? 1 : 0,
    value(t, T) { const s = t.saka, w = T.who; if (this.wrong(w, s)) return -3; const h = this.hold(T, s, w); return h.n + (h.b ? this.hit(T.L, len(s.x - h.b.x, s.y - h.b.y)) + .3 : 0); },
    idea(T, rnd) { const a = GAMES.arqan.idea.was.call(this, T, rnd); if (T.who) a.ang = back1(a.ang); return a; },
  });

  /* ---------- the games as they are played by two ---------- */
  const base = g => { const L = Object.assign({}, LEVELS.find(L => L.game === g && L.duel)); for (const k of ["foe", "sd", "tries", "lead", "first"]) delete L[k]; return L; };
  A.DUO = {
    hok: Object.assign(base("hok"), { name: "Аэрохоккей", net: 1, face: 1, duel: 3, tip: "Где сақа остановится, там она и вратарь. До трёх голов, у второго есть ответный бросок" }),
    bil: Object.assign(base("bil"), { name: "Бильярд", net: 1, tip: "Ваши красные. Забили свой, бейте ещё. Кто забил все свои, забивает чёрный" }),
    flick: Object.assign(base("flick"), { name: "Щелчки шашками", net: 1, face: 1, soft: .47, tip: "Выбейте чужие шашки с доски. Выбили и своя осталась, щёлкайте ещё" }),
    kerl: Object.assign(base("kerl"), { name: "Кёрлинг", net: 1, stones: 4, ends: 2, tip: "Два захода по четыре камня. Очки берёт тот, чей камень ближе к центру" }),
    arqan: Object.assign(base("arqan"), { name: "Арқан тартыс", net: 1, face: 1, need: 4, mark: [2.2, .9], most: 18, tip: "Каждый тянет узел к себе. В самую середину опоры, и рывок сильнее на один" }),
  };
  A.duo = (k, first) => Object.prototype.hasOwnProperty.call(A.DUO, k) ? new Match(Object.assign({}, A.DUO[k], { first: first ? 1 : 0 })) : null;
  if (typeof module !== "undefined") require("./play6.js");
})(typeof module !== "undefined" ? module.exports : globalThis);
