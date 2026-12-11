import clsx from "clsx";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Rich, TheoryBody } from "@/components/theory-view";
import { LESSON_COLORS } from "@/lib/content/lesson-colors";
import { courseFor, getLesson, langOfLesson } from "@/lib/content/lessons";
import { theoryFor } from "@/lib/content/theory";
import { requireProfile } from "@/lib/data/auth";
import { LANGS } from "@/lib/languages";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const lesson = getLesson((await params).id);
  return { title: lesson ? `${lesson.title} · My notes` : "My notes" };
}

/** One chapter of the grammar book: all the theory of a lesson, to read calmly. */
export default async function ChapterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lesson = getLesson(id);
  if (!lesson) notFound();
  const { supabase, profile } = await requireProfile();
  const lang = langOfLesson(lesson.id);
  if (lang !== (profile.target_language ?? "en")) redirect("/notes");
  const { data: rows } = await supabase.from("lesson_progress").select("lesson_id").eq("user_id", profile.id);
  const done = new Set((rows ?? []).map((r) => r.lesson_id as string));
  if (!done.has(lesson.id)) redirect("/notes");

  const course = courseFor(lang);
  const chapters = course.filter((l) => done.has(l.id));
  const i = chapters.findIndex((l) => l.id === lesson.id);
  const prev = chapters[i - 1];
  const next = chapters[i + 1];
  const c = LESSON_COLORS[lesson.color];
  const cards = theoryFor(lesson.id);
  const speech = LANGS[lang].speech;

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/notes" className="mb-3 inline-flex items-center gap-1 text-sm font-extrabold text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> My notes
      </Link>

      <header className={clsx("relative overflow-hidden rounded-5xl bg-gradient-to-br p-6 text-white shadow-lift", c.hero)}>
        <div className="absolute -top-8 -right-6 text-[120px] leading-none opacity-20">{lesson.emoji}</div>
        <div className="text-xs font-extrabold tracking-wide uppercase opacity-90">Chapter {course.indexOf(lesson) + 1} · {lesson.level}</div>
        <h1 className="mt-1 text-3xl font-black">{lesson.emoji} {lesson.title}</h1>
        <p className="mt-1 font-bold opacity-95">{lesson.topic}</p>
      </header>

      {/* Contents of the chapter */}
      <nav className="mt-4 flex flex-wrap gap-2">
        {cards.map((card, n) => (
          <a key={card.title} href={`#p${n + 1}`} className="rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-ink-soft ring-1 ring-line hover:bg-cream-2">
            {n + 1}. {card.title}
          </a>
        ))}
        <a href="#remember" className={clsx("rounded-full px-3 py-1.5 text-xs font-extrabold ring-1", c.soft, c.ink)}>★ Remember</a>
      </nav>

      <div className="mt-4 space-y-4">
        {cards.map((card, n) => (
          <section key={card.title} id={`p${n + 1}`} className="scroll-mt-20 rounded-5xl bg-white p-5 shadow-soft ring-1 ring-line sm:p-6">
            <div className={clsx("mb-1 text-xs font-black", c.ink)}>{n + 1}</div>
            <TheoryBody c={card} speech={speech} small />
          </section>
        ))}

        <section id="remember" className={clsx("scroll-mt-20 rounded-5xl p-5 ring-1 sm:p-6", c.soft)}>
          <div className={clsx("text-xs font-extrabold uppercase", c.ink)}>★ Remember</div>
          <h2 className="mt-0.5 text-xl font-black">{lesson.rule.title}</h2>
          <ul className="mt-3 space-y-2.5">
            {lesson.rule.points.map((p) => (
              <li key={p} className="flex gap-2 font-semibold"><Check className="mt-1 size-4 shrink-0 text-leaf-600" strokeWidth={3} /><Rich text={p} /></li>
            ))}
          </ul>
          <p className="mt-4 rounded-3xl bg-white/80 px-4 py-3 text-sm font-semibold text-ink-soft">⚠️ <b className="text-coral-500">Watch out:</b> {lesson.rule.trap}</p>
        </section>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {prev ? (
          <Link href={`/notes/${prev.id}`} className="flex items-center gap-2 rounded-3xl bg-white p-3.5 text-sm font-extrabold shadow-soft ring-1 ring-line">
            <ArrowLeft className="size-4 shrink-0" /> <span className="truncate">{prev.emoji} {prev.title}</span>
          </Link>
        ) : <span />}
        {next ? (
          <Link href={`/notes/${next.id}`} className="flex items-center justify-end gap-2 rounded-3xl bg-white p-3.5 text-sm font-extrabold shadow-soft ring-1 ring-line">
            <span className="truncate">{next.emoji} {next.title}</span> <ArrowRight className="size-4 shrink-0" />
          </Link>
        ) : <span />}
      </div>
      <Link href={`/learn/lessons/${lesson.id}`} className="mt-4 block text-center text-sm font-extrabold text-grape-600 hover:underline">Practise this lesson again →</Link>
    </div>
  );
}
