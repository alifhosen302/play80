-- Nonredeemable demo coins only. No actual payment verification or cash redemption.
-- Conservative allocation: pending credit is consumed first; only its unspent, available remainder
-- may be reversed. Unattributed returns, historical approved coins and reserved balances are protected.
alter table public.demo_wallet_requests add column instant_credited boolean not null default false;
alter table public.demo_wallet_requests add constraint play80_instant_credit_kind check(not instant_credited or request_kind='demo_credit');
create unique index play80_instant_demo_reference_unique on public.demo_wallet_requests(lower(btrim(user_note))) where instant_credited;
create table private.play80_instant_credit_lots(
 request_id uuid primary key references public.demo_wallet_requests(id),
 user_id uuid not null references auth.users(id),
 principal bigint not null check(principal>0), bonus bigint not null check(bonus>=0),
 remaining bigint not null check(remaining>=0 and remaining<=principal+bonus),
 state text not null default 'pending' check(state in ('pending','approved','rejected')),
 reversed bigint not null default 0 check(reversed>=0),
 created_at timestamptz not null default clock_timestamp(),
 reviewed_at timestamptz
);
alter table private.play80_instant_credit_lots enable row level security;
revoke all on private.play80_instant_credit_lots from public,anon,authenticated;
create function private.play80_track_pending_demo_spend() returns trigger language plpgsql security definer set search_path='' as $$
declare consumed bigint:=greatest(0,(old.balance-old.held_balance)-(new.balance-new.held_balance)); lot record; take bigint;
begin
 if consumed=0 then return new;end if;
 if current_setting('play80.instant_reversal',true) is not null and exists(select 1 from private.play80_instant_credit_lots l where l.request_id::text=current_setting('play80.instant_reversal',true) and l.user_id=new.user_id and l.state='rejected' and l.reversed=consumed) then return new;end if;
 for lot in select request_id,remaining from private.play80_instant_credit_lots where user_id=new.user_id and state='pending' and remaining>0 order by created_at,request_id for update loop
  take:=least(consumed,lot.remaining);
  update private.play80_instant_credit_lots set remaining=remaining-take where request_id=lot.request_id;
  consumed:=consumed-take;exit when consumed=0;
 end loop;
 return new;
end $$;
revoke all on function private.play80_track_pending_demo_spend() from public,anon,authenticated;
create trigger play80_track_pending_demo_spend after update of balance,held_balance on public.demo_wallets for each row execute function private.play80_track_pending_demo_spend();
create function private.play80_instant_credit_insert() returns trigger language plpgsql security definer set search_path='' as $$
declare b bigint:=0; ending bigint;
begin
 if not new.instant_credited then return new;end if;
 if new.status<>'pending' or new.request_kind<>'demo_credit' then raise exception 'Invalid instant credit';end if;
 perform 1 from public.demo_wallets where user_id=new.user_id for update;
 if not found then raise exception 'Wallet missing';end if;
 if new.amount in (1000,5000) and not exists(select 1 from public.demo_wallet_requests q where q.user_id=new.user_id and q.id<>new.id and q.request_kind='demo_credit' and q.status in ('approved','pending')) and not exists(select 1 from public.bonus_transactions b where b.user_id=new.user_id and b.bonus_kind in ('first_exact_1000_demo_credit','first_exact_5000_demo_credit')) then
  b:=case new.amount when 1000 then 5000 else 25000 end;
 end if;
 insert into private.play80_instant_credit_lots(request_id,user_id,principal,bonus,remaining) values(new.id,new.user_id,new.amount,b,new.amount+b);
 update public.demo_wallets set balance=balance+new.amount+b,updated_at=now() where user_id=new.user_id returning balance into strict ending;
 insert into public.demo_wallet_ledger(user_id,request_id,delta,balance_after,reason) values(new.user_id,new.id,new.amount+b,ending,'demo_adjustment');
 perform private.play80_record_turnover(new.user_id,case when b>0 then 'first_deposit_bonus' else 'deposit' end,new.id::text,new.amount+b);
 return new;
