-- Gjester nummereres fortløpende: Gjest #1, #2, #3 … i den rekkefølgen de fullførte sitt første dykk. Nummeret er fast.
-- Bygger på dyp.guest_numbers og utløserne number_on_play, som alt finnes i databasen. Kan kjøres flere ganger. Ingen resultater endres.
begin;
lock table dyp.guest_numbers in exclusive mode;
-- De gamle, tilfeldige numrene tas vare på
create table if not exists dyp.guest_numbers_gammel as select user_id, num from dyp.guest_numbers;
alter table dyp.guest_numbers_gammel enable row level security;
revoke all on dyp.guest_numbers_gammel from public, anon, authenticated;

alter table dyp.guest_numbers drop constraint if exists guest_numbers_num_check;   -- krevde minst 1000
alter table dyp.guest_numbers add constraint guest_numbers_num_check check (num > 0);
update dyp.guest_numbers n set num = o.nr
from (select g.user_id, row_number() over (order by min(t.created_at), g.user_id) nr
      from dyp.guest_numbers g left join (select user_id, created_at from dyp.results union all select user_id, created_at from dyp.cat_results) t using (user_id)
      group by g.user_id) o
where o.user_id = n.user_id and not exists (select 1 from dyp.guest_numbers x where x.num = 1);

create or replace function dyp.assign_guest_number(id_arg uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from dyp.guest_numbers where user_id = id_arg)
     or not exists (select 1 from auth.users where id = id_arg and is_anonymous) then return; end if;
  perform pg_advisory_xact_lock(hashtext('dyp.guest_numbers'));   -- én om gangen, så ingen numre deles eller hoppes over
  insert into dyp.guest_numbers(user_id, num) select id_arg, coalesce(max(num), 0) + 1 from dyp.guest_numbers on conflict (user_id) do nothing;
end $$;
commit;
