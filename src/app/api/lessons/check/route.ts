import { NextResponse } from "next/server";
import { AIError } from "@/lib/ai/client";
import { transcribeAudio } from "@/lib/ai/diary";
import { checkYourTurn } from "@/lib/ai/lessons";
import { isAIConfigured, MAX_AUDIO_BYTES } from "@/lib/config";
import { getLesson } from "@/lib/content/lessons";
import { requireProfile } from "@/lib/data/auth";

export const maxDuration = 60;

/** "Your turn" at the end of a lesson: the learner speaks (audio) or types (text) one answer. */
export async function POST(request: Request) {
  await requireProfile();
  const form = await request.formData().catch(() => null);
  const lesson = form ? getLesson(String(form.get("lesson"))) : null;
  if (!form || !lesson) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const audio = form.get("audio");
  let said = String(form.get("text") ?? "").trim().slice(0, 1500);

  try {
    if (audio instanceof Blob && audio.size > 0) {
      if (!isAIConfigured()) return NextResponse.json({ error: "Speaking needs the AI to be configured. You can type instead." }, { status: 503 });
      if (audio.size > MAX_AUDIO_BYTES) return NextResponse.json({ error: "That recording is too long." }, { status: 400 });
      const ext = audio.type.includes("mp4") ? "mp4" : audio.type.includes("ogg") ? "ogg" : audio.type.includes("wav") ? "wav" : "webm";
      said = await transcribeAudio(await audio.arrayBuffer(), `answer.${ext}`, audio.type || "audio/webm");
    }
    if (!said) return NextResponse.json({ error: "I didn't catch anything. Try again!" }, { status: 422 });
    if (!isAIConfigured()) return NextResponse.json({ said, usedPattern: true, fix: "", tip: "", reply: "Nice! Compare it with Pip's example below." });
    const r = await checkYourTurn({ topic: lesson.topic, rule: lesson.rule.points.join(" ").replace(/\*\*/g, ""), prompt: lesson.yourTurn.prompt, said });
    return NextResponse.json({ said, ...r });
  } catch (err) {
    console.error("[lessons] check failed", err);
    const message = err instanceof AIError ? err.message : "Something went wrong. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
