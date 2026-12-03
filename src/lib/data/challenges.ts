import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { addDays } from "../dates";
import type { Challenge } from "../types";

/**
 * Challenges relevant today: today's, still-pending ones from the last 3 days
 * (shown as "from yesterday"), and the ones already planned for tomorrow.
 */
export async function getChallenges(supabase: SupabaseClient, userId: string, today: string) {
  const { data } = await supabase
    .from("challenges")
    .select("*")
    .eq("user_id", userId)
    .gte("for_date", addDays(today, -3))
    .lte("for_date", addDays(today, 1))
    .order("created_at", { ascending: true });
  const all = (data ?? []) as Challenge[];
  const current = all.filter((c) => c.for_date === today || (c.for_date < today && c.status === "pending"));
  const tomorrow = all.filter((c) => c.for_date === addDays(today, 1));
  return { current, tomorrow };
}
