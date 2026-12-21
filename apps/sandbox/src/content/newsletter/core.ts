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
//   **like this**  makes a phrase stand out (bold, or blue, depending on the design)
//   a line break   in a text box becomes a line break in the email
//
// The same copy can wear any of three designs (see DESIGNS). This file holds what
// they share: the shape of the content, the colors and the text helpers. Each
// design lives in designs/, and template.ts puts the finished email together.
//
// The hex values below are Madison tokens resolved to plain colors, because
// email clients can't read CSS variables.
// ============================================================================

/** Where the email's images are hosted (public, kept out of search engines). */
export const IMAGE_ORIGIN = "https://madisonai.com/email-r7m2xq/";

/** The designs a newsletter can wear, plainest first. The copy is the same in all of them. */
export const DESIGNS = ["simple", "balanced", "bold"] as const;

export type DesignName = (typeof DESIGNS)[number];

const LeadItemSchema = z.object({
  lead: z.string(),
  body: z.string(),
});

const HeroSchema = z.object({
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
  title: z.string(),
  body: z.string(),
  bullets: z.array(LeadItemSchema),
  whenLabel: z.string(),
  when: z.string(),
  buttonLabel: z.string(),
  buttonUrl: z.string(),
});

const NewClientSchema = z.object({
  name: z.string(),
  logoUrl: z.string(),
  url: z.string(),
});

const NewClientsSchema = z.object({
  show: z.boolean(),
  heading: z.string(),
  items: z.array(NewClientSchema),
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
  design: z.enum(DESIGNS).default("simple"),
  subject: z.string(),
  preheader: z.string(),
  hero: HeroSchema,
  takeaways: TakeawaysSchema,
  recap: RecapSchema,
  upNext: UpNextSchema,
  // Drafts saved before this section existed don't have it; they still load.
  newClients: NewClientsSchema.default(() => ({
    show: true,
    heading: NEW_CLIENTS_HEADING,
    items: [],
  })),
  events: EventsSchema,
  footer: FooterSchema,
});

export type NewsletterContent = z.infer<typeof NewsletterSchema>;
export type LeadItem = z.infer<typeof LeadItemSchema>;
export type NewClient = z.infer<typeof NewClientSchema>;

/** What each design supplies; template.ts wraps it into a complete email. */
export interface Design {
  /** Color of the sheet everything sits on, or none when the design draws its own cards. */
  sheet: string;
  /** Extra rules for phones, inside the shared 620px breakpoint. */
  phoneStyles: string;
  /** The email's rows, top to bottom. */
  sections: (content: NewsletterContent) => string[];
}

export const NEW_CLIENTS_HEADING = "New to the Madison AI Family";

// ── Colors (Madison tokens as hex) ──────────────────────────────────────────
export const NAVY = "#202E3B";
export const NAVY_RULE = "#33414D";
export const CANVAS = "#EAE5DF";
export const PANEL = "#F2EFEC";
export const SURFACE = "#FBFAF9";
export const TEXT = "#2C2925";
export const TEXT_2 = "#5D564C";
export const TEXT_3 = "#675F54";
export const ON_NAVY = "#BFD4DE";
export const BLUE = "#147AC2";
export const BLUE_INK = "#1169A6";
export const BLUE_ON_NAVY = "#3DA3EB";
export const BLUE_SUBTLE = "#DDF0FD";
export const BORDER = "#DBD5CB";
export const FOOTER_FINE = "#B2AB9F";

export const SANS = "Inter, Helvetica, Arial, sans-serif";
export const SERIF = "Lora, Georgia, 'Times New Roman', serif";

/** The email's full width on a desktop, in every design. */
export const SHEET = 720;

export const CLIENTS_PER_ROW = 3;

// ── Text helpers ────────────────────────────────────────────────────────────

/** Escapes copy for HTML text and for attribute values (which are always double-quoted). */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Escaped copy with line breaks, for places that are styled as a whole. */
const plain = (text: string) => escapeHtml(text.trim()).replace(/\r?\n/g, "<br>");

const bold = (phrase: string) => `<strong>${phrase}</strong>`;

/** Escapes copy, turns line breaks into <br>, and highlights each **phrase** (bold unless told otherwise). */
export const copy = (text: string, highlight: (phrase: string) => string = bold) =>
  plain(text).replace(/\*\*(.+?)\*\*/g, (_, phrase: string) => highlight(phrase));

/** Copy with no highlights: any ** markers are simply dropped. */
export const unmarked = (text: string) => copy(text, (phrase) => phrase);

/** Blank-line-separated paragraphs. */
export const paragraphs = (text: string) =>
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

export const has = (...values: string[]) => values.every((v) => v.trim() !== "");

