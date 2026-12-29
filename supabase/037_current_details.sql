-- v1.95.0: Details, a small formatted document inside a current (clean HTML: headings, body, lists, bold, italic, quote, divider)
alter table public.currents add column if not exists details text;
-- an approval Mystic has already decided in conversation, or that a newer version replaced, can be closed so it leaves his list
alter table public.approvals drop constraint if exists approvals_status_check;
alter table public.approvals add constraint approvals_status_check check (status in ('waiting', 'approved', 'notes', 'closed'));
