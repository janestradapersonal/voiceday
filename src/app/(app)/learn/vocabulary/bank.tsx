"use client";

import clsx from "clsx";
import { BookOpenText, ChevronDown, Eye, Mic, Search, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { deleteVocabulary, reviewVocabulary, setVocabularyStatus } from "@/app/actions/learning";
import { Mascot } from "@/components/brand";
import { SpeakButton } from "@/components/speak-button";
import { Button, Card, Chip } from "@/components/ui";
import type { Rating } from "@/lib/srs";
import type { VocabStatus, VocabularyItem } from "@/lib/types";

const STATUS_META: Record<VocabStatus, { label: string; tone: "sun" | "coral" | "leaf" | "grape" }> = {
  learning: { label: "Learning", tone: "sun" },
  difficult: { label: "Difficult", tone: "coral" },
  known: { label: "Known", tone: "leaf" },
  mastered: { label: "Mastered", tone: "grape" },
};

export function VocabularyBank({ items, now }: { items: VocabularyItem[]; now: string }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"all" | "word" | "expression">("all");
  const [status, setStatus] = useState<"all" | VocabStatus>("all");
  const [category, setCategory] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [practice, setPractice] = useState(false);

  const categories = useMemo(() => [...new Set(items.map((i) => i.category))].sort(), [items]);
  const due = useMemo(() => items.filter((i) => i.due_at <= now), [items, now]);

  const filtered = items.filter((i) => {
    const q = query.trim().toLowerCase();
    return (
      (!q || i.term.toLowerCase().includes(q) || i.meaning.toLowerCase().includes(q) || (i.translation ?? "").toLowerCase().includes(q)) &&
      (kind === "all" || i.kind === kind) &&
      (status === "all" || i.status === status) &&
      (category === "all" || i.category === category)
    );
  });

  if (!items.length) {
    return (
      <Card className="flex flex-col items-center py-12 text-center">
        <Mascot mood="listening" className="h-28" />
        <h2 className="mt-4 text-xl font-black">Your vocabulary bank is empty</h2>
        <p className="mt-1 max-w-sm text-ink-soft">Save today&apos;s word and expression, or save useful words from your diary feedback. They&apos;ll all live here.</p>
        <div className="mt-5 flex gap-2">
          <Link href="/learn" className="rounded-2xl bg-sun-500 px-4 py-2.5 font-extrabold text-white">Today&apos;s lesson</Link>
          <Link href="/diary/record" className="rounded-2xl bg-white px-4 py-2.5 font-extrabold ring-1 ring-line">Record diary</Link>
        </div>
      </Card>
    );
  }

  if (practice) return <PracticeDeck items={due} onClose={() => setPractice(false)} />;

  const select = "h-11 rounded-2xl border-2 border-line bg-white px-3 font-bold text-ink outline-none focus:border-sun-400";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(Object.keys(STATUS_META) as VocabStatus[]).map((s) => (
          <button key={s} onClick={() => setStatus(status === s ? "all" : s)} className={clsx("rounded-3xl bg-white p-3 text-left shadow-soft ring-1 transition", status === s ? "ring-2 ring-sun-400" : "ring-line")}>
            <div className="text-2xl font-black">{items.filter((i) => i.status === s).length}</div>
            <Chip tone={STATUS_META[s].tone}>{STATUS_META[s].label}</Chip>
          </button>
        ))}
      </div>

      {due.length > 0 && (
        <Card className="flex flex-col items-start gap-3 bg-leaf-50 ring-leaf-200 sm:flex-row sm:items-center">
          <div className="flex-1">
            <div className="font-black">{due.length} {due.length === 1 ? "word is" : "words are"} ready for review</div>
            <div className="text-sm text-ink-soft">Spaced repetition: reviewing at the right moment makes words stick.</div>
          </div>
          <Button onClick={() => setPractice(true)}>Practise now</Button>
        </Card>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <Search className="absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search words, meanings, translations…"
            className="h-11 w-full rounded-2xl border-2 border-line bg-white pr-3 pl-11 font-semibold outline-none focus:border-sun-400"
          />
        </label>
        <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} className={select} aria-label="Type">
          <option value="all">Words & expressions</option>
          <option value="word">Words</option>
          <option value="expression">Expressions</option>
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={select} aria-label="Category">
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="text-sm font-bold text-muted">{filtered.length} of {items.length}</div>
      <ul className="space-y-2.5">
        {filtered.map((item) => (
          <VocabRow key={item.id} item={item} open={openId === item.id} onToggle={() => setOpenId(openId === item.id ? null : item.id)} />
        ))}
      </ul>
      {!filtered.length && <p className="py-8 text-center font-semibold text-ink-soft">No words match your filters.</p>}
    </div>
  );
}

