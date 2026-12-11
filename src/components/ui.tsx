import clsx from "clsx";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "sun" | "grape" | "soft" | "ghost" | "danger" | "white";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-leaf-500 text-white shadow-[0_4px_0_0_var(--color-leaf-700)] hover:bg-leaf-400 active:translate-y-[3px] active:shadow-[0_1px_0_0_var(--color-leaf-700)]",
  sun: "bg-sun-500 text-white shadow-[0_4px_0_0_var(--color-sun-700)] hover:bg-sun-400 active:translate-y-[3px] active:shadow-[0_1px_0_0_var(--color-sun-700)]",
  grape: "bg-grape-500 text-white shadow-[0_4px_0_0_var(--color-grape-700)] hover:bg-grape-400 active:translate-y-[3px] active:shadow-[0_1px_0_0_var(--color-grape-700)]",
  soft: "bg-white text-ink ring-1 ring-line hover:bg-cream-2 shadow-soft",
  ghost: "text-ink-soft hover:bg-black/5",
  danger: "bg-coral-500 text-white hover:bg-coral-400",
  white: "bg-white text-ink shadow-[0_4px_0_0_rgb(0_0_0/0.12)] hover:bg-sun-50 active:translate-y-[3px] active:shadow-none",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm rounded-xl gap-1.5",
  md: "h-11 px-5 text-[15px] rounded-2xl gap-2",
  lg: "h-14 px-7 text-base rounded-2xl gap-2.5",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return clsx(
    "inline-flex select-none items-center justify-center font-extrabold transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sun-200",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={clsx("rounded-4xl bg-white p-5 shadow-soft ring-1 ring-line/70", className)} {...props} />;
}

export function Chip({ className, tone = "neutral", children }: { className?: string; tone?: "neutral" | "sun" | "leaf" | "grape" | "coral" | "sky"; children: ReactNode }) {
  const tones = {
    neutral: "bg-cream-2 text-ink-soft",
    sun: "bg-sun-100 text-sun-700",
    leaf: "bg-leaf-100 text-leaf-700",
    grape: "bg-grape-100 text-grape-700",
    coral: "bg-coral-100 text-coral-500",
    sky: "bg-sky-100 text-sky-400",
  };
  return (
    <span className={clsx("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold", tones[tone], className)}>
      {children}
    </span>
  );
}

export function ProgressBar({ value, className, tone = "sun" }: { value: number; className?: string; tone?: "sun" | "leaf" | "grape" | "white" }) {
  const fill = { sun: "bg-sun-500", leaf: "bg-leaf-500", grape: "bg-grape-500", white: "bg-white" }[tone];
  return (
    <div className={clsx("h-2.5 overflow-hidden rounded-full bg-black/8", className)} role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div className={clsx("h-full rounded-full transition-[width] duration-700", fill)} style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </div>
  );
}

export function ProgressRing({
  value,
  size = 64,
  stroke = 8,
  color = "var(--color-sun-500)",
  track = "rgb(0 0 0 / 0.07)",
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(0, Math.min(1, value)))}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action, eyebrow }: { title: string; subtitle?: string; action?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <div className="mb-1 text-sm font-bold text-muted">{eyebrow}</div>}
        <h1 className="text-[28px] leading-tight font-black tracking-tight text-ink md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-ink-soft">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-lg font-black tracking-tight text-ink">{children}</h2>
      {action}
    </div>
  );
}

export function StatTile({ icon, label, value, hint, tone = "sun" }: { icon: ReactNode; label: string; value: ReactNode; hint?: string; tone?: "sun" | "leaf" | "grape" | "coral" | "sky" }) {
  const tones = {
    sun: "bg-sun-100 text-sun-600",
    leaf: "bg-leaf-100 text-leaf-600",
    grape: "bg-grape-100 text-grape-600",
    coral: "bg-coral-100 text-coral-500",
    sky: "bg-sky-100 text-sky-400",
  };
  return (
    <Card className="flex items-center gap-3 p-4">
      <div className={clsx("grid size-11 shrink-0 place-items-center rounded-2xl", tones[tone])}>{icon}</div>
      <div className="min-w-0">
        <div className="text-2xl leading-none font-black text-ink tabular-nums">{value}</div>
        <div className="mt-1 truncate text-xs font-bold text-muted">{label}</div>
        {hint && <div className="text-[11px] text-muted">{hint}</div>}
      </div>
    </Card>
  );
}
