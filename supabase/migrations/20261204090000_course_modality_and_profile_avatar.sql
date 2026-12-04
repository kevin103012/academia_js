-- Add avatar_url support for user profiles and clean recorded vs live course modality columns.
begin;

alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles drop constraint if exists profiles_avatar_url_check;
alter table public.profiles add constraint profiles_avatar_url_check
  check (
    avatar_url is null
    or avatar_url = ''
    or (
      length(avatar_url) <= 350000
      and avatar_url ~ '^(https://|data:image/(png|jpeg|webp);base64,)'
    )
  );

grant select (avatar_url) on public.profiles to authenticated;
grant update (avatar_url) on public.profiles to authenticated;

create or replace function campus_private.profile() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'id', id,
    'name', full_name,
    'email', email,
    'role', role,
    'roleLabel', role_label,
    'initials', initials,
    'academicBlock', academic_block,
    'avatarUrl', avatar_url
  )
  from public.profiles
  where id = campus_private.me()
$$;

alter table public.courses add column if not exists modality text not null default 'recorded' check (modality in ('recorded', 'live'));
alter table public.courses add column if not exists live_platform text;
alter table public.courses alter column duration_weeks drop not null, alter column duration_weeks drop default;
alter table public.courses alter column schedule_summary drop not null, alter column schedule_summary drop default;
alter table public.courses alter column start_date drop not null, alter column start_date drop default;
alter table public.courses alter column end_date drop not null, alter column end_date drop default;

-- Clean legacy mixed course and stale self-paced attendance rows.
delete from public.community_groups where id = '755001bd-73f8-4719-8eb0-7e104c000c41';
delete from public.courses where id = '31c44ca4-c98f-41ad-9b68-1b2e57116057';
delete from public.course_attendance where course_id in ('science', 'language', 'math', 'algorithms-cpp');

-- Self-paced recorded courses: zero class schedules or session dates.
update public.courses
set
  modality = 'recorded',
  live_platform = null,
  start_date = null,
  end_date = null,
  schedule_summary = null,
  duration_weeks = null,
  next_evaluation_date = null,
  evaluation_method = case id
    when 'science' then 'Autoverificación en simulador digital (60%) + Evaluación final (40%)'
    when 'math' then 'Prácticas interactivas de matrices (50%) + Evaluación final (50%)'
    when 'language' then 'Validación de arquitectura en navegador (50%) + Evaluación final (50%)'
    when 'algorithms-cpp' then 'Ejercicios guiados de grafos (50%) + Evaluación final (50%)'
    else evaluation_method
  end
where id in ('science', 'math', 'language', 'algorithms-cpp');

-- Live synchronous courses: fixed weekly schedule and virtual platform.
update public.courses
set
  modality = 'live',
  duration_weeks = 10,
  schedule_summary = 'Mar y Jue · 19:00 - 21:00',
  live_platform = 'Google Meet · Sala Hardware 102',
  start_date = '2026-11-17',
  end_date = '2027-01-24',
  next_evaluation_date = '2026-12-18'
where id = 'fpga';

update public.courses
set
  modality = 'live',
  duration_weeks = 10,
  schedule_summary = 'Lun y Mié · 18:30 - 20:30',
  live_platform = 'Zoom · Aula Matemática 304',
  start_date = '2026-11-12',
  end_date = '2027-01-20',
  next_evaluation_date = '2026-12-16'
where id = 'calculus';

update public.courses
set
  modality = 'live',
  duration_weeks = 10,
  schedule_summary = 'Mar y Jue · 19:30 - 21:30',
  live_platform = 'Google Meet · Sala Backend 402',
  start_date = '2026-11-22',
  end_date = '2027-01-31',
  next_evaluation_date = '2026-12-22'
where id = 'nestjs';

update public.courses
set
  modality = 'live',
  duration_weeks = 10,
  schedule_summary = 'Lun y Vie · 19:00 - 21:00',
  live_platform = 'Microsoft Teams · Lab Redes Virtual',
  start_date = '2026-11-15',
  end_date = '2027-01-22',
  next_evaluation_date = '2026-12-19'
where id = 'redes-cyber';

update public.courses
set
  modality = 'live',
  duration_weeks = 10,
  schedule_summary = 'Mié y Vie · 18:00 - 20:00',
  live_platform = 'Zoom · Sala Cloud 404',
  start_date = '2026-11-19',
  end_date = '2027-01-29',
  next_evaluation_date = '2026-12-23'
where id = 'sql-cloud';

insert into public.courses (
  id, period_id, category, name, description, academic_block, teacher_id, teacher_name,
  color, modality, duration_weeks, total_hours, evaluation_method, schedule_summary,
  live_platform, start_date, end_date, next_evaluation_date
) values (
  'comp-prog-live',
  '2026-II',
  'algoritmos',
  'Taller en Vivo de Programación Competitiva y Entrevistas',
  'Resuelve problemas cronometrados de grafos, backtracking y entrevistas técnicas en vivo junto al instructor.',
  'Ing. de Sistemas · Ciclo V',
  'carlos',
  'Carlos Huamán',
  'teal',
  'live',
  10,
  30,
  'Rondas cronometradas en vivo (50%) + Mock interviews (50%)',
  'Sáb · 15:00 - 18:00',
  'Google Meet · Sala Algoritmos Live',
  '2026-12-07',
  '2027-02-13',
  '2026-12-26'
)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  category = excluded.category,
  teacher_id = excluded.teacher_id,
  teacher_name = excluded.teacher_name,
  modality = excluded.modality,
  duration_weeks = excluded.duration_weeks,
  schedule_summary = excluded.schedule_summary,
  live_platform = excluded.live_platform,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  next_evaluation_date = excluded.next_evaluation_date,
  evaluation_method = excluded.evaluation_method;

insert into public.course_attendance (course_id, student_id, session_date, status)
values
  ('fpga', 'qa-student', '2026-12-01', 'Presente'),
  ('fpga', 'qa-student', '2026-12-03', 'Presente'),
  ('fpga', 'student', '2026-12-01', 'Presente'),
  ('fpga', 'student', '2026-12-03', 'Tardanza')
on conflict (course_id, student_id, session_date) do nothing;

notify pgrst, 'reload schema';

commit;
