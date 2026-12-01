import { Clock3, MapPin } from "lucide-react";
import Link from "next/link";
import { catalog } from "@/lib/catalog";
import { siteLinks } from "@/lib/navigation";
import { Brand } from "./brand";

export async function SiteFooter() {
  const cafe = await catalog.getCafe();

  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <Brand />
        <div className="footer-info">
          <Link href="/contact">
            <MapPin aria-hidden="true" size={16} />
            {cafe.address}
          </Link>
          <span>
            <Clock3 aria-hidden="true" size={16} />
            {cafe.hours}
          </span>
        </div>
        <nav className="footer-navigation" aria-label="پیوندهای پایین صفحه">
          {siteLinks
            .filter(({ href }) => href !== "/")
            .map(({ href, label }) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
        </nav>
      </div>
    </footer>
  );
}
