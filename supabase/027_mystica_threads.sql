-- Mystica, the companion on every screen: one ongoing conversation per person, so she remembers them on any device.
-- Only the person themselves can read or change it.
create table if not exists public.mystica_threads (
  user_id uuid primary key references auth.users (id) on delete cascade,
  msgs jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.mystica_threads enable row level security;
drop policy if exists "own thread" on public.mystica_threads;
create policy "own thread" on public.mystica_threads for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
