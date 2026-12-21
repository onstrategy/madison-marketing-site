import {
  BLUE_INK,
  BLUE_ON_NAVY,
  BORDER,
  button,
  clientGrid,
  copy,
  coverImage,
  has,
  label,
  legalLine,
  linkOrText,
  logo,
  namedClients,
  namedEvents,
  NAVY,
  ON_NAVY,
  oneLine,
  PANEL,
  paragraphs,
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

// Balanced: Simple's easy, full-width read with some of Bold's color. Still one
// sheet with no boxes: navy at the top and bottom, blue numerals and section
// labels, hairlines between list items, and one tinted band behind the next event.

const GUTTER = 48;
const COPY = SHEET - GUTTER * 2;

const BODY = `font-family:${SANS}; font-size:17px; line-height:28px; color:${TEXT_2};`;
const SMALL = `font-family:${SANS}; font-size:15px; line-height:24px;`;

const paragraph = (html: string, gap = 16) =>
  `<p style="margin:${gap}px 0 0; ${BODY}">${html}</p>`;

const strong = (html: string) => `<strong style="color:${TEXT};">${html}</strong>`;

const body = (text: string) => copy(text, strong);

const sectionHeading = (text: string) =>
  `<h2 class="h2" style="margin:0; font-family:${SERIF}; font-size:30px; line-height:38px; font-weight:500; color:${TEXT};">${unmarked(text)}</h2>`;

/** One full-width stretch of the sheet, on its own ground color. */
function band(name: string, parts: string[], padding: string, ground = SURFACE) {
  const html = parts.filter(Boolean);
  if (!html.length) return "";
  return `  <!-- ${name} -->
  <tr>
    <td class="px" bgcolor="${ground}" style="background-color:${ground}; padding:${padding};">
      ${html.join("\n      ")}
    </td>
  </tr>
`;
}

/** List items with a hairline between them. */
const ruled = (items: string[]) =>
  items
    .map((item, i) => {
      const rule = i < items.length - 1 ? ` border-bottom:1px solid ${BORDER};` : "";
      return `<div style="padding:22px 0;${rule}">${item}</div>`;
    })
    .join("\n      ");

function hero(h: NewsletterContent["hero"]) {
  const image = coverImage(h, COPY, 8, ON_NAVY);
  return band(
    "HERO",
    [
      logo("white"),
      has(h.kicker) ? `<p style="margin:40px 0 0; ${SMALL} color:${ON_NAVY};">${unmarked(h.kicker)}</p>` : "",
      has(h.title)
        ? `<h1 class="h1" style="margin:${has(h.kicker) ? 12 : 40}px 0 0; font-family:${SERIF}; font-size:42px; line-height:50px; font-weight:500; letter-spacing:-0.4px; color:#FFFFFF;">${copy(h.title, (t) => `<span style="color:${BLUE_ON_NAVY};">${t}</span>`)}</h1>`
        : "",
      has(h.eyebrow)
        ? `<p style="margin:12px 0 0; ${SMALL} font-weight:600; color:${BLUE_ON_NAVY};">${unmarked(h.eyebrow)}</p>`
        : "",
      image ? `<div style="margin-top:28px;">${image}</div>` : "",
    ],
    `36px ${GUTTER}px 44px`,
    NAVY,
  );
}

const intro = (h: NewsletterContent["hero"]) =>
  band(
    "INTRO",
    paragraphs(h.intro).map((p, i) => paragraph(body(p), i === 0 ? 0 : 16)),
    `40px ${GUTTER}px 0`,
  );

/** The numeral sits in the line with the bold words, so the text below keeps the full width. */
function takeaways(t: NewsletterContent["takeaways"]) {
  const items = written(t.items).map((item, i) => {
    const numeral = `<span style="font-family:${SERIF}; font-size:26px; line-height:30px; font-weight:500; color:${BLUE_INK};">${i + 1}</span>&ensp;`;
    if (!has(item.lead)) return paragraph(`${numeral}${body(item.body)}`, 0);
    const lead = `<p style="margin:0; font-family:${SANS}; font-size:18px; line-height:30px; font-weight:700; color:${TEXT};">${numeral}${unmarked(item.lead)}</p>`;
    return has(item.body) ? `${lead}${paragraph(body(item.body), 4)}` : lead;
  });
  return band("TAKEAWAYS", [ruled(items)], `12px ${GUTTER}px 0`);
}

function recap(r: NewsletterContent["recap"]) {
  return band(
    "RECAP LINK",
    [
      has(r.buttonLabel, r.buttonUrl) ? button(r.buttonLabel, r.buttonUrl, 8) : "",
      has(r.partnerLabel)
        ? `<p style="margin:16px 0 0; ${SMALL} color:${TEXT_2};">${linkOrText(r.partnerLabel, r.partnerUrl)}</p>`
        : "",
    ],
    `12px ${GUTTER}px 0`,
  );
}

function upNext(u: NewsletterContent["upNext"]) {
  const whenLabel = has(u.whenLabel) ? `${label(u.whenLabel)}: ` : "";
  const parts = [
    has(u.title) ? sectionHeading(u.title) : "",
    has(u.when)
      ? `<p style="margin:12px 0 0; ${BODY} font-weight:700; color:${BLUE_INK};">${whenLabel}${oneLine(u.when)}</p>`
      : "",
    ...paragraphs(u.body).map((p) => paragraph(body(p))),
    ...written(u.bullets).map((b) =>
      paragraph([has(b.lead) ? strong(unmarked(b.lead)) : "", body(b.body)].filter(Boolean).join(" ")),
    ),
    has(u.buttonLabel, u.buttonUrl)
      ? `<div style="margin-top:28px;">${button(u.buttonLabel, u.buttonUrl, 8)}</div>`
      : "",
  ].filter(Boolean);
  if (!parts.length) return "";
  const kicker = has(u.label)
    ? `<p style="margin:0 0 8px; ${SMALL} font-weight:700; color:${BLUE_INK};">${unmarked(u.label)}</p>`
    : "";
  return band("UP NEXT", [kicker, ...parts], `44px ${GUTTER}px 48px`, PANEL);
}

function newClients(n: NewsletterContent["newClients"]) {
  const items = namedClients(n);
  if (!items.length) return "";
  return band(
    "NEW CLIENTS",
    [
      has(n.heading) ? sectionHeading(n.heading) : "",
      clientGrid(items, "left", `${SMALL} font-weight:600; color:${TEXT};`),
    ],
    `48px ${GUTTER}px 0`,
  );
}

function events(e: NewsletterContent["events"]) {
  const list = namedEvents(e).map((it) => {
    const name = has(it.name)
      ? `<p style="margin:0; font-family:${SANS}; font-size:17px; line-height:28px; font-weight:700; color:${TEXT};">${unmarked(it.name)}</p>`
      : "";
    const date = has(it.date) ? `<strong style="color:${BLUE_INK};">${unmarked(it.date)}</strong>` : "";
    const place = has(it.place) ? unmarked(it.place) : "";
    const details = [date, place].filter(Boolean).join(", ");
    return `${name}${details ? paragraph(details, 0) : ""}`;
  });
  const meet = has(e.buttonLabel, e.buttonUrl) ? linkOrText(e.buttonLabel, e.buttonUrl) : "";
  const closing = [has(e.connectLine) ? body(e.connectLine) : "", meet].filter(Boolean).join(" ");
  if (!list.length && !closing) return "";
  return band(
    "WHERE TO FIND US",
    [
      has(e.heading) ? sectionHeading(e.heading) : "",
      ruled(list),
      closing ? paragraph(closing, 8) : "",
    ],
    `52px ${GUTTER}px 0`,
  );
}

function footer(f: NewsletterContent["footer"]) {
  const email = f.contactEmail.trim();
  const contactLabel = has(f.contactLabel) ? `${label(f.contactLabel)}: ` : "";
  return `${band("SPACE", ["&nbsp;"], "24px 0 0")}${band(
    "FOOTER",
    [
      logo("white"),
      has(f.tagline) ? `<p style="margin:14px 0 0; ${SMALL} color:${ON_NAVY};">${unmarked(f.tagline)}</p>` : "",
      has(email)
        ? `<p style="margin:4px 0 0; ${SMALL} color:${ON_NAVY};">${contactLabel}${linkOrText(email, `mailto:${email}`, BLUE_ON_NAVY)}</p>`
        : "",
      `<p style="margin:20px 0 0; font-family:${SANS}; font-size:13px; line-height:20px; color:${ON_NAVY};">
        ${legalLine(ON_NAVY)}
      </p>`,
    ],
    `36px ${GUTTER}px 36px`,
    NAVY,
  )}`;
}

export const balanced: Design = {
  sheet: SURFACE,
  phoneStyles: "",
  sections: (c) => {
    const next = c.upNext.show ? upNext(c.upNext) : "";
    return [
      hero(c.hero),
      intro(c.hero),
      c.takeaways.show ? takeaways(c.takeaways) : "",
      c.recap.show ? recap(c.recap) : "",
      // The tinted band needs room above it on the sheet.
      next ? band("SPACE", ["&nbsp;"], "20px 0 0") : "",
      next,
      c.newClients.show ? newClients(c.newClients) : "",
      c.events.show ? events(c.events) : "",
      footer(c.footer),
    ];
  },
};
