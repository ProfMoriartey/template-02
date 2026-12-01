/**
 * Every word, number, link and image slot on the page lives here.
 * Swap this file per client; components read from it and nothing else.
 * Colours live in the :root block of src/app/globals.css.
 */

/** Built-in product drawings (see src/lib/scenes.ts). No asset needed. */
export type SceneShape = "dropper" | "pump" | "jar" | "tube" | "spray";

/** Glass or plastic finish of a drawn product. Values are CSS variables in globals.css. */
export type SceneFinish = "amber" | "frost" | "milk" | "apricot" | "aqua" | "lilac";

/** Backdrop tint behind a drawn product. Values are CSS variables in globals.css. */
export type SceneBackdrop = "lilac" | "aqua" | "apricot" | "milk";

export type Media =
  | { type: "scene"; shape: SceneShape; finish: SceneFinish; backdrop: SceneBackdrop; label: string; alt: string }
  | { type: "image"; src: string; alt: string };

export type Link = { label: string; href: string };

/** How a stockist's name is set when there is no logo file: plain, caps, italic, mono or heavy. */
export type MarkStyle = "plain" | "caps" | "italic" | "mono" | "heavy";
export type Mark = { name: string; style: MarkStyle; logo?: string };

export type Product = { name: string; active: string; href: string; media: Media };

export type Stat = { prefix?: string; value: number; suffix?: string; label: string; href?: string };

const scene = (
  shape: SceneShape,
  finish: SceneFinish,
  backdrop: SceneBackdrop,
  label: string,
  alt: string,
): Media => ({ type: "scene", shape, finish, backdrop, label, alt });

