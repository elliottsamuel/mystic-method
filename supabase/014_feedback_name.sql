-- feedback shared as an insight can carry a first name and the avatar they chose, so it can be quoted with a face
alter table public.feedback add column if not exists name text check (length(name) <= 60);
alter table public.feedback add column if not exists avatar jsonb;
