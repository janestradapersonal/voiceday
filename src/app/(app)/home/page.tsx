import clsx from "clsx";
import { ArrowRight, BookOpenText, CheckCircle2, Circle, Clock, Flame, Lightbulb, Mic, NotebookPen, PenLine, Repeat, Sparkles, Target, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Mascot } from "@/components/brand";
import { ChallengesCard } from "@/components/challenges-card";
import { CheckinCard } from "@/components/checkin-card";
import { DayPhoto } from "@/components/day-photo";
import { InstallAppBanner } from "@/components/pwa";
import { getChallenges } from "@/lib/data/challenges";
import { getPractice } from "@/lib/data/practice";
import { ButtonLink, Card, Chip, ProgressRing, SectionTitle, StatTile } from "@/components/ui";
import { WeekBars } from "@/components/week-bars";
import { WeekStrip } from "@/components/week-strip";
import { requireProfile } from "@/lib/data/auth";
import { ensureDailySession, getFocusCategory, sessionProgress } from "@/lib/data/daily";
import { getStats } from "@/lib/data/stats";
import { formatDuration, formatLongDate, formatShortDate } from "@/lib/dates";
import { MISTAKE_CATEGORIES, type DiaryEntry, type VocabularyItem } from "@/lib/types";

export const metadata = { title: "Home" };

function greeting(timeZone: string) {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone }).format(new Date()));
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function motivation(streak: number, activeToday: boolean) {
  if (streak === 0) return "Every story starts with a first day. Today is a great one to begin.";
  if (!activeToday) return `Keep your ${streak}-day streak alive — a couple of minutes is enough.`;
  if (streak >= 7) return "A whole week of English and memories. You're building a real habit!";
  return "Nice work today! Small steps every day add up to big progress.";
}

