-- Felles konto: Dypdykk flyttes inn i Tidsdykk-prosjektet (kmenfavmejuyeconfhmm) i et eget skjema «dyp».
-- Innloggingen (auth.users) og visningsnavnet (public.profiles.name / hidden) deles med Tidsdykk.
-- Alt spillspesifikt for Dypdykk (resultater, journal, grupper, rom, duell) ligger i dyp og blandes aldri med Tidsdykk.
-- Laget av filene schema.sql, dypdykk.sql, kategoriliste.sql, gjester.sql og duell3.sql, med search_path dyp.
create schema if not exists dyp;
grant usage on schema dyp to anon, authenticated, service_role;
-- Samme standardrettigheter som public-skjemaet i Supabase; alle tabellene har RLS
alter default privileges in schema dyp grant all on tables to anon, authenticated, service_role;
alter default privileges in schema dyp grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema dyp grant execute on functions to anon, authenticated, service_role;
set search_path = dyp, public;

-- ===== schema.sql =====
-- Tankespor: database for kontoer, toppliste, grupper, Lagspill og Tankeduellen (Supabase-prosjekt chbfoaagrysvxvtggzjg)
-- All skriving skjer gjennom funksjonene nederst, som sjekker reglene på serveren. Tabellene har RLS.

create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default 'Spiller' check (char_length(name) between 1 and 24),
  public boolean not null default true,
  progress jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
-- Første fullførte dagsrunde per spiller og dag. Primærnøkkelen hindrer doble resultater ved oppdatering av siden.
create table if not exists results (
  user_id uuid not null references auth.users on delete cascade,
  day date not null,
  pts int not null check (pts between 0 and 2500 and pts % 50 = 0),
  answers jsonb not null default '[]',
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);
create table if not exists groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  code text not null unique,
  owner uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists group_members (
  group_id uuid not null references groups on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create table if not exists reports (
  id bigserial primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  bank text not null, question text not null, answer text not null check (char_length(answer) <= 80),
  created_at timestamptz not null default now()
);
-- Rom for Lagspill (mode 'lag') og Tankeduellen over nett (mode 'duell')
create table if not exists rooms (
  code text primary key,
  mode text not null check (mode in ('lag', 'duell')),
  host uuid not null references auth.users on delete cascade,
  ids text[] not null,              -- svarbanker (ett per spørsmål; duell bruker ids[1])
  label text not null default '',
  phase text not null default 'lobby' check (phase in ('lobby', 'q', 'reveal', 'end')),
  i int not null default -1,        -- gjeldende spørsmål i Lagspill
  q_start timestamptz,
  q_secs int not null default 30,
  turn int not null default 0,      -- duell: setet som skal svare
  turn_start timestamptz,
  used jsonb not null default '[]', -- duell: brukte svar [{seat, q, name, tier, pts}]
  scores int[] not null default '{0,0}',
  loser int,
  created_at timestamptz not null default now()
);
create table if not exists room_players (
  code text not null references rooms on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 24),
  seat int not null,
  joined_at timestamptz not null default now(),
  primary key (code, user_id)
);
create table if not exists room_answers (
  code text not null references rooms on delete cascade,
  i int not null,
  user_id uuid not null references auth.users on delete cascade,
  qid text, name text, tier text, pts int not null default 0 check (pts in (0, 50, 150, 300, 500)),
  at timestamptz not null default now(),
  primary key (code, i, user_id)
);

alter table profiles enable row level security;
alter table results enable row level security;
alter table groups enable row level security;
alter table group_members enable row level security;
alter table reports enable row level security;
alter table rooms enable row level security;
alter table room_players enable row level security;
alter table room_answers enable row level security;

