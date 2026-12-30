import { useEffect, useId, useState } from "react";
import { Check, CircleCheck, Lock, MoveHorizontal, ShieldCheck } from "lucide-react";
import { Button } from "@madison/ui/button";
import { Switch } from "@madison/ui/switch";
import { cn } from "@madison/ui/utils";
import { useInView, useReducedMotion } from "../landing/parts";
import sampleFootage from "./sample-footage.webp";
import sampleFootageBlurred from "./sample-footage-blurred.webp";

// The hands-on part of the video redaction feature: a sample body-camera frame
// with a before/after divider, a switch per kind of redaction, and the sign-off
// that only a person can give. The frame is an AI-generated photo; nobody in it
// is real. Redactions show a pre-blurred copy of the frame through each region.

const FRAME_W = 1600;
const FRAME_H = 900;
/** Where the divider settles: some faces untouched, the rest redacted. */
const RESTING_SPLIT = 29;

type Layer = "people" | "minors" | "plates" | "screens" | "audio";
type SwitchableLayer = Exclude<Layer, "minors">;

interface Region {
  id: string;
  layer: Exclude<Layer, "audio">;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  round: boolean;
}

const REGIONS: Region[] = [
  { id: "person-1", layer: "people", label: "Person", x: 300, y: 208, w: 122, h: 168, round: true },
  { id: "person-2", layer: "people", label: "Person", x: 482, y: 134, w: 116, h: 162, round: true },
  { id: "minor", layer: "minors", label: "Possible minor", x: 570, y: 446, w: 108, h: 138, round: true },
  { id: "plate-1", layer: "plates", label: "Plate", x: 842, y: 362, w: 62, h: 42, round: false },
  { id: "plate-2", layer: "plates", label: "Plate", x: 162, y: 378, w: 38, h: 28, round: false },
  { id: "screen", layer: "screens", label: "Screen", x: 888, y: 492, w: 160, h: 150, round: false },
];

/** Officers on duty are found too, and kept, under the default rules. */
const OFFICER = { x: 982, y: 96, w: 160, h: 212 };

const LAYER_ROWS: { layer: SwitchableLayer; label: string; found: string }[] = [
  { layer: "people", label: "People", found: "2 found" },
  { layer: "plates", label: "License plates", found: "2 found" },
  { layer: "screens", label: "Screens", found: "1 found" },
  { layer: "audio", label: "Spoken details", found: "2 found" },
];

const percent = (value: number, total: number) => `${(value / total) * 100}%`;

/** Sweeps the divider across once the frame scrolls into view, then rests.
 *  Stops for good as soon as the visitor takes hold of it. */
function useSplit(inView: boolean) {
  const reduced = useReducedMotion();
  // null until the sweep starts or the visitor moves the divider.
  const [position, setPosition] = useState<number | null>(null);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (reduced || held || !inView) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start - 400) / 2600));
      const ease = (v: number) => (v < 0.5 ? 2 * v * v : 1 - (2 - 2 * v) ** 2 / 2);
      setPosition(t < 0.65 ? 100 - 96 * ease(t / 0.65) : 4 + (RESTING_SPLIT - 4) * ease((t - 0.65) / 0.35));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, held]);

  return {
    split: position ?? (reduced ? RESTING_SPLIT : 100),
    hold: (value: number) => {
      setHeld(true);
      setPosition(value);
    },
  };
}

function Tag({ x, y, keep, shown, children }: { x: number; y: number; keep?: boolean; shown: boolean; children: string }) {
  return (
    <span
      aria-hidden
      style={{ left: percent(x, FRAME_W), top: percent(y, FRAME_H) }}
      className={cn(
        "pointer-events-none absolute hidden -translate-x-1/2 -translate-y-full items-center gap-1 whitespace-nowrap rounded-sm px-2 py-0.5 text-xs font-semibold transition-opacity md:inline-flex",
        keep ? "bg-plate text-brand-shade" : "bg-brand text-brand-fg",
        shown ? "opacity-100" : "opacity-0",
      )}
    >
      {children}
    </span>
  );
}

