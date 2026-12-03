import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { AuthShell } from "@/components/auth-shell";

export const metadata: Metadata = { title: "Create your account" };

export default function SignupPage() {
  return (
    <AuthShell title="Start your VoiceDay" subtitle="Create your private diary. It takes 30 seconds.">
      <AuthForm mode="signup" />
      <p className="mt-6 text-center text-xs font-semibold text-muted">
        We only ask for what we need: your name, email and learning preferences. Your recordings stay private.
      </p>
    </AuthShell>
  );
}
