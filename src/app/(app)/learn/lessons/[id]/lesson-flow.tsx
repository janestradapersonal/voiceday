"use client";

import clsx from "clsx";
import { ArrowLeft, ArrowRight, BookOpen, Check, Keyboard, Lightbulb, Loader2, Mic, PenLine, RotateCcw, Send, Square, Star, Volume2, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { completeLesson } from "@/app/actions/lessons";
import { Mascot } from "@/components/brand";
import { SpeakButton as BaseSpeak } from "@/components/speak-button";
import { langOfLesson } from "@/lib/content/lessons";
import { LANGS } from "@/lib/languages";
import { buttonClass, ProgressBar } from "@/components/ui";
import type { Exercise, Lesson, Task } from "@/lib/content/lessons";
import type { TheoryCard } from "@/lib/content/theory";
import { canRecord, useVoice } from "../../../practice/use-voice";

type Step = "scene" | "rule" | "practice" | "say" | "words" | "write" | "speak" | "done";
type Feedback = { correct: boolean; why: string; answer: string };
type TurnResult = { said: string; usedPattern: boolean; fix: string; tip: string; reply: string };

/** Deterministic shuffle (same on server and client). */
const SpeakButton = BaseSpeak;

function shuffle<T>(items: T[], seed: string): T[] {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) | 0;
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) | 0;
    const j = Math.abs(h) % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Renders **bold** parts as highlighted grammar. */
function Rich({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
        i % 2 ? <mark key={i} className="rounded-md bg-sun-200 px-0.5 font-black text-ink">{part}</mark> : <span key={i}>{part}</span>,
      )}
    </span>
  );
}
const plain = (t: string) => t.replace(/\*\*/g, "");
const norm = (s: string) => s.toLowerCase().replace(/[’]/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, " ").replace(/\s+/g, " ").trim();
const answerText = (ex: Exercise) =>
  ex.type === "fix" ? ex.fixed : ex.type === "build" ? ex.answer : ex.type === "gap" ? ex.sentence.replace("___", ex.options[ex.answer]) : ex.options[ex.answer];

/** Which words of the target sentence were heard. */
function matchWords(target: string, said: string) {
  const heard = new Set(norm(said).split(" "));
  const words = target.split(" ").map((w) => ({ w, ok: heard.has(norm(w)) || norm(w) === "" }));
  return { words, score: words.filter((x) => x.ok).length / Math.max(1, words.length) };
}

