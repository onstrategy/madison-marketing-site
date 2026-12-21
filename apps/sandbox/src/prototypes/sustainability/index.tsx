import {
  ArrowRight,
  ArrowUpRight,
  Cloud,
  Cpu,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@madison/ui/button";
import { cn } from "@madison/ui/utils";
import { Nav, Footer, ClientLogos } from "../landing/sections";
import {
  Reveal,
  Eyebrow,
  SectionHeading,
  DotGrid,
  useInView,
} from "../landing/parts";

// ============================================================================
// Sustainability — Madison's carbon footprint, in plain terms. Sized to sit
// alongside the Accuracy page: a dark hero, then claim → what it means for one
// agency → why it stays small → pledge → how we measure → CTA.
//
// The narrative leads with the result (22% less carbon per agency while the
// agencies we serve doubled), translates it into everyday units, and only then
// explains the method — including what we have not counted yet.
// ============================================================================

export const EPA_URL =
  "https://www.epa.gov/energy/greenhouse-gas-equivalencies-calculator-calculations-and-references";

interface BigStat {
  value: string;
  label: string;
  support: string;
}

// Three headline numbers, all given the same big treatment.
export const BIG_STATS: BigStat[] = [
  {
    value: "\u221222%",
    label: "carbon per agency, past year",
    support:
      "Hosting, search and storage, as the agencies we serve doubled from 40 to 80.",
  },
  {
    value: "5 gallons",
    label: "of gas a year, per agency",
    support: "Your agency\u2019s share of our footprint, AI models included.",
  },
  {
    value: "~3.5 t CO\u2082e",
    label: "per year, our platform and AI models",
    support: "Less than a typical gas car emits in a year.",
  },
];

const EQUIVALENTS = [
  { share: "Gasoline", same: "5 gallons, about a third of a tank" },
  {
    share: "Driving an average car",
    same: "112 miles, about a round trip from Reno to South Lake Tahoe",
  },
  { share: "Charging a smartphone", same: "3,500 times, about ten charges a day" },
  { share: "A car\u2019s annual emissions", same: "1%" },
  { share: "A home\u2019s annual energy use", same: "0.6%" },
];

interface Reason {
  icon: LucideIcon;
  title: string;
  body: string;
}

const REASONS: Reason[] = [
  {
    icon: Users,
    title: "We get more efficient as we scale.",
    body: "Every agency gets its own app, built the same way and run on the same efficient cloud foundation. Each customer we add spreads fixed expenses and carbon costs further, lowering carbon each agency accounts for.",
  },
  {
    icon: Cpu,
    title: "We match the model to the work.",
    body: "We don\u2019t train AI models. For each task, we choose the most efficient model that does the job well.",
  },
  {
    icon: Cloud,
    title: "We build on a cloud with a climate commitment.",
    body: "Our core platform runs on Microsoft Azure. Microsoft has committed to being carbon negative by 2030 and matches 100% of its annual electricity use with renewable energy.",
  },
];

const PLEDGE = [
  {
    title: "We measure.",
    body: "We pull our Azure emissions every month and keep the full record.",
  },
  {
    title: "We publish every year,",
    body: "including any year our footprint goes up.",
  },
  {
    title: "We give you your number",
    body: "for your climate action plan or emissions inventory. Just ask.",
  },
  {
    title: "We build lean.",
    body: "No model training, the most efficient model for each task, and one efficient app across your departments.",
  },
  {
    title: "We close the gaps.",
    body: "We\u2019ll add our remaining providers and our office, and replace our estimate with measured data when AI providers publish it.",
  },
  {
    title: "We work alongside you",
    body: "to track and report our part of your sustainability goals.",
  },
];

const NOT_YET_COUNTED = [
  "Other cloud and AI model providers",
  "Our Reno office",
  "Staff commuting and travel",
  "Construction of Microsoft\u2019s data centers",
];

const SOURCES = [
  {
    label: "US EPA Greenhouse Gas Equivalencies Calculator: Calculations and References",
    href: EPA_URL,
  },
  {
    label:
      "H2 Bulletin: Microsoft reports 25% emissions rise but reaffirms 2030 carbon negative goal (July 2026)",
    href: "https://h2bulletin.com/microsoft-reports-25-emissions-rise-but-reaffirms-2030-carbon-negative-goal/",
  },
  {
    label:
      "GeekWire: Microsoft\u2019s carbon emissions climb 25% as tech giants grapple with AI\u2019s energy toll (July 2026)",
    href: "https://www.geekwire.com/2026/microsofts-carbon-emissions-climb-25-as-tech-giants-grapple-with-ais-energy-toll/",
  },
];

function HeroSection() {
  return (
    <section className="dark relative border-b border-default bg-app px-gutter pb-20 pt-20 sm:pb-28 sm:pt-28 lg:px-0 lg:pb-34 lg:pt-40">
      <DotGrid className="opacity-60" />
      <div className="relative mx-auto max-w-3xl text-center">
        <Reveal>
          <Eyebrow className="mb-6 justify-center text-brand-accent">
            Sustainability
          </Eyebrow>
          <h1 className="mb-6 text-balance font-serif text-3xl font-medium tracking-tight text-primary sm:text-4xl">
            Sustainable AI starts with efficient AI.
          </h1>
          <h2 className="mx-auto max-w-2xl text-pretty font-sans text-lg font-normal leading-relaxed text-secondary">
            We doubled the agencies we serve and cut each one&rsquo;s carbon 22%.
            Your agency&rsquo;s full share is about 5 gallons of gas a year.
          </h2>
          <div className="mt-9 flex flex-wrap justify-center gap-3.5">
            <Button size="lg" asChild>
              <a href="/sustainability-whitepaper/">
                Read the full paper <ArrowRight className="size-4" />
              </a>
            </Button>
            <Button size="lg" variant="outline" className="bg-surface" asChild>
              <a href="#pledge">See our pledge</a>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/**
 * Monthly platform carbon per agency (kg CO\u2082e), Azure infrastructure that
 * scales with agencies. Source: Madison AI Azure carbon data.
 */
const TREND = [
  { month: "Jul 25", kg: 1.458 },
  { month: "Aug 25", kg: 1.19 },
  { month: "Sep 25", kg: 1.2 },
  { month: "Oct 25", kg: 1.38 },
  { month: "Nov 25", kg: 1.42 },
  { month: "Dec 25", kg: 1.36 },
  { month: "Jan 26", kg: 1.33 },
  { month: "Feb 26", kg: 1.32 },
  { month: "Mar 26", kg: 1.1 },
  { month: "Apr 26", kg: 0.98 },
  { month: "May 26", kg: 1.09 },
  { month: "Jun 26", kg: 1.05 },
  { month: "Jul 26", kg: 1.133 },
];

// Plot geometry, in SVG viewBox units. The SVG scales as a whole, so these
// are proportions, not pixels.
const CHART = { w: 800, h: 340, left: 52, right: 28, top: 44, bottom: 52, max: 1.6 };
const Y_TICKS = [0, 0.5, 1, 1.5];

export function TrendChart() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const plotW = CHART.w - CHART.left - CHART.right;
  const plotH = CHART.h - CHART.top - CHART.bottom;
  const x = (i: number) => CHART.left + (i / (TREND.length - 1)) * plotW;
  const y = (kg: number) => CHART.top + plotH - (kg / CHART.max) * plotH;

  const line = TREND.map((p, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(p.kg)}`).join(" ");
  const area = `${line} L${x(TREND.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;
  const first = TREND[0]!;
  const last = TREND[TREND.length - 1]!;
  const lastIndex = TREND.length - 1;

  return (
    <div ref={ref} className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${CHART.w} ${CHART.h}`}
        role="img"
        aria-labelledby="trend-title trend-desc"
        className="min-w-xl w-full"
      >
        <title id="trend-title">Platform carbon per agency fell 22% in a year</title>
        <desc id="trend-desc">
          Line chart of monthly kilograms of CO2e per agency, from {first.kg} in{" "}
          {first.month} to {last.kg} in {last.month}.
        </desc>

        {/* Gridlines + y-axis labels */}
        {Y_TICKS.map((tick) => (
          <g key={tick}>
            <line
              x1={CHART.left}
              x2={CHART.w - CHART.right}
              y1={y(tick)}
              y2={y(tick)}
              className={tick === 0 ? "stroke-border-active" : "stroke-border-default"}
              strokeWidth={1}
            />
            <text
              x={CHART.left - 12}
              y={y(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-muted font-sans text-xs"
            >
              {tick.toFixed(1)}
            </text>
          </g>
        ))}

        {/* Soft fill under the line */}
        <path
          d={area}
          className="fill-brand/10 transition-opacity duration-700"
          style={{ opacity: inView ? 1 : 0, transitionDelay: "600ms" }}
        />

        {/* The line draws itself in once the chart scrolls into view */}
        <path
          d={line}
          pathLength={1}
          fill="none"
          className="stroke-brand"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            strokeDasharray: 1,
            strokeDashoffset: inView ? 0 : 1,
            transition: "stroke-dashoffset 1400ms var(--ease-standard, ease-out)",
          }}
        />

        {/* Points + x-axis labels */}
        {TREND.map((p, i) => {
          const endpoint = i === 0 || i === lastIndex;
          return (
            <g key={p.month}>
              <circle
                cx={x(i)}
                cy={y(p.kg)}
                r={endpoint ? 7 : 4}
                className="fill-brand stroke-surface transition-opacity duration-500"
                strokeWidth={endpoint ? 3 : 2}
                style={{ opacity: inView ? 1 : 0, transitionDelay: `${i * 90}ms` }}
              />
              {i % 3 === 0 ? (
                <text
                  x={x(i)}
                  y={CHART.h - 18}
                  textAnchor="middle"
                  className="fill-muted font-sans text-xs"
                >
                  {p.month}
                </text>
              ) : null}
            </g>
          );
        })}

        {/* Endpoint callouts */}
        <text
          x={x(0) + 14}
          y={y(first.kg) - 14}
          className="fill-primary font-sans text-sm font-bold"
        >
          {first.kg.toFixed(2)} kg
        </text>
        <text
          x={x(lastIndex)}
          y={y(last.kg) - 18}
          textAnchor="end"
          className="fill-primary font-sans text-sm font-bold"
        >
          {last.kg.toFixed(2)} kg
        </text>
      </svg>
    </div>
  );
}

function TrendCard() {
  return (
    <Reveal>
      <div className="mt-6 rounded-2xl border border-default bg-surface p-8 lg:mt-8 lg:p-10">
        <h3 className="mb-3 text-balance font-serif text-3xl font-medium tracking-tight text-primary">
          With every customer, we become more efficient
        </h3>
        <p className="text-pretty text-lg text-secondary md:whitespace-nowrap">
          As more agencies joined over the past year, the platform carbon each one
          accounts for fell from 1.46 to 1.13 kg a month.
        </p>
        <div className="mt-8">
          <div className="mb-1 font-semibold text-primary md:whitespace-nowrap">
            Platform carbon per agency fell 22% in a year
          </div>
          <div className="mb-6 text-sm text-secondary md:whitespace-nowrap">
            kg CO<sub>2</sub>e per agency per month, Azure infrastructure that scales with
            agencies
          </div>
          <TrendChart />
        </div>
      </div>
    </Reveal>
  );
}

function StatsSection() {
  return (
    <section className="bg-app px-gutter py-21 sm:py-30 lg:px-0">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading
            title="Our footprint, at a glance."
          />
        </Reveal>
        <div className="mt-14 grid gap-6 md:grid-cols-3 lg:gap-8">
          {BIG_STATS.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 80}>
              <div className="flex h-full flex-col rounded-2xl border border-default bg-surface p-8">
                <div className="font-sans text-4xl font-bold leading-none tracking-tight text-brand-accent whitespace-nowrap">
                  {stat.value}
                </div>
                <div className="mt-3 font-semibold text-primary">{stat.label}</div>
                <p className="mt-4 text-pretty text-secondary">{stat.support}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <TrendCard />
      </div>
    </section>
  );
}

function YourShareSection() {
  return (
    <section className="border-t border-default bg-surface px-gutter py-21 sm:py-30 lg:px-0">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading
            eyebrow="Your share"
            title="Your share, in everyday terms."
            className="max-w-none"
            blurbClassName="xl:whitespace-nowrap xl:text-base"
            blurb="Divide our footprint across the agencies we serve and your share is about 44 kg of CO₂e a year, AI models included. That's about the same as:"
          />
        </Reveal>

        <Reveal delay={100}>
          <div className="mt-14 overflow-hidden rounded-2xl border border-default">
            <table className="w-full text-left">
              <thead>
                <tr className="dark border-b border-default bg-app">
                  <th
                    scope="col"
                    className="px-6 py-4 font-sans text-sm font-normal uppercase tracking-widest text-muted"
                  >
                    Your share per year
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 font-sans text-sm font-normal uppercase tracking-widest text-muted"
                  >
                    Is about the same as
                  </th>
                </tr>
              </thead>
              <tbody>
                {EQUIVALENTS.map((row, i) => (
                  <tr
                    key={row.share}
                    className={cn(
                      "align-top",
                      i % 2 === 0 && "bg-panel/50",
                      i < EQUIVALENTS.length - 1 && "border-b border-default",
                    )}
                  >
                    <th
                      scope="row"
                      className="w-2/5 px-6 py-5 font-semibold text-primary"
                    >
                      {row.share}
                    </th>
                    <td className="px-6 py-5 text-secondary">{row.same}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-muted">
            Comparisons use the{" "}
            <a
              href={EPA_URL}
              target="_blank"
              rel="noreferrer"
              className="text-brand-accent underline underline-offset-4"
            >
              US EPA Greenhouse Gas Equivalencies Calculator
            </a>
            .
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function WhySmallSection() {
  return (
    <section className="border-t border-default bg-app px-gutter py-21 sm:py-30 lg:px-0">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading
            eyebrow="Why it stays small"
            title="Three reasons your share stays small."
            titleClassName="text-3xl md:text-4xl md:whitespace-nowrap"
          />
        </Reveal>
        <div className="mt-14 grid gap-6 md:grid-cols-3 lg:gap-8">
          {REASONS.map((reason, i) => (
            <Reveal key={reason.title} delay={i * 80}>
              <div className="h-full rounded-2xl border border-default bg-surface p-8">
                <span className="mb-6 flex size-10 items-center justify-center rounded-full bg-brand-subtle text-brand-accent">
                  <reason.icon aria-hidden className="size-4" />
                </span>
                <h3 className="mb-3 text-balance text-2xl font-semibold text-primary">
                  {reason.title}
                </h3>
                <p className="text-pretty text-secondary">{reason.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function PledgeSection() {
  return (
    <section
      id="pledge"
      className="scroll-mt-20 border-t border-default bg-surface px-gutter py-21 sm:py-30 lg:px-0"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading
            eyebrow="Our pledge"
            title="Six commitments you can hold us to."
            titleClassName="text-3xl md:text-4xl md:whitespace-nowrap"
          />
        </Reveal>
        <ol className="mt-14 grid gap-x-10 md:grid-cols-2 lg:gap-x-16">
          {PLEDGE.map((item, i) => (
            <Reveal key={item.title} delay={(i % 2) * 80}>
              <li className="flex items-start gap-5 border-t border-default py-6">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-subtle font-sans text-base font-bold text-brand-accent">
                  {i + 1}
                </span>
                <p className="text-pretty text-secondary">
                  <span className="font-semibold text-primary">{item.title}</span>{" "}
                  {item.body}
                </p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function MethodSection() {
  return (
    <section
      id="how-we-measure"
      className="scroll-mt-20 border-t border-default bg-app px-gutter py-21 sm:py-30 lg:px-0"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading
            eyebrow="How we measure"
            title="Measured where we can. Estimated where we can't, and labeled."
            titleClassName="text-2xl lg:text-3xl lg:whitespace-nowrap"
          />
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-[3fr_2fr] lg:gap-10">
          <Reveal>
            <div className="h-full rounded-2xl border border-default bg-surface p-8">
              <p className="text-pretty text-lg text-secondary">
                About half our footprint is measured. Microsoft&rsquo;s Azure carbon data
                covers everything we run on Azure, July 2025 to July 2026. The other half
                is AI model use. Anthropic doesn&rsquo;t publish emissions data yet, so we
                estimate it from our actual token counts using published research, and the
                estimate likely runs high.
              </p>
              <p className="mt-6 border-t border-default pt-6 text-secondary">
                Read the full methodology in our paper,{" "}
                <a
                  href="/sustainability-whitepaper/"
                  className="text-brand-accent underline underline-offset-4"
                >
                  Madison AI&rsquo;s Environmental Impact
                </a>
                .
              </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="h-full rounded-2xl border border-default bg-surface p-8">
              <Eyebrow className="mb-5 text-brand-accent">Not yet included</Eyebrow>
              <ul className="space-y-3">
                {NOT_YET_COUNTED.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-secondary">
                    <span
                      aria-hidden
                      className="mt-2.5 size-1.5 shrink-0 rounded-full bg-border-active"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <Reveal delay={100}>
          <div className="mt-14 border-t border-default pt-8">
            <h3 className="mb-4 font-sans text-sm font-normal uppercase tracking-widest text-muted">
              Sources
            </h3>
            <ul className="space-y-2 text-sm">
              {SOURCES.map((source) => (
                <li key={source.href}>
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-start gap-1.5 text-secondary underline-offset-4 transition-colors hover:text-primary hover:underline"
                  >
                    {source.label}
                    <ArrowUpRight aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function CtaSection() {
  return (
    <section className="border-t border-default bg-gradient-to-b from-brand-subtle to-app px-gutter py-27 text-center sm:py-38">
      <Reveal>
        <h2 className="mx-auto mb-4.5 max-w-3xl text-balance text-3xl font-medium tracking-tight text-primary md:text-4xl">
          You don&rsquo;t have to choose between serving residents and protecting the
          place they live.
        </h2>
        <p className="mx-auto mb-8.5 max-w-lg text-lg leading-relaxed text-secondary">
          Let&rsquo;s talk about the time AI could give back to your staff. We&rsquo;ll
          send your agency&rsquo;s share of our footprint too.
        </p>
        <div className="flex flex-wrap justify-center gap-3.5">
          <Button size="lg" asChild>
            <a href="/contact/">
              Talk to our team <ArrowRight className="size-4" />
            </a>
          </Button>
          <Button size="lg" variant="outline" className="bg-surface" asChild>
            <a href="/demo/">Book a demo</a>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}

// This prototype self-registers via import.meta.glob in apps/sandbox/src/App.tsx —
// meta.ts powers the gallery; this file is the lazy-loaded page. No edits to App.tsx.
export default function SustainabilityPrototype() {
  return (
    <div className="min-h-screen bg-app text-primary">
      <Nav sectionAware />
      <main>
        <HeroSection />
        <StatsSection />
        <YourShareSection />
        <WhySmallSection />
        <PledgeSection />
        <MethodSection />
        <ClientLogos />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
