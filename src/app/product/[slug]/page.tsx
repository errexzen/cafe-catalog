import { AlertCircle } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Signature } from "@/components/menu";
import { PageToolbar } from "@/components/page-toolbar";
import { allergenNames, catalog, type Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/persian";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await catalog.listProducts()).map(({ slug }) => ({ slug }));
}

async function findProduct(params: Props["params"]) {
  const product = await catalog.getProduct((await params).slug);
  if (!product) notFound();
  return product;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name, description } = await findProduct(params);
  return { title: name, description };
}

function Ingredients({ product }: { product: Product }) {
  const { ingredients, ingredientArt } = product;
  return (
    <section aria-labelledby="ingredients-title" className="product-section">
      <h2 id="ingredients-title">ترکیبات</h2>
      <ul
        className={ingredientArt ? "ingredient-tiles" : "ingredient-list"}
        role="list"
      >
        {ingredients.map((ingredient) => {
          const icon = ingredientArt?.[ingredient];
          return (
            <li key={ingredient}>
              {icon && (
                <Image
                  className="ingredient-image"
                  src={`/images/ingredient-${icon}.webp`}
                  alt=""
                  width={42}
                  height={42}
                />
              )}
              <span>{icon ? ingredient.split(" (")[0] : ingredient}</span>
            </li>
          );
        })}
      </ul>
      {ingredientArt &&
        ingredients
          .filter(
            (ingredient) =>
              ingredientArt[ingredient] && ingredient.includes(" ("),
          )
          .map((ingredient) => (
            <p className="ingredient-note" key={ingredient}>
              {ingredient.replace(" (", " شامل ").replace(/\)$/, " است.")}
            </p>
          ))}
    </section>
  );
}

export default async function ProductPage({ params }: Props) {
  const product = await findProduct(params);
  const category = await catalog.getCategory(product.category);

  return (
    <article className="product-page">
      <div className="product-media">
        <Image
          src={product.photo.src}
          alt={product.photo.alt}
          fill
          preload
          sizes="(min-width: 512px) 512px, 100vw"
        />
        <PageToolbar
          backHref={category ? `/menu/${category.slug}` : "/menu"}
          backLabel={
            category ? `بازگشت به دستهٔ ${category.name}` : "بازگشت به منو"
          }
        />
      </div>

      <div className="wrap product-details">
        {product.signature && <Signature />}
        <h1>{product.name}</h1>
        <p className="product-description">{product.description}</p>
        <p className="price product-price">{formatPrice(product.price)}</p>

        <Ingredients product={product} />

        {product.detailPhoto && (
          <div className="product-detail-photo">
            <Image
              src={product.detailPhoto.src}
              alt={product.detailPhoto.alt}
              fill
              sizes="(min-width: 512px) 476px, 91vw"
            />
          </div>
        )}

        <section aria-labelledby="allergens-title" className="product-section">
          <h2 id="allergens-title">
            <AlertCircle aria-hidden="true" size={17} /> مواد حساسیت‌زا
          </h2>
          <p>
            {product.allergens.length
              ? `حاوی ${product.allergens.map((allergen) => allergenNames[allergen]).join("، ")}.`
              : "برای این دستور، مادهٔ حساسیت‌زایی ثبت نشده است."}
          </p>
          <p className="ingredient-note">
            اگر حساسیت غذایی دارید، برای اطلاع از احتمال تماس با سایر مواد با
            کارکنان کافه صحبت کنید.
          </p>
        </section>
      </div>
    </article>
  );
}
