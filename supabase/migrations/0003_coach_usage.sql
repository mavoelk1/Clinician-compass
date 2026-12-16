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
