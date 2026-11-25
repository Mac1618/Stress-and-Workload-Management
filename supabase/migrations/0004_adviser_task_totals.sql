-- Lets advisers see each student's workload as totals only — active hours,
-- open tasks, overdue tasks — without exposing task titles or descriptions.
-- tasks stays owner-only under RLS; this function is the one window into it.
-- Run this in the Supabase SQL Editor AFTER 0003. Safe to run more than once.

create or replace function public.student_task_totals()
returns table (
  user_id uuid,
  active_hours numeric,
  open_tasks int,
  overdue_tasks int
)
language sql
security definer
stable
set search_path = public
as $$
  select
    t.user_id,
    coalesce(sum(t.estimated_hours) filter (where t.status <> 'Completed'), 0),
    (count(*) filter (where t.status <> 'Completed'))::int,
    (count(*) filter (where t.status <> 'Completed' and t.due_date < current_date))::int
  from public.tasks t
  -- security definer skips RLS, so gate on the caller: anyone who isn't an
  -- adviser gets no rows at all.
  where public.is_adviser()
  group by t.user_id;
$$;

revoke all on function public.student_task_totals() from public, anon;
grant execute on function public.student_task_totals() to authenticated;
