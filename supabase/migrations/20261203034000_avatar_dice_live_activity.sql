create function public.play80_dice_activity() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_array(coalesce(sum((bets->>'low')::bigint),0),coalesce(sum((bets->>'seven')::bigint),0),coalesce(sum((bets->>'high')::bigint),0))
 from private.avatar_dice_sessions where auth.uid() is not null and user_id<>auth.uid() and not settled and deadline>now() and bets<>'{}'::jsonb
$$;
revoke all on function public.play80_dice_activity() from public,anon;
grant execute on function public.play80_dice_activity() to authenticated;