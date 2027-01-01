-- Stage v1.150: a video is a place for feedback. Tap while watching to leave a note at that moment (typed or spoken),
-- and invite someone by email to watch the same item and add their own notes. Additive only: two new tables, three
-- helper functions, one storage policy per bucket. Nothing here changes what the production app reads.

-- who may see and note an item: its owner, or someone it was shared with (by their signed-in id or their email)
create table if not exists public.media_shares (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  approval_id uuid null references public.approvals on delete cascade,
  attachment_id uuid null references public.current_attachments on delete cascade,
  email text not null,
  token uuid not null default gen_random_uuid() unique,
  invitee_id uuid null references auth.users on delete set null,
  status text not null default 'invited' check (status in ('invited', 'accepted', 'removed')),
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  emailed_at timestamptz,                 -- set by a server function once real invite emails are sent
  check (approval_id is not null or attachment_id is not null)
);
create index if not exists media_shares_owner on public.media_shares (owner_id);
create index if not exists media_shares_email on public.media_shares (lower(email));
alter table public.media_shares enable row level security;
drop policy if exists "owner shares" on public.media_shares;
create policy "owner shares" on public.media_shares for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists "invitee reads own share" on public.media_shares;
create policy "invitee reads own share" on public.media_shares for select to authenticated
  using (status <> 'removed' and (invitee_id = auth.uid() or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))));
grant select, insert, update, delete on public.media_shares to authenticated;

-- true when the signed-in person owns the item or it was shared with them
create or replace function public.media_can(p_approval uuid, p_attachment uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(
    (p_approval is not null and exists (select 1 from approvals a where a.id = p_approval and a.user_id = auth.uid()))
    or (p_attachment is not null and exists (select 1 from current_attachments c where c.id = p_attachment and c.user_id = auth.uid()))
    or exists (select 1 from media_shares s where s.status <> 'removed'
      and ((p_approval is not null and s.approval_id = p_approval) or (p_attachment is not null and s.attachment_id = p_attachment))
      and (s.invitee_id = auth.uid() or lower(s.email) = lower(coalesce(auth.jwt() ->> 'email', '')))), false) $$;
grant execute on function public.media_can(uuid, uuid) to authenticated;

-- the notes: one per moment, on an approval (optionally one of its versions, part) or an attachment
create table if not exists public.media_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  approval_id uuid null references public.approvals on delete cascade,
  attachment_id uuid null references public.current_attachments on delete cascade,
  part text null,                          -- which version of an approval with options (A, B…)
  t_seconds numeric not null default 0,
  body text not null,
  author text,                             -- how the writer is named beside the note
  via text not null default 'type' check (via in ('type', 'talk')),
  created_at timestamptz not null default now(),
  check (approval_id is not null or attachment_id is not null)
);
create index if not exists media_notes_approval on public.media_notes (approval_id, t_seconds);
create index if not exists media_notes_attachment on public.media_notes (attachment_id, t_seconds);
alter table public.media_notes enable row level security;
drop policy if exists "notes read" on public.media_notes;
create policy "notes read" on public.media_notes for select to authenticated using (user_id = auth.uid() or public.media_can(approval_id, attachment_id));
drop policy if exists "notes add" on public.media_notes;
create policy "notes add" on public.media_notes for insert to authenticated with check (user_id = auth.uid() and public.media_can(approval_id, attachment_id));
drop policy if exists "notes own change" on public.media_notes;
create policy "notes own change" on public.media_notes for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "notes own remove" on public.media_notes;
create policy "notes own remove" on public.media_notes for delete to authenticated using (user_id = auth.uid());
grant select, insert, update, delete on public.media_notes to authenticated;

-- what has been shared with me: the item's details (never the owner's other rows), for the invitee's River
create or replace function public.media_shared() returns table (share_id uuid, approval_id uuid, attachment_id uuid, kind text, title text, tag text, ask text,
  bucket text, media_path text, options jsonb, owner_name text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select s.id, s.approval_id, s.attachment_id, coalesce(a.kind, c.kind), coalesce(a.title, c.title), a.tag, a.ask,
    case when a.id is not null then 'review' else 'attachments' end, coalesce(a.media_path, c.storage_path), a.options,
    coalesce(u.raw_user_meta_data ->> 'name', split_part(u.email, '@', 1)), s.created_at
  from media_shares s left join approvals a on a.id = s.approval_id left join current_attachments c on c.id = s.attachment_id
  join auth.users u on u.id = s.owner_id
  where s.status <> 'removed' and (s.invitee_id = auth.uid() or lower(s.email) = lower(coalesce(auth.jwt() ->> 'email', '')))
  order by s.created_at desc $$;
grant execute on function public.media_shared() to authenticated;

-- opening an invite link while signed in ties the invite to that person
create or replace function public.media_share_accept(p_token uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare r media_shares;
begin
  if auth.uid() is null then return null; end if;
  update media_shares set invitee_id = coalesce(invitee_id, auth.uid()), status = 'accepted', accepted_at = coalesce(accepted_at, now())
    where token = p_token and status <> 'removed' returning * into r;
  return coalesce(r.approval_id, r.attachment_id);
end $$;
grant execute on function public.media_share_accept(uuid) to authenticated;

-- the file itself: an invitee may read exactly the shared item's file, through a signed link
create or replace function public.media_shared_file(p_bucket text, p_name text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from media_shares s left join approvals a on a.id = s.approval_id left join current_attachments c on c.id = s.attachment_id
    where s.status <> 'removed' and (s.invitee_id = auth.uid() or lower(s.email) = lower(coalesce(auth.jwt() ->> 'email', '')))
      and ((p_bucket = 'review' and (a.media_path = p_name or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(a.options) = 'array' then a.options else '[]'::jsonb end) o where o ->> 'media_path' = p_name)))
        or (p_bucket = 'attachments' and c.storage_path = p_name))) $$;
grant execute on function public.media_shared_file(text, text) to authenticated;
drop policy if exists "review_shared_read" on storage.objects;
create policy "review_shared_read" on storage.objects for select to authenticated using (bucket_id = 'review' and public.media_shared_file('review', name));
drop policy if exists "attachments_shared_read" on storage.objects;
create policy "attachments_shared_read" on storage.objects for select to authenticated using (bucket_id = 'attachments' and public.media_shared_file('attachments', name));
