import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Card, PageHeader } from "@/components/ui";
import { PHOTO_BUCKET } from "@/lib/config";
import { requireProfile } from "@/lib/data/auth";
import { todayIn } from "@/lib/dates";
import { moodEmoji } from "@/lib/moods";

export const metadata = { title: "Memories" };

const pad = (n: number) => String(n).padStart(2, "0");

export default async function CalendarPage({ searchParams }: PageProps<"/diary/calendar">) {
  const { supabase, profile } = await requireProfile();
  const today = todayIn(profile.timezone);
  const { month: monthParam } = await searchParams;
  const month = typeof monthParam === "string" && /^\d{4}-\d{2}$/.test(monthParam) ? monthParam : today.slice(0, 7);
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const first = `${month}-01`;
  const last = `${month}-${pad(daysInMonth)}`;
  const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // Monday first
  const prev = m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`;
  const next = m === 12 ? `${y + 1}-01` : `${y}-${pad(m + 1)}`;

  const [{ data: entries }, { data: photos }, { data: challenges }] = await Promise.all([
    supabase.from("diary_entries").select("entry_date, mood").eq("user_id", profile.id).eq("language", profile.target_language ?? "en").gte("entry_date", first).lte("entry_date", last),
    supabase.from("day_photos").select("photo_date, path").eq("user_id", profile.id).gte("photo_date", first).lte("photo_date", last),
    supabase.from("challenges").select("for_date").eq("user_id", profile.id).eq("status", "done").gte("for_date", first).lte("for_date", last),
  ]);
  const moods = new Map<string, string | null>();
  for (const e of entries ?? []) if (!moods.has(e.entry_date) || e.mood) moods.set(e.entry_date, e.mood);
  const done = new Set((challenges ?? []).map((c) => c.for_date));
  const photoUrls = new Map<string, string>();
  if (photos?.length) {
    const { data: signed } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(photos.map((p) => p.path), 60 * 60);
    photos.forEach((p, i) => signed?.[i]?.signedUrl && photoUrls.set(p.photo_date, signed[i].signedUrl));
  }

  const monthLabel = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const daysWithMemory = new Set([...moods.keys(), ...photoUrls.keys()]).size;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Memories" subtitle="One little memory for every day: your words, your photo, your challenges." />
      <Card className="p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <Link href={`/diary/calendar?month=${prev}`} className="grid size-10 place-items-center rounded-2xl bg-cream-2 hover:bg-cream" aria-label="Previous month"><ChevronLeft className="size-5" /></Link>
          <div className="text-center">
            <div className="text-xl font-black">{monthLabel}</div>
            <div className="text-xs font-bold text-muted">{daysWithMemory} {daysWithMemory === 1 ? "day" : "days"} remembered</div>
          </div>
          {next <= today.slice(0, 7) ? (
            <Link href={`/diary/calendar?month=${next}`} className="grid size-10 place-items-center rounded-2xl bg-cream-2 hover:bg-cream" aria-label="Next month"><ChevronRight className="size-5" /></Link>
          ) : <span className="size-10" />}
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-extrabold text-muted uppercase sm:gap-2">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d}>{d}</div>)}
        </div>
        <div className="mt-1.5 grid grid-cols-7 gap-1.5 sm:gap-2">
          {Array.from({ length: offset }, (_, i) => <div key={`x${i}`} />)}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const date = `${month}-${pad(i + 1)}`;
            const photo = photoUrls.get(date);
            const hasEntry = moods.has(date);
            const future = date > today;
            const cell = (
              <div
                className={clsx(
                  "relative aspect-square overflow-hidden rounded-2xl ring-1 transition",
                  photo ? "ring-transparent" : hasEntry ? "bg-grape-50 ring-grape-100" : "bg-cream ring-line",
                  date === today && "ring-2 ring-sun-400",
                  future && "opacity-40",
                  !future && "hover:scale-[1.04]",
                )}
                style={photo ? { backgroundImage: `url(${photo})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
              >
                <span className={clsx("absolute top-1 left-1.5 text-xs font-black", photo ? "rounded-md bg-black/45 px-1 text-white" : "text-ink-soft")}>{i + 1}</span>
                {hasEntry && <span className={clsx("absolute right-1 bottom-0.5 text-base sm:text-xl", photo && "drop-shadow")}>{moodEmoji(moods.get(date))}</span>}
                {done.has(date) && <span className="absolute top-1 right-1.5 text-[10px]">🎯</span>}
              </div>
            );
            return future ? <div key={date}>{cell}</div> : <Link key={date} href={`/diary/day/${date}`} aria-label={`Open ${date}`}>{cell}</Link>;
          })}
        </div>
        <p className="mt-4 text-center text-xs font-semibold text-muted">Emoji = your mood in that entry · 🎯 = a challenge done · tap a day to see or add its photo</p>
      </Card>
    </div>
  );
}
