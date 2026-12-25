-- Artists who want to help bring Kumara’s story to life (the “Want to get involved?” form at the end of the story).
-- Anyone may add themselves; nobody can read the list from the browser (Mystic reads it from the dashboard).
create table if not exists public.kumara_artists (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  crafts text[] not null default '{}',
  link text check (char_length(link) <= 400),
  note text check (char_length(note) <= 4000),
  created_at timestamptz not null default now()
);
alter table public.kumara_artists enable row level security;
drop policy if exists "anyone can offer" on public.kumara_artists;
create policy "anyone can offer" on public.kumara_artists for insert to anon, authenticated with check (true);
grant insert on public.kumara_artists to anon, authenticated;
