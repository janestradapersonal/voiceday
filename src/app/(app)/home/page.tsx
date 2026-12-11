import clsx from "clsx";
import { ArrowRight, Check, Flame } from "lucide-react";
import Link from "next/link";
import { Mascot } from "@/components/brand";
import { InstallAppBanner } from "@/components/pwa";
import { courseFor, pickNextLesson } from "@/lib/content/lessons";
import { requireProfile } from "@/lib/data/auth";
import { getFocusCategory } from "@/lib/data/daily";
import { getPractice, PRACTICE_PLAN } from "@/lib/data/practice";
import { getStats } from "@/lib/data/stats";

export const metadata = { title: "Home" };

function greeting(timeZone: string) {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone }).format(new Date()));
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

const dayLetter = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "narrow", timeZone: "UTC" });

/** Home: your streak (big), today's 3 stops, and your next lesson. Nothing else. */
export default async function HomePage() {
  const { supabase, profile } = await requireProfile();
  const stats = await getStats(supabase, profile);
  const [practice, focus, { data: lessonRows }] = await Promise.all([
    getPractice(supabase, profile.id, stats.today),
    getFocusCategory(supabase, profile.id, profile.target_language),
    supabase.from("lesson_progress").select("lesson_id, stars").eq("user_id", profile.id),
  ]);
  const course = courseFor(profile.target_language);
  const stars = new Map((lessonRows ?? []).map((r) => [r.lesson_id as string, r.stars as number]));
  const nextLesson = pickNextLesson(course, stars, focus?.category);
  const name = profile.display_name?.split(" ")[0] ?? "friend";

  const done = practice?.status === "completed";
  const answers = practice?.conversation.filter((t) => t.role === "user").length ?? 0;
  const stops = [
    { icon: "📖", label: "Theory", ok: done || (!!practice?.review_items.length && practice.review_items.every((r) => r.result)) },
    { icon: "🔤", label: "Words", ok: done || !!practice?.story },
    { icon: "🎙️", label: "Speak", ok: done || answers >= PRACTICE_PLAN.minAnswers },
  ];
  const doneStops = stops.filter((s) => s.ok).length;

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <p className="animate-rise text-lg font-extrabold text-ink-soft">{greeting(profile.timezone)}, {name}!</p>

      {/* 1. Your streak */}
      <section
        className={clsx(
          "relative animate-rise overflow-hidden rounded-5xl p-5 text-white shadow-lift",
          stats.activeToday ? "bg-gradient-to-br from-grape-500 via-grape-600 to-coral-400" : "bg-gradient-to-br from-[#5b6175] to-[#2b2f3d]",
        )}
      >
        <div className="flex items-center">
          <div className="flex-1">
            <div className="flex items-center gap-1 text-7xl leading-none font-black tracking-tight">
              <Flame className={clsx("size-12", stats.activeToday ? "fill-sun-300 text-sun-300" : "text-white/60")} />
              {stats.streak}
            </div>
            <div className="mt-1 font-extrabold opacity-90">{stats.streak === 1 ? "day streak" : "days streak"} · best {stats.longestStreak}</div>
          </div>
          <Mascot mood={stats.activeToday ? "cheer" : "sad"} className="h-28 shrink-0 drop-shadow-lg" />
        </div>
        <div className="mt-4 flex justify-between rounded-3xl bg-white/12 px-3 py-2.5">
          {stats.weekDone.map((d) => {
            const isToday = d.date === stats.today;
            return (
              <div key={d.date} className="flex flex-col items-center gap-1">
                <span className={clsx("text-[11px] font-black", isToday ? "opacity-100" : "opacity-70")}>{dayLetter(d.date)}</span>
                <span
                  className={clsx(
                    "grid size-8 place-items-center rounded-full",
                    d.done ? "bg-white text-grape-600" : "bg-white/15",
                    isToday && !d.done && "ring-2 ring-sun-300",
                  )}
                >
                  {d.done ? <Check className="size-4" strokeWidth={3.5} /> : null}
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-sm font-bold opacity-95">
          {stats.activeToday ? "Day done — Pip is happy! 🎉" : stats.streak > 0 ? "Do today's 3 stops to keep your streak alive." : "Do today's 3 stops to start a streak."}
        </p>
      </section>

      {/* 2. Today: the 3 stops */}
      <section className="animate-rise rounded-5xl bg-white p-5 shadow-soft ring-1 ring-line">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-black">Today</h2>
          <span className={clsx("rounded-full px-2.5 py-0.5 text-sm font-black", doneStops === 3 ? "bg-leaf-100 text-leaf-700" : "bg-cream-2 text-ink-soft")}>{doneStops}/3 stops</span>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {stops.map((s) => (
            <div key={s.label} className={clsx("flex flex-col items-center gap-1 rounded-3xl py-3 ring-1", s.ok ? "bg-leaf-50 ring-leaf-200" : "bg-cream ring-line")}>
              <span className="relative text-3xl">
                {s.icon}
                {s.ok && <span className="absolute -right-2 -bottom-1 grid size-5 place-items-center rounded-full bg-leaf-500 text-white"><Check className="size-3" strokeWidth={4} /></span>}
              </span>
              <span className={clsx("text-sm font-black", s.ok ? "text-leaf-700" : "text-ink-soft")}>{s.label}</span>
            </div>
          ))}
        </div>
        <Link
          href={done && practice?.entry_id ? `/diary/${practice.entry_id}` : "/practice"}
          className={clsx(
            "mt-4 flex items-center justify-center gap-2 rounded-3xl py-4 text-lg font-black transition active:scale-[0.98]",
            done ? "bg-leaf-50 text-leaf-700 ring-1 ring-leaf-200" : "bg-grape-500 text-white shadow-[0_5px_0_0_var(--color-grape-700)]",
          )}
        >
          {done ? <>See today&apos;s corrections <ArrowRight className="size-5" /></> : practice ? <>Continue <ArrowRight className="size-5" /></> : <>Start today <ArrowRight className="size-5" /></>}
        </Link>
      </section>

      {/* 3. Next lesson */}
      <Link href="/learn" className="flex animate-rise items-center gap-4 rounded-5xl bg-white p-4 shadow-soft ring-1 ring-line transition hover:-translate-y-0.5">
        <span className="grid size-14 shrink-0 place-items-center rounded-3xl bg-sun-100 text-3xl">{nextLesson.emoji}</span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-extrabold text-muted uppercase">Next lesson · {nextLesson.level}</div>
          <div className="truncate text-lg font-black">{nextLesson.title}</div>
          <div className="truncate text-sm font-bold text-ink-soft">{nextLesson.topic}</div>
        </div>
        <ArrowRight className="size-5 shrink-0 text-muted" />
      </Link>

      <InstallAppBanner />
    </div>
  );
}
