import { ArrowRight, BookOpenText, Mic, Star } from "lucide-react";
import Link from "next/link";
import { ButtonLink, Card, PageHeader, ProgressBar, SectionTitle } from "@/components/ui";
import { LESSONS, LEVELS } from "@/lib/content/lessons";
import { requireProfile } from "@/lib/data/auth";
import { ensureDailySession, getFocusCategory, sessionProgress } from "@/lib/data/daily";
import { formatLongDate, todayIn } from "@/lib/dates";
import { MISTAKE_CATEGORIES, TRANSLATION_LANGUAGES, type VocabularyItem } from "@/lib/types";
import { ExpressionCard, MistakeCard, ReviewCard, WordCard } from "./lesson-cards";

export const metadata = { title: "Learn" };

const TONES = {
  sun: "bg-sun-100 ring-sun-200",
  grape: "bg-grape-100 ring-grape-200",
  leaf: "bg-leaf-100 ring-leaf-200",
  coral: "bg-coral-100 ring-coral-200",
  sky: "bg-sky-100 ring-sky-200",
} as const;

function Stars({ n }: { n: number }) {
  return (
    <span className="flex gap-0.5">
      {[0, 1, 2].map((i) => <Star key={i} className={i < n ? "size-4 fill-sun-400 text-sun-500" : "size-4 text-line"} />)}
    </span>
  );
}

