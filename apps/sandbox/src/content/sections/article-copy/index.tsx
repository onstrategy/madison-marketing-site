import { ArrowRight, ArrowUpRight } from "lucide-react";
import { z } from "zod";
import { Button } from "@madison/ui/button";
import { cn } from "@madison/ui/utils";
import { resolveWebinarAsset } from "../../webinars/assets";
import { Reveal } from "../../../prototypes/landing/parts";

const NonEmptyStringSchema = z.string().trim().min(1);

const ArticleLinkSchema = z
  .object({
    type: z.literal("link"),
    text: NonEmptyStringSchema,
    // https URL, an email address (mailto:), or a flat in-site path (e.g. a PDF
    // served from the site).
    href: z
      .string()
      .refine(
        (href) =>
          /^\/(?!\/)/.test(href) ||
          /^mailto:[^\s@]+@[^\s@]+$/.test(href) ||
          (z.string().url().safeParse(href).success &&
            href.startsWith("https://")),
        { message: "must use an https URL, a mailto address, or an in-site path" },
      ),
  })
  .strict();

const ArticleParagraphSchema = z.union([
  NonEmptyStringSchema,
  z
    .object({
      // Not trimmed: the space between a run of text and the link beside it
      // lives at the end of the string.
      content: z.array(z.union([z.string().min(1), ArticleLinkSchema])).min(1),
      emphasis: z.boolean().optional(),
    })
    .strict(),
]);

const ArticleListItemSchema = z.union([
  NonEmptyStringSchema,
  z
    .object({
      label: NonEmptyStringSchema,
      description: NonEmptyStringSchema,
      // Optional trailing link, e.g. a "book a demo" call to action. Unlike
      // inline paragraph links, this may be an in-site path ("/demo/").
      link: z
        .object({
          text: NonEmptyStringSchema,
          href: z.string().refine(
            (href) => href.startsWith("https://") || href.startsWith("/"),
            { message: "must use an https URL or a relative in-site path" },
          ),
        })
        .strict()
        .optional(),
    })
    .strict(),
]);

const ArticleCopyPropsSchema = z
  .object({
    variant: z.enum(["editorial", "announcement"]).default("editorial"),
    heading: NonEmptyStringSchema.optional(),
    // Run into the neighbouring sections without a border or large gap.
    flush: z.boolean().optional(),
    paragraphs: z.array(ArticleParagraphSchema).default([]),
    items: z.array(ArticleListItemSchema).default([]),
    // "stats" renders items as a prominent number grid (label as the big
    // figure, description as its caption) instead of a bulleted list — for
    // a handful of headline numbers that should read at a glance, the way
    // client-story-quote-stats' results grid does for client stories.
    itemsLayout: z.enum(["list", "stats"]).default("list"),
    callout: z
      .object({
        title: NonEmptyStringSchema,
        body: ArticleParagraphSchema.optional(),
        // Optional partner logo (an asset in webinars/assets) shown above the
        // title; meant for a light-on-transparent mark, as the box is dark.
        logo: z
          .object({
            asset: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:png|svg|webp|avif)$/),
            alt: NonEmptyStringSchema,
          })
          .strict()
          .optional(),
        // Optional trailing link, shown as a button, e.g. a partner's website.
        link: z
          .object({
            label: NonEmptyStringSchema,
            href: z.string().url().refine((href) => href.startsWith("https://"), {
              message: "must use an https URL",
            }),
          })
          .strict()
          .optional(),
      })
      .strict()
      .optional(),
  })
  .strict()
  .refine(
    ({ heading, paragraphs, items }) =>
      heading !== undefined || paragraphs.length > 0 || items.length > 0,
    { message: "article copy needs a heading, paragraph, or list item" },
  )
  .refine(
    ({ itemsLayout, items }) =>
      itemsLayout !== "stats" ||
      items.every((item): item is Extract<typeof item, object> => typeof item === "object"),
    { message: "stats layout requires every item to have a label and description" },
  );

type ArticleCopyProps = z.infer<typeof ArticleCopyPropsSchema>;
type ArticleParagraph = z.infer<typeof ArticleParagraphSchema>;
type ArticleListItem = z.infer<typeof ArticleListItemSchema>;

export function parseProps(input: unknown): ArticleCopyProps {
  return ArticleCopyPropsSchema.parse(input);
}

