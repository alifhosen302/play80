do $migration$
declare source text:=pg_get_functiondef('public.play80_show_wallet(uuid,text,integer,uuid)'::regprocedure);
begin
 if strpos(source,'p_chip not in(10,25,50,100)')=0 then raise exception 'Unexpected prior chip list'; end if;
 execute replace(source,'p_chip not in(10,25,50,100)','p_chip not in(10,20,25,50,100,200,500,1000)');
end $migration$;