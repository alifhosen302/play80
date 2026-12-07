-- Nonredeemable demo points only. No real payment, currency conversion or cash redemption.
-- Preserve previous requirements; only the new 30,000-point first-credit tier has a 5x requirement.
do $$begin
 if exists(select 1 from private.play80_turnover_items where source='first_deposit_bonus' and coins=30000) then raise exception 'Existing 30000-credit turnover requires review';end if;
 if exists(select 1 from public.demo_wallet_requests where request_kind='demo_debit' and status='pending') then raise exception 'Pending demo removal requests require review before enabling guard';end if;
end $$;
alter table private.play80_turnover_items alter column required set expression as
 (coins * case when source='deposit' then 1 when source='first_deposit_bonus' and coins=30000 then 5 else 3 end);
CREATE OR REPLACE FUNCTION private.play80_demo_credit_bonus_trigger()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
DECLARE v_bonus uuid;v_balance bigint;v_amount bigint;v_kind text;
BEGIN
 IF NEW.status='approved' AND OLD.status='pending' AND NEW.request_kind='demo_credit' THEN
    IF NEW.amount in (1000,5000) AND NOT EXISTS(SELECT 1 FROM public.demo_wallet_requests q WHERE q.user_id=NEW.user_id
        AND q.id<>NEW.id AND q.request_kind='demo_credit' AND q.status='approved') THEN
      v_amount:=case NEW.amount when 1000 then 5000 else 25000 end;
      v_kind:=case NEW.amount when 1000 then 'first_exact_1000_demo_credit' else 'first_exact_5000_demo_credit' end;
      INSERT INTO public.bonus_transactions(user_id,request_id,bonus_kind,amount)
        VALUES(NEW.user_id,NEW.id,v_kind,v_amount)
        ON CONFLICT(user_id,bonus_kind) DO NOTHING RETURNING id INTO v_bonus;
      IF v_bonus IS NOT NULL THEN
        UPDATE public.demo_wallets SET balance=balance+v_amount,updated_at=now()
          WHERE user_id=NEW.user_id RETURNING balance INTO v_balance;
        INSERT INTO public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
          VALUES(NEW.user_id,'first_demo_credit_bonus',v_amount,v_balance,
            'first_bonus:'||NEW.user_id,'One-time nonredeemable virtual bonus');
      END IF;
    END IF;
 END IF;
 RETURN NEW;
END$function$;
CREATE OR REPLACE FUNCTION private.play80_turnover_credit_source()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare due_at timestamptz;
declare deposit_amount bigint;
begin
  if tg_table_name='demo_wallet_requests' then
    if new.status='approved' and old.status='pending' and new.request_kind='demo_credit' then
      perform private.play80_record_turnover(new.user_id,'deposit',new.id::text,new.amount);
    end if;
  elsif tg_table_name='bonus_transactions' then
    if new.bonus_kind in ('first_exact_1000_demo_credit','first_exact_5000_demo_credit') then
      select q.amount into strict deposit_amount
      from public.demo_wallet_requests q
      where q.id=new.request_id and q.user_id=new.user_id
        and q.status='approved' and q.request_kind='demo_credit';
      -- Preserve one combined deposit-plus-bonus item and existing progress.
      perform 1 from public.demo_wallets where user_id=new.user_id for update;
      update private.play80_turnover_items
        set source='first_deposit_bonus',source_key=new.id::text,
            coins=deposit_amount+new.amount
        where user_id=new.user_id and source='deposit'
          and source_key=new.request_id::text;
      if not found then
        perform private.play80_record_turnover(new.user_id,'first_deposit_bonus',
          new.id::text,deposit_amount+new.amount);
      end if;
    end if;
  elsif tg_table_name='play80_referral_awards' then
    perform private.play80_record_turnover(new.referrer,'referral_bonus',new.new_player::text,500);
  elsif tg_table_name='play80_daily_reward_clock' then
    due_at:=old.next_at;
    while due_at<new.next_at loop
      perform private.play80_record_turnover(new.user_id,'daily_bonus',
        new.user_id::text||':'||extract(epoch from due_at)::text,50);
      due_at:=due_at+interval '24 hours';
    end loop;
  end if;
  return new;
end;
$function$;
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
    'first_bonus_amount',coalesce((select max(b.amount) from public.bonus_transactions b
      where b.user_id=u.id and b.bonus_kind in ('first_exact_1000_demo_credit','first_exact_5000_demo_credit')),0),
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
update private.play80_turnover_settings set withdrawal_guard_enabled=true where singleton;
