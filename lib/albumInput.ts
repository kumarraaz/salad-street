/* SERVER-ONLY: clean an event album from the admin form. */
import { str } from "./api";

const photo = (v: unknown) => {
  const s = str(v, 300);
  return /^\/(images|api\/uploads)\/[\w\-./]+$/.test(s) && !s.includes("..") ? s : "";
};

export function albumFromBody(b: Record<string, unknown>): { title: string; caption: string; date?: string; photos: string[] } | string {
  const title = str(b.title, 100);
  if (!title) return "Album title is required.";
  const caption = str(b.caption, 800);
  const date = str(b.date, 10);
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return "Enter a valid date.";
  const photos = (Array.isArray(b.photos) ? b.photos : []).map(photo).filter(Boolean).slice(0, 80);
  if (!photos.length) return "Add at least one photo.";
  return { title, caption, ...(date ? { date } : {}), photos };
}
