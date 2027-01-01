-- Comets: ideas for Mystic Studios, always moving (stage/studio, the Comets section). Someone walks through “Start new”, their
-- answers become a short brief, and “Add to comets” stores it here. Additive: one new table, nothing else changes.
-- Admin check: public.is_admin() from 010_library.sql.
--
-- Who sees what:
--   - anyone (signed in or not) may add one; it always arrives waiting (shown = false) at the first step, Clarify;
--   - everyone reads the comets Mystic has marked shown = true;
--   - Mystic (admin) reads, edits and removes all of them;
--   - a signed-in person also reads their own; a visitor without an account keeps their own on their device (localStorage).
-- No emails or ways to reach people here: those go to Mystic through Formspree only. from_name is the first name they chose to
-- put on the brief, and only shows once Mystic shows the comet.
--
-- Showing one (for now by talking it through; there’s no admin screen yet):
--   update public.studio_comets set shown = true where id = '<id>';

create table if not exists public.studio_comets (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid default auth.uid() references auth.users on delete set null,
  title text not null check (char_length(title) between 1 and 120),
  line text check (char_length(line) <= 600),
  into_what text check (char_length(into_what) <= 600),      -- “What are you into?”
  loves text check (char_length(loves) <= 600),              -- “What do you love doing the most?”
  idea text check (char_length(idea) <= 2000),               -- their idea, if they had one
  from_name text check (char_length(from_name) <= 80),
  step text not null default 'Clarify' check (step in ('Clarify', 'Visualize', 'Feel', 'Follow', 'Enjoy')),
  shown boolean not null default false
);
create index if not exists studio_comets_shown on public.studio_comets (shown, created_at desc);
alter table public.studio_comets enable row level security;

drop policy if exists "anyone adds a waiting comet" on public.studio_comets;
create policy "anyone adds a waiting comet" on public.studio_comets for insert to anon, authenticated
  with check (shown = false and step = 'Clarify' and (user_id is null or user_id = auth.uid()));
drop policy if exists "shown, own or admin reads comets" on public.studio_comets;
create policy "shown, own or admin reads comets" on public.studio_comets for select to anon, authenticated
  using (shown or (auth.uid() is not null and user_id = auth.uid()) or public.is_admin());
drop policy if exists "admin edits comets" on public.studio_comets;
create policy "admin edits comets" on public.studio_comets for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin removes comets" on public.studio_comets;
create policy "admin removes comets" on public.studio_comets for delete to authenticated using (public.is_admin());

grant select, insert on public.studio_comets to anon;
grant select, insert, update, delete on public.studio_comets to authenticated;
