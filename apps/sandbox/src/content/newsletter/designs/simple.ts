import {
  BLUE_INK,
  BORDER,
  button,
  clientGrid,
  copy,
  coverImage,
  has,
  label,
  legalLine,
  link,
  linkOrText,
  logo,
  namedClients,
  namedEvents,
  oneLine,
  paragraphs,
  safeUrl,
  SANS,
  SERIF,
  SHEET,
  SURFACE,
  TEXT,
  TEXT_2,
  unmarked,
  written,
  type Design,
  type NewsletterContent,
} from "../core";

// Simple: reads like a letter. One sheet from top to bottom, sections told apart
// by headings and space rather than boxes, and every line of copy starting at the
// same left edge. Blue is kept for things you can click
// and the date of the next event.

const GUTTER = 48;
const COPY = SHEET - GUTTER * 2;

// ── Building blocks ─────────────────────────────────────────────────────────

const BODY = `font-family:${SANS}; font-size:17px; line-height:28px; color:${TEXT};`;
const SMALL = `font-family:${SANS}; font-size:15px; line-height:24px; color:${TEXT_2};`;

const paragraph = (html: string, gap = 16) =>
  `<p style="margin:${gap}px 0 0; ${BODY}">${html}</p>`;

const sectionHeading = (text: string, gap = 0) =>
  `<h2 class="h2" style="margin:${gap}px 0 0; font-family:${SERIF}; font-size:28px; line-height:36px; font-weight:500; color:${TEXT};">${unmarked(text)}</h2>`;

const spacedButton = (text: string, url: string) =>
  `<div style="margin-top:28px;">${button(text, url, 6)}</div>`;

/** One stretch of the sheet. Every section uses it, so they all share one left edge. */
function section(name: string, parts: string[], top = 56) {
  const html = parts.filter(Boolean);
  if (!html.length) return "";
  return `  <!-- ${name} -->
  <tr>
    <td class="px" style="padding:${top}px ${GUTTER}px 0;">
      ${html.join("\n      ")}
    </td>
  </tr>
`;
}

/** Bold opening words, then the copy, both from the left edge. */
const leadParagraph = (lead: string, body: string) =>
  paragraph([has(lead) ? `<strong>${copy(lead)}</strong>` : "", copy(body)].filter(Boolean).join(" "));

// ── Sections ────────────────────────────────────────────────────────────────

const masthead = () => section("MASTHEAD", [logo("navy")], 36);

function hero(h: NewsletterContent["hero"]) {
  const image = coverImage(h, COPY, 6, TEXT_2);
  return section(
    "TITLE AND INTRO",
    [
      has(h.kicker) ? `<p style="margin:0 0 12px; ${SMALL}">${unmarked(h.kicker)}</p>` : "",
      has(h.title)
        ? `<h1 class="h1" style="margin:0; font-family:${SERIF}; font-size:42px; line-height:50px; font-weight:500; letter-spacing:-0.4px; color:${TEXT};">${unmarked(h.title)}</h1>`
        : "",
      has(h.eyebrow) ? `<p style="margin:12px 0 0; ${SMALL}">${unmarked(h.eyebrow)}</p>` : "",
      image ? `<div style="margin-top:28px;">${image}</div>` : "",
      ...paragraphs(h.intro).map((p, i) => paragraph(copy(p), i === 0 ? 28 : 16)),
    ],
    48,
  );
}

/** "1. Bold first line", then its text underneath at full width: no number column, no indent. */
function takeaways(t: NewsletterContent["takeaways"]) {
  return section(
    "TAKEAWAYS",
    written(t.items).map((item, i) => {
      const gap = i === 0 ? 0 : 24;
      const number = `${i + 1}.`;
      if (!has(item.lead)) return paragraph(`<strong>${number}</strong> ${copy(item.body)}`, gap);
      const lead = `<strong>${number} ${copy(item.lead)}</strong>`;
      return paragraph(has(item.body) ? `${lead}<br>${copy(item.body)}` : lead, gap);
    }),
    32,
  );
}

