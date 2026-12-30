import type { ReactNode } from "react";
import {
  ArrowRight,
  CloudCog,
  Crosshair,
  FileVideo,
  Inbox,
  PackageCheck,
  ScanFace,
  Upload,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@madison/ui/button";
import { cn } from "@madison/ui/utils";
import { Eyebrow, Reveal, SectionHeading } from "../landing/parts";
import { RedactionPlayer } from "./redaction-player";

// Video redaction on the Public Records page (#video-redaction): the hands-on
// player, how a clip moves from request to release, then what backs it up.
//
// Copy covers what the product does. Keep pricing, savings estimates and client
// or partner names out of it unless they've been approved for the public site.

interface FlowStep {
  icon: LucideIcon;
  title: string;
  description: string;
}

const FLOW: FlowStep[] = [
  {
    icon: Inbox,
    title: "Request arrives",
    description: "Through your portal or logged by staff. The statutory clock starts.",
  },
  {
    icon: Upload,
    title: "Add the video",
    description: "Body-worn, in-car and dispatch files, many at once.",
  },
  {
    icon: ScanFace,
    title: "AI takes the first pass",
    description: "It transcribes, detects and blurs to your rules, and flags possible minors.",
  },
  {
    icon: UserCheck,
    title: "Your team decides",
    description: "Reviewers confirm every flag, fix anything missed and mark the clip reviewed.",
  },
  {
    icon: PackageCheck,
    title: "One release",
    description: "Letter, documents, exemption log and video go out together.",
  },
];

const DEFAULT_RULES = [
  { who: "Members of the public", rule: "Blur", why: "Privacy exemption" },
  { who: "Minors", rule: "Always blur", why: "Even when the AI isn’t certain" },
  { who: "Officers on duty", rule: "Keep", why: "Public employees acting officially" },
  { who: "The requester", rule: "Keep", why: "Their own likeness" },
];

const LOG_ENTRIES = [
  { time: "12:41", what: "Face blurred", why: "Privacy exemption" },
  { time: "12:41", what: "Possible minor blurred", why: "Juvenile privacy" },
  { time: "12:58", what: "License plate blurred", why: "Personal information" },
  { time: "13:05", what: "Name muted", why: "Personal information" },
];

function Flow() {
  return (
    <ol className="mt-16 grid gap-8 sm:mt-20 lg:grid-cols-5 lg:gap-6">
      {FLOW.map((step, i) => (
        <li key={step.title} className="relative">
          <Reveal delay={i * 90} className="flex gap-4 lg:block">
            {/* The line to the next step: down the side on phones, across on desktop. */}
            {i < FLOW.length - 1 ? (
              <span
                aria-hidden
                className="absolute top-12 -bottom-6 left-5.5 w-px bg-border-active lg:top-5.5 lg:right-0 lg:bottom-auto lg:left-14 lg:h-px lg:w-auto"
              />
            ) : null}
            <span
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-full",
                step.icon === UserCheck ? "bg-plate text-brand" : "bg-brand text-brand-fg",
              )}
            >
              <step.icon aria-hidden className="size-5" />
            </span>
            <div className="lg:mt-5">
              <h3 className="font-sans text-lg font-semibold text-primary">{step.title}</h3>
              <p className="mt-1.5 text-secondary">{step.description}</p>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

function FeatureCard({
  title,
  description,
  icon: Icon,
  className,
  children,
}: {
  title: string;
  description: string;
  icon?: LucideIcon;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("flex h-full flex-col rounded-2xl border border-default bg-panel p-6 sm:p-8", className)}>
      {Icon ? <Icon aria-hidden className="mb-4 size-6 text-brand-accent" /> : null}
      <h3 className="font-sans text-xl font-semibold tracking-tight text-primary">{title}</h3>
      <p className="mt-2 text-secondary">{description}</p>
      {children}
    </div>
  );
}

export function VideoRedaction() {
  return (
    <>
      <section
        id="video-redaction"
        className="dark scroll-mt-16 border-t border-default bg-app px-gutter py-21 sm:py-30"
      >
        <div className="mx-auto max-w-6xl">
          <Reveal className="mx-auto mb-12 max-w-3xl text-center">
            <Eyebrow className="mb-4 text-brand-accent">New: AI video redaction</Eyebrow>
            <h2 className="text-balance font-serif text-4xl font-medium tracking-tight text-primary md:text-5xl">
              Hours of footage. Redacted for your review.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg text-secondary">
              Madison AI finds and obscures faces, license plates, screens and spoken personal details in
              agency footage. Your team stops drawing boxes frame by frame and starts at the review.
            </p>
          </Reveal>
          <Reveal delay={80}>
            <RedactionPlayer />
            <p className="mt-4 text-center text-sm text-muted">
              Sample image made with AI. The people and details shown aren&rsquo;t real.
            </p>
          </Reveal>
          <Flow />
        </div>
      </section>

      <section className="bg-surface px-gutter py-21 sm:py-30">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <SectionHeading
              eyebrow="Video, in the same request"
              title="Footage gets the same care as every other record."
              blurb="Clips are reviewed next to the emails and documents they belong with, by the same team, against the same deadline."
              className="mb-12 max-w-3xl"
            />
          </Reveal>
          <div className="grid gap-4 lg:grid-cols-6">
            <Reveal className="lg:col-span-3">
              <FeatureCard
                title="Your rules, applied before review"
                description="Set your agency’s defaults once. Legal can adjust them for a single case or clip."
              >
                <dl className="mt-6 divide-y divide-[hsl(var(--border-default))] rounded-lg border border-default bg-surface">
                  {DEFAULT_RULES.map((row) => (
                    <div key={row.who} className="flex items-center justify-between gap-4 px-4 py-3">
                      <dt>
                        <span className="block font-semibold text-primary">{row.who}</span>
                        <span className="text-sm text-secondary">{row.why}</span>
                      </dt>
                      <dd
                        className={cn(
                          "shrink-0 rounded-full px-3 py-1 text-sm font-semibold",
                          row.rule === "Keep"
                            ? "border border-active text-primary"
                            : "bg-brand text-brand-fg",
                        )}
                      >
                        {row.rule}
                      </dd>
                    </div>
                  ))}
                </dl>
              </FeatureCard>
            </Reveal>
            <Reveal delay={80} className="lg:col-span-3">
              <FeatureCard
                title="A reason behind every blur"
                description="Each blur and mute is logged with its legal basis, so you can answer a challenge from the record."
              >
                <div className="mt-6 rounded-lg border border-default bg-surface">
                  <p className="border-b border-default px-4 py-3 text-sm font-semibold text-primary">
                    Exemption log
                  </p>
                  <ul className="divide-y divide-[hsl(var(--border-default))]">
                    {LOG_ENTRIES.map((entry) => (
                      <li key={entry.what} className="flex gap-4 px-4 py-3">
                        <span className="text-sm leading-normal tabular-nums text-secondary">{entry.time}</span>
                        <span>
                          <span className="block font-semibold text-primary">{entry.what}</span>
                          <span className="text-sm text-secondary">{entry.why}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </FeatureCard>
            </Reveal>
            <Reveal className="lg:col-span-2">
              <FeatureCard
                icon={FileVideo}
                title="A whole incident at once"
                description="Upload files of up to 20 GB each. Every one is hashed and logged for chain of custody before processing starts."
              />
            </Reveal>
            <Reveal delay={80} className="lg:col-span-2">
              <FeatureCard
                icon={Crosshair}
                title="Catch anything the AI missed"
                description="Select a person or vehicle, and it’s followed frame by frame through the rest of the clip."
              />
            </Reveal>
            <Reveal delay={160} className="lg:col-span-2">
              <FeatureCard
                icon={CloudCog}
                title="Your cloud, start to finish"
                description="Upload, processing, review, storage and release all run in your agency’s own cloud environment."
              />
            </Reveal>
          </div>

          <Reveal className="mt-4">
            <div className="dark flex flex-col gap-8 rounded-2xl bg-app p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
              <div className="max-w-2xl">
                <p className="font-serif text-3xl font-medium tracking-tight text-primary md:text-4xl">
                  No record is released by AI.
                </p>
                <p className="mt-4 text-lg text-secondary">
                  Staff and attorneys review and approve every record, with each step captured in an audit
                  trail.
                </p>
              </div>
              <Button size="lg" asChild className="shrink-0 self-start lg:self-center">
                <a href="#book-a-demo">
                  See video redaction live <ArrowRight className="size-4" />
                </a>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
