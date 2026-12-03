import { BookOpenText, Mic } from "lucide-react";
import Link from "next/link";
import { ButtonLink, Card, PageHeader, ProgressBar } from "@/components/ui";
import { requireProfile } from "@/lib/data/auth";
import { ensureDailySession, getFocusCategory, sessionProgress } from "@/lib/data/daily";
import { formatLongDate, todayIn } from "@/lib/dates";
import { MISTAKE_CATEGORIES, TRANSLATION_LANGUAGES, type VocabularyItem } from "@/lib/types";
import { ExpressionCard, MistakeCard, ReviewCard, WordCard } from "./lesson-cards";

export const metadata = { title: "Daily English" };

export default async function LearnPage() {
  const { supabase, profile } = await requireProfile();
  const session = await ensureDailySession(supabase, profile);
  const [reviewRes, focus, vocabCount] = await Promise.all([
    session.review_item_id
      ? supabase.from("vocabulary_items").select("*").eq("id", session.review_item_id).maybeSingle<VocabularyItem>()
      : Promise.resolve({ data: null }),
    getFocusCategory(supabase, profile.id),
    supabase.from("vocabulary_items").select("id", { count: "exact", head: true }).eq("user_id", profile.id),
  ]);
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
        title="Daily English"
        subtitle="Four small things. Five minutes. Every day."
        action={
          <Link href="/learn/vocabulary" className="hidden items-center gap-2 rounded-2xl bg-white px-4 py-2.5 font-extrabold shadow-soft ring-1 ring-line hover:bg-cream-2 sm:flex">
            <BookOpenText className="size-5 text-leaf-600" /> My vocabulary <span className="rounded-full bg-leaf-100 px-2 text-sm text-leaf-700">{vocabCount.count ?? 0}</span>
          </Link>
        }
      />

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
