-- 053: people on a project, and the notes they share (Studio v0.35). Mystic (admin: public.is_admin()) tags stage members onto a
-- film or project in Mystic Studios. Everyone tagged on it, and Mystic, read the notes on it that any of them left (a conversation:
-- a reply points at the note it answers). No one else reads them, and every other note stays Mystic’s alone, as before (046).

create table if not exists public.studio_collab (
  film text not null check (char_length(film) between 1 and 120),   -- the film’s or project’s id in studio.json
  user_id uuid not null references auth.users on delete cascade,
  added_at timestamptz not null default now(),
  primary key (film, user_id)
);
alter table public.studio_collab enable row level security;

-- is this person tagged on this film? (security definer, so the notes policy can ask without a loop through RLS)
create or replace function public.studio_on(f text, u uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.studio_collab c where c.film = f and c.user_id = u);
$$;
revoke all on function public.studio_on(text, uuid) from public, anon;
grant execute on function public.studio_on(text, uuid) to authenticated;

drop policy if exists "admin tags people" on public.studio_collab;
create policy "admin tags people" on public.studio_collab for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "people see who’s on their projects" on public.studio_collab;
create policy "people see who’s on their projects" on public.studio_collab for select to authenticated using (public.studio_on(film));
grant select, insert, delete on public.studio_collab to authenticated, service_role;
grant select, insert on public.studio_notes to service_role;   -- the server side (tools) reads and adds notes too

-- a reply: the note it answers (a reply to a note at a moment keeps that moment)
alter table public.studio_notes add column if not exists parent_id uuid references public.studio_notes (id) on delete cascade;
create index if not exists studio_notes_parent on public.studio_notes (parent_id);

-- the shared notes: on a film you’re tagged on, left by Mystic or by someone tagged on it (notes, ideas and replies only)
drop policy if exists "collaborators read shared notes" on public.studio_notes;
create policy "collaborators read shared notes" on public.studio_notes for select to authenticated
  using (kind in ('note', 'idea') and film is not null and public.studio_on(film)
         and (is_mystic or (user_id is not null and public.studio_on(film, user_id))));

-- who’s on each project, with first names only: Mystic sees every project; anyone else, only the projects they’re on
create or replace function public.studio_collab_people()
returns table (film text, user_id uuid, name text, added_at timestamptz)
language sql stable security definer set search_path = public, auth as $$
  select c.film, c.user_id,
    split_part(coalesce(
      (select r.name from public.stage_climber_requests r where r.user_id = c.user_id and r.name is not null order by r.created_at desc limit 1),
      u.raw_user_meta_data ->> 'name', u.raw_user_meta_data ->> 'full_name', 'A friend'), ' ', 1),
    c.added_at
  from public.studio_collab c left join auth.users u on u.id = c.user_id
  where public.is_admin() or public.studio_on(c.film)
  order by c.film, c.added_at;
$$;
revoke all on function public.studio_collab_people() from public, anon;
grant execute on function public.studio_collab_people() to authenticated;

-- voice notes in a shared conversation: everyone on that project can listen (a short signed link, as Mystic already gets)
drop policy if exists "studio uploads: collaborators hear shared voice notes" on storage.objects;
create policy "studio uploads: collaborators hear shared voice notes" on storage.objects for select to authenticated
  using (bucket_id = 'uploads' and exists (select 1 from public.studio_notes n where n.audio = storage.objects.name));
notify pgrst, 'reload schema';
