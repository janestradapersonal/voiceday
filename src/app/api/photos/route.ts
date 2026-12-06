import { NextResponse } from "next/server";
import { z } from "zod";
import { MAX_PHOTO_BYTES, PHOTO_BUCKET } from "@/lib/config";
import { requireProfile } from "@/lib/data/auth";
import { addDays, todayIn } from "@/lib/dates";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** Upload (or replace) the photo memory for a day. */
export async function POST(request: Request) {
  const { supabase, profile } = await requireProfile();
  const form = await request.formData().catch(() => null);
  const date = dateSchema.safeParse(form?.get("date"));
  const file = form?.get("file");
  const caption = String(form?.get("caption") ?? "").trim().slice(0, 200) || null;
  if (!date.success) return NextResponse.json({ error: "Invalid date." }, { status: 400 });
  if (date.data > addDays(todayIn(profile.timezone), 1)) return NextResponse.json({ error: "You can't add photos to future days." }, { status: 400 });
  if (!(file instanceof Blob) || !TYPES[file.type]) return NextResponse.json({ error: "Please choose a JPG, PNG or WebP image." }, { status: 400 });
  if (file.size > MAX_PHOTO_BYTES) return NextResponse.json({ error: "That photo is too big (max 5 MB)." }, { status: 400 });

  const path = `${profile.id}/${date.data}-${crypto.randomUUID().slice(0, 8)}.${TYPES[file.type]}`;
  const { error: upErr } = await supabase.storage.from(PHOTO_BUCKET).upload(path, file, { contentType: file.type });
  if (upErr) return NextResponse.json({ error: "Could not upload the photo. Please try again." }, { status: 500 });

  const { data: old } = await supabase.from("day_photos").select("path").eq("user_id", profile.id).eq("photo_date", date.data).maybeSingle();
  const { error } = await supabase
    .from("day_photos")
    .upsert({ user_id: profile.id, photo_date: date.data, path, caption }, { onConflict: "user_id,photo_date" });
  if (error) {
    await supabase.storage.from(PHOTO_BUCKET).remove([path]);
    return NextResponse.json({ error: "Could not save the photo." }, { status: 500 });
  }
  if (old?.path && old.path !== path) await supabase.storage.from(PHOTO_BUCKET).remove([old.path]);
  return NextResponse.json({ ok: true });
}

/** Remove the photo of a day. */
export async function DELETE(request: Request) {
  const { supabase, profile } = await requireProfile();
  const date = dateSchema.safeParse(new URL(request.url).searchParams.get("date"));
  if (!date.success) return NextResponse.json({ error: "Invalid date." }, { status: 400 });
  const { data: row } = await supabase.from("day_photos").select("path").eq("user_id", profile.id).eq("photo_date", date.data).maybeSingle();
  if (!row) return NextResponse.json({ ok: true });
  await supabase.storage.from(PHOTO_BUCKET).remove([row.path]);
  await supabase.from("day_photos").delete().eq("user_id", profile.id).eq("photo_date", date.data);
  return NextResponse.json({ ok: true });
}
