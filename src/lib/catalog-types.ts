export type Photo = {
  src: string | null;
  alt: string;
  direct?: true;
};

export type Category = {
  slug: string;
  name: string;
  description: string;
  photo: Photo;
  icon: string;
};

export type ProductPreview = {
  slug: string;
  category: string;
  name: string;
  shortDescription: string;
  price: number;
  photo: Photo;
  available: boolean;
  signature: boolean;
};

export type Ingredient = {
  slug: string;
  name: string;
  description: string;
  photo: Photo;
};

export type Product = ProductPreview & {
  description: string;
  ingredients: readonly Ingredient[];
  allergensReviewed: boolean;
  allergens: readonly string[];
  additionalPhotos: readonly Photo[];
};

export type Cafe = {
  name: string;
  introduction: string;
  story: string;
  logo: Photo;
  homepageHero: Photo;
  photo: Photo;
  address: string;
  phone: string;
  instagramUrl: string;
  telegramUrl: string;
  mapsUrl: string;
  openingNote: string;
  hours: readonly {
    day: string;
    opensAt: string | null;
    closesAt: string | null;
    closed: boolean;
  }[];
};

export type GalleryPhoto = {
  id: number;
  photo: Photo;
  title: string;
  description: string;
};