export function LessonFlow({ lesson, theory, next, aiConfigured }: { lesson: Lesson; theory: TheoryCard[]; next: { id: string; title: string; emoji: string } | null; aiConfigured: boolean }) {
  const { speech, name: langName } = LANGS[langOfLesson(lesson.id)];
  const [step, setStep] = useState<Step>("scene");
  const [shownLines, setShownLines] = useState(1);
  const [card, setCard] = useState(0);
  const [reviewing, setReviewing] = useState(false);

  // Practice: wrong answers come back once at the end.
  const [queue, setQueue] = useState<number[]>(() => lesson.exercises.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [combo, setCombo] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [built, setBuilt] = useState<number[]>([]);

  // Say it: repeat 2 sentences from the scene out loud.
  const sayLines = useMemo(() => lesson.scene.lines.filter((l) => l.who !== "Pip").map((l) => plain(l.text)).slice(0, 2), [lesson]);
  const [sayIndex, setSayIndex] = useState(0);
  const [heard, setHeard] = useState<string | null>(null);

  // Words: match game.
  const [selTerm, setSelTerm] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [miss, setMiss] = useState<number | null>(null);
  const meanings = useMemo(() => shuffle(lesson.words.map((_, i) => i), lesson.id + "w"), [lesson]);

  // Voice + write / speak.
  const voice = useVoice();
  const micSupported = useSyncExternalStore(() => () => {}, canRecord, () => false);
  const canSpeak = micSupported && aiConfigured;
  const [typeInstead, setTypeInstead] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [turn, setTurn] = useState<TurnResult | null>(null);
  const [result, setResult] = useState<{ stars: number; score: number; total: number; added: number } | null>(null);

  const exIndex = queue[pos];
  const ex = lesson.exercises[exIndex];
  const isRetry = pos >= lesson.exercises.length;
  const chips = useMemo(() => (ex?.type === "build" ? shuffle([...ex.answer.split(" "), ...ex.extra], lesson.id + exIndex) : []), [ex, exIndex, lesson.id]);

  const total = lesson.exercises.length;
  const progress =
    { scene: 0.04, rule: 0.05 + 0.13 * ((card + 1) / (theory.length + 1)), practice: 0.18 + 0.47 * (Math.min(pos, total) / total), say: 0.68, words: 0.78, write: 0.86, speak: 0.94, done: 1 }[step];

  function go(s: Step) {
    setError(null);
    setTurn(null);
    setText("");
    setTypeInstead(false);
    setStep(s);
  }

  function grade(correct: boolean) {
    setFeedback({ correct, why: ex.why, answer: answerText(ex) });
    if (correct) setCombo((c) => c + 1);
    else {
      setCombo(0);
      if (!isRetry) {
        setWrong((w) => [...w, exIndex]);
        setQueue((q) => [...q, exIndex]);
      }
    }
  }

  function nextExercise() {
    setFeedback(null);
    setPicked(null);
    setBuilt([]);
    if (pos + 1 < queue.length) setPos(pos + 1);
    else go(sayLines.length ? "say" : "words");
  }

  function tapMeaning(m: number) {
    if (selTerm === null || matched.includes(m)) return;
    if (m === selTerm) {
      setMatched((x) => [...x, m]);
      setSelTerm(null);
    } else {
      setMiss(m);
      setTimeout(() => setMiss(null), 450);
    }
  }

  async function send(part: "say" | "write" | "speak", payload: { blob?: Blob; text?: string }) {
    setError(null);
    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("lesson", lesson.id);
      fd.set("part", part);
      if (payload.blob) fd.set("audio", payload.blob, "answer");
      if (payload.text) fd.set("text", payload.text);
      const res = await fetch("/api/lessons/check", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Something went wrong. Try again.");
      if (part === "say") setHeard(json.said);
      else setTurn(json);
      setText("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleMic(part: "say" | "speak") {
    if (voice.recording) {
      const { blob, seconds } = await voice.stop();
      if (seconds < 1 || blob.size < 1000) return setError("That was too short — say the whole sentence.");
      await send(part, { blob });
    } else {
      setError(null);
      try {
        await voice.start();
      } catch {
        setTypeInstead(true);
        setError("I couldn't use the microphone. You can type instead.");
      }
    }
  }

  async function finish() {
    voice.close();
    setBusy(true);
    const r = await completeLesson(lesson.id, wrong.length);
    setBusy(false);
    if ("error" in r) return setError(r.error ?? "Something went wrong.");
    setResult(r);
    setStep("done");
  }

  const top = (
    <div className="mb-5 flex items-center gap-3">
      <Link href="/learn" aria-label="Close lesson" className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-black/5"><X className="size-6" /></Link>
      <ProgressBar value={progress} tone="leaf" className="flex-1" />
      {combo >= 2 && step === "practice" && <span className="animate-pop text-sm font-black text-coral-500">🔥 {combo}</span>}
    </div>
  );
  const errorBox = error && <p className="mt-3 rounded-2xl bg-coral-100/60 px-4 py-2.5 text-sm font-bold text-coral-500">{error}</p>;

  const micButton = (part: "say" | "speak") => (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={() => toggleMic(part)}
        disabled={busy}
        aria-label={voice.recording ? "Stop and send" : "Start speaking"}
        className={clsx(
          "grid size-24 place-items-center rounded-full text-white transition active:scale-95 disabled:opacity-50",
          voice.recording ? "bg-coral-500" : "bg-grape-500 shadow-[0_5px_0_0_var(--color-grape-700)]",
        )}
        style={voice.recording ? { boxShadow: `0 0 0 ${6 + voice.level * 22}px rgb(244 91 58 / 0.18)` } : undefined}
      >
        {busy ? <Loader2 className="size-9 animate-spin" /> : voice.recording ? <Square className="size-8 fill-white" /> : <Mic className="size-10" />}
      </button>
      <div className="text-sm font-extrabold text-ink-soft">{busy ? "Pip is listening…" : voice.recording ? "Tap to send" : "Tap and speak"}</div>
    </div>
  );

  const textBox = (part: "write" | "speak", placeholder: string) => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) send(part, { text: text.trim() });
      }}
      className="flex items-end gap-2"
    >
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        maxLength={600}
        disabled={busy}
        placeholder={placeholder}
        spellCheck={false}
        className="min-h-14 flex-1 resize-none rounded-2xl border-2 border-line bg-white px-3.5 py-3 font-semibold outline-none focus:border-grape-300"
      />
      <button type="submit" disabled={busy || !text.trim()} aria-label="Send" className="grid size-14 shrink-0 place-items-center rounded-2xl bg-grape-500 text-white disabled:opacity-40">
        {busy ? <Loader2 className="size-6 animate-spin" /> : <Send className="size-6" />}
      </button>
    </form>
  );

  // ─── 1) Scene ──────────────────────────────────────────────────────────────
  if (step === "scene") {
    const lines = lesson.scene.lines;
    const all = shownLines >= lines.length;
    return (
      <div className="mx-auto max-w-xl">
        {top}
        <div className="mb-3 text-center">
          <div className="text-5xl">{lesson.emoji}</div>
          <h1 className="mt-1 text-2xl font-black">{lesson.title}</h1>
          <p className="text-sm font-bold text-muted">{lesson.scene.place}</p>
        </div>
        <div className="space-y-3 rounded-5xl bg-white p-4 shadow-soft ring-1 ring-line sm:p-5">
          {lines.slice(0, shownLines).map((l, i) =>
            l.who === "Pip" ? (
              <div key={i} className="flex animate-rise items-end gap-2">
                <Mascot mood="happy" className="h-10 shrink-0" />
                <div className="rounded-3xl rounded-bl-md bg-grape-50 px-4 py-3 font-semibold ring-1 ring-grape-100">
                  <Rich text={l.text} /> <SpeakButton lang={speech} text={plain(l.text)} label="" />
                </div>
              </div>
            ) : (
              <div key={i} className="flex animate-rise items-end justify-end gap-2">
                <div className="rounded-3xl rounded-br-md bg-sun-100 px-4 py-3 font-semibold">
                  <Rich text={l.text} /> <SpeakButton lang={speech} text={plain(l.text)} label="" />
                </div>
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sun-300 text-sm font-black text-sun-700">{l.who[0]}</span>
              </div>
            ),
          )}
        </div>
        <button onClick={() => (all ? go("rule") : setShownLines(shownLines + 1))} className={buttonClass("primary", "lg", "mt-5 w-full")}>
          {all ? <>Spot the trick <ArrowRight className="size-5" /></> : "Next line"}
        </button>
      </div>
    );
  }

  // ─── 2) Theory: bite-size cards, then the cheat sheet ─────────────────────
  if (step === "rule") {
    const totalCards = theory.length + 1;
    const isSummary = card >= theory.length;
    const c = theory[card];
    const nextCard = () => {
      if (!isSummary) return setCard(card + 1);
      if (reviewing) {
        setReviewing(false);
        return setStep("done");
      }
      go("practice");
    };
    return (
      <div className="mx-auto max-w-xl">
        {top}
        <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-muted">
          <span className="flex items-center gap-1.5"><BookOpen className="size-4" /> {isSummary ? "Cheat sheet" : `Theory ${card + 1} of ${theory.length}`}</span>
          <span className="flex gap-1">
            {Array.from({ length: totalCards }, (_, i) => (
              <span key={i} className={clsx("h-1.5 rounded-full transition-all", i === card ? "w-5 bg-grape-500" : i < card ? "w-1.5 bg-grape-300" : "w-1.5 bg-line")} />
            ))}
          </span>
        </div>

        <div key={card} className="animate-rise rounded-5xl bg-white p-6 shadow-soft ring-1 ring-line">
          {isSummary ? (
            <>
              <div className="text-xs font-extrabold text-grape-600 uppercase">Remember</div>
              <h2 className="mt-1 text-2xl font-black">{lesson.rule.title}</h2>
              <ul className="mt-4 space-y-3">
                {lesson.rule.points.map((p) => (
                  <li key={p} className="flex gap-2.5 font-semibold leading-relaxed"><Check className="mt-1 size-4 shrink-0 text-leaf-600" strokeWidth={3} /><Rich text={p} /></li>
                ))}
              </ul>
              <p className="mt-4 rounded-3xl bg-coral-100/50 px-4 py-3 text-sm font-semibold text-ink-soft">⚠️ <b className="text-coral-500">Watch out:</b> {lesson.rule.trap}</p>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-black">{c.title}</h2>
              {c.body && <p className="mt-2 leading-relaxed font-semibold text-ink-soft"><Rich text={c.body} /></p>}
              {c.table && (
                <div className="mt-4 overflow-x-auto rounded-3xl ring-1 ring-line">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-grape-50 text-xs font-extrabold text-grape-700 uppercase">
                      <tr>{c.table.head.map((h, i) => <th key={i} className="px-3 py-2">{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {c.table.rows.map((r, i) => (
                        <tr key={i} className="border-t border-line odd:bg-white even:bg-cream/60">
                          {r.map((cell, j) => <td key={j} className={clsx("px-3 py-2 align-top", j === 0 ? "font-bold" : "font-semibold")}><Rich text={cell} /></td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {c.examples && (
                <ul className="mt-4 space-y-2">
                  {c.examples.map((e) => (
                    <li key={e} className="flex items-center justify-between gap-2 rounded-2xl bg-cream px-3.5 py-2.5 font-semibold">
                      <Rich text={e} />
                      <SpeakButton lang={speech} text={plain(e).replace(/\s*\(.*?\)\s*/g, " ").trim()} label="" />
                    </li>
                  ))}
                </ul>
              )}
              {c.tip && (
                <p className="mt-4 flex gap-2 rounded-3xl bg-sun-50 px-4 py-3 text-sm font-semibold text-ink-soft ring-1 ring-sun-200">
                  <Lightbulb className="mt-0.5 size-4 shrink-0 text-sun-600" /> <span><Rich text={c.tip} /></span>
                </p>
              )}
            </>
          )}
        </div>

        <div className="mt-5 flex gap-3">
          {card > 0 && <button onClick={() => setCard(card - 1)} aria-label="Previous" className={buttonClass("soft", "lg", "px-5")}><ArrowLeft className="size-5" /></button>}
          <button onClick={nextCard} className={buttonClass("primary", "lg", "flex-1")}>
            {!isSummary ? <>Next <ArrowRight className="size-5" /></> : reviewing ? "Back to results" : <>Let&apos;s practise <ArrowRight className="size-5" /></>}
          </button>
        </div>
      </div>
    );
  }

  // ─── 3) Practice ───────────────────────────────────────────────────────────
  if (step === "practice" && ex) {
    const optionBtn = (label: string, i: number) => {
      const isAnswer = feedback && i === (ex as { answer: number }).answer;
      const isWrong = feedback && !feedback.correct && i === picked;
      return (
        <button
          key={i}
          disabled={!!feedback}
          onClick={() => {
            setPicked(i);
            grade(i === (ex as { answer: number }).answer);
          }}
          className={clsx(
            "rounded-3xl px-5 py-4 text-left text-lg font-bold ring-2 transition",
            isAnswer ? "bg-leaf-50 text-leaf-700 ring-leaf-400" : isWrong ? "bg-coral-100/60 text-coral-500 ring-coral-400" : "bg-cream ring-line hover:ring-grape-300 active:scale-[0.98]",
            feedback && !isAnswer && !isWrong && "opacity-50",
          )}
        >
          {label}
        </button>
      );
    };

    return (
      <div className="mx-auto max-w-xl">
        {top}
        <div className="mb-2 text-sm font-extrabold text-muted">{isRetry ? "🔁 One more try" : `Exercise ${pos + 1} of ${total}`}</div>
        <div key={pos} className="animate-rise rounded-5xl bg-white p-6 shadow-soft ring-1 ring-line">
          {ex.type === "choose" && (
            <>
              <p className="text-xl font-black">{ex.prompt}</p>
              <div className="mt-4 grid gap-3">{ex.options.map(optionBtn)}</div>
            </>
          )}
          {ex.type === "gap" && (
            <>
              <div className="text-xs font-extrabold text-grape-600 uppercase">Fill the gap</div>
              <p className="mt-2 text-2xl leading-snug font-black">
                {ex.sentence.split("___")[0]}
                <span className={clsx("mx-1 inline-block min-w-16 border-b-4 text-center", feedback ? "border-leaf-400 text-leaf-700" : "border-grape-300")}>
                  {feedback ? ex.options[ex.answer] : " "}
                </span>
                {ex.sentence.split("___")[1]}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">{ex.options.map(optionBtn)}</div>
            </>
          )}
          {ex.type === "build" && (
            <>
              <div className="text-xs font-extrabold text-grape-600 uppercase">Build the sentence</div>
              <p className="mt-1 text-xl font-black">{ex.prompt}</p>
              <div className={clsx("mt-4 flex min-h-16 flex-wrap gap-2 rounded-3xl border-2 border-dashed p-3", feedback ? (feedback.correct ? "border-leaf-300 bg-leaf-50" : "border-coral-300 bg-coral-100/40") : "border-line")}>
                {built.map((c, k) => (
                  <button key={k} disabled={!!feedback} onClick={() => setBuilt(built.filter((_, j) => j !== k))} className="rounded-2xl bg-white px-3 py-2 font-bold shadow-soft ring-1 ring-line">{chips[c]}</button>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {chips.map((c, k) => (
                  <button key={k} disabled={!!feedback || built.includes(k)} onClick={() => setBuilt([...built, k])} className={clsx("rounded-2xl px-3 py-2 font-bold ring-1 ring-line transition", built.includes(k) ? "bg-cream-2 text-transparent" : "bg-cream hover:ring-grape-300 active:scale-95")}>{c}</button>
                ))}
              </div>
              {!feedback && (
                <button disabled={!built.length} onClick={() => grade(norm(built.map((k) => chips[k]).join(" ")) === norm(ex.answer))} className={buttonClass("primary", "md", "mt-5 w-full")}>Check</button>
              )}
            </>
          )}
          {ex.type === "fix" && (
            <>
              <div className="text-xs font-extrabold text-grape-600 uppercase">Tap the wrong word</div>
              <div className="mt-3 flex flex-wrap gap-2 text-xl font-black">
                {ex.sentence.split(" ").map((w, i) => (
                  <button
                    key={i}
                    disabled={!!feedback}
                    onClick={() => {
                      setPicked(i);
                      grade(i === ex.wrong);
                    }}
                    className={clsx(
                      "rounded-xl px-2 py-1 ring-2 transition",
                      feedback && i === ex.wrong ? "bg-coral-100/60 text-coral-500 line-through ring-coral-300" : feedback && i === picked ? "ring-sun-300" : "ring-transparent hover:bg-cream-2",
                    )}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </>
          )}

          {feedback && (
            <div className={clsx("mt-5 animate-pop rounded-3xl p-4", feedback.correct ? "bg-leaf-50 ring-1 ring-leaf-200" : "bg-sun-50 ring-1 ring-sun-200")}>
              <div className="text-lg font-black">{feedback.correct ? (combo >= 3 ? `🔥 ${combo} in a row!` : "Nice one! ✨") : "Not quite!"}</div>
              <div className="mt-1 flex items-center gap-2 font-bold text-leaf-700">✓ {feedback.answer} <SpeakButton lang={speech} text={feedback.answer} label="" /></div>
              <p className="mt-1 text-sm font-semibold text-ink-soft">{feedback.why}{!feedback.correct && !isRetry ? " — it'll come back at the end." : ""}</p>
              <button onClick={nextExercise} className={buttonClass("primary", "md", "mt-4 w-full")}>Continue <ArrowRight className="size-5" /></button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── 4) Say it out loud ────────────────────────────────────────────────────
  if (step === "say") {
    const target = sayLines[sayIndex];
    const m = heard ? matchWords(target, heard) : null;
    const last = sayIndex + 1 >= sayLines.length;
    const nextSay = () => {
      setHeard(null);
      setError(null);
      if (last) go("words");
      else setSayIndex(sayIndex + 1);
    };
    return (
      <div className="mx-auto max-w-xl">
        {top}
        <div className="mb-2 text-sm font-extrabold text-muted">Say it out loud · {sayIndex + 1} of {sayLines.length}</div>
        <div key={sayIndex} className="animate-rise rounded-5xl bg-white p-6 text-center shadow-soft ring-1 ring-line">
          <p className="text-2xl leading-snug font-black">
            {m ? m.words.map((x, i) => <span key={i} className={x.ok ? "text-leaf-600" : "text-coral-500 underline decoration-dotted"}>{x.w} </span>) : target}
          </p>
          <div className="mt-3 flex justify-center gap-2">
            <SpeakButton lang={speech} text={target} label="Listen" rate={0.95} />
            <SpeakButton lang={speech} text={target} label="Slowly" rate={0.7} />
          </div>
          {m && (
            <p className="mt-4 animate-pop text-lg font-black">
              {m.score >= 0.85 ? "🎉 Sounds great!" : m.score >= 0.6 ? "👍 Almost — the red words were hard to hear." : "Let's try once more — listen first."}
            </p>
          )}
          {m && <p className="mt-1 text-sm font-semibold text-muted">Pip heard: “{heard}”</p>}
        </div>

        <div className="mt-6">
          {canSpeak ? (
            m ? (
              <div className="flex gap-3">
                <button onClick={() => setHeard(null)} className={buttonClass("soft", "lg", "flex-1")}><RotateCcw className="size-5" /> Again</button>
                <button onClick={nextSay} className={buttonClass("primary", "lg", "flex-[2]")}>{last ? "Next" : "Next sentence"} <ArrowRight className="size-5" /></button>
              </div>
            ) : (
              micButton("say")
            )
          ) : (
            <div className="text-center">
              <p className="mb-3 text-sm font-semibold text-ink-soft"><Volume2 className="inline size-4" /> Listen, then say it out loud 3 times. Copy the music of the sentence!</p>
              <button onClick={nextSay} className={buttonClass("primary", "lg", "w-full")}>I said it <Check className="size-5" strokeWidth={3} /></button>
            </div>
          )}
          {canSpeak && !m && <button onClick={nextSay} className="mx-auto mt-4 block text-sm font-extrabold text-muted hover:text-ink">Skip</button>}
        </div>
        {errorBox}
      </div>
    );
  }

  // ─── 5) Words: match game ──────────────────────────────────────────────────
  if (step === "words") {
    const done = matched.length === lesson.words.length;
    return (
      <div className="mx-auto max-w-xl">
        {top}
        <h2 className="text-center text-2xl font-black">3 words from the story</h2>
        <p className="mb-4 text-center text-sm font-bold text-muted">{done ? "All matched! Listen to them once." : "Tap a word, then its meaning."}</p>
        {done ? (
          <div className="space-y-3">
            {lesson.words.map((w) => (
              <div key={w.term} className="animate-rise rounded-3xl bg-white p-4 shadow-soft ring-1 ring-line">
                <div className="flex items-center gap-2 text-lg font-black">{w.term} <SpeakButton lang={speech} text={w.term} label="" /></div>
                <p className="text-sm font-semibold text-ink-soft">{w.meaning}</p>
                <p className="mt-1 text-sm italic">“{w.example}”</p>
              </div>
            ))}
            <button onClick={() => go("write")} className={buttonClass("primary", "lg", "mt-2 w-full")}>Now you: write it <ArrowRight className="size-5" /></button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-3">
              {lesson.words.map((w, i) => (
                <button
                  key={w.term}
                  disabled={matched.includes(i)}
                  onClick={() => setSelTerm(i)}
                  className={clsx(
                    "min-h-20 w-full rounded-3xl px-3 py-3 text-left font-black ring-2 transition",
                    matched.includes(i) ? "bg-leaf-50 text-leaf-700 ring-leaf-300" : selTerm === i ? "bg-grape-50 ring-grape-400" : "bg-white ring-line",
                  )}
                >
                  {w.term}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              {meanings.map((m) => (
                <button
                  key={m}
                  disabled={matched.includes(m)}
                  onClick={() => tapMeaning(m)}
                  className={clsx(
                    "min-h-20 w-full rounded-3xl px-3 py-3 text-left text-sm font-bold ring-2 transition",
                    matched.includes(m) ? "bg-leaf-50 text-leaf-700 ring-leaf-300" : miss === m ? "bg-coral-100/60 ring-coral-400" : "bg-white ring-line",
                  )}
                >
                  {lesson.words[m].meaning}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ─── 6 + 7) Write it, then say it ──────────────────────────────────────────
  if (step === "write" || step === "speak") {
    const task: Task = step === "write" ? lesson.write : lesson.speak;
    const voiceMode = step === "speak" && canSpeak && !typeInstead;
    return (
      <div className="mx-auto max-w-xl">
        {top}
        <div className="mb-3 flex items-center gap-2 text-sm font-extrabold text-muted">
          {step === "write" ? <><PenLine className="size-4" /> Write it · 1 of 2</> : <><Mic className="size-4" /> Say it · 2 of 2</>}
        </div>
        <div className="flex items-end gap-2">
          <Mascot mood="listening" className="h-14 shrink-0" />
          <div className="rounded-3xl rounded-bl-md bg-grape-50 px-4 py-3 text-lg font-bold ring-1 ring-grape-100">
            {task.prompt} <BaseSpeak text={task.prompt} label="" />
          </div>
        </div>
        <p className="mt-2 ml-16 text-xs font-bold text-muted">Use today&apos;s trick: {lesson.topic}</p>

        {turn ? (
          <div className="mt-5 animate-rise space-y-3">
            <div className="ml-auto max-w-[90%] rounded-3xl rounded-br-md bg-sun-100 px-4 py-3 font-semibold">{turn.said}</div>
            {turn.fix ? (
              <div className="rounded-3xl bg-leaf-50 p-4 ring-1 ring-leaf-200">
                <div className="flex items-start gap-1.5 font-bold text-leaf-700"><Check className="mt-1 size-4 shrink-0" strokeWidth={3} /> {turn.fix} <SpeakButton lang={speech} text={turn.fix} label="" /></div>
                {turn.tip && <p className="mt-1 text-sm font-semibold text-ink-soft">{turn.tip}</p>}
              </div>
            ) : (
              aiConfigured && <p className="text-right text-sm font-extrabold text-leaf-600">✓ Perfect {langName}{turn.usedPattern ? " — and you used the trick!" : ""}</p>
            )}
            {aiConfigured && !turn.usedPattern && <p className="text-right text-sm font-bold text-sun-700">Try to use {lesson.topic} next time!</p>}
            <div className="flex items-end gap-2">
              <Mascot mood="cheer" className="h-10 shrink-0" />
              <div className="rounded-3xl rounded-bl-md bg-grape-50 px-4 py-3 font-semibold ring-1 ring-grape-100">{turn.reply}</div>
            </div>
            <p className="rounded-3xl bg-cream px-4 py-3 text-sm font-semibold text-ink-soft">Pip&apos;s example: “{task.example}” <SpeakButton lang={speech} text={task.example} label="" /></p>
            <div className="flex gap-3">
              <button onClick={() => setTurn(null)} className={buttonClass("soft", "lg", "flex-1")}><RotateCcw className="size-5" /> Again</button>
              {step === "write" ? (
                <button onClick={() => go("speak")} className={buttonClass("primary", "lg", "flex-[2]")}>Now say it <ArrowRight className="size-5" /></button>
              ) : (
                <button onClick={finish} disabled={busy} className={buttonClass("primary", "lg", "flex-[2]")}>{busy ? <Loader2 className="size-5 animate-spin" /> : <>Finish <ArrowRight className="size-5" /></>}</button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-6">
            {voiceMode ? micButton("speak") : textBox(step, step === "write" ? `Write it in ${langName}…` : "Type what you'd say…")}
            <div className="mt-5 flex items-center justify-center gap-4 text-sm font-extrabold text-muted">
              {step === "speak" && canSpeak && (
                <button onClick={() => setTypeInstead(!typeInstead)} className="flex items-center gap-1.5 hover:text-ink">
                  {typeInstead ? <><Mic className="size-4" /> Speak instead</> : <><Keyboard className="size-4" /> Type instead</>}
                </button>
              )}
              <button onClick={() => (step === "write" ? go("speak") : finish())} disabled={busy} className="hover:text-ink">Skip</button>
            </div>
          </div>
        )}
        {errorBox}
      </div>
    );
  }

  // ─── 8) Done ───────────────────────────────────────────────────────────────
  const stars = result?.stars ?? 0;
  return (
    <div className="mx-auto max-w-md text-center">
      <Mascot mood="cheer" className="mx-auto h-28 animate-float" />
      <h1 className="mt-3 text-3xl font-black">Lesson done! 🎉</h1>
      <div className="mt-3 flex justify-center gap-2">
        {[0, 1, 2].map((i) => (
          <Star key={i} className={clsx("size-10 animate-pop", i < stars ? "fill-sun-400 text-sun-500" : "text-line")} style={{ animationDelay: `${i * 120}ms` }} />
        ))}
      </div>
      <p className="mt-3 font-bold text-ink-soft">
        {result?.score}/{result?.total} right on the first try{result?.added ? ` · ${result.added} new words saved to your vocabulary` : ""}.
      </p>
      <div className="mt-6 space-y-3">
        {next && <Link href={`/learn/lessons/${next.id}`} className={buttonClass("primary", "lg", "w-full")}>Next: {next.emoji} {next.title} <ArrowRight className="size-5" /></Link>}
        <button
          onClick={() => {
            setReviewing(true);
            setCard(0);
            setStep("rule");
          }}
          className={buttonClass("soft", "lg", "w-full")}
        >
          <BookOpen className="size-5" /> Review the theory
        </button>
        <Link href="/learn" className={buttonClass("soft", "lg", "w-full")}>All lessons</Link>
      </div>
    </div>
  );
}
