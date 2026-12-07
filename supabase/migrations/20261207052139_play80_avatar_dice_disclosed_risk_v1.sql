-- Disclosed risk lesson for nonredeemable demo coins only. Never enable cash redemption.
-- Existing accepted rounds retain their original outcome and payout rules.
alter table private.avatar_dice_sessions add column risk_rules_v1 boolean not null default false,
 add column risk_completed integer not null default 0 check(risk_completed between 0 and 50),
 add column risk_scripted boolean not null default false;
CREATE OR REPLACE FUNCTION private.play80_settle_avatar_dice(u uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r private.avatar_dice_sessions%rowtype; w public.demo_wallets%rowtype; award bigint; t timestamptz:=clock_timestamp(); selected integer; choices integer[]; pair integer; a integer; b integer; result text;
begin
 select * into strict w from public.demo_wallets where user_id=u for update;
 select * into r from private.avatar_dice_sessions where user_id=u;
 if r.round_id is not null and t>=r.deadline and not r.settled then
   if r.risk_rules_v1 then
     select count(*) into selected from jsonb_object_keys(r.bets);
     if r.risk_completed<50 and selected in (1,2) then
       select array_agg((x-1)*6+y-1 order by x,y) into choices from generate_series(1,6) x cross join generate_series(1,6) y
       where (selected=1 and r.bets?'low' and x+y>7)
          or (selected=1 and r.bets?'high' and x+y<7)
          or ((selected=2 or selected=1 and r.bets?'seven') and not(r.bets?(case when x+y<7 then 'low' when x+y=7 then 'seven' else 'high' end)));
       pair:=choices[1+private.play80_demo_uniform(cardinality(choices))];
       a:=pair/6+1;b:=pair%6+1;result:=case when a+b<7 then 'low' when a+b=7 then 'seven' else 'high' end;
       update private.avatar_dice_sessions set face_a=a,face_b=b,outcome=result,multiplier=case when result='seven' then 5 else 2 end,risk_scripted=true where user_id=u returning * into r;
     end if;
     if selected>0 then
       update private.avatar_dice_sessions set risk_completed=least(50,risk_completed+1) where user_id=u returning * into r;
     end if;
   end if;
   award:=floor(coalesce((r.bets->>r.outcome)::bigint,0)*private.play80_avatar_dice_rate(r))::bigint;
   if award>0 then
     update public.demo_wallets set balance=balance+award,updated_at=t where user_id=u returning * into w;
     insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,'demo_arcade_win',award,w.balance,'show-win:'||r.round_id,'PLAY80 Avatar Dice');
   end if;
   update private.avatar_dice_sessions set settled=true where user_id=u returning * into r;
 end if;
