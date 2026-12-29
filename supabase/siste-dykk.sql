-- Adminpanelet: når det siste dagsdykket og det siste kategoridykket ble fullført. Bare tidspunkt og kategori, ikke hvem.
-- Eierens egne testspill (dyp.internal_plays) telles ikke, som i day_count. category_id er 0 for dagsdykk, ellers id-en i cat_results.
create or replace function dyp.last_dives() returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  if public.is_admin() is not true then raise exception 'Ingen tilgang' using errcode = '42501'; end if;
  return json_build_object(
    'dag', (select max(r.created_at) from dyp.results r
      where not exists (select from dyp.internal_plays i where i.uid = r.user_id and i.played = r.day and i.category_id = 0)),
    'kat', (select json_build_object('t', c.created_at, 'cat', c.cat) from dyp.cat_results c
      where not exists (select from dyp.internal_plays i where i.uid = c.user_id and i.category_id = c.id)
      order by c.created_at desc limit 1));
end $$;
revoke execute on function dyp.last_dives() from public, anon, authenticated;
grant execute on function dyp.last_dives() to authenticated;
notify pgrst, 'reload schema';
