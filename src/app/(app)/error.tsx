"use client";

import { Mascot } from "@/components/brand";
import { Button } from "@/components/ui";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <Mascot mood="sleepy" className="h-28" />
      <h1 className="mt-4 text-2xl font-black">Oops, something went wrong</h1>
      <p className="mt-1 text-ink-soft">Your data is safe. Please try again in a moment.</p>
      <Button className="mt-6" onClick={reset}>Try again</Button>
    </div>
  );
}
