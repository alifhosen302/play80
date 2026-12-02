CREATE OR REPLACE FUNCTION private.play80_turnover_on_entry()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare item record;
declare remaining_win bigint := new.delta;
declare applied bigint;
begin
  if new.transaction_type not in ('tournament_reward','bot_arena_win','demo_spin_win','demo_arcade_win') or remaining_win<=0 then return new; end if;
  -- A returned stake is not a win. Derive the profit from the paired server entry.
  if new.transaction_type in ('bot_arena_win','demo_spin_win','demo_arcade_win') then
    if new.transaction_type='demo_arcade_win' and new.operation_key like 'show-win:%' then
      select greatest(0,new.delta+coalesce(sum(e.delta),0)) into remaining_win
      from public.wallet_transactions e
      where e.user_id=new.user_id and e.transaction_type='demo_arcade_entry'
        and e.operation_key like 'show-bet:'||new.user_id||':'||substr(new.operation_key,10)||':%';
    else
    select greatest(0,new.delta+e.delta) into remaining_win
      from public.wallet_transactions e
      where e.user_id=new.user_id and e.operation_key=case new.transaction_type
        when 'bot_arena_win' then replace(new.operation_key,'bot-result:','bot-entry:')
        when 'demo_spin_win' then replace(new.operation_key,'demo-spin-result:','demo-spin-entry:')
        else replace(new.operation_key,'demo-arcade-result:','demo-arcade-entry:') end
      and e.delta<0;
    end if;
    if coalesce(remaining_win,0)<=0 then return new; end if;
  end if;
  for item in
    select source,source_key,required-completed as remaining
    from private.play80_turnover_items where user_id=new.user_id and completed<required and voided_at is null
    order by created_at desc,source_key desc,source desc for update
  loop
    applied:=least(remaining_win,item.remaining);
    update private.play80_turnover_items set completed=completed+applied
    where source=item.source and source_key=item.source_key;
    remaining_win:=remaining_win-applied;
    exit when remaining_win=0;
  end loop;
  if remaining_win>0 then
  select least(remaining_win, required-completed) into applied
  from public.turnover_records where user_id=new.user_id and completed<required and closed_at is null for update;
  if found then
    update public.turnover_records set completed=completed+applied,updated_at=now()
    where user_id=new.user_id;
    remaining_win:=remaining_win-applied;

  end if;
  end if;
  return new;
end;
$function$
;
