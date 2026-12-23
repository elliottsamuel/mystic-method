-- A Circle’s vision in two parts: how it looks (River) and how it feels (Lake).
alter table public.circles add column if not exists vision_river text not null default '', add column if not exists vision_lake text not null default '';
