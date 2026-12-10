import { NextResponse } from "next/server";
import { AIError } from "@/lib/ai/client";
import { transcribeAudio } from "@/lib/ai/diary";
import { checkYourTurn } from "@/lib/ai/lessons";
import { isAIConfigured, MAX_AUDIO_BYTES } from "@/lib/config";
import { getLesson, langOfLesson } from "@/lib/content/lessons";
import { requireProfile } from "@/lib/data/auth";

export const maxDuration = 60;

/**
 * Practice at the end of a lesson. part = say (repeat a sentence aloud: transcription only)
 * · write (typed answer) · speak (spoken answer). Audio or text.
 */
export async function POST(request: Request) {
  await requireProfile();
  const form = await request.formData().catch(() => null);
  const lesson = form ? getLesson(String(form.get("lesson"))) : null;
  const part = String(form?.get("part") ?? "speak");
  if (!form || !lesson || !["say", "write", "speak"].includes(part)) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const audio = form.get("audio");
  let said = String(form.get("text") ?? "").trim().slice(0, 1500);

  try {
    if (audio instanceof Blob && audio.size > 0) {
      if (!isAIConfigured()) return NextResponse.json({ error: "Speaking needs the AI to be configured. You can type instead." }, { status: 503 });
      if (audio.size > MAX_AUDIO_BYTES) return NextResponse.json({ error: "That recording is too long." }, { status: 400 });
      const ext = audio.type.includes("mp4") ? "mp4" : audio.type.includes("ogg") ? "ogg" : audio.type.includes("wav") ? "wav" : "webm";
      said = await transcribeAudio(await audio.arrayBuffer(), `answer.${ext}`, audio.type || "audio/webm", langOfLesson(lesson.id));
    }
    if (!said) return NextResponse.json({ error: "I didn't catch anything. Try again!" }, { status: 422 });
    if (part === "say") return NextResponse.json({ said });
    const task = part === "write" ? lesson.write : lesson.speak;
    if (!isAIConfigured()) return NextResponse.json({ said, usedPattern: true, fix: "", tip: "", reply: "Nice! Compare it with Pip's example below." });
    const r = await checkYourTurn({ topic: lesson.topic, rule: lesson.rule.points.join(" ").replace(/\*\*/g, ""), prompt: task.prompt, said, target: langOfLesson(lesson.id) });
    return NextResponse.json({ said, ...r });
  } catch (err) {
    console.error("[lessons] check failed", err);
    const message = err instanceof AIError ? err.message : "Something went wrong. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
