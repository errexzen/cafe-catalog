import { AlertCircle } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogImage } from "@/components/catalog-image";
import { Signature, UnavailableBadge } from "@/components/menu";
import { PageToolbar } from "@/components/page-toolbar";
import { catalog } from "@/lib/catalog";
import type { Ingredient, Photo, Product } from "@/lib/catalog-types";
import { formatPrice } from "@/lib/persian";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await catalog.getProduct((await params).slug);
  return product ? { title: product.name, description: product.description } : {};
}

const ingredientArtwork = new Map([
  ["double-espresso", "/images/ingredient-coffee.webp"],
  ["whole-milk", "/images/ingredient-milk.webp"],
  ["caramel-sauce", "/images/ingredient-caramel.webp"],
  ["ice", "/images/ingredient-ice.webp"],
]);

function ingredientPhoto(ingredient: Ingredient): Photo {
  return ingredient.photo.src
    ? ingredient.photo
    : { src: ingredientArtwork.get(ingredient.slug) ?? null, alt: "" };
}

function Ingredients({ ingredients }: { ingredients: Product["ingredients"] }) {
  const entries = ingredients.map((ingredient) => ({ ingredient, photo: ingredientPhoto(ingredient) }));
  const illustrated = entries.some(({ photo }) => photo.src);
  return (
    <section aria-labelledby="ingredients-title" className="product-section">
      <h2 id="ingredients-title">ترکیبات</h2>
      {entries.length ? (
        <ul className={illustrated ? "ingredient-tiles" : "ingredient-list"} role="list">
          {entries.map(({ ingredient, photo }) => (
            <li key={ingredient.slug}>
              {illustrated && <CatalogImage className="ingredient-image" photo={photo} width={42} height={42} />}
              <span>{ingredient.name}</span>
            </li>
          ))}
        </ul>
      ) : <p>هنوز ترکیبات این محصول ثبت نشده است.</p>}
      {ingredients.map(({ slug, name, description }) => description && (
        <p className="ingredient-note" key={slug}>{name}، {description}</p>
      ))}
    </section>
  );
}

export default async function ProductPage({ params }: Props) {
  const product = await catalog.getProduct((await params).slug);
  if (!product) notFound();
  const category = await catalog.getCategory(product.category);

  return (
    <article className="product-page">
      <div className="product-media">
        <CatalogImage photo={product.photo} fill preload sizes="(min-width: 512px) 512px, 100vw" />
        <PageToolbar
          backHref={category ? `/menu/${category.slug}` : "/menu"}
          backLabel={category ? `بازگشت به دستهٔ ${category.name}` : "بازگشت به منو"}
        />
      </div>

      <div className="wrap product-details">
        {(product.signature || !product.available) && (
          <div className="product-badges">
            {product.signature && <Signature />}
            {!product.available && <UnavailableBadge />}
          </div>
        )}
        <h1>{product.name}</h1>
        <p className="product-description">{product.description}</p>
        <p className="price product-price">{formatPrice(product.price)}</p>

        <Ingredients ingredients={product.ingredients} />

        {product.additionalPhotos.map((photo, index) => (
          <div className="product-detail-photo" key={`${photo.src}-${index}`}>
            <CatalogImage photo={photo} fill sizes="(min-width: 512px) 476px, 91vw" />
          </div>
        ))}

        <section aria-labelledby="allergens-title" className="product-section">
          <h2 id="allergens-title">
            <AlertCircle aria-hidden="true" size={17} /> مواد حساسیت‌زا
          </h2>
          {product.allergensReviewed ? (
            <p>{product.allergens.length
              ? `حاوی ${product.allergens.join("، ")}.`
              : "پس از بررسی، مادهٔ حساسیت‌زایی برای این محصول اعلام نشده است."}</p>
          ) : (
            <>
              <p>اطلاعات حساسیت‌زاهای این محصول هنوز تأیید نشده است.</p>
              {product.allergens.length > 0 && (
                <p>موارد ثبت‌شده: {product.allergens.join("، ")}</p>
              )}
            </>
          )}
          <p className="ingredient-note">
            در صورت داشتن حساسیت غذایی، از کارکنان کافه سؤال کنید.
          </p>
        </section>
      </div>
    </article>
  );
}
