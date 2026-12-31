/* =====================================================================
   CONFIG — fill with VERIFIED client details. Any empty value hides the element that
   would show it; nothing is invented.
   ===================================================================== */
export const CONFIG = {
  phoneDisplay: "+91 92113 88363",
  phoneTel: "+919211388363",
  phone2Display: "+91 98718 77387",
  phone2Tel: "+919871877387",
  whatsapp: "919211388363", // official order and enquiry number; digits only incl. country code
  upi: "", // UPI ID for online payment, e.g. "saladstreet@okicici"; the UPI option appears at checkout once this is set
  email: "hello@saladstreet.in",
  address: "", // full postal address
  formEndpoint: "", // e.g. "https://formspree.io/f/xxxxxxx" (POST JSON)
  social: { instagram: "", youtube: "", facebook: "", linkedin: "" } as Record<string, string>,
  fssai: "", // FSSAI licence number
  city: "Delhi NCR", // city / delivery areas, e.g. "Greater Noida & Noida"
  minOrder: "₹499 (₹299 in Noida, Greater Noida & Ghaziabad)", // shown above the products; the cart enforces it per pin code
  deliveryFee: "₹60",
  deliveryDays: "", // e.g. "Mon–Sat"
  payment: "", // e.g. "UPI / Cash on delivery"
  offerCode: "", // e.g. "FRESH10"
  offerTerms: "", // e.g. "10% off your first order"
  footerLine: "", // short footer blurb
  ga4: "", // GA4 measurement ID, e.g. "G-XXXXXXX"
  siteUrl: "https://www.saladstreet.in",
  designedByUrl: "https://webdigitaldevelopment.in",
};

import { BLOG_IMG, WHY_IMG } from "./media";

/* ============================ DATA ================================== */
export type Category = { id: string; name: string; img: string };
/* Category list from the client ("Product Category Wise"). The site only lists a category once it has a product
   (see categoriesWithProducts); add products to the empty ones from the admin. Image = fallback tile photo. */
export const CATEGORIES: Category[] = [
  { id: "leafy-greens", name: "Leafy Greens", img: "/images/leafy/baby-spinach.png" },
  { id: "salad-greens", name: "Salad Greens", img: "/images/leafy/salad-leaves-mix.png" },
  { id: "lettuce", name: "Lettuce", img: "/images/leafy/lettuce-mix.png" },
  { id: "herbs", name: "Herbs", img: "/images/leafy/italian-basil.png" },
  { id: "salad-vegetables", name: "Salad Vegetables", img: "/images/leafy/salad-leaves-mix.png" },
  { id: "microgreens", name: "Microgreens", img: "/images/leafy/microgreens.png" },
  { id: "seasonal-greens", name: "Seasonal Greens", img: "/images/leafy/baby-spinach.png" },
  { id: "dressings", name: "Dressings", img: "/images/leafy/salad-leaves-mix.png" },
];
/** Categories that have at least one product (empty ones stay hidden on the public site). */
export const categoriesWithProducts = (list: { cat: string }[]) => CATEGORIES.filter((c) => list.some((p) => p.cat === c.id));

/* ============================ PRODUCTS ==============================
   ONLY these 7 products are sold. Prices and pack weights have NOT been confirmed yet,
   so they are null / "" and the site shows "Price on request" (nothing is invented).
   To publish a price, set e.g.  price: 60, weight: "100 g"  and every card, product page,
   cart and order message updates automatically. No ratings are shown (none supplied).
   Images: TEMPORARY transparent cutouts in /public/images/leafy/ (replace a file, same
   name, with the client's own photo). */
