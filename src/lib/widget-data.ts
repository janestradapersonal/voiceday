import "server-only";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { computeStreak, todayIn } from "@/lib/dates";

export type WidgetData = { name: string | null; streak: number; activeToday: boolean; stops: number; mood: "cheer" | "sad"; today: string };

/** Streak + whether today is done, for the widget token (?t=...). Never returns diary content. */
export async function widgetData(token: string): Promise<WidgetData | { error: "invalid_token" | "unavailable" }> {
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token)) return { error: "invalid_token" };
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const hash = createHash("sha256").update(token).digest("hex");
  const { data, error } = await supabase.rpc("widget_status", { p_token_hash: hash });
  if (error) return { error: "unavailable" };
  if (!data) return { error: "invalid_token" };
  const { name, timezone, dates, today_stops } = data as { name: string; timezone: string; dates: string[]; today_stops?: number };
  const today = todayIn(timezone || "Europe/Madrid");
  const active = new Set(dates);
  const activeToday = active.has(today);
  return { name: name || null, streak: computeStreak(active, today), activeToday, stops: activeToday ? 3 : Math.min(3, today_stops ?? 0), mood: activeToday ? "cheer" : "sad", today };
}
