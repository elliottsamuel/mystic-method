-- 047: live status for Mystic Studios. Claude's sessions write what they're working on; the Studio shows it.
create table if not exists public.studio_status (
  item       text primary key,                 -- the studio.json id (film or project), e.g. 'sales-pitch'
  state      text not null default 'idle' check (state in ('idle','revising','rendering','ready','waiting')),
  version    text,                              -- e.g. 'round 6', 'v7'
  doing      text,                              -- one plain line: what’s happening now
  questions  jsonb not null default '[]'::jsonb,-- the big questions / notes being worked through: ["…", "…"]
  steps      jsonb not null default '[]'::jsonb,-- optional progress: [{"t":"…","done":true}]
  started_at timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.studio_status enable row level security;
drop policy if exists "studio_status read" on public.studio_status;
create policy "studio_status read" on public.studio_status for select using (true);   -- shown to everyone let into the Studio; no personal data here
-- writes only with the service role (Claude’s helper, reels/kit/studio_status.py)
grant select on public.studio_status to anon, authenticated;   -- the read policy needs the grant too
