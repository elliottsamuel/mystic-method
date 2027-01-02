-- 051: films with more than one version (studio.json “versions”). A note can say which version it’s about (film_version), and
-- “Which do you prefer?” keeps a preference (kind 'preference': the choice, and any note about why). Only Mystic reads them, as before.
alter table public.studio_notes add column if not exists film_version text check (film_version is null or char_length(film_version) <= 60);
alter table public.studio_notes drop constraint if exists studio_notes_kind_check;
alter table public.studio_notes add constraint studio_notes_kind_check check (kind in ('note', 'idea', 'thought', 'start-new', 'joined', 'preference'));
notify pgrst, 'reload schema';
