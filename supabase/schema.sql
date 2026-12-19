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
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  if p_day not between current_date - 1 and current_date + 1 then raise exception 'Feil dato'; end if;
  insert into results(user_id, day, pts, answers) values (auth.uid(), p_day, p_pts, coalesce(p_answers, '[]')) on conflict do nothing;
  return found;
end $$;

-- Dagens toppliste: registrerte kontoer med offentlig profil. Nøyaktig 2 500 poeng kvalifiserer aldri.
-- Lik poengsum gir lik plassering (1, 2, 2, 4), og tidligst innsendt vises først innenfor samme plass.
create or replace function day_board(p_day date) returns table(rank bigint, name text, pts int, me boolean)
language sql stable security definer set search_path = public as $$
  select rank() over (order by r.pts desc), p.name, r.pts, r.user_id = auth.uid()
  from results r join profiles p on p.id = r.user_id join auth.users u on u.id = r.user_id
  where r.day = p_day and r.pts < 2500 and p.public and not coalesce(u.is_anonymous, false)
  order by r.pts desc, r.created_at limit 100 $$;
-- Antall som har fullført dagsrunden (kontoer og gjester med anonym innlogging, hver én gang)
create or replace function day_count(p_day date) returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from results where day = p_day $$;

create or replace function create_group(p_name text) returns text language plpgsql security definer set search_path = public as $$
declare g uuid; c text;
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  loop c := new_code(6); exit when not exists (select 1 from groups where code = c); end loop;
  insert into groups(name, code, owner) values (left(trim(p_name), 40), c, auth.uid()) returning id into g;
  insert into group_members values (g, auth.uid());
  return c;
end $$;
create or replace function join_group(p_code text) returns text language plpgsql security definer set search_path = public as $$
declare g groups;
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  select * into g from groups where code = upper(trim(p_code));
  if g.id is null then raise exception 'Fant ingen gruppe med den koden'; end if;
  insert into group_members values (g.id, auth.uid()) on conflict do nothing;
  return g.name;
end $$;
create or replace function leave_group(p_code text) returns void language sql security definer set search_path = public as $$
  delete from group_members where user_id = auth.uid() and group_id = (select id from groups where code = upper(p_code)) $$;
create or replace function my_groups() returns table(code text, name text, members int) language sql stable security definer set search_path = public as $$
  select g.code, g.name, (select count(*)::int from group_members x where x.group_id = g.id)
  from groups g join group_members m on m.group_id = g.id where m.user_id = auth.uid() order by g.created_at $$;
-- Gruppens dagsresultater: bare poeng, ikke svar, og bare for medlemmer
create or replace function group_board(p_code text, p_day date) returns table(name text, pts int, me boolean)
language sql stable security definer set search_path = public as $$
  select p.name, r.pts, m.user_id = auth.uid()
  from groups g join group_members m on m.group_id = g.id join profiles p on p.id = m.user_id
  left join results r on r.user_id = m.user_id and r.day = p_day
  where g.code = upper(p_code) and exists (select 1 from group_members me where me.group_id = g.id and me.user_id = auth.uid())
  order by r.pts desc nulls last, p.name $$;

-- ---------- Rom ----------
create or replace function create_room(p_mode text, p_ids text[], p_label text, p_name text) returns text
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  loop c := new_code(5); exit when not exists (select 1 from rooms where code = c); end loop;
  insert into rooms(code, mode, host, ids, label) values (c, p_mode, auth.uid(), p_ids, left(coalesce(p_label, ''), 80));
  -- Verten i Lagspill svarer ikke; i duellen er verten spiller 1
  if p_mode = 'duell' then insert into room_players values (c, auth.uid(), left(trim(p_name), 24), 0); end if;
  return c;
end $$;
create or replace function join_room(p_code text, p_name text) returns text language plpgsql security definer set search_path = public as $$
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
create or replace function room_next(p_code text) returns void language plpgsql security definer set search_path = public as $$
declare r rooms;
begin
  select * into r from rooms where code = p_code for update;
  if r.host is distinct from auth.uid() then raise exception 'Bare verten'; end if;
  if r.i + 1 >= array_length(r.ids, 1) then update rooms set phase = 'end' where code = p_code;
  else update rooms set i = r.i + 1, phase = 'q', q_start = now() where code = p_code; end if;
end $$;
-- Svarene avsløres når tiden er ute, eller når verten avslutter spørsmålet tidlig
create or replace function room_reveal(p_code text) returns void language plpgsql security definer set search_path = public as $$
declare r rooms;
begin
  select * into r from rooms where code = p_code for update;
  if r.phase <> 'q' then return; end if;
  if r.host <> auth.uid() and now() < r.q_start + make_interval(secs => r.q_secs) then raise exception 'Tiden er ikke ute'; end if;
  update rooms set phase = 'reveal' where code = p_code;
end $$;
create or replace function room_end(p_code text) returns void language sql security definer set search_path = public as $$
  update rooms set phase = 'end' where code = p_code and host = auth.uid() $$;
-- Ett svar per deltaker og spørsmål, bare mens klokka går (2 s slingringsmonn for nettet)
create or replace function room_answer(p_code text, p_qid text, p_name text, p_tier text, p_pts int) returns void
language plpgsql security definer set search_path = public as $$
declare r rooms;
begin
  select * into r from rooms where code = p_code;
  if r.phase <> 'q' or now() > r.q_start + make_interval(secs => r.q_secs + 2) then raise exception 'Tiden er ute'; end if;
  if not exists (select 1 from room_players where code = p_code and user_id = auth.uid()) then raise exception 'Ikke med i rommet'; end if;
  insert into room_answers(code, i, user_id, qid, name, tier, pts) values (p_code, r.i, auth.uid(), p_qid, left(p_name, 120), p_tier, p_pts)
  on conflict do nothing;
end $$;
-- Hvor mange som har svart (uten å vise hva)
create or replace function room_count(p_code text) returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from room_answers a join rooms r on r.code = a.code and a.i = r.i where a.code = p_code $$;
create or replace function room_scores(p_code text) returns table(user_id uuid, name text, seat int, pts int)
language sql stable security definer set search_path = public as $$
  select p.user_id, p.name, p.seat, coalesce((select sum(a.pts)::int from room_answers a join rooms r on r.code = a.code
    where a.code = p.code and a.user_id = p.user_id and (a.i < r.i or r.phase in ('reveal', 'end'))), 0)
  from room_players p where p.code = p_code order by 4 desc, p.seat $$;

-- Duell: start når to spillere er med; hvert svar sjekkes mot tur, 10-sekunders frist og brukte svar
create or replace function duel_start(p_code text) returns void language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from room_players where code = p_code) < 2 then raise exception 'Venter på spiller 2'; end if;
  update rooms set phase = 'q', turn = 0, turn_start = now(), used = '[]', scores = '{0,0}', loser = null
  where code = p_code and mode = 'duell' and exists (select 1 from room_players where code = p_code and user_id = auth.uid());
end $$;
create or replace function duel_answer(p_code text, p_qid text, p_name text, p_tier text, p_pts int) returns text
language plpgsql security definer set search_path = public as $$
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
create or replace function duel_timeout(p_code text) returns void language sql security definer set search_path = public as $$
  update rooms set phase = 'end', loser = turn where code = p_code and mode = 'duell' and phase = 'q' and now() > turn_start + interval '10.5 seconds' $$;

alter publication supabase_realtime add table rooms, room_players;

revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
grant execute on function day_board(date), day_count(date), server_now() to anon;
