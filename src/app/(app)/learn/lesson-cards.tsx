"use client";

import clsx from "clsx";
import { Check, CheckCircle2, Eye, Repeat, Sparkles, TriangleAlert, X } from "lucide-react";
import { useState, useTransition } from "react";
import { completeSessionPart, learnDailyTerm, reviewVocabulary } from "@/app/actions/learning";
import { SpeakButton } from "@/components/speak-button";
import { Button, Chip } from "@/components/ui";
import type { Rating } from "@/lib/srs";
import type { DailyExpression, DailyMistake, DailyWord, VocabularyItem } from "@/lib/types";

function CardShell({ tone, icon, label, done, children }: { tone: "sun" | "grape" | "leaf" | "coral"; icon: React.ReactNode; label: string; done: boolean; children: React.ReactNode }) {
  const head = {
    sun: "bg-sun-100 text-sun-700",
    grape: "bg-grape-100 text-grape-700",
    leaf: "bg-leaf-100 text-leaf-700",
    coral: "bg-coral-100 text-coral-500",
  }[tone];
  return (
    <section className={clsx("animate-rise overflow-hidden rounded-4xl bg-white shadow-soft ring-1 ring-line", done && "ring-leaf-200")}>
      <div className={clsx("flex items-center justify-between px-5 py-3", head)}>
        <div className="flex items-center gap-2 text-sm font-black tracking-wide uppercase">{icon} {label}</div>
        {done && <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-black text-leaf-600"><CheckCircle2 className="size-3.5" /> Done</span>}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function TermBody({ t, extra }: { t: DailyWord | DailyExpression; extra?: string }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-3xl font-black tracking-tight sm:text-4xl">{t.term}</h2>
        <Chip tone="grape">{t.level}</Chip>
        {extra && <Chip>{extra}</Chip>}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <span className="font-semibold text-ink-soft">{t.pronunciation}</span>
        <SpeakButton text={t.term} />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-cream p-3.5">
          <div className="text-xs font-extrabold text-muted uppercase">Meaning</div>
          <p className="font-semibold">{t.meaning}</p>
        </div>
        <div className="rounded-2xl bg-cream p-3.5">
          <div className="text-xs font-extrabold text-muted uppercase">Translation</div>
          <p className="font-extrabold text-sun-700">{t.translation}</p>
        </div>
      </div>
      <div className="mt-3 rounded-2xl border-2 border-dashed border-line p-3.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-lg font-bold">&ldquo;{t.example}&rdquo;</p>
          <SpeakButton text={t.example} label="Play" className="shrink-0" />
        </div>
        <p className="mt-1 text-ink-soft italic">{t.exampleTranslation}</p>
      </div>
    </>
  );
}

function LearnButton({ kind, done }: { kind: "word" | "expression"; done: boolean }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  if (done) {
    return <p className="mt-5 flex items-center gap-2 font-extrabold text-leaf-600"><Check className="size-5" /> Saved to your vocabulary. It will come back for review.</p>;
  }
  return (
    <div className="mt-5">
      <Button
        size="lg"
        className="w-full sm:w-auto"
        disabled={pending}
        onClick={() => start(async () => {
          const r = await learnDailyTerm(kind);
          if (r?.error) setError(r.error);
        })}
      >
        <Check className="size-5" /> {pending ? "Saving…" : "Got it — save to my vocabulary"}
      </Button>
      {error && <p className="mt-2 text-sm font-bold text-coral-500">{error}</p>}
    </div>
  );
}

export function WordCard({ word, done }: { word: DailyWord; done: boolean }) {
  return (
    <CardShell tone="sun" icon={<Sparkles className="size-4" />} label="Word of the day" done={done}>
      <TermBody t={word} extra={word.partOfSpeech} />
      <LearnButton kind="word" done={done} />
    </CardShell>
  );
}

export function ExpressionCard({ expression, done }: { expression: DailyExpression; done: boolean }) {
  return (
    <CardShell tone="grape" icon={<Sparkles className="size-4" />} label="Expression of the day" done={done}>
      <TermBody t={expression} extra="everyday English" />
      <LearnButton kind="expression" done={done} />
    </CardShell>
  );
}

const RATINGS: { r: Rating; label: string; hint: string; cls: string }[] = [
  { r: "again", label: "Forgot", hint: "tomorrow", cls: "bg-coral-100 text-coral-500 hover:bg-coral-400 hover:text-white" },
  { r: "hard", label: "Hard", hint: "soon", cls: "bg-sun-100 text-sun-700 hover:bg-sun-400 hover:text-white" },
  { r: "good", label: "Good", hint: "in a few days", cls: "bg-leaf-100 text-leaf-700 hover:bg-leaf-500 hover:text-white" },
  { r: "easy", label: "Easy", hint: "much later", cls: "bg-sky-100 text-sky-400 hover:bg-sky-400 hover:text-white" },
];

export function ReviewCard({ item, done }: { item: VocabularyItem | null; done: boolean }) {
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (!item) {
    return (
      <CardShell tone="leaf" icon={<Repeat className="size-4" />} label="Review" done={false}>
        <p className="font-bold">Nothing to review today.</p>
        <p className="text-ink-soft">Words you save come back here at the right moment — more often if you find them hard, less often once you know them.</p>
      </CardShell>
    );
  }

  return (
    <CardShell tone="leaf" icon={<Repeat className="size-4" />} label="Review from previous days" done={done}>
      <div className="text-center">
        <div className="text-sm font-bold text-muted">Do you remember what this means?</div>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          <h2 className="text-3xl font-black">{item.term}</h2>
          <SpeakButton text={item.term} />
        </div>
        {item.status === "difficult" && <Chip tone="coral" className="mt-2">You found this one tricky</Chip>}
      </div>

      {!revealed && !done ? (
        <div className="mt-5 flex justify-center">
          <Button variant="soft" size="lg" onClick={() => setRevealed(true)}><Eye className="size-5" /> Show answer</Button>
        </div>
      ) : (
        <div className="mt-5 animate-pop space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-cream p-3.5"><div className="text-xs font-extrabold text-muted uppercase">Meaning</div><p className="font-semibold">{item.meaning}</p></div>
            <div className="rounded-2xl bg-cream p-3.5"><div className="text-xs font-extrabold text-muted uppercase">Translation</div><p className="font-extrabold text-sun-700">{item.translation ?? "—"}</p></div>
          </div>
          {item.example && <p className="rounded-2xl border-2 border-dashed border-line p-3.5 font-bold">&ldquo;{item.example}&rdquo;</p>}
          {done || result ? (
            <p className="flex items-center justify-center gap-2 font-extrabold text-leaf-600"><Check className="size-5" /> {result ?? "Reviewed today. See you next time!"}</p>
          ) : (
            <>
              <div className="pt-1 text-center text-sm font-bold text-muted">How well did you remember it?</div>
              <div className="grid grid-cols-4 gap-2">
                {RATINGS.map(({ r, label, hint, cls }) => (
                  <button
                    key={r}
                    disabled={pending}
                    onClick={() => start(async () => {
                      const res = await reviewVocabulary(item.id, r, true);
                      if (res?.ok) setResult(`Next review in ${res.intervalDays} day${res.intervalDays === 1 ? "" : "s"}.`);
                    })}
                    className={clsx("rounded-2xl px-2 py-3 font-black transition disabled:opacity-50", cls)}
                  >
                    {label}
                    <span className="block text-[10px] font-bold opacity-80">{hint}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </CardShell>
  );
}

export function MistakeCard({ mistake, done, focusLabel }: { mistake: DailyMistake; done: boolean; focusLabel?: string }) {
  const [pending, start] = useTransition();
  return (
    <CardShell tone="coral" icon={<TriangleAlert className="size-4" />} label="Common mistake" done={done}>
      {focusLabel && <Chip tone="sun" className="mb-3">Chosen for you: {focusLabel} comes up in your diary</Chip>}
      <h2 className="text-2xl font-black">{mistake.title}</h2>
      <div className="mt-4 space-y-2">
        <div className="flex items-start gap-3 rounded-2xl bg-coral-100/60 p-3.5">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-coral-400 text-white"><X className="size-4" strokeWidth={3} /></span>
          <p className="font-bold text-ink-soft line-through decoration-coral-400/70">{mistake.incorrect}</p>
        </div>
        <div className="flex items-start gap-3 rounded-2xl bg-leaf-50 p-3.5">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-leaf-500 text-white"><Check className="size-4" strokeWidth={3} /></span>
          <p className="font-extrabold">{mistake.correct}</p>
        </div>
      </div>
      <p className="mt-4 font-semibold text-ink-soft">{mistake.explanation}</p>
      <div className="mt-3 rounded-2xl border-2 border-dashed border-line p-3.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-lg font-bold">&ldquo;{mistake.example}&rdquo;</p>
          <SpeakButton text={mistake.example} label="Play" className="shrink-0" />
        </div>
        <p className="mt-1 text-ink-soft italic">{mistake.exampleTranslation}</p>
      </div>
      {done ? (
        <p className="mt-5 flex items-center gap-2 font-extrabold text-leaf-600"><Check className="size-5" /> Nice — you&apos;ll catch this one next time.</p>
      ) : (
        <Button size="lg" className="mt-5 w-full sm:w-auto" disabled={pending} onClick={() => start(async () => { await completeSessionPart("mistake"); })}>
          <Check className="size-5" /> {pending ? "Saving…" : "Got it"}
        </Button>
      )}
    </CardShell>
  );
}