end $$;
revoke all on function private.play80_instant_credit_insert() from public,anon,authenticated;
create trigger play80_instant_credit_insert after insert on public.demo_wallet_requests for each row execute function private.play80_instant_credit_insert();
create function private.play80_instant_credit_review() returns trigger language plpgsql security definer set search_path='' as $$
declare lot private.play80_instant_credit_lots%rowtype; w public.demo_wallets%rowtype; take bigint; ending bigint;
begin
 if not old.instant_credited or old.status<>'pending' or new.status not in ('approved','rejected') then return new;end if;
 select * into strict w from public.demo_wallets where user_id=new.user_id for update;
 select * into strict lot from private.play80_instant_credit_lots where request_id=new.id for update;
 if lot.state<>'pending' then raise exception 'Already reviewed';end if;
 if new.status='rejected' then
  if nullif(btrim(new.review_note),'') is null then raise exception 'Reason for rejection is required';end if;
  take:=least(lot.remaining,greatest(0,w.balance-w.held_balance));
  update private.play80_instant_credit_lots set state='rejected',remaining=0,reversed=take,reviewed_at=clock_timestamp() where request_id=new.id;
  update private.play80_turnover_items set voided_at=coalesce(voided_at,clock_timestamp()) where user_id=new.user_id and source_key=new.id::text and source in ('deposit','first_deposit_bonus');
  if take>0 then
   -- This reversal belongs to the rejected lot; do not consume other pending lots.
   perform set_config('play80.instant_reversal',new.id::text,true);
   update public.demo_wallets set balance=balance-take,updated_at=now() where user_id=new.user_id returning balance into strict ending;
   perform set_config('play80.instant_reversal','',true);
   insert into public.demo_wallet_ledger(user_id,delta,balance_after,reason) values(new.user_id,-take,ending,'demo_adjustment');
  end if;
 else
  update private.play80_instant_credit_lots set state='approved',remaining=0,reviewed_at=clock_timestamp() where request_id=new.id;
 end if;
 return new;
end $$;
revoke all on function private.play80_instant_credit_review() from public,anon,authenticated;
-- Dedicated guard for removal requests while provisional coins remain unresolved.
create function private.play80_pending_credit_removal_guard() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.request_kind='demo_debit' and new.status in ('pending','approved') and exists(select 1 from public.demo_wallet_requests q where q.user_id=new.user_id and q.instant_credited and q.status='pending') then raise exception 'PLAY80_UNVERIFIED_DEMO_CREDIT';end if;
 return new;
