create extension if not exists pgcrypto;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text,
  date_of_birth date,
  language text default 'English',
  partner_name text,
  partner_email text,
  gmail_backup text,
  palette text default 'blush',
  theme text default 'light',
  cycle_length integer default 28,
  period_length integer default 5,
  luteal_length integer default 14,
  reminders_enabled boolean default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cycles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  flow text,
  symptoms text[] default '{}',
  mood text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  symptoms text[] default '{}',
  mood text,
  severity integer check (severity between 1 and 5),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.temperature_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  temperature numeric(5,2),
  time_taken time,
  condition text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ovulation_tests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  test_date date not null,
  result text,
  brand text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sex_life_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  activity text,
  protection text,
  comfort text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fertility_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  mucus text,
  libido text,
  ovulation_pain text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  weight numeric(5,1),
  bloating text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sleep_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  hours numeric(4,1),
  quality text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.breast_exam_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exam_date date not null,
  completed text,
  changes text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  cups integer check (cups >= 0),
  hydration text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pregnancy_tests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  test_date date not null,
  result text,
  timing text,
  brand text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null,
  title text,
  entry text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skin_hair_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  skin text,
  hair text,
  routine text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.medicine_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  name text,
  dose text,
  status text,
  time_taken time,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  reminder_date date not null,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.partner_invites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  partner_name text,
  partner_email text not null,
  status text not null default 'draft',
  invited_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cycle_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  app_state jsonb not null,
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles',
    'cycles',
    'daily_logs',
    'temperature_logs',
    'ovulation_tests',
    'sex_life_logs',
    'fertility_logs',
    'weight_logs',
    'sleep_logs',
    'breast_exam_logs',
    'water_logs',
    'pregnancy_tests',
    'diary_entries',
    'skin_hair_logs',
    'medicine_logs',
    'reminders',
    'partner_invites'
  ]
  loop
    execute format('drop trigger if exists set_%I_updated_at on public.%I', table_name, table_name);
    execute format(
      'create trigger set_%I_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      table_name,
      table_name
    );
  end loop;
end;
$$;

create index if not exists cycles_user_start_idx on public.cycles(user_id, start_date desc);
create index if not exists daily_logs_user_date_idx on public.daily_logs(user_id, log_date desc);
create index if not exists temperature_logs_user_date_idx on public.temperature_logs(user_id, log_date desc);
create index if not exists ovulation_tests_user_date_idx on public.ovulation_tests(user_id, test_date desc);
create index if not exists sex_life_logs_user_date_idx on public.sex_life_logs(user_id, log_date desc);
create index if not exists fertility_logs_user_date_idx on public.fertility_logs(user_id, log_date desc);
create index if not exists weight_logs_user_date_idx on public.weight_logs(user_id, log_date desc);
create index if not exists sleep_logs_user_date_idx on public.sleep_logs(user_id, log_date desc);
create index if not exists breast_exam_logs_user_date_idx on public.breast_exam_logs(user_id, exam_date desc);
create index if not exists water_logs_user_date_idx on public.water_logs(user_id, log_date desc);
create index if not exists pregnancy_tests_user_date_idx on public.pregnancy_tests(user_id, test_date desc);
create index if not exists diary_entries_user_date_idx on public.diary_entries(user_id, entry_date desc);
create index if not exists skin_hair_logs_user_date_idx on public.skin_hair_logs(user_id, log_date desc);
create index if not exists medicine_logs_user_date_idx on public.medicine_logs(user_id, log_date desc);
create index if not exists reminders_user_date_idx on public.reminders(user_id, reminder_date asc);
create index if not exists partner_invites_user_email_idx on public.partner_invites(user_id, partner_email);

alter table public.profiles enable row level security;
alter table public.cycles enable row level security;
alter table public.daily_logs enable row level security;
alter table public.temperature_logs enable row level security;
alter table public.ovulation_tests enable row level security;
alter table public.sex_life_logs enable row level security;
alter table public.fertility_logs enable row level security;
alter table public.weight_logs enable row level security;
alter table public.sleep_logs enable row level security;
alter table public.breast_exam_logs enable row level security;
alter table public.water_logs enable row level security;
alter table public.pregnancy_tests enable row level security;
alter table public.diary_entries enable row level security;
alter table public.skin_hair_logs enable row level security;
alter table public.medicine_logs enable row level security;
alter table public.reminders enable row level security;
alter table public.partner_invites enable row level security;
alter table public.cycle_backups enable row level security;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles',
    'cycles',
    'daily_logs',
    'temperature_logs',
    'ovulation_tests',
    'sex_life_logs',
    'fertility_logs',
    'weight_logs',
    'sleep_logs',
    'breast_exam_logs',
    'water_logs',
    'pregnancy_tests',
    'diary_entries',
    'skin_hair_logs',
    'medicine_logs',
    'reminders',
    'partner_invites',
    'cycle_backups'
  ]
  loop
    execute format('drop policy if exists "Users can read own %I" on public.%I', table_name, table_name);
    execute format('drop policy if exists "Users can insert own %I" on public.%I', table_name, table_name);
    execute format('drop policy if exists "Users can update own %I" on public.%I', table_name, table_name);
    execute format('drop policy if exists "Users can delete own %I" on public.%I', table_name, table_name);

    execute format(
      'create policy "Users can read own %I" on public.%I for select to authenticated using (auth.uid() = user_id)',
      table_name,
      table_name
    );
    execute format(
      'create policy "Users can insert own %I" on public.%I for insert to authenticated with check (auth.uid() = user_id)',
      table_name,
      table_name
    );
    execute format(
      'create policy "Users can update own %I" on public.%I for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id)',
      table_name,
      table_name
    );
    execute format(
      'create policy "Users can delete own %I" on public.%I for delete to authenticated using (auth.uid() = user_id)',
      table_name,
      table_name
    );
  end loop;
end;
$$;
