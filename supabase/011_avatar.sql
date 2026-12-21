-- avatar: each person’s own drawn avatar in the library (the choices, not a picture), saved on their profile.
-- People change it only through set_avatar, which touches their own row and nothing else.

alter table public.profiles add column if not exists avatar jsonb;

create or replace function public.set_avatar(a jsonb) returns void
language sql security definer set search_path = public as $$
  insert into public.profiles (user_id, email, avatar)
  values (auth.uid(), (select email from auth.users where id = auth.uid()), a)
  on conflict (user_id) do update set avatar = excluded.avatar;
$$;
revoke all on function public.set_avatar(jsonb) from public, anon;
grant execute on function public.set_avatar(jsonb) to authenticated;
