-- Grade 12 Workload & Stress Tracking System — initial schema
-- Run this in the Supabase SQL Editor. See SUPABASE_SETUP.md for the full walkthrough.

create extension if not exists pgcrypto;

-- ============================================================================
-- groups (created before profiles: profiles.group_id references it)
-- ============================================================================
create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- profiles (one row per auth.users row, created automatically on signup)
-- ============================================================================
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  email text not null,
  role text not null default 'student' check (role in ('student', 'adviser')),
  avatar_initials text not null default '',
  group_id uuid references public.groups (id) on delete set null,
  track text,
  grade_section text,
  bio text,
  member_since date default current_date,
  created_at timestamptz not null default now()
);

-- security definer: lets policies check "is this user an adviser?" without
-- recursively re-triggering RLS on profiles (the standard Supabase pattern).
create or replace function public.is_adviser()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'adviser'
  );
$$;

-- auto-create a profile row whenever someone signs up via Supabase Auth.
-- name comes from signup metadata (see auth-context.tsx's signUp call);
-- role always starts as 'student' — adviser accounts are promoted manually,
-- see SUPABASE_SETUP.md.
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

  insert into public.profiles (id, name, email, role, avatar_initials, member_since)
  values (new.id, v_name, new.email, 'student', coalesce(nullif(v_initials, ''), 'ST'), current_date);

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- students may update their own name/email/track/bio, but never their own
-- role or the adviser-controlled group_id/grade_section — this is the real
-- enforcement of "only the adviser can change Grade & Section" (the app UI
-- already disables the field, this is the backing guarantee).
create or replace function public.prevent_student_profile_overreach()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_adviser() then
    new.role := old.role;
    new.group_id := old.group_id;
    new.grade_section := old.grade_section;
  end if;
  return new;
end;
$$;

create trigger before_profile_update
  before update on public.profiles
  for each row execute function public.prevent_student_profile_overreach();

alter table public.profiles enable row level security;

create policy "profiles_select" on public.profiles
  for select using (id = auth.uid() or public.is_adviser());

create policy "profiles_update" on public.profiles
  for update using (id = auth.uid() or public.is_adviser());

alter table public.groups enable row level security;

create policy "groups_select" on public.groups
  for select using (auth.uid() is not null);
create policy "groups_insert_adviser" on public.groups
  for insert with check (public.is_adviser());
create policy "groups_update_adviser" on public.groups
  for update using (public.is_adviser());
create policy "groups_delete_adviser" on public.groups
  for delete using (public.is_adviser());

-- ============================================================================
-- tasks — owner-only
-- ============================================================================
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text not null default '',
  subject text not null,
  task_type text not null,
  due_date date not null,
  due_time text not null default '11:59 PM',
  created_date date not null default current_date,
  estimated_hours numeric not null default 1,
  priority text not null check (priority in ('Low', 'Medium', 'High')),
  status text not null check (status in ('Pending', 'In Progress', 'Completed', 'Overdue')),
  progress int not null default 0 check (progress between 0 and 100),
  created_at timestamptz not null default now()
);

alter table public.tasks enable row level security;

create policy "tasks_owner_all" on public.tasks
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ============================================================================
-- notifications — owner-only (starts empty; no auto-generation yet)
-- ============================================================================
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('deadline', 'overdue', 'stress', 'system')),
  title text not null,
  description text not null,
  href text not null default '/dashboard',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.notifications enable row level security;

create policy "notifications_owner_all" on public.notifications
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ============================================================================
-- stress_results — append-only check-ins; owner + advisers can read
-- ============================================================================
create table public.stress_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  score int not null check (score between 0 and 100),
  level text not null check (level in ('Low', 'Medium', 'High')),
  top_stressors text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.stress_results enable row level security;

create policy "stress_results_select" on public.stress_results
  for select using (user_id = auth.uid() or public.is_adviser());
create policy "stress_results_insert" on public.stress_results
  for insert with check (user_id = auth.uid());

-- ============================================================================
-- stress_questions + stress_config — readable by anyone signed in,
-- writable only by advisers
-- ============================================================================
create table public.stress_questions (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  points int not null check (points > 0),
  sort_order int not null default 0
);

alter table public.stress_questions enable row level security;

create policy "stress_questions_select" on public.stress_questions
  for select using (auth.uid() is not null);
create policy "stress_questions_insert_adviser" on public.stress_questions
  for insert with check (public.is_adviser());
create policy "stress_questions_update_adviser" on public.stress_questions
  for update using (public.is_adviser());
create policy "stress_questions_delete_adviser" on public.stress_questions
  for delete using (public.is_adviser());

create table public.stress_config (
  id int primary key default 1,
  low_max int not null default 40,
  medium_max int not null default 60,
  constraint stress_config_singleton check (id = 1)
);

alter table public.stress_config enable row level security;

create policy "stress_config_select" on public.stress_config
  for select using (auth.uid() is not null);
create policy "stress_config_update_adviser" on public.stress_config
  for update using (public.is_adviser());

-- ============================================================================
-- workload_config — singleton, same read/write shape as stress_config
-- ============================================================================
create table public.workload_config (
  id int primary key default 1,
  subjects text[] not null,
  task_types text[] not null,
  estimated_time_options jsonb not null,
  low_max_hours numeric not null default 8,
  medium_max_hours numeric not null default 16,
  capacity_max_hours numeric not null default 30,
  constraint workload_config_singleton check (id = 1)
);

alter table public.workload_config enable row level security;

create policy "workload_config_select" on public.workload_config
  for select using (auth.uid() is not null);
create policy "workload_config_update_adviser" on public.workload_config
  for update using (public.is_adviser());

-- ============================================================================
-- recommendations — readable by anyone signed in, writable only by advisers
-- ============================================================================
create table public.recommendations (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  workload_condition text not null default 'Any' check (workload_condition in ('Any', 'Low', 'Medium', 'High')),
  stress_condition text not null default 'Any' check (stress_condition in ('Any', 'Low', 'Medium', 'High')),
  sort_order int not null default 0
);

alter table public.recommendations enable row level security;

create policy "recommendations_select" on public.recommendations
  for select using (auth.uid() is not null);
create policy "recommendations_insert_adviser" on public.recommendations
  for insert with check (public.is_adviser());
create policy "recommendations_update_adviser" on public.recommendations
  for update using (public.is_adviser());
create policy "recommendations_delete_adviser" on public.recommendations
  for delete using (public.is_adviser());
