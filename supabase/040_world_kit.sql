-- Admin · My world, part 2: everyone on Mystic’s Kit list, with what they do with his emails, alongside the call profiles.
-- Kit stays the source of truth: world_kit is a copy that refreshes itself (an hourly sync, plus Kit’s instant notices for
-- subscribes, unsubscribes and clicks, once a Kit API key is set as a function secret). Nothing here is typed in twice.
-- Admins only, like 039_world.sql. This repository is public: no one’s details live in it, only in these tables.

create table if not exists public.world_kit (
  kit_id bigint primary key,
  email text not null,
  first_name text,
  state text,                         -- active, cancelled (unsubscribed), bounced, complained, inactive
  subscribed_at timestamptz,
  sent int not null default 0,        -- emails sent to them
  opened int not null default 0,      -- emails they opened
  clicked int not null default 0,     -- emails they clicked in
  last_opened timestamptz,
  last_clicked timestamptz,
  sales_click boolean not null default false,   -- clicked through to marketlikeamystic.com (the sales and enroll pages)
  tags jsonb not null default '[]',
  source text,                        -- where they signed up (Kit’s signup_source field)
  synced_at timestamptz not null default now()
);
create index if not exists world_kit_email on public.world_kit (lower(email));

-- what we understand about each call person, beyond what they do: where they are in their journey, and how well
-- Mystic’s paid work fits them (0 not yet, 1 possible, 2 good, 3 strong), with the reason in a line
alter table public.world_people add column if not exists journey text;
alter table public.world_people add column if not exists fit int;
alter table public.world_people add column if not exists fit_why text;

grant select, insert, update, delete on public.world_kit to authenticated;
alter table public.world_kit enable row level security;
drop policy if exists "admins only" on public.world_kit;
create policy "admins only" on public.world_kit for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- accounts by email, for the Kit people too (admins only; auth.users needs security definer)
create or replace function public.admin_world_accounts()
returns table (email text, account_id uuid, joined timestamptz)
language plpgsql stable security definer set search_path = public, auth
as $$
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  return query select lower(u.email)::text, u.id, u.created_at from auth.users u where u.email is not null;
end $$;
revoke all on function public.admin_world_accounts() from public, anon;
grant execute on function public.admin_world_accounts() to authenticated;