function Frame({ on }: { on: Record<Layer, boolean> }) {
  const id = useId().replace(/:/g, "");
  const { ref, inView } = useInView<HTMLDivElement>();
  const { split, hold } = useSplit(inView);
  const splitX = (split / 100) * FRAME_W;
  const pastDivider = (x: number, w: number) => x + w / 2 > splitX;

  return (
    <div ref={ref} className="relative overflow-hidden rounded-lg bg-brand-shade-deep">
      <svg
        viewBox={`0 0 ${FRAME_W} ${FRAME_H}`}
        className="block h-auto w-full"
        role="img"
        aria-label="AI-generated sample of body-camera footage on a town street at dusk: two adults, a child, two cars and an officer holding a tablet. On the redacted side the faces, license plates and tablet screen are blurred, and the officer is not."
      >
        <defs>
          <clipPath id={`${id}-after`}>
            <rect x={splitX} y={0} width={FRAME_W - splitX} height={FRAME_H} />
          </clipPath>
          {REGIONS.map((region) => (
            <clipPath key={region.id} id={`${id}-${region.id}`}>
              <rect
                x={region.x}
                y={region.y}
                width={region.w}
                height={region.h}
                rx={region.round ? region.w / 2 : 6}
              />
            </clipPath>
          ))}
        </defs>
        <image href={sampleFootage} width={FRAME_W} height={FRAME_H} />
        <g clipPath={`url(#${id}-after)`}>
          {REGIONS.map((region) => (
            <g
              key={region.id}
              className={cn("transition-opacity duration-300", on[region.layer] ? "opacity-100" : "opacity-0")}
            >
              <image
                href={sampleFootageBlurred}
                width={FRAME_W}
                height={FRAME_H}
                clipPath={`url(#${id}-${region.id})`}
              />
              <rect
                x={region.x}
                y={region.y}
                width={region.w}
                height={region.h}
                rx={region.round ? region.w / 2 : 6}
                fill="none"
                strokeWidth={3}
                className="stroke-brand-accent"
              />
            </g>
          ))}
          <rect
            x={OFFICER.x}
            y={OFFICER.y}
            width={OFFICER.w}
            height={OFFICER.h}
            rx={OFFICER.w / 2}
            fill="none"
            strokeWidth={3}
            strokeDasharray="12 9"
            className="stroke-plate"
          />
        </g>
      </svg>

      {REGIONS.map((region) => (
        <Tag
          key={region.id}
          x={region.x + region.w / 2}
          y={region.y - 8}
          shown={on[region.layer] && pastDivider(region.x, region.w)}
        >
          {region.label}
        </Tag>
      ))}
      <Tag x={OFFICER.x + OFFICER.w / 2} y={OFFICER.y - 8} keep shown={pastDivider(OFFICER.x, OFFICER.w)}>
        Officer on duty: kept
      </Tag>

      <span className="pointer-events-none absolute top-3 left-3 rounded-sm bg-brand-shade-deep/80 px-2 py-1 text-xs font-semibold text-brand-fg">
        Original
      </span>
      <span className="pointer-events-none absolute top-3 right-3 rounded-sm bg-brand px-2 py-1 text-xs font-semibold text-brand-fg">
        Redacted
      </span>

      {/* The real control is a range input over the whole frame, so dragging,
          tapping and arrow keys all work; the line and handle just follow it. */}
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(split)}
        onChange={(event) => hold(Number(event.target.value))}
        aria-label="Compare original and redacted footage"
        aria-valuetext={`${100 - Math.round(split)}% of the frame redacted`}
        className="peer absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
      />
      <span
        aria-hidden
        style={{ left: `${split}%` }}
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-plate peer-focus-visible:[&>span]:ring-[length:var(--ring-width)] peer-focus-visible:[&>span]:ring-brand-accent"
      >
        <span className="absolute top-3/4 left-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-plate text-brand shadow-lg">
          <MoveHorizontal className="size-5" />
        </span>
      </span>
    </div>
  );
}

// A fixed waveform, so the server and the browser draw the same one.
const WAVE = Array.from({ length: 72 }, (_, i) =>
  Math.round(24 + 38 * Math.abs(Math.sin(i * 0.9)) + 34 * Math.abs(Math.sin(i * 0.37 + 1))),
);
const isMutedBar = (i: number) => (i >= 34 && i < 45) || (i >= 51 && i < 65);

