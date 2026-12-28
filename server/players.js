/* «Игроки»: how many people come, who is new, who comes back, how long they play, where they stop and where they come from. Only the owner of the game sees it (the table asyk_owner), and the server checks that itself.
   A row a day for one phone: how many times the game was opened, what was played, for how long, and a word for the place it was opened from; and a row for a level: begun, won, lost. No mail, no address, no kind of phone.
   A day lasts from 5 in the morning till 5 in the morning in Almaty, which is a day by Greenwich, so that an evening past midnight stays one visit */
(function (root) {
  "use strict";
  const P = root.AsykPlayers = {}, back = (day, n) => new Date(Date.parse(day) - n * 864e5).toISOString().slice(0, 10), apart = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  P.KINDS = ["lv", "bot", "duel", "team", "cup", "arc", "day", "trek"]; P.day = now => new Date(now).toISOString().slice(0, 10); P.KEEP = 180; P.back = back;
  P.from = f => typeof f === "string" && /^[a-z0-9_-]{1,16}$/.test(f) ? f : "";
  /* what a page tells about the time and the levels, with nothing in it but whole numbers of a sane size; null: not a beat at all */
  P.beat = (b, today, levels) => {
    if (typeof b.d !== "string" || !/^\d{4}-\d\d-\d\d$/.test(b.d) || !(b.d <= today && b.d >= back(today, 7))) return null; const n = (v, top) => Number.isFinite(v) && v > 0 ? Math.min(top, Math.floor(v)) : 0;
    return { d: b.d, s: n(b.s, 21600), l: (Array.isArray(b.l) ? b.l : []).slice(0, 60).filter(q => Array.isArray(q) && Number.isInteger(q[0]) && q[0] >= 0 && q[0] < levels).map(q => ({ i: q[0], t: n(q[1], 200), w: n(q[2], 200), q: n(q[3], 200), h: !!q[4] })) };
  };
  /* rows: [{ d: day, p: whose, o: opened, k: [kinds], n: name, b: last time, t: seconds or null, f: from where or null }] of any order, without the owner; tries: see asyk_try_sum */
  P.sum = (rows, today, span = 30, tries = []) => {
    const by = new Map(), days = {}, from = back(today, span - 1), week = back(today, 6); for (const r of rows) { if (!by.has(r.p)) by.set(r.p, []); by.get(r.p).push(r); }
    const all = [...by.values()].map(l => { l.sort((x, y) => x.d < y.d ? -1 : 1); const first = l[0].d, last = l[l.length - 1], k = P.KINDS.filter(q => l.some(r => r.k.includes(q)));
      for (const r of l) { const q = days[r.d] || (days[r.d] = { d: r.d, n: 0, nw: 0, idle: 0, t: null }); q.n++; if (r.d === first) q.nw++; if (!r.k.length) q.idle++; if (r.t != null) q.t = (q.t || 0) + r.t; }
      return { l, k, n: (l.slice().reverse().find(r => r.n) || {}).n || "", first, last: last.d, at: String(last.b), days: l.length, f: l[0].f || "", s: l.length > 1 ? "stay" : first <= back(today, 2) ? "gone" : "early" }; });
    const seen = all.filter(v => v.last >= from), many = (l, f) => { const o = {}; for (const q of P.KINDS) { const n = l.filter(v => f(v, q)).length; if (n) o[q] = n; } return o; }, cnt = s => seen.filter(v => v.s === s).length;
    /* who came back: [how many did, of how many for whom those days are already over] */
    const again = (a, b) => { const l = all.filter(v => apart(v.first, today) > b); return [l.filter(v => v.l.some(r => { const n = apart(v.first, r.d); return n >= a && n <= b; })).length, l.length]; };
    /* the time: a person's day is one number; the middle one says more than the average when somebody plays for hours */
    const T = rows.filter(r => r.t != null && r.t > 0 && r.d >= from), S = T.map(r => r.t).sort((a, b) => a - b), now1 = T.filter(r => r.d === today), sum = l => l.reduce((a, r) => a + r.t, 0), since = rows.filter(r => r.t != null).reduce((a, r) => !a || r.d < a ? r.d : a, "");
    const src = {}; for (const v of seen) { const q = src[v.f] || (src[v.f] = [0, 0]); q[0]++; if (v.days > 1) q[1]++; }
    return { day: today, span, days: Object.values(days).filter(q => q.d >= from).sort((x, y) => x.d < y.d ? 1 : -1), all: seen.length, stay: cnt("stay"), gone: cnt("gone"), early: cnt("early"), kinds: many(seen, (v, q) => v.l.some(r => r.d >= week && r.k.includes(q))),
      back: { next: again(1, 1), week: again(1, 7), later: again(8, 30) }, time: { since, n: S.length, mid: S.length ? S[S.length >> 1] : 0, avg: S.length ? Math.round(sum(T) / S.length) : 0, now: sum(now1), who: now1.length },
      src: Object.entries(src).filter(q => q[0]).sort((a, b) => b[1][0] - a[1][0]).slice(0, 20).map(([k, v]) => [k, ...v]), old: (src[""] || [0])[0],
      lv: { n: tries.length, list: tries.slice().sort((a, b) => b.no - a.no || b.s - a.s || b.q - a.q || b.t - a.t).filter(q => q.no || q.q || q.t > q.w).slice(0, 12) },
      list: seen.sort((x, y) => x.at < y.at ? 1 : -1).slice(0, 60).map(v => ({ n: v.n, s: v.s, first: v.first, last: v.last, days: v.days, k: v.k })) };
  };
  if (typeof module !== "undefined") module.exports = P;
})(typeof module !== "undefined" ? {} : globalThis);
