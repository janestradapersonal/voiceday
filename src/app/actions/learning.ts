"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireProfile } from "@/lib/data/auth";
import { schedule, type Rating } from "@/lib/srs";
import { todayIn } from "@/lib/dates";
import type { DailySession, VocabularyItem, VocabStatus } from "@/lib/types";

const part = z.enum(["word", "expression", "mistake", "review"]);

async function getTodaySession() {
  const { supabase, profile } = await requireProfile();
  const today = todayIn(profile.timezone);
  const { data } = await supabase
    .from("daily_sessions")
    .select("*")
    .eq("user_id", profile.id)
    .eq("session_date", today)
    .single<DailySession>();
  return { supabase, profile, session: data };
}

function refresh() {
  revalidatePath("/home");
  revalidatePath("/learn");
  revalidatePath("/learn/vocabulary");
  revalidatePath("/progress");
}

/** Saves today's word or expression to the vocabulary bank and marks it learned. */
export async function learnDailyTerm(kind: "word" | "expression") {
  const { supabase, profile, session } = await getTodaySession();
  if (!session) return { error: "No session for today." };
  const t = kind === "word" ? session.word : session.expression;

  const { data: existing } = await supabase
    .from("vocabulary_items")
    .select("id")
    .eq("user_id", profile.id)
    .ilike("term", t.term)
    .maybeSingle();
  if (!existing) {
    const { error } = await supabase.from("vocabulary_items").insert({
      user_id: profile.id,
      term: t.term,
      kind,
      language: profile.target_language ?? "en",
      level: t.level,
      meaning: t.meaning,
      translation: t.translation,
      translation_language: t.translationLanguage,
      example: t.example,
      example_translation: t.exampleTranslation,
      pronunciation: t.pronunciation,
      category: t.category || "general",
      source: "daily",
    });
    if (error) return { error: "Could not save to your vocabulary." };
  }
  await supabase
    .from("daily_sessions")
    .update(kind === "word" ? { word_done: true } : { expression_done: true })
    .eq("id", session.id);
  refresh();
  return { ok: true };
}

export async function completeSessionPart(p: z.infer<typeof part>) {
  const parsed = part.safeParse(p);
  if (!parsed.success) return { error: "Invalid" };
  const { supabase, session } = await getTodaySession();
  if (!session) return { error: "No session for today." };
  await supabase.from("daily_sessions").update({ [`${parsed.data}_done`]: true }).eq("id", session.id);
  refresh();
  return { ok: true };
}

const ratingSchema = z.enum(["again", "hard", "good", "easy"]);

export async function reviewVocabulary(itemId: string, rating: Rating, fromDailySession = false) {
  const r = ratingSchema.safeParse(rating);
  if (!r.success || !z.string().uuid().safeParse(itemId).success) return { error: "Invalid review" };
  const { supabase, profile } = await requireProfile();
  const { data: item } = await supabase.from("vocabulary_items").select("*").eq("id", itemId).single<VocabularyItem>();
  if (!item) return { error: "Word not found" };

  const next = schedule(item, r.data);
  await supabase
    .from("vocabulary_items")
    .update({ ...next, last_reviewed_at: new Date().toISOString(), times_reviewed: item.times_reviewed + 1 })
    .eq("id", itemId);
  await supabase
    .from("vocabulary_reviews")
    .insert({ user_id: profile.id, item_id: itemId, rating: r.data, interval_after: next.interval_days });

  if (fromDailySession) {
    const today = todayIn(profile.timezone);
    await supabase.from("daily_sessions").update({ review_done: true }).eq("user_id", profile.id).eq("session_date", today);
  }
  refresh();
  return { ok: true, intervalDays: next.interval_days, status: next.status };
}

export async function setVocabularyStatus(itemId: string, status: VocabStatus) {
  if (!["learning", "difficult", "known", "mastered"].includes(status)) return { error: "Invalid" };
  const { supabase } = await requireProfile();
  const patch: Partial<VocabularyItem> = { status };
  const now = Date.now();
  // Manual flags adjust scheduling so the review queue reflects the user's own judgement.
  if (status === "difficult") Object.assign(patch, { due_at: new Date(now + 86400_000).toISOString(), interval_days: 1, repetitions: 0 });
  if (status === "known") Object.assign(patch, { due_at: new Date(now + 7 * 86400_000).toISOString(), interval_days: 7 });
  await supabase.from("vocabulary_items").update(patch).eq("id", itemId);
  refresh();
  return { ok: true };
}

export async function deleteVocabulary(itemId: string) {
  const { supabase } = await requireProfile();
  await supabase.from("vocabulary_items").delete().eq("id", itemId);
  refresh();
  return { ok: true };
}

/** Saves a word/expression the AI found in a diary entry into the vocabulary bank. */
export async function saveEntryVocabulary(entryVocabId: string) {
  const { supabase, profile } = await requireProfile();
  const { data: v } = await supabase.from("entry_vocabulary").select("*").eq("id", entryVocabId).single();
  if (!v) return { error: "Not found" };
  if (v.saved_item_id) return { ok: true };

  const { data: existing } = await supabase
    .from("vocabulary_items").select("id").eq("user_id", profile.id).ilike("term", v.term).maybeSingle();
  let itemId = existing?.id as string | undefined;
  if (!itemId) {
    const { data: created, error } = await supabase
      .from("vocabulary_items")
      .insert({
        user_id: profile.id,
        term: v.term,
        kind: v.kind,
        language: profile.target_language ?? "en",
        level: v.level,
        meaning: v.meaning,
        translation: v.translation,
        translation_language: profile.translation_language,
        example: v.example,
        category: "from my diary",
        source: "diary",
        source_entry_id: v.entry_id,
      })
      .select("id")
      .single();
    if (error || !created) return { error: "Could not save." };
    itemId = created.id;
  }
  await supabase.from("entry_vocabulary").update({ saved_item_id: itemId }).eq("id", entryVocabId);
  revalidatePath(`/diary/${v.entry_id}`);
  refresh();
  return { ok: true };
}
