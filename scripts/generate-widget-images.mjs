// Renders Pip (happy / sad) as PNGs for the home-screen widget (Scriptable can't draw SVG).
// Run: node scripts/generate-widget-images.mjs
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const face = {
  cheer: `
    <ellipse cx="49" cy="57" rx="6" ry="5" fill="#fff"/><ellipse cx="71" cy="57" rx="6" ry="5" fill="#fff"/>
    <circle cx="50" cy="58" r="3.4" fill="#23212b"/><circle cx="72" cy="58" r="3.4" fill="#23212b"/>
    <circle cx="51" cy="56.5" r="1.1" fill="#fff"/><circle cx="73" cy="56.5" r="1.1" fill="#fff"/>
    <path d="M50 70q10 12 20 0z" fill="#23212b"/>`,
  sad: `
    <ellipse cx="49" cy="57" rx="6" ry="7" fill="#fff"/><ellipse cx="71" cy="57" rx="6" ry="7" fill="#fff"/>
    <circle cx="50" cy="58" r="3.4" fill="#23212b"/><circle cx="72" cy="58" r="3.4" fill="#23212b"/>
    <circle cx="51" cy="56.5" r="1.1" fill="#fff"/><circle cx="73" cy="56.5" r="1.1" fill="#fff"/>
    <path d="M41 48l12 -5M79 48l-12 -5" stroke="#23212b" stroke-width="3" stroke-linecap="round"/>
    <path d="M43 66q-3 5 0 7q3-2 0-7z" fill="#7cc8ff"/>
    <path d="M51 76q9 -7 18 0" fill="none" stroke="#23212b" stroke-width="3.5" stroke-linecap="round"/>`,
};

const pip = (mood) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" width="480" height="560">
  <defs>
    <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b7bff"/><stop offset="1" stop-color="#6741e0"/></linearGradient>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98a"/><stop offset="1" stop-color="#ffad1f"/></linearGradient>
  </defs>
  <path d="M60 104v14" stroke="#5130b8" stroke-width="8" stroke-linecap="round"/>
  <path d="M40 126h40" stroke="#5130b8" stroke-width="8" stroke-linecap="round"/>
  <path d="M24 66c0 22 16 38 36 38s36-16 36-38" fill="none" stroke="#5130b8" stroke-width="7" stroke-linecap="round"/>
  <rect x="30" y="8" width="60" height="88" rx="30" fill="url(#b)"/>
  <path d="M30 38a30 30 0 0 1 60 0z" fill="url(#g)"/>
  <g stroke="#e67a00" stroke-width="2.5" stroke-linecap="round" opacity="0.55"><path d="M44 20v16M54 13v23M66 13v23M76 20v16"/></g>
  <ellipse cx="40" cy="70" rx="5" ry="3" fill="#ff9ec4" opacity="0.6"/><ellipse cx="80" cy="70" rx="5" ry="3" fill="#ff9ec4" opacity="0.6"/>
  ${face[mood]}
</svg>`;

mkdirSync("public/widget", { recursive: true });
for (const mood of ["cheer", "sad"]) {
  await sharp(Buffer.from(pip(mood))).png().toFile(`public/widget/pip-${mood}.png`);
  console.log(`public/widget/pip-${mood}.png`);
}
