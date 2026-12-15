import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Mascot } from "@/components/brand";
import { buttonClass } from "@/components/ui";
import { isAIConfigured } from "@/lib/config";
import { getLesson, isLessonLocked, langOfLesson } from "@/lib/content/lessons";
import { speakStopId } from "@/lib/content/vocab";
import { requireProfile } from "@/lib/data/auth";
import { getPractice, PRACTICE_PLAN } from "@/lib/data/practice";
import { todayIn } from "@/lib/dates";
import { nextInChain } from "@/lib/data/day-stops";
import { courseFor } from "@/lib/content/lessons";
import { SpeakFlow } from "./speak-flow";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const lesson = getLesson((await params).id);
  return { title: lesson ? `Speak: ${lesson.title}` : "Speak" };
}

/** 🎙️ The speaking stop between a lesson and its vocabulary. One chat with Pip per day. */
export default async function SpeakPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lesson = getLesson(id);
  if (!lesson) notFound();
  const { supabase, profile } = await requireProfile();
  const lang = langOfLesson(lesson.id);
  if (lang !== (profile.target_language ?? "en")) redirect("/learn");
  const { data: rows } = await supabase.from("lesson_progress").select("lesson_id, stars").eq("user_id", profile.id);
  const stars = new Map((rows ?? []).map((r) => [r.lesson_id as string, r.stars as number]));
  if (!stars.has(lesson.id) || isLessonLocked(lesson, stars)) redirect("/learn"); // do the lesson first

  const today = await getPractice(supabase, profile.id, todayIn(profile.timezone));
  const info = { id: lesson.id, title: lesson.title, emoji: lesson.emoji, topic: lesson.topic };

  // You already talked with Pip today for another stop: one chat a day — this one opens tomorrow.
  if (today?.status === "completed" && today.lesson_id !== lesson.id && !stars.has(speakStopId(lesson.id))) {
    return (
      <div className="mx-auto max-w-md py-8 text-center">
        <Mascot mood="sleepy" className="mx-auto h-32" />
        <h1 className="mt-3 text-2xl font-black">You already talked with Pip today 🎙️</h1>
        <p className="mt-2 font-semibold text-ink-soft">One chat a day. This speaking stop opens tomorrow — come back and tell Pip about your day!</p>
        <Link href="/learn#next" className={buttonClass("primary", "lg", "mt-6 w-full")}>Back to the path</Link>
      </div>
    );
  }

  const course = courseFor(lang);
  const next = course[course.findIndex((l) => l.id === lesson.id) + 1] ?? null;
  const chain = await nextInChain(supabase, profile, "speak", lesson.id, next && { id: next.id, title: next.title, emoji: next.emoji });
  return (
    <SpeakFlow
      chain={chain}
      name={profile.display_name?.split(" ")[0] ?? "friend"}
      aiConfigured={isAIConfigured()}
      plan={PRACTICE_PLAN}
      lesson={info}
      completed={today?.status === "completed" && (today.lesson_id === lesson.id || !today.lesson_id) ? today : null}
      lang={profile.target_language ?? "en"}
    />
  );
}
