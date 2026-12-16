-- Add the pre-dental stage and the fields the roadmap uses.
alter table public.career_profiles drop constraint if exists career_profiles_stage_check;
alter table public.career_profiles
  add constraint career_profiles_stage_check
  check (stage in ('predental', 'student', 'associate', 'growing', 'owner', 'exit'));

alter table public.career_profiles
  add column if not exists wants_ownership text check (wants_ownership in ('yes', 'no', 'unsure')),
  add column if not exists target_retirement_age int,
  add column if not exists birth_year int;
