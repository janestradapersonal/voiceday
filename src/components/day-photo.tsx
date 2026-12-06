"use client";

import { Camera, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

/** Shrinks big phone photos before upload (max 1600px, JPEG) to save data and storage. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.85));
    return blob ?? file;
  } catch {
    return file; // the server validates type and size
  }
}

export function DayPhoto({ date, url, caption, compact }: { date: string; url: string | null; caption: string | null; compact?: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState(caption ?? "");

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    const body = new FormData();
    body.set("date", date);
    body.set("caption", text);
    body.set("file", await shrink(file), "photo.jpg");
    const res = await fetch("/api/photos", { method: "POST", body });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) setError(json.error ?? "Could not upload the photo.");
    else router.refresh();
  }

  async function remove() {
    if (!confirm("Remove this photo?")) return;
    setBusy(true);
    await fetch(`/api/photos?date=${date}`, { method: "DELETE" });
    setBusy(false);
    router.refresh();
  }

  const picker = (
    <input
      ref={input}
      type="file"
      accept="image/*"
      className="hidden"
      onChange={(e) => {
        const f = e.target.files?.[0];
        e.target.value = "";
        if (f) upload(f);
      }}
    />
  );

  if (!url) {
    return (
      <div>
        {picker}
        <button
          onClick={() => input.current?.click()}
          disabled={busy}
          className={
            compact
              ? "inline-flex items-center gap-2 rounded-2xl bg-white/20 px-3.5 py-2 text-sm font-extrabold text-white ring-1 ring-white/25 transition hover:bg-white/30 disabled:opacity-60"
              : "flex w-full flex-col items-center gap-2 rounded-4xl border-2 border-dashed border-line bg-cream px-4 py-8 font-extrabold text-ink-soft transition hover:border-grape-300 hover:text-grape-600 disabled:opacity-60"
          }
        >
          {busy ? <Loader2 className="size-6 animate-spin" /> : compact ? <Camera className="size-4" /> : <ImagePlus className="size-7" />}
          {busy ? "Uploading…" : compact ? "Add today's photo" : "Add a photo of this day"}
        </button>
        {!compact && (
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={200}
            placeholder="Caption (optional)"
            className="mt-2 h-11 w-full rounded-2xl border-2 border-line bg-white px-3.5 font-semibold outline-none focus:border-grape-300"
          />
        )}
        {error && <p className="mt-2 text-sm font-bold text-coral-500">{error}</p>}
      </div>
    );
  }

  return (
    <figure className="overflow-hidden rounded-4xl bg-white shadow-soft ring-1 ring-line">
      {picker}
      {/* eslint-disable-next-line @next/next/no-img-element -- short-lived signed URL from private storage */}
      <img src={url} alt={caption ?? "Photo of the day"} className="max-h-[70vh] w-full object-cover" />
      <figcaption className="flex items-center gap-2 p-3">
        <span className="min-w-0 flex-1 font-bold text-ink-soft">{caption}</span>
        <button onClick={() => input.current?.click()} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-extrabold text-grape-600 hover:bg-grape-50">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />} Change
        </button>
        <button onClick={remove} disabled={busy} aria-label="Remove photo" className="grid size-9 place-items-center rounded-xl text-muted hover:bg-coral-100 hover:text-coral-500">
          <Trash2 className="size-4" />
        </button>
      </figcaption>
      {error && <p className="px-3 pb-3 text-sm font-bold text-coral-500">{error}</p>}
    </figure>
  );
}
