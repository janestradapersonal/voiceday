import clsx from "clsx";
import { Check, Flag, Lock, Mic, Star } from "lucide-react";
import Link from "next/link";
import { Mascot } from "@/components/brand";
import { isPassed, levelsFor, lockedLevels, PASS_STARS, type Lesson } from "@/lib/content/lessons";
import { speakStopId, vocabFor, wordsStopId } from "@/lib/content/vocab";

const W = 340; // drawing width (px)
const STEP = 68; // vertical distance lesson → speak → vocabulary → next lesson
const FLAG = 92; // height of a level checkpoint
const XS = [170, 262, 170, 78]; // zig-zag columns

type Stop =
  | { kind: "level"; y: number; x: number; level: string; name: string; done: number; total: number; locked: boolean; prev: string | null }
  | { kind: "lesson"; y: number; x: number; index: number; id: string }
  | { kind: "speak"; y: number; x: number; index: number; id: string }
  | { kind: "words"; y: number; x: number; index: number; id: string };

/**
 * The course as a winding circuit. Each lesson has 3 stops — 📖 theory (the lesson), 🎙️ speak
 * and 🔤 vocabulary: the 3 basics of a language, and the 3 stops of a day (in any order).
 * `nextStop` ("lesson:id" / "speak:id" / "words:id") gets id="next" so Home can jump to it.
 */
