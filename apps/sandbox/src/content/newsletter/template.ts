import { z } from "zod";

// ============================================================================
// The Madison newsletter email, as a template.
//
// `renderNewsletter(content)` turns plain copy into a complete HTML email built
// the way email has to be: tables, inline styles, Outlook fallbacks, a phone
// layout, and HubSpot's required footer tokens. Every piece of copy is escaped,
// so whatever someone types appears exactly as written and can't break the
// email. Two small conventions are supported in the copy:
//
//   **like this**  highlights a phrase (blue, or bold, depending on where)
//   a line break   in a text box becomes a line break in the email
//
// The hex values below are Madison tokens resolved to plain colors, because
// email clients can't read CSS variables.
// ============================================================================

/** Where the email's images are hosted (public, kept out of search engines). */
export const IMAGE_ORIGIN = "https://madisonai.com/email-r7m2xq/";

/** Icons available for feature rows; each is `icon-<name>.png` on the image host. */
export const FEATURE_ICONS = [
  "search",
  "table",
  "paperclip",
  "calendar",
  "file-text",
  "users",
  "shield-check",
  "sparkles",
  "zap",
  "chart-column",
  "message-square",
  "lightbulb",
  "clock",
  "globe",
  "mail",
  "map-pin",
] as const;

export type FeatureIcon = (typeof FEATURE_ICONS)[number];

const LeadItemSchema = z.object({
  lead: z.string(),
  body: z.string(),
});

const HeroSchema = z.object({
  tagline: z.string(),
  kicker: z.string(),
  eyebrow: z.string(),
  title: z.string(),
  intro: z.string(),
  imageUrl: z.string(),
  imageAlt: z.string(),
  imageLink: z.string(),
});

const TakeawaysSchema = z.object({
  show: z.boolean(),
  items: z.array(LeadItemSchema),
});

const RecapSchema = z.object({
  show: z.boolean(),
  buttonLabel: z.string(),
  buttonUrl: z.string(),
  partnerLabel: z.string(),
  partnerUrl: z.string(),
});

const UpNextSchema = z.object({
  show: z.boolean(),
  label: z.string(),
  month: z.string(),
  day: z.string(),
  title: z.string(),
  body: z.string(),
  bullets: z.array(LeadItemSchema),
  whenLabel: z.string(),
  when: z.string(),
  buttonLabel: z.string(),
  buttonUrl: z.string(),
});

const FeatureSchema = z.object({
  icon: z.enum(FEATURE_ICONS),
  lead: z.string(),
  body: z.string(),
});

const FeaturesSchema = z.object({
  show: z.boolean(),
  label: z.string(),
  heading: z.string(),
  items: z.array(FeatureSchema),
});

const FamilySchema = z.object({
  show: z.boolean(),
  label: z.string(),
});

const EventSchema = z.object({
  date: z.string(),
  name: z.string(),
  place: z.string(),
});

const EventsSchema = z.object({
  show: z.boolean(),
  heading: z.string(),
  items: z.array(EventSchema),
  connectLine: z.string(),
  buttonLabel: z.string(),
  buttonUrl: z.string(),
});

const FooterSchema = z.object({
  tagline: z.string(),
  contactLabel: z.string(),
  contactEmail: z.string(),
});

export const NewsletterSchema = z.object({
  subject: z.string(),
  preheader: z.string(),
  hero: HeroSchema,
  takeaways: TakeawaysSchema,
  recap: RecapSchema,
  upNext: UpNextSchema,
  features: FeaturesSchema,
  family: FamilySchema,
  events: EventsSchema,
  footer: FooterSchema,
});

export type NewsletterContent = z.infer<typeof NewsletterSchema>;
export type LeadItem = z.infer<typeof LeadItemSchema>;
export type Feature = z.infer<typeof FeatureSchema>;
export type NewsletterEvent = z.infer<typeof EventSchema>;

