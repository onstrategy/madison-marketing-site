import type { ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@madison/ui/alert";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@madison/ui/accordion";
import { Button } from "@madison/ui/button";

// ============================================================================
// How to get the newsletter from this page into HubSpot and out to readers.
// Button and menu names follow HubSpot's own help pages (SOURCES below), which
// change now and then. When they do, update the steps and CHECKED_ON together.
// ============================================================================

const CHECKED_ON = "December 30, 2026";

const SOURCES = [
  {
    label: "Build a custom coded template",
    url: "https://knowledge.hubspot.com/design-manager/build-a-custom-coded-template",
  },
  {
    label: "Create and send marketing emails",
    url: "https://knowledge.hubspot.com/marketing-email/create-and-send-marketing-emails",
  },
  {
    label: "Edit marketing email content and design",
    url: "https://knowledge.hubspot.com/marketing-email/edit-marketing-email-content-and-design",
  },
  {
    label: "Send a test marketing email",
    url: "https://knowledge.hubspot.com/marketing-email/send-a-test-marketing-email",
  },
  {
    label: "Edit email footer addresses",
    url: "https://knowledge.hubspot.com/marketing-email/edit-email-footer-addresses",
  },
];

/** The name the template carries inside HubSpot; set by the label at the top of the email's code. */
const TEMPLATE_NAME = "Madison AI – Newsletter";

interface Step {
  id: string;
  /** Where on the screen to look. */
  where: string;
  action: ReactNode;
  note?: ReactNode;
}

interface Part {
  id: string;
  title: string;
  summary: string;
  steps: Step[];
}

/** Something to click, or a value to pick, exactly as HubSpot words it. */
function Ui({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-primary">{children}</strong>;
}

function buildParts(subject: string, copyButton: ReactNode): Part[] {
  return [
    {
      id: "copy",
      title: "Copy the email",
      summary: "On this page",
      steps: [
        {
          id: "check",
          where: "First tab on this page",
          action: "Check the design and read the copy through once more.",
          note: "Finish the words here. They can't be typed over in HubSpot's email editor.",
        },
        {
          id: "copy",
          where: "Right here",
          action: (
            <>
              Click <Ui>Copy HTML for HubSpot</Ui>. The whole email is now on your clipboard.
              <span className="mt-3 block">{copyButton}</span>
            </>
          ),
          note: "Don't copy anything else until you've pasted it in part 3.",
        },
      ],
    },
    {
      id: "template",
      title: "Make a new template file",
      summary: "HubSpot: Content > Design Manager",
      steps: [
        {
          id: "open",
          where: "HubSpot's main menu",
          action: (
            <>
              Log in to HubSpot. Click <Ui>More</Ui>, then <Ui>Content</Ui>, then{" "}
              <Ui>Design Manager</Ui>.
            </>
          ),
          note: "If you don't see More, go straight to Content.",
        },
        {
          id: "new-file",
          where: "Left column, at the top",
          action: (
            <>
              Click <Ui>File</Ui>, then <Ui>New file</Ui>.
            </>
          ),
        },
        {
          id: "kind",
          where: "Pop-up window",
          action: (
            <>
              Open the menu <Ui>What would you like to build today?</Ui> and pick{" "}
              <Ui>HTML + HubL</Ui>.
            </>
          ),
          note: "If a Next button shows, click it.",
        },
        {
          id: "type",
          where: "Same window",
          action: (
            <>
              Under <Ui>What are you building?</Ui> pick <Ui>Template</Ui>. Then open{" "}
              <Ui>Template type</Ui> and pick <Ui>Email</Ui>.
            </>
          ),
        },
        {
          id: "name",
          where: "Same window",
          action: (
            <>
              In <Ui>File name</Ui>, type a name with the month in it, such as
              newsletter-january-2027. Click <Ui>Create</Ui>.
            </>
          ),
          note: "Make a new file for every newsletter. Pasting over an old one also changes the emails already made from it.",
        },
      ],
    },
    {
      id: "paste",
      title: "Paste the email and publish the template",
      summary: "HubSpot: Design Manager",
      steps: [
        {
          id: "clear",
          where: "Code area, in the middle",
          action: (
            <>
              Your new file opens with some starter code in it. Click anywhere in that code, press{" "}
              <Ui>Cmd + A</Ui> on a Mac or <Ui>Ctrl + A</Ui> on Windows, then press{" "}
              <Ui>Delete</Ui>. The area should now be empty.
            </>
          ),
        },
        {
          id: "paste",
          where: "Same area",
          action: (
            <>
              Press <Ui>Cmd + V</Ui> on a Mac or <Ui>Ctrl + V</Ui> on Windows to paste.
            </>
          ),
          note: "Scroll to the top. The second line should say “templateType: email”.",
        },
        {
          id: "look",
          where: "Top left of the code area",
          action: (
            <>
              Turn on <Ui>Show output</Ui>. The newsletter appears on the right.
            </>
          ),
        },
        {
          id: "publish",
          where: "Top right",
          action: (
            <>
              Click <Ui>Publish changes</Ui>.
            </>
          ),
          note: "This only saves the template so you can use it. Nothing is sent to anyone.",
        },
      ],
    },
    {
      id: "email",
      title: "Create the email",
      summary: "HubSpot: Marketing > Email",
      steps: [
        {
          id: "open",
          where: "HubSpot's main menu",
          action: (
            <>
              Click <Ui>More</Ui>, then <Ui>Marketing</Ui>, then <Ui>Email</Ui>.
            </>
          ),
        },
        {
          id: "create",
          where: "Top right",
          action: (
            <>
              Click <Ui>Create email</Ui>. In the panel that opens on the right, pick{" "}
              <Ui>Regular</Ui>.
            </>
          ),
        },
        {
          id: "pick",
          where: "Left menu",
          action: (
            <>
              Click <Ui>All templates</Ui> and find <Ui>{TEMPLATE_NAME}</Ui>. Move your mouse over
              it and click <Ui>Choose template</Ui>.
            </>
          ),
          note: "Every newsletter has this same name in the list. If you see more than one, choose one and check the headline. If it's an older issue, go back and choose another.",
        },
      ],
    },
    {
      id: "details",
      title: "Fill in the subject, sender and recipients",
      summary: "HubSpot: the email editor",
      steps: [
        {
          id: "subject",
          where: "Top of the email",
          action: (
            <>
              Click the box at the top that shows the sender and subject. In{" "}
              <Ui>Subject line</Ui>, enter the subject
              {subject ? (
                <>
                  . Yours is:
                  <span className="mt-3 block rounded-md bg-panel px-4 py-3 text-primary select-all">
                    {subject}
                  </span>
                </>
              ) : (
                " you want readers to see."
              )}
            </>
          ),
        },
        {
          id: "preview-text",
          where: "Same panel",
          action: (
            <>
              Leave <Ui>Preview text</Ui> empty. Your preview line is already inside the email.
            </>
          ),
        },
        {
          id: "from",
          where: "Same panel",
          action: (
            <>
              Pick the sender in <Ui>From name</Ui> and <Ui>From address</Ui>.
            </>
          ),
        },
        {
          id: "internal-name",
          where: "Left edge, setup icon",
          action: (
            <>
              In <Ui>Internal email name</Ui>, type something you'll recognize later. Readers never
              see it.
            </>
          ),
        },
        {
          id: "recipients",
          where: "Left edge, send icon",
          action: (
            <>
              Pick the <Ui>Subscription type</Ui>. Then tick your list under <Ui>Send to</Ui>, and
              anyone to leave out under <Ui>Don't send to</Ui>.
            </>
          ),
        },
      ],
    },
    {
      id: "test",
      title: "Send yourself a test",
      summary: "HubSpot: the email editor",
      steps: [
        {
          id: "send-test",
          where: "Top of the editor",
          action: (
            <>
              Click <Ui>Preview & test</Ui>, then <Ui>Send test email</Ui>.
            </>
          ),
        },
        {
          id: "who",
          where: "Panel on the right",
          action: (
            <>
              Pick yourself in <Ui>Send test to</Ui> and click <Ui>Send</Ui>.
            </>
          ),
          note: "It arrives from noreply@hubspot.com as “Marketing Email Preview Send”. That's normal: the real one uses the sender you picked.",
        },
        {
          id: "check",
          where: "Your inbox",
          action:
            "Open it on a computer and on a phone. Check that the images load, click every button and link, and look for the company address and Unsubscribe at the bottom.",
        },
      ],
    },
    {
      id: "send",
      title: "Send or schedule it",
      summary: "HubSpot: the email editor",
      steps: [
        {
          id: "when",
          where: "Left edge, schedule icon",
          action: (
            <>
              Pick <Ui>Send now</Ui>, or <Ui>Schedule for later</Ui> with a date, a time and a time
              zone.
            </>
          ),
        },
        {
          id: "review",
          where: "Top right",
          action: (
            <>
              Click <Ui>Review and send</Ui> or <Ui>Review and schedule</Ui>. Fix anything listed
              under <Ui>Required fields</Ui>. Warnings and suggestions won't stop you.
            </>
          ),
        },
        {
          id: "send",
          where: "Review window",
          action: (
            <>
              Check the number of recipients and the send time. Then click <Ui>Send</Ui> or{" "}
              <Ui>Schedule</Ui>.
            </>
          ),
          note: "This is the step that reaches your readers. A sent email can't be taken back.",
        },
      ],
    },
  ];
}

const PROBLEMS: { id: string; question: string; answer: ReactNode }[] = [
  {
    id: "typo",
    question: "I spotted a mistake after creating the email",
    answer: (
      <>
        Fix it on this page and copy the HTML again. In the HubSpot email, click the{" "}
        <Ui>template design</Ui> icon on the left edge, then <Ui>Actions</Ui>, then{" "}
        <Ui>Edit this template</Ui>. Choose <Ui>Edit this template</Ui> again in the pop-up. Then
        repeat part 3, and send yourself a new test. This only works before the email is sent.
      </>
    ),
  },
  {
    id: "no-menu",
    question: "I can't see Design Manager, or can't create a file",
    answer: (
      <>
        Your HubSpot user needs the <Ui>Design tools</Ui> permission, and the account needs
        Marketing Hub Professional or Enterprise. Ask whoever manages your HubSpot account.
      </>
    ),
  },
  {
    id: "no-publish",
    question: "HubSpot shows an error when I click Publish changes",
    answer: (
      <>
        Usually part of the starter code is still there, or part of the email is missing. Empty the
        code area, copy the HTML again and paste it. If the error stays, click{" "}
        <Ui>Show details</Ui> at the bottom left and send that message to whoever looks after this
        page.
      </>
    ),
  },
  {
    id: "not-listed",
    question: "My template isn't in the list when I create the email",
    answer: (
      <>
        Go back to <Ui>Design Manager</Ui>, open your file and click <Ui>Publish changes</Ui>. Then
        check that the second line of the code says “templateType: email”.
      </>
    ),
  },
  {
    id: "address",
    question: "The company address at the bottom is wrong or empty",
    answer: (
      <>
        HubSpot fills it in from its own settings. Click the <Ui>settings</Ui> icon in the top bar,
        then <Ui>Marketing</Ui> and <Ui>Email</Ui> on the left. Find <Ui>Footer addresses</Ui> and
        edit the address there. You need the Website settings permission.
      </>
    ),
  },
  {
    id: "no-send",
    question: "I can't click Send",
    answer: (
      <>
        Look under <Ui>Required fields</Ui> first. If nothing is listed, your user needs permission
        to publish marketing emails.
      </>
    ),
  },
];

function PartCard({ part, number }: { part: Part; number: number }) {
  return (
    <li
      id={`hubspot-${part.id}`}
      className="scroll-mt-6 rounded-lg border border-default bg-surface p-card shadow-sm sm:p-8"
    >
      <p className="text-sm text-secondary">
        Part {number} · {part.summary}
      </p>
      <h3 className="mt-1 font-serif text-2xl font-medium">{part.title}</h3>
      <ol className="mt-6 divide-y divide-[hsl(var(--border-default)/0.6)]">
        {part.steps.map((step, i) => (
          <li key={step.id} className="flex gap-4 py-5 first:pt-0 last:pb-0">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-sm font-semibold text-brand-accent"
            >
              {i + 1}
            </span>
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-medium text-brand-accent">{step.where}</p>
              <div className="leading-relaxed text-primary">{step.action}</div>
              {step.note ? <p className="text-sm text-secondary">{step.note}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    </li>
  );
}

/** Step-by-step directions for sending the newsletter from HubSpot. */
export function HubSpotGuide({
  subject,
  copyButton,
}: {
  subject: string;
  copyButton: ReactNode;
}) {
  const parts = buildParts(subject.trim(), copyButton);
  return (
    <div className="grid items-start gap-8 lg:grid-cols-4">
      <nav aria-label="Parts of this guide" className="lg:sticky lg:top-6">
        <p className="mb-3 text-sm font-medium text-primary">The seven parts</p>
        <ol className="space-y-1">
          {parts.map((part, i) => (
            <li key={part.id}>
              <a
                href={`#hubspot-${part.id}`}
                className="flex gap-inline rounded-md px-3 py-2 text-sm text-secondary transition-colors hover:bg-hover hover:text-primary focus-visible:ring-[length:var(--ring-width)] focus-visible:ring-brand focus-visible:outline-none"
              >
                <span aria-hidden="true">{i + 1}.</span>
                {part.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="max-w-3xl space-y-6 lg:col-span-3">
        <div className="space-y-3">
          <h2 className="font-serif text-3xl font-medium">Send it from HubSpot</h2>
          <p className="text-secondary">
            Follow the parts in order. The blue line above each step tells you where to look, and
            the words in bold are what to click.
          </p>
          <Button asChild variant="outline">
            <a href="https://app.hubspot.com/" target="_blank" rel="noreferrer">
              Open HubSpot
              <ExternalLink />
            </a>
          </Button>
        </div>

        <Alert role="note">
          <AlertTitle>Before you start</AlertTitle>
          <AlertDescription>
            Your HubSpot account needs Marketing Hub Professional or Enterprise. Your own user needs
            two permissions: Design tools, and publishing marketing emails. A Super Admin can switch
            them on.
          </AlertDescription>
        </Alert>

        <ol className="space-y-6">
          {parts.map((part, i) => (
            <PartCard key={part.id} part={part} number={i + 1} />
          ))}
        </ol>

        <section className="space-y-4 pt-6">
          <h3 className="font-serif text-2xl font-medium">If something goes wrong</h3>
          <div className="overflow-hidden rounded-lg border border-default bg-surface shadow-sm">
            <Accordion type="multiple">
              {PROBLEMS.map(({ id, question, answer }) => (
                <AccordionItem key={id} value={id}>
                  <AccordionTrigger>{question}</AccordionTrigger>
                  <AccordionContent>{answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <div className="space-y-2 text-sm text-secondary">
          <p>
            Checked against HubSpot's help pages on {CHECKED_ON}. HubSpot moves its buttons now and
            then, so a name may differ slightly on your screen.
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {SOURCES.map(({ label, url }) => (
              <li key={url}>
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-brand-accent underline underline-offset-4"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
