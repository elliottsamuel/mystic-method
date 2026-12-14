-- Mystic Method: database schema (v1).
-- Every row belongs to one person (user_id); row-level security lets each
-- signed-in person see and change only their own rows.

create extension if not exists pgcrypto;

-- The five Circles of life, each with a present-tense vision.
create table if not exists public.circles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  position smallint not null check (position between 1 and 5),
  name text not null,
  vision text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, position)
);

-- Currents: anything that takes you from A to B. Titled in the present tense.
create table if not exists public.currents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null,
  description text not null default '',
  parent_id uuid references public.currents on delete set null,
  circles smallint[] not null default '{}',      -- Circle positions (1-5)
  priority integer,                              -- 1 = top; null = not ranked
  status text not null default 'active' check (status in ('active','resting','complete')),
  feeling_want text not null default '',         -- the feeling on the other side (Kumara)
  feeling_in_way text not null default '',       -- the feeling in the way (Aramuk)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Drops: single actions, inside a Current or standing alone.
create table if not exists public.drops (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  current_id uuid references public.currents on delete set null,
  title text not null,
  notes text not null default '',
  position integer not null default 0,           -- order within its Current
  scheduled_on date,                             -- the day it's placed on
  energy text,                                   -- kind of energy it needs (for KLOK later)
  done_at timestamptz,
  set_down_at timestamptz,                       -- let go on purpose, not failed
  created_at timestamptz not null default now()
);

-- Links between Currents that aren't parent/child.
create table if not exists public.links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  from_id uuid not null references public.currents on delete cascade,
  to_id uuid not null references public.currents on delete cascade,
  kind text not null default 'related' check (kind in ('related','feeds')),
  created_at timestamptz not null default now(),
  unique (from_id, to_id)
);

-- Feelings: captured on their own or about a Current, with a reflection.
create table if not exists public.feelings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  current_id uuid references public.currents on delete set null,
  feeling text not null,
  intensity smallint check (intensity between 1 and 5),
  message text not null default '',              -- what is it telling me?
  use_it text not null default '',               -- how can its energy move me forward?
  created_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['circles','currents','drops','links','feelings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists own_rows on public.%I', t);
    execute format('create policy own_rows on public.%I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;

create index if not exists currents_user on public.currents (user_id);
create index if not exists drops_user on public.drops (user_id, scheduled_on);
create index if not exists feelings_user on public.feelings (user_id, created_at desc);

-- New accounts start with the five Circles.
create or replace function public.mm_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.circles (user_id, position, name) values
    (new.id, 1, 'Self'), (new.id, 2, 'Ohana'), (new.id, 3, 'Collective'),
    (new.id, 4, 'After Glow'), (new.id, 5, 'Kumara')
  on conflict do nothing;
  return new;
end $$;
drop trigger if exists mm_new_user on auth.users;
create trigger mm_new_user after insert on auth.users
  for each row execute function public.mm_new_user();
