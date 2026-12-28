import { ArrowRight } from "lucide-react";
import { Badge } from "@madison/ui/badge";
import { clientStories } from "../../content/client-stories/collection";
import {
  clientStoryCardPhoto,
  clientStoryLogo,
} from "../../content/client-stories/page";
import type { ClientStoryDocument } from "../../content/client-stories/schema";
import { Nav, Footer } from "../landing/sections";
import { Eyebrow, Reveal, SectionHeading } from "../landing/parts";
import { ClientMap } from "./client-map";

// Client Stories — the index page every "Client Stories" nav link points to.
// A dark hero maps where our clients are; under it, every story and announcement,
// the featured one first. Each card is derived from the same validated collection
// entry as its detail page, so card copy, paths,
// and publication state cannot drift into a second hard-coded inventory.

interface ClientStorySummary {
  title: string;
  oneLiner: string;
  photo: { url: string; alt: string; width: number; height: number };
  // Absent for entries with no supplied client mark yet — CardLogoBadge
  // simply doesn't render for those, rather than a placeholder guess.
  logo?: { src: string; alt: string; width: number; height: number };
  href: string;
  /** Derived from the entry's own `card.kicker` — "New Deployment" is an
   *  announcement (a partnership just kicked off, no results yet); every
   *  other kicker ("Client Story", "Success Story") is a real, narrated
   *  success story. Drives the CardKindTag badge. */
  kind: "success" | "announcement";
}

function kindFromKicker(kicker: string): ClientStorySummary["kind"] {
  return kicker === "New Deployment" ? "announcement" : "success";
}

function toSummary(story: ClientStoryDocument): ClientStorySummary {
  return {
    title: story.card.title,
    oneLiner: story.card.summary,
    photo: clientStoryCardPhoto(story),
    logo: clientStoryLogo(story),
    href: story.path,
    kind: kindFromKicker(story.card.kicker),
  };
}

const STORIES: ClientStorySummary[] = clientStories
  .filter((story) => !story.unlisted)
  .sort((a, b) => Number(b.featured) - Number(a.featured))
  .map(toSummary);

function MapHero() {
  return (
    <section className="dark overflow-hidden border-b border-default bg-app">
      <div className="mx-auto max-w-6xl px-gutter pt-28 pb-16 sm:pb-24 lg:px-0 lg:pt-32">
        <Reveal className="text-center">
          <Eyebrow className="mb-4 text-brand-accent">Client stories</Eyebrow>
          <h1 className="font-serif text-5xl font-medium tracking-tight text-primary lg:text-display">
            Governments like yours.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-balance text-lg text-secondary">
            Madison AI is live in 80+ local governments. Here are some of them.
          </p>
        </Reveal>
        <div className="mx-auto mt-8 max-w-5xl lg:mt-10">
          <ClientMap />
        </div>
      </div>
    </section>
  );
}

/**
 * The client mark — a white ("plate") disc for the mark itself (client
 * logos are authored on white, and a warm/photo background underneath
 * would tint or wash them out — same reasoning as the homepage's logo
 * marquee), floating inside a frosted "glass" ring: a translucent white
 * disc with `backdrop-blur` so whatever's behind it (the
 * card's photo) softens through it —
 * same glass idiom as the platform pages' hero panel
 * (../platform-page/template.tsx). The ring sits close around the
 * circle (a ~14px gap) rather than a wide halo, so it reads as a rim on
 * the mark itself, not a separate shape. CardLogoBadge below places it
 * over a card's photo.
 */
function LogoGlassBadge({ logo }: { logo: NonNullable<ClientStorySummary["logo"]> }) {
  return (
    <span className="flex size-32 items-center justify-center rounded-full border border-plate/40 bg-plate/15 shadow-lg backdrop-blur-md">
      <span className="flex size-25 items-center justify-center rounded-full bg-plate p-5 shadow-md">
        <img
          src={logo.src}
          alt={logo.alt}
          width={logo.width}
          height={logo.height}
          loading="lazy"
          className="size-full object-contain"
        />
      </span>
    </span>
  );
}

/**
 * LogoGlassBadge, centered over a card's photo. Renders nothing when a
 * story has no supplied mark yet, rather than a generic stand-in — a
 * missing city seal isn't the same kind of "no logo" as an integration
 * tile's.
 */
function CardLogoBadge({ logo }: { logo: NonNullable<ClientStorySummary["logo"]> }) {
  return (
    <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <LogoGlassBadge logo={logo} />
    </span>
  );
}

/**
 * "Success Story" vs "Announcement" — same Badge treatment (secondary
 * variant: brand-subtle fill, brand-accent ink) the Newsroom page uses for
 * its own category tags, so both read as one consistent tagging system
 * site-wide rather than a card-specific color. Only the label differs, not
 * the color — a status-color split (green/success vs. info) would imply one
 * kind is "better," which isn't the point of the tag.
 */
function CardKindTag({ kind }: { kind: ClientStorySummary["kind"] }) {
  return (
    <Badge variant="secondary">{kind === "success" ? "Success Story" : "Announcement"}</Badge>
  );
}

function StoryCard({ story }: { story: ClientStorySummary }) {
  const isInternal = story.href.startsWith("/");
  return (
    <a
      href={story.href}
      {...(isInternal ? {} : { target: "_blank", rel: "noopener" })}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-default bg-surface transition-transform hover:-translate-y-1"
    >
      <span className="relative block aspect-[16/10] overflow-hidden border-b border-default bg-plate">
        <img
          src={story.photo.url}
          alt={story.photo.alt}
          width={story.photo.width}
          height={story.photo.height}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
        {story.logo ? <CardLogoBadge logo={story.logo} /> : null}
      </span>
      <span className="flex flex-1 flex-col p-6">
        <span className="mb-3">
          <CardKindTag kind={story.kind} />
        </span>
        <h3 className="font-sans text-xl font-semibold leading-normal tracking-tight text-primary">
          {story.title}
        </h3>
        <span className="mt-2 flex-1 text-secondary">{story.oneLiner}</span>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-accent">
          {story.kind === "announcement" ? "Read" : "Read the story"}{" "}
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </span>
    </a>
  );
}

function StoryGrid({ data }: { data: ClientStorySummary[] }) {
  return (
    <section className="bg-app px-gutter py-21 sm:py-30">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading
            eyebrow="Stories and announcements"
            title="Every customer is a community we serve."
            className="mb-12 max-w-2xl"
            // One step down from the shared default on phones only, so the
            // hero title above reads as the page's primary headline.
            titleClassName="text-2xl sm:text-3xl md:text-4xl"
          />
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2">
          {data.map((story) => (
            <StoryCard key={story.title} story={story} />
          ))}
        </div>
      </div>
    </section>
  );
}

// This prototype self-registers via import.meta.glob in apps/sandbox/src/App.tsx —
// meta.ts powers the gallery; this file is the lazy-loaded page. No edits to App.tsx.
export default function ClientStoriesPrototype() {
  return (
    <div className="min-h-screen bg-app text-primary">
      <Nav sectionAware />
      <main>
        <MapHero />
        <StoryGrid data={STORIES} />
      </main>
      <Footer />
    </div>
  );
}
