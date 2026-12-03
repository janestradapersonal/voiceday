-- VoiceDay — initial schema
-- Run in the Supabase SQL editor (or `supabase db push`).
-- Every table holds private user data and is protected by Row Level Security.

create extension if not exists "pgcrypto";
create extension if not exists "vector";

-- ─────────────────────────────────────────────────────────────────────────────
-- Profiles & preferences (1:1 with auth.users)
-- ─────────────────────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  native_language text,
  translation_language text not null default 'es',
  english_level text check (english_level in ('A1','A2','B1','B2','C1')),
  level_source text check (level_source in ('self','placement')),
  goals text[] not null default '{}',
  daily_minutes int not null default 10 check (daily_minutes between 5 and 120),
  timezone text not null default 'UTC',
  max_recording_seconds int not null default 300 check (max_recording_seconds between 60 and 600),
  recording_consent_at timestamptz,
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Create a profile automatically when a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────────────────────────────────────────────────────
-- Diary entries (audio recording + transcription + AI feedback)
-- ─────────────────────────────────────────────────────────────────────────────
create table public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  entry_date date not null,
  title text,
  -- audio recording
  audio_path text,
  audio_mime text,
  audio_bytes int,
  duration_seconds int not null default 0,
  -- processing pipeline
  status text not null default 'uploaded'
    check (status in ('uploaded','transcribing','analyzing','ready','failed','awaiting_ai')),
  error_message text,
  -- transcription
  transcript text,
  word_count int,
  -- personal-memory fields (structured for future "ask my diary" features)
  summary text,
  topics text[] not null default '{}',
  people text[] not null default '{}',
  places text[] not null default '{}',
  goals_mentioned text[] not null default '{}',
  mood text,
  embedding vector(1536),
  -- learning link
  estimated_level text check (estimated_level in ('A1','A2','B1','B2','C1','C2')),
  used_terms text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index diary_entries_user_date_idx on public.diary_entries (user_id, entry_date desc);

