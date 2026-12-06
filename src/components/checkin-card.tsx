"use client";

import { ArrowRight, HeartHandshake, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { DailyCheckin } from "@/lib/types";
import { Mascot } from "./brand";
import { SpeakButton } from "./speak-button";

/** Pip's daily check-in: a friend/tutor message built from what you told your diary. Loaded after the page so Home stays fast. */
export function CheckinCard({ activeToday }: { activeToday: boolean }) {
  const [checkin, setCheckin] = useState<DailyCheckin | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    fetch("/api/checkin")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((c: DailyCheckin) => alive && setCheckin(c))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [attempt]);

  return (
    <section className="relative overflow-hidden rounded-5xl bg-white p-5 shadow-soft ring-1 ring-line sm:p-6">
      <div className="absolute -top-12 -right-12 size-40 rounded-full bg-grape-50" />
      <div className="relative flex gap-4">
        <Mascot mood={activeToday ? "cheer" : checkin?.needs_support ? "listening" : "happy"} className="h-20 sm:h-24" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-extrabold text-grape-600 uppercase">Pip&apos;s message for you</div>
            {checkin && <SpeakButton text={checkin.message} rate={0.95} />}
          </div>
          {checkin ? (
            <p className="mt-1 text-[17px] leading-relaxed font-bold text-ink">{checkin.message}</p>
          ) : failed ? (
            <div className="mt-1 flex items-center gap-3 text-sm font-semibold text-ink-soft">
              Pip couldn&apos;t write today&apos;s message.
              <button
                onClick={() => {
                  setFailed(false);
                  setAttempt((a) => a + 1);
                }}
                className="inline-flex items-center gap-1 font-extrabold text-grape-600"
              >
                <RefreshCw className="size-4" /> Try again
              </button>
            </div>
          ) : (
            <div className="mt-2 space-y-2" aria-label="Pip is writing your message">
              <div className="h-4 w-11/12 animate-pulse rounded-full bg-cream-2" />
              <div className="h-4 w-9/12 animate-pulse rounded-full bg-cream-2" />
              <div className="h-4 w-7/12 animate-pulse rounded-full bg-cream-2" />
            </div>
          )}
        </div>
      </div>

      {checkin?.needs_support && (
        <div className="relative mt-4 flex gap-3 rounded-2xl bg-coral-100/60 p-3.5 text-sm font-semibold text-ink ring-1 ring-coral-400/30">
          <HeartHandshake className="size-5 shrink-0 text-coral-500" />
          <p>
            It sounds like things have been heavy lately. Talking to someone you trust, or to a professional, can really help. In Spain you can call{" "}
            <a href="tel:024" className="font-black underline">024</a> any time — it&apos;s free and confidential. In an emergency, call 112.
          </p>
        </div>
      )}

      {checkin && checkin.questions.length > 0 && (
        <div className="relative mt-4">
          <div className="mb-2 text-xs font-extrabold text-muted uppercase">Tell me in today&apos;s diary</div>
          <ul className="space-y-2">
            {checkin.questions.map((q) => (
              <li key={q}>
                <Link
                  href={`/diary/record?mode=write&q=${encodeURIComponent(q)}`}
                  className="flex items-center gap-3 rounded-2xl bg-grape-50 px-3.5 py-2.5 font-bold text-grape-700 ring-1 ring-grape-100 transition hover:bg-grape-100"
                >
                  <span className="min-w-0 flex-1">{q}</span>
                  <ArrowRight className="size-4 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
