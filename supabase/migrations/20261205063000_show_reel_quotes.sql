-- Round quotes are sampled independently of the wheel outcome.
alter table private.show_sessions add column spot_rates jsonb;
CREATE OR REPLACE FUNCTION public.play80_show_wallet(p_round uuid DEFAULT NULL::uuid, p_spot text DEFAULT NULL::text, p_chip integer DEFAULT NULL::integer, p_key uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 u uuid:=auth.uid(); w public.demo_wallets%rowtype; r private.show_sessions%rowtype;
 rates jsonb; t timestamptz; draw integer; chosen text; boost text; factor integer; mult integer; award integer:=0; op text; accepted boolean:=false;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'Verified account required'; end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 select * into r from private.show_sessions where user_id=u;
 t:=clock_timestamp();
 if r.round_id is not null and t>=r.deadline and not r.settled then
   perform private.play80_settle_show(u);
   select * into r from private.show_sessions where user_id=u;
   select * into w from public.demo_wallets where user_id=u;
 end if;
 if p_spot is null and (r.round_id is null or t>=r.deadline+interval '8 seconds') then
   draw:=private.play80_demo_uniform(100);
   chosen:=case when draw<51 then '1' when draw<81 then '2' when draw<91 then '5' when draw<96 then '10' when draw=96 then 'coin' when draw=97 then 'pachinko' when draw=98 then 'gem' else 'mega' end;
   rates:=jsonb_build_object('1',1,'2',2,'5',5,'10',10,
     'coin',(array[4,6,8,12,16])[1+private.play80_demo_uniform(5)],
     'pachinko',(array[3,6,8,12,18,6,24,4])[1+private.play80_demo_uniform(8)],
     'gem',(array[8,12,18,24,35])[1+private.play80_demo_uniform(5)],
     'mega',(array[40,50,75,100,150,200])[1+private.play80_demo_uniform(6)]);
   boost:=(array['1','2','5','10','coin','pachinko','gem','mega'])[1+private.play80_demo_uniform(8)];
   factor:=(array[1,2,3,5])[1+private.play80_demo_uniform(4)];
   rates:=jsonb_set(rates,array[boost],to_jsonb((rates->>boost)::integer*factor));
   mult:=(rates->>chosen)::integer;
   insert into private.show_sessions(user_id,round_id,deadline,outcome,multiplier,boost_spot,boost_value,spot_rates) values(u,gen_random_uuid(),t+interval '6 seconds',chosen,mult,boost,factor,rates)
   on conflict(user_id) do update set spot_rates=excluded.spot_rates,boost_spot=excluded.boost_spot,boost_value=excluded.boost_value,round_id=excluded.round_id,deadline=excluded.deadline,outcome=excluded.outcome,multiplier=excluded.multiplier,bets='{}',settled=false returning * into r;
 elsif p_spot is not null then
   if p_key is null or p_round is null or p_chip is null or p_chip not in(10,20,25,50,100,200,500,1000) or p_spot not in('1','2','5','10','coin','pachinko','gem','mega') then raise exception 'Invalid bet'; end if;
   op:='show-bet:'||u||':'||p_round||':'||p_key;
   if exists(select 1 from public.wallet_transactions where user_id=u and operation_key=op) then accepted:=true;
   elsif r.round_id=p_round and t<r.deadline and w.balance-w.held_balance>=p_chip then
     update public.demo_wallets set balance=balance-p_chip,updated_at=t where user_id=u returning * into w;
     insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,'demo_arcade_entry',-p_chip,w.balance,op,'PLAY80 Crazy Wheel Show');
     update private.show_sessions set bets=jsonb_set(bets,array[p_spot],to_jsonb(coalesce((bets->>p_spot)::integer,0)+p_chip)) where user_id=u returning * into r;
     accepted:=true;
   end if;
 end if;
 return jsonb_build_object('id',r.round_id,'ms',greatest(0,extract(epoch from (r.deadline-clock_timestamp()))*1000),'settled',r.settled,'boost',r.boost_spot,'factor',r.boost_value,'bets',r.bets,'balance',w.balance,'held_balance',w.held_balance,'accepted',accepted,'spot_rates',case when r.settled then r.spot_rates end,'outcome',case when r.settled then r.outcome end,'multiplier',case when r.settled then r.multiplier end);
end $function$
;
