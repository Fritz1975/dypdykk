-- Kjøres etter Dypdykks eksisterende dive_reviews og dive_decide.
begin;
set local lock_timeout='4s';
alter table dyp.results drop constraint results_pts_check, add constraint results_pts_check check (pts between 0 and 5000 and pts % 50=0);
alter table dyp.cat_results drop constraint cat_results_pts_check, add constraint cat_results_pts_check check (pts between 0 and 5000 and pts % 50=0);
alter table dyp.room_answers drop constraint room_answers_pts_check, add constraint room_answers_pts_check check (pts in(0,50,100,150,200,300,400,500,1000));
alter table dyp.dive_reviews add column if not exists notice_pending boolean not null default false;
-- Begrens endringene til de aktuelle funksjonene. Behold eiere, rettigheter og eksisterende tilgangskontroll.
do $migration$
declare f record; s text; n integer:=0;
begin
 for f in select proname,pg_get_functiondef(oid) as src from pg_proc where pronamespace='dyp'::regnamespace and proname in ('cat_board','day_board','reef_board','dive_places','duel_answer','dive_decide') loop
  s:=f.src;
  if f.proname='duel_answer' then
   s:=replace(s,'(50, 150, 300, 500)','(50, 100, 150, 200, 300, 400, 500, 1000)');
   if position('400, 500, 1000' in s)=0 then raise exception 'Ukjent duellregel'; end if;
  elsif f.proname='dive_decide' then
   s:=regexp_replace(s,$r$delta:=case level[^;]+;$r$,$v$delta:=case level when 'vanlig' then 100 when 'mindre' then 200 when 'sjelden' then 400 when 'gull' then 1000 end;$v$);
   s:=replace(s,'set resolved=true,canonical=', 'set resolved=true,notice_pending=($2 is not null),canonical=');
   if position('notice_pending=' in s)=0 or position('then 1000 end' in s)=0 then raise exception 'Ukjent vurderingsregel'; end if;
  else
   s:=regexp_replace(s,'r\.pts\s*<\s*2500','r.pts < 5000','g');
   if position('r.pts < 5000' in s)=0 then raise exception 'Ukjent toppliste %',f.proname; end if;
  end if;
  if s<>f.src then execute s; end if;
  n:=n+1;
 end loop;
 if n<>6 then raise exception 'Uventet antall funksjoner %',n; end if;
end $migration$;
create or replace function dyp.my_score_changes()
returns table(review_id bigint,day date,bank text,canonical text,level text,award int,pts int,pending boolean)
language sql stable security definer set search_path='' as $$
 select v.id,v.day,v.bank,v.canonical,v.level,(a->>'pts')::int,r.pts,v.notice_pending
 from dyp.dive_reviews v join dyp.results r on r.day=v.day and r.user_id=v.uid
 cross join lateral jsonb_array_elements(r.answers) a
 where v.uid=auth.uid() and v.resolved and v.canonical is not null
 and a->>'id'=v.bank and a->>'name'=v.canonical order by v.day desc,v.id
$$;
create or replace function dyp.read_score_changes(ids bigint[]) returns void
language sql security definer set search_path='' as $$
 update dyp.dive_reviews set notice_pending=false where uid=auth.uid() and notice_pending and id=any(ids)
$$;
revoke all on function dyp.my_score_changes(),dyp.read_score_changes(bigint[]) from public,anon;
grant execute on function dyp.my_score_changes(),dyp.read_score_changes(bigint[]) to authenticated;
notify pgrst,'reload schema';
commit;
select count(*) as private_rows_without_login from dyp.my_score_changes();
