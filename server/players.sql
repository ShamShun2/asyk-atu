-- «Игроки»: one row a day for a phone that opened the game; nothing but the edge function reaches it. asyk_owner: whose cabinet may read the sums (filled by hand, not from here)
create table public.asyk_visits (day date not null, pid text collate "C" not null, opens int not null default 0, kinds text[] not null default '{}', name text, first_at timestamptz not null default now(), last_at timestamptz not null default now(), primary key (day, pid));
create index asyk_visits_pid on public.asyk_visits (pid);
create table public.asyk_owner (pid text primary key);
alter table public.asyk_visits enable row level security;
alter table public.asyk_owner enable row level security;
revoke all on public.asyk_visits, public.asyk_owner from anon, authenticated;
create function public.asyk_visit(d date, p text, o int, k text, n text) returns void language sql set search_path = '' as $$
  insert into public.asyk_visits as v (day, pid, opens, kinds, name) values (d, p, o, case when k = '' then '{}'::text[] else array[k] end, nullif(n, ''))
  on conflict (day, pid) do update set opens = least(v.opens + excluded.opens, 999), kinds = case when k = '' or k = any(v.kinds) then v.kinds else v.kinds || k end, name = coalesce(excluded.name, v.name), last_at = now();
$$;
-- a phone bound to a cabinet later is the same person as before; the owner himself isn't counted
create function public.asyk_visit_list(since date) returns jsonb language sql stable set search_path = '' as $$
  with w as (select v.day, coalesce(c.pid, v.pid) p, v.opens, v.kinds, v.name, v.last_at from public.asyk_visits v left join public.asyk_devices c on c.raw = v.pid where v.day >= since)
  select coalesce(jsonb_agg(jsonb_build_object('d', q.day, 'p', q.p, 'o', q.o, 'b', q.b, 'n', q.n, 'k', (select coalesce(jsonb_agg(distinct u), '[]'::jsonb) from w x, unnest(x.kinds) u where x.day = q.day and x.p = q.p))), '[]'::jsonb)
  from (select w.day, w.p, sum(w.opens) o, max(w.last_at) b, (array_agg(w.name order by w.last_at desc) filter (where w.name is not null))[1] n from w group by w.day, w.p) q
  where not exists (select 1 from public.asyk_owner o where o.pid = q.p);
$$;
create function public.asyk_visit_wipe(p text) returns void language sql set search_path = '' as $$
  delete from public.asyk_visits v where v.pid = p or v.pid in (select e.raw from public.asyk_devices e where e.pid = p);
$$;
revoke execute on function public.asyk_visit(date, text, int, text, text), public.asyk_visit_list(date), public.asyk_visit_wipe(text) from public, anon, authenticated;
grant execute on function public.asyk_visit(date, text, int, text, text), public.asyk_visit_list(date), public.asyk_visit_wipe(text) to service_role;
