import { BookMarked, Check, Lock } from "lucide-react";
import Link from "next/link";
import { Mascot } from "@/components/brand";
import { Rich, TheoryBody } from "@/components/theory-view";
import { courseFor, levelsFor } from "@/lib/content/lessons";
import { theoryFor } from "@/lib/content/theory";
import { requireProfile } from "@/lib/data/auth";
import { langOf } from "@/lib/languages";

export const metadata = { title: "My notes" };

/** My notes: a book with all the theory of the lessons you've done — one chapter per lesson. */
export default async function NotesPage() {
  const { supabase, profile } = await requireProfile();
  const { data: rows } = await supabase.from("lesson_progress").select("lesson_id").eq("user_id", profile.id);
  const done = new Set((rows ?? []).map((r) => r.lesson_id as string));
  const lang = langOf(profile.target_language);
  const course = courseFor(profile.target_language);
  const chapters = course.filter((l) => done.has(l.id));
  const levels = levelsFor(chapters);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-grape-500 text-white shadow-grape"><BookMarked className="size-6" /></span>
        <div>
          <h1 className="text-3xl font-black tracking-tight">My notes</h1>
          <p className="text-sm font-bold text-muted">Your {lang.name} book · {chapters.length}/{course.length} chapters</p>
        </div>
      </div>

      {chapters.length === 0 ? (
        <div className="flex flex-col items-center rounded-5xl bg-white p-8 text-center shadow-soft ring-1 ring-line">
          <Mascot mood="cheer" className="h-32" />
          <h2 className="mt-4 text-xl font-black">Your book is empty… for now!</h2>
          <p className="mt-1 max-w-xs font-semibold text-ink-soft">Every lesson you finish adds a chapter here with all its theory, so you can review it anytime.</p>
          <Link href="/learn" className="mt-5 rounded-2xl bg-grape-500 px-5 py-3 font-black text-white shadow-grape">Start a lesson</Link>
        </div>
      ) : (
        <>
          {/* Table of contents */}
          <nav className="mb-6 rounded-5xl bg-white p-5 shadow-soft ring-1 ring-line">
            <div className="mb-3 text-xs font-extrabold tracking-wide text-grape-600 uppercase">Contents</div>
            {levels.map(({ level, name }) => (
              <div key={level} className="mb-3 last:mb-0">
                <div className="mb-1 text-sm font-black text-ink-soft">{level} · {name}</div>
                <ol className="space-y-1">
                  {chapters.filter((l) => l.level === level).map((l) => (
                    <li key={l.id}>
                      <a href={`#${l.id}`} className="flex items-center gap-2 rounded-xl px-2 py-1.5 font-bold hover:bg-cream">
                        <span className="w-6 text-right text-sm font-black text-muted">{course.indexOf(l) + 1}</span>
                        <span>{l.emoji}</span>
                        <span className="flex-1">{l.title}</span>
                        <span className="hidden text-xs font-bold text-muted sm:inline">{l.topic}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
            {chapters.length < course.length && (
              <p className="mt-3 flex items-center gap-1.5 border-t border-line pt-3 text-sm font-bold text-muted">
                <Lock className="size-4" /> {course.length - chapters.length} chapters left — finish more lessons to add them.
              </p>
            )}
          </nav>

          {/* Chapters */}
          <div className="space-y-4">
            {chapters.map((l) => (
              <details key={l.id} id={l.id} className="group scroll-mt-20 rounded-5xl bg-white shadow-soft ring-1 ring-line">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-5 [&::-webkit-details-marker]:hidden">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-sun-100 text-2xl">{l.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold text-grape-600 uppercase">Chapter {course.indexOf(l) + 1} · {l.level}</div>
                    <div className="text-lg font-black">{l.title}</div>
                    <div className="text-sm font-bold text-muted">{l.topic}</div>
                  </div>
                  <span className="text-2xl font-black text-muted transition group-open:rotate-45">+</span>
                </summary>
                <div className="space-y-6 border-t border-line px-5 pt-5 pb-6">
                  {theoryFor(l.id).map((c) => (
                    <section key={c.title}>
                      <TheoryBody c={c} speech={lang.speech} small />
                    </section>
                  ))}
                  <section className="rounded-3xl bg-grape-50 p-4 ring-1 ring-grape-100">
                    <div className="text-xs font-extrabold text-grape-600 uppercase">Remember</div>
                    <h3 className="mt-0.5 text-lg font-black">{l.rule.title}</h3>
                    <ul className="mt-2 space-y-2">
                      {l.rule.points.map((p) => (
                        <li key={p} className="flex gap-2 font-semibold"><Check className="mt-1 size-4 shrink-0 text-leaf-600" strokeWidth={3} /><Rich text={p} /></li>
                      ))}
                    </ul>
                    <p className="mt-3 text-sm font-semibold text-ink-soft">⚠️ <b className="text-coral-500">Watch out:</b> {l.rule.trap}</p>
                  </section>
                  <Link href={`/learn/lessons/${l.id}`} className="block text-center text-sm font-extrabold text-grape-600 hover:underline">Practise this lesson again →</Link>
                </div>
              </details>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
