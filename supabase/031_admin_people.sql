-- Admin · People: how each person is engaging (counts and dates only), giving Mystica minutes, and deleting an account.
-- Admins only: every function checks public.is_admin(), the same pattern as 030_admin_mystica.sql.
-- SECURITY DEFINER because these facts live where an admin’s browser can’t read or write under RLS (auth.*, other people’s rows).
--
-- What admin_people() never returns: anything a person wrote or said (goal titles, answers, Mystica conversations,
-- strategies, feedback text, what they named in Kūm). Only counts, dates and yes/no.
-- What it can’t know: visits while signed out, and Kūm plays (public.app_events is anonymous by design, see 021, and is
-- deliberately NOT linked to anyone here).
--
-- Where each fact comes from:
--   joined                   profiles.created_at
--   last_active              the latest of: their sign-in being refreshed (auth.sessions, auth.refresh_tokens, last_sign_in_at),
--                            course progress saved, goals or steps changed, Mystica (app thread, voice, her page)
--   days_seen                distinct days (UTC) their signed-in session was refreshed. A lower bound: signing out clears
--                            a session’s history, and a visit while signed out can’t be seen
--   from_kum / from_app      sign-up came with a Kūm answer (want_2027) / through the Mystic Method app’s first flow (mm_first):
--                            only whether it’s there, never what it says
--   source                   traffic source her page recorded on their first saved visit (session.src.s: instagram, tiktok, direct…)
--   align_*                  Align with your desire (course_progress ‘kumara’): watched the story, days marked done, brought a Kūm answer
--   course_*                 Mystic Method course (course_progress ‘mystic-method’): started, days done of 5, finished
--   goals                    their active goals (currents, not the ‘life’ one), as the Meadow and the app list them
--   app_steps / app_done     steps in the Mystic Method app (drops), and how many they’ve ticked off
--   app_other                other things they’ve added in the app (feelings, links, resources, keep close, ripples)
--   app_last                 when they last added something in the app
--   mystica_msgs             how many messages are in their Mystica thread in the app (the count only)
--   voice_seconds / calls    Mystica voice: seconds used, calls made
--   vip_goals / vip_shared   her VIP welcome wrote their goals for the year / they chose to share them with Mystic
--   notes_sent               how many times they’ve sent feedback from the Meadow
--   updates                  whether they get update emails

create or replace function public.admin_people()
returns table (user_id uuid, joined timestamptz, confirmed boolean, last_active timestamptz, days_seen int,
               from_kum boolean, from_app boolean, source text,
               align_intro boolean, align_days int, align_want boolean,
               course_started boolean, course_days int, course_finished boolean,
               goals int, app_steps int, app_done int, app_other int, app_last timestamptz,
               mystica_msgs int, voice_seconds int, voice_calls int, vip_goals boolean, vip_shared boolean,
               notes_sent int, updates boolean)
