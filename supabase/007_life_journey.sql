-- The life journey: one Current per person marked kind = 'life'. It sits above
-- the Circles (the big A → B everything else is a step toward) and never shows
-- up as a priority.
alter table public.currents
  add column if not exists kind text not null default 'current' check (kind in ('current','life'));
create unique index if not exists currents_one_life on public.currents (user_id) where kind = 'life';

-- Past versions of Point A, newest last: [{ "at": "2026-12-16T…Z", "a": ["…", "…"] }, …]
-- The app saves the previous A here when it changes (once per sitting).
alter table public.currents add column if not exists a_history jsonb not null default '[]'::jsonb;
