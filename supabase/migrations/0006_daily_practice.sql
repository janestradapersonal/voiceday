-- VoiceDay — "Your 3 minutes": review 2 past mistakes (30s) → talk with Pip (2 min) → use 2 new words (30s).

-- Mistakes become reviewable: a real error vs. "more natural", and mastery tracking.
alter table public.entry_mistakes
  add column if not exists severity text not null default 'error' check (severity in ('error', 'naturalness')),
  add column if not exists review_count integer not null default 0,
  add column if not exists correct_streak integer not null default 0,
  add column if not exists last_reviewed_at timestamptz,
  add column if not exists mastered_at timestamptz;
create index if not exists entry_mistakes_review_idx on public.entry_mistakes (user_id, mastered_at, last_reviewed_at);

-- A finished 3-minute session is saved as a diary entry of type 'conversation'.
alter table public.diary_entries drop constraint if exists diary_entries_input_type_check;
alter table public.diary_entries
  add constraint diary_entries_input_type_check check (input_type in ('audio', 'text', 'conversation'));

create table public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  session_date date not null,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  review_items jsonb not null default '[]',   -- [{mistake_id, prompt, target, focus, explanation, result?}]
  conversation jsonb not null default '[]',   -- [{role: 'pip'|'user', text, seconds?}]
  new_terms jsonb not null default '[]',      -- [{term, kind, meaning, translation, example}]
  story jsonb,                                -- {text, used: [...], feedback}
  speaking_seconds integer not null default 0,
  entry_id uuid references public.diary_entries (id) on delete set null,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (user_id, session_date)
);
alter table public.practice_sessions enable row level security;
create policy "own rows select" on public.practice_sessions for select using (user_id = auth.uid());
create policy "own rows insert" on public.practice_sessions for insert with check (user_id = auth.uid());
create policy "own rows update" on public.practice_sessions for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows delete" on public.practice_sessions for delete using (user_id = auth.uid());

-- Completing the 3 minutes counts as activity for the widget streak too.
create or replace function public.widget_status(p_token_hash text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
  v_since date := current_date - 400;
  v_result jsonb;
begin
  if p_token_hash is null or length(p_token_hash) <> 64 then
    return null;
  end if;
  update public.widget_tokens set last_used_at = now() where token_hash = p_token_hash returning user_id into v_user;
  if v_user is null then
    return null;
  end if;
  select jsonb_build_object(
    'name', split_part(coalesce(p.display_name, ''), ' ', 1),
    'timezone', p.timezone,
    'dates', coalesce((
      select jsonb_agg(distinct d order by d)
      from (
        select s.session_date as d from public.daily_sessions s
          where s.user_id = v_user and s.session_date >= v_since
            and (s.word_done or s.expression_done or s.review_done or s.mistake_done)
        union
        select e.entry_date from public.diary_entries e where e.user_id = v_user and e.entry_date >= v_since
        union
        select c.for_date from public.challenges c where c.user_id = v_user and c.status = 'done' and c.for_date >= v_since
        union
        select ps.session_date from public.practice_sessions ps
          where ps.user_id = v_user and ps.status = 'completed' and ps.session_date >= v_since
      ) days
    ), '[]'::jsonb)
  )
  into v_result
  from public.profiles p where p.id = v_user;
  return v_result;
end;
$$;
revoke all on function public.widget_status(text) from public;
grant execute on function public.widget_status(text) to anon, authenticated;
