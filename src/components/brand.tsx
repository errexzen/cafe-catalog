import Link from "next/link";
import type { Photo } from "@/lib/catalog-types";
import { CatalogImage } from "./catalog-image";

export function Brand({ logo }: { logo?: Photo }) {
  return (
    <Link href="/" prefetch={false} className="brand" dir="ltr">
      {logo?.src ? <CatalogImage photo={logo} className="brand-logo" width={26} height={30} /> : <svg
        aria-hidden="true"
        width="31"
        height="34"
        viewBox="0 0 32 36"
        fill="none"
      >
        <path
          d="M16 2C8 2 3 8.8 3 17c0 7.4 4.5 13.8 13 17 8.5-3.2 13-9.6 13-17C29 8.8 24 2 16 2Z"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M16 33c.8-8.4-4.3-13.3-7.6-18C4.8 10 8.6 4.3 13 3m3 30c-.8-8.4 4.3-13.3 7.6-18C27.2 10 23.4 4.3 19 3"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M16 26c0-5.5.4-9.8 2.4-13.6"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>}
      <span lang="en">BrewNest</span>
      <span className="sr-only" dir="rtl">
        ، صفحهٔ اصلی
      </span>
    </Link>
  );
}
