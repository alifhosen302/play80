-- Scratch Path v1: explicitly disclosed scripted demonstration losses with nonredeemable coins only.
-- Existing scratch/scratch25 rounds and other game RPCs remain untouched.
create table private.play80_scratch_visits(
 user_id uuid primary key references auth.users(id),
 visit_id uuid not null,
 started integer not null default 0 check(started>=0)
);
alter table private.play80_scratch_visits enable row level security;
revoke all on private.play80_scratch_visits from public,anon,authenticated;
create function public.play80_scratch_path(p_visit uuid,p_action text default 'read',p_id uuid default null,p_stake integer default null,p_step integer default null,p_cell integer default null,p_intro_ack boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $function$
declare u uuid:=auth.uid(); w public.demo_wallets%rowtype; r private.play80_orchard_rounds%rowtype;
 v_started integer; depth integer; award bigint; cols integer[]; legacy_game text; rates integer[]:=array[130,170,230,320,500];
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'Verified account required';end if;
 if p_visit is null or p_action is null or p_action not in ('read','start','pick','cash') then raise exception 'Invalid action';end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 if p_action in ('read','start') then
  select game into legacy_game from private.play80_orchard_rounds where user_id=u and game in ('scratch','scratch25') and paid is null order by created_at limit 1;
  if legacy_game is not null then return jsonb_build_object('legacy_game',legacy_game,'balance',w.balance,'held_balance',w.held_balance);end if;
  insert into private.play80_scratch_visits(user_id,visit_id) values(u,p_visit)
  on conflict(user_id) do update set visit_id=excluded.visit_id,started=0 where private.play80_scratch_visits.visit_id<>excluded.visit_id;
 end if;
 select started into v_started from private.play80_scratch_visits where user_id=u and visit_id=p_visit;
 if v_started is null then raise exception 'Reopen the game to continue';end if;
 if p_action='read' then
  select * into r from private.play80_orchard_rounds where user_id=u and game='scratchpath' and paid is null order by created_at limit 1;
 elsif p_action='start' then
  if p_id is null or p_intro_ack is distinct from true then raise exception 'Read and accept the disclosed game rules';end if;
  select * into r from private.play80_orchard_rounds where id=p_id and user_id=u and game='scratchpath';
  if r.id is null then
   select * into r from private.play80_orchard_rounds where user_id=u and game='scratchpath' and paid is null order by created_at limit 1;
  end if;
  if r.id is null then
   if p_stake is null or p_stake<1 or p_stake>1000000 or w.balance-w.held_balance<p_stake then raise exception 'Invalid stake or insufficient demo coins';end if;
   if v_started<3 then cols:=array_fill(-1,array[5]);else select array_agg(private.play80_demo_uniform(5)) into cols from generate_series(1,5);end if;
   insert into private.play80_orchard_rounds(id,user_id,game,stake,secret,moves) values(p_id,u,'scratchpath',p_stake,cols,'{}') returning * into r;
   update private.play80_scratch_visits set started=started+1 where user_id=u returning started into v_started;
   update public.demo_wallets set balance=balance-p_stake,updated_at=now() where user_id=u returning * into w;
   insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description) values(u,'demo_arcade_entry',-p_stake,w.balance,'demo-arcade-entry:orchard:'||r.id,'scratchpath');
  end if;
 else
  select * into r from private.play80_orchard_rounds where id=p_id and user_id=u and game='scratchpath';
  if r.id is null then raise exception 'Round not found';end if;
  if r.paid is null then
   depth:=cardinality(r.picks);
   if p_step is distinct from depth then raise exception 'Stale row; refresh the round';end if;
   if p_action='cash' then
    if depth<1 or depth>5 then raise exception 'Open a safe cell first';end if;
    award:=r.stake::bigint*rates[depth]/100;
   else
    if depth>=5 or p_cell is null or p_cell not between 0 and 4 then raise exception 'Choose one cell in the active row';end if;
    r.picks:=array_append(r.picks,p_cell);
    if p_cell<>r.secret[depth+1] then award:=0;elsif depth=4 then award:=r.stake::bigint*rates[5]/100;end if;
   end if;
   update private.play80_orchard_rounds set picks=r.picks,paid=award where id=r.id returning * into r;
   if award>0 then
    update public.demo_wallets set balance=balance+award,updated_at=now() where user_id=u returning * into w;
    insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description) values(u,'demo_arcade_win',award,w.balance,'demo-arcade-result:orchard:'||r.id,'scratchpath');
   end if;
  end if;
 end if;
 return jsonb_build_object('id',r.id,'stake',r.stake,'picks',coalesce(r.picks,'{}'::integer[]),'paid',r.paid,'intro_remaining',greatest(0,3-v_started),'scripted',coalesce(r.secret[1]=-1,false),'balance',w.balance,'held_balance',w.held_balance,
 'symbols',coalesce((select jsonb_object_agg((5*(n-1)+r.picks[n])::text,case when r.picks[n]=r.secret[n] then 'star' else 'bomb' end) from generate_subscripts(r.picks,1) n),'{}'::jsonb));
end $function$;
revoke all on function public.play80_scratch_path(uuid,text,uuid,integer,integer,integer,boolean) from public,anon;
grant execute on function public.play80_scratch_path(uuid,text,uuid,integer,integer,integer,boolean) to authenticated;
