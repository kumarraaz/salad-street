/* SERVER-ONLY: clean a dressing (add-on) from the admin form. */
import type { Dressing } from "./data";
import { str } from "./api";

export function dressingFromBody(b: Record<string, unknown>): Omit<Dressing, "id"> | string {
  const name = str(b.name, 60);
  if (!name) return "Dressing name is required.";
  const n = Number(b.price);
  if (!Number.isFinite(n) || n < 0 || n > 5000) return "Enter a valid price in rupees.";
  return { name, price: Math.round(n * 100) / 100 };
}
