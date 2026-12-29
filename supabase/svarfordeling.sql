-- «Dette svarte Norge»: de vanligste godkjente svarene per spørsmål. Bare for den som selv har fullført dagen, bare når minst ti har svart,
-- og bare svar gitt av minst to, så ingen enkeltspillers svar vises. Eierens egne testspill telles ikke.
create or replace function dyp.day_answers(p_day date)
returns table(bank text, answer text, n int, total int)
language sql stable security definer set search_path = '' as $$
 with pool as (
  select r.user_id, r.answers from dyp.results r
  where r.day = p_day and jsonb_typeof(r.answers) = 'array'
   and exists (select from dyp.results m where m.user_id = auth.uid() and m.day = p_day)
   and not exists (select from dyp.internal_plays i where i.uid = r.user_id and i.played = r.day and i.category_id = 0)),
 items as (
  select distinct on (p.user_id, a.x->>'id') a.x->>'id' as bank, nullif(btrim(a.x->>'name'), '') as answer, a.idx
  from pool p cross join lateral jsonb_array_elements(p.answers) with ordinality as a(x, idx)
  where a.idx <= 5 and a.x->>'id' is not null order by p.user_id, a.x->>'id', a.idx),
 totals as (select i.bank, count(*)::int as total, min(i.idx) as idx from items i group by i.bank having count(*) >= 10),
 tally as (
  select i.bank, min(i.answer) as answer, count(*)::int as n,
   row_number() over (partition by i.bank order by count(*) desc, min(i.answer)) as pos
  from items i where i.answer is not null group by i.bank, lower(i.answer) having count(*) >= 2)
 select t.bank, t.answer, t.n, s.total from tally t join totals s on s.bank = t.bank where t.pos <= 8 order by s.idx, t.pos
$$;
revoke all on function dyp.day_answers(date) from public, anon;
grant execute on function dyp.day_answers(date) to authenticated;
notify pgrst, 'reload schema';