export type Product = {
  id: string;
  name: string;
  hi: string; // Hindi name, shown only when filled in
  weight: string; // pack size, e.g. "100 g"; empty until confirmed
  price: number | null; // in rupees; null until confirmed
  cat: string;
  home: boolean;
  img: string;
  note: string;
  /** Genuine customer rating (out of 5) and review count. Leave unset until real reviews exist. */
  rating?: number;
  reviews?: number;
  /** Packaging photo (public/images/packs/). */
  pack?: string;
  /** Soft tint behind the pack photo on product cards. */
  tint?: string;
  /** false = out of stock: card shows "Out of Stock" and a Notify button instead of Add to Cart. */
  inStock?: boolean;
  /** true = the cart offers the "Add Extra Dressing" choice for this product (dressings are managed in the admin). */
  dressing?: boolean;
  /** Card badge, only when the client confirms it. */
  badge?: "Most Selling" | "Bestseller" | "Chef's pick";
  /** Extra pack sizes. The product's own weight/price is the default pack. */
  variants?: Variant[];
};
/** An optional add-on sold with a product (e.g. a salad dressing), priced per box. */
export type Dressing = { id: string; name: string; price: number };
export type Variant = { key: string; weight: string; price: number; pack?: string };
const TINT: Record<string, string> = {
  "rocket-leaves": "#E3EFD9", "italian-basil": "#E8F5DC", "lettuce-mix": "#EEF6E2", "baby-spinach": "#E1EDDA",
  "salad-leaves-mix": "#EAF3E0", mint: "#E0F4EC", microgreens: "#F0F7D8",
};

export const PRODUCTS: Product[] = (<Product[]>[
  { id: "rocket-leaves", name: "Rocket Leaves", hi: "", weight: "100 g", price: 120, cat: "salad-greens", home: true, img: "/images/leafy/rocket.png", note: "Peppery, crisp leaves", pack: "/images/packs/rocket-leaves.webp" },
  { id: "italian-basil", name: "Italian Basil", hi: "", weight: "100 g", price: 140, cat: "herbs", home: true, img: "/images/leafy/italian-basil.png", note: "Sweet, aromatic herb", pack: "/images/packs/italian-basil.webp" },
  { id: "lettuce-mix", name: "Lettuce Mix", hi: "", weight: "200 g", price: 299, cat: "lettuce", home: true, img: "/images/leafy/lettuce-mix.png", note: "Soft and crunchy lettuces", pack: "/images/packs/lettuce-mix.webp" },
  { id: "baby-spinach", name: "Baby Spinach", hi: "", weight: "200 g", price: 200, cat: "leafy-greens", home: true, img: "/images/leafy/baby-spinach.png", note: "Tender, mild leaves", pack: "/images/packs/baby-spinach.webp" },
  { id: "salad-leaves-mix", name: "Salad Leaves Mix", hi: "", weight: "150 g", price: 200, cat: "salad-greens", home: true, img: "/images/leafy/salad-leaves-mix.png", note: "Red and green salad leaves", pack: "/images/packs/salad-leaves-mix-150g.webp", badge: "Most Selling", dressing: true, variants: [{ key: "200g", weight: "200 g", price: 299, pack: "/images/packs/salad-leaves-mix-200g.webp" }] },
  { id: "mint", name: "Mint", hi: "", weight: "100 g", price: 70, cat: "herbs", home: true, img: "/images/leafy/mint.png", note: "Cool, fresh aroma", pack: "/images/packs/mint.webp" },
  { id: "microgreens", name: "Microgreens", hi: "", weight: "50 g", price: 150, cat: "microgreens", home: true, img: "/images/leafy/microgreens.png", note: "Tiny, tender shoots", pack: "/images/packs/microgreens.webp" },
]).map((p) => ({ ...p, tint: p.tint ?? TINT[p.id] }));

/* Slides 2–4 copy is draft — replace with approved copy.
   Banners: full-width hero backgrounds (2048px) with a 1024px `-sm` version for phones. */
export type Slide = { lines: [string, [string, string], string]; text: string; img: string; imgSm: string };
export const SLIDES: Slide[] = [
  {
    lines: ["Fresh", ["Salads", " for a"], "Healthier You"],
    text: "Farm fresh ingredients, ready-to-eat salads, and healthy products for your everyday wellness.",
    img: "images/hero/slide-1.webp",
    imgSm: "images/hero/slide-1-sm.webp",
  },
  {
    lines: ["Farm", ["to Bowl,", ""], "Every Day"],
    text: "Grown at our farm, prepared fresh and ready to eat.",
    img: "images/hero/slide-2.webp",
    imgSm: "images/hero/slide-2-sm.webp",
  },
  {
    lines: ["Picked", ["Fresh", " for"], "Your Table"],
    text: "Seasonal vegetables and salads, picked and packed with care.",
    img: "images/hero/slide-3.webp",
    imgSm: "images/hero/slide-3-sm.webp",
  },
];

