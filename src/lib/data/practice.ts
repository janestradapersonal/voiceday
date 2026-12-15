import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Turn } from "../ai/practice";
import { langOf } from "../languages";
import type { Profile } from "../types";
import { getLesson } from "../content/lessons";

/** The speaking stop: 1 minute of the learner speaking AND at least 4 answers to Pip. */
export const PRACTICE_PLAN = { speakSeconds: 60, minAnswers: 4 };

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
  language?: string;
  lesson_id?: string | null;
  status: "in_progress" | "completed";
  review_items: ReviewItem[];
  conversation: (Turn & { seconds?: number })[];
  new_terms: NewTerm[];
  story: StoryResult | null;
  speaking_seconds: number;
  entry_id: string | null;
};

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


/** The goals the learner set in their last diary entry before today (for Pip's first question). */
export async function lastGoals(supabase: SupabaseClient, userId: string, today: string, language: string) {
  const { data } = await supabase
    .from("diary_entries")
    .select("entry_date, goals_mentioned")
    .eq("user_id", userId)
    .eq("language", language)
    .lt("entry_date", today)
    .not("goals_mentioned", "is", null)
    .order("entry_date", { ascending: false })
    .limit(3);
  const row = (data ?? []).find((r) => (r.goals_mentioned ?? []).length);
  return row ? { date: row.entry_date as string, goals: row.goals_mentioned as string[] } : null;
}

/**
 * Today's speaking stop (one per day), created on first visit. Pip opens by asking about
 * the goals you set yesterday; otherwise with the speaking task of the lesson.
 */
export async function startPractice(supabase: SupabaseClient, profile: Profile, today: string, lessonId?: string | null) {
  const language = profile.target_language ?? "en";
  const found = await getPractice(supabase, profile.id, today);
  // Switched language before finishing today's chat? Start it again in the new language.
  const existing = found && found.status === "in_progress" && (found.language ?? "en") !== language ? null : found;
  if (existing) return existing;

  const lesson = lessonId ? getLesson(lessonId) : null;
  const name = profile.display_name?.split(" ")[0] ?? "friend";
  const fr = language === "fr";
  const goals = await lastGoals(supabase, profile.id, today, language);
  const question = goals
    ? fr
      ? `La dernière fois, tu voulais : « ${goals.goals.slice(0, 2).join(" » et « ")} ». Tu l'as fait ?`
      : `Last time you said you wanted to: “${goals.goals.slice(0, 2).join("” and “")}”. Did you do it?`
    : lesson?.speak.prompt ?? (fr ? "Comment s'est passée ta journée ?" : "How was your day today?");
  const row = {
    user_id: profile.id,
    session_date: today,
    language,
    lesson_id: lesson?.id ?? null,
    review_items: [],
    new_terms: [],
    conversation: [{ role: "pip", text: `${langOf(language).hello} ${name}${fr ? " !" : "!"} ${question}` }],
  };
  if (found && !existing) {
    const { data: replaced } = await supabase
      .from("practice_sessions")
      .update({ ...row, story: null, speaking_seconds: 0, started_at: new Date().toISOString() })
      .eq("id", found.id)
      .select("*")
      .single<PracticeSession>();
    if (replaced) return replaced;
  }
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
