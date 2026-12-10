import { NextResponse } from "next/server";
import { requireProfile } from "@/lib/data/auth";
import { processEntry } from "@/lib/data/diary-pipeline";
import { getPractice, transcriptOf } from "@/lib/data/practice";
import { todayIn } from "@/lib/dates";

export const maxDuration = 120;

/** Saves today's chat as a diary entry (feedback, mistakes for future reviews, memory) and completes the session. */
export async function POST() {
  const { supabase, profile } = await requireProfile();
  const session = await getPractice(supabase, profile.id, todayIn(profile.timezone));
  if (!session) return NextResponse.json({ error: "No session for today." }, { status: 404 });
  if (session.status === "completed") return NextResponse.json({ entryId: session.entry_id });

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
  if (entryId) await processEntry(supabase, entryId, profile); // errors are stored on the entry; the session still counts
  return NextResponse.json({ entryId });
}
