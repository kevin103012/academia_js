-- Mensajería privada del campus. Requiere 20261127090106_managed_campus_access.sql.
-- Solo agrega objetos nuevos.
begin;

-- Mensajería: alumnos escriben a docentes y compañeros de sus cursos; docentes, a sus alumnos.
create function campus_private.can_message(recipient text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select recipient is distinct from campus_private.me() and exists (
    select 1 from public.courses c where
      (campus_private.role()='teacher' and c.teacher_id=campus_private.me() and exists (
        select 1 from public.course_enrollments e where e.course_id=c.id and e.student_id=recipient and e.enrolled))
      or (campus_private.role()='student' and campus_private.enrolled(c.id) and (c.teacher_id=recipient or exists (
        select 1 from public.course_enrollments e where e.course_id=c.id and e.student_id=recipient and e.enrolled)))
  )
$$;

create function campus_private.contacts()
returns table (id text, name text, role text, course_names text[])
language sql stable security definer set search_path = ''
as $$
  with mine as (
    select c.id, c.name, c.teacher_id from public.courses c
    where (campus_private.role()='teacher' and c.teacher_id=campus_private.me())
       or (campus_private.role()='student' and campus_private.enrolled(c.id))
  ), members as (
    select m.name as course_name, m.teacher_id as person from mine m
    union
    select m.name, e.student_id from mine m
      join public.course_enrollments e on e.course_id=m.id and e.enrolled
  )
  select p.id, p.full_name, p.role, array_agg(distinct x.course_name order by x.course_name)
  from members x join public.profiles p on p.id=x.person
  where campus_private.can_message(p.id)
  group by p.id, p.full_name, p.role
$$;
create function public.campus_contacts()
returns table (id text, name text, role text, course_names text[])
language sql stable set search_path = '' as $$ select * from campus_private.contacts() $$;

create table public.campus_messages (
  id text primary key,
  sender_id text not null references public.profiles(id) on delete cascade,
  sender_name text not null default '',
  recipient_id text not null references public.profiles(id) on delete cascade,
  recipient_name text not null default '',
  body text not null default '' check (char_length(body) <= 4000),
  attachments jsonb check (attachments is null or
    (jsonb_typeof(attachments)='array' and octet_length(attachments::text) <= 20000000)),
  group_info jsonb,
  sent_at timestamptz not null default now(),
  is_read boolean not null default false,
  check (btrim(body) <> '' or attachments is not null)
);
create index campus_messages_sender on public.campus_messages (sender_id, sent_at);
create index campus_messages_recipient on public.campus_messages (recipient_id, sent_at);

-- Los nombres, la fecha y el estado los pone la base, no el navegador.
create function campus_private.stamp_message() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  new.sender_name := coalesce((select full_name from public.profiles where id=new.sender_id), '');
  new.recipient_name := coalesce((select full_name from public.profiles where id=new.recipient_id), '');
  new.sent_at := now();
  new.is_read := false;
  return new;
end $$;
create trigger campus_message_stamp before insert on public.campus_messages
  for each row execute function campus_private.stamp_message();

alter table public.campus_messages enable row level security;
revoke all on public.campus_messages from public, anon, authenticated;
grant select on public.campus_messages to authenticated;
grant insert (id,sender_id,recipient_id,body,attachments,group_info) on public.campus_messages to authenticated;
grant update (is_read) on public.campus_messages to authenticated;
create policy message_read on public.campus_messages for select to authenticated
  using (sender_id=(select campus_private.me()) or recipient_id=(select campus_private.me()));
create policy message_send on public.campus_messages for insert to authenticated
  with check (sender_id=(select campus_private.me()) and campus_private.can_message(recipient_id));
create policy message_mark_read on public.campus_messages for update to authenticated
  using (recipient_id=(select campus_private.me())) with check (recipient_id=(select campus_private.me()));

revoke execute on function campus_private.can_message(text), campus_private.contacts(),
  campus_private.stamp_message(), public.campus_contacts() from public, anon, authenticated;
grant execute on function campus_private.can_message(text), campus_private.contacts(),
  public.campus_contacts() to authenticated;
commit;
