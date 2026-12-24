/* Асық ату, «Аркады»: three quick games for two on one field with a log fence round it. Only rules here, painting and fingers are in arc.js.
   Көкпар and Қамал are also played over the network: the server repeats every throw, so, as in engine.js, only exact arithmetic is used.
   Player 0 stands at the bottom, player 1 at the top. Bones knock against each other exactly as in the main game (Table.hit) */
(function (root) {
  "use strict";
  const { Table, LOBE, ARM, gauss, sin, cos, len } = typeof module !== "undefined" ? require("./engine.js").Asyk : root.Asyk, HX = 33, HY = 56, DT = 1 / 240;
  const bone = (x, y, o) => Object.assign({ x, y, a: 1.57, vx: 0, vy: 0, w: 0, m: 1, k: 1, c: 0, s: ARM, mu: 95, e: 1, r: 1 }, o);
  class World {
    constructor() { this.S = { e: .52 }; this.B = []; this.bricks = []; this.pits = []; this.events = []; }
    copy() { const w = new World(); w.B = this.B.map(b => Object.assign({}, b)); w.bricks = this.bricks.slice(); w.pits = this.pits; return w; }
    hit(p, q, r) { Table.prototype.hit.call(this, p, q, r); }
    step(dt) {
      const B = this.B;
      for (const b of B) {
        if (b.sunk || b.gone || b.z > 0) continue; const v = len(b.vx, b.vy);
        if (v || b.w) { const d = b.mu * dt, f = v > d ? 1 - d / v : 0; b.vx *= f; b.vy *= f; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; const q = (6 + Math.abs(b.w) * 1.2) * dt; b.w = Math.abs(b.w) > q ? b.w - Math.sign(b.w) * q : 0; if (!f) b.w *= .9; }
        b.c = cos(b.a) * ARM * b.k; b.s = sin(b.a) * ARM * b.k;
        for (const q of this.pits) if (len(b.x - q[0], b.y - q[1]) < q[2] && v < 130) { b.sunk = true; b.pit = q; b.vx = b.vy = b.w = 0; this.events.push({ t: "pit", b, x: q[0], y: q[1] }); break; }
      }
      for (let i = 0; i < B.length; i++) {
        const p = B[i]; if (p.sunk || p.gone || p.z > 0) continue; const m = LOBE * p.k + 1;
        if (Math.abs(p.x) > HX - 9 * p.k || Math.abs(p.y) > HY - 9 * p.k) for (let k = -1; k < 2; k += 2) {      // the fence: a round stone behind the nearest point of it
          const x = p.x + p.c * k, y = p.y + p.s * k; if (Math.abs(x) > HX - m) this.hit(p, null, { x: Math.sign(x) * (HX + 3), y, r: 3, e: .8 }); if (Math.abs(y) > HY - m) this.hit(p, null, { x, y: Math.sign(y) * (HY + 3), r: 3, e: .8 });
        }
        for (const r of this.bricks) if (!p.saka || p.who !== r.who) Table.prototype.smash.call(this, p, r);
        for (let j = i + 1; j < B.length; j++) {
          const q = B[j]; if (q.sunk || q.gone || q.z > 0) continue; const R = (ARM + LOBE) * (p.k + q.k) + .5, dx = p.x - q.x, dy = p.y - q.y; if (dx * dx + dy * dy > R * R) continue;
          p.touched = q.touched = false; const vp = p.vx * p.vx + p.vy * p.vy, vq = q.vx * q.vx + q.vy * q.vy; this.hit(p, q, null); if (!q.touched) continue;
          if (p.saka && !q.saka) q.by = p.who; else if (q.saka && !p.saka) p.by = q.who; else if (!p.saka && !q.saka) { if (vp > vq) q.by = p.by; else p.by = q.by; }
        }
      }
    }
    moving() { return this.B.some(b => !b.sunk && !b.gone && (b.vx || b.vy || Math.abs(b.w) > .5)); }
    run(t = 6) { for (let i = 0; i < t / DT * .6 && this.moving(); i++) this.step(1 / 144); this.events.length = 0; return this; }
  }
  const lay = (ang, p) => { let q = ang - (p ? Math.PI : 0); q -= Math.round(q / 6.283185) * 6.283185; return q * .6 + .5; };      // how the сақа lies when it leaves the hand, the same for both
  const fwd = p => p ? 1 : -1;                          // which way a player looks: up the screen is less

  const OVER = { 0: "win", 1: "lose", 2: "draw", null: null }, over = t => t === "win" ? 0 : t === "lose" ? 1 : t === "draw" ? 2 : null;      // as the main game says it: from the side of player 0
  const LONG = 2400, still = B => { for (const b of B) b.vx = b.vy = b.w = 0; }, pose = B => { for (const b of B) { b.c = cos(b.a) * ARM * b.k; b.s = sin(b.a) * ARM * b.k; } };      // a throw is over after ten seconds at the latest

  /* Көкпар: three asyks each push the серке into the cauldron on the other side. A turn is one flick of one of one's own asyks. Two goals win */
  const KICK = 4;                                    // and the серке lies a little on that side
  const CAP = .5;                                    // the first flick after a goal goes at half strength, or whoever begins would win twice as often
  class Kokpar {
    constructor(first) { this.n = 0; this.W = new World(); this.W.pits = [[0, -HY + 13, 7.6], [0, HY - 13, 7.6]]; this.score = [0, 0]; this.need = 2; this.turn = first || 0; this.calm = 0; this.count = 0; this.over = null; this.set(); }
    set() { const B = []; for (const p of [0, 1]) for (const [x, y] of [[-17, 20], [0, 27], [17, 20]]) B.push(bone(x, -y * fwd(p), { who: p, k: 1.18, m: 2.1, mu: 88, hx: x, hy: -y * fwd(p) })); this.goat = bone(0, -KICK * fwd(this.turn), { a: 0, k: 1.5, m: 2.1, mu: 58, goat: 1 }); B.push(this.goat); this.W.B = B; this.W.step(DT); }
    get cap() { return this.calm ? 1 : CAP; }
    mine(p) { return this.W.B.filter(b => b.who === p && !b.sunk); }
    shoot(b, ang, pow) { pow = Math.min(pow, this.cap); const v = 40 + 175 * pow; b.vx = sin(ang) * v; b.vy = -cos(ang) * v; b.w = 6; this.calm++; this.count++; this.n = 0; }
    tick() { if (!this.W.moving() || ++this.n > LONG) return false; this.W.step(DT); return true; }
    /* the throw is over: who scored, whose turn it is */
    settle() {
      const o = { goal: -1, back: [], mid: false }; if (this.goat.sunk) { o.goal = this.goat.pit[1] < 0 ? 0 : 1; this.score[o.goal]++; this.calm = 0; if (this.score[o.goal] >= this.need) { this.over = o.goal; return o; } this.turn = 1 - o.goal; this.set(); still(this.W.B); return o; }
      for (const b of this.W.B) if (b.sunk) { b.sunk = false; b.pit = null; b.sink = 0; o.back.push(b); b.x = b.hx; b.y = b.hy; let n = 0; while (this.W.B.some(q => q !== b && !q.sunk && len(q.x - b.x, q.y - b.y) < 15) && n++ < 12) b.x = ((b.x + HX + 5) % (2 * HX - 16)) - HX + 8; }
      const g = this.goat; if (this.calm >= 10) { this.calm = 0; o.mid = true; g.x = g.y = g.a = 0; for (const b of this.W.B) if (b !== g && len(b.x, b.y) < 18) { b.x = b.hx; b.y = b.hy; } } this.turn = 1 - this.turn; this.W.step(DT); still(this.W.B); if (this.count >= 80) { const [x, y] = this.score; this.over = x === y ? 2 : x > y ? 0 : 1; } return o;
    }
    /* over the network: how everything lies between two throws, and one whole throw at once */
    dump() { return { turn: this.turn, score: this.score.slice(), calm: this.calm, count: this.count, over: OVER[this.over], B: this.W.B.map(b => [b.x, b.y, b.a]) }; }
    load(d) { this.set(); this.turn = d.turn; this.score = d.score.slice(); this.calm = d.calm; this.count = d.count; this.over = over(d.over); this.W.B.forEach((b, i) => { [b.x, b.y, b.a] = d.B[i]; }); still(this.W.B); return this; }
    play(q) { this.shoot(this.W.B[this.turn * 3 + q.b], q.ang, q.pow); while (this.tick()); this.W.events.length = 0; return this.settle(); }
    value(p, b, ang, pow) {
      const W = this.W.copy(), i = this.W.B.indexOf(b), v = 40 + 175 * pow, q = W.B[i], g = W.B[W.B.length - 1]; q.vx = sin(ang) * v; q.vy = -cos(ang) * v; q.w = 6; W.run(4); const T = W.pits[p], U = W.pits[1 - p];
      if (g.sunk) return g.pit === T ? 1000 : -1000; const a = len(g.x - T[0], g.y - T[1]), c = len(g.x - U[0], g.y - U[1]); return c * .7 - a - (q.sunk ? 14 : 0) - (Math.abs(g.x) > HX - 11 ? 8 : 0) - (c < 26 ? 18 : 0);
    }
    /* one idea of the opponent; the game asks for a few of them in every frame */
    idea(rnd) { const p = this.turn, L = this.mine(p), b = L[Math.floor(rnd() * L.length)], g = this.goat, T = this.W.pits[p], d = len(T[0] - g.x, T[1] - g.y) || 1, aim = rnd() < .65 ? [g.x - (T[0] - g.x) / d * 7 + (rnd() - .5) * 9, g.y - (T[1] - g.y) / d * 5 + (rnd() - .5) * 7] : [g.x + (rnd() - .5) * 22, g.y + (rnd() - .5) * 16], ang = Math.atan2(aim[0] - b.x, b.y - aim[1]), pow = Math.min(this.cap, .3 + rnd() * .7); return { b, ang, pow, v: this.value(p, b, ang, pow) }; }
  }

  /* Қамал: each has a khan with four guards behind a wall of clay. By turns a сақа is thrown at the other's fort. A guard is one point, the khan two; all six points win, the second player has the last word */
  const YARD = 16, FY = 37;
  class Qamal {
    constructor(first) { this.W = new World(); this.score = [0, 0]; this.need = 6; this.turn = this.first = first || 0; this.count = 0; this.over = null; this.saka = null; this.n = 0; const B = [], K = [];
      for (const p of [0, 1]) { const y = -FY * fwd(p); B.push(bone(0, y, { who: p, khan: 1, k: 1.12, m: 1.5 })); for (const [a, b] of [[-9.5, -4], [9.5, -4], [-6.5, 8.5], [6.5, 8.5]]) B.push(bone(a, y - b * fwd(p), { who: p })); for (let i = 0; i < 5; i++) { const t = (i - 2) * .40; K.push({ id: p * 5 + i, who: p, x: sin(t) * 20.6, y: y + cos(t) * 20.6 * fwd(p), r: 3.5, e: .2 }); } }
      this.W.B = B; this.W.bricks = K; B.forEach((b, i) => { b.id = i; b.hx = b.x; b.hy = b.y; b.ha = b.a; }); pose(B); }
    lineY(p) { return -7.5 * fwd(p); }
    shoot(x, ang, pow) { const p = this.turn, v = 45 + 160 * pow; this.saka = bone(x, this.lineY(p), { saka: true, who: p, m: 2.3, k: 1.2, mu: 80, a: lay(ang, p), vx: sin(ang) * v, vy: -cos(ang) * v, w: 9 }); this.W.B.push(this.saka); this.count++; this.n = 0; }
    tick() {
      if (!this.W.moving() || ++this.n > LONG) return false; this.W.step(DT); for (const b of this.W.B) if (!b.saka && !b.gone && len(b.x, b.y - -FY * fwd(b.who)) > YARD + 2.5) { b.gone = true; const n = b.khan ? 2 : 1; this.score[1 - b.who] += n; this.W.events.push({ t: "out", b, n }); } return true;
    }
    settle() {
      const got = this.W.B.filter(b => b.gone); this.W.B = this.W.B.filter(b => !b.gone && !b.saka); this.saka = null; for (const b of this.W.B) { b.x = b.hx; b.y = b.hy; b.a = b.ha; b.vx = b.vy = b.w = 0; } pose(this.W.B); this.turn = 1 - this.turn;
      if (this.turn === this.first) { const [a, b] = this.score; if (a >= 6 || b >= 6 || this.count >= 40) this.over = a === b ? 2 : a > b ? 0 : 1; } return { got };
    }
    dump() { return { turn: this.turn, score: this.score.slice(), first: this.first, count: this.count, over: OVER[this.over], alive: this.W.B.map(b => b.id), bricks: this.W.bricks.map(b => b.id) }; }
    load(d) { this.turn = d.turn; this.score = d.score.slice(); this.first = d.first; this.count = d.count; this.over = over(d.over); this.saka = null; this.W.B = this.W.B.filter(b => d.alive.includes(b.id)); this.W.bricks = this.W.bricks.filter(b => d.bricks.includes(b.id)); return this; }
    play(q) { this.shoot(q.x, q.ang, q.pow); while (this.tick()); this.W.events.length = 0; return this.settle(); }
    idea(rnd) {
      const p = this.turn, F = this.W.B.filter(b => b.who !== p && !b.saka), b = F[Math.floor(rnd() * F.length)] || { x: 0, y: FY * fwd(p) }, x = (Math.floor(rnd() * 7) - 3) * 7, ang = Math.atan2(b.x + (rnd() - .5) * 7 - x, this.lineY(p) - b.y), pow = .5 + rnd() * .5;
      const G = Object.assign(Object.create(Qamal.prototype), this, { W: this.W.copy(), score: this.score.slice() }), k = this.score[p], own = this.score[1 - p], br = this.W.bricks.length; G.shoot(x, ang, pow); for (let i = 0; i < 700 && G.W.moving(); i++) { G.W.step(1 / 144); for (const q of G.W.B) if (!q.saka && !q.gone && len(q.x, q.y + FY * fwd(q.who)) > YARD + 2.5) { q.gone = true; G.score[1 - q.who] += q.khan ? 2 : 1; } }
      return { x, ang, pow, v: (G.score[p] - k) * 10 - (G.score[1 - p] - own) * 12 + (br - G.W.bricks.length) * 1.5 + rnd() };
    }
  }

  /* Екі жақ: one circle, both throw at the same time from two sides, sixty seconds. Whoever's knock sends an asyk out gets it, the golden one gives three */
  const RING = 23;
  class Eki {
    constructor() { this.W = new World(); this.score = [0, 0]; this.left = 60; this.t = 0; this.over = null; this.hand = [null, null]; this.wait = [0, 0]; this.sky = []; const H = [[0, 0]]; for (let i = 0; i < 8; i++) H.push([sin(i * .785 + .39) * 14, cos(i * .785 + .39) * 14]); this.homes = H;
      this.W.B = H.map((h, i) => bone(h[0], h[1], i ? { home: i, a: i * 2.4 % 3.1 } : { home: 0, khan: 1, k: 1.12, m: 1.5 })); this.W.step(DT); }
    copy() { const g = Object.assign(Object.create(Eki.prototype), this), m = new Map(); g.W = new World(); g.W.B = this.W.B.map(b => { const c = Object.assign({}, b); m.set(b, c); return c; }); g.score = this.score.slice(); g.wait = this.wait.slice(); g.hand = this.hand.map(b => b && (m.get(b) || Object.assign({}, b))); g.sky = this.sky.map(q => q.slice()); return g; }
    lineY(p) { return -46 * fwd(p); }
    ready(p) { return !this.over && this.over !== 0 && !this.hand[p] && this.wait[p] <= 0; }
    shoot(p, x, ang, pow) { if (!this.ready(p)) return false; const v = 45 + 165 * pow, b = bone(x, this.lineY(p), { saka: true, who: p, m: 2.1, k: 1.2, mu: 84, a: lay(ang, p), vx: sin(ang) * v, vy: -cos(ang) * v, w: 9, born: this.t }); this.hand[p] = b; this.W.B.push(b); return true; }
    tick() {
      if (this.over !== null) return false; const W = this.W; this.t += DT; this.left -= DT; W.step(DT); for (const p of [0, 1]) { if (this.wait[p] > 0) this.wait[p] -= DT; const b = this.hand[p]; if (b && (!b.vx && !b.vy || this.t - b.born > 2.6)) { b.gone = true; this.hand[p] = null; this.wait[p] = .35; W.events.push({ t: "lift", b }); } }
      for (const b of W.B) if (!b.saka && !b.gone && len(b.x, b.y) > RING + 2.5) { b.gone = true; const w = b.by == null ? -1 : b.by, n = b.khan ? 3 : 1; if (w >= 0) this.score[w] += n; W.events.push({ t: "out", b, n, w }); this.sky.push([b.home, this.t + (b.khan ? 7 : 3.2)]); }
      if (W.B.some(b => b.gone)) W.B = W.B.filter(b => !b.gone);
      for (const q of this.sky) if (this.t > q[1]) { const h = this.homes[q[0]]; if (W.B.some(b => len(b.x - h[0], b.y - h[1]) < 12)) { q[1] = this.t + .4; continue; } q[1] = Infinity; const b = bone(h[0], h[1], q[0] ? { home: q[0], z: 26 } : { home: 0, khan: 1, k: 1.12, m: 1.5, z: 26 }); W.B.push(b); }
      this.sky = this.sky.filter(q => q[1] < Infinity); for (const b of W.B) if (b.z > 0) { b.z -= 80 * DT; if (b.z <= 0) { b.z = 0; W.events.push({ t: "drop", b }); } }
      if (this.left <= 0) { this.left = 0; const [a, b] = this.score; this.over = a === b ? 2 : a > b ? 0 : 1; } return true;
    }
    idea(p, rnd) { const L = this.W.B.filter(b => !b.saka && !(b.z > 0)); if (!L.length) return null; const edge = L.slice().sort((a, b) => len(b.x, b.y) - (a.khan ? -6 : 0) - len(a.x, a.y) + (b.khan ? 6 : 0)), b = rnd() < .5 ? edge[Math.floor(rnd() * Math.min(3, edge.length))] : L[Math.floor(rnd() * L.length)], x = Math.max(-22, Math.min(22, b.x * .5 + (rnd() - .5) * 20)); return { x, ang: Math.atan2(b.x - x, this.lineY(p) - b.y), pow: .55 + rnd() * .4 }; }
  }
  /* Екі жақ over the network. Nobody waits for anybody: each phone plays the same game from the list of throws, and a throw is a moment, a place and a pull.
     A throw of the friend comes a little late; then the game goes back to that moment and quickly plays again, so both phones and the server always end up with the same */
  const TICKS = 14400, STEP = 24;
  class Duet {
    constructor() { this.G = new Eki(); this.n = 0; this.log = []; this.snaps = []; }
    add(q) { if (this.log.some(z => z.w === q.w && z.n === q.n)) return false; this.log.push(q); this.log.sort((a, b) => a.n - b.n || a.w - b.w); this.back(q.n); return true; }
    drop(q) { this.log = this.log.filter(z => z !== q); this.back(q.n); }
    back(n) { if (n >= this.n) return; const S = this.snaps; while (S.length && S[S.length - 1].n > n) S.pop(); const s = S.pop(); this.G = s ? s.G : new Eki(); this.n = s ? s.n : 0; }
    to(n, see) {
      let i = this.log.findIndex(q => q.n >= this.n); if (i < 0) i = this.log.length;
      while (this.n < n && this.G.over === null) { if (see && this.n % STEP === 0) { this.snaps.push({ n: this.n, G: this.G.copy() }); if (this.snaps.length > 90) this.snaps.shift(); } for (; i < this.log.length && this.log[i].n === this.n; i++) { const q = this.log[i]; this.G.shoot(q.w, q.x, q.ang, q.pow); } this.G.tick(); this.n++; const E = this.G.W.events; if (E.length) { if (see) see(E, this.n); E.length = 0; } }
      return this;
    }
  }
  const sum = shots => { const d = new Duet(); d.log = shots.slice().sort((a, b) => a.n - b.n || a.w - b.w); d.to(TICKS + 9); return { score: d.G.score, over: OVER[d.G.over] }; };
  const NET = { kokpar: Kokpar, qamal: Qamal }, NETS = ["kokpar", "qamal", "eki"], num = (v, a, b) => typeof v === "number" && isFinite(v) && v >= a && v <= b;
  const match = (kind, first) => Object.prototype.hasOwnProperty.call(NET, kind) ? new NET[kind](first) : null;
  /* a throw that came over the network: only what the hand can do */
  const good = (kind, q) => kind === "eki" ? q && num(q.ang, -10, 10) && num(q.pow, .02, 1) && num(q.x, -24, 24) && Number.isInteger(q.n) && q.n >= 0 && q.n < TICKS ? { n: q.n, x: q.x, ang: q.ang, pow: q.pow } : null : q && num(q.ang, -10, 10) && num(q.pow, .02, 1) && (kind === "kokpar" ? [0, 1, 2].includes(q.b) : num(q.x, -24, 24)) ? kind === "kokpar" ? { b: q.b, ang: q.ang, pow: q.pow } : { x: q.x, ang: q.ang, pow: q.pow } : null;
  root.Arcade = { match, good, NETS, Duet, sum, TICKS, World, Kokpar, Qamal, Eki, HX, HY, FY, YARD, RING, fwd, gauss, DT };
})(typeof module !== "undefined" ? module.exports : globalThis);
