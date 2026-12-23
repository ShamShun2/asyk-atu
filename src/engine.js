/* Асық ату: rules, physics, levels and the opponent. No drawing here, so it also runs in node for tests.
   Units: the circle's centre is (0,0), y grows toward the player, an asyk is about 11 units long. */
(function (root) {
  "use strict";
  const LOBE = 3.7, ARM = 3.1;                       // a bone is two round lobes on a common axis
  const SURF = {
    felt:   { mu: 95,  sakaMu: 80,  e: .52 },
    steppe: { mu: 115, sakaMu: 92,  e: .50 },
    ice:    { mu: 62,  sakaMu: 48,  e: .56 },
    jailau: { mu: 104, sakaMu: 86,  e: .50 },
    sand:   { mu: 122, sakaMu: 98,  e: .47 },
    night:  { mu: 98,  sakaMu: 82,  e: .52 },
  };
  const VMAX = 205, WIND = 11;

  /* Two phones and the server must get the very same throw from the same numbers. Browsers differ in the last digit of
     Math.sin and Math.hypot, and knocks blow that up, so the rules use only + - * / and sqrt, which are exact everywhere. */
  const PI = 3.141592653589793, PI2 = 6.283185307179586;
  function sin(a) {
    a -= Math.floor(a / PI2 + .5) * PI2; if (a > PI / 2) a = PI - a; else if (a < -PI / 2) a = -PI - a; const q = a * a;
    return a * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110 * (1 - q / 156 * (1 - q / 210)))))));
  }
  const cos = a => sin(a + PI / 2), len = (x, y) => Math.sqrt(x * x + y * y), fix = (v, k) => Math.round(v * k) / k;
  const LIMIT = 2160;                                // a throw is over after nine seconds at the latest

  const row = (n, dx, y = 0) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * dx, y]);
  const ring = (n, r, a0 = 0) => Array.from({ length: n }, (_, i) => [cos(a0 + i / n * 2 * PI) * r, sin(a0 + i / n * 2 * PI) * r]);

  const LEVELS = [
    { name: "Первый бросок", place: "felt", R: 28, line: 62, need: 2, throws: 5, set: [[-13, 10], [0, 6], [13, 10]],
      tip: "Выбейте 2 асыка за круг" },
    { name: "Линия", place: "felt", R: 32, line: 70, need: 4, throws: 5, set: row(5, 11.5),
      tip: "Так асыки ставят на соревнованиях: в ряд по центру круга" },
    { name: "Клин", place: "felt", R: 32, line: 72, need: 5, throws: 5, set: [[0, 12], [-6.5, 2], [6.5, 2], [-13, -8], [0, -8], [13, -8]],
      tip: "Бейте в край, а не в середину: клин рассыпается" },
    { name: "Айдос", place: "felt", R: 34, line: 74, duel: 4, sd: 3.2, drag: 1.8, set: row(7, 8.6),
      tip: "Дуэль. Кто первым выбьет 4 асыка, тот победил" },

    { name: "Камень", place: "steppe", R: 32, line: 74, need: 3, throws: 5, set: [[-15, -2], [-7.5, -11], [0, -4], [7.5, -11], [15, -2]],
      rocks: [[0, 21, 6]], tip: "Камень не сдвинуть. Отойдите вбок стрелками" },
    { name: "Хан", place: "steppe", R: 34, line: 76, need: 3, khan: true, throws: 6,
      set: [[0, -4, 1], [-11, 6], [0, 11], [11, 6], [-13, -9], [13, -9]],
      tip: "Золотой асык, хан, тяжелее. Выбейте его и ещё двух" },
    { name: "Кольцо", place: "steppe", R: 34, line: 76, need: 6, throws: 6, set: ring(8, 20, PI / 8),
      tip: "Цельтесь так, чтобы один бросок задел двоих" },
    { name: "Айжан", place: "steppe", R: 36, line: 78, duel: 5, sd: 3.0, drag: 1.5, set: row(9, 7.6),
      tip: "Дуэль до 5 асыков. Айжан бросает точнее" },

    { name: "Гололёд", place: "ice", R: 34, line: 80, need: 8, throws: 4, set: [...ring(6, 15), [0, 0], [0, 25]],
      tip: "На льду всё скользит дальше. Хватит и слабого броска" },
    { name: "Ворота", place: "ice", R: 34, line: 82, need: 7, throws: 5, set: [[-17, -3], [-9, -10], [0, -4], [9, -10], [17, -3], [-6, 8], [6, 8]],
      rocks: [[-15, 24, 5.4], [15, 24, 5.4]], tip: "Проход есть в середине и по краям" },
    { name: "Хан и стража", place: "ice", R: 34, line: 82, need: 4, khan: true, throws: 6,
      set: [[0, -9, 1], [-10, -3], [10, -3], [-18, 6], [18, 6], [0, 5]], rocks: [[-13.5, 21, 5], [13.5, 21, 5]],
      tip: "Выбейте хана и ещё трёх" },
    { name: "Мерген-ата", place: "ice", R: 41, line: 87, duel: 8, sd: 2.3, m: 1.6, drag: 1.8, small: .68, set: row(15, 5.25),
      tip: "Полная партия: 15 асыков, побеждает тот, кто первым выбьет 8" },

    { name: "Склон", place: "jailau", R: 32, line: 72, need: 5, throws: 4, slope: 32, set: [[-14, 6], [-5, -4], [6, 4], [15, -5], [2, -14]],
      tip: "Поляна наклонена вправо: бросок уводит. Цельтесь левее" },
    { name: "Два хана", place: "jailau", R: 34, line: 76, need: 4, khan: true, throws: 6, set: [[-13, -5, 1], [13, -5, 1], [0, 3], [-7, 11], [7, 11], [0, -13]],
      tip: "Выбейте обоих ханов и ещё двух" },
    { name: "Тропа", place: "jailau", R: 34, line: 76, need: 3, throws: 6, slope: -22, set: [[-14, -9], [-5, -13], [5, -13], [14, -9], [-9, 1], [9, 1], [0, -3]],
      rocks: [[0, 21, 4.2]], tip: "Теперь уводит влево, а прямой путь закрыт камнем" },
    { name: "Ерлан", place: "jailau", R: 36, line: 78, duel: 5, sd: 2.7, drag: 1.5, slope: 22, set: row(9, 7.6),
      tip: "Дуэль до 5 асыков на склоне" },

    { name: "Пески", place: "sand", R: 32, line: 72, need: 4, throws: 6, set: [[-16, 0], [-8, -7], [0, 0], [8, -7], [16, 0], [0, 12]],
      tip: "В песке всё вязнет. Бросайте сильнее" },
    { name: "Перекати-поле", place: "sand", R: 32, line: 76, need: 4, throws: 6, set: [[-13, 0], [-5, -9], [5, -9], [13, 0], [0, 2]],
      movers: [{ y: 23, r: 6, amp: 27, w: 1.35 }], tip: "Дождитесь, пока перекати-поле откатится" },
    { name: "Караван", place: "sand", R: 34, line: 78, need: 3, khan: true, throws: 7, set: [[0, -18, 1], [-13, -8], [13, -8], [-15, 5], [15, 5], [0, 4]],
      movers: [{ y: 24, r: 5, amp: 29, w: 1.2 }, { y: 47, r: 5, amp: 27, w: -1.5, ph: 1.2 }], tip: "Два перекати-поля. Поймайте просвет и выбейте хана и ещё двух" },
    { name: "Дана", place: "sand", R: 36, line: 78, duel: 5, sd: 2.7, drag: 1.1, set: row(11, 6.3), small: .84,
      tip: "Дуэль до 5 асыков в глубоком песке" },

    { name: "У костра", place: "night", R: 34, line: 78, need: 7, throws: 6, set: [...ring(5, 11, -PI / 2), ...ring(4, 23, PI / 4)],
      tip: "Выбейте 7 асыков из 9" },
    { name: "Лужи", place: "night", R: 34, line: 80, need: 5, throws: 6, set: [[-15, -6], [-5, -11], [5, -11], [15, -6], [-9, 4], [9, 4], [0, -1]],
      pools: [[0, 48, 11], [-17, 24, 7]], tip: "Лужа тормозит бросок. Сдвиньтесь или бейте сильнее" },
    { name: "Крепость", place: "night", R: 36, line: 82, need: 4, khan: true, throws: 7, slope: 14, set: [[0, -17, 1], [-11, -9], [11, -9], [-17, 3], [17, 3], [-5, 1], [5, 1]],
      rocks: [[-17, 20, 4.8], [17, 20, 4.8]], movers: [{ y: 47, r: 5.2, amp: 27, w: 1.3 }], tip: "Всё сразу: склон, камни и перекати-поле. Нужны хан и ещё трое" },
    { name: "Батыр", place: "night", R: 41, line: 87, duel: 8, sd: 2.6, m: 1.5, drag: 1.7, small: .68, set: row(15, 5.25),
      tip: "Главная партия: 15 асыков, до 8. Батыр сильнее всех" },
  ];

  function bone(x, y, a, o) { return Object.assign({ x, y, a, vx: 0, vy: 0, w: 0, m: 1, k: 1, out: false }, o); }

  /* One table: the standing asyks, the rocks and the сақа. */
  class Table {
    constructor(L) {
      this.L = L; this.S = SURF[L.place]; this.R = L.R;
      this.rocks = (L.rocks || []).map(r => ({ x: r[0], y: r[1], r: r[2] }));
      this.pools = L.pools || []; this.clk = 0; this.gx = L.slope || 0; this.wind = 0;
      this.movers = (L.movers || []).map(m => Object.assign({ x: 0, ph: 0 }, m)); this.drift(0);
      this.bones = L.set.map((p, i) => bone(p[0], p[1], L.duel || L.name === "Линия" ? PI / 2 : (i * 2.4) % 3.1, p[2] ? { khan: true, m: L.kingM || 1.6, k: L.kingK || 1.15 } : { k: L.small || 1, m: L.m || 1 }));
      this.saka = null; this.events = []; this.t = 0; this.n = 0; this.bones.forEach((b, i) => { b.id = i; });
      for (let i = 0; i < 90; i++) this.step(1 / 240);          // let bones that touch move apart, then remember the places
      this.events.length = 0;
      for (const b of this.bones) { b.vx = b.vy = b.w = 0; b.touched = false; b.hx = b.x; b.hy = b.y; b.ha = b.a; }
    }
    copy() {
      const t = Object.create(Table.prototype);
      t.L = this.L; t.S = this.S; t.R = this.R; t.rocks = this.rocks; t.events = [];
      t.pools = this.pools; t.clk = this.clk; t.gx = this.gx; t.wind = this.wind; t.movers = this.movers.map(m => Object.assign({}, m));
      t.bones = this.bones.map(b => Object.assign({}, b)); t.saka = null; return t;
    }
    drift(dt) { this.clk += dt; for (const m of this.movers) m.x = sin(this.clk * m.w + m.ph) * m.amp; }
    wet(b) { for (const p of this.pools) { const dx = b.x - p[0], dy = b.y - p[1]; if (dx * dx + dy * dy < p[2] * p[2]) return 2.6; } return 1; }
    lineY(near) { return near ? this.R + 9 : this.L.line; }
    launch(x, near, ang, pow) {                      // ang 0 = straight up the field
      ang = fix(ang, 1e4); pow = fix(pow, 1e3); this.clk = fix(this.clk, 1e3); this.drift(0); this.last = { x, ang, pow, clk: this.clk }; this.n = 0;
      const v = VMAX * (.22 + .78 * pow);
      this.saka = bone(x, this.lineY(near), ang * .6 + .5, { m: 2.3, k: 1.22, saka: true });
      this.saka.vx = sin(ang) * v; this.saka.vy = -cos(ang) * v; this.saka.w = 9 * (x >= 0 ? 1 : -1);
      this.events.length = 0; this.t = 0;
    }
    all() { return this.saka ? this.bones.concat(this.saka) : this.bones; }
    step(dt) {
      const A = this.all(), S = this.S; this.t += dt; this.drift(dt);
      for (const b of A) {
        const v = len(b.vx, b.vy);
        if (v || b.w) {
          const push = b.saka ? this.gx + this.wind : this.gx;      // the wind carries only the сақа, asyks lie low
          if (push && v > 14) b.vx += push * dt;
          const d = (b.saka ? S.sakaMu : S.mu * (this.L.drag || 1)) * this.wet(b) * dt, f = v > d ? 1 - d / v : 0;
          b.vx *= f; b.vy *= f; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
          const wd = (6 + Math.abs(b.w) * 1.2) * dt; b.w = Math.abs(b.w) > wd ? b.w - Math.sign(b.w) * wd : 0;
          if (!f) b.w *= .9;
        }
        b.c = cos(b.a) * ARM * b.k; b.s = sin(b.a) * ARM * b.k;
      }
      for (let i = 0; i < A.length; i++) {
        const p = A[i];
        for (const r of this.rocks) this.hit(p, null, r);
        for (const r of this.movers) this.hit(p, null, r);
        for (let j = i + 1; j < A.length; j++) {
          const q = A[j], dx = p.x - q.x, dy = p.y - q.y;
          if (dx * dx + dy * dy < 320) this.hit(p, q, null);
        }
      }
      for (const b of this.bones) if (!b.out && len(b.x, b.y) > this.R + 2.5) { b.out = true; this.events.push({ t: "out", b }); }
    }
    hit(p, q, rock) {
      let best = 0, bx = 0, by = 0, nx = 0, ny = 0;
      for (let i = -1; i < 2; i += 2) {
        const ax = p.x + p.c * i, ay = p.y + p.s * i, ar = LOBE * p.k;
        for (let j = rock ? 1 : -1; j < 2; j += 2) {
          const cx = rock ? rock.x : q.x + q.c * j, cy = rock ? rock.y : q.y + q.s * j, cr = rock ? rock.r : LOBE * q.k;
          const dx = ax - cx, dy = ay - cy, d = len(dx, dy), pen = ar + cr - d;
          if (pen > best && d > 1e-6) { best = pen; nx = dx / d; ny = dy / d; bx = cx + nx * cr; by = cy + ny * cr; }
        }
      }
      if (!best) return;
      const im = 1 / p.m, jm = q ? 1 / q.m : 0, I = b => 1 / (b.m * 19 * b.k * b.k);
      const push = Math.max(0, best - .02) * .7 / (im + jm);
      p.x += nx * push * im; p.y += ny * push * im; if (q) { q.x -= nx * push * jm; q.y -= ny * push * jm; }
      const rx = bx - p.x, ry = by - p.y, sx = q ? bx - q.x : 0, sy = q ? by - q.y : 0;
      const ii = I(p), jj = q ? I(q) : 0;
      let ux = p.vx - p.w * ry, uy = p.vy + p.w * rx; if (q) { ux -= q.vx - q.w * sy; uy -= q.vy + q.w * sx; }
      const vn = ux * nx + uy * ny; if (vn >= 0) return;
      const rn = rx * ny - ry * nx, sn = sx * ny - sy * nx;
      const e = -vn > 8 ? this.S.e : 0, J = -(1 + e) * vn / (im + jm + rn * rn * ii + sn * sn * jj);
      const tx = -ny, ty = nx, vt = ux * tx + uy * ty, rt = rx * ty - ry * tx, st = sx * ty - sy * tx;
      const F = Math.max(-J * .22, Math.min(J * .22, -vt / (im + jm + rt * rt * ii + st * st * jj)));
      const px = nx * J + tx * F, py = ny * J + ty * F;
      p.vx += px * im; p.vy += py * im; p.w += (rx * py - ry * px) * ii;
      if (q) { q.vx -= px * jm; q.vy -= py * jm; q.w -= (sx * py - sy * px) * jj; q.touched = true; }
      p.touched = true;
      if (-vn > 6) this.events.push({ t: rock ? "rock" : "clack", v: -vn, x: bx, y: by });
    }
    /* one step of a throw; false when everything has stopped */
    tick() { if (this.n >= LIMIT || !this.moving()) return false; this.n++; this.step(1 / 240); return true; }
    moving() { return this.all().some(b => b.vx || b.vy || Math.abs(b.w) > .5); }
    /* After a throw: knocked-out bones are taken away, the rest go back to their places (federation rule). */
    settle() {
      const got = this.bones.filter(b => b.out);
      this.bones = this.bones.filter(b => !b.out); this.saka = null;
      for (const b of this.bones) { b.x = b.hx; b.y = b.hy; b.a = b.ha; b.vx = b.vy = b.w = 0; b.touched = false; }
      return got;
    }
    simulate(x, near, ang, pow) {
      const t = this.copy(); t.launch(x, near, ang, pow);
      for (let i = 0; i < 900 && t.moving(); i++) t.step(1 / 150);
      return t.bones.filter(b => b.out);
    }
  }

  const gauss = rnd => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.28318 * rnd());
  /* A hard throw is less exact. The same number draws the cone on screen. */
  const spread = pow => (.25 + 1.15 * pow * pow) * PI / 180;

  /* Opponent: tries aims at the standing asyks, keeps the best, then its hand shakes by sd degrees. */
  function tryAim(T, near, rnd) {
    const b = T.bones[Math.floor(rnd() * T.bones.length)], x = (Math.floor(rnd() * 7) - 3) * 8;
    const ang = Math.atan2(b.x + (rnd() - .5) * 8 - x, T.lineY(near) - b.y), pow = .45 + rnd() * .5;
    const got = T.simulate(x, near, ang, pow);
    return { x, ang, pow, v: got.length + got.filter(g => g.khan).length * (T.L.worth ? T.L.worth - 1 : 3) + rnd() * .3 };
  }
  function shake(a, near, sd, rnd) {
    return { x: a.x, ang: a.ang + gauss(rnd) * sd * (near ? .6 : 1) * Math.PI / 180, pow: Math.min(1, Math.max(.2, a.pow + gauss(rnd) * .05)) };
  }
  function think(T, near, sd, rnd, tries = 26) {
    let best = null;
    for (let i = 0; i < tries; i++) { const a = tryAim(T, near, rnd); if (!best || a.v > best.v) best = a; }
    return shake(best, near, sd, rnd);
  }

  /* The match around the table: whose turn, how many throws are left, who won. */
  class Match {
    constructor(i) {
      this.i = i; this.L = typeof i === "object" ? i : LEVELS[i]; this.T = new Table(this.L);
      this.throws = this.L.throws || 0; this.score = [0, 0]; this.turn = this.L.first || 0; this.near = false; this.khans = 0; this.points = 0; this.best = 0; this.over = null;
      this.seed = 0; this.count = 0; this.miss = [0, 0]; this.air();
    }
    /* a hard duel: the wind changes with every throw and grows from the seed, so both phones and the server feel the same one.
       -3..3, never twice in a row the same */
    air() {
      if (!this.L.wind) return; let h = this.seed % 2147483646 + 1, w = 3; const rnd = () => (h = (h * 16807) % 2147483647); rnd(); rnd();
      for (let i = 0; i <= this.count; i++) w = (w + 1 + Math.floor(rnd() / 64) % 6) % 7;
      this.breeze = w - 3; this.T.wind = this.breeze * WIND;
    }
    get worth() { return this.L.worth || 1; }
    value(got) { return got.length + got.filter(b => b.khan).length * (this.worth - 1); }
    get khan() { return this.khans >= this.kings; }
    get kings() { return this.L.set.filter(p => p[2]).length; }
    get need() { return this.L.duel || (this.L.attack ? this.L.set.length : this.L.need); }
    /* call when everything has stopped; returns what happened */
    finish() {
      const got = this.T.settle(), n = got.length, wasNear = this.near, w = this.turn;
      this.score[w] += this.value(got); this.khans += got.filter(b => b.khan).length;
      if (w === 0) { this.points += n * 100 + (n > 1 ? (n - 1) * 100 : 0) + (this.L.attack ? got.filter(b => b.khan).length * 100 : 0); this.best = Math.max(this.best, n); }
      if (!wasNear && !this.L.duel) this.throws--;
      const done = this.score[w] >= this.need && (this.L.attack || !this.L.khan || this.khan);
      if (done) this.over = w === 0 ? "win" : "lose";
      else if (this.L.duel) {
        if (n && !wasNear) this.near = true; else { this.near = false; this.turn = 1 - w; }
        if (!this.T.bones.length) this.over = this.score[0] > this.score[1] ? "win" : "lose";
      } else {
        this.near = !!n && !wasNear;
        const left = this.T.bones.length, short = this.need - this.score[0] > left;
        if (short && !this.L.attack || (!this.near && this.throws <= 0)) this.over = "lose";
      }
      if (this.over === "win" && !this.L.duel) this.points += this.throws * 150;
      this.count++; this.miss[w] = 0; this.air();
      return { n, got, who: w, bonus: this.near && !this.over };
    }
    /* the time for a throw ran out: the turn goes over, the third time in a row the match is lost */
    pass() { const w = this.turn; this.near = false; this.turn = 1 - w; this.count++; if (++this.miss[w] >= 3) this.over = w === 0 ? "lose" : "win"; this.air(); }
    /* the whole match in a few numbers, for the server and for coming back after a reload */
    dump() { return { alive: this.T.bones.map(b => b.id), score: this.score.slice(), turn: this.turn, near: this.near, khans: this.khans, throws: this.throws, points: this.points, best: this.best, over: this.over, seed: this.seed, count: this.count, miss: this.miss.slice() }; }
    load(d) { this.T.bones = this.T.bones.filter(b => d.alive.includes(b.id)); this.score = d.score.slice(); for (const k of ["turn", "near", "khans", "throws", "points", "best", "over"]) this[k] = d[k]; this.seed = d.seed || 0; this.count = d.count || 0; this.miss = (d.miss || [0, 0]).slice(); this.air(); return this; }
    /* plays one throw to the end at once: the server's way */
    play(s) { this.T.clk = s.clk; this.T.launch(s.x, this.near, s.ang, s.pow); while (this.T.tick()); return this.finish(); }
    stars() {
      if (this.over !== "win") return 0;
      if (this.L.duel) { const d = this.score[0] - this.score[1]; return d >= Math.ceil(this.need * .6) ? 3 : d >= 2 ? 2 : 1; }
      return this.throws >= 2 ? 3 : this.throws >= 1 ? 2 : 1;
    }
  }

  /* ---------- playing with friends ---------- */
  const full = o => Object.assign({ R: 41, line: 87, duel: 8, drag: 1.4, small: .68, set: row(15, 5.25) }, o);
  const ARENAS = {
    felt:   full({ name: "Войлок", place: "felt", tip: "Ровный войлок. Первый, кто выбьет 8 асыков, победил" }),
    ice:    full({ name: "Лёд", place: "ice", drag: 2.5, tip: "Лёд: всё скользит дальше. Игра до 8 асыков" }),
    jailau: full({ name: "Склон", place: "jailau", drag: 1.3, slope: 24, tip: "Склон уводит бросок вправо. Игра до 8 асыков" }),
    sand:   full({ name: "Пески", place: "sand", drag: 1, movers: [{ y: 68, r: 5.2, amp: 30, w: 1.25 }], tip: "Дождитесь, пока перекати-поле откатится. Игра до 8 асыков" }),
    night:  full({ name: "Ночь", place: "night", pools: [[0, 64, 10], [-21, 26, 7.5], [21, 26, 7.5]], tip: "Лужи тормозят бросок. Игра до 8 асыков" }),
  };
  /* The hard duel: the same arenas with wind, 15 seconds for a throw and a heavy khan worth 3 in the middle of the row */
  const LINE = [...Array.from({ length: 7 }, (_, i) => [-37.5 + i * 5.25, 0]), [0, 0, 1], ...Array.from({ length: 7 }, (_, i) => [6 + i * 5.25, 0])];
  const hard = k => HARD[k] || (HARD[k] = Object.assign({}, ARENAS[k], { hard: true, wind: true, worth: 3, kingM: 1.8, kingK: .84, set: LINE, tip: "Хан в середине стоит 3 очка. Следите за ветром" })), HARD = {};
  /* The level of the day grows from the date, so everybody gets the same one. day = "2026-12-23" */
  function daily(day) {
    let h = 7; for (const c of day) h = (h * 131 + c.charCodeAt(0)) % 2147483647; const rnd = () => (h = (h * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
    const num = Math.round(Date.parse(day + "T00:00:00Z") / 864e5), place = ["steppe", "jailau", "ice", "night", "sand", "felt"][((num % 6) + 6) % 6], R = 33 + Math.floor(rnd() * 4), n = 7 + Math.floor(rnd() * 3), set = [];
    const shape = Math.floor(rnd() * 4), turn = rnd() * PI2, free = (x, y, d) => set.every(p => len(p[0] - x, p[1] - y) >= d);
    if (shape === 0) for (const p of ring(n, 17 + rnd() * 3, turn)) set.push(p);
    if (shape === 1) { const k = Math.min(n, 7); for (const p of row(k, 8.4, -5)) set.push(p); for (let i = k; i < n; i++) set.push([(i - k - (n - k - 1) / 2) * 14, 9]); }
    if (shape === 2) for (let i = 0, rowN = 1, y = 9; set.length < n; rowN++, y -= 9.5) for (let k = 0; k < rowN && set.length < n; k++) set.push([(k - (rowN - 1) / 2) * 12.5, y]);
    for (let i = 0; i < 900 && set.length < n; i++) { const a = rnd() * PI2, q = Math.sqrt(rnd()) * (R - 12), x = cos(a) * q, y = sin(a) * q - 2; if (y < 13 && free(x, y, 10.5)) set.push([x, y]); }
    const L = { name: "Уровень дня", daily: true, attack: true, place, drag: { felt: .95, steppe: .6, ice: 1.2, jailau: .95, sand: .6, night: .9 }[place], R, line: 76 + Math.floor(rnd() * 5), throws: 5, set: set.map(p => [fix(p[0], 100), fix(p[1], 100)]) }, side = rnd() < .5 ? -1 : 1;
    if (rnd() < .6) { let far = 0; L.set.forEach((p, i) => { if (p[1] < L.set[far][1]) far = i; }); L.set[far].push(1); L.khan = true; }
    if (place === "steppe") L.rocks = rnd() < .5 ? [[side * 8, 23, 4.2]] : [[-15, 23, 4], [15, 23, 4]];
    if (place === "jailau") L.slope = side * (18 + Math.floor(rnd() * 14));
    if (place === "sand") L.movers = [{ y: R + 25, r: 5.4, amp: 28, w: fix(1.1 + rnd() * .4, 100) }];
    if (place === "night") L.pools = [[side * 7, R + 23, 9], [-side * 17, 24, 6.5]];
    if (place === "ice" && rnd() < .6) L.rocks = [[-15, 23, 5], [15, 23, 5]];
    L.tip = "5 бросков. Выбейте как можно больше" + (L.khan ? ", за хана двойные очки" : ""); return L;
  }

  root.Asyk = { hard, WIND, ARENAS, daily, LEVELS, Table, Match, SURF, LOBE, ARM, VMAX, spread, gauss, think, tryAim, shake };
})(typeof module !== "undefined" ? module.exports : globalThis);
