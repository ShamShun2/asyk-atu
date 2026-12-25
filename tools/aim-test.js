// The hand: the same movement of a finger must always give the same throw, on every level and whatever the phone does with its own buttons. usage: node aim-test.js index.html
// The numbers are those of the first version of the game. If this test fails, aiming has changed for everybody: change the numbers only if the player asked for that.
const assert = require("assert"), boot = require("./harness.js"), { Asyk: A } = require("../src/engine.js");
const MIRROR = [153, 155, 156];                       // Aldar Kose swaps left and right here, and nowhere else
const HAND = [[0, 60, 0, .3935], [40, 60, -.588, .4854], [-40, 60, .588, .4854], [30, 120, -.245, .8764], [-90, 90, .7854, .9036], [25, -90, .2709, .6468], [0, 150, 0, 1], [0, 15, 0, 0]];
(async () => {
  const go = async (w, h, setup) => { const p = await boot(process.argv[2], w, h, "https://example.test/asyk-atu/", { hook: 1, setup: q => { q.localStorage.setItem("asyk-atu-1", JSON.stringify({ stars: Array(A.LEVELS.length).fill(1) })); if (setup) setup(q); } }), ui = p.win.__ui;
    const ev = (t, x, y) => { const e = new p.win.Event(t, { bubbles: true, cancelable: true }); Object.assign(e, { clientX: x, clientY: y, pointerId: 7, button: 0 }); ui("cv").dispatchEvent(e); };
    const at = (n, x0, y0, dx, dy) => { ev("pointerdown", x0, y0); ev("pointermove", x0 + dx, y0 + dy); const q = [ui("ang"), ui("pow")]; ev("pointercancel", 0, 0); return q; };
    const open = async n => { ui(`start(${n - 1})`); for (let i = 0; i < 900 && ui("state") !== "aim"; i++) { p.step(3); if (i % 40 === 39) await p.wait(1); } if (ui("state") !== "aim") throw Error("level " + n + " waits in " + ui("state")); }; return { p, ui, at, open }; };
  const a = await go(360, 700);
  for (let n = 1; n <= A.LEVELS.length; n++) { if (A.LEVELS[n - 1].game) continue; await a.open(n); const m = MIRROR.includes(n) ? -1 : 1; for (const [dx, dy, ang, pow] of HAND) { const y0 = n % 2 ? 420 : 200, q = a.at(n, n % 3 * 90 + 90, y0, dx, dy); if (pow) assert(Math.abs(q[0] - ang * m) < 2e-4, `level ${n}: the direction of ${dx},${dy} is ${q[0]}`); assert(Math.abs(q[1] - pow) < 2e-4, `level ${n}: the strength of ${dx},${dy} is ${q[1]}`); } if (n % 20 === 0) await a.p.wait(1); }
  assert.deepEqual(a.p.errs, []);
  const phone = (sw, sh, iw, ih, mode) => q => { const d = (o, k, v) => Object.defineProperty(o, k, { value: v, configurable: true }); d(q.navigator, "userAgent", "Mozilla/5.0 (Linux; Android 10; K) Mobile"); d(q, "innerWidth", iw); d(q, "innerHeight", ih); d(q.screen, "width", sw); d(q.screen, "height", sh); q.matchMedia = t => ({ matches: t.includes(mode), addEventListener() {} }); };
  for (const [h, set, full, why] of [[749, phone(384, 832, 384, 797, "fullscreen"), 159.4, "the whole glass"], [749, phone(384, 832, 384, 749, "standalone"), 159.4, "an app with the phone's buttons under it"], [650, phone(384, 832, 384, 650, "browser"), 130, "a tab of the browser"]]) { const b = await go(384, h, set); assert(Math.abs(b.ui("full()") - full) < .11, why + ": a full throw takes " + b.ui("full()")); await b.open(1); const q = b.at(1, 190, 400, 0, full); assert(q[1] > .998, why + " " + q); assert.deepEqual(b.p.errs, []); }
  console.log("aim-test ok", A.LEVELS.length, "levels"); process.exit(0);
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
