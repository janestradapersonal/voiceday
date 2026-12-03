import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { processEntry } from "@/lib/data/diary-pipeline";
import type { Profile } from "@/lib/types";

export const maxDuration = 300;

/** Runs transcription + AI analysis for one of the caller's entries. */
export async function POST(_request: Request, ctx: RouteContext<"/api/diary/[id]/process">) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>();
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  // RLS guarantees this only finds the caller's own entry.
  const { data: entry } = await supabase.from("diary_entries").select("id, status").eq("id", id).maybeSingle();
  if (!entry) return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  if (entry.status === "transcribing" || entry.status === "analyzing") {
    return NextResponse.json({ status: entry.status });
  }

  await processEntry(supabase, id, profile);
  const { data: after } = await supabase.from("diary_entries").select("status, error_message").eq("id", id).single();
  return NextResponse.json(after);
}
