import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, Copy, Download, Monitor, RotateCcw, Smartphone } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@madison/ui/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@madison/ui/alert-dialog";
import { Badge } from "@madison/ui/badge";
import { Button } from "@madison/ui/button";
import { cn } from "@madison/ui/utils";
import { AI_IN_ACTION_RECAP, BLANK_NEWSLETTER } from "../../content/newsletter/example";
import { NewsletterSchema, type NewsletterContent } from "../../content/newsletter/core";
import { DesignPicker } from "../../content/newsletter/design-picker";
import { NewsletterGate } from "../../content/newsletter/gate";
import { NewsletterTabs } from "../../content/newsletter/newsletter-tabs";
import { renderNewsletter, toPreview } from "../../content/newsletter/template";
import {
  BasicsSection,
  EventsSection,
  FooterSection,
  HeroSection,
  NewClientsSection,
  RecapSection,
  TakeawaysSection,
  UpNextSection,
} from "./sections";

// ============================================================================
// Newsletter builder. Anyone can write a newsletter's copy here, section by
// section, and get the finished HubSpot-ready email in the Madison design,
// built by the same template as the redesign proposal. The draft is kept in
// this browser, so closing the tab loses nothing.
// ============================================================================

const DRAFT_KEY = "madison-newsletter-builder:draft";

type Width = "desktop" | "phone";
type CopyState = "idle" | "copied" | "failed";

function loadDraft(): NewsletterContent | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = NewsletterSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** The email in an iframe, rewritten in place so it keeps its scroll position while you type. */
function EmailPreview({ html, width }: { html: string; width: Width }) {
  const frame = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    const el = frame.current;
    const doc = el?.contentDocument;
    if (!el || !doc) return;
    const y = el.contentWindow?.scrollY ?? 0;
    doc.open();
    doc.write(toPreview(html, window.location.origin));
    doc.close();
    el.contentWindow?.scrollTo(0, y);
  }, [html]);

  return (
    <div className={cn("mx-auto transition-all", width === "phone" ? "w-96 max-w-full" : "w-full")}>
      <iframe
        ref={frame}
        title="Newsletter preview"
        style={{ height: "calc(100vh - 9rem)", minHeight: 560 }}
        className="w-full rounded-lg border border-default bg-app shadow-md"
      />
    </div>
  );
}

/** One collapsible part of the form, with an "Off" tag when it's left out. */
function Part({
  value,
  title,
  off,
  children,
}: {
  value: string;
  title: string;
  off?: boolean;
  children: ReactNode;
}) {
  return (
    <AccordionItem value={value}>
      <AccordionTrigger>
        <span className="flex items-center gap-inline">
          {title}
          {off ? <Badge variant="outline">Off</Badge> : null}
        </span>
      </AccordionTrigger>
      <AccordionContent className="text-primary">{children}</AccordionContent>
    </AccordionItem>
  );
}

