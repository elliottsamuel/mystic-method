-- Each side of A and B: one headline plus up to five bullets,
-- each bullet tagged River (the picture) or Lake (the feeling).
-- The headline stays the first line of a_text / b_text (what cards show);
-- a_items / b_items hold the bullets: [{ "text": "...", "kind": "river" | "lake" | null }].
alter table public.currents add column if not exists a_items jsonb;
alter table public.currents add column if not exists b_items jsonb;
