"use client";

import clsx from "clsx";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useState, useTransition } from "react";
import { completeOnboarding } from "@/app/actions/profile";
import { Logo, Mascot } from "@/components/brand";
import { Button, ProgressBar } from "@/components/ui";
import { PLACEMENT_QUESTIONS, scorePlacement } from "@/lib/content/placement";
import { GOALS, NATIVE_LANGUAGES, TRANSLATION_LANGUAGES, type Level } from "@/lib/types";
import { LANG_LIST, LANGS, type LangCode } from "@/lib/languages";

const LEVEL_OPTIONS: { id: Level | "unknown"; title: string; desc: string; emoji: string }[] = [
  { id: "A1", title: "A1 · Beginner", desc: "I know some basic words", emoji: "🌱" },
  { id: "A2", title: "A2 · Elementary", desc: "Simple everyday conversations", emoji: "🌿" },
  { id: "B1", title: "B1 · Intermediate", desc: "I can talk about my life and plans", emoji: "🌳" },
  { id: "B2", title: "B2 · Upper-intermediate", desc: "I speak fairly fluently", emoji: "🚀" },
  { id: "C1", title: "C1 · Advanced", desc: "I want to sound natural", emoji: "⭐" },
  { id: "unknown", title: "I don't know", desc: "Take a 2-minute placement test", emoji: "🧭" },
];
const TIME_OPTIONS = [5, 10, 15, 20] as const;

function Option({ selected, onClick, children, className }: { selected: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "flex w-full items-center gap-3 rounded-3xl border-2 bg-white p-4 text-left transition active:scale-[0.99]",
        selected ? "border-grape-400 bg-grape-50 shadow-grape/30" : "border-line hover:border-sun-200",
        className,
      )}
    >
      <div className="min-w-0 flex-1">{children}</div>
      <span className={clsx("grid size-6 shrink-0 place-items-center rounded-full", selected ? "bg-grape-500 text-white" : "bg-cream-2")}>
        {selected && <Check className="size-4" strokeWidth={3} />}
      </span>
    </button>
  );
}

