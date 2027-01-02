-- 052: a voice note, when dictation can’t have the mic (Studio v0.29). The audio goes to the private uploads bucket (members only,
-- as videos do: 048/049) and the note points at it. Only Mystic reads notes, and gets a six-hour link to listen.
update storage.buckets set allowed_mime_types = array['video/*', 'audio/*'] where id = 'uploads';
alter table public.studio_notes add column if not exists audio text
  check (audio is null or audio ~ '^in/[0-9a-f-]{36}/[A-Za-z0-9._-]{1,80}$');
notify pgrst, 'reload schema';
