import { NextResponse } from "next/server";
import { requireProfile } from "@/lib/data/auth";
import { startPractice } from "@/lib/data/practice";
import { todayIn } from "@/lib/dates";

export const maxDuration = 60;

/** Starts (or resumes) today's speaking stop. Body: { lessonId } — the lesson whose stop you opened. */
export async function POST(request: Request) {
  const { supabase, profile } = await requireProfile();
  const body = (await request.json().catch(() => ({}))) as { lessonId?: string };
  try {
    const session = await startPractice(supabase, profile, todayIn(profile.timezone), typeof body.lessonId === "string" ? body.lessonId : null);
    return NextResponse.json(session, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[practice] start failed", err);
    return NextResponse.json({ error: "Could not prepare today's chat. Please try again." }, { status: 500 });
  }
}
