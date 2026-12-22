import type { Metadata } from "next";
import Link from "next/link";
import { categoriesWithProducts, productsInCategory } from "@/lib/data";
import { getProducts } from "@/lib/store";
import { CtaRow, PageHero } from "@/components/ui";
import Media from "@/components/Media";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse Salad Street Farms by category: leafy greens, salad greens, lettuce, herbs and microgreens, grown fresh and delivered in Delhi NCR.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const products = await getProducts();
  return (
    <>
      <PageHero title="All Categories" sub="Choose a category to browse its products." trail={[{ label: "Categories" }]} art="bowlH" />
      <section className="sec">
        <div className="wrap">
          <div className="pgrid">
            {categoriesWithProducts(products).map((c) => {
              const n = productsInCategory(c.id, products);
              return (
                <Link className="cat" key={c.id} href={`/products?cat=${c.id}`}>
                  <Media src={c.img} label={c.name} alt={c.name} cls="cutout" />
                  <b>{c.name}</b>
                  <small>{n ? `${n} ${n === 1 ? "product" : "products"}` : null}</small>
                </Link>
              );
            })}
          </div>
          <CtaRow label="View All Products" href="/products" />
        </div>
      </section>
    </>
  );
}