end $$;
revoke all on function private.play80_pending_credit_removal_guard() from public,anon,authenticated;
create trigger play80_pending_credit_removal_guard before insert or update of status on public.demo_wallet_requests for each row execute function private.play80_pending_credit_removal_guard();
-- Suppress spend tracking for the targeted reversal by recognizing its request review in progress.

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
    if new.status='approved' and old.status='pending' and new.request_kind='demo_credit' and not new.instant_credited then
      perform private.play80_record_turnover(new.user_id,'deposit',new.id::text,new.amount);
    end if;
  elsif tg_table_name='bonus_transactions' then
    if new.bonus_kind in ('first_exact_1000_demo_credit','first_exact_5000_demo_credit') then
      if exists(select 1 from public.demo_wallet_requests q where q.id=new.request_id and q.instant_credited) then return new;end if;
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
CREATE OR REPLACE FUNCTION private.play80_demo_credit_bonus_trigger()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
DECLARE v_bonus uuid;v_balance bigint;v_amount bigint;v_kind text;
BEGIN
 IF NEW.status='approved' AND OLD.status='pending' AND NEW.request_kind='demo_credit' THEN
    IF NEW.instant_credited THEN
      SELECT bonus INTO v_amount FROM private.play80_instant_credit_lots WHERE request_id=NEW.id;
      IF coalesce(v_amount,0)>0 THEN
        v_kind:=case NEW.amount when 1000 then 'first_exact_1000_demo_credit' else 'first_exact_5000_demo_credit' end;
        INSERT INTO public.bonus_transactions(user_id,request_id,bonus_kind,amount) VALUES(NEW.user_id,NEW.id,v_kind,v_amount);
      END IF;
      RETURN NEW;
    END IF;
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
CREATE OR REPLACE FUNCTION public.submit_demo_wallet_request(p_kind text, p_amount bigint, p_note text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_uid uuid := auth.uid();
  v_wallet public.demo_wallets%rowtype;
  v_request uuid;
begin
  if v_uid is null then raise exception 'Sign in is required'; end if;
  if p_kind not in ('demo_credit','demo_debit') then
    raise exception 'Invalid demo request kind';
  end if;
  if p_kind='demo_credit' and (p_amount < 100 or p_amount > 20000) then
    raise exception 'Demo credit must be between 100 and 20000 coins';
  end if;
  if p_kind='demo_debit' and (p_amount < 200 or p_amount > 1000000) then
    raise exception 'Demo removal must be between 200 and 1000000 coins';
  end if;
  if p_amount is null or p_note is not null and char_length(p_note)>300 then
    raise exception 'Invalid request details';
  end if;
  select * into v_wallet from public.demo_wallets where user_id=v_uid for update;
  if not found then raise exception 'User demo wallet not initialized'; end if;
  if (select count(*) from public.demo_wallet_requests where user_id=v_uid and status='pending')>=5 then raise exception 'Too many pending requests';end if;
  if p_kind='demo_debit' and exists(select 1 from public.demo_wallet_requests where user_id=v_uid and status='pending' and instant_credited) then raise exception 'PLAY80_UNVERIFIED_DEMO_CREDIT';end if;
  if p_kind='demo_credit' then
    if not exists(select 1 from auth.users where id=v_uid and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','dsr')) then raise exception 'Verified player login required';end if;
    if nullif(btrim(p_note),'') is null then raise exception 'Demo reference required';end if;
    if not exists(select 1 from public.demo_wallet_requests where user_id=v_uid and request_kind='demo_credit' and status='approved')
      and exists(select 1 from public.demo_wallet_requests where user_id=v_uid and request_kind='demo_credit' and status='pending') then raise exception 'First demo credit must be reviewed before another credit request';end if;
    if exists(select 1 from public.demo_wallet_requests where user_id=v_uid and request_kind='demo_debit' and status='pending') then raise exception 'Resolve pending demo removal first';end if;
  end if;
  if p_kind='demo_debit' and v_wallet.balance-v_wallet.held_balance < p_amount then
    raise exception 'Insufficient available demo coins';
  end if;

  insert into public.demo_wallet_requests(user_id,request_kind,amount,status,user_note,instant_credited)
  values(v_uid,p_kind,p_amount,'pending',nullif(btrim(p_note),''),p_kind='demo_credit')
  returning id into v_request;
  if p_kind='demo_debit' then
    update public.demo_wallets set held_balance=held_balance+p_amount,updated_at=now()
    where user_id=v_uid;
  end if;
  return v_request;
end;
$function$;
CREATE OR REPLACE FUNCTION public.play80_submit_demo_credit(p_amount bigint, p_reference text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_uid uuid:=auth.uid();
declare v_reference text:=btrim(coalesce(p_reference,''));
begin
  if v_uid is null or not exists(select 1 from auth.users u join public.profiles p on p.id=u.id
    where u.id=v_uid and u.email_confirmed_at is not null and not u.is_anonymous
    and (u.banned_until is null or u.banned_until<=now())
    and coalesce(u.raw_app_meta_data->>'role','player') in ('player','dsr')
    and nullif(btrim(p.username),'') is not null)
    then raise exception 'Verified player login required'; end if;
  if length(v_reference) not between 1 and 220 then raise exception 'Demo reference required'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(lower(v_reference),0));
  if exists(select 1 from public.demo_wallet_requests where request_kind='demo_credit' and lower(btrim(user_note))=lower('ডেমো ট্রান্সেকশন নম্বর: '||v_reference)) then raise exception 'Demo reference already used';end if;
  return jsonb_build_object('ok',true,'request_id',public.submit_demo_wallet_request('demo_credit',p_amount,'ডেমো ট্রান্সেকশন নম্বর: '||v_reference),'instant_credited',true);
end $function$;
CREATE OR REPLACE FUNCTION public.staff_review_demo_request(p_pin_token text, p_request_id uuid, p_decision text, p_review_note text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_req public.demo_wallet_requests%rowtype;
declare v_wallet public.demo_wallets%rowtype;
declare v_balance bigint;
begin
 perform private.check_staff_pin_token(p_pin_token);
 if p_decision not in ('approved','rejected') then raise exception 'Invalid decision'; end if;
 if p_review_note is not null and length(p_review_note)>500 then raise exception 'Review note too long'; end if;
 if p_decision='rejected' and nullif(btrim(p_review_note),'') is null then
  raise exception 'Rejection requires a reason';
 end if;
 select * into v_req from public.demo_wallet_requests where id=p_request_id for update;
 if not found then raise exception 'Request not found'; end if;
 if v_req.status<>'pending' then raise exception 'Already reviewed'; end if;
 select * into v_wallet from public.demo_wallets where user_id=v_req.user_id for update;
 if not found then raise exception 'Wallet not found'; end if;
 v_balance:=v_wallet.balance;
 if p_decision='approved' then
   if v_req.request_kind='demo_credit' then
     if not v_req.instant_credited then
     update public.demo_wallets set balance=balance+v_req.amount,updated_at=now()
       where user_id=v_req.user_id returning balance into v_balance;
     end if;
   else
     if v_wallet.held_balance<v_req.amount then raise exception 'Reserved coins mismatch'; end if;
     update public.demo_wallets set balance=balance-v_req.amount,held_balance=held_balance-v_req.amount,
        updated_at=now() where user_id=v_req.user_id returning balance into v_balance;
   end if;
   if not v_req.instant_credited then
   insert into public.demo_wallet_ledger(user_id,request_id,delta,balance_after,reason)
   values(v_req.user_id,v_req.id,case when v_req.request_kind='demo_credit'
       then v_req.amount else -v_req.amount end,v_balance,'demo_request_approved');
   end if;
 elsif v_req.request_kind='demo_debit' then
   update public.demo_wallets set held_balance=held_balance-v_req.amount,updated_at=now()
     where user_id=v_req.user_id and held_balance>=v_req.amount
      returning balance into v_balance;
   if not found then raise exception 'Reserved coins mismatch'; end if;
 end if;
 update public.demo_wallet_requests
 set status=p_decision,reviewed_by=auth.uid(),reviewed_at=now(),review_note=nullif(btrim(p_review_note),'')
 where id=p_request_id;
 insert into public.owner_audit_log(actor_id,action,object_type,object_id,details)
 values(auth.uid(),'staff_demo_wallet_review','demo_wallet_request',p_request_id,
 jsonb_build_object('decision',p_decision,'amount',v_req.amount,'kind',v_req.request_kind));
 select balance into v_balance from public.demo_wallets where user_id=v_req.user_id;
 return jsonb_build_object('ok',true,'status',p_decision,'balance_after',v_balance);
end;
$function$;
CREATE OR REPLACE FUNCTION public.owner_review_demo_request(p_request_id uuid, p_decision text, p_review_note text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_uid uuid := auth.uid();
  v_req public.demo_wallet_requests%rowtype;
  v_wallet public.demo_wallets%rowtype;
  v_new_balance bigint;
begin
  if v_uid is null or not exists (
    select 1 from auth.users
    where id=v_uid and email_confirmed_at is not null and raw_app_meta_data->>'role'='owner'
  ) then
    raise exception 'Owner permission required';
  end if;
  if p_decision not in ('approved','rejected') then
    raise exception 'Invalid decision';
  end if;
  if p_review_note is not null and char_length(p_review_note)>500 then
    raise exception 'Owner note is too long';
  end if;
  if p_decision='rejected' and nullif(btrim(p_review_note),'') is null then
    raise exception 'Reason for rejection is required';
  end if;

  select * into v_req from public.demo_wallet_requests
  where id=p_request_id for update;
  if not found then raise exception 'Request was not found'; end if;
  if v_req.status <> 'pending' then raise exception 'Already reviewed'; end if;

  select * into v_wallet from public.demo_wallets
  where user_id=v_req.user_id for update;
  if not found then raise exception 'Wallet is missing'; end if;

  v_new_balance:=v_wallet.balance;
  if v_req.request_kind='demo_credit' and p_decision='approved' and not v_req.instant_credited then
    update public.demo_wallets
    set balance=balance+v_req.amount, updated_at=now()
    where user_id=v_req.user_id returning balance into v_new_balance;
  elsif v_req.request_kind='demo_debit' then
    if v_wallet.held_balance < v_req.amount then
      raise exception 'Reserved balance inconsistency';
    end if;
    if p_decision='approved' then
      update public.demo_wallets
      set balance=balance-v_req.amount,held_balance=held_balance-v_req.amount,updated_at=now()
      where user_id=v_req.user_id returning balance into v_new_balance;
    else
      update public.demo_wallets
      set held_balance=held_balance-v_req.amount,updated_at=now()
      where user_id=v_req.user_id returning balance into v_new_balance;
    end if;
  end if;

  if p_decision='approved' and not v_req.instant_credited then
    insert into public.demo_wallet_ledger(user_id,request_id,delta,balance_after,reason)
    values(v_req.user_id,v_req.id,case when v_req.request_kind='demo_credit'
      then v_req.amount else -v_req.amount end,v_new_balance,'demo_request_approved');
  end if;

  update public.demo_wallet_requests
  set status=p_decision,reviewed_by=v_uid,reviewed_at=now(),review_note=p_review_note
  where id=p_request_id;

  insert into public.owner_audit_log(actor_id,action,object_type,object_id,details)
  values(v_uid,'review_demo_request','demo_wallet_request',p_request_id,
     jsonb_build_object('decision',p_decision,'amount',v_req.amount,'kind',v_req.request_kind));
  select balance into v_new_balance from public.demo_wallets where user_id=v_req.user_id;
  return jsonb_build_object('status',p_decision,'balance_after',v_new_balance);
end;
$function$;
CREATE OR REPLACE FUNCTION public.review_demo_wallet_request(p_request_id uuid, p_decision text, p_reviewer_id uuid, p_review_note text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_request public.demo_wallet_requests%rowtype;
  v_new_balance bigint;
  v_delta bigint;
begin
  if p_decision not in ('approved','rejected') then
    raise exception 'Decision must be approved or rejected';
  end if;
  if p_review_note is not null and length(p_review_note)>500 then
    raise exception 'Review note is too long';
  end if;
  if not exists(select 1 from auth.users
      where id=p_reviewer_id and raw_app_meta_data->>'role'='owner') then
    raise exception 'Reviewer does not have owner role';
  end if;

  select * into v_request from public.demo_wallet_requests
  where id=p_request_id for update;
  if not found then
    raise exception 'Demo request does not exist';
  end if;
  if v_request.status <> 'pending' then
    raise exception 'Demo request has already been reviewed';
  end if;

  if p_decision='rejected' and nullif(btrim(p_review_note),'') is null then raise exception 'Reason for rejection is required';end if;
  if p_decision='approved' and not v_request.instant_credited then
    v_delta := case when v_request.request_kind='demo_credit'
      then v_request.amount else -v_request.amount end;

    update public.demo_wallets
    set balance = balance + v_delta, updated_at=now()
    where user_id=v_request.user_id and balance+v_delta>=0
    returning balance into v_new_balance;
    if not found then
      raise exception 'Demo wallet missing or insufficient coins';
    end if;

    insert into public.demo_wallet_ledger(user_id,request_id,delta,balance_after,reason)
    values(v_request.user_id,v_request.id,v_delta,v_new_balance,'demo_request_approved');
  end if;

  update public.demo_wallet_requests
  set status=p_decision,reviewed_by=p_reviewer_id,reviewed_at=now(),review_note=p_review_note
  where id=p_request_id;

  insert into public.owner_audit_log(actor_id,action,object_type,object_id,details)
  values(p_reviewer_id,'review_demo_request','demo_wallet_request',p_request_id,
         jsonb_build_object('decision',p_decision,'kind',v_request.request_kind,
                            'demo_coins',v_request.amount));
  select balance into v_new_balance from public.demo_wallets where user_id=v_request.user_id;
  return jsonb_build_object('request_id',p_request_id,'status',p_decision,
                            'balance_after',v_new_balance);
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
      where b.user_id=u.id and b.bonus_kind='first_exact_1000_demo_credit') or exists(select 1 from private.play80_instant_credit_lots l where l.user_id=u.id and l.state='pending' and l.bonus=5000),
    'first_bonus_amount',greatest(coalesce((select max(l.bonus) from private.play80_instant_credit_lots l where l.user_id=u.id and l.state='pending'),0),coalesce((select max(b.amount) from public.bonus_transactions b
      where b.user_id=u.id and b.bonus_kind in ('first_exact_1000_demo_credit','first_exact_5000_demo_credit')),0)),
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
CREATE OR REPLACE FUNCTION private.play80_withdrawable_coins(p_user uuid)
 RETURNS bigint
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select case when exists(select 1 from public.demo_wallet_requests q where q.user_id=p_user and q.instant_credited and q.status='pending') then 0 else greatest(0,least(w.balance-w.held_balance,
    case when private.play80_open_turnover(p_user)
      then private.play80_released_coins(p_user)-w.held_balance
      else w.balance-w.held_balance end)) end
  from public.demo_wallets w where w.user_id=p_user;
$function$;
create trigger play80_instant_credit_review after update of status on public.demo_wallet_requests for each row execute function private.play80_instant_credit_review();
