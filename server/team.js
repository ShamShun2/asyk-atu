/* Two on two. Everybody sits in state.t: a side 0 or 1, a number u that stays, the looks. The field knows only the sides, as in a duel; which friend of the side throws is counted here:
   the friends take turns, whoever has knocked something out goes on himself. Three may play too, then one throws for two. If a friend isn't here, the other one may throw for him */
(function (root) {
  "use strict";
  const GONE = 45000;
  const Team = root.AsykTeam = root.AsykTeam || {};
  Team.of = (s, side) => s.t.filter(p => p.side === side);
  Team.actor = (s, side) => { const l = Team.of(s, side); return l.length ? l[s.turns[side] % l.length] : null; };
  Team.here = (row, p, now) => now - ((row.seen || {})[p.pid] || 0) < GONE;
  Team.may = (row, me, now) => { const s = row.state, a = me && s.phase === "play" && !s.m.over && s.m.turn === me.side ? Team.actor(s, me.side) : null; return !!a && (a.u === me.u || !Team.here(row, a, now)); };
  Team.view = (row, own, now) => {
    const s = row.state, me = s.t.find(p => own(p.pid)), side = me ? me.side : -1, seen = row.seen || {}, act = s.phase === "play" ? Team.actor(s, s.m.turn) : null;
    return { code: row.code, v: row.version, now, me: side, u: me ? me.u : 0, team: s.t.map(p => ({ u: p.u, name: p.name, side: p.side, dye: p.dye || "", on: own(p.pid) || Team.here(row, p, now) })), boss: !!me && s.t[0] === me, act: act ? act.u : 0, may: Team.may(row, me, now), note: s.note || "",
      arena: s.arena, game: "", phase: s.phase, round: s.round, first: s.first, wins: s.wins, m: s.m, shots: s.shots, left: null, hard: false, mix: !!s.mix, wait: null, gone: false, stake: 0, pot: 0, many: false, open: false, idle: null, want: null, kn: true, away: null, cup: null,
      emo: [0, 1].map(k => { const x = seen["e" + k] || 0; return now - Math.floor(x / 100) < 12000 && !(me && seen["u" + k] === me.u) ? x : 0; }),
      p: [0, 1].map(k => { const p = Team.actor(s, k); return p ? { name: p.name, pts: 0, dye: p.dye || "", fx: p.fx || {}, on: own(p.pid) || Team.here(row, p, now) } : { name: "", pts: 0, dye: "", fx: {}, on: false }; }) };
  };
  /* one step of one player. Gives an error, "same" when nothing changes, or null when the state has changed */
  Team.step = (row, a, b, me, now, H) => {
    const s = row.state;
    if (a === "join") {
      if (me) return "same"; if (!b.tm) return H.OLD; if (s.arena === "live" && !b.lv || s.mix && !b.ev) return H.OLD; if (s.t.length > 3) return "В этой игре уже четверо";
      const n = [Team.of(s, 0).length, Team.of(s, 1).length]; s.t.push(Object.assign(H.seat, { side: n[1] < n[0] ? 1 : 0, u: ++s.nu, q: H.tally() })); return null;
    }
    if (!me) return "Вы не в этой игре";
    if (a === "side") { if (s.phase === "play") return "Сейчас нельзя"; if (Team.of(s, 1 - me.side).length > 1) return "В другой команде уже двое"; me.side = 1 - me.side; return null; }
    if (a === "teamgo" || a === "again") {
      if (s.phase === "play") return "same"; if (a === "teamgo" && s.t[0] !== me) return "Начать может только тот, кто создал игру"; if (s.t.length < 3 || !Team.of(s, 0).length || !Team.of(s, 1).length) return "Нужно хотя бы трое, и в каждой команде кто-то есть";
      if (s.round) s.first = 1 - s.first; s.note = ""; s.turns = [0, 0]; for (const p of s.t) p.q = H.tally(); H.deal(s, now); return null;
    }
    if (a === "shot") {
      if (b.round !== s.round || b.n < s.shots.length) return "same"; if (b.n !== s.shots.length || !Team.may(row, me, now)) return "Сейчас не ваш ход"; if (!H.good(b.shot)) return "Неверный бросок";
      const w = me.side, q = { x: b.shot.x, ang: b.shot.ang, pow: b.shot.pow, clk: b.shot.clk, cur: b.shot.cur || 0, lob: b.shot.lob ? 1 : 0 }; if (b.dye) me.dye = H.dye(b.dye); if (H.kind(b.kind)) (s.m.kinds = s.m.kinds || ["usual", "usual"])[w] = b.kind;
      const M = H.fresh(s).load(s.m), r = M.play(q); H.count(me.q, r); s.shots.push(Object.assign({ w, u: me.u }, q, { k: M.kinds[w] })); s.m = M.dump(); s.at = now; if (M.turn !== w) s.turns[w]++; if (s.m.over) { s.phase = "over"; s.wins[s.m.over === "win" ? 0 : 1]++; } return null;
    }
    if (a === "leave") {
      const side = me.side; s.t.splice(s.t.indexOf(me), 1); if (!s.t.length) { s.phase = "left"; return null; }
      if (s.phase === "play" && !Team.of(s, side).length) { if (s.shots.length) s.wins[1 - side]++; s.phase = "wait"; s.note = me.name; } else if (s.phase === "over" && s.t.length < 3) s.phase = "wait"; return null;
    }
    return "same";
  };
  if (typeof module !== "undefined") module.exports = Team;
})(typeof globalThis !== "undefined" ? globalThis : this);
