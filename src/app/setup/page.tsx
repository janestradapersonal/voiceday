import { CheckCircle2, CircleDashed } from "lucide-react";
import { Logo, Mascot } from "@/components/brand";
import { isAIConfigured, isSupabaseConfigured } from "@/lib/config";

export const metadata = { title: "Setup" };
export const dynamic = "force-dynamic";

/** Shown when required environment variables are missing. Lists what to configure. */
export default function SetupPage() {
  const checks = [
    { ok: isSupabaseConfigured(), label: "Supabase (auth, database, private storage)", env: "NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY", required: true },
    { ok: isAIConfigured(), label: "AI (transcription, feedback, daily lessons) — Groq is free", env: "GROQ_API_KEY or OPENAI_API_KEY", required: false },
  ];
  return (
    <div className="mx-auto max-w-2xl px-5 py-12">
      <Logo withTagline />
      <div className="mt-8 flex items-center gap-4 rounded-4xl bg-white p-6 shadow-soft ring-1 ring-line">
        <Mascot mood="listening" className="h-24" />
        <div>
          <h1 className="text-2xl font-black">Let&apos;s finish setting up VoiceDay</h1>
          <p className="text-ink-soft">Add your credentials to <code className="rounded bg-cream-2 px-1.5">.env.local</code> and restart the dev server.</p>
        </div>
      </div>
      <ul className="mt-6 space-y-3">
        {checks.map((c) => (
          <li key={c.label} className="flex gap-3 rounded-3xl bg-white p-4 ring-1 ring-line">
            {c.ok ? <CheckCircle2 className="size-6 shrink-0 text-leaf-500" /> : <CircleDashed className="size-6 shrink-0 text-sun-500" />}
            <div>
              <div className="font-extrabold">{c.label} {!c.required && <span className="text-xs font-bold text-muted">(optional, but needed for AI features)</span>}</div>
              <code className="text-xs text-ink-soft">{c.env}</code>
            </div>
          </li>
        ))}
      </ul>
      <ol className="mt-8 list-decimal space-y-2 pl-5 text-ink-soft">
        <li>Create a project at <b>supabase.com</b>, then copy the URL and anon key from Project Settings → API.</li>
        <li>Open the SQL editor and run <code className="rounded bg-cream-2 px-1.5">supabase/migrations/0001_init.sql</code>.</li>
        <li>Copy <code className="rounded bg-cream-2 px-1.5">.env.example</code> to <code className="rounded bg-cream-2 px-1.5">.env.local</code> and fill in the values.</li>
        <li>Restart <code className="rounded bg-cream-2 px-1.5">npm run dev</code>.</li>
      </ol>
    </div>
  );
}
