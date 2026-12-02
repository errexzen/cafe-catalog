import type { Metadata } from "next";
import { CategoryFilters, CategoryGrid } from "@/components/menu";
import { MenuBrowser } from "@/components/menu-browser";
import { catalog } from "@/lib/catalog";

export const metadata: Metadata = { title: "منو" };

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function MenuPage({ searchParams }: Props) {
  const [categories, { q }] = await Promise.all([catalog.listCategories(), searchParams]);
  const initialQuery = typeof q === "string" ? q.slice(0, 120) : "";

  return (
    <MenuBrowser initialQuery={initialQuery}>
      {categories.length ? (
        <>
          <CategoryFilters categories={categories} />
          <CategoryGrid categories={categories} />
        </>
      ) : <p className="search-status">هنوز دسته‌ای در منو منتشر نشده است.</p>}
    </MenuBrowser>
  );
}
