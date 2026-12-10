import { describe, expect, it } from "vitest";
import { AI_IN_ACTION_RECAP, BLANK_NEWSLETTER } from "../content/newsletter/example";
import {
  IMAGE_ORIGIN,
  NewsletterSchema,
  renderNewsletter,
  safeUrl,
  toPreview,
  type NewsletterContent,
} from "../content/newsletter/template";

function makeNewsletter(overrides: Partial<NewsletterContent> = {}): NewsletterContent {
  return { ...structuredClone(AI_IN_ACTION_RECAP), ...overrides };
}

describe("newsletter template", () => {
  describe("renderNewsletter", () => {
    it("renders the example with its copy, numbering and HubSpot footer tokens", () => {
      const html = renderNewsletter(AI_IN_ACTION_RECAP);
      expect(html).toContain("templateType: email");
      expect(html).toContain("Find the bottleneck first.");
      for (const n of ["01", "02", "03", "04", "05"]) expect(html).toContain(`>${n}</td>`);
      expect(html).toContain("{{ unsubscribe_link }}");
      expect(html).toContain("{{ site_settings.company_name }}");
      expect(html).toContain(`${IMAGE_ORIGIN}icon-search.png`);
    });

    it("escapes copy so it shows exactly as typed", () => {
      const html = renderNewsletter(
        makeNewsletter({ subject: "<script>alert(1)</script> & more" }),
      );
      expect(html).not.toContain("<script>alert(1)</script>");
      expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt; &amp; more");
    });

    it("turns **phrases** into highlights and line breaks into <br>", () => {
      const html = renderNewsletter(AI_IN_ACTION_RECAP);
      expect(html).toContain('<span style="color:#3DA3EB;">311</span>');
      expect(html).toContain('<strong style="color:#1169A6;">saves 25 to 30 staff hours a month.</strong>');
      expect(html).toContain("Thu, November 19 -<br>10:00am PT | 1:00pm ET");
      expect(html).not.toContain("**");
    });

    it("leaves out sections that are switched off", () => {
      const base = makeNewsletter();
      const html = renderNewsletter({
        ...base,
        upNext: { ...base.upNext, show: false },
        features: { ...base.features, show: false },
        family: { ...base.family, show: false },
        events: { ...base.events, show: false },
      });
      expect(html).not.toContain("UP NEXT ════");
      expect(html).not.toContain("NOW YOU CAN ════");
      expect(html).not.toContain("family-beverly-hills.png");
      expect(html).not.toContain("Where to Find Us");
      expect(html).toContain("FOOTER ════");
    });

    it("closes the hero card on its own when there are no takeaways or recap", () => {
      const base = makeNewsletter();
      const html = renderNewsletter({
        ...base,
        takeaways: { ...base.takeaways, show: false },
        recap: { ...base.recap, show: false },
      });
      expect(html).toContain("border-radius:24px; padding:32px 40px 48px;");
    });

    it("leaves empty list items and empty sections out of a blank newsletter", () => {
      const html = renderNewsletter(BLANK_NEWSLETTER);
      expect(html).not.toContain(">01</td>");
      expect(html).not.toContain("icon-sparkles.png");
      expect(html).not.toContain("Where to Find Us");
      expect(html).toContain("FOOTER ════");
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
      expect(preview).toContain("http://localhost:5174/email-r7m2xq/madison-logo-white.png");
    });
  });

  describe("NewsletterSchema", () => {
    it("accepts the example and the blank newsletter", () => {
      expect(NewsletterSchema.safeParse(AI_IN_ACTION_RECAP).success).toBe(true);
      expect(NewsletterSchema.safeParse(BLANK_NEWSLETTER).success).toBe(true);
    });
  });
});
