/* «Игроки»: how many people come, who is new, who came once and left, who comes back. Only the owner of the game sees it (the table asyk_owner), and the server checks that itself.
   A row a day for one phone: how many times the game was opened and what was played. No mail, no address, no kind of phone. A day lasts from 5 in the morning till 5 in the morning in Almaty,
   which is a day by Greenwich, so that an evening past midnight stays one visit */
(function (root) {
  "use strict";
  const P = root.AsykPlayers = {}, back = (day, n) => new Date(Date.parse(day) - n * 864e5).toISOString().slice(0, 10);
  P.KINDS = ["lv", "bot", "duel", "team", "cup", "arc", "day", "trek"]; P.day = now => new Date(now).toISOString().slice(0, 10); P.KEEP = 180;
  /* rows: [{ d: day, p: whose, o: opened, k: [kinds], n: name, b: last time }] of any order, without the owner */
  P.sum = (rows, today, span = 30) => {
    const by = new Map(), days = {}, from = back(today, span - 1), week = back(today, 6); for (const r of rows) { if (!by.has(r.p)) by.set(r.p, []); by.get(r.p).push(r); }
    const all = [...by.values()].map(l => { l.sort((x, y) => x.d < y.d ? -1 : 1); const first = l[0].d, last = l[l.length - 1], k = P.KINDS.filter(q => l.some(r => r.k.includes(q)));
      for (const r of l) { const q = days[r.d] || (days[r.d] = { d: r.d, n: 0, nw: 0, idle: 0 }); q.n++; if (r.d === first) q.nw++; if (!r.k.length) q.idle++; }
      return { l, k, n: (l.slice().reverse().find(r => r.n) || {}).n || "", first, last: last.d, at: String(last.b), days: l.length, s: l.length > 1 ? "stay" : first <= back(today, 2) ? "gone" : "early" }; });
    const seen = all.filter(v => v.last >= from), many = (l, f) => { const o = {}; for (const q of P.KINDS) { const n = l.filter(v => f(v, q)).length; if (n) o[q] = n; } return o; }, cnt = s => seen.filter(v => v.s === s).length;
    return { day: today, span, days: Object.values(days).filter(q => q.d >= from).sort((x, y) => x.d < y.d ? 1 : -1), all: seen.length, stay: cnt("stay"), gone: cnt("gone"), early: cnt("early"), kinds: many(seen, (v, q) => v.l.some(r => r.d >= week && r.k.includes(q))),
      list: seen.sort((x, y) => x.at < y.at ? 1 : -1).slice(0, 60).map(v => ({ n: v.n, s: v.s, first: v.first, last: v.last, days: v.days, k: v.k })) };
  };
  if (typeof module !== "undefined") module.exports = P;
})(typeof module !== "undefined" ? {} : globalThis);
