/* Profiles and friends. Others know a player only by a code of six signs; his id, his key and his e-mail never leave the server.
   A profile is shown only after its owner has read what others will see (open 1 or 2). Friends are those who both agreed.
   Two strangers from «Найти игру» see made-up names, also in the request, until both have agreed */
(function (root) {
  "use strict";
  const A = typeof module !== "undefined" ? require("../src/engine.js").Asyk : root.Asyk;
  const Social = root.AsykSocial = {}, ALPH = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", ASKS = 30, TOP = 100, HERE = 1e5, NONE = "Профиль не найден", num = (v, max) => typeof v === "number" && v > 0 && v <= 1e9 ? Math.min(max, Math.floor(v)) : 0;
  Social.ACTS = ["prof", "profset", "profdel", "pals", "inbox", "palask", "palyes", "palno", "paldel", "block", "unblock", "call", "callno"];
  const isWho = c => typeof c === "string" && /^[A-Z0-9]{6}$/.test(c), code6 = store => Array.from({ length: 6 }, () => ALPH[store.lot(ALPH.length)]).join("");
  Social.ensure = async (store, pid, name) => { for (let i = 0; i < 6; i++) { const r = await store.prof(pid); if (r) return r; await store.profNew(pid, code6(store), name || ""); } throw new Error("no profile"); };

  Social.handle = async C => {
    const { a, b, store, now, pid, own, ok, err, clean, dye, month } = C, real = async p => await store.who(p) || p, at = r => Date.parse(r.seen_at) || 0;
    const me = a === "profset" ? await Social.ensure(store, pid) : await store.prof(pid) || { pid, code: "", name: "", open: 0, stars: 0, levels: 0, run: 0, dye: "", kit: "", arcs: 0, seen_at: "" };      // nothing is written down before the player has opened the profile
    const sync = async more => { if (!me.open && !more) return;                        // what the phone knows about itself; the time for «в игре»
      const s = b.me || {}, q = Object.assign({}, more), up = (k, v) => { if (v !== undefined && v !== me[k]) q[k] = v; };
      if (b.me) { up("stars", Math.max(me.stars, num(s.stars, A.LEVELS.length * 3))); up("levels", Math.max(me.levels, num(s.levels, A.LEVELS.length))); up("run", Math.max(me.run, num(s.run, 9999))); if (dye(s.dye)) up("dye", s.dye); if (dye(s.kit)) up("kit", s.kit); if (!me.name && s.name) up("name", clean(s.name)); }
      if (now - at(me) > 3e4) q.seen_at = new Date(now).toISOString(); if (Object.keys(q).length) { await store.profSet(pid, q); Object.assign(me, q); }
    };
    /* who is meant: by the code of the profile, or by a place in a game, a tournament or a table where both are */
    const whom = async () => {
      if (b.who) { const c = String(b.who).toUpperCase(), r = isWho(c) ? await store.profBy(c) : null; return r ? { pid: r.pid, name: r.name } : null; }
      if (b.room) {
        const row = await store.room(String(b.room)); if (!row) return null; const s = row.state; if (s.t) { const p = s.t.some(q => own(q.pid)) && s.t.find(q => q.u === b.u); return p ? { pid: await real(p.pid), name: p.name } : null; }
        const i = s.p.findIndex(p => own(p.pid)), p = i >= 0 && s.p[1 - i]; return p ? { pid: await real(p.pid), name: p.name, row, i, mask: s.open ? p.name : null, mine: s.open ? s.p[i].name : null } : null;
      }
      if (b.cup) { const row = await store.cup(String(b.cup)), s = row && row.state, p = s && s.p.some(q => own(q.pid)) && Number.isInteger(b.i) && s.p[b.i]; return p ? { pid: await real(p.pid), name: p.name } : null; }
      if (b.table) { const t = (await store.tables(pid)).find(x => x.code === b.table), l = t ? t.members.map(m => m.pid).sort() : [], p = Number.isInteger(b.i) && l[b.i]; return p ? { pid: p, name: t.members.find(m => m.pid === p).name } : null; }
      return null;
    };
    const vs = async p => { const r = await store.pair(pid, p); return r.slice(0, 2); }, pair = (l, x) => l.find(f => f.a === pid && f.b === x || f.b === pid && f.a === x), rel = f => !f ? "" : f.state === "yes" ? "yes" : f.a === pid ? "sent" : f.state === "ask" ? "got" : "";
    const facts = async (p, r) => {
      const [st, tr, sea, w] = await Promise.all([store.stat(p), store.trek(p), store.season(month, p), store.wallet(p)]), s = st || {};
      return { name: r.name || "Игрок", code: r.code, dye: r.dye, kit: r.kit, stars: r.stars, levels: r.levels, run: r.run, arcs: r.arcs, duels: s.duels || 0, wins: s.wins || 0, top: s.top || 0, cups: s.cups || 0, days: s.days || 0, dayTop: s.day_top || 0, trek: tr ? tr.best : 0, points: sea ? sea.points : 0, owned: w ? w.owned.filter(x => !x.startsWith("ny-")) : [] };
    };
    const mineView = async () => Object.assign(await facts(pid, me), { me: true, open: me.open, blank: !me.name });
    const look = async (t, list) => {                   // somebody else's profile, or only the name when it isn't open to me
      if (await store.blocked(pid, t.pid)) return null; const f = pair(list || await store.pals(pid), t.pid), z = rel(f), r = await store.prof(t.pid), mask = z !== "yes" && (t.mask || f && (f.a === pid ? f.nb : f.na)) || "";
      if (mask) return { name: mask, nick: true, rel: z }; if (!r || !r.open || r.open === 2 && z !== "yes") return { name: r && r.open && r.name || t.name || "Игрок", closed: true, rel: z };
      return Object.assign(await facts(t.pid, r), { rel: z }, z === "yes" ? { on: now - at(r) < HERE, vs: await vs(t.pid) } : {});
    };
    const calls = async () => {                         // only those who still wait
      const l = (await store.calls(pid)).filter(c => now - Date.parse(c.at) < 864e5).slice(0, 5), P = l.length ? await store.profs(l.map(c => c.src)) : [], out = [];
      for (const c of l) {
        const r = P.find(p => p.pid === c.src); if (!r) continue; let good = false;
        if (c.kind === "cup") { const q = await store.cup(c.code); good = !!q && q.state.phase === "wait" && !q.state.p.some(p => own(p.pid)); }
        else { const q = await store.room(c.code), s = q && q.state; good = !!s && s.phase === (s.t ? s.phase === "play" ? "" : s.phase : "wait") && s.phase !== "left" && !(s.t || s.p).some(p => own(p.pid)) && (!s.t || s.t.length < 4) && now - Math.max(0, ...(s.t || s.p).map(p => (q.seen || {})[p.pid] || 0)) < 9e4; }
        if (good) out.push({ id: c.id, name: r.name, dye: r.dye, kind: c.kind, code: c.code });
      }
      return out;
    };
    const everybody = async () => {
      const [L, B, V] = await Promise.all([store.pals(pid), store.blocks(pid), store.pairs(pid)]), ids = L.map(f => f.a === pid ? f.b : f.a), P = ids.length ? await store.profs(ids) : [], of = f => P.find(p => p.pid === (f.a === pid ? f.b : f.a)) || { name: "Игрок", dye: "" };
      const row = f => { const r = of(f), mask = f.a === pid ? f.nb : f.na; return { id: f.id, name: mask || r.name || "Игрок", dye: mask ? "" : r.dye, nick: !!mask }; };
      return { me: { name: me.name, code: me.code, open: me.open }, friends: L.filter(f => f.state === "yes").map(f => { const r = of(f); return { code: r.code, name: r.name || "Игрок", dye: r.dye, stars: r.stars || 0, on: now - at(r) < HERE, vs: V[f.a === pid ? f.b : f.a] || [0, 0] }; }).sort((x, y) => y.on - x.on || x.name.localeCompare(y.name)), got: L.filter(f => f.b === pid && f.state === "ask").map(row), sent: L.filter(f => f.a === pid && f.state !== "yes").map(row), blocks: B.map(q => ({ id: q.id, name: q.name })), calls: await calls() };
    };

    if (a === "profdel") { await store.socialWipe(pid); return ok({}); }
    if (a === "inbox") { await sync(); const L = await store.pals(pid); return ok({ asks: L.filter(f => f.b === pid && f.state === "ask").length, friends: L.filter(f => f.state === "yes").length, calls: await calls() }); }
    if (a === "profset") {
      const q = {}; if (b.name !== undefined) { q.name = clean(b.name); await store.name(pid, q.name); } if ([1, 2].includes(b.open)) q.open = b.open; await sync(q); return ok({ prof: await mineView() });
    }
    if (a === "pals") { await sync(); return ok({ pals: await everybody() }); }
    if (a === "prof") {
      if (!b.who && !b.room && !b.cup && !b.table) { await sync(); return ok({ prof: await mineView() }); }
      const t = await whom(); if (!t) return err(NONE, 404); if (t.pid === pid) return ok({ prof: await mineView() }); const p = await look(t); return p ? ok({ prof: p }) : err(NONE, 404);
    }
    if (a === "palask") {
      if (!me.open || !me.name) return { status: 200, json: { ok: false, need: "open", error: "Сначала посмотрите, что увидят другие" } }; const t = await whom(); if (!t) return err(NONE, 404); if (t.pid === pid) return err("Это ваш профиль");
      await Social.ensure(store, t.pid, t.mask ? "" : t.name); const r = await store.palAsk(pid, t.pid, t.mine || null, t.mask || null, ASKS, TOP);
      if (r === "gone") return err(NONE, 404); if (r === "many") return err("Слишком много заявок без ответа. Подождите, пока на них ответят"); if (r === "full") return err("Друзей уже 100, больше нельзя");
      if (t.mask) for (let n = 0, row = t.row; n < 4 && row; n++, row = await store.room(row.code)) { const s = row.state; s.pal = r === "yes" ? [1, 1] : s.pal || [0, 0]; s.pal[t.i] = 1; if (await store.roomSet(row.code, s, row.version, row.seen)) { await store.notify(row.code, row.version + 1); break; } }      // the rival is asked right on the card with the result
      return ok({ prof: await look(t) });
    }
    if (a === "palyes" || a === "palno") {
      const f = (await store.pals(pid)).find(x => x.id === b.id); if (!f || f.state === "yes") return ok({ pals: await everybody() });
      if (a === "palno") { if (f.a === pid) { if (f.state === "ask") await store.palDel(f.id); } else await store.palSet(f.id, "no"); return ok({ pals: await everybody() }); }
      if (!me.open || !me.name) return { status: 200, json: { ok: false, need: "open", error: "Сначала посмотрите, что увидят другие" } }; if (f.b !== pid || f.state !== "ask") return ok({ pals: await everybody() });
      if (await store.palAsk(pid, f.a, null, null, ASKS, TOP) === "full") return err("Друзей уже 100, больше нельзя"); return ok({ pals: await everybody() });
    }
    if (a === "paldel") { const t = await whom(), f = t && pair(await store.pals(pid), t.pid); if (f && f.state === "yes") await store.palDel(f.id); return ok({ pals: await everybody() }); }
    if (a === "block") {
      let t = null; if (Number.isInteger(b.id)) { const f = (await store.pals(pid)).find(x => x.id === b.id); if (f) { const p = f.a === pid ? f.b : f.a, mask = f.state !== "yes" && (f.a === pid ? f.nb : f.na); t = { pid: p, name: mask || ((await store.prof(p)) || {}).name || "Игрок" }; } } else { t = await whom(); if (t && !t.mask) { const f = pair(await store.pals(pid), t.pid), m = f && f.state !== "yes" && (f.a === pid ? f.nb : f.na); if (m) t.name = m; } }
      if (!t || t.pid === pid) return err(NONE, 404); if ((await store.blocks(pid)).length >= 200) return err("Список заблокированных полон"); await store.blockAdd(pid, t.pid, t.name || "Игрок"); return ok({ pals: await everybody() });
    }
    if (a === "unblock") { await store.blockDel(pid, b.id); return ok({ pals: await everybody() }); }
    if (a === "call") {                                 // to a game or a tournament where I sit already
      const t = await whom(), f = t && pair(await store.pals(pid), t.pid); if (!f || f.state !== "yes") return err("Позвать можно только друга"); const c = String(b.code || ""), cup = b.kind === "cup", row = cup ? await store.cup(c) : await store.room(c), s = row && row.state;
      if (!s || s.open || !(s.t || s.p).some(p => own(p.pid))) return err("Игра с таким кодом не найдена", 404); await store.callPut(pid, t.pid, cup ? "cup" : s.t ? "team" : s.game || "duel", c, new Date(now).toISOString()); return ok({});
    }
    if (a === "callno") { await store.callDel(pid, b.id); return ok({}); }
    return err("Неизвестное действие", 400);
  };
  if (typeof module !== "undefined") module.exports = Social;
})(typeof globalThis !== "undefined" ? globalThis : this);
