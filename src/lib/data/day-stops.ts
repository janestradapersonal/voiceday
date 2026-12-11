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
