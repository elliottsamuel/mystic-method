-- Admin · My world: everyone in Mystic’s world, with or without an account, and what we know about each of them.
-- Like a great hotel’s guest book: who they are, what draws them to his work, the calls they’ve been on, little things to remember.
--
-- Private by design. This repository is public, so no one’s details ever live in it: they’re only in these tables,
-- and only admins can read or change them (row level security with public.is_admin(), as in 010_library.sql).
-- Profiles are written from Mystic’s side (his call transcripts, what people share with him), never shown to the person.
--
-- has_account is worked out when an admin opens the list (admin_world()): a person counts as having an account when
-- their user_id is set, or their email matches an account’s email. So the moment someone signs up with the same email,
-- their profile shows as connected, with nothing to do.

create table if not exists public.world_people (
  id uuid primary key default gen_random_uuid(),
  name text not null,                    -- as they appear (Zoom name, Kit name)
  first_name text,
  email text,                            -- when known; matched to an account’s email
  user_id uuid references auth.users(id) on delete set null,
  kit_id bigint,
  headline text,                         -- one line: who they are
  draws text,                            -- what draws them to Mystic’s work
  where_now text,                        -- where they are
  wants text,                            -- where they want to go
  in_way text,                           -- what’s in the way
  working_on text,                       -- what they’re working on, their work
  remember jsonb not null default '[]',  -- little things to remember (array of short strings)
  words jsonb not null default '[]',     -- their own words (array of short quotes)
  offers text,                           -- what they’ve said about joining, buying, price
  care text,                             -- handle with care: health, family, money
  threads jsonb not null default '[]',   -- open threads (array of short strings)
  calls jsonb not null default '[]',     -- [{ "date": "2026-11-13", "role": "...", "note": "..." }]
  status text,                           -- e.g. client, signed up, interested, seminar
  notes text,                            -- Mystic’s own notes
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists world_people_name on public.world_people (lower(name));

create table if not exists public.world_calls (
  date date primary key,
  title text not null,
  minutes int,
  summary text
);

-- signed-in browsers may reach the tables at all; row level security below then lets only admins through
grant select, insert, update, delete on public.world_people, public.world_calls to authenticated;
alter table public.world_people enable row level security;
alter table public.world_calls enable row level security;
drop policy if exists "admins only" on public.world_people;
create policy "admins only" on public.world_people for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins only" on public.world_calls;
create policy "admins only" on public.world_calls for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- everyone, with whether they have an account (needs auth.users, so security definer; admins only)
create or replace function public.admin_world()
returns table (id uuid, has_account boolean, account_id uuid, joined timestamptz)
language plpgsql stable security definer set search_path = public, auth
as $$
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  return query
    select w.id, (u.id is not null), u.id, u.created_at
    from public.world_people w
    left join auth.users u on u.id = w.user_id or (w.email is not null and lower(u.email) = lower(w.email));
end $$;
revoke all on function public.admin_world() from public, anon;
grant execute on function public.admin_world() to authenticated;
