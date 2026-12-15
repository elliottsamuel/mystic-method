-- Every Current is a journey from A (where I am) to B (where I'm going),
-- each with a short phrase, a Lake (deeper, emotional) and a River (practical).
alter table public.currents
  add column if not exists a_short text not null default '',
  add column if not exists a_lake  text not null default '',
  add column if not exists a_river text not null default '',
  add column if not exists b_short text not null default '',
  add column if not exists b_lake  text not null default '',
  add column if not exists b_river text not null default '';
-- The old feeling prompts become the Lakes.
update public.currents set a_lake = feeling_in_way where a_lake = '' and feeling_in_way <> '';
update public.currents set b_lake = feeling_want   where b_lake = '' and feeling_want   <> '';
