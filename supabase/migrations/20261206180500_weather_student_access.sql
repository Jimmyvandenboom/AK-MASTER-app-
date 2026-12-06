create table public.weather_students (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references public.weather_assignments(class_id) on delete cascade,
  first_name text not null,
  token_hash text not null unique
);
create index weather_students_class on public.weather_students(class_id);
alter table public.weather_students enable row level security;
revoke all on public.weather_students from public, anon, authenticated;
grant select, insert on public.weather_students to service_role;

insert into public.weather_students (id, class_id, first_name, token_hash)
select s.id, a.class_id, s.first_name, s.token_hash
from public.weather_attempts a
join public.quest_students s on s.id = a.student_id;

alter table public.weather_attempts
  drop constraint weather_attempts_student_id_fkey,
  alter column class_id drop not null,
  add constraint weather_attempts_student_id_fkey
    foreign key (student_id) references public.weather_students(id) on delete cascade;
