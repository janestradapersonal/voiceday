/** Scriptable (iOS) widget script for VoiceDay. The token is the user's secret widget token. */
export function buildWidgetScript(token: string, base: string) {
  return `// VoiceDay widget for Scriptable — your streak and Pip's mood.
// Keep this code private: it contains your personal widget key.
const TOKEN = "${token}";
const BASE = "${base}";

// The whole widget is one picture drawn by VoiceDay (big Pip, your streak, a background
// that changes with your day), so its design can improve without copying this script again.
async function picture() {
  const fm = FileManager.local();
  const path = fm.joinPath(fm.cacheDirectory(), "voiceday-widget.png");
  try {
    const r = new Request(BASE + "/api/widget/image?t=" + TOKEN + "&v=" + Date.now());
    r.timeoutInterval = 20;
    const img = await r.loadImage();
    fm.writeImage(path, img);
    return img;
  } catch (e) {
    return fm.fileExists(path) ? fm.readImage(path) : null;
  }
}

const w = new ListWidget();
w.url = BASE + "/practice";
const img = await picture();
if (img) {
  w.backgroundImage = img;
  w.setPadding(0, 0, 0, 0);
} else {
  w.backgroundColor = new Color("#2b2f3d");
  const t = w.addText("Can't reach VoiceDay right now.");
  t.font = Font.semiboldRoundedSystemFont(13);
  t.textColor = Color.white();
}

w.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);
if (config.runsInWidget) Script.setWidget(w);
else await w.presentSmall();
Script.complete();
`;
}
