-- Coins, tasks of the day, the collection and tournaments. Only the edge function can reach any of it (row level security on, no policies).
create table public.asyk_wallet (pid text primary key, coins int not null default 0 check (coins >= 0), owned text[] not null default '{}');
create table public.asyk_quests (day date not null, pid text not null, got jsonb not null default '{}'::jsonb, tags text[] not null default '{}', primary key (day, pid));
create index asyk_quests_pid on public.asyk_quests (pid);
create table public.asyk_cups (code text primary key, state jsonb not null, version int not null default 0, updated_at timestamptz not null default now());
alter table public.asyk_wallet enable row level security;
alter table public.asyk_quests enable row level security;
alter table public.asyk_cups enable row level security;
revoke all on public.asyk_wallet, public.asyk_quests, public.asyk_cups from anon, authenticated;
alter table public.asyk_stats add column cups int not null default 0;

-- one finished game: moves the day's tasks on and pays coins for each finished one and for all three. tag: the same game never counts twice
create function public.asyk_quest(d date, p text, tag text, add_ jsonb, need jsonb, coin int) returns int language plpgsql set search_path = '' as $$
declare g jsonb; t text[]; k text; n int; o int; v int; e int := 0; every boolean := true; had boolean := true;
begin
  insert into public.asyk_quests (day, pid) values (d, p) on conflict (day, pid) do nothing;
  select q.got, q.tags into g, t from public.asyk_quests q where q.day = d and q.pid = p for update;
  if tag = any(t) or cardinality(t) >= 300 then return 0; end if;
  for k, n in select x.key, x.value::int from pg_catalog.jsonb_each_text(need) x loop
    o := coalesce((g ->> k)::int, 0); v := least(n, o + coalesce((add_ ->> k)::int, 0));
    if o < n then had := false; if v >= n then e := e + coin; end if; end if;
    if v < n then every := false; end if;
    g := g || pg_catalog.jsonb_build_object(k, v);
  end loop;
  if every and not had then e := e + coin; end if;
  update public.asyk_quests set got = g, tags = t || tag where day = d and pid = p;
  if e > 0 then insert into public.asyk_wallet as w (pid, coins) values (p, e) on conflict (pid) do update set coins = w.coins + e; end if;
  return e;
end $$;
create function public.asyk_buy(p text, item text, cost int) returns boolean language sql set search_path = '' as $$
  with b as (update public.asyk_wallet set coins = coins - cost, owned = owned || item where pid = p and cost > 0 and coins >= cost and not item = any(owned) returning 1) select exists (select 1 from b);
$$;
create function public.asyk_cup_win(p text) returns void language sql set search_path = '' as $$
  insert into public.asyk_stats as s (pid, cups) values (p, 1) on conflict (pid) do update set cups = s.cups + 1;
$$;
revoke execute on function public.asyk_quest(date, text, text, jsonb, jsonb, int), public.asyk_buy(text, text, int), public.asyk_cup_win(text) from public, anon, authenticated;
grant execute on function public.asyk_quest(date, text, text, jsonb, jsonb, int), public.asyk_buy(text, text, int), public.asyk_cup_win(text) to service_role;

-- the cabinet carries coins, things and tasks along: coins add up, things unite. Deleting the cabinet deletes them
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
  insert into public.asyk_stats as z (pid, duels, wins, streak, top, days, last_day, day_top, cups) select acc, q.duels, q.wins, q.streak, q.top, q.days, q.last_day, q.day_top, q.cups from public.asyk_stats q where q.pid = r
    on conflict (pid) do update set duels = z.duels + excluded.duels, wins = z.wins + excluded.wins, streak = greatest(z.streak, excluded.streak), top = greatest(z.top, excluded.top), cups = z.cups + excluded.cups,
      days = z.days + excluded.days - case when z.last_day = excluded.last_day then 1 else 0 end, last_day = greatest(z.last_day, excluded.last_day), day_top = greatest(z.day_top, excluded.day_top);
  insert into public.asyk_season as z (season, pid, name, points, wins, duels, last) select q.season, acc, q.name, q.points, q.wins, q.duels, q.last from public.asyk_season q where q.pid = r
    on conflict (season, pid) do update set points = greatest(z.points, excluded.points), wins = z.wins + excluded.wins, duels = z.duels + excluded.duels;
  insert into public.asyk_wallet as z (pid, coins, owned) select acc, q.coins, q.owned from public.asyk_wallet q where q.pid = r
    on conflict (pid) do update set coins = z.coins + excluded.coins, owned = array(select distinct u.x from pg_catalog.unnest(z.owned || excluded.owned) u(x) order by 1);
  insert into public.asyk_quests as z (day, pid, got, tags) select q.day, acc, q.got, q.tags from public.asyk_quests q where q.pid = r
    on conflict (day, pid) do update set tags = z.tags || excluded.tags, got = (select pg_catalog.jsonb_object_agg(y.key, y.n) from (select x.key, max(x.value::int) n from (select * from pg_catalog.jsonb_each_text(z.got) union all select * from pg_catalog.jsonb_each_text(excluded.got)) x group by x.key) y);
  delete from public.asyk_wallet q where q.pid = r; delete from public.asyk_quests q where q.pid = r;
  delete from public.asyk_season q where q.pid = r; delete from public.asyk_runs q where q.pid = r; delete from public.asyk_stats q where q.pid = r; delete from public.asyk_players p where p.pid = r;
  return query select acc, had;
end $$;
create or replace function public.asyk_wipe(p text) returns void language sql set search_path = '' as $$
  delete from public.asyk_codes c using public.asyk_accounts a where a.pid = p and c.mail = a.mail;
  delete from public.asyk_accounts where pid = p; delete from public.asyk_stats where pid = p; delete from public.asyk_runs where pid = p; delete from public.asyk_players where pid = p;
  delete from public.asyk_season where pid = p; delete from public.asyk_pairs where p in (a, b); delete from public.asyk_wallet where pid = p; delete from public.asyk_quests where pid = p;
$$;
