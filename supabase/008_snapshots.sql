-- A and B become one snapshot each instead of up to five lines.
-- B (where I’m going) is a clear picture of what I’m creating; A (where I am) is
-- the latest reflection on where I stand. Both keep their earlier versions.
alter table public.currents
  add column if not exists a_text text,
  add column if not exists b_text text,
  add column if not exists a_updated_at timestamptz,
  add column if not exists b_updated_at timestamptz,
  add column if not exists b_history jsonb not null default '[]'::jsonb;

-- fold the old lines into each snapshot, one per line
update public.currents c set
  a_text = coalesce((select string_agg(nullif(trim(x->>'a'), ''), E'\n' order by n) from jsonb_array_elements(c.shifts) with ordinality as t(x, n)), nullif(c.a_short, ''), ''),
  b_text = coalesce((select string_agg(nullif(trim(x->>'b'), ''), E'\n' order by n) from jsonb_array_elements(c.shifts) with ordinality as t(x, n)), nullif(c.b_short, ''), ''),
  a_updated_at = c.updated_at, b_updated_at = c.updated_at
where c.a_text is null and c.b_text is null;

-- earlier A’s saved as lists become text too
update public.currents c set a_history = (
  select coalesce(jsonb_agg(case when h ? 'text' then h else jsonb_build_object('at', h->'at', 'text',
    (select string_agg(v, E'\n') from jsonb_array_elements_text(h->'a') as v)) end order by n), '[]'::jsonb)
  from jsonb_array_elements(c.a_history) with ordinality as t(h, n))
where jsonb_array_length(c.a_history) > 0;
