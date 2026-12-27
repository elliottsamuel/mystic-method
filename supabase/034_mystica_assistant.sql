-- Mystica as an assistant in the app (assist.js, v1.89.0).
--
-- 1. Who a current is for: the Mystic Method walks a current from where they are to where they’re going, and the other
--    person in it. One short line, written with Mystica (“My kids, who want me to play with them.”). The app only asks
--    about it once this column exists (it checks that the loaded rows carry it), so nothing breaks before this runs.
alter table public.currents add column if not exists them text not null default '';

-- 2. An admin’s notes to Claude, said to Mystica in the app (“make these buttons bigger”), land in the same queue as notes
--    on videos and drafts: public.approvals, kind 'mystica', status 'notes' (title = the note, notes = the note, what was
--    said and where). The hourly check that reads approvals (reels/kit/approvals.py) shows them with the rest.
--    Only admins can add them, only for themselves, only as notes.
alter table public.approvals drop constraint if exists approvals_kind;
alter table public.approvals add constraint approvals_kind check (kind in ('video', 'doc', 'mystica'));
drop policy if exists "admin notes via mystica" on public.approvals;
create policy "admin notes via mystica" on public.approvals for insert to authenticated
  with check (user_id = auth.uid() and public.is_admin() and kind = 'mystica' and status = 'notes');
grant insert on public.approvals to authenticated;
