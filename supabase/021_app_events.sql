-- What people do in the app, for reporting: taps, steps and choices among preset options.
-- Never anything they type, and nothing that identifies them: no email, no user id,
-- no free text. A random id on the device ties one visit's actions together.
create table if not exists public.app_events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  device text not null check (char_length(device) <= 40),     -- random, made on the device
  visit text not null check (char_length(visit) <= 40),       -- random, one per page load
  signed_in boolean not null default false,
  event text not null check (char_length(event) <= 60),
  props jsonb not null default '{}'::jsonb check (pg_column_size(props) <= 2000),
  version text check (char_length(version) <= 20)
);
create index if not exists app_events_at on public.app_events (at);
create index if not exists app_events_event on public.app_events (event, at);

alter table public.app_events enable row level security;
-- anyone may add an event; nobody can read them through the app (reports run on our side)
drop policy if exists "anyone can add events" on public.app_events;
create policy "anyone can add events" on public.app_events for insert to anon, authenticated with check (true);
