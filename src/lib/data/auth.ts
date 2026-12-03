import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "../supabase/server";
import type { Profile } from "../types";

/** Current user + Supabase client, or redirect to login. Deduped per request. */
export const requireUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
});

/** Profile of the signed-in user. Redirects to onboarding if not completed. */
export const requireProfile = cache(async (opts?: { allowIncomplete?: boolean }) => {
  const { supabase, user } = await requireUser();
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>();
  if (!profile) redirect("/login?error=profile");
  if (!profile.onboarded_at && !opts?.allowIncomplete) redirect("/onboarding");
  return { supabase, user, profile };
});
