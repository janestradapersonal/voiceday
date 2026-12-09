# VoiceDay

**Your voice. Your story. Your English.**

VoiceDay is a voice diary that helps you improve your English every day. You talk about your day for a few minutes, and the app keeps the recording as a memory. It also gives you gentle feedback on your English and builds your own vocabulary bank.

## Features

| Area | What works |
|---|---|
| **Your 3 minutes (core loop)** | One daily session: **30 s** three quick "which one is correct?" checks built from past mistakes (2 correct reviews in a row = mastered) → **2 min** spoken chat with Pip, who asks follow-ups using your diary memory (no interruptions; you can type on the bus) → **30 s** mini story with 2 new words (saved to your vocabulary). The chat is saved as a diary entry, and its analysis feeds tomorrow's mistakes. Mistakes are tagged as real `error` or just `naturalness` |
| **Lessons (A1→B2 course)** | 30 grammar lessons in teaching order (A1 beginner → A2 → B1 → B2), each about 5 minutes: a tiny scene with Pip → the trick (with the Spanish-speaker trap) → 6 tap exercises (choose, fill the gap, build the sentence, spot the wrong word; misses come back) → say 2 sentences out loud (transcribed, word-by-word feedback) → match 3 words → write a sentence → say your own sentence (AI correction) → stars. Learn page shows the course map by level and recommends the next lesson (or one for your most frequent mistake) |
| **Auth & onboarding** | Email and password sign-up (Supabase Auth), plus a 5-question onboarding with an optional 12-question placement test |
| **Daily English** | A word, an expression, a review and a common mistake every day. With an AI key the lesson is generated for your level, goals and recent diary topics. Without it, the lesson comes from a hand-written library (Spanish translations) |
| **Vocabulary bank** | Search and filters, mark words as known or difficult, browser text-to-speech pronunciation, spaced repetition (SM-2 style) and a practice deck for due words |
| **Voice diary** | Recording with MediaRecorder: live waveform, pause and resume, cancel, playback before sending, and limits you can set. Audio goes to a **private** Supabase Storage bucket |
| **AI feedback** | Transcription → corrected version (with a word diff) → more natural English → 3–5 key mistakes → vocabulary you can save → encouragement. The output is strict JSON checked with zod |
| **Diary ↔ learning** | Recording prompts use today's and yesterday's terms. When you use a term in your diary, it counts as a successful review. Recurring mistake types become a focus area and pick your daily mistake lesson |
| **History & memory** | Timeline grouped by month and full-text search. You can rename entries and delete them (audio included). Each entry also gets a summary, topics, people, places, goals, mood and a pgvector embedding, ready for a later "ask my diary" feature |
| **Pip's daily message** | Every day Pip (friend + tutor) writes a short check-in from your recent diary memory: follows up on plans, notices goals you keep postponing, asks 2–3 questions for today's entry. Listen to it or read it. Shows support resources if entries suggest serious distress. Works without AI using a simple template |
| **Written entries & challenges** | Write instead of speaking (e.g. on the bus). Set small life/English challenges for today or tomorrow; the AI ticks them off when your entry says you did them |
| **Memories calendar** | One photo per day (private bucket, resized on the device) plus mood, entries and challenges in a month calendar and a day page |
| **App (PWA)** | Installable on iPhone/Android, offline screen, streak badge on the app icon; Pip looks sad until you show up today |
| **iPhone widget** | Free home-screen widget through the Scriptable app: streak + happy/sad Pip. Settings creates a personal widget key (only its SHA-256 hash is stored); `/api/widget` returns only the streak and today's status via the `widget_status` security-definer function |
| **Progress** | Streaks, a consistency score, weekly bars, a 13-week heatmap, a vocabulary donut chart and estimated level over time (clearly marked as an estimate) |
| **Privacy** | RLS on every table, per-user storage folders, recording consent, delete all recordings, delete account |

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 · Supabase (Auth, Postgres + RLS, Storage, pgvector) · AI via the OpenAI SDK: **Groq** (free tier: `whisper-large-v3-turbo`, `openai/gpt-oss-120b`) or **OpenAI** (`gpt-4o-mini-transcribe`, `gpt-5.4-mini`, `text-embedding-3-small`) · zod · lucide-react

```
src/
  app/
    (app)/          authenticated area: home, learn, diary, progress, settings
    actions/        server actions (each one checks the session again)
    api/diary/      upload, process, status and signed-audio endpoints
    login, signup, onboarding, setup, auth/callback
  components/       design system (ui.tsx), brand (logo + Pip the mascot), nav
  lib/
    ai/             AI service layer (Groq or OpenAI) (client, diary analysis, daily lessons)
    data/           server data access (auth, daily session, stats, diary pipeline)
    content/        curated library + placement test
    srs.ts          spaced repetition scheduler
  proxy.ts          session refresh + route protection (Next 16 "proxy", formerly middleware)
supabase/migrations/0001_init.sql
```

## Setup

1. **Install:** `npm install`
2. **Supabase:** create a project at [supabase.com](https://supabase.com). In the **SQL editor**, run `supabase/migrations/0001_init.sql`. It creates the tables, RLS policies, the private `diary-audio` bucket and its policies, and the helper functions.
   - Under Authentication → URL Configuration, add `http://localhost:3000/auth/callback` to the redirect URLs.
   - (Optional, for local testing) turn off "Confirm email" so you can sign in right away.
3. **Environment:** `cp .env.example .env.local`, then fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and an AI key: `GROQ_API_KEY` (free, console.groq.com) or `OPENAI_API_KEY` (paid).
4. **Run:** `npm run dev` and open http://localhost:3000

The app shows a `/setup` page until Supabase is configured. Without an AI key, everything except AI still works: recordings are saved and marked *waiting for AI*, and daily lessons come from the built-in library. Nothing pretends to be processed.

## Security notes

- No service-role key is needed. Every server call uses the signed-in user's session, so Postgres RLS enforces isolation.
- Audio lives at `diary-audio/<user_id>/<entry_id>.<ext>`. Storage policies only allow access to your own folder, and playback uses 10-minute signed URLs.
- The AI key is only read on the server. The AI prompt treats transcripts as data and ignores any instructions inside them.
- Deleting an entry removes its audio file and cascades to its feedback, mistakes and suggestions.

## Roadmap (after the MVP)

- "Ask my diary" chat built on `match_diary_entries` (pgvector, RLS-scoped)
- Background processing queue (e.g. Supabase Edge Functions) instead of in-request processing
- Exercises for recurring mistake types, push reminders, PWA install
