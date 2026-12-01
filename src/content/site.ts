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

/**
 * An image slot: a real photo, or a product drawn in code. `zoom` frames a drawn product closer
 * (1 = whole product); `backdrop: "none"` draws it without a wall and table, for stages.
 */
export type Media =
  | { type: "scene"; shape: SceneShape; finish: SceneFinish; backdrop: SceneBackdrop | "none"; label: string; alt: string; zoom?: number }
  | { type: "image"; src: string; alt: string };

export type Link = { label: string; href: string };

/** How a stockist's name is set when there is no logo file: plain, caps, italic, mono or heavy. */
export type MarkStyle = "plain" | "caps" | "italic" | "mono" | "heavy";
export type Mark = { name: string; style: MarkStyle; logo?: string };

export type Ingredient = { name: string; percent: number; role: string; active?: boolean };

/** A test result drawn as a line chart on the product page. */
export type Result = {
  metric: string;
  /** Points along the x axis: labels and values (same length) */
  labels: string[];
  values: number[];
  unit: string;
  /** The figure quoted in the stat cards and the brief, e.g. "+38%" */
  headline: { prefix?: string; value: number; suffix?: string; label: string };
  caption: string;
};

export type Product = {
  slug: string;
  name: string;
  /** Shown on the wheel and the label: the one active ingredient and its strength */
  active: string;
  href: string;
  media: Media;
  category: string;
  size: string;
  price: string;
  skin: string;
  /** One-line promise under the name */
  intro: string;
  /** Big heading of the brief, and its paragraphs */
  promise: string;
  story: string[];
  result: Result;
  ingredients: Ingredient[];
  usage: { label: string; body: string }[];
  gallery: Media[];
  /** Slugs of products shown in "Pairs well with". The first also stands beside it in the hero. */
  pairs: string[];
  /** This product's page in the online shop */
  shopUrl: string;
};

export type Stat = { prefix?: string; value: number; suffix?: string; label: string; href?: string };

