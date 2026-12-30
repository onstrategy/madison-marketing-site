import { useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@madison/ui/utils";
import { MAP_REGIONS, type MapRegion } from "./client-places";
import {
  ISLANDS,
  MAINLAND,
  MAP_HEIGHT,
  MAP_WIDTH,
  OUTLINE_NORTH_AND_EAST,
  OUTLINE_WEST_AND_SOUTH,
  STATE_BORDERS,
} from "./us-map";

// The animated US map at the top of Client Stories: the outline draws itself,
// the country fills in with a faded blue, then the locations pop up from west to
// east. The sequence is plain CSS (`client-map-*` in src/index.css), so it starts
// with the first paint of the prerendered page and is skipped entirely for
// visitors who ask for reduced motion.

type PopStyle = CSSProperties & Record<"--pop-order", number>;

/** How far from a dot, in CSS pixels, a tap still counts as meant for it. */
const TAP_REACH = 28;

/** The region closest to a tap. On phones the western dots sit nearer together
 *  than a fingertip, so their buttons overlap and the topmost one isn't
 *  necessarily the one that was aimed at. */
function regionNearest(map: DOMRect, clientX: number, clientY: number): MapRegion | undefined {
  return MAP_REGIONS.map((region) => ({
    region,
    distance: Math.hypot(
      map.left + (region.x / MAP_WIDTH) * map.width - clientX,
      map.top + (region.y / MAP_HEIGHT) * map.height - clientY,
    ),
  }))
    .filter(({ distance }) => distance <= TAP_REACH)
    .sort((a, b) => a.distance - b.distance)[0]?.region;
}

function RegionDetails({ region }: { region: MapRegion }) {
  return (
    <>
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-brand-accent">
        {region.label}
      </p>
      <ul className="space-y-1.5 text-sm">
        {region.clients.map((client) => (
          <li key={client.name}>
            {client.href ? (
              <a
                href={client.href}
                className="group/link inline-flex items-center gap-1.5 font-semibold text-primary transition-colors hover:text-brand-accent"
              >
                {client.name}
                <ArrowRight
                  aria-hidden
                  className="size-3.5 shrink-0 text-brand-accent transition-transform group-hover/link:translate-x-0.5"
                />
              </a>
            ) : (
              <span className="text-secondary">{client.name}</span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function Hotspot({
  region,
  order,
  active,
  onActivate,
}: {
  region: MapRegion;
  order: number;
  active: boolean;
  onActivate: () => void;
}) {
  const count = region.clients.length;
  const xShare = region.x / MAP_WIDTH;
  const popStyle: PopStyle = { "--pop-order": order };

  return (
    <div
      className={cn("absolute -translate-x-1/2 -translate-y-1/2", active && "z-dropdown")}
      style={{ left: `${xShare * 100}%`, top: `${(region.y / MAP_HEIGHT) * 100}%` }}
    >
      <button
        type="button"
        aria-expanded={active}
        aria-label={`${region.label}: ${region.clients.map((client) => client.name).join(", ")}`}
        // Touch and keyboard open through click and focus; hover is mouse only,
        // so a tap isn't handled twice.
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") onActivate();
        }}
        onFocus={onActivate}
        onClick={onActivate}
        className="flex size-6 items-center justify-center rounded-full outline-none focus-visible:ring-[length:var(--ring-width)] focus-visible:ring-plate md:size-10"
      >
        <span className="client-map-pop relative flex items-center justify-center" style={popStyle}>
          <span
            aria-hidden
            className="client-map-pulse absolute inset-0 rounded-full bg-brand-accent"
            style={popStyle}
          />
          <span
            className={cn(
              "relative flex items-center justify-center rounded-full border border-plate bg-brand font-semibold text-brand-fg shadow-md transition-transform",
              count > 1 ? "size-5 text-2xs md:size-8 md:text-sm" : "size-2.5 md:size-4",
              active && "scale-115",
            )}
          >
            {count > 1 ? count : null}
          </span>
        </span>
      </button>
      {active ? (
        <div
          data-region-card
          className={cn(
            "light absolute hidden w-72 rounded-lg border border-default bg-surface p-4 text-left shadow-lg md:block",
            region.y < MAP_HEIGHT / 2 ? "top-full mt-1" : "bottom-full mb-1",
            xShare < 0.25 && "left-0",
            xShare > 0.75 && "right-0",
            xShare >= 0.25 && xShare <= 0.75 && "left-1/2 -translate-x-1/2",
          )}
        >
          <RegionDetails region={region} />
        </div>
      ) : null}
    </div>
  );
}

export function ClientMap() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeRegion = MAP_REGIONS.find((region) => region.id === activeId);

  return (
    <div
      onKeyDown={(event) => {
        if (event.key === "Escape") setActiveId(null);
      }}
      onBlur={(event) => {
        // A tap on empty space blurs to nothing; keep the phone panel open then.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setActiveId(null);
        }
      }}
    >
      <div
        className="relative"
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setActiveId(null);
        }}
        onClick={(event) => {
          // Keyboard clicks (detail 0) already opened the focused dot, and a
          // click inside an open card isn't aimed at the map.
          if (event.detail === 0) return;
          if (event.target instanceof Element && event.target.closest("[data-region-card]")) return;
          const map = event.currentTarget.getBoundingClientRect();
          const nearest = regionNearest(map, event.clientX, event.clientY);
          if (nearest) setActiveId(nearest.id);
        }}
      >
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          aria-hidden
          className="block h-auto w-full overflow-visible"
          fill="none"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <g className="client-map-fill">
            <path d={MAINLAND + ISLANDS} className="fill-brand/30" />
            <path d={STATE_BORDERS} className="stroke-brand-accent/25" strokeWidth={0.75} />
          </g>
          {[OUTLINE_NORTH_AND_EAST, OUTLINE_WEST_AND_SOUTH].map((path) => (
            <path
              key={path.slice(0, 40)}
              d={path}
              pathLength={1}
              className="client-map-outline stroke-brand-accent"
              strokeWidth={1.5}
            />
          ))}
        </svg>
        {MAP_REGIONS.map((region, order) => (
          <Hotspot
            key={region.id}
            region={region}
            order={order}
            active={region.id === activeId}
            onActivate={() => setActiveId(region.id)}
          />
        ))}
      </div>
      {/* Phones have no room for a card on the map, so it opens underneath. */}
      <div className="mt-8 md:hidden" aria-live="polite">
        {activeRegion ? (
          <div className="light rounded-lg border border-default bg-surface p-4 text-left">
            <RegionDetails region={activeRegion} />
          </div>
        ) : (
          <p className="text-center text-sm text-secondary">Tap a location to see who&rsquo;s there.</p>
        )}
      </div>
    </div>
  );
}
