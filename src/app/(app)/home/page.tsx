import clsx from "clsx";
import { ArrowRight, Check, Flame } from "lucide-react";
import Link from "next/link";
import { Mascot } from "@/components/brand";
import { InstallAppBanner } from "@/components/pwa";
import { requireProfile } from "@/lib/data/auth";
import { getTodayStops } from "@/lib/data/day-stops";
import { getPractice } from "@/lib/data/practice";
import { getStats } from "@/lib/data/stats";
import { todayIn } from "@/lib/dates";

export const metadata = { title: "Home" };

function greeting(timeZone: string) {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone }).format(new Date()));
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

const dayLetter = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "narrow", timeZone: "UTC" });

/** How Pip and the streak card look with 0, 1, 2 or 3 of today's stops done. */
const MOOD = [
  { mood: "sad", bg: "from-[#5b6175] to-[#2b2f3d]", flame: "text-white/60", text: "Pip is sad — do your 3 stops to keep your streak." },
  { mood: "meh", bg: "from-[#6c6390] to-[#3b3655]", flame: "fill-sun-300/40 text-sun-300", text: "1 of 3 — Pip feels a bit better. Two more!" },
  { mood: "happy", bg: "from-grape-400 to-grape-700", flame: "fill-sun-300/70 text-sun-300", text: "2 of 3 — almost there! One more stop." },
  { mood: "cheer", bg: "from-grape-500 via-grape-600 to-coral-400", flame: "fill-sun-300 text-sun-300", text: "Day done — Pip is happy! 🎉" },
] as const;

/** Home: your streak (big) and today's 3 stops — in any order, on the Learn path. */
export default async function HomePage() {
  const { supabase, profile } = await requireProfile();
  const [stats, today, practice] = await Promise.all([
    getStats(supabase, profile),
    getTodayStops(supabase, profile),
    getPractice(supabase, profile.id, todayIn(profile.timezone)),
  ]);
  const name = profile.display_name?.split(" ")[0] ?? "friend";
  const speakDone = today.speak || practice?.status === "completed";
  const stops = [
    { icon: "📖", label: "Theory", ok: today.theory },
    { icon: "🔤", label: "Vocabulary", ok: today.vocab },
    { icon: "🎙️", label: "Speak", ok: speakDone },
  ];
  const doneStops = stops.filter((s) => s.ok).length;
  const look = MOOD[doneStops];

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <p className="animate-rise text-lg font-extrabold text-ink-soft">{greeting(profile.timezone)}, {name}!</p>

      {/* 1. Your streak */}
      <section
        className={clsx(
          "relative animate-rise overflow-hidden rounded-5xl p-5 text-white shadow-lift",
          "bg-gradient-to-br transition-colors",
          look.bg,
        )}
      >
        <div className="flex items-center">
          <div className="flex-1">
            <div className="flex items-center gap-1 text-7xl leading-none font-black tracking-tight">
              <Flame className={clsx("size-12", look.flame)} />
              {stats.streak}
            </div>
            <div className="mt-1 font-extrabold opacity-90">{stats.streak === 1 ? "day streak" : "days streak"} · best {stats.longestStreak}</div>
          </div>
          <Mascot mood={look.mood} className="h-28 shrink-0 drop-shadow-lg" />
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
          {look.text}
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
              <span className={clsx("text-center text-sm leading-tight font-black", s.ok ? "text-leaf-700" : "text-ink-soft")}>{s.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-xs font-bold text-muted">Any order · all 3 are on your Learn path</p>
        <Link
          href="/learn#next"
          className={clsx(
            "mt-3 flex items-center justify-center gap-2 rounded-3xl py-4 text-lg font-black transition active:scale-[0.98]",
            doneStops === 3 ? "bg-leaf-50 text-leaf-700 ring-1 ring-leaf-200" : "bg-grape-500 text-white shadow-[0_5px_0_0_var(--color-grape-700)]",
          )}
        >
          {doneStops === 3 ? <>Keep learning <ArrowRight className="size-5" /></> : doneStops ? <>Continue: {3 - doneStops} to go <ArrowRight className="size-5" /></> : <>Start today <ArrowRight className="size-5" /></>}
        </Link>
      </section>

      <InstallAppBanner />
    </div>
  );
}
