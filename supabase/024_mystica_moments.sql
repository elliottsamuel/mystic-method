-- Mystica moments: a daily count of replies per visitor (a hash, never an address) and overall ("*").
-- No words are stored. Only the service role writes or reads it.
create table if not exists public.mystica_moments (
  day date not null,
  visitor text not null,
  replies int not null default 0,
  primary key (day, visitor)
);
alter table public.mystica_moments enable row level security;
