// Editable site content: the shape, the defaults (the original copy), the
// editor's field layout, and a normaliser that validates anything saved.
// Safe to import from both server and client code (no database access here).

export type Phase = { num: string; title: string; time: string; strong: string };
export type Reason = { num: string; title: string; body: string };
export type Feature = { title: string; body: string };
export type TablePackage = { price: string; drinks: string; mixers: string };
export type Sponsor = { name: string; logoUrl: string; link: string };

export type SiteContent = {
  teaser: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    title: string;
    titleAccent: string;
    tagline: string;
    month: string;
    motto: string;
    intro: string;
    flyerUrl: string;
    flyerAlt: string;
    countdownTo: string;
    countdownLabel: string;
    formHeading: string;
    formIntro: string;
    buttonLabel: string;
    success: string;
    recapHeading: string;
    recapBody: string;
    recapLabel: string;
  };
  meta: { title: string; description: string };
  nav: { brandMark: string; brandName: string; brandSub: string; ctaLabel: string };
  hero: {
    eyebrow: string;
    logoUrl: string;
    logoAlt: string;
    backgroundUrl: string;
    subtitle: string;
    subtitleScript: string;
    line: string;
    date: string;
    time: string;
    location: string;
    primaryCta: string;
    secondaryCta: string;
    marquee: string;
  };
  arc: { heading: string; intro: string; phases: Phase[] };
  why: { heading: string; intro: string; reasons: Reason[] };
  about: {
    eyebrow: string;
    heading: string;
    headingScript: string;
    body: string;
    imageUrl: string;
    imageAlt: string;
    tagSmall: string;
    tagStrong: string;
  };
  features: { heading: string; intro: string; items: Feature[] };
  rsvp: { heading: string; intro: string; buttonLabel: string; note: string; success: string };
  save: {
    eyebrow: string;
    heading: string;
    headingScript: string;
    body: string;
    imageUrl: string;
    imageAlt: string;
    tagSmall: string;
    tagStrong: string;
  };
  vip: { heading: string; intro: string; buttonLabel: string; note: string; success: string };
  packages: {
    eyebrow: string;
    heading: string;
    headingScript: string;
    intro: string;
    currency: string;
    bookLabel: string;
    phoneLabel: string;
    phones: string;
    ballersName: string;
    ballers: TablePackage[];
    kingsName: string;
    kings: TablePackage[];
    queensName: string;
    queens: TablePackage[];
  };
  details: {
    eyebrow: string;
    heading: string;
    headingScript: string;
    body: string;
    date: string;
    dateHint: string;
    time: string;
    timeHint: string;
    location: string;
    locationHint: string;
  };
  contact: { heading: string; intro: string; buttonLabel: string; success: string };
  sponsors: {
    eyebrow: string;
    heading: string;
    headingScript: string;
    poweredLabel: string;
    powered: Sponsor[];
    supportedLabel: string;
    supported: Sponsor[];
    partnersLabel: string;
    partners: Sponsor[];
  };
  footer: {
    heading: string;
    headingScript: string;
    intro: string;
    instagram: string;
    facebook: string;
    x: string;
    tiktok: string;
    copyright: string;
    hashtag: string;
  };
};

