create or replace function public.save_practice_session_turn(
  p_session_id uuid,
  p_candidate_content text,
  p_interviewer_content text
)
returns setof public.session_messages
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.practice_sessions
    where id = p_session_id
      and user_id = (select auth.uid())
      and status = 'in_progress'
  ) then
    raise exception 'Practice session not found or not in progress.';
  end if;

  return query
  insert into public.session_messages (session_id, role, content)
  values (p_session_id, 'candidate', p_candidate_content)
  returning *;

  return query
  insert into public.session_messages (session_id, role, content)
  values (p_session_id, 'interviewer', p_interviewer_content)
  returning *;
end;
$$;

revoke all on function public.save_practice_session_turn(uuid, text, text)
  from public, anon;
grant execute on function public.save_practice_session_turn(uuid, text, text)
  to authenticated;
