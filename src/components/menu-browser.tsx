"use client";

import { Search, X } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import { formatNumber, normalizeSearch } from "@/lib/persian";
import { ProductGrid, type ProductPreview } from "./menu";
import { PageToolbar } from "./page-toolbar";

export type SearchEntry = ProductPreview & { searchText: string };

export function MenuBrowser({
  products,
  children,
}: {
  products: readonly SearchEntry[];
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const searchId = useId();
  const keywords = normalizeSearch(query).split(" ").filter(Boolean);
  const matches = keywords.length
    ? products.filter(({ searchText }) =>
        keywords.every(
          (word) =>
            searchText.includes(word) ||
            searchText.replaceAll(" ", "").includes(word),
        ),
      )
    : [];

  function closeSearch() {
    setOpen(false);
    setQuery("");
    button.current?.focus();
  }

  return (
    <div
      className="menu-browser"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          closeSearch();
        }
      }}
    >
      <PageToolbar title="منو">
        <button
          type="button"
          className="icon-button"
          ref={button}
          aria-label={open ? "بستن جست‌وجو" : "جست‌وجوی محصولات"}
          aria-expanded={open}
          aria-controls={searchId}
          onClick={() => {
            if (open) closeSearch();
            else {
              setOpen(true);
              requestAnimationFrame(() => input.current?.focus());
            }
          }}
        >
          {open ? (
            <X aria-hidden="true" size={22} />
          ) : (
            <Search aria-hidden="true" size={22} />
          )}
        </button>
      </PageToolbar>

      <div className="wrap menu-content">
        <div
          id={searchId}
          role="search"
          aria-label="جست‌وجو در منو"
          hidden={!open}
        >
          <div className="search-field">
            <Search aria-hidden="true" size={18} />
            <label className="sr-only" htmlFor={searchId + "-input"}>
              نام محصول یا ترکیبات
            </label>
            <input
              id={searchId + "-input"}
              ref={input}
              type="search"
              value={query}
              placeholder="نام محصول یا ترکیبات"
              autoComplete="off"
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && (
              <button
                type="button"
                className="icon-button"
                aria-label="پاک کردن جست‌وجو"
                onClick={() => {
                  setQuery("");
                  input.current?.focus();
                }}
              >
                <X aria-hidden="true" size={18} />
              </button>
            )}
          </div>
        </div>
        {open && (
          <p
            className={keywords.length ? "search-status" : "sr-only"}
            role="status"
          >
            {keywords.length
              ? matches.length
                ? `${formatNumber(matches.length)} محصول پیدا شد`
                : "محصولی پیدا نشد."
              : ""}
          </p>
        )}
        {keywords.length ? <ProductGrid products={matches} /> : children}
      </div>
    </div>
  );
}
