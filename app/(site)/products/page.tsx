import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES, categoriesWithProducts } from "@/lib/data";
import { getProducts } from "@/lib/store";
import { PageHero } from "@/components/ui";
import { ProductGrid } from "@/components/Products";
import { DeliveryStrip } from "@/components/PackShop";

export const metadata: Metadata = {
  title: "Products",
  description: "Shop fresh hydroponic salad greens, herbs and microgreens from Salad Street Farms. Harvested every morning and delivered in Delhi NCR.",
  alternates: { canonical: "/products" },
};

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ cat?: string | string[] }> }) {
  const sp = await searchParams;
  const PRODUCTS = await getProducts();
  const catParam = Array.isArray(sp.cat) ? sp.cat[0] : sp.cat;
  const c = CATEGORIES.find((x) => x.id === (catParam || ""));
  const list = c ? PRODUCTS.filter((p) => p.cat === c.id) : PRODUCTS;
  return (
    <>
      <PageHero
        title={c ? c.name : "All Products"}
        sub="Salad greens, herbs and microgreens from our farm."
        trail={c ? [{ label: "Products", href: "/products" }, { label: c.name }] : [{ label: "Products" }]}
        art="bowlH"
      />
      <section className="sec">
        <div className="wrap">
          <DeliveryStrip />
          <nav className="chips" aria-label="Filter by category">
            <Link className="chip" href="/products" aria-current={!c}>
              All ({PRODUCTS.length})
            </Link>
            {categoriesWithProducts(PRODUCTS).map((x) => (
              <Link className="chip" key={x.id} href={`/products?cat=${x.id}`} aria-current={!!c && c.id === x.id}>
                {x.name} ({PRODUCTS.filter((p) => p.cat === x.id).length})
              </Link>
            ))}
          </nav>
          <ProductGrid list={list} />
        </div>
      </section>
    </>
  );
}
