-- Dypdykk: tillegg til schema.sql. Kan kjøres flere ganger.
alter table room_players add column if not exists suit text not null default 'gul';

-- Romkoder er seks sifre, lette å lese opp i et klasserom
create or replace function new_digits(n int default 6) returns text language sql volatile as $$
  select string_agg(floor(random() * 10)::int::text, '') from generate_series(1, n) $$;

drop function if exists create_room(text, text[], text, text);
create or replace function create_room(p_mode text, p_ids text[], p_label text, p_name text, p_secs int default 30, p_suit text default 'gul') returns text
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  if p_mode = 'lag' and p_secs not between 10 and 120 then raise exception 'Ugyldig tid'; end if;
  loop c := new_digits(6); exit when not exists (select 1 from rooms where code = c); end loop;
  insert into rooms(code, mode, host, ids, label, q_secs) values (c, p_mode, auth.uid(), p_ids, left(coalesce(p_label, ''), 80), case when p_mode = 'duell' then 10 else p_secs end);
  -- Verten i Gruppedykk svarer ikke; i duellen er verten dykker 1
  if p_mode = 'duell' then insert into room_players(code, user_id, name, seat, suit) values (c, auth.uid(), left(trim(p_name), 24), 0, left(coalesce(p_suit, 'gul'), 12)); end if;
  return c;
end $$;

drop function if exists join_room(text, text);
create or replace function join_room(p_code text, p_name text, p_suit text default 'gul') returns text language plpgsql security definer set search_path = public as $$
declare r rooms; n int;
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  select * into r from rooms where code = upper(trim(p_code));
  if r.code is null then raise exception 'Fant ikke rommet'; end if;
  if exists (select 1 from room_players where code = r.code and user_id = auth.uid()) then return r.mode; end if;
  if r.host = auth.uid() and r.mode = 'lag' then raise exception 'Verten deltar ikke'; end if;
  select count(*) into n from room_players where code = r.code;
  if r.mode = 'duell' and n >= 2 then raise exception 'Duellen er full'; end if;
  if r.mode = 'lag' and r.phase = 'end' then raise exception 'Gruppedykket er ferdig'; end if;
  insert into room_players(code, user_id, name, seat, suit) values (r.code, auth.uid(), left(trim(p_name), 24), n, left(coalesce(p_suit, 'gul'), 12));
  return r.mode;
end $$;

-- Toppliste og gruppetavle viser dykkerens drakt (fra fremgangen på kontoen)
drop function if exists day_board(date);
create or replace function day_board(p_day date) returns table(rank bigint, name text, pts int, me boolean, suit text)
language sql stable security definer set search_path = public as $$
  select rank() over (order by r.pts desc), p.name, r.pts, r.user_id = auth.uid(), coalesce(p.progress->>'coat', 'gul')
  from results r join profiles p on p.id = r.user_id join auth.users u on u.id = r.user_id
  where r.day = p_day and r.pts < 2500 and p.public and not coalesce(u.is_anonymous, false)
  order by r.pts desc, r.created_at limit 100 $$;
drop function if exists group_board(text, date);
create or replace function group_board(p_code text, p_day date) returns table(name text, pts int, me boolean, suit text)
language sql stable security definer set search_path = public as $$
  select p.name, r.pts, m.user_id = auth.uid(), coalesce(p.progress->>'coat', 'gul')
  from groups g join group_members m on m.group_id = g.id join profiles p on p.id = m.user_id
  left join results r on r.user_id = m.user_id and r.day = p_day
  where g.code = upper(p_code) and exists (select 1 from group_members me where me.group_id = g.id and me.user_id = auth.uid())
  order by r.pts desc nulls last, p.name $$;

-- En gjest som oppretter konto samme dag, telles ikke to ganger i dagens antall
create or replace function drop_guest_day(p_day date) returns void language sql security definer set search_path = public as $$
  delete from results r using auth.users u where r.user_id = auth.uid() and u.id = r.user_id and u.is_anonymous and r.day = p_day $$;

revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
grant execute on function day_board(date), day_count(date), server_now() to anon;