language plpgsql stable security definer set search_path = public, auth
as $$
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  return query
  select p.user_id, p.created_at, u.email_confirmed_at is not null,
    greatest(se.last_at, cp.last_at, g.last_at, ap.last_at, th.updated_at, vu.updated_at, ms.last_at),
    coalesce(se.days, 0)::int,
    coalesce(u.raw_user_meta_data ? 'want_2027', false), coalesce(u.raw_user_meta_data ? 'mm_first', false),
    ms.src,
    coalesce((k.state ->> 'intro') is not null, false),
    coalesce((select count(*) from jsonb_object_keys(case when jsonb_typeof(k.state) = 'object' then k.state else '{}' end) x
              where x ~ '^d[0-9]+done$'), 0)::int,
    coalesce(nullif(k.state ->> 'want', '') is not null, false),
    coalesce(c.state ? 'path' or c.state ? 'start' or c.state ? 'done', false),
    coalesce((select count(*) from jsonb_object_keys(case when jsonb_typeof(c.state -> 'done') = 'object' then c.state -> 'done' else '{}' end)), 0)::int,
    coalesce((c.state ->> 'finished')::boolean, false),
    coalesce(g.n, 0)::int, coalesce(ap.steps, 0)::int, coalesce(ap.done, 0)::int, coalesce(ap.other, 0)::int, ap.last_at,
    case when jsonb_typeof(th.msgs) = 'array' then jsonb_array_length(th.msgs) else 0 end,
    coalesce(vu.seconds_used, 0), coalesce(vc.n, 0)::int,
    coalesce(ms.vip, false), coalesce(ms.shared, false),
    (select count(*) from public.feedback f where f.user_id = p.user_id)::int,
    p.updates
  from public.profiles p
  left join auth.users u on u.id = p.user_id
  left join lateral (
    select max(t.at) as last_at, count(distinct (t.at at time zone 'utc')::date) as days from (
      select rt.created_at as at from auth.refresh_tokens rt where rt.user_id = p.user_id::text
      union all select coalesce(s.refreshed_at::timestamptz, s.updated_at, s.created_at) from auth.sessions s where s.user_id = p.user_id
      union all select u.last_sign_in_at where u.last_sign_in_at is not null) t
  ) se on true
  left join public.course_progress k on k.user_id = p.user_id and k.product = 'kumara'
  left join public.course_progress c on c.user_id = p.user_id and c.product = 'mystic-method'
  left join lateral (select max(x.updated_at) as last_at from public.course_progress x where x.user_id = p.user_id) cp on true
  left join lateral (
    select count(*) filter (where cu.status = 'active') as n, max(greatest(cu.updated_at, cu.created_at)) as last_at
    from public.currents cu where cu.user_id = p.user_id and cu.kind <> 'life'
  ) g on true
  left join lateral (
    select (select count(*) from public.drops d where d.user_id = p.user_id) as steps,
      (select count(*) from public.drops d where d.user_id = p.user_id and (d.done_at is not null or coalesce(cardinality(d.done_dates), 0) > 0)) as done,
      (select count(*) from public.feelings x where x.user_id = p.user_id) + (select count(*) from public.links x where x.user_id = p.user_id)
        + (select count(*) from public.resources x where x.user_id = p.user_id) + (select count(*) from public.keep_close x where x.user_id = p.user_id)
        + (select count(*) from public.ripples x where x.user_id = p.user_id) as other,
      greatest((select max(greatest(d.created_at, d.done_at)) from public.drops d where d.user_id = p.user_id),
               (select max(x.created_at) from public.feelings x where x.user_id = p.user_id),
               (select max(x.created_at) from public.links x where x.user_id = p.user_id),
               (select max(x.created_at) from public.resources x where x.user_id = p.user_id)) as last_at
  ) ap on true
  left join public.mystica_threads th on th.user_id = p.user_id
  left join public.voice_usage vu on vu.user_id = p.user_id
  left join lateral (select count(*) as n from public.voice_calls v where v.user_id = p.user_id) vc on true
  left join lateral (
    select max(s.updated_at) as last_at,
      (array_agg(s.session -> 'src' ->> 's' order by s.created_at) filter (where s.session -> 'src' ->> 's' is not null))[1] as src,
      bool_or(s.visit like 'vip-%' and s.strategy is not null) as vip,
      bool_or(s.visit like 'vip-%' and exists (select 1 from public.build_feedback bf
               where bf.kind = 'vip_share' and bf.rating = 'share' and bf.visit = substr(s.visit, 5))) as shared
    from public.mystica_strategies s
    where lower(s.email) = lower(coalesce(u.email, p.email))
  ) ms on true
  order by p.created_at;
end $$;

