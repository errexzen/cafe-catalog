import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { catalog } from "@/lib/catalog";

export async function CafeScene({ story = false }: { story?: boolean }) {
  const cafe = await catalog.getCafe();
  const Heading = story ? "h1" : "h2";

  return (
    <section className="cafe-scene scene" aria-labelledby="cafe-title">
      <div className="scene-photo">
        <Image
          src={cafe.photo.src}
          alt={cafe.photo.alt}
          fill
          preload={story}
          sizes="(min-width: 512px) 512px, 100vw"
        />
      </div>
      <div className="wrap cafe-scene-copy">
        <Heading id="cafe-title">کافهٔ ما</Heading>
        <p>جایی برای قهوه، آرامش و گفت‌وگوهای خوب در رشت.</p>
        <Link href={story ? "#our-story" : "/story"} className="scene-link">
          داستان ما{" "}
          <span>
            <ArrowLeft aria-hidden="true" size={18} />
          </span>
        </Link>
      </div>
    </section>
  );
}
