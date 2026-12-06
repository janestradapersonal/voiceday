import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { buildReviewQuestions, type Turn } from "../ai/practice";
import { isAIConfigured } from "../config";
import { MISTAKES } from "../content/library";
import { hashString } from "../dates";
import type { Profile } from "../types";
import { ensureCheckin } from "./checkin";
import { ensureDailySession } from "./daily";

export const PRACTICE_PLAN = { reviewSeconds: 30, chatSeconds: 120, storySeconds: 30 };

export const REVIEW_COUNT = 3;

export type ReviewItem = {
  mistake_id: string | null; // null = taken from the common-mistakes library
  original: string;
  corrected: string;
  explanation: string;
  question: string;
  options: string[];
  answer: number; // index of the correct option
  result?: { choice: number; correct: boolean };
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

/** Mistakes to review: real errors first, least recently reviewed, not yet mastered; topped up from the library. */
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
  const picked: Omit<ReviewItem, "question" | "options" | "answer">[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    const key = r.corrected.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    picked.push({ mistake_id: r.id, original: r.original, corrected: r.corrected, explanation: r.explanation });
    if (picked.length === REVIEW_COUNT) break;
  }
  let i = hashString(profile.id + today);
  while (picked.length < REVIEW_COUNT) {
    const m = MISTAKES[i++ % MISTAKES.length];
    const corrected = m.correct.split(" / ")[0].replace(/[()]/g, "");
    if (picked.some((p) => p.corrected === corrected)) continue;
    picked.push({ mistake_id: null, original: m.incorrect.replace(/\s*\(.*?\)\s*/g, " ").trim(), corrected, explanation: m.explanation });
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

/** Builds the "which one is right?" checks (AI writes fresh sentences; fallback: the learner's own sentence). */
async function buildReview(mistakes: Omit<ReviewItem, "question" | "options" | "answer">[], seed: number): Promise<ReviewItem[]> {
  let pairs = mistakes.map((m) => ({ correct: m.corrected, wrong: m.original, explanation: m.explanation }));
  if (isAIConfigured()) {
    try {
      const built = await buildReviewQuestions(mistakes);
      if (built.length === mistakes.length) pairs = built.map((b, i) => (b.correct.trim().toLowerCase() === b.wrong.trim().toLowerCase() ? pairs[i] : b));
    } catch (err) {
      console.error("[practice] review questions failed, using fallback", err);
    }
  }
  return mistakes.map((m, i) => {
    const correctFirst = ((seed >> i) & 1) === 0;
    return {
      ...m,
      explanation: pairs[i].explanation,
      question: "Which one is correct?",
      options: correctFirst ? [pairs[i].correct, pairs[i].wrong] : [pairs[i].wrong, pairs[i].correct],
      answer: correctFirst ? 0 : 1,
    };
  });
}

/** Today's 3-minute session, created on first visit. */
export async function startPractice(supabase: SupabaseClient, profile: Profile, today: string, streak: number) {
  const existing = await getPractice(supabase, profile.id, today);
  if (existing) {
    // Sessions started before the multiple-choice review get fresh questions.
    if (existing.status === "in_progress" && existing.review_items.some((r) => !Array.isArray(r.options))) {
      const review_items = await buildReview(await pickMistakes(supabase, profile, today), hashString(profile.id + today));
      await supabase.from("practice_sessions").update({ review_items }).eq("id", existing.id);
      return { ...existing, review_items };
    }
    return existing;
  }

  const [mistakes, daily, checkin] = await Promise.all([
    pickMistakes(supabase, profile, today),
    ensureDailySession(supabase, profile),
    ensureCheckin(supabase, profile, today, streak),
  ]);

  const review_items = await buildReview(mistakes, hashString(profile.id + today));

  const name = profile.display_name?.split(" ")[0] ?? "friend";
  const question = checkin.questions[0] ?? "How was your day today?";
  const row = {
    user_id: profile.id,
    session_date: today,
    review_items,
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
