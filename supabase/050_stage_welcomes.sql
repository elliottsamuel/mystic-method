-- 050: the first-visit welcome on stage pages, once per person per project, on every device. The gate shows a warm welcome the
-- first time someone who has been let in opens a project, then writes welcomed_at. Mystic (admin) can reset a person’s first
-- visit from People: welcomed_at clears and reset_at says when, so a device that remembers an older welcome shows it again.
create table if not exists public.stage_welcomes (
  user_id uuid not null references auth.users (id) on delete cascade,
  project text not null check (char_length(project) between 1 and 40),
  welcomed_at timestamptz,
  reset_at timestamptz,
  primary key (user_id, project)
);
alter table public.stage_welcomes enable row level security;
drop policy if exists "own welcome: read" on public.stage_welcomes;
drop policy if exists "own welcome: add" on public.stage_welcomes;
drop policy if exists "own welcome: change" on public.stage_welcomes;
create policy "own welcome: read" on public.stage_welcomes for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "own welcome: add" on public.stage_welcomes for insert to authenticated with check (user_id = auth.uid());
create policy "own welcome: change" on public.stage_welcomes for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.stage_welcomes from anon;
grant select, insert, update on public.stage_welcomes to authenticated;

-- Reset first visit (Mystic only): the welcome shows again; someone not let in yet goes back to telling him their name
create or replace function public.admin_reset_stage_visit(who uuid, proj text)
returns void language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  insert into public.stage_welcomes (user_id, project, welcomed_at, reset_at) values (who, proj, null, now())
    on conflict (user_id, project) do update set welcomed_at = null, reset_at = now();
  if not exists (select 1 from public.stage_access a where a.user_id = who and a.project = proj) then
    delete from public.stage_climber_requests r where r.user_id = who and r.project = proj;
  end if;
end $$;
revoke all on function public.admin_reset_stage_visit(uuid, text) from public, anon;
grant execute on function public.admin_reset_stage_visit(uuid, text) to authenticated;

-- People also says when each person was first welcomed (per project)
drop function if exists public.admin_stage_people();
create function public.admin_stage_people()
returns table (user_id uuid, name text, email text, joined timestamptz, projects text[], let_know timestamptz, welcomed jsonb)
language plpgsql stable security definer set search_path = public, auth
as $$
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  return query
  with ids as (select r.user_id from public.stage_climber_requests r union select a.user_id from public.stage_access a
               union select w.user_id from public.stage_welcomes w)
  select i.user_id,
    coalesce((select r.name from public.stage_climber_requests r where r.user_id = i.user_id and r.name is not null order by r.created_at desc limit 1),
             u.raw_user_meta_data ->> 'name', u.raw_user_meta_data ->> 'full_name'),
    u.email::text,
    coalesce((select min(r.created_at) from public.stage_climber_requests r where r.user_id = i.user_id), u.created_at),
    coalesce((select array_agg(a.project order by a.project) from public.stage_access a where a.user_id = i.user_id), '{}'),
    (select max(n.at) from public.studio_notes n where n.user_id = i.user_id and n.kind = 'joined'),
    coalesce((select jsonb_object_agg(w.project, w.welcomed_at) from public.stage_welcomes w where w.user_id = i.user_id), '{}'::jsonb)
  from ids i left join auth.users u on u.id = i.user_id
  where not exists (select 1 from public.profiles p where p.user_id = i.user_id and p.role = 'admin')
  order by 4 desc;
end $$;
revoke all on function public.admin_stage_people() from public, anon;
grant execute on function public.admin_stage_people() to authenticated;
notify pgrst, 'reload schema';
