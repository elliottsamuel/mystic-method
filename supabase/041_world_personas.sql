-- Admin · My world: one persona for each filtered view (a name, a face from the avatar maker, A who, B what, C where),
-- written by the world-persona function and kept here so a view costs one reply once. Admins only.
create table if not exists public.world_personas (
  key text primary key,        -- the filters, sorted and joined with “+” (“all” for everyone)
  label text,
  persona jsonb not null,
  size int,                    -- how many people it was made from
  made_at timestamptz not null default now()
);
grant select, insert, update, delete on public.world_personas to authenticated;
alter table public.world_personas enable row level security;
drop policy if exists "admins only" on public.world_personas;
create policy "admins only" on public.world_personas for all to authenticated using (public.is_admin()) with check (public.is_admin());