export type Highlight = { id: string; title: string; text: string; ill: string; icon: string };
export const HIGHLIGHTS: Highlight[] = [
  { id: "treat", title: "Treat Yourself", text: "Live salad bar & barbecue, gourmet salads, buffet lunch, beverages and tea.", ill: "bowl", icon: "fork" },
  { id: "fun", title: "Fun Activities", text: "Pottery making, make your own healthy bucket and more.", ill: "fun", icon: "sparkle" },
  { id: "tour", title: "Farm Tour & Knowledge Sharing", text: "A guided farm walk to discover how food is grown and cared for.", ill: "farm", icon: "map" },
  { id: "sow", title: "Sow & Grow", text: "Kids sow a seed in a planter and take it home to grow.", ill: "sow", icon: "sprout" },
];

/* Founder's message: `bio` is the opening shown on the card; `bioFull` paragraphs open with "Read the full message".
   Team: add { id, name, role, img } entries once the team photos and names are supplied; the "Meet the Team" section appears then. */
export type Founder = { id: string; name: string; role: string; title: string; bio: string; bioFull: string[]; closing: string; tagline: string; img: string };
export const FOUNDERS: Founder[] = [
  {
    id: "shankey-kaushik",
    name: "Shankey Kaushik",
    role: "Founder | Salad Street Farms",
    title: "A Personal Mission. A Healthier Tomorrow.",
    bio: "I believe one of life’s greatest blessings is living a long and healthy life with the people we love – watching our children grow, being part of their journeys, celebrating their achievements and creating beautiful memories together.",
    bioFull: [
      "We all aspire to live a long, healthy and fulfilling life with our families. Yet, in our fast-paced lives, the importance of everyday food choices and their impact on our well-being often gets overlooked.",
      "This thought has always stayed with me.",
      "We may not have complete control over the air we breathe or the water around us, but we can certainly make more conscious choices about the food we put on our plates.",
      "That belief became the inspiration behind Salad Street.",
      "A qualified Chartered Accountant by profession, I have always felt a deep personal connection with health and wellness. Salad Street is therefore much more than a business venture for me. It is a mission I am emotionally invested in.",
      "My vision is to contribute towards a healthier society by making clean, fresh, nutritious and responsibly grown food more accessible to everyday families.",
      "At Salad Street, we believe that good food begins at the farm. We are committed to responsible farming practices, careful growing, quality and freshness, bringing farm-fresh produce closer to the people who consume it.",
      "Whether through modern farming innovations or traditional agricultural practices, our focus remains unchanged – growing food responsibly, maintaining high standards and building trust through honesty and transparency.",
      "I want Salad Street to inspire a shift in the way people look at food – from simply something we eat to something that nurtures our health, our families and our future.",
      "Because ultimately, we don’t just want to live longer. We want to live healthier, happier and better, with the people who matter most.",
      "If Salad Street can make even a small difference in helping families make better food choices, I would consider that a meaningful achievement.",
    ],
    closing: "With a purpose to nourish lives,",
    tagline: "Eat Better. Live Healthier. Stay Together Longer.",
    img: "/images/founder/shankey-kaushik-portrait.webp",
  },
];
export type TeamMember = { id: string; name: string; role?: string; img: string };
export const TEAM: TeamMember[] = [];

export type Why = { id: string; tab: string; icon: string; title: string; text: string; tbc?: boolean; img: string };
export const WHY: Why[] = [
  { id: "fresh", tab: "Fresh Ingredients", icon: "leaf", title: "Farm Fresh Ingredients", text: "Grown at our own farm, picked fresh and packed with care to bring you the best quality salad greens, herbs and microgreens.", img: "images/why/fresh.webp" },
  { id: "healthy", tab: "Healthy & Nutritious", icon: "heart", title: "Healthy & Nutritious", text: "Wholesome, balanced food made for everyday wellness.", tbc: true, img: "images/why/healthy.webp" },
  { id: "variety", tab: "Wide Variety", icon: "grid", title: "Wide Variety", text: "Salad greens, herbs and microgreens, all in one place.", img: "images/why/variety.webp" },
].map((w) => ({ ...w, img: WHY_IMG[w.id] || w.img }));