create policy "egen profil les" on profiles for select using (id = auth.uid());
create policy "egen profil ny" on profiles for insert with check (id = auth.uid());
create policy "egen profil endre" on profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "egne resultater" on results for select using (user_id = auth.uid());
create policy "egne grupper" on groups for select using (exists (select 1 from group_members m where m.group_id = id and m.user_id = auth.uid()));
create policy "egne medlemskap" on group_members for select using (user_id = auth.uid());
create policy "rapport ny" on reports for insert with check (user_id = auth.uid());
-- Rom kan leses av alle med koden; svar på et åpent spørsmål er skjult for andre til tiden er ute
create policy "rom les" on rooms for select using (true);
create policy "romspillere les" on room_players for select using (true);
create policy "romsvar les" on room_answers for select using (
  user_id = auth.uid() or exists (select 1 from rooms r where r.code = room_answers.code and (r.i > room_answers.i or r.phase in ('reveal', 'end'))));

grant select, insert, update on profiles to authenticated;
grant select on results, groups, group_members, rooms, room_players, room_answers to authenticated, anon;
grant insert on reports to authenticated;
grant usage on sequence reports_id_seq to authenticated;

create or replace function server_now() returns timestamptz language sql stable as $$ select now() $$;

-- Ukjente koder: 5 tegn uten lett forvekslede bokstaver
create or replace function new_code(n int default 5) returns text language sql volatile as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '') from generate_series(1, n) $$;

-- Dagsrunde: bare første forsøk lagres, og bare for gårsdagens, dagens eller morgendagens dato (tidssoner)
create or replace function submit_daily(p_day date, p_pts int, p_answers jsonb) returns boolean
language plpgsql security definer set search_path = dyp, public as $$
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  if p_day not between current_date - 1 and current_date + 1 then raise exception 'Feil dato'; end if;
  insert into results(user_id, day, pts, answers) values (auth.uid(), p_day, p_pts, coalesce(p_answers, '[]')) on conflict do nothing;
  return found;
end $$;

-- Dagens toppliste: registrerte kontoer med offentlig profil. Nøyaktig 2 500 poeng kvalifiserer aldri.
-- Lik poengsum gir lik plassering (1, 2, 2, 4), og tidligst innsendt vises først innenfor samme plass.
create or replace function day_board(p_day date) returns table(rank bigint, name text, pts int, me boolean)
language sql stable security definer set search_path = dyp, public as $$
  select rank() over (order by r.pts desc), p.name, r.pts, r.user_id = auth.uid()
  from results r join profiles p on p.id = r.user_id join auth.users u on u.id = r.user_id
  where r.day = p_day and r.pts < 2500 and p.public and not coalesce(u.is_anonymous, false)
  order by r.pts desc, r.created_at limit 100 $$;
-- Antall som har fullført dagsrunden (kontoer og gjester med anonym innlogging, hver én gang)
create or replace function day_count(p_day date) returns int language sql stable security definer set search_path = dyp, public as $$
  select count(*)::int from results where day = p_day $$;

create or replace function create_group(p_name text) returns text language plpgsql security definer set search_path = dyp, public as $$
declare g uuid; c text;
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  loop c := new_code(6); exit when not exists (select 1 from groups where code = c); end loop;
  insert into groups(name, code, owner) values (left(trim(p_name), 40), c, auth.uid()) returning id into g;
  insert into group_members values (g, auth.uid());
  return c;
end $$;
create or replace function join_group(p_code text) returns text language plpgsql security definer set search_path = dyp, public as $$
declare g groups;
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  select * into g from groups where code = upper(trim(p_code));
  if g.id is null then raise exception 'Fant ingen gruppe med den koden'; end if;
  insert into group_members values (g.id, auth.uid()) on conflict do nothing;
  return g.name;
end $$;
create or replace function leave_group(p_code text) returns void language sql security definer set search_path = dyp, public as $$
  delete from group_members where user_id = auth.uid() and group_id = (select id from groups where code = upper(p_code)) $$;
