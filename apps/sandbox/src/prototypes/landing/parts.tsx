import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import {
  Check,
  Boxes,
  Mail,
  Video,
  FolderOpen,
  Map as MapIcon,
  ClipboardCheck,
  Globe,
  BarChart3,
  Archive,
  MonitorPlay,
  BookOpen,
  Database,
  PlayCircle,
  Calendar,
  Briefcase,
  Server,
  FileSignature,
  Landmark,
  PenTool,
  Inbox,
  HelpCircle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@madison/ui/utils";
import { logoForSource } from "./source-logos";

// ============================================================================
// Shared building blocks for the Madison landing prototype.
// Everything here is on-token — neutral-first, color as signal, no raw hex.
// ============================================================================

/** True when the user prefers reduced motion. Initialized synchronously to avoid a reveal flash. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger in ms — lets a row of items rise in sequence. */
  delay?: number;
}

/**
 * True when this document arrived as prerendered HTML rather than being booted
 * client-side: any server render, plus the published site, whose React Router
 * document keeps `data-prerendered` on <html> (apps/site/src/root.tsx).
 *
 * Reveal starting hidden is right for the client-rendered sandbox and wrong for a
 * prerendered page — the HTML that crawlers read and the browser paints first
 * would be a wall of `opacity-0` blocks, which is most of the point of
 * prerendering thrown away. Read once at module scope so hydration can't disagree
 * with what the server emitted.
 */
const START_SHOWN =
  typeof document === "undefined" ||
  document.documentElement.hasAttribute("data-prerendered");
const SEO_AUDIT = import.meta.env.VITE_SEO_AUDIT === "true";

type RevealStyle = CSSProperties & Record<"--reveal-delay", string>;

/**
 * Fade + rise a block into view on scroll (IntersectionObserver). Purposeful, not
 * decorative: a small 12px offset, once. Reduced-motion users get it shown instantly.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(START_SHOWN);

  useEffect(() => {
    // Lighthouse/axe must inspect below-fold content too. Hiding it after
    // hydration would cause color-contrast checks to skip most of the page.
    if (reduced || SEO_AUDIT) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    // Prerendered: this block is already painted and hydrated as visible. Leave
    // whatever is on screen alone, and re-arm the reveal only for what's still
    // below the fold — where hiding it again can't be seen, so the scroll
    // animation survives without a flash.
    if (START_SHOWN) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      setShown(false);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  const style: RevealStyle = {
    "--reveal-delay": `${delay}ms`,
    transitionDelay: shown && delay ? `${delay}ms` : undefined,
  };

  return (
    <div
      ref={ref}
      // `data-reveal` + `--reveal-delay` let the page-arrival animation in
      // index.css stagger the opening content the same way.
      data-reveal=""
      style={style}
      className={cn(
        "transition-all duration-[var(--duration-slow)] ease-[var(--ease-standard)] motion-reduce:transition-none",
        shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * Latches true once the element scrolls into view. Same threshold/rootMargin
 * as `Reveal`, so an animation keyed on it fires in step with the block's own
 * reveal rather than a beat early or late. Use it when the trigger needs to
 * drive something other than Reveal's own fade+rise (e.g. drawing an icon).
 * Reduced-motion users start true — no draw, just the finished state.
 */
