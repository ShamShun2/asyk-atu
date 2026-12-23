-- «Асыки на кону»: every player has a bag of asyks to play for. They come only from the game, coins and money have nothing to do with them.
-- A bag starts with 20; whoever is nearly out gets back to 5 once a day, so nobody is left without a stake.
alter table public.asyk_wallet add column bag int not null default 20 check (bag >= 0), add column bag_top int not null default 20, add column bag_day date;
alter table public.asyk_pairs add column staked int not null default 0;

-- the loser's stake goes over to the winner. Nobody pays more than the bag holds. The same two have only lim such games a day
create function public.asyk_stake(w text, l text, n int, d date, lim int) returns int language plpgsql set search_path = '' as $$
declare k int; t int;
begin
  if w = l or n <= 0 then return 0; end if;
  insert into public.asyk_pairs as p (day, a, b, staked) values (d, least(w, l), greatest(w, l), 1) on conflict (day, a, b) do update set staked = p.staked + 1 returning p.staked into k;
  if k > lim then return 0; end if;
  insert into public.asyk_wallet (pid) select x.pid from (values (w), (l)) as x(pid) order by x.pid on conflict (pid) do nothing;
  perform 1 from public.asyk_wallet q where q.pid in (w, l) order by q.pid for update;
  select least(n, q.bag) into t from public.asyk_wallet q where q.pid = l;
  update public.asyk_wallet set bag = bag - t where pid = l;
  update public.asyk_wallet set bag = bag + t, bag_top = greatest(bag_top, bag + t) where pid = w;
  return t;
end $$;
create function public.asyk_refill(p text, d date) returns int language sql set search_path = '' as $$
  update public.asyk_wallet set bag = 5, bag_day = d where pid = p and bag < 5 and (bag_day is null or bag_day < d);
  select q.bag from public.asyk_wallet q where q.pid = p;
$$;
-- a finished task of the day also puts asyks into the bag, one for every ten coins
create or replace function public.asyk_quest(d date, p text, tag text, add_ jsonb, need jsonb, coin int) returns int language plpgsql set search_path = '' as $$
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
  if e > 0 then insert into public.asyk_wallet as w (pid, coins, bag, bag_top) values (p, e, 20 + e / 10, 20 + e / 10)
    on conflict (pid) do update set coins = w.coins + e, bag = w.bag + e / 10, bag_top = greatest(w.bag_top, w.bag + e / 10); end if;
  return e;
end $$;
revoke execute on function public.asyk_stake(text, text, int, date, int), public.asyk_refill(text, date) from public, anon, authenticated;
grant execute on function public.asyk_stake(text, text, int, date, int), public.asyk_refill(text, date) to service_role;

-- the cabinet carries the bag along: what the phone has won above the first 20 is added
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
  insert into public.asyk_wallet as z (pid, coins, owned, bag, bag_top, bag_day) select acc, q.coins, q.owned, q.bag, q.bag_top, q.bag_day from public.asyk_wallet q where q.pid = r
    on conflict (pid) do update set coins = z.coins + excluded.coins, bag = z.bag + greatest(excluded.bag - 20, 0), bag_top = greatest(z.bag_top, excluded.bag_top, z.bag + excluded.bag - 20), owned = array(select distinct u.x from pg_catalog.unnest(z.owned || excluded.owned) u(x) order by 1);
  insert into public.asyk_quests as z (day, pid, got, tags) select q.day, acc, q.got, q.tags from public.asyk_quests q where q.pid = r
    on conflict (day, pid) do update set tags = z.tags || excluded.tags, got = (select pg_catalog.jsonb_object_agg(y.key, y.n) from (select x.key, max(x.value::int) n from (select * from pg_catalog.jsonb_each_text(z.got) union all select * from pg_catalog.jsonb_each_text(excluded.got)) x group by x.key) y);
  delete from public.asyk_wallet q where q.pid = r; delete from public.asyk_quests q where q.pid = r;
  delete from public.asyk_season q where q.pid = r; delete from public.asyk_runs q where q.pid = r; delete from public.asyk_stats q where q.pid = r; delete from public.asyk_players p where p.pid = r;
  return query select acc, had;
end $$;
