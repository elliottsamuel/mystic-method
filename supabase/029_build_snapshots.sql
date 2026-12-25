-- Build like a Mystic: people who ask for their free snapshot by email. Anyone may add; nobody can read from the browser.
create table if not exists public.build_snapshots (id bigint generated always as identity primary key, email text not null check (char_length(email) between 3 and 200), snapshot jsonb, created_at timestamptz not null default now());
alter table public.build_snapshots enable row level security;
drop policy if exists "anyone can save" on public.build_snapshots;
create policy "anyone can save" on public.build_snapshots for insert to anon, authenticated with check (true);
grant insert on public.build_snapshots to anon, authenticated;
