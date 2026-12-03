import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { AuthShell } from "@/components/auth-shell";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, error } = await searchParams;
  return (
    <AuthShell title="Welcome back 👋" subtitle="Ready to tell today's story?">
      {error === "confirm" && (
        <p className="mb-4 rounded-xl bg-coral-100 px-3 py-2 text-sm font-bold text-coral-500">That confirmation link is invalid or has expired. Try logging in or sign up again.</p>
      )}
      <AuthForm mode="login" next={typeof next === "string" ? next : undefined} />
    </AuthShell>
  );
}
