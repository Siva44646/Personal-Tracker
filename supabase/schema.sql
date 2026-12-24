-- ============================================================================
-- Ascend 90 / AI Dev 90 — Supabase PostgreSQL Schema & Row Level Security
-- Run this entire script in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. User Profile / Roadmap / Subjects / Projects / Settings
create table if not exists public.user_tracker_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  version integer not null default 3,
  settings jsonb not null default '{}'::jsonb,
  schedule_templates jsonb not null default '[]'::jsonb,
  english_template jsonb not null default '[]'::jsonb,
  phases jsonb not null default '[]'::jsonb,
  roadmap_days jsonb not null default '[]'::jsonb,
  subjects jsonb not null default '[]'::jsonb,
  projects jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_user_tracker_profiles_updated_at on public.user_tracker_profiles;
create trigger trg_user_tracker_profiles_updated_at
  before update on public.user_tracker_profiles
  for each row execute function public.set_updated_at();

-- 2. Sequential Learning Day Progress (Days 1..90)
create table if not exists public.user_day_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  day_number integer not null check (day_number >= 1),
  subtopics_completed jsonb not null default '[]'::jsonb,
  practical_completed boolean not null default false,
  actual_minutes integer,
  notes text not null default '',
  completed boolean not null default false,
  completed_on_date text,
  updated_at timestamptz not null default now(),
  primary key (user_id, day_number)
);

drop trigger if exists trg_user_day_progress_updated_at on public.user_day_progress;
create trigger trg_user_day_progress_updated_at
  before update on public.user_day_progress
  for each row execute function public.set_updated_at();

-- 3. Daily Parallel Habits (per calendar date)
create table if not exists public.user_daily_habits (
  user_id uuid not null references auth.users(id) on delete cascade,
  date text not null,
  habits jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, date)
);

drop trigger if exists trg_user_daily_habits_updated_at on public.user_daily_habits;
create trigger trg_user_daily_habits_updated_at
  before update on public.user_daily_habits
  for each row execute function public.set_updated_at();

-- 4. Daily Timetable & End-of-Day Reviews (per calendar date)
create table if not exists public.user_daily_logs (
  user_id uuid not null references auth.users(id) on delete cascade,
  date text not null,
  tasks jsonb not null default '[]'::jsonb,
  review jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, date)
);

drop trigger if exists trg_user_daily_logs_updated_at on public.user_daily_logs;
create trigger trg_user_daily_logs_updated_at
  before update on public.user_daily_logs
  for each row execute function public.set_updated_at();

-- 5. DSA Problem Tracker
create table if not exists public.user_dsa_problems (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  name text not null,
  topic text not null,
  difficulty text not null,
  link text not null default '',
  solve_mode text not null,
  notes text not null default '',
  solved_date text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

drop trigger if exists trg_user_dsa_problems_updated_at on public.user_dsa_problems;
create trigger trg_user_dsa_problems_updated_at
  before update on public.user_dsa_problems
  for each row execute function public.set_updated_at();

-- 6. English Communication Logs (per calendar date)
create table if not exists public.user_english_logs (
  user_id uuid not null references auth.users(id) on delete cascade,
  date text not null,
  items jsonb not null default '[]'::jsonb,
  notes text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, date)
);

drop trigger if exists trg_user_english_logs_updated_at on public.user_english_logs;
create trigger trg_user_english_logs_updated_at
  before update on public.user_english_logs
  for each row execute function public.set_updated_at();

-- 7. Fitness Logs (per calendar date)
create table if not exists public.user_fitness_logs (
  user_id uuid not null references auth.users(id) on delete cascade,
  date text not null,
  status text not null default 'pending',
  workout_type text not null default 'Strength & Mobility',
  duration_minutes integer not null default 45,
  sets_reps text not null default '',
  body_weight numeric,
  notes text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, date)
);

drop trigger if exists trg_user_fitness_logs_updated_at on public.user_fitness_logs;
create trigger trg_user_fitness_logs_updated_at
  before update on public.user_fitness_logs
  for each row execute function public.set_updated_at();

-- 8. Job Applications Tracker
create table if not exists public.user_job_applications (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  company text not null,
  role text not null,
  job_link text not null default '',
  package_stipend text not null default '',
  application_date text not null,
  status text not null,
  follow_up_date text not null default '',
  notes text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

drop trigger if exists trg_user_job_applications_updated_at on public.user_job_applications;
create trigger trg_user_job_applications_updated_at
  before update on public.user_job_applications
  for each row execute function public.set_updated_at();

-- ============================================================================
-- Row Level Security (RLS) — Users can ONLY read/write their own records
-- ============================================================================

alter table public.user_tracker_profiles enable row level security;
alter table public.user_day_progress enable row level security;
alter table public.user_daily_habits enable row level security;
alter table public.user_daily_logs enable row level security;
alter table public.user_dsa_problems enable row level security;
alter table public.user_english_logs enable row level security;
alter table public.user_fitness_logs enable row level security;
alter table public.user_job_applications enable row level security;

grant usage on schema public to authenticated;

do $$
declare
  tbl text;
  tables text[] := array[
    'user_tracker_profiles',
    'user_day_progress',
    'user_daily_habits',
    'user_daily_logs',
    'user_dsa_problems',
    'user_english_logs',
    'user_fitness_logs',
    'user_job_applications'
  ];
begin
  foreach tbl in array tables loop
    execute format('grant select, insert, update, delete on public.%I to authenticated;', tbl);
    execute format('drop policy if exists "Users manage own %1$s" on public.%1$s;', tbl);
    execute format(
      'create policy "Users manage own %1$s" on public.%1$s for all using (auth.uid() = user_id) with check (auth.uid() = user_id);',
      tbl
    );
  end loop;
end $$;

-- ============================================================================
-- Enable Supabase Realtime for live cross-device synchronization
-- ============================================================================

do $$
declare
  tbl text;
  tables text[] := array[
    'user_tracker_profiles',
    'user_day_progress',
    'user_daily_habits',
    'user_daily_logs',
    'user_dsa_problems',
    'user_english_logs',
    'user_fitness_logs',
    'user_job_applications'
  ];
begin
  foreach tbl in array tables loop
    begin
      execute format('alter publication supabase_realtime add table public.%I;', tbl);
    exception
      when duplicate_object then null;
      when undefined_object then null;
    end;
  end loop;
end $$;
