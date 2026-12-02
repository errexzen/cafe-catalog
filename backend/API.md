# BrewNest public API contract

Use the `/api/v1/` prefix and trailing slashes. All API views expose anonymous JSON reads via GET and HEAD and include OPTIONS. Write methods return HTTP 405. A missing or filtered detail returns 404. Endpoint IDs are integers. Use stable slugs to build links.

| Endpoint | Response |
|---|---|
| `GET /api/v1/categories/` | Paginated categories. Optional `search` matches name, slug, or description. |
| `GET /api/v1/categories/<slug>/` | One category with its image URL, Persian alt text, icon identifier, and description. |
| `GET /api/v1/products/` | Paginated product summaries. Filters include `category=<slug>`, `available=true\|false`, `featured=true\|false`, and `search`. Search matches product name, slug, descriptions, ingredient names, and category name. |
| `GET /api/v1/products/<slug>/` | A product summary plus full description, ordered ingredient assignments, allergen review state, and secondary images. |
| `GET /api/v1/ingredients/` | Paginated ingredients linked to publicly visible products. Optional `search` matches name, slug, or description. |
| `GET /api/v1/gallery/` | Paginated published gallery images and Persian metadata. |
| `GET /api/v1/cafe/` | One published café profile with address, contact and social links, map, optional coordinates, and ordered opening hours. |

List endpoints return 24 records per page. Follow the URL in `next` or send `?page=2` to continue. The response shape is `{"count": 4, "next": null, "previous": null, "results": [...]}`. Invalid boolean filters return HTTP 400. Fields such as publication flags, sample markers, and admin metadata stay out of public payloads. Published products can have `is_available: false`. Products whose category is unpublished are filtered out, even when the product itself is published.

## Response schemas

- **Category** has `id`, `slug`, `name`, `description`, `image`, `image_alt`, `icon`, and `display_order`.
- **Product summary** has `id`, `slug`, `category` (category slug), `name`, `short_description`, `price_toman`, `image`, `image_alt`, `is_available`, `is_featured`, and `display_order`.
- **Product detail** adds `description`, `ingredients` (objects with `ingredient` and `display_order`), `allergens_reviewed`, `allergens` (objects with `slug`, `name`, and `description`), and `additional_images` (objects with `id`, `image`, `image_alt`, and `display_order`).
- **Ingredient** has `id`, `slug`, `name`, `description`, `image`, and `image_alt`. The image is nullable. Use the API slug for stable illustration identifiers.
- **Gallery image** has `id`, `title`, `image`, `image_alt`, `description`, and `display_order`.
- **Café profile** has `name`, `introduction`, `story`, nullable `logo`, `hero_image`, and `home_hero_image`, image alt fields `hero_image_alt` and `home_hero_image_alt`, `address`, `phone_number`, `instagram_url`, `telegram_url`, `map_url`, `latitude`, `longitude`, `opening_note`, `opening_hours`, and `updated_at`. Missing optional links are empty strings. Coordinates are decimal strings or null. Each hours record has `day_of_week` (0 for Saturday through 6 for Friday), `day_name`, `opens_at`, `closes_at`, and `is_closed`. Times use local `HH:mm` or null for a closed day.

A category response in local development has this shape. The upload path changes with each seed run.

```json
{
  "id": 1,
  "slug": "coffee",
  "name": "قهوه",
  "description": "اسپرسو، لاته، کاپوچینو و قهوه‌های سرد",
  "image": "http://127.0.0.1:8000/media/categories/53d5b9df238e42b6be9b47452250a8f5.webp",
  "image_alt": "کاپوچینو با طرح برگ روی فوم شیر",
  "icon": "coffee",
  "display_order": 0
}
```

To inspect actual responses after seeding, run these calls while Django is running.

```powershell
Invoke-RestMethod 'http://127.0.0.1:8000/api/v1/products/iced-caramel-latte/' | ConvertTo-Json -Depth 10
Invoke-RestMethod 'http://127.0.0.1:8000/api/v1/products/?category=coffee&available=true' | ConvertTo-Json -Depth 10
Invoke-RestMethod 'http://127.0.0.1:8000/api/v1/cafe/' | ConvertTo-Json -Depth 10
```

A fresh sample latte has an integer `price_toman` of 185000. It declares milk with `allergens_reviewed: false`. A false review flag means the information is unverified even when allergens are listed. A true flag with an empty list means the review had no declared allergens. The UI should avoid a claim that a product is allergen-free.

## Django website integration

The public views share the catalog and café publication queries with the API. Django renders the customer pages directly from PostgreSQL, including Persian search at `/menu/?q=...`. Refreshing an already-open page reads the current publication state. Media replacements receive new URLs.

The profile's `hero_image` is the café scene photograph. Optional `home_hero_image` and `logo` let staff supply homepage and branding artwork. Structured hours take precedence over `opening_note`, which is shown when a schedule has not been entered.
