-- Arcade Five v1. One nonredeemable entry per round, serialized by wallet.
create table private.play80_arc5 (
 actor uuid not null references auth.users(id) on delete cascade,
 game int not null check(game between 0 and 4),
 id uuid not null,
 stake bigint not null check(stake in (1,5,10,20,50,100)),
 n int not null default 0, x int not null default 0, y int not null default 0, z int not null default 0,
 q int not null, status text not null default 'live' check(status in ('live','won','lost')),
 started_at timestamptz not null default clock_timestamp(),
 changed_at timestamptz not null default clock_timestamp(),
 primary key(actor,id)
);
create unique index play80_arc5_active on private.play80_arc5(actor,game) where status='live';
create index play80_arc5_latest on private.play80_arc5(actor,game,changed_at desc);
alter table private.play80_arc5 enable row level security;
revoke all on private.play80_arc5 from public,anon,authenticated;

create function public.play80_arc5_v1(p_user uuid,p_game integer,p_kind text,p_id uuid,p_n integer,p_action integer,p_stake bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); w public.demo_wallets%rowtype; r private.play80_arc5%rowtype;
 g integer:=p_game; a integer:=p_action; j integer; b integer; k integer; ch integer; lv integer;
 roll integer; hit integer; token text;
begin
 if u is null or u is distinct from p_user or not exists(
  select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous
   and (banned_until is null or banned_until<=now())
   and coalesce(raw_app_meta_data->>'role','player') in ('player','dsr','owner')
 ) then raise exception 'Verified player required'; end if;
 if g is null or g not between 0 and 4 or p_kind is null or p_kind not in ('read','start','move')
  or (p_kind<>'read' and p_id is null) then raise exception 'Invalid game request';end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 select * into r from private.play80_arc5 where actor=u and game=g order by (status='live') desc,changed_at desc limit 1;
 token:='arc5-v1:'||u||':'||p_id;
 if p_kind='start' and r.status is distinct from 'live' and not exists(select from private.play80_arc5 where actor=u and id=p_id) then
  if p_stake is null or p_stake not in (1,5,10,20,50,100) then raise exception 'Invalid stake';end if;
  if w.balance-w.held_balance<p_stake then return jsonb_build_object('status','low','balance',w.balance-w.held_balance);end if;
  insert into private.play80_arc5(actor,game,id,stake,q) values(u,g,p_id,p_stake,private.play80_demo_uniform(6)) returning * into r;
  update public.demo_wallets set balance=balance-r.stake,updated_at=now() where user_id=u returning * into w;
  insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
   values(u,'demo_arcade_entry',-r.stake,w.balance,'demo-arcade-entry:'||token,'Arcade Five entry · '||(array['Ocean Hunter','Neon Clash','Shark Survival','Robot Battle','Fishing Master'])[g+1]);
 elsif p_kind='move' and r.id=p_id and r.status='live' and r.n=p_n then
  if a is null or a<0 or a>(case when g=0 then 11 when g in(1,3) then 3 else 2 end) then raise exception 'Invalid action';end if;
  roll:=private.play80_demo_uniform(100);hit:=r.q%3+1;
  if g=0 then
   j:=a%3;b:=a/3;
   if b>0 then
    if (r.z & (1<<(b-1)))<>0 then raise exception 'Power already used';end if;
    r.z:=r.z | (1<<(b-1));
   end if;
   if b=3 then r.x:=r.x+3;
   elsif roll < ((array[100,60,30])[j+1]+case when b=1 then 30 else 0 end) then
    r.x:=r.x+(array[1,3,case when r.n>=6 then 6 else 5 end])[j+1]+case when b=2 then 2 else 0 end;
   end if;
  elsif g=2 then
   k:=(array[0,1,2,0,2,1,1,0,2,1,2,0,2,0,1,2,1,0])[r.q*3+a+1];
   if k=0 then r.x:=r.x+1;elsif k=2 then r.y:=r.y+3;elsif roll<40 then r.y:=r.y+2;else r.x:=r.x+3;end if;
  elsif g=4 then
   r.x:=r.x+(array[3,1,0])[a+1];r.y:=greatest(0,r.y+(array[hit,-1,-5])[a+1]);
  else
   ch:=r.z%10;lv:=r.z-ch;
   if (g=1 and a=2) or (g=3 and a=1) then ch:=ch+case when g=1 then 1 else 2 end;
   else
    r.y:=r.y+hit;
    if g=3 and a=2 then
     if lv>0 or ch<2 then raise exception 'Upgrade unavailable';end if;
     lv:=10;ch:=ch-2;
    elsif a=3 then
     if ch<3 then raise exception 'Charge required';end if;
     r.x:=r.x+6+lv/5;ch:=ch-3;
    else
     r.x:=r.x+case when a=0 then 2+lv/5 when roll<60 then 4 else 0 end;ch:=ch+1;
    end if;
   end if;
   r.z:=lv+least(3,ch);
  end if;
  r.n:=r.n+1;r.q:=private.play80_demo_uniform(6);
  if r.y>=(array[99,12,5,12,9])[g+1] then r.status:='lost';
  elsif r.x>=(array[12,12,12,14,14])[g+1] then
   r.status:='won';
   update public.demo_wallets set balance=balance+r.stake*2,updated_at=now() where user_id=u returning * into w;
   insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
    values(u,'demo_arcade_win',r.stake*2,w.balance,'demo-arcade-result:'||token,'Arcade Five win · '||(array['Ocean Hunter','Neon Clash','Shark Survival','Robot Battle','Fishing Master'])[g+1]);
  elsif r.n>=(array[8,10,8,10,10])[g+1] then r.status:='lost';end if;
  update private.play80_arc5 set n=r.n,x=r.x,y=r.y,z=r.z,q=r.q,status=r.status,changed_at=clock_timestamp()
    where actor=u and id=r.id;
 end if;
 if r.id is null then return jsonb_build_object('status','idle','balance',w.balance-w.held_balance);end if;
 return jsonb_build_object('id',r.id,'stake',r.stake,'n',r.n,'x',r.x,'y',r.y,'z',r.z,'q',r.q,'status',r.status,'balance',w.balance-w.held_balance);
end $$;
revoke all on function public.play80_arc5_v1(uuid,integer,text,uuid,integer,integer,bigint) from public,anon,authenticated;
grant execute on function public.play80_arc5_v1(uuid,integer,text,uuid,integer,integer,bigint) to authenticated;
