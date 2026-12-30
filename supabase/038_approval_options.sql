-- An approval can carry several versions (A, B, C) to choose from; choice records the one picked.
alter table public.approvals add column if not exists options jsonb;
alter table public.approvals add column if not exists choice text;
