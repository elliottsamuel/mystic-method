-- the deeper picture for each circle: what they want, why (in rounds), the scene lived from the end, what’s in the way, what they know now, first step
alter table public.circles add column if not exists deep jsonb not null default '{}'::jsonb;
