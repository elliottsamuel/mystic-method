-- Who you’ve been, beside who you’re becoming (vision_lake): each circle holds an old self and a new self.
alter table public.circles add column if not exists old_self text not null default '';