-- add minutes to someone’s time with Mystica (1 to 600 at a time).
-- Where they go: her page’s saved session for their email (public.mystica_strategies.session: left / cap in seconds, paidId),
-- because that’s the one place today’s clients pick up a change made on the server, with no deploy:
--   · the Meadow shows “Continue with Mystica · N min left” for any row with left > 0 and a paidId, linking to /build/?resume=1
--   · /build/ (signed in) takes the latest saved session from the server when they arrive that way, or when the phone has no
--     paid session of its own, and then the Mystic Method app on the same phone shares those minutes (both read “mm-build”)
-- Not the app’s free minutes (auth.users mm_talk_left): a phone that has used them keeps its own count and never reads the account again.
-- The row they get: their latest saved session from her page (not the VIP welcome’s row), with the minutes added on top.
-- A gift on a never-paid row gets paidId ‘gift-…’ so the clients treat it as minutes to spend (it matches no Stripe checkout).
-- No saved session yet: a new row (visit ‘gift-…’) that opens straight onto her conversation, as a checkout on a new phone does.
-- Any of the app’s free minutes they still have are folded in (and set to 0 on the account), because once paid minutes exist the
-- clients show those instead of the free ones: this way “they have 3 min, after adding 30 they have 33” stays true.
create or replace function public.admin_give_minutes(target uuid, minutes int)
returns int   -- the seconds they now have on that row
language plpgsql volatile security definer set search_path = public, auth
as $$
declare em text; rid uuid; sec int; tag text; out_left int; free_left int;
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  if minutes is null or minutes < 1 or minutes > 600 then raise exception 'Add between 1 and 600 minutes at a time.'; end if;
  select coalesce(u.email, p.email) into em from public.profiles p left join auth.users u on u.id = p.user_id where p.user_id = target;
  if em is null then raise exception 'no such person'; end if;
  select case when (u.raw_user_meta_data ->> 'mm_talk_left') ~ '^[0-9]+$' then (u.raw_user_meta_data ->> 'mm_talk_left')::int else 0 end
    into free_left from auth.users u where u.id = target;
  sec := minutes * 60; tag := 'gift-' || to_char(now(), 'YYYYMMDDHH24MISS');
  select s.id into rid from public.mystica_strategies s
    where lower(s.email) = lower(em) and s.session is not null and s.visit not like 'vip-%'
    order by s.updated_at desc limit 1;
  if rid is null then
    insert into public.mystica_strategies (email, visit, session, updated_at)
    values (lower(em), tag, jsonb_build_object('won', true, 'seen', true, 'intro', true, 'rvDone', true, 'snap', jsonb_build_object('title', ''),
            'at', 14, 'left', sec, 'cap', sec, 'paidId', tag, 'paid', true, 'qtyDone', true, 'gift', sec), now())
    returning id, (session ->> 'left')::int into rid, out_left;
  else
    update public.mystica_strategies s set session = s.session || jsonb_build_object(
        'left', greatest(coalesce((s.session ->> 'left')::int, 0), 0) + sec,
        'cap', greatest(coalesce((s.session ->> 'cap')::int, 0), 0) + sec,
        'paidId', coalesce(s.session ->> 'paidId', tag), 'paid', true, 'won', true,
        'qtyDone', coalesce((s.session ->> 'qtyDone')::boolean, s.session ->> 'paidId' is null),
        'gift', coalesce((s.session ->> 'gift')::int, 0) + sec),
      updated_at = now()
    where s.id = rid
    returning (s.session ->> 'left')::int into out_left;
  end if;
  if coalesce(free_left, 0) > 0 then
    update public.mystica_strategies set session = session || jsonb_build_object('left', (session ->> 'left')::int + free_left, 'cap', (session ->> 'cap')::int + free_left)
      where id = rid;
    update auth.users set raw_user_meta_data = raw_user_meta_data || '{"mm_talk_left": 0}'::jsonb where id = target;
    out_left := out_left + free_left;
  end if;
  return out_left;
end $$;

-- delete one person’s account, for good.
-- Removing them from auth.users removes, by cascade: their profile, programs (entitlements), course progress, goals (currents),
-- circles, steps (drops), links, feelings, resources, ripples, keep close, approvals, their Mystica thread, voice minutes and calls,
-- and the feedback they sent. Programs they granted to others stay (granted_by becomes empty).
-- Refuses: anyone who isn’t an admin, deleting yourself, and deleting another admin (remove their admin role first).
-- with_mystica: also remove what her page saved under their email (public.mystica_strategies: strategy, session, minutes).
--   Off by default: those rows are keyed by email, not by account, and they’re what that email returns to on her page
--   (paid minutes included). Payment records (public.mystica_purchases, Stripe) are never touched.
-- Not removed here: photos in the profile-avatars storage bucket (folder named by their user id; remove in the dashboard if wanted)
-- and pending grants waiting for that email.
create or replace function public.admin_delete_user(target uuid, with_mystica boolean default false)
returns void
language plpgsql volatile security definer set search_path = public, auth
as $$
declare em text;
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  if target = auth.uid() then raise exception 'You can’t delete your own account here.' using errcode = '42501'; end if;
  if exists (select 1 from public.profiles where user_id = target and role = 'admin') then
    raise exception 'This person is an admin. Remove their admin role first.' using errcode = '42501'; end if;
  select coalesce(u.email, p.email) into em from public.profiles p left join auth.users u on u.id = p.user_id where p.user_id = target;
  if not found then select u.email into em from auth.users u where u.id = target; if not found then raise exception 'no such person'; end if; end if;
  if with_mystica and em is not null then delete from public.mystica_strategies where lower(email) = lower(em); end if;
  delete from auth.users where id = target;
  delete from public.profiles where user_id = target;   -- in case a profile had no account behind it
end $$;

revoke all on function public.admin_people() from public, anon;
revoke all on function public.admin_give_minutes(uuid, int) from public, anon;
revoke all on function public.admin_delete_user(uuid, boolean) from public, anon;
grant execute on function public.admin_people() to authenticated;
grant execute on function public.admin_give_minutes(uuid, int) to authenticated;
grant execute on function public.admin_delete_user(uuid, boolean) to authenticated;
