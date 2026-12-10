import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { generateCheckin, type CheckinMemory } from "../ai/checkin";
import { models } from "../ai/client";
import { isAIConfigured } from "../config";
import { addDays, formatLongDate } from "../dates";
import { levelFor } from "../languages";
import type { Challenge, DailyCheckin, DiaryEntry, Profile } from "../types";

/** Builds Pip's memory of the last two weeks from the diary and challenges. */
async function buildMemory(supabase: SupabaseClient, profile: Profile, today: string, streak: number): Promise<CheckinMemory> {
  const since = addDays(today, -14);
  const [{ data: entries }, { data: challenges }] = await Promise.all([
    supabase
      .from("diary_entries")
      .select("entry_date, title, summary, transcript, mood, goals_mentioned")
      .eq("user_id", profile.id)
      .gte("entry_date", since)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("challenges")
      .select("for_date, title, status")
      .eq("user_id", profile.id)
      .gte("for_date", addDays(today, -7))
      .lte("for_date", today)
      .order("for_date", { ascending: false })
      .limit(12),
  ]);
  return {
    name: profile.display_name ?? "friend",
    level: levelFor(profile),
    target: profile.target_language ?? "en",
    today,
    weekday: new Date(`${today}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" }),
    streak,
    entries: ((entries ?? []) as Pick<DiaryEntry, "entry_date" | "title" | "summary" | "transcript" | "mood" | "goals_mentioned">[]).map((e) => ({
      date: e.entry_date,
      title: e.title,
      summary: e.summary ?? (e.transcript ?? "").slice(0, 400),
      mood: e.mood,
      goals: e.goals_mentioned ?? [],
    })),
    challenges: ((challenges ?? []) as Pick<Challenge, "for_date" | "title" | "status">[]).map((c) => ({ date: c.for_date, title: c.title, status: c.status })),
  };
}

/** Honest, simple check-in without AI (no key, or the AI failed). */
function templateCheckin(m: CheckinMemory) {
  if (m.target === "fr") return templateCheckinFr(m);
  const last = m.entries[0];
  const pending = m.challenges.filter((c) => c.status === "pending" && c.date < m.today);
  const parts: string[] = [];
  if (!last) {
    parts.push(`Hi ${m.name}! I'm Pip, and I'm here to listen. Tell me about your day — in English, with all the mistakes you like.`);
  } else {
    parts.push(`Hi ${m.name}! On ${formatLongDate(last.date)} you told me about ${last.title ? `“${last.title}”` : "your day"}.`);
    if (last.goals[0]) parts.push(`You said you wanted to ${last.goals[0].replace(/^to\s+/i, "")}. Did you do it?`);
  }
  if (pending[0]) parts.push(`And your challenge “${pending[0].title}” is still open — how did it go?`);
  if (m.streak > 1) parts.push(`You're on a ${m.streak}-day streak. Keep it going!`);
  const questions = [
    last?.goals[0] ? `What happened with your plan to ${last.goals[0].replace(/^to\s+/i, "")}?` : "What was the best moment of your day?",
    "How are you feeling today, and why?",
    pending[0] ? `How did “${pending[0].title}” go?` : "What is one thing you want to do tomorrow?",
  ];
  return { message: parts.join(" "), questions, needs_support: false };
}

/** Same, for learners of French (simple French). */
function templateCheckinFr(m: CheckinMemory) {
  const last = m.entries[0];
  const pending = m.challenges.filter((c) => c.status === "pending" && c.date < m.today);
  const parts: string[] = [];
  if (!last) parts.push(`Salut ${m.name} ! Moi, c'est Pip. Raconte-moi ta journée en français — les erreurs, ce n'est pas grave !`);
  else parts.push(`Salut ${m.name} ! La dernière fois, tu m'as parlé de ${last.title ? `« ${last.title} »` : "ta journée"}.`);
  if (pending[0]) parts.push(`Et ton défi « ${pending[0].title} » ? Ça s'est bien passé ?`);
  if (m.streak > 1) parts.push(`Ça fait ${m.streak} jours de suite. Bravo, continue !`);
  const questions = ["Qu'est-ce que tu as fait aujourd'hui ?", "Comment tu te sens aujourd'hui ?", "Qu'est-ce que tu veux faire demain ?"];
  return { message: parts.join(" "), questions, needs_support: false };
}

/** Returns today's check-in, creating it once per day. */
export async function ensureCheckin(supabase: SupabaseClient, profile: Profile, today: string, streak: number): Promise<DailyCheckin> {
  const { data: existing } = await supabase
    .from("daily_checkins")
    .select("*")
    .eq("user_id", profile.id)
    .eq("checkin_date", today)
    .maybeSingle<DailyCheckin & { language?: string }>();
  if (existing && (existing.language ?? "en") === (profile.target_language ?? "en")) return existing;

  const memory = await buildMemory(supabase, profile, today, streak);
  let result = templateCheckin(memory);
  let source: "ai" | "template" = "template";
  if (isAIConfigured()) {
    try {
      result = await generateCheckin(memory);
      source = "ai";
    } catch (err) {
      console.error("[checkin] AI failed, using template", err);
    }
  }

  const { data: saved } = await supabase
    .from("daily_checkins")
    .upsert(
      { user_id: profile.id, checkin_date: today, language: profile.target_language ?? "en", message: result.message, questions: result.questions, needs_support: result.needs_support, source, model: source === "ai" ? models.chat() : null },
      { onConflict: "user_id,checkin_date", ignoreDuplicates: false },
    )
    .select("*")
    .single<DailyCheckin>();
  return saved ?? { id: "", checkin_date: today, message: result.message, questions: result.questions, needs_support: result.needs_support, source, created_at: new Date().toISOString() };
}
