-- VoiceDay — learn English OR French. Each user picks the language they are learning.
-- Rows that belong to one language get a `language` column ('en' for everything that existed).

alter table public.profiles
  add column target_language text not null default 'en' check (target_language in ('en', 'fr')),
  add column french_level text check (french_level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2'));

alter table public.vocabulary_items add column language text not null default 'en' check (language in ('en', 'fr'));
alter table public.entry_mistakes add column language text not null default 'en' check (language in ('en', 'fr'));
alter table public.diary_entries add column language text not null default 'en' check (language in ('en', 'fr'));
alter table public.daily_sessions add column language text not null default 'en' check (language in ('en', 'fr'));
alter table public.practice_sessions add column language text not null default 'en' check (language in ('en', 'fr'));
alter table public.daily_checkins add column language text not null default 'en' check (language in ('en', 'fr'));

create index vocabulary_items_user_lang_idx on public.vocabulary_items (user_id, language);
create index entry_mistakes_user_lang_idx on public.entry_mistakes (user_id, language);
