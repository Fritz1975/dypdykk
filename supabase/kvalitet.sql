-- Kvalitetstall og forslag for administrator. Bare tillegg: ingen tabeller tømmes, ingen gamle resultater eller poeng endres.
-- Alt regnes ut av resultatene som allerede lagres (ett per spiller per dag). Ingen navn eller bruker-ID-er sendes ut.
set search_path = dyp, public;
alter table dyp.reports add column if not exists status text not null default 'ny' check (status in ('ny', 'alias', 'nytt', 'avvist'));

-- Forslag samlet: samme forslag fra samme spiller teller én gang
create or replace function dyp.report_overview() returns table(bank text, question text, answer text, players bigint, status text, last_at timestamptz)
language sql stable security definer set search_path = dyp, public as $$
  select r.bank, max(r.question), lower(btrim(r.answer)), count(distinct r.user_id), min(r.status), max(r.created_at)
  from reports r where public.is_admin() group by r.bank, lower(btrim(r.answer)) order by 4 desc, 6 desc limit 500 $$;
create or replace function dyp.report_status(p_bank text, p_answer text, p_status text) returns void
language plpgsql security definer set search_path = dyp, public as $$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Bare for administrator'; end if;
  update reports set status = p_status where bank = p_bank and lower(btrim(answer)) = p_answer;
end $$;

-- Per spørsmål: vist, riktig, forsøk som ikke ble godkjent, rettinger, angrede rettinger og de ti vanligste svarene.
-- Svar gitt av færre enn tre spillere slås sammen, så tallene aldri peker på én person.
create or replace function dyp.question_stats(p_from date default current_date - 90) returns table(bank text, shown bigint, correct bigint, misses bigint, fixed bigint, undone bigint, top jsonb)
language sql stable security definer set search_path = dyp, public as $$
  with a as (select x->>'id' bank, x->>'name' name, coalesce((x->>'miss')::int, 0) miss, coalesce((x->>'fix')::int, 0) fix, coalesce((x->>'undo')::int, 0) undo
             from results r cross join lateral jsonb_array_elements(case jsonb_typeof(r.answers) when 'array' then r.answers else '[]'::jsonb end) x
             where public.is_admin() and r.day >= p_from and jsonb_typeof(x) = 'object'),
  t as (select a.bank, a.name, count(*) n, row_number() over (partition by a.bank order by count(*) desc) k from a where a.name is not null group by 1, 2 having count(*) >= 3)
  select a.bank, count(*), count(a.name), sum(a.miss), sum(a.fix), sum(a.undo),
    coalesce((select jsonb_agg(jsonb_build_object('name', t.name, 'n', t.n) order by t.n desc) from t where t.bank = a.bank and t.k <= 10), '[]')
  from a where a.bank is not null group by a.bank order by count(a.name)::numeric / count(*) $$;

revoke all on function dyp.report_overview(), dyp.report_status(text, text, text), dyp.question_stats(date) from public, anon;
grant execute on function dyp.report_overview(), dyp.report_status(text, text, text), dyp.question_stats(date) to authenticated;
