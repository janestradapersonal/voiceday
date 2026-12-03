-- VoiceDay — written diary entries + personal challenges

-- Diary entries can now be spoken (audio) or written (text).
alter table public.diary_entries
  add column if not exists input_type text not null default 'audio'
  check (input_type in ('audio', 'text'));

-- Personal challenges: small goals the user sets for a future day
-- (e.g. "Go for a run", "Use 'figure out' in my diary").
create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  title text not null check (char_length(title) between 1 and 140),
  for_date date not null,
  kind text not null default 'life' check (kind in ('life', 'english')),
  source text not null default 'manual' check (source in ('manual', 'diary', 'suggested')),
  source_entry_id uuid references public.diary_entries (id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'done', 'skipped')),
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create index challenges_user_date_idx on public.challenges (user_id, for_date desc);

alter table public.challenges enable row level security;
create policy "own rows select" on public.challenges for select using (user_id = auth.uid());
create policy "own rows insert" on public.challenges for insert with check (user_id = auth.uid());
create policy "own rows update" on public.challenges for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows delete" on public.challenges for delete using (user_id = auth.uid());
