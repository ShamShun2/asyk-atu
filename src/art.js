/* Асық ату: everything that is painted on the canvas. Knows nothing about rules. */
(function (root) {
  "use strict";
  const K = .84, TAU = Math.PI * 2;                  // K: the field is seen from above at an angle
  const UNIT = .44;                                  // sprite units -> field units
  const DYES = { bone: null, red: "#e23a26", blue: "#1fb5b0", violet: "#8d55d8", green: "#58b83e", gold: "#f2ac22",
    silver: ["#e6f1ff", "#7d97bd", "#2c4470"], dawn: ["#ffd24a", "#f0452f", "#6a2bb0"], aurora: ["#7dffc8", "#17a7c9", "#7a35e0"],
    /* from the collection: [body, ornament, which one]: 0 ирек, a zigzag; 1 қошқар мүйіз, the ram's horn; 2 жұлдызша, a star */
    irek: { c: "#dc3122", o: "#ffd35a", m: 0 }, muiiz: { c: "#14948c", o: "#fff0cf", m: 1 }, jailaus: { c: "#4f9f3a", o: "#fff3c4", m: 0 }, juldyz: { c: "#3a3f9e", o: "#e8efff", m: 2 }, qyran: { c: "#33302f", o: "#ffc845", m: 1 }, hansaqa: { c: "#ffc02c", o: "#a5121f", m: 1 },
    sirek: { c: null, o: "#c9281c", m: 0 }, smuiiz: { c: null, o: "#1c62b8", m: 1 }, sjuldyz: { c: "#fff4da", o: "#c98500", m: 2 }, sqara: { c: "#7a4a2a", o: "#ffe9bd", m: 2 } };      // the last three are rare: light runs over them from top to bottom
  const IVORY = "#f8ecd0";
  let mk, img, meta, shadow, more;

  function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  /* mkCanvas(w,h) and loaded images come from outside, so node can paint too */
  function init(mkCanvas, images, atlasMeta, ornaments) {      // ornaments: loads the sheet of ornaments when it isn't among the images
    mk = mkCanvas; img = images; meta = atlasMeta; more = ornaments;
    shadow = mk(128, 128); const g = shadow.getContext("2d"), r = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    r.addColorStop(0, "rgba(0,0,0,.85)"); r.addColorStop(.45, "rgba(0,0,0,.5)"); r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  }
  function dyed(src, color, cell) {
    const w = src.width, h = src.height, c = mk(w, h), g = c.getContext("2d");
    g.drawImage(src, 0, 0); g.globalCompositeOperation = "multiply";
    if (Array.isArray(color)) { const q = cell || h; for (let y = 0; y < h; y += q) { const l = g.createLinearGradient(0, y + q * .24, 0, y + q * .76); color.forEach((c, i) => l.addColorStop(i / 2, c)); g.fillStyle = l; g.fillRect(0, y, w, q); } }
    else { g.fillStyle = color; g.fillRect(0, 0, w, h); }
    g.globalCompositeOperation = "screen"; g.globalAlpha = Array.isArray(color) ? .3 : .16; g.drawImage(src, 0, 0); g.globalAlpha = 1;
    g.globalCompositeOperation = "destination-in"; g.drawImage(src, 0, 0); return c;
  }
  /* an ornament: the same bone in the ornament's colour, cut out by the painted mask and laid over the body. mask: just this ornament */
  function painted(src, mask, d, cell) {
    const w = mask.width, h = mask.height, g = mask.getContext("2d"), p = g.getImageData(0, 0, w, h), a = p.data; for (let i = 0; i < a.length; i += 4) { a[i + 3] = a[i]; a[i] = a[i + 1] = a[i + 2] = 255; } g.putImageData(p, 0, 0);
    const top = dyed(src, d.o, cell), q = top.getContext("2d"); q.globalCompositeOperation = "destination-in"; q.imageSmoothingQuality = "high"; q.drawImage(mask, 0, 0, src.width, src.height);
    const c = mk(src.width, src.height), f = c.getContext("2d"); f.drawImage(d.c ? dyed(src, d.c, cell) : src, 0, 0); f.drawImage(top, 0, 0); return c;
  }
  const cut = (i, x, y, w, h) => { const c = mk(w, h); c.getContext("2d", { willReadFrequently: true }).drawImage(i, x, y, w, h, 0, 0, w, h); return c; };
  /* one coloured cell of the sheet, made when a bone first lies that way. The whole sheet took half a second and 22 MB for every colour.
     The sheet with ornaments is heavy, so the site loads it only for those who have one; until it comes the bone is plain */
  let cells = {}, made = 0, asked = 0;
  function cell(dye, yaw, roll) {
    const l = cells[dye] || (cells[dye] = []), k = roll * meta.yaw + yaw; if (l[k]) return l[k];
    const c = meta.cell, d = DYES[dye], src = cut(img.atlas, yaw * c, roll * c, c, c), m = img.m_atlas; made++;
    if (!d || !d.o) return l[k] = dyed(src, d, c);
    if (!m) { if (!asked && more) { asked = 1; more().then(i => { img.m_atlas = i; cells = {}; made = 0; }, () => { setTimeout(() => { asked = 0; cells = {}; }, 8000); }); } return l[k] = d.c ? dyed(src, d.c, c) : src; }
    const w = m.width / meta.yaw, h = m.height / 3 / meta.roll; return l[k] = painted(src, cut(m, yaw * w, d.m * m.height / 3 + roll * h, w, h), d, c);
  }
  const trim = () => { if (made > 400) { cells = {}; made = 0; } };
  /* a large picture of one bone; with a size it is coloured already small, which is six times less work for the collection */
  const bigs = {}, big = (name, dye, size) => {
    const i = img[name]; if (dye === "bone") return i; const k = name + dye + (size || ""), d = DYES[dye], m = img["m_" + name]; if (bigs[k]) return bigs[k];
    let src = i; if (size && size < i.width) { src = mk(size, size); const g = src.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(i, 0, 0, size, size); }
    return bigs[k] = d.o ? painted(src, cut(m, 0, d.m * m.height / 3, m.width, m.height / 3), d) : dyed(src, d);
  };

  /* One bone. x,y in screen px, s = px per field unit. */
  function bone(g, x, y, s, a, roll, k, dye, z) {
    const n = meta.yaw, st = TAU / n, yi = Math.round(a / st), rem = a - yi * st, yy = ((yi % n) + n) % n;
    const rr = ((Math.round(roll) % meta.roll) + meta.roll) % meta.roll, w = meta.span * UNIT * k * s, c = meta.cell;
    g.save(); g.translate(x, y - (z || 0) * s * .7); g.scale(1, K); g.rotate(rem); g.scale(1, 1 / K);
    if (dye === "bone" || !dye) g.drawImage(img.atlas, yy * c, rr * c, c, c, -w / 2, -w / 2, w, w); else g.drawImage(cell(dye, yy, rr), -w / 2, -w / 2, w, w); g.restore();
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
  };

  /* view: {w,h,s,cx,cy} in px (already multiplied by the pixel ratio) */
  function ground(place, view, R, rocks, lineY, extra) {
    const X = extra || {};
    const { w, h, s, cx, cy } = view, c = mk(w, h), g = c.getContext("2d"), P = SKY[place], rnd = rng(77);
    const far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
    let q = g.createRadialGradient(cx, cy + 8 * s, 5 * s, cx, cy + 8 * s, far * 1.02);
    q.addColorStop(0, P.a); q.addColorStop(.42, P.b); q.addColorStop(1, P.c); g.fillStyle = q; g.fillRect(0, 0, w, h);
    const X0 = -cx / s, X1 = (w - cx) / s, Y0 = -cy / s / K, Y1 = (h - cy) / s / K;
    const at = f => { g.save(); g.translate(cx, cy); g.scale(s, s * K); f(); g.restore(); };
    const area = (X1 - X0) * (Y1 - Y0);

    at(() => {                                       // surface texture
      g.lineCap = "round";
      if (place === "felt") {
        for (let i = 0; i < area * .55; i++) {
          const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), a = rnd() * TAU, l = .8 + rnd() * 2.4;
          g.strokeStyle = rnd() < .5 ? P.grain : "#00191c"; g.globalAlpha = .035 + rnd() * .06; g.lineWidth = .16 + rnd() * .2;
          g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .6 + rnd() - .5, y + Math.sin(a) * l * .6 + rnd() - .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
        }
      } else if (place === "jailau") {
        for (let i = 0; i < area * .8; i++) {          // short grass, combed a little by the wind
          const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0), l = 1 + rnd() * 2.2; g.strokeStyle = ["#d9f59a", "#17451f", "#a9d668", "#0f3a1b"][i % 4]; g.globalAlpha = .1 + rnd() * .16; g.lineWidth = .2 + rnd() * .2;
          g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + .2, y - l * .6, x + .5 + rnd() * .7, y - l); g.stroke();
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

    at(() => {                                       // the playing circle and its ornament
      const band = R + 8.6, n = Math.round(TAU * band / 15);
      if (place === "felt") {
        const disc = (r, col, dy, al) => { g.globalAlpha = al; g.fillStyle = col; g.beginPath(); g.arc(0, dy, r, 0, TAU); g.fill(); g.globalAlpha = 1; };
        for (let i = 4; i > 0; i--) disc(R + 15.5 + i * .7, "#001416", 1.4, .13);
        disc(R + 15.2, "#0f5557", 0, 1); disc(R + 14.6, "#c8402b", 0, 1); disc(R + 13.7, "#0b4246", 0, 1);
      }
      g.lineCap = g.lineJoin = "round";
      const horns = place === "felt" ? [["#02191b", .5, .55, 2.1], ["#35a99b", 1, 0, 1.75], ["#7fe0cc", .55, -.28, .5]]
        : place === "steppe" ? [["#1a0a08", .42, .3, 1.5], ["#e0a06a", .2, -.35, .9]] : place === "jailau" ? [["#0c2f16", .45, .4, 1.8], ["#f3ffd0", .5, 0, 1.3]] : place === "sand" ? [["#5d3415", .5, 0, 1.6], ["#fff2cc", .5, .6, .7]] : place === "night" ? [["#05061a", .5, .4, 1.7], ["#ffb067", .5, 0, 1.2]] : place === "charyn" ? [["#2f0e0d", .5, .4, 1.7], ["#ffcf97", .5, 0, 1.2]] : place === "caspi" ? [["#5a4425", .45, .4, 1.7], ["#fdfaf0", .65, 0, 1.2]] : place === "baikonur" ? [["#080b16", .5, .4, 1.7], ["#ffc845", .75, 0, 1.15]] : [["#e9fbff", .26, 0, 1.3], ["#ffffff", .35, -.3, .35]];
      for (let i = 0; i < n; i++) {
        g.save(); g.rotate(i / n * TAU); g.translate(0, -band);
        for (const [col, al, d, lw] of horns) { g.save(); g.rotate(-i / n * TAU); g.translate(d, d); g.rotate(i / n * TAU); g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = lw; g.scale(.92, .92); horn(g); g.restore(); }
        g.restore();
        if (place === "felt") { g.save(); g.rotate((i + .5) / n * TAU); g.translate(0, -band - .4); g.fillStyle = "#e2543b"; g.globalAlpha = 1; lozenge(g, 1.05); g.restore(); }
      }
      g.globalAlpha = 1;
      const inner = g.createRadialGradient(-R * .2, -R * .3, R * .1, 0, 0, R);
      const I = { felt: ["#2a8a83", "#12595a"], steppe: ["#c08050", "#84492d"], ice: ["#86cfe6", "#3480ab"], jailau: ["#a6d36c", "#4f9145"], sand: ["#ffdc9c", "#cf9a57"], night: ["#8e6f9c", "#37346f"], charyn: ["#f0b078", "#a9542f"], caspi: ["#fbe7b8", "#c4a56c"], baikonur: ["#93a3bd", "#465270"] }[place];
      inner.addColorStop(0, I[0]); inner.addColorStop(1, I[1]); g.fillStyle = inner; g.globalAlpha = place === "felt" ? .92 : .5; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
      if (place === "felt") for (let i = 0; i < R * R * 2.4; i++) {
        const r = Math.sqrt(rnd()) * R, t = rnd() * TAU, x = Math.cos(t) * r, y = Math.sin(t) * r, a = rnd() * TAU, l = .8 + rnd() * 2; g.strokeStyle = rnd() < .5 ? "#c9fff0" : "#00282a"; g.globalAlpha = .04 + rnd() * .06; g.lineWidth = .2;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
      }
      g.globalAlpha = 1;
      if (place === "steppe" || place === "sand" || place === "charyn" || place === "caspi") {     // a line scratched in the earth
        g.lineWidth = 1.7; g.strokeStyle = "rgba(28,10,6,.75)"; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
        g.lineWidth = .7; g.strokeStyle = "rgba(255,214,164,.75)"; g.beginPath(); g.arc(.35, .75, R + .4, 0, TAU); g.stroke();
      } else {
        g.lineWidth = 1.5; g.strokeStyle = "rgba(0,18,22,.5)"; g.beginPath(); g.arc(.3, .6, R, 0, TAU); g.stroke();
        g.lineWidth = 1.15; g.strokeStyle = place === "ice" ? "#ff5b45" : place === "night" ? "#ffc58a" : place === "baikonur" ? "#ffc845" : IVORY; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
        if (place === "felt") { g.lineWidth = .3; g.strokeStyle = "rgba(120,80,40,.7)"; g.setLineDash([.9, .9]); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.setLineDash([]); }
      }
      if (place === "baikonur") {                      // the launch pad: stripes round the circle
        g.lineWidth = 1.6; g.setLineDash([3.2, 3.2]); g.strokeStyle = "rgba(255,200,69,.9)"; g.beginPath(); g.arc(0, 0, R + 2.6, 0, TAU); g.stroke(); g.lineDashOffset = 3.2; g.strokeStyle = "rgba(10,13,24,.85)"; g.beginPath(); g.arc(0, 0, R + 2.6, 0, TAU); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
      }
      if (lineY) {                                     // where you throw from
        const L = 34, lg = g.createLinearGradient(-L, 0, L, 0), col = place === "ice" ? "255,120,100" : "248,236,208";
        lg.addColorStop(0, `rgba(${col},0)`); lg.addColorStop(.25, `rgba(${col},.75)`); lg.addColorStop(.75, `rgba(${col},.75)`); lg.addColorStop(1, `rgba(${col},0)`);
        g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = .8; g.beginPath(); g.moveTo(-L * .7, lineY + .5); g.lineTo(L * .7, lineY + .5); g.stroke();
        g.strokeStyle = lg; g.lineWidth = .7; g.beginPath(); g.moveTo(-L, lineY); g.lineTo(L, lineY); g.stroke();
      }
    });

    at(() => {
      for (const [x, y, r] of X.pools || []) {         // puddles
        const edge = (k, dy) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60 * TAU, q = r * k * (1 + .09 * Math.sin(t * 2 + x) + .07 * Math.sin(t * 3 + y) + .04 * Math.sin(t * 5)); g.lineTo(x + Math.cos(t) * q * 1.12, y + dy + Math.sin(t) * q * .9); } g.closePath(); };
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

    if (place !== "felt" && place !== "baikonur") at(() => {                 // edges: grass or snow, kept out of the lane
      const spots = Math.round(area * { steppe: .013, ice: .0062, jailau: .02, sand: .0045, night: .009, charyn: .004, caspi: 0, baikonur: .0035 }[place]);
      const list = []; for (let i = 0; i < spots; i++) { const x = X0 + rnd() * (X1 - X0), y = Y0 + rnd() * (Y1 - Y0); if (Math.abs(x) > R + (place === "ice" ? 34 : 18) || y < -R - 15 || y > (lineY || R) + 30) list.push([x, y]); }
      list.sort((a, b) => a[1] - b[1]);
      if (place === "ice") {                         // drifts: shadow, body, lit tops, each in one pass so the heaps melt together
        const puffs = []; for (const [x, y] of list) for (let j = 0; j < 9; j++) puffs.push([x + (rnd() - .5) * 22, y + (rnd() - .5) * 6, 2.2 + rnd() * 4.2]);
        puffs.sort((a, b) => a[1] - b[1]);
        for (const [x, y, r] of puffs) { g.globalAlpha = .5; g.drawImage(shadow, x - r * 1.2, y - r * .5, r * 3, r * 1.9); }
        g.globalAlpha = 1; g.fillStyle = "#7fb2d2"; for (const [x, y, r] of puffs) { g.beginPath(); g.ellipse(x, y, r, r * .6, 0, 0, TAU); g.fill(); }
        for (const [x, y, r] of puffs) { const e = g.createRadialGradient(x - r * .2, y - r * .35, 0, x - r * .1, y - r * .2, r); e.addColorStop(0, "rgba(250,254,255,.95)"); e.addColorStop(.5, "rgba(226,243,252,.75)"); e.addColorStop(1, "rgba(190,222,240,0)"); g.fillStyle = e; g.beginPath(); g.ellipse(x - r * .1, y - r * .2, r, r * .6, 0, 0, TAU); g.fill(); }
      }
      for (const [x, y] of list) {
        if (place === "jailau" && rnd() < .42) {       // wild tulips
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
      const fx = Math.max(17 * s, cx - (R + 1) * s), fy = cy - R * .86 * s * K, u = s; g.save(); g.globalCompositeOperation = "lighter"; const e = g.createRadialGradient(fx, fy, 0, fx, fy, 105 * s); e.addColorStop(0, "rgba(255,150,60,.6)"); e.addColorStop(.25, "rgba(255,120,50,.24)"); e.addColorStop(1, "rgba(255,100,40,0)"); g.fillStyle = e; g.fillRect(0, 0, w, h); g.restore();
      g.lineCap = "round"; g.drawImage(shadow, fx - 9 * u, fy - 2 * u, 18 * u, 9 * u);
      for (const [a, b, c1] of [[-6, 6, "#5a3120"], [6, -6, "#7a4528"]]) { g.strokeStyle = "#1c0d0a"; g.lineWidth = 2.9 * u; g.beginPath(); g.moveTo(fx + a * u, fy + 3.4 * u); g.lineTo(fx + b * u, fy); g.stroke(); g.strokeStyle = c1; g.lineWidth = 2.1 * u; g.beginPath(); g.moveTo(fx + a * u, fy + 3 * u); g.lineTo(fx + b * u, fy - .4 * u); g.stroke(); }
      for (const [k, c1] of [[1, "#ff6a24"], [.68, "#ffab36"], [.36, "#fff0b0"]]) { g.fillStyle = c1; g.beginPath(); g.moveTo(fx, fy + 2 * u); g.bezierCurveTo(fx - 7 * k * u, fy + 1 * u, fx - 5 * k * u, fy - 7 * k * u, fx - 1 * k * u, fy - 14 * k * u); g.bezierCurveTo(fx + 1 * k * u, fy - 9 * k * u, fx + 3 * k * u, fy - 10 * k * u, fx + 3.2 * k * u, fy - 11.5 * k * u); g.bezierCurveTo(fx + 7 * k * u, fy - 5 * k * u, fx + 6 * k * u, fy + 1.5 * u, fx, fy + 2 * u); g.fill(); }
    }

    if (place === "baikonur") {                      // a rocket waits at the edge of the field
      const u = s * .95, x = Math.min(w - 13 * s, cx + (R + 3) * s), y = cy - R * .7 * s * K; g.lineJoin = "round"; g.globalAlpha = .7; g.drawImage(shadow, x - 11 * u, y - 4 * u, 26 * u, 11 * u); g.globalAlpha = 1;
      g.strokeStyle = "#c2412c"; g.lineWidth = .7 * u; g.beginPath(); for (let k = 0; k < 6; k++) { g.moveTo(x + 6 * u, y - k * 5 * u); g.lineTo(x + 10 * u, y - (k + 1) * 5 * u); g.moveTo(x + 10 * u, y - k * 5 * u); g.lineTo(x + 6 * u, y - (k + 1) * 5 * u); } g.moveTo(x + 6 * u, y); g.lineTo(x + 6 * u, y - 30 * u); g.moveTo(x + 10 * u, y); g.lineTo(x + 10 * u, y - 30 * u); g.moveTo(x + 6 * u, y - 24 * u); g.lineTo(x + 2 * u, y - 24 * u); g.stroke();
      const b = g.createLinearGradient(x - 3.4 * u, 0, x + 3.4 * u, 0); b.addColorStop(0, "#fdfdf6"); b.addColorStop(.55, "#cfd6e2"); b.addColorStop(1, "#7c879c");
      for (const m of [-1, 1]) { g.fillStyle = "#d8452f"; g.beginPath(); g.moveTo(x + m * 2.6 * u, y - 10 * u); g.lineTo(x + m * 6 * u, y); g.lineTo(x + m * 2.4 * u, y); g.fill(); }
      g.fillStyle = b; g.beginPath(); g.moveTo(x - 3 * u, y); g.lineTo(x - 3 * u, y - 24 * u); g.quadraticCurveTo(x - 2.6 * u, y - 32 * u, x, y - 36 * u); g.quadraticCurveTo(x + 2.6 * u, y - 32 * u, x + 3 * u, y - 24 * u); g.lineTo(x + 3 * u, y); g.fill();
      g.fillStyle = "#1fb5b0"; g.fillRect(x - 3 * u, y - 19 * u, 6 * u, 3.4 * u); g.fillStyle = "#ffc845"; g.beginPath(); g.arc(x, y - 17.3 * u, 1.25 * u, 0, TAU); g.fill(); g.fillStyle = "#d8452f"; g.beginPath(); g.moveTo(x - 2.2 * u, y - 30 * u); g.quadraticCurveTo(x - 1.4 * u, y - 34 * u, x, y - 36 * u); g.quadraticCurveTo(x + 1.4 * u, y - 34 * u, x + 2.2 * u, y - 30 * u); g.fill();
    }
    if (X.walls) {                                     // rock faces: blocks along the line, a cliff behind the outer ones
      const red = [0, 1].map(i => dyed(img["rock" + i], "#e58c56")), list = [];
      for (const [x1, y1, x2, y2] of X.walls) {
        const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 3.6)), out = Math.abs(x1) > 24 ? Math.sign(x1) : 0;
        for (let i = 0; i <= n; i++) { const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; list.push([x + out * .6, y, 2.9 + rnd() * .5]); if (out) for (let k = 1; k < 4; k++) list.push([x + out * (3.6 + k * 4.4) + rnd() * 2, y - k * .8 + rnd() * 2, 3.8 + rnd() * 2.2]); }
      }
      list.sort((a, b) => a[1] - b[1]); for (const [x0, y0, z0] of list) { const x = cx + x0 * s, y = cy + y0 * s * K, z = z0 * s; g.globalAlpha = .75; g.drawImage(shadow, x - z * 1.25, y - z * .7, z * 3.1, z * 2.1); g.globalAlpha = 1; const d = z * 2 * 38 / 27; g.drawImage(red[Math.floor(rnd() * 2)], x - d / 2, y - d / 2 - z * .15, d, d); }
    }
    const stone = [0, 1].map(i => place === "charyn" ? dyed(img["rock" + i], "#ef9a68") : place === "caspi" ? dyed(img["rock" + i], "#cfe0dc") : img["rock" + i]);
    (rocks || []).forEach((r, i) => {
      const x = cx + r.x * s, y = cy + r.y * s * K, z = r.r * s;
      g.globalAlpha = .8; g.drawImage(shadow, x - z * 1.25, y - z * .85, z * 3.3, z * 2.3); g.globalAlpha = 1;
      const d = z * 2 * 38 / 27; g.drawImage(stone[i % 2], x - d / 2, y - d / 2 , d, d);
    });
    return c;
  }

  /* Aim: a cone that opens with the power, dots inside it, an arc of power round the сақа */
  function aim(g, V, p) {
    const { s } = V, x = V.cx + p.x * s, y = V.cy + p.y * s * K, reach = p.reach * s;
    g.save(); g.translate(x, y); g.scale(1, K);
    if (!p.blind) { g.save(); g.rotate(p.ang); const w = Math.tan(p.spread * 1.6) * reach, w0 = 2.4 * s, q = g.createLinearGradient(0, 0, 0, -reach);
    q.addColorStop(0, "rgba(255,244,214,.34)"); q.addColorStop(1, "rgba(255,244,214,0)"); g.fillStyle = q;
    g.beginPath(); g.moveTo(-w0, 0); g.lineTo(-w0 - w, -reach); g.lineTo(w0 + w, -reach); g.lineTo(w0, 0); g.fill();
    const bend = d => { const t = d / s / (205 * (.22 + .78 * p.pow) * .9); return .5 * (p.slope || 0) * t * t * s; };
    for (let d = 11 * s, i = 0; d < reach; d += 6.2 * s, i++) { g.globalAlpha = 1 - d / reach * .85; g.fillStyle = "#fff6dc"; g.beginPath(); g.arc(bend(d) * Math.cos(p.ang), -d + bend(d) * Math.sin(p.ang), Math.max(.5, 1.15 - i * .07) * s, 0, TAU); g.fill(); }
    g.restore(); } g.globalAlpha = 1;                 // in a hard duel only the arc of power is left
    if (p.hop && p.pow > 0) {                          // Baikonur: the place where the сақа comes down
      g.save(); g.rotate(p.ang); g.translate(0, -p.hop * s); g.globalAlpha = .95; g.strokeStyle = "#fff"; g.lineWidth = .9 * s; g.setLineDash([2.2 * s, 1.6 * s]); g.beginPath(); g.arc(0, 0, 5 * s, 0, TAU); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(-1.8 * s, 0); g.lineTo(1.8 * s, 0); g.moveTo(0, -1.8 * s); g.lineTo(0, 1.8 * s); g.stroke(); g.restore();
    }
    const r = 11.5 * s, a0 = Math.PI * .5; g.lineCap = "round"; g.lineWidth = 2.1 * s; g.strokeStyle = "rgba(0,0,0,.42)"; g.beginPath(); g.arc(0, 0, r, a0 - 2.2, a0 + 2.2); g.stroke();
    if (p.pow > 0) { g.lineWidth = 1.5 * s; g.strokeStyle = p.pow < .45 ? "#ffe08a" : p.pow < .78 ? "#ff9b3d" : "#ff4a30"; g.beginPath(); g.arc(0, 0, r, a0 + 2.2 - 4.4 * p.pow, a0 + 2.2); g.stroke(); }
    g.restore();
  }

  /* перекати-поле: a ball of dry twigs, drawn once, then turned as it rolls */
  let weed; function tumble(g, x, y, r, turn, hop) {
    if (!weed) {
      weed = mk(200, 200); const q = weed.getContext("2d"), rn = rng(19); q.translate(100, 100); const e = q.createRadialGradient(-20, -26, 6, 0, 0, 88); e.addColorStop(0, "rgba(150,104,52,.9)"); e.addColorStop(1, "rgba(66,38,18,.92)"); q.fillStyle = e; q.beginPath(); q.arc(0, 0, 80, 0, TAU); q.fill(); q.lineCap = "round";
      for (let i = 0; i < 150; i++) { const a = rn() * TAU, b = a + 1 + rn() * 2.6, r1 = 55 + rn() * 37, r2 = 48 + rn() * 42; q.strokeStyle = ["#e9c27a", "#4a2b13", "#b98744", "#f6dca0", "#7c5426"][i % 5]; q.globalAlpha = .55 + rn() * .4; q.lineWidth = 1.2 + rn() * 2; q.beginPath(); q.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); q.quadraticCurveTo((rn() - .5) * 90, (rn() - .5) * 90, Math.cos(b) * r2, Math.sin(b) * r2); q.stroke(); }
    }
    g.globalAlpha = .75; g.drawImage(shadow, x - r * 1.2, y - r * .5, r * 3.1, r * 1.9); g.globalAlpha = 1; g.save(); g.translate(x, y - r * .45 - hop); g.rotate(turn); g.drawImage(weed, -r * 1.14, -r * 1.14, r * 2.28, r * 2.28); g.restore();
    const e = g.createRadialGradient(x - r * .4, y - r * .95 - hop, 0, x, y - r * .45 - hop, r * 1.1); e.addColorStop(0, "rgba(255,236,190,.34)"); e.addColorStop(.6, "rgba(40,20,8,0)"); e.addColorStop(1, "rgba(30,14,6,.42)"); g.fillStyle = e; g.beginPath(); g.arc(x, y - r * .45 - hop, r * 1.02, 0, TAU); g.fill();
  }

  function hand(g, x, y, k) {                          // a fingertip for the first lesson
    g.save(); g.translate(x, y); g.scale(k, k); g.globalAlpha *= .95; g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.stroke();
    g.fillStyle = "rgba(255,255,255,.32)"; g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.fill(); g.restore();
  }

  function scene(g, V, bg, D) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(bg, D.shake || 0, 0);
    const X = b => V.cx + b.x * V.s + (D.shake || 0), Y = b => V.cy + b.y * V.s * K;
    if (D.flash) { g.save(); g.translate(V.cx, V.cy); g.scale(1, K); g.globalAlpha = D.flash; g.strokeStyle = "#fff3cf"; g.lineWidth = 2.6 * V.s; g.beginPath(); g.arc(0, 0, D.R * V.s, 0, TAU); g.stroke(); g.restore(); g.globalAlpha = 1; }
    if (D.aim) aim(g, V, D.aim);
    const L = D.bones.slice().sort((a, b) => a.y - b.y);
    for (const b of L) { g.globalAlpha = 1; if ((b.fade || 0) < .99) { g.save(); g.globalAlpha = 1 - (b.fade || 0); boneShadow(g, X(b), Y(b), V.s, b.a, b.k, b.z); g.restore(); } }
    for (const b of L) { g.globalAlpha = 1 - (b.fade || 0); bone(g, X(b), Y(b), V.s, b.a, b.roll, b.k, b.dye, b.z); }
    g.globalAlpha = 1;
    for (const m of D.movers || []) tumble(g, X(m), Y(m), m.r * V.s, m.x / m.r, Math.abs(Math.sin(m.x * .22)) * 1.6 * V.s);
    for (const p of D.dust || []) { g.globalAlpha = p.l * p.o; g.fillStyle = p.c; g.beginPath(); g.arc(V.cx + p.x * V.s, V.cy + p.y * V.s * K - p.z * V.s, p.r * V.s, 0, TAU); g.fill(); }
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
  root.Art = { trim, init, ground, scene, hero, bone, boneShadow, big, K, DYES, rng };
})(typeof module !== "undefined" ? module.exports : globalThis);
