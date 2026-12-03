"use client";

import clsx from "clsx";
import { Home, LineChart, Mic, NotebookPen, Settings, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./brand";

const items = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/learn", label: "Daily English", short: "English", icon: Sparkles },
  { href: "/diary", label: "My Diary", short: "Diary", icon: NotebookPen },
  { href: "/progress", label: "My Progress", short: "Progress", icon: LineChart },
];

function useActive() {
  const pathname = usePathname();
  return (href: string) => pathname === href || (href !== "/home" && pathname.startsWith(href) && !pathname.startsWith("/diary/record"));
}

export function Sidebar({ name, streak }: { name: string; streak: number }) {
  const isActive = useActive();
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 p-5 lg:flex">
      <Link href="/home" className="px-2 pt-1">
        <Logo withTagline />
      </Link>
      <nav className="flex flex-col gap-1">
        {items.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              "flex items-center gap-3 rounded-2xl px-3.5 py-3 font-extrabold transition",
              isActive(href) ? "bg-white text-ink shadow-soft ring-1 ring-line" : "text-ink-soft hover:bg-white/60",
            )}
          >
            <span className={clsx("grid size-9 place-items-center rounded-xl", isActive(href) ? "bg-sun-500 text-white" : "bg-cream-2 text-ink-soft")}>
              <Icon className="size-[18px]" />
            </span>
            {label}
          </Link>
        ))}
      </nav>
      <Link
        href="/diary/record"
        className={clsx(
          "group relative overflow-hidden rounded-3xl bg-grape-500 p-4 text-white shadow-grape transition hover:-translate-y-0.5",
          pathname.startsWith("/diary/record") && "ring-4 ring-grape-200",
        )}
      >
        <div className="absolute -top-6 -right-6 size-24 rounded-full bg-white/10" />
        <div className="relative flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-white/20">
            <Mic className="size-5" />
          </span>
          <div>
            <div className="font-black">Record today</div>
            <div className="text-xs font-semibold text-white/80">Tell your story in English</div>
          </div>
        </div>
      </Link>
      <div className="mt-auto flex items-center gap-3 rounded-2xl bg-white/60 p-3 ring-1 ring-line">
        <div className="grid size-10 place-items-center rounded-full bg-sun-200 font-black text-sun-700">{name.slice(0, 1).toUpperCase()}</div>
        <div className="min-w-0 flex-1">
          <div className="truncate font-extrabold">{name}</div>
          <div className="text-xs font-bold text-muted">🔥 {streak}-day streak</div>
        </div>
        <Link href="/settings" aria-label="Settings" className="grid size-9 place-items-center rounded-xl text-ink-soft hover:bg-black/5">
          <Settings className="size-5" />
        </Link>
      </div>
    </aside>
  );
}

export function MobileTopBar({ name }: { name: string }) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between bg-cream/85 px-5 pt-[max(env(safe-area-inset-top),12px)] pb-3 backdrop-blur-md lg:hidden">
      <Link href="/home">
        <Logo />
      </Link>
      <Link href="/settings" aria-label="Settings" className="grid size-10 place-items-center rounded-full bg-sun-200 font-black text-sun-700 ring-2 ring-white">
        {name.slice(0, 1).toUpperCase()}
      </Link>
    </header>
  );
}

export function BottomNav() {
  const isActive = useActive();
  const pathname = usePathname();
  const left = items.slice(0, 2);
  const right = items.slice(2);
  const Item = ({ href, short, label, icon: Icon }: (typeof items)[number]) => (
    <Link href={href} className="flex flex-1 flex-col items-center gap-0.5 py-1.5">
      <span className={clsx("grid h-8 w-12 place-items-center rounded-full transition", isActive(href) ? "bg-sun-100 text-sun-600" : "text-muted")}>
        <Icon className="size-[22px]" strokeWidth={isActive(href) ? 2.6 : 2} />
      </span>
      <span className={clsx("text-[11px] font-extrabold", isActive(href) ? "text-ink" : "text-muted")}>{short ?? label}</span>
    </Link>
  );
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(env(safe-area-inset-bottom),10px)] lg:hidden">
      <div className="mx-auto flex max-w-md items-end rounded-[28px] bg-white px-2 pt-1.5 pb-1 shadow-lift ring-1 ring-line">
        {left.map((i) => <Item key={i.href} {...i} />)}
        <Link href="/diary/record" aria-label="Record today's diary" className="relative -mt-7 flex flex-1 flex-col items-center">
          <span
            className={clsx(
              "grid size-16 place-items-center rounded-full bg-gradient-to-b from-sun-400 to-sun-600 text-white shadow-sun ring-[5px] ring-cream transition active:scale-95",
              pathname.startsWith("/diary/record") && "from-grape-400 to-grape-600",
            )}
          >
            <Mic className="size-7" strokeWidth={2.4} />
          </span>
        </Link>
        {right.map((i) => <Item key={i.href} {...i} />)}
      </div>
    </nav>
  );
}
