import { CalendarDays, Clock, Mic, PenLine, Search } from "lucide-react";
import Link from "next/link";
import { Mascot } from "@/components/brand";
import { ButtonLink, Card, Chip, PageHeader } from "@/components/ui";
import { requireProfile } from "@/lib/data/auth";
import { formatDuration, formatLongDate, todayIn } from "@/lib/dates";
import { lastGoals } from "@/lib/data/practice";
import type { DiaryEntry } from "@/lib/types";
import { MOOD_EMOJI } from "@/lib/moods";

export const metadata = { title: "Diary" };

const STATUS_LABEL: Record<string, { label: string; tone: "sun" | "coral" | "sky" }> = {
  uploaded: { label: "Processing", tone: "sky" },
  transcribing: { label: "Transcribing", tone: "sky" },
  analyzing: { label: "Analysing", tone: "sky" },
  failed: { label: "Needs retry", tone: "coral" },
  awaiting_ai: { label: "Waiting for AI", tone: "sun" },
};

export default async function DiaryPage({ searchParams }: PageProps<"/diary">) {
  const { supabase, profile } = await requireProfile();
  const { q, deleted } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 80) : "";

  let req = supabase
    .from("diary_entries")
    .select("id, entry_date, title, duration_seconds, status, summary, transcript, topics, mood, created_at, input_type")
    .eq("user_id", profile.id)
    .eq("language", profile.target_language ?? "en")
    .order("created_at", { ascending: false })
    .limit(200);
  if (query) {
    const safe = query.replace(/[%_,()]/g, " ");
    req = req.or(`title.ilike.%${safe}%,transcript.ilike.%${safe}%,summary.ilike.%${safe}%`);
  }
  const today = todayIn(profile.timezone);
  const [{ data }, goals, latest] = await Promise.all([
    req,
    lastGoals(supabase, profile.id, today, profile.target_language ?? "en"),
    supabase
      .from("diary_entries")
      .select("entry_date, goals_mentioned")
      .eq("user_id", profile.id)
      .eq("language", profile.target_language ?? "en")
      .eq("entry_date", today)
      .not("goals_mentioned", "is", null)
      .limit(5),
  ]);
  // Goals you set today are for tomorrow; goals from before today are the ones Pip asks about.
  const forTomorrow = [...new Set((latest.data ?? []).flatMap((r) => (r.goals_mentioned as string[]) ?? []))];
  const entries = (data ?? []) as DiaryEntry[];

  const groups = new Map<string, DiaryEntry[]>();
  for (const e of entries) {
    const key = new Date(e.entry_date + "T12:00:00Z").toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
    groups.set(key, [...(groups.get(key) ?? []), e]);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Diary"
        subtitle="Your story, in your own voice."
        action={
          <div className="flex gap-2">
            <ButtonLink href="/diary/calendar" variant="soft" aria-label="Memories calendar"><CalendarDays className="size-5" /> <span className="hidden sm:inline">Calendar</span></ButtonLink>
            <ButtonLink href="/diary/record?mode=write" variant="soft"><PenLine className="size-5" /> Write</ButtonLink>
            <ButtonLink href="/diary/record" variant="grape"><Mic className="size-5" /> Record</ButtonLink>
          </div>
        }
      />

      {deleted && <p className="mb-4 rounded-2xl bg-leaf-100 px-4 py-2.5 text-sm font-bold text-leaf-700">Entry deleted, including its audio.</p>}

      {!query && (forTomorrow.length > 0 || goals) && (
        <section className="mb-6 overflow-hidden rounded-5xl bg-gradient-to-br from-sun-300 to-coral-300 p-5 shadow-lift">
          {forTomorrow.length > 0 && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-ink">🎯 Goals for tomorrow</h2>
                <span className="text-xs font-extrabold text-ink/70">set today</span>
              </div>
              <ul className="mt-3 space-y-2">
                {forTomorrow.map((g) => (
                  <li key={g} className="flex items-start gap-2.5 rounded-2xl bg-white/85 px-3.5 py-2.5 font-bold text-ink"><span className="mt-0.5 size-5 shrink-0 rounded-md border-2 border-coral-400" /> {g}</li>
                ))}
              </ul>
              <p className="mt-3 text-sm font-bold text-ink/80">Tomorrow Pip will open your speaking stop asking if you did them. 💪</p>
            </>
          )}
          {goals && (
            <div className={forTomorrow.length ? "mt-5 border-t-2 border-white/50 pt-4" : ""}>
              <div className="flex items-center justify-between">
                <h2 className={forTomorrow.length ? "text-base font-black text-ink" : "text-xl font-black text-ink"}>🎯 Did you do them?</h2>
                <span className="text-xs font-extrabold text-ink/70">from {formatLongDate(goals.date)}</span>
              </div>
              <ul className="mt-2 space-y-1.5">
                {goals.goals.map((g) => (
                  <li key={g} className="rounded-2xl bg-white/70 px-3.5 py-2 text-sm font-bold text-ink">{g}</li>
                ))}
              </ul>
              <Link href="/learn#next" className="mt-3 inline-flex rounded-full bg-ink px-4 py-2 text-sm font-black text-white">Tell Pip 🎙️</Link>
            </div>
          )}
        </section>
      )}

      <form className="relative mb-6" role="search">
        <Search className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
        <input
          name="q"
          defaultValue={query}
          placeholder="Search your memories… (e.g. beach, work, mum)"
          className="h-12 w-full rounded-2xl border-2 border-line bg-white pr-4 pl-12 font-semibold outline-none focus:border-grape-400"
        />
      </form>

      {!entries.length ? (
        <Card className="flex flex-col items-center py-12 text-center">
          <Mascot mood={query ? "listening" : "happy"} className="h-28" />
          <h2 className="mt-4 text-xl font-black">{query ? "No entries found" : "Your diary is waiting for its first story"}</h2>
          <p className="mt-1 max-w-sm text-ink-soft">{query ? "Try another word." : "Speak or write a few lines about your day. You'll get gentle feedback and a memory to keep."}</p>
          {!query && <ButtonLink href="/diary/record" variant="grape" className="mt-5"><Mic className="size-5" /> Record my first entry</ButtonLink>}
        </Card>
      ) : (
        <div className="space-y-8">
          {[...groups.entries()].map(([month, list]) => (
            <section key={month}>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-black tracking-wide text-muted uppercase"><CalendarDays className="size-4" /> {month}</h2>
              <ol className="relative space-y-3 border-l-2 border-dashed border-grape-200 pl-5">
                {list.map((e) => {
                  const status = STATUS_LABEL[e.status];
                  return (
                    <li key={e.id} className="relative">
                      <span className="absolute top-6 -left-[29px] size-4 rounded-full border-4 border-cream bg-grape-400" />
                      <Link href={`/diary/${e.id}`} className="block rounded-4xl bg-white p-4 shadow-soft ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-lift sm:p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold text-muted">{formatLongDate(e.entry_date)}</div>
                            <h3 className="truncate text-lg font-black">{e.title ?? "Untitled entry"}</h3>
                          </div>
                          <span className="text-2xl" title={e.mood ?? undefined}>{e.mood ? MOOD_EMOJI[e.mood] ?? "📝" : e.input_type === "text" ? "✍️" : e.input_type === "conversation" ? "💬" : "🎙️"}</span>
                        </div>
                        {(e.summary || e.transcript) && <p className="mt-1 line-clamp-2 text-ink-soft">{e.summary ?? e.transcript}</p>}
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {e.input_type === "conversation" ? (
                            <Chip tone="grape">💬 Chat with Pip</Chip>
                          ) : e.input_type === "text" ? (
                            <Chip tone="grape"><PenLine className="size-3" /> Written</Chip>
                          ) : (
                            <Chip tone="grape"><Clock className="size-3" /> {formatDuration(e.duration_seconds)}</Chip>
                          )}
                          {status && <Chip tone={status.tone}>{status.label}</Chip>}
                          {e.topics?.slice(0, 3).map((t) => <Chip key={t}>#{t}</Chip>)}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
