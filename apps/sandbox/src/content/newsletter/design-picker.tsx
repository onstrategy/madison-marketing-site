import { useId } from "react";
import { cn } from "@madison/ui/utils";
import { DESIGNS, type DesignName } from "./core";

const DESCRIPTIONS: Record<DesignName, { name: string; description: string }> = {
  simple: { name: "Simple", description: "Mostly text. Reads like a letter." },
  balanced: { name: "Balanced", description: "Easy to read, with some color." },
  bold: { name: "Bold", description: "Cards, color and styled text." },
};

/** Picks which design the newsletter wears. The copy stays the same in all of them. */
export function DesignPicker({
  value,
  onChange,
}: {
  value: DesignName;
  onChange: (design: DesignName) => void;
}) {
  const group = useId();
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium text-primary">Design</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {DESIGNS.map((design) => {
          const { name, description } = DESCRIPTIONS[design];
          return (
            <label
              key={design}
              className={cn(
                "cursor-pointer rounded-lg border bg-surface p-4 transition-colors hover:bg-hover",
                "has-focus-visible:ring-[length:var(--ring-width)] has-focus-visible:ring-brand",
                value === design ? "border-brand shadow-sm" : "border-default",
              )}
            >
              <span className="flex items-center gap-inline">
                <input
                  type="radio"
                  name={group}
                  value={design}
                  checked={value === design}
                  onChange={() => onChange(design)}
                  className="size-4 shrink-0 cursor-pointer accent-brand outline-none"
                />
                <span className="font-semibold text-primary">{name}</span>
              </span>
              <span className="mt-1 block text-sm text-secondary">{description}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
