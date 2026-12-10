"use server";

import { requireUser } from "@/lib/data/auth";

type Sub = { endpoint: string; keys: { p256dh: string; auth: string } };

/** Saves this device's push subscription so it can get the evening reminder. */
export async function savePushSubscription(sub: Sub) {
  const { supabase, user } = await requireUser();
  if (!sub?.endpoint?.startsWith("https://") || !sub.keys?.p256dh || !sub.keys?.auth) return { error: "Invalid subscription" };
  await supabase.from("push_subscriptions").delete().eq("user_id", user.id).eq("endpoint", sub.endpoint);
  const { error } = await supabase.from("push_subscriptions").insert({ user_id: user.id, endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth });
  return error ? { error: "Could not turn on reminders. Please try again." } : { ok: true };
}

export async function deletePushSubscription(endpoint: string) {
  const { supabase, user } = await requireUser();
  await supabase.from("push_subscriptions").delete().eq("user_id", user.id).eq("endpoint", endpoint);
  return { ok: true };
}
