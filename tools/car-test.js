// the white car by the gate on level 137: a tap makes it hoot, never throws and never spoils a throw. usage: node car-test.js site.html [picture.png]
const assert = require("assert"), fs = require("fs"), boot = require("./harness.js"), PAGE = process.argv[2], PIC = process.argv[3];
const ev = (p, t, x, y) => { const e = new p.win.Event(t, { bubbles: true, cancelable: true }); Object.assign(e, { clientX: x, clientY: y, pointerId: 1, button: 0 }); p.$("c").dispatchEvent(e); };
(async () => {
  for (const [w, h] of [[360, 592], [390, 790], [1200, 800]]) {
    const p = await boot(PAGE, w, h, "https://example.test/asyk-atu/", { hook: 1, setup: q => q.localStorage.setItem("asyk-atu-1", JSON.stringify({ stars: Array(212).fill(1), tales: Array.from({ length: 213 }, (_, i) => i + 1), lang: "ru" })) }), ui = p.win.__ui; await p.until(() => ui("Art.has('car')"), "the sheet");
    const go = async l => { ui(`start(${l},true)`); await p.until(() => ui("state") === "aim", "aim"); }, spot = () => ui("[(V.cx + -26.8 * V.s) / D, (V.cy + 58.6 * V.s * K) / D]"), tap = (x, y, x2 = x, y2 = y) => { ev(p, "pointerdown", x, y); if (x2 !== x || y2 !== y) ev(p, "pointermove", x2, y2); ev(p, "pointerup", x2, y2); }, busy = () => ui("Fx.busy()");
    await go(136); p.step(120); const [x, y] = spot(); assert(x > 0 && x < w && y > 0 && y < h, "on the screen"); assert(!busy()); tap(w / 2, h * .8); assert(!busy(), "a tap elsewhere"); tap(x, y); assert(busy(), "it hoots"); assert.equal(ui("state"), "aim"); assert.equal(ui("M.throws"), 6); assert.equal(ui("M.count"), 0); assert.equal(ui("pow"), 0); p.step(20);
    if (PIC && w === 390) { p.draw = true; ui("dirty = true"); p.step(1); fs.writeFileSync(PIC, p.$("c").__n.toBuffer("image/png")); p.draw = false; }
    // a throw that begins with a finger on the car, while it hoots
    tap(x, y, x, y + Math.min(110, h - y - 4)); assert.equal(ui("state"), "fly", "thrown " + w); await p.until(() => ui("M.count") === 1 && ui("state") === "aim", "after the throw"); p.step(240); assert(!busy() || ui("state") === "aim"); assert.equal(ui("M.throws") + ui("+M.near"), 5 + ui("+M.near"));
    await go(137); const z = spot(); p.step(120); tap(...z); assert(!busy(), "only on level 137"); await go(136); p.step(200); ui("sx=-24;shoot(0,.9,0,0)"); let hit = false; for (let i = 0; i < 200 && !hit; i++) { p.step(1); hit = ui("Fx.hoots()"); } assert(hit, "the сақа rolled over it"); assert.deepEqual(p.errs, []); p.win.close(); console.log("ok ", w + "x" + h);
  }
  console.log("ALL OK"); process.exit(0);
})().catch(e => { console.log("FAIL", e); process.exit(1); });
