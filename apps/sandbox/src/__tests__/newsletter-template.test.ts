import { describe, expect, it } from "vitest";
import { CLIENT_PRESETS } from "../content/newsletter/clients";
import { AI_IN_ACTION_RECAP, BLANK_NEWSLETTER } from "../content/newsletter/example";
import {
  DESIGNS,
  IMAGE_ORIGIN,
  NewsletterSchema,
  safeUrl,
  type NewsletterContent,
} from "../content/newsletter/core";
import { renderNewsletter, toPreview } from "../content/newsletter/template";

function makeNewsletter(overrides: Partial<NewsletterContent> = {}): NewsletterContent {
  return { ...structuredClone(AI_IN_ACTION_RECAP), ...overrides };
}

describe("newsletter template", () => {
  describe("renderNewsletter", () => {
    it("renders the example with its copy, numbering and HubSpot footer tokens", () => {
      const html = renderNewsletter(AI_IN_ACTION_RECAP);
      expect(html).toContain("templateType: email");
      expect(html).toContain("Find the bottleneck first.");
      expect(html).toContain("<strong>1. Find the bottleneck first.</strong>");
      expect(html).toContain("<strong>5. Treat AI as an enterprise investment.</strong>");
      expect(html).toContain("{{ unsubscribe_link }}");
      expect(html).toContain("{{ site_settings.company_name }}");
      expect(html).toContain(`${IMAGE_ORIGIN}client-deforest.png`);
    });

    it("escapes copy so it shows exactly as typed", () => {
      const html = renderNewsletter(
        makeNewsletter({ subject: "<script>alert(1)</script> & more" }),
      );
      expect(html).not.toContain("<script>alert(1)</script>");
      expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt; &amp; more");
    });

    it("turns **phrases** bold and line breaks into <br>", () => {
      const base = makeNewsletter();
      const html = renderNewsletter({ ...base, hero: { ...base.hero, intro: "One\nTwo" } });
      expect(html).toContain("<strong>saves 25 to 30 staff hours a month.</strong>");
      expect(html).toContain("One<br>Two");
      expect(html).not.toContain("**");
    });

    it("drops bold markers from headings, which are styled as a whole", () => {
      const base = makeNewsletter();
      const html = renderNewsletter({ ...base, hero: { ...base.hero, title: "Their **311** Service" } });
      expect(html).toContain(">Their 311 Service</h1>");
    });

    it("keeps an event's date and time on one line", () => {
      const base = makeNewsletter();
      const html = renderNewsletter({
        ...base,
        upNext: { ...base.upNext, when: "Thu, November 19 -\n10:00am PT" },
      });
      expect(html).toContain("When: Thu, November 19 - 10:00am PT");
    });

    it("leaves out sections that are switched off", () => {
      const base = makeNewsletter();
      const html = renderNewsletter({
        ...base,
        takeaways: { ...base.takeaways, show: false },
        recap: { ...base.recap, show: false },
        upNext: { ...base.upNext, show: false },
        newClients: { ...base.newClients, show: false },
        events: { ...base.events, show: false },
      });
      expect(html).not.toContain("Find the bottleneck first.");
      expect(html).not.toContain("Full Session Recap");
      expect(html).not.toContain("<!-- UP NEXT -->");
      expect(html).not.toContain("client-deforest.png");
      expect(html).not.toContain("Where to Find Us");
      expect(html).toContain("<!-- FOOTER -->");
    });

    it("shows a new client with no logo or link as just their name", () => {
      const base = makeNewsletter();
      const html = renderNewsletter({
        ...base,
        newClients: { ...base.newClients, items: [{ name: "City of Reno", logoUrl: "", url: "" }] },
      });
      expect(html).toContain(">City of Reno</p>");
      expect(html).not.toContain('class="logo"');
    });

    it("leaves empty list items and empty sections out of a blank newsletter", () => {
      const html = renderNewsletter(BLANK_NEWSLETTER);
      expect(html).not.toContain("<strong>1.");
      expect(html).not.toContain("New to the Madison AI Family");
      expect(html).not.toContain("Where to Find Us");
      expect(html).toContain("<!-- FOOTER -->");
    });
  });

  describe("designs", () => {
    /** What a reader sees: tags, styles and comments gone. */
    const words = (html: string) =>
      html
        .slice(html.indexOf("<body"))
        .replace(/<!--[\s\S]*?-->/g, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;|&ensp;/g, " ")
        .replace(/\s+/g, " ");

    const pieces = [
      "From AI In Action on 11/5",
      "New AI tools are everywhere",
      "Find the bottleneck first.",
      "saves 25 to 30 staff hours a month.",
      "Full Session Recap",
      "Threefold AI | www.threefold.ai",
      "AI In Action | Records Request &amp; Transparency Portal",
      "Thu, November 19 - 10:00am PT | 1:00pm ET",
      "No dead ends for residents.",
      "Grab calendar invitation",
      "New to the Madison AI Family",
      "Village of DeForest, WI",
      "Texas Municipal League Conference",
      "Let's meet up",
      "Purpose-built AI for local government",
      "hello@madisonai.com",
      "{{ site_settings.company_name }}",
      "Unsubscribe",
    ];

    it.each(DESIGNS)("%s carries all of the newsletter's copy and links", (design) => {
      const html = renderNewsletter(makeNewsletter({ design }));
      const text = words(html);
      for (const piece of pieces) expect(text).toContain(piece);
      expect(text).not.toContain("**");
      expect(html).toContain('href="{{ unsubscribe_link }}"');
      expect(html).toContain('href="https://madisonai.com/foia-peer-share-invite_2/"');
      expect(html).toContain('href="mailto:kendal@madisonai.com"');
    });

    it("shows the line above the title in every design but Bold", () => {
      const line = "Did you miss last week's AI In Action? Recap below.";
      const shown = DESIGNS.filter((design) =>
        words(renderNewsletter(makeNewsletter({ design }))).includes(line),
      );
      expect(shown).toEqual(["simple", "balanced"]);
    });

    it.each(DESIGNS)("%s leaves empty and switched-off sections out", (design) => {
      const blank = renderNewsletter({ ...BLANK_NEWSLETTER, design });
      expect(blank).not.toContain("New to the Madison AI Family");
      expect(blank).not.toContain("Where to Find Us");
      const base = makeNewsletter({ design });
      const off = renderNewsletter({
        ...base,
        upNext: { ...base.upNext, show: false },
        newClients: { ...base.newClients, show: false },
      });
      expect(off).not.toContain("Records Request");
      expect(off).not.toContain("client-deforest.png");
    });

    it("takes Bold's calendar tile from the date, and leaves it out when there isn't one", () => {
      const base = makeNewsletter({ design: "bold" });
      expect(renderNewsletter(base)).toContain(">NOV</td>");
      const undated = { ...base, upNext: { ...base.upNext, when: "Date to come" } };
      expect(renderNewsletter(undated)).not.toContain(">NOV</td>");
    });
  });

  describe("client presets", () => {
    it("point at logos the site actually serves", () => {
      const served = Object.keys(import.meta.glob("../../../site/public/email-r7m2xq/client-*.png"));
      const files = served.map((path) => path.split("/").pop());
      for (const { logoUrl } of CLIENT_PRESETS) {
        expect(files).toContain(logoUrl.replace(IMAGE_ORIGIN, ""));
      }
    });
  });

  describe("safeUrl", () => {
    it("keeps web, mail and HubSpot token links", () => {
      expect(safeUrl("https://madisonai.com/a?b=1&c=2")).toBe("https://madisonai.com/a?b=1&amp;c=2");
      expect(safeUrl("mailto:hello@madisonai.com")).toBe("mailto:hello@madisonai.com");
      expect(safeUrl("{{ unsubscribe_link }}")).toBe("{{ unsubscribe_link }}");
    });

    it("adds https:// to a bare domain", () => {
      expect(safeUrl("www.threefold.ai")).toBe("https://www.threefold.ai");
    });

    it("drops anything that isn't a plain link", () => {
      expect(safeUrl("javascript:alert(1)")).toBe("");
      expect(safeUrl("not a link")).toBe("");
    });
  });

  describe("toPreview", () => {
    it("fills HubSpot tokens and loads images from the given site", () => {
      const preview = toPreview(renderNewsletter(AI_IN_ACTION_RECAP), "http://localhost:5174");
      expect(preview).not.toContain("{{");
      expect(preview).toContain("http://localhost:5174/email-r7m2xq/madison-logo-navy.png");
    });
  });

  describe("NewsletterSchema", () => {
    it("accepts the example and the blank newsletter", () => {
      expect(NewsletterSchema.safeParse(AI_IN_ACTION_RECAP).success).toBe(true);
      expect(NewsletterSchema.safeParse(BLANK_NEWSLETTER).success).toBe(true);
    });

    it("still loads a draft saved with the old sections, keeping its copy", () => {
      const base = makeNewsletter({ subject: "My draft" });
      const result = NewsletterSchema.safeParse({
        ...base,
        design: undefined,
        newClients: undefined,
        upNext: { ...base.upNext, month: "Nov", day: "19" },
        features: { show: true, label: "Now You Can", heading: "", items: [] },
        family: { show: true, label: "Part of the Madison AI Family" },
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.subject).toBe("My draft");
        expect(result.data.design).toBe("simple");
        expect(result.data.newClients.items).toEqual([]);
        expect(result.data).not.toHaveProperty("features");
      }
    });
  });
});
