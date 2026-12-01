# BrewNest mobile visual review

The baseline captures were taken from the existing app in Chrome at 390 × 844 CSS pixels, before any source modifications. The approved board was used as the comparison reference. Its screen frames, status bars, and presentation copy are outside the website.

## Before implementation

| Screen | Baseline | Visible differences from the approved screen |
| --- | --- | --- |
| Homepage | [Before](before/home.jpg) | The English headline sits high in a short banner under a separate navigation bar. The cup fills the lower area, but steam is faint and the composition has no floating beans. Category content enters the first viewport. The reference has a nearly full-height, black portrait scene, overlaid navigation, a lower-positioned cup, pronounced steam, and a minimal scroll cue. |
| Menu | [Before](before/menu.jpg) | A brand bar and a large left-aligned heading take up two rows. Search is missing. Five equal tabs and tall photo cards leave the fourth category partly below the fold. The reference uses a compact centered toolbar, search, a horizontally browseable tab strip, and shorter inset cards with a strong dark-to-photo gradient. |
| Signature product | [Before](before/product.jpg) | The glass appears inside a small framed tabletop photo below a separate back row. The reference opens on an edge-to-edge ice and caramel composition, then transitions to a black product panel with price emphasis, ingredient imagery, and a secondary caramel close-up. The baseline uses text chips and English pricing. |
| Our Café | [Before](before/our-cafe.jpg) | The home café panel places an inset landscape photo above a boxed text block. The reference fills the screen with portrait photography, a warm pendant, and copy over the lower shadows. |

All four screens use English and left-to-right layout. The baseline has no scroll-driven coffee sequence. The small Next.js development badge visible in the baseline belongs to the local preview tooling.

## Updated screens

| Screen | Before | After | Comparison with the approved screen |
| --- | --- | --- | --- |
| Homepage | [Capture](before/home.jpg) | [Capture](after/home.jpg) | The logo and navigation sit over a full-height scene. Persian copy aligns to the right, with floating beans and steam on the left and the cup low in the frame. The gold menu button is visible on arrival and the bottom chevron opens the coffee sequence. The cup and steam are an original composition with a slightly larger cup than the board. |
| Menu | [Capture](before/menu.jpg) | [Capture](after/menu.jpg) | A centered heading, a mirrored back control, and product search sit above compact category tiles. The category cards place photos to the left of RTL copy and use dark overlays, fine borders, and round direction controls. The Persian names have different line breaks from the English board. [Search capture](after/search.jpg) |
| Signature product | [Capture](before/product.jpg) | [Capture](after/product.jpg) | The ice and caramel hero extends edge to edge and fades into the title, badge, Persian price, ingredient tiles, and caramel close-up. Allergen information follows in the same page. The product toolbar uses a site navigation control in the position occupied by the board’s heart. |
| Our Café | [Home section](before/our-cafe.jpg) | [Story opening](after/our-cafe.jpg) | The portrait café image, pendant light, yellow flowers, and low overlaid caption follow the board. The same scene also appears on the homepage. The final furniture and lighting are generated interpretations. |

## Scroll sequence

| Stage | Capture | Scroll effect |
| --- | --- | --- |
| Selected beans | [Capture](after/journey-beans.jpg) | Isolated beans drift and rotate across the opening photograph. |
| Freshly ground | [Capture](after/journey-ground.jpg) | A crossfade and upward particle motion reveal the ground coffee. |
| Espresso extraction | [Capture](after/journey-brew.jpg) | A lengthening specular highlight moves down the espresso stream. |
| Finished cup | [Capture](after/journey-serve.jpg) | The last photo dissolves in with a warm lighting swell over the steam and latte art. |

GSAP ScrollTrigger ties one timeline to natural page scroll. A CSS sticky viewport holds the scene while its section passes, and scroll reverses the same timeline. The liquid and steam are photographic layers with animated light and movement. With reduced motion or unavailable JavaScript, four captioned stills remain in the document flow. The homepage menu action works directly from the opening screen.

## Verification

- Chrome mobile emulation at 360, 375, 390, 414, and 430 px covered RTL typography, keyboard focus and Escape, the horizontal category strip, Persian search including Arabic-letter variants and empty results, product navigation, Persian prices, and allergens. The pages had no horizontal document overflow.
- At 1440 px, the site kept the same centered 512 px layout. At 390 px, the coffee sequence played forward and backward, released back into ordinary page scrolling, and responded to the reduced-motion preference both at load and when changed in the browser.
- All 18 public URLs returned HTTP 200. Invalid category, product, and page URLs returned HTTP 404. The axe WCAG 2.1 A/AA scan reported no violations on the seven page types tested.
- `npm run build` and `npm run typecheck` passed. Visual comparison used the screenshots above. The browser tests used desktop Chrome emulation, so physical mobile devices remain unverified.

## Files changed

| Area | Files |
| --- | --- |
| Foundation | `package.json`, `package-lock.json`, `src/app/layout.tsx`, `src/app/globals.css` |
| Routes | `src/app/page.tsx`, `src/app/menu/page.tsx`, `src/app/menu/[category]/page.tsx`, `src/app/product/[slug]/page.tsx`, `src/app/story/page.tsx`, `src/app/gallery/page.tsx`, `src/app/contact/page.tsx`, `src/app/not-found.tsx` |
| Components | `src/components/brand.tsx`, `site-header.tsx`, `site-footer.tsx`, `page-toolbar.tsx`, `menu.tsx`, `menu-browser.tsx`, `cafe-scene.tsx`, `coffee-journey.tsx`, `coffee-motion.tsx` |
| Catalog and localization | `src/lib/catalog.ts`, `src/lib/navigation.ts`, `src/lib/persian.ts` |
| Photography | `public/images/hero-cup-steam.webp`, `caramel-latte-scene.webp`, `caramel-detail.webp`, `cafe-window.webp`, four `journey-*.webp` images, and four `ingredient-*.webp` images. [ImageGen prompts](asset-prompts.md) |
| Documentation | `README.md`, this review, the prompt records, and its before/after captures |
