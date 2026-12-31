/* =====================================================================
   SERVER-ONLY data store: products, orders and "notify me" requests.
   One JSON file in DATA_DIR (a Coolify persistent volume mounted at /app/data in production),
   uploaded photos in DATA_DIR/uploads. First run seeds products from lib/data.ts.
   Writes are queued and atomic (temp file + rename), so concurrent requests can't corrupt it.
   ===================================================================== */
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { COMING_SOON, PRODUCTS as SEED, type Album, type Dressing, type Product, type SoonItem } from "./data";

export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const FILE = path.join(DATA_DIR, "store.json");

export type OrderStatus = "new" | "confirmed" | "delivered" | "cancelled";
export type OrderLine = { id: string; name: string; weight: string; price: number; q: number; extras?: { name: string; price: number }[] };
export type Order = {
  id: string;
  createdAt: string;
  status: OrderStatus;
  customer: { name: string; phone: string; address: string; pin: string; note: string };
  delivery: { date: string; slot: string; area?: string; charge?: string };
  payment: string;
  lines: OrderLine[];
  /** Items total, delivery charge, and what the customer pays (total = subtotal + deliveryFee + handlingFee). Older orders have total only. */
  subtotal?: number;
  deliveryFee?: number;
  handlingFee?: number;
  total: number;
  /** Online payment through Razorpay (absent for "pay after confirmation" orders). */
  pay?: OnlinePay;
};
export type OnlinePay = {
  provider: "razorpay";
  rzpOrderId: string;
  amount: number; // rupees
  status: "pending" | "paid" | "failed";
  paymentId?: string;
  method?: string;
  paidAt?: string;
  error?: string;
};
export type NotifyReq = { id: string; createdAt: string; productId: string; productName: string; name: string; phone: string; done: boolean };
export type SoonProduct = SoonItem & { id: string };
/** A tap on a "WhatsApp" order button: the chat happens on WhatsApp, so only the click is recorded. */
export type WaClick = { id: string; createdAt: string; source: string; productId: string; productName: string };
/** A website enquiry (the "Have Any Query?" / Contact form). */
export type Enquiry = { id: string; createdAt: string; name: string; email: string; phone: string; type: string; message: string; done: boolean };
export type Store = { products: Product[]; orders: Order[]; notify: NotifyReq[]; soon: SoonProduct[]; waClicks: WaClick[]; enquiries: Enquiry[]; soonSeeded?: boolean; badgesSeeded?: boolean; dressings: Dressing[]; dressingSeeded?: boolean; catSeeded?: boolean; albums: Album[] };

/* Pages and API routes are bundled separately, so each keeps its own copy; the file's
   modification time tells every copy when another one has saved a change. */
let cache: Store | null = null;
let cacheMtime = 0;
let queue: Promise<unknown> = Promise.resolve();

const seedSoon = (): SoonProduct[] => COMING_SOON.map((s, i) => ({ ...s, id: `cs${i + 1}` }));
/** Default photos by name, so seeded items saved earlier without a photo pick up the supplied one. */
const DEFAULT_SOON_IMG = new Map(COMING_SOON.map((s) => [s.name, s.img]));

async function load(): Promise<Store> {
  const mtime = await fs.stat(FILE).then((s) => s.mtimeMs).catch(() => 0);
  if (cache && mtime === cacheMtime) return cache;
  try {
    const raw = JSON.parse(await fs.readFile(FILE, "utf8")) as Partial<Store>;
    /* One-time: a saved store with no Coming Soon items gets the default list; after that the admin's list wins (even if emptied). */
    const soon = (raw.soonSeeded || raw.soon?.length ? (raw.soon ?? []) : seedSoon()).map((x) => (x.img ? x : { ...x, img: DEFAULT_SOON_IMG.get(x.name) ?? "" }));
    /* One-time: Salad Leaves Mix gets the "Most Selling" badge on a store saved before it existed; after that the admin's choice wins. */
    const products = (raw.products ?? []).map((p) => {
      let q = p;
      if (!raw.badgesSeeded && p.id === "salad-leaves-mix" && !p.badge) q = { ...q, badge: "Most Selling" as const };
      /* One-time: the extra-dressing option is switched on for Salad Leaves Mix; after that the admin's choice wins. */
      if (!raw.dressingSeeded && p.id === "salad-leaves-mix" && p.dressing === undefined) q = { ...q, dressing: true };
      /* One-time: Baby Spinach -> Leafy Greens and Lettuce Mix -> Lettuce (new category list); after that the admin's choice wins. */
      if (!raw.catSeeded && p.id === "baby-spinach" && p.cat === "salad-greens") q = { ...q, cat: "leafy-greens" };
      if (!raw.catSeeded && p.id === "lettuce-mix" && p.cat === "salad-greens") q = { ...q, cat: "lettuce" };
      return q;
    });
    cache = { products, orders: raw.orders ?? [], notify: raw.notify ?? [], soon, waClicks: raw.waClicks ?? [], enquiries: raw.enquiries ?? [], soonSeeded: true, badgesSeeded: true, dressings: raw.dressings ?? [], dressingSeeded: true, catSeeded: true, albums: raw.albums ?? [] };
    cacheMtime = mtime;
  } catch {
    if (cache) return cache; // keep the last good copy if a read races a write
    // First run (or missing file): start from the products in the code.
    cache = { products: SEED.map((p) => ({ ...p, inStock: p.inStock ?? true })), orders: [], notify: [], soon: seedSoon(), waClicks: [], enquiries: [], soonSeeded: true, badgesSeeded: true, dressings: [], dressingSeeded: true, catSeeded: true, albums: [] };
  }
  return cache;
}

async function persist(s: Store) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(s, null, 1));
  await fs.rename(tmp, FILE);
  cacheMtime = await fs.stat(FILE).then((x) => x.mtimeMs).catch(() => 0);
}

/** Read-only snapshot. */
export async function readStore(): Promise<Store> {
  return load();
}

/** Serialized read-modify-write. The callback mutates the store; the result is saved atomically. */
export function writeStore<T>(fn: (s: Store) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const s = await load();
    const out = await fn(s);
    await persist(s);
    return out;
  });
  queue = run.catch(() => undefined);
  return run;
}

export async function getProducts(): Promise<Product[]> {
  return (await load()).products;
}

export async function getDressings(): Promise<Dressing[]> {
  return (await load()).dressings;
}

/** Event albums, newest event first (by date, then by when they were added). */
export async function getAlbums(): Promise<Album[]> {
  return [...(await load()).albums].sort((a, b) => (b.date || b.createdAt).localeCompare(a.date || a.createdAt));
}

export async function getComingSoon(): Promise<SoonProduct[]> {
  return (await load()).soon;
}

export const newId = (prefix: string) => `${prefix}${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "product";
