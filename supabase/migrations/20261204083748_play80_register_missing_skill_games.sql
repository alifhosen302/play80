-- Register known existing client game identifiers without enabling unverified play or tournaments.
insert into public.game_catalog(code,title,category,is_enabled) values
('chess','Chess','skill',false),
('temple','Temple Trail','skill',false),
('subway','Metro Dash','skill',false),
('coinrun','Coin Quest','skill',false)
on conflict(code) do nothing;
