// Supabase Edge Function "asyk": duels with a friend and the level of the day for «Асық ату».
// The function itself checks the secret key each phone keeps, so JWT checking is off. Supabase Auth is not used: its settings are
// shared with another game in this project. Letters with a code go through a Gmail box whose address and app password are the
// secrets ASYK_MAIL_USER and ASYK_MAIL_PASS; without them everything works except binding an e-mail.
// what is deployed is one line, server/entry.ts: it imports this file from the repository at one fixed commit
import "./rules.js";
import { createClient } from "jsr:@supabase/supabase-js@2";

// deno-lint-ignore-file no-explicit-any
const S = (globalThis as any).AsykServer;
const URL_ = Deno.env.get("SUPABASE_URL")!, KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(URL_, KEY, { auth: { persistSession: false } });
const must = (r: any) => { if (r.error) throw r.error; return r.data; };

// work that may finish after the answer has gone out
const later = (p: Promise<any>) => { const q = p.catch(() => {}); (globalThis as any).EdgeRuntime?.waitUntil?.(q); };
const BOX = () => ({ user: (Deno.env.get("ASYK_MAIL_USER") || "").trim(), pass: (Deno.env.get("ASYK_MAIL_PASS") || "").replace(/\s+/g, "") });

let marchOn = false;
const store = {
  async who(raw: string) { return must(await db.from("asyk_devices").select("pid").eq("raw", raw).maybeSingle())?.pid ?? null; },
  async stat(pid: string) { return must(await db.from("asyk_stats").select("duels,wins,top,days,day_top,cups").eq("pid", pid).maybeSingle()); },
  async account(pid: string) { return must(await db.from("asyk_accounts").select("mail,save,solo").eq("pid", pid).maybeSingle()); },
  async accountSet(pid: string, save: any, solo: any) { must(await db.from("asyk_accounts").update({ save, solo }).eq("pid", pid)); },
  async duel(win: string, lose: string) { const r = await db.rpc("asyk_duel", { w: win, l: lose }); if (r.error) console.error("asyk duel stat", r.error.code); },
  async dayStat(pid: string, d: string, pts: number) { const r = await db.rpc("asyk_day", { p: pid, d, pts }); if (r.error) console.error("asyk day stat", r.error.code); },
  async season(m: string, pid: string) { return must(await db.from("asyk_season").select("points,wins,duels,last").eq("season", m).eq("pid", pid).maybeSingle()); },
  async seasonTop(m: string, n: number) { return must(await db.from("asyk_season").select("pid,name,points,wins").eq("season", m).order("points", { ascending: false }).order("wins", { ascending: false }).order("name").limit(n)); },
  async place(m: string, points: number) { const r = await db.from("asyk_season").select("pid", { count: "exact", head: true }).eq("season", m).gt("points", points); if (r.error) throw r.error; return (r.count || 0) + 1; },
  async rate(s: string, d: string, w: string, l: string, wn: string, ln: string, tag: string, lim: number) { const r = await db.rpc("asyk_rate", { s, d, w, l, wn, ln, tag, lim }); if (r.error) console.error("asyk season", r.error.code); },
  async wallet(pid: string) { return must(await db.from("asyk_wallet").select("coins,owned,bag,bag_top,bag_day").eq("pid", pid).maybeSingle()); },
  async quests(d: string, pid: string) { return must(await db.from("asyk_quests").select("got").eq("day", d).eq("pid", pid).maybeSingle())?.got ?? null; },
  async quest(d: string, p: string, tag: string, add_: any, need: any, coin: number) { const r = await db.rpc("asyk_quest", { d, p, tag, add_, need, coin }); if (r.error) console.error("asyk quest", r.error.code); },
  // coins for levels (levels.sql): how many stars of each level have been paid for
  async levels(p: string) { return must(await db.from("asyk_paid").select("lv").eq("pid", p).maybeSingle())?.lv ?? ""; },
  async level(p: string, i: number, s: number, pay: number[]) { return must(await db.rpc("asyk_level", { p, i, s, pay })) ?? 0; },
  async found(p: string, item: string) { return !!must(await db.rpc("asyk_found", { p, item })); },
  async buy(p: string, item: string, cost: number) { return must(await db.rpc("asyk_buy", { p, item, cost })); },
  lot(n: number) { const lim = Math.floor(4294967296 / n) * n; for (;;) { const x = crypto.getRandomValues(new Uint32Array(1))[0]; if (x < lim) return x % n; } },
  async boxed(p: string, was: number, coins: number, owned: string[]) { return must(await db.from("asyk_wallet").update({ coins, owned }).eq("pid", p).eq("coins", was).select("pid")).length === 1; },      // only if nothing was bought or earned meanwhile
  async paid(p: string, w: any, cost: number, item: string) {              // asyks from the bag for an animation; the bag and the coins must still be what was read, else the caller looks again
    if (!w) return !(await db.from("asyk_wallet").insert({ pid: p, bag: 20 - cost, owned: [item] })).error;
    return must(await db.from("asyk_wallet").update({ bag: w.bag - cost, owned: w.owned.concat(item) }).eq("pid", p).eq("bag", w.bag).eq("coins", w.coins).select("pid")).length === 1;
  },
  async gift(p: string, w: any, coins: number, bag: number, owned: string[]) {      // the same care as above
    if (!w) return !(await db.from("asyk_wallet").insert({ pid: p, coins, bag: 20 + bag, bag_top: 20 + bag, owned })).error;
    return must(await db.from("asyk_wallet").update({ coins: w.coins + coins, bag: w.bag + bag, bag_top: Math.max(w.bag_top, w.bag + bag), owned }).eq("pid", p).eq("bag", w.bag).eq("coins", w.coins).eq("owned", `{${w.owned.join(",")}}`).select("pid")).length === 1;
  },
  async staked(d: string, x: string, y: string) { const [a, b] = x < y ? [x, y] : [y, x]; return must(await db.from("asyk_pairs").select("staked").eq("day", d).eq("a", a).eq("b", b).maybeSingle())?.staked ?? 0; },
  async refill(p: string, d: string) { return must(await db.rpc("asyk_refill", { p, d })); },
  async stake(w: string, l: string, n: number, d: string, lim: number) { const r = await db.rpc("asyk_stake", { w, l, n, d, lim }); if (r.error) console.error("asyk stake", r.error.code); return r.data ?? 0; },
  // the march appears in the game by itself as soon as its table (trek.sql) is in the database
  async march() { if (!marchOn) marchOn = !(await db.from("asyk_trek").select("pid", { head: true }).limit(1)).error; return marchOn; },
  async trek(pid: string) { return !await store.march() ? null : must(await db.from("asyk_trek").select("seed,k,n,life,pts,runs,best,best_pts").eq("pid", pid).maybeSingle()); },
  async treks(pids: string[]) { return !await store.march() ? [] : must(await db.from("asyk_trek").select("pid,best,best_pts").in("pid", pids)); },
  async trekNew(p: string, s: number) { return must(await db.rpc("asyk_trek_new", { p, s }))[0]; },
  async trekOn(p: string, s: number, k0: number, k1: number, n1: number, l1: number, p1: number) { return must(await db.rpc("asyk_trek_on", { p, s, k0, k1, n1, l1, p1 }))[0] ?? null; },
  async cup(code: string) { return must(await db.from("asyk_cups").select("code,state,version").eq("code", code).maybeSingle()); },
  async cupNew(code: string, state: any) { return !(await db.from("asyk_cups").insert({ code, state })).error; },
  async cupSet(code: string, state: any, v: number) { return must(await db.from("asyk_cups").update({ state, version: v + 1, updated_at: new Date().toISOString() }).eq("code", code).eq("version", v).select("code")).length === 1; },
  async cupWin(p: string) { const r = await db.rpc("asyk_cup_win", { p }); if (r.error) console.error("asyk cup", r.error.code); },
  mailOn() { const b = BOX(); return !!(b.user && b.pass); },
  async mailSlot(mail: string, ip: string, _now: number) { return must(await db.rpc("asyk_mail_slot", { m: mail, i: ip })); },
  digits() { return String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, "0"); },
  async codeSet(raw: string, mail: string, hash: string, until: number) { must(await db.from("asyk_codes").upsert({ raw, mail, hash, tries: 0, until: new Date(until).toISOString() })); },
  async codeTry(raw: string, _now: number) { return must(await db.rpc("asyk_code_try", { r: raw }))[0] ?? null; },
  async link(raw: string, mail: string, lim: number) { const r = must(await db.rpc("asyk_link", { r: raw, m: mail, fresh: "u" + crypto.randomUUID().replaceAll("-", "").slice(0, 15), lim }))[0]; must(await db.rpc("asyk_social_link", { r: raw, p: r.who })); must(await db.rpc("asyk_rival_link", { r: raw, p: r.who })); must(await db.rpc("asyk_paid_link", { r: raw, p: r.who, pay: (globalThis as any).Asyk.PAY })); return [r.who, r.old]; },
  // profiles and friends (social.sql)
  async prof(pid: string) { return must(await db.from("asyk_profiles").select("*").eq("pid", pid).maybeSingle()); },
  async profBy(code: string) { return must(await db.from("asyk_profiles").select("*").eq("code", code).maybeSingle()); },
  async profs(pids: string[]) { return must(await db.from("asyk_profiles").select("*").in("pid", pids)); },
  async profNew(pid: string, code: string, name: string) { return !(await db.from("asyk_profiles").insert({ pid, code, name })).error; },
  async profSet(pid: string, q: any) { must(await db.from("asyk_profiles").update(q).eq("pid", pid)); },
  async pals(pid: string) { return must(await db.from("asyk_friends").select("id,a,b,state,na,nb,wa,wb,at").or(`a.eq.${pid},b.eq.${pid}`).order("id").limit(400)); },      // pid is made here, never sent by a phone
  async palAsk(x: string, y: string, nx: string | null, ny: string | null, lim: number, top: number) { return must(await db.rpc("asyk_pal_ask", { x, y, nx, ny, lim, top })); },
  async palSet(id: number, state: string) { must(await db.from("asyk_friends").update({ state, at: new Date().toISOString() }).eq("id", id)); },
  async palDel(id: number) { must(await db.from("asyk_friends").delete().eq("id", id)); },
  // the score of two players, whoever they are to each other (rivals.sql): wins of x, wins of y, and how many x has won in a row (below zero: y has)
  async pair(x: string, y: string) { if (x === y) return [0, 0, 0]; const [a, b] = x < y ? [x, y] : [y, x], r = await db.from("asyk_rivals").select("wa,wb,run").eq("a", a).eq("b", b).maybeSingle(), q = r.data; if (r.error) console.error("asyk pair", r.error.code); return !q ? [0, 0, 0] : a === x ? [q.wa, q.wb, q.run] : [q.wb, q.wa, -q.run]; },
  async pairs(pid: string) { const o: any = {}; for (const r of must(await db.from("asyk_rivals").select("a,b,wa,wb").or(`a.eq.${pid},b.eq.${pid}`).limit(1000))) o[r.a === pid ? r.b : r.a] = r.a === pid ? [r.wa, r.wb] : [r.wb, r.wa]; return o; },
  async pairWon(w: string, l: string) { const r = await db.rpc("asyk_rival_won", { w, l }); if (r.error) console.error("asyk pair", r.error.code); },
  async arc(p: string) { const r = await db.rpc("asyk_arc", { p }); if (r.error) console.error("asyk arc", r.error.code); },
  async blocked(x: string, y: string) { return must(await db.from("asyk_blocks").select("id").or(`and(who.eq.${x},whom.eq.${y}),and(who.eq.${y},whom.eq.${x})`).limit(1)).length > 0; },
  async blocks(pid: string) { return must(await db.from("asyk_blocks").select("id,name").eq("who", pid).order("id", { ascending: false })); },
  async blockAdd(x: string, y: string, n: string) { must(await db.rpc("asyk_block", { x, y, n })); },
  async blockDel(who: string, id: number) { if (Number.isInteger(id)) must(await db.from("asyk_blocks").delete().eq("id", id).eq("who", who)); },
  async calls(dst: string) { return must(await db.from("asyk_calls").select("id,src,kind,code,at").eq("dst", dst).order("at", { ascending: false }).limit(10)); },
  async callPut(src: string, dst: string, kind: string, code: string, at: string) { must(await db.from("asyk_calls").upsert({ src, dst, kind, code, at }, { onConflict: "src,dst" })); },
  async callDel(dst: string, id: number) { if (Number.isInteger(id)) must(await db.from("asyk_calls").delete().eq("id", id).eq("dst", dst)); },
  async socialWipe(p: string) { must(await db.rpc("asyk_social_wipe", { p })); must(await db.rpc("asyk_rival_wipe", { p })); must(await db.rpc("asyk_paid_wipe", { p })); },
  // who comes (players.sql). The count never stands in the way of the game
  visit(d: string, p: string, o: number, k: string, n: string, f: string) { later((async () => { const r = await db.rpc("asyk_come", { d, p, o, k, n, f }); if (r.error) console.error("asyk visit", r.error.code); })()); },
  beat(d: string, p: string, s: number, l: any[]) { later((async () => { const r = await db.rpc("asyk_beat", { d, p, s, l }); if (r.error) console.error("asyk beat", r.error.code); })()); },
  async tried(since: string, gone: string) { return must(await db.rpc("asyk_try_sum", { since, gone })); },
  async visits(since: string) { return must(await db.rpc("asyk_visit_list", { since })); },
  async owner(pid: string) { return !!(await db.from("asyk_owner").select("pid").eq("pid", pid).maybeSingle()).data; },
  async unvisit(p: string) { must(await db.rpc("asyk_visit_wipe", { p })); },
  async unlink(raw: string) { must(await db.from("asyk_devices").delete().eq("raw", raw)); },
  async wipe(pid: string) { must(await db.rpc("asyk_wipe", { p: pid })); },
  async send(to: string, code: string, lang: string) {
    const b = BOX(), pick = (ru: string, kk: string, en: string) => lang === "en" ? en : lang === "kk" ? kk : ru;
    try {
      const { default: mailer } = await import("npm:nodemailer@6.9.16");
      await mailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: b, connectionTimeout: 9000, greetingTimeout: 9000, socketTimeout: 12000 }).sendMail({
        from: { name: pick("Асық ату", "Асық ату", "Asyk Atu"), address: b.user }, to, subject: pick(`${code}: код для входа в «Асық ату»`, `${code}: «Асық ату» ойынына кіру коды`, `${code} is your Asyk Atu sign-in code`),
        text: pick(`Ваш код: ${code}\n\nВведите его в игре «Асық ату». Код действует 10 минут.\n\nЕсли вы не просили код, просто удалите это письмо и никому не сообщайте цифры.\n`, `Сіздің кодыңыз: ${code}\n\nОны «Асық ату» ойынына енгізіңіз. Код 10 минут жарамды.\n\nЕгер кодты сұрамаған болсаңыз, бұл хатты өшіріп тастаңыз және сандарды ешкімге айтпаңыз.\n`, `Your code: ${code}\n\nEnter it in the game Asyk Atu. The code works for 10 minutes.\n\nIf you didn't ask for a code, just delete this email and don't share the digits with anyone.\n`) });
      return true;
    } catch (e) { console.error("asyk mail not sent", (e as any)?.code, (e as any)?.responseCode); return false; }     // no address in the log
  },
  async hash(s: string) { const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, "0")).join(""); },
  async cleanup(now: number) { later((async () => {      // old rooms go away while somebody makes a new one
    await db.from("asyk_calls").delete().lt("at", new Date(now - 2 * 864e5).toISOString());
    await db.from("asyk_rooms").delete().lt("updated_at", new Date(now - 2 * 864e5).toISOString());
    await db.from("asyk_runs").delete().lt("day", new Date(now - 30 * 864e5).toISOString().slice(0, 10));
    await db.from("asyk_pairs").delete().lt("day", new Date(now - 3 * 864e5).toISOString().slice(0, 10));
    await db.from("asyk_quests").delete().lt("day", new Date(now - 3 * 864e5).toISOString().slice(0, 10));
    await db.from("asyk_cups").delete().lt("updated_at", new Date(now - 14 * 864e5).toISOString());
    await db.from("asyk_tries").delete().lt("at", new Date(now - 180 * 864e5).toISOString());
    await db.from("asyk_visits").delete().lt("day", new Date(now - 180 * 864e5).toISOString().slice(0, 10));
    await db.from("asyk_season").delete().lt("season", new Date(now - 100 * 864e5).toISOString().slice(0, 7));
  })()); },
  async roomNew(code: string, state: any, seen: any) { return !(await db.from("asyk_rooms").insert({ code, state, seen })).error; },
  async open(kind: string, since: number) {      // who waits for a stranger right now
    return (must(await db.from("asyk_rooms").select("code,at:state->at").eq("state->>open", kind).eq("state->>phase", "wait").gt("updated_at", new Date(since).toISOString()).limit(20)) as any[]).sort((a, b) => a.at - b.at || (a.code < b.code ? -1 : 1));
  },
  async room(code: string) { return must(await db.from("asyk_rooms").select("code,state,version,seen").eq("code", code).maybeSingle()); },
  async roomSet(code: string, state: any, v: number, seen: any) {
    const d = must(await db.from("asyk_rooms").update({ state, seen, version: v + 1, updated_at: new Date().toISOString() }).eq("code", code).eq("version", v).select("code"));
    return d.length === 1;
  },
  async seen(code: string, pid: string, now: number) { later((async () => { await db.rpc("asyk_seen", { c: code, p: pid, t: now }); })()); },
  async notify(code: string, v: number, e?: any) {              // the phones also ask by themselves, so nobody waits for this
    later(fetch(`${URL_}/realtime/v1/api/broadcast`, { method: "POST", headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ topic: `asyk-${code}`, event: "v", payload: e ? { v, e } : { v } }] }) }).then((r) => r.body?.cancel()));
  },
  async name(pid: string, name: string) { must(await db.from("asyk_players").upsert({ pid, name, updated_at: new Date().toISOString() })); },
  async tables(pid: string) {
    const mine = must(await db.from("asyk_members").select("code").eq("pid", pid).order("joined_at")) as any[]; if (!mine.length) return [];
    const all = must(await db.from("asyk_members").select("code,pid,asyk_players(name)").in("code", mine.map((m) => m.code))) as any[];
    return mine.map((m) => ({ code: m.code, members: all.filter((x) => x.code === m.code).map((x) => ({ pid: x.pid, name: x.asyk_players.name })) }));
  },
  async tableSize(code: string) {
    if (!must(await db.from("asyk_tables").select("code").eq("code", code).maybeSingle())) return null;
    const r = await db.from("asyk_members").select("pid", { count: "exact", head: true }).eq("code", code); if (r.error) throw r.error; return r.count;
  },
  async tableNew(code: string) { return !(await db.from("asyk_tables").insert({ code })).error; },
  async enter(code: string, pid: string) { must(await db.from("asyk_members").upsert({ code, pid }, { ignoreDuplicates: true })); },
  async exit(code: string, pid: string) { must(await db.from("asyk_members").delete().eq("code", code).eq("pid", pid)); },
  async runs(days: string[], pids: string[]) { return must(await db.from("asyk_runs").select("day,pid,tries,best").in("day", days).in("pid", pids)); },
  async begin(day: string, pid: string, lim: number) { return must(await db.rpc("asyk_begin", { d: day, p: pid, lim })); },
  async result(day: string, pid: string, n: number, pts: number) { return (must(await db.rpc("asyk_result", { d: day, p: pid, n, pts })) ?? null) !== null; },
};

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return new Response("Asyk atu", { status: 405, headers: CORS });
  const text = await req.text(); let body;
  try { if (text.length > 16000) throw 0; body = JSON.parse(text); } catch { return Response.json({ ok: false, error: "Неверный запрос" }, { status: 400, headers: CORS }); }
  const t0 = Date.now(); try { const r = await S.handle(body, store, t0, (req.headers.get("x-forwarded-for") || "").split(",")[0].trim(), /claude-agent|headless|bot\b|crawl|spider|archive/i.test(req.headers.get("user-agent") || "")); return Response.json(Object.assign({ clock: [t0, Date.now()] }, r.json), { status: r.status, headers: CORS }); }      // clock: when it came and when it left, so that two phones can agree on one second
  catch (e) { console.error("asyk error", e); return Response.json({ ok: false, error: "Ошибка сервера, попробуйте ещё раз" }, { status: 500, headers: CORS }); }
});
