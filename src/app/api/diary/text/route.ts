import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { todayIn } from "@/lib/dates";
import type { Profile } from "@/lib/types";

const body = z.object({ text: z.string().trim().min(20, "Write at least a couple of sentences (20+ characters).").max(6000, "That's a bit long — keep it under 6000 characters.") });

/** Creates a written diary entry. AI processing is a separate call, like for audio. */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid text" }, { status: 400 });

  const { data: profile } = await supabase.from("profiles").select("timezone, target_language").eq("id", user.id).single<Pick<Profile, "timezone" | "target_language">>();
  const text = parsed.data.text;
  const { data: entry, error } = await supabase
    .from("diary_entries")
    .insert({
      user_id: user.id,
      entry_date: todayIn(profile?.timezone ?? "UTC"),
      input_type: "text",
      language: profile?.target_language ?? "en",
      transcript: text,
      word_count: text.split(/\s+/).filter(Boolean).length,
      duration_seconds: 0,
      status: "uploaded",
    })
    .select("id")
    .single();
  if (error || !entry) return NextResponse.json({ error: "Could not save your entry." }, { status: 500 });
  return NextResponse.json({ id: entry.id });
}
