-- profiles and friends. Only the edge function reads and writes here; nothing that exists is changed.
-- open: 0 the player has not seen yet what others will see, 1 everybody with the link and those he played with, 2 friends only
create table public.asyk_profiles (pid text primary key, code text not null unique, name text not null default '', open smallint not null default 0 check (open between 0 and 2), stars int not null default 0, levels int not null default 0, run int not null default 0, dye text not null default '', kit text not null default '', arcs int not null default 0, seen_at timestamptz not null default now(), created_at timestamptz not null default now());
-- one row for two people: a asked b. na, nb: made-up names of a game with a stranger, shown until both agree. wa, wb: games won between the two since they are friends
create table public.asyk_friends (id bigint generated always as identity primary key, a text not null, b text not null, state text not null default 'ask' check (state in ('ask', 'yes', 'no')), na text, nb text, wa int not null default 0, wb int not null default 0, at timestamptz not null default now(), check (a <> b));
create unique index asyk_friends_two on public.asyk_friends (least(a, b), greatest(a, b));
create index asyk_friends_a on public.asyk_friends (a);
create index asyk_friends_b on public.asyk_friends (b);
create table public.asyk_blocks (id bigint generated always as identity primary key, who text not null, whom text not null, name text not null default '', at timestamptz not null default now(), unique (who, whom));
create index asyk_blocks_whom on public.asyk_blocks (whom);
create table public.asyk_calls (id bigint generated always as identity primary key, src text not null, dst text not null, kind text not null, code text not null, at timestamptz not null default now(), unique (src, dst));
create index asyk_calls_dst on public.asyk_calls (dst);
alter table public.asyk_profiles enable row level security;
alter table public.asyk_friends enable row level security;
alter table public.asyk_blocks enable row level security;
alter table public.asyk_calls enable row level security;
revoke all on public.asyk_profiles, public.asyk_friends, public.asyk_blocks, public.asyk_calls from anon, authenticated;

-- x asks y. gone: one of them has blocked the other; many: too many unanswered requests; full: too many friends; ask: waits for y; yes: friends now
create function public.asyk_pal_ask(x text, y text, nx text, ny text, lim int, top int) returns text language plpgsql set search_path = '' as $$
declare f public.asyk_friends%rowtype;
begin
  if x = y then return 'gone'; end if;
  perform pg_catalog.pg_advisory_xact_lock(730133, pg_catalog.hashtext(least(x, y) || greatest(x, y)));
  if exists (select 1 from public.asyk_blocks where (who = x and whom = y) or (who = y and whom = x)) then return 'gone'; end if;
  select * into f from public.asyk_friends where least(a, b) = least(x, y) and greatest(a, b) = greatest(x, y) for update;
  if f.state = 'yes' then return 'yes'; end if;
  if (select count(*) from public.asyk_friends where state = 'yes' and x in (a, b)) >= top or (f.a = y and (select count(*) from public.asyk_friends where state = 'yes' and y in (a, b)) >= top) then return 'full'; end if;
  if f.a = y then update public.asyk_friends set state = 'yes', at = now() where id = f.id; return 'yes'; end if;
  if f.a = x and (f.state = 'ask' or f.at > now() - interval '7 days') then return 'ask'; end if;
  if (select count(*) from public.asyk_friends where a = x and state = 'ask') >= lim then return 'many'; end if;
  if f.id is not null then update public.asyk_friends set state = 'ask', na = nx, nb = ny, at = now() where id = f.id; else insert into public.asyk_friends (a, b, na, nb) values (x, y, nx, ny); end if;
  return 'ask';
end $$;
create function public.asyk_block(x text, y text, n text) returns void language sql set search_path = '' as $$
  insert into public.asyk_blocks (who, whom, name) values (x, y, n) on conflict (who, whom) do nothing;
  delete from public.asyk_friends where (a = x and b = y) or (a = y and b = x);
  delete from public.asyk_calls where (src = x and dst = y) or (src = y and dst = x);
$$;
create function public.asyk_pal_won(w text, l text) returns void language sql set search_path = '' as $$
  update public.asyk_friends set wa = wa + (a = w)::int, wb = wb + (b = w)::int where state = 'yes' and ((a = w and b = l) or (a = l and b = w));
$$;
create function public.asyk_arc(p text) returns void language sql set search_path = '' as $$ update public.asyk_profiles set arcs = arcs + 1 where pid = p; $$;
-- an e-mail was bound: what this phone had goes over to the cabinet p
create function public.asyk_social_link(r text, p text) returns void language plpgsql set search_path = '' as $$
begin
  if r = p then return; end if;
  if exists (select 1 from public.asyk_profiles where pid = p) then
    update public.asyk_profiles z set arcs = z.arcs + q.arcs from public.asyk_profiles q where z.pid = p and q.pid = r; delete from public.asyk_profiles where pid = r;
  else update public.asyk_profiles set pid = p where pid = r; end if;
  delete from public.asyk_friends where (a = r and b = p) or (a = p and b = r);
  update public.asyk_friends z set state = 'yes' from public.asyk_friends q where q.state = 'yes' and r in (q.a, q.b) and p in (z.a, z.b) and case when q.a = r then q.b else q.a end = case when z.a = p then z.b else z.a end;
  delete from public.asyk_friends q using public.asyk_friends z where r in (q.a, q.b) and p in (z.a, z.b) and case when q.a = r then q.b else q.a end = case when z.a = p then z.b else z.a end;
  update public.asyk_friends set a = p where a = r; update public.asyk_friends set b = p where b = r;
  delete from public.asyk_blocks q using public.asyk_blocks z where (q.who = r and z.who = p and z.whom = q.whom) or (q.whom = r and z.whom = p and z.who = q.who);
  update public.asyk_blocks set who = p where who = r; update public.asyk_blocks set whom = p where whom = r; delete from public.asyk_blocks where who = whom;
  delete from public.asyk_calls where r in (src, dst);
end $$;
create function public.asyk_social_wipe(p text) returns void language sql set search_path = '' as $$
  delete from public.asyk_profiles where pid = p; delete from public.asyk_friends where p in (a, b); delete from public.asyk_blocks where who = p; delete from public.asyk_calls where p in (src, dst);
$$;
revoke execute on function public.asyk_pal_ask(text, text, text, text, int, int), public.asyk_block(text, text, text), public.asyk_pal_won(text, text), public.asyk_arc(text), public.asyk_social_link(text, text), public.asyk_social_wipe(text) from public, anon, authenticated;
grant execute on function public.asyk_pal_ask(text, text, text, text, int, int), public.asyk_block(text, text, text), public.asyk_pal_won(text, text), public.asyk_arc(text), public.asyk_social_link(text, text), public.asyk_social_wipe(text) to service_role;
