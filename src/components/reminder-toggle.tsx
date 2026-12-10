"use client";

import { Bell, BellOff, BellRing } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { deletePushSubscription, savePushSubscription } from "@/app/actions/push";

// Public by design (it identifies VoiceDay to the browser push service).
export const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "BGqIWFyfLXrVNsD8_qi4U1OXN07A8YgNetnhOPpTMXm9EbVqXDdGySlkNpytqpFokRvUoSwjFMZDP3Bpw9SRskM";
const noop = () => () => {};
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

function support(): "ok" | "install" | "no" {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return isIOS() && !isStandalone() ? "install" : "no";
  if (isIOS() && !isStandalone()) return "install";
  return "ok";
}

function toKey(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/** Turns the evening reminder on/off for this device ("2 hours left and you haven't done today"). */
export function ReminderToggle({ compact }: { compact?: boolean }) {
  const supported = useSyncExternalStore(noop, support, () => "no" as const);
  const [on, setOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (supported !== "ok") return;
    navigator.serviceWorker.getRegistration().then((reg) => reg?.pushManager.getSubscription()).then((s) => setOn(!!s)).catch(() => setOn(false));
  }, [supported]);

  async function turnOn() {
    setBusy(true);
    setMsg(null);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        setMsg("Notifications are blocked. Allow them for VoiceDay in your phone settings.");
        return;
      }
      const reg = (await navigator.serviceWorker.getRegistration()) ?? (await navigator.serviceWorker.register("/sw.js", { scope: "/" }));
      await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(VAPID_PUBLIC_KEY) }));
      const res = await savePushSubscription(sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } });
      if ("error" in res) setMsg(res.error ?? "Something went wrong.");
      else setOn(true);
    } catch {
      setMsg("Could not turn on reminders on this device.");
    } finally {
      setBusy(false);
    }
  }

  async function turnOff() {
    setBusy(true);
    try {
      const sub = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
      if (sub) {
        await deletePushSubscription(sub.endpoint);
        await sub.unsubscribe();
      }
      setOn(false);
    } finally {
      setBusy(false);
    }
  }

  if (compact) {
    // Home: only a small nudge while reminders are off on a device that can get them.
    if (supported !== "ok" || on !== false) return null;
    return (
      <button onClick={turnOn} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-3xl bg-white px-4 py-3 text-sm font-extrabold text-ink-soft shadow-soft ring-1 ring-line hover:bg-cream-2">
        <Bell className="size-4 text-sun-600" /> Remind me at 22:00 if I forget
      </button>
    );
  }

  return (
    <div>
      <p className="mb-3 text-ink-soft">If it&apos;s 22:00 and you haven&apos;t done your 3 minutes, Pip sends you a notification.</p>
      {supported === "install" ? (
        <p className="rounded-2xl bg-sky-100 px-4 py-2.5 text-sm font-semibold text-ink-soft">On iPhone: first add VoiceDay to your Home Screen (Share → Add to Home Screen), open it from there, and turn this on.</p>
      ) : supported === "no" ? (
        <p className="rounded-2xl bg-cream-2 px-4 py-2.5 text-sm font-semibold text-ink-soft">This browser can&apos;t receive notifications.</p>
      ) : on ? (
        <button onClick={turnOff} disabled={busy} className="flex items-center gap-2 rounded-2xl bg-leaf-100 px-4 py-2.5 font-extrabold text-leaf-700">
          <BellRing className="size-5" /> Reminders on · Turn off
        </button>
      ) : (
        <button onClick={turnOn} disabled={busy || on === null} className="flex items-center gap-2 rounded-2xl bg-sun-500 px-4 py-2.5 font-extrabold text-white shadow-soft">
          <Bell className="size-5" /> Turn on reminders
        </button>
      )}
      {msg && <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-coral-500"><BellOff className="size-4" /> {msg}</p>}
    </div>
  );
}
