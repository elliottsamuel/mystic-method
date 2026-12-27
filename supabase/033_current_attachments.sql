-- attachments on a current: a video, a photo or a file uploaded from the phone (links stay in public.resources).
-- Each person sees and changes only their own rows; the files sit in a private bucket, one folder per person,
-- read through short-lived signed links. App v1.88.0 shows the section before this runs and turns uploads on after.
create table if not exists public.current_attachments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  current_id uuid not null references public.currents on delete cascade,
  kind text not null default 'file' check (kind in ('video', 'image', 'file')),
  title text,
  storage_path text,            -- <user id>/<current id>/<time>-<file name> in the attachments bucket
  url text,                     -- or a public link to the file, for rows the assistant adds by hand
  mime text,
  size_bytes bigint,
  position int not null default 0,
  created_at timestamptz not null default now(),
  check (storage_path is not null or url is not null)
);
create index if not exists current_attachments_current on public.current_attachments (current_id, position);
create index if not exists current_attachments_user on public.current_attachments (user_id);
alter table public.current_attachments enable row level security;
drop policy if exists own_rows on public.current_attachments;
create policy own_rows on public.current_attachments for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.current_attachments to authenticated;

-- the files: private, 500 MB each (the project-wide upload limit in Storage settings must be at least this),
-- and each person can read, add and remove files only inside the folder named after their own id
insert into storage.buckets (id, name, public, file_size_limit)
values ('attachments', 'attachments', false, 524288000)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;
drop policy if exists "attachments_own_read" on storage.objects;
create policy "attachments_own_read" on storage.objects for select to authenticated
  using (bucket_id = 'attachments' and (storage.foldername(name))[1] = (auth.uid())::text);
drop policy if exists "attachments_own_insert" on storage.objects;
create policy "attachments_own_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'attachments' and (storage.foldername(name))[1] = (auth.uid())::text);
drop policy if exists "attachments_own_update" on storage.objects;
create policy "attachments_own_update" on storage.objects for update to authenticated
  using (bucket_id = 'attachments' and (storage.foldername(name))[1] = (auth.uid())::text)
  with check (bucket_id = 'attachments' and (storage.foldername(name))[1] = (auth.uid())::text);
drop policy if exists "attachments_own_delete" on storage.objects;
create policy "attachments_own_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'attachments' and (storage.foldername(name))[1] = (auth.uid())::text);
