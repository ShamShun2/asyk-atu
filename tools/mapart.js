// paints the strips of the chapter map: gfx/m/<place>.webp, 720x300, one for every place. usage: node mapart.js index.html OUTDIR part/of [place,place]
const boot = require("./harness.js"), C = require("/home/user/asyk/node_modules/@napi-rs/canvas"), fs = require("fs"), [page, OUT, part = "0/1", only = ""] = process.argv.slice(2), [k0, n0] = part.split("/").map(Number);
const LOW = { tblin: 395, ttusu: 120, ttoqta: 330, tjaltar: 300, tmonshaq: 150, tqosu: 190, ttekemet: 230, taina: 200, tmuz: 170, taryq: 420, tsheber: 85, tsyzba: 430, tjuk: 470, tbaliq: 210, tjospar: 225, tqamal: 440, tdos: 210, tshoiyn: 190, tushu: 520 };      // where on the screen the strip is cut
(async () => {
  const P = await boot(page, 360, 740, "https://x.test/?a=1", { draw: true, hook: true, pics: true, setup: w => { w.devicePixelRatio = 2; } }), U = P.win.__ui; U("save.quiet = true"); await P.wait(600); for (const l of [110, 230, 312, 461, 512].filter(l => l < U("LEVELS.length"))) { U(`begin(${l})`); P.step(4); await P.wait(900); P.step(4); }
  const L = U("LEVELS.map(l => ({ place: l.place, game: !!l.game }))"), all = [...new Set(L.map(l => l.place))].filter(p => !only || only.split(",").includes(p)).filter((p, i) => i % n0 === k0);
  for (const p of all) { const i = L.findIndex(l => l.place === p), o = C.createCanvas(720, 300), g = o.getContext("2d");
    if (L[i].game) { U(`begin(${i})`); P.step(6); await P.wait(260); P.step(20); const c = P.$("c").__n, z = c.width / 360; g.drawImage(c, 0, (LOW[p] || 250) * z, 360 * z, 150 * z, 0, 0, 720, 300); g.fillStyle = "rgba(6,14,18,.30)"; g.fillRect(0, 0, 720, 300); }
    else { P.win.__p = p; const c = U("Art.ground(window.__p, { w: 720, h: 330, s: 5.6, cx: 360, cy: -287 }, 30, null, 300, {})"); g.drawImage(c.__n || c, 0, 0); }
    fs.writeFileSync(`${OUT}/${p}.webp`, o.toBuffer("image/webp", 72)); }
  console.log(part, all.length, P.errs.slice(0, 2)); process.exit(0);
})().catch(e => { console.error("FAIL", e); process.exit(1); });