/* Genuine, verifiable customer reviews only. Empty = the reviews section is hidden. */
export type Review = { name: string; text: string; stars: number; sample?: boolean; img?: string };
export const REVIEWS: Review[] = [];

export type Blog = { slug: string; title: string; excerpt: string; img: string };
export const BLOGS: Blog[] = [
  { slug: "5-healthy-salad-ideas", title: "5 Healthy Salad Ideas for Everyday Meals", excerpt: "Simple salad combinations you can make on a busy weekday." },
  { slug: "why-fresh-ingredients-matter", title: "How Fresh Ingredients Make a Difference", excerpt: "What freshness changes in taste, texture and nutrition." },
  { slug: "from-farm-to-your-bowl", title: "From Farm to Your Bowl: Our Journey", excerpt: "How our produce travels from the field to your plate." },
  { slug: "nutrition-tips-healthier-you", title: "Nutrition Tips for a Healthier You", excerpt: "Small, practical changes for better everyday eating." },
].map((b) => ({ ...b, img: BLOG_IMG[b.slug] || `images/blog/${b.slug}.webp` }));

/* Answers in tbc:true need client confirmation. */
export type Faq = { q: string; a: string; tbc?: boolean };
export const FAQS: Faq[] = [
  { q: "Are your salads really fresh?", a: "Yes. Our greens are grown at our own farm, picked fresh and packed with care." },
  { q: "Can I customize my salad?", a: "Tell us what you would like through the enquiry form and we will let you know what is possible." },
  { q: "Do you offer bulk or corporate orders?", a: "Send your requirement through the enquiry form, choosing “Bulk / corporate order”, and our team will get back to you." },
];
export const REQUIREMENTS = ["Product enquiry", "Bulk / corporate order", "Farm visit / Day Highlights", "Feedback", "Other"];

export const NAV = [
  { label: "Home", href: "/", dd: false },
  { label: "About Us", href: "/about", dd: false },
  { label: "Our Products", href: "/products", dd: true },
  { label: "Recipes", href: "/recipes", dd: false },
  { label: "Events", href: "/events", dd: false },
  { label: "Contact Us", href: "/contact", dd: false },
];

/** Minimum order value (₹) to check out; areas in lib/delivery.ts can set a lower one (Noida, Greater Noida, Ghaziabad: ₹299). */
export const MIN_ORDER = 499;

/* ============================ HELPERS =============================== */
export const inr = (n: number) => "₹ " + Number(n).toFixed(2);
/** Price label: the real price, or "Price on request" until one is confirmed. */
export const priceText = (p: Product, q = 1) => (p.price == null ? "Price on request" : inr(p.price * q));
/** "Rocket Leaves (100 g)", or just the name while no pack size is confirmed. */
export const withWeight = (p: Product) => (p.weight ? `${p.name} (${p.weight})` : p.name);

/** "₹60 per 100 g" from a price and a pack size like "200 g"; null if either is missing. */
export const per100 = (price?: number | null, weight?: string) => {
  const g = weight ? parseFloat(weight) * (/kg/i.test(weight) ? 1000 : 1) : 0;
  if (price == null || !g) return null;
  const v = (price / g) * 100;
  return `₹${Number.isInteger(v) ? v : v.toFixed(2)} per 100 g`;
};

/** WhatsApp order link for one product pack. */
export const waOrderLink = (name: string, weight?: string, price?: number | null) =>
  `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(`Hi, I want ${name}${weight ? " " + weight : ""}${price != null ? " ₹" + price : ""}`)}`;

/** Tell the admin a WhatsApp order button was tapped (fire-and-forget; never blocks the link). */
export const logWaClick = (source: "card" | "bar", productId = "", weight = "") => {
  try {
    navigator.sendBeacon?.("/api/wa-click", new Blob([JSON.stringify({ source, productId, weight })], { type: "application/json" }));
  } catch {
    /* ignore */
  }
};

export const waLink = (text = "") =>
  CONFIG.whatsapp ? `https://wa.me/${CONFIG.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}` : "";

