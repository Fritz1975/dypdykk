-- Utdatert for guest_name: numrene er nå fortløpende, se gjestenummer.sql. Ikke kjør guest_name herfra på nytt.
-- Dypdykk: alle som har spilt kommer på topplistene, også gjester uten konto.
-- Gjester (anonym innlogging) har ingen profil og vises som «Gjest #1234». Kontoer som har skjult profilen, vises fortsatt ikke.
create or replace function guest_name(u uuid) returns text language sql immutable as $$
  select 'Gjest #' || (1000 + abs(hashtext(u::text)) % 9000)::text $$;

create or replace function day_board(p_day date) returns table(rank bigint, name text, pts int, me boolean, suit text)
language sql stable security definer set search_path = public as $$
  select rank() over (order by r.pts desc), case when coalesce(u.is_anonymous, false) then guest_name(r.user_id) else p.name end,
    r.pts, r.user_id = auth.uid(), coalesce(p.progress->>'coat', 'gul')
  from results r join auth.users u on u.id = r.user_id left join profiles p on p.id = r.user_id
  where r.day = p_day and r.pts < 2500 and (coalesce(u.is_anonymous, false) or coalesce(p.public, false))
  order by r.pts desc, r.created_at limit 100 $$;

create or replace function cat_board(p_cat text, p_lvl int, p_from date, p_to date)
returns table(rank bigint, name text, pts int, me boolean, suit text, n int)
language sql stable security definer set search_path = public as $$
  with best as (
    select r.user_id, max(r.pts) as pts, min(r.created_at) as t
    from cat_results r where r.cat = p_cat and r.lvl = p_lvl and r.day between p_from and p_to and r.pts < 2500
    group by r.user_id)
  select rank() over (order by b.pts desc), case when coalesce(u.is_anonymous, false) then guest_name(b.user_id) else p.name end,
    b.pts, b.user_id = auth.uid(), coalesce(p.progress->>'coat', 'gul'), (count(*) over ())::int
  from best b join auth.users u on u.id = b.user_id left join profiles p on p.id = b.user_id
  where coalesce(u.is_anonymous, false) or coalesce(p.public, false)
  order by b.pts desc, b.t limit 100 $$;

grant execute on function day_board(date), cat_board(text, int, date, date) to anon, authenticated;
