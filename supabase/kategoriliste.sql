-- Dypdykk: topplister per kategori og nivå, for dagen og uka. Kan kjøres flere ganger.
-- Øvingsdykk kan spilles flere ganger; listen viser hver spillers beste dykk i perioden.
create table if not exists cat_results (
  id bigserial primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  cat text not null check (char_length(cat) <= 20),
  lvl int not null check (lvl between 0 and 3),
  day date not null,
  pts int not null check (pts between 0 and 2500 and pts % 50 = 0),
  created_at timestamptz not null default now()
);
create index if not exists cat_results_idx on cat_results (cat, lvl, day);
alter table cat_results enable row level security;
drop policy if exists "egne kategoriresultater" on cat_results;
create policy "egne kategoriresultater" on cat_results for select using (user_id = auth.uid());

create or replace function submit_cat(p_cat text, p_lvl int, p_day date, p_pts int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  if p_day not between current_date - 1 and current_date + 1 then raise exception 'Feil dato'; end if;
  -- Høyst 60 dykk per kategori og dag per spiller
  if (select count(*) from cat_results where user_id = auth.uid() and cat = p_cat and day = p_day) >= 60 then return; end if;
  insert into cat_results(cat, lvl, day, pts) values (p_cat, p_lvl, p_day, p_pts);
end $$;

-- Beste dykk per spiller fra p_from til og med p_to. Kontoer med offentlig profil; nøyaktig 2 500 kvalifiserer aldri.
create or replace function cat_board(p_cat text, p_lvl int, p_from date, p_to date)
returns table(rank bigint, name text, pts int, me boolean, suit text, n int)
language sql stable security definer set search_path = public as $$
  with best as (
    select r.user_id, max(r.pts) as pts, min(r.created_at) filter (where true) as t
    from cat_results r where r.cat = p_cat and r.lvl = p_lvl and r.day between p_from and p_to and r.pts < 2500
    group by r.user_id)
  select rank() over (order by b.pts desc), p.name, b.pts, b.user_id = auth.uid(), coalesce(p.progress->>'coat', 'gul'),
    (count(*) over ())::int
  from best b join profiles p on p.id = b.user_id join auth.users u on u.id = b.user_id
  where p.public and not coalesce(u.is_anonymous, false)
  order by b.pts desc, b.t limit 100 $$;

revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
grant execute on function day_board(date), day_count(date), server_now(), cat_board(text, int, date, date) to anon;
