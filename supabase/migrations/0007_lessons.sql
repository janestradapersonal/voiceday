-- VoiceDay — Lessons: short grammar + vocabulary episodes with Pip (optional, on top of the daily 3 minutes).

create table public.lesson_progress (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  lesson_id text not null,
  stars smallint not null default 0 check (stars between 0 and 3),
  best_score smallint not null default 0,
  total smallint not null default 0,
  attempts integer not null default 0,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
alter table public.lesson_progress enable row level security;
create policy "own rows select" on public.lesson_progress for select using (user_id = auth.uid());
create policy "own rows insert" on public.lesson_progress for insert with check (user_id = auth.uid());
create policy "own rows update" on public.lesson_progress for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows delete" on public.lesson_progress for delete using (user_id = auth.uid());

-- Words learned in a lesson can be saved to the vocabulary bank.
alter table public.vocabulary_items drop constraint if exists vocabulary_items_source_check;
alter table public.vocabulary_items
  add constraint vocabulary_items_source_check check (source in ('daily', 'diary', 'manual', 'lesson'));
