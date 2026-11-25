-- Workload is now measured by how many unfinished tasks a student has, not
-- by estimated hours. Adds the task-count thresholds and capacity; the old
-- *_hours columns are left in place (unused) so nothing that reads them breaks.
-- Run this in the Supabase SQL Editor AFTER 0004. Safe to run more than once.

alter table public.workload_config
  add column if not exists low_max_tasks int not null default 3,
  add column if not exists medium_max_tasks int not null default 6,
  add column if not exists capacity_max_tasks int not null default 10;
