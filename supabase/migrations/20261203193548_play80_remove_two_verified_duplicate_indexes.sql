-- Applied live migration 20261203193548; duplicate index warnings verified zero.
set local lock_timeout = '2s';
set local statement_timeout = '30s';
do $check$
declare pair text[]; gone oid; kept oid;
begin
 foreach pair slice 1 in array array[
 array['public.play80_profiles_username_unique_lower','public.profiles_username_case_insensitive'],
 array['public.play80_tournament_user_once','public.tournament_entries_tournament_id_user_id_key']
 ] loop
  gone:=to_regclass(pair[1]); kept:=to_regclass(pair[2]);
  if gone is null or kept is null or not exists (
    select 1 from pg_index a join pg_index b on a.indrelid=b.indrelid
    where a.indexrelid=gone and b.indexrelid=kept
    and a.indisvalid and a.indisready and b.indisvalid and b.indisready
    and a.indisunique and b.indisunique
    and not a.indisprimary and not a.indisreplident and not a.indisclustered
    and regexp_replace(pg_get_indexdef(gone),'^CREATE UNIQUE INDEX [^ ]+ ','')=regexp_replace(pg_get_indexdef(kept),'^CREATE UNIQUE INDEX [^ ]+ ','')
  ) or exists(select 1 from pg_constraint where conindid=gone)
  or exists(select 1 from pg_depend where refclassid='pg_class'::regclass and refobjid=gone)
  then raise exception 'Duplicate index safety check failed: %',pair[1]; end if;
 end loop;
end $check$;
drop index public.play80_profiles_username_unique_lower restrict;
drop index public.play80_tournament_user_once restrict;
