import { useState } from "react";
import {
  BookOpen,
  ChevronDown,
  ClipboardList,
  ListChecks,
  MessagesSquare,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  TimerOff,
  UserCheck,
  Wrench,
} from "lucide-react";
import { z } from "zod";
import { cn } from "@madison/ui/utils";
import { resolveWebinarAsset } from "../../webinars/assets";
import { Eyebrow, Reveal } from "../../../prototypes/landing/parts";

const NonEmptyStringSchema = z.string().trim().min(1);
const AssetNameSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:png|jpe?g|webp|avif)$/);
const WistiaIdSchema = z.string().regex(/^[a-z0-9]+$/);

const WebinarListItemSchema = z.union([
  NonEmptyStringSchema,
  z
    .object({
      label: NonEmptyStringSchema,
      description: NonEmptyStringSchema,
    })
    .strict(),
]);

const WebinarQuoteInputSchema = z
  .object({
    quote: NonEmptyStringSchema,
    attribution: NonEmptyStringSchema.optional(),
    portrait: z
      .object({
        asset: AssetNameSchema,
        alt: NonEmptyStringSchema,
      })
      .strict()
      .optional(),
  })
  .strict();

const WebinarVideoSchema = z
  .object({
    title: NonEmptyStringSchema,
    wistiaId: WistiaIdSchema,
    // Shown next to the play button in place of the standard line, for a
    // segment with more than one clip.
    label: NonEmptyStringSchema.optional(),
    // Where playback begins, for a clip that is a chapter of a longer video.
    startSeconds: z.number().int().positive().optional(),
  })
  .strict();

// The icons a subsection title can carry, by the name entries use for them.
const SUBSECTION_ICONS = {
  "book-open": BookOpen,
  "clipboard-list": ClipboardList,
  "list-checks": ListChecks,
  "messages-square": MessagesSquare,
  "shield-check": ShieldCheck,
  "sliders-horizontal": SlidersHorizontal,
  "timer-off": TimerOff,
  "user-check": UserCheck,
  wrench: Wrench,
} as const;

const WebinarSubsectionIconSchema = z.enum([
  "book-open",
  "clipboard-list",
  "list-checks",
  "messages-square",
  "shield-check",
  "sliders-horizontal",
  "timer-off",
  "user-check",
  "wrench",
]);

const WebinarSubsectionSchema = z
  .object({
    icon: WebinarSubsectionIconSchema.optional(),
    heading: NonEmptyStringSchema,
    paragraphs: z.array(NonEmptyStringSchema).min(1),
  })
  .strict();

const WebinarCalloutSchema = z
  .object({
    title: NonEmptyStringSchema,
    description: NonEmptyStringSchema.optional(),
    link: z
      .object({
        label: NonEmptyStringSchema,
        // Relative in-site paths (e.g. "/demo/") alongside absolute
        // https/mailto — this callout mostly points at Madison's own
        // pages ("Book a demo"), not just external destinations, and a
        // hardcoded absolute URL to the real madisonai.com would carry a
        // visitor off this site entirely instead of routing internally.
        href: z.string().refine(
          (href) =>
            href.startsWith("https://") ||
            href.startsWith("mailto:") ||
            href.startsWith("/"),
          { message: "must use an https URL, a mailto URL, or a relative in-site path" },
        ),
      })
      .strict()
      .optional(),
  })
  .strict();

const WebinarSegmentInputSchema = z
  .object({
    // Optional in-page link target (e.g. "tip1" -> /page/#tip1), so intro
    // copy and shared links can jump straight to this section.
    anchor: z.string().regex(/^[a-z][a-z0-9-]*$/).optional(),
    eyebrow: NonEmptyStringSchema.optional(),
    heading: NonEmptyStringSchema,
    paragraphs: z.array(NonEmptyStringSchema).default([]),
    subsections: z.array(WebinarSubsectionSchema).default([]),
    items: z.array(WebinarListItemSchema).default([]),
    quotes: z.array(WebinarQuoteInputSchema).default([]),
    videos: z.array(WebinarVideoSchema).default([]),
    callout: WebinarCalloutSchema.optional(),
  })
  .strict();

const WebinarSegmentPropsSchema = WebinarSegmentInputSchema.transform(
  ({ quotes, ...props }) => ({
    ...props,
    quotes: quotes.map(({ portrait, ...quote }) => ({
      ...quote,
      portrait: portrait
        ? { ...portrait, url: resolveWebinarAsset(portrait.asset) }
        : undefined,
    })),
  }),
);

type WebinarSegmentProps = z.infer<typeof WebinarSegmentPropsSchema>;
type WebinarListItem = z.infer<typeof WebinarListItemSchema>;
type WebinarVideo = z.infer<typeof WebinarVideoSchema>;
type WebinarSubsection = z.infer<typeof WebinarSubsectionSchema>;

export function parseProps(input: unknown): WebinarSegmentProps {
  return WebinarSegmentPropsSchema.parse(input);
}

