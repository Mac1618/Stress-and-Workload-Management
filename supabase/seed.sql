-- Seed data matching the app's current defaults (src/lib/*-defaults.ts,
-- src/lib/groups-seed.ts). Safe to run more than once — duplicate rows are
-- skipped. Run this AFTER 0001_init.sql. See SUPABASE_SETUP.md.

-- ---------------------------------------------------------------------------
-- workload_config (singleton)
-- ---------------------------------------------------------------------------
insert into public.workload_config (
  id, subjects, task_types, estimated_time_options,
  low_max_hours, medium_max_hours, capacity_max_hours
)
values (
  1,
  array[
    'General Mathematics', 'Oral Communication', 'Practical Research 2',
    'Physical Education', 'Science', 'Filipino'
  ],
  array[
    'Assignment', 'Quiz', 'Project', 'Presentation', 'Journal', 'Report',
    'Activity', 'Exam', 'Review', 'Seatwork', 'Written Work'
  ],
  '[
    {"label": "30 minutes", "hours": 0.5},
    {"label": "1 hour", "hours": 1},
    {"label": "2 hours", "hours": 2},
    {"label": "3+ hours", "hours": 3}
  ]'::jsonb,
  8, 16, 30
)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- stress_config (singleton)
-- ---------------------------------------------------------------------------
insert into public.stress_config (id, low_max, medium_max)
values (1, 40, 60)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- stress_questions (10 x 10 points = 100)
-- ---------------------------------------------------------------------------
insert into public.stress_questions (text, points, sort_order)
select v.text, v.points, v.sort_order
from (values
  ('I feel overwhelmed by my academic workload.', 10, 1),
  ('I have trouble sleeping because I''m thinking about school.', 10, 2),
  ('I feel physically tired or fatigued during the day.', 10, 3),
  ('I find it hard to concentrate on my tasks.', 10, 4),
  ('I feel anxious or worried about deadlines.', 10, 5),
  ('I feel irritable or easily frustrated.', 10, 6),
  ('I procrastinate on tasks I need to finish.', 10, 7),
  ('I experience headaches or muscle tension.', 10, 8),
  ('I feel like I don''t have enough time to rest.', 10, 9),
  ('I feel discouraged about keeping up with my studies.', 10, 10)
) as v(text, points, sort_order)
where not exists (select 1 from public.stress_questions);

-- ---------------------------------------------------------------------------
-- recommendations
-- ---------------------------------------------------------------------------
insert into public.recommendations (title, description, workload_condition, stress_condition, sort_order)
select v.title, v.description, v.workload_condition, v.stress_condition, v.sort_order
from (values
  ('Catch up on overdue work first',
   'Overdue tasks tend to add the most stress. Tackle these before starting anything new.',
   'High', 'Any', 1),
  ('Break tasks into smaller steps',
   'When your workload is heavy, splitting big tasks into smaller ones makes them feel more manageable.',
   'High', 'Any', 2),
  ('Focus on high priority tasks first',
   'Sort your task list by priority and due date so the most urgent work gets your attention first.',
   'Medium', 'Any', 3),
  ('Take a mindful break',
   'A short walk or five minutes of deep breathing can help reset your focus when stress builds up.',
   'Any', 'High', 4),
  ('Reach out for support',
   'If things feel like too much, talk to your adviser, a counselor, or someone you trust.',
   'Any', 'High', 5),
  ('Use short breaks between tasks',
   'A 5-10 minute break after every study session helps you stay sharp and avoid burnout.',
   'Any', 'Any', 6),
  ('Protect your sleep schedule',
   'Consistent sleep improves focus and memory. Try to wind down at the same time each night.',
   'Any', 'Any', 7),
  ('Celebrate small wins',
   'Completing even one task today is progress. Acknowledge it before moving on to the next one.',
   'Any', 'Any', 8)
) as v(title, description, workload_condition, stress_condition, sort_order)
where not exists (select 1 from public.recommendations);

-- ---------------------------------------------------------------------------
-- groups
-- ---------------------------------------------------------------------------
-- No "Unassigned" row on purpose: a student with group_id = null IS the
-- unassigned state, and the Groups page renders them in their own bucket.
insert into public.groups (grade_level, name)
select v.grade_level, v.name
from (values
  (7, 'Sampaguita'),
  (7, 'Rizal'),
  (7, 'Mabini')
) as v(grade_level, name)
where not exists (select 1 from public.groups);
