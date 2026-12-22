-- feedback: what people tell Mystic from inside the Meadow. Anyone signed in can send it; they and admins can read it.
-- kind: issue (something isn’t working), question, insight (something they realized), idea (anything else).
-- share: for an insight, they’re happy for Mystic to quote it (first name only).
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  email text,
  kind text not null check (kind in ('issue', 'question', 'insight', 'idea')),
  body text not null check (length(body) between 1 and 5000),
  place text,
  share boolean not null default false,
  done boolean not null default false,
  created_at timestamptz not null default now());
alter table public.feedback enable row level security;
drop policy if exists "send own feedback" on public.feedback;
create policy "send own feedback" on public.feedback for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "own or admin reads feedback" on public.feedback;
create policy "own or admin reads feedback" on public.feedback for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists "admin marks feedback" on public.feedback;
create policy "admin marks feedback" on public.feedback for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- updates: whether they want an email when an experience they tried is updated (on unless they turn it off)
alter table public.profiles add column if not exists updates boolean not null default true;
create or replace function public.set_updates(on_ boolean) returns void
language sql security definer set search_path = public as $$
  insert into public.profiles (user_id, email, updates)
  values (auth.uid(), (select email from auth.users where id = auth.uid()), on_)
  on conflict (user_id) do update set updates = excluded.updates;
$$;
revoke all on function public.set_updates(boolean) from public, anon;
grant execute on function public.set_updates(boolean) to authenticated;