function VocabRow({ item, open, onToggle }: { item: VocabularyItem; open: boolean; onToggle: () => void }) {
  const [pending, start] = useTransition();
  const meta = STATUS_META[item.status];
  return (
    <li className={clsx("overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-line transition", pending && "opacity-60")}>
      <button onClick={onToggle} className="flex w-full items-center gap-3 p-4 text-left">
        <span className={clsx("grid size-10 shrink-0 place-items-center rounded-2xl", item.kind === "word" ? "bg-sun-100 text-sun-600" : "bg-grape-100 text-grape-600")}>
          {item.source === "diary" ? <Mic className="size-5" /> : <BookOpenText className="size-5" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-lg font-black">{item.term}</span>
            <Chip tone={meta.tone}>{meta.label}</Chip>
          </div>
          <div className="truncate text-sm font-semibold text-ink-soft">{item.translation ?? item.meaning}</div>
        </div>
        <ChevronDown className={clsx("size-5 shrink-0 text-muted transition", open && "rotate-180")} />
      </button>
      {open && (
        <div className="animate-rise border-t border-line px-4 pt-3 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {item.pronunciation && <span className="text-sm font-semibold text-ink-soft">{item.pronunciation}</span>}
            <SpeakButton text={item.term} />
            {item.level && <Chip tone="grape">{item.level}</Chip>}
            <Chip>{item.category}</Chip>
          </div>
          <p className="mt-3 font-semibold">{item.meaning}</p>
          {item.example && (
            <div className="mt-2 rounded-2xl bg-cream p-3">
              <p className="font-bold">&ldquo;{item.example}&rdquo;</p>
              {item.example_translation && <p className="text-sm text-ink-soft italic">{item.example_translation}</p>}
            </div>
          )}
          <div className="mt-2 text-xs font-bold text-muted">
            Reviewed {item.times_reviewed}× · used in your diary {item.times_used_in_diary}× · next review {new Date(item.due_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
            {item.source_entry_id && <> · <Link href={`/diary/${item.source_entry_id}`} className="text-grape-600 hover:underline">from your diary</Link></>}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {item.status !== "known" && item.status !== "mastered" && (
              <Button size="sm" variant="soft" disabled={pending} onClick={() => start(async () => { await setVocabularyStatus(item.id, "known"); })}>✓ I know it</Button>
            )}
            {item.status !== "difficult" && (
              <Button size="sm" variant="soft" disabled={pending} onClick={() => start(async () => { await setVocabularyStatus(item.id, "difficult"); })}>⚠️ Mark as difficult</Button>
            )}
            {(item.status === "difficult" || item.status === "known") && (
              <Button size="sm" variant="soft" disabled={pending} onClick={() => start(async () => { await setVocabularyStatus(item.id, "learning"); })}>Back to learning</Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              className="ml-auto text-coral-500"
              disabled={pending}
              onClick={() => { if (confirm(`Remove "${item.term}" from your vocabulary?`)) start(async () => { await deleteVocabulary(item.id); }); }}
            >
              <Trash2 className="size-4" /> Remove
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}

function PracticeDeck({ items, onClose }: { items: VocabularyItem[]; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [pending, start] = useTransition();
  const item = items[index];

  if (!item) {
    return (
      <Card className="flex flex-col items-center py-12 text-center">
        <Mascot mood="cheer" className="h-28" />
        <h2 className="mt-4 text-2xl font-black">All caught up! 🎉</h2>
        <p className="text-ink-soft">You reviewed {items.length} {items.length === 1 ? "word" : "words"}.</p>
        <Button className="mt-5" onClick={onClose}>Back to my vocabulary</Button>
      </Card>
    );
  }

  function rate(r: Rating) {
    start(async () => {
      await reviewVocabulary(item.id, r);
      setRevealed(false);
      setIndex((i) => i + 1);
    });
  }

  return (
    <Card className="mx-auto max-w-xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-extrabold text-muted">{index + 1} / {items.length}</span>
        <button onClick={onClose} aria-label="Close practice" className="grid size-9 place-items-center rounded-full hover:bg-black/5"><X className="size-5" /></button>
      </div>
      <div className="text-center">
        <h2 className="text-4xl font-black">{item.term}</h2>
        <div className="mt-2 flex justify-center"><SpeakButton text={item.term} /></div>
      </div>
      {!revealed ? (
        <div className="mt-6 flex justify-center"><Button variant="soft" size="lg" onClick={() => setRevealed(true)}><Eye className="size-5" /> Show answer</Button></div>
      ) : (
        <div className="mt-6 animate-pop space-y-3 text-center">
          <p className="text-lg font-extrabold text-sun-700">{item.translation}</p>
          <p className="font-semibold text-ink-soft">{item.meaning}</p>
          {item.example && <p className="rounded-2xl bg-cream p-3 font-bold">&ldquo;{item.example}&rdquo;</p>}
          <div className="grid grid-cols-4 gap-2 pt-2">
            {(["again", "hard", "good", "easy"] as Rating[]).map((r) => (
              <button
                key={r}
                disabled={pending}
                onClick={() => rate(r)}
                className={clsx(
                  "rounded-2xl py-3 font-black capitalize transition disabled:opacity-50",
                  { again: "bg-coral-100 text-coral-500", hard: "bg-sun-100 text-sun-700", good: "bg-leaf-100 text-leaf-700", easy: "bg-sky-100 text-sky-400" }[r],
                )}
              >
                {r === "again" ? "Forgot" : r}
              </button>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
