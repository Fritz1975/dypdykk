begin;
create table if not exists dyp.removed_daily(uid uuid references auth.users(id) on delete cascade, played date, primary key(uid,played));
alter table dyp.removed_daily enable row level security;
revoke all on dyp.removed_daily from public,anon,authenticated;
create or replace function dyp.check_removed_daily() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select from dyp.removed_daily where uid=new.user_id and played=new.day) then return null; end if;
 return new;
end $$;
revoke all on function dyp.check_removed_daily() from public,anon,authenticated;
create or replace trigger check_removed_daily before insert on dyp.results for each row execute function dyp.check_removed_daily();
create or replace function dyp.daily_moderate(p_day date,p_uid uuid default null,p_time timestamptz default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare n integer;
begin
 if public.is_admin() is not true then raise exception 'Ingen tilgang' using errcode='42501'; end if;
 if p_day is distinct from (now() at time zone 'Europe/Oslo')::date then raise exception 'Last siden på nytt'; end if;
 if p_uid is not null then
  lock table dyp.results in share row exclusive mode;
  n:=dyp.day_count(p_day);
  insert into dyp.removed_daily values(p_uid,p_day);
  delete from dyp.results r where r.user_id=p_uid and r.day=p_day and r.created_at=p_time;
  if not found or dyp.day_count(p_day) is distinct from n-1 then raise exception 'Resultatet er endret eller teller ikke'; end if;
 end if;
 return jsonb_build_object('total',dyp.day_count(p_day),'rows',coalesce((
 select jsonb_agg(jsonb_build_object('uid',r.user_id,'time',r.created_at,'pts',r.pts,'name',case when u.is_anonymous then dyp.guest_name(r.user_id) else coalesce(p.name,'Spiller') end) order by r.pts desc,r.created_at)
 from dyp.results r join auth.users u on u.id=r.user_id left join dyp.profiles p on p.id=r.user_id
 where r.day=p_day and not exists(select from dyp.internal_plays i where i.uid=r.user_id and i.played=r.day and i.category_id=0)
 ),'[]'::jsonb));
end $$;
revoke all on function dyp.daily_moderate(date,uuid,timestamptz) from public,anon,authenticated;
grant execute on function dyp.daily_moderate(date,uuid,timestamptz) to authenticated;
notify pgrst,'reload schema';
commit;