// ── Colors (Madison tokens as hex) ──────────────────────────────────────────
const NAVY = "#202E3B";
const NAVY_RAISED = "#293845";
const NAVY_BORDER = "#4B5A67";
const NAVY_RULE = "#33414D";
const CANVAS = "#EAE5DF";
const PANEL = "#F2EFEC";
const SURFACE = "#FBFAF9";
const TEXT = "#2C2925";
const TEXT_2 = "#5D564C";
const TEXT_3 = "#675F54";
const ON_NAVY = "#BFD4DE";
const BLUE = "#147AC2";
const BLUE_INK = "#1169A6";
const BLUE_ON_NAVY = "#3DA3EB";
const BLUE_SUBTLE = "#DDF0FD";
const BORDER = "#DBD5CB";
const FOOTER_FINE = "#B2AB9F";

const SANS = "Inter, Helvetica, Arial, sans-serif";
const SERIF = "Lora, Georgia, 'Times New Roman', serif";

// ── Text helpers ────────────────────────────────────────────────────────────

/** Escapes copy for HTML text and for attribute values (which are always double-quoted). */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Escapes copy, turns line breaks into <br>, and wraps each **phrase** in the
 * given highlight tag.
 */
function copy(text: string, highlight: (inner: string) => string): string {
  return escapeHtml(text.trim())
    .replace(/\*\*(.+?)\*\*/g, (_, inner: string) => highlight(inner))
    .replace(/\r?\n/g, "<br>");
}

/** Copy with no highlight styling (any ** markers are simply dropped). */
const plain = (text: string) => copy(text, (inner) => inner);

/** Blank-line-separated paragraphs. */
const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

/**
 * Only links that are safe in an email: web, mail and phone links, and
 * HubSpot's own {{ tokens }}. A bare domain gets https:// added; anything else
 * (javascript: and the like) becomes an empty link.
 */
export function safeUrl(url: string): string {
  const u = url.trim();
  if (!u) return "";
  if (/^(https?:|mailto:|tel:)/i.test(u) || /^\{\{.*\}\}$/.test(u)) return escapeHtml(u);
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(u)) return escapeHtml(`https://${u}`);
  return "";
}

const has = (...values: string[]) => values.every((v) => v.trim() !== "");

/** List items someone has actually written something in; empty rows are left out of the email. */
const written = <T extends { lead: string; body: string }>(items: T[]) =>
  items.filter((item) => has(item.lead) || has(item.body));

// ── Building blocks ─────────────────────────────────────────────────────────

function eyebrow(text: string, color: string, extra = "") {
  return `<td style="font-family:${SANS}; font-size:13px; line-height:18px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:${color};${extra}">
            ${plain(text)}
          </td>`;
}

function solidButton(label: string, url: string, size: "lg" | "md") {
  const pad = size === "lg" ? "15px 26px" : "14px 22px";
  const font = size === "lg" ? 16 : 15;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="btn-blue" bgcolor="${BLUE}" style="background-color:${BLUE}; border-radius:10px;">
                  <a href="${safeUrl(url)}" target="_blank" style="display:inline-block; padding:${pad}; font-family:${SANS}; font-size:${font}px; line-height:20px; font-weight:600; color:#FFFFFF; border-radius:10px; white-space:nowrap;">${plain(label)}</a>
                </td>
              </tr>
            </table>`;
}

function outlineButton(label: string, url: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate; border-spacing:0;">
                    <tr>
                      <td style="border:2px solid ${BLUE}; border-radius:10px;">
                        <a href="${safeUrl(url)}" target="_blank" style="display:inline-block; padding:11px 20px; font-family:${SANS}; font-size:15px; line-height:20px; font-weight:600; color:${BLUE_INK}; border-radius:10px; white-space:nowrap;">${plain(label)}</a>
                      </td>
                    </tr>
                  </table>`;
}

