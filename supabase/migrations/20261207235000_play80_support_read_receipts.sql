alter table public.play80_support_messages add column if not exists delivered_at timestamptz, add column if not exists player_read_at timestamptz;
create or replace function public.play80_support_receipts(p_user uuid default null,p_delivered uuid[] default '{}',p_seen uuid[] default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); target uuid; staff boolean; incoming text;
begin
 if actor is null or not exists(select 1 from auth.users u where u.id=actor and u.email_confirmed_at is not null and not u.is_anonymous and (u.banned_until is null or u.banned_until<=now())) then raise exception 'Verified login required' using errcode='42501'; end if;
 staff:=coalesce(private.staff_role(actor) in ('owner','admin'),false);
 if staff then
   perform private.play80_require_staff_read();
   if p_user is null then raise exception 'Select a conversation'; end if;
   target:=p_user;incoming:='player';
 else
   if p_user is not null and p_user<>actor then raise exception 'Access denied' using errcode='42501'; end if;
   target:=actor;incoming:='owner';
 end if;
 if coalesce(cardinality(p_delivered),0)>500 or coalesce(cardinality(p_seen),0)>500 then raise exception 'Too many message IDs'; end if;
 update public.play80_support_messages m set delivered_at=coalesce(m.delivered_at,now())
 where m.user_id=target and m.sender_role=incoming and m.delivered_at is null and (m.id=any(p_delivered) or m.id=any(p_seen));
 if staff then
   update public.play80_support_messages m set owner_read_at=now() where m.user_id=target and m.sender_role=incoming and m.owner_read_at is null and m.id=any(p_seen);
 else
   update public.play80_support_messages m set player_read_at=now() where m.user_id=target and m.sender_role=incoming and m.player_read_at is null and m.id=any(p_seen);
 end if;
 return coalesce((select jsonb_agg(to_jsonb(t) order by t.created_at,t.id) from (select id,body,sender_role,created_at,coalesce(delivered_at,case when sender_role='player' then owner_read_at else player_read_at end) as delivered_at,case when sender_role='player' then owner_read_at else player_read_at end as seen_at from public.play80_support_messages where user_id=target order by created_at desc,id desc limit 100) t),'[]'::jsonb);
end $$;
revoke all on function public.play80_support_receipts(uuid,uuid[],uuid[]) from public,anon;
grant execute on function public.play80_support_receipts(uuid,uuid[],uuid[]) to authenticated;
