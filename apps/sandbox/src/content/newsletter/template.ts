import {
  CANVAS,
  IMAGE_ORIGIN,
  SHEET,
  unmarked,
  type Design,
  type DesignName,
  type NewsletterContent,
} from "./core";
import { balanced } from "./designs/balanced";
import { bold } from "./designs/bold";
import { simple } from "./designs/simple";

const DESIGN_BY_NAME: Record<DesignName, Design> = { simple, balanced, bold };

// ── The whole email ─────────────────────────────────────────────────────────

const headStyles = (phoneStyles: string) => `<style>
  body { margin: 0; padding: 0; width: 100% !important; background-color: ${CANVAS}; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
  table { border-collapse: collapse; mso-table-lspace: 0; mso-table-rspace: 0; }
  img { border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; display: block; }
  a { text-decoration: none; }
  a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; }
  .btn-blue:hover { background-color: #10629B !important; }
  @media only screen and (max-width: 620px) {
    .outer { padding: 0 !important; }
    .px { padding-left: 22px !important; padding-right: 22px !important; }
    .stack { display: block !important; width: 100% !important; box-sizing: border-box !important; text-align: left !important; }
    .h1 { font-size: 32px !important; line-height: 40px !important; }
    .h2 { font-size: 25px !important; line-height: 33px !important; }
    .client { padding-right: 10px !important; }
    .client-name { font-size: 14px !important; line-height: 20px !important; }
    .logo { width: 88px !important; }${phoneStyles}
  }
</style>`;

/** Invisible filler after the preheader, so inboxes don't pull body text into the preview line. */
const PREHEADER_FILL = Array.from({ length: 20 }, () => "&#8199;&#65279;&#847;").join(" ");

/** Renders the complete, HubSpot-ready HTML email for this content, in the design it asks for. */
export function renderNewsletter(c: NewsletterContent): string {
  const design = DESIGN_BY_NAME[c.design];
  const sections = design.sections(c).filter(Boolean).join("\n");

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
<title>${unmarked(c.subject)}</title>
<!--[if mso]>
<noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
<style>td, th, div, p, a, h1, h2, h3, span { font-family: Georgia, Arial, sans-serif !important; }</style>
<![endif]-->
<!--[if !mso]><!-->
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Lora:ital,wght@0,500;0,600;1,500&display=swap" rel="stylesheet">
<!--<![endif]-->
${headStyles(design.phoneStyles)}
</head>
<body id="body" style="margin:0; padding:0; background-color:${CANVAS};">

<!-- Inbox preview line -->
<div style="display:none; max-height:0; overflow:hidden; mso-hide:all; font-size:1px; line-height:1px; color:${CANVAS};">
  ${unmarked(c.preheader)}
  ${PREHEADER_FILL}
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${CANVAS}" style="background-color:${CANVAS};">
<tr>
<td class="outer" align="center" style="padding:24px 12px 40px;">

<!--[if mso]><table role="presentation" width="${SHEET}" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${design.sheet}" style="width:100%; max-width:${SHEET}px; background-color:${design.sheet};">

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
