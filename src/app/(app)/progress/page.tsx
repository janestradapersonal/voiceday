import { Award, BookOpenText, Clock, Flame, Gem, MessageSquareText, NotebookPen, Target, Trophy } from "lucide-react";
import { Card, Chip, PageHeader, ProgressRing, SectionTitle, StatTile } from "@/components/ui";
import { WeekBars } from "@/components/week-bars";
import { requireProfile } from "@/lib/data/auth";
import { getFocusCategory } from "@/lib/data/daily";
import { getStats } from "@/lib/data/stats";
import { formatShortDate } from "@/lib/dates";
import { MISTAKE_CATEGORIES } from "@/lib/types";

export const metadata = { title: "My Progress" };

const LEVEL_Y = ["A1", "A2", "B1", "B2", "C1", "C2"];

function Donut({ parts }: { parts: { label: string; value: number; color: string }[] }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 140 140" className="size-36 shrink-0 -rotate-90">
        <circle cx="70" cy="70" r={r} fill="none" stroke="rgb(0 0 0 / 0.06)" strokeWidth="18" />
        {total > 0 && parts.map((p) => {
          const len = (p.value / total) * c;
          const el = <circle key={p.label} cx="70" cy="70" r={r} fill="none" stroke={p.color} strokeWidth="18" strokeDasharray={`${Math.max(0, len - 2)} ${c}`} strokeDashoffset={-offset} strokeLinecap="butt" />;
          offset += len;
          return el;
        })}
        <text x="70" y="70" textAnchor="middle" dominantBaseline="central" className="rotate-90 fill-ink text-2xl font-black" transform="rotate(90 70 70)">{total}</text>
      </svg>
      <ul className="space-y-2">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2 font-bold">
            <span className="size-3 rounded-full" style={{ background: p.color }} />
            <span className="text-ink-soft">{p.label}</span>
            <span className="ml-auto pl-4 tabular-nums">{p.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function ProgressPage() {
  const { supabase, profile } = await requireProfile();
  const [stats, focus] = await Promise.all([getStats(supabase, profile), getFocusCategory(supabase, profile.id)]);

  const levelPoints = stats.levels.slice(-20);
  const W = 560, H = 160, P = 24;
  const xs = (i: number) => P + (levelPoints.length <= 1 ? (W - 2 * P) / 2 : (i * (W - 2 * P)) / (levelPoints.length - 1));
  const ys = (l: string) => H - P - (LEVEL_Y.indexOf(l) * (H - 2 * P)) / (LEVEL_Y.length - 1);
  const maxHeat = Math.max(1, ...stats.heatmap.map((d) => d.learned + d.entries * 2));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title="My Progress" subtitle="Every day you show up counts." />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile icon={<Flame className="size-5" />} label="Current streak" value={stats.streak} hint={`Best: ${stats.longestStreak} days`} tone="sun" />
        <StatTile icon={<NotebookPen className="size-5" />} label="Diary entries" value={stats.totalEntries} hint={stats.writtenEntries ? `${stats.writtenEntries} written` : undefined} tone="grape" />
        <StatTile icon={<Clock className="size-5" />} label="Minutes recorded" value={stats.totalMinutes} tone="sky" />
        <StatTile icon={<Gem className="size-5" />} label="Vocabulary mastered" value={stats.mastered} tone="leaf" />
        <StatTile icon={<BookOpenText className="size-5" />} label="Words learned" value={stats.wordsLearned} tone="sun" />
        <StatTile icon={<MessageSquareText className="size-5" />} label="Expressions learned" value={stats.expressionsLearned} tone="grape" />
        <StatTile icon={<Trophy className="size-5" />} label="Challenges done" value={stats.challengesDone} tone="coral" />
        <Card className="flex items-center gap-4 p-4">
          <ProgressRing value={stats.consistency / 100} size={64} stroke={8} color="var(--color-leaf-500)">
            <span className="text-sm font-black">{stats.consistency}%</span>
          </ProgressRing>
          <div>
            <div className="font-black">Learning consistency</div>
            <div className="text-sm text-ink-soft">Active on {Math.round((stats.consistency * 30) / 100)} of the last 30 days</div>
          </div>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <SectionTitle>Weekly activity</SectionTitle>
          <WeekBars week={stats.week} height={150} />
        </Card>
        <Card>
          <SectionTitle>Vocabulary bank</SectionTitle>
          <Donut
            parts={[
              { label: "Learning", value: stats.vocabByStatus.learning, color: "var(--color-sun-400)" },
              { label: "Difficult", value: stats.vocabByStatus.difficult, color: "var(--color-coral-400)" },
              { label: "Known", value: stats.vocabByStatus.known, color: "var(--color-leaf-400)" },
              { label: "Mastered", value: stats.vocabByStatus.mastered, color: "var(--color-grape-500)" },
            ]}
          />
        </Card>
      </div>

      <Card>
        <SectionTitle>Last 13 weeks</SectionTitle>
        <div className="scrollbar-none overflow-x-auto">
          <div className="grid w-max grid-flow-col grid-rows-7 gap-1.5">
            {stats.heatmap.map((d) => {
              const v = (d.learned + d.entries * 2) / maxHeat;
              const bg = v === 0 ? "rgb(0 0 0 / 0.05)" : `color-mix(in oklab, var(--color-sun-500) ${Math.round(25 + v * 75)}%, white)`;
              return <div key={d.date} title={`${formatShortDate(d.date)}: ${d.learned} lessons, ${d.entries} entries`} className="size-4 rounded-[5px] sm:size-5" style={{ background: bg }} />;
            })}
          </div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <SectionTitle>English level (estimate)</SectionTitle>
          {levelPoints.length ? (
            <>
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
                {LEVEL_Y.map((l) => (
                  <g key={l}>
                    <line x1={P} x2={W - P} y1={ys(l)} y2={ys(l)} stroke="rgb(0 0 0 / 0.06)" strokeDasharray="4 6" />
                    <text x={2} y={ys(l)} dominantBaseline="central" className="fill-muted text-[11px] font-bold">{l}</text>
                  </g>
                ))}
                <polyline fill="none" stroke="var(--color-grape-500)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" points={levelPoints.map((p, i) => `${xs(i)},${ys(p.estimated_level)}`).join(" ")} />
                {levelPoints.map((p, i) => (
                  <circle key={i} cx={xs(i)} cy={ys(p.estimated_level)} r="5" fill="white" stroke="var(--color-grape-500)" strokeWidth="3">
                    <title>{`${formatShortDate(p.entry_date)}: ${p.estimated_level}`}</title>
                  </circle>
                ))}
              </svg>
              <p className="mt-2 text-xs font-bold text-muted">
                Each point is an AI estimate from one diary recording. It varies with topic and length, and is not an official CEFR certification. Your starting level: {profile.english_level ?? "—"} ({profile.level_source === "placement" ? "placement test" : "self-assessed"}).
              </p>
            </>
          ) : (
            <p className="text-ink-soft">Record diary entries to see an estimate of how your spoken English develops over time. Starting level: <b>{profile.english_level ?? "—"}</b>.</p>
          )}
        </Card>
        <Card>
          <SectionTitle>Focus areas</SectionTitle>
          {focus ? (
            <ul className="space-y-2">
              {[...focus.all.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([cat, n]) => (
                <li key={cat} className="flex items-center justify-between rounded-2xl bg-cream px-3 py-2.5">
                  <span className="font-bold">{MISTAKE_CATEGORIES[cat]?.label ?? cat}</span>
                  <Chip tone={cat === focus.category ? "coral" : "neutral"}>{n}× this month</Chip>
                </li>
              ))}
              <li className="pt-1 text-sm text-ink-soft"><Target className="mr-1 inline size-4 text-sun-600" /> Your daily &ldquo;common mistake&rdquo; now focuses on <b>{MISTAKE_CATEGORIES[focus.category]?.label}</b>.</li>
            </ul>
          ) : (
            <p className="text-ink-soft"><Award className="mr-1 inline size-4 text-leaf-600" />No recurring mistakes yet. As you record more entries, patterns will show up here and shape your lessons.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
