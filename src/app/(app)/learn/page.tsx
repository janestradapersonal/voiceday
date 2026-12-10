import { ArrowRight, BookOpenText } from "lucide-react";
import Link from "next/link";
import { courseFor, isPassed, pickNextLesson } from "@/lib/content/lessons";
import { langOf } from "@/lib/languages";
import { CoursePath } from "./course-path";
import { LanguageSwitch } from "@/components/language-switch";
import { requireProfile } from "@/lib/data/auth";
import { getFocusCategory } from "@/lib/data/daily";

export const metadata = { title: "Learn" };

export default async function LearnPage() {
  const { supabase, profile } = await requireProfile();
  const [focus, vocabCount, lessonRes] = await Promise.all([
    getFocusCategory(supabase, profile.id, profile.target_language),
    supabase.from("vocabulary_items").select("id", { count: "exact", head: true }).eq("user_id", profile.id).eq("language", profile.target_language ?? "en"),
    supabase.from("lesson_progress").select("lesson_id, stars").eq("user_id", profile.id),
  ]);
  const LESSONS = courseFor(profile.target_language);
  const stars = new Map((lessonRes.data ?? []).map((r) => [r.lesson_id as string, r.stars as number]));
  // Recommended: the first lesson not passed yet in your open levels (your weak spot first).
  const pick = pickNextLesson(LESSONS, stars, focus?.category);
  const doneCount = LESSONS.filter((l) => isPassed(stars, l.id)).length;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h1 className="text-3xl font-black tracking-tight">Learn {langOf(profile.target_language).name}</h1>
        <Link href="/learn/vocabulary" className="flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2 text-sm font-extrabold shadow-soft ring-1 ring-line hover:bg-cream-2">
          <BookOpenText className="size-4 text-leaf-600" /> My words <span className="rounded-full bg-leaf-100 px-2 text-leaf-700">{vocabCount.count ?? 0}</span>
        </Link>
      </div>

      <div className="mb-4">
        <LanguageSwitch current={profile.target_language ?? "en"} compact />
      </div>

      <Link href={`/learn/lessons/${pick.id}`} className="group relative mb-6 flex items-center gap-4 overflow-hidden rounded-5xl bg-gradient-to-br from-sun-400 to-coral-400 p-5 text-white shadow-lift sm:p-6">
        <span className="grid size-16 shrink-0 place-items-center rounded-3xl bg-white/25 text-4xl">{pick.emoji}</span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-extrabold uppercase opacity-85">{isPassed(stars, pick.id) ? "Try again for 3 stars" : stars.has(pick.id) ? "Get 2 stars to pass" : "Next lesson"}</div>
          <div className="text-xl font-black">{pick.title}</div>
          <div className="text-sm font-bold opacity-90">{pick.topic}</div>
        </div>
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-coral-500 transition group-hover:translate-x-1"><ArrowRight className="size-6" /></span>
      </Link>

      <div className="mb-2 flex items-center justify-between px-1">
        <h2 className="text-lg font-black">Your course</h2>
        <span className="text-sm font-extrabold text-muted">{doneCount}/{LESSONS.length} passed</span>
      </div>
      <CoursePath lessons={LESSONS} stars={stars} nextId={pick.id} />
    </div>
  );
}
