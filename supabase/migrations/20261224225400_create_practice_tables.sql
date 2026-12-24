create table public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  scenario text not null check (
    scenario in (
      'Live coding',
      'System design',
      'Walk me through your CV'
    )
  ),
  language text not null default 'English' check (
    language in ('English', 'Français', 'العربية')
  ),
  intensity text not null default 'Balanced' check (
    intensity in ('Gentle', 'Balanced', 'Stretch')
  ),
  status text not null default 'in_progress' check (
    status in ('in_progress', 'completed')
  ),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint practice_sessions_completion_matches_status check (
    (status = 'in_progress' and completed_at is null)
    or (status = 'completed' and completed_at is not null)
  )
);

create index practice_sessions_user_started_at_idx
  on public.practice_sessions (user_id, started_at desc);

create table public.session_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.practice_sessions (id) on delete cascade,
  role text not null check (role in ('candidate', 'interviewer')),
  content text not null check (
    char_length(btrim(content)) between 1 and 20000
  ),
  created_at timestamptz not null default now()
);

create index session_messages_session_created_at_idx
  on public.session_messages (session_id, created_at);

create table public.session_feedback (
  session_id uuid primary key references public.practice_sessions (id) on delete cascade,
  clarity smallint not null check (clarity between 1 and 5),
  problem_exploration smallint not null check (
    problem_exploration between 1 and 5
  ),
  tradeoff_awareness smallint not null check (
    tradeoff_awareness between 1 and 5
  ),
  active_communication smallint not null check (
    active_communication between 1 and 5
  ),
  notes text check (notes is null or char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public;

create trigger practice_sessions_set_updated_at
before update on public.practice_sessions
for each row execute function public.set_updated_at();

create trigger session_feedback_set_updated_at
before update on public.session_feedback
for each row execute function public.set_updated_at();

alter table public.practice_sessions enable row level security;
alter table public.session_messages enable row level security;
alter table public.session_feedback enable row level security;

create policy "Users manage their own practice sessions"
on public.practice_sessions
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users read messages from their own sessions"
on public.session_messages
for select
to authenticated
using (
  exists (
    select 1
    from public.practice_sessions as practice_session
    where practice_session.id = session_messages.session_id
      and practice_session.user_id = (select auth.uid())
  )
);

create policy "Users add candidate messages to their own sessions"
on public.session_messages
for insert
to authenticated
with check (
  role = 'candidate'
  and exists (
    select 1
    from public.practice_sessions as practice_session
    where practice_session.id = session_messages.session_id
      and practice_session.user_id = (select auth.uid())
  )
);

create policy "Users read feedback for their own sessions"
on public.session_feedback
for select
to authenticated
using (
  exists (
    select 1
    from public.practice_sessions as practice_session
    where practice_session.id = session_feedback.session_id
      and practice_session.user_id = (select auth.uid())
  )
);

create policy "Users add feedback for their own sessions"
on public.session_feedback
for insert
to authenticated
with check (
  exists (
    select 1
    from public.practice_sessions as practice_session
    where practice_session.id = session_feedback.session_id
      and practice_session.user_id = (select auth.uid())
  )
);

create policy "Users update feedback for their own sessions"
on public.session_feedback
for update
to authenticated
using (
  exists (
    select 1
    from public.practice_sessions as practice_session
    where practice_session.id = session_feedback.session_id
      and practice_session.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.practice_sessions as practice_session
    where practice_session.id = session_feedback.session_id
      and practice_session.user_id = (select auth.uid())
  )
);

revoke all on public.practice_sessions, public.session_messages, public.session_feedback
  from anon;

grant select, insert, update, delete
  on public.practice_sessions to authenticated;
grant select, insert
  on public.session_messages to authenticated;
grant select, insert, update
  on public.session_feedback to authenticated;