/** A pale inset strip with copy on the left and a button on the right (stacks on phones). */
function insetRow(left: string, right: string) {
  const leftCell = left
    ? `<td class="stack" valign="middle" style="padding:18px 20px; font-family:${SANS}; font-size:16px; line-height:24px; color:${TEXT};">
                  ${left}
                </td>`
    : "";
  const rightCell = right
    ? `<td class="stack${left ? " stack-tight" : ""}" valign="middle" align="${left ? "right" : "left"}" style="padding:18px 20px;">
                  ${right}
                </td>`
    : "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PANEL}" style="border-collapse:separate; border-spacing:0; background-color:${PANEL}; border-radius:14px;">
              <tr>
                ${leftCell}
                ${rightCell}
              </tr>
            </table>`;
}

const card = (rows: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${SURFACE}" style="border-collapse:separate; border-spacing:0; background-color:${SURFACE}; border:1px solid ${BORDER}; border-radius:20px;">
        ${rows}
      </table>`;

// ── Sections ────────────────────────────────────────────────────────────────

function hero(h: NewsletterContent["hero"], closesCard: boolean) {
  const radius = closesCard ? "24px" : "24px 24px 0 0";
  const kicker = has(h.kicker)
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate; border-spacing:0; margin-top:40px;">
        <tr>
          <td bgcolor="${NAVY_RAISED}" style="background-color:${NAVY_RAISED}; border:1px solid ${NAVY_BORDER}; border-radius:999px; padding:8px 16px; font-family:${SANS}; font-size:14px; line-height:20px; color:${CANVAS};">
            <span style="color:${BLUE_ON_NAVY};">&#9679;</span>&nbsp; ${plain(h.kicker)}
          </td>
        </tr>
      </table>`
    : "";
  const eyebrowLine = has(h.eyebrow)
    ? `<p style="margin:32px 0 0; font-family:${SANS}; font-size:13px; line-height:18px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:${BLUE_ON_NAVY};">
        ${plain(h.eyebrow)}
      </p>`
    : "";
  const title = has(h.title)
    ? `<h1 class="h1" style="margin:${has(h.eyebrow) ? 12 : 32}px 0 0; font-family:${SERIF}; font-size:42px; line-height:50px; font-weight:500; letter-spacing:-0.5px; color:#FFFFFF;">
        ${copy(h.title, (t) => `<span style="color:${BLUE_ON_NAVY};">${t}</span>`)}
      </h1>`
    : "";
  const intro = paragraphs(h.intro)
    .map(
      (p) => `<p style="margin:20px 0 0; font-family:${SANS}; font-size:17px; line-height:28px; color:${ON_NAVY};">
        ${copy(p, (t) => `<strong style="color:#FFFFFF;">${t}</strong>`)}
      </p>`,
    )
    .join("\n      ");
  const imgTag = has(h.imageUrl)
    ? `<img class="full" src="${safeUrl(h.imageUrl)}" width="560" alt="${escapeHtml(h.imageAlt.trim())}" style="width:560px; max-width:100%; height:auto; border-radius:12px; color:${ON_NAVY}; font-family:Arial, sans-serif;">`
    : "";
  const image = imgTag
    ? safeUrl(h.imageLink)
      ? `<a href="${safeUrl(h.imageLink)}" target="_blank" style="display:block; margin-top:32px;">${imgTag}</a>`
      : `<div style="margin-top:32px;">${imgTag}</div>`
    : "";
  const tagline = has(h.tagline)
    ? `<td valign="middle" align="right" class="stack tagline" style="font-family:${SANS}; font-size:12px; line-height:16px; letter-spacing:1.5px; text-transform:uppercase; color:${ON_NAVY};">
            ${plain(h.tagline)}
          </td>`
    : "";

  return `  <!-- ════════════ HERO ════════════ -->
  <tr>
    <td bgcolor="${NAVY}" style="background-color:${NAVY}; border-radius:${radius}; padding:32px 40px 48px;" class="px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td valign="middle" class="stack">
            <a href="https://madisonai.com/" target="_blank"><img src="${IMAGE_ORIGIN}madison-logo-white.png" width="168" height="21" alt="Madison AI" style="width:168px; height:auto; color:#FFFFFF; font-family:Arial, sans-serif; font-size:18px; font-weight:bold;"></a>
          </td>
          ${tagline}
        </tr>
      </table>
      ${kicker}
      ${eyebrowLine}
      ${title}
      ${intro}
      ${image}
    </td>
  </tr>
`;
}

function takeawayRows(items: LeadItem[]) {
  return items
    .map((item, i) => {
      const rule = i < items.length - 1 ? ` border-bottom:1px solid ${BORDER};` : "";
      const lead = has(item.lead)
        ? `<strong style="display:block; font-size:18px; line-height:26px; color:${TEXT}; padding-bottom:4px;">${plain(item.lead)}</strong>
            `
        : "";
      return `        <tr>
          <td class="num" width="64" valign="top" style="width:64px; padding:24px 0; font-family:Lora, Georgia, serif; font-size:34px; line-height:34px; font-weight:500; color:${BLUE};${rule}">${String(i + 1).padStart(2, "0")}</td>
          <td valign="top" style="padding:24px 0; font-family:${SANS}; font-size:16px; line-height:26px; color:${TEXT_2};${rule}">
            ${lead}${copy(item.body, (t) => `<strong style="color:${BLUE_INK};">${t}</strong>`)}
          </td>
        </tr>`;
    })
    .join("\n\n");
}

function recapBox(r: NewsletterContent["recap"]) {
  const button = has(r.buttonLabel, r.buttonUrl) ? solidButton(r.buttonLabel, r.buttonUrl, "lg") : "";
  const partnerHref = safeUrl(r.partnerUrl);
  const partner = has(r.partnerLabel)
    ? partnerHref
      ? `<a href="${partnerHref}" target="_blank" style="color:${ON_NAVY}; white-space:nowrap;">${plain(r.partnerLabel)}</a>`
      : `<span style="color:${ON_NAVY};">${plain(r.partnerLabel)}</span>`
    : "";
  if (!button && !partner) return "";
  const buttonCell = button
    ? `<td class="stack" valign="middle" style="padding:24px ${partner ? 0 : 28}px 24px 28px;">
            ${button}
          </td>`
    : "";
  const partnerCell = partner
    ? `<td class="stack${button ? " stack-tight" : ""}" valign="middle" align="${button ? "right" : "left"}" style="padding:24px 28px; font-family:${SANS}; font-size:13px; line-height:18px;">
            ${partner}
          </td>`
    : "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${NAVY}" style="border-collapse:separate; border-spacing:0; background-color:${NAVY}; border-radius:16px;">
        <tr>
          ${buttonCell}
          ${partnerCell}
        </tr>
      </table>`;
}

/** The white half of the hero card: numbered takeaways, then the recap box. */
function heroCardBody(c: NewsletterContent) {
  const parts: { padding: string; html: string }[] = [];
  const takeaways = written(c.takeaways.items);
  if (c.takeaways.show && takeaways.length) {
    parts.push({
      padding: "16px 40px 8px",
      html: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${takeawayRows(takeaways)}
      </table>`,
    });
  }
  const recap = c.recap.show ? recapBox(c.recap) : "";
  if (recap) parts.push({ padding: parts.length ? "8px 40px 40px" : "40px", html: recap });
  if (!parts.length) return "";
  const last = parts.length - 1;
  // With no recap box, the list needs a little more room before the card ends.
  if (!recap) parts[last].padding = "16px 40px 24px";
  return parts
    .map(
      (p, i) => `  <tr>
    <td bgcolor="${SURFACE}" style="background-color:${SURFACE};${i === last ? " border-radius:0 0 24px 24px;" : ""} padding:${p.padding};" class="px">
      ${p.html}
    </td>
  </tr>
`,
    )
    .join("\n");
}

const arrowBullet = `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="28" height="28" align="center" valign="middle" bgcolor="${BLUE_SUBTLE}" style="width:28px; height:28px; border-radius:14px; background-color:${BLUE_SUBTLE}; font-family:Arial, sans-serif; font-size:15px; line-height:28px; font-weight:700; color:${BLUE};">&rarr;</td></tr></table>`;

function upNext(u: NewsletterContent["upNext"]) {
  const bulletItems = written(u.bullets);
  const tile = has(u.month) || has(u.day)
    ? `<td width="84" valign="top" style="width:84px;">
                  <table role="presentation" width="72" cellpadding="0" cellspacing="0" border="0" style="width:72px; border-collapse:separate; border-spacing:0; border-radius:14px; border:1px solid ${BORDER};">
                    <tr><td align="center" bgcolor="${BLUE}" style="background-color:${BLUE}; border-radius:13px 13px 0 0; padding:5px 0; font-family:${SANS}; font-size:12px; line-height:14px; font-weight:700; letter-spacing:1.5px; color:#FFFFFF;">${plain(u.month.toUpperCase()) || "&nbsp;"}</td></tr>
                    <tr><td align="center" bgcolor="#FFFFFF" style="background-color:#FFFFFF; border-radius:0 0 13px 13px; padding:6px 0 8px; font-family:Lora, Georgia, serif; font-size:32px; line-height:36px; font-weight:600; color:${TEXT};">${plain(u.day) || "&nbsp;"}</td></tr>
                  </table>
                </td>`
    : "";
  const titleRow = tile || has(u.title)
    ? `<tr>
          <td class="card-px" style="padding:28px 28px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                ${tile}
                <td valign="middle">
                  <h2 class="h2" style="margin:0; font-family:${SERIF}; font-size:28px; line-height:35px; font-weight:500; color:${TEXT};">
                    ${plain(u.title)}
                  </h2>
                </td>
              </tr>
            </table>
          </td>
        </tr>`
    : "";
  const body = paragraphs(u.body)
    .map(
      (p) => `<tr>
          <td class="card-px" style="padding:20px 28px 0; font-family:${SANS}; font-size:16px; line-height:26px; color:${TEXT_2};">
            ${copy(p, (t) => `<strong style="color:${TEXT};">${t}</strong>`)}
          </td>
        </tr>`,
    )
    .join("\n        ");
  const bullets = bulletItems.length
    ? `<tr>
          <td class="card-px" style="padding:20px 28px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${bulletItems
  .map((b, i) => {
    const gap = i < bulletItems.length - 1 ? " padding-bottom:14px;" : "";
    const lead = has(b.lead)
      ? `<strong style="color:${TEXT};">${copy(b.lead, (t) => `<span style="color:${BLUE_INK};">${t}</span>`)}</strong> `
      : "";
    return `              <tr>
                <td width="40" valign="top" style="width:40px; padding-top:2px;">
                  ${arrowBullet}
                </td>
                <td valign="top" style="font-family:${SANS}; font-size:16px; line-height:26px; color:${TEXT_2};${gap}">
                  ${lead}${copy(b.body, (t) => `<strong style="color:${BLUE_INK};">${t}</strong>`)}
                </td>
              </tr>`;
  })
  .join("\n")}
            </table>
          </td>
        </tr>`
    : "";
  const whenText = has(u.when)
    ? `<span style="display:block; font-size:12px; line-height:16px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:${TEXT_3}; padding-bottom:4px;">${plain(u.whenLabel)}</span>
                  <span style="font-size:16px; line-height:24px; font-weight:600; color:${TEXT};">${plain(u.when)}</span>`
    : "";
  const button = has(u.buttonLabel, u.buttonUrl) ? solidButton(u.buttonLabel, u.buttonUrl, "md") : "";
  const when = whenText || button
    ? `<tr>
          <td class="card-px" style="padding:24px 28px 0;">
            ${insetRow(whenText, button)}
          </td>
        </tr>`
    : "";
  const rows = [titleRow, body, bullets, when].filter(Boolean).join("\n        ");
  if (!rows) return "";
  const label = has(u.label)
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          ${eyebrow(u.label, BLUE_INK, " padding-bottom:16px;")}
        </tr>
      </table>
      `
    : "";
  return `  <!-- ════════════ UP NEXT ════════════ -->
  <tr>
    <td bgcolor="${CANVAS}" style="background-color:${CANVAS}; padding:48px 40px 0;" class="px">
      ${label}${card(`${rows}
        <tr><td style="height:28px; line-height:28px; font-size:0;">&nbsp;</td></tr>`)}
    </td>
  </tr>
`;
}

function features(f: NewsletterContent["features"]) {
  const items = written(f.items);
  if (!items.length) return "";
  const rows = items
    .map((item, i) => {
      const first = i === 0;
      const last = i === items.length - 1;
      const rule = last ? "" : ` border-bottom:1px solid ${BORDER};`;
      const lead = has(item.lead)
        ? `<strong style="display:block; font-size:18px; line-height:26px; color:${TEXT}; padding-bottom:4px;">${plain(item.lead)}</strong>
            `
        : "";
      return `<tr>
          <td class="icon-col" width="88" valign="top" style="width:88px; padding:${first ? 28 : 24}px 0 0 28px;">
            <img src="${IMAGE_ORIGIN}icon-${item.icon}.png" width="48" height="48" alt="" style="width:48px; height:48px;">
          </td>
          <td class="feat" valign="top" style="padding:${first ? 28 : 24}px 28px ${last ? 28 : 24}px 0;${rule} font-family:${SANS}; font-size:16px; line-height:26px; color:${TEXT_2};">
            ${lead}${copy(item.body, (t) => `<strong style="color:${BLUE_INK};">${t}</strong>`)}
          </td>
        </tr>`;
    })
    .join("\n        ");
  const head = [
    has(f.label) ? `<tr>\n          ${eyebrow(f.label, BLUE_INK)}\n        </tr>` : "",
    has(f.heading)
      ? `<tr>
          <td style="padding:10px 0 0;">
            <h2 class="h2" style="margin:0; font-family:${SERIF}; font-size:32px; line-height:40px; font-weight:500; color:${TEXT};">${plain(f.heading)}</h2>
          </td>
        </tr>`
      : "",
  ]
    .filter(Boolean)
    .join("\n        ");
  return `  <!-- ════════════ NOW YOU CAN ════════════ -->
  <tr>
    <td bgcolor="${CANVAS}" style="background-color:${CANVAS}; padding:56px 40px 0;" class="px">
      ${
        head
          ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        ${head}
        <tr><td style="height:24px; line-height:24px; font-size:0;">&nbsp;</td></tr>
      </table>
      `
          : ""
      }${card(rows)}
    </td>
  </tr>
`;
}

const SEALS = [
  ["family-beverly-hills.png", "City of Beverly Hills"],
  ["family-centerville.png", "City of Centerville"],
  ["family-pitkin-county.png", "Pitkin County"],
  ["family-palm-springs.png", "City of Palm Springs"],
] as const;

function family(f: NewsletterContent["family"]) {
  const label = has(f.label)
    ? `  <tr>
    <td bgcolor="${CANVAS}" align="center" style="background-color:${CANVAS}; padding:56px 40px 0; font-family:${SANS}; font-size:13px; line-height:18px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:${TEXT_3};" class="px">
      ${plain(f.label)}
    </td>
  </tr>
`
    : "";
  return `  <!-- ════════════ FAMILY ════════════ -->
${label}  <tr>
    <td bgcolor="${CANVAS}" style="background-color:${CANVAS}; padding:${label ? 20 : 56}px 40px 0;" class="px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
${SEALS.map(
  ([file, alt]) =>
    `          <td class="seal" width="25%" align="center" valign="middle"><img src="${IMAGE_ORIGIN}${file}" width="88" height="88" alt="${alt}" style="width:88px; height:88px;"></td>`,
).join("\n")}
        </tr>
      </table>
    </td>
  </tr>
`;
}

function events(e: NewsletterContent["events"]) {
  const items = e.items.filter((it) => has(it.name) || has(it.date));
  const heading = has(e.heading)
    ? `<tr>
          <td class="card-px" style="padding:28px 28px 8px;">
            <h2 class="h2" style="margin:0; font-family:${SERIF}; font-size:28px; line-height:35px; font-weight:500; color:${TEXT};">${plain(e.heading)}</h2>
          </td>
        </tr>`
    : "";
  const list = items.length
    ? `<tr>
          <td class="card-px" style="padding:${heading ? 12 : 16}px 28px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${items
  .map((it, i) => {
    const rule = i < items.length - 1 ? ` border-bottom:1px solid ${BORDER};` : "";
    const place = has(it.place) ? `<br>\n                  <span style="font-size:14px; color:${TEXT_3};">${plain(it.place)}</span>` : "";
    return `              <tr>
                <td class="date-col" width="136" valign="top" style="width:136px; padding:16px 0;${rule}">
                  ${has(it.date) ? `<span style="display:inline-block; background-color:${BLUE_SUBTLE}; border-radius:8px; padding:5px 10px; font-family:${SANS}; font-size:14px; line-height:18px; font-weight:700; color:${BLUE_INK}; white-space:nowrap;">${plain(it.date)}</span>` : "&nbsp;"}
                </td>
                <td class="date-name" valign="top" style="padding:16px 0;${rule} font-family:${SANS}; font-size:16px; line-height:24px; color:${TEXT};">
                  <strong>${plain(it.name)}</strong>${place}
                </td>
              </tr>`;
  })
  .join("\n")}
            </table>
          </td>
        </tr>`
    : "";
  const button = has(e.buttonLabel, e.buttonUrl) ? outlineButton(e.buttonLabel, e.buttonUrl) : "";
  const connect = has(e.connectLine) || button
    ? `<tr>
          <td class="card-px" style="padding:8px 28px 0;">
            ${insetRow(has(e.connectLine) ? plain(e.connectLine) : "", button)}
          </td>
        </tr>`
    : "";
  if (!list && !connect) return "";
  const rows = [heading, list, connect].filter(Boolean).join("\n\n        ");
  return `  <!-- ════════════ WHERE TO FIND US ════════════ -->
  <tr>
    <td bgcolor="${CANVAS}" style="background-color:${CANVAS}; padding:56px 40px 0;" class="px">
      ${card(`${rows}
        <tr><td style="height:28px; line-height:28px; font-size:0;">&nbsp;</td></tr>`)}
    </td>
  </tr>
`;
}

function footer(f: NewsletterContent["footer"]) {
  const email = f.contactEmail.trim();
  const contact = has(email)
    ? `<p style="margin:16px 0 0; padding-bottom:32px; border-bottom:1px solid ${NAVY_RULE}; font-family:${SANS}; font-size:15px; line-height:22px; color:${ON_NAVY};">
        ${has(f.contactLabel) ? `${plain(f.contactLabel)} &rarr; ` : ""}<a href="${safeUrl(`mailto:${email}`)}" style="color:${BLUE_ON_NAVY}; font-weight:600;">${plain(email)}</a>
      </p>`
    : `<p style="margin:0; padding-bottom:32px; border-bottom:1px solid ${NAVY_RULE};"></p>`;
  return `  <!-- ════════════ FOOTER ════════════ -->
  <tr>
    <td bgcolor="${CANVAS}" style="background-color:${CANVAS}; height:56px; line-height:56px; font-size:0;">&nbsp;</td>
  </tr>
  <tr>
    <td bgcolor="${NAVY}" align="center" style="background-color:${NAVY}; border-radius:24px; padding:40px 40px 32px;" class="px">
      <a href="https://madisonai.com/" target="_blank"><img src="${IMAGE_ORIGIN}madison-logo-white.png" width="168" height="21" alt="Madison AI" style="width:168px; height:auto; margin:0 auto; color:#FFFFFF; font-family:Arial, sans-serif; font-size:18px; font-weight:bold;"></a>
      ${
        has(f.tagline)
          ? `<p style="margin:16px 0 0; font-family:Lora, Georgia, serif; font-size:20px; line-height:28px; font-style:italic; color:${CANVAS};">
        ${plain(f.tagline)}
      </p>`
          : ""
      }
      ${contact}
      <p style="margin:24px 0 0; font-family:${SANS}; font-size:12px; line-height:18px; color:${FOOTER_FINE};">
        {{ site_settings.company_name }} | {{ site_settings.company_street_address_1 }}, {{ site_settings.company_city }}, {{ site_settings.company_state }} | <a href="{{ unsubscribe_link }}" style="color:${ON_NAVY}; text-decoration:underline;">Unsubscribe</a>
      </p>
    </td>
  </tr>
`;
}

// ── The whole email ─────────────────────────────────────────────────────────

const HEAD_STYLES = `<style>
  body { margin: 0; padding: 0; width: 100% !important; background-color: ${CANVAS}; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
  table { border-collapse: collapse; mso-table-lspace: 0; mso-table-rspace: 0; }
  img { border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; display: block; }
  a { text-decoration: none; }
  a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; }
  u + #body a { color: inherit; text-decoration: none; }
  .btn-blue:hover { background-color: #10629B !important; }
  @media only screen and (max-width: 620px) {
    .container { width: 100% !important; table-layout: fixed !important; }
    .outer { padding-left: 8px !important; padding-right: 8px !important; }
    .px { padding-left: 20px !important; padding-right: 20px !important; }
    .card-px { padding-left: 20px !important; padding-right: 20px !important; }
    .stack { display: block !important; width: 100% !important; box-sizing: border-box !important; text-align: left !important; }
    .stack-tight { padding-top: 0 !important; }
    .date-col { display: block !important; width: auto !important; padding-bottom: 4px !important; border-bottom: 0 !important; }
    .date-name { display: block !important; padding-top: 0 !important; }
    .icon-col { width: 64px !important; padding-left: 20px !important; }
    .icon-col img { width: 40px !important; height: 40px !important; }
    .feat { padding-right: 20px !important; }
    .tagline { padding-top: 10px !important; text-align: left !important; }
    .h1 { font-size: 32px !important; line-height: 40px !important; }
    .h2 { font-size: 26px !important; line-height: 33px !important; }
    .num { width: 52px !important; font-size: 28px !important; }
    .full { width: 100% !important; height: auto !important; }
    .seal { width: 25% !important; }
    .seal img { width: 64px !important; height: 64px !important; }
  }
</style>`;

/** Invisible filler after the preheader, so inboxes don't pull body text into the preview line. */
const PREHEADER_FILL = Array.from({ length: 20 }, () => "&#8199;&#65279;&#847;").join(" ");

/** Renders the complete, HubSpot-ready HTML email for this content. */
export function renderNewsletter(c: NewsletterContent): string {
  const body = heroCardBody(c);
  const sections = [
    hero(c.hero, body === ""),
    body,
    c.upNext.show ? upNext(c.upNext) : "",
    c.features.show ? features(c.features) : "",
    c.family.show ? family(c.family) : "",
    c.events.show ? events(c.events) : "",
    footer(c.footer),
  ]
    .filter(Boolean)
    .join("\n");

  return `<!--
  templateType: email
  isAvailableForNewContent: true
  label: Madison AI – Newsletter
-->
<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${plain(c.subject)}</title>
<!--[if mso]>
<noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
<style>td, th, div, p, a, h1, h2, h3, span { font-family: Georgia, Arial, sans-serif !important; }</style>
<![endif]-->
<!--[if !mso]><!-->
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Lora:ital,wght@0,500;0,600;1,500&display=swap" rel="stylesheet">
<!--<![endif]-->
${HEAD_STYLES}
</head>
<body id="body" style="margin:0; padding:0; background-color:${CANVAS};">

<!-- Inbox preview line -->
<div style="display:none; max-height:0; overflow:hidden; mso-hide:all; font-size:1px; line-height:1px; color:${CANVAS};">
  ${plain(c.preheader)}
  ${PREHEADER_FILL}
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${CANVAS}" style="background-color:${CANVAS};">
<tr>
<td class="outer" align="center" style="padding:24px 12px 40px;">

<!--[if mso]><table role="presentation" width="640" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" class="container" width="640" cellpadding="0" cellspacing="0" border="0" style="width:640px; max-width:640px;">

${sections}
</table>
<!--[if mso]></td></tr></table><![endif]-->

</td>
</tr>
</table>
</body>
</html>
`;
}

/** HubSpot fills these in when it sends; previews show what readers will see. */
const PREVIEW_TOKENS: Record<string, string> = {
  "{{ site_settings.company_name }}": "OnStrategy + Madison AI",
  "{{ site_settings.company_street_address_1 }}": "527 Lander Street",
  "{{ site_settings.company_city }}": "Reno",
  "{{ site_settings.company_state }}": "NV",
  "{{ unsubscribe_link }}": "#unsubscribe",
};

/**
 * The email as a preview page shows it: HubSpot's tokens filled with sample
 * values, and the images loaded from `origin` so previews work on every deploy.
 */
export function toPreview(html: string, origin: string): string {
  let out = html;
  for (const [token, value] of Object.entries(PREVIEW_TOKENS)) out = out.split(token).join(value);
  return out.split(IMAGE_ORIGIN).join(`${origin}/email-r7m2xq/`);
}