create or replace function my_groups() returns table(code text, name text, members int) language sql stable security definer set search_path = dyp, public as $$
  select g.code, g.name, (select count(*)::int from group_members x where x.group_id = g.id)
  from groups g join group_members m on m.group_id = g.id where m.user_id = auth.uid() order by g.created_at $$;
-- Gruppens dagsresultater: bare poeng, ikke svar, og bare for medlemmer
create or replace function group_board(p_code text, p_day date) returns table(name text, pts int, me boolean)
language sql stable security definer set search_path = dyp, public as $$
  select p.name, r.pts, m.user_id = auth.uid()
  from groups g join group_members m on m.group_id = g.id join profiles p on p.id = m.user_id
  left join results r on r.user_id = m.user_id and r.day = p_day
  where g.code = upper(p_code) and exists (select 1 from group_members me where me.group_id = g.id and me.user_id = auth.uid())
  order by r.pts desc nulls last, p.name $$;

-- ---------- Rom ----------
create or replace function create_room(p_mode text, p_ids text[], p_label text, p_name text) returns text
language plpgsql security definer set search_path = dyp, public as $$
declare c text;
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  loop c := new_code(5); exit when not exists (select 1 from rooms where code = c); end loop;
  insert into rooms(code, mode, host, ids, label) values (c, p_mode, auth.uid(), p_ids, left(coalesce(p_label, ''), 80));
  -- Verten i Lagspill svarer ikke; i duellen er verten spiller 1
  if p_mode = 'duell' then insert into room_players values (c, auth.uid(), left(trim(p_name), 24), 0); end if;
  return c;
end $$;
create or replace function join_room(p_code text, p_name text) returns text language plpgsql security definer set search_path = dyp, public as $$
declare r rooms; n int;
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  select * into r from rooms where code = upper(trim(p_code));
  if r.code is null then raise exception 'Fant ikke rommet'; end if;
  if exists (select 1 from room_players where code = r.code and user_id = auth.uid()) then return r.mode; end if;
  if r.host = auth.uid() and r.mode = 'lag' then raise exception 'Verten deltar ikke'; end if;
  select count(*) into n from room_players where code = r.code;
  if r.mode = 'duell' and n >= 2 then raise exception 'Duellen er full'; end if;
  if r.mode = 'lag' and r.phase = 'end' then raise exception 'Runden er ferdig'; end if;
  insert into room_players values (r.code, auth.uid(), left(trim(p_name), 24), n);
  return r.mode;
end $$;
-- Lagspill: verten starter neste spørsmål. Klokka er serverens.
create or replace function room_next(p_code text) returns void language plpgsql security definer set search_path = dyp, public as $$
declare r rooms;
begin
  select * into r from rooms where code = p_code for update;
  if r.host is distinct from auth.uid() then raise exception 'Bare verten'; end if;
  if r.i + 1 >= array_length(r.ids, 1) then update rooms set phase = 'end' where code = p_code;
  else update rooms set i = r.i + 1, phase = 'q', q_start = now() where code = p_code; end if;
end $$;
-- Svarene avsløres når tiden er ute, eller når verten avslutter spørsmålet tidlig
create or replace function room_reveal(p_code text) returns void language plpgsql security definer set search_path = dyp, public as $$
declare r rooms;
begin
  select * into r from rooms where code = p_code for update;
  if r.phase <> 'q' then return; end if;
  if r.host <> auth.uid() and now() < r.q_start + make_interval(secs => r.q_secs) then raise exception 'Tiden er ikke ute'; end if;
  update rooms set phase = 'reveal' where code = p_code;
end $$;
create or replace function room_end(p_code text) returns void language sql security definer set search_path = dyp, public as $$
  update rooms set phase = 'end' where code = p_code and host = auth.uid() $$;
