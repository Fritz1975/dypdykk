-- «Hva synes du om Dypdykk?»: 1–5 stjerner og valgfri kommentar, én gang per spiller og runde. Runden er siste dag kortet vises (VURDER i js/online.js).
-- Tabellen er lukket for alle; svar sendes og leses bare gjennom funksjonene. user_id brukes bare til å hindre dobbeltsvar og vises ikke i panelet.
create table if not exists dyp.feedback (
  round date not null,
  user_id uuid not null references auth.users on delete cascade,
  stars int not null check (stars between 1 and 5),
  comment text check (char_length(comment) <= 1000),
  created_at timestamptz not null default now(),
  primary key (round, user_id)
);
alter table dyp.feedback enable row level security;
revoke all on dyp.feedback from public, anon, authenticated;

-- true: lagret. false: spilleren har svart før, og det første svaret står
create or replace function dyp.feedback_send(p_day date, p_stars int, p_text text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  if p_day is null or p_day not between current_date - 1 and current_date + 1 then raise exception 'Feil dato'; end if;
  insert into dyp.feedback(round, user_id, stars, comment) values (p_day, auth.uid(), p_stars, nullif(btrim(p_text), '')) on conflict do nothing;
  return found;
end $$;

-- shortcut: viser de 300 nyeste svarene; legg til blaing når det kommer flere. Snitt og fordeling gjelder alle.
create or replace function dyp.feedback_admin() returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  if public.is_admin() is not true then raise exception 'Ingen tilgang' using errcode = '42501'; end if;
  return json_build_object(
    'n', (select count(*) from dyp.feedback),
    'snitt', (select avg(stars) from dyp.feedback),
    'fordeling', (select json_agg((select count(*) from dyp.feedback f where f.stars = s) order by s desc) from generate_series(1, 5) s),
    'svar', (select coalesce(json_agg(x), '[]') from (select created_at as t, stars, comment from dyp.feedback order by created_at desc limit 300) x));
end $$;
revoke execute on function dyp.feedback_send(date, int, text), dyp.feedback_admin() from public, anon, authenticated;
grant execute on function dyp.feedback_send(date, int, text), dyp.feedback_admin() to authenticated;
notify pgrst, 'reload schema';