export function CoursePath({ lessons: LESSONS, stars, nextId, nextStop, speakToday }: { lessons: Lesson[]; stars: Map<string, number>; nextId: string; nextStop?: string; speakToday?: boolean }) {
  const stops: Stop[] = [];
  let y = 40;
  let n = 0;
  const locked = lockedLevels(LESSONS, stars);
  let prev: string | null = null;
  for (const { level, name } of levelsFor(LESSONS)) {
    const items = LESSONS.filter((l) => l.level === level);
    stops.push({ kind: "level", y, x: W / 2, level, name, done: items.filter((l) => isPassed(stars, l.id)).length, total: items.length, locked: locked.has(level), prev });
    prev = level;
    y += FLAG;
    items.forEach((l, k) => {
      const x = XS[n % XS.length];
      stops.push({ kind: "lesson", y, x, index: LESSONS.indexOf(l), id: l.id });
      const nextX = k + 1 < items.length ? XS[(n + 1) % XS.length] : W / 2;
      y += STEP;
      stops.push({ kind: "speak", y, x: x + (nextX - x) / 3, index: LESSONS.indexOf(l), id: l.id });
      y += STEP;
      stops.push({ kind: "words", y, x: x + ((nextX - x) * 2) / 3, index: LESSONS.indexOf(l), id: l.id });
      y += STEP;
      n++;
    });
    y += 8;
  }
  const height = y;

  // A smooth road through every stop.
  const pts = stops.map((s) => ({ x: s.x, y: s.y }));
  const road = (upto: number) => {
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i <= upto; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const my = (a.y + b.y) / 2;
      d += ` C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`;
    }
    return d;
  };
  const d = road(pts.length - 1);
  const walked = road(Math.max(0, stops.findIndex((s) => s.kind === "lesson" && s.id === nextId)));

  return (
    <div className="relative mx-auto" style={{ width: W, height }}>
      <svg className="absolute inset-0" width={W} height={height} aria-hidden>
        <path d={d} fill="none" stroke="var(--color-line)" strokeWidth="18" strokeLinecap="round" />
        <path d={d} fill="none" stroke="white" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
        <path d={walked} fill="none" stroke="var(--color-sun-400)" strokeWidth="18" strokeLinecap="round" />
        <path d={walked} fill="none" stroke="white" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" opacity="0.8" />
      </svg>

      {stops.map((s) => {
        if (s.kind === "level") {
          return (
            <div key={s.level} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: s.x, top: s.y }}>
              <div className={clsx("flex items-center gap-2 rounded-full px-4 py-2 text-white shadow-lift", s.locked ? "bg-muted" : "bg-ink")}>
                {s.locked ? <Lock className="size-4" /> : <Flag className="size-4 text-sun-300" />}
                <span className="font-black">{s.level}</span>
                <span className="text-sm font-bold opacity-80">{s.name}</span>
                <span className="rounded-full bg-white/15 px-2 text-xs font-extrabold">{s.done}/{s.total}</span>
              </div>
              {s.locked && s.prev && (
                <span className="mt-1 whitespace-nowrap rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-muted ring-1 ring-line">
                  Pass all {s.prev} lessons ({PASS_STARS}★) to open
                </span>
              )}
            </div>
          );
        }

        const l = LESSONS[s.index];
        const levelLocked = locked.has(l.level);

        if (s.kind === "speak" || s.kind === "words") {
          const speak = s.kind === "speak";
          const open = !levelLocked && stars.has(l.id);
          const got = stars.get(speak ? speakStopId(l.id) : wordsStopId(l.id));
          const count = vocabFor(l).length;
          const tone = speak ? "sun" : "leaf";
          const sleepy = speak && open && !got && speakToday; // one chat a day
          const dot = (
            <span
              className={clsx(
                "grid size-11 place-items-center rounded-2xl text-sm font-black shadow-soft ring-4 transition",
                got
                  ? tone === "sun" ? "bg-sun-400 text-white ring-sun-100" : "bg-leaf-500 text-white ring-leaf-100"
                  : open
                    ? clsx("bg-white group-hover:scale-105", tone === "sun" ? "text-sun-700 ring-sun-300" : "text-leaf-700 ring-leaf-300")
                    : "bg-cream-2 text-muted ring-line",
              )}
            >
              {got ? <Check className="size-5" strokeWidth={3} /> : !open ? <Lock className="size-4" /> : speak ? <Mic className="size-5" /> : "Aa"}
            </span>
          );
          const label = (
            <span className={clsx("absolute top-1/2 -translate-y-1/2 whitespace-nowrap text-[11px] font-extrabold", open ? (tone === "sun" ? "text-sun-700" : "text-leaf-700") : "text-muted", s.x > W / 2 ? "right-14" : "left-14")}>
              {speak ? (sleepy ? "Speak · tomorrow" : "Speak 2 min") : `${count} words`}
            </span>
          );
          const key = `${s.kind}-${l.id}`;
          const isFocus = nextStop === `${s.kind}:${l.id}`;
          return open ? (
            <Link key={key} id={isFocus ? "next" : undefined} href={speak ? `/learn/speak/${l.id}` : `/learn/words/${l.id}`} aria-label={speak ? `Speaking: ${l.title}` : `Vocabulary: ${l.title} (${count} words)`} className={clsx("group absolute -translate-x-1/2 -translate-y-1/2 scroll-mt-40", sleepy && "opacity-70")} style={{ left: s.x, top: s.y }}>
              {isFocus && <span className="absolute inset-0 animate-pulse-ring rounded-2xl bg-grape-400" />}
              <span className="relative">{dot}</span>
              {label}
            </Link>
          ) : (
            <div key={key} aria-label={`${speak ? "Speaking" : "Vocabulary"}: ${l.title} (locked)`} className="absolute -translate-x-1/2 -translate-y-1/2 opacity-70" style={{ left: s.x, top: s.y }}>
              {dot}
              {label}
            </div>
          );
        }

        const got = stars.get(l.id);
        if (levelLocked) {
          return (
            <div key={l.id} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center opacity-60" style={{ left: s.x, top: s.y }} aria-label={`Lesson ${s.index + 1}: ${l.title} (locked)`}>
              <span className="relative grid size-16 place-items-center rounded-full bg-cream-2 text-muted ring-4 ring-line">
                <Lock className="size-6" />
                <span className="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-white text-[11px] font-black text-muted ring-2 ring-line">{s.index + 1}</span>
              </span>
              <span className="mt-1 w-28 text-center text-xs leading-tight font-extrabold text-muted">{l.title}</span>
            </div>
          );
        }
        const isNext = l.id === nextId;
        const pipLeft = s.x > W / 2 - 1;
        return (
          <div key={l.id}>
            <Link
              href={`/learn/lessons/${l.id}`}
              id={nextStop === `lesson:${l.id}` ? "next" : undefined}
              className="group absolute flex -translate-x-1/2 -translate-y-1/2 scroll-mt-40 flex-col items-center"
              style={{ left: s.x, top: s.y }}
              aria-label={`Lesson ${s.index + 1}: ${l.title}`}
            >
              <span className="relative">
                {isNext && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-grape-400" />}
                <span
                  className={clsx(
                    "relative grid place-items-center rounded-full text-3xl shadow-soft ring-4 transition group-hover:scale-105",
                    isNext ? "size-[76px] bg-grape-500 ring-white" : got ? "size-16 bg-sun-400 ring-sun-200" : "size-16 bg-white ring-line",
                  )}
                >
                  {l.emoji}
                </span>
                <span className="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-white text-[11px] font-black text-ink ring-2 ring-line">{s.index + 1}</span>
              </span>
              {got ? (
                <span className="relative z-10 -mt-2.5 flex gap-0.5 rounded-full bg-white px-1.5 py-0.5 shadow-soft">
                  {[0, 1, 2].map((i) => <Star key={i} className={i < got ? "size-3.5 fill-sun-400 text-sun-500" : "size-3.5 text-line"} />)}
                </span>
              ) : null}
              <span className={clsx("mt-1 w-28 text-center text-xs leading-tight font-extrabold", isNext ? "text-grape-700" : "text-ink-soft")}>{l.title}</span>
            </Link>
            {isNext && (
              <div className="pointer-events-none absolute -translate-y-1/2" style={pipLeft ? { right: W - s.x + 46, top: s.y } : { left: s.x + 46, top: s.y }}>
                <Mascot mood="cheer" className="h-20 animate-float" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
