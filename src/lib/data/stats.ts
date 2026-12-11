import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { addDays, computeStreak, longestStreak, todayIn } from "../dates";
import type { Profile } from "../types";

export type DayActivity = { date: string; learned: number; diaryMinutes: number; entries: number; diaryUnits: number; challenges: number };

/** On 2026-12-11 a day counted with the completed session; from 2026-12-12 it needs the 3 stops (theory, speak, vocab). */
export const STRICT_DAY_FROM = "2026-12-11";
export const STOPS_DAY_FROM = "2026-12-12";

export async function getStats(supabase: SupabaseClient, profile: Profile) {
  const today = todayIn(profile.timezone);
  const since = addDays(today, -7 * 13);

  const [sessionsRes, entriesRes, vocabRes, levelsRes, challengesRes, practiceRes, stopsRes] = await Promise.all([
    supabase
      .from("daily_sessions")
      .select("session_date, word_done, expression_done, review_done, mistake_done")
      .eq("user_id", profile.id),
    supabase.from("diary_entries").select("entry_date, duration_seconds, status, input_type").eq("user_id", profile.id),
    supabase.from("vocabulary_items").select("kind, status, created_at").eq("user_id", profile.id),
    supabase
      .from("diary_entries")
      .select("entry_date, estimated_level")
      .eq("user_id", profile.id)
      .not("estimated_level", "is", null)
      .order("entry_date", { ascending: true })
      .limit(60),
    supabase.from("challenges").select("for_date, status, completed_at").eq("user_id", profile.id).eq("status", "done"),
    supabase.from("practice_sessions").select("session_date").eq("user_id", profile.id).eq("status", "completed"),
    supabase.from("stop_log").select("day, kind").eq("user_id", profile.id).gte("day", STOPS_DAY_FROM),
  ]);

  const byDay = new Map<string, DayActivity>();
  const get = (d: string) => {
    let a = byDay.get(d);
    if (!a) byDay.set(d, (a = { date: d, learned: 0, diaryMinutes: 0, entries: 0, diaryUnits: 0, challenges: 0 }));
    return a;
  };

  for (const s of sessionsRes.data ?? []) {
    const n = [s.word_done, s.expression_done, s.review_done, s.mistake_done].filter(Boolean).length;
    if (n) get(s.session_date).learned += n;
  }
  let totalSeconds = 0;
  let writtenEntries = 0;
  for (const e of entriesRes.data ?? []) {
    const a = get(e.entry_date);
    a.entries += 1;
    a.diaryMinutes += e.duration_seconds / 60;
    // A written entry counts as one unit; spoken entries count one unit per started minute.
    a.diaryUnits += e.input_type === "text" ? 1 : Math.max(1, Math.ceil(e.duration_seconds / 60));
    if (e.input_type === "text") writtenEntries += 1;
    totalSeconds += e.duration_seconds;
  }
  const challengesDone = (challengesRes.data ?? []).length;
  for (const c of challengesRes.data ?? []) get(c.for_date).challenges += 1;

  const kindsByDay = new Map<string, Set<string>>();
  for (const s of stopsRes.data ?? []) {
    if (!kindsByDay.has(s.day)) kindsByDay.set(s.day, new Set());
    kindsByDay.get(s.day)!.add(s.kind);
  }
  const activeDates = new Set([
    ...[...byDay.values()].filter((a) => a.date < STRICT_DAY_FROM && (a.learned || a.entries || a.challenges)).map((a) => a.date),
    ...(practiceRes.data ?? []).map((p) => p.session_date as string).filter((d) => d >= STRICT_DAY_FROM && d < STOPS_DAY_FROM),
    ...[...kindsByDay].filter(([, k]) => k.size === 3).map(([d]) => d),
  ]);
  const vocab = vocabRes.data ?? [];

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i - 6);
    return byDay.get(d) ?? { date: d, learned: 0, diaryMinutes: 0, entries: 0, diaryUnits: 0, challenges: 0 };
  });
  const heatmap = Array.from({ length: 7 * 13 }, (_, i) => {
    const d = addDays(since, i + 1);
    return byDay.get(d) ?? { date: d, learned: 0, diaryMinutes: 0, entries: 0, diaryUnits: 0, challenges: 0 };
  });
  const last30 = Array.from({ length: 30 }, (_, i) => addDays(today, -i));
  const consistency = Math.round((last30.filter((d) => activeDates.has(d)).length / 30) * 100);

  return {
    today,
    streak: computeStreak(activeDates, today),
    longestStreak: longestStreak(activeDates),
    activeToday: activeDates.has(today),
    totalEntries: (entriesRes.data ?? []).length,
    writtenEntries,
    challengesDone,
    totalMinutes: Math.round(totalSeconds / 60),
    wordsLearned: vocab.filter((v) => v.kind === "word").length,
    expressionsLearned: vocab.filter((v) => v.kind === "expression").length,
    mastered: vocab.filter((v) => v.status === "mastered").length,
    vocabByStatus: {
      learning: vocab.filter((v) => v.status === "learning").length,
      difficult: vocab.filter((v) => v.status === "difficult").length,
      known: vocab.filter((v) => v.status === "known").length,
      mastered: vocab.filter((v) => v.status === "mastered").length,
    },
    week,
    weekDone: week.map((d) => ({ date: d.date, done: activeDates.has(d.date) })),
    heatmap,
    consistency,
    levels: (levelsRes.data ?? []) as { entry_date: string; estimated_level: string }[],
  };
}
