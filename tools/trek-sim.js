// The fields of the endless march. fit: how many asyks a beginner's throw takes on each kind of field (the numbers YIELD in engine.js).
// check: share of passed fields by number, for a beginner and an average hand. runs: how far a whole march of three lives goes.
// usage: node trek-sim.js fit|check|runs games part out.jsonl ; node trek-sim.js solve out.jsonl... ; node trek-sim.js show out.jsonl...
const fs = require("fs"), { game, A } = require("./novice.js"), [, , what, ...rest] = process.argv;
const read = l => l.flatMap(f => fs.readFileSync(f, "utf8").trim().split("\n").map(x => JSON.parse(x)));
let s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
if (what === "fit") {
  const [N, part, out] = rest; s = 1 + +part * 7717; const t0 = Date.now(), lim = (+rest[3] || 90) * 1000;
  while (Date.now() - t0 < lim) { const seed = Math.floor(rnd() * 2e9), k = Math.floor(rnd() * 40), n = Math.floor(rnd() * 40), L = A.trek(seed, k, n), top = L.set.length - (L.goal === "white" ? 1 : 0), X = Object.assign({}, L, { attack: false, need: top, throws: 4, khan: false }); let q = 0, t = 0; for (let g = 0; g < +N; g++) { const r = game(X, 3.2, "straight", 1); q += r.got; t += 4 - r.left; } fs.appendFileSync(out, JSON.stringify({ x: L.has, goal: L.goal || (L.khan ? 'khan' : ''), p: L.probe, place: L.place, N: L.set.length, y: q / t, t }) + "\n"); }
} else if (what === "solve") {
  const D = read(rest).filter(d => d.y > 0), names = [...new Set(D.flatMap(d => Object.keys(d.x)))].sort(), n = names.length, M = Array.from({ length: n }, () => Array(n + 1).fill(0));
  for (const d of D) { const v = names.map(k => d.x[k] || 0), y = Math.log(d.y); for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) M[i][j] += v[i] * v[j]; M[i][n] += v[i] * y; } }
  names.forEach((k, i) => { if (k !== "base") M[i][i] += 2; }); for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; for (let j = 0; j < n; j++) if (j !== i) { const f = M[j][i] / M[i][i]; for (let c = i; c <= n; c++) M[j][c] -= f * M[i][c]; } }
  const w = {}; names.forEach((k, i) => { w[k] = Math.round(M[i][n] / M[i][i] * 1000) / 1000; }); let e = 0, z = 0, m = D.reduce((a, d) => a + Math.log(d.y), 0) / D.length; for (const d of D) { const p = names.reduce((a, k) => a + (d.x[k] || 0) * w[k], 0); e += (Math.log(d.y) - p) ** 2; z += (Math.log(d.y) - m) ** 2; }
  console.log(D.length, "fields, error", Math.sqrt(e / D.length).toFixed(3), "spread", Math.sqrt(z / D.length).toFixed(3)); console.log(JSON.stringify(w));
} else if (what === "check") {
  const [N, part, out, sec] = rest; s = 5 + +part * 9973; const t0 = Date.now(); while (Date.now() - t0 < (+sec || 90) * 1000) { const n = Math.floor(rnd() * 46), seed = Math.floor(rnd() * 2e9), k = n + Math.floor(rnd() * 3), L = A.trek(seed, k, n), q = { n, seed, k, w: 0, w2: 0, g: +N, x: L.has.concat(L.goal || (L.khan ? 'khan' : []), L.place) }; for (let g = 0; g < +N; g++) { q.w += game(L, 3.2, "straight").w; q.w2 += game(L, 1.7, "straight").w; } fs.appendFileSync(out, JSON.stringify(q) + "\n"); }
} else if (what === "show") {
  const D = read(rest), b = {}; for (const d of D) { const z = b[Math.floor(d.n / 3)] || (b[Math.floor(d.n / 3)] = []); z.push(d); } const pc = x => String(Math.round(x * 100)).padStart(3); for (const i in b) { const z = b[i], a = z.map(d => d.w / d.g).sort((x, y) => x - y), c = z.map(d => d.w2 / d.g).sort((x, y) => x - y), av = l => l.reduce((x, y) => x + y, 0) / l.length, at = (l, p) => l[Math.floor((l.length - 1) * p)]; console.log(`passed ${i * 3}..${i * 3 + 2}`.padEnd(16), "beginner", pc(av(a)), `(${pc(at(a, .1))} to ${pc(at(a, .9))})`, "average", pc(av(c)), `(${pc(at(c, .1))} to ${pc(at(c, .9))})`, z.length); }
} else if (what === "runs") {
  const [N, part] = rest; s = 3 + +part * 31337; for (const [name, sd] of [["beginner", 3.2], ["average", 1.7], ["good", .9]]) { const l = []; let t = 0; for (let i = 0; i < +N; i++) { const seed = Math.floor(rnd() * 2e9); let n = 0, k = 0, life = 3; while (life && k < 200) { const r = game(A.trek(seed, k, n), sd, "straight"); t += r.t; k++; r.w ? n++ : life--; } l.push(n); } l.sort((a, b) => a - b); console.log(name, "fields: half of the runs", l[l.length >> 1], "worst", l[0], "best", l[l.length - 1], "throws a run", Math.round(t / N)); }
}
