"use client";

import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setTargetLanguage } from "@/app/actions/profile";
import { LANG_LIST, type LangCode } from "@/lib/languages";

/** Pick the language you're learning. The whole app (course, Pip, corrections) follows it. */
export function LanguageSwitch({ current, compact }: { current: LangCode; compact?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className={clsx("grid grid-cols-2 gap-2", pending && "opacity-60")}>
      {LANG_LIST.map((l) => (
        <button
          key={l.code}
          type="button"
          disabled={pending || l.code === current}
          onClick={() => start(async () => { await setTargetLanguage(l.code); router.refresh(); })}
          className={clsx(
            "flex items-center justify-center gap-2 rounded-2xl font-extrabold ring-1 transition",
            compact ? "px-3 py-1.5 text-sm" : "px-4 py-3",
            l.code === current ? "bg-grape-500 text-white ring-grape-500" : "bg-white text-ink-soft ring-line hover:bg-cream-2",
          )}
        >
          <span className={compact ? "text-base" : "text-xl"}>{l.flag}</span> {l.name}
        </button>
      ))}
    </div>
  );
}