function ArticleParagraphContent({ paragraph }: { paragraph: ArticleParagraph }) {
  if (typeof paragraph === "string") return paragraph;
  return paragraph.content.map((part, index) =>
    typeof part === "string" ? (
      part
    ) : (
      <a
        key={`${part.href}-${index}`}
        href={part.href}
        // An email link opens the reader's mail app, so it needs no new tab.
        {...(part.href.startsWith("mailto:")
          ? {}
          : { target: "_blank", rel: "noopener noreferrer" })}
        className="font-semibold text-brand-accent underline-offset-4 hover:underline"
      >
        {part.text}
      </a>
    ),
  );
}

function ArticleListItemContent({ item }: { item: ArticleListItem }) {
  if (typeof item === "string") return item;
  return (
    <>
      <span className="font-semibold text-primary">{item.label}</span>{" "}
      {item.description}
      {item.link ? (
        <>
          {" "}
          <a
            href={item.link.href}
            {...(item.link.href.startsWith("https://")
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="font-semibold text-brand-accent underline-offset-4 hover:underline"
          >
            {item.link.text}
          </a>
        </>
      ) : null}
    </>
  );
}

export default function ArticleCopySection({
  heading,
  paragraphs,
  items,
  itemsLayout,
  callout,
  variant,
  flush,
}: ArticleCopyProps) {
  return (
    <section
      className={cn(
        "bg-app px-gutter",
        flush ? "py-5 sm:py-6" : "border-b border-default py-14 sm:py-20",
      )}
    >
      <div className="mx-auto max-w-3xl">
        <Reveal>
          {heading ? (
            <h2
              className={
                variant === "announcement"
                  ? "mb-6 text-balance font-sans text-xl font-semibold tracking-tight text-primary"
                  : "mb-8 text-balance font-serif text-3xl font-medium tracking-tight text-primary"
              }
            >
              {heading}
            </h2>
          ) : null}
          {paragraphs.length > 0 ? (
            <div className="space-y-5">
              {paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={
                    typeof paragraph !== "string" && paragraph.emphasis
                      ? "text-pretty font-semibold leading-relaxed text-primary"
                      : "text-pretty leading-relaxed text-secondary"
                  }
                >
                  <ArticleParagraphContent paragraph={paragraph} />
                </p>
              ))}
            </div>
          ) : null}
          {items.length > 0 && itemsLayout === "stats" ? (
            <div className="mt-8 grid grid-cols-2 gap-6 rounded-2xl border border-default bg-panel p-6 sm:grid-cols-4 lg:p-8">
              {items
                .filter(
                  (item): item is Exclude<ArticleListItem, string> =>
                    typeof item !== "string",
                )
                .map((item) => (
                  <div key={item.label}>
                    <div className="font-serif text-3xl font-medium tracking-tight text-brand-accent">
                      {item.label}
                    </div>
                    <div className="mt-1 text-sm text-secondary">
                      {item.description}
                    </div>
                  </div>
                ))}
            </div>
          ) : null}
          {items.length > 0 && itemsLayout === "list" ? (
            <ul className="mt-8 space-y-3">
              {items.map((item) => (
                <li
                  key={typeof item === "string" ? item : item.label}
                  className="flex items-start gap-3 leading-relaxed text-secondary"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-brand-fg"
                  >
                    <ArrowRight className="size-4" />
                  </span>
                  <span className="pt-0.5">
                    <ArticleListItemContent item={item} />
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {callout ? (
            <aside
              className={cn(
                "dark mt-10 rounded-2xl bg-brand-subtle p-6 lg:p-8",
                // A callout with a logo or button is a standalone call to
                // action, so it's centered; title-only callouts stay left-aligned.
                (callout.logo || callout.link) && "text-center",
              )}
            >
              {callout.logo ? (
                <img
                  src={resolveWebinarAsset(callout.logo.asset)}
                  alt={callout.logo.alt}
                  className="mx-auto mb-6 h-9 w-auto"
                />
              ) : null}
              {/* A title-only callout is a full sentence, not a heading — one
                  step smaller than a callout that has body copy or a button
                  under it. */}
              <h3
                className={
                  callout.body || callout.link
                    ? "font-serif text-2xl font-medium tracking-tight text-primary"
                    : "font-serif text-xl font-medium leading-normal tracking-tight text-primary"
                }
              >
                {callout.title}
              </h3>
              {callout.body ? (
                <p className="mt-3 leading-relaxed text-secondary">
                  <ArticleParagraphContent paragraph={callout.body} />
                </p>
              ) : null}
              {callout.link ? (
                <Button
                  className="mt-6 h-auto min-h-12 w-full whitespace-normal py-3 sm:w-auto"
                  size="lg"
                  asChild
                >
                  <a
                    href={callout.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {callout.link.label} <ArrowUpRight className="size-4" />
                  </a>
                </Button>
              ) : null}
            </aside>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}
