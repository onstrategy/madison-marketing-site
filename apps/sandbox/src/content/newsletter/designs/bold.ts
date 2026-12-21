import {
  BLUE,
  BLUE_INK,
  BLUE_ON_NAVY,
  BLUE_SUBTLE,
  BORDER,
  button as solidButton,
  CANVAS,
  clientGrid,
  copy,
  coverImage,
  FOOTER_FINE,
  has,
  label,
  legalLine,
  logo,
  namedClients,
  namedEvents,
  NAVY,
  NAVY_RULE,
  ON_NAVY,
  oneLine,
  PANEL,
  paragraphs,
  safeUrl,
  SANS,
  SERIF,
  SHEET,
  SURFACE,
  TEXT,
  TEXT_2,
  TEXT_3,
  unmarked,
  written,
  type Design,
  type LeadItem,
  type NewsletterContent,
} from "../core";

// Bold: the most designed of the three. A navy hero that runs into a white card of
// big blue numerals, then raised cards with a calendar tile, arrow bullets and
// date chips, and a navy footer. It leaves out the line above the title. Phrases marked **like this** turn blue.

const COPY = SHEET - 80;

// ── Building blocks ─────────────────────────────────────────────────────────

function eyebrow(text: string, color: string, extra = "") {
  return `<td style="font-family:${SANS}; font-size:13px; line-height:18px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:${color};${extra}">
            ${unmarked(text)}
          </td>`;
}