-- Ett svar per deltaker og spørsmål, bare mens klokka går (2 s slingringsmonn for nettet)
create or replace function room_answer(p_code text, p_qid text, p_name text, p_tier text, p_pts int) returns void
language plpgsql security definer set search_path = dyp, public as $$
declare r rooms;
begin
  select * into r from rooms where code = p_code;
  if r.phase <> 'q' or now() > r.q_start + make_interval(secs => r.q_secs + 2) then raise exception 'Tiden er ute'; end if;
  if not exists (select 1 from room_players where code = p_code and user_id = auth.uid()) then raise exception 'Ikke med i rommet'; end if;
  insert into room_answers(code, i, user_id, qid, name, tier, pts) values (p_code, r.i, auth.uid(), p_qid, left(p_name, 120), p_tier, p_pts)
  on conflict do nothing;
end $$;
-- Hvor mange som har svart (uten å vise hva)
create or replace function room_count(p_code text) returns int language sql stable security definer set search_path = dyp, public as $$
  select count(*)::int from room_answers a join rooms r on r.code = a.code and a.i = r.i where a.code = p_code $$;
create or replace function room_scores(p_code text) returns table(user_id uuid, name text, seat int, pts int)
language sql stable security definer set search_path = dyp, public as $$
  select p.user_id, p.name, p.seat, coalesce((select sum(a.pts)::int from room_answers a join rooms r on r.code = a.code
    where a.code = p.code and a.user_id = p.user_id and (a.i < r.i or r.phase in ('reveal', 'end'))), 0)
  from room_players p where p.code = p_code order by 4 desc, p.seat $$;

-- Duell: start når to spillere er med; hvert svar sjekkes mot tur, 10-sekunders frist og brukte svar
create or replace function duel_start(p_code text) returns void language plpgsql security definer set search_path = dyp, public as $$
begin
  if (select count(*) from room_players where code = p_code) < 2 then raise exception 'Venter på spiller 2'; end if;
  update rooms set phase = 'q', turn = 0, turn_start = now(), used = '[]', scores = '{0,0}', loser = null
  where code = p_code and mode = 'duell' and exists (select 1 from room_players where code = p_code and user_id = auth.uid());
end $$;
create or replace function duel_answer(p_code text, p_qid text, p_name text, p_tier text, p_pts int) returns text
language plpgsql security definer set search_path = dyp, public as $$
declare r rooms; s int;
begin
  select * into r from rooms where code = p_code for update;
  select seat into s from room_players where code = p_code and user_id = auth.uid();
  if r.phase <> 'q' then return 'over'; end if;
  if s is distinct from r.turn then return 'ikke din tur'; end if;
  if now() > r.turn_start + interval '10.5 seconds' then
    update rooms set phase = 'end', loser = r.turn where code = p_code; return 'tiden er ute'; end if;
  if r.used @> jsonb_build_array(jsonb_build_object('q', p_qid)) then return 'brukt'; end if;
  if p_pts not in (50, 150, 300, 500) then return 'ugyldig'; end if;
  r.scores[s + 1] := r.scores[s + 1] + p_pts;
  update rooms set used = used || jsonb_build_array(jsonb_build_object('seat', s, 'q', p_qid, 'name', left(p_name, 120), 'tier', p_tier, 'pts', p_pts)),
    scores = r.scores, turn = 1 - s, turn_start = now() where code = p_code;
  return 'ok';
end $$;
-- Hvem som helst i duellen kan melde at fristen er passert; serveren avgjør
create or replace function duel_timeout(p_code text) returns void language sql security definer set search_path = dyp, public as $$
  update rooms set phase = 'end', loser = turn where code = p_code and mode = 'duell' and phase = 'q' and now() > turn_start + interval '10.5 seconds' $$;

alter publication supabase_realtime add table rooms, room_players;

revoke execute on all functions in schema dyp from public, anon;
grant execute on all functions in schema dyp to authenticated;
grant execute on function day_board(date), day_count(date), server_now() to anon;

-- ===== dypdykk.sql =====
-- Dypdykk: tillegg til schema.sql. Kan kjøres flere ganger.
alter table room_players add column if not exists suit text not null default 'gul';