function recap(r: NewsletterContent["recap"]) {
  return section(
    "RECAP LINK",
    [
      has(r.buttonLabel, r.buttonUrl) ? spacedButton(r.buttonLabel, r.buttonUrl) : "",
      has(r.partnerLabel)
        ? `<p style="margin:16px 0 0; ${SMALL}">${linkOrText(r.partnerLabel, r.partnerUrl)}</p>`
        : "",
    ],
    4,
  );
}

function upNext(u: NewsletterContent["upNext"]) {
  const whenLabel = has(u.whenLabel) ? `${label(u.whenLabel)}: ` : "";
  const parts = [
    has(u.title) ? sectionHeading(u.title) : "",
    has(u.when) ? paragraph(`<strong style="color:${BLUE_INK};">${whenLabel}${oneLine(u.when)}</strong>`, 12) : "",
    ...paragraphs(u.body).map((p) => paragraph(copy(p))),
    ...written(u.bullets).map((b) => leadParagraph(b.lead, b.body)),
    has(u.buttonLabel, u.buttonUrl) ? spacedButton(u.buttonLabel, u.buttonUrl) : "",
  ].filter(Boolean);
  if (!parts.length) return "";
  const kicker = has(u.label) ? `<p style="margin:0 0 8px; ${SMALL}">${unmarked(u.label)}</p>` : "";
  return section("UP NEXT", [kicker, ...parts]);
}

function newClients(n: NewsletterContent["newClients"]) {
  const items = namedClients(n);
  if (!items.length) return "";
  return section("NEW CLIENTS", [
    has(n.heading) ? sectionHeading(n.heading) : "",
    clientGrid(items, "left", SMALL),
  ]);
}

function events(e: NewsletterContent["events"]) {
  const list = namedEvents(e).map((it) => {
    const details = [it.date, it.place].filter((v) => has(v)).map(unmarked).join(", ");
    const name = has(it.name) ? `<strong>${unmarked(it.name)}</strong>` : "";
    return paragraph([name, details].filter(Boolean).join("<br>"));
  });
  const meet = has(e.buttonLabel, e.buttonUrl) ? linkOrText(e.buttonLabel, e.buttonUrl) : "";
  const closing = [has(e.connectLine) ? copy(e.connectLine) : "", meet].filter(Boolean).join(" ");
  if (!list.length && !closing) return "";
  return section("WHERE TO FIND US", [
    has(e.heading) ? sectionHeading(e.heading) : "",
    ...list,
    closing ? paragraph(closing, 24) : "",
  ]);
}

function footer(f: NewsletterContent["footer"]) {
  const email = f.contactEmail.trim();
  const contactLabel = has(f.contactLabel) ? `${label(f.contactLabel)}: ` : "";
  return `  <!-- FOOTER -->
  <tr>
    <td class="px" style="padding:56px ${GUTTER}px 40px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="border-top:1px solid ${BORDER}; padding-top:28px;">
            ${logo("navy")}
            ${has(f.tagline) ? `<p style="margin:12px 0 0; ${SMALL}">${unmarked(f.tagline)}</p>` : ""}
            ${has(email) ? `<p style="margin:4px 0 0; ${SMALL}">${contactLabel}${link(unmarked(email), safeUrl(`mailto:${email}`))}</p>` : ""}
            <p style="margin:20px 0 0; font-family:${SANS}; font-size:13px; line-height:20px; color:${TEXT_2};">
              ${legalLine(TEXT_2)}
            </p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
`;
}

export const simple: Design = {
  sheet: SURFACE,
  phoneStyles: "",
  sections: (c) => [
    masthead(),
    hero(c.hero),
    c.takeaways.show ? takeaways(c.takeaways) : "",
    c.recap.show ? recap(c.recap) : "",
    c.upNext.show ? upNext(c.upNext) : "",
    c.newClients.show ? newClients(c.newClients) : "",
    c.events.show ? events(c.events) : "",
    footer(c.footer),
  ],
};
