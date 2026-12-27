-- goals, ranked within a circle (app v1.92.0). A goal is a top-level current in a circle; goal_rank is its place
-- in that circle (1 = the circle’s #1 goal, shown on the lake). The first five are the circle’s Level 5 goals,
-- the ones after them the next level down. Separate from priority, which ranks every current across all circles.
-- The table keeps its row-level security (own rows only) and grants; this only adds a column.
alter table public.currents add column if not exists goal_rank int;
create index if not exists currents_goal_rank on public.currents (user_id, goal_rank) where goal_rank is not null;
