// Generates PWA / iOS icons from the VoiceDay logo. Run: node scripts/generate-icons.mjs
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const bubble = (scale = 1, offset = 0) => `
  <g transform="translate(${offset} ${offset}) scale(${scale})">
    <path d="M14 30c0-9.4 8-16 18-16s18 6.6 18 16-8 16-18 16c-2.3 0-4.5-.3-6.5-1L17 49l2.3-7.4C16 38.8 14 34.6 14 30z" fill="#fff"/>
    <g fill="#ff8a00">
      <rect x="22" y="26" width="4" height="8" rx="2"/><rect x="28" y="21" width="4" height="18" rx="2"/>
      <rect x="34" y="24" width="4" height="12" rx="2"/><rect x="40" y="27.5" width="4" height="5" rx="2"/>
    </g>
  </g>`;
const grad = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc34d"/><stop offset="1" stop-color="#ff8a00"/></linearGradient></defs>`;

// Rounded icon (browsers, Android "any")
const rounded = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${grad}<rect width="64" height="64" rx="14" fill="url(#g)"/>${bubble()}</svg>`;
// Full-bleed square (iOS rounds corners itself; Android maskable needs a safe zone)
const square = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${grad}<rect width="64" height="64" fill="url(#g)"/>${bubble()}</svg>`;
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${grad}<rect width="64" height="64" fill="url(#g)"/>${bubble(0.75, 8)}</svg>`;

await mkdir("public/icons", { recursive: true });
const out = [
  [rounded, 192, "public/icons/icon-192.png"],
  [rounded, 512, "public/icons/icon-512.png"],
  [maskable, 512, "public/icons/maskable-512.png"],
  [square, 180, "public/icons/apple-touch-icon.png"],
];
for (const [svg, size, file] of out) {
  await sharp(Buffer.from(svg), { density: 600 }).resize(size, size).png().toFile(file);
  console.log("✓", file);
}
