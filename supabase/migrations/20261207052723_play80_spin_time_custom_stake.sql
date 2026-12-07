-- Expand selectable virtual-point stakes within the previous maximum; preserve all existing rounds.
alter table private.play80_demo_spin_rounds add constraint play80_demo_spin_rounds_stake_range check(stake between 1 and 1000);
alter table private.play80_demo_spin_rounds drop constraint play80_demo_spin_rounds_stake_check;
CREATE OR REPLACE FUNCTION public.play80_timed_spin(p_action text DEFAULT 'read'::text, p_round uuid DEFAULT NULL::uuid, p_stake integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); r private.spin_time_live%rowtype; w public.demo_wallets%rowtype;
 t timestamptz; idx integer; pay bigint; phase text;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and
 (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','dsr','owner')) then raise exception 'Sign in required'; end if;
 if p_action is null or p_action not in ('read','bet','next') then raise exception 'Invalid action'; end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 perform private.spin_time_finish(u);
 select * into r from private.spin_time_live where user_id=u;
 t:=clock_timestamp();
 if (r.id is null and p_action='read') or (p_action='next' and r.settled and p_round=r.id) then
   insert into private.spin_time_live(user_id,id,closes,sector)
   values(u,gen_random_uuid(),t+interval '6 seconds',private.play80_demo_uniform(10))
   on conflict(user_id) do update set id=excluded.id,closes=excluded.closes,sector=excluded.sector,stake=0,reward=0,settled=false returning * into r;
 end if;
 if p_action='bet' then
   if p_round is distinct from r.id or r.id is null or p_stake is null or p_stake not between 1 and 1000 then raise exception 'এই বেট গ্রহণ করা যায়নি'; end if;
   if r.stake>0 then
     if r.stake<>p_stake then raise exception 'এই রাউন্ডে বেট দেওয়া হয়েছে'; end if;
   else
     if t>=r.closes then raise exception 'বেটের সময় শেষ'; end if;
     if w.balance-w.held_balance<p_stake then raise exception 'পর্যাপ্ত কয়েন নেই'; end if;
     select d.sector,d.reward into idx,pay from private.spin_time_draw(u,p_stake) d;
     update private.spin_time_live set stake=p_stake,sector=idx,reward=pay where user_id=u returning * into r;
     update public.demo_wallets set held_balance=held_balance+p_stake,updated_at=t where user_id=u;
     insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,'demo_spin_entry',-p_stake,w.balance-w.held_balance-p_stake,'demo-spin-entry:'||u||':'||r.id,'Spin Time bet');
   end if;
 end if;
 select * into strict w from public.demo_wallets where user_id=u;
 phase:=case when r.settled then 'result' when t>=r.closes then 'spin' else 'bet' end;
 return jsonb_build_object('id',r.id,'phase',phase,'stake',r.stake,'balance',w.balance-w.held_balance,
 'ms',greatest(0,extract(epoch from ((case when phase='spin' then r.closes+interval '4.5 seconds' else r.closes end)-t))*1000),
 'sector',case when phase<>'bet' then r.sector end,'reward',case when r.settled then r.reward end);
end $function$;
