import { catalog } from "@/lib/catalog";
import { CatalogUnavailable } from "@/lib/django-api";
import { normalizeSearch } from "@/lib/persian";

const headers = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const query = normalizeSearch(new URL(request.url).searchParams.get("q")?.slice(0, 120) ?? "");
  try {
    return Response.json(query ? await catalog.listProducts(undefined, query) : [], { headers });
  } catch (error) {
    if (!(error instanceof CatalogUnavailable)) throw error;
    return Response.json(
      { message: "در حال حاضر جست‌وجو در دسترس نیست." },
      { status: 503, headers },
    );
  }
}
