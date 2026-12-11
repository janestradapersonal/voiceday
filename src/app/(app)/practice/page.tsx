import { courseFor, pickNextLesson } from "@/lib/content/lessons";
import { theoryFor } from "@/lib/content/theory";
import { requireProfile } from "@/lib/data/auth";
import { getPractice, PRACTICE_PLAN } from "@/lib/data/practice";
import { isAIConfigured } from "@/lib/config";
import { hashString, todayIn } from "@/lib/dates";
import { PracticeFlow } from "./practice-flow";

export const metadata = { title: "Today" };

export default async function PracticePage() {
  const { supabase, profile } = await requireProfile();
  const today = todayIn(profile.timezone);
  const [existing, { data: rows }] = await Promise.all([
    getPractice(supabase, profile.id, today),
    supabase.from("lesson_progress").select("lesson_id, stars").eq("user_id", profile.id),
  ]);

  // Stop 1 (theory): a page from one of your last lessons — or from the lesson you're about to start.
  const course = courseFor(profile.target_language);
  const stars = new Map((rows ?? []).map((r) => [r.lesson_id as string, r.stars as number]));
  const recent = course.filter((l) => stars.has(l.id)).slice(-3);
  const h = Math.abs(hashString(profile.id + today));
  const lesson = recent.length ? recent[h % recent.length] : pickNextLesson(course, stars, null);
  const cards = theoryFor(lesson.id);
  const theory = cards.length ? { lesson: { id: lesson.id, title: lesson.title, emoji: lesson.emoji, topic: lesson.topic }, card: cards[(h >>> 3) % cards.length] } : null;

  return (
    <PracticeFlow
      name={profile.display_name?.split(" ")[0] ?? "friend"}
      aiConfigured={isAIConfigured()}
      plan={PRACTICE_PLAN}
      theory={theory}
      completed={existing?.status === "completed" ? existing : null}
      lang={existing?.status === "completed" ? (existing.language ?? "en") : (profile.target_language ?? "en")}
    />
  );
}
