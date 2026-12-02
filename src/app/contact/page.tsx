import { Clock3, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { PageToolbar } from "@/components/page-toolbar";
import { commonHours, formatHours } from "@/lib/cafe-hours";
import { catalog } from "@/lib/catalog";
import { formatDigits, phoneDigits } from "@/lib/persian";

export const metadata: Metadata = { title: "تماس با ما" };

export default async function ContactPage() {
  const cafe = await catalog.getCafe();
  const dailyHours = cafe && commonHours(cafe.hours);
  return (
    <>
      <PageToolbar title="تماس با ما" />
      {cafe ? (
        <section className="wrap contact-scene" aria-label="نشانی و ساعت کاری کافه">
          <span className="contact-pin"><MapPin aria-hidden="true" size={28} /></span>
          <dl className="visit-details">
            <div>
              <dt><MapPin aria-hidden="true" size={18} /> نشانی</dt>
              <dd>{cafe.address || "هنوز ثبت نشده است."}</dd>
            </div>
            <div>
              <dt><Clock3 aria-hidden="true" size={18} /> ساعت کاری</dt>
              <dd>
                {dailyHours || (cafe.hours.length ? (
                  <ul className="hours-list" role="list">
                    {cafe.hours.map((row) => <li key={row.day}>{row.day}، {formatHours(row)}</li>)}
                  </ul>
                ) : cafe.openingNote || "هنوز ثبت نشده است.")}
              </dd>
            </div>
            {cafe.phone && (
              <div>
                <dt><Phone aria-hidden="true" size={18} /> تلفن</dt>
                <dd><a href={`tel:${phoneDigits(cafe.phone)}`}><bdi dir="ltr">{formatDigits(cafe.phone)}</bdi></a></dd>
              </div>
            )}
          </dl>
          <div className="contact-links">
            {cafe.mapsUrl && <a href={cafe.mapsUrl} className="button button-secondary">
              <MapPin aria-hidden="true" size={17} /> دیدن نشانی روی نقشه
            </a>}
            {cafe.instagramUrl && <a href={cafe.instagramUrl} className="button button-secondary">اینستاگرام</a>}
            {cafe.telegramUrl && <a href={cafe.telegramUrl} className="button button-secondary">تلگرام</a>}
          </div>
        </section>
      ) : <div className="wrap empty-page"><p>هنوز اطلاعات تماس کافه منتشر نشده است.</p></div>}
    </>
  );
}
