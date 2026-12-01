import { Clock3, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { PageToolbar } from "@/components/page-toolbar";
import { catalog } from "@/lib/catalog";

export const metadata: Metadata = { title: "تماس با ما" };

export default async function ContactPage() {
  const cafe = await catalog.getCafe();
  return (
    <>
      <PageToolbar title="تماس با ما" />
      <section
        className="wrap contact-scene"
        aria-label="نشانی و ساعت کاری کافه"
      >
        <span className="contact-pin">
          <MapPin aria-hidden="true" size={28} />
        </span>
        <dl className="visit-details">
          <div>
            <dt>
              <MapPin aria-hidden="true" size={18} /> نشانی
            </dt>
            <dd>{cafe.address}</dd>
          </div>
          <div>
            <dt>
              <Clock3 aria-hidden="true" size={18} /> ساعت کاری
            </dt>
            <dd>{cafe.hours}</dd>
          </div>
        </dl>
        <a href={cafe.mapsUrl} className="button button-secondary">
          <MapPin aria-hidden="true" size={17} /> دیدن نشانی روی نقشه
        </a>
      </section>
    </>
  );
}
