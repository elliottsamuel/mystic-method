-- 049: People in Mystic Studios. Mystic (admin: public.is_admin(), profiles.role) sees everyone who has joined a stage project and
-- turns their access to each project on or off. Access is the existing stage_access table (044), which the stage gate already
-- honours (shares.json “for”: “invited”); it gains a role so more levels can come later. One level for now: member = everything in
-- that project except deleting.

-- a role per person per project (member for now)
alter table public.stage_access add column if not exists role text not null default 'member';
alter table public.stage_access drop constraint if exists stage_access_role_check;
alter table public.stage_access add constraint stage_access_role_check check (role in ('member'));
drop policy if exists "admin changes roles" on public.stage_access;
create policy "admin changes roles" on public.stage_access for update to authenticated using (public.is_admin()) with check (public.is_admin());
grant update on public.stage_access to authenticated;

-- the name they gave when they joined (only they and Mystic read it, like the rest of the row)
alter table public.stage_climber_requests add column if not exists name text check (name is null or char_length(name) <= 80);

-- “Let Mystic know”: a joined person tells him their account is set up (a studio note he reads)
alter table public.studio_notes drop constraint if exists studio_notes_kind_check;
alter table public.studio_notes add constraint studio_notes_kind_check check (kind in ('note', 'idea', 'thought', 'start-new', 'joined'));

-- People, for Mystic only: who joined, their name and email, when, the projects they can open, and when they last let him know
create or replace function public.admin_stage_people()
returns table (user_id uuid, name text, email text, joined timestamptz, projects text[], let_know timestamptz)
language plpgsql stable security definer set search_path = public, auth
as $$
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  return query
  with ids as (select r.user_id from public.stage_climber_requests r union select a.user_id from public.stage_access a)
  select i.user_id,
    coalesce((select r.name from public.stage_climber_requests r where r.user_id = i.user_id and r.name is not null order by r.created_at desc limit 1),
             u.raw_user_meta_data ->> 'name', u.raw_user_meta_data ->> 'full_name'),
    u.email::text,
    coalesce((select min(r.created_at) from public.stage_climber_requests r where r.user_id = i.user_id), u.created_at),
    coalesce((select array_agg(a.project order by a.project) from public.stage_access a where a.user_id = i.user_id), '{}'),
    (select max(n.at) from public.studio_notes n where n.user_id = i.user_id and n.kind = 'joined')
  from ids i left join auth.users u on u.id = i.user_id
  where not exists (select 1 from public.profiles p where p.user_id = i.user_id and p.role = 'admin')
  order by 4 desc;
end $$;
revoke all on function public.admin_stage_people() from public, anon;
grant execute on function public.admin_stage_people() to authenticated;

-- videos in Studio uploads: people with access to the Studio (and Mystic), not everyone signed in
drop policy if exists "studio uploads: signed in adds a new one" on storage.objects;
drop policy if exists "studio uploads: members add a new one" on storage.objects;
create policy "studio uploads: members add a new one" on storage.objects for insert to authenticated
  with check (bucket_id = 'uploads' and name ~ '^in/[0-9a-f-]{36}/[A-Za-z0-9._-]{1,80}$'
    and (public.is_admin() or exists (select 1 from public.stage_access a where a.user_id = auth.uid() and a.project = 'studio')));
notify pgrst, 'reload schema';
