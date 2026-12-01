import {
  ArrowLeft,
  CakeSlice,
  Coffee,
  GlassWater,
  LayoutGrid,
  Sandwich,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Category, Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/persian";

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
        aria-current={current === undefined ? "page" : undefined}
      >
        <LayoutGrid aria-hidden="true" size={19} /> همه
      </Link>
      {categories.map(({ slug, name }) => {
        const Icon = categoryIcons.get(slug) ?? Coffee;
        return (
          <Link
            key={slug}
            href={`/menu/${slug}`}
            aria-current={current === slug ? "page" : undefined}
          >
            <Icon aria-hidden="true" size={20} /> {name}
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
          <Link href={`/menu/${slug}`} className="category-card">
            <div className="category-photo">
              <Image
                src={photo.src}
                alt=""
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

export type ProductPreview = Pick<
  Product,
  "slug" | "name" | "price" | "photo" | "signature"
>;

export function ProductGrid({
  products,
}: {
  products: readonly ProductPreview[];
}) {
  return (
    <ul className="product-grid" role="list">
      {products.map((product) => (
        <li key={product.slug}>
          <Link href={`/product/${product.slug}`} className="product-card">
            <div className="product-card-image">
              <Image
                src={product.photo.src}
                alt=""
                fill
                sizes="(min-width: 512px) 228px, 45vw"
              />
              {product.signature && <Signature />}
            </div>
            <div className="product-card-content">
              <h2>{product.name}</h2>
              <p className="price">{formatPrice(product.price)}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
