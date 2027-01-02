-- 048: videos people add when they start something in Mystic Studios (stage/studio, Start new → Add a video).
-- A private bucket: a signed-in person may add a new file under uploads/in/<uuid>/…; nobody can list, read, replace or remove one
-- except Mystic (admin) and the service role. Friends through the friend link have no account, so for now they can’t add a video
-- (the step isn’t shown to them); that would need a narrow signed-upload function.
-- Limits are the bucket’s: 50 MB a file (the free plan’s cap), video only. Uploads are resumable (TUS) from the browser.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('uploads', 'uploads', false, 52428800, array['video/*'])
on conflict (id) do update set public = false, file_size_limit = 52428800, allowed_mime_types = array['video/*'];

drop policy if exists "studio uploads: signed in adds a new one" on storage.objects;
create policy "studio uploads: signed in adds a new one" on storage.objects for insert to authenticated
  with check (bucket_id = 'uploads' and name ~ '^in/[0-9a-f-]{36}/[A-Za-z0-9._-]{1,80}$');
drop policy if exists "studio uploads: Mystic reads" on storage.objects;
create policy "studio uploads: Mystic reads" on storage.objects for select to authenticated
  using (bucket_id = 'uploads' and public.is_admin());

-- where a submission’s video lives (a path in the uploads bucket, never a public link)
alter table public.studio_comets add column if not exists video text check (video is null or video ~ '^in/[0-9a-f-]{36}/[A-Za-z0-9._-]{1,80}$');
alter table public.studio_notes  add column if not exists video text check (video is null or video ~ '^in/[0-9a-f-]{36}/[A-Za-z0-9._-]{1,80}$');
notify pgrst, 'reload schema';
