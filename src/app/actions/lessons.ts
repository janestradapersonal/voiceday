"use server";

import { revalidatePath } from "next/cache";
import { getLesson, isLessonLocked, langOfLesson, starsFor } from "@/lib/content/lessons";
import { requireProfile } from "@/lib/data/auth";
import { vocabFor, wordsStopId } from "@/lib/content/vocab";
import { logStop } from "@/lib/data/day-stops";

/** Saves a finished lesson (keeps the best result) and adds its 3 words to the vocabulary bank. */
export async function completeLesson(lessonId: string, wrong: number) {
  const lesson = getLesson(lessonId);
  if (!lesson) return { error: "Unknown lesson." };
  const { supabase, profile } = await requireProfile();
  const { data: rows } = await supabase.from("lesson_progress").select("lesson_id, stars").eq("user_id", profile.id);
  if (isLessonLocked(lesson, new Map((rows ?? []).map((r) => [r.lesson_id as string, r.stars as number])))) {
    return { error: "This level is locked. Pass every lesson of the previous level first." };
  }
  const total = lesson.exercises.length;
  const misses = Math.max(0, Math.min(total, Math.round(Number(wrong) || 0)));
  const stars = starsFor(misses);
  const score = total - misses;

  const { data: prev } = await supabase.from("lesson_progress").select("stars, best_score, attempts").eq("user_id", profile.id).eq("lesson_id", lesson.id).maybeSingle();
  await supabase.from("lesson_progress").upsert({
    user_id: profile.id,
    lesson_id: lesson.id,
    stars: Math.max(stars, prev?.stars ?? 0),
    best_score: Math.max(score, prev?.best_score ?? 0),
    total,
    attempts: (prev?.attempts ?? 0) + 1,
    completed_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  await logStop(supabase, profile, "theory", lesson.id);

  let added = 0;
  for (const w of lesson.words) {
    const { data: existing } = await supabase.from("vocabulary_items").select("id").eq("user_id", profile.id).ilike("term", w.term).maybeSingle();
    if (existing) continue;
    const { error } = await supabase.from("vocabulary_items").insert({
      user_id: profile.id,
      term: w.term,
      kind: w.term.includes(" ") ? "expression" : "word",
      language: langOfLesson(lesson.id),
      level: lesson.level,
      meaning: w.meaning,
      example: w.example,
      category: "general",
      source: "lesson",
    });
    if (!error) added++;
  }
  revalidatePath("/learn");
  revalidatePath("/home");
  return { stars, score, total, added, firstTime: !prev };
}

/** Saves a finished vocabulary stop (best stars kept) and adds its words to the vocabulary bank. */
export async function completeWordsStop(lessonId: string, wrong: number) {
  const lesson = getLesson(lessonId);
  if (!lesson) return { error: "Unknown lesson." };
  const { supabase, profile } = await requireProfile();
  const { data: rows } = await supabase.from("lesson_progress").select("lesson_id, stars").eq("user_id", profile.id);
  const stars = new Map((rows ?? []).map((r) => [r.lesson_id as string, r.stars as number]));
  if (!stars.has(lesson.id) || isLessonLocked(lesson, stars)) return { error: "Finish the lesson first." };

  const items = vocabFor(lesson);
  const misses = Math.max(0, Math.min(items.length, Math.round(Number(wrong) || 0)));
  const got = starsFor(misses);
  const id = wordsStopId(lesson.id);
  const prev = stars.get(id);
  await supabase.from("lesson_progress").upsert({
    user_id: profile.id,
    lesson_id: id,
    stars: Math.max(got, prev ?? 0),
    best_score: items.length - misses,
    total: items.length,
    attempts: 1,
    completed_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  await logStop(supabase, profile, "vocab", lesson.id);
  const language = langOfLesson(lesson.id);
  for (const w of items.filter((x) => x.translation)) {
    const { data: existing } = await supabase.from("vocabulary_items").select("id").eq("user_id", profile.id).ilike("term", w.term).maybeSingle();
    if (existing) continue;
    await supabase.from("vocabulary_items").insert({
      user_id: profile.id,
      term: w.term,
      kind: w.term.includes(" ") ? "expression" : "word",
      language,
      level: lesson.level,
      meaning: w.translation,
      translation: w.translation,
      translation_language: "es",
      example: w.example,
      category: "general",
      source: "lesson",
    });
  }
  revalidatePath("/learn");
  revalidatePath("/notes");
  return { stars: got };
}