export function OnboardingFlow({ name }: { name: string }) {
  const [step, setStep] = useState(0);
  const [target, setTarget] = useState<LangCode | null>(null);
  const [native, setNative] = useState("Spanish");
  const [translation, setTranslation] = useState("es");
  const [level, setLevel] = useState<Level | "unknown" | null>(null);
  const [placement, setPlacement] = useState<number[]>([]);
  const [placementResult, setPlacementResult] = useState<Level | null>(null);
  const [goals, setGoals] = useState<string[]>([]);
  const [minutes, setMinutes] = useState<(typeof TIME_OPTIONS)[number]>(10);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const inPlacement = step === 3 && level === "unknown" && !placementResult;
  const qIndex = placement.length;
  const TOTAL = 6;

  function next() {
    setError(null);
    setStep((s) => Math.min(s + 1, TOTAL - 1));
  }
  function back() {
    if (step === 3 && level === "unknown" && placement.length) {
      setPlacement((p) => p.slice(0, -1));
      return;
    }
    setStep((s) => Math.max(0, s - 1));
  }

  function answerPlacement(i: number) {
    const answers = [...placement, i];
    setPlacement(answers);
    if (answers.length === PLACEMENT_QUESTIONS.length) setPlacementResult(scorePlacement(answers));
  }

  function finish() {
    const finalLevel = level === "unknown" ? placementResult : level;
    if (!finalLevel || !goals.length) return setError("Please answer every question.");
    start(async () => {
      const res = await completeOnboarding({
        native_language: native,
        translation_language: translation,
        target_language: target ?? "en",
        english_level: target === "fr" ? null : finalLevel,
        french_level: target === "fr" ? finalLevel : null,
        level_source: level === "unknown" ? "placement" : "self",
        goals,
        daily_minutes: minutes,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      });
      if (res?.error) setError(res.error);
    });
  }

  const canContinue =
    (step === 0 && !!target) ||
    (step === 1 && !!native) ||
    (step === 2 && !!translation) ||
    (step === 3 && !!level && (level !== "unknown" || !!placementResult)) ||
    (step === 4 && goals.length > 0) ||
    step === 5;

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col px-5 pt-6 pb-8">
      <div className="flex items-center gap-3">
        {step > 0 ? (
          <button onClick={back} aria-label="Back" className="grid size-10 place-items-center rounded-full bg-white ring-1 ring-line">
            <ArrowLeft className="size-5" />
          </button>
        ) : (
          <Logo />
        )}
        {step > 0 && <ProgressBar value={step / (TOTAL - 1)} className="flex-1" tone="leaf" />}
        {step > 0 && <span className="text-sm font-extrabold text-muted">{step}/{TOTAL - 1}</span>}
      </div>

      <div key={step + (inPlacement ? `-q${qIndex}` : "")} className="flex flex-1 animate-rise flex-col pt-8">
        {step === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <Mascot mood="cheer" className="animate-float h-36" />
            <h1 className="mt-5 text-3xl font-black">Hi {name}! I&apos;m Pip 👋</h1>
            <p className="mt-2 mb-5 max-w-xs text-ink-soft">What language do you want to learn?</p>
            <div className="grid w-full grid-cols-2 gap-3">
              {LANG_LIST.map((l) => (
                <Option key={l.code} selected={target === l.code} onClick={() => setTarget(l.code)} className="py-5 text-center">
                  <div className="text-4xl">{l.flag}</div>
                  <div className="mt-1 text-lg font-black">{l.name}</div>
                  <div className="text-sm font-bold text-muted">{l.native}</div>
                </Option>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <>
            <h1 className="text-2xl font-black">What is your native language?</h1>
            <p className="mb-5 text-ink-soft">This helps us spot the mistakes people like you usually make.</p>
            <div className="grid grid-cols-2 gap-2.5">
              {NATIVE_LANGUAGES.map((l) => (
                <Option key={l} selected={native === l} onClick={() => setNative(l)}>
                  <span className="font-extrabold">{l}</span>
                </Option>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="text-2xl font-black">Which language do you want translations in?</h1>
            <p className="mb-5 text-ink-soft">You can change this later in settings.</p>
            <div className="space-y-2.5">
              {TRANSLATION_LANGUAGES.map((l) => (
                <Option key={l.code} selected={translation === l.code} onClick={() => setTranslation(l.code)}>
                  <span className="font-extrabold">{l.label}</span>
                </Option>
              ))}
            </div>
          </>
        )}

        {step === 3 && !inPlacement && (
          <>
            <h1 className="text-2xl font-black">How much {LANGS[target ?? "en"].name} do you know?</h1>
            <p className="mb-5 text-ink-soft">Be honest — there&apos;s no wrong answer.</p>
            {placementResult && (
              <div className="mb-4 rounded-3xl bg-leaf-50 p-4 ring-1 ring-leaf-200">
                <div className="font-black text-leaf-700">Your estimated level: {placementResult}</div>
                <div className="text-sm text-ink-soft">This is a quick estimate, not an official CEFR certification. You can change it anytime.</div>
              </div>
            )}
            <div className="space-y-2.5">
              {LEVEL_OPTIONS.filter((o) => target !== "fr" || (o.id !== "unknown" && o.id !== "C1")).map((o) => (
                <Option
                  key={o.id}
                  selected={level === o.id}
                  onClick={() => {
                    setLevel(o.id);
                    if (o.id !== "unknown") { setPlacement([]); setPlacementResult(null); }
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{o.emoji}</span>
                    <div>
                      <div className="font-extrabold">{o.title}</div>
                      <div className="text-sm text-ink-soft">{o.desc}</div>
                    </div>
                  </div>
                </Option>
              ))}
            </div>
          </>
        )}

        {inPlacement && (
          <>
            <div className="mb-2 text-sm font-extrabold text-grape-600">Placement test · {qIndex + 1} of {PLACEMENT_QUESTIONS.length}</div>
            <h1 className="text-2xl font-black">Choose the right word</h1>
            <p className="mt-6 mb-6 rounded-3xl bg-white p-5 text-xl font-bold shadow-soft ring-1 ring-line">{PLACEMENT_QUESTIONS[qIndex].q}</p>
            <div className="grid grid-cols-2 gap-2.5">
              {PLACEMENT_QUESTIONS[qIndex].options.map((opt, i) => (
                <button key={opt} onClick={() => answerPlacement(i)} className="rounded-3xl border-2 border-line bg-white p-4 font-extrabold transition hover:border-grape-400 active:scale-95">
                  {opt}
                </button>
              ))}
            </div>
            <button onClick={() => answerPlacement(-1)} className="mt-4 text-sm font-bold text-muted hover:text-ink">I don&apos;t know</button>
          </>
        )}

        {step === 4 && (
          <>
            <h1 className="text-2xl font-black">Why do you want to improve your English?</h1>
            <p className="mb-5 text-ink-soft">Pick as many as you like.</p>
            <div className="space-y-2.5">
              {GOALS.map((g) => (
                <Option key={g.id} selected={goals.includes(g.id)} onClick={() => setGoals((gs) => (gs.includes(g.id) ? gs.filter((x) => x !== g.id) : [...gs, g.id]))}>
                  <span className="mr-2 text-xl">{g.emoji}</span>
                  <span className="font-extrabold">{g.label}</span>
                </Option>
              ))}
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <h1 className="text-2xl font-black">How much time can you give each day?</h1>
            <p className="mb-5 text-ink-soft">Small and steady wins. We&apos;ll size your daily goal to fit.</p>
            <div className="grid grid-cols-2 gap-2.5">
              {TIME_OPTIONS.map((m) => (
                <Option key={m} selected={minutes === m} onClick={() => setMinutes(m)} className="flex-col">
                  <div className="text-2xl font-black">{m === 20 ? "20+" : m}</div>
                  <div className="text-sm font-bold text-muted">minutes / day</div>
                </Option>
              ))}
            </div>
          </>
        )}
      </div>

      {error && <p className="mb-3 rounded-xl bg-coral-100 px-3 py-2 text-sm font-bold text-coral-500">{error}</p>}
      {!inPlacement && (
        <div className="pt-6">
          {step < TOTAL - 1 ? (
            <Button size="lg" className="w-full" disabled={!canContinue} onClick={next}>
              {step === 0 ? "Let's go" : "Continue"} <ArrowRight className="size-5" />
            </Button>
          ) : (
            <Button size="lg" className="w-full" disabled={pending} onClick={finish}>
              {pending ? "Preparing your first day…" : "Start my VoiceDay"} <ArrowRight className="size-5" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
