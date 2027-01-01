-- Studio notes: every note and thought left in Mystic Studios (a note at a moment in a film, a note or idea on a sketch, Share a
-- thought in the stage drawer, Start new). They used to go to Formspree (50 a month); now they live here, and Formspree only
-- tells Mystic about notes from other people. Additive: one new table, nothing else changes. Admin: public.is_admin() (010).
--
-- Who sees what:
--   - anyone (signed in or not) may add a note; nobody but Mystic (admin) reads, edits or removes them;
--   - is_mystic is worked out here, not by the page: it is true exactly when Mystic himself (admin) left the note;
--   - no emails: contact only holds what someone typed into a “way to reach you” field themselves (Start new).

create table if not exists public.studio_notes (
  id uuid primary key default gen_random_uuid(),
  at timestamptz not null default now(),
  user_id uuid default auth.uid() references auth.users on delete set null,
  is_mystic boolean not null default public.is_admin(),
  kind text not null default 'note' check (kind in ('note', 'idea', 'thought', 'start-new')),
  film text check (char_length(film) <= 120),              -- the film’s or comet’s id in studio.json (c-<uuid> for a comet someone added)
  seconds integer check (seconds >= 0),                    -- where in the film, for a note at a moment
  about text check (char_length(about) <= 300),            -- the tag the sheet showed (“Guiding light at 0:42”)
  message text not null check (char_length(message) between 1 and 8000),
  name text check (char_length(name) <= 80),
  contact text check (char_length(contact) <= 200),
  page text check (char_length(page) <= 500),
  version text check (char_length(version) <= 20),
  came_from text check (char_length(came_from) <= 40),     -- e.g. friend-link
  device text check (char_length(device) <= 60)            -- a random id kept on the device, to tell one person’s notes apart
);
create index if not exists studio_notes_film on public.studio_notes (film, at desc);
alter table public.studio_notes enable row level security;

drop policy if exists "anyone adds a note" on public.studio_notes;
create policy "anyone adds a note" on public.studio_notes for insert to anon, authenticated
  with check (is_mystic = public.is_admin() and (user_id is null or user_id = auth.uid()));
drop policy if exists "admin reads notes" on public.studio_notes;
create policy "admin reads notes" on public.studio_notes for select to authenticated using (public.is_admin());
drop policy if exists "admin edits notes" on public.studio_notes;
create policy "admin edits notes" on public.studio_notes for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin removes notes" on public.studio_notes;
create policy "admin removes notes" on public.studio_notes for delete to authenticated using (public.is_admin());

grant insert on public.studio_notes to anon;
grant select, insert, update, delete on public.studio_notes to authenticated;
