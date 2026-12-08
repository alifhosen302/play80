-- Owner-only switch for nonredeemable virtual-point transfers.
create function public.play80_owner_transfer_settings() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if not exists(select 1 from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null
 and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now()) and u.raw_app_meta_data->>'role'='owner')
 then raise exception 'Verified Owner required' using errcode='42501';end if;
 return (select jsonb_build_object('enabled',enabled) from private.play80_player_transfer_config where singleton);
end $$;
revoke all on function public.play80_owner_transfer_settings() from public,anon;
grant execute on function public.play80_owner_transfer_settings() to authenticated;
create function public.play80_owner_set_transfer_enabled(p_enabled boolean,p_pin text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare before_enabled boolean;
begin
 perform public.play80_owner_transfer_settings();
 if p_enabled is null then raise exception 'Invalid setting';end if;
 if not private.play80_check_login_pin(p_pin) then return jsonb_build_object('ok',false,'code','pin');end if;
 if p_enabled and not exists(select 1 from private.play80_turnover_settings where singleton and withdrawal_guard_enabled)
 then return jsonb_build_object('ok',false,'code','turnover_guard');end if;
 select enabled into strict before_enabled from private.play80_player_transfer_config where singleton for update;
 update private.play80_player_transfer_config set enabled=p_enabled where singleton;
 if before_enabled is distinct from p_enabled then
 insert into public.owner_audit_log(actor_id,action,object_type,details)
 values(auth.uid(),'player_transfer_switch','virtual_coin_settings',jsonb_build_object('old',before_enabled,'enabled',p_enabled));
 end if;
 return jsonb_build_object('ok',true,'enabled',p_enabled);
end $$;
revoke all on function public.play80_owner_set_transfer_enabled(boolean,text) from public,anon;
grant execute on function public.play80_owner_set_transfer_enabled(boolean,text) to authenticated;
-- Serialize new transfer admission with the switch. No debit can start after OFF commits.
create function private.play80_transfer_switch_guard() returns trigger
language plpgsql security definer set search_path='' as $$
declare allowed boolean;
begin
 select enabled into allowed from private.play80_player_transfer_config where singleton for share;
 if not coalesce(allowed,false) then raise exception 'PLAY80_TRANSFER_DISABLED';end if;
 return new;
end $$;
revoke all on function private.play80_transfer_switch_guard() from public,anon,authenticated;
create trigger play80_transfer_switch_guard before insert on private.play80_player_transfers
for each row execute function private.play80_transfer_switch_guard();