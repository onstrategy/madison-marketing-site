import { CLIENT_PRESETS } from "./clients";
import { NEW_CLIENTS_HEADING, type NewsletterContent } from "./core";

/**
 * The AI In Action recap newsletter: the copy that was sent, minus the feature
 * news (feature drops go out on their own) and with newly signed clients in
 * place of the general customer seals. It is the newsletter builder's example
 * and the content of the redesign proposal page.
 */
export const AI_IN_ACTION_RECAP: NewsletterContent = {
  design: "simple",
  subject: "AI In Action Recap: How 3 Cities are AI-Powering their 311 Service & Operations",
  preheader: "Three practical 311 use cases, plus what’s coming up next",
  hero: {
    kicker: "Did you miss last week's AI In Action? Recap below.",
    eyebrow: "From AI In Action on 11/5",
    title: "How 3 Cities are AI-Powering their **311** Service & Operations",
    intro:
      "New AI tools are everywhere, and each one promises to give staff time back. The real test is whether a tool delivers on that promise once it’s running in your agency. Ido Ivry, CEO of Threefold, joined Erica Olsen, CEO of Madison AI, to walk through three agencies where AI passed that test. Here’s what leaders can take from it.",
    imageUrl: "https://madisonai.com/email-r7m2xq/cover-311-recap.jpg",
    imageAlt: "How 3 Cities are AI-Powering their 311 Service & Operations, with Erica Olsen and Ido Ivry",
    imageLink: "https://madisonai.com/ai-powering-services-threefold/",
  },
  takeaways: {
    show: true,
    items: [
      {
        lead: "Find the bottleneck first.",
        body: "Time disappears between systems: re-keyed tickets, status chasing, and manual spreadsheets. Aim AI there.",
      },
      {
        lead: "Connect what you already have.",
        body: "One mid-size city linked its ticketing, code enforcement, and asset management systems. Handling a ticket dropped **from 20 to 25 minutes to about two.**",
      },
      {
        lead: "Fix the workflow before you add AI.",
        body: "A village of 5,000 combined special pickups into one flow: request, payment, scheduling, and day-of reminders.",
      },
      {
        lead: "Start where it hurts and the fix is simple.",
        body: "One city’s social services team lost its receptionist. AI now answers calls and sorts them by urgency, which **saves 25 to 30 staff hours a month.**",
      },
      {
        lead: "Treat AI as an enterprise investment.",
        body: "Every agency runs differently, so effective AI takes configuration and close work with your team. Choose a partner ready to provide that level of service.",
      },
    ],
  },
  recap: {
    show: true,
    buttonLabel: "Full Session Recap",
    buttonUrl: "https://madisonai.com/ai-powering-services-threefold/",
    partnerLabel: "Threefold AI | www.threefold.ai",
    partnerUrl: "https://www.threefold.ai",
  },
  upNext: {
    show: true,
    label: "Up Next",
    title: "AI In Action | Records Request & Transparency Portal",
    body: "A resident asks for every email about the new park. That one request can run past 3,000 records, with a statutory clock already ticking. Now picture that resident finding the answer on your website, source documents attached, before a request ever lands in your inbox. **Let residents find it first. Fulfill the rest with the team you have.**",
    bullets: [
      {
        lead: "Divert up to **50%** of requests.",
        body: "Residents ask in plain language on your transparency portal and get cited answers with links to records you've already published. You decide what's public.",
      },
      {
        lead: "No dead ends for residents.",
        body: "If the answer isn't public yet, the same conversation becomes a formal request. Nothing to re-enter, nothing lost.",
      },
    ],
    whenLabel: "When",
    when: "Thu, November 19 - 10:00am PT | 1:00pm ET",
    buttonLabel: "Grab calendar invitation",
    buttonUrl: "https://madisonai.com/foia-peer-share-invite_2/",
  },
  newClients: {
    show: true,
    heading: NEW_CLIENTS_HEADING,
    items: ["Village of DeForest, WI", "City of Centerville, OH", "City of Newark, CA"].flatMap(
      (name) => CLIENT_PRESETS.filter((client) => client.name === name),
    ),
  },
  events: {
    show: true,
    heading: "Where to Find Us",
    items: [
      { date: "Nov 8-10", name: "GOVIT Leadership Summit & Symposium", place: "Bloomington, MN" },
      { date: "Nov 11-13", name: "Texas Municipal League Conference", place: "San Antonio, TX" },
      { date: "Nov 30-Dec 4", name: "CCBSA Conference", place: "Chula Vista, CA" },
    ],
    connectLine: "If you're there too, let's connect.",
    buttonLabel: "Let's meet up",
    buttonUrl: "mailto:kendal@madisonai.com",
  },
  footer: {
    tagline: "Purpose-built AI for local government",
    contactLabel: "Questions or feedback",
    contactEmail: "hello@madisonai.com",
  },
};

/** A blank newsletter: the same sections, ready to fill in. */
export const BLANK_NEWSLETTER: NewsletterContent = {
  design: "simple",
  subject: "",
  preheader: "",
  hero: {
    kicker: "",
    eyebrow: "",
    title: "",
    intro: "",
    imageUrl: "",
    imageAlt: "",
    imageLink: "",
  },
  takeaways: { show: true, items: [{ lead: "", body: "" }] },
  recap: { show: true, buttonLabel: "", buttonUrl: "", partnerLabel: "", partnerUrl: "" },
  upNext: {
    show: true,
    label: "Up Next",
    title: "",
    body: "",
    bullets: [],
    whenLabel: "When",
    when: "",
    buttonLabel: "",
    buttonUrl: "",
  },
  newClients: {
    show: true,
    heading: NEW_CLIENTS_HEADING,
    items: [{ name: "", logoUrl: "", url: "" }],
  },
  events: {
    show: true,
    heading: "Where to Find Us",
    items: [{ date: "", name: "", place: "" }],
    connectLine: "",
    buttonLabel: "",
    buttonUrl: "",
  },
  footer: {
    tagline: "Purpose-built AI for local government",
    contactLabel: "Questions or feedback",
    contactEmail: "hello@madisonai.com",
  },
};
