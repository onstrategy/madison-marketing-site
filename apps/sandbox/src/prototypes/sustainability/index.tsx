import { useEffect, useState, type CSSProperties } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Car,
  CarFront,
  Cloud,
  Cpu,
  Fuel,
  House,
  Smartphone,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@madison/ui/button";
import { cn } from "@madison/ui/utils";
import { Nav, Footer, ClientLogos } from "../landing/sections";
import { NavFooterLogo } from "../landing/nav-footer-logo";
import { Reveal, Eyebrow, useInView, useReducedMotion } from "../landing/parts";
// A decorative landscape (wind, solar, a river and green-roofed civic
// buildings) along the bottom of the hero.
import heroLandscape from "./hero-landscape.webp";
// The speckled edge the client-story collages use on very wide screens.
import collageEdgeMask from "../../content/sections/client-story-hero-intro/collage-edge-mask.png";

// ============================================================================
// Sustainability — Madison's carbon footprint, told in scenes: a full-screen
// landscape hero with the three headline numbers counting up → the agencies
// doubling while each one's carbon shrinks → your share as one everyday thing
// at a time → why it stays small → the pledge as a document → what's measured
// and what's estimated → a closing return to the landscape.
//
// The facts below are also used by the whitepaper (/sustainability-whitepaper/),
// so the two pages can never disagree.
// ============================================================================

const collageEdgeStyle: CSSProperties & Record<"--collage-edge", string> = {
  "--collage-edge": `url(${collageEdgeMask})`,
};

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

export const EQUIVALENTS = [
  { share: "Gasoline", same: "5 gallons, about a third of a tank" },
  {
    share: "Driving an average car",
    same: "112 miles, about a round trip from Reno to South Lake Tahoe",
  },
  { share: "Charging a smartphone", same: "3,500 times, about ten charges a day" },
  { share: "A car\u2019s annual emissions", same: "1%" },
  { share: "A home\u2019s annual energy use", same: "0.6%" },
];

export interface Reason {
  icon: LucideIcon;
  title: string;
  body: string;
}

