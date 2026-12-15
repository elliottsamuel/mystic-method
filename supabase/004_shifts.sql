-- A and B as up to five matched pairs: [{ "a": "where I am", "b": "where I’m going" }, …]
alter table public.currents add column if not exists shifts jsonb not null default '[]'::jsonb;
-- carry over the old one-line A and B as the first pair
update public.currents
   set shifts = jsonb_build_array(jsonb_build_object('a', a_short, 'b', b_short))
 where shifts = '[]'::jsonb and (a_short <> '' or b_short <> '');
