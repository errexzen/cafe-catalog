import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/estedad";
import "@fontsource-variable/vazirmatn";
import { SiteFooter } from "@/components/site-footer";
import { getCafeForLayout } from "@/lib/catalog";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "کافه برونست", template: "%s | کافه برونست" },
  description:
    "منوی کافه برونست. قهوه‌ها، نوشیدنی‌ها، دسرها و غذاها را همراه با قیمت و ترکیبات ببینید.",
};

export const viewport: Viewport = {
  themeColor: "#0a0908",
  colorScheme: "dark",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const cafe = await getCafeForLayout();
  return (
    <html lang="fa" dir="rtl">
      <body>
        <a className="skip-link" href="#main-content">
          رفتن به محتوای اصلی
        </a>
        <div className="site-shell">
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter cafe={cafe} />
        </div>
      </body>
    </html>
  );
}