export default async function LearnPage() {
  const { supabase, profile } = await requireProfile();
  const session = await ensureDailySession(supabase, profile);
  const [reviewRes, focus, vocabCount, lessonRes] = await Promise.all([
    session.review_item_id
      ? supabase.from("vocabulary_items").select("*").eq("id", session.review_item_id).maybeSingle<VocabularyItem>()
      : Promise.resolve({ data: null }),
    getFocusCategory(supabase, profile.id),
    supabase.from("vocabulary_items").select("id", { count: "exact", head: true }).eq("user_id", profile.id),
    supabase.from("lesson_progress").select("lesson_id, stars").eq("user_id", profile.id),
  ]);
  const stars = new Map((lessonRes.data ?? []).map((r) => [r.lesson_id as string, r.stars as number]));
  // Recommended: a lesson for your most frequent mistake, otherwise the first one you haven't done.
  const pick =
    (focus && LESSONS.find((l) => l.categories.includes(focus.category) && (stars.get(l.id) ?? 0) < 3)) ||
    LESSONS.find((l) => !stars.has(l.id)) ||
    LESSONS.find((l) => (stars.get(l.id) ?? 0) < 3) ||
    LESSONS[0];
  const doneCount = LESSONS.filter((l) => stars.has(l.id)).length;
  const prog = sessionProgress(session);
  const langLabel = (code: string) => TRANSLATION_LANGUAGES.find((l) => l.code === code)?.label ?? code;
  const languageNote =
    session.word.translationLanguage !== profile.translation_language
      ? `Today's lesson was prepared with ${langLabel(session.word.translationLanguage)} translations (built-in library). Tomorrow's will use ${langLabel(profile.translation_language)} when AI is available.`
      : null;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow={formatLongDate(todayIn(profile.timezone))}
        title="Learn"
        subtitle="A full course from A1 to B2. 5-minute lessons: learn the trick, practise, then write it and say it."
        action={
          <Link href="/learn/vocabulary" className="hidden items-center gap-2 rounded-2xl bg-white px-4 py-2.5 font-extrabold shadow-soft ring-1 ring-line hover:bg-cream-2 sm:flex">
            <BookOpenText className="size-5 text-leaf-600" /> My vocabulary <span className="rounded-full bg-leaf-100 px-2 text-sm text-leaf-700">{vocabCount.count ?? 0}</span>
          </Link>
        }
      />

      <Link href={`/learn/lessons/${pick.id}`} className="group relative mb-5 flex items-center gap-4 overflow-hidden rounded-5xl bg-gradient-to-br from-sun-400 to-coral-400 p-5 text-white shadow-lift sm:p-6">
        <span className="grid size-16 shrink-0 place-items-center rounded-3xl bg-white/25 text-4xl">{pick.emoji}</span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-extrabold uppercase opacity-85">{focus && pick.categories.includes(focus.category) ? "Picked for your mistakes" : stars.has(pick.id) ? "Try again for 3 stars" : "Next lesson"}</div>
          <div className="text-xl font-black">{pick.title}</div>
          <div className="text-sm font-bold opacity-90">{pick.topic}</div>
        </div>
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-coral-500 transition group-hover:translate-x-1"><ArrowRight className="size-6" /></span>
      </Link>

      <SectionTitle action={<span className="text-sm font-extrabold text-muted">{doneCount}/{LESSONS.length} done</span>}>Your English course</SectionTitle>
      <div className="mb-8 space-y-6">
        {LEVELS.map(({ level, name, blurb }) => {
          const items = LESSONS.filter((l) => l.level === level);
          const done = items.filter((l) => stars.has(l.id)).length;
          return (
            <section key={level}>
              <div className="mb-2 flex items-end justify-between gap-3 px-1">
                <div>
                  <h3 className="text-lg font-black"><span className="mr-1.5 rounded-lg bg-ink px-1.5 py-0.5 text-sm text-white">{level}</span>{name}</h3>
                  <p className="text-xs font-bold text-muted">{blurb}</p>
                </div>
                <span className="shrink-0 text-xs font-extrabold text-muted">{done}/{items.length}</span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {items.map((l) => {
                  const n = LESSONS.indexOf(l) + 1;
                  const isNext = l.id === pick.id;
                  return (
                    <Link key={l.id} href={`/learn/lessons/${l.id}`} className={`flex items-center gap-3 rounded-3xl bg-white p-3 shadow-soft ring-1 transition hover:-translate-y-0.5 ${isNext ? "ring-2 ring-coral-300" : "ring-line"}`}>
                      <span className={`relative grid size-12 shrink-0 place-items-center rounded-2xl text-2xl ring-1 ${TONES[l.color]}`}>
                        {l.emoji}
                        <span className="absolute -top-1.5 -left-1.5 grid size-5 place-items-center rounded-full bg-white text-[10px] font-black text-muted ring-1 ring-line">{n}</span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-black">{l.title}</div>
                        <div className="truncate text-xs font-bold text-muted">{l.topic}</div>
                      </div>
                      <Stars n={stars.get(l.id) ?? 0} />
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <SectionTitle>Today&apos;s words</SectionTitle>
      <Card className="mb-5 flex items-center gap-4 p-4">
        <div className="flex-1">
          <div className="mb-1.5 flex justify-between text-sm font-extrabold">
            <span>Today&apos;s session</span>
            <span className="text-muted">{prog.done} of {prog.total} done</span>
          </div>
          <ProgressBar value={prog.done / prog.total} tone="leaf" />
        </div>
        <span className="rounded-full bg-cream-2 px-3 py-1 text-xs font-bold text-ink-soft" title="Where today's content came from">
          {session.content_source === "ai" ? "✨ Personalised by AI" : "📚 Curated library"}
        </span>
      </Card>

      {languageNote && <p className="mb-4 rounded-2xl bg-sky-100 px-4 py-2.5 text-sm font-semibold text-ink-soft">{languageNote}</p>}

      <div className="space-y-5">
        <WordCard word={session.word} done={session.word_done} />
        <ExpressionCard expression={session.expression} done={session.expression_done} />
        <ReviewCard item={reviewRes.data ?? null} done={session.review_done} />
        <MistakeCard mistake={session.mistake} done={session.mistake_done} focusLabel={focus && focus.category === session.mistake.category ? MISTAKE_CATEGORIES[focus.category]?.label : undefined} />
      </div>

      <div className="mt-6 flex flex-col items-center gap-3 rounded-5xl bg-gradient-to-br from-grape-400 to-grape-600 p-6 text-center text-white shadow-lift">
        <h2 className="text-xl font-black">Now make it yours 🎙️</h2>
        <p className="max-w-md text-white/85">
          Words stick when you say them. Use <b className="text-sun-200">{session.word.term}</b> or <b className="text-sun-200">{session.expression.term}</b> in today&apos;s diary — I&apos;ll notice and count it as practice.
        </p>
        <ButtonLink href="/diary/record" variant="white" className="text-grape-600"><Mic className="size-5" /> Record my day</ButtonLink>
      </div>

      <Link href="/learn/vocabulary" className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 font-extrabold shadow-soft ring-1 ring-line sm:hidden">
        <BookOpenText className="size-5 text-leaf-600" /> My vocabulary ({vocabCount.count ?? 0})
      </Link>
    </div>
  );
}
