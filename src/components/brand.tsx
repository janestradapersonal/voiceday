import clsx from "clsx";
import { useId } from "react";

/** VoiceDay logo mark: a speech bubble carrying a sound wave. */
export function LogoMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 64 64" className={clsx("shrink-0", className)} aria-hidden>
      <defs>
        <linearGradient id={`vd-logo-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffc34d" />
          <stop offset="1" stopColor="#ff8a00" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#vd-logo-${id})`} />
      <path d="M14 30c0-9.4 8-16 18-16s18 6.6 18 16-8 16-18 16c-2.3 0-4.5-.3-6.5-1L17 49l2.3-7.4C16 38.8 14 34.6 14 30z" fill="#fff" />
      <g fill="#ff8a00">
        <rect x="22" y="26" width="4" height="8" rx="2" />
        <rect x="28" y="21" width="4" height="18" rx="2" />
        <rect x="34" y="24" width="4" height="12" rx="2" />
        <rect x="40" y="27.5" width="4" height="5" rx="2" />
      </g>
    </svg>
  );
}

export function Logo({ className, withTagline }: { className?: string; withTagline?: boolean }) {
  return (
    <div className={clsx("flex items-center gap-2.5", className)}>
      <LogoMark className="size-9" />
      <div className="leading-none">
        <div className="text-xl font-black tracking-tight text-ink">
          Voice<span className="text-sun-500">Day</span>
        </div>
        {withTagline && <div className="mt-1 text-[11px] font-semibold text-muted">Your voice. Your story. Your English.</div>}
      </div>
    </div>
  );
}

export type Mood = "happy" | "listening" | "cheer" | "sleepy" | "sad" | "meh";

/**
 * "Pip", VoiceDay's companion: a friendly little microphone.
 * Original character, drawn in SVG so it scales and themes cleanly.
 */
export function Mascot({ className, mood = "happy" }: { className?: string; mood?: Mood }) {
  const eyesClosed = mood === "sleepy";
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 120 140" className={clsx("shrink-0", className)} aria-hidden>
      <defs>
        <linearGradient id={`pip-body-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9b7bff" />
          <stop offset="1" stopColor="#6741e0" />
        </linearGradient>
        <linearGradient id={`pip-grill-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd98a" />
          <stop offset="1" stopColor="#ffad1f" />
        </linearGradient>
      </defs>
      {/* stand */}
      <path d="M60 104v14" stroke="#5130b8" strokeWidth="8" strokeLinecap="round" />
      <path d="M40 126h40" stroke="#5130b8" strokeWidth="8" strokeLinecap="round" />
      {/* cradle */}
      <path d="M24 66c0 22 16 38 36 38s36-16 36-38" fill="none" stroke="#5130b8" strokeWidth="7" strokeLinecap="round" />
      {/* body */}
      <rect x="30" y="8" width="60" height="88" rx="30" fill={`url(#pip-body-${id})`} />
      {/* grill cap */}
      <path d="M30 38a30 30 0 0 1 60 0z" fill={`url(#pip-grill-${id})`} />
      <g stroke="#e67a00" strokeWidth="2.5" strokeLinecap="round" opacity="0.55">
        <path d="M44 20v16M54 13v23M66 13v23M76 20v16" />
      </g>
      {/* face */}
      {eyesClosed ? (
        <g stroke="#23212b" strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d="M44 58q5 4 10 0M66 58q5 4 10 0" />
        </g>
      ) : (
        <g>
          <ellipse cx="49" cy="57" rx="6" ry={mood === "cheer" ? 5 : 7} fill="#fff" />
          <ellipse cx="71" cy="57" rx="6" ry={mood === "cheer" ? 5 : 7} fill="#fff" />
          <circle cx={mood === "listening" ? 51 : 50} cy="58" r="3.4" fill="#23212b" />
          <circle cx={mood === "listening" ? 73 : 72} cy="58" r="3.4" fill="#23212b" />
          <circle cx="51" cy="56.5" r="1.1" fill="#fff" />
          <circle cx="73" cy="56.5" r="1.1" fill="#fff" />
        </g>
      )}
      <ellipse cx="40" cy="70" rx="5" ry="3" fill="#ff9ec4" opacity="0.6" />
      <ellipse cx="80" cy="70" rx="5" ry="3" fill="#ff9ec4" opacity="0.6" />
      {mood === "sad" && (
        <g>
          {/* worried brows + a small tear */}
          <path d="M41 48l12 -5M79 48l-12 -5" stroke="#23212b" strokeWidth="3" strokeLinecap="round" />
          <path d="M43 66q-3 5 0 7q3-2 0-7z" fill="#7cc8ff" />
        </g>
      )}
      {mood === "meh" && <path d="M42 47l11 -2M78 47l-11 -2" stroke="#23212b" strokeWidth="3" strokeLinecap="round" />}
      {mood === "cheer" ? (
        <path d="M50 70q10 12 20 0z" fill="#23212b" />
      ) : mood === "meh" ? (
        <path d="M51 75q9 -3 18 0" fill="none" stroke="#23212b" strokeWidth="3.5" strokeLinecap="round" />
      ) : mood === "sad" ? (
        <path d="M51 76q9 -7 18 0" fill="none" stroke="#23212b" strokeWidth="3.5" strokeLinecap="round" />
      ) : mood === "listening" ? (
        <ellipse cx="60" cy="73" rx="4" ry="4.5" fill="#23212b" />
      ) : (
        <path d="M51 71q9 8 18 0" fill="none" stroke="#23212b" strokeWidth="3.5" strokeLinecap="round" />
      )}
    </svg>
  );
}