-- AI feedback (1:1 with entry)
create table public.entry_feedback (
  entry_id uuid primary key references public.diary_entries (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  corrected_text text not null,
  natural_text text not null,
  encouragement text not null,
  strengths text[] not null default '{}',
  model text,
  created_at timestamptz not null default now()
);

-- Individual mistakes (used to detect recurring patterns)
create table public.entry_mistakes (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.diary_entries (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  original text not null,
  corrected text not null,
  explanation text not null,
  example text,
  category text not null default 'other',
  created_at timestamptz not null default now()
);
create index entry_mistakes_user_idx on public.entry_mistakes (user_id, created_at desc);

-- Vocabulary suggested by the AI from a diary entry (user may save them)
create table public.entry_vocabulary (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.diary_entries (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  term text not null,
  kind text not null check (kind in ('word','expression')),
  meaning text not null,
  translation text,
  example text,
  level text,
  from_user boolean not null default false,
  saved_item_id uuid,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- Personal vocabulary bank + spaced repetition
-- ─────────────────────────────────────────────────────────────────────────────
create table public.vocabulary_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  term text not null,
  kind text not null check (kind in ('word','expression')),
  level text,
  meaning text not null,
  translation text,
  translation_language text,
  example text,
  example_translation text,
  pronunciation text,
  category text not null default 'general',
  source text not null default 'daily' check (source in ('daily','diary','manual')),
  source_entry_id uuid references public.diary_entries (id) on delete set null,
  status text not null default 'learning' check (status in ('learning','difficult','known','mastered')),
  ease real not null default 2.5,
  interval_days int not null default 0,
  repetitions int not null default 0,
  due_at timestamptz not null default (now() + interval '1 day'),
  last_reviewed_at timestamptz,
  times_reviewed int not null default 0,
  times_failed int not null default 0,
  times_used_in_diary int not null default 0,
  created_at timestamptz not null default now()
);
create unique index vocabulary_items_user_term_idx on public.vocabulary_items (user_id, lower(term));
create index vocabulary_items_due_idx on public.vocabulary_items (user_id, due_at);

alter table public.entry_vocabulary
  add constraint entry_vocabulary_saved_item_fk
  foreign key (saved_item_id) references public.vocabulary_items (id) on delete set null;

create table public.vocabulary_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  item_id uuid not null references public.vocabulary_items (id) on delete cascade,
  rating text not null check (rating in ('again','hard','good','easy','used_in_diary')),
  interval_after int not null,
  reviewed_at timestamptz not null default now()
);
create index vocabulary_reviews_user_idx on public.vocabulary_reviews (user_id, reviewed_at desc);

-- ─────────────────────────────────────────────────────────────────────────────
-- Daily learning sessions (one per user per local day)
-- ─────────────────────────────────────────────────────────────────────────────
create table public.daily_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  session_date date not null,
  content_source text not null default 'library' check (content_source in ('library','ai')),
  word jsonb not null,
  expression jsonb not null,
  mistake jsonb not null,
  review_item_id uuid references public.vocabulary_items (id) on delete set null,
  word_done boolean not null default false,
  expression_done boolean not null default false,
  review_done boolean not null default false,
  mistake_done boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, session_date)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- updated_at helper
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger diary_entries_touch before update on public.diary_entries
  for each row execute function public.touch_updated_at();

-- ─────────────────────────────────────────────────────────────────────────────
-- Row Level Security: users can only ever see and change their own rows
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.diary_entries enable row level security;
alter table public.entry_feedback enable row level security;
alter table public.entry_mistakes enable row level security;
alter table public.entry_vocabulary enable row level security;
alter table public.vocabulary_items enable row level security;
alter table public.vocabulary_reviews enable row level security;
alter table public.daily_sessions enable row level security;

create policy "own profile select" on public.profiles for select using (id = auth.uid());
create policy "own profile update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

do $$
declare t text;
begin
  foreach t in array array['diary_entries','entry_feedback','entry_mistakes','entry_vocabulary',
                           'vocabulary_items','vocabulary_reviews','daily_sessions']
  loop
    execute format('create policy "own rows select" on public.%I for select using (user_id = auth.uid())', t);
    execute format('create policy "own rows insert" on public.%I for insert with check (user_id = auth.uid())', t);
    execute format('create policy "own rows update" on public.%I for update using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format('create policy "own rows delete" on public.%I for delete using (user_id = auth.uid())', t);
  end loop;
end $$;

-- ─────────────────────────────────────────────────────────────────────────────
-- Private audio storage: files live at diary-audio/<user_id>/<entry_id>.<ext>
-- ─────────────────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('diary-audio', 'diary-audio', false, 26214400,
        array['audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav','audio/x-m4a','audio/aac'])
on conflict (id) do nothing;

create policy "own audio select" on storage.objects for select
  using (bucket_id = 'diary-audio' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own audio insert" on storage.objects for insert
  with check (bucket_id = 'diary-audio' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own audio delete" on storage.objects for delete
  using (bucket_id = 'diary-audio' and (storage.foldername(name))[1] = auth.uid()::text);

-- ─────────────────────────────────────────────────────────────────────────────
-- Future "ask my diary": semantic search over the caller's own entries only.
-- security invoker → RLS still applies.
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.match_diary_entries(query_embedding vector(1536), match_count int default 5)
returns table (id uuid, entry_date date, summary text, transcript text, similarity float)
language sql stable security invoker
as $$
  select e.id, e.entry_date, e.summary, e.transcript, 1 - (e.embedding <=> query_embedding) as similarity
  from public.diary_entries e
  where e.user_id = auth.uid() and e.embedding is not null
  order by e.embedding <=> query_embedding
  limit match_count;
$$;

-- Account deletion: removes the auth user, cascading to every table above.
-- (The client deletes the user's audio files through the Storage API first.)
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
