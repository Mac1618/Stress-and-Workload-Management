-- Adds a grade (7–12) to each section so the app can label students by their
-- real grade instead of a hard-coded one, and converts existing sections
-- named "Grade N - X" into grade N + name X.
-- Run this in the Supabase SQL Editor AFTER 0002, and BEFORE starting the
-- version of the app that reads groups.grade_level.
-- Safe to run more than once.

alter table public.groups
  add column if not exists grade_level smallint;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'groups_grade_level_check'
  ) then
    alter table public.groups
      add constraint groups_grade_level_check
      check (grade_level between 7 and 12);
  end if;
end $$;

-- Existing sections were named "Grade N - X". Move N into grade_level and keep
-- X as the name. Anything else (including a bare "Grade N") is left alone
-- with an empty grade. "grade_level is null" makes a re-run a no-op.
update public.groups
set
  grade_level = (regexp_match(name, '^\s*grade\s+(\d+)', 'i'))[1]::smallint,
  name = btrim(regexp_replace(name, '^\s*grade\s+\d+(\s*[-–:·]\s*|\s+)', '', 'i'))
where grade_level is null
  and name ~* '^\s*grade\s+(7|8|9|10|11|12)(\s*[-–:·]\s*|\s+)\S';
