-- Related links and documents for a current (a script in Google Drive, a site, a folder…).
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  current_id uuid not null references public.currents on delete cascade,
  title text not null default '',
  url text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.resources enable row level security;
drop policy if exists own_rows on public.resources;
create policy own_rows on public.resources for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.resources to authenticated;
revoke all on public.resources from anon;
create index if not exists resources_current on public.resources (current_id, position);
