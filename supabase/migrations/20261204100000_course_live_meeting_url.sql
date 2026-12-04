-- Hybrid live class meeting URL support (Admin/Coordinator + assigned Teacher via scoped RPC).
begin;

alter table public.courses add column if not exists live_meeting_url text;
alter table public.courses drop constraint if exists courses_live_meeting_url_check;
alter table public.courses add constraint courses_live_meeting_url_check
  check (
    live_meeting_url is null
    or live_meeting_url = ''
    or (
      length(live_meeting_url) <= 500
      and live_meeting_url ~ '^https://'
    )
  );

create or replace function campus_private.set_live_link(course text, platform text, meeting_url text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  clean_platform text := nullif(btrim(coalesce(platform, '')), '');
  clean_url text := nullif(btrim(coalesce(meeting_url, '')), '');
begin
  if not (campus_private.teaches(course) or campus_private.staff()) then
    raise exception 'Sin permiso para editar el enlace de este curso' using errcode = '42501';
  end if;
  if clean_url is not null and (length(clean_url) > 500 or clean_url !~ '^https://') then
    raise exception 'El enlace debe ser una URL válida que empiece con https://' using errcode = '22023';
  end if;

  update public.courses
  set
    live_platform = coalesce(clean_platform, live_platform),
    live_meeting_url = clean_url
  where id = course
    and modality = 'live';

  if not found then
    raise exception 'Curso en vivo no disponible para enlace sincrónico' using errcode = 'P0002';
  end if;
end $$;

create or replace function public.set_course_live_link(course text, platform text, meeting_url text)
returns void
language sql
set search_path = ''
as $$
  select campus_private.set_live_link(course, platform, meeting_url)
$$;

revoke execute on function campus_private.set_live_link(text, text, text) from public, anon, authenticated;
grant execute on function campus_private.set_live_link(text, text, text) to authenticated;
revoke execute on function public.set_course_live_link(text, text, text) from public, anon, authenticated;
grant execute on function public.set_course_live_link(text, text, text) to authenticated;

commit;
