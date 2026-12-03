import { weekdayShort } from "@/lib/dates";
import type { DayActivity } from "@/lib/data/stats";

/** Stacked weekly bars: learning items (sun) + diary minutes (grape). */
export function WeekBars({ week, height = 120 }: { week: DayActivity[]; height?: number }) {
  const max = Math.max(4, ...week.map((d) => d.learned + d.diaryUnits));
  return (
    <div>
      <div className="flex items-end justify-between gap-2" style={{ height }}>
        {week.map((d) => {
          const l = (d.learned / max) * height;
          const m = (d.diaryUnits / max) * height;
          return (
            <div key={d.date} className="group relative flex h-full flex-1 flex-col justify-end">
              <div className="pointer-events-none absolute -top-8 left-1/2 z-10 hidden -translate-x-1/2 rounded-lg bg-ink px-2 py-1 text-[11px] font-bold whitespace-nowrap text-white group-hover:block">
                {d.learned} lessons · {d.entries} {d.entries === 1 ? "entry" : "entries"}{d.diaryMinutes > 0 ? ` · ${Math.round(d.diaryMinutes * 10) / 10} min` : ""}
              </div>
              {m > 0 && <div className="rounded-t-lg bg-grape-400" style={{ height: m }} />}
              {l > 0 && <div className={m > 0 ? "bg-sun-400" : "rounded-t-lg bg-sun-400"} style={{ height: l }} />}
              {l + m === 0 && <div className="h-1.5 rounded-full bg-black/6" />}
              <div className="mt-0 rounded-b-lg" />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between gap-2">
        {week.map((d) => (
          <span key={d.date} className="flex-1 text-center text-[11px] font-extrabold text-muted">{weekdayShort(d.date).slice(0, 2)}</span>
        ))}
      </div>
      <div className="mt-3 flex gap-4 text-xs font-bold text-ink-soft">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-sun-400" /> Lessons</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-grape-400" /> Diary</span>
      </div>
    </div>
  );
}