export const DEFAULT_CONTENT: SiteContent = {
  teaser: {
    metaTitle: "The Motherland Experience — Sunset Jams · Ghana Month, March 2027",
    metaDescription:
      "Sunset Jams presents The Motherland Experience: Accra comes alive this Ghana Month, March 2027. Where culture meets the sound. Join the list to be first when tickets and merch drop.",
    eyebrow: "Sunset Jams presents",
    title: "The Motherland",
    titleAccent: "Experience",
    tagline: "Accra comes alive",
    month: "Ghana Month · March 2027",
    motto: "Where culture meets the sound",
    intro:
      "Vol. 2 is a celebration of home — the rhythm, the cloth, the food and the people. Tickets and merch bundles drop soon, and the list hears first.",
    flyerUrl: "/flyers/motherland-teaser.jpg",
    flyerAlt:
      "Sunset Jams presents The Motherland Experience — Accra Comes Alive — Ghana Month, March 2027 — Where culture meets the sound — Coming soon",
    countdownTo: "2027-03-01T00:00",
    countdownLabel: "Until Ghana Month kicks off",
    formHeading: "Be first when tickets drop",
    formIntro: "Early Bird tickets and ticket + merch bundles go to this list first. No spam — just the drop.",
    buttonLabel: "Notify me",
    success: "You’re on the list! We’ll message you the moment tickets drop.",
    recapHeading: "Missed Vol. 1?",
    recapBody: "The Homecoming took over Mary Villas Event Centre on 6 December 2026. Watch the videos and see the photos.",
    recapLabel: "Relive The Homecoming",
  },
  meta: {
    title: "Sunset Jams Vol. 1 — The Homecoming",
    description:
      "Sunset Jams Vol. 1: The Homecoming — JamGrove Entertainment's all-new open-air experience. Sunday, 6 December 2026, 1:00 PM till late, Mary Villas Event Centre, Accra. RSVP free.",
  },
  nav: {
    brandMark: "JG",
    brandName: "JAMGROVE ENTERTAINMENT",
    brandSub: "Sunset Jams · Vol. 1",
    ctaLabel: "RSVP free",
  },
  hero: {
    eyebrow: "JamGrove Entertainment presents · The all-new open-air experience",
    logoUrl: "/logo.png",
    logoAlt: "Sunset Jams — where sunset meets the sound",
    backgroundUrl: "/hero-bg.jpg",
    subtitle: "Volume 1",
    subtitleScript: "— The Homecoming",
    line: "Back to the roots. Back to the vibes. A day-to-night open-air experience of music, food and community, right here in Accra.",
    date: "Sun, 06 Dec 2026",
    time: "1:00 PM till late",
    location: "Mary Villas Event Centre",
    primaryCta: "RSVP — it’s free",
    secondaryCta: "Reserve a VIP table",
    marquee: "Music, Food, Vibes, Community",
  },
  arc: {
    heading: "The arc of the day",
    intro: "One ticket stub, four phases. Doors open in daylight and the night finds its own way from there.",
    phases: [
      { num: "PHASE 01", title: "Arrive", time: "Doors", strong: "1:00 PM" },
      { num: "PHASE 02", title: "Gold Hour", time: "Sun dips, sound builds", strong: "" },
      { num: "PHASE 03", title: "After Dark", time: "The main sets land", strong: "" },
      { num: "PHASE 04", title: "Encore", time: "Runs", strong: "till late" },
    ],
  },
  why: {
    heading: "Why Sunset Jams?",
    intro: "Plenty of parties happen in Accra on a Sunday. Here’s what makes this one worth clearing your afternoon for.",
    reasons: [
      {
        num: "01",
        title: "It's a homecoming",
        body: "Volume 1 brings JamGrove back to the open-air format that started it all — back to the roots, back to the vibes, back to the people who've been asking for it.",
      },
      {
        num: "02",
        title: "It's built for the whole day",
        body: "This isn't a two-hour set. Doors open at 1PM and the day moves with the sun — through gold hour, into the night, and however far past that it wants to go.",
      },
      {
        num: "03",
        title: "It's the first of something new",
        body: "Volume 1 means there's a Volume 2 coming. Show up for this one and you're part of the story from the start, not catching up later.",
      },
      {
        num: "04",
        title: "It's about who's in the room",
        body: "Good food and good drinks are a given. What makes it Sunset Jams is the crowd — the kind of energy that turns strangers into your new plug.",
      },
    ],
  },
  about: {
    eyebrow: "You are invited",
    heading: "Where sunset",
    headingScript: "meets the sound.",
    body: "Sunset Jams Vol. 1: The Homecoming is JamGrove Entertainment’s all-new open-air experience — a full day-to-night gathering built around good music, delicious food, great people and energy that doesn’t quit.\n\nIt’s a homecoming in the truest sense: back to the roots, back to the vibes, back to the community that made the sound worth chasing in the first place.",
    imageUrl: "/hero-poster.jpg",
    imageAlt: "Sunset Jams official flyer",
    tagSmall: "Official flyer",
    tagStrong: "#SUNSETJAMS",
  },
  features: {
    heading: "What’s waiting for you",
    intro: "Three things Sunset Jams never runs short on.",
    items: [
      { title: "Delicious food", body: "Tasty bites all day, from the first plate at 1PM to whatever you're craving after dark." },
      { title: "Refreshing drinks", body: "Cold drinks, strong vibes — the bar keeps pace with the sun going down and the set going up." },
      { title: "Amazing energy", body: "Great people, great memories — the kind of room that turns strangers into your new plug." },
    ],
  },
  rsvp: {
    heading: "RSVP — it’s free",
    intro: "Let us know you’re coming so we can plan the day around you. No ticket, no charge.",
    buttonLabel: "Confirm my RSVP",
    note: "We’ll never share your info or spam you.",
    success: "You’re on the list! Screenshot this or watch @sunsetjamsgh for updates before 6 December.",
  },
  save: {
    eyebrow: "Save it, share it",
    heading: "Where sunset",
    headingScript: "meets the sound.",
    body: "Screenshot the flyer, drop it in your group chat, tag whoever’s coming with you. The venue is set — Mary Villas Event Centre — and the date is locked: Sunday, 6 December, from 1PM till late.",
    imageUrl: "/flyers/homecoming-story.jpg",
    imageAlt: "Sunset Jams Vol. 1 — The Homecoming Edition flyer: Sunday 6th December, Mary Villas Event Centre, Accra",
    tagSmall: "Homecoming edition",
    tagStrong: "JamGrove",
  },
  vip: {
    heading: "VIP tables & vendor spots",
    intro: "Want a reserved table, or a stall at Sunset Jams? Tell us what you need and we’ll follow up.",
    buttonLabel: "Send request",
    note: "This isn’t a payment — it’s a request. We’ll confirm details with you directly.",
    success: "Request received. We’ll reach out on the contact details you gave us to confirm availability.",
  },
  packages: {
    eyebrow: "Table packages",
    heading: "Pick your table.",
    headingScript: "Own the night.",
    intro: "Three tiers, bottles and mixers included. Tap a package to request it and we’ll call to confirm.",
    currency: "",
    bookLabel: "Book this table",
    phoneLabel: "For enquiries & bookings",
    phones: "057 208 0475 / 054 634 5449",
    ballersName: "Sunset Ballers",
    ballers: [
      { price: "5K", drinks: "Hennessy VS 1\nChampagne VDV 4", mixers: "Coke 5 | Red Bull 5 | Water 5" },
      { price: "7K", drinks: "Hennessy VSOP 1\nChampagne VDV 5", mixers: "Coke 5 | Red Bull 5 | Water 5" },
      { price: "10K", drinks: "Casamigos 1\nHennessy VSOP 1\nMoët 1", mixers: "Coke 5 | Red Bull 5 | Water 5" },
      { price: "15K", drinks: "Hennessy VSOP 2\nMoët 1\nBelaire 2\nCasamigos 1", mixers: "Coke 5 | Red Bull 5 | Water 5" },
      { price: "20K", drinks: "Azul 1\nMoët 1\nHennessy VSOP 2\nBelaire 2", mixers: "Coke 5 | Red Bull 5 | Water 5" },
    ],
    kingsName: "Sunset Kings",
    kings: [
      { price: "1K", drinks: "Red Label 1\nVDV Champagne 1", mixers: "Coke 1 | Red Bull 1 | Water 1" },
      { price: "2K", drinks: "Black Label 1\nChampagne 2", mixers: "Coke 2 | Red Bull 2 | Water 2" },
      { price: "3K", drinks: "Hennessy VS 1\nChampagne 2", mixers: "Coke 3 | Red Bull 3 | Water 3" },
    ],
    queensName: "Sunset Queens",
    queens: [
      { price: "1K", drinks: "VDV Champagne 1\nXXL Wine 1", mixers: "Coke 1 | Red Bull 1 | Water 1" },
      { price: "2K", drinks: "VDV Champagne 2\nXXL Wine 2", mixers: "Coke 2 | Red Bull 2 | Water 2" },
      { price: "3K", drinks: "VDV Champagne 3\nXXL Wine 3", mixers: "Coke 3 | Red Bull 3 | Water 3" },
    ],
  },
  details: {
    eyebrow: "The details",
    heading: "Save the date.",
    headingScript: "Venue confirmed.",
    body: "Sunset Jams Vol. 1 lands at Mary Villas Event Centre. Follow @sunsetjamsgh for directions, lineup and everything else before the 6th.",
    date: "Sunday, 06 December 2026",
    dateHint: "Mark it — this is a one-day event",
    time: "1:00 PM until late",
    timeHint: "Come for the sunset, stay well past it",
    location: "Mary Villas Event Centre",
    locationHint: "Accra, Ghana",
  },
  contact: {
    heading: "Get in touch",
    intro: "Press, collabs, or just a question — drop us a line and we’ll get back to you.",
    buttonLabel: "Send message",
    success: "Message sent — thanks! We’ll reply as soon as we can.",
  },
  sponsors: {
    eyebrow: "Sponsors & partners",
    heading: "Brought to you",
    headingScript: "by the best.",
    poweredLabel: "Powered by",
    powered: [{ name: "Veuve du Vernay", logoUrl: "/sponsors/veuve-du-vernay.webp", link: "" }],
    supportedLabel: "Supported by",
    supported: [{ name: "Hennessy", logoUrl: "/sponsors/hennessy.webp", link: "" }],
    partnersLabel: "Our partners",
    partners: [
      { name: "Africa Fitness Honors", logoUrl: "/sponsors/africa-fitness-honors.webp", link: "" },
      { name: "Monin", logoUrl: "/sponsors/monin.webp", link: "" },
      { name: "Billz Official", logoUrl: "/sponsors/billz-official.webp", link: "" },
      { name: "Ascorbic Concepts", logoUrl: "/sponsors/ascorbic-concepts.webp", link: "" },
      { name: "Wild Nite", logoUrl: "/sponsors/wild-nite.webp", link: "" },
      { name: "XXL", logoUrl: "/sponsors/xxl.webp", link: "" },
      { name: "BOSS gh Natural Mineral Water", logoUrl: "/sponsors/boss-gh.webp", link: "" },
    ],
  },
  footer: {
    heading: "Follow for",
    headingScript: "updates.",
    intro: "Lineup, directions and everything else lands on these first.",
    instagram: "https://instagram.com/sunsetjamsgh",
    facebook: "https://facebook.com/sunsetjamsgh",
    x: "https://x.com/sunsetjamsgh",
    tiktok: "https://tiktok.com/@sunsetjamsgh",
    copyright: "© 2026 JamGrove Entertainment · Sunset Jams Vol. 1",
    hashtag: "#SUNSETJAMS",
  },
};

