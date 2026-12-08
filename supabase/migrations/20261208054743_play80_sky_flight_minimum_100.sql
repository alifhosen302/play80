-- Owner-approved minimum 1.00x for future nonredeemable demo rounds; existing sessions and counts are preserved.
create or replace function private.play80_flight_draw(u uuid)
returns integer language plpgsql set search_path='' as $$
declare counts integer[]; total integer; draw integer; i integer; offset_cents integer;
begin
 select remaining into counts from private.flight_multiplier_blocks where user_id=u;
 select sum(n)::integer into total from unnest(counts) as v(n);
 if coalesce(total,0)=0 then counts:=array[10,35,33,15,7]; total:=100; end if;
 draw:=private.play80_demo_uniform(total);
 for band in 1..5 loop
   draw:=draw-counts[band];
   if draw<0 then i:=band; exit; end if;
 end loop;
 counts[i]:=counts[i]-1;
 insert into private.flight_multiplier_blocks values(u,counts)
 on conflict(user_id) do update set remaining=excluded.remaining;
 if i=1 then
   -- An unbiased sample of 0..1899, using the existing byte-based RNG.
   offset_cents:=100*private.play80_demo_uniform(19)+private.play80_demo_uniform(100);
   return 201+offset_cents;
 end if;
 return case i
   when 2 then 100
   when 3 then 150+private.play80_demo_uniform(50)
   when 4 then 116+private.play80_demo_uniform(34)
   else 101+private.play80_demo_uniform(14)
 end;
end $$;
revoke all on function private.play80_flight_draw(uuid) from public,anon,authenticated;