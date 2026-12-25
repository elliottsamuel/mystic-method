-- a drop can carry a linked file (a doc, folder or page); priority 1 marks it important
alter table public.drops add column if not exists url text;
