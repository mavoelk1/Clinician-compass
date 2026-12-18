-- CE tracker: completed courses, each with a PDF certificate in private storage.
create table if not exists public.ce_credits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  course_name text not null check (char_length(course_name) between 1 and 300),
  provider text not null check (char_length(provider) between 1 and 200),
  completed_on date not null,
  credits numeric(5, 2) not null check (credits >= 0 and credits <= 200),
  certificate_path text,
  created_at timestamptz not null default now()
);

create index if not exists ce_credits_user_date on public.ce_credits (user_id, completed_on desc);

alter table public.ce_credits enable row level security;

create policy "read own ce" on public.ce_credits for select using (auth.uid() = user_id);
create policy "insert own ce" on public.ce_credits for insert with check (auth.uid() = user_id);
create policy "update own ce" on public.ce_credits for update using (auth.uid() = user_id);
create policy "delete own ce" on public.ce_credits for delete using (auth.uid() = user_id);

-- The member's license renewal cycle, used to count credits toward their next renewal.
create table if not exists public.ce_settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  license_state text,
  required_credits numeric(5, 1),
  renewal_date date,
  cycle_years int check (cycle_years between 1 and 5),
  updated_at timestamptz not null default now()
);

alter table public.ce_settings enable row level security;

create policy "read own ce settings" on public.ce_settings for select using (auth.uid() = user_id);
create policy "insert own ce settings" on public.ce_settings for insert with check (auth.uid() = user_id);
create policy "update own ce settings" on public.ce_settings for update using (auth.uid() = user_id);

-- Private bucket for certificate PDFs. Each member's files live under a folder named with their user id.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ce-certificates', 'ce-certificates', false, 10485760, array['application/pdf'])
on conflict (id) do nothing;

create policy "read own certificates" on storage.objects for select
  using (bucket_id = 'ce-certificates' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "upload own certificates" on storage.objects for insert
  with check (bucket_id = 'ce-certificates' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own certificates" on storage.objects for delete
  using (bucket_id = 'ce-certificates' and (storage.foldername(name))[1] = auth.uid()::text);