-- Romkoder er seks sifre, lette å lese opp i et klasserom
create or replace function new_digits(n int default 6) returns text language sql volatile as $$
  select string_agg(floor(random() * 10)::int::text, '') from generate_series(1, n) $$;

drop function if exists dyp.create_room(text, text[], text, text);
create or replace function create_room(p_mode text, p_ids text[], p_label text, p_name text, p_secs int default 30, p_suit text default 'gul') returns text
language plpgsql security definer set search_path = dyp, public as $$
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

drop function if exists dyp.join_room(text, text);
create or replace function join_room(p_code text, p_name text, p_suit text default 'gul') returns text language plpgsql security definer set search_path = dyp, public as $$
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
drop function if exists dyp.day_board(date);
create or replace function day_board(p_day date) returns table(rank bigint, name text, pts int, me boolean, suit text)
language sql stable security definer set search_path = dyp, public as $$
  select rank() over (order by r.pts desc), p.name, r.pts, r.user_id = auth.uid(), coalesce(p.progress->>'coat', 'gul')
  from results r join profiles p on p.id = r.user_id join auth.users u on u.id = r.user_id
  where r.day = p_day and r.pts < 2500 and p.public and not coalesce(u.is_anonymous, false)
  order by r.pts desc, r.created_at limit 100 $$;
drop function if exists dyp.group_board(text, date);
create or replace function group_board(p_code text, p_day date) returns table(name text, pts int, me boolean, suit text)
language sql stable security definer set search_path = dyp, public as $$
  select p.name, r.pts, m.user_id = auth.uid(), coalesce(p.progress->>'coat', 'gul')
  from groups g join group_members m on m.group_id = g.id join profiles p on p.id = m.user_id
  left join results r on r.user_id = m.user_id and r.day = p_day
  where g.code = upper(p_code) and exists (select 1 from group_members me where me.group_id = g.id and me.user_id = auth.uid())
  order by r.pts desc nulls last, p.name $$;

-- En gjest som oppretter konto samme dag, telles ikke to ganger i dagens antall
create or replace function drop_guest_day(p_day date) returns void language sql security definer set search_path = dyp, public as $$
  delete from results r using auth.users u where r.user_id = auth.uid() and u.id = r.user_id and u.is_anonymous and r.day = p_day $$;

revoke execute on all functions in schema dyp from public, anon;
grant execute on all functions in schema dyp to authenticated;
grant execute on function day_board(date), day_count(date), server_now() to anon;

-- ===== kategoriliste.sql =====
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
drop policy if exists "egne kategoriresultater" on dyp.cat_results;
create policy "egne kategoriresultater" on cat_results for select using (user_id = auth.uid());

create or replace function submit_cat(p_cat text, p_lvl int, p_day date, p_pts int) returns void
language plpgsql security definer set search_path = dyp, public as $$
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
language sql stable security definer set search_path = dyp, public as $$
  with best as (
    select r.user_id, max(r.pts) as pts, min(r.created_at) filter (where true) as t
    from cat_results r where r.cat = p_cat and r.lvl = p_lvl and r.day between p_from and p_to and r.pts < 2500
    group by r.user_id)
  select rank() over (order by b.pts desc), p.name, b.pts, b.user_id = auth.uid(), coalesce(p.progress->>'coat', 'gul'),
    (count(*) over ())::int
  from best b join profiles p on p.id = b.user_id join auth.users u on u.id = b.user_id
  where p.public and not coalesce(u.is_anonymous, false)
  order by b.pts desc, b.t limit 100 $$;

revoke execute on all functions in schema dyp from public, anon;
grant execute on all functions in schema dyp to authenticated;
grant execute on function day_board(date), day_count(date), server_now(), cat_board(text, int, date, date) to anon;