// ---------- Editor layout ----------

export type TextField = { key: string; label: string; kind: "text" | "textarea" | "url" | "image"; hint?: string };
export type ListField = {
  key: string;
  label: string;
  kind: "list";
  itemLabel: string;
  fields: TextField[];
  max: number;
  hint?: string;
};
export type Field = TextField | ListField;
export type SectionSpec = { key: keyof SiteContent; title: string; description: string; fields: Field[] };

const IMAGE_HINT = "Upload an image, pick one you uploaded before, or paste a link.";

const t = (key: string, label: string, hint?: string): TextField => ({ key, label, kind: "text", hint });
const ta = (key: string, label: string, hint?: string): TextField => ({ key, label, kind: "textarea", hint });
const u = (key: string, label: string, hint?: string): TextField => ({ key, label, kind: "url", hint });
const im = (key: string, label: string): TextField => ({ key, label, kind: "image", hint: IMAGE_HINT });

export const SECTIONS: SectionSpec[] = [
  {
    key: "teaser",
    title: "Homepage — The Motherland Experience (Vol. 2 teaser)",
    description: "The Coming Soon homepage: wording, flyer, countdown and the ticket-drop sign-up form.",
    fields: [
      t("metaTitle", "Browser tab / Google title"),
      ta("metaDescription", "Google / link-preview description"),
      t("eyebrow", "Small line above the title"),
      t("title", "Title"),
      t("titleAccent", "Title (highlighted word)"),
      t("tagline", "Tagline"),
      t("month", "Month line"),
      t("motto", "Motto"),
      ta("intro", "Intro"),
      im("flyerUrl", "Flyer"),
      t("flyerAlt", "Flyer description (for screen readers)"),
      t("countdownTo", "Countdown to", "Date and time in Accra time, like 2027-03-14T14:00. Leave empty to hide the countdown."),
      t("countdownLabel", "Countdown caption"),
      t("formHeading", "Sign-up heading"),
      ta("formIntro", "Sign-up intro"),
      t("buttonLabel", "Sign-up button"),
      ta("success", "Message after signing up"),
      t("recapHeading", "Vol. 1 card heading"),
      ta("recapBody", "Vol. 1 card text"),
      t("recapLabel", "Vol. 1 card button"),
    ],
  },
  {
    key: "meta",
    title: "Search & sharing",
    description: "The browser-tab title and the summary Google and link previews show.",
    fields: [t("title", "Page title"), ta("description", "Description")],
  },
  {
    key: "nav",
    title: "Top navigation",
    description: "The bar pinned to the top of the page.",
    fields: [
      t("brandMark", "Logo initials"),
      t("brandName", "Brand name"),
      t("brandSub", "Brand subtitle"),
      t("ctaLabel", "Button label"),
    ],
  },
  {
    key: "hero",
    title: "Hero (top banner)",
    description: "The first thing visitors see.",
    fields: [
      t("eyebrow", "Small line above the logo"),
      im("logoUrl", "Logo image"),
      t("logoAlt", "Logo description (for screen readers)"),
      im("backgroundUrl", "Background image"),
      t("subtitle", "Subtitle"),
      t("subtitleScript", "Subtitle (handwritten part)"),
      ta("line", "Intro line"),
      t("date", "Date"),
      t("time", "Time"),
      t("location", "Location"),
      t("primaryCta", "Main button"),
      t("secondaryCta", "Second button"),
      t("marquee", "Scrolling words", "Separate words with commas."),
    ],
  },
  {
    key: "arc",
    title: "The arc of the day",
    description: "The four-phase timeline.",
    fields: [
      t("heading", "Heading"),
      ta("intro", "Intro"),
      {
        key: "phases",
        label: "Phases",
        kind: "list",
        itemLabel: "Phase",
        max: 8,
        fields: [t("num", "Label"), t("title", "Title"), t("time", "Time text"), t("strong", "Bold time text (optional)")],
      },
    ],
  },
  {
    key: "why",
    title: "Why Sunset Jams?",
    description: "The numbered reasons grid.",
    fields: [
      t("heading", "Heading"),
      ta("intro", "Intro"),
      {
        key: "reasons",
        label: "Reasons",
        kind: "list",
        itemLabel: "Reason",
        max: 8,
        fields: [t("num", "Number"), t("title", "Title"), ta("body", "Text")],
      },
    ],
  },
  {
    key: "about",
    title: "About / invitation",
    description: "Text beside the official flyer.",
    fields: [
      t("eyebrow", "Small label"),
      t("heading", "Heading"),
      t("headingScript", "Heading (handwritten part)"),
      ta("body", "Text", "Leave a blank line between paragraphs."),
      im("imageUrl", "Flyer image"),
      t("imageAlt", "Flyer description"),
      t("tagSmall", "Flyer caption (small)"),
      t("tagStrong", "Flyer caption (bold)"),
    ],
  },
  {
    key: "features",
    title: "What’s waiting for you",
    description: "The three feature cards. Icons stay in order: food, drink, people.",
    fields: [
      t("heading", "Heading"),
      ta("intro", "Intro"),
      {
        key: "items",
        label: "Cards",
        kind: "list",
        itemLabel: "Card",
        max: 6,
        fields: [t("title", "Title"), ta("body", "Text")],
      },
    ],
  },
  {
    key: "rsvp",
    title: "RSVP form",
    description: "Wording around the RSVP form.",
    fields: [
      t("heading", "Heading"),
      ta("intro", "Intro"),
      t("buttonLabel", "Button label"),
      t("note", "Note beside the button"),
      ta("success", "Message after submitting"),
    ],
  },
  {
    key: "save",
    title: "Save the date",
    description: "Text beside the second poster.",
    fields: [
      t("eyebrow", "Small label"),
      t("heading", "Heading"),
      t("headingScript", "Heading (handwritten part)"),
      ta("body", "Text", "Leave a blank line between paragraphs."),
      im("imageUrl", "Poster image"),
      t("imageAlt", "Poster description"),
      t("tagSmall", "Poster caption (small)"),
      t("tagStrong", "Poster caption (bold)"),
    ],
  },
  {
    key: "packages",
    title: "Table packages",
    description: "The three tiers of table packages and the enquiry phone numbers.",
    fields: [
      t("eyebrow", "Small label"),
      t("heading", "Heading"),
      t("headingScript", "Heading (handwritten part)"),
      ta("intro", "Intro"),
      t("currency", "Currency (optional)", "Shown before every price, e.g. GH₵. Leave empty to show prices exactly as typed."),
      t("bookLabel", "Book button label"),
      t("phoneLabel", "Phone strip label"),
      t("phones", "Phone numbers", "Separate numbers with / — each becomes a tap-to-call and WhatsApp link."),
      t("ballersName", "Tier 1 name (gold)"),
      { key: "ballers", label: "Tier 1 packages", kind: "list", itemLabel: "Package", max: 8,
        fields: [
          t("price", "Price", "e.g. 5K"),
          ta("drinks", "Bottles", "One per line, with the quantity at the end — e.g. Hennessy VS 1"),
          t("mixers", "Mixers", "Separate with | — e.g. Coke 5 | Red Bull 5 | Water 5"),
        ], },
      t("kingsName", "Tier 2 name (red)"),
      { key: "kings", label: "Tier 2 packages", kind: "list", itemLabel: "Package", max: 8,
        fields: [
          t("price", "Price", "e.g. 5K"),
          ta("drinks", "Bottles", "One per line, with the quantity at the end — e.g. Hennessy VS 1"),
          t("mixers", "Mixers", "Separate with | — e.g. Coke 5 | Red Bull 5 | Water 5"),
        ], },
      t("queensName", "Tier 3 name (pink)"),
      { key: "queens", label: "Tier 3 packages", kind: "list", itemLabel: "Package", max: 8,
        fields: [
          t("price", "Price", "e.g. 5K"),
          ta("drinks", "Bottles", "One per line, with the quantity at the end — e.g. Hennessy VS 1"),
          t("mixers", "Mixers", "Separate with | — e.g. Coke 5 | Red Bull 5 | Water 5"),
        ], },
    ],
  },
  {
    key: "vip",
    title: "VIP & vendor form",
    description: "Wording around the booking form.",
    fields: [
      t("heading", "Heading"),
      ta("intro", "Intro"),
      t("buttonLabel", "Button label"),
      t("note", "Note beside the button"),
      ta("success", "Message after submitting"),
    ],
  },
  {
    key: "details",
    title: "Event details",
    description: "Date, time and venue card.",
    fields: [
      t("eyebrow", "Small label"),
      t("heading", "Heading"),
      t("headingScript", "Heading (handwritten part)"),
      ta("body", "Text"),
      t("date", "Date"),
      t("dateHint", "Date note"),
      t("time", "Time"),
      t("timeHint", "Time note"),
      t("location", "Location"),
      t("locationHint", "Location note"),
    ],
  },
  {
    key: "contact",
    title: "Contact form",
    description: "Wording around the contact form.",
    fields: [t("heading", "Heading"), ta("intro", "Intro"), t("buttonLabel", "Button label"), ta("success", "Message after sending")],
  },
  {
    key: "sponsors",
    title: "Sponsors & partners",
    description: "Sponsor logos, grouped as on the flyer. Logos look best on a black background.",
    fields: [
      t("eyebrow", "Small label"),
      t("heading", "Heading"),
      t("headingScript", "Heading (handwritten part)"),
      t("poweredLabel", "Group 1 label"),
      { key: "powered", label: "Group 1 sponsors", kind: "list", itemLabel: "Sponsor", max: 4, fields: [t("name", "Name"), im("logoUrl", "Logo"), u("link", "Website link (optional)", "Makes the logo clickable.")] },
      t("supportedLabel", "Group 2 label"),
      { key: "supported", label: "Group 2 sponsors", kind: "list", itemLabel: "Sponsor", max: 4, fields: [t("name", "Name"), im("logoUrl", "Logo"), u("link", "Website link (optional)", "Makes the logo clickable.")] },
      t("partnersLabel", "Group 3 label"),
      { key: "partners", label: "Group 3 sponsors", kind: "list", itemLabel: "Sponsor", max: 16, fields: [t("name", "Name"), im("logoUrl", "Logo"), u("link", "Website link (optional)", "Makes the logo clickable.")] },
    ],
  },
  {
    key: "footer",
    title: "Footer",
    description: "Social links and the bottom line. Leave a link empty to hide that button.",
    fields: [
      t("heading", "Heading"),
      t("headingScript", "Heading (handwritten part)"),
      ta("intro", "Intro"),
      u("instagram", "Instagram link"),
      u("facebook", "Facebook link"),
      u("x", "X link"),
      u("tiktok", "TikTok link"),
      t("copyright", "Copyright line"),
      t("hashtag", "Hashtag"),
    ],
  },
];

