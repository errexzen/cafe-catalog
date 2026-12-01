import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryFilters, ProductGrid } from "@/components/menu";
import { PageToolbar } from "@/components/page-toolbar";
import { catalog } from "@/lib/catalog";

type Props = { params: Promise<{ category: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await catalog.listCategories()).map(({ slug }) => ({
    category: slug,
  }));
}

async function findCategory(params: Props["params"]) {
  const category = await catalog.getCategory((await params).category);
  if (!category) notFound();
  return category;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name, description } = await findCategory(params);
  return { title: name, description };
}

export default async function CategoryPage({ params }: Props) {
  const category = await findCategory(params);
  const [categories, products] = await Promise.all([
    catalog.listCategories(),
    catalog.listProducts(category.slug),
  ]);

  return (
    <>
      <PageToolbar
        title={category.name}
        backHref="/menu"
        backLabel="بازگشت به منو"
      />
      <div className="wrap menu-content">
        <CategoryFilters categories={categories} current={category.slug} />
        {products.length ? (
          <ProductGrid products={products} />
        ) : (
          <p className="search-status">در این دسته هنوز محصولی ثبت نشده است.</p>
        )}
      </div>
    </>
  );
}
