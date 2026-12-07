begin;
do $test$ declare p uuid; o uuid; t uuid:=gen_random_uuid(); a jsonb; denied boolean:=false; n bigint;
begin
 select id into p from auth.users where email_confirmed_at is not null and coalesce(raw_app_meta_data->>'role','player')='player' and not is_anonymous and (banned_until is null or banned_until<=now()) limit 1;
 select id into o from auth.users where raw_app_meta_data->>'role'='owner' and email_confirmed_at is not null limit 1;
 perform set_config('request.jwt.claim.sub',p::text,true);
 a:=public.play80_support_my_snapshot();assert a?'requests';
 a:=public.play80_support_ticket_submit(t,'গেমস','QA only: Plinko',null);assert a->>'status'='new';
 a:=public.play80_support_ticket_submit(t,'গেমস','QA only: Plinko',null);assert (select count(*) from private.play80_support_tickets where id=t)=1;
 begin perform public.play80_support_ticket_status(t,'resolved');exception when raise_exception then denied:=true;end;assert denied;
 perform set_config('request.jwt.claim.sub',o::text,true);
 a:=public.play80_support_ticket_status(t,'reviewing');assert a->>'status'='reviewing';
 a:=public.play80_support_ticket_status(t,'resolved');assert a->>'status'='resolved';
 assert not has_function_privilege('anon','public.play80_support_ticket_submit(uuid,text,text,text)','execute');
end $test$;
rollback;
