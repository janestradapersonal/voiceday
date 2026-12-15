import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { todayIn } from "../dates";
import type { Profile } from "../types";

/** A day = 3 stops on the Learn path, in any order. */
export type StopKind = "theory" | "speak" | "vocab";
export const STOP_KINDS: StopKind[] = ["theory", "speak", "vocab"];

/** Records that a stop was done today (once per item). */
export async function logStop(supabase: SupabaseClient, profile: Pick<Profile, "id" | "timezone">, kind: StopKind, itemId: string) {
  await supabase
    .from("stop_log")
    .upsert({ user_id: profile.id, day: todayIn(profile.timezone), kind, item_id: itemId }, { onConflict: "user_id,day,kind,item_id", ignoreDuplicates: true });
}

/** Which of today's 3 stops are done. */
export async function getTodayStops(supabase: SupabaseClient, profile: Pick<Profile, "id" | "timezone">) {
  const { data } = await supabase.from("stop_log").select("kind").eq("user_id", profile.id).eq("day", todayIn(profile.timezone));
  const kinds = new Set((data ?? []).map((r) => r.kind as StopKind));
  return { theory: kinds.has("theory"), speak: kinds.has("speak"), vocab: kinds.has("vocab"), count: kinds.size };
}

export type ChainLink = { href: string; label: string; dayDone: boolean };

/**
 * The 3 stops in a chain — 📖 theory → 🔤 vocabulary → 🎙️ speak — so after finishing one you go
 * straight to the next one you're missing today (assuming `current` is done now).
 */
export async function nextInChain(
  supabase: SupabaseClient,
  profile: Pick<Profile, "id" | "timezone">,
  current: StopKind,
  lessonId: string,
  nextLesson: { id: string; title: string; emoji: string } | null,
): Promise<ChainLink> {
  const [today, { data: chat }] = await Promise.all([
    getTodayStops(supabase, profile),
    supabase.from("practice_sessions").select("status").eq("user_id", profile.id).eq("session_date", todayIn(profile.timezone)).maybeSingle(),
  ]);
  const done = { theory: today.theory, vocab: today.vocab, speak: today.speak || chat?.status === "completed", [current]: true };
  const order: StopKind[] = ["theory", "vocab", "speak"];
  const start = order.indexOf(current);
  for (let k = 1; k < 3; k++) {
    const kind = order[(start + k) % 3];
    if (done[kind]) continue;
    if (kind === "vocab") return { href: `/learn/words/${lessonId}`, label: "Next: vocabulary 🔤", dayDone: false };
    if (kind === "speak") return { href: `/learn/speak/${lessonId}`, label: "Next: speak with Pip 🎙️", dayDone: false };
    if (nextLesson) return { href: `/learn/lessons/${nextLesson.id}`, label: `Next: theory 📖 ${nextLesson.title}`, dayDone: false };
    return { href: "/learn#next", label: "Next: theory 📖", dayDone: false };
  }
  return { href: "/home", label: "Day done! See your streak 🔥", dayDone: true };
}
