-- «Игроки», the second part: how long people play, on which levels they stop and where they come from. Again nothing but numbers of the game itself:
-- secs, the seconds with the page open and a finger on it; src, a word for the place the first visit of a day came from (a tag in the link, a friend's invitation or the app the page was opened in).
-- null means a page that did not count yet. asyk_tries: one row for a phone and a level, kept as long as the visits, 180 days
alter table public.asyk_visits add column secs int, add column src text;
create table public.asyk_tries (pid text collate "C" not null, level smallint not null check (level between 0 and 2000), tries int not null default 0, wins int not null default 0, lost int not null default 0, has boolean not null default false, at timestamptz not null default now(), primary key (pid, level));
create index asyk_tries_at on public.asyk_tries (at);
alter table public.asyk_tries enable row level security;
revoke all on public.asyk_tries from anon, authenticated;
-- a visit with its source. Takes the place of asyk_visit
create function public.asyk_come(d date, p text, o int, k text, n text, f text) returns void language sql set search_path = '' as $$
  insert into public.asyk_visits as v (day, pid, opens, kinds, name, src) values (d, p, o, case when k = '' then '{}'::text[] else array[k] end, nullif(n, ''), nullif(f, ''))
  on conflict (day, pid) do update set opens = least(v.opens + excluded.opens, 999), kinds = case when k = '' or k = any(v.kinds) then v.kinds else v.kinds || k end, name = coalesce(excluded.name, v.name), src = coalesce(v.src, excluded.src), last_at = now();
$$;
-- the time played on a day, and what became of the levels: l = [{ i: level, t: games begun, w: won, q: lost, h: it has a star }]
create function public.asyk_beat(d date, p text, s int, l jsonb) returns void language sql set search_path = '' as $$
  insert into public.asyk_visits as v (day, pid, secs) values (d, p, s) on conflict (day, pid) do update set secs = least(coalesce(v.secs, 0) + excluded.secs, 86400), last_at = greatest(v.last_at, case when d = (now() at time zone 'utc')::date then now() else v.last_at end);
  insert into public.asyk_tries as a (pid, level, tries, wins, lost, has) select p, x.i, sum(x.t), sum(x.w), sum(x.q), bool_or(x.h) from jsonb_to_recordset(l) as x(i int, t int, w int, q int, h boolean) group by x.i
  on conflict (pid, level) do update set tries = least(a.tries + excluded.tries, 99999), wins = least(a.wins + excluded.wins, 99999), lost = least(a.lost + excluded.lost, 99999), has = a.has or excluded.has, at = now();
$$;
create or replace function public.asyk_visit_list(since date) returns jsonb language sql stable set search_path = '' as $$
  with w as (select v.day, coalesce(c.pid, v.pid) p, v.opens, v.kinds, v.name, v.first_at, v.last_at, v.secs, v.src from public.asyk_visits v left join public.asyk_devices c on c.raw = v.pid where v.day >= since)
  select coalesce(jsonb_agg(jsonb_build_object('d', q.day, 'p', q.p, 'o', q.o, 'b', q.b, 'n', q.n, 't', q.t, 'f', q.f, 'k', (select coalesce(jsonb_agg(distinct u), '[]'::jsonb) from w x, unnest(x.kinds) u where x.day = q.day and x.p = q.p))), '[]'::jsonb)
  from (select w.day, w.p, sum(w.opens) o, max(w.last_at) b, sum(w.secs) t, (array_agg(w.src order by w.first_at) filter (where w.src is not null))[1] f, (array_agg(w.name order by w.last_at desc) filter (where w.name is not null))[1] n from w group by w.day, w.p) q
  where not exists (select 1 from public.asyk_owner o where o.pid = q.p);
$$;
-- every level that somebody has begun: n people, no of them without a star on it, t games begun, w won, q lost, s people whose last level it was, without a star, and who have not touched any since «gone»
create function public.asyk_try_sum(since date, gone date) returns jsonb language sql stable set search_path = '' as $$
  with w as (select coalesce(c.pid, a.pid) p, a.level i, sum(a.tries) t, sum(a.wins) w, sum(a.lost) q, bool_or(a.has or a.wins > 0) h, max(a.at) at from public.asyk_tries a left join public.asyk_devices c on c.raw = a.pid where a.at >= since group by 1, 2),
    v as (select * from w where not exists (select 1 from public.asyk_owner o where o.pid = w.p)), e as (select distinct on (p) p, i, h, at from v order by p, at desc, i desc)
  select coalesce(jsonb_agg(jsonb_build_object('i', z.i, 'n', z.n, 'no', z.no, 't', z.t, 'w', z.w, 'q', z.q, 's', z.s)), '[]'::jsonb)
  from (select v.i, count(*) n, count(*) filter (where not v.h) no, sum(v.t) t, sum(v.w) w, sum(v.q) q, (select count(*) from e where e.i = v.i and not e.h and e.at < gone) s from v group by v.i) z;
$$;
create or replace function public.asyk_visit_wipe(p text) returns void language sql set search_path = '' as $$
  delete from public.asyk_visits v where v.pid = p or v.pid in (select e.raw from public.asyk_devices e where e.pid = p);
  delete from public.asyk_tries a where a.pid = p or a.pid in (select e.raw from public.asyk_devices e where e.pid = p);
$$;
revoke execute on function public.asyk_come(date, text, int, text, text, text), public.asyk_beat(date, text, int, jsonb), public.asyk_try_sum(date, date) from public, anon, authenticated;
grant execute on function public.asyk_come(date, text, int, text, text, text), public.asyk_beat(date, text, int, jsonb), public.asyk_try_sum(date, date) to service_role;
