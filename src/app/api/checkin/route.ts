import { NextResponse } from "next/server";
import { requireProfile } from "@/lib/data/auth";
import { ensureCheckin } from "@/lib/data/checkin";
import { getStats } from "@/lib/data/stats";

export const maxDuration = 60;

/** Today's check-in from Pip (generated once per day from the diary memory). */
export async function GET() {
  const { supabase, profile } = await requireProfile();
  const stats = await getStats(supabase, profile);
  const checkin = await ensureCheckin(supabase, profile, stats.today, stats.streak);
  return NextResponse.json(checkin);
}
