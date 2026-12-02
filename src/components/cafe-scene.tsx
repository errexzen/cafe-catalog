import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Cafe } from "@/lib/catalog-types";
import { CatalogImage } from "./catalog-image";

export function CafeScene({ cafe, story = false }: { cafe: Cafe; story?: boolean }) {
  const Heading = story ? "h1" : "h2";

  return (
    <section className="cafe-scene scene" aria-labelledby="cafe-title">
      <div className="scene-photo">
        <CatalogImage
          photo={cafe.photo}
          fill
          preload={story}
          sizes="(min-width: 512px) 512px, 100vw"
        />
      </div>
      <div className="wrap cafe-scene-copy">
        <Heading id="cafe-title">کافهٔ ما</Heading>
        <p>{cafe.introduction}</p>
        <Link href={story ? "#our-story" : "/story"} prefetch={false} className="scene-link">
          داستان ما{" "}
          <span>
            <ArrowLeft aria-hidden="true" size={18} />
          </span>
        </Link>
      </div>
    </section>
  );
}
