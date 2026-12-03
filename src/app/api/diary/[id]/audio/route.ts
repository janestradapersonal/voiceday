import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { AUDIO_BUCKET } from "@/lib/config";

/** Short-lived signed URL for the caller's own recording (bucket is private). */
export async function GET(_request: Request, ctx: RouteContext<"/api/diary/[id]/audio">) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const { data: entry } = await supabase.from("diary_entries").select("audio_path").eq("id", id).maybeSingle();
  if (!entry?.audio_path) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { data, error } = await supabase.storage.from(AUDIO_BUCKET).createSignedUrl(entry.audio_path, 60 * 10);
  if (error || !data) return NextResponse.json({ error: "Could not load audio" }, { status: 500 });
  return NextResponse.json({ url: data.signedUrl }, { headers: { "Cache-Control": "no-store" } });
}