export function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const reduced = useReducedMotion();
  const [inView, setInView] = useState(START_SHOWN);

  useEffect(() => {
    if (reduced) {
      setInView(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    // Same prerender handling as Reveal: what's already on screen stays put;
    // only what's still below the fold re-arms.
    if (START_SHOWN) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      setInView(false);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  return { ref, inView };
}

/**
 * Scroll-driven parallax for a hero image: the element under `imageRef`
 * drifts vertically at a fraction of scroll speed, relative to `sectionRef`'s
 * own position in the viewport — the classic "background lags behind the
 * foreground" hero effect. Position is read only from `sectionRef` (an
 * untransformed ancestor), never from the image itself, so the measurement
 * can't feed back into its own output. The scroll listener is only live
 * while the section is near the viewport (same rootMargin idiom as
 * `Reveal`/`useInView`), and the offset is clamped to the caller's own
 * oversize margin so the image never translates far enough to expose a gap
 * at its edge. Reduced-motion users get a static image: the effect never
 * attaches at all.
 *
 * Usage: put `sectionRef` on the (positioned, overflow-hidden) section and
 * `imageRef` on an `<img>` rendered larger than its container, e.g.
 * `absolute inset-x-0 -top-[15%] h-[130%] w-full object-cover` — 15% of the
 * section's height spare on each edge, which is `oversizeRatio`'s default.
 * A caller that oversizes by a different amount must pass the matching
 * ratio, or the clamp stops guaranteeing anything.
 */
export function useParallax<
  Section extends HTMLElement,
  Image extends HTMLElement,
>(strength = 0.12, oversizeRatio = 0.15) {
  const sectionRef = useRef<Section>(null);
  const imageRef = useRef<Image>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    const image = imageRef.current;
    if (!section || !image) return;

    let raf = 0;

    const update = () => {
      raf = 0;
      // Measured per frame, not captured once: the spare margin is a
      // fraction of the section's height, so the clamp has to follow it
      // across breakpoints and resizes. A fixed pixel cap only held the
      // no-gap guarantee for sections taller than cap / oversizeRatio.
      const { top, height } = section.getBoundingClientRect();
      const maxOffset = height * oversizeRatio;
      const offset = Math.max(-maxOffset, Math.min(maxOffset, -top * strength));
      image.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };

    // Only pay for scroll math while the hero is in or near view.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          onScroll();
          window.addEventListener("scroll", onScroll, { passive: true });
          window.addEventListener("resize", onScroll);
        } else {
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("resize", onScroll);
        }
      },
      { rootMargin: "20% 0px 20% 0px" },
    );
    observer.observe(section);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced, strength, oversizeRatio]);

  return { sectionRef, imageRef };
}

/** A monospace, uppercase overline — the "developer tool" credibility cue. */
export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-sans text-sm uppercase tracking-widest text-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}

interface SectionHeadingProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  blurb?: ReactNode;
  align?: "left" | "center";
  className?: string;
  /** Overrides the h2's size classes for one call site (e.g. a mobile-only
   *  step-down) without touching every other section that renders through
   *  this shared component. Defaults to the standard responsive sizing. */
  titleClassName?: string;
  /** Extra classes for the blurb paragraph, e.g. to keep it on one line. */
  blurbClassName?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  blurb,
  align = "left",
  className,
  titleClassName = "text-3xl md:text-4xl",
  blurbClassName,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow ? <Eyebrow className="mb-4">{eyebrow}</Eyebrow> : null}
      <h2
        className={cn(
          "text-balance font-medium tracking-tight text-primary",
          titleClassName,
        )}
      >
        {title}
      </h2>
      {blurb ? (
        <p className={cn("mt-4 text-pretty text-lg text-secondary", blurbClassName)}>
          {blurb}
        </p>
      ) : null}
    </div>
  );
}

/** A faded dot-grid texture — the one ambient background motif (reused from the style guide). */
export function DotGrid({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 bg-[radial-gradient(var(--border-default)_1px,transparent_1px)] [background-size:20px_20px]",
        className,
      )}
    />
  );
}

