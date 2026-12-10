import type { NewsletterContent } from "./template";

/**
 * The AI In Action recap newsletter, word for word as it was sent. It is the
 * newsletter builder's example and the content of the redesign proposal page.
 */
export const AI_IN_ACTION_RECAP: NewsletterContent = {
  subject: "AI In Action Recap: How 3 Cities are AI-Powering their 311 Service & Operations",
  preheader: "Three practical 311 use cases, plus what’s new in Madison",
  hero: {
    tagline: "Powering Local Governments",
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
    buttonLabel: "Full Session Recap →",
    buttonUrl: "https://madisonai.com/ai-powering-services-threefold/",
    partnerLabel: "Threefold AI | www.threefold.ai",
    partnerUrl: "https://www.threefold.ai",
  },
  upNext: {
    show: true,
    label: "Up Next",
    month: "Nov",
    day: "19",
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
    when: "Thu, November 19 -\n10:00am PT | 1:00pm ET",
    buttonLabel: "Grab calendar invitation",
    buttonUrl: "https://madisonai.com/foia-peer-share-invite_2/",
  },
  features: {
    show: true,
    label: "Now You Can",
    heading: "Features that make your workday better.",
    items: [
      {
        icon: "search",
        lead: "Search your chat history.",
        body: "Find past work without scrolling. Search covers conversation titles and the full text of your messages. Each result shows how often your term appears, highlighted in context, so you know which conversation to open.",
      },
      {
        icon: "table",
        lead: "Export your tables to Excel.",
        body: "Turn every table in a conversation, from permit lists to budget comparisons, into one Excel workbook. No more copying table by table. Each export also lists the documents Madison cited, once each and linked to the source, so your work is easy to verify and share.",
      },
      {
        icon: "paperclip",
        lead: "Smoother work with your own attached files.",
        body: "Ask follow-up questions about an attached file without re-attaching it. Madison reads more of each spreadsheet, skips hidden columns, and shows totals, dates, and percentages the way they appear in Excel. Paste several screenshots and each one stays its own image.",
      },
    ],
  },
  family: {
    show: true,
    label: "Part of the Madison AI Family",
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
    buttonLabel: "Let's meet up →",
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
  subject: "",
  preheader: "",
  hero: {
    tagline: "Powering Local Governments",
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
    month: "",
    day: "",
    title: "",
    body: "",
    bullets: [],
    whenLabel: "When",
    when: "",
    buttonLabel: "",
    buttonUrl: "",
  },
  features: {
    show: true,
    label: "Now You Can",
    heading: "",
    items: [{ icon: "sparkles", lead: "", body: "" }],
  },
  family: { show: true, label: "Part of the Madison AI Family" },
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
