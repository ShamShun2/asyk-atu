-- Асық ату online. Everything is prefixed asyk_ and reached only through the edge function (row level security on, no policies).
create table public.asyk_rooms (code text primary key, state jsonb not null, version int not null default 0, seen jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now());
create table public.asyk_players (pid text primary key, name text not null, updated_at timestamptz not null default now());
create table public.asyk_tables (code text primary key, created_at timestamptz not null default now());
create table public.asyk_members (code text not null references public.asyk_tables(code) on delete cascade, pid text not null references public.asyk_players(pid) on delete cascade, joined_at timestamptz not null default now(), primary key (code, pid));
create index asyk_members_pid on public.asyk_members (pid);
create table public.asyk_runs (day date not null, pid text not null, tries int not null default 0, best int, got jsonb not null default '{}'::jsonb, primary key (day, pid));
alter table public.asyk_rooms enable row level security;
alter table public.asyk_players enable row level security;
alter table public.asyk_tables enable row level security;
alter table public.asyk_members enable row level security;
alter table public.asyk_runs enable row level security;
revoke all on public.asyk_rooms, public.asyk_players, public.asyk_tables, public.asyk_members, public.asyk_runs from anon, authenticated;

create function public.asyk_begin(d date, p text, lim int) returns int language sql set search_path = '' as $$
  insert into public.asyk_runs as r (day, pid, tries) values (d, p, 1)
  on conflict (day, pid) do update set tries = r.tries + 1 where r.tries < lim returning tries;
$$;
create function public.asyk_result(d date, p text, n int, pts int) returns int language sql set search_path = '' as $$
  update public.asyk_runs set best = greatest(coalesce(best, 0), pts), got = got || jsonb_build_object(n::text, pts)
  where day = d and pid = p and n <= tries and not got ? n::text returning best;
$$;
create function public.asyk_seen(c text, p text, t bigint) returns void language sql set search_path = '' as $$
  update public.asyk_rooms set seen = seen || jsonb_build_object(p, t), updated_at = now() where code = c;
$$;
revoke execute on function public.asyk_begin(date, text, int), public.asyk_result(date, text, int, int), public.asyk_seen(text, text, bigint) from public, anon, authenticated;
grant execute on function public.asyk_begin(date, text, int), public.asyk_result(date, text, int, int), public.asyk_seen(text, text, bigint) to service_role;
