"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/data/auth";

/** Creates (or replaces) the user's secret widget token. The plain token is returned once and never stored. */
export async function createWidgetToken() {
  const { supabase, user } = await requireUser();
  const token = randomBytes(32).toString("base64url");
  const token_hash = createHash("sha256").update(token).digest("hex");
  const { error } = await supabase.from("widget_tokens").upsert({ user_id: user.id, token_hash, created_at: new Date().toISOString(), last_used_at: null });
  if (error) return { error: "Could not create the widget key. Please try again." };
  revalidatePath("/settings");
  return { token };
}

export async function deleteWidgetToken() {
  const { supabase, user } = await requireUser();
  await supabase.from("widget_tokens").delete().eq("user_id", user.id);
  revalidatePath("/settings");
  return { ok: true };
}