function SegmentVideo({ video }: { video: WebinarVideo }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="light overflow-hidden rounded-xl border border-default bg-surface">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        className="group flex w-full items-center justify-between gap-3.5 px-5 py-4 text-left"
      >
        <span className="flex items-center gap-3.5 text-sm font-semibold text-primary">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-brand-fg transition-transform group-hover:scale-110">
            <Play className="size-4 fill-current" aria-hidden="true" />
          </span>
          {/* The clip's real title still labels the iframe below (for
              assistive tech and the browser tab), but the visible row next to
              the play button is this fixed string on every webinar page —
              consistent across all segments, not a per-clip headline. The
              exception is a segment with several clips, which need telling
              apart. */}
          {video.label ?? "Watch the webinar segment"}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 text-muted transition-transform",
            open && "rotate-180",
          )}
        />
      </button>
      {open ? (
        <div className="relative aspect-video border-t border-default">
          <iframe
            src={`https://fast.wistia.net/embed/iframe/${video.wistiaId}?web_component=true&seo=true${video.startSeconds ? `&time=${video.startSeconds}` : ""}`}
            title={video.title}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-presentation"
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 size-full"
          />
        </div>
      ) : null}
    </div>
  );
}

function ItemContent({ item }: { item: WebinarListItem }) {
  if (typeof item === "string") return item;
  return (
    <>
      <span className="font-semibold text-primary">{item.label}</span>{" "}
      {item.description}
    </>
  );
}

function Subsection({ icon, heading, paragraphs }: WebinarSubsection) {
  const Icon = icon ? SUBSECTION_ICONS[icon] : undefined;

  return (
    <>
      <div className="mt-10 flex items-center gap-3.5">
        {Icon ? (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-default bg-surface text-brand-accent">
            <Icon className="size-5" aria-hidden="true" />
          </span>
        ) : null}
        <h3 className="text-balance font-sans text-lg font-semibold tracking-tight text-primary">
          {heading}
        </h3>
      </div>
      <div className="mt-3 space-y-4">
        {paragraphs.map((paragraph) => (
          <p key={paragraph} className="text-pretty leading-relaxed text-secondary">
            {paragraph}
          </p>
        ))}
      </div>
    </>
  );
}

export default function WebinarSegmentSection({
  anchor,
  eyebrow,
  heading,
  paragraphs,
  subsections,
  items,
  quotes,
  videos,
  callout,
}: WebinarSegmentProps) {
  return (
    <section
      id={anchor}
      className="scroll-mt-24 border-b border-default bg-app px-gutter py-14 sm:py-20"
    >
      <div className="mx-auto max-w-3xl">
        <Reveal>
          {eyebrow ? <Eyebrow className="mb-4">{eyebrow}</Eyebrow> : null}
          <h2 className="text-balance font-serif text-3xl font-medium tracking-tight text-primary">
            {heading}
          </h2>
          {paragraphs.length > 0 ? (
            <div className="mt-6 space-y-4">
              {paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-pretty leading-relaxed text-secondary">
                  {paragraph}
                </p>
              ))}
            </div>
          ) : null}
        </Reveal>

        {subsections.map((subsection) => (
          <Reveal key={subsection.heading} delay={40}>
            <Subsection {...subsection} />
          </Reveal>
        ))}

        {items.length > 0 ? (
          <Reveal delay={60}>
            <ul className="mt-8 space-y-3">
              {items.map((item) => (
                <li
                  key={typeof item === "string" ? item : item.label}
                  className="flex items-start gap-3 rounded-xl border border-default bg-surface p-5 leading-relaxed text-secondary"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                  <span>
                    <ItemContent item={item} />
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        ) : null}

        {quotes.map((quote, index) => (
          <Reveal
            key={`${quote.quote}-${quote.attribution ?? ""}`}
            delay={80 + index * 30}
          >
            <figure className="mt-8 flex flex-col gap-5 rounded-2xl border border-default bg-panel p-6 sm:flex-row lg:p-8">
              {quote.portrait ? (
                <img
                  src={quote.portrait.url}
                  alt={quote.portrait.alt}
                  className="size-20 shrink-0 rounded-full border border-active object-cover"
                />
              ) : null}
              <div>
                <blockquote className="text-pretty font-serif text-xl font-medium italic tracking-tight text-primary">
                  {quote.quote}
                </blockquote>
                {quote.attribution ? (
                  <figcaption className="mt-3 text-sm font-semibold text-secondary">
                    {quote.attribution}
                  </figcaption>
                ) : null}
              </div>
            </figure>
          </Reveal>
        ))}

        {callout ? (
          <Reveal delay={120}>
            <aside className="dark mt-8 rounded-2xl bg-brand-subtle p-6 lg:p-8">
              <h3 className="font-serif text-2xl font-medium tracking-tight text-primary">
                {callout.title}
              </h3>
              {callout.description ? (
                <p className="mt-3 leading-relaxed text-secondary">
                  {callout.description}
                </p>
              ) : null}
              {callout.link ? (
                <a
                  href={callout.link.href}
                  {...(callout.link.href.startsWith("https://")
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="mt-4 inline-flex text-sm font-semibold text-brand-accent hover:underline"
                >
                  {callout.link.label}
                </a>
              ) : null}
            </aside>
          </Reveal>
        ) : null}

        {videos.length > 0 ? (
          <div className="mt-8 space-y-4">
            {videos.map((video, index) => (
              <Reveal key={`${video.wistiaId}-${video.startSeconds ?? 0}`} delay={140 + index * 30}>
                <SegmentVideo video={video} />
              </Reveal>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