function StartOver({ onPick }: { onPick: (content: NewsletterContent) => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline">
          <RotateCcw />
          Start over
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Start a new newsletter?</AlertDialogTitle>
          <AlertDialogDescription>
            This replaces what's in the form now. Copy or download it first if you want to keep it.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep editing</AlertDialogCancel>
          <AlertDialogAction
            className="bg-surface text-primary border border-default hover:bg-hover"
            onClick={() => onPick(structuredClone(AI_IN_ACTION_RECAP))}
          >
            Load the example
          </AlertDialogAction>
          <AlertDialogAction onClick={() => onPick(structuredClone(BLANK_NEWSLETTER))}>
            Start blank
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default function NewsletterBuilderPrototype() {
  return (
    <NewsletterGate pageName="the newsletter builder" submitLabel="Open the builder">
      <NewsletterBuilder />
    </NewsletterGate>
  );
}

function NewsletterBuilder() {
  const [content, setContent] = useState<NewsletterContent>(() => structuredClone(AI_IN_ACTION_RECAP));
  const [ready, setReady] = useState(false);
  const [width, setWidth] = useState<Width>("desktop");
  const [copy, setCopy] = useState<CopyState>("idle");

  // The saved draft lives in the browser, so it can only be read once the page is running there.
  useEffect(() => {
    const draft = loadDraft();
    if (draft) setContent(draft);
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(DRAFT_KEY, JSON.stringify(content));
  }, [content, ready]);

  useEffect(() => {
    if (copy === "idle") return;
    const timer = window.setTimeout(() => setCopy("idle"), 2200);
    return () => window.clearTimeout(timer);
  }, [copy]);

  // Typing stays instant; the preview catches up a beat later.
  const deferred = useDeferredValue(content);
  const html = useMemo(() => renderNewsletter(deferred), [deferred]);

  const update = <K extends keyof NewsletterContent>(key: K) =>
    (value: NewsletterContent[K]) => setContent((c) => ({ ...c, [key]: value }));

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(renderNewsletter(content));
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
  }

  function handleDownload() {
    const url = URL.createObjectURL(new Blob([renderNewsletter(content)], { type: "text/html" }));
    const link = document.createElement("a");
    const name = content.subject.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    link.href = url;
    link.download = `${name || "madison-newsletter"}.html`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const copyButton = (
    <Button onClick={handleCopy}>
      {copy === "copied" ? <Check /> : <Copy />}
      {copy === "copied" ? "Copied" : "Copy HTML for HubSpot"}
    </Button>
  );

  return (
    <div className="min-h-screen bg-app text-primary">
      <div className="mx-auto max-w-screen-2xl px-gutter py-10">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold tracking-widest text-brand-accent uppercase">
              Newsletter builder
            </p>
            <h1 className="font-serif text-4xl font-medium">Write it. Get the email.</h1>
            <p className="text-secondary">
              Pick a design, fill in the copy for each part, and the email builds itself. You can
              switch designs at any time; the copy stays the same. When it looks right, follow the
              steps under “Send it from HubSpot”. Your draft is saved in this browser as you type.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <StartOver
              // A new newsletter keeps the design that's picked.
              onPick={(next) => setContent((c) => ({ ...next, design: c.design }))}
            />
            <Button variant="outline" onClick={handleDownload}>
              <Download />
              Download .html
            </Button>
            {copyButton}
          </div>
        </header>
        {copy === "failed" ? (
          <p role="alert" className="mb-6 text-sm text-error">
            Your browser blocked copying. Use Download .html instead.
          </p>
        ) : null}

        <NewsletterTabs toolLabel="Write it" subject={content.subject} copyButton={copyButton}>
          <div className="mb-8 max-w-4xl">
            <DesignPicker value={content.design} onChange={update("design")} />
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-5">
            <div className="overflow-hidden lg:col-span-2 rounded-lg border border-default bg-surface shadow-sm">
              <Accordion type="multiple" defaultValue={["basics", "hero"]}>
                <Part value="basics" title="Subject and preview line">
                  <BasicsSection
                    subject={content.subject}
                    preheader={content.preheader}
                    onChange={(patch) => setContent((c) => ({ ...c, ...patch }))}
                  />
                </Part>
                <Part value="hero" title="Top: title, intro and cover image">
                  <HeroSection value={content.hero} onChange={update("hero")} />
                </Part>
                <Part value="takeaways" title="Numbered takeaways" off={!content.takeaways.show}>
                  <TakeawaysSection value={content.takeaways} onChange={update("takeaways")} />
                </Part>
                <Part value="recap" title="Recap button" off={!content.recap.show}>
                  <RecapSection value={content.recap} onChange={update("recap")} />
                </Part>
                <Part value="upNext" title="Up next: event" off={!content.upNext.show}>
                  <UpNextSection value={content.upNext} onChange={update("upNext")} />
                </Part>
                <Part value="newClients" title="Newly signed clients" off={!content.newClients.show}>
                  <NewClientsSection value={content.newClients} onChange={update("newClients")} />
                </Part>
                <Part value="events" title="Where to find us" off={!content.events.show}>
                  <EventsSection value={content.events} onChange={update("events")} />
                </Part>
                <Part value="footer" title="Footer">
                  <FooterSection value={content.footer} onChange={update("footer")} />
                </Part>
              </Accordion>
            </div>

            <div className="space-y-3 lg:sticky lg:top-6 lg:col-span-3">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-secondary">
                  Live preview. Images show here; in real inboxes they load from madisonai.com.
                </p>
                <div className="flex shrink-0 gap-1 rounded-md border border-default bg-surface p-1">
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
              <EmailPreview html={html} width={width} />
            </div>
          </div>
        </NewsletterTabs>
      </div>
    </div>
  );
}
