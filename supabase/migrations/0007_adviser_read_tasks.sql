-- Lets advisers read every student's tasks, for the Class Checklist's task
-- export. Until now advisers only saw task totals (0004, 0006).
-- Read only: tasks_owner_all still keeps adding, editing, and deleting a
-- task to the student who owns it.
-- Run this in the Supabase SQL Editor AFTER 0006. Safe to run more than once.

drop policy if exists "tasks_select_adviser" on public.tasks;

create policy "tasks_select_adviser" on public.tasks
  for select using (public.is_adviser());
