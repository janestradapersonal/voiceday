"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/data/auth";
import { AUDIO_BUCKET, PHOTO_BUCKET } from "@/lib/config";
import { GOALS, TRANSLATION_LANGUAGES } from "@/lib/types";

const levelEnum = z.enum(["A1", "A2", "B1", "B2", "C1"]);
const langEnum = z.enum(TRANSLATION_LANGUAGES.map((l) => l.code) as [string, ...string[]]);

const onboardingSchema = z.object({
  native_language: z.string().min(1).max(40),
  translation_language: langEnum,
  target_language: z.enum(["en", "fr"]),
  english_level: levelEnum.nullable(),
  french_level: levelEnum.nullable(),
  level_source: z.enum(["self", "placement"]),
  goals: z.array(z.enum(GOALS.map((g) => g.id) as [string, ...string[]])).min(1).max(5),
  daily_minutes: z.union([z.literal(5), z.literal(10), z.literal(15), z.literal(20)]),
  timezone: z.string().min(1).max(64),
});

export async function completeOnboarding(input: z.infer<typeof onboardingSchema>) {
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) return { error: "Some answers are missing." };
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("profiles")
    .update({ ...parsed.data, onboarded_at: new Date().toISOString() })
    .eq("id", user.id);
  if (error) return { error: "Could not save your preferences." };
  redirect("/home");
}

const settingsSchema = z.object({
  display_name: z.string().trim().min(1).max(40),
  native_language: z.string().min(1).max(40),
  translation_language: langEnum,
  english_level: levelEnum,
  french_level: levelEnum,
  goals: z.array(z.string()).min(1),
  daily_minutes: z.coerce.number().int().min(5).max(120),
  max_recording_seconds: z.coerce.number().int().min(60).max(600),
});

export async function updateSettings(_prev: unknown, formData: FormData) {
  const parsed = settingsSchema.safeParse({
    display_name: formData.get("display_name"),
    native_language: formData.get("native_language"),
    translation_language: formData.get("translation_language"),
    english_level: formData.get("english_level"),
    french_level: formData.get("french_level"),
    goals: formData.getAll("goals"),
    daily_minutes: formData.get("daily_minutes"),
    max_recording_seconds: formData.get("max_recording_seconds"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid settings", ok: false };
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("profiles")
    .update({ ...parsed.data, level_source: "self" })
    .eq("id", user.id);
  if (error) return { error: "Could not save settings.", ok: false };
  revalidatePath("/", "layout");
  return { ok: true, error: undefined };
}

/** Switch the language you're learning (English ↔ French). Everything else follows it. */
export async function setTargetLanguage(code: string) {
  const parsed = z.enum(["en", "fr"]).safeParse(code);
  if (!parsed.success) return { error: "Unknown language." };
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("profiles").update({ target_language: parsed.data }).eq("id", user.id);
  if (error) return { error: "Could not change the language." };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function updateTimezone(timezone: string) {
  if (!timezone || timezone.length > 64) return;
  const { supabase, user } = await requireUser();
  await supabase.from("profiles").update({ timezone }).eq("id", user.id);
}

export async function giveRecordingConsent() {
  const { supabase, user } = await requireUser();
  await supabase.from("profiles").update({ recording_consent_at: new Date().toISOString() }).eq("id", user.id);
  revalidatePath("/diary/record");
}

async function removeAllFiles(userId: string) {
  const { supabase } = await requireUser();
  for (const bucket of [AUDIO_BUCKET, PHOTO_BUCKET]) {
    // List and remove in pages of 100 (Storage API limit per call).
    for (;;) {
      const { data } = await supabase.storage.from(bucket).list(userId, { limit: 100 });
      if (!data?.length) break;
      const { error } = await supabase.storage.from(bucket).remove(data.map((f) => `${userId}/${f.name}`));
      if (error) throw error;
      if (data.length < 100) break;
    }
  }
}

export async function deleteAllDiaryData() {
  const { supabase, user } = await requireUser();
  await removeAllFiles(user.id);
  await Promise.all([
    supabase.from("diary_entries").delete().eq("user_id", user.id),
    supabase.from("day_photos").delete().eq("user_id", user.id),
    supabase.from("daily_checkins").delete().eq("user_id", user.id),
  ]);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteAccount() {
  const { supabase, user } = await requireUser();
  await removeAllFiles(user.id);
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { error: "Could not delete the account. Please try again." };
  await supabase.auth.signOut();
  redirect("/?deleted=1");
}
