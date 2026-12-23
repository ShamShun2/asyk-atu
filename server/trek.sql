-- «Бесконечный поход»: one row a player, the run that is going on and the best one so far. The fields grow from seed (see trek() in src/engine.js):
-- k fields played, n of them passed, life lives left. The server repeats every throw before it moves the run on, so a record can't be made up.
create table public.asyk_trek (pid text primary key, seed bigint not null, k int not null default 0, n int not null default 0, life int not null default 3, pts int not null default 0,
  runs int not null default 1, best int not null default 0, best_pts int not null default 0, updated_at timestamptz not null default now());
alter table public.asyk_trek enable row level security;
revoke all on public.asyk_trek from anon, authenticated;

create function public.asyk_trek_new(p text, s bigint) returns setof public.asyk_trek language sql set search_path = '' as $$
  insert into public.asyk_trek as t (pid, seed) values (p, s) on conflict (pid) do update set seed = s, k = 0, n = 0, life = 3, pts = 0, runs = t.runs + 1, updated_at = now() returning t.*;
$$;
-- k0: how far the run was when the fields were counted. Two answers at the same time: only one gets in
create function public.asyk_trek_on(p text, s bigint, k0 int, k1 int, n1 int, l1 int, p1 int) returns setof public.asyk_trek language sql set search_path = '' as $$
  update public.asyk_trek t set k = k1, n = n1, life = l1, pts = p1, updated_at = now(),
    best_pts = case when n1 > t.best then p1 when n1 = t.best then greatest(t.best_pts, p1) else t.best_pts end, best = greatest(t.best, n1)
  where t.pid = p and t.seed = s and t.k = k0 returning t.*;
$$;
revoke execute on function public.asyk_trek_new(text, bigint), public.asyk_trek_on(text, bigint, int, int, int, int, int) from public, anon, authenticated;
grant execute on function public.asyk_trek_new(text, bigint), public.asyk_trek_on(text, bigint, int, int, int, int, int) to service_role;

-- the cabinet: the better record stays, and the phone's run goes on if the cabinet has none going
create function public.asyk_trek_join() returns trigger language plpgsql set search_path = '' as $$
begin
  insert into public.asyk_trek as z select new.pid, q.seed, q.k, q.n, q.life, q.pts, q.runs, q.best, q.best_pts, q.updated_at from public.asyk_trek q where q.pid = new.raw
    on conflict (pid) do update set runs = z.runs + excluded.runs, best = greatest(z.best, excluded.best),
      best_pts = case when excluded.best > z.best then excluded.best_pts when excluded.best = z.best then greatest(z.best_pts, excluded.best_pts) else z.best_pts end,
      seed = case when z.life > 0 then z.seed else excluded.seed end, k = case when z.life > 0 then z.k else excluded.k end, n = case when z.life > 0 then z.n else excluded.n end, life = case when z.life > 0 then z.life else excluded.life end, pts = case when z.life > 0 then z.pts else excluded.pts end;
  delete from public.asyk_trek q where q.pid = new.raw; return null;
end $$;
create trigger asyk_trek_join after insert or update on public.asyk_devices for each row when (new.raw <> new.pid) execute function public.asyk_trek_join();
create function public.asyk_trek_drop() returns trigger language plpgsql set search_path = '' as $$ begin delete from public.asyk_trek t where t.pid = old.pid; return null; end $$;
create trigger asyk_trek_drop after delete on public.asyk_accounts for each row execute function public.asyk_trek_drop();
revoke execute on function public.asyk_trek_join(), public.asyk_trek_drop() from public, anon, authenticated;
