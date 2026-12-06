import clsx from "clsx";
import { Mic, PenLine } from "lucide-react";
import Link from "next/link";
import { requireProfile } from "@/lib/data/auth";
import { getChallenges } from "@/lib/data/challenges";
import { ensureDailySession } from "@/lib/data/daily";
import { addDays, todayIn } from "@/lib/dates";
import { isAIConfigured, RECORDING_LIMITS } from "@/lib/config";
import { Recorder } from "./recorder";
import { Writer } from "./writer";

export const metadata = { title: "Today's diary" };

export default async function RecordPage({ searchParams }: PageProps<"/diary/record">) {
  const { mode: modeParam, q } = await searchParams;
  const question = typeof q === "string" ? q.slice(0, 200) : null;
  const mode = modeParam === "write" ? "write" : "speak";
  const { supabase, profile } = await requireProfile();
  const today = todayIn(profile.timezone);
  const [session, { data: yesterday }, challenges, { data: checkin }] = await Promise.all([
    ensureDailySession(supabase, profile),
    supabase.from("daily_sessions").select("expression, word").eq("user_id", profile.id).eq("session_date", addDays(today, -1)).maybeSingle(),
    getChallenges(supabase, profile.id, today),
    supabase.from("daily_checkins").select("questions").eq("user_id", profile.id).eq("checkin_date", today).maybeSingle<{ questions: string[] }>(),
  ]);
  const pipQuestions = [...new Set([...(question ? [question] : []), ...(checkin?.questions ?? [])])].slice(0, 3);

  const prompts = [
    ...pipQuestions.map((text) => ({ kind: "pip", text: `Pip asks: ${text}` })),
    ...challenges.current.filter((c) => c.status === "pending").slice(0, 2).map((c) => ({ kind: "challenge", text: `Your challenge: “${c.title}”. How did it go?` })),
    { kind: "today", text: `Try using today's word: “${session.word.term}”` },
    { kind: "today", text: `Can you fit in “${session.expression.term}”?` },
    ...(yesterday?.expression?.term ? [{ kind: "yesterday", text: `Yesterday you learned “${yesterday.expression.term}”. Can you use it today?` }] : []),
  ];

  const tab = (m: "speak" | "write", label: string, Icon: typeof Mic) => (
    <Link
      href={`/diary/record?${new URLSearchParams({ ...(m === "write" ? { mode: "write" } : {}), ...(question ? { q: question } : {}) })}`}
      replace
      className={clsx(
        "flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-black transition",
        mode === m ? "bg-white text-ink shadow-soft" : "text-ink-soft hover:text-ink",
      )}
      aria-current={mode === m ? "page" : undefined}
    >
      <Icon className="size-4" /> {label}
    </Link>
  );

  return (
    <div>
      <div className="mx-auto mb-6 flex max-w-xs rounded-full bg-cream-2 p-1 ring-1 ring-line">
        {tab("speak", "Speak", Mic)}
        {tab("write", "Write", PenLine)}
      </div>
      {mode === "speak" ? (
        <Recorder
          hasConsent={!!profile.recording_consent_at}
          aiConfigured={isAIConfigured()}
          maxSeconds={Math.min(profile.max_recording_seconds, RECORDING_LIMITS.max)}
          minSeconds={RECORDING_LIMITS.min}
          suggestedSeconds={RECORDING_LIMITS.suggested}
          prompts={prompts}
        />
      ) : (
        <Writer aiConfigured={isAIConfigured()} prompts={prompts} terms={[session.word.term, session.expression.term]} today={today} />
      )}
    </div>
  );
}
