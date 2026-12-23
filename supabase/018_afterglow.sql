-- Afterglow is one word: new accounts, and the default name on existing ones.
create or replace function public.mm_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.circles (user_id, position, name) values
    (new.id, 1, 'Self'), (new.id, 2, 'Ohana'), (new.id, 3, 'Collective'),
    (new.id, 4, 'Afterglow'), (new.id, 5, 'Kumara')
  on conflict do nothing;
  return new;
end $$;
update public.circles set name = 'Afterglow' where name = 'After Glow';
