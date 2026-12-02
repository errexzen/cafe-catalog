import "server-only";
import { djangoApiBase } from "./django-config.mjs";

type Failure = "configuration" | "connection" | "timeout" | "http" | "invalid-response";

export class CatalogUnavailable extends Error {
  constructor(readonly kind: Failure) {
    super(`Catalog unavailable (${kind})`);
    this.name = "CatalogUnavailable";
  }
}

export function record(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new CatalogUnavailable("invalid-response");
  }
  return value as Record<string, unknown>;
}

export function text(value: unknown): string {
  if (typeof value !== "string") throw new CatalogUnavailable("invalid-response");
  return value;
}

export function integer(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new CatalogUnavailable("invalid-response");
  }
  return value;
}

export function boolean(value: unknown): boolean {
  if (typeof value !== "boolean") throw new CatalogUnavailable("invalid-response");
  return value;
}

export function list(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new CatalogUnavailable("invalid-response");
  return value;
}

export function nullableText(value: unknown): string | null {
  return value === null ? null : text(value);
}

function endpoint(path: string) {
  try {
    const base = djangoApiBase();
    if (base) return new URL(path, base);
  } catch {
    // Surface configuration failures through the catalog error state.
  }
  throw new CatalogUnavailable("configuration");
}

async function request(url: URL, nullable = false): Promise<unknown> {
  const deadline = AbortSignal.timeout(5000);
  let response: Response;
  try {
    response = await fetch(url, {
      cache: "no-store",
      redirect: "error",
      headers: { Accept: "application/json" },
      signal: deadline,
    });
  } catch {
    throw new CatalogUnavailable(deadline.aborted ? "timeout" : "connection");
  }

  if (response.status === 404 && nullable) return null;
  if (!response.ok) throw new CatalogUnavailable("http");
  try {
    const body: unknown = await response.json();
    if (body === null) throw new CatalogUnavailable("invalid-response");
    return body;
  } catch {
    throw new CatalogUnavailable(deadline.aborted ? "timeout" : "invalid-response");
  }
}

export async function readDetail<T>(path: string, decode: (value: unknown) => T) {
  const body = await request(endpoint(path), true);
  return body === null ? null : decode(body);
}

export async function readList<T>(
  path: string,
  decode: (value: unknown) => T,
  filters: Record<string, string> = {},
) {
  const first = endpoint(path);
  first.search = new URLSearchParams(filters).toString();
  const results: T[] = [];
  let url = first;
  let pageNumber = 1;

  while (true) {
    const payload = record(await request(url));
    integer(payload.count);
    nullableText(payload.previous);
    results.push(...list(payload.results).map(decode));
    const next = nullableText(payload.next);
    if (!next) return results;

    const expected = new URL(first);
    expected.searchParams.set("page", String(pageNumber + 1));
    try {
      url = new URL(next, url);
    } catch {
      throw new CatalogUnavailable("invalid-response");
    }

    // Only advance one page on the same endpoint, with the original filters.
    // Send the canonical URL so additional data in the link never reaches fetch.
    url.searchParams.sort();
    expected.searchParams.sort();
    if (url.href !== expected.href || pageNumber >= 1000) {
      throw new CatalogUnavailable("invalid-response");
    }
    url = expected;
    pageNumber++;
  }
}
