// draws the icons and the picture for links from the game's own art. usage: node pictures.js FONT_DIR (woff files of Unbounded 800, cyrillic + cyrillic-ext + latin)
const fs = require("fs"), C = require("@napi-rs/canvas"), D = __dirname + "/../", F = process.argv[2]; if (F) fs.readdirSync(F).filter(f => /woff2$/.test(f) && /-800-/.test(f)).forEach((f, i) => C.GlobalFonts.registerFromPath(F + "/" + f, "U" + i));
const FONT = Array.from({ length: 6 }, (_, i) => "U" + i).join(","), { Asyk } = require("../src/engine.js"); globalThis.Path2D = C.Path2D; globalThis.document = { createElement: () => C.createCanvas(1, 1) }; globalThis.Asyk = Asyk;
const run = f => new Function(fs.readFileSync(D + "src/" + f, "utf8")).call(globalThis); run("lands.js"); run("art.js"); run("story.js"); const { Art, Story } = globalThis;
(async () => {
  const I = {}; for (const n of ["atlas", "alshy", "buk", "shik", "taike", "rock0", "rock1", "w_atlas", "m_atlas", "m_buk", "m_alshy", "m_shik", "m_taike", "rock2"]) I[n] = await C.loadImage(D + "gfx/" + n + ".webp");
  Art.init((w, h) => C.createCanvas(Math.max(1, Math.round(w)), Math.max(1, Math.round(h))), I, JSON.parse(fs.readFileSync(D + "gfx/atlas.json")));
  /* the icon: a red сақа in the ring with two bones flying apart */
  const icon = (n, pad) => { const c = C.createCanvas(n, n), g = c.getContext("2d"), k = n / 512; g.scale(k, k); const b = g.createRadialGradient(256, 190, 20, 256, 256, 390); b.addColorStop(0, "#1f8a83"); b.addColorStop(.55, "#0f5558"); b.addColorStop(1, "#052a2e"); g.fillStyle = b; g.fillRect(0, 0, 512, 512); g.translate(256, 256); g.scale(pad, pad);
    g.lineWidth = 15; g.strokeStyle = "#ffc845"; g.shadowColor = "#0008"; g.shadowBlur = 14; g.beginPath(); g.ellipse(0, 44, 214, 158, 0, 0, 7); g.stroke(); g.shadowBlur = 0; g.lineWidth = 3; g.strokeStyle = "#fff3c4"; g.beginPath(); g.ellipse(0, 41, 214, 158, 0, 3.4, 6); g.stroke();
    for (const [x, y, s, a, r, d] of [[-112, -58, 11, .6, 9, "bone"], [112, -66, 11, 2.3, 6, "gold"], [0, 74, 19.500, 1.1, 0, "red"]]) { Art.boneShadow(g, x, y + s * 1.500, s, a, 1, 0); Art.bone(g, x, y, s, a, r, 1, d, 0); } return c; };
  fs.mkdirSync(D + "icons", { recursive: true }); for (const [f, n, p] of [["icon-192", 192, 1], ["icon-512", 512, 1], ["mask-512", 512, .76], ["apple-180", 180, .92], ["icon-32", 32, 1.15]]) fs.writeFileSync(D + "icons/" + f + ".png", icon(n, p).toBuffer("image/png"));
  /* the picture for links, 1200 x 630 */
  const c = C.createCanvas(1200, 630), g = c.getContext("2d"), s = C.createCanvas(1200, 630); Story.paint(s, 1, "talk", Art, "red"); g.drawImage(s, 0, 0, 1200, 630); 
  g.textAlign = "center"; g.fillStyle = "#f8ecd0"; g.shadowColor = "#000c"; g.shadowBlur = 16; g.shadowOffsetY = 5; g.font = `116px ${FONT}`; { g.textAlign = "left"; const w = g.measureText("Асык ату").width, x = 812 - w / 2, e = x + g.measureText("Асык").width; g.fillText("Асык ату", x, 150); g.save(); g.shadowColor = "transparent"; g.fillRect(e - 21, 146, 20, 27); g.restore(); g.textAlign = "center"; }      // Unbounded has no «қ»: its tail is drawn
  g.font = `31px ${FONT}`; g.fillStyle = "#ffc845"; g.fillText("100 уровней и дуэли с друзьями", 812, 218);
  fs.writeFileSync(D + "icons/link.jpg", c.toBuffer("image/jpeg", 86)); for (const f of fs.readdirSync(D + "icons")) console.log(f, fs.statSync(D + "icons/" + f).size);
})();