-- ===== gjester.sql =====
-- Dypdykk: alle som har spilt kommer på topplistene, også gjester uten konto.
-- Gjester (anonym innlogging) har ingen profil og vises som «Gjest #1234». Kontoer som har skjult profilen, vises fortsatt ikke.
create or replace function guest_name(u uuid) returns text language sql immutable as $$
  select 'Gjest #' || (1000 + abs(hashtext(u::text)) % 9000)::text $$;

create or replace function day_board(p_day date) returns table(rank bigint, name text, pts int, me boolean, suit text)
language sql stable security definer set search_path = dyp, public as $$
  select rank() over (order by r.pts desc), case when coalesce(u.is_anonymous, false) then guest_name(r.user_id) else p.name end,
    r.pts, r.user_id = auth.uid(), coalesce(p.progress->>'coat', 'gul')
  from results r join auth.users u on u.id = r.user_id left join profiles p on p.id = r.user_id
  where r.day = p_day and r.pts < 2500 and (coalesce(u.is_anonymous, false) or coalesce(p.public, false))
  order by r.pts desc, r.created_at limit 100 $$;

create or replace function cat_board(p_cat text, p_lvl int, p_from date, p_to date)
returns table(rank bigint, name text, pts int, me boolean, suit text, n int)
language sql stable security definer set search_path = dyp, public as $$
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

-- ===== duell3.sql =====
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
create or replace function duel_endround(p_code text) returns void language plpgsql security definer set search_path = dyp, public as $$
declare r rooms;
begin
  select * into r from rooms where code = p_code;
  if r.rnd < 3 then update rooms set phase = 'pause', next_at = now() + interval '6 seconds' where code = p_code;
  else update rooms set phase = 'end', next_at = null,
    loser = case when r.scores[1] > r.scores[2] then 1 when r.scores[2] > r.scores[1] then 0 else null end where code = p_code;
  end if;
end $$;

drop function if exists dyp.duel_start(text);
create or replace function duel_start(p_code text, p_ids text[] default null) returns void language plpgsql security definer set search_path = dyp, public as $$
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

drop function if exists dyp.duel_answer(text, text, text, text, int);
create or replace function duel_answer(p_code text, p_qid text, p_name text, p_tier text, p_pts int) returns text
language plpgsql security definer set search_path = dyp, public as $$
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
drop function if exists dyp.duel_timeout(text);
create or replace function duel_timeout(p_code text) returns void language plpgsql security definer set search_path = dyp, public as $$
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

-- ===== felles profil i topplistene =====
create or replace function day_board(p_day date) returns table(rank bigint, name text, pts int, me boolean, suit text)
language sql stable security definer set search_path = dyp, public as $$
select rank() over (order by r.pts desc), case when coalesce(u.is_anonymous, false) then guest_name(r.user_id) else coalesce(pp.name, p.name) end,
r.pts, r.user_id = auth.uid(), coalesce(p.progress->>'coat', 'gul')
from results r join auth.users u on u.id = r.user_id left join profiles p on p.id = r.user_id left join public.profiles pp on pp.id = r.user_id
where r.day = p_day and r.pts < 2500 and (coalesce(u.is_anonymous, false) or coalesce(not pp.hidden, p.public, false))
order by r.pts desc, r.created_at limit 100 $$;
create or replace function cat_board(p_cat text, p_lvl int, p_from date, p_to date)
returns table(rank bigint, name text, pts int, me boolean, suit text, n int)
language sql stable security definer set search_path = dyp, public as $$
  with best as (
    select r.user_id, max(r.pts) as pts, min(r.created_at) as t
    from cat_results r where r.cat = p_cat and r.lvl = p_lvl and r.day between p_from and p_to and r.pts < 2500
    group by r.user_id)
  select rank() over (order by b.pts desc), case when coalesce(u.is_anonymous, false) then guest_name(b.user_id) else coalesce(pp.name, p.name) end,
    b.pts, b.user_id = auth.uid(), coalesce(p.progress->>'coat', 'gul'), (count(*) over ())::int
  from best b join auth.users u on u.id = b.user_id left join profiles p on p.id = b.user_id left join public.profiles pp on pp.id = b.user_id
  where coalesce(u.is_anonymous, false) or coalesce(not pp.hidden, p.public, false)
  order by b.pts desc, b.t limit 100 $$;
