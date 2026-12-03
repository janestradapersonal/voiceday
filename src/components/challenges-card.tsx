"use client";

import clsx from "clsx";
import { Check, Plus, Target, X } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { addChallenge, deleteChallenge, setChallengeStatus } from "@/app/actions/challenges";
import { weekdayShort } from "@/lib/dates";
import type { Challenge } from "@/lib/types";

type Props = {
  /** "today": Home view (today's challenges + add). "plan": entry page (plan tomorrow from what you said). */
  mode: "today" | "plan";
  today: string;
  current: Challenge[];
  tomorrow: Challenge[];
  suggestions?: { title: string; kind: "life" | "english" }[];
  sourceEntryId?: string;
};

export function ChallengesCard({ mode, today, current, tomorrow, suggestions = [], sourceEntryId }: Props) {
  const [title, setTitle] = useState("");
  const [when, setWhen] = useState<"today" | "tomorrow">(mode === "plan" ? "tomorrow" : "today");
  const [kind, setKind] = useState<"life" | "english">("life");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const [list, applyOptimistic] = useOptimistic(
    current,
    (state, change: { id: string; status?: Challenge["status"]; remove?: boolean }) =>
      change.remove ? state.filter((c) => c.id !== change.id) : state.map((c) => (c.id === change.id ? { ...c, status: change.status! } : c)),
  );

  const shown = mode === "today" ? list : [];
  const done = shown.filter((c) => c.status === "done").length;
  const plannedTitles = new Set([...current, ...tomorrow].map((c) => c.title.toLowerCase()));
  const freshSuggestions = suggestions.filter((s) => !plannedTitles.has(s.title.toLowerCase())).slice(0, 4);

  function submit(t: string, k: "life" | "english", source: "manual" | "diary" | "suggested") {
    setError(null);
    start(async () => {
      const r = await addChallenge({ title: t, when, kind: k, source, sourceEntryId: sourceEntryId ?? null });
      if (r?.error) setError(r.error);
      else setTitle("");
    });
  }

  function toggle(c: Challenge) {
    const status = c.status === "done" ? "pending" : "done";
    start(async () => {
      applyOptimistic({ id: c.id, status });
      await setChallengeStatus(c.id, status);
    });
  }

  function remove(c: Challenge) {
    start(async () => {
      applyOptimistic({ id: c.id, remove: true });
      await deleteChallenge(c.id);
    });
  }

  return (
    <section className="rounded-4xl bg-white p-5 shadow-soft ring-1 ring-line sm:p-6">
      <div className="mb-1 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-black">
          <span className="grid size-9 place-items-center rounded-xl bg-leaf-100 text-leaf-600"><Target className="size-5" /></span>
          {mode === "today" ? "My challenges" : "Plan tomorrow"}
        </h2>
        {mode === "today" && shown.length > 0 && (
          <span className="rounded-full bg-leaf-100 px-2.5 py-1 text-sm font-black text-leaf-700">{done}/{shown.length}</span>
        )}
      </div>
      <p className="mb-4 text-sm text-ink-soft">
        {mode === "today"
          ? "Small goals for your day — in life and in English. Tell your diary how they went!"
          : "Set yourself a small challenge. Tomorrow I'll remind you and ask how it went."}
      </p>

      {mode === "today" && (
        shown.length ? (
          <ul className="mb-4 space-y-2">
            {shown.map((c) => (
              <li key={c.id} className={clsx("group flex items-center gap-3 rounded-2xl p-2.5 transition", c.status === "done" ? "bg-leaf-50" : "bg-cream")}>
                <button
                  onClick={() => toggle(c)}
                  aria-label={c.status === "done" ? `Mark "${c.title}" as not done` : `Mark "${c.title}" as done`}
                  className={clsx(
                    "grid size-8 shrink-0 place-items-center rounded-full border-2 transition active:scale-90",
                    c.status === "done" ? "border-leaf-500 bg-leaf-500 text-white" : "border-line bg-white hover:border-leaf-400",
                  )}
                >
                  {c.status === "done" && <Check className="size-4" strokeWidth={3.5} />}
                </button>
                <div className="min-w-0 flex-1">
                  <div className={clsx("font-bold", c.status === "done" && "text-ink-soft line-through decoration-leaf-500/60")}>{c.title}</div>
                  <div className="flex gap-2 text-[11px] font-extrabold text-muted">
                    <span>{c.kind === "english" ? "🇬🇧 English" : "🌱 Life"}</span>
                    {c.for_date < today && <span className="text-sun-600">from {weekdayShort(c.for_date)}</span>}
                    {c.source === "diary" && <span>· from your diary</span>}
                  </div>
                </div>
                <button onClick={() => remove(c)} aria-label={`Delete "${c.title}"`} className="grid size-8 place-items-center rounded-full text-muted opacity-60 hover:bg-black/5 hover:opacity-100">
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mb-4 rounded-2xl bg-cream px-4 py-3 text-sm font-semibold text-ink-soft">No challenges for today yet. Add one below!</p>
        )
      )}

      {freshSuggestions.length > 0 && (
        <div className="mb-3">
          <div className="mb-1.5 text-xs font-extrabold text-muted uppercase">{mode === "plan" ? "From what you said" : "Ideas"}</div>
          <div className="flex flex-wrap gap-2">
            {freshSuggestions.map((s) => (
              <button
                key={s.title}
                disabled={pending}
                onClick={() => submit(s.title, s.kind, mode === "plan" ? "diary" : "suggested")}
                className="inline-flex items-center gap-1.5 rounded-full bg-grape-50 px-3 py-1.5 text-sm font-bold text-grape-700 ring-1 ring-grape-100 transition hover:bg-grape-100 disabled:opacity-50"
              >
                <Plus className="size-3.5" /> {s.title}
              </button>
            ))}
          </div>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (title.trim()) submit(title.trim(), kind, "manual");
        }}
        className="space-y-2"
      >
        <div className="flex gap-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={140}
            placeholder={kind === "english" ? "e.g. Order my coffee in English" : "e.g. Go for a 20-minute walk"}
            className="h-11 min-w-0 flex-1 rounded-2xl border-2 border-line bg-white px-3.5 font-semibold outline-none focus:border-leaf-400"
            aria-label="New challenge"
          />
          <button type="submit" disabled={pending || !title.trim()} className="grid size-11 shrink-0 place-items-center rounded-2xl bg-leaf-500 text-white shadow-[0_3px_0_0_var(--color-leaf-700)] transition active:translate-y-[2px] active:shadow-none disabled:opacity-40" aria-label="Add challenge">
            <Plus className="size-5" strokeWidth={3} />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["today", "tomorrow"] as const).map((w) => (
            <button key={w} type="button" onClick={() => setWhen(w)} className={clsx("rounded-full px-3 py-1 text-xs font-extrabold capitalize transition", when === w ? "bg-ink text-white" : "bg-cream-2 text-ink-soft")}>
              {w}
            </button>
          ))}
          <span className="mx-1 w-px bg-line" />
          {(["life", "english"] as const).map((k) => (
            <button key={k} type="button" onClick={() => setKind(k)} className={clsx("rounded-full px-3 py-1 text-xs font-extrabold transition", kind === k ? "bg-grape-500 text-white" : "bg-cream-2 text-ink-soft")}>
              {k === "life" ? "🌱 Life" : "🇬🇧 English"}
            </button>
          ))}
        </div>
        {error && <p className="text-sm font-bold text-coral-500">{error}</p>}
      </form>

      {tomorrow.length > 0 && (
        <div className="mt-4 border-t border-dashed border-line pt-3">
          <div className="mb-1.5 text-xs font-extrabold text-muted uppercase">Planned for tomorrow</div>
          <ul className="space-y-1">
            {tomorrow.map((c) => (
              <li key={c.id} className="flex items-center gap-2 text-sm font-bold text-ink-soft">
                <span>{c.kind === "english" ? "🇬🇧" : "🌱"}</span> {c.title}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