export default async function HomePage() {
  const { supabase, profile } = await requireProfile();
  const [session, stats, lastEntryRes, recentVocabRes, focus] = await Promise.all([
    ensureDailySession(supabase, profile),
    getStats(supabase, profile),
    supabase.from("diary_entries").select("*").eq("user_id", profile.id).order("created_at", { ascending: false }).limit(1),
    supabase.from("vocabulary_items").select("*").eq("user_id", profile.id).order("created_at", { ascending: false }).limit(6),
    getFocusCategory(supabase, profile.id),
  ]);
  const lastEntry = (lastEntryRes.data?.[0] ?? null) as DiaryEntry | null;
  const [challenges, practice, { count: mistakesToReview }, { data: todayPhoto }] = await Promise.all([
    getChallenges(supabase, profile.id, stats.today),
    getPractice(supabase, profile.id, stats.today),
    supabase.from("entry_mistakes").select("id", { count: "exact", head: true }).eq("user_id", profile.id).is("mastered_at", null),
    supabase.from("day_photos").select("id").eq("user_id", profile.id).eq("photo_date", stats.today).maybeSingle(),
  ]);
  const challengeIdeas = [
    { title: `Use “${session.word.term}” in a real sentence`, kind: "english" as const },
    { title: "Have a short conversation in English", kind: "english" as const },
    { title: "Go for a 20-minute walk", kind: "life" as const },
    { title: "Read 10 pages of a book", kind: "life" as const },
  ];
  const pendingChallenge = challenges.current.find((c) => c.status === "pending");
  const recentVocab = (recentVocabRes.data ?? []) as VocabularyItem[];
  const recordedToday = lastEntry?.entry_date === stats.today;
  const prog = sessionProgress(session);
  const totalToday = prog.total + 1;
  const doneToday = prog.done + (recordedToday ? 1 : 0);
  const name = profile.display_name ?? "friend";
  const suggestedMinutes = profile.daily_minutes <= 5 ? 1 : profile.daily_minutes <= 10 ? 2 : 3;

  const learningItems = [
    { label: "New word", value: session.word.term, done: session.word_done, icon: Sparkles },
    { label: "New expression", value: session.expression.term, done: session.expression_done, icon: BookOpenText },
    ...(session.review_item_id ? [{ label: "Review from previous days", value: "1 word to review", done: session.review_done, icon: Repeat }] : []),
    { label: "Common mistake", value: session.mistake.title, done: session.mistake_done, icon: TriangleAlert },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <section className="flex animate-rise flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-sm font-bold text-muted">{formatLongDate(stats.today)}</div>
          <h1 className="text-[28px] leading-tight font-black tracking-tight md:text-4xl">
            {greeting(profile.timezone)}, {name}! 👋
          </h1>
          <p className="mt-1 max-w-md text-ink-soft">{motivation(stats.streak, stats.activeToday)}</p>
        </div>
        <Card className="flex items-center gap-4 self-start p-4 md:self-auto">
          <div className="flex flex-col items-center" title={stats.activeToday ? "Pip is happy: you showed up today!" : "Pip misses you: your streak needs you today"}>
            <Mascot mood={stats.activeToday ? "cheer" : "sad"} className="h-16" />
          </div>
          <ProgressRing value={doneToday / totalToday} size={68} stroke={9} color="var(--color-leaf-500)">
            <span className="text-sm font-black">{doneToday}/{totalToday}</span>
          </ProgressRing>
          <div>
            <div className="text-xs font-bold text-muted">Today&apos;s progress</div>
            <div className="font-black">{doneToday === totalToday ? "All done! 🎉" : `${totalToday - doneToday} to go`}</div>
            <div className="mt-1 flex items-center gap-1 text-sm font-extrabold text-sun-600">
              <Flame className="size-4" /> {stats.streak}-day streak
            </div>
          </div>
        </Card>
      </section>

      {/* The daily 3 minutes */}
      <section className="relative animate-rise overflow-hidden rounded-5xl bg-gradient-to-br from-grape-500 to-grape-700 p-5 text-white shadow-lift sm:p-7">
        <div className="absolute -top-16 -right-16 size-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 left-10 size-48 rounded-full bg-white/5" />
        <div className="relative flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <Chip className="bg-white/20 text-white"><Flame className="size-3.5" /> Only 3 minutes a day</Chip>
            <h2 className="mt-2 text-3xl font-black tracking-tight">
              {practice?.status === "completed" ? "Today's 3 minutes: done! 🎉" : "Your 3 minutes today"}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2 text-sm font-extrabold">
              <span className="rounded-full bg-white/15 px-3 py-1">30 s · 3 quick checks{mistakesToReview ? ` (${mistakesToReview} waiting)` : ""}</span>
              <span className="rounded-full bg-white/15 px-3 py-1">2 min · Chat with Pip</span>
              <span className="rounded-full bg-white/15 px-3 py-1">30 s · 2 new words</span>
            </div>
          </div>
          <Mascot mood={practice?.status === "completed" ? "cheer" : "listening"} className="hidden h-28 sm:block" />
        </div>
        <div className="relative mt-5">
          {practice?.status === "completed" ? (
            <div className="flex flex-wrap gap-2">
              {practice.entry_id && (
                <ButtonLink href={`/diary/${practice.entry_id}`} variant="white" size="lg" className="text-grape-600">
                  See today&apos;s corrections <ArrowRight className="size-5" />
                </ButtonLink>
              )}
            </div>
          ) : (
            <ButtonLink href="/practice" variant="white" size="lg" className="w-full text-grape-600 sm:w-auto">
              <Mic className="size-5" /> {practice ? "Continue my 3 minutes" : "Start my 3 minutes"} <ArrowRight className="size-5" />
            </ButtonLink>
          )}
        </div>
      </section>

      <CheckinCard activeToday={stats.activeToday} />

      <Card className="p-4 sm:p-5">
        <WeekStrip week={stats.week} today={stats.today} />
      </Card>

      {/* Two pillars */}
      <section className="grid gap-5 md:grid-cols-2">
        {/* Daily English */}
        <div className="sunburst relative flex animate-rise flex-col overflow-hidden rounded-5xl p-5 text-white shadow-lift sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <Chip className="bg-white/25 text-white">
                <Sparkles className="size-3.5" /> Daily English
              </Chip>
              <h2 className="mt-2 text-2xl font-black">Today&apos;s English</h2>
            </div>
            <div className="rounded-2xl bg-white/25 px-3 py-1.5 text-sm font-black">{prog.done}/{prog.total}</div>
          </div>
          <ul className="mt-4 space-y-2">
            {learningItems.map(({ label, value, done, icon: Icon }) => (
              <li key={label} className="flex items-center gap-3 rounded-2xl bg-white/95 px-3 py-2.5 text-ink">
                <span className={clsx("grid size-9 shrink-0 place-items-center rounded-xl", done ? "bg-leaf-100 text-leaf-600" : "bg-sun-100 text-sun-600")}>
                  <Icon className="size-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold text-muted">{label}</div>
                  <div className="truncate font-extrabold">{value}</div>
                </div>
                {done ? <CheckCircle2 className="size-5 text-leaf-500" /> : <Circle className="size-5 text-line" />}
              </li>
            ))}
          </ul>
          <ButtonLink href="/learn" variant="white" size="lg" className="mt-5 w-full text-sun-600">
            {prog.done === 0 ? "Start learning" : prog.done === prog.total ? "Review today's lesson" : "Continue learning"} <ArrowRight className="size-5" />
          </ButtonLink>
        </div>

        {/* Daily diary */}
        <div className="relative flex animate-rise flex-col overflow-hidden rounded-5xl bg-gradient-to-br from-grape-400 to-grape-600 p-5 text-white shadow-lift [animation-delay:80ms] sm:p-6">
          <div className="absolute -top-10 -right-10 size-44 rounded-full bg-white/10" />
          <div className="absolute right-16 -bottom-16 size-40 rounded-full bg-white/5" />
          <div className="relative flex items-start justify-between">
            <div>
              <Chip className="bg-white/20 text-white">
                <NotebookPen className="size-3.5" /> Your daily diary
              </Chip>
              <h2 className="mt-2 text-2xl font-black">What happened today?</h2>
              <p className="text-sm font-semibold text-white/80">Speak it — or write it if you&apos;re on the bus.</p>
            </div>
            <Mascot mood={recordedToday ? "cheer" : "listening"} className="-mt-1 -mr-1 h-20" />
          </div>
          <div className="relative mt-3 flex flex-wrap gap-2">
            <Chip className={recordedToday ? "bg-leaf-400 text-white" : "bg-white/20 text-white"}>
              {recordedToday ? <><CheckCircle2 className="size-3.5" /> Recorded today</> : <><Circle className="size-3.5" /> Not recorded yet</>}
            </Chip>
            <Chip className="bg-white/20 text-white"><Clock className="size-3.5" /> Suggested: {suggestedMinutes}–{suggestedMinutes + 2} min</Chip>
          </div>
          <div className="relative mt-3">
            {todayPhoto ? (
              <Link href="/diary/day/today" className="inline-flex items-center gap-2 rounded-2xl bg-white/20 px-3.5 py-2 text-sm font-extrabold text-white ring-1 ring-white/25 hover:bg-white/30">
                📸 Today&apos;s photo is saved <ArrowRight className="size-4" />
              </Link>
            ) : (
              <DayPhoto date={stats.today} url={null} caption={null} compact />
            )}
          </div>
          <div className="relative mt-4 rounded-2xl bg-white/15 p-3.5 ring-1 ring-white/20">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-white/80"><Lightbulb className="size-3.5" /> Today&apos;s challenge</div>
            <p className="mt-0.5 font-bold">
              Try using <span className="rounded-md bg-sun-300 px-1.5 text-ink">{session.word.term}</span> or{" "}
              <span className="rounded-md bg-sun-300 px-1.5 text-ink">{session.expression.term}</span> when you talk about your day.
            </p>
            {pendingChallenge && (
              <p className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-white/90">
                <Target className="size-4 shrink-0" /> And tell me how “{pendingChallenge.title}” went!
              </p>
            )}
          </div>
          {lastEntry ? (
            <Link href={`/diary/${lastEntry.id}`} className="relative mt-3 flex items-center gap-3 rounded-2xl bg-white/95 p-3 text-ink transition hover:bg-white">
              <span className="grid size-9 place-items-center rounded-xl bg-grape-100 text-grape-600"><Mic className="size-[18px]" /></span>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold text-muted">Last entry · {formatShortDate(lastEntry.entry_date)} · {formatDuration(lastEntry.duration_seconds)}</div>
                <div className="truncate font-extrabold">{lastEntry.title ?? (lastEntry.status === "ready" ? "Untitled entry" : "Processing…")}</div>
              </div>
              <ArrowRight className="size-4 text-muted" />
            </Link>
          ) : (
            <p className="relative mt-3 text-sm font-semibold text-white/85">Your first entry will appear here. Don&apos;t worry about mistakes — that&apos;s how we learn.</p>
          )}
          <div className="relative mt-auto grid grid-cols-[1fr_auto] gap-2 pt-4 md:mt-5 md:pt-0">
            <ButtonLink href="/diary/record" variant="white" size="lg" className="w-full text-grape-600">
              <Mic className="size-5" /> {recordedToday ? "Record again" : "Start recording"}
            </ButtonLink>
            <ButtonLink href="/diary/record?mode=write" variant="white" size="lg" className="text-grape-600" aria-label="Write instead">
              <PenLine className="size-5" /> <span className="hidden sm:inline">Write</span>
            </ButtonLink>
          </div>
        </div>
      </section>

      <ChallengesCard mode="today" today={stats.today} current={challenges.current} tomorrow={challenges.tomorrow} suggestions={challengeIdeas} />

      <InstallAppBanner />

      {focus && (
        <Card className="flex items-start gap-3 bg-sun-50 ring-sun-100">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-sun-200 text-sun-700"><Lightbulb className="size-5" /></span>
          <div>
            <div className="font-black">Focus area: {MISTAKE_CATEGORIES[focus.category]?.label}</div>
            <p className="text-sm text-ink-soft">
              This came up {focus.count} times in your recent diary entries. {MISTAKE_CATEGORIES[focus.category]?.tip}
            </p>
          </div>
        </Card>
      )}

      {/* Below the fold */}
      <section className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <SectionTitle action={<Link href="/progress" className="text-sm font-extrabold text-sun-600 hover:underline">See all</Link>}>This week</SectionTitle>
          <WeekBars week={stats.week} />
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <StatTile icon={<Flame className="size-5" />} label="Day streak" value={stats.streak} tone="sun" />
          <StatTile icon={<NotebookPen className="size-5" />} label="Diary entries" value={stats.totalEntries} tone="grape" />
          <StatTile icon={<BookOpenText className="size-5" />} label="Words & expressions" value={stats.wordsLearned + stats.expressionsLearned} tone="leaf" />
          <StatTile icon={<Clock className="size-5" />} label="Minutes spoken" value={stats.totalMinutes} tone="sky" />
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <SectionTitle action={<Link href="/learn/vocabulary" className="text-sm font-extrabold text-sun-600 hover:underline">My vocabulary</Link>}>Recently learned</SectionTitle>
          {recentVocab.length ? (
            <ul className="flex flex-wrap gap-2">
              {recentVocab.map((v) => (
                <li key={v.id} className="rounded-2xl bg-cream-2 px-3 py-2">
                  <div className="font-extrabold">{v.term}</div>
                  <div className="text-xs font-semibold text-ink-soft">{v.translation}</div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-soft">Words you learn and save from your diary will show up here.</p>
          )}
        </Card>
        <Card className="flex items-center gap-4">
          <Mascot mood="happy" className="h-24" />
          <div>
            <div className="text-xs font-bold text-muted">Your story so far</div>
            <p className="font-bold">
              {stats.totalEntries === 0 && stats.wordsLearned + stats.expressionsLearned === 0
                ? "You're just getting started. Learn today's word and record your first entry!"
                : `You've recorded ${stats.totalEntries} ${stats.totalEntries === 1 ? "memory" : "memories"} (${stats.totalMinutes} min) and saved ${stats.wordsLearned + stats.expressionsLearned} words & expressions. ${stats.mastered ? `${stats.mastered} already mastered!` : ""}`}
            </p>
          </div>
        </Card>
      </section>
    </div>
  );
}
