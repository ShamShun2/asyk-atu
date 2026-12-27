/* Асық ату: everything that is painted on the canvas. Knows nothing about rules. */
(function (root) {
  "use strict";
  const { LANDS, brush } = (typeof module !== "undefined" ? require("./lands.js") : root).Lands;
  const K = .84, TAU = Math.PI * 2;                  // K: the field is seen from above at an angle
  const UNIT = .44;                                  // sprite units -> field units
  const DYES = { bone: null, red: "#bf2415", blue: "#2bbfdc", violet: "#8d55d8", green: "#58b83e", gold: "#f2ac22",
    silver: ["#e6f1ff", "#7d97bd", "#2c4470"], dawn: ["#ffd24a", "#f0452f", "#6a2bb0"], aurora: ["#7dffc8", "#17a7c9", "#7a35e0"],
    /* from the collection: [body, ornament, which one]: 0 ирек, a zigzag; 1 қошқар мүйіз, the ram's horn; 2 жұлдызша, a star */
    irek: { c: "#dc3122", o: "#ffd35a", m: 0 }, muiiz: { c: "#14948c", o: "#fff0cf", m: 1 }, jailaus: { c: "#4f9f3a", o: "#fff3c4", m: 0 }, juldyz: { c: "#3a3f9e", o: "#e8efff", m: 2 }, qyran: { c: "#33302f", o: "#ffc845", m: 1 }, hansaqa: { c: "#ffc02c", o: "#a5121f", m: 1 },
    /* from the chest. The body may run from one colour into another */
    jusan: { c: "#a9b98f", o: "#4d5f3a", m: 0 }, tobylgy: { c: "#7d2b2c", o: "#ffd9a8", m: 2 }, shyrganaq: { c: "#f5871f", o: "#fff6e0", m: 1 }, boztorgai: { c: "#b08a5e", o: "#4a2f1a", m: 1 }, kokjiek: { c: ["#bfe9ff", "#4f9fe0", "#25408f"], o: "#17276b", m: 0 },
    muztau: { c: ["#ffffff", "#a5e4ff", "#3f86c9"], o: "#1f5f9e", m: 1 }, qyzgaldaq: { c: ["#ffd23f", "#f0382c", "#3f9a3c"], o: "#5a0f14", m: 2 }, naizagai: { c: ["#6a3fd0", "#2b1c5e", "#140c30"], o: "#ffef6a", m: 0 }, tolqyn: { c: ["#e9dcae", "#2fb7bd", "#155a86"], o: "#0c3c62", m: 0 },
    jalyn: { c: ["#ffd84a", "#f2431f", "#3a0a08"], o: "#4a0c08", m: 1 }, samuryq: { c: ["#ffe27a", "#19b8a6", "#6a35c9"], o: "#38125f", m: 2 }, altynadam: { c: ["#fff3b0", "#ffc226", "#c07a08"], o: "#0f8f8a", m: 1 },
    boom: { c: ["#ffd23f", "#ff4a2a", "#a3121f"], o: "#fff6c8", m: 0 }, shade: "#3a3550", p1: "#ff6a78", p2: "#5ab0ff", t1: "#35c7d6", t2: "#ff7ac2", t3: "#8fd94a", t4: "#ff9a35", t5: "#a78bff",      // a cracker, and pairs of twins
    white: "#ffffff", dust9: "#8b8e9c", sirek: { c: null, o: "#c9281c", m: 0 }, smuiiz: { c: null, o: "#1c62b8", m: 1 }, sjuldyz: { c: "#fff4da", o: "#c98500", m: 2 }, sqara: { c: "#7a4a2a", o: "#ffe9bd", m: 2 },
    /* bronze under a green crust, a large argali bone gone brown with age, one with lead poured in, one with a carved sign */
    qola: { c: ["#e8a244", "#6b9a74", "#2f7a66"], u: "#f0a03a", a: .9 }, qulja: { c: "#c98f55", k: 1.07 }, qorgasyn: { c: null, o: "#8f9aa6", m: 4 }, tanba: { c: "#c9b07c", o: "#3b1d0c", m: 3 } };      // the last three are rare: light runs over them from top to bottom
  /* made of something else through and through: each has a sheet of its own, loaded when it is first seen. c: the paint of the bone until then */
  Object.assign(DYES, { shyrsha: { x: 1, c: "#d0201c" }, zerger: { x: 1, c: "#aeb6c4" }, barys: { x: 1, c: "#d9d4c8" }, janartau: { x: 1, c: "#d2451c" }, aidahar: { x: 1, c: "#1f8a4c" }, kiiz: { x: 1, c: "#e4d8c4" }, muz: { x: 1, c: "#7cc8ee" }, kariptas: { x: 1, c: "#ee8420" }, kese: { x: 1, c: "#eef2fb" },
    sauran: { x: 1, c: "#5f9c98" }, tengri: { x: 1, c: "#d0705c" }, kolenke: { x: 1, c: "#e09a3a" }, qobyz: { x: 1, c: "#7a3f1c" }, injy: { x: 1, c: "#dcd3ee" }, neon: { x: 1, c: "#4a2a86" }, graffiti: { x: 1, c: "#c8589a" }, baursaq: { x: 1, c: "#dc9638" }, sen: { x: 1, c: "#a9cbe4" }, disko: { x: 1, c: "#8f93b8" },
    /* the lights of the sky, for stars won on the levels */
    sholpan: { x: 1, c: "#d8553f" }, temirqazyq: { x: 1, c: "#5b6884" }, jetiqar: { x: 1, c: "#16245e" }, urker: { x: 1, c: "#2a63bd" }, qusjoly: { x: 1, c: "#4b3390" }, kun: { x: 1, c: "#ee8a1c" },
    /* the prize for the seven treasures */
    qazyna: { x: 1, c: "#1f8f8c" } });
  const SKINS = ["zerger", "barys", "janartau", "aidahar", "kiiz", "muz", "kariptas", "kese", "shyrsha", "sauran", "tengri", "kolenke", "qobyz", "injy", "neon", "graffiti", "baursaq", "sen", "disko", "sholpan", "temirqazyq", "jetiqar", "urker", "qusjoly", "kun", "qazyna"], POSES = ["buk", "alshy", "shik", "taike"];
  const IVORY = "#f8ecd0";
  let mk, img, meta, shadow, more, coming = {};
  /* asks for one more sheet, once; after a failure again in a while */
  const want = (n, then) => { if (!more || coming[n]) return; coming[n] = 1; more(n).then(i => { img[n] = i; then && then(); }, () => { setTimeout(() => { coming[n] = 0; cells = {}; }, 8000); }); };

  function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  /* mkCanvas(w,h) and loaded images come from outside, so node can paint too */
  function init(mkCanvas, images, atlasMeta, ornaments) {      // ornaments: loads the sheet of ornaments when it isn't among the images
    mk = mkCanvas; img = images; meta = atlasMeta; more = ornaments;
    shadow = mk(128, 128); const g = shadow.getContext("2d"), r = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    r.addColorStop(0, "rgba(0,0,0,.85)"); r.addColorStop(.45, "rgba(0,0,0,.5)"); r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  }
  /* What stands and runs on the fields: one sheet of pictures made with the same light as the asyks. pics[name] = [x, y, w, h, width in units, ox, oy]: the point of the ground
     where a thing stands lies ox, oy units away from the middle of its picture. put() draws it with u px per unit. Until the sheet has come, the simple drawings below stand in */
  let sheet = null, pics = {}, from = {}; const things = (i, m, more) => { if (more) { for (const n in m) { pics[n] = m[n]; from[n] = i; } } else { sheet = i; pics = Object.assign({}, m); from = {}; } }, has = n => !!(sheet && pics[n]);      // more: a second sheet beside the first
  function put(g, n, x, y, u, ky, flip) {
    const p = pics[n], sheet = from[n] || things.main(), w = p[4] * u, h = w * p[3] / p[2] / (ky || 1), oy = p[6] * u / (ky || 1); if (flip) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(sheet, p[0], p[1], p[2], p[3], p[5] * u - w / 2, -oy - h / 2, w, h); g.restore(); } else g.drawImage(sheet, p[0], p[1], p[2], p[3], x + p[5] * u - w / 2, y - oy - h / 2, w, h);
  }
  things.main = () => sheet;
  /* the same picture turned by a, lying on the ground when ky is given */
  function turn(g, n, x, y, u, a, ky) { const p = pics[n], w = p[4] * u, h = w * p[3] / p[2]; g.save(); g.translate(x, y); if (ky) g.scale(1, ky); g.rotate(a); g.drawImage(from[n] || sheet, p[0], p[1], p[2], p[3], p[5] * u - w / 2, -p[6] * u - h / 2, w, h); g.restore(); }
  const some = (x, y, n) => Math.abs(Math.round(x * 7.3 + y * 3.1)) % n;      // which of several pictures: the same one every time for the same place
  /* the colour goes over the bone without its own yellow, or blue would turn green; pores, cracks and grain show through */
  function dyed(src, color) {
    const w = src.width, h = src.height, c = mk(w, h), g = c.getContext("2d"), many = Array.isArray(color);
    g.drawImage(src, 0, 0); g.globalCompositeOperation = "saturation"; g.globalAlpha = .82; g.fillStyle = "#808080"; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = "multiply";
    if (many) { const l = g.createLinearGradient(0, h * .2, 0, h * .8); color.forEach((q, i) => l.addColorStop(i / 2, q)); g.fillStyle = l; } else g.fillStyle = color;
    g.fillRect(0, 0, w, h); g.globalCompositeOperation = "color-dodge"; g.fillStyle = "#1c1c1c"; g.fillRect(0, 0, w, h);
    if (color === "#ffffff") { g.globalCompositeOperation = "source-over"; g.globalAlpha = .34; g.fillStyle = "#f4f8ff"; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }      // the white asyk: colder and lighter than the others
    g.globalCompositeOperation = "destination-in"; g.drawImage(src, 0, 0); return c;
  }
  /* A painted bone. The paint is cut by the first mask (it is rubbed off the ridges), an ornament by its own mask and by the first one too. Both are pictures whose alpha is the mask.
     d.c: the paint, none for a bare bone; d.o, d.m: the ornament and which one; d.u: what shows under the paint in place of bone; d.a: how much the paint covers */
  function painted(src, d, wear, orn) {
    const w = src.width, h = src.height, c = mk(w, h), g = c.getContext("2d"), over = (color, ...by) => { const t = dyed(src, color), q = t.getContext("2d"); q.globalCompositeOperation = "destination-in"; q.imageSmoothingQuality = "high"; for (const m of by) if (m) q.drawImage(m[0], m[1], m[2], m[3], m[4], 0, 0, w, h); g.globalAlpha = color === d.c && d.a || 1; g.drawImage(t, 0, 0); g.globalAlpha = 1; };
    g.drawImage(d.u ? dyed(src, d.u) : src, 0, 0); if (d.c) over(d.c, d.c === "#ffffff" ? 0 : wear); if (d.o && orn) over(d.o, orn, wear); return c;
  }
  const look = dye => { const d = DYES[dye] || DYES.red; return d.o || d.c ? d : { c: d }; };
  const cut = (i, x, y, w, h) => { const c = mk(w, h); c.getContext("2d").drawImage(i, x, y, w, h, 0, 0, w, h); return c; };
  /* one coloured cell of the sheet, made when a bone first lies that way: the whole sheet in every colour would take too much memory.
     The large sheets come after the game has opened (see sheets); until then the bone is a little softer and has no ornament */
  let cells = {}, made = 0;
  function cell(dye, yaw, roll) {
    const l = cells[dye] || (cells[dye] = []), k = roll * meta.yaw + yaw; if (l[k]) return l[k];
    const at = (i, part) => { const q = i.width / meta.cols; return [i, k % meta.cols * q, Math.floor(k / meta.cols) * q + (part || 0) * q * meta.rows, q, q]; }, d = look(dye), m = img.m_atlas; made++;
    if (d.x) { const x = img["x_" + dye]; if (x) return l[k] = cut(...at(x)); want("x_" + dye, () => { delete cells[dye]; }); }
    if (d.o && !m) want("m_atlas", () => { cells = {}; made = 0; });
    return l[k] = painted(cut(...at(img.atlas)), d, img.w_atlas && at(img.w_atlas), d.o && m && at(m, d.m));
  }
  function sheets(atlas, wear) { img.atlas = atlas; if (wear) img.w_atlas = wear; cells = {}; made = 0; }
  const trim = () => { if (made > 260) { cells = {}; made = 0; } };
  /* a large picture of one bone; with a size it is coloured already small, which is six times less work for the collection */
  const bigs = {}, big = (name, dye, size) => {
    const i = img[name]; if (dye === "bone") return i; const k = name + dye + (size || ""), d = look(dye), m = img["m_" + name], q = m.width; if (bigs[k]) return bigs[k];
    if (d.x) { const S = img.skins; if (S) { const w = S.width / 4, c = cut(S, POSES.indexOf(name) * w, SKINS.indexOf(dye) * w, w, w); return bigs[k] = c; } want("skins"); return painted(i, { c: d.c }, [m, 0, 0, q, q]); }
    let src = i; if (size && size < i.width) { src = mk(size, size); const g = src.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(i, 0, 0, size, size); }
    return bigs[k] = painted(src, d, [m, 0, 0, q, q], d.o && m.height > q && [m, 0, q * (d.m + 1), q, q]);
  };

  /* One bone. x,y in screen px, s = px per field unit. */
  function bone(g, x, y, s, a, roll, k, dye, z) {
    const n = meta.yaw, st = TAU / n, yi = Math.round(a / st), rem = a - yi * st, yy = ((yi % n) + n) % n;
    const rr = ((Math.round(roll) % meta.roll) + meta.roll) % meta.roll, e = UNIT * k * s * ((DYES[dye] || 0).k || 1), w = meta.span * e, top = -w / 2 - meta.oy * e;
    g.save(); g.translate(x, y - (z || 0) * s * .7); g.scale(1, K); g.rotate(rem); g.scale(1, 1 / K);
    if (dye === "bone" || !dye) { const c = img.atlas.width / meta.cols, q = rr * n + yy; g.drawImage(img.atlas, q % meta.cols * c, Math.floor(q / meta.cols) * c, c, c, -w / 2, top, w, w); } else g.drawImage(cell(dye, yy, rr), -w / 2, top, w, w); g.restore();
  }
  function boneShadow(g, x, y, s, a, k, z) {
    const h = z || 0;
    g.save(); g.translate(x + (1.3 + h * .55) * s * k, y + (1.0 + h * .3) * s * k); g.scale(1, K); g.rotate(a);
    g.globalAlpha = .62 / (1 + h * .12); const w = (19 + h) * s * k, d = (13.5 + h) * s * k; g.drawImage(shadow, -w / 2, -d / 2, w, d);
    g.globalAlpha = .75 / (1 + h * .6); g.drawImage(shadow, -7.4 * s * k, -4.8 * s * k, 14.8 * s * k, 9.6 * s * k); g.restore();
  }

  /* қошқар мүйіз, the ram's horn, drawn pointing up, about 12 wide */
  function horn(g) {
    g.beginPath(); g.moveTo(0, 4.6); g.lineTo(0, -.6);
    for (const m of [-1, 1]) { g.moveTo(0, 1.2); g.bezierCurveTo(m * .4, -4.6, m * 5.8, -5.2, m * 5.6, -1.2); g.bezierCurveTo(m * 5.5, 1.5, m * 2.5, 1.5, m * 2.7, -.8); }
    g.stroke();
  }
  function lozenge(g, r) { g.beginPath(); g.moveTo(0, -r * 1.5); g.lineTo(r, 0); g.lineTo(0, r * 1.5); g.lineTo(-r, 0); g.fill(); }

  const SKY = {
    felt:   { a: "#176b69", b: "#0c4448", c: "#041d22", grain: "#bff3e6" },
    steppe: { a: "#a8683c", b: "#6b3a25", c: "#1d0f10", grain: "#ffd9a8" },
    ice:    { a: "#5aa9c9", b: "#235f8a", c: "#07203c", grain: "#ffffff" },
    jailau: { a: "#7fb24f", b: "#3c7a3c", c: "#0b2716", grain: "#d9f59a" },
    sand:   { a: "#efc27c", b: "#c08a4a", c: "#4a2a17", grain: "#fff0c4" },
    night:  { a: "#5a5490", b: "#2b2a63", c: "#090a22", grain: "#b9b4ff" },
    charyn: { a: "#d98d55", b: "#a4512f", c: "#2b0f12", grain: "#ffd2a0" },
    caspi:  { a: "#dcc592", b: "#a78d62", c: "#1b4a5c", grain: "#fff3d0" },
    baikonur: { a: "#77849a", b: "#3d475d", c: "#090c1a", grain: "#dfe8ff" },
    altai:  { a: "#6fa093", b: "#2f5d63", c: "#0a1f2b", grain: "#d9f2ff" },
    burkit: { a: "#d9b765", b: "#8f7333", c: "#2a1e0e", grain: "#fff0c0" },
    nauryz: { a: "#a03c7a", b: "#5c1d56", c: "#1d0820", grain: "#ffd9ee" },
  };

  const hearth = (v, R) => [Math.max(11 * v.s, v.cx - 27.5 * v.s), v.cy + (R + 14) * v.s * K];      // where the fire burns: below the circle and aside, clear of the counters and of the way of the сақа
  /* view: {w,h,s,cx,cy} in px (already multiplied by the pixel ratio) */
  function ground(place, view, R, rocks, lineY, extra) {
    const X = extra || {}, whole = R;      // rings: several circles in place of the one in the middle
    const LA = LANDS[place], cloth = place === "felt" || place === "nauryz" || !!(LA && LA.cloth), { w, h, s, cx, cy } = view, c = mk(w, h), g = c.getContext("2d"), P = LA ? LA.sky : SKY[place], rnd = rng(77);
    const far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
    let q = g.createRadialGradient(cx, cy + 8 * s, 5 * s, cx, cy + 8 * s, far * 1.02);
    q.addColorStop(0, P.a); q.addColorStop(.42, P.b); q.addColorStop(1, P.c); if (!X.only) { g.fillStyle = q; g.fillRect(0, 0, w, h); }
    const X0 = -cx / s, X1 = (w - cx) / s, Y0 = -cy / s / K, Y1 = (h - cy) / s / K;
    const at = f => { g.save(); g.translate(cx, cy); g.scale(s, s * K); f(); g.restore(); };
    const area = (X1 - X0) * (Y1 - Y0);

    const env = { X0, X1, Y0, Y1, R, area, rnd, has, pic: (n, x, y, u, sh, flip) => { if (!has(n)) return false; if (sh) env.shade(x + sh * .1, y, sh); g.globalAlpha = 1; put(g, n, x, y, u, K, flip); return true; }, shade: (x, y, q) => { g.globalAlpha = .85; g.drawImage(shadow, x - q * .85, y - q * .4, q * 2.1, q * .95); g.globalAlpha = 1; }, tree: (n, x, y, h) => { const two = has(n + 0); if (!two && !has(n)) return false; env.shade(x + h * .14, y, h * .5); put(g, n + (two ? rnd() < .5 ? 1 : 0 : ""), x, y, h / 25, K); return true; }, clay: (x, y, u) => has("brick0") && (put(g, "bricksh", x, y, u, K), put(g, "brick" + some(x * 9, y * 9, 3), x, y, u, K), true) }, T = LA && brush(g, env);
    if (X.only) { if (X.only < 2) { if (LA && LA.isle) at(() => LA.isle(g, env, T)); return c; } } else at(() => {                                       // surface texture
      g.lineCap = "round";
      if (cloth) {
        for (let i = 0; i < area * .55; i++) {
          const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), a = rnd() * TAU, l = .8 + rnd() * 2.4;
          g.strokeStyle = rnd() < .5 ? P.grain : place === "felt" ? "#00191c" : "#1a0418"; g.globalAlpha = .035 + rnd() * .06; g.lineWidth = .16 + rnd() * .2;
          g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .6 + rnd() - .5, y + Math.sin(a) * l * .6 + rnd() - .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
        }
        if (LA) { g.lineJoin = "round"; LA.under(g, env, T); }
      } else if (LA) { g.lineJoin = "round"; LA.under(g, env, T); } else if (place === "jailau") {
        for (let i = 0; i < area * .8; i++) {          // short grass, combed a little by the wind
          const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), l = 1 + rnd() * 2.2; g.strokeStyle = ["#d9f59a", "#17451f", "#a9d668", "#0f3a1b"][i % 4]; g.globalAlpha = .1 + rnd() * .16; g.lineWidth = .2 + rnd() * .2;
          g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + .2, y - l * .6, x + .5 + rnd() * .7, y - l); g.stroke();
        }
      } else if (place === "altai") {
        for (let i = 0; i < area * .5; i++) {          // moss and short grass between flat stones
          const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), l = .7 + rnd() * 1.5; g.strokeStyle = ["#bfe3cf", "#123a3c", "#8cc0a4", "#0f2f38"][i % 4]; g.globalAlpha = .1 + rnd() * .14; g.lineWidth = .2 + rnd() * .25; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - .1, y - l * .6, x + (rnd() - .5), y - l); g.stroke();
        }
        for (let i = 0; i < area * .035; i++) { const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), q = .4 + rnd() * rnd() * 2; g.globalAlpha = .3; g.fillStyle = "#07202a"; g.beginPath(); g.ellipse(x + q * .3, y + q * .35, q, q * .7, 0, 0, TAU); g.fill(); g.globalAlpha = .42; g.fillStyle = rnd() < .5 ? "#a9c2bd" : "#5f7f80"; g.beginPath(); g.ellipse(x, y, q, q * .7, rnd() * 3, 0, TAU); g.fill(); }
        const base = -R - 17;                          // the range beyond the field: a far ridge, a near one with snow, larches at the foot
        for (const [low, high, col, dark, snow, step] of [[9, 25, "#6b9aa6", "#547f8d", "#f2fbff", 21], [2, 14, "#2b5c66", "#1c4650", "#dceff5", 17]]) {
          const top = []; for (let x = X0 - 10; x < X1 + step; x += step * (.7 + rnd() * .5)) top.push([x, base - low - (high - low) * (.55 + rnd() * .45), step * (.62 + rnd() * .25)]);
          for (const [x, y, q] of top) {                // a lit side, a shaded side, a ragged cap of snow
            const e = base + 2, a = (e - y) * .34; g.globalAlpha = 1; g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.lineTo(x - q, e); g.lineTo(x + q, e); g.fill(); g.fillStyle = dark; g.beginPath(); g.moveTo(x, y); g.lineTo(x + q, e); g.lineTo(x + q * .12, e); g.lineTo(x - q * .1, y + (e - y) * .5); g.fill();
            const u = q * .34; g.fillStyle = snow; g.beginPath(); g.moveTo(x, y); g.lineTo(x - u, y + a); g.lineTo(x - u * .5, y + a * .72); g.lineTo(x - u * .1, y + a * 1.2); g.lineTo(x + u * .35, y + a * .7); g.lineTo(x + u, y + a); g.fill(); g.globalAlpha = .28; g.fillStyle = dark; g.beginPath(); g.moveTo(x, y); g.lineTo(x + u, y + a); g.lineTo(x + u * .35, y + a * .7); g.lineTo(x + u * .1, y + a); g.fill();
          }
        }
        const haze = g.createLinearGradient(0, base - 12, 0, base + 7); haze.addColorStop(0, "rgba(215,240,245,0)"); haze.addColorStop(.7, "rgba(215,240,245,.42)"); haze.addColorStop(1, "rgba(215,240,245,0)"); g.globalAlpha = 1; g.fillStyle = haze; g.fillRect(X0, base - 12, X1 - X0, 19);
      } else if (place === "burkit") {
        for (let i = 0; i < area * .75; i++) {         // feather grass, all of it leaning with the wind
          const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), l = 1.4 + rnd() * 2.8; g.strokeStyle = ["#fff0c0", "#5b4217", "#e9cd84", "#3d2b10"][i % 4]; g.globalAlpha = .1 + rnd() * .16; g.lineWidth = .18 + rnd() * .24; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + .3, y - l * .7, x + l * .75, y - l); g.stroke();
        }
      } else if (place === "sand") {
        for (let i = 0; i < 40; i++) {                 // soft dunes
          const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), r = 12 + rnd() * 26, e = g.createRadialGradient(x, y, 0, x, y, r), l = i % 2 ? "255,240,196" : "110,62,26"; e.addColorStop(0, `rgba(${l},.16)`); e.addColorStop(1, `rgba(${l},0)`); g.fillStyle = e; g.fillRect(x - r, y - r, 2 * r, 2 * r);
        }
        for (let i = 0; i < area * .012; i++) {        // short crescents left by the wind
          const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), l = 3 + rnd() * 6; for (const [dy, col, al] of [[.55, "#6b3f1c", .16], [0, "#fff3d0", .2]]) { g.strokeStyle = col; g.globalAlpha = al; g.lineWidth = .5; g.beginPath(); g.moveTo(x - l, y + dy); g.quadraticCurveTo(x, y - 1.7 + dy, x + l, y + dy); g.stroke(); }
        }
        for (let i = 0; i < area * .9; i++) { g.globalAlpha = .1 + rnd() * .2; g.fillStyle = rnd() < .5 ? "#fff4d2" : "#7a4a22"; g.beginPath(); g.arc(X0 + rnd() * (X1 - X0), Y0 + rnd() * (Y1 - Y0), .08 + rnd() * .2, 0, TAU); g.fill(); }
      } else if (place === "steppe" || place === "night") {
        for (let i = 0; i < area * .12; i++) {
          const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), r = .15 + rnd() * rnd() * 1.1;
          g.globalAlpha = .28; g.fillStyle = place === "night" ? "#070720" : "#1c0c0a"; g.beginPath(); g.ellipse(x + r * .4, y + r * .4, r, r * .8, 0, 0, TAU); g.fill();
          g.globalAlpha = .2 + rnd() * .25; g.fillStyle = rnd() < .5 ? (place === "night" ? "#8d86c9" : "#d39b68") : (place === "night" ? "#4b478a" : "#8b5638"); g.beginPath(); g.ellipse(x, y, r, r * .8, 0, 0, TAU); g.fill();
        }
        for (let i = 0; i < 26; i++) {                 // dry ripples
          const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), l = 8 + rnd() * 26; g.globalAlpha = .1; g.lineWidth = .5 + rnd();
          g.strokeStyle = rnd() < .5 ? (place === "night" ? "#a8a2ee" : "#ffcf9a") : "#120a1a"; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y - 2, x + l * .6, y + 2, x + l, y - 1); g.stroke();
        }
      } else if (place === "charyn") {
        for (let y = Y0 - 6; y < Y1 + 6; y += 2.6 + rnd() * 3.4) {      // layers of red stone
          const am = .8 + rnd() * 1.6, ph = rnd() * 6; g.globalAlpha = .1 + rnd() * .16; g.lineWidth = .5 + rnd() * 1.5; g.strokeStyle = ["#ffd9a8", "#5b1f17", "#f0a262", "#3d1412"][Math.floor(rnd() * 4)];
          g.beginPath(); for (let x = X0; x <= X1 + 4; x += 4) g.lineTo(x, y + Math.sin(x * .07 + ph) * am + Math.sin(x * .19 + ph * 2) * am * .35); g.stroke();
        }
        for (let i = 0; i < area * .1; i++) { const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), q = .15 + rnd() * rnd() * 1; g.globalAlpha = .3; g.fillStyle = "#2a0d0c"; g.beginPath(); g.ellipse(x + q * .4, y + q * .4, q, q * .8, 0, 0, TAU); g.fill(); g.globalAlpha = .4; g.fillStyle = rnd() < .5 ? "#f2b27c" : "#8f4028"; g.beginPath(); g.ellipse(x, y, q, q * .8, 0, 0, TAU); g.fill(); }
      } else if (place === "caspi") {
        for (let i = 0; i < area * .02; i++) {         // ripples the water left in the sand
          const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), l = 4 + rnd() * 9; for (const [dy, col, al] of [[.6, "#5c4a2c", .16], [0, "#fff6dc", .24]]) { g.strokeStyle = col; g.globalAlpha = al; g.lineWidth = .5; g.beginPath(); g.moveTo(x - l, y + dy); g.bezierCurveTo(x - l * .3, y - 1.5 + dy, x + l * .3, y + 1.5 + dy, x + l, y + dy); g.stroke(); }
        }
        for (let i = 0; i < area * .5; i++) { g.globalAlpha = .1 + rnd() * .2; g.fillStyle = rnd() < .5 ? "#fff6dc" : "#6b5732"; g.beginPath(); g.arc(X0 + rnd() * (X1 - X0), Y0 + rnd() * (Y1 - Y0), .08 + rnd() * .2, 0, TAU); g.fill(); }
        const shore = -R - 5, edge = (d, a) => { g.beginPath(); g.moveTo(X0 - 5, Y0 - 5); g.lineTo(X0 - 5, shore + d); for (let x = X0 - 5; x <= X1 + 6; x += 3) g.lineTo(x, shore + d + Math.sin(x * .09 + d) * a + Math.sin(x * .23) * a * .4 + x * x * .0035); g.lineTo(X1 + 6, Y0 - 5); g.closePath(); };
        const sea = g.createLinearGradient(0, shore + 4, 0, Y0); sea.addColorStop(0, "#6fd0c8"); sea.addColorStop(.35, "#2b93a8"); sea.addColorStop(1, "#0f4a74");
        g.globalAlpha = .28; g.fillStyle = "#4b3a20"; edge(5, 1.5); g.fill(); g.globalAlpha = 1; g.fillStyle = "#f4fffb"; edge(1.3, 1.5); g.fill(); g.fillStyle = sea; edge(0, 1.5); g.fill();
        for (const [d, al] of [[-4, .6], [-9, .4], [-15, .28]]) { g.globalAlpha = al; g.strokeStyle = "#e9fffb"; g.lineWidth = .6; edge(d, 1.3); g.stroke(); }
        for (let i = 0; i < 14; i++) {                 // shells
          const x = X0 + rnd() * (X1 - X0), y = -R + rnd() * (Y1 + R); if (Math.hypot(x, y) < R + 11) continue; g.save(); g.translate(x, y); g.rotate(rnd() * TAU); g.globalAlpha = .9; g.fillStyle = i % 2 ? "#ffe9d6" : "#f3b9a0"; g.beginPath(); g.moveTo(0, 1.2); g.arc(0, 0, 1.3, Math.PI * .85, Math.PI * 2.15); g.closePath(); g.fill(); g.strokeStyle = "#a8644c"; g.lineWidth = .16; for (let k = -2; k < 3; k++) { g.beginPath(); g.moveTo(0, 1); g.lineTo(k * .5, -1.05); g.stroke(); } g.restore();
        }
      } else if (place === "baikonur") {
        g.strokeStyle = "#0a0e1a"; for (let i = 0; i < area * .5; i++) { g.globalAlpha = .06 + rnd() * .1; g.fillStyle = rnd() < .5 ? "#dfe8ff" : "#10141f"; g.beginPath(); g.arc(X0 + rnd() * (X1 - X0), Y0 + rnd() * (Y1 - Y0), .1 + rnd() * .35, 0, TAU); g.fill(); }
        for (const [d, col, al, lw] of [[.35, "#0a0e1a", .5, .6], [0, "#aebbd2", .22, .25]]) { g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let x = Math.ceil(X0 / 26) * 26 + 13; x < X1; x += 26) { g.moveTo(x + d, Y0); g.lineTo(x + d, Y1); } for (let y = Math.ceil(Y0 / 26) * 26; y < Y1; y += 26) { g.moveTo(X0, y + d); g.lineTo(X1, y + d); } g.stroke(); }
        for (let i = 0; i < 16; i++) { let x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), a = rnd() * TAU; g.globalAlpha = .3; g.strokeStyle = "#0a0e1a"; g.lineWidth = .3; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { a += (rnd() - .5) * 1.4; x += Math.cos(a) * 3; y += Math.sin(a) * 3; g.lineTo(x, y); } g.stroke(); }
      } else {
        for (let i = 0; i < 46; i++) {                 // depth of the ice
          const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), r = 5 + rnd() * 20, e = g.createRadialGradient(x, y, 0, x, y, r);
          const l = rnd() < .5 ? "190,235,255" : "4,28,58"; e.addColorStop(0, `rgba(${l},.13)`); e.addColorStop(1, `rgba(${l},0)`); g.fillStyle = e; g.fillRect(x - r, y - r, 2 * r, 2 * r);
        }
        for (let i = 0; i < 15; i++) {                 // cracks
          let x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), a = rnd() * TAU; const pts = [[x, y]];
          for (let j = 0; j < 9; j++) { a += (rnd() - .5) * .9; x += Math.cos(a) * 6; y += Math.sin(a) * 6; pts.push([x, y]); }
          for (const [dx, col, al, lw] of [[.35, "#04203c", .35, .5], [0, "#e6faff", .42, .22]]) {
            g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); pts.forEach((p, j) => j ? g.lineTo(p[0] + dx, p[1] + dx) : g.moveTo(p[0] + dx, p[1] + dx)); g.stroke();
          }
        }
        for (let i = 0; i < area * .03; i++) { g.globalAlpha = .1 + rnd() * .3; g.fillStyle = "#fff"; g.beginPath(); g.arc(X0 + rnd() * (X1 - X0), Y0 + rnd() * (Y1 - Y0), .1 + rnd() * .28, 0, TAU); g.fill(); }
      }
      g.globalAlpha = 1;
    });

    for (const [ox, oy, R] of X.rings || [[0, 0, whole]]) at(() => {      // the playing circle and its ornament
      g.translate(ox, oy); const band = R + 8.6, n = Math.round(TAU * band / 15);
      if (cloth) {
        const hue = LA ? LA.disc : place === "felt" ? ["#001416", "#0f5557", "#c8402b", "#0b4246"] : ["#14040f", "#7c2c61", "#ffc23d", "#541744"], disc = (r, col, dy, al) => { g.globalAlpha = al; g.fillStyle = col; g.beginPath(); g.arc(0, dy, r, 0, TAU); g.fill(); g.globalAlpha = 1; };
        for (let i = 4; i > 0; i--) disc(R + 15.5 + i * .7, hue[0], 1.4, .13);
        disc(R + 15.2, hue[1], 0, 1); disc(R + 14.6, hue[2], 0, 1); disc(R + 13.7, hue[3], 0, 1);
      }
      g.lineCap = g.lineJoin = "round";
      const horns = LA ? LA.horns : place === "felt" ? [["#02191b", .5, .55, 2.1], ["#35a99b", 1, 0, 1.75], ["#7fe0cc", .55, -.28, .5]] : place === "nauryz" ? [["#25081e", .5, .55, 2.1], ["#ffb83d", 1, 0, 1.75], ["#fff0b8", .6, -.28, .5]] : place === "altai" ? [["#08222b", .5, .4, 1.7], ["#e6fbf6", .6, 0, 1.2]] : place === "burkit" ? [["#3a2609", .5, .4, 1.8], ["#fff3cd", .7, 0, 1.2]]
        : place === "steppe" ? [["#1a0a08", .42, .3, 1.5], ["#e0a06a", .2, -.35, .9]] : place === "jailau" ? [["#0c2f16", .45, .4, 1.8], ["#f3ffd0", .5, 0, 1.3]] : place === "sand" ? [["#5d3415", .5, 0, 1.6], ["#fff2cc", .5, .6, .7]] : place === "night" ? [["#05061a", .5, .4, 1.7], ["#ffb067", .5, 0, 1.2]] : place === "charyn" ? [["#2f0e0d", .5, .4, 1.7], ["#ffcf97", .5, 0, 1.2]] : place === "caspi" ? [["#5a4425", .45, .4, 1.7], ["#fdfaf0", .65, 0, 1.2]] : place === "baikonur" ? [["#080b16", .5, .4, 1.7], ["#ffc845", .75, 0, 1.15]] : [["#e9fbff", .26, 0, 1.3], ["#ffffff", .35, -.3, .35]];
      for (let i = 0; i < n; i++) {
        g.save(); g.rotate(i / n * TAU); g.translate(0, -band);
        for (const [col, al, d, lw] of horns) { g.save(); g.rotate(-i / n * TAU); g.translate(d, d); g.rotate(i / n * TAU); g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = lw; g.scale(.92, .92); horn(g); g.restore(); }
        g.restore();
        if (cloth) { g.save(); g.rotate((i + .5) / n * TAU); g.translate(0, -band - .4); g.fillStyle = LA ? LA.loz : place === "felt" ? "#e2543b" : "#3fd0bd"; g.globalAlpha = 1; lozenge(g, 1.05); g.restore(); }
      }
      g.globalAlpha = 1;
      const inner = g.createRadialGradient(-R * .2, -R * .3, R * .1, 0, 0, R);
      const I = LA ? LA.inner : { felt: ["#2a8a83", "#12595a"], steppe: ["#c08050", "#84492d"], ice: ["#86cfe6", "#3480ab"], jailau: ["#a6d36c", "#4f9145"], sand: ["#ffdc9c", "#cf9a57"], night: ["#8e6f9c", "#37346f"], charyn: ["#f0b078", "#a9542f"], caspi: ["#fbe7b8", "#c4a56c"], baikonur: ["#93a3bd", "#465270"], altai: ["#a3cfc0", "#3f7a7c"], burkit: ["#f5dc96", "#b8923f"], nauryz: ["#bd4f8d", "#722564"] }[place];
      inner.addColorStop(0, I[0]); inner.addColorStop(1, I[1]); g.fillStyle = inner; g.globalAlpha = cloth ? .92 : .5; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
      if (cloth) for (let i = 0; i < R * R * 2.4; i++) {
        const r = Math.sqrt(rnd()) * R, t = rnd() * TAU, x = Math.cos(t) * r, y = Math.sin(t) * r, a = rnd() * TAU, l = .8 + rnd() * 2; g.strokeStyle = rnd() < .5 ? P.grain : P.c; g.globalAlpha = .04 + rnd() * .06; g.lineWidth = .2;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
      }
      g.globalAlpha = 1;
      if (place === "steppe" || place === "sand" || place === "charyn" || place === "caspi" || place === "burkit" || LA && LA.earth) {     // a line scratched in the earth
        g.lineWidth = 1.7; g.strokeStyle = "rgba(28,10,6,.75)"; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
        g.lineWidth = .7; g.strokeStyle = "rgba(255,214,164,.75)"; g.beginPath(); g.arc(.35, .75, R + .4, 0, TAU); g.stroke();
      } else {
        g.lineWidth = 1.5; g.strokeStyle = "rgba(0,18,22,.5)"; g.beginPath(); g.arc(.3, .6, R, 0, TAU); g.stroke();
        if (LA && LA.neon) { g.save(); g.globalCompositeOperation = "lighter"; for (let k = 0; k < LA.neon.length; k++) { g.lineCap = "butt"; g.strokeStyle = LA.neon[k]; for (const [w, o] of [[9, .10], [5.4, .18], [2.8, .5]]) { g.globalAlpha = o; g.lineWidth = w; g.beginPath(); if (LA.neon.length < 2) g.arc(0, 0, R, 0, TAU); else g.arc(0, 0, R, k ? 0 : Math.PI, k ? Math.PI : TAU); g.stroke(); } } g.restore(); g.globalAlpha = 1; }
        g.lineWidth = 1.15; g.strokeStyle = LA && LA.line ? LA.line : place === "ice" ? "#ff5b45" : place === "night" ? "#ffc58a" : place === "baikonur" ? "#ffc845" : IVORY; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
        if (cloth) { g.lineWidth = .3; g.strokeStyle = "rgba(120,80,40,.7)"; g.setLineDash([.9, .9]); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.setLineDash([]); }
      }
      if (place === "baikonur") {                      // the launch pad: stripes round the circle
        g.lineWidth = 1.6; g.setLineDash([3.2, 3.2]); g.strokeStyle = "rgba(255,200,69,.9)"; g.beginPath(); g.arc(0, 0, R + 2.6, 0, TAU); g.stroke(); g.lineDashOffset = 3.2; g.strokeStyle = "rgba(10,13,24,.85)"; g.beginPath(); g.arc(0, 0, R + 2.6, 0, TAU); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
      }
      if (lineY) line(lineY);
    });
    function line(lineY) {                             // where you throw from
        const L = 34, lg = g.createLinearGradient(-L, 0, L, 0), col = place === "ice" ? "255,120,100" : "248,236,208";
        lg.addColorStop(0, `rgba(${col},0)`); lg.addColorStop(.25, `rgba(${col},.75)`); lg.addColorStop(.75, `rgba(${col},.75)`); lg.addColorStop(1, `rgba(${col},0)`);
        g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = .8; g.beginPath(); g.moveTo(-L * .7, lineY + .5); g.lineTo(L * .7, lineY + .5); g.stroke();
        g.strokeStyle = lg; g.lineWidth = .7; g.beginPath(); g.moveTo(-L, lineY); g.lineTo(L, lineY); g.stroke();
    }
    if (X.only) return c; if (X.isles && lineY) at(() => { g.lineCap = "round"; line(lineY); });

    at(() => {
      for (const [y0, y1, push] of X.flow || []) if (place === "qumyr") trodden(g, X0, X1, y0, y1); else river(g, X0, X1, y0, y1, push, rng(17));
      for (const [x, y, r] of X.pits || []) (LA && LA.pit ? LA.pit(g, x, y, r, T, env) : pit(g, x, y, r, X.pot));
      (X.gates || []).forEach((q, i) => { hole(g, q[0], q[1], q[4], GATE[i % 3]); hole(g, q[2], q[3], q[4], GATE[i % 3]); });
      for (const [x, y, r, sort] of X.pools || []) {   // puddles, sheets of ice, sand
        const edge = (k, dy) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60 * TAU, q = r * k * (1 + .09 * Math.sin(t * 2 + x) + .07 * Math.sin(t * 3 + y) + .04 * Math.sin(t * 5)); g.lineTo(x + Math.cos(t) * q * 1.12, y + dy + Math.sin(t) * q * .9); } g.closePath(); };
        if (sort === 3) {                              // hay on the ground of a pen
          const rn = rng(Math.round(r * 9) + 77), l = g.createRadialGradient(x, y, r * .2, x, y, r); l.addColorStop(0, "rgba(240,205,110,.95)"); l.addColorStop(.75, "rgba(214,170,78,.85)"); l.addColorStop(1, "rgba(190,145,60,0)"); g.fillStyle = l; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.lineCap = "round";
          for (let i = 0; i < r * r * 1.3; i++) { const a = rn() * TAU, q = Math.sqrt(rn()) * r, b = rn() * TAU, k = .9 + rn() * 1.9, u = x + Math.cos(a) * q, v = y + Math.sin(a) * q; g.globalAlpha = .35 + rn() * .5; g.strokeStyle = ["#fff0ac", "#8f6a26", "#e9c25c", "#c4933a"][i & 3]; g.lineWidth = .16 + rn() * .18; g.beginPath(); g.moveTo(u, v); g.lineTo(u + Math.cos(b) * k, v + Math.sin(b) * k); g.stroke(); } g.globalAlpha = 1; continue;
        }
        if (sort) {
          const ice = sort === 1, e = g.createRadialGradient(x - r * .3, y - r * .5, r * .1, x, y, r * 1.25), rn = rng(Math.round(x * 7 + y * 13) + 400);
          g.fillStyle = ice ? "rgba(4,30,58,.4)" : "rgba(60,30,8,.4)"; edge(1.1, .5); g.fill(); if (ice) { e.addColorStop(0, "#f4fdff"); e.addColorStop(.5, "#b4e6f8"); e.addColorStop(1, "#6bb9dc"); } else { e.addColorStop(0, "#ffe2a4"); e.addColorStop(.6, "#e6b465"); e.addColorStop(1, "#bf8540"); } g.fillStyle = e; edge(1, 0); g.fill();
          g.save(); edge(1, 0); g.clip(); g.lineCap = "round";
          if (ice) for (let i = 0; i < 7; i++) { let a = x + (rn() - .5) * r * 1.6, b = y + (rn() - .5) * r * 1.4; g.strokeStyle = i & 1 ? "rgba(255,255,255,.95)" : "rgba(54,128,172,.6)"; g.lineWidth = i & 1 ? .3 : .22; g.beginPath(); g.moveTo(a, b); for (let j = 0; j < 4; j++) g.lineTo(a += (rn() - .35) * r * .5, b += (rn() - .5) * r * .5); g.stroke(); }
          else { for (let i = -4; i < 5; i++) { g.strokeStyle = i & 1 ? "rgba(140,86,34,.42)" : "rgba(255,240,196,.6)"; g.lineWidth = .5; g.beginPath(); for (let j = -8; j <= 8; j++) g.lineTo(x + j * r * .16, y + i * r * .24 + Math.sin(j * .9 + i) * r * .06); g.stroke(); } for (let i = 0; i < 46; i++) { g.fillStyle = i & 1 ? "rgba(122,72,26,.55)" : "rgba(255,246,214,.8)"; g.beginPath(); g.arc(x + (rn() - .5) * r * 2.2, y + (rn() - .5) * r * 1.8, .16 + rn() * .16, 0, TAU); g.fill(); } }
          if (ice) { g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath(); g.ellipse(x - r * .45, y - r * .45, r * .34, r * .08, -.4, 0, TAU); g.fill(); } g.restore();
          g.strokeStyle = ice ? "rgba(255,255,255,.95)" : "rgba(255,236,186,.8)"; g.lineWidth = .5; edge(1, 0); g.stroke(); continue;
        }
        g.fillStyle = "rgba(10,8,34,.35)"; edge(1.13, 0); g.fill(); g.fillStyle = "rgba(8,8,36,.6)"; edge(1.04, -.3); g.fill();
        const e = g.createRadialGradient(x - r * .2, y - r * .5, r * .1, x, y, r * 1.2); e.addColorStop(0, "#a9e4ff"); e.addColorStop(.45, "#3f8fe0"); e.addColorStop(1, "#163c93"); g.fillStyle = e; edge(.98, .25); g.fill();
        g.save(); edge(.98, .25); g.clip(); g.lineCap = "round";
        for (const [k, al] of [[.3, .55], [.56, .34], [.82, .2]]) { g.strokeStyle = `rgba(226,246,255,${al})`; g.lineWidth = .38; g.beginPath(); g.ellipse(x + r * .1, y + r * .05, r * k * 1.1, r * k * .72, 0, 0, TAU); g.stroke(); }
        g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.ellipse(x - r * .5, y - r * .42, r * .2, r * .07, -.35, 0, TAU); g.fill(); g.restore();
        g.strokeStyle = "rgba(190,232,255,.55)"; g.lineWidth = .35; edge(.98, .25); g.stroke();
      }
      if (X.slope) {                                   // arrows on the ground: which way the field leans
        const m = Math.sign(X.slope); g.lineCap = g.lineJoin = "round";
        for (const side of [-1, 1]) for (let i = 0; i < 3; i++) for (const [d, col, lw] of [[.45, "rgba(4,24,10,.5)", 1.7], [0, "rgba(255,250,214,.85)", 1.2]]) { const x = side * 22 + (i - 1) * 4.6 * m, y = (R + lineY) / 2 + 9; g.globalAlpha = .45 + i * .27; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x - 1.4 * m + d, y - 2.6 + d); g.lineTo(x + 1.4 * m + d, y + d); g.lineTo(x - 1.4 * m + d, y + 2.6 + d); g.stroke(); } g.globalAlpha = 1;
      }
    });

    if (LA) { if (LA.edge) at(() => { const list = []; for (let i = 0; i < Math.round(area * LA.spots); i++) { const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0); if (y > -R - 11 && !(X.flow || []).some(f => y > f[0] - 2 && y < f[1] + 9) && (Math.abs(x) > R + 15 || Math.abs(x) > 30 && y > R + 6 || y > (lineY || R) + 26) && !(LA.neon && list.some(q => Math.hypot(q[0] - x, (q[1] - y) * .9) < 13))) list.push([x, y]); } if (X.clear) { const [a, b, c, d] = X.clear; for (let i = list.length; i--;) if (list[i][0] > a && list[i][0] < c && list[i][1] > b && list[i][1] < d) list.splice(i, 1); } list.sort((a, b) => a[1] - b[1]); g.lineCap = g.lineJoin = "round"; for (const [x, y] of list) LA.edge(g, x, y, env, T); g.globalAlpha = 1; }); }
    else if (place !== "felt" && place !== "baikonur") at(() => {                 // edges: grass or snow, kept out of the lane
      const spots = Math.round(area * { steppe: .013, ice: .0062, jailau: .02, sand: .0045, night: .009, charyn: .004, caspi: 0, altai: .006, burkit: .012, nauryz: .007 }[place]);
      const list = []; for (let i = 0; i < spots; i++) { const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0); if (X.arena ? Math.abs(x) > X.arena[0] || Math.abs(y) > X.arena[1] : Math.abs(x) > R + (place === "ice" ? 34 : 18) || y < -R - 15 || y > (lineY || R) + 30) list.push([x, y]); }
      list.sort((a, b) => a[1] - b[1]);
      if (place === "ice") {                         // drifts: shadow, body, lit tops, each in one pass so the heaps melt together
        const puffs = []; for (const [x, y] of list) for (let j = 0; j < 9; j++) puffs.push([x + (rnd() - .5) * 22, y + (rnd() - .5) * 6, 2.2 + rnd() * 4.2]);
        puffs.sort((a, b) => a[1] - b[1]);
        for (const [x, y, r] of puffs) { g.globalAlpha = .5; g.drawImage(shadow, x - r * 1.2, y - r * .5, r * 3, r * 1.9); }
        g.globalAlpha = 1; g.fillStyle = "#7fb2d2"; for (const [x, y, r] of puffs) { g.beginPath(); g.ellipse(x, y, r, r * .6, 0, 0, TAU); g.fill(); }
        for (const [x, y, r] of puffs) { const e = g.createRadialGradient(x - r * .2, y - r * .35, 0, x - r * .1, y - r * .2, r); e.addColorStop(0, "rgba(250,254,255,.95)"); e.addColorStop(.5, "rgba(226,243,252,.75)"); e.addColorStop(1, "rgba(190,222,240,0)"); g.fillStyle = e; g.beginPath(); g.ellipse(x - r * .1, y - r * .2, r, r * .6, 0, 0, TAU); g.fill(); }
      }
      for (const [x, y] of list) {
        if (place === "altai") {                       // larches
          if (y < -R - 15) continue; const hh = 9 + rnd() * 6, ww = hh * .3; if (env.tree("larch", x, y, hh * 1.25)) continue; g.globalAlpha = .9; g.drawImage(shadow, x - ww * 1.1, y - 1.6, ww * 3.2, 4.4); g.globalAlpha = 1; g.fillStyle = "#4a3325"; g.fillRect(x - .4, y - 1.6, .8, 2);
          for (let j = 0; j < 4; j++) { const t = y - 1 - j * hh * .22, q = ww * (1 - j * .2), e = g.createLinearGradient(x - q, 0, x + q, 0); e.addColorStop(0, "#5d9c84"); e.addColorStop(.5, "#2d6a60"); e.addColorStop(1, "#123b3f"); g.fillStyle = e; g.beginPath(); g.moveTo(x - q, t); g.quadraticCurveTo(x, t + 1.1, x + q, t); g.lineTo(x, t - hh * .4); g.fill(); }
        } else if (place === "burkit") {               // tufts with white plumes
          g.drawImage(shadow, x - 5, y - 2.5, 13, 6); for (let j = 0; j < 11; j++) { const t = (j - 5) * .6 + rnd() - .5, hh = 5 + rnd() * 5; g.strokeStyle = ["#b08a3a", "#6d531f", "#dcbd6c", "#4c3914"][j % 4]; g.lineWidth = .4; g.beginPath(); g.moveTo(x + t * .3, y); g.quadraticCurveTo(x + t * .6 + 1, y - hh * .6, x + t * 1.3 + 3, y - hh); g.stroke(); if (j % 3 === 0) { g.strokeStyle = "rgba(255,250,226,.85)"; g.lineWidth = .75; g.beginPath(); g.moveTo(x + t * 1.3 + 3, y - hh); g.quadraticCurveTo(x + t * 1.3 + 5, y - hh - 1.4, x + t * 1.3 + 7, y - hh - .6); g.stroke(); } }
        } else if (place === "nauryz" || place === "jailau" && rnd() < .42) {       // wild tulips
          g.drawImage(shadow, x - 2.2, y - 1.2, 5.5, 3); for (let j = 0; j < 3; j++) { const u = x + (j - 1) * 2.6 + rnd(), v = y + rnd() * 1.6, hh = 3.6 + rnd() * 2; g.strokeStyle = "#2f7a35"; g.lineWidth = .5; g.beginPath(); g.moveTo(u, v); g.lineTo(u + .3, v - hh); g.stroke(); g.fillStyle = ["#e8402c", "#ffcb3d", "#e8402c"][j]; g.beginPath(); g.moveTo(u - .8, v - hh - 1.7); g.quadraticCurveTo(u - 1.2, v - hh + .7, u + .3, v - hh + .7); g.quadraticCurveTo(u + 1.8, v - hh + .7, u + 1.4, v - hh - 1.7); g.lineTo(u + .8, v - hh - .9); g.lineTo(u + .3, v - hh - 1.9); g.lineTo(u - .2, v - hh - .9); g.fill(); }
        } else if (place !== "ice") {
          g.drawImage(shadow, x - 5, y - 2.5, 12, 6);
          for (let j = 0; j < 9; j++) { const t = (j - 4) * .75 + rnd() - .5, hh = 4 + rnd() * 5; g.strokeStyle = (place === "jailau" ? ["#7fc04b", "#2e7434", "#b7e070", "#1c5227"] : place === "night" ? ["#4a4f92", "#2a2c66", "#7a78bd", "#1b1c49"] : ["#c9a04e", "#8c7a35", "#e3c274", "#5e5a2a"])[j % 4]; g.lineWidth = .45; g.beginPath(); g.moveTo(x + t * .3, y); g.quadraticCurveTo(x + t * .6, y - hh * .6, x + t * 1.5, y - hh); g.stroke(); }
        }
      }
    });

    q = g.createRadialGradient(cx - 10 * s, cy - 6 * s, 10 * s, cx, cy + 14 * s, Math.max(95 * s, far * .8));    // lamp light and falling dark
    q.addColorStop(0, "rgba(255,238,205,.13)"); q.addColorStop(.42, "rgba(255,238,205,0)"); q.addColorStop(.42, "rgba(0,6,14,0)"); q.addColorStop(1, "rgba(0,6,14,.62)"); g.fillStyle = q; g.fillRect(0, 0, w, h);

    if (place === "night") {                           // a small fire at the edge of the field
      const [fx, fy] = hearth(view, R), u = s; if (has("hearth")) { g.save(); g.globalCompositeOperation = "lighter"; const e = g.createRadialGradient(fx, fy, 0, fx, fy, 95 * s); e.addColorStop(0, "rgba(255,150,60,.34)"); e.addColorStop(.3, "rgba(255,120,50,.13)"); e.addColorStop(1, "rgba(255,100,40,0)"); g.fillStyle = e; g.fillRect(0, 0, w, h); g.globalAlpha = .75; put(g, "glow", fx, fy, u); g.restore(); g.save(); g.translate(fx, fy); g.scale(1, K); const a = g.createRadialGradient(0, 0, 0, 0, 0, 8.6 * u); a.addColorStop(0, "rgba(40,20,16,.95)"); a.addColorStop(.7, "rgba(28,20,24,.9)"); a.addColorStop(1, "rgba(20,14,24,0)"); g.fillStyle = a; g.beginPath(); g.arc(0, 0, 8.6 * u, 0, TAU); g.fill(); g.restore(); put(g, "hearth", fx, fy, u); if (X.still) put(g, "flame4", fx, fy, u); } else { g.save(); g.globalCompositeOperation = "lighter"; const e = g.createRadialGradient(fx, fy, 0, fx, fy, 105 * s); e.addColorStop(0, "rgba(255,150,60,.6)"); e.addColorStop(.25, "rgba(255,120,50,.24)"); e.addColorStop(1, "rgba(255,100,40,0)"); g.fillStyle = e; g.fillRect(0, 0, w, h); g.restore();
      g.lineCap = "round"; g.drawImage(shadow, fx - 9 * u, fy - 2 * u, 18 * u, 9 * u);
      for (const [a, b, c1] of [[-6, 6, "#5a3120"], [6, -6, "#7a4528"]]) { g.strokeStyle = "#1c0d0a"; g.lineWidth = 2.9 * u; g.beginPath(); g.moveTo(fx + a * u, fy + 3.4 * u); g.lineTo(fx + b * u, fy); g.stroke(); g.strokeStyle = c1; g.lineWidth = 2.1 * u; g.beginPath(); g.moveTo(fx + a * u, fy + 3 * u); g.lineTo(fx + b * u, fy - .4 * u); g.stroke(); }
      for (const [k, c1] of [[1, "#ff6a24"], [.68, "#ffab36"], [.36, "#fff0b0"]]) { g.fillStyle = c1; g.beginPath(); g.moveTo(fx, fy + 2 * u); g.bezierCurveTo(fx - 7 * k * u, fy + 1 * u, fx - 5 * k * u, fy - 7 * k * u, fx - 1 * k * u, fy - 14 * k * u); g.bezierCurveTo(fx + 1 * k * u, fy - 9 * k * u, fx + 3 * k * u, fy - 10 * k * u, fx + 3.2 * k * u, fy - 11.5 * k * u); g.bezierCurveTo(fx + 7 * k * u, fy - 5 * k * u, fx + 6 * k * u, fy + 1.5 * u, fx, fy + 2 * u); g.fill(); } }
    }

    if (place === "baikonur" && has("rocket")) {     // a rocket waits at the edge of the field, low enough to be seen whole
      const u = s * .68, x = Math.min(w - 7.8 * s, cx + 28.5 * s), y = cy + (R + 17) * s * K; put(g, "rocketsh", x, y, u); put(g, "rocket", x, y, u); put(g, "steam", x, y, u);
    } else if (place === "baikonur") {
      const u = s * .95, x = Math.min(w - 13 * s, cx + (R + 3) * s), y = cy - R * .7 * s * K; g.lineJoin = "round"; g.globalAlpha = .7; g.drawImage(shadow, x - 11 * u, y - 4 * u, 26 * u, 11 * u); g.globalAlpha = 1;
      g.strokeStyle = "#c2412c"; g.lineWidth = .7 * u; g.beginPath(); for (let k = 0; k < 6; k++) { g.moveTo(x + 6 * u, y - k * 5 * u); g.lineTo(x + 10 * u, y - (k + 1) * 5 * u); g.moveTo(x + 10 * u, y - k * 5 * u); g.lineTo(x + 6 * u, y - (k + 1) * 5 * u); } g.moveTo(x + 6 * u, y); g.lineTo(x + 6 * u, y - 30 * u); g.moveTo(x + 10 * u, y); g.lineTo(x + 10 * u, y - 30 * u); g.moveTo(x + 6 * u, y - 24 * u); g.lineTo(x + 2 * u, y - 24 * u); g.stroke();
      const b = g.createLinearGradient(x - 3.4 * u, 0, x + 3.4 * u, 0); b.addColorStop(0, "#fdfdf6"); b.addColorStop(.55, "#cfd6e2"); b.addColorStop(1, "#7c879c");
      for (const m of [-1, 1]) { g.fillStyle = "#d8452f"; g.beginPath(); g.moveTo(x + m * 2.6 * u, y - 10 * u); g.lineTo(x + m * 6 * u, y); g.lineTo(x + m * 2.4 * u, y); g.fill(); }
      g.fillStyle = b; g.beginPath(); g.moveTo(x - 3 * u, y); g.lineTo(x - 3 * u, y - 24 * u); g.quadraticCurveTo(x - 2.6 * u, y - 32 * u, x, y - 36 * u); g.quadraticCurveTo(x + 2.6 * u, y - 32 * u, x + 3 * u, y - 24 * u); g.lineTo(x + 3 * u, y); g.fill();
      g.fillStyle = "#1fb5b0"; g.fillRect(x - 3 * u, y - 19 * u, 6 * u, 3.4 * u); g.fillStyle = "#ffc845"; g.beginPath(); g.arc(x, y - 17.3 * u, 1.25 * u, 0, TAU); g.fill(); g.fillStyle = "#d8452f"; g.beginPath(); g.moveTo(x - 2.2 * u, y - 30 * u); g.quadraticCurveTo(x - 1.4 * u, y - 34 * u, x, y - 36 * u); g.quadraticCurveTo(x + 1.4 * u, y - 34 * u, x + 2.2 * u, y - 30 * u); g.fill();
    }
    if (X.post) {                                      // the net behind the posts
      const x0 = cx - X.post * s, x1 = cx + X.post * s, y = cy + (-R - 1) * s * K, h = 9 * s; g.globalAlpha = .55; g.strokeStyle = "#ffffff"; g.lineWidth = .28 * s; g.beginPath(); for (let i = 0; i <= 14; i++) { const x = x0 + (x1 - x0) * i / 14; g.moveTo(x, y); g.lineTo(x0 + (x1 - x0) * (.06 + .88 * i / 14), y - h); } for (let i = 0; i < 6; i++) { const t = i / 5, d = (x1 - x0) * .06 * t; g.moveTo(x0 + d, y - h * t); g.lineTo(x1 - d, y - h * t); } g.stroke(); g.globalAlpha = 1; g.strokeStyle = "#f6f6f2"; g.lineWidth = 1.1 * s; g.beginPath(); g.moveTo(x0, y - 9.4 * s); g.lineTo(x1, y - 9.4 * s); g.stroke();
    }
    if (X.bars && place !== "aidahar") for (const w of X.bars) if (!w[4]) {   // the wall beside a gate: clay bricks, battlements
      const y = cy + w[1] * s * K, x1 = cx + Math.max(w[0], X0 - 4) * s, x2 = cx + Math.min(w[2], X1 + 4) * s, h = 9 * s; g.globalAlpha = .4; g.fillStyle = "#000"; g.fillRect(x1, y - s, x2 - x1 + 1.5 * s, 3.4 * s); g.globalAlpha = 1; const l = g.createLinearGradient(0, y - h, 0, y); l.addColorStop(0, "#e6bd84"); l.addColorStop(1, "#8f5f36"); g.fillStyle = l; g.fillRect(x1, y - h, x2 - x1, h + s);
      g.strokeStyle = "rgba(80,44,18,.5)"; g.lineWidth = .25 * s; for (let r = 0; r * 1.8 * s < h; r++) { const t = y + s - r * 1.8 * s; g.beginPath(); g.moveTo(x1, t); g.lineTo(x2, t); for (let x = x1 + (r & 1 ? 2 : 0) * s; x < x2; x += 4 * s) { g.moveTo(x, t); g.lineTo(x, t - 1.8 * s); } g.stroke(); }
      g.fillStyle = "#e6bd84"; const n = Math.max(1, Math.round((x2 - x1) / (5 * s))), q = (x2 - x1) / n; for (let i = 0; i < n; i++) g.fillRect(x1 + i * q + q * .15, y - h - 2 * s, q * .6, 2.1 * s); g.fillStyle = "#1593a8"; g.fillRect(x1, y - h + .9 * s, x2 - x1, 1.1 * s);
    }
    if (X.walls && LA && LA.neon) for (const [x1, y1, x2, y2] of X.walls) {      // a low wall of concrete with a tube of light on top
      const pt = (x, y) => [cx + x * s, cy + y * s * K], m = Math.sign(x1) || 1, h = 5.6 * s, [ax, ay] = pt(x1 - m * 2.2, y1), [bx, by] = pt(x2 - m * 2.2, y2), d = m * 5 * s; g.globalAlpha = .4; g.fillStyle = "#000"; g.beginPath(); g.moveTo(ax - m * 2 * s, ay + s); g.lineTo(bx - m * 2 * s, by + s); g.lineTo(bx + d, by + s); g.lineTo(ax + d, ay + 2 * s); g.fill(); g.globalAlpha = 1;
      g.fillStyle = "#2c2650"; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(bx, by - h); g.lineTo(ax, ay - h); g.fill(); g.fillStyle = "#1c1838"; g.fillRect(Math.min(ax, ax + d), ay - h, Math.abs(d), h); g.fillStyle = "#565090"; g.beginPath(); g.moveTo(ax, ay - h); g.lineTo(bx, by - h); g.lineTo(bx + d, by - h); g.lineTo(ax + d, ay - h); g.fill(); g.strokeStyle = "#0a0718"; g.lineWidth = .3 * s; for (let i = 1; i < 6; i++) { const t = i / 6, x = ax + (bx - ax) * t, y = ay + (by - ay) * t - h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + d, y); g.stroke(); }
      g.save(); g.lineCap = "round"; g.globalCompositeOperation = "lighter"; for (const [w, o] of [[4.6, .14], [2.6, .3], [1.3, .9]]) { g.globalAlpha = o; g.strokeStyle = LA.neon[0]; g.lineWidth = w * s; g.beginPath(); g.moveTo(ax + d * .3, ay - h); g.lineTo(bx + d * .3, by - h); g.stroke(); } g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.strokeStyle = "#fff"; g.lineWidth = .5 * s; g.stroke(); g.restore();
    } else if (X.walls && place === "qora") {                // a wooden fence: posts and two rails
      for (const [x1, y1, x2, y2] of X.walls.slice().sort((a, b) => a[1] + a[3] - b[1] - b[3])) { const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 7)), pt = t => [cx + (x1 + (x2 - x1) * t) * s, cy + (y1 + (y2 - y1) * t) * s * K], [ax, ay] = pt(0), [bx, by] = pt(1); g.lineCap = "round"; g.globalAlpha = .35; g.strokeStyle = "#000"; g.lineWidth = 3.4 * s; g.beginPath(); g.moveTo(ax + 1.6 * s, ay + 1.2 * s); g.lineTo(bx + 1.6 * s, by + 1.2 * s); g.stroke(); g.globalAlpha = 1;
        for (const d of [-1.4, -3.9]) for (const [k, c, w] of [[0, "#4a2c14", 1.7], [-.25, "#a9713a", 1.2], [-.6, "#dba866", .4]]) { g.strokeStyle = c; g.lineWidth = w * s; g.beginPath(); g.moveTo(ax, ay + (d + k) * s); g.lineTo(bx, by + (d + k) * s); g.stroke(); }
        for (let i = 0; i <= n; i++) { const [px, py] = pt(i / n), l = g.createLinearGradient(px - 1.2 * s, 0, px + 1.2 * s, 0); l.addColorStop(0, "#c98f50"); l.addColorStop(1, "#57351a"); g.fillStyle = l; g.fillRect(px - 1.1 * s, py - 6 * s, 2.2 * s, 6.6 * s); g.fillStyle = "#e9c08a"; g.beginPath(); g.ellipse(px, py - 6 * s, 1.1 * s, .6 * s, 0, 0, TAU); g.fill(); } }
    } else if (X.walls && place !== "charyn") for (const [x1, y1, x2, y2] of X.walls) {      // a fence of posts and rails
      const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 6)), pt = t => [cx + (x1 + (x2 - x1) * t) * s, cy + (y1 + (y2 - y1) * t) * s * K], [ax, ay] = pt(0), [bx, by] = pt(1); g.lineCap = "round"; g.globalAlpha = .4; g.strokeStyle = "#000"; g.lineWidth = 4.4 * s; g.beginPath(); g.moveTo(ax + 1.4 * s, ay + s); g.lineTo(bx + 1.4 * s, by + s); g.stroke(); g.globalAlpha = 1;
      for (const [d, c, lw] of [[0, "#233064", 4.4], [-.5, "#5ff0ff", 3], [-.9, "#eaffff", 1]]) { g.strokeStyle = c; g.lineWidth = lw * s; g.beginPath(); g.moveTo(ax, ay + d * s); g.lineTo(bx, by + d * s); g.stroke(); } for (let i = 0; i <= n; i++) { const [px, py] = pt(i / n); g.fillStyle = "#ff7ad9"; g.beginPath(); g.arc(px, py - .6 * s, 1.5 * s, 0, TAU); g.fill(); g.fillStyle = "#ffe0f6"; g.beginPath(); g.arc(px - .4 * s, py - 1 * s, .6 * s, 0, TAU); g.fill(); }
    } else if (X.walls) {                                     // rock faces: blocks along the line, a cliff behind the outer ones
      const list = [], red = tint("#f0935c");
      for (const [x1, y1, x2, y2] of X.walls) {
        const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 3.6)), out = Math.abs(x1) > 24 ? Math.sign(x1) : 0;
        for (let i = 0; i <= n; i++) { const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; list.push([x + out * .6, y, 2.9 + rnd() * .5]); if (out) for (let k = 1; k < 4; k++) list.push([x + out * (3.6 + k * 4.4) + rnd() * 2, y - k * .8 + rnd() * 2, 3.8 + rnd() * 2.2]); }
      }
      list.sort((a, b) => a[1] - b[1]); for (const [x0, y0, z0] of list) { const x = cx + x0 * s, y = cy + y0 * s * K, z = z0 * s; g.globalAlpha = .75; g.drawImage(shadow, x - z * 1.25, y - z * .7, z * 3.1, z * 2.1); g.globalAlpha = 1; rock(g, red[Math.floor(rnd() * 3)], x, y, z); }
    }
    const stone = tint(place === "charyn" ? "#f29a68" : place === "caspi" || place === "ice" || place === "shym" ? "#d3e2e6" : place === "mangy" ? "#fff0d6" : place === "astana" || place === "baikonur" || place === "balqash" ? "#b9c4d6" : 0);
    (rocks || []).forEach((r, i) => {
      const x = cx + r.x * s, y = cy + r.y * s * K, z = r.r * s; if (r.drum) return drum(g, x, y, z); if (r.g) return planet(g, x, y, z, i);
      g.globalAlpha = .8; g.drawImage(shadow, x - z * 1.25, y - z * .85, z * 3.3, z * 2.3); g.globalAlpha = 1;
      rock(g, stone[i % 3], x, y, z);
    });
    return c;
  }

  /* ---------- what stands on the fields of levels 49-100 ---------- */
  const GATE = ["#38e0d0", "#ff8a3c", "#c07bff"];
  /* a path trodden by ants */
  function trodden(g, X0, X1, y0, y1) { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, "rgba(240,212,160,0)"); l.addColorStop(.25, "rgba(240,212,160,.55)"); l.addColorStop(.75, "rgba(240,212,160,.55)"); l.addColorStop(1, "rgba(240,212,160,0)"); g.globalAlpha = 1; g.fillStyle = l; g.fillRect(X0, y0, X1 - X0, y1 - y0); }
  function river(g, X0, X1, y0, y1, push, rn) {
    const edge = (y, d) => { const p = []; for (let x = X0 - 2; x <= X1 + 4; x += 3) p.push([x, y + Math.sin(x * .13 + d) * .9 + Math.sin(x * .31 + d * 2) * .4]); return p; }, a = edge(y0, 0), b = edge(y1, 2).reverse(), band = (k, c, al) => { g.globalAlpha = al; g.fillStyle = c; g.beginPath(); a.forEach((p, i) => i ? g.lineTo(p[0], p[1] - k) : g.moveTo(p[0], p[1] - k)); b.forEach(p => g.lineTo(p[0], p[1] + k)); g.closePath(); g.fill(); };
    band(1.6, "#2c2412", .4); band(.8, "#e9dcae", .9); const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, "#1c6f9a"); l.addColorStop(.5, "#3fb0cf"); l.addColorStop(1, "#1f7fa6"); band(0, l, 1); g.save(); band(0, l, 0); g.beginPath(); a.concat(b).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.clip(); g.lineCap = "round";
    for (let i = 0; i < 46; i++) { const x = X0 + rn() * (X1 - X0), y = y0 + 1 + rn() * (y1 - y0 - 2), q = 3 + rn() * 7; g.globalAlpha = .3 + rn() * .3; g.strokeStyle = i % 3 ? "#d6f6ff" : "#0f4f74"; g.lineWidth = .3 + rn() * .3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + q * .5, y - .8, x + q, y); g.stroke(); } g.restore();
    const m = Math.sign(push); g.lineCap = g.lineJoin = "round"; for (const x of [-26, 26]) for (let i = 0; i < 3; i++) { const u = x + (i - 1) * 4 * m, y = (y0 + y1) / 2; g.globalAlpha = .5 + i * .22; g.strokeStyle = "#fff"; g.lineWidth = 1.1; g.beginPath(); g.moveTo(u - 1.3 * m, y - 2.4); g.lineTo(u + 1.3 * m, y); g.lineTo(u - 1.3 * m, y + 2.4); g.stroke(); } g.globalAlpha = 1;
  }
  function pit(g, x, y, r, pot) {                       // a funnel in the sand, or a cauldron dug into the ground
    const q = pot ? r * 1.06 : r * 1.2; g.globalAlpha = 1; let e = g.createRadialGradient(x, y, r * .3, x, y, q); if (pot) { g.fillStyle = "rgba(0,0,0,.45)"; g.beginPath(); g.arc(x + .8, y + 1.2, q + 1, 0, TAU); g.fill(); g.fillStyle = "#2a2522"; g.beginPath(); g.arc(x, y, q + .6, 0, TAU); g.fill(); g.lineWidth = .8; g.strokeStyle = "#8d8178"; g.beginPath(); g.arc(x, y, q, 0, TAU); g.stroke(); for (const m of [-1, 1]) { g.strokeStyle = "#5c524b"; g.lineWidth = 1.2; g.beginPath(); g.arc(x + m * (q + 1), y, 1.7, m > 0 ? -1.4 : 1.75, m > 0 ? 1.4 : 4.5); g.stroke(); } }
    e.addColorStop(0, "#0b0604"); e.addColorStop(.6, pot ? "#1d1512" : "#3a200c"); e.addColorStop(1, pot ? "#4a3d36" : "rgba(120,74,30,0)"); g.fillStyle = e; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill();
    if (!pot) { g.lineCap = "round"; for (let i = 0; i < 3; i++) { g.strokeStyle = i & 1 ? "rgba(255,240,196,.5)" : "rgba(80,44,14,.55)"; g.lineWidth = .5; g.beginPath(); for (let k = 0; k <= 26; k++) { const a = i * 2.1 + k * .2, d = r * (1.12 - k * .032); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.stroke(); } }
  }
  function hole(g, x, y, r, col) {                      // one end of a burrow; two ends of one have one colour
    const e = g.createRadialGradient(x, y + r * .2, r * .2, x, y, r); g.globalAlpha = .4; g.fillStyle = "#000"; g.beginPath(); g.arc(x + .5, y + .8, r * 1.2, 0, TAU); g.fill(); g.globalAlpha = 1; g.fillStyle = "#4c372a"; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = r * (1.2 + .07 * Math.sin(a * 7 + x)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); e.addColorStop(0, "#000"); e.addColorStop(.75, "#120b10"); e.addColorStop(1, col); g.fillStyle = e; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.lineWidth = .9; g.strokeStyle = col; g.beginPath(); g.arc(x, y, r * 1.02, 0, TAU); g.stroke();
  }
  function drum(g, x, y, z) {                          // дауылпаз, seen from above at an angle
    g.globalAlpha = .8; g.drawImage(shadow, x - z * 1.25, y - z * .8, z * 3.2, z * 2.3); g.globalAlpha = 1; if (has("drum")) return put(g, "drum", x, y + z * .42, z / 12); const h = z * .55, l = g.createLinearGradient(x - z, 0, x + z, 0); l.addColorStop(0, "#ef5a3a"); l.addColorStop(.5, "#c12c22"); l.addColorStop(1, "#6d0f16"); g.fillStyle = l; g.beginPath(); g.ellipse(x, y + h * .4, z, z * K, 0, 0, Math.PI); g.lineTo(x - z, y - h * .5); g.lineTo(x + z, y - h * .5); g.closePath(); g.fill();
    g.strokeStyle = "#ffd35a"; g.lineWidth = z * .07; g.lineJoin = "round"; g.beginPath(); for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10, q = i & 1 ? 1 : 0; g.lineTo(x + Math.cos(a) * z * .98, y + Math.sin(a) * z * K * .98 - h * (q ? .45 : -.32)); } g.stroke();
    const e = g.createRadialGradient(x - z * .3, y - h - z * .2, z * .1, x, y - h * .5, z * 1.05); e.addColorStop(0, "#fffbec"); e.addColorStop(.7, "#f0dcb4"); e.addColorStop(1, "#c79f66"); g.fillStyle = e; g.beginPath(); g.ellipse(x, y - h * .5, z, z * K, 0, 0, TAU); g.fill(); g.lineWidth = z * .13; g.strokeStyle = "#ffc845"; g.stroke(); g.save(); g.translate(x, y - h * .5 + z * .1); g.scale(z / 11, z / 11 * K); g.strokeStyle = "#c12c22"; g.lineWidth = 1.5; g.lineCap = "round"; horn(g); g.restore();
  }
  const tint = c => [0, 1, 2].map(i => c ? dyed(img["rock" + i], c) : img["rock" + i]);
  function rock(g, i, x, y, z) { const d = z * 2 * 38 / 27; g.drawImage(i, x - d / 2, y - d / 2 - z * .22, d, d); }      // the picture is 38 units wide, the stone in it 27
  const WORLDS = [["#ffd9a0", "#e08a4a", "#5a2414"], ["#a9f0e2", "#2f9fb0", "#0d3a5a"], ["#f3c0ff", "#a35bd0", "#3a1560"]];
  function planet(g, x, y, z, i) {
    const w = WORLDS[i % 3]; for (const [k, a] of [[3, .16], [2.2, .2], [1.6, .3]]) { g.globalAlpha = a; g.strokeStyle = w[0]; g.lineWidth = z * .07; g.setLineDash([z * .28, z * .22]); g.beginPath(); g.ellipse(x, y, z * k, z * k * K, 0, 0, TAU); g.stroke(); g.setLineDash([]); } g.globalAlpha = .7; g.drawImage(shadow, x - z * 1.3, y - z * .8, z * 3.2, z * 2.3); g.globalAlpha = 1; if (has("planet" + i % 3)) { put(g, "planet" + i % 3, x, y + z * .42, z / 12); if (i % 3 === 0) { g.strokeStyle = "#fff0cf"; g.globalAlpha = .85; g.lineWidth = z * .13; g.beginPath(); g.ellipse(x, y - z * .1, z * 1.65, z * .42, -.25, .35, Math.PI - .15); g.stroke(); g.globalAlpha = 1; } return; }
    const e = g.createRadialGradient(x - z * .4, y - z * .5, z * .1, x, y, z * 1.05); w.forEach((c, k) => e.addColorStop(k / 2, c)); g.fillStyle = e; g.beginPath(); g.arc(x, y - z * .1, z, 0, TAU); g.fill(); g.save(); g.clip(); g.globalAlpha = .28; for (let k = -2; k < 3; k++) { g.strokeStyle = k & 1 ? w[2] : "#fff"; g.lineWidth = z * .16; g.beginPath(); g.ellipse(x, y + k * z * .36, z * 1.2, z * .2, 0, 0, Math.PI); g.stroke(); } g.restore();
    if (i % 3 === 0) { g.strokeStyle = "#fff0cf"; g.globalAlpha = .85; g.lineWidth = z * .13; g.beginPath(); g.ellipse(x, y - z * .1, z * 1.65, z * .42, -.25, .35, Math.PI - .15); g.stroke(); } g.globalAlpha = 1;
  }
  function brick(g, x, y, z, snow, part) {              // part 1: only the shadow. All the shadows go first, so none falls on a neighbour
    if (has("brick0")) { const u = z * 1.9 / 17.2; if (part) { g.globalAlpha = snow ? .55 : .85; put(g, "bricksh", x, y, u); g.globalAlpha = 1; } else put(g, snow ? "snow" + some(x, y, 2) : "brick" + some(x, y, 3), x, y, u); return; } if (part) return;
    const w = z * 1.9, d = z * 1.25, h = z * .8, C = snow ? ["#ffffff", "#c2dcee", "#8db4d2"] : ["#e2a865", "#a86b37", "#6f4220"]; g.globalAlpha = .7; g.drawImage(shadow, x - w * .75, y - d * .5, w * 1.8, d * 1.7); g.globalAlpha = 1; g.fillStyle = C[1]; g.beginPath(); g.roundRect(x - w / 2, y - d / 2 - h * .3, w, d + h * .6, z * .2); g.fill(); g.fillStyle = C[0]; g.beginPath(); g.roundRect(x - w / 2, y - d / 2 - h * .75, w, d, z * .2); g.fill();
    g.strokeStyle = C[2]; g.lineWidth = z * .07; g.stroke(); g.strokeStyle = snow ? "rgba(140,180,208,.55)" : "rgba(111,66,32,.6)"; g.beginPath(); g.moveTo(x - w * .3, y - h * .8); g.lineTo(x - w * .02, y - h * .62); g.moveTo(x + w * .1, y - h * .95); g.lineTo(x + w * .34, y - h * .85); g.stroke();
  }
  /* what moves over the later fields: meteorites, the sails of a mill, wagons, riders */
  function mover(g, x, y, r, m, dir, t, still, hub, lead) {
    if (m.mill) {
      if (hub) { g.strokeStyle = "rgba(30,20,14,.5)"; g.lineWidth = r * .62; g.lineCap = "round"; g.beginPath(); g.moveTo(hub[0] + r * .2, hub[1] + r * .3); g.lineTo(x + r * .2, y + r * .3); g.stroke(); g.strokeStyle = "#9a6b3f"; g.lineWidth = r * .46; g.beginPath(); g.moveTo(hub[0], hub[1]); g.lineTo(x, y); g.stroke(); g.fillStyle = "#e2452f"; g.beginPath(); g.arc(hub[0], hub[1], r * .75, 0, TAU); g.fill(); g.fillStyle = "#ffd35a"; g.beginPath(); g.arc(hub[0], hub[1] - r * .1, r * .32, 0, TAU); g.fill(); }
      g.globalAlpha = .7; g.drawImage(shadow, x - r * 1.2, y - r * .6, r * 3, r * 2); g.globalAlpha = 1; if (has("paddle")) return put(g, "paddle", x, y + r * .1, r / 12); const e = g.createRadialGradient(x - r * .3, y - r * .5, r * .1, x, y, r * 1.05); e.addColorStop(0, "#f2c98e"); e.addColorStop(.6, "#b37a45"); e.addColorStop(1, "#5c3517"); g.fillStyle = e; g.beginPath(); g.ellipse(x, y - r * .15, r, r * .95, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(80,44,18,.6)"; g.lineWidth = r * .09; for (const k of [.35, .65]) { g.beginPath(); g.arc(x, y - r * .15, r * k, 0, TAU); g.stroke(); } return;
    }
    if (m.rock) {
      for (let k = 5; k > 0; k--) { g.globalAlpha = .1 + (5 - k) * .07; g.fillStyle = k > 2 ? "#ff7a2a" : "#ffd35a"; g.beginPath(); g.arc(x - dir * k * r * .62, y - r * .2, r * (1 - k * .13), 0, TAU); g.fill(); } g.globalAlpha = .6; g.drawImage(shadow, x - r * 1.2, y - r * .4, r * 3, r * 2); g.globalAlpha = 1; g.save(); g.translate(x, y - r * .2); g.rotate(still ? 0 : t * 2 * dir); g.drawImage(img.rock0, -r * 1.4, -r * 1.4, r * 2.8, r * 2.8); g.restore(); return;
    }
    if (m.wagon) {
      const w = r * 1.95, h = r * 1.7; g.globalAlpha = .75; g.drawImage(shadow, x - w * .62, y - r * .75, w * 1.5, r * 2.1); g.globalAlpha = 1; if (has("wagon")) return put(g, lead ? "loco" : "wagon", x, y + r * .55, w / 23.2, 1, lead && dir < 0); g.strokeStyle = "#2a1c16"; g.lineWidth = r * .3; g.beginPath(); g.moveTo(x - r * 1.35, y); g.lineTo(x + r * 1.35, y); g.stroke(); const l = g.createLinearGradient(0, y - h, 0, y + r * .4); l.addColorStop(0, "#35b4b0"); l.addColorStop(1, "#0f5f66"); g.fillStyle = l; g.beginPath(); g.roundRect(x - w / 2, y - h, w, h + r * .3, r * .22); g.fill(); g.fillStyle = "#ffc845"; g.fillRect(x - w / 2, y - r * .35, w, r * .2); g.fillStyle = "#eafcff"; for (const k of [-.31, 0, .31]) g.fillRect(x + w * k - r * .2, y - h * .72, r * .4, r * .48);
      g.fillStyle = "#1a1210"; for (const k of [-.3, .3]) { g.beginPath(); g.arc(x + w * k, y + r * .42, r * .33, 0, TAU); g.fill(); } return;
    }
    if (has("rider0")) { g.globalAlpha = .75; g.drawImage(shadow, x - r * 1.8, y - r * .45, r * 4.1, r * 1.7); g.globalAlpha = 1; return put(g, "rider" + (still ? 1 : Math.floor(t * 7.6) % 4), x, y + r * .5, r * 4.2 / 27, 1, dir < 0); }
    const u = r / 5, hop = still ? 0 : Math.abs(Math.sin(t * 6)) * 1.3 * u, leg = (px, ph) => { const a = still ? .1 : Math.sin(t * 12 + ph) * .7; g.save(); g.translate(px, 1); g.rotate(a); g.fillStyle = "#4a2a18"; g.beginPath(); g.roundRect(-.55, 0, 1.1, 5.6, .5); g.fill(); g.fillStyle = "#1a0f0a"; g.fillRect(-.6, 4.9, 1.2, .8); g.restore(); };
    g.globalAlpha = .75; g.drawImage(shadow, x - r * 1.9, y - r * .35, r * 4, r * 1.5); g.globalAlpha = 1; g.save(); g.translate(x, y - r * .9 - hop); g.scale(u * dir * 1.1, u * 1.1); leg(-4, 0); leg(3.4, 2.2); leg(-3, 3.1); leg(4.2, 5);
    g.strokeStyle = "#2a160c"; g.lineWidth = 1.6; g.lineCap = "round"; g.beginPath(); g.moveTo(-5.4, -1.6); g.quadraticCurveTo(-8.6, -1.4, -9.2, 2); g.stroke(); g.fillStyle = "#8a4f2a"; g.beginPath(); g.ellipse(-.3, -.6, 5.8, 3, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(3, -2.4); g.lineTo(6.4, -7.6); g.lineTo(8, -7.4); g.lineTo(10.4, -5); g.lineTo(9.7, -3.9); g.lineTo(7.3, -4.6); g.lineTo(5.6, .6); g.closePath(); g.fill(); g.strokeStyle = "#2a160c"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(3, -3); g.quadraticCurveTo(4.6, -6.6, 6.8, -8.2); g.stroke(); g.fillStyle = "#c0382b"; g.beginPath(); g.ellipse(-.6, -2.6, 2.7, 1.5, 0, 0, TAU); g.fill();
    g.fillStyle = "#1f6fb0"; g.beginPath(); g.moveTo(-2.2, -2.8); g.lineTo(-1.5, -7.8); g.lineTo(1.7, -7.8); g.lineTo(1.5, -2.6); g.fill(); g.fillStyle = "#e6b48c"; g.beginPath(); g.arc(.2, -9.2, 1.6, 0, TAU); g.fill(); g.fillStyle = "#fff6e2"; g.beginPath(); g.moveTo(-1.9, -9.6); g.quadraticCurveTo(.2, -13.8, 2.3, -9.6); g.fill(); g.strokeStyle = "#1f6fb0"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(1, -6.8); g.lineTo(4.6, -5.4); g.stroke(); g.restore();
  }
  function fuse(g, x, y, s, t) {                        // the burning end of a cracker
    g.strokeStyle = "#2a1408"; g.lineWidth = .9 * s; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y - 3 * s); g.quadraticCurveTo(x + 2 * s, y - 7 * s, x + 4.4 * s, y - 7.6 * s); g.stroke(); const q = (1.3 + (t ? Math.sin(t * 17) * .4 : 0)) * s; for (const [k, c] of [[1.9, "rgba(255,170,40,.35)"], [1, "#ffb02e"], [.5, "#fffbe0"]]) { g.fillStyle = c; g.beginPath(); g.arc(x + 4.4 * s, y - 7.6 * s, q * k, 0, TAU); g.fill(); }
  }
  /* тақия, the embroidered cap that hides an asyk */
  function cap(g, x, y, s, z) {
    const u = s * 1.02; g.globalAlpha = .75; g.drawImage(shadow, x - 9 * u, y - 4 * u, 20 * u, 13 * u); g.globalAlpha = 1; if (has("cap")) return put(g, "cap", x, y + 1.5 * u - (z || 0) * s * .7, u * .82); g.save(); g.translate(x, y - (z || 0) * s * .7); g.scale(u, u); const l = g.createLinearGradient(-7, 0, 7, 0); l.addColorStop(0, "#2a8f8a"); l.addColorStop(.5, "#146a6c"); l.addColorStop(1, "#073b42"); g.fillStyle = l; g.beginPath(); g.moveTo(-7.4, 2); g.bezierCurveTo(-7.4, -9.5, 7.4, -9.5, 7.4, 2); g.quadraticCurveTo(0, 6.6, -7.4, 2); g.fill();
    g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#ffc845"; g.lineWidth = .9; g.beginPath(); g.moveTo(-7.3, .6); g.quadraticCurveTo(0, 5, 7.3, .6); g.stroke(); g.lineWidth = .6; g.beginPath(); for (let i = 0; i <= 12; i++) { const t = i / 6 - 1; g.lineTo(t * 7.1, 1 + (1 - t * t) * 2.6 - (i & 1 ? 2.4 : .4)); } g.stroke(); g.save(); g.translate(0, -3); g.scale(.62, .62); g.strokeStyle = "#fff0b8"; g.lineWidth = 1.3; horn(g); g.restore(); g.fillStyle = "#e2452f"; g.beginPath(); g.arc(0, -7.2, 1.1, 0, TAU); g.fill(); g.restore();
  }
  /* the lighthouse: darkness over the circle, a beam goes round in it. Whoever asks for less movement sees half the circle, by turns */
  let dark; function lamp(g, V, R, a, k) {
    const s = V.s, r = (R + 8) * s, w = Math.ceil(r * 2), h = Math.ceil(r * 2 * K); if (!dark || dark.width !== w || dark.height !== h) dark = mk(w, h); const q = dark.getContext("2d"); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "copy"; q.fillStyle = "rgba(0,0,0,0)"; q.fillRect(0, 0, w, h); q.globalCompositeOperation = "source-over"; q.translate(w / 2, h / 2); q.scale(1, K);
    let e = q.createRadialGradient(0, 0, 0, 0, 0, r); e.addColorStop(0, "#050c16"); e.addColorStop(.86, "#050c16"); e.addColorStop(1, "rgba(5,12,22,0)"); q.fillStyle = e; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill(); q.globalCompositeOperation = "destination-out";
    const ox = -R * .72 * s, oy = -R * 1.15 * s, L = r * 2.6; for (const [d, al] of [[.3, .3], [.23, .5], [.17, .9]]) { q.globalAlpha = al; q.beginPath(); q.moveTo(ox, oy); q.arc(ox, oy, L, a - d, a + d); q.closePath(); q.fillStyle = "#000"; q.fill(); } q.globalAlpha = 1; g.globalAlpha = .965 * k; g.drawImage(dark, V.cx - w / 2, V.cy - h / 2); g.globalAlpha = 1;
  }

  /* Aim: a cone that opens with the power, dots inside it, an arc of power round the сақа */
  function aim(g, V, p) {
    const { s } = V, x = V.cx + p.x * s, y = V.cy + p.y * s * K, reach = p.reach * s;
    g.save(); g.translate(x, y); g.scale(1, K);
    if (p.cur) {                                       // the twist: an arrow round the сақа, longer for a stronger one
      const m = Math.sign(p.cur), q = 15.5 * s, a0 = p.ang - Math.PI / 2 - m * .25, a1 = a0 + m * (.35 + 1.15 * Math.abs(p.cur)), ex = Math.cos(a1) * q, ey = Math.sin(a1) * q, dx = -Math.sin(a1) * m, dy = Math.cos(a1) * m; g.lineCap = g.lineJoin = "round";
      for (const [col, lw] of [["rgba(0,20,26,.55)", 3], ["#8ff5e2", 1.7]]) { g.strokeStyle = col; g.lineWidth = lw * s; g.beginPath(); g.arc(0, 0, q, a0, a1, m < 0); g.moveTo(ex - dx * 3.2 * s - dy * 2.4 * s, ey - dy * 3.2 * s + dx * 2.4 * s); g.lineTo(ex + dx * s, ey + dy * s); g.lineTo(ex - dx * 3.2 * s + dy * 2.4 * s, ey - dy * 3.2 * s - dx * 2.4 * s); g.stroke(); }
    }
    if (!p.blind && !p.lob) { g.save(); g.rotate(p.ang); const w = Math.tan(p.spread * 1.6) * reach, w0 = 2.4 * s, q = g.createLinearGradient(0, 0, 0, -reach);
    q.addColorStop(0, "rgba(255,244,214,.34)"); q.addColorStop(1, "rgba(255,244,214,0)"); g.fillStyle = q; g.beginPath();
    if (p.arc) { for (let i = 0; i <= 10; i++) g.lineTo(p.arc(reach / s * i / 10) * s - w0 - w * i / 10, -reach * i / 10); for (let i = 10; i >= 0; i--) g.lineTo(p.arc(reach / s * i / 10) * s + w0 + w * i / 10, -reach * i / 10); }
    else { g.moveTo(-w0, 0); g.lineTo(-w0 - w, -reach); g.lineTo(w0 + w, -reach); g.lineTo(w0, 0); } g.fill();
    const bend = d => { const t = d / s / (205 * (.22 + .78 * p.pow) * .9); return .5 * (p.slope || 0) * t * t * s; };
    for (let d = 11 * s, i = 0; d < reach; d += 6.2 * s, i++) { g.globalAlpha = 1 - d / reach * .85; g.fillStyle = "#fff6dc"; g.beginPath(); g.arc(bend(d) * Math.cos(p.ang) + (p.arc ? p.arc(d / s) * s : 0), -d + bend(d) * Math.sin(p.ang), Math.max(.5, 1.15 - i * .07) * s, 0, TAU); g.fill(); }
    g.restore(); } g.globalAlpha = 1;                 // in a hard duel only the arc of power is left
    if (p.lob && p.pow > 0 && !p.blind) {              // навес: its shadow waits at the landing place, the way there is an arc in the air
      g.save(); g.rotate(p.ang); g.translate(0, -p.hop * s); g.globalAlpha = .55; g.drawImage(shadow, -7 * s, -5.5 * s, 14 * s, 11 * s); g.restore(); g.save(); g.scale(1, 1 / K); g.fillStyle = "#8ff5e2";
      for (let i = 1; i < 11; i++) { const t = i / 11, d = p.hop * t * s, z = 4 * t * (1 - t) * p.hop * .3 * s; g.globalAlpha = .95; g.beginPath(); g.arc(Math.sin(p.ang) * d, -Math.cos(p.ang) * d * K - z, 1.05 * s, 0, TAU); g.fill(); } g.restore(); g.globalAlpha = 1;
    }
    if (p.stop && p.pow > 0) {                         // the place where it stops by itself, a сақа wide
      g.save(); g.rotate(p.ang); g.translate((p.arc ? p.arc(p.hop) : 0) * s, -p.hop * s); if (p.slope) { const t = p.hop / (205 * (.22 + .78 * p.pow) * .5); g.translate(.5 * p.slope * t * t * Math.cos(p.ang) * s, .5 * p.slope * t * t * Math.sin(p.ang) * s); } g.globalAlpha = .95; g.strokeStyle = "rgba(4,24,30,.7)"; g.lineWidth = 2 * s; g.beginPath(); g.arc(0, 0, 4.6 * s, 0, TAU); g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 1 * s; g.beginPath(); g.arc(0, 0, 4.6 * s, 0, TAU); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, 1 * s, 0, TAU); g.fill(); g.restore();
    } else if (p.hop && p.pow > 0 && !(p.lob && p.blind)) {   // the place where the сақа comes down
      g.save(); g.rotate(p.ang); g.translate(0, -p.hop * s); g.globalAlpha = .95; g.strokeStyle = "#fff"; g.lineWidth = .9 * s; g.setLineDash([2.2 * s, 1.6 * s]); g.beginPath(); g.arc(0, 0, 5 * s, 0, TAU); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(-1.8 * s, 0); g.lineTo(1.8 * s, 0); g.moveTo(0, -1.8 * s); g.lineTo(0, 1.8 * s); g.stroke(); g.restore();
    }
    const r = 11.5 * s, a0 = Math.PI * .5; g.lineCap = "round"; g.lineWidth = 2.1 * s; g.strokeStyle = "rgba(0,0,0,.42)"; g.beginPath(); g.arc(0, 0, r, a0 - 2.2, a0 + 2.2); g.stroke();
    if (p.pow > 0) { g.lineWidth = 1.5 * s; g.strokeStyle = p.pow < .45 ? "#ffe08a" : p.pow < .78 ? "#ff9b3d" : "#ff4a30"; g.beginPath(); g.arc(0, 0, r, a0 + 2.2 - 4.4 * p.pow, a0 + 2.2); g.stroke(); }
    if (p.want) { const q = a0 + 2.2 - 4.4 * p.want; g.lineWidth = 1.7 * s; g.strokeStyle = "#fff6b0"; g.beginPath(); g.moveTo(Math.cos(q) * (r - 2.6 * s), Math.sin(q) * (r - 2.6 * s)); g.lineTo(Math.cos(q) * (r + 3.4 * s), Math.sin(q) * (r + 3.4 * s)); g.stroke(); }
    g.restore();
  }

  /* перекати-поле: a ball of dry twigs, drawn once, then turned as it rolls */
  /* баран: runs across the field sideways to us, painted once per frame from simple shapes. d: which way, t: how far it has run */
  function ram(g, x, y, r, d, t, still) {
    if (has("ram0")) { g.globalAlpha = .75; g.drawImage(shadow, x - r * 1.75, y - r * .4, r * 3.9, r * 1.6); g.globalAlpha = 1; return put(g, "ram" + (still ? 1 : ((Math.floor(t / Math.PI * 2 * d) % 4) + 4) % 4), x, y + r * .45, r * 3.7 / 20, 1, d < 0); }
    const u = r / 5, hop = still ? 0 : Math.abs(Math.sin(t * .5)) * 1.1 * u, leg = (px, ph) => { const a = still ? 0 : Math.sin(t + ph) * .55; g.save(); g.translate(px, 1.2); g.rotate(a); g.fillStyle = "#3a2a22"; g.beginPath(); g.roundRect(-.55, 0, 1.1, 4.6, .5); g.fill(); g.fillStyle = "#14100e"; g.fillRect(-.6, 4, 1.25, .8); g.restore(); };
    g.globalAlpha = .75; g.drawImage(shadow, x - r * 1.75, y - r * .35, r * 3.7, r * 1.5); g.globalAlpha = 1; g.save(); g.translate(x, y - r * .75 - hop); g.scale(u * d * 1.12, u * 1.12);
    leg(-3.4, 0); leg(3, 2.2); leg(-2.2, 3.1); leg(4.1, 5.2);
    const wool = (c, k, dx, dy) => { g.fillStyle = c; g.beginPath(); for (const [a, b, q] of [[-4.4, -.6, 2.5], [-2.6, -2.7, 2.7], [.2, -3.3, 2.8], [2.8, -2.4, 2.6], [4, -.2, 2.4], [2.2, 1.5, 2.5], [-.6, 1.9, 2.6], [-3.2, 1.3, 2.5], [0, -.6, 3.6]]) { g.moveTo(a + dx + q * k, b + dy); g.arc(a + dx, b + dy, q * k, 0, TAU); } g.fill(); };
    wool("#5b4a3e", 1.1, 0, .25); wool("#efe3cd", 1, 0, 0); wool("#fffaf0", .62, -.3, -.9); g.strokeStyle = "rgba(150,124,94,.75)"; g.lineWidth = .32; g.lineCap = "round"; for (const [a, b] of [[-3.6, -.8], [-1.4, .7], [1, -1.4], [2.6, .6], [-1.8, -2.4], [.4, 1.6]]) { g.beginPath(); g.arc(a, b, .85, .4, 3.6); g.stroke(); }
    g.save(); g.translate(6.1, -2.3); g.rotate(still ? 0 : Math.sin(t * .5) * .1); g.fillStyle = "#2c1f1a"; g.beginPath(); g.ellipse(1.2, .5, 2.7, 1.75, .5, 0, TAU); g.fill(); g.fillStyle = "#4a362c"; g.beginPath(); g.ellipse(.9, .1, 2, 1.15, .5, 0, TAU); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(1.2, -.35, .5, 0, TAU); g.fill(); g.fillStyle = "#000"; g.beginPath(); g.arc(1.35, -.35, .27, 0, TAU); g.fill();
    for (const [c, w] of [["#5c3a16", 1.75], ["#f0b84e", 1.1]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 22; i++) { const a = -2.3 - i / 22 * 5.4, q = 2.5 * (1 - i / 34); g.lineTo(-.9 + Math.cos(a) * q, .1 + Math.sin(a) * q); } g.stroke(); } g.restore(); g.restore();
  }
  let weed; function tumble(g, x, y, r, turn, hop) {
    if (!weed) {
      weed = mk(200, 200); const q = weed.getContext("2d"), rn = rng(19); q.translate(100, 100); const e = q.createRadialGradient(-20, -26, 6, 0, 0, 88); e.addColorStop(0, "rgba(150,104,52,.9)"); e.addColorStop(1, "rgba(66,38,18,.92)"); q.fillStyle = e; q.beginPath(); q.arc(0, 0, 80, 0, TAU); q.fill(); q.lineCap = "round";
      for (let i = 0; i < 150; i++) { const a = rn() * TAU, b = a + 1 + rn() * 2.6, r1 = 55 + rn() * 37, r2 = 48 + rn() * 42; q.strokeStyle = ["#e9c27a", "#4a2b13", "#b98744", "#f6dca0", "#7c5426"][i % 5]; q.globalAlpha = .55 + rn() * .4; q.lineWidth = 1.2 + rn() * 2; q.beginPath(); q.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); q.quadraticCurveTo((rn() - .5) * 90, (rn() - .5) * 90, Math.cos(b) * r2, Math.sin(b) * r2); q.stroke(); }
    }
    g.globalAlpha = .75; g.drawImage(shadow, x - r * 1.2, y - r * .5, r * 3.1, r * 1.9); g.globalAlpha = 1; g.save(); g.translate(x, y - r * .45 - hop); g.rotate(turn); g.drawImage(weed, -r * 1.14, -r * 1.14, r * 2.28, r * 2.28); g.restore();
    const e = g.createRadialGradient(x - r * .4, y - r * .95 - hop, 0, x, y - r * .45 - hop, r * 1.1); e.addColorStop(0, "rgba(255,236,190,.34)"); e.addColorStop(.6, "rgba(40,20,8,0)"); e.addColorStop(1, "rgba(30,14,6,.42)"); g.fillStyle = e; g.beginPath(); g.arc(x, y - r * .45 - hop, r * 1.02, 0, TAU); g.fill();
  }

  /* Altai: a lid of fog over the circle, painted once. While it closes, a round hole in it gets smaller */
  let lid, lidKey, veil; function fog(g, V, R, k) {
    const s = V.s, r = (R + 9) * s, w = Math.ceil(r * 2), h = Math.ceil(r * 2 * K), key = w + "." + h;
    if (lidKey !== key) {
      lidKey = key; lid = mk(w, h); veil = mk(w, h); const q = lid.getContext("2d"), rn = rng(41); q.translate(w / 2, h / 2); q.scale(1, K); const e = q.createRadialGradient(0, 0, 0, 0, 0, r); e.addColorStop(0, "rgba(203,224,229,1)"); e.addColorStop(.8, "rgba(196,219,226,1)"); e.addColorStop(.9, "rgba(196,219,226,.72)"); e.addColorStop(1, "rgba(200,222,228,0)"); q.fillStyle = e; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill();
      for (let i = 0; i < 120; i++) { const a = rn() * TAU, d = Math.sqrt(rn()) * r * .84, x = Math.cos(a) * d, y = Math.sin(a) * d, z = r * (.12 + rn() * .2), c = rn() < .55 ? "250,254,255" : "150,184,196", e = q.createRadialGradient(x, y - z * .3, 0, x, y, z); e.addColorStop(0, `rgba(${c},.3)`); e.addColorStop(1, `rgba(${c},0)`); q.fillStyle = e; q.beginPath(); q.ellipse(x, y, z, z * .8, 0, 0, TAU); q.fill(); }
    }
    if (!k) return; let i = lid; if (k < 1) { const q = veil.getContext("2d"), o = (1 - k) * r * 1.25; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "copy"; q.drawImage(lid, 0, 0); q.globalCompositeOperation = "destination-out"; q.translate(w / 2, h / 2); q.scale(1, K); const e = q.createRadialGradient(0, 0, Math.max(0, o - r * .35), 0, 0, o + .01); e.addColorStop(0, "#000"); e.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = e; q.beginPath(); q.arc(0, 0, r * 1.3, 0, TAU); q.fill(); i = veil; }
    g.globalAlpha = Math.min(1, k * 4); g.drawImage(i, V.cx - w / 2, V.cy - h / 2); g.globalAlpha = 1;
  }

  /* беркут, seen from above: painted once, the wings are only pressed together a little when it beats them */
  let eagle; function wings() {
    eagle = mk(360, 240); const g = eagle.getContext("2d"); g.translate(180, 112); g.lineJoin = g.lineCap = "round";
    const feather = (x, y, a, l, w, c1, c2) => { g.save(); g.translate(x, y); g.rotate(a); const e = g.createLinearGradient(0, 0, 0, l); e.addColorStop(0, c1); e.addColorStop(1, c2); g.fillStyle = e; g.strokeStyle = "rgba(20,10,5,.55)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-w * .5, 0); g.quadraticCurveTo(-w * .75, l * .7, 0, l); g.quadraticCurveTo(w * .75, l * .7, w * .5, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); };
    for (let i = -3; i <= 3; i++) feather(i * 3, 42, -i * .13, 50 - Math.abs(i) * 3, 12, "#e9dcc0", "#2c1a10");
    for (const m of [-1, 1]) {
      g.save(); g.scale(m, 1);
      for (let i = 0; i < 9; i++) feather(24 + i * 11, 0 - i * 1.6, -.06 - i * .035, 50 - i * 1.2, 15, "#6b4527", "#23130b");      // the hind edge
      for (let i = 0; i < 7; i++) feather(116 + i * 3.2, -18 + i * .4, -.42 - i * .24, 62 - i * 2.6, 11.5, "#4c2f1b", "#160b07");      // the "fingers" at the end
      const e = g.createLinearGradient(0, -34, 0, 22); e.addColorStop(0, "#c98d43"); e.addColorStop(.45, "#8a5a2c"); e.addColorStop(1, "#4d2f1a"); g.fillStyle = e; g.beginPath(); g.moveTo(8, -20); g.bezierCurveTo(40, -40, 74, -40, 112, -30); g.quadraticCurveTo(142, -24, 132, -10); g.bezierCurveTo(100, 4, 60, 22, 10, 26); g.closePath(); g.fill();
      for (let r = 0; r < 3; r++) for (let i = 0; i < 11 - r; i++) { const x = 18 + i * 11 + r * 4, y = -17 + r * 11 - i * .5; g.fillStyle = ["rgba(236,186,104,.5)", "rgba(120,78,38,.8)", "rgba(92,58,30,.8)"][r]; g.beginPath(); g.ellipse(x, y, 7, 5.6, -.1, 0, TAU); g.fill(); g.strokeStyle = "rgba(40,22,10,.5)"; g.lineWidth = 1; g.beginPath(); g.arc(x, y - 1, 6, .4, 2.7); g.stroke(); }
      g.restore();
    }
    const b = g.createLinearGradient(-20, 0, 20, 0); b.addColorStop(0, "#b57c3a"); b.addColorStop(.5, "#80522a"); b.addColorStop(1, "#472a17"); g.fillStyle = b; g.beginPath(); g.moveTo(0, -46); g.bezierCurveTo(24, -36, 24, 14, 9, 54); g.quadraticCurveTo(0, 62, -9, 54); g.bezierCurveTo(-24, 14, -24, -36, 0, -46); g.fill();
    for (let r = 0; r < 6; r++) for (let i = -1; i <= 1; i++) { g.strokeStyle = "rgba(38,20,9,.45)"; g.lineWidth = 1.3; g.beginPath(); g.arc(i * 8 + (r % 2 ? 4 : 0), -22 + r * 11, 5, .3, 2.8); g.stroke(); }
    const h = g.createRadialGradient(-4, -60, 2, 0, -54, 20); h.addColorStop(0, "#ffd98a"); h.addColorStop(1, "#b4742c"); g.fillStyle = h; g.beginPath(); g.ellipse(0, -53, 12.5, 16, 0, 0, TAU); g.fill(); g.fillStyle = "#ffcf3a"; g.beginPath(); g.moveTo(-6, -66); g.quadraticCurveTo(0, -84, 3, -82); g.quadraticCurveTo(6, -74, 6, -66); g.fill(); g.fillStyle = "#3a332c"; g.beginPath(); g.moveTo(-1, -78); g.lineTo(3, -82); g.lineTo(4, -75); g.fill(); g.fillStyle = "#1a0d06"; for (const m of [-1, 1]) { g.beginPath(); g.arc(m * 7, -61, 2.2, 0, TAU); g.fill(); }
  }
  function soar(g, V, B) {
    if (!eagle) wings(); const s = V.s, x = V.cx + B.x * s, y = V.cy + B.y * s * K, w = 27 * s, h = w * 240 / 360, f = B.beat ? .84 + .16 * Math.cos((B.t || 0) * 13) : 1 - .03 * Math.sin((B.t || 0) * 2);
    const put = (px, py) => { g.save(); g.translate(px, py); g.scale(1, .92); g.rotate(B.a); g.scale(f, 1); g.drawImage(eagle, -w / 2, -h * 112 / 240, w, h); g.restore(); };
    g.save(); g.translate(x + B.z * .5 * s, y + B.z * .25 * s); g.scale(1, K); g.rotate(B.a); g.globalAlpha = .5; g.drawImage(shadow, -w * .46 * f, -w * .13, w * .92 * f, w * .2); g.drawImage(shadow, -w * .11, -w * .25, w * .22, w * .52); g.restore(); g.globalAlpha = 1; put(x, y - B.z * .7 * s);
  }

  /* a splinter of clay, snow, stone or bone: it tumbles, has a lit and a dark side and a shadow of its own */
  function chip(g, x, y, z, p) {
    const q = p.q * (p.u || 1), a = p.a; g.save(); g.globalAlpha *= .45; g.fillStyle = "#000"; g.beginPath(); g.ellipse(x + z * .35 + q * .3, y + z * .18 + q * .3, q, q * .6, 0, 0, TAU); g.fill(); g.restore();
    const P = []; for (let i = 0; i < 5; i++) { const t = a + i * 1.257, d = q * (.72 + .4 * Math.abs(Math.sin(p.s + i * 2.4))); P.push([x + Math.cos(t) * d, y - z + Math.sin(t) * d * .8]); }
    g.fillStyle = p.d; g.beginPath(); P.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.fill(); g.fillStyle = p.c; g.beginPath(); P.forEach((v, i) => { const X = v[0] - q * .16, Y = v[1] - q * .26; i ? g.lineTo(x + (X - x) * .82, y - z + (Y - y + z) * .82) : g.moveTo(x + (X - x) * .82, y - z + (Y - y + z) * .82); }); g.fill();
  }
  function hand(g, x, y, k) {                          // a fingertip for the first lesson
    g.save(); g.translate(x, y); g.scale(k, k); g.globalAlpha *= .95; g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.stroke();
    g.fillStyle = "rgba(255,255,255,.32)"; g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.fill(); g.restore();
  }

  /* circles that lie apart or float: each one is painted once, first all the clouds under them, then the circles, and then only moved */
  let isles = {}, isleKey = ""; function isle(place, r, V, part) {
    const key = place + V.s + "." + V.w; if (key !== isleKey) { isleKey = key; isles = {}; } const id = r + "/" + part; if (isles[id]) return isles[id]; const m = (r + 26) * V.s, w = Math.ceil(m * 2), h = Math.ceil(m * 2 * K);
    return isles[id] = ground(place, { w, h, s: V.s, cx: w / 2, cy: h / 2 }, r, [], 0, { only: part });
  }
  /* what moves over a field and has a picture of its own: balls of a juggler, fish, a toy train; a falling star draws its tail behind it */
  const PIC = { fish: 4.1, bee: 4.0, barrel: 4.7, snowball: 6.0, shead: 4.1, sjoint: 4.1, tloco: 4.9, twagon1: 4.9, twagon2: 4.9 }; function moved(g, V, m, x, y, D) {
    const s = V.s, way = m.run ? Math.sign(m.run) : m.orb ? (-Math.sin(D.clk * m.w + m.ph) * m.w >= 0 ? 1 : -1) : 1;
    if (m.pic === "meteor") {
      const a = m.run ? [way, 0] : [-Math.sin(D.clk * m.w + m.ph) * Math.sign(m.w), Math.cos(D.clk * m.w + m.ph) * Math.sign(m.w) * K], n = 13; g.save(); g.globalCompositeOperation = "lighter"; for (let i = n; i >= 0; i--) { const d = i * m.r * .62 * s, px = x - a[0] * d, py = y - a[1] * d - 1.5 * s, q = m.r * (1.5 - i * .085) * s, e = g.createRadialGradient(px, py, 0, px, py, q); e.addColorStop(0, i < 2 ? "rgba(255,250,220,.75)" : `rgba(255,${190 - i * 7},90,${.42 - i * .028})`); e.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = e; g.beginPath(); g.arc(px, py, q, 0, TAU); g.fill(); } g.restore();
      if (has("star")) turn(g, "star", x, y - 1.5 * s, m.r / 2.7 * s, D.calm ? 0 : D.clk * 3 * way); return;
    }
    if (!has(m.pic)) return; const hop = D.calm ? 0 : m.pic === "fish" ? Math.sin(D.clk * 5 + m.ph) * .7 * s : m.pic === "bee" ? 4 * s + Math.sin(D.clk * 9 + m.ph) * 1.2 * s : m.pic[0] === "j" ? Math.abs(Math.sin(D.clk * 4 + m.ph)) * 3 * s : 0;
    g.globalAlpha = .75; g.drawImage(shadow, x - m.r * 1.4 * s, y - m.r * .55 * s, m.r * 3.2 * s, m.r * 1.8 * s); g.globalAlpha = 1; put(g, m.pic, x, y + m.r * .75 * s - hop, m.r / (PIC[m.pic] || 4.6) * s, 1, m.snake ? m.snake[2] < 0 : way < 0);
  }

  function scene(g, V, bg, D) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(bg, D.shake || 0, 0); if (D.isles) for (const part of [1, 2]) for (const [x, y, r] of D.isles) { const c = isle(D.place, r, V, part); g.drawImage(c, V.cx + x * V.s - c.width / 2 + (D.shake || 0), V.cy + y * V.s * K - c.height / 2); }
    const X = b => V.cx + b.x * V.s + (D.shake || 0), Y = b => V.cy + b.y * V.s * K;
    if (D.fire && has("flame0")) { const [fx, fy] = hearth(V, D.R); put(g, "flame" + (D.calm ? 4 : Math.floor(D.time * 9) % 10), fx + (D.shake || 0), fy, V.s); }
    if (D.flash) { g.save(); g.translate(V.cx, V.cy); g.scale(1, K); g.globalAlpha = D.flash; g.strokeStyle = "#fff3cf"; g.lineWidth = 2.6 * V.s; for (const [x, y, r] of D.isles || [[0, 0, D.rim || D.R]]) { g.beginPath(); g.arc(x * V.s, y * V.s, r * V.s, 0, TAU); g.stroke(); } g.restore(); g.globalAlpha = 1; }
    if (D.rim && D.rim < D.R - .1) {                   // the circle has become narrower: the outer part is dark now
      g.save(); g.translate(V.cx + (D.shake || 0), V.cy); g.scale(1, K); g.fillStyle = "rgba(12,4,18,.5)"; g.beginPath(); g.arc(0, 0, D.R * V.s, 0, TAU); g.arc(0, 0, D.rim * V.s, 0, TAU, true); g.fill();
      g.lineWidth = 3.4 * V.s; g.strokeStyle = "rgba(255,200,69,.28)"; g.beginPath(); g.arc(0, 0, D.rim * V.s, 0, TAU); g.stroke(); g.lineWidth = 1.2 * V.s; g.strokeStyle = "#ffd76a"; g.stroke(); g.restore();
    }
    if (D.mark) { g.save(); g.translate(X(D.mark), Y(D.mark)); g.scale(1, K); g.rotate(D.bird && D.bird.t ? D.time * .8 : 0); const q = 9.6 * D.mark.k * V.s; g.lineCap = "butt"; for (const [c, lw] of [["rgba(20,10,0,.5)", 2.2], ["#ffd23f", 1.3]]) { g.strokeStyle = c; g.lineWidth = lw * V.s; g.setLineDash([q * .75, q * .2972]); g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); } g.setLineDash([]); g.restore(); }
    if (D.guide) {                                     // the throw that is shown: where to stand and which way it goes
      const P = (x, y) => [V.cx + x * V.s, V.cy + y * V.s * K], [x0, y0] = P(D.guide.x, D.guide.y); g.fillStyle = g.strokeStyle = "#ffd23f"; g.lineWidth = 1.1 * V.s; g.beginPath(); g.ellipse(x0, y0, 9.5 * V.s, 9.5 * V.s * K, 0, 0, TAU); g.globalAlpha = .3; g.fill(); g.globalAlpha = 1; g.stroke();
      let far = -99; D.guide.path.forEach(([x, y, up], i) => { if (Math.abs(y - far) < 4.4) return; far = y; const q = P(x, y); g.globalAlpha = up ? .55 : .95; g.beginPath(); g.arc(q[0], q[1], (up ? .8 : 1.25) * V.s, 0, TAU); g.fill(); }); g.globalAlpha = 1;
    }
    if (D.trail) { g.lineCap = g.lineJoin = "round"; for (const [c, w] of [["rgba(20,10,0,.35)", 3.4], ["rgba(255,215,106,.85)", 1.5]]) { g.strokeStyle = c; g.lineWidth = w * V.s; g.beginPath(); for (const p of D.trail) g.lineTo(X({ x: p[0] }), Y({ y: p[1] }) - p[2] * V.s); g.stroke(); } }
    for (const a of D.aims || (D.aim ? [D.aim] : [])) { if (a.shade) g.globalAlpha = .5; aim(g, V, a); g.globalAlpha = 1; }
    if (D.kind && D.kind !== "usual") { const b = D.bones.find(q => q.saka); if (b && !b.fade) { g.save(); g.translate(X(b), Y(b)); g.scale(1, K); const q = 10.5 * V.s; g.lineCap = "butt"; g.setLineDash(D.kind === "lead" ? [] : D.kind === "heavy" ? [q * .9, q * .147] : [q * .26, q * .2636]); g.lineWidth = 2.2 * V.s; g.strokeStyle = "rgba(10,14,18,.5)"; g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); g.lineWidth = 1.2 * V.s; g.strokeStyle = { heavy: "#ffb84d", light: "#a8f0ff", lead: "#c3ccd6" }[D.kind]; g.stroke(); g.setLineDash([]); g.restore(); } }
    for (const b of D.bones) if (b.white && !b.fade && !D.egg) {   // the white one stands on a round mat of its own, so it is known by its shape and not only by its colour
      g.save(); g.translate(X(b), Y(b)); g.scale(1, K); const q = 9.4 * V.s; g.fillStyle = "rgba(240,248,255,.3)"; g.beginPath(); g.arc(0, 0, q, 0, TAU); g.fill(); g.lineWidth = 2.6 * V.s; g.strokeStyle = "rgba(6,20,40,.6)"; g.stroke(); g.lineWidth = 1.3 * V.s; g.strokeStyle = "#ffffff"; g.stroke(); g.restore();
    }
    const under = D.mist >= 1, L = D.bones.filter(b => !under || !b.home).sort((a, b) => a.y - b.y);
    if (D.flow) for (const [y0, y1, push] of D.flow) { g.lineCap = "round"; g.strokeStyle = "#eafcff"; const W = V.w / V.s + 30, m = Math.sign(push); for (let i = 0; i < 12; i++) { const k = (i * .618) % 1, x = ((k * 997 + D.time * Math.abs(push) * .13 * (.8 + k * .4)) % W) - W / 2, y = y0 + 2 + (y1 - y0 - 4) * ((i * .381 + .2) % 1), q = 7 * V.s * m; g.globalAlpha = .38; g.lineWidth = .55 * V.s; g.beginPath(); const px = V.cx + x * m * V.s, py = V.cy + y * V.s * K; g.moveTo(px, py); g.quadraticCurveTo(px + q * .5, py - V.s * .8, px + q, py); g.stroke(); } g.globalAlpha = 1; }
    if (D.bricks && D.bricks.length) { const l = D.bricks.slice().sort((a, b) => a.y - b.y); for (const part of [1, 0]) for (const r of l) brick(g, V.cx + r.x * V.s, Y(r), r.r * V.s, D.snow, part); }
    const P = D.props || [], blob = p => { g.globalAlpha = .8 * (p.al == null ? 1 : p.al); g.drawImage(shadow, X(p) - p.sh * .46 * V.s, Y(p) - p.sh * .30 * V.s, p.sh * 1.16 * V.s, p.sh * .68 * V.s); g.globalAlpha = 1; }; for (const p of P) if (p.flat && has(p.n)) { if (p.sh) blob(p); g.globalAlpha = p.al == null ? 1 : p.al; if (p.turn == null) put(g, p.n, X(p), Y(p), p.u * V.s, 1, p.flip); else turn(g, p.n, X(p), Y(p), p.u * V.s, p.turn, K); g.globalAlpha = 1; }
    if (D.under) D.under(g); for (const p of P) if (!p.flat && p.sh) blob(p);
    for (const b of L) { if (b.sunk && b.sunk !== "stop" && !b.pit || b.dumb && !b.help && !b.mirage || b.ball || b.nest !== undefined || D.egg && b.white) continue; g.globalAlpha = 1; if ((b.fade || 0) < .99 && !b.sink && !b.mirage && !(b.al < .5)) { g.save(); g.globalAlpha = 1 - (b.fade || 0); boneShadow(g, X(b), Y(b), V.s, b.a, b.k, b.z); g.restore(); } }
    const tall = P.filter(p => !p.flat && has(p.n)).sort((a, b) => a.y - b.y); let nt = 0; const stand = y => { while (nt < tall.length && tall[nt].y <= y) { const p = tall[nt++]; if (p.draw) { p.draw(g, V, X, Y); continue; } g.globalAlpha = p.al == null ? 1 : p.al; if (p.turn) turn(g, p.n, X(p), Y(p) - (p.z || 0) * V.s, p.u * V.s, p.turn); else put(g, p.n, X(p), Y(p) - (p.z || 0) * V.s, p.u * V.s, 1, p.flip); g.globalAlpha = 1; } };
    for (const b of L) { stand(b.y); if (b.sunk && b.sunk !== "stop" && !b.pit || b.dumb && !b.help && !b.mirage || b.ball || b.nest !== undefined || D.egg && b.white) continue; const q = b.sink || 0; g.globalAlpha = (1 - (b.fade || 0)) * (1 - q * q) * (b.al === undefined ? 1 : b.al); if (g.globalAlpha < .01) continue; bone(g, X(b), Y(b), V.s, b.a, b.roll, b.k * (1 - q * .55), b.dye, b.z); if (b.boom && !b.fade) fuse(g, X(b), Y(b) - (b.z || 0) * V.s * .7, V.s, D.calm ? 0 : D.time + b.id); }
    stand(1e9); g.globalAlpha = 1;
    if (D.ropes) for (const [a, b, l] of D.ropes) {   // a rope between two asyks: the looser, the more it bends
      const ax = X(a), ay = Y(a) - (a.z || 0) * V.s * .8, bx = X(b), by = Y(b) - (b.z || 0) * V.s * .8, d = Math.hypot(a.x - b.x, a.y - b.y), w = Math.sqrt(Math.max(0, l * l - d * d)) * .42 * (a.id & 1 ? 1 : -1) * V.s, n = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / n * w, ny = (bx - ax) / n * w * K, way = (o = 0) => { g.beginPath(); g.moveTo(ax + o, ay + o); g.bezierCurveTo(ax + (bx - ax) * .3 + nx + o, ay + (by - ay) * .3 + ny + o, ax + (bx - ax) * .7 - nx * .7 + o, ay + (by - ay) * .7 - ny * .7 + o, bx + o, by + o); g.stroke(); };
      g.lineCap = "round"; g.strokeStyle = "rgba(0,0,0,.4)"; g.lineWidth = 2 * V.s; way(.7 * V.s); g.strokeStyle = "#6b4420"; g.lineWidth = 1.9 * V.s; way(); g.strokeStyle = "#f0cf92"; g.lineWidth = 1.2 * V.s; way(); g.strokeStyle = "#a5713a"; g.lineWidth = 1.2 * V.s; g.lineCap = "butt"; g.setLineDash([.5 * V.s, 1.1 * V.s]); way(); g.setLineDash([]);
      for (const [x, y] of [[ax, ay], [bx, by]]) for (const [r, c] of [[1.75, "#5a3817"], [1.4, "#e2b877"], [.6, "#8a5c2a"]]) { g.fillStyle = c; g.beginPath(); g.arc(x, y - .3 * V.s, r * V.s, 0, TAU); g.fill(); }
    }
    for (const b of L) if ((b.num || b.white && !D.egg) && !(b.fade > .3) && !b.sink) {
      const x = X(b), y = Y(b) - (b.z || 0) * V.s, z = D.tinyn ? .62 : b.k < .8 ? .76 : 1, q = 3.5 * z * V.s, last = D.due >= 0 ? b.num - D.due : 0, on = D.due >= 0 ? last < 2 : b.num === D.next; g.lineWidth = .7 * V.s; g.beginPath();
      if (b.white) { g.moveTo(x, y - q * 1.05); g.quadraticCurveTo(x + q * .6, y - q * .75, x + q, y - q * .75); g.quadraticCurveTo(x + q * 1.05, y + q * .5, x, y + q * 1.15); g.quadraticCurveTo(x - q * 1.05, y + q * .5, x - q, y - q * .75); g.quadraticCurveTo(x - q * .6, y - q * .75, x, y - q * 1.05); g.fillStyle = "#1f5fc4"; g.fill(); g.strokeStyle = "#ffffff"; g.stroke(); continue; }
      g.arc(x, y, q, 0, TAU); g.fillStyle = on ? "#ffd23f" : "#0b2227"; g.fill(); g.strokeStyle = on ? "#5a3300" : "#f8ecd0"; g.stroke(); g.fillStyle = on ? "#2b1600" : "#f8ecd0"; g.font = `800 ${4.9 * z * V.s}px Unbounded, "Golos Text", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(D.due >= 0 ? Math.max(0, last) : b.num, x, y + .25 * V.s);
    }
    if (D.guide && D.guide.spot) { g.save(); g.translate(V.cx + D.guide.spot[0] * V.s, V.cy + D.guide.spot[1] * V.s * K); g.scale(1, K); for (const [c, w] of [["rgba(30,16,0,.6)", 2.6], ["#ffd23f", 1.5]]) { g.strokeStyle = c; g.lineWidth = w * V.s; g.beginPath(); g.arc(0, 0, 9 * V.s, 0, TAU); g.stroke(); } g.restore(); }
    if (D.caps && D.caps.down > 0) for (const b of L) if (b.home && !b.fade && !b.out && !b.touched) { g.globalAlpha = Math.min(1, D.caps.down * 3); cap(g, X(b), Y(b), V.s, (1 - D.caps.down) * 26); g.globalAlpha = 1; }
    if (D.lamp) lamp(g, V, D.R, 1.05 + Math.sin(D.clk * (D.calm ? .35 : .8)) * .62, D.lamp);
    if (D.mist > 0) { fog(g, V, D.R, D.mist); if (D.faint) for (const b of D.bones) if (b.home) { g.globalAlpha = .3 * D.mist; bone(g, X(b), Y(b), V.s, b.a, b.roll, b.k, b.dye, 0); } g.globalAlpha = 1; }
    for (const m of (D.movers || []).some(m => m.coil) ? D.movers.slice().sort((a, b) => a.y - b.y) : D.movers || []) if (m.pic) moved(g, V, m, X(m), Y(m), D); else if (m.coil) { const q = m.head ? "drake" : "joint", u = m.r * (m.head ? .30 : .21) * V.s; if (!has(q)) continue; g.globalAlpha = .75; g.drawImage(shadow, X(m) - m.r * 1.5 * V.s, Y(m) - m.r * .7 * V.s, m.r * 3.4 * V.s, m.r * 2 * V.s); g.globalAlpha = 1; put(g, q, X(m), Y(m) + m.r * .8 * V.s - (D.calm ? 0 : Math.abs(Math.sin(D.clk * 5 + m.ph)) * .8 * V.s), u, 1); } else if (m.keeper && has("keeper")) { g.globalAlpha = .75; g.drawImage(shadow, X(m) - m.r * 1.5 * V.s, Y(m) - m.r * .5 * V.s, m.r * 3.4 * V.s, m.r * 1.8 * V.s); g.globalAlpha = 1; put(g, "keeper", X(m), Y(m) + m.r * .7 * V.s - (D.calm ? 0 : Math.abs(Math.sin(D.clk * 7)) * 1.1 * V.s), m.r * .235 * V.s, 1); } else if (m.pend && has("gear1")) { const px = V.cx, py = V.cy + (m.y - 46) * V.s * K; g.lineCap = "round"; for (const [c, w] of [["rgba(0,0,0,.35)", 2.6], ["#7a4d1c", 1.9], ["#ffd98a", .7]]) { g.strokeStyle = c; g.lineWidth = w * V.s; g.beginPath(); g.moveTo(px, py); g.lineTo(X(m), Y(m)); g.stroke(); } g.globalAlpha = .8; g.drawImage(shadow, X(m) - m.r * 1.3 * V.s, Y(m) - m.r * .8 * V.s, m.r * 3 * V.s, m.r * 2.4 * V.s); g.globalAlpha = 1; turn(g, "gear1", X(m), Y(m), m.r / 8.5 * V.s, D.calm ? 0 : m.x * .1, K); } else if (m.orb || m.run) mover(g, X(m), Y(m), m.r * V.s, m, m.run ? Math.sign(m.run) : m.y > m.orb[1] ? -1 : 1, D.clk, D.calm, m.orb && !m.off ? [X({ x: m.orb[0] }), Y({ y: m.orb[1] })] : null, m.wagon && !D.movers.some(q => q.wagon && (q.ph - m.ph) * m.run > 0)); else if (m.ram) ram(g, X(m), Y(m), m.r * V.s, Math.cos(D.clk * m.w + m.ph) < 0 ? -1 : 1, m.x * .62, D.calm); else tumble(g, X(m), Y(m), m.r * V.s, m.x / m.r, Math.abs(Math.sin(m.x * .22)) * 1.6 * V.s);
    for (const p of D.dust || []) { g.globalAlpha = Math.min(1, p.l * p.o); if (p.n) { if (has(p.n)) turn(g, p.n, V.cx + p.x * V.s, V.cy + p.y * V.s * K - p.z * V.s, p.r * V.s, p.a); continue; } if (p.q) { chip(g, V.cx + p.x * V.s, V.cy + p.y * V.s * K, p.z * V.s, p); continue; } g.fillStyle = p.c; g.beginPath(); g.arc(V.cx + p.x * V.s, V.cy + p.y * V.s * K - p.z * V.s, p.r * V.s, 0, TAU); g.fill(); }
    if (D.wave > 0 && D.wave < 1) {                    // the Caspian runs over the field and draws back
      const e = Math.sin(D.wave * Math.PI), y0 = V.cy + (-D.R - 8 + e * (2 * D.R + 14)) * V.s * K, path = (d, al, col) => { g.globalAlpha = al; g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, y0 + d); for (let x = 0; x <= V.w + 12; x += 12) { const u = x / V.s; g.lineTo(x, y0 + d + (Math.sin(u * .12 + D.time * 3) * 2 + Math.sin(u * .31 - D.time * 2) * .8) * V.s); } g.lineTo(V.w, 0); g.fill(); };
      path(1.6 * V.s, .75 * e, "#f6fffc"); path(0, .5 * e, "#3fb2bd"); path(-7 * V.s, .16, "#eafffb"); g.globalAlpha = 1;
    }
    if (D.wind) {                                     // light streaks run with the wind
      g.lineCap = "round"; g.strokeStyle = "#fff"; const n = 4 + Math.abs(D.wind) * 3, sp = 16 + Math.abs(D.wind) * 15, W = V.w / V.s + 30;
      for (let i = 0; i < n; i++) { const k = (i * .618) % 1, x = ((k * 7919 + D.time * sp * (.75 + k * .5)) % W) * Math.sign(D.wind), X0 = D.wind > 0 ? x - 15 : V.w / V.s + 15 + x, y = V.h * (.2 + .68 * ((i * .381 + .1) % 1)) + Math.sin(D.time * 1.3 + i) * V.s * 1.5, q = (7 + Math.abs(D.wind) * 3) * V.s * Math.sign(D.wind);
        g.globalAlpha = .13 + .05 * Math.abs(D.wind); g.lineWidth = .5 * V.s; g.beginPath(); g.moveTo(X0 * V.s, y); g.quadraticCurveTo(X0 * V.s + q * .5, y - V.s * 1.2, X0 * V.s + q, y); g.stroke(); }
      g.globalAlpha = 1;
    }
    if (D.bird) soar(g, V, D.bird);
    if (D.hand) hand(g, D.hand.x, D.hand.y, D.hand.k);
    g.textAlign = "center"; g.textBaseline = "middle";
    for (const f of D.floats || []) {
      g.globalAlpha = Math.min(1, f.l * 2.2); const sz = f.big ? 8.4 : 5.6; g.font = `800 ${sz * V.s}px Unbounded, "Golos Text", sans-serif`;
      const w = g.measureText(f.text).width / 2 + 2 * V.s, x = Math.max(w, Math.min(V.w - w, V.cx + f.x * V.s)), y = V.cy + f.y * V.s * K - (1 - f.l) * 13 * V.s;
      g.lineJoin = "round"; g.lineWidth = 1.7 * V.s; g.strokeStyle = "rgba(4,16,20,.8)"; g.strokeText(f.text, x, y); g.fillStyle = f.c || IVORY; g.fillText(f.text, x, y);
    }
    g.globalAlpha = 1;
  }

  /* The menu picture: a dyed сақа in front of two asyks */
  function hero(g, bg, box, dye, set) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(bg, 0, 0);
    const u = Math.min(box.w / 300, box.h / 190), cx = box.x + box.w / 2, cy = box.y + box.h / 2;
    const put = (name, d, x, y, w, rot) => {
      const px = cx + x * u, py = cy + y * u, W = w * u;
      g.save(); g.translate(px + W * .06, py + W * .1); g.rotate(rot - .36); g.globalAlpha = .75; g.drawImage(shadow, -W * .52, -W * .3, W * 1.04, W * .6); g.restore();
      g.save(); g.translate(px, py); g.rotate(rot); g.drawImage(big(name, d), -W / 2, -W / 2, W, W); g.restore();
    };
    put(set ? "alshy" : "shik", set || "bone", -66, -28, 150, .22); put("alshy", set || "bone", 74, -34, 142, .75); put("buk", dye, 4, 30, 196, .06);
  }
  /* made while the level opens, so that the first wisp of fog or the first look at the eagle doesn't hold a frame up */
  const warm = (V, R, mist, bird) => { if (mist) fog(null, V, R, 0); if (bird && !eagle) wings(); };
  const size = n => { const p = pics[n]; return [p[4], p[4] * p[3] / p[2]]; }, pic = (g, n, x, y, u) => { const p = pics[n], w = p[4] * u, h = w * p[3] / p[2]; g.drawImage(from[n] || sheet, p[0], p[1], p[2], p[3], x - w / 2, y - h / 2, w, h); };      // how big a picture is, and the picture round its middle
  root.Art = { sheets, things, has, put, size, pic, turn, soar, mover, shade: (g, x, y, w, h) => g.drawImage(shadow, x - w / 2, y - h / 2, w, h), warm, trim, init, ground, tone: p => { const q = (LANDS[p] || { sky: SKY[p] }).sky; return q && [q.b, q.c]; }, scene, hero, bone, boneShadow, big, K, DYES, rng };
})(typeof module !== "undefined" ? module.exports : globalThis);
