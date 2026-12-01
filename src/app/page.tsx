import { ChevronDown, Coffee } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CafeScene } from "@/components/cafe-scene";
import { CoffeeJourney } from "@/components/coffee-journey";
import { CategoryGrid } from "@/components/menu";
import { catalog } from "@/lib/catalog";

export default async function HomePage() {
  const categories = await catalog.listCategories();

  return (
    <>
      <section className="hero scene" aria-labelledby="hero-title">
        <div className="scene-photo">
          <Image
            src="/images/hero-cup-steam.webp"
            alt=""
            fill
            preload
            sizes="(min-width: 512px) 512px, 100vw"
          />
        </div>
        <div className="wrap hero-copy">
          <p className="hero-brand">کافه برونست</p>
          <h1 id="hero-title">منوی کافه</h1>
          <p className="hero-description">
            قهوهٔ تازه‌دم، دسرهای خانگی و غذاهای تازه را در منوی کافه ببینید.
          </p>
          <Link href="/menu" className="button button-primary">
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
          <Link href="/menu" className="text-link">
            دیدن همهٔ دسته‌ها
          </Link>
        </div>
        <CategoryGrid categories={categories} nested />
      </section>

      <CafeScene />
    </>
  );
}
