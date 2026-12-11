import clsx from "clsx";
import Link from "next/link";
import { Mascot } from "@/components/brand";
import { ruleFor } from "@/lib/content/mistake-rules";
import { formatLongDate } from "@/lib/dates";
import { MISTAKE_CATEGORIES } from "@/lib/types";

type Row = { rule: string | null; category: string; original: string; corrected: string; explanation: string; severity: string; created_at: string; entry_id: string };
type Group = { key: string; label: string; count: number; last: string; first: string; examples: Row[]; tip: string; wrong?: string; right?: string };

const MEDAL = ["🥇", "🥈", "🥉"];

/** My mistakes: your typical mistakes by TYPE (he plays + she sings = 2× the same mistake), as a top list. */
export function MistakesBook({ rows, weekAgo }: { rows: Row[]; weekAgo: string }) {
  const groups = new Map<string, Group>();
  for (const m of rows) {
    const rule = ruleFor(m.rule);
    const key = rule?.id ?? `cat:${m.category}`;
    const label = rule?.label ?? MISTAKE_CATEGORIES[m.category]?.label ?? "Other";
    const g = groups.get(key) ?? { key, label, count: 0, last: m.created_at, first: m.created_at, examples: [], tip: m.explanation, wrong: rule?.wrong, right: rule?.right };
    g.count++;
    if (m.created_at > g.last) {
      g.last = m.created_at;
      g.tip = m.explanation;
    }
    if (m.created_at < g.first) g.first = m.created_at;
    if (g.examples.length < 4 && !g.examples.some((e) => e.original.toLowerCase() === m.original.toLowerCase())) g.examples.push(m);
    groups.set(key, g);
  }
  const top = [...groups.values()].sort((a, b) => b.count - a.count || b.last.localeCompare(a.last));
  const max = top[0]?.count ?? 1;

  if (!top.length) {
    return (
      <div className="flex flex-col items-center rounded-5xl bg-white p-8 text-center shadow-soft ring-1 ring-line">
        <Mascot mood="happy" className="h-32" />
        <h2 className="mt-4 text-xl font-black">No mistakes yet!</h2>
        <p className="mt-1 max-w-xs font-semibold text-ink-soft">When you talk with Pip, I&apos;ll collect your typical mistakes here and count how often you make each one.</p>
        <Link href="/learn#next" className="mt-5 rounded-2xl bg-grape-500 px-5 py-3 font-black text-white shadow-grape">Talk with Pip 🎙️</Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-5xl bg-gradient-to-br from-coral-400 to-sun-400 p-5 text-white shadow-lift">
        <div className="text-xs font-extrabold uppercase opacity-90">Your #1 mistake</div>
        <div className="mt-1 text-2xl font-black">{top[0].label}</div>
        <div className="mt-1 font-bold opacity-95">{top[0].count} time{top[0].count === 1 ? "" : "s"} · {rows.length} mistakes in {top.length} types</div>
        {top[0].wrong && (
          <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-2xl bg-white/90 px-3 py-2 text-sm font-black text-ink">
            <del className="text-coral-500 decoration-2">{top[0].wrong}</del> → <span className="text-leaf-700">{top[0].right}</span>
          </div>
        )}
      </div>

      <ol className="space-y-3">
        {top.map((g, i) => {
          const recent = g.last >= weekAgo;
          return (
            <li key={g.key} className="rounded-4xl bg-white p-4 shadow-soft ring-1 ring-line sm:p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-cream-2 text-lg font-black">{MEDAL[i] ?? i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-black">{g.label}</div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-cream-2">
                    <div className={clsx("h-full rounded-full", i === 0 ? "bg-coral-400" : i < 3 ? "bg-sun-400" : "bg-grape-300")} style={{ width: `${Math.max(8, (g.count / max) * 100)}%` }} />
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl leading-none font-black">{g.count}×</div>
                  <div className={clsx("text-[11px] font-extrabold", recent ? "text-coral-500" : "text-leaf-600")}>{recent ? "this week" : "not lately 👏"}</div>
                </div>
              </div>
              <p className="mt-3 text-sm font-semibold text-ink-soft">💡 {g.tip}</p>
              <ul className="mt-2 space-y-1.5">
                {g.examples.map((e) => (
                  <li key={e.original + e.created_at} className="flex flex-wrap items-center gap-x-2 rounded-2xl bg-cream px-3 py-2 text-sm">
                    <del className="font-semibold text-coral-500 decoration-2">{e.original}</del>
                    <span className="text-muted">→</span>
                    <Link href={`/diary/${e.entry_id}`} className="font-black text-leaf-700 hover:underline">{e.corrected}</Link>
                  </li>
                ))}
              </ul>
              <div className="mt-2 text-[11px] font-bold text-muted">First: {formatLongDate(g.first.slice(0, 10))} · last: {formatLongDate(g.last.slice(0, 10))}</div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
