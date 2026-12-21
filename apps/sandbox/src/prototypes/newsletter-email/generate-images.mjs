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

// ── The Madison AI lockup, white wordmark, for navy grounds ──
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

// The same lockup with a navy wordmark, for designs that open on a light sheet.
await svgPng(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 909 116"><g fill="${NAVY}">${paths("WordmarkPaths")}</g>${paths("MarkPaths")}</svg>`,
  400,
  "madison-logo-navy.png",
);

// ── Client logos for "New to the Madison AI Family" ──
// All on the same see-through square, so a row of names lines up whatever shape
// the logos are. The list matches content/newsletter/clients.ts.
const CLIENTS = [
  "deforest", "centerville", "newark", "indian-wells", "prairie", "castle-pines", "herriman",
  "fort-myers-beach", "cooper-city", "culver-city", "newport-beach", "dublin", "aspen", "milpitas",
];
for (const name of CLIENTS) {
  await sharp(join(src, `prototypes/landing/logos/${name}.png`))
    .resize({ width: 224, height: 224, fit: "contain", background: "#FFFFFF00" })
    .png({ compressionLevel: 9 })
    .toFile(join(outDir, `client-${name}.png`));
}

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

// ── Customer seals and feature icons: no longer in the template, kept for emails already sent.
// Beverly Hills arrives as SVG; the other family seals are already PNG ──
await svgPng(await readFile(join(here, "family-beverly-hills.svg"), "utf8"), 250, "family-beverly-hills.png");

// ── Feature icons (Lucide 0.575), blue on a pale blue disc ──
const ICONS = {
  search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
  table:
    '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18M3 15h18M9 9v12M15 9v12"/>',
  paperclip:
    '<path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"/>',
  "map-pin":
    '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  "calendar":
    '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  "file-text":
    '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  "users":
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
  "shield-check":
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  "sparkles":
    '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>',
  "zap":
    '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  "chart-column":
    '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  "message-square":
    '<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/>',
  "lightbulb":
    '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  "clock":
    '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  "globe":
    '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  "mail":
    '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
};
for (const [name, body] of Object.entries(ICONS)) {
  await svgPng(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="${BLUE_SUBTLE}"/><g transform="translate(12 12)" fill="none" stroke="${BLUE}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`,
    96,
    `icon-${name}.png`,
  );
}

console.log(`Images written to ${outDir}`);
