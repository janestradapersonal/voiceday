import { PageHeader } from "@/components/ui";
import { requireProfile } from "@/lib/data/auth";
import { isAIConfigured } from "@/lib/config";
import { SettingsForm, DangerZone } from "./settings-client";
import { signOut } from "@/app/actions/auth";
import { LogOut } from "lucide-react";
import { StreakBadgeSetting } from "@/components/pwa";
import { WidgetSetup } from "@/components/widget-setup";
import { ReminderToggle } from "@/components/reminder-toggle";
import { LanguageSwitch } from "@/components/language-switch";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { supabase, profile, user } = await requireProfile();
  const { data: widget } = await supabase.from("widget_tokens").select("last_used_at").eq("user_id", user.id).maybeSingle();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Settings" subtitle={user.email ?? undefined} />
      <div className="rounded-4xl bg-white p-5 shadow-soft ring-1 ring-line">
        <h2 className="mb-1 text-lg font-black">I&apos;m learning</h2>
        <p className="mb-3 text-ink-soft">Your course, Pip, the audio, your notes and your diary all switch to this language.</p>
        <LanguageSwitch current={profile.target_language ?? "en"} />
      </div>
      <SettingsForm profile={profile} />
      <div className="rounded-4xl bg-white p-5 shadow-soft ring-1 ring-line">
        <h2 className="text-lg font-black">AI features</h2>
        <p className="text-ink-soft">{isAIConfigured() ? "✅ Connected. Transcription, feedback and personalised lessons are active." : "⚠️ Not configured. Add GROQ_API_KEY (free) or OPENAI_API_KEY on the server to enable transcription and feedback."}</p>
      </div>
      <div id="reminders" className="rounded-4xl bg-white p-5 shadow-soft ring-1 ring-line">
        <h2 className="mb-1 text-lg font-black">🔔 Evening reminder</h2>
        <ReminderToggle />
      </div>
      <div id="widget" className="rounded-4xl bg-white p-5 shadow-soft ring-1 ring-line">
        <h2 className="mb-1 text-lg font-black">📱 iPhone home-screen widget</h2>
        <WidgetSetup active={!!widget} lastUsedAt={widget?.last_used_at ?? null} />
      </div>
      <div className="rounded-4xl bg-white p-5 shadow-soft ring-1 ring-line">
        <h2 className="mb-1 text-lg font-black">🔥 Streak on the app icon</h2>
        <StreakBadgeSetting />
      </div>
      <form action={signOut}>
        <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 font-extrabold shadow-soft ring-1 ring-line hover:bg-cream-2">
          <LogOut className="size-5" /> Log out
        </button>
      </form>
      <DangerZone />
    </div>
  );
}