// ---------- Validation ----------

const MAX_TEXT = 2000;

function cleanString(v: unknown, fallback: string): string {
  if (typeof v !== "string") return fallback;
  return v.slice(0, MAX_TEXT);
}

// Rebuilds `input` using `defaults` as the template: unknown keys are dropped,
// wrong types fall back to the default, and lists are capped in length.
function normalise(input: unknown, defaults: unknown, maxItems = 12): unknown {
  if (typeof defaults === "string") return cleanString(input, defaults);
  if (Array.isArray(defaults)) {
    if (!Array.isArray(input)) return defaults;
    const template = defaults[0];
    return input.slice(0, maxItems).map((item) => {
      const out: Record<string, string> = {};
      for (const k of Object.keys(template)) {
        out[k] = cleanString((item as any)?.[k], "");
      }
      return out;
    });
  }
  if (defaults && typeof defaults === "object") {
    const src = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    const out: Record<string, unknown> = {};
    for (const [k, dv] of Object.entries(defaults)) {
      out[k] = k in src ? normalise(src[k], dv, maxItems) : dv;
    }
    return out;
  }
  return defaults;
}

export function normaliseContent(input: unknown): SiteContent {
  return normalise(input, DEFAULT_CONTENT) as SiteContent;
}

export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

// Only allow same-site paths and http(s) links in href/src attributes.
export function safeUrl(url: string): string {
  const v = url.trim();
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  if (/^https?:\/\//i.test(v)) return v;
  return "";
}

// "Hennessy VS 1" -> { name: "Hennessy VS", qty: "1" }
export function splitQty(line: string): { name: string; qty: string } {
  const m = line.trim().match(/^(.*?)\s+[x×]?(\d+)$/i);
  return m ? { name: m[1], qty: m[2] } : { name: line.trim(), qty: "" };
}

export function lines(text: string): string[] {
  return text
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

// "057 208 0475 / 054 634 5449" -> tel + WhatsApp links (Ghana numbers starting 0 become +233).
export function phoneLinks(text: string): { label: string; tel: string; wa: string }[] {
  return text
    .split(/[\/,]/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((label) => {
      let digits = label.replace(/[^\d+]/g, "");
      if (digits.startsWith("+")) digits = digits.slice(1);
      else if (digits.startsWith("0")) digits = "233" + digits.slice(1);
      return { label, tel: `+${digits}`, wa: `https://wa.me/${digits}` };
    })
    .filter((p) => p.tel.length > 6);
}

export type PackageOption = { tier: string; value: string; label: string };

export function packageOptions(c: SiteContent["packages"]): PackageOption[] {
  const tiers: [string, TablePackage[]][] = [
    [c.ballersName, c.ballers],
    [c.kingsName, c.kings],
    [c.queensName, c.queens],
  ];
  const out: PackageOption[] = [];
  for (const [tier, list] of tiers) {
    for (const p of list) {
      if (!p.price.trim()) continue;
      const price = `${c.currency ? c.currency + " " : ""}${p.price.trim()}`;
      out.push({ tier, value: `${tier} · ${price}`, label: `${price} table` });
    }
  }
  return out;
}

// ---------- Updates applied to already-saved content ----------
// Saved content overrides the defaults above, so wording changes that must reach
// the live site are also applied here. Venue lines are only replaced while they
// still hold the old default text, so anything edited in the admin is left alone.
const VENUE_UPDATES: [string, string, string, string][] = [
  ["meta", "description", "Sunset Jams Vol. 1: The Homecoming — Jam Grove Entertainment's all-new open-air experience. Sunday, 6 December 2026, 1:00 PM till late, Accra. RSVP free.", "Sunset Jams Vol. 1: The Homecoming — JamGrove Entertainment's all-new open-air experience. Sunday, 6 December 2026, 1:00 PM till late, Mary Villas Event Centre, Accra. RSVP free."],
  ["hero", "location", "Accra · venue TBA", "Mary Villas Event Centre"],
  ["save", "body", "Screenshot the flyer, drop it in your group chat, tag whoever’s coming with you. The venue’s still under wraps, but the date is locked — Sunday, 6 December, from 1PM till late.", "Screenshot the flyer, drop it in your group chat, tag whoever’s coming with you. The venue is set — Mary Villas Event Centre — and the date is locked: Sunday, 6 December, from 1PM till late."],
  ["details", "headingScript", "Venue drops soon.", "Venue confirmed."],
  ["details", "body", "We’re locking the exact spot in Accra now — everyone following @sunsetjamsgh will hear it first, well ahead of the 6th.", "Sunset Jams Vol. 1 lands at Mary Villas Event Centre. Follow @sunsetjamsgh for directions, lineup and everything else before the 6th."],
  ["details", "location", "Accra, Ghana", "Mary Villas Event Centre"],
  ["details", "locationHint", "Exact venue to be announced", "Accra, Ghana"],
  ["save", "imageUrl", "/cup-poster.jpg", "/flyers/homecoming-story.jpg"],
  ["teaser", "recapBody", "The Homecoming took over Mary Villas Event Centre on 6 December 2026. See the flyers, the partners and the story.", "The Homecoming took over Mary Villas Event Centre on 6 December 2026. Watch the videos and see the photos."],
  ["save", "imageAlt", "Sunset Jams — save the date", "Sunset Jams Vol. 1 — The Homecoming Edition flyer: Sunday 6th December, Mary Villas Event Centre, Accra"],
  ["footer", "intro", "Venue, lineup and everything else lands on these first.", "Lineup, directions and everything else lands on these first."],
];

function fixBrand(v: string) {
  return v.replace(/Jam Grove/g, "JamGrove").replace(/JAM GROVE/g, "JAMGROVE").replace(/jam grove/g, "jamgrove");
}

export function applyContentUpdates(c: SiteContent): SiteContent {
  const out = JSON.parse(JSON.stringify(c)) as any;
  for (const [section, key, oldText, newText] of VENUE_UPDATES) {
    if (out[section]?.[key] === oldText) out[section][key] = newText;
  }
  // Partners added after launch (XXL from the October flyer, then BOSS gh).
  // Each is appended only while the saved list still matches an earlier
  // default line-up exactly, so any partner edits made in the admin are kept.
  const partners = out.sponsors?.partners;
  const PARTNER_ADDITIONS: [string, { name: string; logoUrl: string; link: string }][] = [
    ["Africa Fitness Honors|Monin|Billz Official|Ascorbic Concepts|Wild Nite", { name: "XXL", logoUrl: "/sponsors/xxl.webp", link: "" }],
    ["Africa Fitness Honors|Monin|Billz Official|Ascorbic Concepts|Wild Nite|XXL", { name: "BOSS gh Natural Mineral Water", logoUrl: "/sponsors/boss-gh.webp", link: "" }],
  ];
  if (Array.isArray(partners)) {
    for (const [lineup, addition] of PARTNER_ADDITIONS) {
      if (partners.map((p: any) => p.name).join("|") === lineup) partners.push(addition);
    }
  }
  const walk = (v: any): any =>
    typeof v === "string" ? fixBrand(v) : Array.isArray(v) ? v.map(walk) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])) : v;
  return walk(out) as SiteContent;
}
