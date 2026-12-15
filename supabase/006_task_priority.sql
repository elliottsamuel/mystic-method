-- Tasks get their own ranking, unique across all priorities
alter table public.drops add column if not exists priority integer;
