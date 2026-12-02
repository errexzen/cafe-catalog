import "server-only";
import { cache } from "react";
import { cafe, category, galleryPhoto, product, productPreview } from "./catalog-adapters";
import { CatalogUnavailable, readDetail, readList } from "./django-api";

const isSlug = (slug: string) => /^[a-zA-Z0-9_-]+$/.test(slug);

export const catalog = {
  listCategories: cache(() => readList("categories/", category)),
  getCategory: cache((slug: string) =>
    isSlug(slug) ? readDetail(`categories/${slug}/`, category) : Promise.resolve(null),
  ),
  listProducts(categorySlug?: string, search?: string) {
    return readList("products/", productPreview, {
      ...(categorySlug ? { category: categorySlug } : {}),
      ...(search ? { search } : {}),
    });
  },
  getProduct: cache((slug: string) =>
    isSlug(slug) ? readDetail(`products/${slug}/`, product) : Promise.resolve(null),
  ),
  getCafe: cache(() => readDetail("cafe/", cafe)),
  listGallery: cache(() => readList("gallery/", galleryPhoto)),
};

export async function getCafeForLayout() {
  try {
    return await catalog.getCafe();
  } catch (error) {
    // Keep global navigation usable on 404 and outage pages.
    if (!(error instanceof CatalogUnavailable)) throw error;
    return null;
  }
}
