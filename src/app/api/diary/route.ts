import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { AUDIO_BUCKET, MAX_AUDIO_BYTES, RECORDING_LIMITS } from "@/lib/config";
import { todayIn } from "@/lib/dates";
import type { Profile } from "@/lib/types";

const EXT: Record<string, string> = {
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/aac": "aac",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
};

/** Upload a diary recording. Creates the entry; AI processing is a separate call. */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>();
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  if (!profile.recording_consent_at) {
    return NextResponse.json({ error: "Please accept the recording consent first." }, { status: 403 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  }
  const audio = form.get("audio");
  const duration = Math.round(Number(form.get("duration") ?? 0));
  if (!(audio instanceof Blob) || audio.size === 0) {
    return NextResponse.json({ error: "The recording is empty." }, { status: 400 });
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    return NextResponse.json({ error: "The recording is too large (max 25 MB)." }, { status: 413 });
  }
  if (!Number.isFinite(duration) || duration < RECORDING_LIMITS.min) {
    return NextResponse.json({ error: `Recordings must be at least ${RECORDING_LIMITS.min} seconds long.` }, { status: 400 });
  }
  const maxSeconds = Math.min(profile.max_recording_seconds, 600);
  if (duration > maxSeconds + 5) {
    return NextResponse.json({ error: "The recording is longer than your limit." }, { status: 400 });
  }
  const mime = (audio.type || "audio/webm").split(";")[0];
  const ext = EXT[mime];
  if (!ext) return NextResponse.json({ error: `Unsupported audio format (${mime}).` }, { status: 415 });

  const entryDate = todayIn(profile.timezone);
  const { data: entry, error: insertError } = await supabase
    .from("diary_entries")
    .insert({
      user_id: user.id,
      entry_date: entryDate,
      language: profile.target_language ?? "en",
      duration_seconds: duration,
      audio_mime: mime,
      audio_bytes: audio.size,
      status: "uploaded",
    })
    .select("id")
    .single();
  if (insertError || !entry) {
    return NextResponse.json({ error: "Could not create the diary entry." }, { status: 500 });
  }

  const path = `${user.id}/${entry.id}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from(AUDIO_BUCKET)
    .upload(path, audio, { contentType: mime, upsert: false });
  if (uploadError) {
    await supabase.from("diary_entries").delete().eq("id", entry.id);
    return NextResponse.json({ error: "Could not store the recording. Please try again." }, { status: 500 });
  }
  await supabase.from("diary_entries").update({ audio_path: path }).eq("id", entry.id);

  return NextResponse.json({ id: entry.id });
}
