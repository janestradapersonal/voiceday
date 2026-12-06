"use client";

import { Check, Copy, Download, KeyRound, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { createWidgetToken, deleteWidgetToken } from "@/app/actions/widget";
import { buildWidgetScript } from "@/lib/widget-script";

export function WidgetSetup({ active, lastUsedAt }: { active: boolean; lastUsedAt: string | null }) {
  const [script, setScript] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function create() {
    if (active && !confirm("Create a new widget key? The widget you already have will stop working until you paste the new code.")) return;
    setError(null);
    start(async () => {
      const r = await createWidgetToken();
      if ("error" in r) setError(r.error ?? "Error");
      else setScript(buildWidgetScript(r.token, window.location.origin));
    });
  }

  async function copy() {
    if (!script) return;
    await navigator.clipboard.writeText(script);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  function download() {
    if (!script) return;
    const url = URL.createObjectURL(new Blob([script], { type: "text/javascript" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "VoiceDay.js" });
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <p className="text-ink-soft">
        See your 🔥 streak on your iPhone home screen, with Pip happy when you&apos;ve done today and sad when you haven&apos;t. It uses the free app{" "}
        <a href="https://apps.apple.com/app/scriptable/id1405459188" target="_blank" rel="noreferrer" className="font-extrabold text-grape-600 underline">Scriptable</a>.
      </p>

      {!script && (
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={create} disabled={pending} className="inline-flex items-center gap-2 rounded-2xl bg-sun-500 px-4 py-2.5 font-extrabold text-white shadow-[0_4px_0_0_var(--color-sun-700)] disabled:opacity-60">
            <KeyRound className="size-5" /> {active ? "Create a new widget code" : "Create my widget code"}
          </button>
          {active && (
            <>
              <span className="text-sm font-semibold text-leaf-700">✅ Widget active{lastUsedAt ? ` · last update ${new Date(lastUsedAt).toLocaleString()}` : ""}</span>
              <button
                onClick={() => start(async () => void (await deleteWidgetToken()))}
                disabled={pending}
                className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink-soft hover:text-coral-500"
              >
                <Trash2 className="size-4" /> Turn off
              </button>
            </>
          )}
        </div>
      )}
      {error && <p className="text-sm font-bold text-coral-500">{error}</p>}

      {script && (
        <>
          <div className="flex flex-wrap gap-2">
            <button onClick={copy} className="inline-flex items-center gap-2 rounded-2xl bg-leaf-500 px-4 py-2.5 font-extrabold text-white shadow-[0_4px_0_0_var(--color-leaf-700)]">
              {copied ? <Check className="size-5" /> : <Copy className="size-5" />} {copied ? "Copied!" : "Copy code"}
            </button>
            <button onClick={download} className="inline-flex items-center gap-2 rounded-2xl bg-cream-2 px-4 py-2.5 font-extrabold text-ink ring-1 ring-line">
              <Download className="size-5" /> Download
            </button>
          </div>
          <p className="text-xs font-bold text-coral-500">This code contains your personal key — don&apos;t share it. It&apos;s shown only now; you can always create a new one.</p>
          <ol className="list-decimal space-y-1.5 rounded-2xl bg-cream p-4 pl-8 text-sm font-semibold text-ink">
            <li>Install <b>Scriptable</b> (free) from the App Store.</li>
            <li>Open Scriptable, tap <b>+</b>, paste the code and name the script <b>VoiceDay</b>. Tap ▶ to preview it.</li>
            <li>Go to your home screen, press and hold, tap <b>+</b> (top left) → <b>Scriptable</b> → small widget → <b>Add</b>.</li>
            <li>Press and hold the new widget → <b>Edit widget</b> → Script: <b>VoiceDay</b>. Done! 🎉</li>
          </ol>
          <textarea readOnly value={script} rows={6} className="w-full rounded-2xl border-2 border-line bg-white p-3 font-mono text-xs text-ink-soft" onFocus={(e) => e.currentTarget.select()} />
        </>
      )}
    </div>
  );
}
