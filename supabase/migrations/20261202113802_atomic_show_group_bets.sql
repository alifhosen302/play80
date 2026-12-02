create function public.play80_show_group(p_round uuid,p_spot text,p_chip integer,p_key uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare targets text[]; k text; receipt jsonb;
begin
 if p_spot='numbers' then targets:=array['1','2','5','10'];
 elsif p_spot='bonuses' then targets:=array['coin','pachinko','gem','mega'];
 else raise exception 'Invalid wheel group'; end if;
 if p_key is null then raise exception 'Missing operation key'; end if;
 foreach k in array targets loop
   receipt:=public.play80_show_wallet(p_round,k,p_chip,md5('wheel-group:'||p_key::text||':'||k)::uuid);
   if not coalesce((receipt->>'accepted')::boolean,false) then
     raise exception 'চারটি বেট গ্রহণ হয়নি। সময় ও মোট কয়েন দেখুন।';
   end if;
 end loop;
 return receipt;
end $$;
revoke all on function public.play80_show_group(uuid,text,integer,uuid) from public,anon;
grant execute on function public.play80_show_group(uuid,text,integer,uuid) to authenticated;