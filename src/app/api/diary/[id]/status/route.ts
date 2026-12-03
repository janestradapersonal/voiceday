import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(_request: Request, ctx: RouteContext<"/api/diary/[id]/status">) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const { data } = await supabase.from("diary_entries").select("status, error_message").eq("id", id).maybeSingle();
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
