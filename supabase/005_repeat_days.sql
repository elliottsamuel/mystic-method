-- Weekly repeats on chosen days. repeat_days holds weekday numbers, 0 = Sunday … 6 = Saturday.
alter table public.drops add column if not exists repeat_days smallint[] not null default '{}';
update public.drops set repeats = 'weekly', repeat_days = '{1,2,3,4,5}' where repeats = 'weekdays';
