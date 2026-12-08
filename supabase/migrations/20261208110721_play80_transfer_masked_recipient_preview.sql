-- Selected recipient identity only; do not expose login emails to other players.
create function public.play80_transfer_recipient_preview(p_username text) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid(); result jsonb;
begin
 if not private.play80_is_transfer_player(actor) then raise exception 'Verified player required'; end if;
 if not exists(select 1 from private.play80_player_transfer_config where singleton and enabled) then return null; end if;
 if p_username is null or btrim(p_username) !~ '^[a-zA-Z0-9_]{3,24}$' then return null; end if;
 select jsonb_build_object('username',p.username,'email_masked',case when u.email is not null and position('@' in u.email)>1 then left(u.email,1)||'***@***' else null end)
 into result from public.profiles p join auth.users u on u.id=p.id join public.demo_wallets w on w.user_id=p.id
 where p.id<>actor and lower(p.username)=lower(btrim(p_username)) and private.play80_is_transfer_player(p.id);
 return result;
end $$;
revoke all on function public.play80_transfer_recipient_preview(text) from public,anon;
grant execute on function public.play80_transfer_recipient_preview(text) to authenticated;