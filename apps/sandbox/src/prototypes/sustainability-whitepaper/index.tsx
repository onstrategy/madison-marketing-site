import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@madison/ui/button";
import { cn } from "@madison/ui/utils";
import { Nav, Footer } from "../landing/sections";
import { Reveal, Eyebrow, DotGrid } from "../landing/parts";
import { BIG_STATS, EPA_URL, TrendChart } from "../sustainability";

// ============================================================================
// Madison AI's Environmental Impact — the December 2026 whitepaper, published
// as a page. Mirrors the paper section by section (1–9) so the numbers and
// wording stay identical to the PDF. The sustainability page links here from
// "Read the full paper".
// ============================================================================

const SOURCES: Array<{ label: ReactNode; href?: string }> = [
  { label: "Madison AI Carbon Footprint Brief v1.1 (internal), Azure Carbon Optimization data, July 2025 to July 2026" },
  { label: "Anthropic Console token export, July 2026 (internal)" },
  {
    label: "claude-carbon methodology",
    href: "https://github.com/gwittebolle/claude-carbon",
  },
  {
    label:
      "Jegham et al., How Hungry is AI? Benchmarking Energy, Water, and Carbon Footprint of LLM Inference",
    href: "https://arxiv.org/abs/2505.09598",
  },
  {
    label: "US EPA Greenhouse Gas Equivalencies Calculator: Calculations and References",
    href: EPA_URL,
  },
  {
    label:
      "GeekWire: Microsoft\u2019s carbon emissions climb 25% as tech giants grapple with AI\u2019s energy toll (July 2026)",
    href: "https://www.geekwire.com/2026/microsofts-carbon-emissions-climb-25-as-tech-giants-grapple-with-ais-energy-toll/",
  },
  {
    label:
      "H2 Bulletin: Microsoft reports 25% emissions rise but reaffirms 2030 carbon negative goal (July 2026)",
    href: "https://h2bulletin.com/microsoft-reports-25-emissions-rise-but-reaffirms-2030-carbon-negative-goal/",
  },
  {
    label: (
      <>
        Strubell, Ganesh and McCallum (2019),{" "}
        <em>Energy and Policy Considerations for Deep Learning in NLP</em>
      </>
    ),
  },
  { label: "Google (2025), measurement of Gemini prompt energy and emissions" },
  { label: "Mistral AI (2025), lifecycle assessment of Mistral Large 2" },
  {
    label: (
      <>
        International Energy Agency (2025), <em>Energy and AI</em>
      </>
    ),
  },
];

const CO2E = (
  <>
    CO<sub>2</sub>e
  </>
);

const TH =
  "px-6 py-4 text-left font-sans text-sm font-normal uppercase tracking-widest text-muted";

