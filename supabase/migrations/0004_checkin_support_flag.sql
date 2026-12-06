-- Pip flags check-ins where recent entries show serious distress, so the app can show support resources.
alter table public.daily_checkins add column if not exists needs_support boolean not null default false;
