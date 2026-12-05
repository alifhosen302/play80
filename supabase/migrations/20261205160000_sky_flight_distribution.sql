-- Exact shuffled blocks per player, including rounds without a stake.
create table private.flight_multiplier_blocks(
 user_id uuid primary key references auth.users(id) on delete cascade,
 remaining integer[] not null
);
alter table private.flight_multiplier_blocks enable row level security;
revoke all on private.flight_multiplier_blocks from public,anon,authenticated;
alter table private.flight_sessions add column locked_rate integer,
 add column defer_award boolean not null default false;

-- The caller already holds this player's wallet lock.
create function private.play80_flight_draw(u uuid)
returns integer language plpgsql set search_path='' as $$
declare counts integer[]; total integer; draw integer; i integer; offset_cents integer;
begin
 select remaining into counts from private.flight_multiplier_blocks where user_id=u;
 select sum(n)::integer into total from unnest(counts) as v(n);
 if coalesce(total,0)=0 then counts:=array[10,35,33,15,7]; total:=100; end if;
 draw:=private.play80_demo_uniform(total);
 for band in 1..5 loop
   draw:=draw-counts[band];
   if draw<0 then i:=band; exit; end if;
 end loop;
 counts[i]:=counts[i]-1;
 insert into private.flight_multiplier_blocks values(u,counts)
 on conflict(user_id) do update set remaining=excluded.remaining;
 if i=1 then
   -- An unbiased sample of 0..1899, using the existing byte-based RNG.
   offset_cents:=100*private.play80_demo_uniform(19)+private.play80_demo_uniform(100);
   return 201+offset_cents;
 end if;
 return case i
   when 2 then 1+private.play80_demo_uniform(99)
   when 3 then 150+private.play80_demo_uniform(50)
   when 4 then 116+private.play80_demo_uniform(34)
   else 101+private.play80_demo_uniform(14)
 end;
end $$;
revoke all on function private.play80_flight_draw(uuid) from public,anon,authenticated;
create or replace function private.play80_flight_settle(u uuid, manual_id uuid default null) returns void
language plpgsql security definer set search_path='' as $$
declare r private.flight_sessions%rowtype; t timestamptz; rate integer; award bigint; bal bigint;
begin
 perform 1 from public.demo_wallets where user_id=u for update;
 select * into r from private.flight_sessions where user_id=u;
 t:=clock_timestamp();
 if r.stake is null or r.stake=0 or r.paid is not null or t<r.launch then return; end if;
 if r.locked_rate is not null then rate:=r.locked_rate;
 elsif r.auto_cents is not null and r.auto_cents<r.crash_cents and t>=r.launch+ln(r.auto_cents/100.0)::double precision*interval '6.5 seconds' then
   rate:=r.auto_cents;
 elsif t>=r.crash_at then rate:=0;
 elsif manual_id=r.id then
   rate:=least(r.crash_cents-1,floor(100*exp(extract(epoch from (t-r.launch))/6.5))::integer);
 else return;
 end if;
 if r.locked_rate is null then
   update private.flight_sessions set locked_rate=rate where user_id=u;
 end if;
 -- Existing in-flight rows keep their original contract during rollout.
 if r.defer_award and t<r.crash_at+interval '350 milliseconds' then return; end if;
 award:=floor(r.stake::numeric*rate/100)::bigint;
 update private.flight_sessions set paid=award where user_id=u;
 if award>0 then
   update public.demo_wallets set balance=balance+award,updated_at=t where user_id=u returning balance into bal;
   insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
   values(u,'demo_arcade_win',award,bal,'demo-arcade-result:flight:'||r.id,'Sky Flight cash out');
 end if;
end $$;
revoke all on function private.play80_flight_settle(uuid,uuid) from public,anon,authenticated;

create or replace function public.play80_flight_wallet(p_action text default 'read',p_id uuid default null,p_stake bigint default null,p_auto integer default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); w public.demo_wallets%rowtype; r private.flight_sessions%rowtype;
 t timestamptz; c integer; phase text; mult integer;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'Verified account required'; end if;
 if p_action is null or p_action not in ('read','bet','cash') then raise exception 'Invalid action'; end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 perform private.play80_flight_settle(u,case when p_action='cash' then p_id end);
 select * into r from private.flight_sessions where user_id=u;
 t:=clock_timestamp();
 if p_action='read' and (r.id is null or t>=r.crash_at+interval '2 seconds') then
   c:=private.play80_flight_draw(u);
   insert into private.flight_sessions(user_id,id,launch,crash_at,crash_cents,defer_award)
   values(u,gen_random_uuid(),t+interval '6 seconds',t+interval '6 seconds'+ln(greatest(c,100)/100.0)::double precision*interval '6.5 seconds',c,true)
   on conflict(user_id) do update set id=excluded.id,launch=excluded.launch,crash_at=excluded.crash_at,crash_cents=excluded.crash_cents,
   best=greatest(private.flight_sessions.best,private.flight_sessions.crash_cents),last_result=private.flight_sessions.crash_cents,
   stake=0,auto_cents=null,paid=null,locked_rate=null,defer_award=true returning * into r;
 elsif p_action='bet' then
   if p_id is distinct from r.id or p_id is null then raise exception 'রাউন্ড শেষ হয়েছে।'; end if;
   if r.stake=0 then
     if t>=r.launch then raise exception 'বেটের সময় শেষ।'; end if;
     if p_stake is null or p_stake<10 or p_stake>9007199254740991/30 or (p_auto is not null and p_auto>2100) then raise exception 'বেট বা গুণক সঠিক নয়।'; end if;
     if p_stake>w.balance-w.held_balance then raise exception 'ওয়ালেটে যথেষ্ট কয়েন নেই।'; end if;
     update public.demo_wallets set balance=balance-p_stake,updated_at=t where user_id=u returning * into w;
     insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,'demo_arcade_entry',-p_stake,w.balance,'demo-arcade-entry:flight:'||r.id,'Sky Flight bet');
     update private.flight_sessions set stake=p_stake,auto_cents=case when p_auto is not null then greatest(115,p_auto) end where user_id=u returning * into r;
   end if;
 end if;
 select * into w from public.demo_wallets where user_id=u;
 phase:=case when t<r.launch then 'betting' when t<r.crash_at then 'flying' else 'crashed' end;
 mult:=case phase when 'crashed' then r.crash_cents when 'flying' then least(r.crash_cents-1,floor(100*exp(extract(epoch from(t-r.launch))/6.5))::integer) else 100 end;
 return jsonb_build_object('id',r.id,'phase',phase,'elapsed_ms',extract(epoch from(t-r.launch))*1000,'cents',mult,
 'stake',r.stake,'cash_pending',r.locked_rate>0 and r.paid is null,'paid',r.paid,'best',greatest(r.best,case when phase='crashed' then mult else 100 end),
 'last',case when phase='crashed' then mult else r.last_result end,'balance',w.balance,'held_balance',w.held_balance);
