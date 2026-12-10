import { ArrowRight, Check, Flame, Mic, Star } from "lucide-react";
import Link from "next/link";
import { Mascot } from "@/components/brand";
import { CheckinCard } from "@/components/checkin-card";
import { InstallAppBanner } from "@/components/pwa";
import { ReminderToggle } from "@/components/reminder-toggle";
import { courseFor } from "@/lib/content/lessons";
import { requireProfile } from "@/lib/data/auth";
import { getFocusCategory } from "@/lib/data/daily";
import { getPractice } from "@/lib/data/practice";
import { getStats } from "@/lib/data/stats";

export const metadata = { title: "Home" };

function greeting(timeZone: string) {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone }).format(new Date()));
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** Home: just three things — your streak, today's 3 minutes, and your next lesson. */
export default async function HomePage() {
  const { supabase, profile } = await requireProfile();
  const stats = await getStats(supabase, profile);
  const [practice, focus, { data: lessonRows }] = await Promise.all([
    getPractice(supabase, profile.id, stats.today),
    getFocusCategory(supabase, profile.id, profile.target_language),
    supabase.from("lesson_progress").select("lesson_id, stars").eq("user_id", profile.id),
  ]);
  const LESSONS = courseFor(profile.target_language);
  const stars = new Map((lessonRows ?? []).map((r) => [r.lesson_id as string, r.stars as number]));
  const nextLesson =
    (focus && LESSONS.find((l) => l.categories.includes(focus.category) && (stars.get(l.id) ?? 0) < 3)) ||
    LESSONS.find((l) => !stars.has(l.id)) ||
    LESSONS.find((l) => (stars.get(l.id) ?? 0) < 3) ||
    LESSONS[0];
  const lessonsDone = LESSONS.filter((l) => stars.has(l.id)).length;
  const done = practice?.status === "completed";
  const name = profile.display_name?.split(" ")[0] ?? "friend";

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="animate-rise text-3xl font-black tracking-tight">{greeting(profile.timezone)}, {name}!</h1>

      {/* 1. Streak */}
      <div className="flex animate-rise items-center gap-4 rounded-5xl bg-white p-4 shadow-soft ring-1 ring-line">
        <Mascot mood={stats.activeToday ? "cheer" : "sad"} className="h-16 shrink-0" />
        <div className="flex-1">
          <div className="flex items-center gap-1.5 text-2xl font-black text-sun-600"><Flame className="size-6" /> {stats.streak} {stats.streak === 1 ? "day" : "days"}</div>
          <div className="text-sm font-bold text-ink-soft">{stats.activeToday ? "Streak saved today. Pip is happy!" : "Do your 3 minutes to keep your streak."}</div>
        </div>
      </div>

      {/* 2. Today's 3 minutes */}
      <Link
        href={done && practice?.entry_id ? `/diary/${practice.entry_id}` : "/practice"}
        className="relative flex animate-rise items-center gap-4 overflow-hidden rounded-5xl bg-gradient-to-br from-grape-500 to-grape-700 p-5 text-white shadow-lift transition hover:-translate-y-0.5"
      >
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-white/20">
          {done ? <Check className="size-8" strokeWidth={3} /> : <Mic className="size-8" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-extrabold uppercase opacity-80">Every day</div>
          <div className="text-2xl font-black">{done ? "3 minutes: done!" : practice ? "Continue your 3 minutes" : "Your 3 minutes"}</div>
          <div className="text-sm font-bold opacity-85">{done ? "See your corrections" : "Quick checks · chat with Pip · 2 words"}</div>
        </div>
        <ArrowRight className="size-6 shrink-0" />
      </Link>

      {/* 3. Next lesson */}
      <Link href={`/learn/lessons/${nextLesson.id}`} className="flex animate-rise items-center gap-4 rounded-5xl bg-white p-4 shadow-soft ring-1 ring-line transition hover:-translate-y-0.5">
        <span className="grid size-16 shrink-0 place-items-center rounded-3xl bg-sun-100 text-4xl">{nextLesson.emoji}</span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-extrabold text-muted uppercase">Next lesson · {nextLesson.level}</div>
          <div className="truncate text-xl font-black">{nextLesson.title}</div>
          <div className="truncate text-sm font-bold text-ink-soft">{nextLesson.topic}</div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1 text-xs font-extrabold text-muted">
          <Star className="size-5 fill-sun-400 text-sun-500" /> {lessonsDone}/{LESSONS.length}
        </div>
      </Link>

      {/* Pip's message */}
      <CheckinCard activeToday={stats.activeToday} />

      <ReminderToggle compact />
      <InstallAppBanner />
    </div>
  );
}
