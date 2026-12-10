import type { Feature, NewsletterContent } from "../../content/newsletter/template";
import {
  IconField,
  LinkField,
  ListEditor,
  Row,
  SectionSwitch,
  TextAreaField,
  TextField,
} from "./fields";

// One form per part of the email, in the order the email shows them. Each
// takes its slice of the newsletter and reports the edited slice back.

interface SectionProps<K extends keyof NewsletterContent> {
  value: NewsletterContent[K];
  onChange: (value: NewsletterContent[K]) => void;
}

const HIGHLIGHT_HINT = "Wrap words in **double asterisks** to highlight them.";

export function BasicsSection({
  subject,
  preheader,
  onChange,
}: {
  subject: string;
  preheader: string;
  onChange: (patch: { subject?: string; preheader?: string }) => void;
}) {
  return (
    <div className="space-y-4">
      <TextField
        label="Email subject"
        value={subject}
        onChange={(v) => onChange({ subject: v })}
        hint="Also set it as the subject in HubSpot. This copy names the email in the browser tab."
      />
      <TextField
        label="Preview line"
        value={preheader}
        onChange={(v) => onChange({ preheader: v })}
        hint="The short line inboxes show after the subject."
      />
    </div>
  );
}

export function HeroSection({ value: h, onChange }: SectionProps<"hero">) {
  const set = (patch: Partial<typeof h>) => onChange({ ...h, ...patch });
  return (
    <div className="space-y-4">
      <TextField
        label="Line beside the logo"
        value={h.tagline}
        onChange={(v) => set({ tagline: v })}
      />
      <TextField
        label="Pill above the title"
        value={h.kicker}
        onChange={(v) => set({ kicker: v })}
        placeholder="Did you miss last week's AI In Action? Recap below."
      />
      <TextField
        label="Small line above the title"
        value={h.eyebrow}
        onChange={(v) => set({ eyebrow: v })}
        placeholder="From AI In Action on 11/5"
      />
      <TextAreaField
        label="Title"
        rows={2}
        value={h.title}
        onChange={(v) => set({ title: v })}
        hint={HIGHLIGHT_HINT}
      />
      <TextAreaField
        label="Intro"
        rows={5}
        value={h.intro}
        onChange={(v) => set({ intro: v })}
        hint="Leave an empty line between paragraphs."
      />
      <LinkField
        label="Cover image"
        value={h.imageUrl}
        onChange={(v) => set({ imageUrl: v })}
        hint="A link to an image that's already online, for example from HubSpot's file manager. 1120 × 630 works best."
      />
      <Row>
        <TextField
          label="Describe the image"
          value={h.imageAlt}
          onChange={(v) => set({ imageAlt: v })}
          hint="Shown if the image doesn't load."
        />
        <LinkField
          label="Image links to"
          value={h.imageLink}
          onChange={(v) => set({ imageLink: v })}
        />
      </Row>
    </div>
  );
}

export function TakeawaysSection({ value: t, onChange }: SectionProps<"takeaways">) {
  return (
    <div className="space-y-4">
      <SectionSwitch checked={t.show} onChange={(show) => onChange({ ...t, show })} />
      <p className="text-sm text-secondary">
        A numbered list under the cover image. Each item has a bold first line.
      </p>
      <ListEditor
        noun="Takeaway"
        items={t.items}
        onChange={(items) => onChange({ ...t, items })}
        blank={() => ({ lead: "", body: "" })}
      >
        {(item, update) => (
          <>
            <TextField label="Bold first line" value={item.lead} onChange={(v) => update({ ...item, lead: v })} />
            <TextAreaField
              label="Text"
              value={item.body}
              onChange={(v) => update({ ...item, body: v })}
              hint={HIGHLIGHT_HINT}
            />
          </>
        )}
      </ListEditor>
    </div>
  );
}

export function RecapSection({ value: r, onChange }: SectionProps<"recap">) {
  const set = (patch: Partial<typeof r>) => onChange({ ...r, ...patch });
  return (
    <div className="space-y-4">
      <SectionSwitch checked={r.show} onChange={(show) => set({ show })} />
      <p className="text-sm text-secondary">A dark box with a blue button, and an optional partner link.</p>
      <Row>
        <TextField label="Button text" value={r.buttonLabel} onChange={(v) => set({ buttonLabel: v })} placeholder="Full Session Recap →" />
        <LinkField label="Button links to" value={r.buttonUrl} onChange={(v) => set({ buttonUrl: v })} />
      </Row>
      <Row>
        <TextField label="Partner link text" value={r.partnerLabel} onChange={(v) => set({ partnerLabel: v })} />
        <LinkField label="Partner link" value={r.partnerUrl} onChange={(v) => set({ partnerUrl: v })} />
      </Row>
    </div>
  );
}

