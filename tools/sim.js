// plays every level many times with a player whose hand shakes by `sd` degrees (on top of the game's own spread)
const { Asyk } = require("../src/engine.js"); const { Match, think, spread, gauss, LEVELS } = Asyk;
let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const N = +process.argv[2] || 40, only = process.argv[3], who = process.argv[4] || ""; s += who.length * 991;
function play(i, sd, tries) {
  const m = new Match(i); let guard = 0;
  while (!m.over && guard++ < 200) {
    const me = m.turn === 0, a = think(m.T, m.near, me ? sd : LEVELS[i].sd, rnd, me ? tries : 26);
    if (me) a.ang += gauss(rnd) * spread(a.pow);
    if (me && m.T.movers.length) m.T.drift((rnd() - .5) * .24);
    m.T.launch(a.x, m.near, a.ang, a.pow); let n = 0; while (m.T.moving() && n++ < 3000) m.T.step(1 / 240);
    if (n >= 3000) console.log("NEVER STOPS", i); m.finish();
  }
  return m;
}
for (let i = 0; i < LEVELS.length; i++) { if (only && !only.split(",").includes(String(i + 1))) continue;
  const out = [];
  for (const [nm, sd, tries] of [["novice", 3.2, 4], ["average", 1.6, 8], ["good", .7, 26]]) { if (who && nm !== who) continue;
    let w = 0, st = [0, 0, 0, 0]; for (let k = 0; k < N; k++) { const m = play(i, sd, tries); if (m.over === "win") w++; st[m.stars()]++; }
    out.push(`${nm} ${Math.round(w / N * 100)}% [${st.slice(1)}]`); }
  console.log(String(i + 1).padStart(2), LEVELS[i].name.padEnd(14), out.join("  ")); }
