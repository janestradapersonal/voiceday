"use client";

import clsx from "clsx";
import { Check, Lightbulb, Loader2, Lock, Mic, MicOff, Pause, Play, RotateCcw, Send, Square, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { giveRecordingConsent } from "@/app/actions/profile";
import { Mascot } from "@/components/brand";
import { Button, Card } from "@/components/ui";
import { formatDuration } from "@/lib/dates";

type Phase = "idle" | "requesting" | "recording" | "paused" | "review" | "uploading" | "processing" | "error";
type Stage = "uploaded" | "transcribing" | "analyzing" | "ready" | "failed" | "awaiting_ai";

const BARS = 40;
const noopSubscribe = () => () => {};
const canRecord = () =>
  !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined" && window.isSecureContext;
const canPause = () => typeof MediaRecorder !== "undefined" && "pause" in MediaRecorder.prototype;
const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus", "audio/aac"];

function pickMime() {
  if (typeof MediaRecorder === "undefined") return null;
  return MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported?.(m)) ?? "";
}

function micErrorMessage(err: unknown) {
  const name = (err as DOMException)?.name;
  if (name === "NotAllowedError" || name === "SecurityError")
    return "Microphone access was blocked. Allow the microphone for this site in your browser settings (usually the lock icon in the address bar), then try again.";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "We couldn't find a microphone on this device.";
  if (name === "NotReadableError") return "Your microphone is being used by another app. Close it and try again.";
  return "We couldn't start the microphone. Please try again.";
}

