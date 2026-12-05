create table private.play80_referral_deposits(
 new_player uuid primary key references auth.users(id), referrer uuid not null references auth.users(id),
 registered_at timestamptz not null default now(),
 deposit_id uuid unique references public.demo_wallet_requests(id), bonus bigint, awarded_at timestamptz,
 check(new_player<>referrer),check(bonus in (500,3000)),
 check((deposit_id is null and bonus is null and awarded_at is null) or
       (deposit_id is not null and bonus is not null and awarded_at is not null))
);
create index play80_referral_deposits_referrer on private.play80_referral_deposits(referrer);
alter table private.play80_referral_deposits enable row level security;
revoke all on private.play80_referral_deposits from public,anon,authenticated;

create or replace function private.play80_register_player_rewards() returns trigger
language plpgsql security definer set search_path='' as $$
declare code text; sponsor uuid; b bigint; key text; player_phone text;
begin
 if new.email_confirmed_at is null or new.is_anonymous or coalesce(new.raw_app_meta_data->>'role','player')<>'player' then return new;end if;
 if tg_op='UPDATE' and old.email_confirmed_at is not null then return new;end if;
 insert into private.play80_daily_reward_clock values(new.id,now()+interval '24 hours') on conflict do nothing;
 key:='registration-bonus:'||new.id;
 update public.demo_wallets set balance=balance+58,updated_at=clock_timestamp()
 where user_id=new.id and not exists(select 1 from public.wallet_transactions where operation_key=key)
 returning balance into b;
 if found then
  insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
  values(new.id,'demo_registration_bonus',58,b,key,'Registration bonus');
  perform private.play80_record_turnover(new.id,'referral_bonus',key,58);
 end if;
 code:=regexp_replace(lower(btrim(new.raw_user_meta_data->>'play80_referral')),'-','','g');
 if code~'^[0-9a-f]{32}$' then
  sponsor:=code::uuid;
  select right(regexp_replace(phone_number,'[^0-9]','','g'),10) into player_phone from public.profiles where id=new.id;
  if exists(select 1 from auth.users u join public.profiles p on p.id=u.id join public.demo_wallets w on w.user_id=u.id
    where u.id=sponsor and u.id<>new.id and u.created_at<new.created_at and u.email_confirmed_at is not null and not u.is_anonymous
    and coalesce(u.raw_app_meta_data->>'role','player')='player' and (u.banned_until is null or u.banned_until<=now()))
    and player_phone is not null and not exists(select 1 from public.profiles p join auth.users u on u.id=p.id
      where p.id<>new.id and u.email_confirmed_at is not null and right(regexp_replace(p.phone_number,'[^0-9]','','g'),10)=player_phone)
    and not exists(select 1 from private.play80_referral_awards where new_player=new.id) then
   insert into private.play80_referral_deposits(new_player,referrer) values(new.id,sponsor) on conflict do nothing;
  end if;
 end if;
 return new;
end $$;

create function private.play80_award_referral_deposit() returns trigger
language plpgsql security definer set search_path='' as $$
declare sponsor uuid; prize bigint; b bigint;
begin
 if new.status<>'approved' or old.status<>'pending' or new.request_kind<>'demo_credit'
  or new.amount not in(1000,5000) then return new;end if;
 if exists(select 1 from public.demo_wallet_requests q where q.user_id=new.user_id and q.id<>new.id
  and q.request_kind='demo_credit' and q.status='approved') then return new;end if;
 prize:=case new.amount when 1000 then 500 else 3000 end;
 update private.play80_referral_deposits set deposit_id=new.id,bonus=prize,awarded_at=clock_timestamp()
 where new_player=new.user_id and deposit_id is null returning referrer into sponsor;
 if sponsor is null then return new;end if;
 update public.demo_wallets set balance=balance+prize,updated_at=clock_timestamp() where user_id=sponsor returning balance into strict b;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
 values(sponsor,'demo_referral_bonus',prize,b,'referral-deposit:'||new.user_id,'First approved referral deposit');
 perform private.play80_record_turnover(sponsor,'referral_bonus','referral-deposit:'||new.user_id,prize);
 return new;
end $$;
revoke all on function private.play80_award_referral_deposit() from public,anon,authenticated;
create trigger play80_z_referral_deposit after update of status on public.demo_wallet_requests
 for each row execute function private.play80_award_referral_deposit();

create function public.play80_owner_referral_history()
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not exists(select 1 from auth.users where id=auth.uid() and not is_anonymous and email_confirmed_at is not null
  and raw_app_meta_data->>'role'='owner' and (banned_until is null or banned_until<=now())) then raise exception 'Owner access required';end if;
 return coalesce((select jsonb_agg(to_jsonb(t) order by t.registered_at desc) from
   (select r.new_player,r.referrer,r.registered_at,r.bonus,r.awarded_at,p.username as player,s.username as sponsor
    from private.play80_referral_deposits r join public.profiles p on p.id=r.new_player
    join public.profiles s on s.id=r.referrer order by r.registered_at desc limit 100) t),'[]'::jsonb);
end $$;
revoke all on function public.play80_owner_referral_history() from public,anon;
grant execute on function public.play80_owner_referral_history() to authenticated;
CREATE OR REPLACE FUNCTION public.play80_my_rewards()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare result jsonb;
begin
  perform private.play80_accrue_daily_bonus(auth.uid());
  select jsonb_build_object('server_at',now(),'next_at',c.next_at,
    'pending_periods',coalesce((select jsonb_agg(b.due_at order by b.due_at)
      from private.play80_daily_bonus_claims b where b.user_id=u.id and b.claimed_at is null),'[]'::jsonb),
    'first_claimed',exists(select 1 from public.bonus_transactions b
      where b.user_id=u.id and b.bonus_kind='first_exact_1000_demo_credit'),
    'pending_referrals',coalesce((select jsonb_agg(a.new_player order by a.awarded_at,a.new_player) from private.play80_referral_awards a where a.referrer=u.id and a.claimed_at is null),'[]'::jsonb),
    'referral_code',upper(replace(u.id::text,'-','')),
    'referral_count',(select count(*) from private.play80_referral_awards a where a.referrer=u.id)+(select count(*) from private.play80_referral_deposits a where a.referrer=u.id and a.deposit_id is not null))
  into result
  from auth.users u join public.profiles p on p.id=u.id
  left join private.play80_daily_reward_clock c on c.user_id=u.id
  where u.id=auth.uid() and u.email_confirmed_at is not null and not u.is_anonymous
    and (u.banned_until is null or u.banned_until<=now())
    and coalesce(u.raw_app_meta_data->>'role','player')='player';
  return result;
end;
$function$;
