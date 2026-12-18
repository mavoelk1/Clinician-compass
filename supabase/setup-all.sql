-- Clinician Compass database setup. Paste this whole file into the Supabase SQL Editor and click Run.
-- Safe to run more than once.

-- ===== 0001_init.sql =====
-- One row per member, written only by the Stripe webhook (service role).
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  stripe_customer_id text not null,
  stripe_subscription_id text not null unique,
  plan text check (plan in ('student', 'dentist')),
  interval text check (interval in ('month', 'year')),
  status text not null,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;

-- Members can read their own subscription; no client writes.
drop policy if exists "read own subscription" on public.subscriptions;
create policy "read own subscription" on public.subscriptions
  for select using (auth.uid() = user_id);

-- Career profile that powers the roadmap and AI coach.
create table if not exists public.career_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  stage text check (stage in ('student', 'associate', 'growing', 'owner', 'exit')),
  graduation_year int,
  specialty text,
  state text,
  student_debt numeric,
  income numeric,
  goals text,
  updated_at timestamptz not null default now()
);

alter table public.career_profiles enable row level security;

drop policy if exists "read own profile" on public.career_profiles;
create policy "read own profile" on public.career_profiles
  for select using (auth.uid() = user_id);
drop policy if exists "insert own profile" on public.career_profiles;
create policy "insert own profile" on public.career_profiles
  for insert with check (auth.uid() = user_id);
drop policy if exists "update own profile" on public.career_profiles;
create policy "update own profile" on public.career_profiles
  for update using (auth.uid() = user_id);

-- ===== 0002_profile_fields.sql =====
-- Add the pre-dental stage and the fields the roadmap uses.
alter table public.career_profiles drop constraint if exists career_profiles_stage_check;
alter table public.career_profiles
  add constraint career_profiles_stage_check
  check (stage in ('predental', 'student', 'associate', 'growing', 'owner', 'exit'));

alter table public.career_profiles
  add column if not exists wants_ownership text check (wants_ownership in ('yes', 'no', 'unsure')),
  add column if not exists target_retirement_age int,
  add column if not exists birth_year int;

-- ===== 0003_coach_usage.sql =====
-- Daily AI coach message counts, used to cap usage per plan.
create table if not exists public.coach_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default current_date,
  messages int not null default 0,
  primary key (user_id, day)
);

alter table public.coach_usage enable row level security;
-- No client policies: only the server (service role) reads and writes this table.

-- Atomically count one message and return the new total for today.
create or replace function public.increment_coach_usage(p_user uuid)
returns int
language sql
security definer
set search_path = public
as $$
  insert into public.coach_usage (user_id, day, messages)
  values (p_user, current_date, 1)
  on conflict (user_id, day) do update set messages = coach_usage.messages + 1
  returning messages;
$$;

revoke execute on function public.increment_coach_usage(uuid) from public, anon, authenticated;
