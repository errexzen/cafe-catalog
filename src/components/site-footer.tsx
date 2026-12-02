import { Clock3, MapPin } from "lucide-react";
import Link from "next/link";
import { commonHours } from "@/lib/cafe-hours";
import type { Cafe } from "@/lib/catalog-types";
import { siteLinks } from "@/lib/navigation";
import { Brand } from "./brand";

export function SiteFooter({ cafe }: { cafe: Cafe | null }) {
  const hours = cafe && (cafe.hours.length ? commonHours(cafe.hours) : cafe.openingNote);

  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <Brand logo={cafe?.logo} />
        {cafe && <div className="footer-info">
          {cafe.address && <Link href="/contact" prefetch={false}>
            <MapPin aria-hidden="true" size={16} />
            {cafe.address}
          </Link>}
          {cafe.hours.length || hours ? <Link href="/contact" prefetch={false}>
            <Clock3 aria-hidden="true" size={16} />
            {hours || "ساعت کاری کافه"}
          </Link> : null}
        </div>}
        <nav className="footer-navigation" aria-label="پیوندهای پایین صفحه">
          {siteLinks
            .filter(({ href }) => href !== "/")
            .map(({ href, label }) => (
              <Link key={href} href={href} prefetch={false}>
                {label}
              </Link>
            ))}
        </nav>
      </div>
    </footer>
  );
}
