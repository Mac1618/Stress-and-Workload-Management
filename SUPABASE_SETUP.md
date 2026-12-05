# Supabase Setup Guide

This app is fully wired to Supabase (Postgres + Auth + Row Level Security). Until
you connect a real project, the app shows a "Connect Supabase to continue" screen
instead of crashing. Follow these steps in order.

## 1. Create a Supabase project

1. Go to **[supabase.com](https://supabase.com)** and sign in (or create a free account).
2. Click **New Project**. Pick any name/region, and set a database password
   (save it somewhere — you won't need it for this app, but Supabase requires
   it and it's good to keep for later).
3. Wait ~1-2 minutes for the project to finish provisioning.

## 2. Get your API credentials

1. In your new project, go to **Project Settings** (gear icon) → **API Keys**.
2. Copy two values:
   - **Project URL** → this is `NEXT_PUBLIC_SUPABASE_URL`
   - Your **public** key → this is `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Supabase
     has two naming schemes depending on when your project was created —
     grab whichever one your dashboard shows:
     - Newer projects: labeled **Publishable key**, starts with `sb_publishable_...`
     - Older projects: labeled **anon** / **public**, a long JWT starting with `eyJ...`

   > ⚠️ **Do not** use the **Secret key** (`sb_secret_...`) or **service_role**
   > key here, or anywhere in this project. Anything named `NEXT_PUBLIC_*` gets
   > bundled into client-side JavaScript that ships to the browser — Supabase
   > will actively reject a secret key used that way (you'll see "Forbidden
   > use of secret API key in browser"). The public/publishable/anon key is
   > the only one safe to expose; Row Level Security is what actually protects
   > your data, not keeping this key secret.

3. In the project root, copy `.env.local.example` to a new file named
   `.env.local` and paste in your values:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxxxxxxxxxxxxxx
   ```

   Double-check the file only has **one** line per variable — if you paste a
   second attempt underneath instead of replacing the first, the original
   (wrong) value silently wins and the new line does nothing.

4. **Optional but recommended** — also copy your **Secret key**
   (`sb_secret_...`, or the legacy **service_role** key) into a third line:

   ```
   SUPABASE_SERVICE_ROLE_KEY=sb_secret_xxxxxxxxxxxxxxxxxxxx
   ```

   Note there is **no** `NEXT_PUBLIC_` prefix — that's exactly what keeps this
   key on the server. It's read by one file only
   ([`src/app/api/admin/students/reject/route.ts`](./src/app/api/admin/students/reject/route.ts)),
   which is the only operation that needs it: deleting a student's login
   account when an adviser rejects them. Skip it and everything else still
   works — only the **Reject** button will report that the key is missing.

5. Restart the dev server (`npm run dev`). The "Connect Supabase" screen
   should disappear — you'll land on the sign-in page instead (with no
   accounts yet, since the database is still empty).

## 3. Create the database schema

1. In the Supabase dashboard, open the **SQL Editor** (left sidebar).
2. Click **New query**, paste in the entire contents of
   [`supabase/migrations/0001_init.sql`](./supabase/migrations/0001_init.sql),
   and click **Run**. This creates all tables, the `is_adviser()` helper
   function, the auto-profile-creation trigger, and every Row Level Security
   policy.
3. Open another **New query**, paste in the entire contents of
   [`supabase/migrations/0002_student_approval_and_notifications.sql`](./supabase/migrations/0002_student_approval_and_notifications.sql),
   and click **Run**. This adds the student approval workflow
   (`profiles.status`), notification de-duplication, and retires the old
   "Unassigned" placeholder group. It's safe to re-run, and it grandfathers
   every account that already exists in as `approved`.
4. Open another **New query**, paste in the entire contents of
   [`supabase/migrations/0003_group_grade_level.sql`](./supabase/migrations/0003_group_grade_level.sql),
   and click **Run**. This adds a grade (7–12) to each section and converts
   any existing section named "Grade N - X" into grade N with the name X.
   It's safe to re-run.
5. Open another **New query**, paste in the entire contents of
   [`supabase/migrations/0004_adviser_task_totals.sql`](./supabase/migrations/0004_adviser_task_totals.sql),
   and click **Run**. This lets advisers see each student's workload as
   totals only (open-task hours, open and overdue task counts) for the
   dashboard and the Groups roster — never task titles or descriptions.
   It's safe to re-run.
6. Open another **New query**, paste in the entire contents of
   [`supabase/migrations/0005_workload_task_counts.sql`](./supabase/migrations/0005_workload_task_counts.sql),
   and click **Run**. This switches workload to counting unfinished tasks
   (defaults: Low up to 3, Medium up to 6, full capacity at 10), all
   editable on the adviser's Workload Analysis page. It's safe to re-run.
7. Open another **New query**, paste in the entire contents of
   [`supabase/migrations/0006_task_totals_completed.sql`](./supabase/migrations/0006_task_totals_completed.sql),
   and click **Run**. This adds each student's completed-task count (still a
   number only) for the adviser's Class Checklist. It's safe to re-run.
