import type { ReactNode } from "react";
import Link from "next/link";
import { Logo, Mascot } from "./brand";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="sunburst relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex">
        <Link href="/" className="w-fit rounded-2xl bg-white/90 px-3 py-2"><Logo /></Link>
        <div>
          <Mascot mood="happy" className="animate-float h-56" />
          <h2 className="mt-6 max-w-sm text-4xl leading-tight font-black">Two minutes a day. A lifetime of stories.</h2>
          <p className="mt-2 max-w-sm font-semibold text-white/85">Your voice. Your story. Your English.</p>
        </div>
        <div />
      </div>
      <div className="flex flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-sm animate-rise">
          <Link href="/" className="mb-8 block lg:hidden"><Logo withTagline /></Link>
          <h1 className="text-3xl font-black tracking-tight">{title}</h1>
          <p className="mt-1 mb-6 text-ink-soft">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
