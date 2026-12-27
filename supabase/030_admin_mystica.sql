-- Admin · People: what each person has with Mystica, and a reset.
-- Admins only: both functions check public.is_admin() (the same profiles.role = 'admin' the Meadow reads for S.role).
-- SECURITY DEFINER because the facts live where an admin’s browser can’t read or write under RLS:
--   auth.users.raw_user_meta_data ->> 'mm_talk_left'  the Mystic Method app’s one-time free minutes (seconds left), written by
--                                                    mystica-core once someone says yes to them; absent = never taken on this account
--   public.mystica_strategies (by email)              the builder (/build/), once they saved with their email: session.won (won the
--                                                    free minutes in the game), session.left / cap (seconds), session.paidId (Stripe
--                                                    checkout), session.year, and the strategy Mystica wrote
--   public.mystica_purchases (by sid = paidId)        how many 25-minute sessions each checkout bought
-- Anything on a person’s device only (the builder before they gave an email, the app’s guest minutes) can’t be seen or reset here.

create or replace function public.admin_mystica()
returns table (user_id uuid, email text, app_free_left int, build_rows int, build_won boolean, build_left int, build_cap int,
               paid_checkouts int, paid_sessions int, year_paid boolean, has_strategy boolean, last_seen timestamptz)
language plpgsql stable security definer set search_path = public, auth
as $$
begin
  if not public.is_admin() then raise exception 'admins only' using errcode = '42501'; end if;
  return query
  select p.user_id, coalesce(u.email, p.email)::text,
    case when (u.raw_user_meta_data ->> 'mm_talk_left') ~ '^-?[0-9]+$' then (u.raw_user_meta_data ->> 'mm_talk_left')::int end,
    coalesce(b.n, 0)::int, coalesce(b.won, false), b.left_s, b.cap_s,
    coalesce(b.checkouts, 0)::int,
    coalesce((select sum(mp.quantity) from public.mystica_purchases mp where mp.sid = any(b.sids)), 0)::int,
    coalesce(b.yr, false), coalesce(b.strat, false), b.last_at
  from public.profiles p
  left join auth.users u on u.id = p.user_id
  left join lateral (
    select count(*) as n,
      bool_or((s.session ->> 'won')::boolean) as won,
      (array_agg((s.session ->> 'left')::int order by s.updated_at desc) filter (where s.session ? 'left'))[1] as left_s,
      (array_agg((s.session ->> 'cap')::int order by s.updated_at desc) filter (where s.session ->> 'cap' ~ '^[0-9]+$'))[1] as cap_s,
      count(distinct s.session ->> 'paidId') as checkouts,
      array_agg(distinct s.session ->> 'paidId') filter (where s.session ->> 'paidId' is not null) as sids,
      bool_or(s.session ->> 'year' is not null) as yr,
      bool_or(s.strategy is not null) as strat,
      max(s.updated_at) as last_at
    from public.mystica_strategies s
    where lower(s.email) = lower(coalesce(u.email, p.email))
  ) b on true
  order by p.created_at;
end $$;

-- reset one person’s Mystica, on the server only:
--   trial:   the app’s free minutes are offered again (mm_talk_left removed); in the builder, rows with no payment go back to
--            “hasn’t won yet” (won false, 0 minutes). Paid rows are left alone, so a paid session is never thrown back to the game.
--   minutes: their minutes go to 0: the app’s free minutes (if taken) and every builder row’s seconds left.
-- Their strategy, payments and everything else stay as they are.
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
    update auth.users set raw_user_meta_data = raw_user_meta_data - 'mm_talk_left' where id = target;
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

revoke all on function public.admin_mystica() from public, anon;
revoke all on function public.admin_mystica_reset(uuid, boolean, boolean) from public, anon;
grant execute on function public.admin_mystica() to authenticated;
grant execute on function public.admin_mystica_reset(uuid, boolean, boolean) to authenticated;