/** List items someone has actually written something in; empty rows are left out of the email. */
export const written = <T extends { lead: string; body: string }>(items: T[]) =>
  items.filter((item) => has(item.lead) || has(item.body));

// ── Pieces every design uses ────────────────────────────────────────────────

export const link = (label: string, href: string, color = BLUE_INK) =>
  `<a href="${href}" target="_blank" style="color:${color}; text-decoration:underline;">${label}</a>`;

/** A link when there's somewhere to go, otherwise just the words. */
export const linkOrText = (label: string, url: string, color = BLUE_INK) => {
  const href = safeUrl(url);
  return href ? link(unmarked(label), href, color) : unmarked(label);
};

/** The Madison AI logo, in navy for light grounds or white for navy ones. */
export const logo = (tone: "navy" | "white") =>
  `<a href="https://madisonai.com/" target="_blank"><img src="${IMAGE_ORIGIN}madison-logo-${tone}.png" width="168" height="21" alt="Madison AI" style="width:168px; height:auto; color:${tone === "navy" ? TEXT : "#FFFFFF"}; font-family:Arial, sans-serif; font-size:18px; font-weight:bold;"></a>`;

/** The cover image at the given width, linked when it has a link. */
export function coverImage(h: NewsletterContent["hero"], width: number, radius: number, altColor: string) {
  if (!has(h.imageUrl)) return "";
  const img = `<img src="${safeUrl(h.imageUrl)}" width="${width}" alt="${escapeHtml(h.imageAlt.trim())}" style="width:100%; max-width:${width}px; height:auto; border-radius:${radius}px; color:${altColor}; font-family:Arial, sans-serif;">`;
  const href = safeUrl(h.imageLink);
  return href ? `<a href="${href}" target="_blank" style="display:block;">${img}</a>` : img;
}

export function button(label: string, url: string, radius: number) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td class="btn-blue" bgcolor="${BLUE}" style="background-color:${BLUE}; border-radius:${radius}px;">
            <a href="${safeUrl(url)}" target="_blank" style="display:inline-block; padding:14px 24px; font-family:${SANS}; font-size:16px; line-height:20px; font-weight:600; color:#FFFFFF; border-radius:${radius}px;">${unmarked(label)}</a>
          </td>
        </tr>
      </table>`;
}

/** Newly signed clients: a logo with the name under it, three to a row. */
export function clientGrid(items: NewClient[], align: "left" | "center", nameStyle: string) {
  const width = Math.floor(100 / CLIENTS_PER_ROW);
  const cell = (item?: NewClient) => {
    if (!item) return `<td width="${width}%">&nbsp;</td>`;
    const href = safeUrl(item.url);
    const margin = align === "center" ? "0 auto" : "0";
    const img = safeUrl(item.logoUrl)
      ? `<img class="logo" src="${safeUrl(item.logoUrl)}" width="112" alt="" style="width:112px; max-width:100%; height:auto; margin:${margin};">`
      : "";
    return `<td class="client" width="${width}%" align="${align}" valign="top" style="padding:24px ${align === "center" ? "8px 0" : "16px 0 0"};">
            ${img && href ? `<a href="${href}" target="_blank">${img}</a>` : img}
            <p class="client-name" style="margin:12px 0 0; ${nameStyle}">${linkOrText(item.name, item.url)}</p>
          </td>`;
  };
  const rows = Array.from({ length: Math.ceil(items.length / CLIENTS_PER_ROW) }, (_, row) => {
    const cells = Array.from({ length: CLIENTS_PER_ROW }, (_, col) => cell(items[row * CLIENTS_PER_ROW + col]));
    return `<tr>
          ${cells.join("\n          ")}
        </tr>`;
  });
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        ${rows.join("\n        ")}
      </table>`;
}

/** The clients and events someone has filled in; half-empty rows are left out of the email. */
export const namedClients = (n: NewsletterContent["newClients"]) => n.items.filter((c) => has(c.name));
export const namedEvents = (e: NewsletterContent["events"]) =>
  e.items.filter((it) => has(it.name) || has(it.date));

/** Date and time on one line, however they were typed. */
export const oneLine = (text: string) => unmarked(text.replace(/\s*\n\s*/g, " "));

/** A label without its colon, so a design can add its own or none. */
export const label = (text: string) => unmarked(text).replace(/:$/, "");

/** The company address and unsubscribe link HubSpot requires. It fills them in when it sends. */
export const legalLine = (linkColor: string) =>
  `{{ site_settings.company_name }} | {{ site_settings.company_street_address_1 }}, {{ site_settings.company_city }}, {{ site_settings.company_state }} | <a href="{{ unsubscribe_link }}" style="color:${linkColor}; text-decoration:underline;">Unsubscribe</a>`;
