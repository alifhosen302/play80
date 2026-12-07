-- Include signup attempts with a referral code, even before email confirmation.
-- Submitted codes are informational; only recorded attribution is authoritative for awards.
create or replace function public.play80_owner_referral_report(p_offset integer default 0,p_today boolean default false)
returns jsonb language plpgsql stable security definer set search_path='' as $function$
declare
 day_local date := (now() at time zone 'Asia/Dhaka')::date;
 day_start timestamptz := ((now() at time zone 'Asia/Dhaka')::date::timestamp at time zone 'Asia/Dhaka');
 day_end timestamptz := (((now() at time zone 'Asia/Dhaka')::date+1)::timestamp at time zone 'Asia/Dhaka');
 start_row integer := greatest(0,coalesce(p_offset,0));
 result jsonb;
begin
 if not exists(select 1 from auth.users where id=auth.uid() and not is_anonymous and email_confirmed_at is not null
  and raw_app_meta_data->>'role'='owner' and (banned_until is null or banned_until<=now())) then raise exception 'Owner access required';end if;
 with source_rows as (
  select u.id as new_player,u.created_at as registered_at,u.email_confirmed_at is not null as verified,
    d.new_player is not null as attributed,d.bonus,d.awarded_at,d.deposit_id,
    coalesce(d.referrer,case when regexp_replace(lower(btrim(u.raw_user_meta_data->>'play80_referral')),'-','','g')~'^[0-9a-f]{32}$'
     then regexp_replace(lower(btrim(u.raw_user_meta_data->>'play80_referral')),'-','','g')::uuid end) as referrer
  from auth.users u left join private.play80_referral_deposits d on d.new_player=u.id
  where not u.is_anonymous and coalesce(u.raw_app_meta_data->>'role','player')='player'
    and (d.new_player is not null or nullif(btrim(u.raw_user_meta_data->>'play80_referral'),'') is not null)
 ), stats as (
  select jsonb_build_object('total',count(*),'today',count(*) filter(where registered_at>=day_start and registered_at<day_end),
  'confirmed',count(*) filter(where verified),'unverified',count(*) filter(where not verified),
  'attributed',count(*) filter(where attributed),'rewarded',count(*) filter(where awarded_at is not null),
  'pending',count(*) filter(where attributed and awarded_at is null),
  'bonus_coins',coalesce(sum(bonus) filter(where awarded_at is not null),0),'local_date',day_local,
  'all_accounts',(select count(*) from auth.users where not is_anonymous),
  'today_accounts',(select count(*) from auth.users where not is_anonymous and created_at>=day_start and created_at<day_end)) as summary
  from source_rows
 ), filtered as (
  select * from source_rows where not coalesce(p_today,false) or (registered_at>=day_start and registered_at<day_end)
 ), page_rows as (
  select r.new_player,r.referrer,p.username as player,p.display_name as player_name,s.username as sponsor,
     r.registered_at,r.verified,r.attributed,r.bonus,r.awarded_at,d.amount as qualifying_credit,d.status as credit_status
  from filtered r left join public.profiles p on p.id=r.new_player
  left join public.profiles s on s.id=r.referrer
  left join public.demo_wallet_requests d on d.id=r.deposit_id and d.user_id=r.new_player
  order by r.registered_at desc,r.new_player limit 50 offset start_row
 )
 select jsonb_build_object('summary',stats.summary,'rows',(select coalesce(jsonb_agg(to_jsonb(t) order by t.registered_at desc,t.new_player),'[]'::jsonb) from page_rows t),
 'matching',(select count(*) from filtered),'offset',start_row,'page_size',50) into result from stats;
 return result;
end $function$;
revoke all on function public.play80_owner_referral_report(integer,boolean) from public,anon;
grant execute on function public.play80_owner_referral_report(integer,boolean) to authenticated;
comment on function public.play80_owner_referral_report(integer,boolean) is 'Owner-only read-only report of submitted and attributed referral signups; unverified codes do not establish award eligibility.';
