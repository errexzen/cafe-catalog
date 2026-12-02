"use client";

import { Menu, X } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useRef, useState } from "react";
import { siteLinks } from "@/lib/navigation";
import type { Photo } from "@/lib/catalog-types";
import { Brand } from "./brand";

export function NavigationToggle() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  return (
    <div
      className="nav-toggle"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <button
        ref={toggle}
        className="icon-button"
        type="button"
        aria-label={open ? "بستن منوی سایت" : "باز کردن منوی سایت"}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
      >
        {open ? (
          <X aria-hidden="true" size={22} />
        ) : (
          <Menu aria-hidden="true" size={23} />
        )}
      </button>
      <div id={panelId} hidden={!open}>
        {open && (
          <MotionConfig reducedMotion="user">
            <motion.nav
              aria-label="منوی اصلی سایت"
              className="nav-panel"
              initial={{ y: -5 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.16 }}
            >
              {siteLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  prefetch={false}
                  aria-current={pathname === href ? "page" : undefined}
                  onClick={() => {
                    setOpen(false);
                    if (pathname === href) toggle.current?.focus();
                  }}
                >
                  {label}
                </Link>
              ))}
            </motion.nav>
          </MotionConfig>
        )}
      </div>
    </div>
  );
}

export function SiteHeader({ logo }: { logo?: Photo }) {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="wrap site-header-inner">
        <Brand logo={logo} />
        <NavigationToggle key={pathname} />
      </div>
    </header>
  );
}
