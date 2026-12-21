/** Delivery area: Delhi NCR only. The delivery charge is confirmed on WhatsApp (no free delivery).
    Minimum order: MIN_ORDER everywhere, except areas with their own minOrder (Noida, Greater Noida, Ghaziabad: ₹299). */
import { MIN_ORDER } from "./data";

type Area = { name: string; minOrder?: number; test: (pin: number) => boolean };
const range = (a: number, b: number) => (n: number) => n >= a && n <= b;

const AREAS: Area[] = [
  { name: "Gurugram", test: (n) => range(122001, 122099)(n) || [122101, 122102, 122103, 122413, 122414, 122503, 122505, 122506].includes(n) },
  { name: "Delhi", test: range(110001, 110099) },
  { name: "Noida / Greater Noida", minOrder: 299, test: range(201301, 201318) },
  { name: "Ghaziabad", minOrder: 299, test: (n) => range(201001, 201021)(n) || n === 201102 },
  { name: "Faridabad", test: range(121001, 121013) },
];

export type PinResult = { status: "empty" | "invalid" | "no" | "ok"; area?: string; minOrder?: number };

export function checkPin(pin: string): PinResult {
  const p = (pin || "").replace(/\D/g, "");
  if (!p) return { status: "empty" };
  if (p.length !== 6) return { status: "invalid" };
  const a = AREAS.find((x) => x.test(Number(p)));
  return a ? { status: "ok", area: a.name, ...(a.minOrder ? { minOrder: a.minOrder } : {}) } : { status: "no" };
}

/** Delivery charge text for an order (never invents a fee). */
export function deliveryNote(r: PinResult) {
  if (r.status !== "ok") return "";
  return `Delivery charge confirmed on WhatsApp (${r.area})`;
}

/** Minimum order value (₹) for this pin code: the area's own minimum, else MIN_ORDER. */
export const minOrderFor = (r: PinResult) => (r.status === "ok" && r.minOrder ? r.minOrder : MIN_ORDER);
