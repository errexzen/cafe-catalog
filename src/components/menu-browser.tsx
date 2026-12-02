"use client";

import { Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { ProductPreview } from "@/lib/catalog-types";
import { formatNumber, normalizeSearch } from "@/lib/persian";
import { ProductGrid } from "./menu";
import { PageToolbar } from "./page-toolbar";

type SearchResult = { query: string; attempt: number; products: ProductPreview[] | null };

export function MenuBrowser({
  initialQuery,
  children,
}: {
  initialQuery: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(Boolean(initialQuery));
  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState<SearchResult>();
  const [attempt, setAttempt] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const searchId = useId();
  const search = normalizeSearch(query);
  const active = result?.query === search && result.attempt === attempt ? result : undefined;
  const matches = active?.products;

  useEffect(() => {
    if (!search) return;
    const request = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/catalog-search?${new URLSearchParams({ q: search })}`, {
          cache: "no-store",
          signal: request.signal,
        });
        if (!response.ok) throw new Error("Search unavailable");
        const products: ProductPreview[] = await response.json();
        if (!request.signal.aborted) setResult({ query: search, attempt, products });
      } catch {
        if (!request.signal.aborted) setResult({ query: search, attempt, products: null });
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [search, attempt]);

  function updateQuery(value: string) {
    setQuery(value);
    // Keep a search in the browser's current history entry when opening a product.
    const url = new URL(window.location.href);
    if (value) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  }

  function closeSearch() {
    setOpen(false);
    updateQuery("");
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
              maxLength={120}
              placeholder="نام محصول یا ترکیبات"
              autoComplete="off"
              onChange={(event) => updateQuery(event.target.value)}
            />
            {query && (
              <button
                type="button"
                className="icon-button"
                aria-label="پاک کردن جست‌وجو"
                onClick={() => {
                  updateQuery("");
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
            className={search ? "search-status" : "sr-only"}
            role="status"
          >
            {search && (active
              ? matches === null
                ? "در حال حاضر جست‌وجو در دسترس نیست."
                : matches?.length
                  ? `${formatNumber(matches.length)} محصول پیدا شد`
                  : "محصولی پیدا نشد."
              : "در حال جست‌وجو…")}
          </p>
        )}
        {search ? matches?.length ? <ProductGrid products={matches} /> : null : children}
        {search && matches === null && (
          <button type="button" className="button button-secondary" onClick={() => setAttempt((value) => value + 1)}>
            تلاش دوباره
          </button>
        )}
      </div>
    </div>
  );
}
