// the phone's own buttons over the page: how much room is kept free for them. usage: node edge-test.js site.html
const assert = require("assert"), boot = require("./harness.js");
(async () => {
  const p = await boot(process.argv[2], 384, 797, "https://example.test/asyk-atu/", { hook: 1, setup: w => w.localStorage.setItem("asyk-atu-1", JSON.stringify({ stars: [1] })) }), ui = p.win.__ui, A = "Mozilla/5.0 (Linux; Android 10; K) Mobile", at = (o, e, why) => assert.deepEqual([...ui(`edge(${JSON.stringify(Object.assign({ ua: A, sw: 384, sh: 832, iw: 384, ih: 797, turn: 0, full: true }, o))})`)], e, why);
  at({}, ["bottom", 48], "the player's phone: the whole glass, only the camera strip is left out"); at({ ih: 832 }, ["bottom", 48], "the whole glass"); at({ ih: 749 }, ["bottom", 0], "the phone keeps the place of its buttons itself");
  at({ full: false, ih: 750 }, ["bottom", 0], "an app with a clock above and buttons below"); at({ full: false, ih: 780 }, ["bottom", 0], "a thin line instead of buttons"); at({ full: false, ih: 797 }, ["bottom", 48], "only the clock is left out"); at({ full: false, ih: 690 }, ["bottom", 0], "a browser with its address line");
  at({ iw: 349, ih: 725 }, ["bottom", 44], "a page made larger in the settings"); at({ iw: 797, ih: 384, sw: 832, sh: 384, turn: 90 }, ["right", 48], "on its side"); at({ iw: 797, ih: 384, sw: 832, sh: 384, turn: 270 }, ["left", 48], "on the other side"); at({ full: false, iw: 832, ih: 330, sw: 832, sh: 384, turn: 90 }, ["bottom", 0], "on its side in a browser");
  at({ iw: 1280, ih: 800, sw: 1280, sh: 800 }, ["bottom", 48], "a tablet"); at({ iw: 384, ih: 400 }, ["bottom", 0], "half of the glass"); at({ ua: "iPhone" }, ["bottom", 0], "iPhone"); at({ ua: "Windows NT 10.0" }, ["bottom", 0], "a computer");
  assert.equal(p.$("app").style.height, ""); assert.deepEqual(p.errs, []); console.log("edge-test ok"); process.exit(0);
})().catch(e => { console.error("FAIL", e); process.exit(1); });