create or replace function group_board(p_code text, p_day date) returns table(name text, pts int, me boolean, suit text)
language sql stable security definer set search_path = dyp, public as $$
  select coalesce(pp.name, p.name), r.pts, m.user_id = auth.uid(), coalesce(p.progress->>'coat', 'gul')
  from groups g join group_members m on m.group_id = g.id join profiles p on p.id = m.user_id left join public.profiles pp on pp.id = m.user_id
  left join results r on r.user_id = m.user_id and r.day = p_day
  where g.code = upper(p_code) and exists (select 1 from group_members me where me.group_id = g.id and me.user_id = auth.uid())
  order by r.pts desc nulls last, 1 $$;

-- ===== gamle Dypdykk-kontoer som venter på bekreftelse =====
-- En konto fra det gamle Dypdykk-prosjektet med samme e-post som en Tidsdykk-konto slås ikke sammen automatisk.
-- Historikken ligger her til eieren logger inn med bekreftet e-post og selv velger å samle den.
create table if not exists legacy (old_id uuid primary key, email text not null, profile jsonb, results jsonb not null default '[]', cat_results jsonb not null default '[]', created_at timestamptz not null default now());
alter table legacy enable row level security;
revoke all on legacy from anon, authenticated;
create or replace function legacy_check() returns int language sql stable security definer set search_path = dyp, public as $$
  select coalesce(sum(jsonb_array_length(l.results) + jsonb_array_length(l.cat_results)), 0)::int
  from legacy l join auth.users u on u.id = auth.uid() where l.email = lower(u.email) and u.email_confirmed_at is not null $$;
drop function if exists dyp.legacy_claim();
-- Gir tilbake antall flyttede resultater og den gamle fremgangen (journal, streak), som klienten fletter inn som ved vanlig innlogging
create or replace function legacy_claim() returns jsonb language plpgsql security definer set search_path = dyp, public as $$
declare u auth.users; l legacy; n int := 0; k int; prog jsonb := '{}';
begin
  select * into u from auth.users where id = auth.uid();
  if u.id is null or u.email is null or u.email_confirmed_at is null then raise exception 'Bekreft e-postadressen først'; end if;
  for l in select * from legacy where email = lower(u.email) loop
    insert into results(user_id, day, pts, answers, created_at)
      select u.id, (x->>'day')::date, (x->>'pts')::int, coalesce(x->'answers', '[]'), (x->>'created_at')::timestamptz from jsonb_array_elements(l.results) x
      on conflict (user_id, day) do nothing;
    get diagnostics k = row_count; n := n + k;
    insert into cat_results(user_id, cat, lvl, day, pts, created_at)
      select u.id, x->>'cat', (x->>'lvl')::int, (x->>'day')::date, (x->>'pts')::int, (x->>'created_at')::timestamptz from jsonb_array_elements(l.cat_results) x;
    get diagnostics k = row_count; n := n + k;
    insert into profiles(id, name, public, progress) values (u.id, coalesce(nullif(l.profile->>'name', ''), 'Dykker'), coalesce((l.profile->>'public')::boolean, true), coalesce(l.profile->'progress', '{}'))
      on conflict (id) do update set progress = case when profiles.progress = '{}'::jsonb then excluded.progress else profiles.progress end;
    prog := prog || coalesce(l.profile->'progress', '{}');
    delete from legacy where old_id = l.old_id;
  end loop;
  return jsonb_build_object('n', n, 'progress', prog);
end $$;
revoke execute on function legacy_check(), legacy_claim() from anon, public;
grant execute on function legacy_check(), legacy_claim() to authenticated;