export const site = {
  name: "VidaKai Skincare",
  shortName: "VidaKai",
  tagline: "Short formulas, printed percentages",
  description:
    "VidaKai Skincare makes short, fragrance-free formulas in Porto and prints every active ingredient on the front of the bottle.",
  email: "hello@vidakai.example",
  phone: "+351 220 000 000",
  address: ["Rua das Flores 112", "4050-265 Porto, Portugal"],
  /** Shown in the header clock. Any IANA time zone. */
  city: "Porto",
  timeZone: "Europe/Lisbon",

  header: {
    cta: { label: "Find your routine", href: "#contact" } as Link,
    homeLabel: "VidaKai Skincare, back to top",
    menuLabel: "Menu",
    openMenu: "Open the menu",
    closeMenu: "Close the menu",
    toDark: "Switch to night mode",
    toLight: "Switch to day mode",
    nav: [
      { label: "The range", href: "#top" },
      { label: "Reviews", href: "#proof" },
      { label: "Method", href: "#method" },
      { label: "Results", href: "#results" },
      { label: "Contact", href: "#contact" },
    ] as Link[],
    resourcesLabel: "Elsewhere",
    resources: [
      { label: "Instagram", href: "https://instagram.com/" },
      { label: "TikTok", href: "https://tiktok.com/" },
      { label: "hello@vidakai.example", href: "mailto:hello@vidakai.example" },
    ] as Link[],
  },

  /** The sticky scroll story at the top of the page: four chapters on one screen. */
  story: {
    skipLabel: "Skip the intro",
    eyebrow: "Skincare, made in Porto",
    /** Split into lines at sentence ends. */
    headline: "Most skincare promises everything. Ours prints every percentage.",
    hint: "Scroll to explore",
    /** Revealed letter by letter. This is the page's h1. */
    statement:
      "VidaKai makes short, fragrance-free formulas and prints every active ingredient on the front of the bottle.",
    rollerLead: "We formulate for",
    rollerWords: ["Dry skin", "Oily skin", "Redness", "Breakouts", "Sunny days"],
    proofHeading: "Skin that speaks for itself.",
    proofCta: { label: "Find your routine", href: "#contact" } as Link,
    proofLinks: [
      { label: "How we test", href: "#method" },
      { label: "See the results", href: "#results" },
    ] as Link[],
    /** Accessible name for each testimonial tab; {n} is replaced with its number. */
    tabLabel: "Show review {n}",
  },

  /** Cards on the turning wheel. Swap media for { type: "image", src, alt } when photos arrive. */
  products: [
    { name: "Cloud Milk Cleanser", active: "2% glycerin", href: "#contact", media: scene("pump", "milk", "lilac", "2%", "White pump bottle of cleanser") },
    { name: "Dew Serum", active: "10% niacinamide", href: "#contact", media: scene("dropper", "amber", "apricot", "10%", "Amber dropper bottle of serum") },
    { name: "Calm Serum", active: "4% azelaic acid", href: "#contact", media: scene("dropper", "lilac", "aqua", "4%", "Lilac dropper bottle of serum") },
    { name: "Barrier Cream", active: "3% ceramides", href: "#contact", media: scene("jar", "milk", "apricot", "3%", "White jar of cream") },
    { name: "Daylight SPF 50", active: "UVA + UVB filters", href: "#contact", media: scene("tube", "apricot", "lilac", "50", "Apricot tube of sunscreen") },
    { name: "Mist Toner", active: "5% panthenol", href: "#contact", media: scene("spray", "aqua", "milk", "5%", "Clear aqua spray bottle of toner") },
    { name: "Night Oil", active: "0.1% retinal", href: "#contact", media: scene("dropper", "amber", "lilac", "0.1%", "Amber dropper bottle of oil") },
    { name: "Clear Gel", active: "2% salicylic acid", href: "#contact", media: scene("tube", "aqua", "apricot", "2%", "Aqua tube of gel") },
    { name: "Bright C", active: "15% vitamin C", href: "#contact", media: scene("dropper", "apricot", "aqua", "15%", "Apricot dropper bottle of vitamin C") },
    { name: "Enzyme Mask", active: "1% papain", href: "#contact", media: scene("jar", "lilac", "milk", "1%", "Lilac jar of mask") },
    { name: "Body Lotion", active: "5% urea", href: "#contact", media: scene("pump", "aqua", "apricot", "5%", "Aqua pump bottle of lotion") },
    { name: "Eye Gel", active: "2% caffeine", href: "#contact", media: scene("tube", "milk", "aqua", "2%", "White tube of eye gel") },
    { name: "Lip Balm", active: "8% shea", href: "#contact", media: scene("jar", "apricot", "lilac", "8%", "Small apricot tin of lip balm") },
    { name: "Hand Cream", active: "4% squalane", href: "#contact", media: scene("tube", "lilac", "apricot", "4%", "Lilac tube of hand cream") },
  ] as Product[],

  /** Testimonials. The tab above each quote shows its mark (logo file or styled name). */
  testimonials: [
    {
      quote:
        "I send patients home with Calm Serum because I can read the label to them. Four percent azelaic acid, nothing hidden behind a fragrance.",
      author: "Dr. Inês Moura",
      role: "Dermatologist",
      mark: { name: "Clínica Aurora", style: "italic" },
    },
    {
      quote:
        "It is the one shelf where customers stop asking me what is inside. The percentage is the first thing they see.",
      author: "Rui Antunes",
      role: "Pharmacist",
      mark: { name: "Botica Ribeira", style: "caps" },
    },
    {
      quote:
        "Six weeks of Dew Serum and Barrier Cream. My cheeks stopped stinging in the wind, and I finally finished a bottle of something.",
      author: "Marta Leal",
      role: "Customer since 2024",
      mark: { name: "Verified buyer", style: "mono" },
    },
    {
      quote: "The most honest packaging we tested this year, and the sunscreen sits under make-up without a white cast.",
      author: "Folha editors",
      role: "Beauty desk",
      mark: { name: "FOLHA", style: "heavy" },
    },
  ] as { quote: string; author: string; role: string; mark: Mark }[],

  stockists: {
    title: "On the shelf at",
    /** Seconds each name takes to cross its own width in the marquee. */
    secondsPerItem: 10,
    items: [
      { name: "Botica Ribeira", style: "caps" },
      { name: "Lumen Day Spa", style: "italic" },
      { name: "Casa Pele", style: "heavy" },
      { name: "Farmácia Norte", style: "plain" },
      { name: "Atelier 9", style: "mono" },
      { name: "Clínica Aurora", style: "italic" },
      { name: "SOLAR", style: "heavy" },
      { name: "Mercado Bom", style: "caps" },
    ] as Mark[],
  },

  method: {
    id: "method",
    title: ["Short formulas.", "Long testing."],
    steps: [
      {
        label: "Formulate",
        body: "One job per bottle, nine ingredients on average, and no fragrance. If an ingredient does not help your skin, it does not go in.",
      },
      {
        label: "Test",
        body: "Every formula spends twelve weeks with a panel of sixty people and two dermatologists before it gets a label.",
      },
      {
        label: "Refill",
        body: "Bottles are glass or recycled plastic. Bring them back to any stockist and we refill them at cost.",
      },
    ],
    link: { label: "Read the full ingredient list", href: "#contact" } as Link,
  },

  results: {
    id: "results",
    title: ["Results,", "measured, not promised."],
    stats: [
      { value: 9, suffix: " ingredients", label: "in the average formula, water included" },
      { prefix: "+", value: 38, suffix: "%", label: "skin hydration after four weeks of Dew Serum, 60-person panel" },
      { value: 92, suffix: "%", label: "of customers reorder within three months" },
    ] as Stat[],
  },

  cta: {
    id: "contact",
    eyebrow: "Not sure where to start?",
    title: "Start with three bottles.",
    body: "Tell us about your skin and we will suggest a cleanser, a serum and a cream. A real person answers within one working day.",
    button: { label: "Build your routine", href: "mailto:hello@vidakai.example?subject=My%20routine" } as Link,
  },

  footer: {
    columns: [
      {
        title: "Studio",
        lines: ["Short formulas, printed percentages.", "Rua das Flores 112, Porto", "© 2026 VidaKai Skincare"],
      },
    ],
    nav: [
      {
        title: "Site",
        links: [
          { label: "The range", href: "#top" },
          { label: "Reviews", href: "#proof" },
          { label: "Method", href: "#method" },
          { label: "Results", href: "#results" },
          { label: "Contact", href: "#contact" },
        ],
      },
      {
        title: "Range",
        links: [
          { label: "Cleansers", href: "#top" },
          { label: "Serums", href: "#top" },
          { label: "Moisturisers", href: "#top" },
          { label: "Sun care", href: "#top" },
        ],
      },
      {
        title: "Follow",
        links: [
          { label: "Instagram", href: "https://instagram.com/" },
          { label: "TikTok", href: "https://tiktok.com/" },
          { label: "hello@vidakai.example", href: "mailto:hello@vidakai.example" },
        ],
      },
    ] as { title: string; links: Link[] }[],
    wordmark: "VidaKai Skincare",
    legal: [
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
      { label: "Ingredient glossary", href: "#" },
    ] as Link[],
  },
};

export type Site = typeof site;
