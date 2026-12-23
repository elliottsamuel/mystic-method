-- The Lake and the River (app v2): feelings per Circle, a target date per current,
-- a step and a growth type per drop, and ripples (ideas, tied to a current or not).
alter table public.circles  add column if not exists feelings jsonb not null default '[]'::jsonb;
alter table public.currents add column if not exists target_date date;
alter table public.drops    add column if not exists step smallint check (step between 1 and 5);
alter table public.drops    add column if not exists growth text check (growth in ('seed','sapling','branch','tree','stump'));
create table if not exists public.ripples (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  text text not null,
  current_id uuid references public.currents on delete set null,
  growth text not null default 'seed' check (growth in ('seed','sapling','branch','tree','stump')),
  created_at timestamptz not null default now()
);
alter table public.ripples enable row level security;
drop policy if exists own_rows on public.ripples;
create policy own_rows on public.ripples for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.ripples to authenticated;
revoke all on public.ripples from anon;
create index if not exists ripples_user on public.ripples (user_id, created_at desc);
