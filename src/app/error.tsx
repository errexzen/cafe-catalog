"use client";

import { PageToolbar } from "@/components/page-toolbar";

export default function CatalogError() {
  return (
    <>
      <PageToolbar title="منو در دسترس نیست" />
      <section className="wrap empty-page" aria-label="خطا در دریافت اطلاعات کافه">
        <p>در حال حاضر نتوانستیم اطلاعات کافه را دریافت کنیم. لطفاً دوباره تلاش کنید.</p>
        <button type="button" className="button button-primary" onClick={() => window.location.reload()}>
          تلاش دوباره
        </button>
      </section>
    </>
  );
}
