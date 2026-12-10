"use client";

import clsx from "clsx";
import { ArrowRight, Check, Keyboard, Lightbulb, Loader2, Mic, Send, Sparkles, Square, Trophy, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mascot } from "@/components/brand";
import { SpeakButton } from "@/components/speak-button";
import { langOf } from "@/lib/languages";
import { buttonClass } from "@/components/ui";
import type { PracticeSession, StoryResult } from "@/lib/data/practice";
import { canRecord, useVoice } from "./use-voice";

type Phase = "intro" | "review" | "chat" | "words" | "finishing" | "done";
type Plan = { reviewSeconds: number; chatSeconds: number; storySeconds: number };
type ReviewOutcome = { choice: number; correct: boolean; answer: number; explanation: string; mastered?: boolean };

const noopSubscribe = () => () => {};
const fmt = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, "0")}`;

export function PracticeFlow({ name, aiConfigured, plan, completed, lang = "en" }: { name: string; aiConfigured: boolean; plan: Plan; completed: PracticeSession | null; lang?: string }) {
  const { speech, name: langName } = langOf(lang);
  const micSupported = useSyncExternalStore(noopSubscribe, canRecord, () => true);
  const voice = useVoice();
  const [mode, setMode] = useState<"voice" | "text">("voice");
  const [phase, setPhase] = useState<Phase>(completed ? "done" : "intro");
  const [session, setSession] = useState<PracticeSession | null>(completed);
  const [entryId, setEntryId] = useState<string | null>(completed?.entry_id ?? null);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [outcome, setOutcome] = useState<ReviewOutcome | null>(null);
  const [chatClosed, setChatClosed] = useState(false);
  const [story, setStory] = useState<StoryResult | null>(completed?.story ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [clock, setClock] = useState({ review: 0, chat: 0, words: 0 });
  const chatEnd = useRef<HTMLDivElement>(null);

  const effectiveMode = micSupported && aiConfigured ? mode : "text";
  const paused = busy || (phase === "review" && !!outcome) || (phase === "chat" && chatClosed) || (phase === "words" && !!story);
  const timedPhase = phase === "review" || phase === "chat" || phase === "words" ? phase : null;

  useEffect(() => {
    if (!timedPhase || paused) return;
    const id = setInterval(() => setClock((c) => ({ ...c, [timedPhase]: c[timedPhase] + 0.25 })), 250);
    return () => clearInterval(id);
  }, [timedPhase, paused]);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [session?.conversation.length, busy]);

  async function begin() {
    setError(null);
    setBusy(true);
    try {
      if (effectiveMode === "voice") await voice.open();
    } catch {
      setBusy(false);
      setMode("text");
      setError("I couldn't use the microphone, so let's type today. You can allow the mic in your browser settings.");
      return;
    }
    const res = await fetch("/api/practice", { method: "POST" });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(json.error ?? "Could not start today's session.");
    const s = json as PracticeSession;
    setSession(s);
    const next = s.review_items.findIndex((r) => !r.result);
    if (next >= 0) {
      setReviewIndex(next);
      setPhase("review");
    } else if (!s.story) {
      setPhase(s.conversation.some((t) => t.role === "user") ? "words" : "chat");
    } else {
      setStory(s.story);
      finish();
    }
  }

  async function send(step: "review" | "turn" | "story", payload: { blob?: Blob; seconds: number; text?: string }, extra: Record<string, string> = {}) {
    const fd = new FormData();
    fd.set("step", step);
    fd.set("seconds", String(payload.seconds));
    for (const [k, v] of Object.entries(extra)) fd.set(k, v);
    if (payload.blob) fd.set("audio", payload.blob, "answer");
    if (payload.text) fd.set("text", payload.text);
    const res = await fetch("/api/practice/answer", { method: "POST", body: fd });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error ?? "Something went wrong. Try again.");
    return json;
  }

  /** Records (or takes the typed text) and sends it for the current step. */
  async function answer(payload: { blob?: Blob; seconds: number; text?: string }) {
    if (!session) return;
    setError(null);
    setBusy(true);
    try {
      if (phase === "chat") {
        const final = clock.chat >= plan.chatSeconds;
        const userTurn = { role: "user" as const, text: payload.text ?? "…" };
        setSession({ ...session, conversation: [...session.conversation, userTurn] });
        const r = await send("turn", payload, { final: String(final) });
        setSession((s) => s && { ...s, conversation: [...s.conversation.slice(0, -1), { role: "user", text: r.said, ...(r.fix ? { fix: r.fix, tip: r.tip } : {}) }, { role: "pip", text: r.reply }] });
        if (final) setChatClosed(true);
      } else if (phase === "words") {
        const r = (await send("story", payload)) as StoryResult;
        setStory(r);
      }
      setText("");
    } catch (e) {
      if (phase === "chat") setSession((s) => s && { ...s, conversation: s.conversation.slice(0, -1) });
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleMic() {
    if (voice.recording) {
      const { blob, seconds } = await voice.stop();
      if (seconds < 1 || blob.size < 1000) return setError("That was too short — hold on and say a full sentence.");
      await answer({ blob, seconds });
    } else {
      setError(null);
      try {
        await voice.start();
      } catch {
        setMode("text");
        setError("I couldn't use the microphone. You can type your answer instead.");
      }
    }
  }

  /** Quick check: tap one of the two options. */
  async function choose(choice: number) {
    if (!session || busy || outcome) return;
    setError(null);
    setBusy(true);
    try {
      const r = (await send("review", { seconds: 0 }, { index: String(reviewIndex), choice: String(choice) })) as Omit<ReviewOutcome, "choice">;
      setOutcome({ ...r, choice });
      setSession((s) => s && { ...s, review_items: s.review_items.map((it, i) => (i === reviewIndex ? { ...it, result: { choice, correct: r.correct } } : it)) });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function nextReview() {
    setOutcome(null);
    if (session && reviewIndex + 1 < session.review_items.length) setReviewIndex(reviewIndex + 1);
    else setPhase("chat");
  }

  async function finish() {
    setPhase("finishing");
    voice.close();
    const res = await fetch("/api/practice/finish", { method: "POST" });
    const json = await res.json().catch(() => ({}));
    setEntryId(json.entryId ?? null);
    setPhase("done");
  }

  // ─── Pieces ───────────────────────────────────────────────────────────────
  const inputArea = (placeholder: string, disabled = false) =>
    effectiveMode === "voice" ? (
      <div className="flex flex-col items-center gap-2 pt-2">
        <button
          onClick={toggleMic}
          disabled={busy || disabled}
          aria-label={voice.recording ? "Stop and send" : "Start speaking"}
          className={clsx(
            "relative grid size-20 place-items-center rounded-full text-white transition active:scale-95 disabled:opacity-50",
            voice.recording ? "bg-coral-500" : "bg-grape-500 shadow-[0_5px_0_0_var(--color-grape-700)]",
          )}
          style={voice.recording ? { boxShadow: `0 0 0 ${6 + voice.level * 22}px rgb(244 91 58 / 0.18)` } : undefined}
        >
          {busy ? <Loader2 className="size-8 animate-spin" /> : voice.recording ? <Square className="size-7 fill-white" /> : <Mic className="size-9" />}
        </button>
        <div className="text-sm font-extrabold text-ink-soft">{busy ? "Pip is listening…" : voice.recording ? "Tap to send" : "Tap and speak"}</div>
      </div>
    ) : (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) answer({ text: text.trim(), seconds: Math.max(5, Math.round(text.trim().split(/\s+/).length / 2)) });
        }}
        className="flex items-end gap-2"
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          maxLength={1500}
          disabled={busy || disabled}
          placeholder={placeholder}
          spellCheck={false}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          className="min-h-14 flex-1 resize-none rounded-2xl border-2 border-line bg-white px-3.5 py-3 font-semibold outline-none focus:border-grape-300"
        />
        <button type="submit" disabled={busy || disabled || !text.trim()} aria-label="Send" className="grid size-14 shrink-0 place-items-center rounded-2xl bg-grape-500 text-white disabled:opacity-40">
          {busy ? <Loader2 className="size-6 animate-spin" /> : <Send className="size-6" />}
        </button>
      </form>
    );

  const steps = [
    { key: "review", label: "3 quick checks", target: plan.reviewSeconds, value: clock.review, done: phase !== "review" && phase !== "intro" },
    { key: "chat", label: "Chat with Pip", target: plan.chatSeconds, value: clock.chat, done: ["words", "finishing", "done"].includes(phase) },
    { key: "words", label: "2 new words", target: plan.storySeconds, value: clock.words, done: ["finishing", "done"].includes(phase) },
  ];
  const progressBar = (
    <div className="mb-5 flex gap-2">
      {steps.map((s) => (
        <div key={s.key} className="flex-1" style={{ flexGrow: s.target }}>
          <div className="h-2.5 overflow-hidden rounded-full bg-cream-2">
            <div className={clsx("h-full rounded-full transition-all", s.done ? "bg-leaf-500" : "bg-sun-500")} style={{ width: `${s.done ? 100 : Math.min(100, (s.value / s.target) * 100)}%` }} />
          </div>
          <div className={clsx("mt-1 text-[11px] font-extrabold", phase === s.key ? "text-ink" : "text-muted")}>{s.label}</div>
        </div>
      ))}
    </div>
  );

  const errorBox = error && <p className="mt-3 rounded-2xl bg-coral-100/60 px-4 py-2.5 text-sm font-bold text-coral-500">{error}</p>;

  // ─── Screens ──────────────────────────────────────────────────────────────
  if (phase === "intro") {
    return (
      <div className="mx-auto max-w-xl text-center">
        <Mascot mood="cheer" className="mx-auto h-32" />
        <h1 className="mt-3 text-3xl font-black tracking-tight">Your 3 minutes, {name}</h1>
        <p className="mt-1 text-ink-soft">Only 3 minutes a day to keep your streak and really improve.</p>
        <div className="mt-6 grid gap-3 text-left">
          {[
            { t: "30 s", title: "3 quick checks", d: "Right or wrong? Tap the correct sentence — based on mistakes you made before.", c: "bg-coral-100/60 text-coral-500" },
            { t: "2 min", title: "Chat with Pip", d: "Pip asks, you answer. Pip remembers what you told it before.", c: "bg-grape-50 text-grape-600" },
            { t: "30 s", title: "Use 2 new words", d: "Make up a tiny story with them — any story you like.", c: "bg-sun-50 text-sun-700" },
          ].map((s) => (
            <div key={s.title} className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-soft ring-1 ring-line">
              <span className={clsx("grid h-12 w-16 shrink-0 place-items-center rounded-2xl text-sm font-black", s.c)}>{s.t}</span>
              <div>
                <div className="font-black">{s.title}</div>
                <div className="text-sm text-ink-soft">{s.d}</div>
              </div>
            </div>
          ))}
        </div>
        {micSupported && aiConfigured && (
          <div className="mx-auto mt-5 flex max-w-xs rounded-full bg-cream-2 p-1 ring-1 ring-line">
            {(["voice", "text"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)} className={clsx("flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-black", mode === m ? "bg-white shadow-soft" : "text-ink-soft")}>
                {m === "voice" ? <><Mic className="size-4" /> Speak</> : <><Keyboard className="size-4" /> Type (on the bus)</>}
              </button>
            ))}
          </div>
        )}
        {!aiConfigured && <p className="mt-4 text-sm font-semibold text-ink-soft">AI isn&apos;t configured, so today you&apos;ll type your answers.</p>}
        <button onClick={begin} disabled={busy} className={buttonClass("primary", "lg", "mt-6 w-full")}>
          {busy ? <><Loader2 className="size-5 animate-spin" /> Preparing your session…</> : <>Start <ArrowRight className="size-5" /></>}
        </button>
        {effectiveMode === "voice" && <p className="mt-3 text-xs font-semibold text-muted">Your voice is sent securely to our AI provider only to transcribe it. Audio isn&apos;t stored.</p>}
        {errorBox}
      </div>
    );
  }

  if (phase === "finishing") {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <Mascot mood="listening" className="mx-auto h-28 animate-pulse" />
        <h2 className="mt-4 text-2xl font-black">Saving your day…</h2>
        <p className="text-ink-soft">Pip is writing down your chat and finding what to practise next time.</p>
      </div>
    );
  }

  if (phase === "done") {
    const s = session;
    const reviewed = s?.review_items.filter((r) => r.result) ?? [];
    return (
      <div className="mx-auto max-w-xl text-center">
        <Mascot mood="cheer" className="mx-auto h-32" />
        <h1 className="mt-3 text-3xl font-black">Day complete! 🔥</h1>
        <p className="text-ink-soft">Your streak is safe and Pip is happy. See you tomorrow, {name}!</p>
        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-line">
            <div className="text-2xl font-black text-leaf-600">{reviewed.filter((r) => r.result?.correct).length}/{reviewed.length || 3}</div>
            <div className="text-xs font-bold text-muted">mistakes fixed</div>
          </div>
          <div className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-line">
            <div className="text-2xl font-black text-grape-600">{s?.conversation.filter((t) => t.role === "user").length ?? 0}</div>
            <div className="text-xs font-bold text-muted">answers to Pip</div>
          </div>
          <div className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-line">
            <div className="text-2xl font-black text-sun-600">{s?.new_terms.length ?? 2}</div>
            <div className="text-xs font-bold text-muted">new words saved</div>
          </div>
        </div>
        <div className="mt-6 grid gap-3">
          {entryId && (
            <Link href={`/diary/${entryId}`} className={buttonClass("grape", "lg", "w-full")}>
              <Sparkles className="size-5" /> See the corrections of today&apos;s chat
            </Link>
          )}
          <Link href="/home" className={buttonClass("soft", "lg", "w-full")}>Back home</Link>
        </div>
      </div>
    );
  }

  if (!session) return null;

  if (phase === "review") {
    const item = session.review_items[reviewIndex];
    return (
      <div className="mx-auto max-w-xl">
        {progressBar}
        <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-muted">
          <span>Question {reviewIndex + 1} of {session.review_items.length}</span>
          <span>{fmt(plan.reviewSeconds - clock.review)}</span>
        </div>
        <div className="rounded-5xl bg-white p-6 shadow-soft ring-1 ring-line">
          <div className="text-xs font-extrabold text-coral-500 uppercase">Right or wrong?</div>
          <p className="mt-2 text-2xl leading-snug font-black">{item.question}</p>
          <div className="mt-5 grid gap-3">
            {item.options.map((opt, i) => {
              const isAnswer = outcome && i === outcome.answer;
              const isWrongPick = outcome && i === outcome.choice && !outcome.correct;
              return (
                <button
                  key={i}
                  onClick={() => choose(i)}
                  disabled={busy || !!outcome}
                  className={clsx(
                    "flex items-center gap-3 rounded-3xl px-5 py-4 text-left text-lg font-bold ring-2 transition",
                    isAnswer ? "bg-leaf-50 text-leaf-700 ring-leaf-400" : isWrongPick ? "bg-coral-100/60 text-coral-500 ring-coral-400" : "bg-cream ring-line hover:ring-grape-300 active:scale-[0.98]",
                    outcome && !isAnswer && !isWrongPick && "opacity-50",
                  )}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-sm font-black ring-1 ring-line">
                    {isAnswer ? <Check className="size-4 text-leaf-600" strokeWidth={3} /> : isWrongPick ? <X className="size-4 text-coral-500" strokeWidth={3} /> : String.fromCharCode(65 + i)}
                  </span>
                  <span className={clsx(isWrongPick && "line-through decoration-coral-400")}>{opt}</span>
                </button>
              );
            })}
          </div>
          {outcome && (
            <div className={clsx("mt-5 rounded-3xl p-4", outcome.correct ? "bg-leaf-50 ring-1 ring-leaf-200" : "bg-sun-50 ring-1 ring-sun-200")}>
              <div className="flex items-center gap-2 text-lg font-black">
                {outcome.correct ? <><Check className="size-6 text-leaf-600" strokeWidth={3} /> Nailed it!</> : <><Lightbulb className="size-6 text-sun-600" /> Not this time!</>}
                <SpeakButton lang={speech} text={item.options[outcome.answer]} label="" />
              </div>
              <p className="mt-1 font-semibold text-ink-soft">{outcome.explanation}</p>
              {outcome.mastered && <p className="mt-2 flex items-center gap-1.5 text-sm font-black text-leaf-700"><Trophy className="size-4" /> Mastered! This one won&apos;t come back.</p>}
              <button onClick={nextReview} className={buttonClass("primary", "md", "mt-4 w-full")}>Next <ArrowRight className="size-5" /></button>
            </div>
          )}
        </div>
        {errorBox}
      </div>
    );
  }

  if (phase === "chat") {
    const timeUp = clock.chat >= plan.chatSeconds;
    const userTurns = session.conversation.filter((t) => t.role === "user").length;
    return (
      <div className="mx-auto flex max-w-xl flex-col">
        {progressBar}
        <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-muted">
          <span>Chat with Pip</span>
          <span className={clsx(timeUp && "text-sun-600")}>{timeUp ? "Time's up!" : fmt(plan.chatSeconds - clock.chat)}</span>
        </div>
        <div className="space-y-3 rounded-5xl bg-white p-4 shadow-soft ring-1 ring-line sm:p-5">
          {session.conversation.map((t, i) =>
            t.role === "pip" ? (
              <div key={i} className="flex items-end gap-2">
                <Mascot mood="happy" className="h-10" />
                <div className="max-w-[85%] rounded-3xl rounded-bl-md bg-grape-50 px-4 py-3 font-bold text-ink ring-1 ring-grape-100">
                  {t.text}
                  <div className="mt-1"><SpeakButton lang={speech} text={t.text} rate={0.95} /></div>
                </div>
              </div>
            ) : (
              <div key={i} className="flex flex-col items-end gap-1">
                <div className="max-w-[85%] rounded-3xl rounded-br-md bg-sun-100 px-4 py-3 font-semibold text-ink">{t.text}</div>
                {t.fix ? (
                  <div className="max-w-[85%] rounded-2xl bg-leaf-50 px-3 py-2 text-sm ring-1 ring-leaf-200">
                    <div className="flex items-start gap-1.5 font-bold text-leaf-700"><Check className="mt-0.5 size-4 shrink-0" strokeWidth={3} /> {t.fix} <SpeakButton lang={speech} text={t.fix} label="" /></div>
                    {t.tip && <p className="mt-0.5 font-semibold text-ink-soft">{t.tip}</p>}
                  </div>
                ) : aiConfigured && t.text !== "…" && session.conversation[i + 1] ? (
                  <div className="text-xs font-extrabold text-leaf-600">✓ Perfect {langName}</div>
                ) : null}
              </div>
            ),
          )}
          {busy && (
            <div className="flex items-end gap-2">
              <Mascot mood="listening" className="h-10" />
              <div className="rounded-3xl bg-grape-50 px-4 py-3 text-grape-600"><Loader2 className="size-5 animate-spin" /></div>
            </div>
          )}
          <div ref={chatEnd} />
        </div>
        <div className="mt-4">
          {chatClosed ? (
            <button onClick={() => setPhase("words")} className={buttonClass("primary", "lg", "w-full")}>Next: 2 new words <ArrowRight className="size-5" /></button>
          ) : (
            <>
              {timeUp && <p className="mb-2 text-center text-sm font-bold text-sun-600">Last answer — then Pip will wrap up.</p>}
              {inputArea(`Answer Pip in ${langName}…`)}
              {userTurns > 0 && !timeUp && (
                <button onClick={() => setPhase("words")} disabled={busy} className="mx-auto mt-3 block text-sm font-extrabold text-muted hover:text-ink">End chat now →</button>
              )}
            </>
          )}
        </div>
        {errorBox}
      </div>
    );
  }

  // words
  return (
    <div className="mx-auto max-w-xl">
      {progressBar}
      <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-muted">
        <span>2 new words</span>
        <span>{fmt(plan.storySeconds - clock.words)}</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {session.new_terms.map((t) => {
          const r = story?.terms.find((x) => x.term.toLowerCase() === t.term.toLowerCase());
          return (
            <div key={t.term} className={clsx("rounded-4xl bg-white p-4 shadow-soft ring-1", r ? (r.used && r.correct ? "ring-leaf-300" : "ring-sun-300") : "ring-line")}>
              <div className="flex items-center justify-between gap-2">
                <div className="text-xl font-black">{t.term}</div>
                <SpeakButton lang={speech} text={t.term} label="" />
              </div>
              <div className="text-sm font-bold text-sun-600">{t.translation}</div>
              <p className="mt-1 text-sm text-ink-soft">{t.meaning}</p>
              <p className="mt-1 text-sm italic text-ink-soft">“{t.example}”</p>
              {r && (
                <p className="mt-2 text-sm font-bold">
                  {r.used && r.correct ? "✅ Used well!" : r.used ? "🟡 Used, but…" : "❌ Not used"} {r.note && <span className="font-semibold text-ink-soft">{r.note}</span>}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-4 rounded-5xl bg-white p-5 shadow-soft ring-1 ring-line">
        {story ? (
          <>
            <p className="text-sm text-ink-soft">You said: “{story.text}”</p>
            <p className="mt-2 text-lg font-bold">{story.feedback}</p>
            {story.better && (
              <div className="mt-3 rounded-3xl bg-leaf-50 p-3 ring-1 ring-leaf-200">
                <div className="text-xs font-extrabold text-leaf-700 uppercase">A natural way to say it</div>
                <p className="font-semibold">{story.better}</p>
                <SpeakButton lang={speech} text={story.better} />
              </div>
            )}
            <button onClick={finish} className={buttonClass("primary", "lg", "mt-4 w-full")}>Finish my 3 minutes ✨</button>
          </>
        ) : (
          <>
            <p className="text-center font-black">Make up a tiny story — any story! — using both.</p>
            <p className="mb-2 text-center text-sm text-ink-soft">They&apos;re saved in your vocabulary either way.</p>
            {inputArea("Write a short story with both words…")}
          </>
        )}
      </div>
      {errorBox}
    </div>
  );
}