end $function$;
CREATE FUNCTION private.play80_avatar_dice_versioned(p_risk boolean,p_round uuid,p_spot text,p_chip integer,p_key uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 u uuid:=auth.uid(); w public.demo_wallets%rowtype; r private.avatar_dice_sessions%rowtype;
 t timestamptz; pos integer; nseven integer; is_seven boolean; a integer; b integer; prev jsonb; chosen text; mult integer; award bigint:=0; op text; accepted boolean:=false;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'Verified account required'; end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 select * into r from private.avatar_dice_sessions where user_id=u;
 t:=clock_timestamp();
 if not p_risk and r.risk_rules_v1 and not r.settled and t<r.deadline then raise exception 'Updated disclosed rules required for this round';end if;
 if r.round_id is not null and t>=r.deadline and not r.settled then
   perform private.play80_settle_avatar_dice(u);
   select * into r from private.avatar_dice_sessions where user_id=u;
   select * into w from public.demo_wallets where user_id=u;
 end if;
 if p_spot is null and (r.round_id is null or r.settled) then
   if p_risk then
     pos:=coalesce(r.position,0);nseven:=coalesce(r.sevens,0);a:=1+private.play80_demo_uniform(6);b:=1+private.play80_demo_uniform(6);is_seven:=a+b=7;
   else
   pos:=coalesce(r.position,0)%100+1;
   nseven:=case when pos=1 then 0 else r.sevens end;
   is_seven:=private.play80_demo_uniform(101-pos)<15-nseven;
   a:=1+private.play80_demo_uniform(6);
   if is_seven then b:=7-a;
   else b:=1+private.play80_demo_uniform(5); if b>=7-a then b:=b+1; end if;
   end if;
   end if;
   chosen:=case when a+b<7 then 'low' when a+b=7 then 'seven' else 'high' end;
   mult:=case when is_seven then 5 else 2 end;
   if r.round_id is not null then prev:=jsonb_build_object('id',r.round_id,'a',r.face_a,'b',r.face_b,'won',floor(coalesce((r.bets->>r.outcome)::bigint,0)*private.play80_avatar_dice_rate(r))::bigint,'scripted',r.risk_scripted); end if;
   insert into private.avatar_dice_sessions(user_id,round_id,deadline,outcome,multiplier,position,sevens,face_a,face_b,previous,use_rounded_payout,risk_rules_v1)
   values(u,gen_random_uuid(),t+interval '6 seconds',chosen,mult,pos,nseven+case when p_risk then 0 else is_seven::int end,a,b,prev,true,p_risk)
   on conflict(user_id) do update set round_id=excluded.round_id,deadline=excluded.deadline,outcome=excluded.outcome,multiplier=excluded.multiplier,position=excluded.position,sevens=excluded.sevens,face_a=excluded.face_a,face_b=excluded.face_b,previous=excluded.previous,bets='{}',settled=false,use_rounded_payout=true,risk_rules_v1=p_risk,risk_scripted=false returning * into r;
 elsif p_spot is not null then
   if p_key is null or p_round is null or p_chip is null or p_chip<1 or p_spot not in('low','seven','high') then raise exception 'Invalid bet'; end if;
   op:='show-bet:'||u||':'||p_round||':'||p_key;
   if exists(select 1 from public.wallet_transactions where user_id=u and operation_key=op) then accepted:=true;
   elsif r.round_id=p_round and t<r.deadline and w.balance-w.held_balance>=p_chip then
     update public.demo_wallets set balance=balance-p_chip,updated_at=t where user_id=u returning * into w;
     insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,'demo_arcade_entry',-p_chip,w.balance,op,'PLAY80 Avatar Dice');
     update private.avatar_dice_sessions set bets=jsonb_set(bets,array[p_spot],to_jsonb(coalesce((bets->>p_spot)::bigint,0)+p_chip)) where user_id=u returning * into r;
     accepted:=true;
   end if;
 end if;
 return jsonb_build_object('id',r.round_id,'ms',greatest(0,extract(epoch from (r.deadline-clock_timestamp()))*1000),'settled',r.settled,'previous',r.previous,'bets',r.bets,'balance',w.balance,'held_balance',w.held_balance,'accepted',accepted,'intro_remaining',case when p_risk then 50-coalesce(r.risk_completed,0) end,'outcome',case when r.settled then r.outcome end,'multiplier',case when r.settled then private.play80_avatar_dice_rate(r) end);
end $function$;
revoke all on function private.play80_avatar_dice_versioned(boolean,uuid,text,integer,uuid) from public,anon,authenticated;
-- Legacy callers retain the old rules. The new overload requires explicit acknowledgement.
create or replace function public.play80_avatar_dice(p_round uuid default null,p_spot text default null,p_chip integer default null,p_key uuid default null)
returns jsonb language sql security definer set search_path='' as $$
 select private.play80_avatar_dice_versioned(false,p_round,p_spot,p_chip,p_key);
$$;
create function public.play80_avatar_dice(p_ack boolean,p_round uuid default null,p_spot text default null,p_chip integer default null,p_key uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if p_ack is distinct from true then raise exception 'Accept the disclosed Avatar Dice rules first';end if;
 return private.play80_avatar_dice_versioned(true,p_round,p_spot,p_chip,p_key);
end $$;
revoke all on function public.play80_avatar_dice(boolean,uuid,text,integer,uuid) from public,anon;
grant execute on function public.play80_avatar_dice(boolean,uuid,text,integer,uuid) to authenticated;