end $$;
revoke all on function public.play80_flight_wallet(text,uuid,bigint,integer) from public,anon;
grant execute on function public.play80_flight_wallet(text,uuid,bigint,integer) to authenticated;

CREATE OR REPLACE FUNCTION public.play80_flight_tap(p_key uuid, p_action text DEFAULT 'read'::text, p_id uuid DEFAULT NULL::uuid, p_stake bigint DEFAULT NULL::bigint, p_auto integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); w public.demo_wallets%rowtype; r private.flight_sessions%rowtype;
 t timestamptz; c integer; phase text; mult integer;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'Verified account required'; end if;
 if p_action is null or p_action not in ('read','bet','cash') then raise exception 'Invalid action'; end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 perform private.play80_flight_settle(u,case when p_action='cash' then p_id end);
 select * into r from private.flight_sessions where user_id=u;
 t:=clock_timestamp();
 if p_action='read' and (r.id is null or t>=r.crash_at+interval '2 seconds') then
   c:=private.play80_flight_draw(u);
   insert into private.flight_sessions(user_id,id,launch,crash_at,crash_cents,defer_award)
   values(u,gen_random_uuid(),t+interval '6 seconds',t+interval '6 seconds'+ln(greatest(c,100)/100.0)::double precision*interval '6.5 seconds',c,true)
   on conflict(user_id) do update set id=excluded.id,launch=excluded.launch,crash_at=excluded.crash_at,crash_cents=excluded.crash_cents,
   best=greatest(private.flight_sessions.best,private.flight_sessions.crash_cents),last_result=private.flight_sessions.crash_cents,
   stake=0,auto_cents=null,paid=null,locked_rate=null,defer_award=true returning * into r;
 elsif p_action='bet' then
   if p_id is distinct from r.id or p_id is null then raise exception 'রাউন্ড শেষ হয়েছে।'; end if;
   if p_key is null then raise exception 'Missing tap';end if;
   if not exists(select 1 from public.wallet_transactions where user_id=u and operation_key='flight-tap:'||r.id||':'||p_key) then
     if t>=r.launch then raise exception 'বেটের সময় শেষ।'; end if;
     if p_stake is null or p_stake<10 or p_stake>9007199254740991/30 or (p_auto is not null and p_auto>2100) then raise exception 'বেট বা গুণক সঠিক নয়।'; end if;
     if r.stake+p_stake>9007199254740991/30 or p_stake>w.balance-w.held_balance then raise exception 'ওয়ালেটে যথেষ্ট কয়েন নেই।'; end if;
     update public.demo_wallets set balance=balance-p_stake,updated_at=t where user_id=u returning * into w;
     insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,'demo_arcade_entry',-p_stake,w.balance,'flight-tap:'||r.id||':'||p_key,'Sky Flight bet');
     update private.flight_sessions set stake=stake+p_stake,auto_cents=case when stake=0 then case when p_auto is not null then greatest(115,p_auto) end else auto_cents end where user_id=u returning * into r;
   end if;
 end if;
 select * into w from public.demo_wallets where user_id=u;
 phase:=case when t<r.launch then 'betting' when t<r.crash_at then 'flying' else 'crashed' end;
 mult:=case phase when 'crashed' then r.crash_cents when 'flying' then least(r.crash_cents-1,floor(100*exp(extract(epoch from(t-r.launch))/6.5))::integer) else 100 end;
 return jsonb_build_object('id',r.id,'phase',phase,'elapsed_ms',extract(epoch from(t-r.launch))*1000,'cents',mult,
 'stake',r.stake,'cash_pending',r.locked_rate>0 and r.paid is null,'paid',r.paid,'best',greatest(r.best,case when phase='crashed' then mult else 100 end),
 'last',case when phase='crashed' then mult else r.last_result end,'balance',w.balance,'held_balance',w.held_balance);
end $function$
;
revoke all on function public.play80_flight_tap(uuid,text,uuid,bigint,integer) from public,anon;grant execute on function public.play80_flight_tap(uuid,text,uuid,bigint,integer) to authenticated;

