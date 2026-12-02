import type { Metadata } from "next";
import Link from "next/link";
import { CafeScene } from "@/components/cafe-scene";
import { PageToolbar } from "@/components/page-toolbar";
import { SiteHeader } from "@/components/site-header";
import { catalog } from "@/lib/catalog";

export const metadata: Metadata = { title: "داستان ما" };

export default async function StoryPage() {
  const cafe = await catalog.getCafe();
  if (!cafe) return (
    <>
      <PageToolbar title="داستان ما" />
      <div className="wrap empty-page"><p>هنوز اطلاعات کافه منتشر نشده است.</p></div>
    </>
  );
  return (
    <article>
      <SiteHeader logo={cafe.logo} />
      <CafeScene cafe={cafe} story />
      <section
        id="our-story"
        className="wrap story-copy"
        aria-labelledby="story-heading"
      >
        <h2 id="story-heading">داستان ما</h2>
        <p className="cafe-story-text">{cafe.story}</p>
        <Link href="/contact" prefetch={false} className="button button-secondary">
          نشانی و ساعت کاری
        </Link>
      </section>
    </article>
  );
}
