"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireProfile } from "@/lib/data/auth";
import { addDays, todayIn } from "@/lib/dates";

const addSchema = z.object({
  title: z.string().trim().min(2, "Write a short challenge.").max(140, "Keep it under 140 characters."),
  when: z.enum(["today", "tomorrow"]),
  kind: z.enum(["life", "english"]).default("life"),
  source: z.enum(["manual", "diary", "suggested"]).default("manual"),
  sourceEntryId: z.string().uuid().nullish(),
});

function refresh() {
  revalidatePath("/home");
  revalidatePath("/progress");
  revalidatePath("/diary", "layout");
}

export async function addChallenge(input: z.input<typeof addSchema>) {
  const parsed = addSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid challenge" };
  const { supabase, profile } = await requireProfile();
  const today = todayIn(profile.timezone);
  const forDate = parsed.data.when === "today" ? today : addDays(today, 1);

  const { count } = await supabase
    .from("challenges")
    .select("id", { count: "exact", head: true })
    .eq("user_id", profile.id)
    .eq("for_date", forDate);
  if ((count ?? 0) >= 5) return { error: "You already have 5 challenges for that day. Keep it doable!" };

  const { error } = await supabase.from("challenges").insert({
    user_id: profile.id,
    title: parsed.data.title,
    for_date: forDate,
    kind: parsed.data.kind,
    source: parsed.data.source,
    source_entry_id: parsed.data.sourceEntryId ?? null,
  });
  if (error) return { error: "Could not save the challenge." };
  refresh();
  return { ok: true, forDate };
}

export async function setChallengeStatus(id: string, status: "pending" | "done" | "skipped") {
  if (!z.string().uuid().safeParse(id).success || !["pending", "done", "skipped"].includes(status)) return { error: "Invalid" };
  const { supabase } = await requireProfile();
  await supabase
    .from("challenges")
    .update({ status, completed_at: status === "done" ? new Date().toISOString() : null })
    .eq("id", id);
  refresh();
  return { ok: true };
}

export async function deleteChallenge(id: string) {
  if (!z.string().uuid().safeParse(id).success) return { error: "Invalid" };
  const { supabase } = await requireProfile();
  await supabase.from("challenges").delete().eq("id", id);
  refresh();
  return { ok: true };
}