function Hero() {
  return (
    <section className="dark relative border-b border-default bg-app px-gutter pb-20 pt-20 sm:pb-28 sm:pt-28 lg:px-0 lg:pb-34 lg:pt-40">
      <DotGrid className="opacity-60" />
      <div className="relative mx-auto max-w-3xl">
        <Reveal>
          <Eyebrow className="mb-6 text-brand-accent">Whitepaper · December 2026</Eyebrow>
          <h1 className="mb-6 text-balance font-serif text-4xl font-medium tracking-tight text-primary sm:text-5xl">
            Madison AI&rsquo;s Environmental Impact
          </h1>
          <p className="max-w-2xl text-pretty text-lg text-secondary">
            The carbon footprint of AI in local government, measured from our own platform
            data, and the commitments we make to the agencies we serve.
          </p>
          <div className="mt-12 flex flex-col gap-5 border-t border-default pt-10 sm:flex-row sm:items-center sm:gap-8">
            <div className="font-serif text-display font-medium leading-none text-brand-accent">
              5
            </div>
            <div>
              <div className="text-2xl font-semibold text-primary">gallons of gasoline</div>
              <div className="mt-1 font-semibold text-brand-accent">per agency, per year</div>
              <p className="mt-2 text-secondary">
                About that much carbon for each agency we serve. Our whole platform, AI
                models included.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function PaperSection({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={`section-${n}`} className="scroll-mt-24">
      <Reveal>
        <h2 className="mb-6 flex items-baseline gap-4 font-sans text-2xl font-semibold tracking-tight text-primary">
          <span className="text-brand-accent">{n}</span>
          {title}
        </h2>
        <div className="space-y-5 text-pretty text-lg leading-relaxed text-secondary">
          {children}
        </div>
      </Reveal>
    </section>
  );
}

function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-primary">{children}</strong>;
}

// Same table treatment as the sustainability page's "Your share" table: dark
// header row, alternating panel rows, first column as the row label.
function DataTable({
  head,
  rows,
  align = [],
  labelColumnClassName,
  className,
}: {
  head: ReactNode[];
  rows: ReactNode[][];
  align?: Array<"left" | "right">;
  labelColumnClassName?: string;
  className?: string;
}) {
  return (
    <div className={cn("overflow-x-auto rounded-2xl border border-default", className)}>
      <table className="w-full min-w-xl text-left text-base">
        <thead>
          <tr className="dark border-b border-default bg-app">
            {head.map((cell, i) => (
              <th
                key={i}
                scope="col"
                className={cn(TH, align[i] === "right" && "text-right")}
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, ...cells], r) => (
            <tr
              key={r}
              className={cn(
                "align-top",
                r % 2 === 0 && "bg-panel/50",
                r < rows.length - 1 && "border-b border-default",
              )}
            >
              <th
                scope="row"
                className={cn(
                  "px-6 py-5 font-semibold text-primary",
                  labelColumnClassName,
                )}
              >
                {label}
              </th>
              {cells.map((cell, i) => (
                <td
                  key={i}
                  className={cn(
                    "px-6 py-5 text-secondary",
                    align[i + 1] === "right" && "text-right tabular-nums",
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Same three headline-number cards as the sustainability page's "at a glance".
function BigStats() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {BIG_STATS.map((stat) => (
        <div
          key={stat.label}
          className="flex h-full flex-col rounded-2xl border border-default bg-surface p-6"
        >
          <div className="whitespace-nowrap font-sans text-3xl font-bold leading-none tracking-tight text-brand-accent">
            {stat.value}
          </div>
          <div className="mt-3 text-base font-semibold text-primary">{stat.label}</div>
          <p className="mt-3 text-pretty text-base leading-normal text-secondary">
            {stat.support}
          </p>
        </div>
      ))}
    </div>
  );
}

function Paper() {
  return (
    <article className="mx-auto max-w-3xl space-y-16">
      <PaperSection n={1} title="Executive Summary">
        <p>
          Madison AI&rsquo;s platform produces about{" "}
          <Strong>
            44 kg of {CO2E} per agency per year, roughly 5 gallons of gasoline
          </Strong>
          , including the AI models we use. Across all 80 agencies we serve, that is about
          3.5 tonnes a year, less than one gas car emits.
        </p>
        <BigStats />
        <p>Three choices keep that number small:</p>
        <ul className="list-disc space-y-3 pl-6 marker:text-muted">
          <li>
            <Strong>A Shared Platform.</Strong> More than 80 local governments run on one
            platform, so the fixed cost of running it is spread across all of them. Over
            the past year, platform carbon per agency fell 22%.
          </li>
          <li>
            <Strong>The Most Efficient Model for Each Job.</Strong> We don&rsquo;t train AI
            models, and we match each task to the most efficient model that does it well.
          </li>
          <li>
            <Strong>A Cloud with a Climate Commitment.</Strong> Our core platform runs on
            Microsoft Azure. Microsoft has committed to being carbon negative by 2030.
          </li>
        </ul>
        <p>
          We measure our Azure footprint directly from Microsoft&rsquo;s platform data. We
          estimate our AI model use from actual token counts, using published research,
          because model providers do not yet publish this data. This paper shows both
          methods, what they leave out, and the commitments we make so that agencies with
          climate goals can count us in theirs.
        </p>
      </PaperSection>

      <PaperSection n={2} title="Why This Matters to Local Government">
        <p>
          Local government plans in decades. Cities and counties set climate goals, track
          their own emissions, and answer to residents who care about both. When an agency
          brings AI into its work, a fair question follows from council, from residents, or
          from its own sustainability staff: what does this cost the climate?
        </p>
        <p>
          That question deserves a number, not a reassurance. AI can give staff hours back
          so they can serve more residents. Used smartly and thoughtfully, it can do that
          with a footprint small enough to fit inside an agency&rsquo;s sustainability
          goals. We believe every agency should be able to see that footprint for itself,
          which is why we publish ours.
        </p>
      </PaperSection>

      <PaperSection n={3} title="What Is Known About AI’s Carbon Cost">
        <p>
          Most widely quoted AI carbon figures describe <Strong>training</Strong>: the
          one-time work of building a new model. An agency using AI is not training a
          model. Its footprint comes from everyday use, which researchers call inference.
        </p>
        <DataTable
          head={["Published figure", <>{CO2E}</>, "What it measures"]}
          align={["left", "right", "left"]}
          rows={[
            [
              "Strubell et al. (2019), neural architecture search experiment",
              "~284 t",
              "One unusually large research experiment, often misquoted as the cost of training any model",
            ],
            [
              "GPT-4 training (2023, estimated)",
              "10,200 to 15,000 t",
              "One-time training of a frontier model",
            ],
            [
              "Google Gemini, median text prompt (2025)",
              "0.03 g per prompt",
              "Serving only; excludes training and storage",
            ],
            [
              "Mistral Large 2, 400-token response (2025)",
              "1.14 g per response",
              "Full lifecycle assessment",
            ],
          ]}
        />
        <p>
          The two per-prompt figures differ by about 38 times, and almost none of that gap
          is efficiency. Each company drew the boundary of what it counted differently.
          That is why this paper states exactly what our numbers include and exclude.
        </p>
        <p>
          The wider trend is real. The International Energy Agency estimates data centers
          used about 415 TWh of electricity in 2024, roughly 1.5% of global demand, and
          projects about 945 TWh by 2030. AI is a growing share of that. The responsible
          answer is to measure, choose efficient tools, and publish.
        </p>
      </PaperSection>

      <PaperSection n={4} title="Madison AI’s Footprint">
        <p>
          Our platform produces about{" "}
          <Strong>3.5 tonnes of {CO2E} a year, or about 44 kg per agency</Strong>. Roughly
          half is measured directly; the other half is a conservative estimate of our AI
          model use.
        </p>
        <DataTable
          head={["Part of the footprint", <>{CO2E} per year</>, "Per agency (80)", "How we know"]}
          align={["left", "right", "right", "left"]}
          rows={[
            [
              "Platform on Microsoft Azure: document processing, search, hosting, storage, databases",
              "1.84 t",
              "~23 kg",
              "Measured from Azure carbon data, July 2025 to July 2026",
            ],
            [
              "AI model use on our Anthropic account (Claude), production only",
              "~1.7 t",
              "~21 kg",
              "Estimated from July 2026 token counts, applied to the full year",
            ],
            [
              "Total",
              <span key="t" className="font-semibold text-primary">~3.5 t</span>,
              <span key="k" className="font-semibold text-brand-accent">~44 kg</span>,
              "",
            ],
          ]}
        />
        <p>In everyday terms, each agency&rsquo;s share is about the same as:</p>
        <DataTable
          head={["Your share per year", "Is about the same as"]}
          labelColumnClassName="w-2/5"
          rows={[
            ["Gasoline burned", "~5 gallons, about a third of a tank"],
            [
              "Driving an average gas car",
              "~112 miles, about a round trip from Reno to South Lake Tahoe",
            ],
            ["Charging a smartphone", "~3,500 times, about ten charges a day"],
            ["One car\u2019s annual emissions", "about 1%"],
            ["One US home\u2019s annual energy use", "about 0.6%"],
          ]}
        />
        <p className="text-base text-muted">
          Comparisons use the{" "}
          <a
            href={EPA_URL}
            target="_blank"
            rel="noreferrer"
            className="text-brand-accent underline underline-offset-4"
          >
            US EPA Greenhouse Gas Equivalencies Calculator
          </a>
          . The AI model estimate uses July 2026, a recent and busy month, for every month
          of the year, so it likely runs high.
        </p>
      </PaperSection>

      <PaperSection n={5} title="Growth Makes Us Cleaner per Agency">
        <p>
          As more agencies joined over the past year, the platform carbon each one accounts
          for fell from 1.46 to 1.13 kg a month.
        </p>
        <div className="rounded-2xl border border-default bg-surface p-6 sm:p-8">
          <div className="mb-1 font-semibold text-primary">
            Platform carbon per agency fell 22% in a year
          </div>
          <div className="mb-6 text-sm text-secondary">
            kg CO<sub>2</sub>e per agency per month, Azure infrastructure that scales with
            agencies
          </div>
          <TrendChart />
        </div>
        <p>
          The line is not smooth because agencies join in batches; March 2026 alone added
          thirteen. The direction is steady: the fixed cost of the platform is shared more
          widely each time an agency joins.
        </p>
      </PaperSection>

      <PaperSection n={6} title="Three Choices That Keep It Small">
        <p>
          <Strong>1. A Shared Platform for Local Government.</Strong> Every agency on
          Madison runs on one platform built for local government. Most of its footprint is
          the fixed cost of keeping it running, about 40 kg a month before a single agency
          is served. That cost does not grow with each new agency, so it is divided more
          finely every time one joins. A new standalone agency adds about 13 kg a year in
          platform infrastructure. A second department in the same city, such as planning
          or procurement, runs on that city&rsquo;s existing infrastructure and adds close
          to zero.
        </p>
        <p>
          <Strong>2. The Most Efficient Model for Each Job.</Strong> We don&rsquo;t train
          AI models. For each task, we choose the most efficient model that does the work
          well. A larger model uses more energy for every word it reads and writes, so
          matching the model to the task is one of the most direct ways to keep
          AI&rsquo;s footprint down.
        </p>
        <p>
          <Strong>3. A Cloud with a Climate Commitment.</Strong> Our core platform runs on
          Microsoft Azure. Microsoft has committed to being carbon negative by 2030, and it
          already matches 100% of its annual electricity use with renewable energy. Azure
          also reports our emissions directly, which is how we can measure our platform
          footprint instead of estimating it.
        </p>
      </PaperSection>

      <PaperSection n={7} title="Our Pledge">
        <p>
          We are committed to being a partner to the agencies we serve, and that includes
          their climate goals.
        </p>
        <ol className="list-decimal space-y-3 pl-6 marker:font-semibold marker:text-primary">
          <li>
            <Strong>We Measure.</Strong> We pull our Azure emissions every month and keep
            the full record.
          </li>
          <li>
            <Strong>We Publish Every Year.</Strong> We update our footprint annually,
            including in a year it goes up.
          </li>
          <li>
            <Strong>We Give You Your Number.</Strong> Any agency can ask for its share of
            our footprint to use in its own sustainability reporting.
          </li>
          <li>
            <Strong>We Build Lean.</Strong> We don&rsquo;t train AI models, we use the most
            efficient model for each job, and departments in the same agency share
            infrastructure.
          </li>
          <li>
            <Strong>We Close the Gaps.</Strong> We are working to add our remaining cloud
            providers and our office to future reports, and we will replace our AI model
            estimate with measured data when providers publish it.
          </li>
          <li>
            <Strong>We Work Alongside You.</Strong> When your agency sets a sustainability
            goal, we help you track our part of it and report on it.
          </li>
        </ol>
      </PaperSection>

      <PaperSection n={8} title="Methodology and Limits">
        <p>
          <Strong>Platform on Azure (Measured).</Strong> Figures come from
          Microsoft&rsquo;s Azure Carbon Optimization data for every resource we run on
          Azure, 1,189 resources across two subscriptions, July 2025 to July 2026. Azure
          reports emissions on a market-based basis, which accounts for Microsoft&rsquo;s
          renewable energy purchases. Microsoft, Google and Amazon report the same way.
        </p>
        <p>
          <Strong>AI Model Use (Estimated).</Strong> Anthropic does not yet publish
          emissions data. We took our July 2026 token counts by model from production keys
          only, applied per-model factors from the open-source claude-carbon methodology,
          and multiplied by 12.
        </p>
        <DataTable
          head={[
            "Model family",
            <>
              Input
              <span className="block normal-case tracking-normal">
                gCO<sub>2</sub>e per M tokens
              </span>
            </>,
            <>
              Output
              <span className="block normal-case tracking-normal">
                gCO<sub>2</sub>e per M tokens
              </span>
            </>,
            "Basis",
          ]}
          align={["left", "right", "right", "left"]}
          rows={[
            ["Sonnet", "39", "826", "Fit to Jegham et al. (2025)"],
            ["Opus", "78", "1,652", "2\u00d7 Sonnet, extrapolated"],
            ["Haiku", "10", "207", "0.25\u00d7 Sonnet, extrapolated"],
          ]}
        />
        <p>
          Cache writes count as input; cache reads count at 8% of the input factor. These
          factors assume the local electricity grid where the servers run (0.287 kg{" "}
          {CO2E} per kWh) and a data center efficiency (PUE) of 1.14. The
          methodology&rsquo;s own uncertainty range is about 0.7 to 3 times the estimate.
        </p>
        <p>
          <Strong>Limits.</Strong>
        </p>
        <ul className="list-disc space-y-3 pl-6 marker:text-muted">
          <li>
            The two parts use different accounting. Azure is market-based; the AI model
            estimate is location-based, which is the more conservative method. We add them
            for a single figure and say so.
          </li>
          <li>
            Per-agency figures are our total divided by 80 agencies, not a metered reading
            for each one. Usage varies by agency.
          </li>
          <li>
            Not yet included: other cloud and AI model providers beyond Azure and
            Anthropic; our Reno office equipment (about 0.37 tonnes a year by our
            estimate); employee commuting and travel; construction of Microsoft&rsquo;s
            data centers.
          </li>
          <li>
            Azure keeps emissions data for twelve months, so we export it monthly to keep a
            long-term record.
          </li>
        </ul>
      </PaperSection>

      <PaperSection n={9} title="Sources">
        <ul className="space-y-2 text-base">
          {SOURCES.map((source, i) => (
            <li key={i}>
              {source.href ? (
                <a
                  href={source.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-start gap-1.5 text-brand-accent underline-offset-4 hover:underline"
                >
                  {source.label}
                  <ArrowUpRight aria-hidden className="mt-1 size-3.5 shrink-0" />
                </a>
              ) : (
                <span>{source.label}</span>
              )}
            </li>
          ))}
        </ul>
      </PaperSection>
    </article>
  );
}

function BackSection() {
  return (
    <section className="border-t border-default bg-gradient-to-b from-brand-subtle to-app px-gutter py-27 text-center sm:py-38">
      <Reveal>
        <h2 className="mx-auto mb-4.5 max-w-3xl text-balance text-3xl font-medium tracking-tight text-primary md:text-4xl">
          Want your agency&rsquo;s number?
        </h2>
        <p className="mx-auto mb-8.5 max-w-lg text-lg leading-relaxed text-secondary">
          Any agency can ask for its share of our footprint to use in its own
          sustainability reporting.
        </p>
        <div className="flex flex-wrap justify-center gap-3.5">
          <Button size="lg" asChild>
            <a href="/contact/">
              Talk to our team <ArrowRight className="size-4" />
            </a>
          </Button>
          <Button size="lg" variant="outline" className="bg-surface" asChild>
            <a href="/sustainability/">Back to sustainability</a>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}

// This prototype self-registers via import.meta.glob in apps/sandbox/src/App.tsx —
// meta.ts powers the gallery; this file is the lazy-loaded page. No edits to App.tsx.
export default function SustainabilityWhitepaperPrototype() {
  return (
    <div className="min-h-screen bg-app text-primary">
      <Nav sectionAware />
      <main>
        <Hero />
        <section className="bg-app px-gutter py-21 sm:py-30 lg:px-0">
          <Paper />
        </section>
        <BackSection />
      </main>
      <Footer />
    </div>
  );
}
