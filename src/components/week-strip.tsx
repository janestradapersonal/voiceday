import clsx from "clsx";
import { Check } from "lucide-react";
import { weekdayShort } from "@/lib/dates";
import type { DayActivity } from "@/lib/data/stats";

export function WeekStrip({ week, today }: { week: DayActivity[]; today: string }) {
  return (
    <div className="flex justify-between gap-1.5">
      {week.map((d) => {
        const active = d.learned > 0 || d.entries > 0 || d.challenges > 0;
        const isToday = d.date === today;
        return (
          <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
            <div
              className={clsx(
                "grid size-9 place-items-center rounded-full text-sm font-black transition sm:size-10",
                active ? "bg-sun-500 text-white shadow-sun" : isToday ? "border-2 border-dashed border-sun-400 bg-white text-sun-600" : "bg-white/70 text-muted ring-1 ring-line",
              )}
            >
              {active ? <Check className="size-4" strokeWidth={3.5} /> : new Date(d.date + "T12:00:00Z").getUTCDate()}
            </div>
            <span className={clsx("text-[11px] font-extrabold", isToday ? "text-ink" : "text-muted")}>{isToday ? "Today" : weekdayShort(d.date)}</span>
          </div>
        );
      })}
    </div>
  );
}
