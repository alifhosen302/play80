-- Already applied to live database; preserve existing earned claims.
CREATE OR REPLACE FUNCTION private.play80_register_player_rewards()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if new.email_confirmed_at is null or new.is_anonymous
    or coalesce(new.raw_app_meta_data->>'role','player') <> 'player' then return new;
  end if;
  if tg_op='UPDATE' and old.email_confirmed_at is not null then return new; end if;

  insert into private.play80_daily_reward_clock values(new.id, now()+interval '24 hours')
  on conflict do nothing;

  -- New referral attribution temporarily disabled; daily rewards unchanged.
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.play80_my_rewards()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare result jsonb;
begin
  perform private.play80_accrue_daily_bonus(auth.uid());
  select jsonb_build_object('server_at',now(),'next_at',c.next_at,
    'pending_periods',coalesce((select jsonb_agg(b.due_at order by b.due_at)
      from private.play80_daily_bonus_claims b where b.user_id=u.id and b.claimed_at is null),'[]'::jsonb),
    'first_claimed',exists(select 1 from public.bonus_transactions b
      where b.user_id=u.id and b.bonus_kind='first_exact_1000_demo_credit'),
    'pending_referrals',coalesce((select jsonb_agg(a.new_player order by a.awarded_at,a.new_player) from private.play80_referral_awards a where a.referrer=u.id and a.claimed_at is null),'[]'::jsonb),
    'referral_code',null::text,
    'referral_count',(select count(*) from private.play80_referral_awards a where a.referrer=u.id))
  into result
  from auth.users u join public.profiles p on p.id=u.id
  left join private.play80_daily_reward_clock c on c.user_id=u.id
  where u.id=auth.uid() and u.email_confirmed_at is not null and not u.is_anonymous
    and (u.banned_until is null or u.banned_until<=now())
    and coalesce(u.raw_app_meta_data->>'role','player')='player';
  return result;
end;
$function$;
