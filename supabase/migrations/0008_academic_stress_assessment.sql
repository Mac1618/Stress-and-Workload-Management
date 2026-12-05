-- Switches the stress check-in to the psychologist's Academic Stress
-- Assessment: 15 statements rated 0–10 in three dimensions (emotional,
-- physical, cognitive). The questionnaire itself now lives in the app
-- (src/lib/stress-assessment.ts), so stress_questions is no longer read.
-- Run this in the Supabase SQL Editor AFTER 0007. Safe to run more than once.

-- 1. The assessment's guidelines say the Low / Moderate / High score ranges
--    must come from expert review and pilot testing, and that until then
--    results show scores without a level. So the ranges may now be empty...
alter table public.stress_config
  alter column low_max drop not null,
  alter column low_max drop default,
  alter column medium_max drop not null,
  alter column medium_max drop default;

--    ...and the old 40 / 60 cutoffs, which were never established that way,
--    are cleared. This happens once, on this migration's first run (before
--    the columns in step 3 exist), so ranges an adviser enters later survive
--    a re-run.
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'stress_results'
      and column_name = 'emotional_score'
  ) then
    update public.stress_config set low_max = null, medium_max = null;
  end if;
end $$;

-- 2. A result has no level while the ranges aren't set.
alter table public.stress_results alter column level drop not null;

-- 3. Each result keeps its three dimension scores (0–100) and the raw 0–10
--    ratings, keyed by statement id (e1–e5, p1–p5, c1–c5). Check-ins from the
--    old questionnaire leave these empty.
alter table public.stress_results
  add column if not exists emotional_score smallint
    check (emotional_score between 0 and 100),
  add column if not exists physical_score smallint
    check (physical_score between 0 and 100),
  add column if not exists cognitive_score smallint
    check (cognitive_score between 0 and 100),
  add column if not exists answers jsonb;
