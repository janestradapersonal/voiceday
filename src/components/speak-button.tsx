"use client";

import clsx from "clsx";
import { Volume2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** Pronunciation using the browser's built-in English speech synthesis. */
export function SpeakButton({ text, className, label = "Listen", rate = 0.9 }: { text: string; className?: string; label?: string; rate?: number }) {
  const supported = useSyncExternalStore(noopSubscribe, () => "speechSynthesis" in window, () => false);
  const [speaking, setSpeaking] = useState(false);

  if (!supported) return null;

  function speak() {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = rate;
    const voices = synth.getVoices();
    const voice = voices.find((v) => /en-(US|GB)/.test(v.lang) && /natural|google|samantha|daniel/i.test(v.name)) ?? voices.find((v) => v.lang.startsWith("en"));
    if (voice) u.voice = voice;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.speak(u);
  }

  return (
    <button
      type="button"
      onClick={speak}
      aria-label={`${label}: ${text}`}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-sm font-extrabold text-ink shadow-soft ring-1 ring-line transition hover:scale-105 active:scale-95",
        speaking && "ring-2 ring-sun-400",
        className,
      )}
    >
      <Volume2 className={clsx("size-4", speaking && "animate-pulse text-sun-500")} />
      {label}
    </button>
  );
}
