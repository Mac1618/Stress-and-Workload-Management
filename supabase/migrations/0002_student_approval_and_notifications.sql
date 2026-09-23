-- Adds the student approval workflow, notification de-duplication, and drops
-- the redundant "Unassigned" group in favour of a null group_id.
-- Run this in the Supabase SQL Editor AFTER 0001_init.sql.
-- Safe to run more than once.

-- ============================================================================
-- 1. profiles.status — the approval workflow
--    pending  : signed up, waiting for an adviser to review
--    approved : may use the app
--    blocked  : refused; the auth.users row is kept so the email stays taken
-- ============================================================================
alter table public.profiles
  add column if not exists status text not null default 'pending';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_status_check'
  ) then
    alter table public.profiles
      add constraint profiles_status_check
      check (status in ('pending', 'approved', 'blocked'));
  end if;
end $$;

-- Everyone who already had an account predates this workflow, so grandfather
-- them in rather than locking them out.
update public.profiles set status = 'approved' where status = 'pending';

-- Approval is a student-only gate — an adviser is vouched for by whoever
-- provisioned them in the Supabase dashboard, and no one in the app can
-- approve them. Re-running this migration also repairs any adviser who was
-- promoted without their status being set.
update public.profiles
set status = 'approved'
where role = 'adviser' and status <> 'approved';

-- New signups start pending. Advisers are provisioned by hand and promoted
-- with the SQL in SUPABASE_SETUP.md, which sets status = 'approved' too.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_initials text;
begin
  v_name := coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1));
  v_initials := upper(
    coalesce(substring(v_name from '\S'), '') ||
    coalesce(substring(split_part(v_name, ' ', 2) from '\S'), '')
  );

  insert into public.profiles (id, name, email, role, status, avatar_initials, member_since)
  values (
    new.id, v_name, new.email, 'student', 'pending',
    coalesce(nullif(v_initials, ''), 'ST'), current_date
  );

  return new;
end;
$$;

-- status joins role/group_id/grade_section as adviser-only: without this a
-- student could approve themselves with a single PATCH against the REST API.
create or replace function public.prevent_student_profile_overreach()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_adviser() then
    new.role := old.role;
    new.status := old.status;
    new.group_id := old.group_id;
    new.grade_section := old.grade_section;
  end if;
  return new;
end;
$$;

-- ============================================================================
-- 2. notifications — de-duplication + adviser-authored rows
-- ============================================================================
-- Notifications are derived client-side from tasks/stress results on each
-- load. dedupe_key makes those inserts idempotent so a reload can't pile up
-- copies of "Task due soon" for the same task.
alter table public.notifications
  add column if not exists dedupe_key text;

-- Deliberately NOT a partial index: Postgres can't always infer a partial
-- index for ON CONFLICT, and PostgREST's upsert gives it no predicate to
-- match against. A plain unique index works because NULLs never conflict
-- with each other, so pre-existing rows with no dedupe_key are unaffected.
create unique index if not exists notifications_user_dedupe_idx
  on public.notifications (user_id, dedupe_key);

-- Lets an adviser write a notification addressed to a student (e.g. "your
-- account was approved"). Policies are OR'd, so notifications_owner_all still
-- covers a student writing their own.
drop policy if exists "notifications_insert_adviser" on public.notifications;
create policy "notifications_insert_adviser" on public.notifications
  for insert with check (public.is_adviser());

-- ============================================================================
-- 3. Retire the "Unassigned" group
--    group_id IS NULL is now the single representation of "no group", so the
--    seeded placeholder row was a second way to say the same thing.
-- ============================================================================
update public.profiles
set group_id = null
where group_id in (select id from public.groups where name = 'Unassigned');

delete from public.groups where name = 'Unassigned';