/** A macOS-style window chrome — its traffic-light dots are semantic tokens, not raw color. */
export function BrowserFrame({
  title,
  children,
  className,
}: {
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-default bg-surface shadow-xl",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-default bg-panel px-4 py-3">
        <span className="size-3 rounded-full bg-error" />
        <span className="size-3 rounded-full bg-warning" />
        <span className="size-3 rounded-full bg-success" />
        {title ? (
          <span className="ml-3 truncate font-sans text-sm text-muted">
            {title}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

/** A small "✓ passed" pill in the success triad. */
export function CheckChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-success-subtle px-2.5 py-1 text-xs font-medium text-success">
      <Check className="size-3.5" />
      {children}
    </span>
  );
}

interface MarqueeProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  /** Time for one full loop — lower is faster. Constant speed (linear, no easing). */
  durationSeconds?: number;
  className?: string;
}

/**
 * Infinite, constant-speed horizontal scroller. The track renders `items`
 * twice back-to-back (second copy `aria-hidden`) with the loop-connecting
 * gap baked into each copy's own width via `pr-8` — so translateX(-50%)
 * always lands on a pixel-identical copy, with no visible seam or snap.
 */
export function Marquee<T>({
  items,
  renderItem,
  durationSeconds = 32,
  className,
}: MarqueeProps<T>) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]",
        className,
      )}
    >
      <div
        className="flex w-max animate-marquee group-hover:[animation-play-state:paused]"
        style={{ "--marquee-duration": `${durationSeconds}s` } as CSSProperties}
      >
        {[items, items].map((track, copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className="flex shrink-0 items-center gap-16 pr-16"
          >
            {track.map((item, i) => (
              <div key={i} className="shrink-0">
                {renderItem(item, i)}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// Keyword → generic icon for the integration/data-source tiles below.
// Fallback only: a source with a real logo in ./source-logos.ts renders that
// instead (see LogoMark). For everything else, we don't hold rights to the
// vendor's real mark, so it gets a generic, on-token glyph for its category
// rather than a fabricated logo image — same call as the rest of the kit's
// stand-in "logo" treatment. Matched by substring against the lowercased
// source name, first match wins.
const SOURCE_ICONS: [string, LucideIcon][] = [
  ["outlook", Mail],
  ["exchange", Mail],
  ["teams", Video],
  ["sharepoint", FolderOpen],
  ["arcgis", MapIcon],
  ["esri", MapIcon],
  ["accela", ClipboardCheck],
  ["civicplus", Globe],
  ["cleargov", BarChart3],
  ["laserfiche", Archive],
  ["granicus", MonitorPlay],
  ["municode", BookOpen],
  ["onbase", Database],
  ["youtube", PlayCircle],
  ["escribe", Calendar],
  ["workday", Briefcase],
  ["tyler", Server],
  ["bonfire", FileSignature],
  ["opengov", Landmark],
  ["docusign", PenTool],
  ["nextrequest", Inbox],
  ["govqa", HelpCircle],
];

function iconForSource(name: string): LucideIcon {
  const key = name.toLowerCase();
  const match = SOURCE_ICONS.find(([keyword]) => key.includes(keyword));
  return match ? match[1] : Boxes;
}

/**
 * A tile for an integration/data source. Renders the vendor's real logo when
 * we have one (see `./source-logos.ts`) — on a guaranteed-white `bg-plate`
 * plate, since real marks carry their own ink color and the app's warm
 * canvas (or a dark section) would tint or wash them out, same reasoning as
 * the client-logo marquee. Falls back to a generic, category-matched icon
 * (see `SOURCE_ICONS`) for sources with no supplied logo. Every tile is the
 * same fixed 2:1 (width:height) size so the grid lines up cleanly and real
 * wordmark logos — wider than they are tall — have room to sit un-squished;
 * the name is still available as a tooltip and to screen readers, whether or
 * not it's rendered as text.
 */
export function LogoMark({ name, className }: { name: string; className?: string }) {
  const logoSrc = logoForSource(name);
  if (logoSrc) {
    return (
      <span
        title={name}
        className={cn(
          "light flex h-16 w-32 items-center justify-center rounded-lg border border-default bg-plate p-3",
          className,
        )}
      >
        <img src={logoSrc} alt={name} loading="lazy" className="max-h-full max-w-full object-contain" />
      </span>
    );
  }
  const Icon = iconForSource(name);
  return (
    <span
      title={name}
      className={cn(
        "flex h-16 w-32 items-center justify-center rounded-lg border border-default bg-surface text-muted",
        className,
      )}
    >
      <Icon className="size-6" aria-hidden="true" />
      <span className="sr-only">{name}</span>
    </span>
  );
}
