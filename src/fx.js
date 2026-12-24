    /* ---------- what asyks from the bag buy: how a throw, a hit, a win and the way into a duel look; and the things that stand on the last fields ----------
       It never touches the rules. What is owned the server knows, what is switched on travels with the player */
    const near = (a, b) => Math.max(0, Math.min(1, a / b)), soft = t => t * t * (3 - 2 * t), CARE = Asyk.CARE;
    const el = (t, o = {}, ...k) => { const e = document.createElement(t); for (const n in o) if (n === "text") e.textContent = tr(o[n]); else if (n === "cls") e.className = o[n]; else if (n === "html") e.innerHTML = o[n]; else if (n.startsWith("on")) e[n] = o[n]; else e.setAttribute(n, o[n]); e.append(...k.filter(Boolean)); return e; };
    const WARES = { ushqyn: ["Ұшқын", "За сақа тянется огонь и летят искры"], aiaz: ["Аяз", "Морозный след и снежинки"], qyzgaldaq: ["Қызғалдақ", "След из лепестков степного тюльпана"], altyn: ["Алтын мүйіз", "От удара расходится золотой орнамент"], naizagai: ["Найзағай", "В место удара бьёт молния"],
      bi: ["Алшы", "Сақа встаёт алшы и кружится в лучах"], qyran: ["Қыран", "Беркут уносит сақа в небо"], jorga: ["Қара жорға", "Аташка танцует в кругу"], tulpar: ["Тұлпар", "Перед дуэлью по полю проносится всадник"], aspan: ["Аспаннан", "Сақа падает с неба, земля вздрагивает"] };
    const KINDS4 = { trail: "След за сақа", hit: "Удар", win: "Победа", enter: "Выход в дуэли" }, LONG = { jorga: 3.6 };
    /* the bag: the real one is kept by the server */
    let bag = { n: () => save.purse.bag, own: id => save.purse.owned.includes("fx-" + id), buy: id => Online.buyFx(id), text: "Их дают за задания дня и за победы в дуэлях на кон" };
    let demo = null, sparks = [], tail = [], ents = [], party = null, lastHit = -9, wish2buy = "", busyBuy = false;
    /* whose looks these are: k is the number of a player in the match, 0 is always me when there is no network */
    const mine = () => { const w = Asyk.wear(save.fx); for (const k in w) if (!bag.own(w[k])) delete w[k]; return w; };
    const worn = k => demo ? { [demo.kind]: demo.id } : rep ? rep.friend ? {} : mine() : net ? net.me === k ? mine() : net.view && net.view.p[k] ? Asyk.wear(net.view.p[k].fx) : {} : k ? {} : mine();
    const dye1 = k => !net || k === net.me ? save.dye : Online.dyeOf(k), using = kind => mode === "arc" ? Arc.worn(kind) : M && worn(M.turn)[kind];

    /* ---------- light painted once: round glows of three colours ---------- */
    const glows = {}; function glow(q, x, y, r, rgb, al) { let c = glows[rgb]; if (!c) { c = glows[rgb] = document.createElement("canvas"); c.width = c.height = 96; const p = c.getContext("2d"), l = p.createRadialGradient(48, 48, 0, 48, 48, 48); l.addColorStop(0, `rgba(${rgb},1)`); l.addColorStop(.35, `rgba(${rgb},.45)`); l.addColorStop(1, `rgba(${rgb},0)`); p.fillStyle = l; p.fillRect(0, 0, 96, 96); } q.globalAlpha = al; q.drawImage(c, x - r, y - r, 2 * r, 2 * r); }
    const at = (x, y, z) => [V.cx + x * V.s, V.cy + y * V.s * K - (z || 0) * V.s];

    /* ---------- on the ground, under the asyks ---------- */
    function under(q) {
      const id = tail.length > 1 && tail.id; if (id === "ushqyn" || id === "aiaz") {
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
      if (state === "fly" && saka && mode === "game") { if (!tail.length) tail.id = using("trail"); tail.push([saka.x, saka.y, saka.z || 0, 1]); if (tail.length > 20) tail.shift(); } else if (tail.length) { tail.shift(); if (tail.length) tail.shift(); }
      if (party) feast(); for (const e of ents) entrance(e); if (ents.length) ents = ents.filter(e => clock - e.t <= e.len); if (demo) act();
    }
    /* ---------- a win ---------- */
    const feastOf = (id, dye, y) => ({ id, dye, y: y || 0, t: clock, len: LONG[id] || 2.7 });
    function rays(x, y, R, t) { g.save(); g.globalCompositeOperation = "lighter"; g.translate(x, y); g.scale(1, K); g.rotate(calm ? 0 : t * .5); for (let i = 0; i < 12; i++) { g.rotate(.5236); const l = g.createLinearGradient(0, 0, 0, -R); l.addColorStop(0, "rgba(255,214,110,.42)"); l.addColorStop(1, "rgba(255,190,70,0)"); g.fillStyle = l; g.beginPath(); g.moveTo(0, 0); g.lineTo(-R * .11, -R); g.lineTo(R * .11, -R); g.fill(); } g.restore(); }
    const veil = a => { g.globalAlpha = a; g.fillStyle = "#04121a"; g.fillRect(0, 0, V.w, V.h); g.globalAlpha = 1; };
    function feast() {
      const t = clock - party.t, L = party.len, a = near(t, .35) * near(L - t, .35), [x, y] = at(0, party.y || 0), dye = party.dye; veil(.52 * a);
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
    function entrance(ent) {
      const t = clock - ent.t, y0 = ent.y, dye = ent.dye; if (t > ent.len) { dirty = true; return; } { const q = at(0, y0 + 11.5), w = ent.name ? tr("{0} в игре", ent.name) : tr("Вы в игре"); g.globalAlpha = near(t - .15, .25) * near(ent.len - t, .3); g.font = `800 ${5.2 * V.s}px Unbounded, "Golos Text", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 1.8 * V.s; g.strokeStyle = "rgba(4,16,20,.8)"; g.strokeText(w, q[0], q[1]); g.fillStyle = "#ffd76a"; g.fillText(w, q[0], q[1]); g.globalAlpha = 1; }
      if (ent.id === "tulpar") {
        const u = t / ent.len, W = V.w / V.s / 2 + 24, x = -W + 2 * W * u, p = at(x, y0), n = Math.floor(t * 7.6); Art.shade(g, p[0], p[1], 27 * V.s, 10 * V.s); Art.mover(g, p[0], p[1] - 3 * V.s, 7.4 * V.s, { horse: 1 }, 1, clock, calm); 
        if (!calm && ent.n !== n) { ent.n = n; Snd.rock(26 + (n & 1) * 22); for (let i = 0; i < 5; i++) dust.push({ x: x - 7 - Math.random() * 7, y: y0 + 2 + Math.random() * 3, z: 1, vx: -14 - Math.random() * 16, vy: (Math.random() - .5) * 8, vz: 16 + Math.random() * 18, r: .7 + Math.random() * 1.5, o: .5, l: 1.2, c: ["#d9b988", "#b98f5c"][i & 1] }); }
      } else {
        const f = near(t, .55), z = Math.pow(1 - f, 1.4) * 170, [x, y] = at(0, y0), a = near(ent.len - t, .35); if (f < 1) { g.save(); g.globalCompositeOperation = "lighter"; for (let i = 0; i < 12; i++) glow(g, x, y - (z + i * 7) * V.s, (8 - i * .5) * V.s, i < 4 ? "255,220,150" : "255,120,40", .5 * (1 - i / 12)); g.restore(); } else { if (!ent.hit) { ent.hit = 1; Snd.boom(); jolt = calm ? 0 : 1; for (let i = 0; i < 26 && !calm; i++) { const b = i / 26 * 6.28, s = 24 + Math.random() * 26; dust.push({ x: Math.cos(b) * 5, y: y0 + Math.sin(b) * 5, z: 1, vx: Math.cos(b) * s, vy: Math.sin(b) * s, vz: 14 + Math.random() * 30, q: .5 + Math.random() * 1.1, a: Math.random() * 6, w: (Math.random() - .5) * 20, s: Math.random() * 6, o: 1.6, l: 1.3, c: "#b98a5c", d: "#5b3a22" }); } }
          const e = near(t - .55, .5); g.save(); g.translate(x, y); g.scale(1, K); g.globalAlpha = (1 - e); g.strokeStyle = "#ffe08a"; g.lineWidth = 2.4 * V.s; g.beginPath(); g.arc(0, 0, (6 + 26 * e) * V.s, 0, 6.2832); g.stroke(); g.restore(); g.save(); g.globalCompositeOperation = "lighter"; glow(g, x, y, 22 * V.s, "255,150,60", .6 * (1 - near(t - .55, .9))); g.restore(); }
        g.globalAlpha = a * .8; Art.shade(g, x + V.s, y + V.s, (26 - z * .06) * V.s, (17 - z * .04) * V.s); g.globalAlpha = 1; if (a > .02) { g.globalAlpha = a; Art.bone(g, x, y, V.s, f < 1 && !calm ? t * 22 : .5, f < 1 && !calm ? t * 30 % 12 : 9, 1.9, dye, z / .7); g.globalAlpha = 1; }
      }
    }
    const enter = (id, y, dye, name) => { if (id) ents.push({ id, t: clock, y, dye, name: name || "", len: id === "tulpar" ? 1.9 : 1.7 }); };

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
      const id = using("trail"); if (!id || state !== "fly" || !saka) return false; if (calm || Math.hypot(saka.vx, saka.vy) < 20 || dust.length > 130) return true;
      const j = k => (Math.random() - .5) * k; if (id === "ushqyn") for (let i = 0; i < 2; i++) dust.push({ x: saka.x + j(5), y: saka.y + j(5), z: (saka.z || 0) + 1 + Math.random() * 3, vx: j(16) - saka.vx * .08, vy: j(16) - saka.vy * .08, vz: 18 + Math.random() * 26, r: .22 + Math.random() * .5, o: 1, l: 1, c: ["#fff3b0", "#ffb02e", "#ff5a1f"][Math.floor(Math.random() * 3)] });
      else if (Math.random() < .9) dust.push({ n: id === "aiaz" ? "flake" + (Math.random() < .5 ? 0 : 1) : "petal" + Math.floor(Math.random() * 3), a: Math.random() * 6, w: j(9), x: saka.x + j(8), y: saka.y + j(7), z: (saka.z || 0) + 2 + Math.random() * 4, vx: j(12) + saka.vx * .05, vy: j(12) + saka.vy * .05, vz: 16 + Math.random() * 18, r: id === "aiaz" ? .5 + Math.random() * .45 : .85 + Math.random() * .6, o: 1.8, l: 1.25 }); return true;
    }
    function hit(e) { const id = using("hit"); if (!id || e.v < 45 || clock - lastHit < (id === "altyn" ? .8 : .35)) return; lastHit = clock; sparks.push({ id, x: e.x, y: e.y, t: clock, s: Math.floor(Math.random() * 1e6) + 5 }); if (id === "naizagai") { Snd.boom(); if (!calm) jolt = .7; } else Snd.bonus(); }

    /* ---------- a look before buying: the real throw on the felt, then back to the shop ---------- */
    const DEMO = { name: "Посмотреть", tip: "Посмотреть", place: "felt", curl: true, R: 33, line: 80, need: 9, throws: 5, set: [[-12, 2], [0, -4], [12, 2], [-6, -14], [6, -14], [0, 10]] };
    function look(kind, id) { shut(); show("sheet", false); demo = { kind, id, t: clock, step: 0 }; tail = []; sparks = []; open(DEMO, tr(WARES[id][0])); show("goal", false); show("again", false); turn(); state = "demo"; demo.t = clock; for (const b of ["left", "right", "lob", "curl", "kind"]) show(b, false); $("say").classList.remove("on"); }
    function act() {
      const t = clock - demo.t, k = demo.kind; if (demo.step === 0 && t > .5) { demo.step = 1; if (k === "win") { saka = null; party = feastOf(demo.id, save.dye); } else if (k === "enter") { enter(demo.id, 30, save.dye); demo.len = ents[0].len + .4; } else shoot(.02, .92, 0, 0); demo.t = clock; return; }
      if (demo.step === 1 && (k === "enter" ? t > demo.len : k === "win" ? t > party.len : (state === "aim" || state === "wait" || t > 6))) { demo.step = 2; party = null; demo.t = clock; state = "demo"; for (const b of ["left", "right", "lob", "curl", "kind"]) show(b, false); $("say").classList.remove("on"); }
      if (demo.step === 2 && t > .5) endDemo();
    }
    function endDemo() { demo = party = null; ents = []; show("goal", true); menu("home"); if (Online) sheet("dyes"); shop(); }

    /* ---------- cards ---------- */
    let box = null; const card = () => !!box, shut = () => { if (!box) return false; box.remove(); box = null; settle(); return true; };
    function panel(title, kids) { shut(); const x = el("button", { cls: "ic", "aria-label": tr("Закрыть"), html: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', onclick: () => { Snd.tap(); shut(); } }); box = el("div", { cls: "veil", id: "trv", onclick: e => { if (e.target === box) shut(); } }, el("div", { cls: "card" }, el("header", {}, el("h2", { text: title }), x), ...kids)); app.append(box); settle(); x.focus({ preventScroll: true }); }
    const asyks = n => `${n} ${plural(n, "асык", "асыка", "асыков")}`;
    function shop() {
      const top = box ? box.scrollTop : 0, on1 = mine(), kids = [el("div", { cls: "tbag" }, el("i", {}), el("span", {}, el("b", { text: "" }), el("small", { text: bag.text })))]; kids[0].querySelector("b").textContent = asyks(bag.n());
      const tell = t => { $("trn").textContent = tr(t); };
      for (const k in KINDS4) { kids.push(el("h3", { text: KINDS4[k] })); for (const id in Asyk.FX) if (Asyk.FX[id][0] === k) { const cost = Asyk.FX[id][1], [name, text] = WARES[id], own = bag.own(id), on = on1[k] === id, b = el("button", { cls: "soft" + (on ? " on" : "") });
        b.textContent = own ? tr(on ? "Включено" : "Включить") : wish2buy === id ? tr("Купить?") : String(cost); if (!own && wish2buy !== id) b.prepend(el("i", { "aria-hidden": "true" })); if (own) b.setAttribute("aria-pressed", String(on)); else b.setAttribute("aria-label", tr(wish2buy === id ? "Купить {0} за {1}?" : "{0}, цена: {1}", tr(name), asyks(cost)));
        b.onclick = async () => { Snd.tap(); if (busyBuy) return; if (own) { save.fx = Object.assign({}, on1); if (on) delete save.fx[k]; else save.fx[k] = id; keep(); if (Online) Online.saved(); return shop(); }
          if (bag.n() - cost < CARE) { wish2buy = ""; shop(); return void ($("trn").textContent = tr("Не хватает: в мешочке всегда остаётся {0} для игры на кон", asyks(CARE))); } if (wish2buy !== id) { wish2buy = id; return shop(); }
          busyBuy = true; b.disabled = true; let bad = ""; try { bad = await bag.buy(id); } finally { busyBuy = false; } wish2buy = ""; if (!bad) { save.fx = Object.assign({}, save.fx, { [k]: id }); keep(); Snd.bonus(); if (Online) Online.saved(); } if (!box || !$("trn")) return; shop(); if (bad) tell(bad); };
        kids.push(el("div", { cls: "ware" }, el("span", {}, el("b", { text: name }), el("small", { text })), el("button", { cls: "eye", "aria-label": tr("Посмотреть: {0}", tr(name)), html: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>', onclick: () => { Snd.wake(); Snd.tap(); look(k, id); } }), b)); } }
      kids.push(el("p", { id: "trn", role: "status", text: "Треугольник показывает анимацию до покупки. На бросок и удар она не влияет, в дуэли её видит и соперник." })); if (bag.extra) kids.push(bag.extra()); panel("Анимации за асыки", kids); box.scrollTop = top;
    }
    /* the way to it from the collection */
    const shopRow = D => { const n = Object.keys(Asyk.FX).filter(bag.own).length; D.append(el("button", { cls: "boxb fxb", onclick: () => { press1(); wish2buy = ""; shop(); } }, el("i", { cls: "fxi", "aria-hidden": "true" }), el("span", {}, el("b", { text: "Анимации" }), el("small", { text: tr("След, удар, победа и выход. Собрано {0} из {1}", n, Object.keys(Asyk.FX).length) })))); };

    Fx = { under, over, props, event, trail, hit, card, shut, shop, shopRow, look: () => !!demo, length: 0, busy: () => !!(demo || party || ents.length || sparks.length || tail.length),
      /* a match has just been laid out: whoever has bought it comes in with a show, but not when somebody returns into a running game */
      opened() { party = null; ents = []; sparks = []; tail = []; rang = -9; if (demo || !M.L.duel || rep || net && !(net.view && !net.view.shots.length)) return; const y = M.L.line * .62, far = -M.L.R * .5;
        if (!net) return enter(mine().enter, y, save.dye); for (const k of [0, 1]) { const me1 = net.watch ? !k : k === net.me; enter(worn(k).enter, me1 ? y : far, dye1(k), k === net.me ? "" : net.view.p[k].name); } },
      /* the winner's own way to rejoice, before the card with the result */
      fest() { if (demo || party) return false; const w = M.over === "win" ? 0 : 1, id = net || !w ? worn(w).win : ""; if (!id) return false; party = feastOf(id, dye1(w)); Fx.length = party.len; return true; },
      menu() { shut(); party = null; ents = []; if (demo) { demo = null; show("goal", true); } } };
