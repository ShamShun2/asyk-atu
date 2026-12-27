-- coins for levels: each level pays once, and later only for the stars that are new. lv holds one digit for every level, how many stars of it have been paid for.
-- The function is told only what the server has worked out itself from the throws. Reached only through the edge function
create table public.asyk_paid (pid text primary key, lv text not null default '' check (lv ~ '^[0-3]*$' and length(lv) <= 2000), at timestamptz not null default now());
alter table public.asyk_paid enable row level security;
revoke all on public.asyk_paid from anon, authenticated;
create function public.asyk_level(p text, i int, s int, pay int[]) returns int language plpgsql set search_path = '' as $$
declare l text; was int; e int;
begin
  if i < 0 or i > 1999 or s < 1 or s > 3 then return 0; end if;
  insert into public.asyk_paid (pid) values (p) on conflict (pid) do nothing;
  select q.lv into l from public.asyk_paid q where q.pid = p for update;
  l := pg_catalog.rpad(l, greatest(pg_catalog.length(l), i + 1), '0'); was := pg_catalog.substr(l, i + 1, 1)::int;
  if s <= was then return 0; end if;
  update public.asyk_paid set lv = pg_catalog.substr(l, 1, i) || s || pg_catalog.substr(l, i + 2), at = now() where pid = p;
  e := pay[s + 1] - pay[was + 1];
  insert into public.asyk_wallet as w (pid, coins) values (p, e) on conflict (pid) do update set coins = w.coins + e;
  return e;
end $$;
-- something found on a level goes to what the player owns, once
create function public.asyk_found(p text, item text) returns boolean language plpgsql set search_path = '' as $$
begin
  insert into public.asyk_wallet (pid) values (p) on conflict (pid) do nothing;
  update public.asyk_wallet set owned = owned || item where pid = p and not (item = any(owned));
  return found;
end $$;
-- an e-mail was bound (after asyk_link has put the two bags together): the best of both, and what was paid on both is taken back once
create function public.asyk_paid_link(r text, p text, pay int[]) returns void language plpgsql set search_path = '' as $$
declare x text; y text; o text := ''; t int := 0; a int; b int;
begin
  if r = p then return; end if;
  delete from public.asyk_paid where pid = r returning lv into x; if x is null then return; end if;
  insert into public.asyk_paid (pid) values (p) on conflict (pid) do nothing;
  select q.lv into y from public.asyk_paid q where q.pid = p for update;
  for i in 1 .. greatest(pg_catalog.length(x), pg_catalog.length(y)) loop
    a := coalesce(nullif(pg_catalog.substr(x, i, 1), '')::int, 0); b := coalesce(nullif(pg_catalog.substr(y, i, 1), '')::int, 0);
    o := o || greatest(a, b); t := t + pay[least(a, b) + 1];
  end loop;
  update public.asyk_paid set lv = o, at = now() where pid = p;
  if t > 0 then update public.asyk_wallet set coins = greatest(0, coins - t) where pid = p; end if;
end $$;
create function public.asyk_paid_wipe(p text) returns void language sql set search_path = '' as $$ delete from public.asyk_paid where pid = p; $$;
revoke execute on function public.asyk_level(text, int, int, int[]), public.asyk_found(text, text), public.asyk_paid_link(text, text, int[]), public.asyk_paid_wipe(text) from public, anon, authenticated;
grant execute on function public.asyk_level(text, int, int, int[]), public.asyk_found(text, text), public.asyk_paid_link(text, text, int[]), public.asyk_paid_wipe(text) to service_role;