8. Open another **New query**, paste in the entire contents of
   [`supabase/migrations/0007_adviser_read_tasks.sql`](./supabase/migrations/0007_adviser_read_tasks.sql),
   and click **Run**. This lets advisers read (never edit) students' tasks,
   so the Class Checklist can export every task. It's safe to re-run.
9. Open another **New query**, paste in the entire contents of
   [`supabase/migrations/0008_academic_stress_assessment.sql`](./supabase/migrations/0008_academic_stress_assessment.sql),
   and click **Run**. This switches the stress check-in to the psychologist's
   15-statement Academic Stress Assessment: it saves each result's emotional,
   physical, and cognitive scores and ratings, and clears the old 40 / 60
   stress cutoffs, since the assessment says its Low / Moderate / High ranges
   must come from expert review and pilot testing. Until an adviser enters
   them (Stress Assessment settings), results show scores without a level.
   It's safe to re-run.
10. Open another **New query**, paste in the entire contents of
   [`supabase/seed.sql`](./supabase/seed.sql), and click **Run**. This seeds
   the workload config defaults, an empty stress-range setting, the 8
   recommendations, and 3 sample Grade 7 sections (Sampaguita, Rizal,
   Mabini) — everything the app expects to already exist.

> **Already set up?** Run whichever of steps 4–9 you haven't run yet, in
> order (`0003_group_grade_level.sql`, `0004_adviser_task_totals.sql`,
> `0005_workload_task_counts.sql`, `0006_task_totals_completed.sql`,
> `0007_adviser_read_tasks.sql`, `0008_academic_stress_assessment.sql`) before
> starting the updated app.

## 4. Create the two demo accounts

Sign-up in the app only ever creates **student** accounts (see
`src/context/auth-context.tsx`), so create both demo accounts directly in
Supabase, then promote the adviser manually:

1. In the dashboard, go to **Authentication** → **Users** → **Add user** →
   **Create new user**.
2. Create the student account:
   - Email: `eden.cataring@student.edu.ph`
   - Password: `student123`
   - Check **Auto Confirm User** so it doesn't need email verification.
3. Create the adviser account the same way:
   - Email: `adviser@school.edu.ph`
   - Password: `adviser123`
   - Check **Auto Confirm User**.
4. Each user gets a `profiles` row automatically (via the trigger from step 3),
   defaulted to `role = 'student'` and `status = 'pending'`. Promote the
   adviser account, and approve both, by running this in the **SQL Editor**:

   ```sql
   alter table public.profiles disable trigger before_profile_update;

   update public.profiles
   set role = 'adviser', status = 'approved'
   where email = 'adviser@school.edu.ph';

   update public.profiles
   set status = 'approved'
   where email = 'eden.cataring@student.edu.ph';

   alter table public.profiles enable trigger before_profile_update;
   ```

   > ⚠️ The `disable trigger` / `enable trigger` lines are **not optional**.
   > `before_profile_update` blocks anyone who isn't an adviser from changing
   > `role`/`status`, and it decides that by calling `auth.uid()` — which is
   > `NULL` in the SQL Editor, because there's no logged-in user there. So
   > without disabling it first, the `update` runs, reports success, and
   > silently leaves the old values in place. Once you have one working
   > adviser account, every later approval happens through the app's
   > **Students** page instead, where `auth.uid()` is set correctly and the
   > trigger does its job.