export function Recorder(props: {
  hasConsent: boolean;
  aiConfigured: boolean;
  maxSeconds: number;
  minSeconds: number;
  suggestedSeconds: number;
  prompts: { kind: string; text: string }[];
}) {
  const router = useRouter();
  const [consented, setConsented] = useState(props.hasConsent);
  const [consentPending, startConsent] = useTransition();
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => Array(BARS).fill(0.08));
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("uploaded");
  const supported = useSyncExternalStore(noopSubscribe, canRecord, () => true);
  const pauseSupported = useSyncExternalStore(noopSubscribe, canPause, () => false);
  const [hasUploaded, setHasUploaded] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const blobRef = useRef<Blob | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const tickRef = useRef<number | null>(null);
  const startedAtRef = useRef(0);
  const accumulatedRef = useRef(0);
  const entryIdRef = useRef<string | null>(null);

  const cleanupStream = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (tickRef.current) clearInterval(tickRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    void audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
  }, []);

  useEffect(() => () => cleanupStream(), [cleanupStream]);
  useEffect(() => () => { if (audioUrl) URL.revokeObjectURL(audioUrl); }, [audioUrl]);

  const currentSeconds = () => accumulatedRef.current + (recorderRef.current?.state === "recording" ? (performance.now() - startedAtRef.current) / 1000 : 0);

  const stop = useCallback(() => {
    const rec = recorderRef.current;
    if (!rec || rec.state === "inactive") return;
    accumulatedRef.current = currentSeconds();
    setElapsed(accumulatedRef.current);
    rec.stop();
  }, []);

  function startTicking() {
    tickRef.current = window.setInterval(() => {
      const s = currentSeconds();
      setElapsed(s);
      if (s >= props.maxSeconds) stop();
    }, 200);
  }

  async function start() {
    setError(null);
    setPhase("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      streamRef.current = stream;
      const mime = pickMime();
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 64000 } : undefined);
      recorderRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || mime || "audio/webm" });
        blobRef.current = blob;
        setAudioUrl(URL.createObjectURL(blob));
        cleanupStream();
        setPhase("review");
      };

      // Live waveform
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const history: number[] = Array(BARS).fill(0.08);
      let frame = 0;
      const loop = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (const v of data) sum += ((v - 128) / 128) ** 2;
        const rms = Math.sqrt(sum / data.length);
        if (frame++ % 3 === 0 && recorderRef.current?.state === "recording") {
          history.shift();
          history.push(Math.min(1, 0.08 + rms * 4));
          setLevels([...history]);
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      loop();

      accumulatedRef.current = 0;
      startedAtRef.current = performance.now();
      rec.start(1000);
      setElapsed(0);
      setPhase("recording");
      startTicking();
    } catch (err) {
      cleanupStream();
      setError(micErrorMessage(err));
      setPhase("error");
    }
  }

  function pause() {
    const rec = recorderRef.current;
    if (rec?.state !== "recording" || typeof rec.pause !== "function") return;
    accumulatedRef.current = currentSeconds();
    rec.pause();
    setPhase("paused");
  }

  function resume() {
    const rec = recorderRef.current;
    if (rec?.state !== "paused") return;
    startedAtRef.current = performance.now();
    rec.resume();
    setPhase("recording");
  }

  function discard() {
    const rec = recorderRef.current;
    if (rec && rec.state !== "inactive") {
      rec.onstop = null;
      rec.stop();
    }
    cleanupStream();
    blobRef.current = null;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setElapsed(0);
    setLevels(Array(BARS).fill(0.08));
    setPhase("idle");
  }

  async function submit() {
    const blob = blobRef.current;
    if (!blob) return;
    const duration = Math.round(accumulatedRef.current);
    if (duration < props.minSeconds) {
      setError(`Please record at least ${props.minSeconds} seconds.`);
      return;
    }
    setError(null);
    setPhase("uploading");
    try {
      let id = entryIdRef.current;
      if (!id) {
        const form = new FormData();
        const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : blob.type.includes("aac") ? "aac" : "webm";
        form.append("audio", blob, `diary.${ext}`);
        form.append("duration", String(duration));
        const res = await fetch("/api/diary", { method: "POST", body: form });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error ?? "Upload failed. Please try again.");
        id = json.id as string;
        entryIdRef.current = id;
        setHasUploaded(true);
      }

      setPhase("processing");
      setStage("transcribing");
      let finished = false;
      const poll = window.setInterval(async () => {
        const r = await fetch(`/api/diary/${id}/status`, { cache: "no-store" }).catch(() => null);
        const j = await r?.json().catch(() => null);
        if (j?.status && !finished) setStage(j.status);
      }, 1500);
      try {
        const res = await fetch(`/api/diary/${id}/process`, { method: "POST" });
        const json = await res.json().catch(() => ({}));
        if (json?.status) setStage(json.status);
      } finally {
        finished = true;
        clearInterval(poll);
      }
      router.push(`/diary/${id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setPhase("review");
    }
  }

  // ─── Consent ──────────────────────────────────────────────────────────────
  if (!consented) {
    return (
      <div className="mx-auto max-w-lg animate-rise pt-4">
        <Card className="p-6 text-center sm:p-8">
          <Mascot mood="happy" className="mx-auto h-28" />
          <h1 className="mt-4 text-2xl font-black">Before your first recording</h1>
          <ul className="mt-4 space-y-3 text-left text-ink-soft">
            <li className="flex gap-3"><Lock className="mt-0.5 size-5 shrink-0 text-leaf-600" /><span>Your recordings are stored privately. Only you can listen to them.</span></li>
            <li className="flex gap-3"><Mic className="mt-0.5 size-5 shrink-0 text-grape-600" /><span>To give you feedback, the audio is sent securely to our AI provider (OpenAI) for transcription and correction. It is not used to train their models via the API.</span></li>
            <li className="flex gap-3"><X className="mt-0.5 size-5 shrink-0 text-coral-500" /><span>You can delete any entry — audio, transcript and feedback — at any time.</span></li>
          </ul>
          <Button
            size="lg"
            className="mt-6 w-full"
            disabled={consentPending}
            onClick={() => startConsent(async () => { await giveRecordingConsent(); setConsented(true); })}
          >
            <Check className="size-5" /> I understand, let&apos;s record
          </Button>
        </Card>
      </div>
    );
  }

  const recordingLike = phase === "recording" || phase === "paused";
  const progress = Math.min(1, elapsed / props.maxSeconds);
  const remaining = Math.max(0, props.maxSeconds - elapsed);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center pt-2 text-center">
      {!props.aiConfigured && (
        <p className="mb-4 w-full rounded-2xl bg-sun-100 px-4 py-2.5 text-sm font-bold text-sun-700">
          AI feedback isn&apos;t configured yet (missing OPENAI_API_KEY). Your recording will be saved, and feedback will be available once it&apos;s set up.
        </p>
      )}

      {phase !== "processing" && phase !== "uploading" && (
        <>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">What happened today?</h1>
          <p className="mt-2 max-w-md text-ink-soft">Take a few minutes to talk about your day. Don&apos;t worry about making mistakes.</p>
        </>
      )}

      {/* Stage */}
      <div className="relative mt-8 w-full">
        {(phase === "idle" || phase === "requesting" || phase === "error") && (
          <div className="flex flex-col items-center">
            <button
              onClick={start}
              disabled={!supported || phase === "requesting"}
              aria-label="Start recording"
              className="group relative grid size-40 place-items-center rounded-full bg-gradient-to-b from-sun-400 to-sun-600 text-white shadow-sun transition hover:scale-105 active:scale-95 disabled:opacity-60 sm:size-44"
            >
              <span className="absolute inset-0 animate-pulse-ring rounded-full bg-sun-400" />
              <span className="absolute inset-3 rounded-full ring-4 ring-white/30" />
              {phase === "requesting" ? <Loader2 className="relative size-14 animate-spin" /> : <Mic className="relative size-16" strokeWidth={2.2} />}
            </button>
            <p className="mt-5 font-extrabold text-ink-soft">{phase === "requesting" ? "Waiting for microphone permission…" : "Tap to start recording"}</p>
            <p className="text-sm font-semibold text-muted">
              Suggested: about {Math.round(props.suggestedSeconds / 60)} minutes · max {Math.round(props.maxSeconds / 60)} min
            </p>
          </div>
        )}

        {recordingLike && (
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-2 font-extrabold">
              <span className={clsx("size-3 rounded-full", phase === "recording" ? "animate-pulse bg-coral-500" : "bg-muted")} />
              {phase === "recording" ? "Recording" : "Paused"}
            </div>
            <div className="mt-1 text-6xl font-black tabular-nums">{formatDuration(elapsed)}</div>
            <div className="text-sm font-bold text-muted">{formatDuration(remaining)} left</div>
            <div className="mt-6 flex h-28 w-full items-center justify-center gap-[3px] rounded-4xl bg-white px-4 shadow-soft ring-1 ring-line" aria-hidden>
              {levels.map((l, i) => (
                <span
                  key={i}
                  className={clsx("w-1.5 rounded-full transition-[height] duration-100", phase === "recording" ? "bg-gradient-to-t from-grape-500 to-sun-400" : "bg-line")}
                  style={{ height: `${Math.round(l * 88) + 6}px` }}
                />
              ))}
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-black/5">
              <div className="h-full bg-sun-400 transition-[width]" style={{ width: `${progress * 100}%` }} />
            </div>
            <div className="mt-6 flex items-center gap-4">
              <button onClick={discard} aria-label="Cancel recording" className="grid size-14 place-items-center rounded-full bg-white text-ink-soft shadow-soft ring-1 ring-line hover:text-coral-500">
                <X className="size-6" />
              </button>
              <button
                onClick={stop}
                aria-label="Stop recording"
                className="grid size-20 place-items-center rounded-full bg-coral-500 text-white shadow-lift transition hover:scale-105 active:scale-95"
              >
                <Square className="size-8" fill="currentColor" />
              </button>
              {pauseSupported ? (
                phase === "recording" ? (
                  <button onClick={pause} aria-label="Pause" className="grid size-14 place-items-center rounded-full bg-white text-ink shadow-soft ring-1 ring-line"><Pause className="size-6" /></button>
                ) : (
                  <button onClick={resume} aria-label="Resume" className="grid size-14 place-items-center rounded-full bg-leaf-500 text-white shadow-soft"><Play className="size-6" /></button>
                )
              ) : <span className="size-14" />}
            </div>
          </div>
        )}

        {phase === "review" && audioUrl && (
          <Card className="animate-pop p-6">
            <Mascot mood="cheer" className="mx-auto h-20" />
            <h2 className="mt-2 text-xl font-black">Nice! {formatDuration(elapsed)} recorded</h2>
            <p className="text-sm text-ink-soft">Listen back if you like, then send it for feedback.</p>
            <audio controls src={audioUrl} className="mt-4 w-full" />
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <Button variant="soft" size="lg" className="flex-1" onClick={discard}><RotateCcw className="size-5" /> Record again</Button>
              <Button size="lg" className="flex-1" onClick={submit}><Send className="size-5" /> {hasUploaded ? "Try again" : "Save & get feedback"}</Button>
            </div>
          </Card>
        )}

        {(phase === "uploading" || phase === "processing") && (
          <Card className="animate-pop p-8">
            <Mascot mood="listening" className="mx-auto h-28 animate-float" />
            <h2 className="mt-4 text-2xl font-black">Working on your entry…</h2>
            <p className="text-ink-soft">This usually takes 10–40 seconds. Please keep this page open.</p>
            <ol className="mx-auto mt-6 max-w-xs space-y-2.5 text-left">
              {([
                ["upload", "Saving your recording securely"],
                ["transcribing", "Transcribing what you said"],
                ["analyzing", "Checking your English & finding vocabulary"],
              ] as const).map(([key, label], i) => {
                const order = phase === "uploading" ? 0 : stage === "transcribing" || stage === "uploaded" ? 1 : 2;
                const state = i < order ? "done" : i === order ? "active" : "todo";
                return (
                  <li key={key} className="flex items-center gap-3 font-bold">
                    <span className={clsx("grid size-7 place-items-center rounded-full", state === "done" ? "bg-leaf-500 text-white" : state === "active" ? "bg-sun-100 text-sun-600" : "bg-cream-2 text-muted")}>
                      {state === "done" ? <Check className="size-4" strokeWidth={3} /> : state === "active" ? <Loader2 className="size-4 animate-spin" /> : i + 1}
                    </span>
                    <span className={state === "todo" ? "text-muted" : ""}>{label}</span>
                  </li>
                );
              })}
            </ol>
          </Card>
        )}
      </div>

      {!supported && (
        <p className="mt-6 flex items-start gap-2 rounded-2xl bg-coral-100 px-4 py-3 text-left text-sm font-bold text-coral-500">
          <MicOff className="mt-0.5 size-5 shrink-0" /> Audio recording isn&apos;t supported in this browser or connection. Use a recent Chrome, Safari, Edge or Firefox over HTTPS.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-6 flex items-start gap-2 rounded-2xl bg-coral-100 px-4 py-3 text-left text-sm font-bold text-coral-500">
          <MicOff className="mt-0.5 size-5 shrink-0" /> {error}
        </p>
      )}

      {(phase === "idle" || recordingLike || phase === "error") && (
        <div className="mt-8 w-full space-y-2 text-left">
          <div className="flex items-center gap-1.5 text-sm font-extrabold text-muted"><Lightbulb className="size-4" /> Ideas to talk about</div>
          {props.prompts.map((p) => (
            <div key={p.text} className={clsx("rounded-2xl px-4 py-3 font-bold", p.kind === "challenge" ? "bg-leaf-50 text-leaf-700" : p.kind === "yesterday" ? "bg-grape-50 text-grape-700" : "bg-sun-50 text-sun-700")}>{p.text}</div>
          ))}
          <div className="rounded-2xl bg-white px-4 py-3 font-semibold text-ink-soft ring-1 ring-line">What was the best moment of your day? Who did you talk to? What are you looking forward to tomorrow?</div>
        </div>
      )}
    </div>
  );
}
