-- Mystica (beta) starts as a written conversation: count replies, alongside voice seconds for later.
alter table public.voice_usage add column if not exists replies_used integer not null default 0;
