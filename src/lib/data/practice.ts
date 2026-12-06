import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { buildReviewPrompts, type Turn } from "../ai/practice";
import { isAIConfigured } from "../config";
import { MISTAKES } from "../content/library";
import { hashString } from "../dates";
import type { Profile } from "../types";
import { ensureCheckin } from "./checkin";
import { ensureDailySession } from "./daily";

export const PRACTICE_PLAN = { reviewSeconds: 30, chatSeconds: 120, storySeconds: 30 };

export type ReviewItem = {
  mistake_id: string | null; // null = taken from the common-mistakes library
  original: string;
  corrected: string;
  explanation: string;
  prompt: string;
  target: string;
  focus: string;
  result?: { said: string; correct: boolean; feedback: string };
};
export type NewTerm = { term: string; kind: "word" | "expression"; meaning: string; translation: string; example: string };
export type StoryResult = { text: string; terms: { term: string; used: boolean; correct: boolean; note: string }[]; feedback: string; better: string };
export type PracticeSession = {
  id: string;
  session_date: string;
  status: "in_progress" | "completed";
  review_items: ReviewItem[];
  conversation: (Turn & { seconds?: number })[];
  new_terms: NewTerm[];
  story: StoryResult | null;
  speaking_seconds: number;
  entry_id: string | null;
};

/** Two mistakes to review: real errors first, least recently reviewed, not yet mastered; topped up from the library. */
async function pickMistakes(supabase: SupabaseClient, profile: Profile, today: string) {
  const { data } = await supabase
    .from("entry_mistakes")
    .select("id, original, corrected, explanation, severity, last_reviewed_at, created_at")
    .eq("user_id", profile.id)
    .is("mastered_at", null)
    .order("last_reviewed_at", { ascending: true, nullsFirst: true })
    .order("created_at", { ascending: false })
    .limit(20);
  const rows = (data ?? []).sort((a, b) => (a.severity === b.severity ? 0 : a.severity === "error" ? -1 : 1));
  const picked: Omit<ReviewItem, "prompt" | "target" | "focus">[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    const key = r.corrected.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    picked.push({ mistake_id: r.id, original: r.original, corrected: r.corrected, explanation: r.explanation });
    if (picked.length === 2) break;
  }
  let i = hashString(profile.id + today);
  while (picked.length < 2) {
    const m = MISTAKES[i++ % MISTAKES.length];
    if (picked.some((p) => p.corrected === m.correct)) continue;
    picked.push({ mistake_id: null, original: m.incorrect, corrected: m.correct, explanation: m.explanation });
  }
  return picked;
}

/** Short memory lines from recent diary entries, for Pip. */
export async function recentMemory(supabase: SupabaseClient, userId: string) {
  const { data } = await supabase
    .from("diary_entries")
    .select("entry_date, summary, goals_mentioned")
    .eq("user_id", userId)
    .not("summary", "is", null)
    .order("created_at", { ascending: false })
    .limit(6);
  return (data ?? []).map((e) => `${e.entry_date}: ${e.summary}${e.goals_mentioned?.length ? ` (plans: ${e.goals_mentioned.join("; ")})` : ""}`);
}

export async function getPractice(supabase: SupabaseClient, userId: string, today: string) {
  const { data } = await supabase.from("practice_sessions").select("*").eq("user_id", userId).eq("session_date", today).maybeSingle<PracticeSession>();
  return data;
}

/** Today's 3-minute session, created on first visit. */
export async function startPractice(supabase: SupabaseClient, profile: Profile, today: string, streak: number) {
  const existing = await getPractice(supabase, profile.id, today);
  if (existing) return existing;

  const [mistakes, daily, checkin] = await Promise.all([
    pickMistakes(supabase, profile, today),
    ensureDailySession(supabase, profile),
    ensureCheckin(supabase, profile, today, streak),
  ]);

  let prompts = mistakes.map((m) => ({ prompt: `Say it correctly: “${m.original}”`, target: m.corrected, focus: m.corrected }));
  if (isAIConfigured()) {
    try {
      const built = await buildReviewPrompts(mistakes, profile.translation_language);
      if (built.length === mistakes.length) prompts = built;
    } catch (err) {
      console.error("[practice] review prompts failed, using fallback", err);
    }
  }

  const name = profile.display_name?.split(" ")[0] ?? "friend";
  const question = checkin.questions[0] ?? "How was your day today?";
  const row = {
    user_id: profile.id,
    session_date: today,
    review_items: mistakes.map((m, i) => ({ ...m, ...prompts[i] })),
    new_terms: [
      { term: daily.word.term, kind: "word", meaning: daily.word.meaning, translation: daily.word.translation, example: daily.word.example },
      { term: daily.expression.term, kind: "expression", meaning: daily.expression.meaning, translation: daily.expression.translation, example: daily.expression.example },
    ],
    conversation: [{ role: "pip", text: `Hi ${name}! ${question}` }],
  };
  const { data, error } = await supabase
    .from("practice_sessions")
    .upsert(row, { onConflict: "user_id,session_date", ignoreDuplicates: true })
    .select("*")
    .maybeSingle<PracticeSession>();
  if (error) throw error;
  return data ?? (await getPractice(supabase, profile.id, today))!;
}

export function transcriptOf(s: PracticeSession) {
  return s.conversation.map((t) => `${t.role === "pip" ? "Pip" : "Me"}: ${t.text}`).join("\n");
}
