"use client";

import { Download, Share, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { LogoMark } from "./brand";

type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

const noopSubscribe = () => () => {};
const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const DISMISS_KEY = "voiceday:install-dismissed";

/** Registers the service worker once (makes the app installable + offline screen). */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") {
      // In development, build files keep the same names: a caching worker would serve stale code.
      navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister())).catch(() => {});
      caches?.keys().then((keys) => keys.filter((k) => k.startsWith("voiceday-")).forEach((k) => caches.delete(k))).catch(() => {});
      return;
    }
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
  }, []);
  return null;
}

/** Shows the current streak as a badge on the installed app icon (where the platform supports it). */
export function AppBadge({ streak, activeToday }: { streak: number; activeToday: boolean }) {
  useEffect(() => {
    const nav = navigator as Navigator & { setAppBadge?: (n?: number) => Promise<void>; clearAppBadge?: () => Promise<void> };
    if (!nav.setAppBadge || localStorage.getItem("voiceday:badge") === "off") return;
    // Show the streak number on the icon (cleared when there is no streak).
    const p = streak > 0 ? nav.setAppBadge(streak) : nav.clearAppBadge?.();
    p?.catch(() => {});
  }, [streak, activeToday]);
  return null;
}

/** "Install VoiceDay" banner: native prompt on Android/desktop Chrome, step-by-step on iPhone. */
export function InstallAppBanner() {
  const standalone = useSyncExternalStore(noopSubscribe, isStandalone, () => true);
  const ios = useSyncExternalStore(noopSubscribe, isIOS, () => false);
  const dismissedStored = useSyncExternalStore(noopSubscribe, () => localStorage.getItem(DISMISS_KEY) === "1", () => true);
  const [dismissed, setDismissed] = useState(false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (standalone || dismissed || dismissedStored || (!ios && !deferred)) return null;

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  }

  return (
    <div className="relative flex items-start gap-4 overflow-hidden rounded-4xl bg-ink p-5 text-white shadow-lift">
      <LogoMark className="size-14" />
      <div className="min-w-0 flex-1">
        <div className="text-lg font-black">Get the VoiceDay app</div>
        {ios ? (
          <p className="mt-1 text-sm font-semibold text-white/80">
            In Safari, tap <Share className="mx-0.5 inline size-4 -translate-y-0.5" /> <b>Share</b>, then <b>“Add to Home Screen”</b>. VoiceDay opens full screen
            and shows your streak on its icon.
          </p>
        ) : (
          <>
            <p className="mt-1 text-sm font-semibold text-white/80">Install it on your phone or computer: full screen, one tap away, with your streak on the icon.</p>
            <button
              onClick={async () => {
                await deferred?.prompt();
                const choice = await deferred?.userChoice;
                if (choice?.outcome === "accepted") setDeferred(null);
              }}
              className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-sun-500 px-4 py-2.5 font-extrabold text-white shadow-[0_4px_0_0_var(--color-sun-700)] active:translate-y-[3px] active:shadow-none"
            >
              <Download className="size-5" /> Install app
            </button>
          </>
        )}
      </div>
      <button onClick={dismiss} aria-label="Dismiss" className="grid size-8 shrink-0 place-items-center rounded-full text-white/70 hover:bg-white/10">
        <X className="size-5" />
      </button>
    </div>
  );
}

/** Settings control for the streak badge on the app icon. iOS requires notification permission for badges. */
export function StreakBadgeSetting() {
  const supported = useSyncExternalStore(noopSubscribe, () => "setAppBadge" in navigator, () => false);
  const standalone = useSyncExternalStore(noopSubscribe, isStandalone, () => false);
  const ios = useSyncExternalStore(noopSubscribe, isIOS, () => false);
  const initial = useSyncExternalStore(
    noopSubscribe,
    () => (localStorage.getItem("voiceday:badge") === "off" ? "off" : "Notification" in window ? Notification.permission : "default"),
    () => "default",
  );
  const [state, setState] = useState<string | null>(null);
  const current = state ?? initial;

  if (!standalone || !supported) {
    return (
      <p className="text-ink-soft">
        {ios
          ? "Add VoiceDay to your Home Screen (Safari → Share → Add to Home Screen) and open it from there to show your streak on the icon."
          : "Install VoiceDay as an app (browser menu → Install VoiceDay) to show your streak on its icon."}
      </p>
    );
  }

  async function enable() {
    localStorage.removeItem("voiceday:badge");
    const permission = "Notification" in window ? await Notification.requestPermission() : "granted";
    setState(permission);
  }
  function disable() {
    localStorage.setItem("voiceday:badge", "off");
    (navigator as Navigator & { clearAppBadge?: () => Promise<void> }).clearAppBadge?.().catch(() => {});
    setState("off");
  }

  return current === "granted" ? (
    <div className="flex items-center justify-between gap-3">
      <p className="font-semibold text-leaf-700">✅ Your streak is shown on the app icon.</p>
      <button onClick={disable} className="text-sm font-extrabold text-ink-soft hover:text-ink">Turn off</button>
    </div>
  ) : current === "denied" ? (
    <p className="text-ink-soft">Notifications are blocked for VoiceDay, so the icon badge can&apos;t be shown. You can allow them in your phone&apos;s Settings → Notifications → VoiceDay.</p>
  ) : (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-ink-soft">Show your streak number on the VoiceDay icon, like an unread badge.</p>
      <button onClick={enable} className="rounded-2xl bg-sun-500 px-4 py-2.5 font-extrabold text-white shadow-[0_4px_0_0_var(--color-sun-700)]">Turn on</button>
    </div>
  );
}