export const site = {
  name: "VidaKai Skincare",
  shortName: "VidaKai",
  tagline: "Short formulas, printed percentages",
  description:
    "VidaKai Skincare makes short, fragrance-free formulas in Porto and prints every active ingredient on the front of the bottle.",
  email: "hello@vidakai.example",
  phone: "+351 220 000 000",
  address: ["Rua das Flores 112", "4050-265 Porto, Portugal"],
  /**
   * The brand's separate online shop. This site only introduces the range; every product page links
   * to its page in the shop at `${url}/products/<slug>` (override one with `shopUrl` in product()).
   */
  shop: { url: "https://shop.vidakai.example" },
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
      { label: "The range", href: "/#top" },
      { label: "Reviews", href: "/#proof" },
      { label: "Method", href: "/#method" },
      { label: "Results", href: "/#results" },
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
      { label: "How we test", href: "/#method" },
      { label: "See the results", href: "/#results" },
    ] as Link[],
    /** Accessible name for each testimonial tab; {n} is replaced with its number. */
    tabLabel: "Show review {n}",
  },

  /** Products: cards on the wheel, and one page each at /products/<slug>. Built by product() below. */
  products: [] as Product[],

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
    link: { label: "Read a full ingredient list", href: "/products/dew-serum#ingredients" } as Link,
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

  /** Labels on every product page */
  productPage: {
    /** The product page's main button. It opens the product in the shop, in a new tab. */
    shopLabel: "View in shop",
    /** Read out after the button label for screen readers */
    newTab: "opens in a new tab",
    briefLabel: "What it does",
    figuresLabel: "The numbers",
    figures: { ingredients: "ingredients, water included", panel: "people on the test panel" },
    chartLabel: "The result",
    ingredientsLabel: "Every ingredient, every percentage",
    ingredientsNote: "Percentages are by weight and add up to 100. The active ingredient is highlighted.",
    galleryLabel: "Close up",
    galleryOpen: "Open image {n} of {total}",
    galleryClose: "Close",
    galleryPrev: "Previous image",
    galleryNext: "Next image",
    usageLabel: "How to use it",
    pairsTitle: "Pairs well with",
    prev: "Previous",
    next: "Next",
    backToRange: { label: "Back to the range", href: "/" } as Link,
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
          { label: "The range", href: "/#top" },
          { label: "Reviews", href: "/#proof" },
          { label: "Method", href: "/#method" },
          { label: "Results", href: "/#results" },
          { label: "Contact", href: "#contact" },
        ],
      },
      {
        title: "Range",
        links: [
          { label: "Cleansers", href: "/products/cloud-milk-cleanser" },
          { label: "Serums", href: "/products/dew-serum" },
          { label: "Moisturisers", href: "/products/barrier-cream" },
          { label: "Sun care", href: "/products/daylight-spf-50" },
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

/* ------------------------------------------------------------------------------------------
 * Product range. Each product page reads one of these. The ingredient list is built from a base
 * formula per product type with the active swapped in; water (or the carrier oil) makes up the
 * rest, so every list adds up to 100%.
 * ---------------------------------------------------------------------------------------- */

type Base = "cleanser" | "serum" | "cream" | "spf" | "mist" | "oil" | "gel" | "mask" | "lotion" | "balm" | "vitc";

const BASES: Record<Base, { rest: { name: string; role: string }; support: Ingredient[]; usage: { label: string; body: string }[] }> = {
  cleanser: {
    rest: { name: "Water", role: "carries everything else" },
    support: [
      { name: "Coco-glucoside", percent: 6, role: "gentle cleanser from coconut and sugar" },
      { name: "Oat lipids", percent: 1.5, role: "leave skin soft, not tight" },
      { name: "Panthenol", percent: 1, role: "soothes" },
      { name: "Xanthan gum", percent: 0.4, role: "milky texture" },
      { name: "Sodium benzoate", percent: 0.4, role: "keeps it fresh" },
      { name: "Citric acid", percent: 0.1, role: "sets the pH to 5.5" },
    ],
    usage: [
      { label: "When", body: "Morning and evening, before anything else." },
      { label: "How much", body: "Two pumps on dry skin. Massage for thirty seconds, then rinse with lukewarm water." },
      { label: "Good to know", body: "Takes off sunscreen and light make-up. For waterproof mascara, go over the eyes twice." },
    ],
  },
  serum: {
    rest: { name: "Water", role: "carries everything else" },
    support: [
      { name: "Glycerin", percent: 3, role: "draws water into the skin" },
      { name: "Pentylene glycol", percent: 2, role: "keeps it fresh, helps it absorb" },
      { name: "Panthenol", percent: 1, role: "soothes" },
      { name: "Sodium hyaluronate", percent: 0.5, role: "holds water at the surface" },
      { name: "Xanthan gum", percent: 0.3, role: "light gel texture" },
      { name: "Citric acid", percent: 0.05, role: "sets the pH" },
    ],
    usage: [
      { label: "When", body: "Morning, evening, or both, on clean skin." },
      { label: "How much", body: "Three or four drops, pressed in with your palms. Wait a minute before your cream." },
      { label: "Good to know", body: "Start every other day for the first week if your skin is new to the active." },
    ],
  },
  vitc: {
    rest: { name: "Water", role: "carries everything else" },
    support: [
      { name: "Propanediol", percent: 10, role: "keeps vitamin C dissolved and stable" },
      { name: "Glycerin", percent: 3, role: "draws water into the skin" },
      { name: "Vitamin E", percent: 1, role: "protects the vitamin C" },
      { name: "Ferulic acid", percent: 0.5, role: "doubles its staying power" },
      { name: "Xanthan gum", percent: 0.2, role: "light texture" },
    ],
    usage: [
      { label: "When", body: "Mornings, under sunscreen." },
      { label: "How much", body: "Four drops on dry skin, then wait a minute." },
      { label: "Good to know", body: "A slight tingle is normal. Keep the cap on: air turns vitamin C yellow over time." },
    ],
  },
  oil: {
    rest: { name: "Squalane", role: "carrier oil, light and non-greasy" },
    support: [
      { name: "Caprylic/capric triglyceride", percent: 30, role: "spreads the oil evenly" },
      { name: "Rosehip seed oil", percent: 5, role: "fatty acids for dry patches" },
      { name: "Vitamin E", percent: 0.5, role: "protects the retinal from light" },
    ],
    usage: [
      { label: "When", body: "Evenings only, on dry skin, two or three nights a week to start." },
      { label: "How much", body: "Three drops warmed between the fingers, pressed over the face. Avoid the eyelids." },
      { label: "Good to know", body: "Wear sunscreen the next day. Not for use during pregnancy." },
    ],
  },
  cream: {
    rest: { name: "Water", role: "carries everything else" },
    support: [
      { name: "Squalane", percent: 4, role: "softens without shine" },
      { name: "Glycerin", percent: 4, role: "draws water into the skin" },
      { name: "Cetearyl alcohol", percent: 3, role: "rich texture (not drying)" },
      { name: "Shea butter", percent: 2, role: "seals moisture in" },
      { name: "Cholesterol", percent: 1, role: "rebuilds the skin barrier with the ceramides" },
      { name: "Phenoxyethanol", percent: 0.8, role: "keeps it fresh" },
    ],
    usage: [
      { label: "When", body: "Last step, morning and evening." },
      { label: "How much", body: "A pea-sized amount for the face, a little more for the neck." },
      { label: "Good to know", body: "On very dry days, add a second thin layer on the cheeks." },
    ],
  },
  spf: {
    rest: { name: "Water", role: "carries everything else" },
    support: [
      { name: "Caprylic/capric triglyceride", percent: 12, role: "spreads the filter evenly" },
      { name: "Glycerin", percent: 3, role: "keeps skin comfortable" },
      { name: "Polyglyceryl-4 isostearate", percent: 3, role: "holds oil and water together" },
      { name: "Squalane", percent: 3, role: "sheer finish" },
      { name: "Phenoxyethanol", percent: 0.8, role: "keeps it fresh" },
    ],
    usage: [
      { label: "When", body: "Every morning, last step. Again every two hours outdoors." },
      { label: "How much", body: "Two finger-lengths for face and neck. Less than that does not reach SPF 50." },
      { label: "Good to know", body: "Sits under make-up. Wait two minutes before foundation." },
    ],
  },
  mist: {
    rest: { name: "Water", role: "carries everything else" },
    support: [
      { name: "Glycerin", percent: 2, role: "draws water into the skin" },
      { name: "Sodium PCA", percent: 1, role: "a moisturising factor skin makes itself" },
      { name: "Sodium benzoate", percent: 0.4, role: "keeps it fresh" },
      { name: "Allantoin", percent: 0.2, role: "calms" },
    ],
    usage: [
      { label: "When", body: "After cleansing, and any time skin feels tight." },
      { label: "How much", body: "Three sprays from a hand's width away, then pat in." },
      { label: "Good to know", body: "Serums spread further on damp skin: spray, then apply your serum straight away." },
    ],
  },
  gel: {
    rest: { name: "Water", role: "carries everything else" },
    support: [
      { name: "Propanediol", percent: 5, role: "dissolves the acid" },
      { name: "Glycerin", percent: 2, role: "keeps skin comfortable" },
      { name: "Zinc PCA", percent: 1, role: "less shine through the day" },
      { name: "Hydroxyethylcellulose", percent: 0.8, role: "clear gel texture" },
      { name: "Sodium benzoate", percent: 0.4, role: "keeps it fresh" },
    ],
    usage: [
      { label: "When", body: "Evenings, on breakout-prone areas or the whole face." },
      { label: "How much", body: "A thin layer. Do not rub in; it dries clear in a minute." },
      { label: "Good to know", body: "Skip it on nights you use Night Oil." },
    ],
  },
  mask: {
    rest: { name: "Water", role: "carries everything else" },
    support: [
      { name: "Kaolin", percent: 15, role: "soft white clay, lifts oil" },
      { name: "Glycerin", percent: 4, role: "stops the clay drying skin out" },
      { name: "Bentonite", percent: 3, role: "smooth, spreadable paste" },
      { name: "Phenoxyethanol", percent: 0.8, role: "keeps it fresh" },
      { name: "Xanthan gum", percent: 0.5, role: "holds it together" },
    ],
    usage: [
      { label: "When", body: "Once or twice a week, in the evening." },
      { label: "How much", body: "An even layer over clean skin. Leave for ten minutes, rinse with warm water." },
      { label: "Good to know", body: "Do not let it crack: if it dries early, mist it." },
    ],
  },
  lotion: {
    rest: { name: "Water", role: "carries everything else" },
    support: [
      { name: "Squalane", percent: 5, role: "softens without shine" },
      { name: "Glycerin", percent: 3, role: "draws water into the skin" },
      { name: "Cetearyl alcohol", percent: 2.5, role: "creamy texture" },
      { name: "Phenoxyethanol", percent: 0.8, role: "keeps it fresh" },
      { name: "Allantoin", percent: 0.2, role: "calms" },
    ],
    usage: [
      { label: "When", body: "After the shower, on skin that is still a little damp." },
      { label: "How much", body: "Two pumps per arm or leg." },
      { label: "Good to know", body: "On elbows, knees and heels, use it twice a day for the first week." },
    ],
  },
  balm: {
    rest: { name: "Sunflower seed oil", role: "carrier oil" },
    support: [
      { name: "Candelilla wax", percent: 18, role: "plant wax that holds the balm's shape" },
      { name: "Squalane", percent: 10, role: "softens" },
      { name: "Vitamin E", percent: 0.5, role: "keeps the oils fresh" },
    ],
    usage: [
      { label: "When", body: "Whenever lips feel dry, and last thing at night." },
      { label: "How much", body: "A thin layer with a fingertip." },
      { label: "Good to know", body: "Works on cuticles and dry patches too." },
    ],
  },
};

/** The range's own copy for the per-product testing note, shared by every product page */
const TESTING = "Tested for twelve weeks on a panel of sixty people with two dermatologists. Fragrance-free, vegan, and refillable at any stockist.";

const WEEKS = ["Day 1", "Week 1", "Week 2", "Week 4", "Week 8"];

type Spec = {
  slug: string;
  name: string;
  shape: SceneShape;
  finish: SceneFinish;
  backdrop: SceneBackdrop;
  label: string;
  category: string;
  size: string;
  price: string;
  skin: string;
  base: Base;
  active: Ingredient;
  /** Wheel text, if different from "<percent>% <name>" */
  activeLabel?: string;
  intro: string;
  promise: string;
  story: string;
  result: Omit<Result, "labels" | "caption" | "unit"> & { labels?: string[]; unit?: string; caption?: string };
  pairs: string[];
  /** Leave out to use site.shop.url + /products/<slug> */
  shopUrl?: string;
};

const ALT_BACKDROP: Record<SceneBackdrop, SceneBackdrop> = { lilac: "aqua", aqua: "apricot", apricot: "lilac", milk: "lilac" };
const SHAPE_WORD: Record<SceneShape, string> = { dropper: "dropper bottle", pump: "pump bottle", jar: "jar", tube: "tube", spray: "spray bottle" };

function product(p: Spec): Product {
  const b = BASES[p.base];
  const known = [{ ...p.active, active: true }, ...b.support];
  const rest = Math.round((100 - known.reduce((t, i) => t + i.percent, 0)) * 100) / 100;
  const ingredients = [{ name: b.rest.name, percent: rest, role: b.rest.role }, ...known].sort((x, y) => y.percent - x.percent);
  const what = `${p.name} ${SHAPE_WORD[p.shape]}`;
  const media: Media = { type: "scene", shape: p.shape, finish: p.finish, backdrop: p.backdrop, label: p.label, alt: what };
  const alt = ALT_BACKDROP[p.backdrop];
  return {
    slug: p.slug,
    name: p.name,
    active: p.activeLabel ?? `${p.active.percent}% ${p.active.name.toLowerCase()}`,
    href: `/products/${p.slug}`,
    media,
    category: p.category,
    size: p.size,
    price: p.price,
    skin: p.skin,
    intro: p.intro,
    promise: p.promise,
    story: [p.story, TESTING],
    result: { labels: WEEKS, unit: "%", caption: "Average of a 60-person panel, measured in our Porto lab", ...p.result },
    ingredients,
    usage: b.usage,
    gallery: [
      { ...media, alt: `${what}, front` },
      { ...media, zoom: 1.7, alt: `${what}, label close-up` },
      { ...media, backdrop: alt, alt: `${what} on a ${alt} backdrop` },
      { ...media, backdrop: alt, zoom: 1.3, alt: `${what}, closer, on a ${alt} backdrop` },
    ],
    pairs: p.pairs,
    shopUrl: p.shopUrl ?? `${site.shop.url}/products/${p.slug}`,
  };
}

site.products = [
  product({
    slug: "cloud-milk-cleanser", name: "Cloud Milk Cleanser", shape: "pump", finish: "milk", backdrop: "lilac", label: "2%",
    category: "Cleanser", size: "150 ml", price: "€18", skin: "All skin types", base: "cleanser",
    active: { name: "Glycerin", percent: 2, role: "keeps skin soft while it cleans" },
    intro: "A milky cleanser that takes the day off without the tight feeling.",
    promise: "Clean skin that still feels like skin.",
    story: "Most cleansers strip the oils your skin needs. Cloud Milk uses a sugar-based cleanser and oat lipids, so make-up and sunscreen come off and comfort stays.",
    result: { metric: "Skin hydration after cleansing", values: [0, 6, 10, 14, 16], headline: { prefix: "+", value: 16, suffix: "%", label: "hydration after eight weeks of twice-daily use" } },
    pairs: ["dew-serum", "mist-toner", "barrier-cream"],
  }),
  product({
    slug: "dew-serum", name: "Dew Serum", shape: "dropper", finish: "amber", backdrop: "apricot", label: "10%",
    category: "Serum", size: "30 ml", price: "€32", skin: "Dry, dull or uneven skin", base: "serum",
    active: { name: "Niacinamide", percent: 10, role: "strengthens the barrier, evens tone" },
    intro: "Ten percent niacinamide for skin that is dry, dull and a little uneven.",
    promise: "Plumper, calmer skin in four weeks.",
    story: "Niacinamide helps skin make its own ceramides and hold on to water. At ten percent it also softens redness and evens tone, without the sting of an acid.",
    result: { metric: "Skin hydration", values: [0, 12, 21, 32, 38], headline: { prefix: "+", value: 38, suffix: "%", label: "skin hydration after four weeks, 60-person panel" } },
    pairs: ["barrier-cream", "cloud-milk-cleanser", "daylight-spf-50"],
  }),
  product({
    slug: "calm-serum", name: "Calm Serum", shape: "dropper", finish: "lilac", backdrop: "aqua", label: "4%",
    category: "Serum", size: "30 ml", price: "€34", skin: "Redness and sensitive skin", base: "serum",
    active: { name: "Azelaic acid", percent: 4, role: "calms redness and bumps" },
    intro: "A gentle four percent azelaic acid for redness that will not settle.",
    promise: "Less redness, without the sting.",
    story: "Azelaic acid calms redness and the small bumps that come with it. Four percent is low enough for sensitive skin to use every day, high enough to see a change.",
    result: { metric: "Redness reduced", values: [0, 9, 17, 28, 41], headline: { prefix: "−", value: 41, suffix: "%", label: "redness after eight weeks, measured by colorimeter" } },
    pairs: ["barrier-cream", "mist-toner", "cloud-milk-cleanser"],
  }),
  product({
    slug: "barrier-cream", name: "Barrier Cream", shape: "jar", finish: "milk", backdrop: "apricot", label: "3%",
    category: "Moisturiser", size: "50 ml", price: "€29", skin: "Dry and compromised skin", base: "cream",
    active: { name: "Ceramides", percent: 3, role: "the lipids that hold skin together" },
    intro: "A rich cream with three percent ceramides for skin that stings in the wind.",
    promise: "A barrier that holds its own water.",
    story: "Ceramides, cholesterol and fatty acids are what the outer layer of skin is made of. We put them back in the same ratio, so the barrier repairs itself instead of relying on a heavy film.",
    result: { metric: "Water loss through the skin, reduced", values: [0, 11, 19, 27, 33], headline: { prefix: "−", value: 33, suffix: "%", label: "water lost through the skin after eight weeks" } },
    pairs: ["dew-serum", "calm-serum", "cloud-milk-cleanser"],
  }),
  product({
    slug: "daylight-spf-50", name: "Daylight SPF 50", shape: "tube", finish: "apricot", backdrop: "lilac", label: "50",
    category: "Sun care", size: "50 ml", price: "€26", skin: "All skin types", base: "spf", activeLabel: "UVA + UVB filters",
    active: { name: "Zinc oxide", percent: 18, role: "mineral filter for UVA and UVB" },
    intro: "A mineral SPF 50 that disappears into skin and under make-up.",
    promise: "Real protection, no white cast.",
    story: "Eighteen percent zinc oxide filters UVA and UVB on its own. Fine, coated particles and a light oil base mean it rubs in clear on every skin tone we tested.",
    result: {
      metric: "Protection kept after sweating", labels: ["0 h", "1 h", "2 h", "3 h", "4 h"], values: [100, 98, 95, 91, 88],
      headline: { value: 88, suffix: "%", label: "of its protection still there after four hours of sweat" },
      caption: "Lab test under a solar simulator, 20 volunteers",
    },
    pairs: ["dew-serum", "bright-c", "mist-toner"],
  }),
  product({
    slug: "mist-toner", name: "Mist Toner", shape: "spray", finish: "aqua", backdrop: "milk", label: "5%",
    category: "Toner", size: "100 ml", price: "€19", skin: "All skin types", base: "mist",
    active: { name: "Panthenol", percent: 5, role: "soothes and hydrates" },
    intro: "Five percent panthenol in a fine mist, for skin that feels tight.",
    promise: "Water that stays where you put it.",
    story: "Panthenol turns into vitamin B5 in the skin, where it holds water and calms. The mist is fine enough to use over make-up, and serums spread further on the damp skin it leaves.",
    result: {
      metric: "Hydration after one spray", labels: ["0 min", "5 min", "15 min", "30 min", "60 min"], values: [0, 24, 19, 14, 10],
      headline: { prefix: "+", value: 10, suffix: "%", label: "hydration still there an hour after one spray" },
    },
    pairs: ["dew-serum", "calm-serum", "cloud-milk-cleanser"],
  }),
  product({
    slug: "night-oil", name: "Night Oil", shape: "dropper", finish: "amber", backdrop: "lilac", label: "0.1%",
    category: "Treatment oil", size: "30 ml", price: "€38", skin: "Fine lines and texture", base: "oil",
    active: { name: "Retinal", percent: 0.1, role: "the fastest-acting form of vitamin A" },
    intro: "A tenth of a percent retinal, in a light oil, for lines and texture.",
    promise: "Retinal, without the peeling week.",
    story: "Retinal works about ten times faster than retinol at the same strength. Squalane and rosehip oil cushion it, so most of our panel skipped the flaky first week.",
    result: { metric: "Fine lines visibly softer (share of panel)", values: [0, 8, 19, 37, 52], headline: { value: 52, suffix: "%", label: "of the panel saw softer fine lines after eight weeks" } },
    pairs: ["barrier-cream", "daylight-spf-50", "cloud-milk-cleanser"],
  }),
  product({
    slug: "clear-gel", name: "Clear Gel", shape: "tube", finish: "aqua", backdrop: "apricot", label: "2%",
    category: "Treatment", size: "30 ml", price: "€22", skin: "Oily and breakout-prone skin", base: "gel",
    active: { name: "Salicylic acid", percent: 2, role: "clears pores from the inside" },
    intro: "Two percent salicylic acid in a clear gel for breakouts and shine.",
    promise: "Clearer pores, calmer breakouts.",
    story: "Salicylic acid dissolves in oil, so it can reach inside pores. Zinc keeps shine down during the day, and the gel dries clear in a minute.",
    result: { metric: "Breakouts reduced", values: [0, 14, 26, 39, 47], headline: { prefix: "−", value: 47, suffix: "%", label: "breakouts after eight weeks of evening use" } },
    pairs: ["mist-toner", "cloud-milk-cleanser", "daylight-spf-50"],
  }),
  product({
    slug: "bright-c", name: "Bright C", shape: "dropper", finish: "apricot", backdrop: "aqua", label: "15%",
    category: "Serum", size: "30 ml", price: "€36", skin: "Dull skin and dark spots", base: "vitc",
    active: { name: "Ascorbic acid", percent: 15, role: "pure vitamin C, brightens" },
    intro: "Fifteen percent pure vitamin C for dull skin and dark spots.",
    promise: "Brighter in a month, steadier in two.",
    story: "Ascorbic acid is the form of vitamin C skin can use directly. Vitamin E and ferulic acid keep it stable, and the dark glass keeps out light.",
    result: { metric: "Brightness score", values: [0, 7, 15, 24, 31], headline: { prefix: "+", value: 31, suffix: "%", label: "brightness after eight weeks, measured by camera" } },
    pairs: ["daylight-spf-50", "dew-serum", "cloud-milk-cleanser"],
  }),
  product({
    slug: "enzyme-mask", name: "Enzyme Mask", shape: "jar", finish: "lilac", backdrop: "milk", label: "1%",
    category: "Mask", size: "75 ml", price: "€27", skin: "Rough texture", base: "mask",
    active: { name: "Papain", percent: 1, role: "papaya enzyme, loosens dead skin" },
    intro: "A soft clay mask with papaya enzyme, for a weekly reset.",
    promise: "Smooth skin in ten minutes, once a week.",
    story: "Papain loosens the dead cells that make skin feel rough, without scrubbing. Kaolin lifts the oil, and glycerin stops the clay from drying you out.",
    result: { metric: "Smoothness score", values: [0, 18, 22, 25, 27], headline: { prefix: "+", value: 27, suffix: "%", label: "smoothness after eight weekly masks" } },
    pairs: ["mist-toner", "barrier-cream", "dew-serum"],
  }),
  product({
    slug: "body-lotion", name: "Body Lotion", shape: "pump", finish: "aqua", backdrop: "apricot", label: "5%",
    category: "Body", size: "250 ml", price: "€24", skin: "Dry and rough body skin", base: "lotion",
    active: { name: "Urea", percent: 5, role: "softens rough patches, holds water" },
    intro: "Five percent urea for elbows, knees and shins that feel like paper.",
    promise: "Soft skin from the neck down.",
    story: "Urea is one of the ways skin keeps itself moist. At five percent it softens rough patches and keeps skin hydrated all day, without a greasy film on your clothes.",
    result: { metric: "Rough patches reduced", values: [0, 15, 28, 41, 49], headline: { prefix: "−", value: 49, suffix: "%", label: "rough patches after eight weeks" } },
    pairs: ["hand-cream", "lip-balm", "mist-toner"],
  }),
  product({
    slug: "eye-gel", name: "Eye Gel", shape: "tube", finish: "milk", backdrop: "aqua", label: "2%",
    category: "Eye care", size: "15 ml", price: "€24", skin: "Puffy or tired eyes", base: "serum",
    active: { name: "Caffeine", percent: 2, role: "reduces morning puffiness" },
    intro: "A cooling gel with two percent caffeine for mornings after short nights.",
    promise: "Less puffiness before your coffee.",
    story: "Caffeine narrows the small blood vessels under the eyes, so puffiness goes down quickly. The metal tip keeps the gel cool.",
    result: { metric: "Morning puffiness reduced", values: [0, 9, 15, 21, 24], headline: { prefix: "−", value: 24, suffix: "%", label: "morning puffiness after eight weeks" } },
    pairs: ["dew-serum", "barrier-cream", "night-oil"],
  }),
  product({
    slug: "lip-balm", name: "Lip Balm", shape: "jar", finish: "apricot", backdrop: "lilac", label: "8%",
    category: "Lip care", size: "15 ml", price: "€11", skin: "Dry and cracked lips", base: "balm",
    active: { name: "Shea butter", percent: 8, role: "rich butter, seals and heals" },
    intro: "Eight percent shea butter in a plant-wax balm, for lips that crack.",
    promise: "Lips that stay soft through winter.",
    story: "Shea butter seals and squalane softens, held together by candelilla wax instead of beeswax. No mint, no flavour, nothing to make you lick your lips.",
    result: { metric: "Cracked lips healed (share of panel)", values: [0, 35, 61, 84, 92], headline: { value: 92, suffix: "%", label: "of cracked lips healed within eight weeks" } },
    pairs: ["hand-cream", "body-lotion", "barrier-cream"],
  }),
  product({
    slug: "hand-cream", name: "Hand Cream", shape: "tube", finish: "lilac", backdrop: "apricot", label: "4%",
    category: "Hand care", size: "75 ml", price: "€15", skin: "Dry hands", base: "cream",
    active: { name: "Squalane", percent: 4, role: "softens and absorbs fast" },
    intro: "A fast-absorbing hand cream with squalane, for hands you wash all day.",
    promise: "Soft hands, dry in thirty seconds.",
    story: "Squalane is light enough to absorb before you touch your phone. Shea butter and cholesterol rebuild what soap takes away.",
    result: { metric: "Hydration after hand washing", values: [0, 10, 18, 24, 29], headline: { prefix: "+", value: 29, suffix: "%", label: "hydration after eight weeks" } },
    pairs: ["lip-balm", "body-lotion", "cloud-milk-cleanser"],
  }),
];

export const findProduct = (slug: string) => site.products.find((p) => p.slug === slug);

export type Site = typeof site;
