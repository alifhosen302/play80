create table private.avatar_dice_sessions (
 user_id uuid primary key references auth.users(id), round_id uuid not null,
 deadline timestamptz not null, bets jsonb not null default '{}',
 position integer not null, sevens integer not null, face_a integer not null, face_b integer not null, previous jsonb, outcome text not null, multiplier integer not null, settled boolean not null default false
);
alter table private.avatar_dice_sessions enable row level security;
revoke all on private.avatar_dice_sessions from public,anon,authenticated;

create function private.play80_settle_avatar_dice(u uuid) returns void language plpgsql security definer set search_path='' as $$
declare r private.avatar_dice_sessions%rowtype; w public.demo_wallets%rowtype; award bigint; t timestamptz:=clock_timestamp();
begin
 select * into strict w from public.demo_wallets where user_id=u for update;
 select * into r from private.avatar_dice_sessions where user_id=u;
 if r.round_id is not null and t>=r.deadline and not r.settled then
   award:=coalesce((r.bets->>r.outcome)::bigint,0)*r.multiplier;
   if award>0 then
     update public.demo_wallets set balance=balance+award,updated_at=t where user_id=u returning * into w;
     insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,'demo_arcade_win',award,w.balance,'show-win:'||r.round_id,'PLAY80 Avatar Dice');
   end if;
   update private.avatar_dice_sessions set settled=true where user_id=u returning * into r;
 end if;
end $$;
revoke all on function private.play80_settle_avatar_dice(uuid) from public,anon,authenticated;
create index avatar_dice_due on private.avatar_dice_sessions(deadline) where not settled;

create function public.play80_avatar_dice(p_round uuid default null,p_spot text default null,p_chip integer default null,p_key uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); w public.demo_wallets%rowtype; r private.avatar_dice_sessions%rowtype;
 t timestamptz; pos integer; nseven integer; is_seven boolean; a integer; b integer; prev jsonb; chosen text; mult integer; award bigint:=0; op text; accepted boolean:=false;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'Verified account required'; end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 select * into r from private.avatar_dice_sessions where user_id=u;
 t:=clock_timestamp();
 if r.round_id is not null and t>=r.deadline and not r.settled then
   perform private.play80_settle_avatar_dice(u);
   select * into r from private.avatar_dice_sessions where user_id=u;
   select * into w from public.demo_wallets where user_id=u;
 end if;
 if p_spot is null and (r.round_id is null or r.settled) then
   pos:=coalesce(r.position,0)%100+1;
   nseven:=case when pos=1 then 0 else r.sevens end;
   is_seven:=private.play80_demo_uniform(101-pos)<15-nseven;
   a:=1+private.play80_demo_uniform(6);
   if is_seven then b:=7-a;
   else b:=1+private.play80_demo_uniform(5); if b>=7-a then b:=b+1; end if;
   end if;
   chosen:=case when a+b<7 then 'low' when a+b=7 then 'seven' else 'high' end;
   mult:=case when is_seven then 5 else 2 end;
   if r.round_id is not null then prev:=jsonb_build_object('id',r.round_id,'a',r.face_a,'b',r.face_b,'won',coalesce((r.bets->>r.outcome)::bigint,0)*r.multiplier); end if;
   insert into private.avatar_dice_sessions(user_id,round_id,deadline,outcome,multiplier,position,sevens,face_a,face_b,previous)
   values(u,gen_random_uuid(),t+interval '6 seconds',chosen,mult,pos,nseven+is_seven::int,a,b,prev)
   on conflict(user_id) do update set round_id=excluded.round_id,deadline=excluded.deadline,outcome=excluded.outcome,multiplier=excluded.multiplier,position=excluded.position,sevens=excluded.sevens,face_a=excluded.face_a,face_b=excluded.face_b,previous=excluded.previous,bets='{}',settled=false returning * into r;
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
 return jsonb_build_object('id',r.round_id,'ms',greatest(0,extract(epoch from (r.deadline-clock_timestamp()))*1000),'settled',r.settled,'previous',r.previous,'bets',r.bets,'balance',w.balance,'held_balance',w.held_balance,'accepted',accepted,'outcome',case when r.settled then r.outcome end,'multiplier',case when r.settled then r.multiplier end);
end $$;
revoke all on function public.play80_avatar_dice(uuid,text,integer,uuid) from public,anon;
grant execute on function public.play80_avatar_dice(uuid,text,integer,uuid) to authenticated;
-- Also finish accepted bets if the phone disconnects after placing them.
do $$ begin
 if exists(select 1 from pg_extension where extname='pg_cron') then
   perform cron.schedule('play80-settle-avatar-dice','* * * * *','select private.play80_settle_avatar_dice(user_id) from private.avatar_dice_sessions where not settled and bets <> ''{}''::jsonb and deadline<=now() order by user_id');
 end if;
end $$;
