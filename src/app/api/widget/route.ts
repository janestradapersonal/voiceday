import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { computeStreak, todayIn } from "@/lib/dates";

const noStore = { "Cache-Control": "no-store" };

/**
 * Data for the home-screen widget (Scriptable on iPhone). Authenticated by the
 * user's secret widget token (?t=...), not by a session. Returns only the
 * streak, whether today is done and the first name — never diary content.
 */
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("t") ?? "";
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token)) return NextResponse.json({ error: "invalid_token" }, { status: 401, headers: noStore });

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const hash = createHash("sha256").update(token).digest("hex");
  const { data, error } = await supabase.rpc("widget_status", { p_token_hash: hash });
  if (error) return NextResponse.json({ error: "unavailable" }, { status: 503, headers: noStore });
  if (!data) return NextResponse.json({ error: "invalid_token" }, { status: 401, headers: noStore });

  const { name, timezone, dates } = data as { name: string; timezone: string; dates: string[] };
  const today = todayIn(timezone || "Europe/Madrid");
  const active = new Set(dates);
  const activeToday = active.has(today);
  return NextResponse.json(
    { name: name || null, streak: computeStreak(active, today), activeToday, mood: activeToday ? "cheer" : "sad", today },
    { headers: noStore },
  );
}
