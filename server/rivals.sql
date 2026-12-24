-- the score of two players, whether they are friends in the list or not. a < b, so there is one row for two;
-- run: how many games in a row the last winner has taken, above zero for a, below zero for b. Reached only through the edge function
create table public.asyk_rivals (a text collate "C" not null, b text collate "C" not null, wa int not null default 0, wb int not null default 0, run int not null default 0, at timestamptz not null default now(), primary key (a, b), check (a < b));
create index asyk_rivals_b on public.asyk_rivals (b);
alter table public.asyk_rivals enable row level security;
revoke all on public.asyk_rivals from anon, authenticated;
-- what friends have already played
insert into public.asyk_rivals (a, b, wa, wb) select case when a collate "C" < b collate "C" then a else b end, case when a collate "C" < b collate "C" then b else a end, case when a collate "C" < b collate "C" then wa else wb end, case when a collate "C" < b collate "C" then wb else wa end from public.asyk_friends where state = 'yes' and wa + wb > 0;
create function public.asyk_rival_won(w text, l text) returns void language sql set search_path = '' as $$
  insert into public.asyk_rivals as p (a, b, wa, wb, run) select case when f then w else l end, case when f then l else w end, f::int, (not f)::int, case when f then 1 else -1 end from (select w collate "C" < l collate "C" as f) q where w <> l
  on conflict (a, b) do update set wa = p.wa + excluded.wa, wb = p.wb + excluded.wb, run = case when excluded.run > 0 then greatest(p.run, 0) + 1 else least(p.run, 0) - 1 end, at = now();
$$;
-- an e-mail was bound: what the phone r had goes over to the cabinet p
create function public.asyk_rival_link(r text, p text) returns void language plpgsql set search_path = '' as $$
declare q record; o text; f boolean;
begin
  if r = p then return; end if;
  for q in delete from public.asyk_rivals where r in (a, b) returning * loop
    o := case when q.a = r then q.b else q.a end; continue when o = p; f := p collate "C" < o collate "C";
    insert into public.asyk_rivals as z (a, b, wa, wb, run, at) values (case when f then p else o end, case when f then o else p end, case when f = (q.a = r) then q.wa else q.wb end, case when f = (q.a = r) then q.wb else q.wa end, case when f = (q.a = r) then q.run else -q.run end, q.at)
    on conflict (a, b) do update set wa = z.wa + excluded.wa, wb = z.wb + excluded.wb, run = case when z.at >= excluded.at then z.run else excluded.run end, at = greatest(z.at, excluded.at);
  end loop;
end $$;
create function public.asyk_rival_wipe(p text) returns void language sql set search_path = '' as $$ delete from public.asyk_rivals where p in (a, b); $$;
revoke execute on function public.asyk_rival_won(text, text), public.asyk_rival_link(text, text), public.asyk_rival_wipe(text) from public, anon, authenticated;
grant execute on function public.asyk_rival_won(text, text), public.asyk_rival_link(text, text), public.asyk_rival_wipe(text) to service_role;
