import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Monitor, Smartphone } from "lucide-react";
import { Button } from "@madison/ui/button";
import { cn } from "@madison/ui/utils";
import emailHtml from "./email.html?raw";

// A design proposal for the AI In Action recap newsletter, sent from HubSpot.
// email.html is the real thing: a self-contained HTML email with HubSpot's
// required footer tokens, ready to paste into a coded email template. This page
// only previews it and hands it over.

/** Where the email's images live once the site is published. */
const IMAGE_ORIGIN = "https://madisonai.com/email-r7m2xq/";

/** HubSpot fills these in when it sends; the preview shows what readers see. */
const PREVIEW_TOKENS: Record<string, string> = {
  "{{ site_settings.company_name }}": "OnStrategy + Madison AI",
  "{{ site_settings.company_street_address_1 }}": "527 Lander Street",
  "{{ site_settings.company_city }}": "Reno",
  "{{ site_settings.company_state }}": "NV",
  "{{ unsubscribe_link }}": "#unsubscribe",
};

function previewHtml(): string {
  let html = emailHtml;
  for (const [token, value] of Object.entries(PREVIEW_TOKENS)) {
    html = html.split(token).join(value);
  }
  // Load the images from this site, so the preview works before the images are
  // published and on every deploy preview.
  return html.split(IMAGE_ORIGIN).join(`${window.location.origin}/email-r7m2xq/`);
}

type Width = "desktop" | "phone";
type CopyState = "idle" | "copied" | "failed";

const WIDTHS: Record<Width, string> = {
  desktop: "w-full max-w-3xl",
  phone: "w-96",
};

export default function NewsletterEmailPrototype() {
  const [width, setWidth] = useState<Width>("desktop");
  const [copy, setCopy] = useState<CopyState>("idle");
  const [height, setHeight] = useState(2400);
  const [srcDoc, setSrcDoc] = useState("");
  const frame = useRef<HTMLIFrameElement | null>(null);

  // The preview needs the page's own address, which only exists in the browser.
  useEffect(() => setSrcDoc(previewHtml()), []);

  useEffect(() => {
    if (copy === "idle") return;
    const timer = window.setTimeout(() => setCopy("idle"), 2200);
    return () => window.clearTimeout(timer);
  }, [copy]);

  // Grow the frame to the email's full length, so the page scrolls, not the frame.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const measure = () => {
      const doc = el.contentDocument;
      if (doc) setHeight(doc.documentElement.scrollHeight);
    };
    el.addEventListener("load", measure);
    const timer = window.setInterval(measure, 800);
    return () => {
      el.removeEventListener("load", measure);
      window.clearInterval(timer);
    };
  }, [srcDoc, width]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(emailHtml);
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
  }

  function handleDownload() {
    const url = URL.createObjectURL(new Blob([emailHtml], { type: "text/html" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "madison-ai-in-action-recap.html";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-app text-primary">
      <div className="mx-auto max-w-5xl px-gutter py-12">
        <header className="mx-auto mb-8 max-w-3xl space-y-4">
          <p className="text-sm font-semibold tracking-widest text-brand-accent uppercase">
            Newsletter redesign · proposal
          </p>
          <h1 className="font-serif text-4xl font-medium">AI In Action recap email</h1>
          <p className="text-secondary">
            The same content as the email that went out, redesigned. It is built the way
            email has to be, so it holds up in Gmail, Outlook and Apple Mail, on a phone or a
            desktop. Copy the HTML into a HubSpot coded email template to send it.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={handleCopy}>
              {copy === "copied" ? <Check /> : <Copy />}
              {copy === "copied" ? "Copied" : "Copy HTML for HubSpot"}
            </Button>
            <Button variant="outline" onClick={handleDownload}>
              <Download />
              Download .html
            </Button>
            <div className="ml-auto flex gap-1 rounded-md border border-default bg-surface p-1">
              {(["desktop", "phone"] as const).map((option) => (
                <Button
                  key={option}
                  size="icon"
                  variant={width === option ? "default" : "ghost"}
                  aria-label={option === "desktop" ? "Desktop width" : "Phone width"}
                  aria-pressed={width === option}
                  onClick={() => setWidth(option)}
                >
                  {option === "desktop" ? <Monitor /> : <Smartphone />}
                </Button>
              ))}
            </div>
          </div>
          {copy === "failed" ? (
            <p role="alert" className="text-sm text-error">
              Your browser blocked copying. Use Download .html instead.
            </p>
          ) : null}
        </header>

        <div className={cn("mx-auto transition-all", WIDTHS[width])}>
          <iframe
            ref={frame}
            title="Newsletter email preview"
            srcDoc={srcDoc}
            style={{ height }}
            className="w-full rounded-lg border border-default bg-app shadow-md"
          />
        </div>
      </div>
    </div>
  );
}
