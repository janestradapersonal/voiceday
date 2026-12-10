import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { analyzeDiaryEntry, embedText, transcribeAudio } from "../ai/diary";
import { levelFor } from "../languages";
import { AIError, models } from "../ai/client";
import { AUDIO_BUCKET, isAIConfigured } from "../config";
import { addDays } from "../dates";
import { schedule } from "../srs";
import type { DiaryEntry, Profile, VocabularyItem } from "../types";

/** Terms the learner is encouraged to use: today's + yesterday's lesson and a few difficult words. */
export async function getTargetTerms(supabase: SupabaseClient, profile: Profile, entryDate: string) {
  const [{ data: sessions }, { data: difficult }] = await Promise.all([
    supabase
      .from("daily_sessions")
      .select("session_date, word, expression")
      .eq("user_id", profile.id)
      .in("session_date", [entryDate, addDays(entryDate, -1)]),
    supabase
      .from("vocabulary_items")
      .select("term")
      .eq("user_id", profile.id)
      .eq("language", profile.target_language ?? "en")
      .eq("status", "difficult")
      .limit(3),
  ]);
  const terms = new Set<string>();
  for (const s of sessions ?? []) {
    if (s.word?.term) terms.add(s.word.term);
    if (s.expression?.term) terms.add(s.expression.term);
  }
  for (const d of difficult ?? []) terms.add(d.term);
  return [...terms];
}

/** Loose match: "to figure out" is used if "figure out"/"figured out" appears. */
function textUsesTerm(text: string, term: string) {
  const core = term.toLowerCase().replace(/^to\s+/, "").replace(/[?!.]/g, "").trim();
  const words = core.split(/\s+/);
  const stem = (w: string) => w.replace(/(ing|ed|es|s)$/, "").slice(0, Math.max(3, w.length - 2));
  const pattern = words.map((w) => `${stem(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\w*`).join("\\W+(?:\\w+\\W+)?");
  return new RegExp(`\\b${pattern}`, "i").test(text);
}

async function setStatus(supabase: SupabaseClient, id: string, patch: Partial<DiaryEntry>) {
  await supabase.from("diary_entries").update(patch).eq("id", id);
}

