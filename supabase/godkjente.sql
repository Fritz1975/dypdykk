-- Godkjente forslag: administratoren trykker Godkjenn, og svaret gjelder for alle fra neste dag (aldri midt i en runde).
-- Klienten legger dem oppå svarbanken når den lastes. Ny tabell og nye funksjoner; ingen gamle resultater endres.
create table if not exists dyp.approved (
  bank text not null check (length(bank) between 1 and 80),
  guess text not null check (length(guess) between 1 and 80),
  name text not null check (length(name) between 1 and 100),
  from_day date not null,
  primary key (bank, guess)
);
alter table dyp.approved enable row level security;
revoke all on dyp.approved from public, anon, authenticated;

create or replace function dyp.approved_answers() returns table(bank text, guess text, name text, from_day date)
language sql stable security definer set search_path = '' as $$ select a.bank, a.guess, a.name, a.from_day from dyp.approved a order by 1, 2 $$;

-- p_status: 'nytt' (godkjent), 'avvist' eller 'ny' (angret)
create or replace function dyp.report_decide(p_bank text, p_answer text, p_status text, p_name text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare g text := lower(btrim(p_answer));
begin
  if public.is_admin() is not true then raise exception 'Ingen tilgang' using errcode = '42501'; end if;
  if p_status is null or p_status not in ('ny', 'nytt', 'avvist') then raise exception 'Ugyldig status'; end if;
  update dyp.reports set status = p_status where bank = p_bank and lower(btrim(answer)) = g;
  if p_status = 'nytt' then
    insert into dyp.approved values (p_bank, g, btrim(p_name), (now() at time zone 'Europe/Oslo')::date + 1)
      on conflict (bank, guess) do update set name = excluded.name;
  else delete from dyp.approved where bank = p_bank and guess = g; end if;
end $$;
revoke all on function dyp.approved_answers(), dyp.report_decide(text, text, text, text) from public, anon, authenticated;
grant execute on function dyp.approved_answers() to anon, authenticated;
grant execute on function dyp.report_decide(text, text, text, text) to authenticated;
