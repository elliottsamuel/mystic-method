-- Cosmic Creativity joins the library, and purchases grant access on their own.
-- pending_grants: Stripe (through the stripe-kit function) records the buyer’s email and product here.
-- claim_grants(): run when someone opens the library; moves any grants for their email into entitlements.
alter table public.entitlements drop constraint if exists entitlements_product_check;
alter table public.entitlements add constraint entitlements_product_check check (product in ('mystic-method', 'mlam', 'cosmic'));
create table if not exists public.pending_grants (
  email text not null,
  product text not null check (product in ('mystic-method', 'mlam', 'cosmic')),
  source text not null default 'stripe',
  created_at timestamptz not null default now(),
  primary key (email, product));
alter table public.pending_grants enable row level security;   -- no policies: only the service role touches it
create or replace function public.claim_grants() returns int
language plpgsql security definer set search_path = public as $$
declare n int; me text := lower((select email from auth.users where id = auth.uid()));
begin
  if me is null then return 0; end if;
  insert into public.entitlements (user_id, product, source)
    select auth.uid(), product, source from public.pending_grants where lower(email) = me
    on conflict (user_id, product) do nothing;
  get diagnostics n = row_count;
  delete from public.pending_grants where lower(email) = me;
  return n;
end $$;
revoke all on function public.claim_grants() from public, anon;
grant execute on function public.claim_grants() to authenticated;