export async function processEntry(supabase: SupabaseClient, entryId: string, profile: Profile) {
  const { data: entry } = await supabase.from("diary_entries").select("*").eq("id", entryId).single<DiaryEntry>();
  if (!entry) throw new Error("Entry not found");
  if (entry.status === "ready") return entry;

  if (!isAIConfigured()) {
    await setStatus(supabase, entryId, {
      status: "awaiting_ai",
      error_message: `Your ${entry.input_type === "text" ? "entry" : "recording"} is saved. AI feedback will be available once the app's AI key is configured.`,
    });
    return;
  }

  const lang = (entry as { language?: string }).language ?? profile.target_language ?? "en";
  try {
    // 1) Transcription (skipped when retrying after a failed analysis)
    let transcript = entry.transcript;
    if (!transcript) {
      if (!entry.audio_path) throw new AIError("This entry has no audio file.", "empty");
      await setStatus(supabase, entryId, { status: "transcribing", error_message: null });
      const { data: blob, error } = await supabase.storage.from(AUDIO_BUCKET).download(entry.audio_path);
      if (error || !blob) throw new Error("Could not read the stored recording.");
      const ext = entry.audio_path.split(".").pop() ?? "webm";
      transcript = await transcribeAudio(await blob.arrayBuffer(), `entry.${ext}`, entry.audio_mime ?? "audio/webm", lang);
      await setStatus(supabase, entryId, {
        transcript,
        word_count: transcript.split(/\s+/).filter(Boolean).length,
      });
    }

    // 2) Analysis
    await setStatus(supabase, entryId, { status: "analyzing", error_message: null });
    const targetTerms = await getTargetTerms(supabase, profile, entry.entry_date);
    const { data: openChallenges } = await supabase
      .from("challenges")
      .select("id, title")
      .eq("user_id", profile.id)
      .eq("status", "pending")
      .lte("for_date", entry.entry_date)
      .gte("for_date", addDays(entry.entry_date, -3));
    const analysis = await analyzeDiaryEntry({
      transcript,
      inputType: entry.input_type ?? "audio",
      challenges: (openChallenges ?? []).map((c) => c.title),
      level: levelFor(profile),
      translationLanguage: profile.translation_language,
      targetTerms,
      target: lang,
    });

    // 3) Persist feedback, mistakes and vocabulary (idempotent on retry)
    await Promise.all([
      supabase.from("entry_mistakes").delete().eq("entry_id", entryId),
      supabase.from("entry_vocabulary").delete().eq("entry_id", entryId).is("saved_item_id", null),
    ]);
    const { error: fbErr } = await supabase.from("entry_feedback").upsert({
      entry_id: entryId,
      user_id: profile.id,
      corrected_text: analysis.corrected_text,
      natural_text: analysis.natural_text,
      encouragement: analysis.encouragement,
      strengths: analysis.strengths,
      model: models.chat(),
    });
    if (fbErr) throw fbErr;
    if (analysis.mistakes.length) {
      await supabase.from("entry_mistakes").insert(
        analysis.mistakes.map((m) => ({ ...m, entry_id: entryId, user_id: profile.id, language: lang })),
      );
    }
    if (analysis.vocabulary.length) {
      await supabase.from("entry_vocabulary").insert(
        analysis.vocabulary.map((v) => ({ ...v, entry_id: entryId, user_id: profile.id })),
      );
    }

    // 4) Connect with learning: reinforce vocabulary the learner actively used
    const used = targetTerms.filter(
      (t) => analysis.used_target_terms.some((u) => u.toLowerCase() === t.toLowerCase()) || textUsesTerm(transcript!, t),
    );
    if (used.length) {
      const { data: items } = await supabase
        .from("vocabulary_items")
        .select("*")
        .eq("user_id", profile.id)
        .in("term", used);
      for (const item of (items ?? []) as VocabularyItem[]) {
        if (entry.used_terms?.includes(item.term)) continue; // already credited
        const next = schedule(item, "good");
        await supabase
          .from("vocabulary_items")
          .update({ ...next, last_reviewed_at: new Date().toISOString(), times_used_in_diary: item.times_used_in_diary + 1 })
          .eq("id", item.id);
        await supabase
          .from("vocabulary_reviews")
          .insert({ user_id: profile.id, item_id: item.id, rating: "used_in_diary", interval_after: next.interval_days });
      }
    }

    // 5) Challenges the learner says they completed
    const done = (openChallenges ?? []).filter((c) =>
      analysis.completed_challenges.some((t) => t.trim().toLowerCase() === c.title.trim().toLowerCase()),
    );
    if (done.length) {
      await supabase
        .from("challenges")
        .update({ status: "done", completed_at: new Date().toISOString() })
        .in("id", done.map((c) => c.id));
    }

    // 6) Personal memory: structured fields + optional embedding
    const embedding = await embedText(`${analysis.summary}\n\n${transcript}`);

    await setStatus(supabase, entryId, {
      status: "ready",
      error_message: null,
      title: entry.title || analysis.title,
      summary: analysis.summary,
      topics: analysis.topics.map((t) => t.toLowerCase()),
      mood: analysis.mood.toLowerCase(),
      estimated_level: analysis.estimated_level,
      used_terms: used,
      ...{ people: analysis.people, places: analysis.places, goals_mentioned: analysis.goals_mentioned },
      ...(embedding ? { embedding: JSON.stringify(embedding) } : {}),
    } as Partial<DiaryEntry>);
  } catch (err) {
    const message =
      err instanceof AIError ? err.message : "Something went wrong while processing your recording. Your audio is safe — please try again.";
    console.error("[diary] processing failed", err);
    await setStatus(supabase, entryId, { status: "failed", error_message: message });
  }
}
