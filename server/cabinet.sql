-- The player's cabinet: statistics and an optional e-mail. Same rule as schema.sql: only the edge function can reach any of it.
create table public.asyk_stats (pid text primary key, duels int not null default 0, wins int not null default 0, streak int not null default 0, top int not null default 0, days int not null default 0, last_day date, day_top int not null default 0);
create table public.asyk_accounts (pid text primary key, mail text not null unique, save jsonb not null default '{}'::jsonb, solo jsonb not null default '{}'::jsonb, created_at timestamptz not null default now());
create table public.asyk_devices (raw text primary key, pid text not null references public.asyk_accounts(pid) on delete cascade, at timestamptz not null default now());
create index asyk_devices_pid on public.asyk_devices (pid);
create table public.asyk_codes (raw text primary key, mail text not null, hash text not null, tries int not null default 0, until timestamptz not null);
create table public.asyk_mails (id bigint generated always as identity primary key, mail text not null, ip text not null, at timestamptz not null default now());
alter table public.asyk_stats enable row level security;
alter table public.asyk_accounts enable row level security;
alter table public.asyk_devices enable row level security;
alter table public.asyk_codes enable row level security;
alter table public.asyk_mails enable row level security;
revoke all on public.asyk_stats, public.asyk_accounts, public.asyk_devices, public.asyk_codes, public.asyk_mails from anon, authenticated;

create function public.asyk_duel(w text, l text) returns void language sql set search_path = '' as $$
  insert into public.asyk_stats as s (pid, duels, wins, streak, top) values (w, 1, 1, 1, 1)
  on conflict (pid) do update set duels = s.duels + 1, wins = s.wins + 1, streak = s.streak + 1, top = greatest(s.top, s.streak + 1);
  insert into public.asyk_stats as s (pid, duels) values (l, 1) on conflict (pid) do update set duels = s.duels + 1, streak = 0;
$$;
create function public.asyk_day(p text, d date, pts int) returns void language sql set search_path = '' as $$
  insert into public.asyk_stats as s (pid, days, last_day, day_top) values (p, 1, d, pts)
  on conflict (pid) do update set days = s.days + case when s.last_day is null or d > s.last_day then 1 else 0 end, last_day = greatest(s.last_day, d), day_top = greatest(s.day_top, pts);
$$;
-- one letter a minute and six a day to an address, ten an hour from one network, 400 a day in all (Gmail stops at 500)
create function public.asyk_mail_slot(m text, i text) returns text language plpgsql set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(730131);
  delete from public.asyk_mails where at < now() - interval '1 day'; delete from public.asyk_codes where until < now() - interval '1 day';
  if exists (select 1 from public.asyk_mails where mail = m and at > now() - interval '55 seconds') then return 'soon'; end if;
  if (select count(*) from public.asyk_mails where mail = m) >= 6 or (select count(*) from public.asyk_mails where ip = i and at > now() - interval '1 hour') >= 10 or (select count(*) from public.asyk_mails) >= 400 then return 'many'; end if;
  insert into public.asyk_mails (mail, ip) values (m, i); return 'ok';
end $$;
create function public.asyk_code_try(r text) returns table (mail text, hash text) language sql set search_path = '' as $$
  update public.asyk_codes c set tries = c.tries + 1 where c.raw = r and c.tries < 5 and c.until > now() returning c.mail, c.hash;
$$;
-- binds the phone to the cabinet of this address (made on the first visit) and moves the phone's records there
create function public.asyk_link(r text, m text, fresh text, lim int) returns table (who text, old boolean) language plpgsql set search_path = '' as $$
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
  delete from public.asyk_runs q where q.pid = r; delete from public.asyk_stats q where q.pid = r; delete from public.asyk_players p where p.pid = r;
  return query select acc, had;
end $$;
create function public.asyk_wipe(p text) returns void language sql set search_path = '' as $$
  delete from public.asyk_codes c using public.asyk_accounts a where a.pid = p and c.mail = a.mail;
  delete from public.asyk_accounts where pid = p; delete from public.asyk_stats where pid = p; delete from public.asyk_runs where pid = p; delete from public.asyk_players where pid = p;
$$;
revoke execute on function public.asyk_duel(text, text), public.asyk_day(text, date, int), public.asyk_mail_slot(text, text), public.asyk_code_try(text), public.asyk_link(text, text, text, int), public.asyk_wipe(text) from public, anon, authenticated;
grant execute on function public.asyk_duel(text, text), public.asyk_day(text, date, int), public.asyk_mail_slot(text, text), public.asyk_code_try(text), public.asyk_link(text, text, text, int), public.asyk_wipe(text) to service_role;
