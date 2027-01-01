-- Stage v1.151: a current keeps its updates. Each time you open a current and change it, that's an update (1, 2, 3…),
-- with every field's before and after, so any field's history can be read back. Notes left for Mystica (not live) wait here
-- as pending; Mystica answers with proposed changes, which you accept, keep yours, or edit. Additive: one new table.
create table if not exists public.current_updates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  current_id uuid not null references public.currents on delete cascade,
  kind text not null default 'edit' check (kind in ('edit', 'note', 'proposal')),
  n int,                                   -- the update number this made (edits), or the one it was written against (notes, proposals)
  body text,                               -- a note for Mystica, in their words (typed or spoken)
  via text check (via in ('type', 'talk')),
  changes jsonb not null default '{}'::jsonb,   -- { field: { from, to, decision? } }; decision: accepted | kept | edited
  drops jsonb not null default '[]'::jsonb,     -- drops added during the update
  status text not null default 'done' check (status in ('done', 'pending', 'processed', 'proposed', 'reviewed')),
  reply text,                              -- what Mystica says back with a proposal
  created_at timestamptz not null default now(),
  processed_at timestamptz
);
create index if not exists current_updates_current on public.current_updates (current_id, created_at);
create index if not exists current_updates_pending on public.current_updates (status) where status in ('pending', 'proposed');
alter table public.current_updates enable row level security;
drop policy if exists own_rows on public.current_updates;
create policy own_rows on public.current_updates for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.current_updates to authenticated;
