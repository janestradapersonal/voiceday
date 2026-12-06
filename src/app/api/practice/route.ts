import { NextResponse } from "next/server";
import { requireProfile } from "@/lib/data/auth";
import { startPractice } from "@/lib/data/practice";
import { getStats } from "@/lib/data/stats";

export const maxDuration = 60;

/** Starts (or resumes) today's 3-minute session. */
export async function POST() {
  const { supabase, profile } = await requireProfile();
  const stats = await getStats(supabase, profile);
  try {
    const session = await startPractice(supabase, profile, stats.today, stats.streak);
    return NextResponse.json(session, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[practice] start failed", err);
    return NextResponse.json({ error: "Could not prepare today's session. Please try again." }, { status: 500 });
  }
}