function outlineButton(label: string, url: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate; border-spacing:0;">
                    <tr>
                      <td style="border:2px solid ${BLUE}; border-radius:10px;">
                        <a href="${safeUrl(url)}" target="_blank" style="display:inline-block; padding:11px 20px; font-family:${SANS}; font-size:15px; line-height:20px; font-weight:600; color:${BLUE_INK}; border-radius:10px; white-space:nowrap;">${unmarked(label)}</a>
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
    ? `<td class="stack${left ? " stack-tight" : ""}" valign="middle" align="${left ? "right" : "left"}" style="padding:18px 20px; white-space:nowrap;">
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
  const eyebrowLine = has(h.eyebrow)
    ? `<p style="margin:32px 0 0; font-family:${SANS}; font-size:13px; line-height:18px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:${BLUE_ON_NAVY};">
        ${unmarked(h.eyebrow)}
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
  const cover = coverImage(h, COPY, 12, ON_NAVY);
  const image = cover ? `<div style="margin-top:32px;">${cover}</div>` : "";

  return `  <!-- ════════════ HERO ════════════ -->
  <tr>
    <td bgcolor="${NAVY}" style="background-color:${NAVY}; border-radius:${radius}; padding:32px 40px 48px;" class="px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td valign="middle" class="stack">
            ${logo("white")}
          </td>
        </tr>
      </table>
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
        ? `<strong style="display:block; font-size:18px; line-height:26px; color:${TEXT}; padding-bottom:4px;">${unmarked(item.lead)}</strong>
            `
        : "";
      return `        <tr>
          <td class="num" width="64" valign="top" style="width:64px; padding:24px 0; font-family:${SERIF}; font-size:34px; line-height:34px; font-weight:500; color:${BLUE};${rule}">${String(i + 1).padStart(2, "0")}</td>
          <td class="num-copy" valign="top" style="padding:24px 0; font-family:${SANS}; font-size:16px; line-height:26px; color:${TEXT_2};${rule}">
            ${lead}${copy(item.body, (t) => `<strong style="color:${BLUE_INK};">${t}</strong>`)}
          </td>
        </tr>`;
    })
    .join("\n\n");
}

function recapBox(r: NewsletterContent["recap"]) {
  const button = has(r.buttonLabel, r.buttonUrl) ? solidButton(withArrow(r.buttonLabel), r.buttonUrl, 10) : "";
  const partnerHref = safeUrl(r.partnerUrl);
  const partner = has(r.partnerLabel)
    ? partnerHref
      ? `<a href="${partnerHref}" target="_blank" style="color:${ON_NAVY}; white-space:nowrap;">${unmarked(r.partnerLabel)}</a>`
      : `<span style="color:${ON_NAVY};">${unmarked(r.partnerLabel)}</span>`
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

/** Buttons that lead onward get an arrow, unless one was typed. */
const withArrow = (text: string) => (/[→>]\s*$/.test(text) ? text : `${text.trim()} →`);

/** The month and day in "Thu, November 19 - 10:00am PT", for the calendar tile; null when there's no date in it. */
function calendarDate(when: string) {
  const found =
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})\b/i.exec(when);
  return found ? { month: found[1].toUpperCase(), day: found[2] } : null;
}

const arrowBullet = `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="28" height="28" align="center" valign="middle" bgcolor="${BLUE_SUBTLE}" style="width:28px; height:28px; border-radius:14px; background-color:${BLUE_SUBTLE}; font-family:Arial, sans-serif; font-size:15px; line-height:28px; font-weight:700; color:${BLUE};">&rarr;</td></tr></table>`;

function upNext(u: NewsletterContent["upNext"]) {
  const bulletItems = written(u.bullets);
  const date = calendarDate(u.when);
  const tile = date
    ? `<td width="84" valign="top" style="width:84px;">
                  <table role="presentation" width="72" cellpadding="0" cellspacing="0" border="0" style="width:72px; border-collapse:separate; border-spacing:0; border-radius:14px; border:1px solid ${BORDER};">
                    <tr><td align="center" bgcolor="${BLUE}" style="background-color:${BLUE}; border-radius:13px 13px 0 0; padding:5px 0; font-family:${SANS}; font-size:12px; line-height:14px; font-weight:700; letter-spacing:1.5px; color:#FFFFFF;">${date.month}</td></tr>
                    <tr><td align="center" bgcolor="#FFFFFF" style="background-color:#FFFFFF; border-radius:0 0 13px 13px; padding:6px 0 8px; font-family:${SERIF}; font-size:32px; line-height:36px; font-weight:600; color:${TEXT};">${date.day}</td></tr>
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
                    ${unmarked(u.title)}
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
    ? `<span style="display:block; font-size:12px; line-height:16px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:${TEXT_3}; padding-bottom:4px;">${label(u.whenLabel)}</span>
                  <span style="font-size:16px; line-height:24px; font-weight:600; color:${TEXT};">${oneLine(u.when).replace(" - ", " -<br>")}</span>`
    : "";
  const button = has(u.buttonLabel, u.buttonUrl) ? solidButton(u.buttonLabel, u.buttonUrl, 10) : "";
  const when = whenText || button
    ? `<tr>
          <td class="card-px" style="padding:24px 28px 0;">
            ${insetRow(whenText, button)}
          </td>
        </tr>`
    : "";
  const rows = [titleRow, body, bullets, when].filter(Boolean).join("\n        ");
  if (!rows) return "";
  const kicker = has(u.label)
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
      ${kicker}${card(`${rows}
        <tr><td style="height:28px; line-height:28px; font-size:0;">&nbsp;</td></tr>`)}
    </td>
  </tr>
`;
}

function newClients(n: NewsletterContent["newClients"]) {
  const items = namedClients(n);
  if (!items.length) return "";
  const heading = has(n.heading)
    ? `<p style="margin:0; font-family:${SANS}; font-size:13px; line-height:18px; font-weight:700; letter-spacing:2px; text-transform:uppercase; text-align:center; color:${TEXT_3};">${unmarked(n.heading)}</p>
      `
    : "";
  return `  <!-- ════════════ NEW CLIENTS ════════════ -->
  <tr>
    <td bgcolor="${CANVAS}" style="background-color:${CANVAS}; padding:56px 40px 0;" class="px">
      ${heading}${clientGrid(items, "center", `font-family:${SANS}; font-size:15px; line-height:22px; font-weight:600; color:${TEXT};`)}
    </td>
  </tr>
`;
}

function events(e: NewsletterContent["events"]) {
  const items = namedEvents(e);
  const heading = has(e.heading)
    ? `<tr>
          <td class="card-px" style="padding:28px 28px 8px;">
            <h2 class="h2" style="margin:0; font-family:${SERIF}; font-size:28px; line-height:35px; font-weight:500; color:${TEXT};">${unmarked(e.heading)}</h2>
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
    const place = has(it.place) ? `<br>\n                  <span style="font-size:14px; color:${TEXT_3};">${unmarked(it.place)}</span>` : "";
    return `              <tr>
                <td class="date-col" width="136" valign="top" style="width:136px; padding:16px 0;${rule}">
                  ${has(it.date) ? `<span style="display:inline-block; background-color:${BLUE_SUBTLE}; border-radius:8px; padding:5px 10px; font-family:${SANS}; font-size:14px; line-height:18px; font-weight:700; color:${BLUE_INK}; white-space:nowrap;">${unmarked(it.date)}</span>` : "&nbsp;"}
                </td>
                <td class="date-name" valign="top" style="padding:16px 0;${rule} font-family:${SANS}; font-size:16px; line-height:24px; color:${TEXT};">
                  <strong>${unmarked(it.name)}</strong>${place}
                </td>
              </tr>`;
  })
  .join("\n")}
            </table>
          </td>
        </tr>`
    : "";
  const button = has(e.buttonLabel, e.buttonUrl) ? outlineButton(withArrow(e.buttonLabel), e.buttonUrl) : "";
  const connect = has(e.connectLine) || button
    ? `<tr>
          <td class="card-px" style="padding:8px 28px 0;">
            ${insetRow(has(e.connectLine) ? unmarked(e.connectLine) : "", button)}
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
        ${has(f.contactLabel) ? `${label(f.contactLabel)} &rarr; ` : ""}<a href="${safeUrl(`mailto:${email}`)}" style="color:${BLUE_ON_NAVY}; font-weight:600;">${unmarked(email)}</a>
      </p>`
    : `<p style="margin:0; padding-bottom:32px; border-bottom:1px solid ${NAVY_RULE};"></p>`;
  return `  <!-- ════════════ FOOTER ════════════ -->
  <tr>
    <td bgcolor="${CANVAS}" style="background-color:${CANVAS}; height:56px; line-height:56px; font-size:0;">&nbsp;</td>
  </tr>
  <tr>
    <td bgcolor="${NAVY}" align="center" style="background-color:${NAVY}; border-radius:24px; padding:40px 40px 32px;" class="px">
      <div class="center-logo" style="width:168px; margin:0 auto;">${logo("white")}</div>
      ${
        has(f.tagline)
          ? `<p style="margin:16px 0 0; font-family:${SERIF}; font-size:20px; line-height:28px; font-style:italic; color:${CANVAS};">
        ${unmarked(f.tagline)}
      </p>`
          : ""
      }
      ${contact}
      <p style="margin:24px 0 0; font-family:${SANS}; font-size:12px; line-height:18px; color:${FOOTER_FINE};">
        ${legalLine(ON_NAVY)}
      </p>
    </td>
  </tr>
`;
}

export const bold: Design = {
  // The cards are drawn straight onto the canvas.
  sheet: CANVAS,
  phoneStyles: `
    .outer { padding: 8px 8px 24px !important; }
    .px, .card-px { padding-left: 20px !important; padding-right: 20px !important; }
    .stack-tight { padding-top: 0 !important; }
    .num { display: block !important; width: auto !important; padding-bottom: 4px !important; border-bottom: 0 !important; font-size: 28px !important; }
    .num-copy { display: block !important; padding-top: 0 !important; }
    .date-col { display: block !important; width: auto !important; padding-bottom: 4px !important; border-bottom: 0 !important; }
    .date-name { display: block !important; padding-top: 0 !important; }`,
  sections: (c) => {
    const body = heroCardBody(c);
    return [
      hero(c.hero, body === ""),
      body,
      c.upNext.show ? upNext(c.upNext) : "",
      c.newClients.show ? newClients(c.newClients) : "",
      c.events.show ? events(c.events) : "",
      footer(c.footer),
    ];
  },
};
