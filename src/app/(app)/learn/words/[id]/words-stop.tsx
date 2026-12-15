"use client";

import { Star, X } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { completeWordsStop } from "@/app/actions/lessons";
import { Mascot } from "@/components/brand";
import { buttonClass } from "@/components/ui";
import { VocabDrill } from "@/components/vocab-drill";
import type { VocabItem } from "@/lib/content/vocab";
import type { ChainLink } from "@/lib/data/day-stops";

export function WordsStop({ lesson, items, speech, next, chain }: { lesson: { id: string; title: string; emoji: string }; items: VocabItem[]; speech: string; next: { id: string; title: string } | null; chain: ChainLink }) {
  const [result, setResult] = useState<{ stars: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (result) {
    return (
      <div className="mx-auto max-w-md py-6 text-center">
        <Mascot mood="cheer" className="mx-auto h-32" />
        <h1 className="mt-3 text-3xl font-black">Words learned! 🎉</h1>
        <div className="mt-3 flex justify-center gap-1">
          {[0, 1, 2].map((i) => <Star key={i} className={i < result.stars ? "size-9 fill-sun-400 text-sun-500" : "size-9 text-line"} />)}
        </div>
        <p className="mt-2 font-semibold text-ink-soft">{items.length} words saved in My words and in your notes.</p>
        <div className="mt-6 grid gap-3">
          <Link href={chain.href} className={buttonClass("primary", "lg", "w-full")}>{chain.label}</Link>
          {next && !chain.href.includes(next.id) && <Link href={`/learn/lessons/${next.id}`} className={buttonClass("soft", "lg", "w-full")}>Next lesson: {next.title}</Link>}
          <Link href="/learn" className={buttonClass("soft", "lg", "w-full")}>Back to the course</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4 flex items-center gap-3">
        <Link href="/learn" aria-label="Close" className="grid size-10 place-items-center rounded-full bg-white ring-1 ring-line"><X className="size-5" /></Link>
        <div>
          <div className="text-xs font-extrabold text-leaf-700 uppercase">Vocabulary stop</div>
          <div className="font-black">{lesson.emoji} {lesson.title} · {items.length} words</div>
        </div>
      </div>
      <VocabDrill
        items={items}
        speech={speech}
        seed={lesson.id}
        busy={pending}
        onFinish={(mistakes) =>
          start(async () => {
            const r = await completeWordsStop(lesson.id, mistakes);
            if ("error" in r && r.error) setError(r.error);
            else setResult({ stars: (r as { stars: number }).stars });
          })
        }
      />
      {error && <p className="mt-3 rounded-2xl bg-coral-100/60 px-4 py-2.5 text-sm font-bold text-coral-500">{error}</p>}
    </div>
  );
}
