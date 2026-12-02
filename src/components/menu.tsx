import {
  ArrowLeft,
  CakeSlice,
  Coffee,
  GlassWater,
  LayoutGrid,
  Sandwich,
  Star,
} from "lucide-react";
import Link from "next/link";
import type { Category, ProductPreview } from "@/lib/catalog-types";
import { formatPrice } from "@/lib/persian";
import { CatalogImage } from "./catalog-image";

const categoryIcons = new Map([
  ["coffee", Coffee],
  ["beverages", GlassWater],
  ["desserts", CakeSlice],
  ["food", Sandwich],
]);

export function CategoryFilters({
  categories,
  current,
}: {
  categories: readonly Category[];
  current?: string;
}) {
  return (
    <nav aria-label="دسته‌بندی‌های منو" className="category-filters">
      <Link
        href="/menu"
        prefetch={false}
        aria-current={current === undefined ? "page" : undefined}
      >
        <LayoutGrid aria-hidden="true" size={19} /> همه
      </Link>
      {categories.map(({ slug, name, icon }) => {
        const Icon = categoryIcons.get(icon) ?? Coffee;
        return (
          <Link
            key={slug}
            href={`/menu/${slug}`}
            prefetch={false}
            aria-current={current === slug ? "page" : undefined}
          >
            <Icon aria-hidden="true" size={20} /> <span className="category-filter-label">{name}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function CategoryGrid({
  categories,
  nested = false,
}: {
  categories: readonly Category[];
  nested?: boolean;
}) {
  const Heading = nested ? "h3" : "h2";
  return (
    <ul className="category-grid" role="list">
      {categories.map(({ slug, name, description, photo }) => (
        <li key={slug}>
          <Link href={`/menu/${slug}`} prefetch={false} className="category-card">
            <div className="category-photo">
              <CatalogImage
                photo={photo}
                fill
                sizes="(min-width: 512px) 320px, 62vw"
              />
            </div>
            <div className="category-content">
              <Heading>{name}</Heading>
              <p>{description}</p>
            </div>
            <span className="category-link-icon">
              <ArrowLeft aria-hidden="true" size={17} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Signature() {
  return (
    <span className="signature">
      <Star aria-hidden="true" size={13} fill="currentColor" /> ویژهٔ کافه
    </span>
  );
}

export function UnavailableBadge() {
  return <span className="availability-badge">ناموجود</span>;
}

export function ProductGrid({
  products,
}: {
  products: readonly ProductPreview[];
}) {
  return (
    <ul className="product-grid" role="list">
      {products.map((product) => (
        <li key={product.slug}>
          <Link href={`/product/${product.slug}`} prefetch={false} className="product-card">
            <div className="product-card-image">
              <CatalogImage
                photo={product.photo}
                fill
                sizes="(min-width: 512px) 228px, 45vw"
              />
              {product.signature && <Signature />}
            </div>
            <div className="product-card-content">
              <h2>{product.name}</h2>
              <p className="price">{formatPrice(product.price)}</p>
              {!product.available && <UnavailableBadge />}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
