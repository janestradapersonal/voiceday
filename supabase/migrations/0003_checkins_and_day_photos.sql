-- VoiceDay — daily check-in from Pip (friend/tutor with memory) + a photo per day

-- One short message per day, written from the learner's recent diary memory.
create table public.daily_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  checkin_date date not null,
  message text not null check (char_length(message) between 1 and 1200),
  questions text[] not null default '{}',
  source text not null default 'ai' check (source in ('ai', 'template')),
  model text,
  created_at timestamptz not null default now(),
  unique (user_id, checkin_date)
);
alter table public.daily_checkins enable row level security;
create policy "own rows select" on public.daily_checkins for select using (user_id = auth.uid());
create policy "own rows insert" on public.daily_checkins for insert with check (user_id = auth.uid());
create policy "own rows update" on public.daily_checkins for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows delete" on public.daily_checkins for delete using (user_id = auth.uid());

-- A photo memory for a day (one per day). Files: day-photos/<user_id>/<date>-<random>.jpg
create table public.day_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  photo_date date not null,
  path text not null,
  caption text check (caption is null or char_length(caption) <= 200),
  created_at timestamptz not null default now(),
  unique (user_id, photo_date)
);
alter table public.day_photos enable row level security;
create policy "own rows select" on public.day_photos for select using (user_id = auth.uid());
create policy "own rows insert" on public.day_photos for insert with check (user_id = auth.uid());
create policy "own rows update" on public.day_photos for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows delete" on public.day_photos for delete using (user_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('day-photos', 'day-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "own photos select" on storage.objects for select
  using (bucket_id = 'day-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own photos insert" on storage.objects for insert
  with check (bucket_id = 'day-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own photos delete" on storage.objects for delete
  using (bucket_id = 'day-photos' and (storage.foldername(name))[1] = auth.uid()::text);
