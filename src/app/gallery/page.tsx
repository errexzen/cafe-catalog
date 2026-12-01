import type { Metadata } from "next";
import Image from "next/image";
import { PageToolbar } from "@/components/page-toolbar";
import { catalog } from "@/lib/catalog";

export const metadata: Metadata = { title: "گالری" };

export default async function GalleryPage() {
  const photos = await catalog.listGallery();
  return (
    <>
      <PageToolbar title="گالری" />
      <div className="wrap gallery-grid">
        {photos.map(({ src, alt, caption }) => (
          <figure key={src}>
            <div className="gallery-photo">
              <Image
                src={src}
                alt={alt}
                fill
                sizes="(min-width: 512px) 225px, 45vw"
              />
            </div>
            <figcaption className="sr-only">{caption}</figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
