import type { Metadata } from "next";
import { CatalogImage } from "@/components/catalog-image";
import { PageToolbar } from "@/components/page-toolbar";
import { catalog } from "@/lib/catalog";

export const metadata: Metadata = { title: "گالری" };

export default async function GalleryPage() {
  const photos = await catalog.listGallery();
  return (
    <>
      <PageToolbar title="گالری" />
      {photos.length ? <div className="wrap gallery-grid">
        {photos.map(({ id, photo, title, description }) => (
          <figure key={id}>
            <div className="gallery-photo">
              <CatalogImage
                photo={photo}
                fill
                sizes="(min-width: 512px) 225px, 45vw"
              />
            </div>
            <figcaption className="sr-only">{title}{description ? `؛ ${description}` : ""}</figcaption>
          </figure>
        ))}
      </div> : <div className="wrap empty-page"><p>هنوز تصویری در گالری منتشر نشده است.</p></div>}
    </>
  );
}
