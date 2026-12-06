"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus", "audio/aac"];
const pickMime = () => MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported?.(m)) ?? "";

export const canRecord = () =>
  typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined" && window.isSecureContext;

/** Microphone kept open for the whole session (no repeated permission prompts); one MediaRecorder per answer. */
export function useVoice() {
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const startedAt = useRef(0);
  const [recording, setRecording] = useState(false);
  const [level, setLevel] = useState(0);
  const raf = useRef<number | null>(null);

  const open = useCallback(async () => {
    if (streamRef.current) return;
    streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  }, []);

  const close = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => close, [close]);

  const start = useCallback(async () => {
    await open();
    const stream = streamRef.current!;
    const mime = pickMime();
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 64000 } : undefined);
    chunks.current = [];
    rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
    rec.start(250);
    recRef.current = rec;
    startedAt.current = Date.now();
    setRecording(true);
    // Simple input meter for feedback while speaking.
    try {
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        setLevel(data.reduce((a, b) => a + b, 0) / data.length / 128);
        if (recRef.current?.state === "recording") raf.current = requestAnimationFrame(tick);
        else ctx.close().catch(() => {});
      };
      tick();
    } catch {
      /* meter is optional */
    }
  }, [open]);

  const stop = useCallback(
    () =>
      new Promise<{ blob: Blob; seconds: number }>((resolve) => {
        const rec = recRef.current;
        if (!rec) return resolve({ blob: new Blob(), seconds: 0 });
        rec.onstop = () => {
          const blob = new Blob(chunks.current, { type: rec.mimeType || "audio/webm" });
          resolve({ blob, seconds: Math.round((Date.now() - startedAt.current) / 1000) });
        };
        rec.stop();
        recRef.current = null;
        if (raf.current) cancelAnimationFrame(raf.current);
        setRecording(false);
        setLevel(0);
      }),
    [],
  );

  return { open, close, start, stop, recording, level };
}
