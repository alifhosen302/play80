-- Read-only owner referral dashboard, separate from registration and award processing.
create or replace function public.play80_owner_referral_report(p_offset integer default 0,p_today boolean default false)
returns jsonb language plpgsql stable security definer set search_path='' as $function$
declare
 day_local date := (now() at time zone 'Asia/Dhaka')::date;
 day_start timestamptz := ((now() at time zone 'Asia/Dhaka')::date::timestamp at time zone 'Asia/Dhaka');
 day_end timestamptz := (((now() at time zone 'Asia/Dhaka')::date+1)::timestamp at time zone 'Asia/Dhaka');
 start_row integer := greatest(0,coalesce(p_offset,0));
 summary jsonb;
 page_rows jsonb;
 matching bigint;
begin
 if not exists(select 1 from auth.users where id=auth.uid() and not is_anonymous and email_confirmed_at is not null
  and raw_app_meta_data->>'role'='owner' and (banned_until is null or banned_until<=now())) then raise exception 'Owner access required';end if;
 select jsonb_build_object('total',count(*),'today',count(*) filter(where registered_at>=day_start and registered_at<day_end),
 'rewarded',count(*) filter(where awarded_at is not null),'pending',count(*) filter(where awarded_at is null),
 'bonus_coins',coalesce(sum(bonus) filter(where awarded_at is not null),0),'local_date',day_local)
 into summary from private.play80_referral_deposits;
 select count(*) into matching from private.play80_referral_deposits r
 where not coalesce(p_today,false) or (r.registered_at>=day_start and r.registered_at<day_end);
 select coalesce(jsonb_agg(to_jsonb(t) order by t.registered_at desc,t.new_player),'[]'::jsonb) into page_rows from (
 select r.new_player,r.referrer,p.username as player,s.username as sponsor,r.registered_at,r.bonus,r.awarded_at,
        d.amount as qualifying_credit,d.status as credit_status
 from private.play80_referral_deposits r
 left join public.profiles p on p.id=r.new_player
 left join public.profiles s on s.id=r.referrer
 left join public.demo_wallet_requests d on d.id=r.deposit_id and d.user_id=r.new_player
 where not coalesce(p_today,false) or (r.registered_at>=day_start and r.registered_at<day_end)
 order by r.registered_at desc,r.new_player limit 50 offset start_row
 ) t;
 return jsonb_build_object('summary',summary,'rows',page_rows,'matching',matching,'offset',start_row,'page_size',50);
end $function$;
revoke all on function public.play80_owner_referral_report(integer,boolean) from public,anon;
grant execute on function public.play80_owner_referral_report(integer,boolean) to authenticated;
comment on function public.play80_owner_referral_report(integer,boolean) is 'Owner-only read-only referral totals and paginated attribution history; Bangladesh calendar date.';
