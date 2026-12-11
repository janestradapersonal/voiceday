import { NextResponse } from "next/server";
import { widgetData } from "@/lib/widget-data";

const noStore = { "Cache-Control": "no-store" };

/**
 * Data for the home-screen widget (Scriptable on iPhone). Authenticated by the
 * user's secret widget token (?t=...), not by a session. Returns only the
 * streak, whether today is done and the first name — never diary content.
 */
export async function GET(request: Request) {
  const data = await widgetData(new URL(request.url).searchParams.get("t") ?? "");
  if ("error" in data) return NextResponse.json(data, { status: data.error === "invalid_token" ? 401 : 503, headers: noStore });
  return NextResponse.json(data, { headers: noStore });
}
