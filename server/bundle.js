// makes rules.js for the edge function: the engine without the 24 single-player levels, plus asyk.js, squeezed. usage: node bundle.js
const fs = require("fs"), D = __dirname + "/", { minify } = require("/home/user/asyk/node_modules/terser");
let e = fs.readFileSync(D + "../src/engine.js", "utf8"); const i = e.indexOf("  const LEVELS = ["), j = e.indexOf("  function bone("); e = e.slice(0, i) + "  const LEVELS = [];\n" + e.slice(j);
const a = e.indexOf("  /* Opponent:"), b = e.indexOf("  /* The match around"); e = e.slice(0, a) + e.slice(b).replace(", gauss, think, tryAim, shake }", " }").replace(" LEVELS,", "").replace("spread }", "VM: 1 }");
(async () => { const o = { compress: { passes: 2 }, mangle: true, format: { ascii_only: false } }; const r = await minify([e, fs.readFileSync(D + "asyk.js", "utf8")].join("\n"), o); fs.writeFileSync(D + "rules.js", r.code + "\n"); console.log(r.code.length); })();
