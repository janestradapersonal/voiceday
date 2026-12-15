import { notFound, redirect } from "next/navigation";
import { courseFor, getLesson, isLessonLocked, langOfLesson } from "@/lib/content/lessons";
import { vocabFor } from "@/lib/content/vocab";
import { requireProfile } from "@/lib/data/auth";
import { LANGS } from "@/lib/languages";
import { nextInChain } from "@/lib/data/day-stops";
import { WordsStop } from "./words-stop";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const lesson = getLesson((await params).id);
  return { title: lesson ? `Words: ${lesson.title}` : "Words" };
}

/** The mini vocabulary stop between two lessons on the course map. */
export default async function WordsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lesson = getLesson(id);
  if (!lesson) notFound();
  const { supabase, profile } = await requireProfile();
  const lang = langOfLesson(lesson.id);
  if (lang !== (profile.target_language ?? "en")) redirect("/learn");
  const { data: rows } = await supabase.from("lesson_progress").select("lesson_id, stars").eq("user_id", profile.id);
  const stars = new Map((rows ?? []).map((r) => [r.lesson_id as string, r.stars as number]));
  if (!stars.has(lesson.id) || isLessonLocked(lesson, stars)) redirect("/learn"); // do the lesson first
  const course = courseFor(lang);
  const next = course[course.findIndex((l) => l.id === lesson.id) + 1] ?? null;
  const chain = await nextInChain(supabase, profile, "vocab", lesson.id, next && { id: next.id, title: next.title, emoji: next.emoji });
  return (
    <WordsStop
      chain={chain}
      lesson={{ id: lesson.id, title: lesson.title, emoji: lesson.emoji }}
      items={vocabFor(lesson)}
      speech={LANGS[lang].speech}
      next={next && { id: next.id, title: next.title }}
    />
  );
}
