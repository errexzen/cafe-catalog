import type { Metadata } from "next";
import Link from "next/link";
import { CafeScene } from "@/components/cafe-scene";

export const metadata: Metadata = { title: "داستان ما" };

export default function StoryPage() {
  return (
    <article>
      <CafeScene story />
      <section
        id="our-story"
        className="wrap story-copy"
        aria-labelledby="story-heading"
      >
        <h2 id="story-heading">داستان ما</h2>
        <p>
          برونست را برای وقت‌هایی ساختیم که یک فنجان قهوه به گفت‌وگویی طولانی
          بدل می‌شود.
        </p>
        <p>
          دانه‌ها را برای هر فنجان تازه آسیاب می‌کنیم و همیشه گوشه‌ای از میز
          برای یک تکه شیرینی خالی می‌گذاریم. برای اسپرسوی صبحگاهی یا پناه گرفتن
          از باران رشت، می‌توانید اینجا کمی بیشتر بمانید.
        </p>
        <Link href="/contact" className="button button-secondary">
          نشانی و ساعت کاری
        </Link>
      </section>
    </article>
  );
}
