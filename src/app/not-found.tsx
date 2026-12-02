import Link from "next/link";
import { PageToolbar } from "@/components/page-toolbar";

export default function NotFound() {
  return (
    <>
      <PageToolbar title="صفحه پیدا نشد" />
      <div className="wrap empty-page">
        <p>ممکن است نشانی صفحه تغییر کرده باشد.</p>
        <Link href="/menu" prefetch={false} className="button button-primary">
          بازگشت به منو
        </Link>
      </div>
    </>
  );
}
