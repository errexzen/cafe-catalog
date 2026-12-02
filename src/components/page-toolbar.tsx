import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { NavigationToggle } from "./site-header";

export function PageToolbar({
  title,
  backHref = "/",
  backLabel = "بازگشت به خانه",
  children,
}: {
  title?: string;
  backHref?: string;
  backLabel?: string;
  children?: ReactNode;
}) {
  return (
    <header className="page-toolbar">
      <Link href={backHref} prefetch={false} className="icon-button" aria-label={backLabel}>
        <ArrowRight size={22} aria-hidden="true" />
      </Link>
      {title ? <h1>{title}</h1> : <span />}
      {children ?? <NavigationToggle />}
    </header>
  );
}
