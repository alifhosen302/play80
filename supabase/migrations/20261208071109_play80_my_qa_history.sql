-- Read-only display of the already recorded, owner-authorized QA simulation.
create or replace function public.play80_my_qa_history()
returns jsonb
language sql stable security invoker set search_path = ''
as $$
 select coalesce((select jsonb_build_object('scenario','qa-scenario-001','created_at',t.created_at,'deposit',1000,'withdrawal',2500,'turnover_required',1000,'turnover_completed',1000,'simulated_return',2500,'before_withdrawal',2603,'closing',103,'label','QA TEST ONLY - virtual coins; no actual payment or cash redemption')
 from public.wallet_transactions t
 where t.user_id=(select auth.uid()) and t.operation_key='qa-scenario:20261208:salauddinmd370:001' and t.transaction_type='qa_test_adjustment' and t.description like 'QA TEST ONLY%' limit 1),'null'::jsonb);
$$;
revoke execute on function public.play80_my_qa_history() from public, anon;
grant execute on function public.play80_my_qa_history() to authenticated;