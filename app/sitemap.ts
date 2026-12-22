import type { MetadataRoute } from "next";
import { BLOGS, CONFIG, REVIEWS } from "@/lib/data";
import { getAlbums, getProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [PRODUCTS, albums] = await Promise.all([getProducts(), getAlbums()]);
  const base = CONFIG.siteUrl;
  const pages = ["", "/about", "/products", "/categories", "/highlights", "/recipes", "/events", "/blog", "/faqs", "/contact", "/terms", "/privacy", "/refund"];
  if (REVIEWS.length) pages.push("/reviews");
  return [
    ...pages.map((p) => ({ url: `${base}${p || "/"}`, changeFrequency: "weekly" as const, priority: p ? 0.7 : 1 })),
    ...PRODUCTS.map((p) => ({ url: `${base}/products/${p.id}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...albums.map((a) => ({ url: `${base}/events/${a.id}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...BLOGS.map((b) => ({ url: `${base}/blog/${b.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