export const enquiryText = (d: Record<string, string>) =>
  `Hello Salad Street,\nName: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone}\nRequirement: ${d.type}\n${d.message}`;

/** Price of one unit including the chosen extras (dressings). */
export const unitPrice = (p: Product, extras: Dressing[] = []) => (p.price == null ? null : p.price + extras.reduce((t, e) => t + e.price, 0));

/** Fixed delivery charge (₹) added to every order. */
export const DELIVERY_FEE = 60;
/** Handling / platform fee (₹) added to every order. 0 = shown to customers as "FREE". */
export const HANDLING_FEE = 0;
/** Everything the customer pays on top of the items. */
export const orderCharges = (items: number) => ({ items, delivery: DELIVERY_FEE, handling: HANDLING_FEE, grand: items + DELIVERY_FEE + HANDLING_FEE });

export const orderText = (lines: { p: Product; q: number; extras?: Dressing[] }[], total: number) =>
  `Hello Salad Street, I'd like to order:\n${lines
    .map(({ p, q, extras }) => {
      const u = unitPrice(p, extras);
      const ex = extras?.length ? `\n   + Extra dressing: ${extras.map((e) => `${e.name} (₹${e.price})`).join(", ")}` : "";
      return `• ${withWeight(p)} × ${q} = ${u == null ? "Price on request" : inr(u * q)}${ex}`;
    })
    .join("\n")}\n${
    lines.some((l) => l.p.price == null) ? `Items total (priced items): ${inr(total)} (other prices on request)` : `Items total: ${inr(total)}`
  }\nDelivery charge: ${inr(DELIVERY_FEE)}\nHandling charge: ${HANDLING_FEE ? inr(HANDLING_FEE) : "FREE"}\nGrand total: ${inr(orderCharges(total).grand)}`;

/** Cart keys are "<id>" for the default pack or "<id>~<variant key>" for another pack size. */
export const baseId = (key: string) => key.split("~")[0];
export const cartProduct = (key: string, list: Product[] = PRODUCTS): Product | undefined => {
  const [id, vk] = key.split("~");
  const p = list.find((x) => x.id === id);
  if (!p || !vk) return p;
  const v = p.variants?.find((x) => x.key === vk);
  return v ? { ...p, id: key, weight: v.weight, price: v.price, pack: v.pack ?? p.pack } : undefined;
};

export const productsInCategory = (id: string, list: Product[] = PRODUCTS) => list.filter((p) => p.cat === id).length;
/** In stock unless explicitly switched off in the admin. */
export const inStock = (p: Product) => p.inStock !== false;

/* ============================ COMING SOON ===========================
   New products not on sale yet. Fill only with confirmed items; empty = section hidden.
   Example: { name: "Red Amaranth", weight: "100 g", img: "/images/packs/red-amaranth.webp" }
   img stays "" until a photo is uploaded in the admin (Coming Soon page); a leaf tile is shown meanwhile. */
export type SoonItem = { name: string; weight?: string; img: string; tint?: string };
export const COMING_SOON: SoonItem[] = [
  { name: "Bell Pepper", img: "/images/soon/bell-pepper.webp" },
  { name: "Zucchini", img: "/images/soon/zucchini.webp" },
  { name: "Cherry Tomatoes", img: "/images/soon/cherry-tomatoes.webp" },
  { name: "Broccoli", img: "/images/soon/broccoli.webp" },
  { name: "Cabbage", img: "" },
  { name: "Methi", img: "/images/soon/methi.webp" },
];

/* ============================ DELIVERY CALENDAR =====================
   Dates customers cannot reserve at checkout (holidays, farm closures), as "YYYY-MM-DD".
   Sundays are always closed. */
export const BLOCKED_DATES: string[] = [];
/** Delivery window: harvested fresh every morning, delivered the same day in this window (no slot choice at checkout). */
export const DELIVERY_WINDOW = "2 PM–7 PM";

/* ============================ EVENTS ================================
   Photo albums of Salad Street events, managed in the admin (Events page). Each album has a caption. */
export type Album = { id: string; title: string; caption: string; date?: string; photos: string[]; createdAt: string };
