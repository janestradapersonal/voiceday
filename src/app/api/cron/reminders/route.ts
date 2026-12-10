import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import webpush from "web-push";

export const maxDuration = 60;

/**
 * Hourly job (GitHub Actions → here). Sends "2 hours left" reminders to every device whose
 * owner hasn't done today's 3 minutes and for whom it's 22:00+ locally. Protected by CRON_SECRET.
 */
async function run(request: Request) {
  const secret = process.env.CRON_SECRET;
  const vapidPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "BGqIWFyfLXrVNsD8_qi4U1OXN07A8YgNetnhOPpTMXm9EbVqXDdGySlkNpytqpFokRvUoSwjFMZDP3Bpw9SRskM";
  const vapidPrivate = process.env.VAPID_PRIVATE_KEY;
  if (!secret || !vapidPublic || !vapidPrivate) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "forbidden" }, { status: 401 });

  webpush.setVapidDetails("https://voiceday.vercel.app", vapidPublic, vapidPrivate);
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.rpc("claim_push_reminders", { p_secret: secret });
  if (error) return NextResponse.json({ error: "db" }, { status: 500 });

  const rows = (data ?? []) as { id: string; endpoint: string; p256dh: string; auth: string; name: string }[];
  let sent = 0;
  let dropped = 0;
  await Promise.all(
    rows.map(async (r) => {
      const payload = JSON.stringify({
        title: "Pip misses you 🥺",
        body: `${r.name ? `${r.name}, only` : "Only"} 2 hours left! Do your 3 minutes to keep your streak.`,
        url: "/practice",
      });
      try {
        await webpush.sendNotification({ endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } }, payload, { TTL: 3 * 3600, urgency: "high" });
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) {
          await supabase.rpc("drop_push_subscription", { p_secret: secret, p_id: r.id });
          dropped++;
        }
      }
    }),
  );
  return NextResponse.json({ due: rows.length, sent, dropped });
}

export const GET = run;
export const POST = run;
