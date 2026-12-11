import { ArrowRight, BookOpenText } from "lucide-react";
import Link from "next/link";
import { courseFor, isPassed, lockedLevels, pickNextLesson } from "@/lib/content/lessons";
import { nextStopFor } from "@/lib/content/vocab";
import { getTodayStops } from "@/lib/data/day-stops";
import { getPractice } from "@/lib/data/practice";
import { todayIn } from "@/lib/dates";
import clsx from "clsx";
import { Check } from "lucide-react";
import { langOf } from "@/lib/languages";
import { CoursePath } from "./course-path";
import { requireProfile } from "@/lib/data/auth";
import { getFocusCategory } from "@/lib/data/daily";

export const metadata = { title: "Learn" };

export default async function LearnPage() {
  const { supabase, profile } = await requireProfile();
  const [focus, vocabCount, lessonRes, today, chat] = await Promise.all([
    getFocusCategory(supabase, profile.id, profile.target_language),
    supabase.from("vocabulary_items").select("id", { count: "exact", head: true }).eq("user_id", profile.id).eq("language", profile.target_language ?? "en"),
    supabase.from("lesson_progress").select("lesson_id, stars").eq("user_id", profile.id),
    getTodayStops(supabase, profile),
    getPractice(supabase, profile.id, todayIn(profile.timezone)),
  ]);
  const LESSONS = courseFor(profile.target_language);
  const stars = new Map((lessonRes.data ?? []).map((r) => [r.lesson_id as string, r.stars as number]));
  // Recommended: the first lesson not passed yet in your open levels (your weak spot first).
  const pick = pickNextLesson(LESSONS, stars, focus?.category);
  const doneCount = LESSONS.filter((l) => isPassed(stars, l.id)).length;
  const locked = lockedLevels(LESSONS, stars);
  const levelOf = new Map(LESSONS.map((l) => [l.id, l.level]));
  const speakToday = chat?.status === "completed";
  const nextStop = nextStopFor(LESSONS, stars, pick.id, { ...today, speak: today.speak || speakToday }, (id) => !locked.has(levelOf.get(id)!));
  const chips = [
    { key: "theory", label: "Theory", emoji: "📖", done: today.theory },
    { key: "speak", label: "Speak", emoji: "🎙️", done: today.speak || speakToday },
    { key: "vocab", label: "Vocabulary", emoji: "🔤", done: today.vocab },
  ];
  const count = chips.filter((c) => c.done).length;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h1 className="text-3xl font-black tracking-tight">Learn {langOf(profile.target_language).name}</h1>
        <Link href="/learn/vocabulary" className="flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2 text-sm font-extrabold shadow-soft ring-1 ring-line hover:bg-cream-2">
          <BookOpenText className="size-4 text-leaf-600" /> My words <span className="rounded-full bg-leaf-100 px-2 text-leaf-700">{vocabCount.count ?? 0}</span>
        </Link>
      </div>

      <a href="#next" className="group mb-6 block rounded-5xl bg-gradient-to-br from-grape-500 to-coral-400 p-5 text-white shadow-lift sm:p-6">
        <div className="flex items-center justify-between">
          <div className="text-xs font-extrabold uppercase opacity-85">Today · {count}/3 stops</div>
          <span className="text-xs font-extrabold opacity-85">any order</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {chips.map((c) => (
            <div key={c.key} className={clsx("relative rounded-2xl px-2 py-2.5 text-center", c.done ? "bg-white text-ink" : "bg-white/20")}>
              <div className="text-xl">{c.emoji}</div>
              <div className="text-xs font-black">{c.label}</div>
              {c.done && <Check className="absolute top-1.5 right-1.5 size-4 text-leaf-600" strokeWidth={3} />}
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between font-black">
          {count === 3 ? "Day done! 🔥 Keep going if you want" : "Go to my next stop"}
          <span className="grid size-10 place-items-center rounded-full bg-white text-grape-600 transition group-hover:translate-x-1"><ArrowRight className="size-5" /></span>
        </div>
      </a>

      <div className="mb-2 flex items-center justify-between px-1">
        <h2 className="text-lg font-black">Your course</h2>
        <span className="text-sm font-extrabold text-muted">{doneCount}/{LESSONS.length} passed</span>
      </div>
      <CoursePath lessons={LESSONS} stars={stars} nextId={pick.id} nextStop={nextStop} speakToday={speakToday} />
    </div>
  );
}
