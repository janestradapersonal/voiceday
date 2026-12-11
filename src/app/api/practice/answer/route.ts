import { NextResponse } from "next/server";
import { AIError } from "@/lib/ai/client";
import { transcribeAudio } from "@/lib/ai/diary";
import { judgeStory, pipReply } from "@/lib/ai/practice";
import { levelFor } from "@/lib/languages";
import { getLesson } from "@/lib/content/lessons";
import { isAIConfigured, MAX_AUDIO_BYTES } from "@/lib/config";
import { requireProfile } from "@/lib/data/auth";
import { getPractice, recentMemory, type PracticeSession, type StoryResult } from "@/lib/data/practice";
import { todayIn } from "@/lib/dates";

export const maxDuration = 60;

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}' ]+/gu, " ").replace(/\s+/g, " ").trim();
const FALLBACK_FOLLOW_UPS: Record<string, string[]> = {
  en: ["That sounds interesting! Tell me more.", "How did that make you feel?", "What happened next?", "What was the best part?", "And what are you going to do tomorrow?"],
  fr: ["C'est intéressant ! Raconte-moi plus.", "Et comment tu te sentais ?", "Et après, qu'est-ce qui s'est passé ?", "Quel a été le meilleur moment ?", "Et demain, qu'est-ce que tu vas faire ?"],
};

type Ctx = Awaited<ReturnType<typeof requireProfile>>;

/** Saves today's new terms in the vocabulary bank and ticks off today's daily lesson. */
async function saveNewTerms(supabase: Ctx["supabase"], profile: Ctx["profile"], session: PracticeSession, target: string) {
  const { data: daily } = await supabase.from("daily_sessions").select("*").eq("user_id", profile.id).eq("session_date", session.session_date).maybeSingle();
  for (const t of session.new_terms) {
    const { data: existing } = await supabase.from("vocabulary_items").select("id").eq("user_id", profile.id).ilike("term", t.term).maybeSingle();
    if (existing) continue;
    const src = t.kind === "word" ? daily?.word : daily?.expression;
    await supabase.from("vocabulary_items").insert({
      user_id: profile.id,
      term: t.term,
      kind: t.kind,
      level: src?.level ?? levelFor(profile) ?? "B1",
      language: target,
      meaning: t.meaning,
      translation: t.translation,
      translation_language: profile.translation_language,
      example: t.example,
      example_translation: src?.exampleTranslation ?? null,
      pronunciation: src?.pronunciation ?? null,
      category: src?.category ?? "general",
      source: "daily",
    });
  }
  if (daily) {
    await supabase.from("daily_sessions").update({ word_done: true, expression_done: true, mistake_done: true, review_done: true }).eq("id", daily.id);
  }
}

/**
 * One answer in today's session — spoken (audio) or typed (text).
 * step = review (index + choice, tap to choose) · turn (chat with Pip; final=true closes the chat) · story (use the 2 new words).
 */
