import type { Metadata } from "next";
import { CategoryFilters, CategoryGrid } from "@/components/menu";
import { MenuBrowser } from "@/components/menu-browser";
import { catalog } from "@/lib/catalog";
import { normalizeSearch } from "@/lib/persian";

export const metadata: Metadata = { title: "منو" };

export default async function MenuPage() {
  const [categories, products] = await Promise.all([
    catalog.listCategories(),
    catalog.listProducts(),
  ]);
  const entries = products.map(
    ({
      slug,
      category,
      name,
      description,
      price,
      ingredients,
      photo,
      signature,
    }) => ({
      slug,
      name,
      price,
      photo,
      signature,
      searchText: normalizeSearch(
        [
          name,
          slug,
          description,
          ...ingredients,
          categories.find((entry) => entry.slug === category)?.name ?? "",
        ].join(" "),
      ),
    }),
  );

  return (
    <MenuBrowser products={entries}>
      <CategoryFilters categories={categories} />
      <CategoryGrid categories={categories} />
    </MenuBrowser>
  );
}
