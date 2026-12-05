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
  if player_phone is not null then
   perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(player_phone,3851));
  end if;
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

