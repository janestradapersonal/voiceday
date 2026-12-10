"use client";

import { useActionState, useTransition } from "react";
import { deleteAccount, deleteAllDiaryData, updateSettings } from "@/app/actions/profile";
import { Button } from "@/components/ui";
import { GOALS, LEVELS, NATIVE_LANGUAGES, TRANSLATION_LANGUAGES, type Profile } from "@/lib/types";

const field = "h-11 w-full rounded-2xl border-2 border-line bg-white px-3 font-bold outline-none focus:border-sun-400";

export function SettingsForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState(updateSettings, { ok: false, error: undefined as string | undefined });
  return (
    <form action={action} className="space-y-4 rounded-4xl bg-white p-5 shadow-soft ring-1 ring-line">
      <h2 className="text-lg font-black">Profile & learning</h2>
      <label className="block">
        <span className="mb-1 block text-sm font-extrabold text-ink-soft">Name</span>
        <input name="display_name" defaultValue={profile.display_name ?? ""} maxLength={40} required className={field} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-extrabold text-ink-soft">Native language</span>
          <select name="native_language" defaultValue={profile.native_language ?? "Spanish"} className={field}>
            {NATIVE_LANGUAGES.map((l) => <option key={l}>{l}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-extrabold text-ink-soft">Translations in</span>
          <select name="translation_language" defaultValue={profile.translation_language} className={field}>
            {TRANSLATION_LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-extrabold text-ink-soft">English level</span>
          <select name="english_level" defaultValue={profile.english_level ?? "B1"} className={field}>
            {LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-extrabold text-ink-soft">French level</span>
          <select name="french_level" defaultValue={profile.french_level ?? "A1"} className={field}>
            {LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-extrabold text-ink-soft">Daily time</span>
          <select name="daily_minutes" defaultValue={String(profile.daily_minutes)} className={field}>
            {[5, 10, 15, 20].map((m) => <option key={m} value={m}>{m === 20 ? "20+ minutes" : `${m} minutes`}</option>)}
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-sm font-extrabold text-ink-soft">Maximum recording length</span>
          <select name="max_recording_seconds" defaultValue={String(profile.max_recording_seconds)} className={field}>
            {[60, 120, 180, 300].map((s) => <option key={s} value={s}>{s / 60} minutes</option>)}
          </select>
        </label>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-extrabold text-ink-soft">Goals</legend>
        <div className="flex flex-wrap gap-2">
          {GOALS.map((g) => (
            <label key={g.id} className="cursor-pointer">
              <input type="checkbox" name="goals" value={g.id} defaultChecked={profile.goals.includes(g.id)} className="peer sr-only" />
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-line px-3 py-1.5 font-bold transition peer-checked:border-grape-400 peer-checked:bg-grape-50 peer-focus-visible:ring-4 peer-focus-visible:ring-grape-100">
                {g.emoji} {g.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save changes"}</Button>
        {state.ok && <span className="font-bold text-leaf-600">Saved ✓</span>}
        {state.error && <span className="font-bold text-coral-500">{state.error}</span>}
      </div>
    </form>
  );
}

export function DangerZone() {
  const [pending, start] = useTransition();
  return (
    <div className="space-y-3 rounded-4xl bg-white p-5 shadow-soft ring-2 ring-coral-100">
      <h2 className="text-lg font-black text-coral-500">Privacy & data</h2>
      <p className="text-sm text-ink-soft">Your diary is yours. You can delete it at any time — this cannot be undone.</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          variant="soft"
          disabled={pending}
          onClick={() => {
            if (confirm("Delete ALL diary entries, recordings, transcripts and feedback? Your vocabulary will be kept. This cannot be undone.")) {
              start(async () => { await deleteAllDiaryData(); alert("All diary data deleted."); });
            }
          }}
        >
          Delete all diary recordings
        </Button>
        <Button
          variant="danger"
          disabled={pending}
          onClick={() => {
            if (confirm("Permanently delete your account and ALL your data (recordings, diary, vocabulary, progress)? This cannot be undone.")) {
              start(async () => { const r = await deleteAccount(); if (r?.error) alert(r.error); });
            }
          }}
        >
          Delete my account
        </Button>
      </div>
    </div>
  );
}
