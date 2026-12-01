# BrewNest Café

BrewNest is a Persian, mobile-first, view-only QR café menu. It runs on Next.js App Router, TypeScript, Tailwind CSS, Motion, and GSAP ScrollTrigger. The catalog uses local sample data and requires no environment variables.

## Run locally

Use Node.js 20.9 or newer.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. For a production preview, run `npm run build` followed by `npm run start`. Run `npm run typecheck` for a separate TypeScript check.

## Routes

| Path | Page |
| --- | --- |
| `/` | Café home |
| `/menu` | Menu categories and product search |
| `/menu/[category]` | Items and prices by category |
| `/product/[slug]` | Photo, description, price, ingredients, and allergens |
| `/story` | Café story |
| `/gallery` | Café and menu photography |
| `/contact` | Location and opening hours |

Edit the sample menu and café information in `src/lib/catalog.ts`. The sample prices use toman. Confirm recipes, allergens, prices, opening hours, and the exact café address before using the menu with customers. The map link currently points to Golsar Street in Rasht.

## Frontend and future catalog API

The app self-hosts the variable Persian fonts [Estedad](https://fontsource.org/fonts/estedad) and [Vazirmatn](https://fontsource.org/fonts/vazirmatn) through Fontsource. The homepage loads animation code as visitors approach the four-stage coffee sequence. Reduced-motion visitors see the same sequence as still images and captions.

Next.js pages read categories, products, gallery images, and café information through the asynchronous `catalog` interface in `src/lib/catalog.ts`. The server pages provide the menu search component with the fields it needs for local filtering.

For the Django milestone, define public read-only Django REST Framework endpoints and Django Admin editing against PostgreSQL. Keep the current category and product slugs, store prices as integers in toman, and return active records in café-defined order. Include featured status, image URLs and Persian alt text, ingredients, allergens, gallery order, and opening hours. Adapt those responses inside `catalog` and configure Next.js image sources for the media host. Replace the sample catalog’s fixed list of prerendered routes with on-demand rendering or a rebuild, and have Admin edits trigger revalidation for updated records.

See the [mobile visual review](docs/visual-review/README.md) for the reference comparison and 390 px captures.

## Photography

The standalone WebP files in `public/images/` were created with built-in ImageGen. The supplied concept boards informed the visual design. The [cinematic asset prompts](docs/visual-review/asset-prompts.md) cover the Persian design update.

<details>
<summary>Image generation prompts</summary>

**Homepage hero**

> Generate a standalone cinematic editorial photo for the BrewNest cafe website hero, a wide landscape image, 3:2 or wider. Closely follow the attached concept's latte panel for mood only: dark espresso-black, amber chiaroscuro, coffee brown. Frame a handcrafted very dark chocolate glazed ceramic cup with handle to the right and beautiful creamy rosetta latte art, on a dark rough warm-brown oak slab, a few realistic roasted beans scattered by it, with visible softly backlit natural steam sweeping upward in wisps. Cup and tabletop occupy lower center-right around 67% x and 69% y, steam near 65% x. The left 40% is nearly-black negative space (future HTML overlaid), and above the cup is similarly dark warm background. Tight cinematic macro full frame food photography, realistic rich warm highlights and airy steam, premium and inviting, strong readable silhouette. Absolutely no typography, logos, UI, borders, collage, phone, people, watermark, or text.

**Café interior**

> Standalone wide landscape cinematic editorial photograph of a welcoming small café in Rasht on a rainy evening. Foreground on right: dark round wood table with a small vase of yellow flowers, a candle, and an upholstered leather café chair. Amber pendant lamp hangs above. Large black steel-framed window with a cool rainy blue evening outside, shadowed espresso-brown wood interior and natural warm pendant glow. Moody, intimate, realistic photography, concept image mood for BrewNest. Keep furniture and pendant well inside edges for flexible mobile cropping. No people, lettering, signage, UI, border, or watermark.

**Menu photography**

> Generate a high-resolution 3-column by 3-row contact sheet of nine equally sized edge-to-edge independent café menu photographs. Each cell is a self-contained landscape photo with its subject centered and comfortable margin, no item crosses cell boundary. Each row has three separate images. Reading order: row 1 (1) cappuccino with rosetta foam in dark ceramic cup, (2) tall clear fluted glass iced caramel latte with amber streaks and ice, (3) crystal glass ruby-red hibiscus berry cooler with ice and raspberries. Row 2 (4) slice of dark chocolate layer cake topped with raspberries, (5) savory croissant sandwich with roasted chicken, greens and tomato, (6) single espresso in small cream demitasse. Row 3 (7) deep golden plain butter croissant on a dark ceramic plate, (8) sparkling lemon mint soda in a tall clear glass, (9) rustic sourdough grilled cheese sandwich cut into two triangles. All images real, high-end editorial café food photography with warm directional amber light, espresso-dark backgrounds and dark oak tabletops in the style of the attached BrewNest design reference. Exact equal grid, no gutters, no dividers, no text, no labels, no typography, no watermarks. Individual cells will be exported as separate assets.

</details>