export async function POST(request: Request) {
  const { supabase, profile } = await requireProfile();
  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const step = String(form.get("step"));
  const seconds = Math.max(0, Math.min(600, Math.round(Number(form.get("seconds")) || 0)));
  const audio = form.get("audio");
  let said = String(form.get("text") ?? "").trim().slice(0, 3000);

  const session = await getPractice(supabase, profile.id, todayIn(profile.timezone));
  if (!session || session.status === "completed") return NextResponse.json({ error: "No active session for today." }, { status: 409 });
  const target = session.language ?? "en";
  const followUps = FALLBACK_FOLLOW_UPS[target] ?? FALLBACK_FOLLOW_UPS.en;

  // Quick check: the learner tapped one of two options — no audio, no AI.
  if (step === "review") {
    const index = Number(form.get("index"));
    const choice = Number(form.get("choice"));
    const item = session.review_items[index];
    if (!item || !Array.isArray(item.options) || !(choice === 0 || choice === 1)) return NextResponse.json({ error: "Invalid step." }, { status: 400 });
    if (item.result) return NextResponse.json({ correct: item.result.correct, answer: item.answer, explanation: item.explanation });
    const correct = choice === item.answer;
    let mastered = false;
    if (item.mistake_id) {
      const { data: m } = await supabase.from("entry_mistakes").select("review_count, correct_streak").eq("id", item.mistake_id).maybeSingle();
      if (m) {
        const streak = correct ? m.correct_streak + 1 : 0;
        mastered = streak >= 2;
        await supabase
          .from("entry_mistakes")
          .update({ review_count: m.review_count + 1, correct_streak: streak, last_reviewed_at: new Date().toISOString(), mastered_at: mastered ? new Date().toISOString() : null })
          .eq("id", item.mistake_id);
      }
    }
    await supabase
      .from("practice_sessions")
      .update({ review_items: session.review_items.map((r, i) => (i === index ? { ...r, result: { choice, correct } } : r)) })
      .eq("id", session.id);
    return NextResponse.json({ correct, answer: item.answer, explanation: item.explanation, mastered });
  }

  // Vocabulary stop finished (flashcards + quiz on the client): save the words, mark the stop done.
  if (step === "vocab") {
    if (!session.story) {
      await saveNewTerms(supabase, profile, session, target);
      const story: StoryResult = { text: "", terms: session.new_terms.map((t) => ({ term: t.term, used: true, correct: true, note: "" })), feedback: "vocab", better: "" };
      await supabase.from("practice_sessions").update({ story }).eq("id", session.id);
    }
    return NextResponse.json({ ok: true });
  }

  try {
    if (audio instanceof Blob && audio.size > 0) {
      if (!isAIConfigured()) return NextResponse.json({ error: "Speaking needs the AI to be configured. You can type your answer instead." }, { status: 503 });
      if (audio.size > MAX_AUDIO_BYTES) return NextResponse.json({ error: "That recording is too long." }, { status: 400 });
      const ext = audio.type.includes("mp4") ? "mp4" : audio.type.includes("ogg") ? "ogg" : audio.type.includes("wav") ? "wav" : "webm";
      said = await transcribeAudio(await audio.arrayBuffer(), `answer.${ext}`, audio.type || "audio/webm", target);
    }
    if (!said) return NextResponse.json({ error: "I didn't catch anything. Try again!" }, { status: 422 });

    const ai = isAIConfigured();
    const patch: Partial<PracticeSession> = { speaking_seconds: session.speaking_seconds + seconds };
    let result: Record<string, unknown> = { said };

    if (step === "turn") {
      const final = form.get("final") === "true";
      const conversation = [...session.conversation, { role: "user" as const, text: said, seconds }];
      const out = ai
        ? await pipReply({
            name: profile.display_name?.split(" ")[0] ?? "friend",
            level: levelFor(profile),
            target,
            focus: session.lesson_id ? getLesson(session.lesson_id)?.topic : null,
            memory: await recentMemory(supabase, profile.id),
            conversation,
            final,
          })
        : final
          ? { reply: target === "fr" ? "Super conversation ! À demain." : "Great chat! See you tomorrow.", fix: "", tip: "" }
          : { reply: followUps[conversation.filter((t) => t.role === "user").length % followUps.length], fix: "", tip: "" };
      const userTurn = { ...conversation[conversation.length - 1], ...(out.fix ? { fix: out.fix, tip: out.tip } : {}) };
      patch.conversation = [...conversation.slice(0, -1), userTurn, { role: "pip", text: out.reply }];
      result = { ...result, ...out };
    } else if (step === "story") {
      const story: StoryResult = ai
        ? { text: said, ...(await judgeStory({ terms: session.new_terms, said, target })) }
        : {
            text: said,
            terms: session.new_terms.map((t) => {
              const used = norm(said).includes(norm(t.term.replace(/^to /i, "").replace(/\(.*?\)/g, "")).split(" ")[0]);
              return { term: t.term, used, correct: used, note: "" };
            }),
            feedback: "Nice story! Keep using these words this week.",
            better: "",
          };
      patch.story = story;
      await saveNewTerms(supabase, profile, session, target);
      result = { ...result, ...story };
    } else {
      return NextResponse.json({ error: "Invalid step." }, { status: 400 });
    }

    await supabase.from("practice_sessions").update(patch).eq("id", session.id);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[practice] answer failed", err);
    const message = err instanceof AIError ? err.message : "Something went wrong. Please try again.";
    return NextResponse.json({ error: message }, { status: err instanceof AIError && err.kind === "empty" ? 422 : 500 });
  }
}
