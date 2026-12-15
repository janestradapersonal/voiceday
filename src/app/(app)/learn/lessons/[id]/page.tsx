import { notFound, redirect } from "next/navigation";
import { isAIConfigured } from "@/lib/config";
import { courseFor, getLesson, isLessonLocked, langOfLesson } from "@/lib/content/lessons";
import { theoryFor } from "@/lib/content/theory";
import { requireProfile } from "@/lib/data/auth";
import { nextInChain } from "@/lib/data/day-stops";
import { LessonFlow } from "./lesson-flow";

export async function generateMetadata({ params }: PageProps<"/learn/lessons/[id]">) {
  const lesson = getLesson((await params).id);
  return { title: lesson ? `${lesson.title} · Lesson` : "Lesson" };
}

export default async function LessonPage({ params }: PageProps<"/learn/lessons/[id]">) {
  const { id } = await params;
  const lesson = getLesson(id);
  if (!lesson) notFound();
  const { supabase, profile } = await requireProfile();
  const { data: rows } = await supabase.from("lesson_progress").select("lesson_id, stars").eq("user_id", profile.id);
  const stars = new Map((rows ?? []).map((r) => [r.lesson_id as string, r.stars as number]));
  if (langOfLesson(lesson.id) !== (profile.target_language ?? "en")) redirect("/learn"); // only the language you chose
  if (isLessonLocked(lesson, stars)) redirect("/learn"); // strict: finish the previous levels first
  const course = courseFor(langOfLesson(lesson.id));
  const i = course.findIndex((l) => l.id === lesson.id);
  const next = course[i + 1] ?? null;
  const nextLesson = next && { id: next.id, title: next.title, emoji: next.emoji };
  const chain = await nextInChain(supabase, profile, "theory", lesson.id, nextLesson);
  return <LessonFlow key={lesson.id} lesson={lesson} theory={theoryFor(lesson.id)} next={nextLesson} chain={chain} aiConfigured={isAIConfigured()} />;
}
