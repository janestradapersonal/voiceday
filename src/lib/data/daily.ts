import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { generateDailyContent } from "../ai/daily";
import { isAIConfigured } from "../config";
import { EXPRESSIONS, MISTAKES, WORDS, levelWindow } from "../content/library";
import { addDays, hashString, todayIn } from "../dates";
import type { DailySession, Profile, VocabularyItem } from "../types";

/** Most frequent mistake category in the last 30 days (if it appears at least twice). */
export async function getFocusCategory(supabase: SupabaseClient, userId: string) {
  const since = new Date(Date.now() - 30 * 86400_000).toISOString();
  const { data } = await supabase
    .from("entry_mistakes")
    .select("category")
    .eq("user_id", userId)
    .gte("created_at", since);
  const counts = new Map<string, number>();
  for (const r of data ?? []) if (r.category !== "other") counts.set(r.category, (counts.get(r.category) ?? 0) + 1);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  return top && top[1] >= 2 ? { category: top[0], count: top[1], all: counts } : null;
}

/**
 * Spaced-repetition pick for today's review:
 * due items first, difficult ones and frequently-failed ones prioritised,
 * never something added today, mastered items only when truly due.
 */
export async function pickReviewItem(supabase: SupabaseClient, userId: string, today: string) {
  const { data } = await supabase
    .from("vocabulary_items")
    .select("*")
    .eq("user_id", userId)
    .lte("due_at", new Date().toISOString())
    .lt("created_at", today + "T00:00:00Z")
    .order("due_at", { ascending: true })
    .limit(50);
  const items = (data ?? []) as VocabularyItem[];
  if (!items.length) {
    // Nothing due: reinforce the weakest non-mastered item that wasn't reviewed in the last 2 days.
    const { data: fallback } = await supabase
      .from("vocabulary_items")
      .select("*")
      .eq("user_id", userId)
      .neq("status", "mastered")
      .lt("created_at", today + "T00:00:00Z")
      .or(`last_reviewed_at.is.null,last_reviewed_at.lt.${addDays(today, -2)}T00:00:00Z`)
      .order("times_failed", { ascending: false })
      .order("due_at", { ascending: true })
      .limit(1);
    return (fallback?.[0] as VocabularyItem | undefined) ?? null;
  }
  const score = (i: VocabularyItem) =>
    (i.status === "difficult" ? 100 : 0) + i.times_failed * 10 + (Date.now() - new Date(i.due_at).getTime()) / 86400_000;
  return items.sort((a, b) => score(b) - score(a))[0];
}

function pickFromLibrary(profile: Profile, today: string, excluded: Set<string>, focusCategory: string | null) {
  const window = levelWindow(profile.english_level);
  const seed = hashString(profile.id + today);
  const pick = <T extends { term?: string; title?: string; level?: string }>(list: T[], salt: number) => {
    const fresh = list.filter((x) => !excluded.has((x.term ?? x.title ?? "").toLowerCase()));
    const leveled = fresh.filter((x) => !x.level || window.includes(x.level));
    const pool = leveled.length ? leveled : fresh.length ? fresh : list;
    return pool[(seed + salt) % pool.length];
  };
  const mistakePool = focusCategory ? MISTAKES.filter((m) => m.category === focusCategory) : MISTAKES;
  const mistake = (mistakePool.length ? mistakePool : MISTAKES)[(seed >>> 3) % (mistakePool.length || MISTAKES.length)];
  return {
    word: { ...pick(WORDS, 0), translationLanguage: "es" },
    expression: { ...pick(EXPRESSIONS, 7), translationLanguage: "es" },
    mistake,
  };
}

/** Returns today's learning session, creating it (AI-personalised when possible) on first visit. */
export async function ensureDailySession(supabase: SupabaseClient, profile: Profile): Promise<DailySession> {
  const today = todayIn(profile.timezone);
  const { data: existing } = await supabase
    .from("daily_sessions")
    .select("*")
    .eq("user_id", profile.id)
    .eq("session_date", today)
    .maybeSingle<DailySession>();
  if (existing) return existing;

  const [{ data: vocab }, { data: pastSessions }, focus, { data: recentEntries }] = await Promise.all([
    supabase.from("vocabulary_items").select("term").eq("user_id", profile.id),
    supabase.from("daily_sessions").select("word, expression, mistake").eq("user_id", profile.id).order("session_date", { ascending: false }).limit(60),
    getFocusCategory(supabase, profile.id),
    supabase.from("diary_entries").select("topics").eq("user_id", profile.id).order("created_at", { ascending: false }).limit(5),
  ]);
  const excluded = new Set<string>();
  for (const v of vocab ?? []) excluded.add(v.term.toLowerCase());
  for (const s of pastSessions ?? []) {
    excluded.add(String(s.word?.term ?? "").toLowerCase());
    excluded.add(String(s.expression?.term ?? "").toLowerCase());
    excluded.add(String(s.mistake?.title ?? "").toLowerCase());
  }

  let content: { word: DailySession["word"]; expression: DailySession["expression"]; mistake: DailySession["mistake"] };
  let source: "ai" | "library" = "library";
  if (isAIConfigured()) {
    try {
      content = await generateDailyContent({
        level: profile.english_level,
        goals: profile.goals,
        nativeLanguage: profile.native_language,
        translationLanguage: profile.translation_language,
        excludeTerms: [...excluded].filter(Boolean),
        focusCategory: focus?.category ?? null,
        recentTopics: [...new Set((recentEntries ?? []).flatMap((e) => e.topics ?? []))].slice(0, 8),
      });
      source = "ai";
    } catch (err) {
      console.error("[daily] AI generation failed, using library", err);
      content = pickFromLibrary(profile, today, excluded, focus?.category ?? null);
    }
  } else {
    content = pickFromLibrary(profile, today, excluded, focus?.category ?? null);
  }

  const review = await pickReviewItem(supabase, profile.id, today);

  const { data: created, error } = await supabase
    .from("daily_sessions")
    .insert({
      user_id: profile.id,
      session_date: today,
      content_source: source,
      word: content.word,
      expression: content.expression,
      mistake: content.mistake,
      review_item_id: review?.id ?? null,
    })
    .select("*")
    .single<DailySession>();

  if (error) {
    // Another request created it concurrently.
    const { data: again } = await supabase
      .from("daily_sessions").select("*").eq("user_id", profile.id).eq("session_date", today).single<DailySession>();
    if (again) return again;
    throw error;
  }
  return created;
}

export function sessionProgress(s: Pick<DailySession, "word_done" | "expression_done" | "review_done" | "mistake_done" | "review_item_id">) {
  const parts = [s.word_done, s.expression_done, s.mistake_done, ...(s.review_item_id ? [s.review_done] : [])];
  return { done: parts.filter(Boolean).length, total: parts.length };
}
