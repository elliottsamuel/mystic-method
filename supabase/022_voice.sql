-- Mystica (voice guide, beta): how many seconds each person has used, and each call.
-- Only the mystica-token function (service role) writes here; people can read their own row.
create table if not exists public.voice_usage (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free',            -- 'free' (5 minutes in all) or 'founding'
  seconds_used integer not null default 0,
  period_start date not null default current_date, -- founding minutes reset monthly
  updated_at timestamptz not null default now()
);
create table if not exists public.voice_calls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  seconds integer
);
alter table public.voice_usage enable row level security;
alter table public.voice_calls enable row level security;
drop policy if exists own_usage on public.voice_usage;
create policy own_usage on public.voice_usage for select to authenticated using (user_id = auth.uid());
drop policy if exists own_calls on public.voice_calls;
create policy own_calls on public.voice_calls for select to authenticated using (user_id = auth.uid());
