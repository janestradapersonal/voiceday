import { NextResponse } from "next/server";
import { requireProfile } from "@/lib/data/auth";
import { processEntry } from "@/lib/data/diary-pipeline";
import { getPractice, PRACTICE_PLAN, transcriptOf } from "@/lib/data/practice";
import { todayIn } from "@/lib/dates";
import { logStop } from "@/lib/data/day-stops";
import { speakStopId } from "@/lib/content/vocab";

export const maxDuration = 120;

/** Saves today's chat as a diary entry (feedback, mistakes for future reviews, memory) and completes the session. */
export async function POST() {
  const { supabase, profile } = await requireProfile();
  const session = await getPractice(supabase, profile.id, todayIn(profile.timezone));
  if (!session) return NextResponse.json({ error: "No session for today." }, { status: 404 });
  if (session.status === "completed") return NextResponse.json({ entryId: session.entry_id });
  // The speaking stop needs at least 3 answers to Pip.
  const answers = session.conversation.filter((t) => t.role === "user").length;
  if (answers < PRACTICE_PLAN.minAnswers || session.speaking_seconds < PRACTICE_PLAN.speakSeconds) {
    return NextResponse.json({ error: `Keep going: at least ${PRACTICE_PLAN.minAnswers} answers and 1 minute of you speaking.` }, { status: 409 });
  }

  const userWords = session.conversation.filter((t) => t.role === "user").map((t) => t.text).join(" ");
  let entryId: string | null = null;
  if (userWords.trim()) {
    const { data: entry, error } = await supabase
      .from("diary_entries")
      .insert({
        user_id: profile.id,
        entry_date: session.session_date,
        input_type: "conversation",
        language: session.language ?? "en",
        transcript: transcriptOf(session),
        word_count: userWords.split(/\s+/).filter(Boolean).length,
        duration_seconds: session.speaking_seconds,
        status: "uploaded",
      })
      .select("id")
      .single();
    if (error || !entry) return NextResponse.json({ error: "Could not save today's chat." }, { status: 500 });
    entryId = entry.id;
  }

  await supabase.from("practice_sessions").update({ status: "completed", completed_at: new Date().toISOString(), entry_id: entryId }).eq("id", session.id);
  // 🎙️ Speak stop done: for today's 3 stops and for the lesson's stop on the path.
  await logStop(supabase, profile, "speak", session.lesson_id ?? "chat");
  if (session.lesson_id) {
    const now = new Date().toISOString();
    await supabase.from("lesson_progress").upsert({ user_id: profile.id, lesson_id: speakStopId(session.lesson_id), stars: 3, best_score: answers, total: answers, attempts: 1, completed_at: now, updated_at: now });
  }
  if (entryId) await processEntry(supabase, entryId, profile); // errors are stored on the entry; the session still counts
  return NextResponse.json({ entryId });
}