5. Back in the app's sign-in page, the **Demo Student** / **Demo Adviser**
   quick-login buttons will now work.

## 5. (Optional) Backfill demo tasks for the student account

The student's task list starts empty (a fresh account has no tasks yet). If
you'd like a few tasks pre-loaded to match the original mockups, run this in
the SQL Editor — it looks up the student by email, so it's safe to run as-is:

```sql
insert into public.tasks (
  user_id, title, description, subject, task_type,
  due_date, due_time, created_date, estimated_hours, priority, status, progress
)
select id, v.title, v.description, v.subject, v.task_type,
       v.due_date::date, v.due_time, v.created_date::date, v.estimated_hours, v.priority, v.status, v.progress
from public.profiles, (values
  ('General Mathematics Assignment', 'Problem set/Exercises', 'General Mathematics', 'Assignment', '2025-05-13', '2:00 PM', '2025-05-07', 1.5, 'High', 'In Progress', 60),
  ('Oral Communication Presentation', 'Group Presentation', 'Oral Communication', 'Presentation', '2025-05-14', '10:00 AM', '2025-05-08', 2, 'Medium', 'Pending', 0),
  ('Research Project - Data Gathering', 'Collect and record data', 'Practical Research 2', 'Project', '2025-05-16', '11:59 PM', '2025-05-10', 3, 'High', 'Pending', 25),
  ('Science Lab Report', 'Experiment write-up', 'Science', 'Report', '2025-05-10', '5:00 PM', '2025-05-04', 2, 'High', 'Overdue', 0),
  ('Filipino Reading Activity', 'Reading logs and worksheet', 'Filipino', 'Activity', '2025-05-18', '8:00 PM', '2025-05-12', 1, 'Low', 'Completed', 100)
) as v(title, description, subject, task_type, due_date, due_time, created_date, estimated_hours, priority, status, progress)
where profiles.email = 'eden.cataring@student.edu.ph';
```

## 6. You're done

Sign in with either demo account and the whole app — tasks, notifications,
stress assessment, workload/stress config, groups, recommendations — now runs
on your real Supabase project. Everything an adviser edits (thresholds,
questions, recommendations, group assignments) is immediately visible to
students, enforced by the database's Row Level Security policies, not just
the UI.

### A couple of things worth knowing

- **New students need approving.** Sign-up creates the account with
  `status = 'pending'`; until an adviser approves it on the **Students** page,
  the student only sees a "waiting for approval" screen. Rejecting deletes the
  account outright (freeing the email to register again); blocking keeps it,
  so the email stays taken and can be unblocked later.
- **Notifications are generated in the browser.** On each load the app works
  out which alerts *should* exist from your tasks and stress results (due
  within 3 days, overdue, last check-in came back High) and writes any that
  are missing. A `dedupe_key` unique index keeps reloads from piling up
  duplicates. Nothing is emailed — they only appear in the Notifications page
  and the bell icon.
- **Changing your profile email in the app doesn't change your login email.**
  The Profile page's email field is read-only for that reason — updating your
  actual Supabase Auth login email is a separate flow (`supabase.auth.updateUser`)
  that isn't wired up yet.
- **Sign-up email confirmation, and the "email rate limit exceeded" error.**
  By default, new Supabase projects require email confirmation before a
  session is created, and Supabase's *built-in* email sender (the one that's
  active until you configure your own SMTP) is capped at a very low rate —
  a handful of emails per hour. Nothing in this app's code sends that email;
  `signup()` in `src/context/auth-context.tsx` only calls
  `supabase.auth.signUp(...)`, and Supabase Auth sends the confirmation email
  itself. If you see **"email rate limit exceeded"** while testing sign-ups
  repeatedly, that's this limit, not a bug — and the limit resets on its own
  after a while, but it'll keep tripping as long as confirmation emails keep
  firing.

  To stop this from happening at all: go to **Authentication** → **Providers**
  (or **Sign In / Providers**) → **Email**, and turn off **"Confirm email"**.
  Once it's off, `supabase.auth.signUp()` returns an active session
  immediately — no email is sent, so there's nothing left to rate-limit. This
  is fine for a school project; for a real production deployment you'd want
  confirmation back on with your own SMTP provider configured (Project
  Settings → Auth → SMTP Settings), which has much higher limits.
