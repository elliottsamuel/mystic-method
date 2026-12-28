-- Seeds (the Seeds tab, formerly Trees): every idea Mystic talks through, kept as a row in ripples.
-- Additive only: new columns on the existing ripples table, which keeps its row-level security (own rows only) and grants.
--   title       a short name for the seed (optional; the list falls back to the first line of text)
--   forest      one of the five forests, which are the five circles (1 Self, 2 Ohana, 3 Collective, 4 Afterglow, 5 Kumara); optional
--   trees       free tags inside a forest (“Mystica”, “The app”…); optional
--   returns     how many times he has come back to this idea (sorts “Returned to most”)
--   returned_at when he last came back to it
--   source      where a seed came from when it was imported (e.g. 'import:ripples-2026-12'), so an import can be undone; null for seeds planted in the app
alter table public.ripples add column if not exists title text;
alter table public.ripples add column if not exists forest smallint check (forest between 1 and 5);
alter table public.ripples add column if not exists trees text[] not null default '{}';
alter table public.ripples add column if not exists returns int not null default 0;
alter table public.ripples add column if not exists returned_at timestamptz;
alter table public.ripples add column if not exists source text;
create index if not exists ripples_forest on public.ripples (user_id, forest);
