-- Mystica in the app: her saved conversation, and a reset that reaches the phone.
--
-- 1. mystica_threads (027) had row-level security but no table grants for signed-in people, so every save from the
--    app was refused and nobody’s conversation reached their account (each phone kept its own). This lets each person
--    read and write their own row; the “own thread” policy still limits them to it.
grant select, insert, update, delete on public.mystica_threads to authenticated;

-- 2. A phone keeps its own copy of the free minutes, so removing mm_talk_left alone never reached it. The trial reset
--    now also leaves a time (mm_talk_reset): the app sees it at the next sign-in or open, forgets its copy and offers the
--    free minutes again. (mm_talk_fresh, set by hand, also starts the conversation over on their phone.)
create or replace function public.admin_mystica_reset(target uuid, trial boolean default false, minutes boolean default false)
returns void
language plpgsql volatile security definer set search_path = public, auth
as $$
declare em text;
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  select coalesce(u.email, p.email) into em from public.profiles p left join auth.users u on u.id = p.user_id where p.user_id = target;
  if em is null then raise exception 'no such person'; end if;
  if trial then
    update auth.users set raw_user_meta_data = (raw_user_meta_data - 'mm_talk_left')
        || jsonb_build_object('mm_talk_reset', (extract(epoch from now()) * 1000)::bigint)
      where id = target;
    update public.mystica_strategies set session = session || '{"won": false, "left": 0, "cap": 0}'::jsonb, updated_at = now()
      where lower(email) = lower(em) and session is not null and session ->> 'paidId' is null;
  end if;
  if minutes then
    update auth.users set raw_user_meta_data = raw_user_meta_data || '{"mm_talk_left": 0}'::jsonb
      where id = target and raw_user_meta_data ? 'mm_talk_left';
    update public.mystica_strategies set session = session || '{"left": 0}'::jsonb, updated_at = now()
      where lower(email) = lower(em) and session is not null;
  end if;
end $$;
