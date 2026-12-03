create table private.play80_orchard_rounds(
 id uuid primary key,user_id uuid not null references auth.users(id),game text not null,stake integer not null,
 secret integer[] not null, moves integer[] not null, picks integer[] not null default '{}', paid bigint,created_at timestamptz not null default now()
);
create unique index orchard_active on private.play80_orchard_rounds(user_id,game) where paid is null;
alter table private.play80_orchard_rounds enable row level security;
revoke all on private.play80_orchard_rounds from public,anon,authenticated;
create function public.play80_orchard(p_game text,p_action text default 'read',p_id uuid default null,p_stake integer default null,p_step integer default null,p_cell integer default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); w public.demo_wallets%rowtype; r private.play80_orchard_rounds%rowtype; 
 rates integer[]:=array[130,170,230,320,550,1000]; cols integer[]; moves integer[]:='{}'; pos integer[]:=array[0,1,2]; a integer;b integer;tmp integer;i integer;award bigint;depth integer;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'Verified account required';end if;
 if p_game is null or p_game not in ('cups','apples') or p_action is null or p_action not in ('read','start','pick','cash') then raise exception 'Invalid game';end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 if p_action='read' then
 select * into r from private.play80_orchard_rounds where user_id=u and game=p_game order by created_at desc limit 1;
 else
 if p_id is null then raise exception 'Missing round';end if;
 select * into r from private.play80_orchard_rounds where id=p_id and user_id=u and game=p_game;
 if p_action='start' and r.id is null then
 select * into r from private.play80_orchard_rounds where user_id=u and game=p_game and paid is null;
 if r.id is null then
 if p_stake is null or p_stake<1 or w.balance-w.held_balance<p_stake then raise exception 'বেটের পরিমাণ বা ব্যালেন্স দেখুন।';end if;
 if p_game='apples' then select array_agg(private.play80_demo_uniform(3)) into cols from generate_series(1,6);
 else
 for i in 1..6 loop
 a:=private.play80_demo_uniform(3);b:=private.play80_demo_uniform(2);moves:=moves||array[a,b];b:=(a+1+b)%3;
 tmp:=pos[a+1];pos[a+1]:=pos[b+1];pos[b+1]:=tmp;
 end loop;cols:=array[pos[2]];
 end if;
 insert into private.play80_orchard_rounds(id,user_id,game,stake,secret,moves) values(p_id,u,p_game,p_stake,cols,moves) returning * into r;
 update public.demo_wallets set balance=balance-p_stake,updated_at=now() where user_id=u returning * into w;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description) values(u,'demo_arcade_entry',-p_stake,w.balance,'demo-arcade-entry:orchard:'||p_id,p_game);
 end if;
 elsif r.id is null then raise exception 'রাউন্ড পাওয়া যায়নি।';
 elsif r.paid is null and p_action in ('pick','cash') and p_step=cardinality(r.picks) then
 depth:=cardinality(r.picks);
 if p_action='cash' then
 if p_game<>'apples' or depth<1 then raise exception 'আগে একটি আপেল বাছুন।';end if;
 award:=r.stake::bigint*rates[depth]/100;
 else
 if p_cell is null or p_cell not between 0 and 2 then raise exception 'Invalid cell';end if;
 r.picks:=array_append(r.picks,p_cell);
 if p_cell<>r.secret[depth+1] then award:=0;
 elsif p_game='cups' then award:=r.stake::bigint*180/100;
 elsif depth=5 then award:=r.stake::bigint*10;end if;
 end if;
 update private.play80_orchard_rounds set picks=r.picks,paid=award where id=r.id returning * into r;
 if award>0 then
 update public.demo_wallets set balance=balance+award,updated_at=now() where user_id=u returning * into w;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description) values(u,'demo_arcade_win',award,w.balance,'demo-arcade-result:orchard:'||r.id,p_game);
 end if;end if;end if;
 return jsonb_build_object('id',r.id,'stake',r.stake,'picks',r.picks,'moves',r.moves,'paid',r.paid,'balance',w.balance,'held_balance',w.held_balance);
end $$;
revoke all on function public.play80_orchard(text,text,uuid,integer,integer,integer) from public,anon;
grant execute on function public.play80_orchard(text,text,uuid,integer,integer,integer) to authenticated;
