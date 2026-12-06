create table public.weather_assignments (
  class_id uuid primary key references public.quest_classes(id) on delete cascade,
  teacher_id uuid not null references public.energy_teachers(user_id) on delete cascade
);

create table public.weather_attempts (
  student_id uuid primary key references public.quest_students(id) on delete cascade,
  class_id uuid not null references public.weather_assignments(class_id) on delete cascade,
  revision integer not null default 0,
  answers jsonb not null default '{}',
  marks jsonb not null default '{}',
  submitted timestamptz,
  homework_ids text[] not null default '{}',
  homework_started timestamptz,
  homework_submitted timestamptz,
  homework_answers jsonb not null default '{}',
  homework_marks jsonb not null default '{}',
  improvement text not null default '',
  improvement_question text
);
create index weather_attempts_class on public.weather_attempts(class_id);
alter table public.weather_assignments enable row level security;
alter table public.weather_attempts enable row level security;
revoke all on public.weather_assignments, public.weather_attempts from public, anon, authenticated;
grant select, insert, update on public.weather_assignments, public.weather_attempts to service_role;
