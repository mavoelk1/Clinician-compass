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
