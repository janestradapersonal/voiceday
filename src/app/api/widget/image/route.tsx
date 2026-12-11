import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { widgetData } from "@/lib/widget-data";

const SIZE = 600; // a small (2×2) iPhone widget, drawn at 3×

/**
 * The whole widget as one picture: big Pip, the streak and a background that changes
 * completely with the day — bright purple when today is done, a grey rainy sky when not.
 * The Scriptable script only shows this image, so design changes never need a new script.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  // Local design preview only: /api/widget/image?demo=done|sad
  const demo = process.env.NODE_ENV !== "production" ? url.searchParams.get("demo") : null;
  const data = demo
    ? { name: "Demo", streak: 12, activeToday: demo === "done", stops: demo === "done" ? 3 : 1, mood: demo === "done" ? ("cheer" as const) : ("sad" as const), today: "" }
    : await widgetData(url.searchParams.get("t") ?? "");
  const headers = { "Cache-Control": "no-store" };
  if ("error" in data) {
    return new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 50, background: "#2b2f3d", color: "white", fontSize: 40, textAlign: "center" }}>
          {data.error === "invalid_token" ? "This widget key no longer works. Create a new one in VoiceDay → Settings." : "Can't reach VoiceDay right now."}
        </div>
      ),
      { width: SIZE, height: SIZE, headers },
    );
  }

  const done = data.activeToday;
  const file = done ? "pip-cheer.png" : "pip-sad.png";
  const pip = await readFile(join(process.cwd(), "public/widget", file))
    .then((png) => `data:image/png;base64,${png.toString("base64")}`)
    .catch(() => `${url.origin}/widget/${file}`); // fallback: the public file
  const pipH = 500;
  const pipW = Math.round((pipH * 456) / 510);
  const ink = done ? "#ffffff" : "#e7e8ee";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: done ? "linear-gradient(150deg, #7c4dff 0%, #c64bdf 55%, #ff7a9a 100%)" : "linear-gradient(165deg, #6b7184 0%, #3a3f50 55%, #23262f 100%)",
        }}
      >
        {/* Decoration: sparkles when done, rain when not */}
        {done
          ? [
              [70, 470, 22], [500, 70, 26], [440, 170, 14], [250, 40, 12], [540, 330, 16], [180, 540, 12],
            ].map(([x, y, s], i) => (
              <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: s, background: "rgba(255,255,255,0.75)" }} />
            ))
          : [
              [60, 20], [150, 120], [250, 0], [360, 90], [470, 10], [540, 150], [90, 300], [200, 420], [520, 400],
            ].map(([x, y], i) => (
              <div key={i} style={{ position: "absolute", left: x, top: y, width: 6, height: 54, borderRadius: 6, background: "rgba(150,200,255,0.35)", transform: "rotate(14deg)" }} />
            ))}

        {/* Pip, big */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pip} width={pipW} height={pipH} alt="" style={{ position: "absolute", right: -70, bottom: -40 }} />

        {/* Streak */}
        <div style={{ position: "absolute", left: 40, top: 30, display: "flex", flexDirection: "column", color: ink }}>
          <div style={{ display: "flex", fontSize: 150, lineHeight: 1, letterSpacing: -6 }}>{data.streak}</div>
          <div style={{ display: "flex", fontSize: 36, marginTop: 4, opacity: 0.95 }}>{data.streak === 1 ? "day streak" : "days streak"}</div>
        </div>

        {/* Status pill */}
        <div
          style={{
            position: "absolute",
            left: 36,
            bottom: 40,
            display: "flex",
            padding: "12px 28px",
            borderRadius: 999,
            fontSize: 38,
            background: done ? "#ffffff" : "#ffc94d",
            color: done ? "#6a3df0" : "#23212b",
          }}
        >
          {done ? "Done!" : `${data.stops}/3 stops`}
        </div>
      </div>
    ),
    { width: SIZE, height: SIZE, headers },
  );
}
