-- Dykkerduell 2.0: tre runder med hvert sitt spørsmål (ids[1..3]), 15 sekunder per tur, poengene følger med alle rundene.
-- Rettferdig rundeslutt: går den som startet runden tom for tid, får motstanderen én siste tur. Går den andre tom, er runden over.
-- Runde 1: tilfeldig start. Runde 2: den andre starter. Runde 3: tilfeldig. 3 sekunders lesetid før første tur i hver runde.
-- Kan kjøres flere ganger. Kjøres etter schema.sql og dypdykk.sql.
alter table rooms add column if not exists rnd int not null default 1;
alter table rooms add column if not exists starter int not null default 0;
alter table rooms add column if not exists s1 int not null default 0;
alter table rooms add column if not exists last_turn boolean not null default false;
alter table rooms add column if not exists next_at timestamptz;
alter table rooms drop constraint if exists rooms_phase_check;
alter table rooms add constraint rooms_phase_check check (phase in ('lobby', 'q', 'reveal', 'end', 'pause'));

-- Runden er over: pause før neste runde, eller slutt. loser er null ved uavgjort.
create or replace function duel_endround(p_code text) returns void language plpgsql security definer set search_path = public as $$
declare r rooms;
begin
  select * into r from rooms where code = p_code;
  if r.rnd < 3 then update rooms set phase = 'pause', next_at = now() + interval '6 seconds' where code = p_code;
  else update rooms set phase = 'end', next_at = null,
    loser = case when r.scores[1] > r.scores[2] then 1 when r.scores[2] > r.scores[1] then 0 else null end where code = p_code;
  end if;
end $$;

drop function if exists duel_start(text);
create or replace function duel_start(p_code text, p_ids text[] default null) returns void language plpgsql security definer set search_path = public as $$
declare r rooms; s int := case when random() < .5 then 0 else 1 end;
begin
  select * into r from rooms where code = p_code for update;
  if r.code is null or r.mode <> 'duell' then raise exception 'Fant ikke duellen'; end if;
  if not exists (select 1 from room_players where code = p_code and user_id = auth.uid()) then raise exception 'Du er ikke med i duellen'; end if;
  if (select count(*) from room_players where code = p_code) < 2 then raise exception 'Venter på dykker 2'; end if;
  if r.phase not in ('lobby', 'end') then return; end if;   -- allerede i gang (dobbeltklikk eller begge trykket)
  if p_ids is not null and (array_length(p_ids, 1) <> 3 or exists (select 1 from unnest(p_ids) x where char_length(x) > 40)) then raise exception 'Ugyldige spørsmål'; end if;
  if coalesce(array_length(coalesce(p_ids, r.ids), 1), 0) <> 3 then raise exception 'Duellen trenger tre spørsmål'; end if;
  update rooms set ids = coalesce(p_ids, ids), phase = 'q', rnd = 1, s1 = s, starter = s, turn = s, last_turn = false, q_secs = 15,
    turn_start = now() + interval '3 seconds', next_at = null, used = '[]', scores = '{0,0}', loser = null
  where code = p_code;
end $$;

drop function if exists duel_answer(text, text, text, text, int);
create or replace function duel_answer(p_code text, p_qid text, p_name text, p_tier text, p_pts int) returns text
language plpgsql security definer set search_path = public as $$
declare r rooms; s int;
begin
  select * into r from rooms where code = p_code for update;
  select seat into s from room_players where code = p_code and user_id = auth.uid();
  if r.code is null or r.phase <> 'q' then return 'over'; end if;
  if s is distinct from r.turn then return 'ikke din tur'; end if;
  if now() < r.turn_start then return 'ikke startet'; end if;
  if now() > r.turn_start + interval '15.5 seconds' then return 'tiden er ute'; end if;
  if r.used @> jsonb_build_array(jsonb_build_object('q', p_qid, 'r', r.rnd)) then return 'brukt'; end if;
  if p_pts not in (50, 150, 300, 500) then return 'ugyldig'; end if;
  r.scores[s + 1] := r.scores[s + 1] + p_pts;
  update rooms set used = used || jsonb_build_array(jsonb_build_object('seat', s, 'q', left(p_qid, 80), 'name', left(p_name, 120), 'tier', left(p_tier, 12), 'pts', p_pts, 'r', r.rnd)),
    scores = r.scores, turn = 1 - s, turn_start = now() where code = p_code;
  if r.last_turn then perform duel_endround(p_code); end if;
  return 'ok';
end $$;

-- Hvem som helst i duellen kan melde at fristen er passert; serveren avgjør. Starter også neste runde når pausen er over.
drop function if exists duel_timeout(text);
create or replace function duel_timeout(p_code text) returns void language plpgsql security definer set search_path = public as $$
declare r rooms; nr int; st int;
begin
  select * into r from rooms where code = p_code and mode = 'duell' for update;
  if r.code is null then return; end if;
  if r.phase = 'q' and now() > r.turn_start + interval '15.5 seconds' then
    if r.turn = r.starter and not r.last_turn then
      update rooms set turn = 1 - r.turn, last_turn = true, turn_start = now() where code = p_code;
    else perform duel_endround(p_code); end if;
  elsif r.phase = 'pause' and now() > r.next_at then
    nr := r.rnd + 1; st := case when nr = 2 then 1 - r.s1 when random() < .5 then 0 else 1 end;
    update rooms set rnd = nr, starter = st, turn = st, last_turn = false, phase = 'q', turn_start = now() + interval '3 seconds', next_at = null where code = p_code;
  end if;
end $$;

revoke execute on function duel_endround(text) from public, anon, authenticated;
revoke execute on function duel_start(text, text[]), duel_answer(text, text, text, text, int), duel_timeout(text) from public, anon;
grant execute on function duel_start(text, text[]), duel_answer(text, text, text, text, int), duel_timeout(text) to authenticated;
