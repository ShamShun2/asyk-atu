-- Hard duels: points of the month. Only the edge function can reach any of it (row level security on, no policies).
create table public.asyk_season (season text not null, pid text not null, name text not null, points int not null default 0, wins int not null default 0, duels int not null default 0, last jsonb, primary key (season, pid));
create index asyk_season_top on public.asyk_season (season, points desc, wins desc);
create table public.asyk_pairs (day date not null, a text not null, b text not null, n int not null default 0, primary key (day, a, b));
alter table public.asyk_season enable row level security;
alter table public.asyk_pairs enable row level security;
revoke all on public.asyk_season, public.asyk_pairs from anon, authenticated;

-- one finished hard duel. The stronger the beaten rival, the more points; the loser gives half of that and never falls below zero.
-- Against a much weaker rival a win is worth nothing in the end, so one obedient friend is not enough for the highest rank.
-- The same two players have only lim counted duels a day, so points can't be handed over all day long.
create function public.asyk_rate(s text, d date, w text, l text, wn text, ln text, tag text, lim int) returns boolean language plpgsql set search_path = '' as $$
declare k int; pw int; pl int; g int; f int;
begin
  if w = l then return false; end if;
  insert into public.asyk_pairs as p (day, a, b, n) values (d, least(w, l), greatest(w, l), 1) on conflict (day, a, b) do update set n = p.n + 1 returning p.n into k;
  if k > lim then return false; end if;
  insert into public.asyk_season (season, pid, name) select s, x.pid, x.name from (values (w, wn), (l, ln)) as x(pid, name) order by x.pid on conflict (season, pid) do update set name = excluded.name;
  select points into pw from public.asyk_season where season = s and pid = w;
  select points into pl from public.asyk_season where season = s and pid = l;
  g := round(32 / (1 + power(10::numeric, (pw - pl) / 120.0)))::int; f := least(pl, (g + 1) / 2);
  update public.asyk_season set points = points + g, wins = wins + 1, duels = duels + 1, last = jsonb_build_object('tag', tag, 'd', g) where season = s and pid = w;
  update public.asyk_season set points = points - f, duels = duels + 1, last = jsonb_build_object('tag', tag, 'd', -f) where season = s and pid = l;
  return true;
end $$;
revoke execute on function public.asyk_rate(text, date, text, text, text, text, text, int) from public, anon, authenticated;
grant execute on function public.asyk_rate(text, date, text, text, text, text, text, int) to service_role;

-- the cabinet also carries the season along (of two phones the better points stay) and forgets it when deleted
create or replace function public.asyk_link(r text, m text, fresh text, lim int) returns table (who text, old boolean) language plpgsql set search_path = '' as $$
declare acc text; had boolean := true;
begin
  perform pg_catalog.pg_advisory_xact_lock(730132);
  select a.pid into acc from public.asyk_accounts a where a.mail = m;
  if acc is null then acc := fresh; had := false; insert into public.asyk_accounts (pid, mail) values (acc, m); end if;
  delete from public.asyk_codes where raw = r;
  insert into public.asyk_devices (raw, pid) values (r, acc) on conflict (raw) do update set pid = excluded.pid, at = now();
  insert into public.asyk_players (pid, name) select acc, p.name from public.asyk_players p where p.pid = r on conflict (pid) do nothing;
  insert into public.asyk_members (code, pid, joined_at) select x.code, acc, x.joined_at from public.asyk_members x where x.pid = r on conflict do nothing;
  insert into public.asyk_runs as z (day, pid, tries, best, got) select q.day, acc, q.tries, q.best, q.got from public.asyk_runs q where q.pid = r
    on conflict (day, pid) do update set tries = least(lim, z.tries + excluded.tries), best = greatest(z.best, excluded.best), got = excluded.got || z.got;
  insert into public.asyk_stats as z (pid, duels, wins, streak, top, days, last_day, day_top) select acc, q.duels, q.wins, q.streak, q.top, q.days, q.last_day, q.day_top from public.asyk_stats q where q.pid = r
    on conflict (pid) do update set duels = z.duels + excluded.duels, wins = z.wins + excluded.wins, streak = greatest(z.streak, excluded.streak), top = greatest(z.top, excluded.top),
      days = z.days + excluded.days - case when z.last_day = excluded.last_day then 1 else 0 end, last_day = greatest(z.last_day, excluded.last_day), day_top = greatest(z.day_top, excluded.day_top);
  insert into public.asyk_season as z (season, pid, name, points, wins, duels, last) select q.season, acc, q.name, q.points, q.wins, q.duels, q.last from public.asyk_season q where q.pid = r
    on conflict (season, pid) do update set points = greatest(z.points, excluded.points), wins = z.wins + excluded.wins, duels = z.duels + excluded.duels;
  delete from public.asyk_season q where q.pid = r; delete from public.asyk_runs q where q.pid = r; delete from public.asyk_stats q where q.pid = r; delete from public.asyk_players p where p.pid = r;
  return query select acc, had;
end $$;
create or replace function public.asyk_wipe(p text) returns void language sql set search_path = '' as $$
  delete from public.asyk_codes c using public.asyk_accounts a where a.pid = p and c.mail = a.mail;
  delete from public.asyk_accounts where pid = p; delete from public.asyk_stats where pid = p; delete from public.asyk_runs where pid = p; delete from public.asyk_players where pid = p;
  delete from public.asyk_season where pid = p; delete from public.asyk_pairs where p in (a, b);
$$;
