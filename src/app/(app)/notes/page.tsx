import clsx from "clsx";
import { BookMarked, BookOpen, Languages, Lock, Target } from "lucide-react";
import Link from "next/link";
import { Mascot } from "@/components/brand";
import { SpeakButton } from "@/components/speak-button";
import { LESSON_COLORS } from "@/lib/content/lesson-colors";
import { courseFor, levelsFor } from "@/lib/content/lessons";
import { theoryFor } from "@/lib/content/theory";
import { vocabFor, wordsStopId } from "@/lib/content/vocab";
import { requireProfile } from "@/lib/data/auth";
import { langOf } from "@/lib/languages";
import { todayIn } from "@/lib/dates";
import { MistakesBook } from "./mistakes-book";

export const metadata = { title: "My notes" };

/** My notes: your own book. Grammar = one chapter per lesson you've done; Vocabulary = every word you've learned. */
export default async function NotesPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  const showWords = tab === "words";
  const showMistakes = tab === "mistakes";
  const { supabase, profile } = await requireProfile();
  const language = profile.target_language ?? "en";
  const [{ data: rows }, { data: bank }, { data: mistakes }] = await Promise.all([
    supabase.from("lesson_progress").select("lesson_id").eq("user_id", profile.id),
    supabase
      .from("vocabulary_items")
      .select("term, translation, meaning, example, source")
      .eq("user_id", profile.id)
      .eq("language", language)
      .in("source", ["daily", "diary", "manual"])
      .order("created_at", { ascending: false })
      .limit(300),
    supabase
      .from("entry_mistakes")
      .select("rule, category, original, corrected, explanation, severity, created_at, entry_id")
      .eq("user_id", profile.id)
      .eq("language", language)
      .eq("severity", "error")
      .order("created_at", { ascending: false })
      .limit(1000),
  ]);
  const done = new Set((rows ?? []).map((r) => r.lesson_id as string));
  const lang = langOf(language);
  const course = courseFor(language);
  const chapters = course.filter((l) => done.has(l.id));
  const wordsCount = chapters.reduce((n, l) => n + vocabFor(l).length, 0) + (bank?.length ?? 0);

  const tabs = (
    <div className="mb-5 grid grid-cols-3 gap-1 rounded-full bg-cream-2 p-1 ring-1 ring-line">
      {[
        { href: "/notes", on: !showWords && !showMistakes, icon: <BookOpen className="size-4" />, label: "Grammar", n: chapters.length },
        { href: "/notes?tab=words", on: showWords, icon: <Languages className="size-4" />, label: "Vocabulary", n: wordsCount },
        { href: "/notes?tab=mistakes", on: showMistakes, icon: <Target className="size-4" />, label: "Mistakes", n: mistakes?.length ?? 0 },
      ].map((t) => (
        <Link key={t.label} href={t.href} className={clsx("flex items-center justify-center gap-1.5 rounded-full py-2.5 text-[13px] font-black transition sm:text-sm", t.on ? "bg-white text-ink shadow-soft" : "text-ink-soft")}>
          {t.icon} {t.label} <span className={clsx("rounded-full px-2 text-xs", t.on ? "bg-grape-100 text-grape-700" : "bg-white/70")}>{t.n}</span>
        </Link>
      ))}
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-grape-500 text-white shadow-grape"><BookMarked className="size-6" /></span>
        <div>
          <h1 className="text-3xl font-black tracking-tight">My notes</h1>
          <p className="text-sm font-bold text-muted">Your {lang.name} book — everything you&apos;ve learned</p>
        </div>
      </div>
      {tabs}

      {showMistakes ? (
        <MistakesBook rows={mistakes ?? []} weekAgo={new Date(Date.parse(`${todayIn(profile.timezone)}T00:00:00Z`) - 7 * 864e5).toISOString()} />
      ) : chapters.length === 0 && !bank?.length ? (
        <div className="flex flex-col items-center rounded-5xl bg-white p-8 text-center shadow-soft ring-1 ring-line">
          <Mascot mood="cheer" className="h-32" />
          <h2 className="mt-4 text-xl font-black">Your book is empty… for now!</h2>
          <p className="mt-1 max-w-xs font-semibold text-ink-soft">Every lesson you finish adds its grammar and its words here, so you can review them anytime.</p>
          <Link href="/learn" className="mt-5 rounded-2xl bg-grape-500 px-5 py-3 font-black text-white shadow-grape">Start a lesson</Link>
        </div>
      ) : !showWords ? (
        /* ─── Grammar: one chapter card per lesson ─── */
        <div className="space-y-6">
          {levelsFor(course).map(({ level, name }) => {
            const items = course.filter((l) => l.level === level);
            return (
              <section key={level}>
                <h2 className="mb-2.5 flex items-baseline gap-2 px-1 text-lg font-black">
                  {level} <span className="text-sm font-bold text-muted">{name} · {items.filter((l) => done.has(l.id)).length}/{items.length}</span>
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {items.map((l) => {
                    const c = LESSON_COLORS[l.color];
                    const n = course.indexOf(l) + 1;
                    return done.has(l.id) ? (
                      <Link key={l.id} href={`/notes/${l.id}`} className={clsx("group flex flex-col rounded-4xl p-4 ring-1 transition hover:-translate-y-0.5 hover:shadow-soft", c.soft)}>
                        <div className="flex items-start justify-between">
                          <span className="text-3xl transition group-hover:scale-110">{l.emoji}</span>
                          <span className={clsx("text-xs font-black", c.ink)}>Ch. {n}</span>
                        </div>
                        <div className="mt-2 leading-tight font-black">{l.title}</div>
                        <div className="mt-0.5 text-xs font-bold text-ink-soft">{l.topic}</div>
                        <div className={clsx("mt-auto pt-2 text-[11px] font-extrabold", c.ink)}>{theoryFor(l.id).length} pages →</div>
                      </Link>
                    ) : (
                      <div key={l.id} className="flex flex-col rounded-4xl bg-cream-2/60 p-4 ring-1 ring-line">
                        <div className="flex items-start justify-between text-muted"><Lock className="size-5" /><span className="text-xs font-black">Ch. {n}</span></div>
                        <div className="mt-2 leading-tight font-black text-muted">{l.title}</div>
                        <div className="mt-0.5 text-xs font-bold text-muted/80">Do the lesson to unlock</div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        /* ─── Vocabulary: all the words, grouped by lesson ─── */
        <div className="space-y-5">
          {chapters.map((l) => {
            const c = LESSON_COLORS[l.color];
            const practised = done.has(wordsStopId(l.id));
            return (
              <section key={l.id} className="overflow-hidden rounded-5xl bg-white shadow-soft ring-1 ring-line">
                <div className={clsx("flex items-center gap-3 bg-gradient-to-r px-5 py-3 text-white", c.hero)}>
                  <span className="text-2xl">{l.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-black">{l.title}</div>
                    <div className="text-xs font-bold opacity-90">{vocabFor(l).length} words · {l.level}</div>
                  </div>
                  <Link href={`/learn/words/${l.id}`} className="shrink-0 rounded-full bg-white/25 px-3 py-1 text-xs font-black">{practised ? "Practise again" : "Practise"}</Link>
                </div>
                <ul className="divide-y divide-line">
                  {vocabFor(l).map((w) => (
                    <li key={w.term} className="flex items-start gap-3 px-5 py-3">
                      <SpeakButton lang={lang.speech} text={w.term.replace(/\(.*?\)/g, "")} label="" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="font-black">{w.term}</span>
                          <span className="font-bold text-leaf-700">{w.translation ?? w.meaning}</span>
                        </div>
                        <div className="text-sm font-semibold text-ink-soft italic">{w.example}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          {!!bank?.length && (
            <section className="overflow-hidden rounded-5xl bg-white shadow-soft ring-1 ring-line">
              <div className="flex items-center gap-3 bg-gradient-to-r from-ink to-grape-600 px-5 py-3 text-white">
                <span className="text-2xl">🎙️</span>
                <div className="flex-1">
                  <div className="font-black">From your days with Pip</div>
                  <div className="text-xs font-bold opacity-90">{bank.length} words from your daily sessions and diary</div>
                </div>
              </div>
              <ul className="divide-y divide-line">
                {bank.map((w) => (
                  <li key={w.term} className="flex items-start gap-3 px-5 py-3">
                    <SpeakButton lang={lang.speech} text={w.term} label="" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-black">{w.term}</span>
                        <span className="font-bold text-leaf-700">{w.translation ?? w.meaning}</span>
                      </div>
                      {w.example && <div className="text-sm font-semibold text-ink-soft italic">{w.example}</div>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
