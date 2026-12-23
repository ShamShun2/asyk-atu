// Supabase Edge Function "asyk": duels with a friend and the level of the day for «Асық ату».
// Players have no accounts: the function itself checks the secret key each phone keeps, so JWT checking is off.
import "./rules.js";
import { createClient } from "jsr:@supabase/supabase-js@2";

// deno-lint-ignore-file no-explicit-any
const S = (globalThis as any).AsykServer;
const URL_ = Deno.env.get("SUPABASE_URL")!, KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(URL_, KEY, { auth: { persistSession: false } });
const must = (r: any) => { if (r.error) throw r.error; return r.data; };

const store = {
  async hash(s: string) { const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, "0")).join(""); },
  async cleanup(now: number) {
    await db.from("asyk_rooms").delete().lt("updated_at", new Date(now - 2 * 864e5).toISOString());
    await db.from("asyk_runs").delete().lt("day", new Date(now - 30 * 864e5).toISOString().slice(0, 10));
  },
  async roomNew(code: string, state: any, seen: any) { return !(await db.from("asyk_rooms").insert({ code, state, seen })).error; },
  async room(code: string) { return must(await db.from("asyk_rooms").select("code,state,version,seen").eq("code", code).maybeSingle()); },
  async roomSet(code: string, state: any, v: number, seen: any) {
    const d = must(await db.from("asyk_rooms").update({ state, seen, version: v + 1, updated_at: new Date().toISOString() }).eq("code", code).eq("version", v).select("code"));
    return d.length === 1;
  },
  async seen(code: string, pid: string, now: number) { await db.rpc("asyk_seen", { c: code, p: pid, t: now }); },
  async notify(code: string, v: number) {
    try {
      await fetch(`${URL_}/realtime/v1/api/broadcast`, { method: "POST", headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ topic: `asyk-${code}`, event: "v", payload: { v } }] }) });
    } catch (_) { /* the phones also ask by themselves */ }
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
  try { if (text.length > 6000) throw 0; body = JSON.parse(text); } catch { return Response.json({ ok: false, error: "Неверный запрос" }, { status: 400, headers: CORS }); }
  try { const r = await S.handle(body, store); return Response.json(r.json, { status: r.status, headers: CORS }); }
  catch (e) { console.error("asyk error", e); return Response.json({ ok: false, error: "Ошибка сервера, попробуйте ещё раз" }, { status: 500, headers: CORS }); }
});
