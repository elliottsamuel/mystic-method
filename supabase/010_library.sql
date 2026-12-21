-- The library: one account, several products.
-- profiles: one per account, with a role (member or admin).
-- entitlements: which products an account has. Kumara Step 1 is free for everyone, so it needs no row.
-- course_progress: where someone is in a course, saved to their account.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users on delete cascade,
  email text,
  role text not null default 'member' check (role in ('member','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.entitlements (
  user_id uuid not null references auth.users on delete cascade,
  product text not null check (product in ('mystic-method','mlam')),
  source text not null default 'admin',          -- admin, stripe, gift
  granted_by uuid references auth.users on delete set null,
  granted_at timestamptz not null default now(),
  primary key (user_id, product)
);

create table if not exists public.course_progress (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  product text not null,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, product)
);

-- true when the signed-in account is an admin (security definer, so policies can use it without recursion)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where user_id = auth.uid() and role = 'admin');
$$;

alter table public.profiles enable row level security;
alter table public.entitlements enable row level security;
alter table public.course_progress enable row level security;

drop policy if exists "own or admin reads profiles" on public.profiles;
create policy "own or admin reads profiles" on public.profiles for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "admin changes roles" on public.profiles;
create policy "admin changes roles" on public.profiles for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "own or admin reads entitlements" on public.entitlements;
create policy "own or admin reads entitlements" on public.entitlements for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "admin grants" on public.entitlements;
create policy "admin grants" on public.entitlements for insert with check (public.is_admin());
drop policy if exists "admin revokes" on public.entitlements;
create policy "admin revokes" on public.entitlements for delete using (public.is_admin());

drop policy if exists "own progress" on public.course_progress;
create policy "own progress" on public.course_progress for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- an admin can’t remove the last admin by accident: no one may demote themselves
create or replace function public.keep_own_role() returns trigger language plpgsql as $$
begin
  if new.user_id = auth.uid() and new.role <> old.role then raise exception 'You can’t change your own role.'; end if;
  return new;
end $$;
drop trigger if exists keep_own_role on public.profiles;
create trigger keep_own_role before update on public.profiles for each row execute function public.keep_own_role();

-- every new account gets a profile
create or replace function public.new_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, email) values (new.id, new.email) on conflict (user_id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_profile on auth.users;
create trigger on_auth_user_profile after insert on auth.users for each row execute function public.new_profile();

-- accounts that already exist
insert into public.profiles (user_id, email) select id, email from auth.users on conflict (user_id) do nothing;

-- Signed-in users need table privileges; the policies above decide which rows.
grant select, update on public.profiles to authenticated;
grant select, insert, delete on public.entitlements to authenticated;
grant select, insert, update, delete on public.course_progress to authenticated;
grant execute on function public.is_admin() to authenticated;
