-- Drops can have a time of day and can repeat.
-- time_of_day: 'HH:MM' or '' (any time). repeats: '', 'daily', 'weekdays', 'weekly', 'monthly'.
-- A repeating drop starts on scheduled_on; each day it’s done is kept in done_dates.
alter table public.drops
  add column if not exists time_of_day text not null default '',
  add column if not exists repeats text not null default ''
    check (repeats in ('', 'daily', 'weekdays', 'weekly', 'monthly')),
  add column if not exists done_dates text[] not null default '{}';
