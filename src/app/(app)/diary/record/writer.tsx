"use client";

import clsx from "clsx";
import { Check, Lightbulb, Loader2, Lock, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mascot } from "@/components/brand";
import { Button, Card } from "@/components/ui";

const MIN_CHARS = 20;
const MAX_CHARS = 6000;

/** Written diary entry: perfect for the bus or a quiet office. Same AI feedback as spoken entries. */
export function Writer({ aiConfigured, prompts, terms, today }: { aiConfigured: boolean; prompts: { kind: string; text: string }[]; terms: string[]; today: string }) {
  const router = useRouter();
  const draftKey = `voiceday:draft:${today}`;
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"writing" | "saving" | "processing">("writing");
  const [stage, setStage] = useState("uploaded");
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const loaded = useRef(false);

  // Restore / persist a local draft so nothing is lost if you reach your stop mid-sentence.
  useEffect(() => {
    const saved = localStorage.getItem(draftKey);
    if (saved) setText(saved); // eslint-disable-line react-hooks/set-state-in-effect -- one-time restore from localStorage
    loaded.current = true;
  }, [draftKey]);
  useEffect(() => {
    if (!loaded.current) return;
    if (text) localStorage.setItem(draftKey, text);
    else localStorage.removeItem(draftKey);
  }, [text, draftKey]);

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const usedTerms = terms.filter((t) => text.toLowerCase().includes(t.toLowerCase().replace(/^to\s+/, "")));

  function insert(term: string) {
    const el = textareaRef.current;
    const t = term.replace(/^to\s+/, "");
    const start = el?.selectionStart ?? text.length;
    const next = text.slice(0, start) + (start && !/\s$/.test(text.slice(0, start)) ? " " : "") + t + " " + text.slice(start);
    setText(next.slice(0, MAX_CHARS));
    requestAnimationFrame(() => el?.focus());
  }

  async function submit() {
    if (text.trim().length < MIN_CHARS) return setError("Write at least a couple of sentences.");
    setError(null);
    setPhase("saving");
    try {
      const res = await fetch("/api/diary/text", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Could not save your entry.");
      localStorage.removeItem(draftKey);
      setPhase("processing");
      setStage("analyzing");
      const pr = await fetch(`/api/diary/${json.id}/process`, { method: "POST" });
      const pj = await pr.json().catch(() => ({}));
      if (pj?.status) setStage(pj.status);
      router.push(`/diary/${json.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setPhase("writing");
    }
  }

  if (phase !== "writing") {
    return (
      <Card className="mx-auto max-w-xl animate-pop p-8 text-center">
        <Mascot mood="listening" className="mx-auto h-28 animate-float" />
        <h2 className="mt-4 text-2xl font-black">Reading your day…</h2>
        <p className="text-ink-soft">{aiConfigured ? "Checking your English and finding useful vocabulary. Usually 5–20 seconds." : "Saving your entry."}</p>
        <ol className="mx-auto mt-6 max-w-xs space-y-2.5 text-left">
          {[
            ["Saving your entry privately", phase === "saving" ? "active" : "done"],
            ["Checking your English", phase === "saving" ? "todo" : stage === "ready" ? "done" : "active"],
          ].map(([label, state]) => (
            <li key={label} className="flex items-center gap-3 font-bold">
              <span className={clsx("grid size-7 place-items-center rounded-full", state === "done" ? "bg-leaf-500 text-white" : state === "active" ? "bg-sun-100 text-sun-600" : "bg-cream-2 text-muted")}>
                {state === "done" ? <Check className="size-4" strokeWidth={3} /> : state === "active" ? <Loader2 className="size-4 animate-spin" /> : "·"}
              </span>
              <span className={state === "todo" ? "text-muted" : ""}>{label}</span>
            </li>
          ))}
        </ol>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      {!aiConfigured && (
        <p className="mb-4 rounded-2xl bg-sun-100 px-4 py-2.5 text-sm font-bold text-sun-700">
          AI feedback isn&apos;t configured yet. Your entry will be saved, and feedback will be available once it&apos;s set up.
        </p>
      )}
      <div className="text-center">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">What happened today?</h1>
        <p className="mt-2 text-ink-soft">Write a few lines in English — on the bus, at lunch, wherever. Mistakes are welcome.</p>
      </div>

      <div className="mt-6 overflow-hidden rounded-4xl bg-white shadow-soft ring-1 ring-line focus-within:ring-2 focus-within:ring-grape-400">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
          rows={9}
          autoFocus
          spellCheck={false}
          autoCapitalize="sentences"
          placeholder="Today I woke up early because…"
          className="block w-full resize-none bg-transparent p-5 text-lg leading-relaxed font-semibold outline-none placeholder:text-muted"
          aria-label="Your diary entry"
        />
        <div className="flex flex-wrap items-center gap-2 border-t border-line bg-cream/60 px-4 py-2.5">
          <span className="mr-auto text-sm font-bold text-muted">{words} {words === 1 ? "word" : "words"}{text ? " · draft saved on this device" : ""}</span>
          {terms.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => insert(t)}
              className={clsx("rounded-full px-2.5 py-1 text-xs font-extrabold transition", usedTerms.includes(t) ? "bg-leaf-100 text-leaf-700" : "bg-sun-100 text-sun-700 hover:bg-sun-200")}
              title="Insert into your text"
            >
              {usedTerms.includes(t) ? "✓ " : "+ "}{t}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-muted">
        <Lock className="size-3.5" /> Private to you. Sent securely to our AI provider only to give you feedback. Spell-check is off so the feedback sees your real English.
      </p>

      {error && <p role="alert" className="mt-3 rounded-2xl bg-coral-100 px-4 py-2.5 text-sm font-bold text-coral-500">{error}</p>}

      <Button size="lg" className="mt-4 w-full" disabled={text.trim().length < MIN_CHARS} onClick={submit}>
        <Send className="size-5" /> Save & get feedback
      </Button>

      <div className="mt-8 space-y-2">
        <div className="flex items-center gap-1.5 text-sm font-extrabold text-muted"><Lightbulb className="size-4" /> Ideas to write about</div>
        {prompts.map((p) => (
          <div key={p.text} className={clsx("rounded-2xl px-4 py-3 font-bold", p.kind === "challenge" ? "bg-leaf-50 text-leaf-700" : p.kind === "yesterday" || p.kind === "pip" ? "bg-grape-50 text-grape-700" : "bg-sun-50 text-sun-700")}>{p.text}</div>
        ))}
      </div>
    </div>
  );
}
