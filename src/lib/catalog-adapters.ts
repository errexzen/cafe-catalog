import "server-only";
import { djangoMediaBase, isLoopbackHttp } from "./django-config.mjs";
import { CatalogUnavailable, boolean, integer, list, nullableText, record, text } from "./django-api";
import type { Cafe, Category, GalleryPhoto, Ingredient, Photo, Product, ProductPreview } from "./catalog-types";

export function slug(value: unknown) {
  const candidate = text(value);
  if (!/^[a-zA-Z0-9_-]+$/.test(candidate)) throw new CatalogUnavailable("invalid-response");
  return candidate;
}

function photo(value: unknown, alt: string): Photo {
  const source = nullableText(value);
  if (!source) return { src: null, alt };
  let media: URL | null;
  try {
    media = djangoMediaBase();
  } catch {
    throw new CatalogUnavailable("configuration");
  }
  if (!media) throw new CatalogUnavailable("configuration");

  let url: URL;
  try {
    url = new URL(source, media.origin);
  } catch {
    return { src: null, alt };
  }
  if (
    url.origin !== media.origin ||
    !url.pathname.startsWith(media.pathname) ||
    !/^[a-zA-Z0-9_./-]+\.(?:jpe?g|png|webp)$/i.test(url.pathname) ||
    url.username || url.password || url.search || url.hash
  ) {
    return { src: null, alt };
  }
  return isLoopbackHttp(url) ? { src: url.href, alt, direct: true } : { src: url.href, alt };
}

function webLink(value: unknown) {
  const source = text(value);
  try {
    const url = new URL(source);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) return url.href;
  } catch {
    // Optional links may be empty.
  }
  return "";
}

export function category(value: unknown): Category {
  const data = record(value);
  return {
    slug: slug(data.slug),
    name: text(data.name),
    description: text(data.description),
    photo: photo(data.image, text(data.image_alt)),
    icon: text(data.icon),
  };
}

export function productPreview(value: unknown): ProductPreview {
  const data = record(value);
  return {
    slug: slug(data.slug),
    category: slug(data.category),
    name: text(data.name),
    shortDescription: text(data.short_description),
    price: integer(data.price_toman),
    photo: photo(data.image, text(data.image_alt)),
    available: boolean(data.is_available),
    signature: boolean(data.is_featured),
  };
}

function ingredient(value: unknown): Ingredient {
  const data = record(value);
  return {
    slug: slug(data.slug),
    name: text(data.name),
    description: text(data.description),
    photo: photo(data.image, text(data.image_alt)),
  };
}

export function product(value: unknown): Product {
  const data = record(value);
  return {
    ...productPreview(value),
    description: text(data.description),
    ingredients: list(data.ingredients).map((assignment) => ingredient(record(assignment).ingredient)),
    allergensReviewed: boolean(data.allergens_reviewed),
    allergens: list(data.allergens).map((allergen) => text(record(allergen).name)),
    additionalPhotos: list(data.additional_images).map((item) => {
      const entry = record(item);
      return photo(entry.image, text(entry.image_alt));
    }),
  };
}

export function cafe(value: unknown): Cafe {
  const data = record(value);
  return {
    name: text(data.name),
    introduction: text(data.introduction),
    story: text(data.story),
    logo: photo(data.logo, ""),
    homepageHero: photo(data.home_hero_image ?? null, text(data.home_hero_image_alt ?? "")),
    photo: photo(data.hero_image, text(data.hero_image_alt)),
    address: text(data.address),
    phone: text(data.phone_number),
    instagramUrl: webLink(data.instagram_url),
    telegramUrl: webLink(data.telegram_url),
    mapsUrl: webLink(data.map_url),
    openingNote: text(data.opening_note),
    hours: list(data.opening_hours).map((value) => {
      const entry = record(value);
      return {
        day: text(entry.day_name),
        opensAt: nullableText(entry.opens_at),
        closesAt: nullableText(entry.closes_at),
        closed: boolean(entry.is_closed),
      };
    }),
  };
}

export function galleryPhoto(value: unknown): GalleryPhoto {
  const data = record(value);
  return {
    id: integer(data.id),
    photo: photo(data.image, text(data.image_alt)),
    title: text(data.title),
    description: text(data.description),
  };
}
