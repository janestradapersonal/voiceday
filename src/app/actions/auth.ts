"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; message?: string; values?: { email?: string; name?: string } } | undefined;

function friendly(message: string) {
  if (/fetch failed|network|ECONNREFUSED|ENOTFOUND/i.test(message)) {
    return "We can't reach the server right now. Please check your connection and try again.";
  }
  if (/already registered/i.test(message)) return "This email already has an account. Try logging in.";
  return message;
}

const credentials = z.object({
  email: z.string().trim().email("Please enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

function safeNext(next: FormDataEntryValue | null) {
  const n = typeof next === "string" ? next : "";
  return n.startsWith("/") && !n.startsWith("//") ? n : "/home";
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const values = { email: String(formData.get("email") ?? "") };
  const parsed = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0].message, values };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    const msg =
      error.message === "Email not confirmed"
        ? "Please confirm your email first — check your inbox."
        : error.status === 400
          ? "Wrong email or password."
          : friendly(error.message);
    return { error: msg, values };
  }
  redirect(safeNext(formData.get("next")));
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const values = { email: String(formData.get("email") ?? ""), name: String(formData.get("name") ?? "") };
  const parsed = credentials
    .extend({ name: z.string().trim().min(1, "Tell us your name.").max(40) })
    .safeParse({ email: formData.get("email"), password: formData.get("password"), name: formData.get("name") });
  if (!parsed.success) return { error: parsed.error.issues[0].message, values };

  const h = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.name },
      emailRedirectTo: `${origin}/auth/callback?next=/onboarding`,
    },
  });
  if (error) return { error: friendly(error.message), values };
  if (!data.session) {
    return { message: "Almost there! We sent you a confirmation email. Open it to activate your account." };
  }
  redirect("/onboarding");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
