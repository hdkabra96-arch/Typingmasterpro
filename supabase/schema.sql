-- =============================================================================
-- Typing Master Pro — Phase 3 Supabase Schema (Auth + Postgres + Realtime)
-- Run this script in: Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

-- 1. User Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Learner',
  coins integer not null default 50,
  streak_days integer not null default 1,
  last_active_date date,
  total_chars_typed integer not null default 0,
  hero_id text not null default 'caret',
  unlocked_heroes text[] not null default array['caret', 'spark']::text[],
  settings jsonb not null default '{"theme":"light","strictMode":true,"soundEnabled":true,"showKeyboard":true,"showHands":true}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by owner"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Profiles are updatable by owner"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Profiles are insertable by owner"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Automatically provision a profile when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(new.email, '@', 1),
      'Learner'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 2. Exercise Progress (per user + exercise)
create table if not exists public.exercise_results (
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id text not null,
  course_slug text not null,
  best_wpm integer not null default 0,
  best_accuracy numeric(5,2) not null default 0,
  completed boolean not null default true,
  star boolean not null default true,
  target boolean not null default false,
  lightning boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, exercise_id)
);

alter table public.exercise_results enable row level security;

create policy "Users manage own exercise results"
  on public.exercise_results for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);


-- 3. Typing Test History (private + feeds public leaderboard view)
create table if not exists public.test_results (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null default 'Learner',
  duration_sec integer not null check (duration_sec in (60, 120, 300)),
  language text not null default 'en',
  layout text not null default 'qwerty',
  wpm integer not null,
  cpm integer not null,
  accuracy numeric(5,2) not null,
  errors integer not null default 0,
  total_chars integer not null default 0,
  strict_mode boolean not null default true,
  tier text not null default 'bronze',
  series jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_test_results_user on public.test_results (user_id, created_at desc);
create index if not exists idx_test_results_wpm on public.test_results (wpm desc, accuracy desc);

alter table public.test_results enable row level security;

create policy "Users view own test results"
  on public.test_results for select
  using (auth.uid() = user_id);

create policy "Users insert own test results"
  on public.test_results for insert
  with check (auth.uid() = user_id);


-- 4. Publicly Verifiable Certificates
create table if not exists public.certificates (
  id text primary key,
  user_id uuid references auth.users (id) on delete set null,
  recipient_name text not null,
  tier text not null,
  wpm integer not null,
  cpm integer not null,
  accuracy numeric(5,2) not null,
  duration_sec integer not null,
  errors integer not null default 0,
  language_label text not null,
  layout_label text not null,
  issued_at timestamptz not null default now()
);

alter table public.certificates enable row level security;

-- Anyone with the Certificate ID can verify it publicly
create policy "Certificates are publicly verifiable"
  on public.certificates for select
  using (true);

create policy "Authenticated users can issue own certificates"
  on public.certificates for insert
  with check (auth.uid() = user_id);


-- 5. Safe Public Leaderboard View (no emails or private fields exposed)
create or replace view public.public_leaderboard as
select
  tr.id,
  tr.display_name,
  tr.wpm,
  tr.cpm,
  tr.accuracy,
  tr.duration_sec,
  tr.language,
  tr.layout,
  tr.tier,
  tr.created_at
from public.test_results tr
where tr.accuracy >= 90
order by tr.wpm desc, tr.accuracy desc
limit 100;

grant select on public.public_leaderboard to anon, authenticated;


-- =============================================================================
-- 6. Phase 4: Free Teacher Classrooms, Student Rosters & Assignments
-- =============================================================================

create table if not exists public.classrooms (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  grade_level text not null default 'All Levels',
  description text not null default '',
  join_code text not null unique,
  created_at timestamptz not null default now()
);

create index if not exists idx_classrooms_teacher on public.classrooms (teacher_id);
create index if not exists idx_classrooms_join_code on public.classrooms (join_code);

alter table public.classrooms enable row level security;

create policy "Teachers manage own classrooms"
  on public.classrooms for all
  using (auth.uid() = teacher_id)
  with check (auth.uid() = teacher_id);

create policy "Anyone signed in can look up classroom by join code"
  on public.classrooms for select
  using (auth.role() = 'authenticated');


create table if not exists public.classroom_members (
  classroom_id uuid not null references public.classrooms (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  display_name text not null,
  email text not null default '',
  role text not null default 'student' check (role in ('student', 'teacher')),
  best_wpm integer not null default 0,
  avg_accuracy numeric(5,2) not null default 0,
  drills_done integer not null default 0,
  certs_count integer not null default 0,
  joined_at timestamptz not null default now(),
  id uuid primary key default gen_random_uuid()
);

create index if not exists idx_classroom_members_room on public.classroom_members (classroom_id);

alter table public.classroom_members enable row level security;

create policy "Teachers manage members in own classrooms"
  on public.classroom_members for all
  using (
    exists (
      select 1 from public.classrooms c
      where c.id = classroom_id and c.teacher_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.classrooms c
      where c.id = classroom_id and c.teacher_id = auth.uid()
    )
  );

create policy "Students can join a classroom as themselves"
  on public.classroom_members for insert
  with check (auth.uid() = user_id and role = 'student');

create policy "Members can view classmates"
  on public.classroom_members for select
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.classrooms c
      where c.id = classroom_id and c.teacher_id = auth.uid()
    )
  );


create table if not exists public.classroom_assignments (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classrooms (id) on delete cascade,
  title text not null,
  course_slug text not null default 'english-qwerty',
  target_wpm integer not null default 35,
  target_accuracy integer not null default 95,
  due_date date,
  created_at timestamptz not null default now()
);

alter table public.classroom_assignments enable row level security;

create policy "Teachers manage assignments in own classrooms"
  on public.classroom_assignments for all
  using (
    exists (
      select 1 from public.classrooms c
      where c.id = classroom_id and c.teacher_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.classrooms c
      where c.id = classroom_id and c.teacher_id = auth.uid()
    )
  );

create policy "Members can read classroom assignments"
  on public.classroom_assignments for select
  using (
    exists (
      select 1 from public.classroom_members m
      where m.classroom_id = classroom_id and m.user_id = auth.uid()
    )
    or exists (
      select 1 from public.classrooms c
      where c.id = classroom_id and c.teacher_id = auth.uid()
    )
  );

