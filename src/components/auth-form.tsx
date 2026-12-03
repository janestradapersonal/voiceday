"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp, type AuthState } from "@/app/actions/auth";
import { Button } from "./ui";

const inputClass =
  "h-12 w-full rounded-2xl border-2 border-line bg-white px-4 font-semibold text-ink outline-none transition placeholder:text-muted focus:border-sun-400 focus:ring-4 focus:ring-sun-100";

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? signIn : signUp, undefined);

  if (state?.message) {
    return (
      <div className="rounded-3xl bg-leaf-50 p-5 text-center ring-1 ring-leaf-200">
        <div className="text-3xl">📬</div>
        <p className="mt-2 font-bold text-leaf-700">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-3">
      {next && <input type="hidden" name="next" value={next} />}
      {mode === "signup" && (
        <label className="block">
          <span className="mb-1 block text-sm font-extrabold text-ink-soft">Your first name</span>
          <input name="name" defaultValue={state?.values?.name} required maxLength={40} autoComplete="given-name" className={inputClass} placeholder="Alex" />
        </label>
      )}
      <label className="block">
        <span className="mb-1 block text-sm font-extrabold text-ink-soft">Email</span>
        <input name="email" defaultValue={state?.values?.email} type="email" required autoComplete="email" className={inputClass} placeholder="you@example.com" />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-extrabold text-ink-soft">Password</span>
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          className={inputClass}
          placeholder="At least 8 characters"
        />
      </label>
      {state?.error && <p className="rounded-xl bg-coral-100 px-3 py-2 text-sm font-bold text-coral-500" role="alert">{state.error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "One moment…" : mode === "login" ? "Log in" : "Create my account"}
      </Button>
      <p className="pt-2 text-center text-sm font-semibold text-ink-soft">
        {mode === "login" ? (
          <>New here? <Link href="/signup" className="font-extrabold text-sun-600 hover:underline">Create an account</Link></>
        ) : (
          <>Already have an account? <Link href="/login" className="font-extrabold text-sun-600 hover:underline">Log in</Link></>
        )}
      </p>
    </form>
  );
}
