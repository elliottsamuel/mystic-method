-- things waiting for the owner’s approval (videos the assistant edits); the assistant adds them with service access,
-- the owner only reads and decides: approve, or send notes, and set the caption
create table if not exists public.approvals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  current_id uuid null references public.currents on delete set null,
  kind text not null default 'video',
  title text,
  media_path text,
  caption text,
  status text not null default 'waiting' check (status in ('waiting', 'approved', 'notes')),
  notes text,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create index if not exists approvals_user_status on public.approvals (user_id, status);
alter table public.approvals enable row level security;
drop policy if exists "own approvals read" on public.approvals;
create policy "own approvals read" on public.approvals for select to authenticated using (user_id = auth.uid());
drop policy if exists "own approvals decide" on public.approvals;
create policy "own approvals decide" on public.approvals for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, update on public.approvals to authenticated;

-- the videos themselves: a private bucket, each person reads only their own folder, through short-lived signed links
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('review', 'review', false, 104857600, array['video/mp4', 'video/quicktime', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;
drop policy if exists "review_own_read" on storage.objects;
create policy "review_own_read" on storage.objects for select to authenticated
  using (bucket_id = 'review' and (storage.foldername(name))[1] = (auth.uid())::text);

-- approvals can also hold documents: kind 'doc' with a link to the draft
alter table public.approvals add column if not exists url text;
alter table public.approvals drop constraint if exists approvals_kind;
alter table public.approvals add constraint approvals_kind check (kind in ('video', 'doc'));
