"use client";

import clsx from "clsx";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { useMemo, useState } from "react";
import { SpeakButton } from "@/components/speak-button";
import { buttonClass } from "@/components/ui";
import type { VocabItem } from "@/lib/content/vocab";

/** Deterministic shuffle so server and client agree. */
function shuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 2654435761);
    const j = Math.abs(h) % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const answerOf = (it: VocabItem) => it.translation ?? it.meaning ?? "";

/**
 * Vocabulary practice: flashcards (word, audio, translation, example), then a quick
 * "what does it mean?" quiz. Calls onFinish with the number of mistakes.
 */
export function VocabDrill({ items, speech, seed, onFinish, busy }: { items: VocabItem[]; speech: string; seed: string; onFinish: (mistakes: number) => void; busy?: boolean }) {
  const [phase, setPhase] = useState<"cards" | "quiz">("cards");
  const [card, setCard] = useState(0);
  const [q, setQ] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);

  const quiz = useMemo(
    () =>
      shuffle(items, seed).map((it, qi) => {
        // Distractors of the same kind (translation vs meaning), up to 3 options.
        const pool = items.filter((o) => o !== it && !!o.translation === !!it.translation).map(answerOf);
        const options = shuffle([answerOf(it), ...shuffle(pool, seed + qi).slice(0, 2)], seed + "o" + qi);
        return { item: it, options, answer: options.indexOf(answerOf(it)) };
      }),
    [items, seed],
  );

  if (phase === "cards") {
    const it = items[card];
    return (
      <div>
        <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-muted">
          <span>Word {card + 1} of {items.length}</span>
          <span className="flex gap-1">
            {items.map((_, i) => <span key={i} className={clsx("h-1.5 rounded-full transition-all", i === card ? "w-5 bg-leaf-500" : i < card ? "w-1.5 bg-leaf-300" : "w-1.5 bg-line")} />)}
          </span>
        </div>
        <div key={card} className="animate-rise rounded-5xl bg-white p-6 text-center shadow-soft ring-1 ring-line">
          <div className="flex items-center justify-center gap-2">
            <div className="text-3xl font-black">{it.term}</div>
            <SpeakButton lang={speech} text={it.term.replace(/\(.*?\)/g, "")} label="" />
          </div>
          {it.translation && <div className="mt-2 text-xl font-extrabold text-leaf-700">{it.translation}</div>}
          {it.meaning && <p className="mt-2 font-semibold text-ink-soft">{it.meaning}</p>}
          <div className="mt-5 flex items-center justify-between gap-2 rounded-3xl bg-cream px-4 py-3 text-left font-semibold">
            <span className="italic">“{it.example}”</span>
            <SpeakButton lang={speech} text={it.example} label="" />
          </div>
        </div>
        <div className="mt-5 flex gap-3">
          {card > 0 && <button onClick={() => setCard(card - 1)} aria-label="Previous" className={buttonClass("soft", "lg", "px-5")}><ArrowLeft className="size-5" /></button>}
          <button onClick={() => (card + 1 < items.length ? setCard(card + 1) : setPhase("quiz"))} className={buttonClass("primary", "lg", "flex-1")}>
            {card + 1 < items.length ? <>Next word <ArrowRight className="size-5" /></> : <>Quick quiz <ArrowRight className="size-5" /></>}
          </button>
        </div>
      </div>
    );
  }

  const cur = quiz[q];
  const last = q + 1 === quiz.length;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-muted">
        <span>Quiz {q + 1} of {quiz.length}</span>
        <span>{mistakes ? `${mistakes} mistake${mistakes > 1 ? "s" : ""}` : "No mistakes yet"}</span>
      </div>
      <div key={q} className="animate-rise rounded-5xl bg-white p-6 shadow-soft ring-1 ring-line">
        <div className="text-xs font-extrabold text-leaf-700 uppercase">What does it mean?</div>
        <div className="mt-1 flex items-center gap-2 text-3xl font-black">
          {cur.item.term} <SpeakButton lang={speech} text={cur.item.term.replace(/\(.*?\)/g, "")} label="" />
        </div>
        <div className="mt-5 grid gap-2.5">
          {cur.options.map((opt, i) => {
            const isAnswer = picked !== null && i === cur.answer;
            const isWrong = picked === i && i !== cur.answer;
            return (
              <button
                key={i}
                disabled={picked !== null}
                onClick={() => {
                  setPicked(i);
                  if (i !== cur.answer) setMistakes((m) => m + 1);
                }}
                className={clsx(
                  "flex items-center gap-3 rounded-3xl px-4 py-3.5 text-left font-bold ring-2 transition",
                  isAnswer ? "bg-leaf-50 text-leaf-700 ring-leaf-400" : isWrong ? "bg-coral-100/60 text-coral-500 ring-coral-400" : "bg-cream ring-line hover:ring-leaf-300 active:scale-[0.98]",
                  picked !== null && !isAnswer && !isWrong && "opacity-50",
                )}
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-xs font-black ring-1 ring-line">
                  {isAnswer ? <Check className="size-4 text-leaf-600" strokeWidth={3} /> : isWrong ? <X className="size-4 text-coral-500" strokeWidth={3} /> : String.fromCharCode(65 + i)}
                </span>
                {opt}
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <button
            disabled={busy}
            onClick={() => {
              if (last) return onFinish(mistakes);
              setPicked(null);
              setQ(q + 1);
            }}
            className={buttonClass("primary", "lg", "mt-5 w-full")}
          >
            {last ? (busy ? "Saving…" : "Finish") : <>Next <ArrowRight className="size-5" /></>}
          </button>
        )}
      </div>
    </div>
  );
}
