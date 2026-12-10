import { BookOpenText, Flame, Star } from "lucide-react";
import { Card, Chip, SectionTitle, StatTile } from "@/components/ui";
import { WeekBars } from "@/components/week-bars";
import { courseFor } from "@/lib/content/lessons";
import { requireProfile } from "@/lib/data/auth";
import { getFocusCategory } from "@/lib/data/daily";
import { getStats } from "@/lib/data/stats";
import { MISTAKE_CATEGORIES } from "@/lib/types";

export const metadata = { title: "Progress" };

/** Progress: the three numbers that matter, your week, and what to work on. */
export default async function ProgressPage() {
  const { supabase, profile } = await requireProfile();
  const [stats, focus, { data: lessonRows }] = await Promise.all([
    getStats(supabase, profile),
    getFocusCategory(supabase, profile.id, profile.target_language),
    supabase.from("lesson_progress").select("lesson_id").eq("user_id", profile.id),
  ]);

  const LESSONS = courseFor(profile.target_language);
  const lessonsDone = LESSONS.filter((l) => (lessonRows ?? []).some((r) => r.lesson_id === l.id)).length;
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-3xl font-black tracking-tight">Progress</h1>

      <div className="grid grid-cols-3 gap-3">
        <StatTile icon={<Flame className="size-5" />} label="Day streak" value={stats.streak} hint={`Best: ${stats.longestStreak}`} tone="sun" />
        <StatTile icon={<Star className="size-5" />} label="Lessons" value={`${lessonsDone}/${LESSONS.length}`} tone="grape" />
        <StatTile icon={<BookOpenText className="size-5" />} label="Words" value={stats.wordsLearned + stats.expressionsLearned} tone="leaf" />
      </div>

      <Card>
        <SectionTitle>This week</SectionTitle>
        <WeekBars week={stats.week} height={140} />
      </Card>

      <Card>
        <SectionTitle>Work on this</SectionTitle>
        {focus ? (
          <ul className="space-y-2">
            {[...focus.all.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([cat, n]) => (
              <li key={cat} className="flex items-center justify-between rounded-2xl bg-cream px-3 py-2.5">
                <span className="font-bold">{MISTAKE_CATEGORIES[cat]?.label ?? cat}</span>
                <Chip tone={cat === focus.category ? "coral" : "neutral"}>{n} mistakes</Chip>
              </li>
            ))}
          </ul>
        ) : (
          <p className="font-semibold text-ink-soft">No repeated mistakes yet. Keep talking!</p>
        )}
      </Card>
    </div>
  );
}