export function UpNextSection({ value: u, onChange }: SectionProps<"upNext">) {
  const set = (patch: Partial<typeof u>) => onChange({ ...u, ...patch });
  return (
    <div className="space-y-4">
      <SectionSwitch checked={u.show} onChange={(show) => set({ show })} />
      <TextField label="Section label" value={u.label} onChange={(v) => set({ label: v })} />
      <Row>
        <TextField label="Month" value={u.month} onChange={(v) => set({ month: v })} placeholder="Nov" hint="Shown on the calendar tile." />
        <TextField label="Day" value={u.day} onChange={(v) => set({ day: v })} placeholder="19" />
      </Row>
      <TextField label="Title" value={u.title} onChange={(v) => set({ title: v })} />
      <TextAreaField
        label="Text"
        rows={5}
        value={u.body}
        onChange={(v) => set({ body: v })}
        hint={`${HIGHLIGHT_HINT} Leave an empty line between paragraphs.`}
      />
      <div className="space-y-2">
        <p className="text-sm font-medium text-primary">Arrow points</p>
        <ListEditor
          noun="Point"
          items={u.bullets}
          onChange={(bullets) => set({ bullets })}
          blank={() => ({ lead: "", body: "" })}
        >
          {(item, update) => (
            <>
              <TextField label="Bold start" value={item.lead} onChange={(v) => update({ ...item, lead: v })} />
              <TextAreaField label="Text" value={item.body} onChange={(v) => update({ ...item, body: v })} />
            </>
          )}
        </ListEditor>
      </div>
      <Row>
        <TextField label="Date label" value={u.whenLabel} onChange={(v) => set({ whenLabel: v })} />
        <TextAreaField
          label="Date and time"
          rows={2}
          value={u.when}
          onChange={(v) => set({ when: v })}
          placeholder={"Thu, November 19 -\n10:00am PT | 1:00pm ET"}
        />
      </Row>
      <Row>
        <TextField label="Button text" value={u.buttonLabel} onChange={(v) => set({ buttonLabel: v })} placeholder="Grab calendar invitation" />
        <LinkField label="Button links to" value={u.buttonUrl} onChange={(v) => set({ buttonUrl: v })} />
      </Row>
    </div>
  );
}

export function FeaturesSection({ value: f, onChange }: SectionProps<"features">) {
  const set = (patch: Partial<typeof f>) => onChange({ ...f, ...patch });
  return (
    <div className="space-y-4">
      <SectionSwitch checked={f.show} onChange={(show) => set({ show })} />
      <Row>
        <TextField label="Section label" value={f.label} onChange={(v) => set({ label: v })} />
        <TextField label="Heading" value={f.heading} onChange={(v) => set({ heading: v })} />
      </Row>
      <ListEditor
        noun="Feature"
        items={f.items}
        onChange={(items) => set({ items })}
        blank={(): Feature => ({ icon: "sparkles", lead: "", body: "" })}
      >
        {(item, update) => (
          <>
            <Row>
              <IconField value={item.icon} onChange={(icon) => update({ ...item, icon })} />
              <TextField label="Bold first line" value={item.lead} onChange={(v) => update({ ...item, lead: v })} />
            </Row>
            <TextAreaField label="Text" rows={4} value={item.body} onChange={(v) => update({ ...item, body: v })} hint={HIGHLIGHT_HINT} />
          </>
        )}
      </ListEditor>
    </div>
  );
}

export function FamilySection({ value: f, onChange }: SectionProps<"family">) {
  return (
    <div className="space-y-4">
      <SectionSwitch checked={f.show} onChange={(show) => onChange({ ...f, show })} />
      <TextField
        label="Label above the seals"
        value={f.label}
        onChange={(v) => onChange({ ...f, label: v })}
        hint="Shows the Beverly Hills, Centerville, Pitkin County and Palm Springs seals."
      />
    </div>
  );
}

export function EventsSection({ value: e, onChange }: SectionProps<"events">) {
  const set = (patch: Partial<typeof e>) => onChange({ ...e, ...patch });
  return (
    <div className="space-y-4">
      <SectionSwitch checked={e.show} onChange={(show) => set({ show })} />
      <TextField label="Heading" value={e.heading} onChange={(v) => set({ heading: v })} />
      <ListEditor
        noun="Event"
        items={e.items}
        onChange={(items) => set({ items })}
        blank={() => ({ date: "", name: "", place: "" })}
      >
        {(item, update) => (
          <>
            <Row>
              <TextField label="Dates" value={item.date} onChange={(v) => update({ ...item, date: v })} placeholder="Nov 8-10" />
              <TextField label="Place" value={item.place} onChange={(v) => update({ ...item, place: v })} placeholder="Bloomington, MN" />
            </Row>
            <TextField label="Event name" value={item.name} onChange={(v) => update({ ...item, name: v })} />
          </>
        )}
      </ListEditor>
      <TextField label="Closing line" value={e.connectLine} onChange={(v) => set({ connectLine: v })} placeholder="If you're there too, let's connect." />
      <Row>
        <TextField label="Button text" value={e.buttonLabel} onChange={(v) => set({ buttonLabel: v })} placeholder="Let's meet up →" />
        <LinkField label="Button links to" value={e.buttonUrl} onChange={(v) => set({ buttonUrl: v })} placeholder="mailto:" />
      </Row>
    </div>
  );
}

export function FooterSection({ value: f, onChange }: SectionProps<"footer">) {
  const set = (patch: Partial<typeof f>) => onChange({ ...f, ...patch });
  return (
    <div className="space-y-4">
      <TextField label="Tagline" value={f.tagline} onChange={(v) => set({ tagline: v })} />
      <Row>
        <TextField label="Contact line" value={f.contactLabel} onChange={(v) => set({ contactLabel: v })} />
        <TextField label="Contact email" value={f.contactEmail} onChange={(v) => set({ contactEmail: v })} />
      </Row>
      <p className="text-sm text-secondary">
        The company address and unsubscribe link are filled in by HubSpot when it sends.
      </p>
    </div>
  );
}
