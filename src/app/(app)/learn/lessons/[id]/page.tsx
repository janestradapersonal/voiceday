import { notFound } from "next/navigation";
import { isAIConfigured } from "@/lib/config";
import { getLesson, LESSONS } from "@/lib/content/lessons";
import { theoryFor } from "@/lib/content/theory";
import { requireProfile } from "@/lib/data/auth";
import { LessonFlow } from "./lesson-flow";

export async function generateMetadata({ params }: PageProps<"/learn/lessons/[id]">) {
  const lesson = getLesson((await params).id);
  return { title: lesson ? `${lesson.title} · Lesson` : "Lesson" };
}

export default async function LessonPage({ params }: PageProps<"/learn/lessons/[id]">) {
  const { id } = await params;
  const lesson = getLesson(id);
  if (!lesson) notFound();
  await requireProfile();
  const i = LESSONS.findIndex((l) => l.id === lesson.id);
  const next = LESSONS[i + 1] ?? null;
  return <LessonFlow key={lesson.id} lesson={lesson} theory={theoryFor(lesson.id)} next={next && { id: next.id, title: next.title, emoji: next.emoji }} aiConfigured={isAIConfigured()} />;
}
