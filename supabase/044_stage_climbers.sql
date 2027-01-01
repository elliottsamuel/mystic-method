-- Stage climbers: the people Mystic lets into the stage versions of his sites (/stage/…, /studio/stage, /hub/stage).
-- NOT APPLIED YET: waiting for Mystic’s yes. stage/gate/gate.js works without it (admin counts as a climber, everyone else
-- sees the invitation, and requests go to Formspree); once this runs, the gate also reads these tables and writes requests here.
-- Additive: three new tables, no change to anything that exists. Admin check: public.is_admin() from 010_library.sql.
--
-- Access is per project. Being a climber opens the pages shares.json marks "for": "climbers" (the app’s stage); a page marked
-- "invited" (Mystic Studios) also needs a stage_access row for that project; "mystic" pages are for admin only.
--
-- Letting someone in (for now by talking it through; there’s no admin screen yet):
--   insert into public.stage_climbers (user_id, note) values ('<their user id from the request>', 'Friend');
--   insert into public.stage_access (user_id, project) values ('<id>', 'studio');   -- the key in stage/gate/shares.json
-- Taking them out:
--   delete from public.stage_climbers where user_id = '<id>';   (their stage_access rows stay unless deleted too)

create table if not exists public.stage_climbers (
  user_id uuid primary key references auth.users on delete cascade,
  added_at timestamptz not null default now(),
  note text
);
alter table public.stage_climbers enable row level security;
drop policy if exists "own or admin reads climbers" on public.stage_climbers;
create policy "own or admin reads climbers" on public.stage_climbers for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists "admin adds climbers" on public.stage_climbers;
create policy "admin adds climbers" on public.stage_climbers for insert to authenticated with check (public.is_admin());
drop policy if exists "admin removes climbers" on public.stage_climbers;
create policy "admin removes climbers" on public.stage_climbers for delete to authenticated using (public.is_admin());
grant select, insert, delete on public.stage_climbers to authenticated;

-- Which projects each climber can see (project = the page’s key in stage/gate/shares.json).
create table if not exists public.stage_access (
  user_id uuid not null references auth.users on delete cascade,
  project text not null,
  added_at timestamptz not null default now(),
  primary key (user_id, project)
);
alter table public.stage_access enable row level security;
drop policy if exists "own or admin reads access" on public.stage_access;
create policy "own or admin reads access" on public.stage_access for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists "admin shares" on public.stage_access;
create policy "admin shares" on public.stage_access for insert to authenticated with check (public.is_admin());
drop policy if exists "admin unshares" on public.stage_access;
create policy "admin unshares" on public.stage_access for delete to authenticated using (public.is_admin());
grant select, insert, delete on public.stage_access to authenticated;

-- “Join the stage climbers”: a signed-in person asks to be let in, from the page they tried to open.
create table if not exists public.stage_climber_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  project text,                            -- the shares.json key they asked from
  page text,                               -- the page’s title and address
  created_at timestamptz not null default now()
);
create index if not exists stage_climber_requests_user on public.stage_climber_requests (user_id, created_at);
alter table public.stage_climber_requests enable row level security;
drop policy if exists "ask for yourself" on public.stage_climber_requests;
create policy "ask for yourself" on public.stage_climber_requests for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "own or admin reads requests" on public.stage_climber_requests;
create policy "own or admin reads requests" on public.stage_climber_requests for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists "admin clears requests" on public.stage_climber_requests;
create policy "admin clears requests" on public.stage_climber_requests for delete to authenticated using (public.is_admin());
grant select, insert, delete on public.stage_climber_requests to authenticated;
