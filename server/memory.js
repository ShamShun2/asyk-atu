// the same store kept in memory, for tests
const crypto = require("crypto");
module.exports = () => {
  const R = {}, P = {}, T = {}, Q = {}, sent = [], copy = x => JSON.parse(JSON.stringify(x));
  return { R, sent, hash: async s => crypto.createHash("sha256").update(s).digest("hex"), cleanup: async () => {}, roomNew: async (c, state, seen) => R[c] ? false : (R[c] = copy({ code: c, state, version: 0, seen }), true), room: async c => R[c] ? copy(R[c]) : null,
    roomSet: async (c, state, v, seen) => R[c].version !== v ? false : (R[c] = copy({ code: c, state, version: v + 1, seen }), true), seen: async (c, p, t) => { R[c].seen[p] = t; }, notify: async (c, v) => { sent.push([c, v]); },
    name: async (p, n) => { P[p] = n; }, tables: async p => Object.keys(T).filter(c => T[c].includes(p)).map(c => ({ code: c, members: T[c].map(q => ({ pid: q, name: P[q] })) })), tableSize: async c => T[c] ? T[c].length : null, tableNew: async c => T[c] ? false : (T[c] = [], true),
    enter: async (c, p) => { if (!T[c].includes(p)) T[c].push(p); }, exit: async (c, p) => { if (T[c]) T[c] = T[c].filter(q => q !== p); }, runs: async (d, p) => Object.values(Q).filter(r => d.includes(r.day) && p.includes(r.pid)).map(copy),
    begin: async (d, p, l) => { const r = Q[d + p] || (Q[d + p] = { day: d, pid: p, tries: 0, best: null, got: {} }); return r.tries < l ? ++r.tries : null; }, result: async (d, p, n, pts) => { const r = Q[d + p]; if (!r || n > r.tries || r.got[n] != null) return false; r.got[n] = pts; r.best = Math.max(r.best || 0, pts); return true; } };
};
