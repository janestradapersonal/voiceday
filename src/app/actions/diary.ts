"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireProfile } from "@/lib/data/auth";
import { AUDIO_BUCKET } from "@/lib/config";

export async function renameEntry(entryId: string, title: string) {
  const t = z.string().trim().min(1).max(80).safeParse(title);
  if (!t.success) return { error: "Title must be 1–80 characters." };
  const { supabase } = await requireProfile();
  await supabase.from("diary_entries").update({ title: t.data }).eq("id", entryId);
  revalidatePath(`/diary/${entryId}`);
  revalidatePath("/diary");
  return { ok: true };
}

/** Deletes the entry, its AI data (cascade) and the audio file. */
export async function deleteEntry(entryId: string) {
  const { supabase } = await requireProfile();
  const { data: entry } = await supabase.from("diary_entries").select("audio_path").eq("id", entryId).maybeSingle();
  if (!entry) return { error: "Not found" };
  if (entry.audio_path) {
    const { error } = await supabase.storage.from(AUDIO_BUCKET).remove([entry.audio_path]);
    if (error) return { error: "Could not delete the audio file. Please try again." };
  }
  await supabase.from("diary_entries").delete().eq("id", entryId);
  revalidatePath("/diary");
  revalidatePath("/home");
  revalidatePath("/progress");
  redirect("/diary?deleted=1");
}
