import { ArrowLeft, ArrowRight, Mic, PenLine, Target } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mascot } from "@/components/brand";
import { DayPhoto } from "@/components/day-photo";
import { ButtonLink, Card } from "@/components/ui";
import { PHOTO_BUCKET } from "@/lib/config";
import { requireProfile } from "@/lib/data/auth";
import { addDays, formatDuration, formatLongDate, todayIn } from "@/lib/dates";
import { moodEmoji } from "@/lib/moods";
import type { Challenge, DailyCheckin, DayPhoto as DayPhotoRow, DiaryEntry } from "@/lib/types";

export const metadata = { title: "A day to remember" };

export default async function DayPage({ params }: PageProps<"/diary/day/[date]">) {
  const { supabase, profile } = await requireProfile();
  const today = todayIn(profile.timezone);
  const { date: raw } = await params;
  const date = raw === "today" ? today : raw;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || date > today) notFound();

  const [{ data: entries }, { data: photo }, { data: challenges }, { data: checkin }] = await Promise.all([
    supabase.from("diary_entries").select("id, title, summary, mood, duration_seconds, input_type, status, created_at").eq("user_id", profile.id).eq("language", profile.target_language ?? "en").eq("entry_date", date).order("created_at"),
    supabase.from("day_photos").select("*").eq("user_id", profile.id).eq("photo_date", date).maybeSingle<DayPhotoRow>(),
    supabase.from("challenges").select("*").eq("user_id", profile.id).eq("for_date", date).order("created_at"),
    supabase.from("daily_checkins").select("message").eq("user_id", profile.id).eq("checkin_date", date).maybeSingle<Pick<DailyCheckin, "message">>(),
  ]);
  const photoUrl = photo ? (await supabase.storage.from(PHOTO_BUCKET).createSignedUrl(photo.path, 60 * 60)).data?.signedUrl ?? null : null;
  const list = (entries ?? []) as DiaryEntry[];
  const chs = (challenges ?? []) as Challenge[];

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between">
        <Link href={`/diary/calendar?month=${date.slice(0, 7)}`} className="inline-flex items-center gap-1.5 font-extrabold text-ink-soft hover:text-ink">
          <ArrowLeft className="size-4" /> Calendar
        </Link>
        <div className="flex gap-2">
          <Link href={`/diary/day/${addDays(date, -1)}`} className="grid size-9 place-items-center rounded-xl bg-cream-2" aria-label="Previous day"><ArrowLeft className="size-4" /></Link>
          {date < today && <Link href={`/diary/day/${addDays(date, 1)}`} className="grid size-9 place-items-center rounded-xl bg-cream-2" aria-label="Next day"><ArrowRight className="size-4" /></Link>}
        </div>
      </div>
      <div>
        <div className="text-sm font-bold text-muted">{date === today ? "Today" : date === addDays(today, -1) ? "Yesterday" : ""}</div>
        <h1 className="text-3xl font-black tracking-tight">{formatLongDate(date)}</h1>
      </div>

      <DayPhoto date={date} url={photoUrl} caption={photo?.caption ?? null} />

      {checkin && (
        <Card className="flex gap-3 bg-grape-50 ring-grape-100">
          <Mascot mood="happy" className="h-14" />
          <div>
            <div className="text-xs font-extrabold text-grape-600 uppercase">Pip asked you</div>
            <p className="font-semibold text-ink">{checkin.message}</p>
          </div>
        </Card>
      )}

      <Card>
        <h2 className="mb-3 text-lg font-black">What you told your diary</h2>
        {list.length ? (
          <ul className="space-y-2">
            {list.map((e) => (
              <li key={e.id}>
                <Link href={`/diary/${e.id}`} className="flex items-center gap-3 rounded-2xl bg-cream p-3 transition hover:bg-cream-2">
                  <span className="text-2xl">{moodEmoji(e.mood)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-extrabold">{e.title ?? "Untitled entry"}</div>
                    <div className="line-clamp-2 text-sm text-ink-soft">{e.summary ?? (e.input_type === "text" ? "Written entry" : `Recording · ${formatDuration(e.duration_seconds)}`)}</div>
                  </div>
                  <ArrowRight className="size-4 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="space-y-3">
            <p className="text-ink-soft">No diary entry for this day{date === today ? " yet" : ""}.</p>
            {date === today && (
              <div className="flex gap-2">
                <ButtonLink href="/diary/record" variant="grape"><Mic className="size-5" /> Record</ButtonLink>
                <ButtonLink href="/diary/record?mode=write" variant="soft"><PenLine className="size-5" /> Write</ButtonLink>
              </div>
            )}
          </div>
        )}
      </Card>

      {chs.length > 0 && (
        <Card>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-black"><Target className="size-5 text-leaf-600" /> Challenges</h2>
          <ul className="space-y-1.5">
            {chs.map((c) => (
              <li key={c.id} className="flex items-center gap-2 font-bold">
                <span>{c.status === "done" ? "✅" : c.status === "skipped" ? "⏭️" : "⬜"}</span>
                <span className={c.status === "done" ? "" : "text-ink-soft"}>{c.title}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
