"use client";

import { BookmarkCheck, BookmarkPlus, Loader2, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { deleteEntry, renameEntry } from "@/app/actions/diary";
import { saveEntryVocabulary } from "@/app/actions/learning";
import { Button, Card } from "@/components/ui";
import { Mascot } from "@/components/brand";
import type { EntryStatus } from "@/lib/types";

export function EditableTitle({ entryId, title }: { entryId: string; title: string | null }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(title ?? "");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!editing) {
    return (
      <button onClick={() => setEditing(true)} className="group flex items-center gap-2 text-left" aria-label="Edit title">
        <h1 className="text-3xl font-black tracking-tight">{title ?? "Untitled entry"}</h1>
        <Pencil className="size-4 opacity-60 group-hover:opacity-100" />
      </button>
    );
  }
  return (
    <form
      className="mt-1 flex flex-col gap-2 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await renameEntry(entryId, value);
          if (r?.error) setError(r.error);
          else setEditing(false);
        });
      }}
    >
      <input
        autoFocus
        value={value}
        maxLength={80}
        onChange={(e) => setValue(e.target.value)}
        className="h-12 flex-1 rounded-2xl bg-white/95 px-4 text-xl font-black text-ink outline-none"
      />
      <div className="flex gap-2">
        <Button type="submit" variant="white" disabled={pending} className="text-grape-600">Save</Button>
        <Button type="button" variant="ghost" className="text-white hover:bg-white/10" onClick={() => setEditing(false)}>Cancel</Button>
      </div>
      {error && <p className="text-sm font-bold text-sun-200">{error}</p>}
    </form>
  );
}

export function AudioPlayer({ entryId }: { entryId: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch(`/api/diary/${entryId}/audio`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => alive && setUrl(j.url))
      .catch(() => alive && setError(true));
    return () => { alive = false; };
  }, [entryId]);
  if (error) return <p className="mt-4 text-sm font-bold text-white/80">Couldn&apos;t load the audio.</p>;
  if (!url) return <div className="mt-4 h-[54px] animate-pulse rounded-full bg-white/20" />;
  return <audio controls src={url} className="mt-4 w-full" preload="metadata" />;
}

export function ProcessingState({ entryId, status, message }: { entryId: string; status: EntryStatus; message: string | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [current, setCurrent] = useState(status);
  const timer = useRef<number | null>(null);
  const inProgress = current === "uploaded" || current === "transcribing" || current === "analyzing";

  useEffect(() => {
    if (!inProgress) return;
    timer.current = window.setInterval(async () => {
      const r = await fetch(`/api/diary/${entryId}/status`, { cache: "no-store" }).catch(() => null);
      const j = await r?.json().catch(() => null);
      if (j?.status && j.status !== current) {
        setCurrent(j.status);
        if (!["uploaded", "transcribing", "analyzing"].includes(j.status)) router.refresh();
      }
    }, 2000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [inProgress, entryId, current, router]);

  function retry() {
    start(async () => {
      setCurrent("transcribing");
      await fetch(`/api/diary/${entryId}/process`, { method: "POST" });
      router.refresh();
    });
  }

  return (
    <Card className="flex flex-col items-center gap-3 p-6 text-center">
      <Mascot mood={current === "failed" ? "sleepy" : "listening"} className="h-24" />
      {inProgress ? (
        <>
          <h2 className="flex items-center gap-2 text-xl font-black"><Loader2 className="size-5 animate-spin" /> {current === "analyzing" ? "Analysing your English…" : "Transcribing your recording…"}</h2>
          <p className="text-ink-soft">Your feedback will appear here automatically.</p>
          {current === "uploaded" && <Button variant="soft" onClick={retry} disabled={pending}><RotateCcw className="size-4" /> Start processing</Button>}
        </>
      ) : current === "awaiting_ai" ? (
        <>
          <h2 className="text-xl font-black">Recording saved 🎧</h2>
          <p className="max-w-md text-ink-soft">{message ?? "AI feedback isn't configured yet."} When it is, tap below to get your feedback.</p>
          <Button onClick={retry} disabled={pending}><RotateCcw className="size-4" /> {pending ? "Processing…" : "Get feedback now"}</Button>
        </>
      ) : (
        <>
          <h2 className="text-xl font-black">We couldn&apos;t finish this one</h2>
          <p className="max-w-md text-ink-soft">{message ?? "Something went wrong."}</p>
          <Button onClick={retry} disabled={pending}><RotateCcw className="size-4" /> {pending ? "Trying again…" : "Try again"}</Button>
        </>
      )}
    </Card>
  );
}

export function SaveVocabButton({ id, saved }: { id: string; saved: boolean }) {
  const [pending, start] = useTransition();
  const [done, setDone] = useState(saved);
  if (done) return <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf-100 px-3 py-1.5 text-sm font-extrabold text-leaf-700"><BookmarkCheck className="size-4" /> Saved</span>;
  return (
    <Button size="sm" variant="sun" disabled={pending} onClick={() => start(async () => { const r = await saveEntryVocabulary(id); if (r?.ok) setDone(true); })}>
      <BookmarkPlus className="size-4" /> {pending ? "Saving…" : "Save"}
    </Button>
  );
}

export function DeleteEntryButton({ entryId }: { entryId: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="ghost"
      className="text-coral-500"
      disabled={pending}
      onClick={() => {
        if (confirm("Delete this entry? The audio, transcription and feedback will be permanently deleted.")) start(async () => { await deleteEntry(entryId); });
      }}
    >
      <Trash2 className="size-4" /> {pending ? "Deleting…" : "Delete entry"}
    </Button>
  );
}
