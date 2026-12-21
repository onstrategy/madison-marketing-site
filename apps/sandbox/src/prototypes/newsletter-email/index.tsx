import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Download, Monitor, Smartphone } from "lucide-react";
import { Button } from "@madison/ui/button";
import { cn } from "@madison/ui/utils";
import type { DesignName } from "../../content/newsletter/core";
import { DesignPicker } from "../../content/newsletter/design-picker";
import { AI_IN_ACTION_RECAP } from "../../content/newsletter/example";
import { NewsletterGate } from "../../content/newsletter/gate";
import { renderNewsletter, toPreview } from "../../content/newsletter/template";

// A design proposal for the AI In Action recap newsletter, sent from HubSpot.
// The email comes from the shared newsletter template (the same one the
// newsletter builder uses), filled with the recap's exact copy. This page only
// previews it and hands it over.

type Width = "desktop" | "phone";
type CopyState = "idle" | "copied" | "failed";

const WIDTHS: Record<Width, string> = {
  desktop: "w-full max-w-4xl",
  phone: "w-96",
};

export default function NewsletterEmailPrototype() {
  return (
    <NewsletterGate pageName="the newsletter designs" submitLabel="Open the designs">
      <NewsletterDesigns />
    </NewsletterGate>
  );
}

function NewsletterDesigns() {
  const [design, setDesign] = useState<DesignName>("simple");
  const [width, setWidth] = useState<Width>("desktop");
  const [copy, setCopy] = useState<CopyState>("idle");
  const [height, setHeight] = useState(2400);
  const [srcDoc, setSrcDoc] = useState("");
  const frame = useRef<HTMLIFrameElement | null>(null);

  const emailHtml = useMemo(() => renderNewsletter({ ...AI_IN_ACTION_RECAP, design }), [design]);

  // The preview needs the page's own address, which only exists in the browser.
  useEffect(() => setSrcDoc(toPreview(emailHtml, window.location.origin)), [emailHtml]);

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
    link.download = `madison-ai-in-action-recap-${design}.html`;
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
            One newsletter in three designs, from mostly text to fully styled. The copy is the
            same in each. They are built the way email has to be, so they hold up in Gmail, Outlook and Apple Mail, on a phone or a
            desktop. Copy the HTML into a HubSpot coded email template to send it.
          </p>
          <DesignPicker value={design} onChange={setDesign} />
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
