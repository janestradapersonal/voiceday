/** Scriptable (iOS) widget script for VoiceDay. The token is the user's secret widget token. */
export function buildWidgetScript(token: string, base: string) {
  return `// VoiceDay widget for Scriptable — your streak and Pip's mood.
// Keep this code private: it contains your personal widget key.
const TOKEN = "${token}";
const BASE = "${base}";

async function load() {
  try {
    const r = new Request(BASE + "/api/widget?t=" + TOKEN);
    r.timeoutInterval = 15;
    return await r.loadJSON();
  } catch (e) {
    return { error: "offline" };
  }
}

async function pip(mood) {
  const fm = FileManager.local();
  const path = fm.joinPath(fm.cacheDirectory(), "voiceday-pip-" + mood + ".png");
  try {
    const img = await new Request(BASE + "/widget/pip-" + mood + ".png").loadImage();
    fm.writeImage(path, img);
    return img;
  } catch (e) {
    return fm.fileExists(path) ? fm.readImage(path) : null;
  }
}

const data = await load();
const happy = !data.error && data.activeToday;
const ink = happy ? Color.white() : new Color("#23212b");
const w = new ListWidget();
const bg = new LinearGradient();
bg.colors = happy ? [new Color("#ffc94d"), new Color("#ff9500")] : [new Color("#fff8ec"), new Color("#ffe1b0")];
bg.locations = [0, 1];
w.backgroundGradient = bg;
w.setPadding(12, 12, 12, 12);
w.url = BASE + "/home";

if (data.error) {
  const t = w.addText(data.error === "invalid_token"
    ? "This widget key no longer works. Create a new one in VoiceDay → Settings."
    : "Can't reach VoiceDay right now.");
  t.font = Font.semiboldRoundedSystemFont(13);
  t.textColor = ink;
} else {
  const top = w.addStack();
  top.centerAlignContent();
  const img = await pip(data.mood);
  if (img) {
    const i = top.addImage(img);
    i.imageSize = new Size(46, 54);
  }
  top.addSpacer(4);
  const col = top.addStack();
  col.layoutVertically();
  const num = col.addText(String(data.streak));
  num.font = Font.heavyRoundedSystemFont(38);
  num.textColor = ink;
  num.minimumScaleFactor = 0.5;
  const lbl = col.addText("🔥 day streak");
  lbl.font = Font.boldRoundedSystemFont(11);
  lbl.textColor = ink;
  w.addSpacer();
  const msg = w.addText(happy
    ? "Done today! Pip is happy 🎉"
    : data.streak > 0 ? "Pip misses you. Keep your streak!" : "Tell Pip about your day 🎙️");
  msg.font = Font.boldRoundedSystemFont(12);
  msg.textColor = ink;
  msg.minimumScaleFactor = 0.7;
}

w.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);
if (config.runsInWidget) Script.setWidget(w);
else await w.presentSmall();
Script.complete();
`;
}
