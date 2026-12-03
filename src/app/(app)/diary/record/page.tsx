import { requireProfile } from "@/lib/data/auth";
import { ensureDailySession } from "@/lib/data/daily";
import { addDays, todayIn } from "@/lib/dates";
import { isAIConfigured, RECORDING_LIMITS } from "@/lib/config";
import { Recorder } from "./recorder";

export const metadata = { title: "Record today" };

export default async function RecordPage() {
  const { supabase, profile } = await requireProfile();
  const session = await ensureDailySession(supabase, profile);
  const { data: yesterday } = await supabase
    .from("daily_sessions")
    .select("expression, word")
    .eq("user_id", profile.id)
    .eq("session_date", addDays(todayIn(profile.timezone), -1))
    .maybeSingle();

  const prompts = [
    { kind: "today", text: `Try using today's word: “${session.word.term}”` },
    { kind: "today", text: `Can you fit in “${session.expression.term}”?` },
    ...(yesterday?.expression?.term ? [{ kind: "yesterday", text: `Yesterday you learned “${yesterday.expression.term}”. Can you use it today?` }] : []),
  ];

  return (
    <Recorder
      hasConsent={!!profile.recording_consent_at}
      aiConfigured={isAIConfigured()}
      maxSeconds={Math.min(profile.max_recording_seconds, RECORDING_LIMITS.max)}
      minSeconds={RECORDING_LIMITS.min}
      suggestedSeconds={RECORDING_LIMITS.suggested}
      prompts={prompts}
      terms={[session.word.term, session.expression.term]}
    />
  );
}
