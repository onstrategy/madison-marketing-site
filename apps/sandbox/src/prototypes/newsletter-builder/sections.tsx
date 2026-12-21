import type { NewClient, NewsletterContent } from "../../content/newsletter/core";
import {
  ClientPicker,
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

const BOLD_HINT = "Wrap words in **double asterisks** to make them stand out.";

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
        label="Line above the title"
        value={h.kicker}
        onChange={(v) => set({ kicker: v })}
        placeholder="Did you miss last week's AI In Action? Recap below."
        hint="Shown in the Simple and Balanced designs."
      />
      <TextField
        label="Line under the title"
        value={h.eyebrow}
        onChange={(v) => set({ eyebrow: v })}
        placeholder="From AI In Action on 11/5"
      />
      <TextAreaField
        label="Title"
        rows={2}
        value={h.title}
        onChange={(v) => set({ title: v })}
        hint="Wrap a word in **double asterisks** to turn it blue in the Balanced and Bold designs."
      />
      <TextAreaField
        label="Intro"
        rows={5}
        value={h.intro}
        onChange={(v) => set({ intro: v })}
        hint={`${BOLD_HINT} Leave an empty line between paragraphs.`}
      />
      <LinkField
        label="Cover image"
        value={h.imageUrl}
        onChange={(v) => set({ imageUrl: v })}
        hint="A link to an image that's already online, for example from HubSpot's file manager. 1280 × 720 works best."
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
        A numbered list under the intro. Each item has a bold first line.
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
              hint={BOLD_HINT}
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
      <p className="text-sm text-secondary">A blue button, with an optional partner link under it.</p>
      <Row>
        <TextField label="Button text" value={r.buttonLabel} onChange={(v) => set({ buttonLabel: v })} placeholder="Full Session Recap" />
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
      <TextField label="Title" value={u.title} onChange={(v) => set({ title: v })} />
      <TextAreaField
        label="Text"
        rows={5}
        value={u.body}
        onChange={(v) => set({ body: v })}
        hint={`${BOLD_HINT} Leave an empty line between paragraphs.`}
      />
      <div className="space-y-2">
        <p className="text-sm font-medium text-primary">Key points</p>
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
        <TextField
          label="Date and time"
          value={u.when}
          onChange={(v) => set({ when: v })}
          placeholder="Thu, November 19 - 10:00am PT | 1:00pm ET"
        />
      </Row>
      <Row>
        <TextField label="Button text" value={u.buttonLabel} onChange={(v) => set({ buttonLabel: v })} placeholder="Grab calendar invitation" />
        <LinkField label="Button links to" value={u.buttonUrl} onChange={(v) => set({ buttonUrl: v })} />
      </Row>
    </div>
  );
}

export function NewClientsSection({ value: n, onChange }: SectionProps<"newClients">) {
  const set = (patch: Partial<typeof n>) => onChange({ ...n, ...patch });
  return (
    <div className="space-y-4">
      <SectionSwitch checked={n.show} onChange={(show) => set({ show })} />
      <p className="text-sm text-secondary">
        Welcomes the clients who signed most recently, three to a row.
      </p>
      <TextField label="Heading" value={n.heading} onChange={(v) => set({ heading: v })} />
      <ListEditor
        noun="Client"
        items={n.items}
        onChange={(items) => set({ items })}
        blank={(): NewClient => ({ name: "", logoUrl: "", url: "" })}
      >
        {(item, update) => (
          <>
            <ClientPicker value={item} onPick={update} />
            <TextField label="Name" value={item.name} onChange={(v) => update({ ...item, name: v })} placeholder="City of Newark, CA" />
            <LinkField
              label="Logo"
              value={item.logoUrl}
              onChange={(v) => update({ ...item, logoUrl: v })}
              hint="A link to a PNG or JPG that's already online. Most inboxes can't show SVG."
            />
            <LinkField
              label="Links to (optional)"
              value={item.url}
              onChange={(v) => update({ ...item, url: v })}
              hint="For example, their announcement page."
            />
          </>
        )}
      </ListEditor>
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
        <TextField label="Link text" value={e.buttonLabel} onChange={(v) => set({ buttonLabel: v })} placeholder="Let's meet up" />
        <LinkField label="Link goes to" value={e.buttonUrl} onChange={(v) => set({ buttonUrl: v })} placeholder="mailto:" />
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
