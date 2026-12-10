import { useId, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  ChartColumn,
  Clock,
  FileText,
  Globe,
  Lightbulb,
  Mail,
  MapPin,
  MessageSquare,
  Paperclip,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Table,
  Trash2,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@madison/ui/button";
import { Input } from "@madison/ui/input";
import { Label } from "@madison/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@madison/ui/select";
import { Switch } from "@madison/ui/switch";
import { Textarea } from "@madison/ui/textarea";
import { FEATURE_ICONS, safeUrl, type FeatureIcon } from "../../content/newsletter/template";

// Small form pieces for the newsletter builder. Each is a plain controlled
// field: it shows `value` and reports changes, nothing more.

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: ReactNode;
  placeholder?: string;
}

/** A one-line text field. */
export function TextField({ label, value, onChange, hint, placeholder }: FieldProps) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

/** A multi-line text field. Line breaks carry through to the email. */
export function TextAreaField({
  label,
  value,
  onChange,
  hint,
  placeholder,
  rows = 3,
}: FieldProps & { rows?: number }) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

/** A link field that says so when what's typed isn't a usable link. */
export function LinkField({ label, value, onChange, hint, placeholder }: FieldProps) {
  const id = useId();
  const broken = value.trim() !== "" && safeUrl(value) === "";
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="url"
        inputMode="url"
        value={value}
        placeholder={placeholder ?? "https://"}
        aria-invalid={broken || undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {broken ? (
        <p className="text-xs text-error">
          This doesn't look like a link. Start it with https:// or mailto:
        </p>
      ) : hint ? (
        <p className="text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

/** "Include this section" switch at the top of an optional section. */
export function SectionSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 rounded-md bg-panel px-4 py-3">
      <span id={id} className="text-sm font-medium text-primary">
        Include this section
      </span>
      <Switch checked={checked} onCheckedChange={onChange} aria-labelledby={id} />
    </div>
  );
}

/** Groups fields that sit side by side on wide screens. */
export function Row({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}

const ICONS: Record<FeatureIcon, { Icon: LucideIcon; name: string }> = {
  search: { Icon: Search, name: "Search" },
  table: { Icon: Table, name: "Table" },
  paperclip: { Icon: Paperclip, name: "Paperclip" },
  calendar: { Icon: Calendar, name: "Calendar" },
  "file-text": { Icon: FileText, name: "Document" },
  users: { Icon: Users, name: "People" },
  "shield-check": { Icon: ShieldCheck, name: "Shield" },
  sparkles: { Icon: Sparkles, name: "Sparkles" },
  zap: { Icon: Zap, name: "Lightning" },
  "chart-column": { Icon: ChartColumn, name: "Chart" },
  "message-square": { Icon: MessageSquare, name: "Message" },
  lightbulb: { Icon: Lightbulb, name: "Lightbulb" },
  clock: { Icon: Clock, name: "Clock" },
  globe: { Icon: Globe, name: "Globe" },
  mail: { Icon: Mail, name: "Mail" },
  "map-pin": { Icon: MapPin, name: "Map pin" },
};

const isFeatureIcon = (value: string): value is FeatureIcon =>
  (FEATURE_ICONS as readonly string[]).includes(value);

/** Picks one of the icons the email can show. */
export function IconField({
  value,
  onChange,
}: {
  value: FeatureIcon;
  onChange: (icon: FeatureIcon) => void;
}) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>Icon</Label>
      <Select value={value} onValueChange={(next) => isFeatureIcon(next) && onChange(next)}>
        <SelectTrigger id={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {FEATURE_ICONS.map((icon) => {
            const { Icon, name } = ICONS[icon];
            return (
              <SelectItem key={icon} value={icon}>
                <span className="flex items-center gap-inline">
                  <Icon className="size-4 text-brand-accent" aria-hidden />
                  {name}
                </span>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}

interface ListEditorProps<T> {
  items: T[];
  onChange: (items: T[]) => void;
  /** What a new, empty item looks like. */
  blank: () => T;
  /** Name for one item, e.g. "Takeaway". */
  noun: string;
  children: (item: T, update: (next: T) => void, index: number) => ReactNode;
}

/** An editable list: each item in its own box, with move, remove and add controls. */
export function ListEditor<T>({ items, onChange, blank, noun, children }: ListEditorProps<T>) {
  const move = (from: number, to: number) => {
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div
          // Items have no stable id; position is their identity in this list.
          key={index}
          className="space-y-3 rounded-lg border border-default bg-panel p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-widest text-secondary uppercase">
              {noun} {index + 1}
            </span>
            <div className="flex gap-1">
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Move ${noun.toLowerCase()} ${index + 1} up`}
                disabled={index === 0}
                onClick={() => move(index, index - 1)}
              >
                <ArrowUp />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Move ${noun.toLowerCase()} ${index + 1} down`}
                disabled={index === items.length - 1}
                onClick={() => move(index, index + 1)}
              >
                <ArrowDown />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Remove ${noun.toLowerCase()} ${index + 1}`}
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                <Trash2 />
              </Button>
            </div>
          </div>
          {children(item, (next) => onChange(items.map((it, i) => (i === index ? next : it))), index)}
        </div>
      ))}
      <Button variant="outline" onClick={() => onChange([...items, blank()])}>
        <Plus />
        Add {noun.toLowerCase()}
      </Button>
    </div>
  );
}
