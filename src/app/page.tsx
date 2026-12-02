import { ChevronDown, Coffee } from "lucide-react";
import Link from "next/link";
import { CafeScene } from "@/components/cafe-scene";
import { CatalogImage } from "@/components/catalog-image";
import { CoffeeJourney } from "@/components/coffee-journey";
import { CategoryGrid } from "@/components/menu";
import { SiteHeader } from "@/components/site-header";
import { catalog } from "@/lib/catalog";

export default async function HomePage() {
  const [categories, cafe] = await Promise.all([catalog.listCategories(), catalog.getCafe()]);

  return (
    <>
      <SiteHeader logo={cafe?.logo} />
      <section className="hero scene" aria-labelledby="hero-title">
        <div className="scene-photo">
          <CatalogImage
            photo={cafe?.homepageHero.src ? cafe.homepageHero : { src: "/images/hero-cup-steam.webp", alt: "" }}
            fill
            preload
            sizes="(min-width: 512px) 512px, 100vw"
          />
        </div>
        <div className="wrap hero-copy">
          <p className="hero-brand">{cafe?.name || "کافه برونست"}</p>
          <h1 id="hero-title">منوی کافه</h1>
          <p className="hero-description">
            {cafe?.introduction || "قهوه، نوشیدنی، دسر و غذای کافه را در منو ببینید."}
          </p>
          <Link href="/menu" prefetch={false} className="button button-primary">
            <Coffee aria-hidden="true" size={18} /> مشاهده منو
          </Link>
        </div>
        <a
          className="hero-scroll icon-button"
          href="#coffee-journey"
          aria-label="از دانه تا فنجان"
        >
          <ChevronDown aria-hidden="true" size={25} />
        </a>
      </section>

      <CoffeeJourney />

      <section className="wrap home-menu" aria-labelledby="home-menu-title">
        <div className="section-heading">
          <h2 id="home-menu-title">منوی کافه</h2>
          <Link href="/menu" prefetch={false} className="text-link">
            دیدن همهٔ دسته‌ها
          </Link>
        </div>
        {categories.length
          ? <CategoryGrid categories={categories} nested />
          : <p className="search-status">هنوز دسته‌ای در منو منتشر نشده است.</p>}
      </section>

      {cafe && <CafeScene cafe={cafe} />}
    </>
  );
}
