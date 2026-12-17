"use client";

import clsx from "clsx";
import { ArrowRight, Check, Keyboard, Loader2, Mic, Send, Sparkles, Square, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mascot } from "@/components/brand";
import { SpeakButton } from "@/components/speak-button";
import { buttonClass } from "@/components/ui";
import { canRecord, useVoice } from "@/components/use-voice";
import type { PracticeSession } from "@/lib/data/practice";
import { langOf } from "@/lib/languages";
import type { ChainLink } from "@/lib/data/day-stops";

type Phase = "intro" | "chat" | "finishing" | "done";
type Plan = { speakSeconds: number; minAnswers: number };
type LessonInfo = { id: string; title: string; emoji: string; topic: string };

const noopSubscribe = () => () => {};
const fmt = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, "0")}`;

/**
 * 🎙️ The speaking stop: at least 1 minute of YOU speaking (the clock only runs while you talk
 * or type) AND at least 4 answers to Pip.
 */
export function SpeakFlow({ name, aiConfigured, plan, lesson, completed, chain, lang = "en" }: { name: string; aiConfigured: boolean; plan: Plan; lesson: LessonInfo; completed: PracticeSession | null; chain: ChainLink; lang?: string }) {
  const { speech, name: langName } = langOf(lang);
  const micSupported = useSyncExternalStore(noopSubscribe, canRecord, () => true);
  const voice = useVoice();
  const [mode, setMode] = useState<"voice" | "text">("voice");
  const [phase, setPhase] = useState<Phase>(completed ? "done" : "intro");
  const [session, setSession] = useState<PracticeSession | null>(completed);
  const [entryId, setEntryId] = useState<string | null>(completed?.entry_id ?? null);
  const [chatClosed, setChatClosed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [clock, setClock] = useState(0); // seconds YOU have spoken (or typed), already sent
  const [liveSince, setLiveSince] = useState<number | null>(null); // you're speaking/typing since…
  const [now, setNow] = useState(0);
  const chatEnd = useRef<HTMLDivElement>(null);

  const effectiveMode = micSupported && aiConfigured ? mode : "text";
  const userTurns = session?.conversation.filter((t) => t.role === "user").length ?? 0;
  // The clock counts down ONLY while you speak (mic on) or type: real elapsed time, ticking live.
  const live = liveSince !== null ? Math.max(0, (now - liveSince) / 1000) : 0;
  const spoken = clock + (effectiveMode === "text" ? Math.min(60, live) : live);

  useEffect(() => {
    if (liveSince === null) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [liveSince]);

  function startLive() {
    const t = Date.now();
    setNow(t);
    setLiveSince(t);
  }
  /** Stops the live clock and returns the whole seconds it ran. */
  function stopLive(max = 600) {
    const secs = liveSince === null ? 0 : Math.ceil((Date.now() - liveSince) / 1000);
    setLiveSince(null);
    return Math.min(max, secs);
  }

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
    const res = await fetch("/api/practice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lessonId: lesson.id }) });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(json.error ?? "Could not start the chat.");
    const s = json as PracticeSession;
    setSession(s);
    setClock(s.speaking_seconds);
    setPhase(s.status === "completed" ? "done" : "chat");
  }

  async function send(payload: { blob?: Blob; seconds: number; text?: string }, final: boolean) {
    const fd = new FormData();
    fd.set("step", "turn");
    fd.set("seconds", String(payload.seconds));
    fd.set("final", String(final));
    if (payload.blob) fd.set("audio", payload.blob, "answer");
    if (payload.text) fd.set("text", payload.text);
    const res = await fetch("/api/practice/answer", { method: "POST", body: fd });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error ?? "Something went wrong. Try again.");
    return json;
  }

  /** The chat ends after 1 minute of you speaking AND at least 4 answers. */
  async function answer(payload: { blob?: Blob; seconds: number; text?: string }) {
    if (!session) return;
    setError(null);
    setBusy(true);
    const total = clock + payload.seconds;
    const final = total >= plan.speakSeconds && userTurns + 1 >= plan.minAnswers;
    setClock(total); // counted now; taken back if the answer fails
    try {
      setSession({ ...session, conversation: [...session.conversation, { role: "user", text: payload.text ?? "…" }] });
      const r = await send(payload, final);
      setSession((s) => s && { ...s, conversation: [...s.conversation.slice(0, -1), { role: "user", text: r.said, ...(r.fix ? { fix: r.fix, tip: r.tip } : {}) }, { role: "pip", text: r.reply }] });
      if (final) setChatClosed(true);
      setText("");
    } catch (e) {
      setSession((s) => s && { ...s, conversation: s.conversation.slice(0, -1) });
      setClock((c) => Math.max(0, c - payload.seconds)); // not counted
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleMic() {
    if (voice.recording) {
      const seconds = stopLive();
      const { blob } = await voice.stop();
      if (seconds < 1 || blob.size < 1000) return setError("That was too short — tap, say a full sentence, then tap again.");
      await answer({ blob, seconds });
    } else {
      setError(null);
      try {
        await voice.start();
        startLive();
      } catch {
        setMode("text");
        setError("I couldn't use the microphone. You can type your answer instead.");
      }
    }
  }

  async function finish() {
    setPhase("finishing");
    voice.close();
    const res = await fetch("/api/practice/finish", { method: "POST" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? "Could not save your chat.");
      setPhase("chat");
      return;
    }
    setEntryId(json.entryId ?? null);
    setPhase("done");
  }

  const errorBox = error && <p className="mt-3 rounded-2xl bg-coral-100/60 px-4 py-2.5 text-sm font-bold text-coral-500">{error}</p>;
  const header = (
    <div className="mb-4 flex items-center gap-3">
      <Link href="/learn#next" aria-label="Close" className="grid size-10 place-items-center rounded-full bg-white ring-1 ring-line"><X className="size-5" /></Link>
      <div>
        <div className="text-xs font-extrabold text-sun-700 uppercase">🎙️ Speaking stop</div>
        <div className="font-black">{lesson.emoji} {lesson.title} · {lesson.topic}</div>
      </div>
    </div>
  );

  if (phase === "intro") {
    return (
      <div className="mx-auto max-w-xl">
        {header}
        <div className="text-center">
          <Mascot mood="happy" className="mx-auto h-32" />
          <h1 className="mt-3 text-3xl font-black tracking-tight">Talk with Pip, {name}</h1>
          <p className="mt-1 text-ink-soft">Pip asks, you answer — in {langName}. Try to use <b>{lesson.topic}</b>.</p>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-3xl bg-white p-4 text-center shadow-soft ring-1 ring-line">
            <div className="text-2xl font-black text-sun-600">1:00</div>
            <div className="text-xs font-bold text-muted">of you speaking</div>
          </div>
          <div className="rounded-3xl bg-white p-4 text-center shadow-soft ring-1 ring-line">
            <div className="text-2xl font-black text-grape-600">{plan.minAnswers}+</div>
            <div className="text-xs font-bold text-muted">answers to Pip</div>
          </div>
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
        {!aiConfigured && <p className="mt-4 text-center text-sm font-semibold text-ink-soft">AI isn&apos;t configured, so today you&apos;ll type your answers.</p>}
        <button onClick={begin} disabled={busy} className={buttonClass("primary", "lg", "mt-6 w-full")}>
          {busy ? <><Loader2 className="size-5 animate-spin" /> Getting Pip ready…</> : <>Start talking <ArrowRight className="size-5" /></>}
        </button>
        {effectiveMode === "voice" && <p className="mt-3 text-center text-xs font-semibold text-muted">Your voice is sent securely to our AI provider only to transcribe it. Audio isn&apos;t stored.</p>}
        {errorBox}
      </div>
    );
  }

  if (phase === "finishing") {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <Mascot mood="listening" className="mx-auto h-28 animate-pulse" />
        <h2 className="mt-4 text-2xl font-black">Saving your chat…</h2>
        <p className="text-ink-soft">Pip is writing down your day, your goals and the mistakes to practise.</p>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <div className="mx-auto max-w-xl text-center">
        <Mascot mood="cheer" className="mx-auto h-32" />
        <h1 className="mt-3 text-3xl font-black">Speaking stop done! 🎙️</h1>
        <p className="text-ink-soft">{session?.conversation.filter((t) => t.role === "user").length ?? 0} answers to Pip. Your day and your goals are saved in your diary.</p>
        <div className="mt-6 grid gap-3">
          {entryId && (
            <Link href={`/diary/${entryId}`} className={buttonClass("grape", "lg", "w-full")}>
              <Sparkles className="size-5" /> See your corrections and goals
            </Link>
          )}
          <Link href={chain.href} className={buttonClass("primary", "lg", "w-full")}>{chain.label}</Link>
          <Link href="/learn#next" className={buttonClass("soft", "lg", "w-full")}>Back to the path</Link>
        </div>
      </div>
    );
  }

  if (!session) return null;
  const timeUp = spoken >= plan.speakSeconds;
  const ticking = liveSince !== null && !timeUp;
  const enough = userTurns >= plan.minAnswers;
  return (
    <div className="mx-auto flex max-w-xl flex-col">
      {header}
      <div className="mb-2 flex items-center justify-between rounded-2xl bg-white px-4 py-2 text-sm font-extrabold shadow-soft ring-1 ring-line">
        <span className={clsx(enough ? "text-leaf-600" : "text-ink-soft")}>Answers {Math.min(userTurns, plan.minAnswers)}/{plan.minAnswers}{enough && " ✓"}</span>
        <span className={clsx("flex items-center gap-1.5 rounded-full px-3 py-1 tabular-nums transition", timeUp ? "bg-leaf-50 text-leaf-600" : ticking ? "bg-coral-500 text-white" : "bg-cream-2 text-ink-soft")}>
          {ticking ? <span className="size-2 animate-pulse rounded-full bg-white" /> : <Mic className="size-4" />}
          {timeUp ? "1:00 ✓" : <><span className="text-base">{fmt(Math.ceil(plan.speakSeconds - spoken))}</span> {ticking ? "talking…" : "to talk"}</>}
        </span>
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
          <button onClick={finish} className={buttonClass("primary", "lg", "w-full")}>Finish the speaking stop ✨</button>
        ) : (
          <>
            {timeUp && !enough && (
              <p className="mb-2 text-center text-sm font-bold text-sun-700">Time&apos;s up, but answer Pip {plan.minAnswers - userTurns} more time{plan.minAnswers - userTurns > 1 ? "s" : ""} to finish.</p>
            )}
            {!timeUp && enough && (
              <p className="mb-2 text-center text-sm font-bold text-sun-700">Great answers! Keep talking — {Math.ceil(plan.speakSeconds - spoken)}s more of you speaking.</p>
            )}
            {timeUp && enough && <p className="mb-2 text-center text-sm font-bold text-leaf-700">Great! One last answer and Pip will wrap up — or finish now.</p>}
            {effectiveMode === "voice" ? (
              <div className="flex flex-col items-center gap-2 pt-2">
                <button
                  onClick={toggleMic}
                  disabled={busy}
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
                  // Typing time counts like speaking time (at least 3 s, at most 60 s per answer).
                  if (!text.trim()) return;
                  const typed = stopLive(60);
                  answer({ text: text.trim(), seconds: Math.max(3, typed) });
                }}
                className="flex items-end gap-2"
              >
                <textarea
                  value={text}
                  onChange={(e) => {
                    if (liveSince === null && e.target.value.trim()) startLive();
                    if (!e.target.value.trim()) setLiveSince(null);
                    setText(e.target.value);
                  }}
                  rows={2}
                  maxLength={1500}
                  disabled={busy}
                  placeholder={`Answer Pip in ${langName}…`}
                  spellCheck={false}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      e.currentTarget.form?.requestSubmit();
                    }
                  }}
                  className="min-h-14 flex-1 resize-none rounded-2xl border-2 border-line bg-white px-3.5 py-3 font-semibold outline-none focus:border-grape-300"
                />
                <button type="submit" disabled={busy || !text.trim()} aria-label="Send" className="grid size-14 shrink-0 place-items-center rounded-2xl bg-grape-500 text-white disabled:opacity-40">
                  {busy ? <Loader2 className="size-6 animate-spin" /> : <Send className="size-6" />}
                </button>
              </form>
            )}
            {clock >= plan.speakSeconds && enough && liveSince === null && (
              <button onClick={finish} disabled={busy} className="mx-auto mt-3 block text-sm font-extrabold text-grape-600 hover:underline">Finish now ✨</button>
            )}
          </>
        )}
      </div>
      {errorBox}
    </div>
  );
}