export const REASONS: Reason[] = [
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

export const PLEDGE = [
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

export const NOT_YET_COUNTED = [
  "Other cloud and AI model providers",
  "Our Reno office",
  "Staff commuting and travel",
  "Construction of Microsoft\u2019s data centers",
];

export const SOURCES = [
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

// Agencies served a year ago and today, and the platform carbon each one
// accounts for per month (kg CO₂e), as on the live page.
const AGENCIES_BEFORE = 40;
const AGENCIES_NOW = 80;
const KG_BEFORE = 1.46;
const KG_NOW = 1.13;

// One icon per everyday equivalent, in the order of the live page's table.
const EQUIVALENT_ICONS: LucideIcon[] = [Fuel, Car, Smartphone, CarFront, House];

// "5 gallons, about a third of a tank" → a headline and a caption.
function splitEquivalent(same: string): { headline: string; caption?: string } {
  const comma = same.indexOf(", ");
  if (comma === -1) return { headline: same };
  return { headline: same.slice(0, comma), caption: same.slice(comma + 2) };
}

// Counts the first number in `value` up from zero once `run` is true, keeping
// the text around it ("−22%", "~3.5 t CO₂e"). Shows the final value straight
// away when motion is reduced.
function CountUp({ value, run }: { value: string; run: boolean }) {
  const reduced = useReducedMotion();
  const match = /(\d+(?:\.\d+)?)/.exec(value);
  const target = match ? Number(match[1]) : 0;
  const decimals = match?.[1]?.split(".")[1]?.length ?? 0;
  const hasNumber = match !== null;
  const [current, setCurrent] = useState(target);

  useEffect(() => {
    if (!hasNumber || reduced || !run) return;
    let raf = 0;
    const start = performance.now();
    const duration = 1400;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setCurrent(target * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hasNumber, target, reduced, run]);

  if (!match) return <>{value}</>;
  const before = value.slice(0, match.index);
  const after = value.slice(match.index + match[1]!.length);
  return (
    <>
      {before}
      <span className="tabular-nums">{current.toFixed(decimals)}</span>
      {after}
    </>
  );
}

// ---------------------------------------------------------------------------
// 1. Hero
// ---------------------------------------------------------------------------

function HeroSection() {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <section className="dark relative grid min-h-svh overflow-hidden bg-app pt-28 lg:pt-40">
      {/* The landscape fills the bottom of the screen, its night sky pulled
          up behind the headline. First in the markup but in the second grid
          row, so it paints beneath the (positioned) copy that follows. */}
      <div className="row-start-2 mx-auto w-full max-w-(--breakpoint-2xl) self-end">
        {/* On very wide screens the landscape stops growing at the 2xl width
            and its sides break up into the client-story collages' speckled
            edge. */}
        <img
          src={heroLandscape}
          alt=""
          width={2400}
          height={1350}
          className="-mt-8 block h-auto w-full [mask-image:linear-gradient(to_bottom,transparent,black_35%)] sm:-mt-16 lg:-mt-[24%] 2xl:[mask-composite:intersect] 2xl:[mask-image:var(--collage-edge),linear-gradient(to_bottom,transparent,black_35%)] 2xl:[mask-position:bottom,center] 2xl:[mask-repeat:no-repeat] 2xl:[mask-size:100%_auto,100%_100%]"
          style={collageEdgeStyle}
        />
      </div>

      <div className="relative row-start-1 mx-auto max-w-5xl px-gutter text-center">
        <Reveal>
          <Eyebrow className="mb-6 justify-center text-brand-accent">Sustainability</Eyebrow>
          <h1 className="text-balance font-serif text-4xl font-medium tracking-tight text-primary md:text-5xl lg:text-display">
            Sustainable AI starts with efficient AI.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-secondary">
            We doubled the agencies we serve and cut each one&rsquo;s carbon 22%. Your
            agency&rsquo;s full share is about 5 gallons of gas a year.
          </p>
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

      {/* The three headline numbers, on a light card that straddles the
          bottom of the hero over the landscape. Later in the markup than the
          image, so it paints above it. */}
      <div className="relative row-start-3 -mt-6 px-gutter pb-10 md:-mt-24 lg:-mt-32 lg:pb-14">
        <div
          ref={ref}
          className="light mx-auto grid max-w-6xl divide-y divide-border-default rounded-2xl border border-default bg-surface shadow-2xl md:grid-cols-3 md:divide-x md:divide-y-0"
        >
          {BIG_STATS.map((stat) => (
            <div key={stat.label} className="p-7 lg:p-9">
              <div className="whitespace-nowrap font-serif text-4xl font-medium tracking-tight text-brand-accent">
                <CountUp value={stat.value} run={inView} />
              </div>
              <div className="mt-2 font-semibold text-primary">{stat.label}</div>
              <p className="mt-2 text-pretty text-sm text-secondary">{stat.support}</p>
            </div>
          ))}
        </div>
        <a
          href="#doubling"
          className="mx-auto mt-8 flex w-fit items-center gap-2 text-sm font-medium text-secondary transition-colors hover:text-primary"
        >
          See how <ArrowDown className="size-4 animate-bounce" aria-hidden />
        </a>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 2. Twice the agencies, less carbon each
// ---------------------------------------------------------------------------

function DoublingSection() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const nowShare = (KG_NOW / KG_BEFORE) * 100;

  return (
    <section id="doubling" className="scroll-mt-20 bg-app px-gutter py-24 sm:py-32 lg:px-0">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2 className="max-w-4xl text-balance font-serif text-3xl font-medium tracking-tight text-primary md:text-4xl">
            Twice the agencies.{" "}
            <span className="text-brand-accent">Less carbon for each one.</span>
          </h2>
        </Reveal>

        <div ref={ref} className="mt-16 grid gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Agencies: 80 dots; the 40 that joined this year light up. */}
          <Reveal>
            <div className="h-full rounded-2xl border border-default bg-surface p-8 lg:p-10">
              <div className="font-serif text-4xl font-medium tracking-tight text-primary">
                <CountUp value={String(AGENCIES_NOW)} run={inView} />
              </div>
              <h3 className="mt-2 font-sans text-lg font-semibold text-primary">Agencies we serve</h3>
              <div
                aria-hidden
                className="mt-8 grid grid-cols-10 gap-2.5 sm:gap-3"
              >
                {Array.from({ length: AGENCIES_NOW }, (_, i) => {
                  const isNew = i >= AGENCIES_BEFORE;
                  return (
                    <span
                      key={i}
                      className={cn(
                        "aspect-square rounded-full transition-all duration-500",
                        isNew
                          ? inView
                            ? "scale-100 bg-brand"
                            : "scale-50 bg-border-default"
                          : "bg-border-active",
                      )}
                      style={{ transitionDelay: isNew ? `${(i - AGENCIES_BEFORE) * 25}ms` : undefined }}
                    />
                  );
                })}
              </div>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-secondary">
                <span className="flex items-center gap-2">
                  <span aria-hidden className="size-2.5 rounded-full bg-border-active" />
                  {AGENCIES_BEFORE} a year ago
                </span>
                <span className="flex items-center gap-2">
                  <span aria-hidden className="size-2.5 rounded-full bg-brand" />
                  {AGENCIES_NOW - AGENCIES_BEFORE} joined this year
                </span>
              </div>
            </div>
          </Reveal>

          {/* Carbon per agency: last year's bar, and this year's shrinking to size. */}
          <Reveal delay={100}>
            <div className="flex h-full flex-col rounded-2xl border border-default bg-surface p-8 lg:p-10">
              <div className="font-serif text-4xl font-medium tracking-tight text-brand-accent">
                &minus;22%
              </div>
              <h3 className="mt-2 font-sans text-lg font-semibold text-primary">
                Carbon per agency, each month
              </h3>
              <div className="mt-8 flex flex-1 flex-col justify-center gap-7">
                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-secondary">A year ago</span>
                    <span className="font-semibold text-primary">{KG_BEFORE.toFixed(2)} kg</span>
                  </div>
                  <div className="h-10 rounded-lg bg-border-active" />
                </div>
                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-secondary">Today</span>
                    <span className="font-semibold text-primary">{KG_NOW.toFixed(2)} kg</span>
                  </div>
                  <div className="h-10 rounded-lg bg-panel">
                    <div
                      className="h-full rounded-lg bg-brand transition-all duration-1000 ease-out"
                      style={{ width: inView ? `${nowShare}%` : "100%", transitionDelay: "400ms" }}
                    />
                  </div>
                </div>
              </div>
              <p className="mt-8 text-pretty text-sm text-secondary">
                kg CO<sub>2</sub>e per agency per month, Azure infrastructure that scales with
                agencies.
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={100}>
          <div className="mt-6 rounded-2xl border border-default bg-surface p-8 lg:mt-8 lg:p-10">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className="font-sans text-lg font-semibold text-primary">
                  Month by month, it keeps falling
                </h3>
                <p className="mt-1 text-sm text-secondary">
                  Platform carbon per agency, July 2025 to July 2026
                </p>
              </div>
            </div>
            <TrendChart />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 3. Your share, one everyday thing at a time
// ---------------------------------------------------------------------------

function YourShareSection() {
  const [selected, setSelected] = useState(0);
  const row = EQUIVALENTS[selected] ?? EQUIVALENTS[0]!;
  const { headline, caption } = splitEquivalent(row.same);
  const Icon = EQUIVALENT_ICONS[selected] ?? Fuel;

  return (
    <section className="dark relative overflow-hidden bg-app px-gutter py-24 sm:py-32 lg:px-0">
      <div className="relative mx-auto max-w-6xl">
        <Reveal>
          <Eyebrow className="mb-4 text-brand-accent">Your share</Eyebrow>
          <h2 className="max-w-3xl text-balance font-serif text-3xl font-medium tracking-tight text-primary md:text-4xl">
            About 44 kg of CO<sub>2</sub>e a year. Here&rsquo;s what that looks like.
          </h2>
        </Reveal>

        <Reveal delay={100}>
          <div className="mt-14 grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-12">
            <div className="flex flex-col gap-2" role="group" aria-label="Compare your share to">
              {EQUIVALENTS.map((item, i) => {
                const ItemIcon = EQUIVALENT_ICONS[i] ?? Fuel;
                const active = i === selected;
                return (
                  <button
                    key={item.share}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelected(i)}
                    className={cn(
                      "flex items-center gap-4 rounded-xl border px-5 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-[length:var(--ring-width)] focus-visible:ring-brand",
                      active
                        ? "border-active bg-surface text-primary"
                        : "border-default text-secondary hover:bg-hover hover:text-primary",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors",
                        active ? "bg-brand text-brand-fg" : "bg-panel text-brand-accent",
                      )}
                    >
                      <ItemIcon className="size-5" aria-hidden />
                    </span>
                    <span className="font-semibold">{item.share}</span>
                  </button>
                );
              })}
            </div>

            <div
              aria-live="polite"
              className="relative flex min-h-80 flex-col justify-between overflow-hidden rounded-2xl border border-default bg-surface p-8 lg:p-12"
            >
              <Icon
                aria-hidden
                className="pointer-events-none absolute -right-8 -bottom-8 size-64 text-brand-accent opacity-10"
              />
              <div className="text-sm uppercase tracking-widest text-muted">
                Your share per year is about the same as
              </div>
              {/* Keyed so each choice animates in fresh. */}
              <div key={selected} className="relative animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="text-sm font-semibold text-brand-accent">{row.share}</div>
                <div className="mt-2 text-balance font-serif text-5xl font-medium tracking-tight text-primary lg:text-display">
                  {headline}
                </div>
                {caption ? (
                  <p className="mt-4 max-w-md text-pretty text-lg text-secondary">{caption}</p>
                ) : null}
              </div>
              <p className="relative text-sm text-muted">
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
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 4. Why it stays small
// ---------------------------------------------------------------------------

function WhySmallSection() {
  return (
    <section className="bg-app px-gutter py-24 sm:py-32 lg:px-0">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div>
          <Reveal className="lg:sticky lg:top-32">
            <Eyebrow className="mb-4 text-brand-accent">Why it stays small</Eyebrow>
            <h2 className="text-balance font-serif text-3xl font-medium tracking-tight text-primary md:text-4xl">
              Three reasons your share stays small.
            </h2>
          </Reveal>
        </div>
        <ol>
          {REASONS.map((reason, i) => (
            <Reveal key={reason.title} delay={i * 60}>
              <li className="flex gap-6 border-t border-default py-10 first:border-t-0 first:pt-0 lg:gap-8">
                <span className="font-serif text-5xl font-medium leading-none tracking-tight text-brand-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <div className="mb-3 flex items-center gap-3">
                    <reason.icon aria-hidden className="size-5 text-brand-accent" />
                    <h3 className="text-balance font-sans text-2xl font-semibold text-primary">
                      {reason.title}
                    </h3>
                  </div>
                  <p className="text-pretty text-lg text-secondary">{reason.body}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 5. The pledge, as a document
// ---------------------------------------------------------------------------

function PledgeSection() {
  return (
    <section
      id="pledge"
      className="dark scroll-mt-20 bg-app px-gutter py-24 sm:py-32 lg:px-0"
    >
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <div className="text-center">
            <Eyebrow className="mb-4 justify-center text-brand-accent">Our pledge</Eyebrow>
            <h2 className="text-balance font-serif text-4xl font-medium tracking-tight text-primary md:text-5xl">
              Six commitments you can hold us to.
            </h2>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <div className="light mt-14 rounded-2xl border border-default bg-surface p-8 shadow-2xl sm:p-12 lg:p-16">
            <ol className="grid gap-x-12 gap-y-10 md:grid-cols-2">
              {PLEDGE.map((item, i) => (
                <li key={item.title} className="flex gap-5">
                  <span className="font-serif text-3xl font-medium leading-none text-brand-accent">
                    {i + 1}
                  </span>
                  <p className="text-pretty text-lg text-secondary">
                    <span className="font-serif text-xl font-medium text-primary">
                      {item.title}
                    </span>{" "}
                    {item.body}
                  </p>
                </li>
              ))}
            </ol>
            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-default pt-8">
              <NavFooterLogo svgClassName="h-auto w-36" wordmark="dark" />
              <span className="text-sm uppercase tracking-widest text-muted">
                Measured monthly &middot; Published every year
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 6. How we measure
// ---------------------------------------------------------------------------

function MethodSection() {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <section id="how-we-measure" className="scroll-mt-20 bg-app px-gutter py-24 sm:py-32 lg:px-0">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <Eyebrow className="mb-4 text-brand-accent">How we measure</Eyebrow>
          <h2 className="max-w-4xl text-balance font-serif text-3xl font-medium tracking-tight text-primary md:text-4xl">
            Measured where we can. Estimated where we can&rsquo;t, and labeled.
          </h2>
        </Reveal>

        {/* About half measured, about half estimated, drawn as one bar. */}
        <Reveal delay={100}>
          <div ref={ref} className="mt-14">
            <div className="flex h-16 overflow-hidden rounded-xl border border-default">
              <div
                className="flex items-center bg-brand px-5 text-sm font-semibold text-brand-fg transition-all duration-1000 ease-out"
                style={{ width: inView ? "50%" : "0%" }}
              >
                <span className="truncate">Measured</span>
              </div>
              <div className="flex flex-1 items-center bg-[repeating-linear-gradient(135deg,hsl(var(--brand-primary)/0.18)_0_8px,transparent_8px_16px)] px-5 text-sm font-semibold text-primary">
                <span className="truncate">Estimated</span>
              </div>
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <p className="text-pretty text-secondary">
                <span className="font-semibold text-primary">About half is measured.</span>{" "}
                Microsoft&rsquo;s Azure carbon data covers everything we run on Azure, July
                2025 to July 2026.
              </p>
              <p className="text-pretty text-secondary">
                <span className="font-semibold text-primary">The other half is AI model use.</span>{" "}
                Anthropic doesn&rsquo;t publish emissions data yet, so we estimate it from our
                actual token counts using published research, and the estimate likely runs
                high.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="mt-14">
            <h3 className="mb-4 font-sans text-sm font-normal uppercase tracking-widest text-muted">
              Not yet included
            </h3>
            <ul className="flex flex-wrap gap-3">
              {NOT_YET_COUNTED.map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-dashed border-active px-4 py-2 text-sm text-secondary"
                >
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-secondary">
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

// ---------------------------------------------------------------------------
// 7. Closing call to action
// ---------------------------------------------------------------------------

function CtaSection() {
  return (
    <section className="dark border-b border-default bg-app py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-gutter text-center">
        <Reveal>
          <h2 className="mb-5 text-balance font-serif text-3xl font-medium tracking-tight text-primary md:text-4xl">
            You don&rsquo;t have to choose between serving residents and protecting the place
            they live.
          </h2>
          <p className="mx-auto mb-9 max-w-lg text-lg leading-relaxed text-secondary">
            Let&rsquo;s talk about the time AI could give back to your staff. We&rsquo;ll send
            your agency&rsquo;s share of our footprint too.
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
      </div>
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
        <DoublingSection />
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
