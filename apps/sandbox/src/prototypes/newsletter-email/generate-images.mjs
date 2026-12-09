/* global process, URL, Buffer, console */
// Builds the newsletter email's images into apps/site/public/email-r7m2xq/,
// which the site serves at https://madisonai.com/email-r7m2xq/.
//
// Email apps only show images from a public web address, and most of them
// (Gmail, Outlook) can't show SVG, so every logo and icon becomes a PNG here.
// Images are made at twice the size they show at, so they stay sharp on
// high-resolution screens.
//
// Needs the `sharp` image library, which is not a project dependency:
//   SHARP_ENTRY=/path/to/node_modules/sharp/lib/index.js node generate-images.mjs

import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const sharpModule = await import(process.env.SHARP_ENTRY ?? "sharp");
const sharp = sharpModule.default ?? sharpModule;

const here = fileURLToPath(new URL(".", import.meta.url));
const src = join(here, "..", "..");
const outDir = join(here, "../../../../site/public/email-r7m2xq");
await mkdir(outDir, { recursive: true });

const NAVY = "#202E3B";
const BLUE = "#147AC2";
const BLUE_SUBTLE = "#DDF0FD";

// Rasterised at a density that lands just above the target width, so a very
// large SVG doesn't blow past sharp's limits.
const svgPng = (svg, width, file) => {
  const svgWidth = Number(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+)/.exec(svg)?.[1] ?? width);
  return sharp(Buffer.from(svg), { density: Math.max(1, (72 * width * 1.5) / svgWidth) })
    .resize({ width })
    .png({ compressionLevel: 9 })
    .toFile(join(outDir, file));
};

// ── The Madison AI lockup, white wordmark, for the navy header and footer ──
const lockup = await readFile(join(src, "prototypes/landing/nav-footer-logo.tsx"), "utf8");
const paths = (fn) => {
  const body = lockup.slice(lockup.indexOf(`function ${fn}`));
  return body.slice(0, body.indexOf("</>")).match(/<path[\s\S]*?\/>/g).join("")
    .replace(/fillRule/g, "fill-rule").replace(/clipRule/g, "clip-rule");
};
await svgPng(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 909 116"><g fill="#FFFFFF">${paths("WordmarkPaths")}</g>${paths("MarkPaths")}</svg>`,
  400,
  "madison-logo-white.png",
);

// ── The session cover, corners rounded over the navy it sits on ──
const COVER_W = 1120;
const COVER_H = 630;
const RADIUS = 24;
const cover = await sharp(join(src, "content/webinars/assets/ai-powering-services-threefold-card.avif"))
  .resize(COVER_W, COVER_H)
  .toBuffer();
const mask = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${COVER_W}" height="${COVER_H}"><rect width="${COVER_W}" height="${COVER_H}" rx="${RADIUS}" fill="#fff"/></svg>`,
);
const rounded = await sharp(cover).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
await sharp({ create: { width: COVER_W, height: COVER_H, channels: 3, background: NAVY } })
  .composite([{ input: rounded }])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(join(outDir, "cover-311-recap.jpg"));

// ── Beverly Hills arrives as SVG; the other family seals are already PNG ──
await svgPng(await readFile(join(here, "family-beverly-hills.svg"), "utf8"), 250, "family-beverly-hills.png");

// ── Feature icons (Lucide), blue on a pale blue disc ──
const ICONS = {
  search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
  table:
    '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18M3 15h18M9 9v12M15 9v12"/>',
  paperclip:
    '<path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"/>',
  "map-pin":
    '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
};
for (const [name, body] of Object.entries(ICONS)) {
  await svgPng(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="${BLUE_SUBTLE}"/><g transform="translate(12 12)" fill="none" stroke="${BLUE}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`,
    96,
    `icon-${name}.png`,
  );
}

console.log(`Images written to ${outDir}`);
