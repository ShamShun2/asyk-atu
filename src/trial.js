  /* ---------- the trial page: twelve levels, three quick games, what asyks from the bag buy ----------
     Nothing here talks to the server or touches the player's real stars, coins and bag */
  if (window.ASYK_TRIAL) {
    const { Kokpar, Qamal, Eki, HX, HY, FY, YARD, RING, gauss, DT } = Arcade, FKEY = "asyk-trial-fx", CARE = 5, BAG0 = 60, near = (a, b) => Math.max(0, Math.min(1, (a) / b)), soft = t => t * t * (3 - 2 * t);
    const el = (t, o = {}, ...k) => { const e = document.createElement(t); for (const n in o) if (n === "text") e.textContent = tr(o[n]); else if (n === "cls") e.className = o[n]; else if (n === "html") e.innerHTML = o[n]; else if (n.startsWith("on")) e[n] = o[n]; else e.setAttribute(n, o[n]); e.append(...k.filter(Boolean)); return e; };
    /* what can be bought: kind, id, price in asyks, name, one line about it */
    const WARES = [["trail", "ushqyn", 15, "Ұшқын", "За сақа тянется огонь и летят искры"], ["trail", "aiaz", 15, "Аяз", "Морозный след и снежинки"], ["trail", "qyzgaldaq", 15, "Қызғалдақ", "След из лепестков степного тюльпана"],
      ["hit", "altyn", 20, "Алтын мүйіз", "От удара расходится золотой орнамент"], ["hit", "naizagai", 20, "Найзағай", "В место удара бьёт молния"],
      ["win", "bi", 30, "Алшы", "Сақа встаёт алшы и кружится в лучах"], ["win", "qyran", 30, "Қыран", "Беркут уносит сақа в небо"], ["win", "jorga", 40, "Қара жорға", "Аташка танцует в кругу"],
      ["enter", "tulpar", 40, "Тұлпар", "Перед дуэлью по полю проносится всадник"], ["enter", "aspan", 40, "Аспаннан", "Сақа падает с неба, земля вздрагивает"]];
    const KINDS4 = { trail: "След за сақа", hit: "Удар", win: "Победа", enter: "Выход в дуэли" };
    const fx = { bag: BAG0, own: [], on: {} }; try { const d = JSON.parse(localStorage.getItem(FKEY)); if (d && Array.isArray(d.own)) { fx.bag = d.bag | 0; fx.own = d.own.filter(i => WARES.some(w => w[1] === i)); for (const k in KINDS4) if (fx.own.includes((d.on || {})[k])) fx.on[k] = d.on[k]; } } catch (e) {}
    const store = () => { try { localStorage.setItem(FKEY, JSON.stringify(fx)); } catch (e) {} };
    let demo = null, sparks = [], tail = [], ent = null, party = null, lastHit = -9, wish2buy = "";
    const using = k => demo ? demo.kind === k ? demo.id : null : fx.on[k];

    /* ---------- light painted once: round glows of three colours ---------- */
    const glows = {}; function glow(q, x, y, r, rgb, al) { let c = glows[rgb]; if (!c) { c = glows[rgb] = document.createElement("canvas"); c.width = c.height = 96; const p = c.getContext("2d"), l = p.createRadialGradient(48, 48, 0, 48, 48, 48); l.addColorStop(0, `rgba(${rgb},1)`); l.addColorStop(.35, `rgba(${rgb},.45)`); l.addColorStop(1, `rgba(${rgb},0)`); p.fillStyle = l; p.fillRect(0, 0, 96, 96); } q.globalAlpha = al; q.drawImage(c, x - r, y - r, 2 * r, 2 * r); }
    const at = (x, y, z) => [V.cx + x * V.s, V.cy + y * V.s * K - (z || 0) * V.s];

    /* ---------- on the ground, under the asyks ---------- */
    function under(q) {
      const id = using("trail"); if (tail.length > 1 && (id === "ushqyn" || id === "aiaz")) {
        q.save(); q.globalCompositeOperation = "lighter"; const n = tail.length, A = id === "ushqyn" ? ["255,96,20", "255,190,70"] : ["70,150,255", "190,235,255"];
        for (let i = 0; i < n; i++) { const p = tail[i], u = (i + 1) / n, [x, y] = at(p[0], p[1], p[2] * .7), w = (id === "ushqyn" && !calm ? Math.sin(clock * 30 + i) * .8 : 0); glow(q, x + w * V.s, y, (3 + 7 * u) * V.s, A[0], .34 * u * p[3]); glow(q, x, y, (1.4 + 3.6 * u) * V.s, A[1], .42 * u * p[3]); } q.restore(); q.globalAlpha = 1;
      }
      for (const f of sparks) if (f.id === "altyn") { const t = (clock - f.t) / .95, e = 1 - Math.pow(1 - t, 3), R = 5 + 19 * e, [x, y] = at(f.x, f.y), a = t < .55 ? 1 : (1 - t) / .45; q.save(); q.globalCompositeOperation = "lighter"; glow(q, x, y, R * 1.7 * V.s, "255,170,50", .30 * (1 - t)); q.restore(); q.save(); q.translate(x, y); q.scale(1, K); q.lineWidth = .9 * V.s; q.strokeStyle = "#ffe08a"; q.globalAlpha = a * .9; q.beginPath(); q.arc(0, 0, (R - 4.6) * V.s, 0, 6.2832); q.stroke(); q.restore(); if (Art.has("goldhorn")) for (let i = 0; i < 8; i++) { const b = i * .7854 + (calm ? 0 : t * .7); q.globalAlpha = a; Art.turn(q, "goldhorn", x + Math.sin(b) * R * V.s, y - Math.cos(b) * R * V.s * K, (.5 + .34 * e) * V.s, b); } q.globalAlpha = 1; }
      if (mode === "arc") arcUnder(q);
    }
    /* ---------- above everything ---------- */
    function bolt(q, x, y, seed, al) {
      let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, P = [[x + (r() - .5) * 30 * V.s, -10]], n = 9; for (let i = 1; i < n; i++) { const u = i / n; P.push([P[0][0] + (x - P[0][0]) * u + (r() - .5) * 15 * V.s * (1 - u * .6), P[0][1] + (y - P[0][1]) * u]); } P.push([x, y]); const B = P[5], br = [B, [B[0] + (r() - .5) * 26 * V.s, B[1] + 9 * V.s], [B[0] + (r() - .5) * 40 * V.s, B[1] + 19 * V.s]];
      q.save(); q.globalCompositeOperation = "lighter"; q.lineJoin = q.lineCap = "round"; for (const [c, w, a] of [["#5a7bff", 6, .22], ["#9fc4ff", 2.6, .55], ["#ffffff", 1, 1]]) { q.strokeStyle = c; q.globalAlpha = a * al; for (const [L, k] of [[P, 1], [br, .55]]) { q.lineWidth = w * k * V.s; q.beginPath(); L.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.stroke(); } } glow(q, x, y, 17 * V.s, "150,190,255", .8 * al); q.restore(); q.globalAlpha = 1;
    }
    function over() {
      g.setTransform(1, 0, 0, 1, 0, 0);
      for (const f of sparks) if (f.id === "naizagai") { const t = clock - f.t, a = calm ? (t < .3 ? .8 : 0) : t < .07 ? 1 : t < .12 ? .25 : t < .24 ? .9 : Math.max(0, 1 - (t - .24) / .22); if (a > .01) { const [x, y] = at(f.x, f.y); bolt(g, x, y, f.s + (t > .12 ? 7 : 0), a); } }
      sparks = sparks.filter(f => clock - f.t < .95);
      if (state === "fly" && saka && mode === "game") { tail.push([saka.x, saka.y, saka.z || 0, 1]); if (tail.length > 20) tail.shift(); } else if (tail.length) { tail.shift(); if (tail.length) tail.shift(); }
      if (party) feast(); if (ent) entrance(); if (demo) act();
    }
    /* ---------- a win ---------- */
    function rays(x, y, R, t) { g.save(); g.globalCompositeOperation = "lighter"; g.translate(x, y); g.scale(1, K); g.rotate(calm ? 0 : t * .5); for (let i = 0; i < 12; i++) { g.rotate(.5236); const l = g.createLinearGradient(0, 0, 0, -R); l.addColorStop(0, "rgba(255,214,110,.42)"); l.addColorStop(1, "rgba(255,190,70,0)"); g.fillStyle = l; g.beginPath(); g.moveTo(0, 0); g.lineTo(-R * .11, -R); g.lineTo(R * .11, -R); g.fill(); } g.restore(); }
    const veil = a => { g.globalAlpha = a; g.fillStyle = "#04121a"; g.fillRect(0, 0, V.w, V.h); g.globalAlpha = 1; };
    function feast() {
      const t = clock - party.t, L = Trial.length, a = near(t, .35) * near(L - t, .35), [x, y] = at(0, party.y || 0), dye = save.dye; veil(.52 * a);
      if (party.id === "bi") {
        rays(x, y, 46 * V.s * near(t, .5), t); const f = near(t, .42), z = (1 - f * f) * 60 + Math.abs(Math.sin(Math.max(0, t - .42) * 7)) * 5 * Math.exp(-Math.max(0, t - .42) * 3.4); g.globalAlpha = a; Art.shade(g, x + 1.5 * V.s, y + 2 * V.s, (34 - z * .3) * V.s, (23 - z * .2) * V.s); g.globalAlpha = 1; const u = Math.max(0, t - .5), spin = calm ? .5 : .5 + 1.2 * u + 3.6 * Math.max(0, u - .2) * Math.exp(-u * .35);
        if (a > .02) { g.globalAlpha = a; Art.bone(g, x, y, V.s, spin, 9, 2.5, dye, z); g.globalAlpha = 1; } if (!calm && t > .45 && t < L - .6 && Math.random() < .7) { const b = Math.random() * 6.28; dust.push({ x: Math.sin(b) * 8, y: Math.cos(b) * 8 + (party.y || 0), z: 6, vx: Math.sin(b) * 26, vy: Math.cos(b) * 26, vz: 42, r: .3 + Math.random() * .5, o: 1, l: 1.3, c: ["#ffe27a", "#ffffff", "#ffb62e"][Math.floor(Math.random() * 3)] }); } if (!party.hit && t > .42) { party.hit = 1; Snd.rock(120); puff(0, party.y || 0, 14, 34); jolt = calm ? 0 : .6; }
      } else if (party.id === "qyran") {
        const u = near(t - .1, L - .3), X = -62 + 124 * u, Y = (party.y || 0) + (calm ? 0 : 44 * Math.pow(Math.abs(u - .46) * 1.6, 1.7)) - 4, got = u > .46, z = got ? 5 + (u - .46) * 40 : Math.max(5, 26 - u * 46); glow(g, x, y, 40 * V.s, "255,205,120", .18 * a); g.globalAlpha = a; if (!got) Art.shade(g, x + V.s, y + V.s, 24 * V.s, 16 * V.s); if (a > .02) { const bx = got ? X : 0, by = got ? Y : party.y || 0, q = at(bx, by); Art.bone(g, q[0], q[1], V.s, got ? .5 + (calm ? 0 : Math.sin(t * 9) * .12) : .5, 9, 1.55, dye, got ? z / .7 : 0); } g.globalAlpha = a; Art.soar(g, Object.assign({}, V, { s: V.s * 1.9 }), { x: X / 1.9, y: Y / 1.9, z: z / 1.9 + 6, a: 1.57 - (calm ? 0 : (u - .46) * 1.1), beat: 1, t: clock }); g.globalAlpha = 1; if (got && !party.hit) { party.hit = 1; Snd.gate(); puff(0, party.y || 0, 12, 34); }
      } else {
        rays(x, y + 6 * V.s, 40 * V.s * near(t, .5), t * .6); const i = calm ? 0 : Math.floor(t * 9.5) % 8, w = near(t, .4), gx = at(0, (party.y || 0) + 9); g.globalAlpha = a; Art.shade(g, gx[0], gx[1], 30 * V.s, 13 * V.s); if (Art.has("ata0")) Art.put(g, "ata" + i, gx[0], gx[1] + (1 - soft(w)) * 40 * V.s, 1.95 * V.s, 1); for (const m of [-1, 0, 1, 2]) { const k = m - .5, j = calm ? 0 : Math.abs(Math.sin(t * 6 + m)) * 7, q = at(k * 19, (party.y || 0) + 15 - Math.abs(k) * 2); Art.shade(g, q[0], q[1], 15 * V.s, 10 * V.s); Art.bone(g, q[0], q[1], V.s, calm ? 1 : t * 5 * (m & 1 ? 1 : -1) + m, 9, 1.1, m & 1 ? dye : save.set, j); } g.globalAlpha = 1; if (!calm && t > .3) { const n = Math.floor(t / .32); if (party.n !== n && t < L - .5) { party.n = n; Snd.drum(n & 1 ? 40 : 75); } }
      }
    }
    /* ---------- how a player comes into a duel ---------- */
    function entrance() {
      const t = clock - ent.t, y0 = ent.y, dye = save.dye; if (t > ent.len) { ent = null; dirty = true; return; }
      if (ent.id === "tulpar") {
        const u = t / ent.len, W = V.w / V.s / 2 + 24, x = -W + 2 * W * u, p = at(x, y0), n = Math.floor(t * 7.6); Art.shade(g, p[0], p[1], 27 * V.s, 10 * V.s); Art.mover(g, p[0], p[1] - 3 * V.s, 7.4 * V.s, { horse: 1 }, 1, clock, calm); const f = near(u - .05, .2) * near(.95 - u, .2);
        if (!calm && ent.n !== n) { ent.n = n; Snd.rock(26 + (n & 1) * 22); for (let i = 0; i < 5; i++) dust.push({ x: x - 7 - Math.random() * 7, y: y0 + 2 + Math.random() * 3, z: 1, vx: -14 - Math.random() * 16, vy: (Math.random() - .5) * 8, vz: 16 + Math.random() * 18, r: .7 + Math.random() * 1.5, o: .5, l: 1.2, c: ["#d9b988", "#b98f5c"][i & 1] }); }
        g.globalAlpha = f; const q = at(x - 19, y0 - 15); g.font = `800 ${5.4 * V.s}px Unbounded, "Golos Text", sans-serif`; g.textAlign = "right"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 1.8 * V.s; g.strokeStyle = "rgba(4,16,20,.8)"; const w = tr("Вы в игре"); g.strokeText(w, q[0], q[1]); g.fillStyle = "#ffd76a"; g.fillText(w, q[0], q[1]); g.globalAlpha = 1;
      } else {
        const f = near(t, .55), z = Math.pow(1 - f, 1.4) * 170, [x, y] = at(0, y0), a = near(ent.len - t, .35); if (f < 1) { g.save(); g.globalCompositeOperation = "lighter"; for (let i = 0; i < 12; i++) glow(g, x, y - (z + i * 7) * V.s, (8 - i * .5) * V.s, i < 4 ? "255,220,150" : "255,120,40", .5 * (1 - i / 12)); g.restore(); } else { if (!ent.hit) { ent.hit = 1; Snd.boom(); jolt = calm ? 0 : 1; for (let i = 0; i < 26 && !calm; i++) { const b = i / 26 * 6.28, s = 24 + Math.random() * 26; dust.push({ x: Math.cos(b) * 5, y: y0 + Math.sin(b) * 5, z: 1, vx: Math.cos(b) * s, vy: Math.sin(b) * s, vz: 14 + Math.random() * 30, q: .5 + Math.random() * 1.1, a: Math.random() * 6, w: (Math.random() - .5) * 20, s: Math.random() * 6, o: 1.6, l: 1.3, c: "#b98a5c", d: "#5b3a22" }); } }
          const e = near(t - .55, .5); g.save(); g.translate(x, y); g.scale(1, K); g.globalAlpha = (1 - e); g.strokeStyle = "#ffe08a"; g.lineWidth = 2.4 * V.s; g.beginPath(); g.arc(0, 0, (6 + 26 * e) * V.s, 0, 6.2832); g.stroke(); g.restore(); g.save(); g.globalCompositeOperation = "lighter"; glow(g, x, y, 22 * V.s, "255,150,60", .6 * (1 - near(t - .55, .9))); g.restore(); }
        g.globalAlpha = a * .8; Art.shade(g, x + V.s, y + V.s, (26 - z * .06) * V.s, (17 - z * .04) * V.s); g.globalAlpha = 1; if (a > .02) { g.globalAlpha = a; Art.bone(g, x, y, V.s, f < 1 && !calm ? t * 22 : .5, f < 1 && !calm ? t * 30 % 12 : 9, 1.9, dye, z / .7); g.globalAlpha = 1; }
      }
    }
    const enter = y => { const id = using("enter"); if (id) ent = { id, t: clock, y, len: id === "tulpar" ? 1.9 : 1.7 }; };

    /* ---------- what the levels ask of the page ---------- */
    let rang = -9, fall = null; function props() {
      if (!M || !M.T) return null; const L = M.L, T = M.T, o = []; if (!L.gifts && !L.mills && !L.bell && !L.fir && !L.anchors && !L.skin) return null;
      for (const q of T.mills) o.push({ n: "mill", flat: 1, x: q[0], y: q[1], u: q[2] / 15, turn: T.clk * q[3], sh: q[2] * 2.2 });
      for (const q of T.gifts) o.push({ n: "gift" + (q.kind - 1), x: q.x, y: q.y + 2.6, u: .80, sh: 13, z: calm ? 0 : Math.max(0, Math.sin(clock * 3 + q.id * 2) - .9) * 9 });
      if (L.skin) for (const b of T.bricks) o.push(L.skin === "jug" ? { n: "jug" + b.id % 2, x: b.x, y: b.y + 2.2, u: .80, sh: 10 } : { n: "snowman", x: b.x, y: b.y + 3, u: 1.04, sh: 13 });
      if (L.fir) o.push({ n: "fir", x: L.fir[0], y: L.fir[1] + 5, u: 1.02, sh: 26 }); if (L.anchors) for (const r of T.rocks) if (!r.bell) o.push({ n: "anchor", x: r.x, y: r.y + 4, u: .74, sh: 15 });
      if (L.bell) { const w = clock - rang; o.push({ n: "bell", x: L.bell[0], y: L.bell[1] + 3, u: 1, sh: 17, turn: calm || w > 1.4 ? 0 : Math.sin(w * 22) * .09 * (1 - w / 1.4) }); if (!T.rung || w < .5) { const al = T.rung ? 1 - w / .5 : 1; for (const [x1, y1, x2] of L.doors) { const n = Math.round((x2 - x1) / 8), u = (x2 - x1) / n / 8; for (let i = 0; i < n; i++) o.push({ n: "chain", flat: 1, x: x1 + (i + .5) * 8 * u, y: y1 + 1 + (T.rung ? w * 5 : 0), u, al }); for (const x of [x1, x2]) o.push({ n: "bollard", x: x, y: y1 + 2.4, u: .85, sh: 9 }); } } else for (const [x1, y1, x2] of L.doors) for (const x of [x1, x2]) o.push({ n: "bollard", x, y: y1 + 2.4, u: .85, sh: 9 }); }
      return o;
    }
    const CONF = ["#ffd23f", "#ff4a2a", "#35c7d6", "#ffffff", "#7ad06a"];
    function event(e) {
      if (e.t === "bell") { rang = clock; Snd.gate(); setTimeout(() => Snd.rock(110), 160); floats.push({ x: e.x, y: e.y - 14, l: 1.5, text: tr("Путь открыт!"), c: "#ffd76a" }); puff(0, M.L.doors[0][1], 14, 40); if (!calm) jolt = .6; return; }
      if (e.kind === 3) Snd.boom(); else Snd.bonus(); if (!calm) { if (e.kind === 3) jolt = .8; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.28, s = 10 + Math.random() * (e.kind === 3 ? 44 : 24); dust.push({ x: e.x, y: e.y, z: 4, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 24 + Math.random() * 36, q: .5 + Math.random() * .7, a: Math.random() * 6, w: (Math.random() - .5) * 24, s: Math.random() * 6, o: 1.5, l: 1.2, c: CONF[i % 5], d: "#7a1a14" }); } }
      floats.push({ x: e.x, y: e.y - 6, l: 1.4, text: tr(e.kind === 1 ? M.L.duel ? "Пусто!" : "+1 бросок" : e.kind === 2 ? "Сақа выросла!" : "Хлопушка!"), c: "#ffd76a" });
    }
    function trail() {
      const id = using("trail"); if (!id || M.turn !== me() && !demo || state !== "fly" || !saka) return false; if (calm || Math.hypot(saka.vx, saka.vy) < 20 || dust.length > 130) return true;
      const j = k => (Math.random() - .5) * k; if (id === "ushqyn") for (let i = 0; i < 2; i++) dust.push({ x: saka.x + j(5), y: saka.y + j(5), z: (saka.z || 0) + 1 + Math.random() * 3, vx: j(16) - saka.vx * .08, vy: j(16) - saka.vy * .08, vz: 18 + Math.random() * 26, r: .22 + Math.random() * .5, o: 1, l: 1, c: ["#fff3b0", "#ffb02e", "#ff5a1f"][Math.floor(Math.random() * 3)] });
      else if (Math.random() < .9) dust.push({ n: id === "aiaz" ? "flake" + (Math.random() < .5 ? 0 : 1) : "petal" + Math.floor(Math.random() * 3), a: Math.random() * 6, w: j(9), x: saka.x + j(8), y: saka.y + j(7), z: (saka.z || 0) + 2 + Math.random() * 4, vx: j(12) + saka.vx * .05, vy: j(12) + saka.vy * .05, vz: 16 + Math.random() * 18, r: id === "aiaz" ? .5 + Math.random() * .45 : .85 + Math.random() * .6, o: 1.8, l: 1.25 }); return true;
    }
    function hit(e) { const id = using("hit"); if (!id || e.v < 45 || clock - lastHit < (id === "altyn" ? .8 : .35)) return; if (mode === "game" && M.turn !== me()) return; lastHit = clock; sparks.push({ id, x: e.x, y: e.y, t: clock, s: Math.floor(Math.random() * 1e6) + 5 }); if (id === "naizagai") { Snd.boom(); if (!calm) jolt = .7; } else Snd.bonus(); }

    /* ---------- a look before buying: the real throw on the felt, then back to the shop ---------- */
    const DEMO = { name: "Посмотреть", tip: "Посмотреть", place: "felt", curl: true, R: 33, line: 80, need: 9, throws: 5, set: [[-12, 2], [0, -4], [12, 2], [-6, -14], [6, -14], [0, 10]] };
    function look(w) { shut(); demo = { kind: w[0], id: w[1], t: clock, step: 0 }; tail = []; sparks = []; open(DEMO, tr(w[3])); show("goal", false); show("again", false); turn(); state = "demo"; demo.t = clock; for (const b of ["left", "right", "lob", "curl", "kind"]) show(b, false); $("say").classList.remove("on"); }
    function act() {
      const t = clock - demo.t, k = demo.kind; if (demo.step === 0 && t > .5) { demo.step = 1; if (k === "win") { saka = null; party = { id: demo.id, t: clock }; Trial.length = demo.id === "jorga" ? 3.6 : 2.7; } else if (k === "enter") { enter(30); demo.len = ent.len + .4; } else shoot(.02, .92, 0, 0); demo.t = clock; return; }
      if (demo.step === 1 && (k === "enter" ? t > demo.len : k === "win" ? t > Trial.length : (state === "aim" || state === "wait" || t > 6))) { demo.step = 2; party = null; demo.t = clock; state = "demo"; for (const b of ["left", "right", "lob", "curl", "kind"]) show(b, false); $("say").classList.remove("on"); }
      if (demo.step === 2 && t > .5) endDemo();
    }
    function endDemo() { demo = party = ent = null; show("goal", true); menu("home"); shop(); }

    /* ---------- cards ---------- */
    let box = null; const card = () => !!box, shut = () => { if (!box) return false; box.remove(); box = null; settle(); return true; };
    function panel(title, kids) { shut(); const x = el("button", { cls: "ic", "aria-label": tr("Закрыть"), html: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', onclick: () => { Snd.tap(); shut(); } }); box = el("div", { cls: "veil", id: "trv", onclick: e => { if (e.target === box) shut(); } }, el("div", { cls: "card" }, el("header", {}, el("h2", { text: title }), x), ...kids)); app.append(box); settle(); x.focus({ preventScroll: true }); }
    const asyks = n => `${n} ${plural(n, "асык", "асыка", "асыков")}`;
    function shop() {
      const top = box ? box.scrollTop : 0, kids = [el("div", { cls: "tbag" }, el("i", {}), el("span", {}, el("b", { text: "" }), el("small", { text: "Мешочек здесь ненастоящий: пробуйте смело" })))]; kids[0].querySelector("b").textContent = asyks(fx.bag);
      for (const k in KINDS4) { kids.push(el("h3", { text: KINDS4[k] })); for (const w of WARES.filter(w => w[0] === k)) { const [, id, cost, name, text] = w, own = fx.own.includes(id), on = fx.on[k] === id, can = fx.bag - cost >= CARE, b = el("button", { cls: "soft" + (on ? " on" : "") });
        b.textContent = own ? tr(on ? "Включено" : "Включить") : wish2buy === id ? tr("Купить?") : String(cost); if (!own && wish2buy !== id) b.prepend(el("i", { "aria-hidden": "true" })); if (!own) b.setAttribute("aria-label", tr("{0}, цена: {1}", name, asyks(cost)));
        b.onclick = () => { Snd.tap(); if (own) { if (on) delete fx.on[k]; else fx.on[k] = id; store(); return shop(); } if (!can) { wish2buy = ""; shop(); return void ($("trn").textContent = tr("Не хватает: в мешочке всегда остаётся {0} для игры на кон", asyks(CARE))); } if (wish2buy !== id) { wish2buy = id; return shop(); } wish2buy = ""; fx.bag -= cost; fx.own.push(id); fx.on[k] = id; store(); Snd.bonus(); shop(); };
        kids.push(el("div", { cls: "ware" }, el("span", {}, el("b", { text: name }), el("small", { text })), el("button", { cls: "eye", "aria-label": tr("Посмотреть: {0}", name), html: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>', onclick: () => { Snd.wake(); Snd.tap(); look(w); } }), b)); } }
      kids.push(el("p", { id: "trn", role: "status", text: "Треугольник показывает анимацию до покупки. На бросок и удар она не влияет." }), el("button", { cls: "soft wide", text: "Вернуть все асыки", onclick: () => { Snd.tap(); fx.bag = BAG0; fx.own = []; fx.on = {}; wish2buy = ""; store(); shop(); } })); panel("Анимации за асыки", kids); box.scrollTop = top;
    }
    const GAMES = { kokpar: ["Көкпар", "Забросьте серке в дальний казан", ["Толкайте серке своими асыками: коснитесь нужного, потяните назад и отпустите.", "Ходите по очереди, победа за два казана. Первый удар после гола вполсилы."]], qamal: ["Қамал", "Осада: выбейте хана и охрану соперника", ["Коснитесь своей половины там, откуда бросать, потяните назад и отпустите.", "Охранник стоит очко, хан два. Все шесть очков дают победу, у второго всегда есть ответный бросок."]], eki: ["Екі жақ", "Бросают оба сразу, 60 секунд", ["Очереди нет: ставьте палец на своей половине, тяните назад и отпускайте, как только сақа вернулась.", "Асык стоит очко, золотой хан три. Выбитые скоро возвращаются."]] };
    function rules(k) { const [name, , text] = GAMES[k]; panel(name, [...text.map(t => el("p", { text: t })), el("button", { cls: "big", text: "С компьютером", onclick: () => { Snd.wake(); Snd.tap(); shut(); begin3(k, true); } }), el("button", { cls: "soft wide", text: "Вдвоём на одном телефоне", onclick: () => { Snd.wake(); Snd.tap(); shut(); begin3(k, false); } }), el("p", { cls: "dim", text: "Вдвоём садитесь друг напротив друга: верхняя половина для второго." })]); }

    /* ---------- the first screen ---------- */
    const home = el("div", { id: "tr" }); $("hm").after(home);
    const way = (c, ico, name, text, f) => el("button", { cls: "way " + c, onclick: () => { press1(); f(); } }, ico, el("span", {}, el("b", { text: name }), el("small", { text })));
    const svg = d => { const s = el("span", { html: `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>` }).firstChild; return s; };
    function first1() {
      home.replaceChildren(way("red", el("i", { style: "--i:var(--s)" }), "Новые уровни", "12 уровней: Новый год, базар, Арал", () => menu("solo")),
        way("gold", el("i", { cls: "duo" }), "Көкпар", GAMES.kokpar[1], () => rules("kokpar")), way("gold", svg('<path d="M4 20V9h3V6h3v3h4V6h3v3h3v11zM10 20v-5h4v5"/>'), "Қамал", GAMES.qamal[1], () => rules("qamal")), way("gold", svg('<path d="M7 20V8M3.500 11.500L7 8l3.500 3.500M17 4v12M13.500 12.500L17 16l3.500-3.500"/>'), "Екі жақ", GAMES.eki[1], () => rules("eki")),
        way("teal", svg('<path d="M12 3l2.200 5.800L20 11l-5.800 2.200L12 19l-2.200-5.800L4 11l5.800-2.200zM19 17v4M17 19h4"/>'), "Анимации за асыки", "След, удар, победа, выход в дуэли", shop), el("p", { text: "Пробная страница. Звёзды, монеты и мешочек настоящей игры здесь не меняются." }));
    }
    PANES.solo = "Новые уровни";
    /* the first time the page takes the colours and the language from the real game. It only reads them */
    try { if (!localStorage.getItem(KEY)) { const d = JSON.parse(localStorage.getItem("asyk-atu-1")); if (d) { if (DYE.some(x => x[0] === d.dye)) save.dye = d.dye; if (SETS.some(x => x[0] === d.set)) save.set = d.set; if (d.lang === "kk" || d.lang === "ru") save.lang = d.lang; save.mute = !!d.mute; keep(); } } } catch (e) {}

    /* ---------- the three quick games: one field with a fence, fingers, the opponent ---------- */
    let A = null; const PLACE = { kokpar: "steppe", qamal: "charyn", eki: "jailau" }, RINGS = { kokpar: [[0, 0, 7]], qamal: [[0, -FY, YARD], [0, FY, YARD]], eki: [[0, 0, RING]] }, BACK = { kokpar: ["#3a1c10", "#f1c48c"], qamal: ["#3a130f", "#ffd9a8"], eki: ["#16351a", "#f3ffd0"] };
    const other = () => ["blue", "muiiz", "juldyz", "silver"].includes(save.dye) ? "violet" : "blue", dyeOf = p => p ? other() : save.dye, W3 = () => A.G.W;
    function begin3(kind, bot1) {
      pane = "home"; Snd.hush(); mode = "arc"; saka = null; dust = []; floats = []; ghosts = []; slow = jolt = flash = 0; sparks = []; party = ent = null; state = "arc"; M = { L: { place: PLACE[kind] } }; const first = Math.random() < .5 ? 0 : 1, G = kind === "kokpar" ? new Kokpar(first) : kind === "qamal" ? new Qamal(first) : new Eki();
      A = { kind, bot: bot1, G, ph: kind === "eki" ? "count" : "ready", t: clock, f: {}, acc: 0, ai: null, tilt: 0, wait: 1, big: [0, 0], beep: 4 }; for (const b of G.W.B) dress3(b); show("menu", false); show("hud", true); show("over", false); show("again", false); show("emob", false); show("air", false); show("goalc", false); show("goal", false); app.classList.remove("hard"); $("say").classList.remove("on", "ata"); $("name").textContent = GAMES[kind][0]; measure(); settle(); if (using("enter")) enter(kind === "eki" ? 40 : 30); if (kind !== "eki") pass3(true);
    }
    const dress3 = b => { b.roll = 9; b.ph = 0; b.h = 0; b.dye = b.goat ? "" : b.saka || A.kind === "kokpar" ? dyeOf(b.who) : b.khan ? "gold" : save.set; };
    function paint3() {
      const wide1 = W > H * 1.05, top = 66, foot = wide1 ? 8 : 26, s = Math.max(1, Math.min((H - top - foot) / ((2 * HY + 11) * K), (W - 6) / (2 * HX + 6))), k = A.kind, C = BACK[k]; V = { w: cv.width, h: cv.height, s: s * D, cx: W / 2 * D, cy: (top + (H - top - foot) / 2 + 2 * s) * D }; bg = Art.ground(PLACE[k], V, 20, [], 0, { rings: RINGS[k], arena: [HX + 8, HY + 7] });
      const q = bg.getContext("2d"), S = V.s, P = (x, y) => [V.cx + x * S, V.cy + y * S * K], dash = (y, c, w) => { q.strokeStyle = c; q.lineWidth = w * S; q.beginPath(); q.moveTo(...P(-HX, y)); q.lineTo(...P(HX, y)); q.stroke(); }; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1;
      for (const y of k === "eki" ? [-46, 46] : k === "qamal" ? [-7.5, 7.5] : [0]) { q.globalAlpha = .4; dash(y + .5, C[0], 1); q.globalAlpha = .65; dash(y, C[1], .6); } q.globalAlpha = 1;
      for (const m of [-1, 1]) { const l = q.createLinearGradient(0, P(0, m * HY)[1], 0, P(0, m * HY * .35)[1]), c = m > 0 ? "200,60,40" : "40,150,190"; l.addColorStop(0, `rgba(${c},.20)`); l.addColorStop(1, `rgba(${c},0)`); q.fillStyle = l; const a = P(-HX, Math.min(m * HY, m * HY * .35)), b = P(HX, Math.max(m * HY, m * HY * .35)); q.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
      if (Art.has("rail0")) { if (k === "kokpar") for (const p of W3().pits) { const [x, y] = P(p[0], p[1]); Art.shade(q, x + 2 * S, y + 2 * S, 34 * S, 24 * S); Art.put(q, "kazan", x, y + .5 * S, .98 * S, 1); } fence(q, 0); }
    }
    function fence(q, front) {                          // the far side and both edges lie under the asyks, the near side over them
      const S = V.s, u = HX * 2 / 72 * 1.04, step = HX * 2 * 1.04 / 6, x0 = V.cx - (HX * 1.04 - step / 2) * S, y1 = V.cy + (HY + 2.4) * S * K, y0 = V.cy - (HY + 1.2) * S * K; if (!Art.has("rail0")) return;
      if (front) { for (let i = 0; i < 6; i++) Art.put(q, "rail0", x0 + i * step * S, y1, u * S, 1); return; } for (let i = 0; i < 6; i++) { Art.shade(q, x0 + i * step * S, y0 + 1.6 * S, 15 * S, 6 * S); Art.put(q, "rail0", x0 + i * step * S, y0, u * S, 1); } const n = Math.round((y1 - y0) / S / 11.8), h = (y1 - y0) / n; for (const m of [-1, 1]) for (let i = 0; i < n; i++) { const x = V.cx + m * (HX + 1.7) * S, y = y0 + (i + .5) * h; Art.shade(q, x + 1.2 * S, y, 7 * S, 14 * S); Art.put(q, "rail1", x, y + 1.9 * S, h / 12, 1); }
    }
    const human = p => !A.bot || p === 0, unpx = e => { const r = app.getBoundingClientRect(); return [((e.clientX - r.left) * D - V.cx) / V.s, ((e.clientY - r.top) * D - V.cy) / V.s / K]; };
    function pass3(quiet) { A.ph = human(A.G.turn) ? "aim" : "think"; A.t = clock; A.ai = null; A.f = {}; if (A.bot) say(tr(human(A.G.turn) ? "Ваш ход" : "Ходит соперник"), 1300); }
    cv.addEventListener("pointerdown", e => {
      if (mode !== "arc" || !A || box || (e.button || 0) > 0) return; const [x, y] = unpx(e), G = A.G, k = A.kind, p = k === "eki" ? A.bot ? 0 : y > 0 ? 0 : 1 : G.turn; if (k === "eki" ? A.ph !== "play" || !human(p) : A.ph !== "aim" || !human(p)) return; if (Object.values(A.f).some(f => f.p === p)) return;
      const f = { p, x: e.clientX, y: e.clientY, ang: 0, pow: 0 }; if (k === "kokpar") f.b = G.mine(p).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; else f.sx = Math.max(-24, Math.min(24, x)); A.f[e.pointerId] = f; try { cv.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault();
    });
    const pull = e => { const f = A && A.f[e.pointerId]; if (!f) return null; const dx = e.clientX - f.x, dy = e.clientY - f.y, d = Math.hypot(dx, dy), full1 = Math.max(76, Math.min(130, H * .15)); f.pow = d < 13 ? 0 : Math.min(1, (d - 13) / (full1 - 13) * .94 + .06); if (d > 4) { let a = Math.atan2(-dx, dy); if (A.kind !== "kokpar") { const c = f.p ? Math.PI : 0; let q = a - c; q -= Math.round(q / 6.28319) * 6.28319; a = c + Math.max(-1.25, Math.min(1.25, q)); } f.ang = a; } if (A.kind === "kokpar") f.pow = Math.min(f.pow, A.G.cap); return f; };
    cv.addEventListener("pointermove", e => { if (mode === "arc") pull(e); }); cv.addEventListener("pointercancel", e => { if (A) delete A.f[e.pointerId]; });
    cv.addEventListener("pointerup", e => { if (mode !== "arc") return; const f = pull(e); if (!f) return; delete A.f[e.pointerId]; if (f.pow < .06) return; go3(f.p, f.b || f.sx, f.ang + gauss(Math.random) * spread(f.pow) * .7, f.pow); });
    function go3(p, what, ang1, pow1) {
      const G = A.G; if (A.kind === "eki") { if (!G.shoot(p, what, ang1, pow1)) return; dress3(G.hand[p]); Snd.throw(pow1); return; } if (A.ph === "fly") return;
      if (A.kind === "kokpar") G.shoot(what, ang1, pow1); else { G.shoot(what, ang1, pow1); dress3(G.saka); } Snd.throw(pow1); A.ph = "fly"; A.t = clock; A.acc = 0; A.who = p;
    }
    /* what the knocks look and sound like */
    function noise3(e) {
      if (e.t === "out") { const w = A.kind === "eki" ? e.w : 1 - e.b.who; Snd.out(e.n > 1 ? 3 : Math.min(4, A.run = clock - (A.lt || -9) < .8 ? (A.run || 0) + 1 : 0)); A.lt = clock; if (w >= 0) { floats.push({ x: e.b.x, y: e.b.y, l: 1, text: (e.b.khan ? tr("Хан!") + " " : "") + "+" + e.n, c: e.b.khan ? "#ffc845" : w ? "#9ff0ea" : "#ffd2c4" }); A.big[w] = 1; } puff(e.b.x, e.b.y, 8, 26); ghosts.push(Object.assign({}, e.b, { fade: 0, gt: clock })); }
      else if (e.t === "pit") { Snd.boom(); puff(e.x, e.y, 16, 34); if (!calm) jolt = .7; if (e.b.goat) { floats.push({ x: 0, y: e.y > 0 ? 24 : -24, l: 1.5, big: 1, text: tr("В казане!"), c: "#ffd76a" }); A.big[e.y < 0 ? 0 : 1] = 1; } else floats.push({ x: e.x, y: e.y, l: 1.1, text: tr("Свой упал!"), c: "#ff8a70" }); }
      else if (e.t === "brick") { Snd.rock(e.v); puff(e.x, e.y, 10, 30); shards("brick", e.x, e.y, 12, 32); if (!calm) jolt = .45; } else if (e.t === "drop") { Snd.rock(34); puff(e.b.x, e.b.y, 6, 16); } else if (e.t === "lift") ghosts.push(Object.assign({}, e.b, { fade: 0, gt: clock }));
      else if (e.v) { (e.t === "rock" ? Snd.rock : Snd.clack)(e.v); puff(e.x, e.y, Math.min(6, 2 + e.v / 22), 8 + e.v * .2); if (e.v > 60) shards("bone", e.x, e.y, 3, 12 + e.v * .14); if (e.t === "clack") hit(e); }
    }
    function roll3(b, dt) { const v = Math.hypot(b.vx, b.vy), per = -b.vx * Math.sin(b.a) + b.vy * Math.cos(b.a); if (b.goat) return; if (v > 26) { b.roll -= per * dt / (4.4 * b.k) / .5236; b.ph += v * dt * .13; b.h = Math.abs(Math.sin(b.ph)) * Math.min(4.2, v * .025); } else { b.roll += (Math.round(b.roll / 3) * 3 - b.roll) * Math.min(1, dt * 16); b.h *= Math.max(0, 1 - dt * 12); } }
    function step3(dt) {
      const G = A.G; if (A.ph === "over" || A.ph === "last") return;
      if (A.kind === "eki") {
        if (A.ph === "count") { const n = 3 - Math.floor((clock - A.t) / .75); if (n !== A.beep) { A.beep = n; if (n > 0) Snd.tap(); else { Snd.bonus(); A.ph = "play"; A.acc = 0; A.next = 1; } } return; }
        A.acc += dt; let n = 0; while (A.acc > DT && n++ < 24) { A.acc -= DT; if (!G.tick()) break; } if (n > 23) A.acc = 0; for (const e of G.W.events) { if (e.t === "drop") dress3(e.b); noise3(e); } G.W.events.length = 0; for (const b of G.W.B) if (b.roll === undefined) dress3(b);
        const sec = Math.ceil(G.left); if (sec !== A.sec) { A.sec = sec; if (sec < 6 && sec > 0) Snd.tap(); }
        if (A.bot) { if (G.ready(1)) { if (!A.ai && (A.next -= dt) < 0) { const a = G.idea(1, Math.random); if (a) { a.t = clock; a.ang += gauss(Math.random) * 5 * Math.PI / 180; A.ai = a; } } if (A.ai && clock - A.ai.t > .42) { const a = A.ai; A.ai = null; A.next = .5 + Math.random() * 1.1; go3(1, a.x, a.ang, a.pow); } } else A.ai = null; }
        if (G.over !== null) { A.ph = "last"; A.t = clock; A.f = {}; } return;
      }
      if (A.ph === "fly") { A.acc += dt; let live = true; while (A.acc > DT && live) { A.acc -= DT; live = G.tick(); } for (const e of G.W.events) noise3(e); G.W.events.length = 0; if (!live && clock - A.t > .25) { A.ph = "rest"; A.t = clock; } }
      else if (A.ph === "rest") { if (clock - A.t < (G.goat && G.goat.sunk ? 1.1 : .3)) return; const was = G.W.B.map(b => [b, b.x, b.y, b.a]), o = G.settle(); for (const [b, x, y, a] of was) { if (Math.hypot(b.x - x, b.y - y) > .6) { b.ox = x - b.x; b.oy = y - b.y; b.oa = (a - b.a) % 6.2832; b.ot = clock; } b.roll = Math.round((b.roll || 9) / 3) * 3; if (Math.hypot(b.x - x, b.y - y) > .6) b.roll = 9; b.h = 0; } for (const b of G.W.B) if (b.roll === undefined) { dress3(b); b.sky = clock; } if (o.mid) say(tr("Серке застрял, начинаем с середины"), 2200); if (G.over !== null) { A.ph = "last"; A.t = clock; } else pass3(); }
      else if (A.ph === "think") { if (!A.ai) A.ai = { n: 0 }; const T = A.ai; if (T.n < 34) { for (const t = performance.now(); T.n < 34 && performance.now() - t < 5; T.n++) { const a = G.idea(Math.random); if (!T.best || a.v > T.best.v) T.best = a; } } else if (clock - A.t > .8) { const b = T.best, st = Math.PI / 180; b.ang += gauss(Math.random) * 3.4 * st; b.pow = Math.max(.12, Math.min(1, b.pow + gauss(Math.random) * .05)); A.ph = "foe"; A.t = clock; A.b = b; } }
      else if (A.ph === "foe" && clock - A.t > .85) go3(G.turn, A.kind === "kokpar" ? A.b.b : A.b.x, A.b.ang, A.b.pow);
    }
    function finish() {
      const w = A.G.over, two = !A.bot, s = A.G.score; A.ph = "over"; state = "done"; if (w === 0 || two) Snd.win(); else if (w === 1) Snd.lose(); $("ot").textContent = tr(w === 2 ? "Ничья" : two ? w ? "Победил верхний" : "Победил нижний" : w ? "Соперник сильнее" : "Жеңіс! Победа"); $("os").hidden = true; $("op").textContent = tr("Счёт {0}:{1}.", s[0], s[1]); for (const i of ["oa", "orep", "ohint", "oagain"]) $(i).hidden = true; const kind = A.kind, bot1 = A.bot, m = $("onext"); m.textContent = tr("Ещё раз"); m.onclick = () => { Snd.tap(); begin3(kind, bot1); }; show("over", true); m.focus({ preventScroll: true });
    }
    function arcUnder(q) {                               // both scores and the clock are written on the ground, each player reads his own
      const G = A.G, S = V.s, put = (t, x, y, size, col, flip, al) => { const [px1, py1] = at(x, y); q.save(); q.translate(px1, py1); if (flip) q.rotate(Math.PI); q.globalAlpha = al; q.font = `800 ${size * S}px Unbounded, "Golos Text", sans-serif`; q.textAlign = "center"; q.textBaseline = "middle"; q.lineJoin = "round"; q.lineWidth = size * .16 * S; q.strokeStyle = "rgba(20,8,4,.55)"; q.strokeText(t, 0, 0); q.fillStyle = col; q.fillText(t, 0, 0); q.restore(); }, turn1 = !A.bot, Y = A.kind === "eki" ? 33 : 9;
      for (const p of [0, 1]) { const m = p ? -1 : 1, b = A.big[p]; put(String(G.score[p]), (A.kind === "eki" ? 27 : 25) * m, (A.kind === "qamal" ? 0 : Y) * m, 9 * (1 + b * .4), p ? "#8fe6f2" : "#ffb8a4", p && turn1, .92); }
      if (A.kind === "eki") { const t = Math.ceil(G.left), c = t < 11 ? "#ff8a70" : "#fff6dc"; put(String(t), -27, 33, 7, c, false, .92); if (turn1) put(String(t), 27, -33, 7, c, true, .92); if (A.ph === "count" && A.beep > 0 && A.beep < 4) { put(String(A.beep), 0, turn1 ? 10 : 0, 19, "#ffd76a", false, 1); if (turn1) put(String(A.beep), 0, -10, 19, "#ffd76a", true, 1); } }
      else if (A.ph === "aim") { const p = G.turn; q.save(); q.lineWidth = .9 * S; q.strokeStyle = p ? "#8fe6f2" : "#ffd76a"; q.globalAlpha = .55 + (calm ? .2 : .35 * Math.sin(clock * 5)); if (A.kind === "kokpar") for (const b of G.mine(p)) { const [x, y] = at(b.x, b.y); q.beginPath(); q.ellipse(x, y, 9.4 * S, 9.4 * S * K, 0, 0, 6.2832); q.stroke(); } else if (!Object.keys(A.f).length) { const [x, y] = at(0, G.lineY(p)); q.beginPath(); q.ellipse(x, y, 9.4 * S, 9.4 * S * K, 0, 0, 6.2832); q.stroke(); } q.restore(); }
    }
    function draw3(dt) {
      if (!A) return; if (box) { prev3 = 0; } step3(dt); motes(dt); for (const p of [0, 1]) A.big[p] = Math.max(0, A.big[p] - dt * 3); const G = A.G, aims = [], bones1 = [], pr = [], hold = {}; for (const f of Object.values(A.f)) hold[f.p] = f; if (A.ph === "foe") { const e = soft(near(clock - A.t, .8)); hold[G.turn] = { p: G.turn, b: A.b.b, sx: (A.b.x || 0) * near(e * 1.6, 1), ang: A.b.ang, pow: A.b.pow * e }; } if (A.kind === "eki" && A.ai && A.ai.t) { const e = near(clock - A.ai.t, .4); hold[1] = { p: 1, sx: A.ai.x * e, ang: A.ai.ang, pow: A.ai.pow * e }; }
      const live = A.ph === "fly" || A.ph === "play"; for (const b of G.W.B) { if (live || A.ph === "last") roll3(b, dt); let x = b.x, y = b.y, a = b.a, z = (b.h || 0) + (b.z || 0); if (b.ot) { const e = 1 - soft(near(clock - b.ot, .4)); if (e <= 0) b.ot = 0; else { x += b.ox * e; y += b.oy * e; a += b.oa * e; z += Math.sin(e * Math.PI) * 5; } } if (b.sky) { const e = near(clock - b.sky, .5); if (e >= 1) { b.sky = 0; Snd.rock(40); puff(b.x, b.y, 6, 16); } z += (1 - e * e) * 34; }
        const h = hold[b.who]; if (h && h.b === b) { x -= Math.sin(h.ang) * h.pow * 5; y += Math.cos(h.ang) * h.pow * 5; } if (b.sunk) { b.sink = Math.min(1, (b.sink || 0) + dt * 3); x += (b.pit[0] - x) * b.sink; y += (b.pit[1] - y) * b.sink; } if (b.goat) { const i = ((Math.round(a / (Math.PI / 12)) % 12) + 12) % 12, q = b.sink || 0; pr.push({ n: "serke" + i, x, y: y + 2, u: 1.12 * (1 - q * .45), sh: q > .4 ? 0 : 23, al: 1 - q * q * .9, z }); continue; } bones1.push(Object.assign({}, b, { x, y, a, z, sink: b.sunk ? b.sink : 0 })); }
      for (const f of ghosts) { f.fade = near(clock - f.gt, .45); f.z = (f.h || 0) + f.fade * 9; } ghosts = ghosts.filter(f => f.fade < 1);
      if (A.kind !== "kokpar" && A.ph !== "last" && A.ph !== "over") for (const p of [0, 1]) { if (A.kind === "qamal" ? G.turn !== p || !["aim", "think", "foe"].includes(A.ph) : G.hand[p]) continue; const h = hold[p], x = h ? h.sx : A["x" + p] || 0, w = A.kind === "eki" ? near(.35 - G.wait[p], .35) : 1; if (h) A["x" + p] = h.sx; bones1.push({ saka: true, x: x - (h ? Math.sin(h.ang) * h.pow * 5 : 0), y: G.lineY(p) + (h ? Math.cos(h.ang) * h.pow * 5 : 0), a: (h ? h.ang * .6 : 0) + .5, k: 1.2, roll: 9, z: (1 - w) * 14, dye: dyeOf(p), fade: 1 - w }); }
      for (const p in hold) { const h = hold[p]; if (h.pow > 0) { const x = h.b ? h.b.x : h.sx, y = h.b ? h.b.y : G.lineY(+p); aims.push({ x, y, ang: h.ang, pow: h.pow, reach: 22 + 30 * h.pow, spread: spread(h.pow), cur: 0 }); } }
      Art.scene(g, V, bg, { R: 0, bones: bones1.concat(ghosts), aims, props: pr, bricks: G.W.bricks, dust, floats, time: clock, clk: clock, calm, under, shake: jolt ? Math.sin(clock * 90) * jolt * 1.6 * D : 0 }); g.setTransform(1, 0, 0, 1, 0, 0); fence(g, 1); over();
      if (A.ph === "last" && clock - A.t > (party ? Trial.length : .7)) { const id = fx.on.win; if (id && !party && G.over === 0) { party = { id, t: clock, y: 0 }; Trial.length = id === "jorga" ? 3.6 : 2.7; A.t = clock; } else { party = null; finish(); } }
    }
    let prev3 = 0;

    Trial = { first: TrialLevels.FIRST, names: { jana: "Новый год", bazar: "Базар", aral: "Арал" }, length: 2.7, under, over, props, event, trail, hit, card, shut,
      paint: paint3, draw: draw3, quit() { A = null; party = ent = null; menu("home"); }, busy: () => !!(demo || party || ent || sparks.length || tail.length),
      opened() { party = ent = null; sparks = []; tail = []; rang = -9; if (!demo && M.L.duel) { enter(M.L.line * .62); if (M.L.gifts) for (const e of []) e; } },
      fest() { const id = using("win"); if (demo || party || !id || M.over !== "win") return false; party = { id, t: clock }; Trial.length = id === "jorga" ? 3.6 : 2.7; return true; },
      menu(p) { if (p === "home") first1(); else shut(); if (!demo) party = null; A = null; if (demo && mode === "menu") { demo = null; show("goal", true); } show("goal", true); $("hm").hidden = true; home.hidden = p !== "home"; $("tabs").hidden = true; $("btale").hidden = true; $("solo").hidden = true; $("sub").textContent = tr("Пробная страница"); } };
  }
