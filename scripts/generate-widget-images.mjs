// Renders Pip (cheer = day done / sad = day not done) as PNGs for the home-screen widget
// (Scriptable can't draw SVG). The two moods are deliberately VERY different:
// cheer = bright purple, arms up, sparkles, big smile · sad = grey, rain cloud, tears.
// Run: node scripts/generate-widget-images.mjs
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const palette = {
  cheer: { b1: "#a585ff", b2: "#6741e0", g1: "#ffe08f", g2: "#ffa31a", stand: "#5130b8", grill: "#e67a00" },
  sad: { b1: "#b9b6c6", b2: "#7d7990", g1: "#dedbe5", g2: "#a9a5b6", stand: "#6b6780", grill: "#8a8698" },
};

const extras = {
  cheer: `
    <circle cx="60" cy="60" r="72" fill="#ffd54a" opacity="0.28"/>
    <path d="M30 62 Q14 50 10 30" fill="none" stroke="#5130b8" stroke-width="7" stroke-linecap="round"/>
    <path d="M90 62 Q106 50 110 30" fill="none" stroke="#5130b8" stroke-width="7" stroke-linecap="round"/>
    <circle cx="10" cy="27" r="6" fill="#9b7bff"/><circle cx="110" cy="27" r="6" fill="#9b7bff"/>
    <g fill="#ffb400">
      <path d="M8 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>
      <path d="M112 -8l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z"/>
      <path d="M-6 84l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
      <path d="M124 78l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
    </g>`,
  sad: `
    <g fill="#8f8ba3">
      <circle cx="44" cy="-4" r="11"/><circle cx="60" cy="-10" r="14"/><circle cx="77" cy="-3" r="10"/>
      <rect x="34" y="-4" width="52" height="10" rx="5"/>
    </g>
    <g stroke="#6fb7ff" stroke-width="3" stroke-linecap="round"><path d="M44 12l-2 5M60 10l-2 5M76 12l-2 5"/></g>`,
};

const face = {
  cheer: `
    <path d="M43 59q6 -8 12 0M65 59q6 -8 12 0" fill="none" stroke="#23212b" stroke-width="3.8" stroke-linecap="round"/>
    <ellipse cx="40" cy="69" rx="6" ry="3.5" fill="#ff7eb3" opacity="0.85"/><ellipse cx="80" cy="69" rx="6" ry="3.5" fill="#ff7eb3" opacity="0.85"/>
    <path d="M46 68q14 20 28 0z" fill="#23212b"/>
    <path d="M53 76q7 6 14 0q-7 -4 -14 0z" fill="#ff7eb3"/>`,
  sad: `
    <path d="M42 50l12 -4M78 50l-12 -4" stroke="#23212b" stroke-width="3" stroke-linecap="round"/>
    <path d="M43 58q6 5 12 0M65 58q6 5 12 0" fill="none" stroke="#23212b" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M46 62q-4 8 -1 14q4 -2 1 -14zM74 62q4 8 1 14q-4 -2 -1 -14z" fill="#5fb0ff"/>
    <path d="M50 80q10 -9 20 0" fill="none" stroke="#23212b" stroke-width="3.8" stroke-linecap="round"/>`,
};

const pip = (mood) => {
  const c = palette[mood];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-16 -26 152 170" width="456" height="510">
  <defs>
    <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.b1}"/><stop offset="1" stop-color="${c.b2}"/></linearGradient>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.g1}"/><stop offset="1" stop-color="${c.g2}"/></linearGradient>
  </defs>
  ${mood === "cheer" ? extras.cheer : ""}
  <path d="M60 104v14" stroke="${c.stand}" stroke-width="8" stroke-linecap="round"/>
  <path d="M40 126h40" stroke="${c.stand}" stroke-width="8" stroke-linecap="round"/>
  <path d="M24 66c0 22 16 38 36 38s36-16 36-38" fill="none" stroke="${c.stand}" stroke-width="7" stroke-linecap="round"/>
  <rect x="30" y="${mood === "sad" ? 12 : 8}" width="60" height="${mood === "sad" ? 84 : 88}" rx="30" fill="url(#b)"/>
  <path d="M30 ${mood === "sad" ? 42 : 38}a30 30 0 0 1 60 0z" fill="url(#g)"/>
  <g stroke="${c.grill}" stroke-width="2.5" stroke-linecap="round" opacity="0.55"><path d="M44 ${mood === "sad" ? 24 : 20}v16M54 ${mood === "sad" ? 17 : 13}v23M66 ${mood === "sad" ? 17 : 13}v23M76 ${mood === "sad" ? 24 : 20}v16"/></g>
  ${face[mood]}
  ${mood === "sad" ? extras.sad : ""}
</svg>`;
};

mkdirSync("public/widget", { recursive: true });
for (const mood of ["cheer", "sad"]) {
  await sharp(Buffer.from(pip(mood))).png().toFile(`public/widget/pip-${mood}.png`);
  console.log(`public/widget/pip-${mood}.png`);
}