function Muted({ on, children }: { on: boolean; children: string }) {
  return on ? (
    <span className="mx-0.5 inline-block rounded-sm bg-brand px-1.5 text-sm font-semibold text-brand-fg">
      muted
    </span>
  ) : (
    <span className="underline decoration-brand-accent decoration-2 underline-offset-4">{children}</span>
  );
}

function AudioTrack({ muted }: { muted: boolean }) {
  return (
    <div className="mt-4 flex flex-1 flex-col justify-center rounded-lg border border-default bg-panel p-4 sm:p-5">
      <div aria-hidden className="flex h-10 items-center gap-0.5">
        {WAVE.map((height, i) => (
          <span
            key={i}
            style={{ height: `${muted && isMutedBar(i) ? 6 : height}%` }}
            className={cn(
              "flex-1 rounded-full transition-[height,background-color] duration-500",
              isMutedBar(i) ? "bg-brand-accent" : "bg-border-active",
            )}
          />
        ))}
      </div>
      <p className="mt-4 text-secondary">
        <span className="font-semibold text-primary">Officer:</span> &ldquo;Can I get your name and
        address?&rdquo;
      </p>
      <p className="mt-1.5 text-secondary">
        <span className="font-semibold text-primary">Speaker 2:</span> &ldquo;Sure. My name is{" "}
        <Muted on={muted}>Maria Sample</Muted> and I live at <Muted on={muted}>14 Oak Street</Muted>.&rdquo;
      </p>
    </div>
  );
}

export function RedactionPlayer() {
  const [on, setOn] = useState<Record<SwitchableLayer, boolean>>({
    people: true,
    plates: true,
    screens: true,
    audio: true,
  });
  const [reviewed, setReviewed] = useState(false);

  return (
    <div className="grid gap-4 rounded-2xl border border-default bg-surface p-3 shadow-xl sm:p-4 lg:grid-cols-[1fr_18rem] lg:gap-6">
      <div className="flex min-w-0 flex-col">
        <Frame on={{ ...on, minors: true }} />
        <AudioTrack muted={on.audio} />
      </div>

      <div className="flex flex-col p-2 lg:py-3 lg:pr-3 lg:pl-0">
        <h3 className="font-sans text-lg font-semibold text-primary">Found by AI, decided by you</h3>
        <p className="mt-1 text-sm text-secondary">
          Drag the divider, or switch a redaction off. This is the reviewer&rsquo;s call.
        </p>
        <ul className="mt-4 divide-y divide-[hsl(var(--border-active)/0.6)] border-y border-[hsl(var(--border-active)/0.6)]">
          {LAYER_ROWS.map((row) => (
            <li key={row.layer} className="flex items-center justify-between gap-4 py-3">
              <span>
                <span className="block font-semibold text-primary">{row.label}</span>
                <span className="text-sm text-secondary">{row.found}</span>
              </span>
              <Switch
                checked={on[row.layer]}
                onCheckedChange={(checked) => {
                  setOn((current) => ({ ...current, [row.layer]: checked }));
                  setReviewed(false);
                }}
                aria-label={`Redact ${row.label.toLowerCase()}`}
              />
            </li>
          ))}
          <li className="flex items-center justify-between gap-4 py-3">
            <span>
              <span className="block font-semibold text-primary">Minors</span>
              <span className="text-sm text-secondary">1 possible</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-accent">
              <Lock aria-hidden className="size-3.5" /> Always
            </span>
          </li>
          <li className="flex items-center justify-between gap-4 py-3">
            <span>
              <span className="block font-semibold text-primary">Officers on duty</span>
              <span className="text-sm text-secondary">1 found</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
              <ShieldCheck aria-hidden className="size-3.5" /> Kept
            </span>
          </li>
        </ul>
        <div className="mt-5 lg:mt-auto lg:pt-5">
          <Button className="w-full" onClick={() => setReviewed(true)} disabled={reviewed}>
            {reviewed ? <Check className="size-4" /> : null}
            {reviewed ? "Clip reviewed" : "Mark clip reviewed"}
          </Button>
          <p aria-live="polite" className="mt-3 flex min-h-10 items-start gap-2 text-sm text-secondary">
            {reviewed ? (
              <>
                <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-accent" />
                Added to the audit trail. Ready for release.
              </>
            ) : (
              "Nothing is released until a person signs off."
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
