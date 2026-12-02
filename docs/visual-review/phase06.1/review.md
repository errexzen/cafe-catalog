# BrewNest Phase 06.1 review

[Approved board](../../references/brewnest-approved-design.png) · [Pre-edit audit](audit.md) · [Direct comparison](reference-comparison.jpg) · [Browser recording](hero-motion.webm)

## Mobile screenshots

Chromium used the same viewport and reduced-motion setting for each pair so the composition could be compared at rest.

| Viewport | Before | After |
| --- | --- | --- |
| 360 × 800 | [Before](before/home-360x800.png) | [After](after/home-360x800.png) |
| 375 × 812 | [Before](before/home-375x812.png) | [After](after/home-375x812.png) |
| 390 × 844 | [Before](before/home-390x844.png) | [After](after/home-390x844.png) |
| 414 × 896 | [Before](before/home-414x896.png) | [After](after/home-414x896.png) |
| 430 × 932 | [Before](before/home-430x932.png) | [After](after/home-430x932.png) |

Menu, Category, Product, Story, Gallery, and Contact screenshots matched pixel-for-pixel at 390 × 844. All seven page types were inspected at each viewport. [Pre-edit captures](before/) · [Final captures](after/) · [Before measurements](before-browser.json) · [After measurements](after-browser.json)

## Direct comparison

The final hero follows the approved screen’s left wordmark and copy, minimal right-hand menu control, cream headline, lower-right cup and slate, and rising vapor and beans on the right. The image is full-bleed in the mobile viewport, and its bottom fades into the first frame of the existing journey. The Persian copy remains RTL and uses Estedad for the headline and Vazirmatn for the description and menu action.

The generated cup still has a slightly wider oval rim and the slate shows a longer edge. The animated steam is cooler and its coils are broader than those on the illustration. The outlined brand mark, Persian line breaks, visible menu button, and single chevron with amber underline are visible differences. The comparison omits phone hardware and system chrome from the live pages. Visual approval remains a client decision.

## Photography

Built-in ImageGen produced the standalone latte photograph, the transparent vapor element, and a transparent three-bean sprite. The source PNGs were encoded as local WebPs. Each sprite was exported as an individual transparent image. The combined WebP payload is 172,550 bytes.

| File | Dimensions | Purpose |
| --- | --- | --- |
| `latte-on-slate.webp` | 864 × 1728 | Cup, rosetta, slate, and ambient background |
| `steam.webp` | 368 × 736 | Two separately animated wisps from one transparent asset |
| `bean-front.webp` | 144 × 122 | Front-facing roasted bean |
| `bean-angle.webp` | 144 × 143 | Angled roasted bean |
| `bean-profile.webp` | 144 × 126 | Bean turned partly to the side |

The art lives in [Django static files](../../../static/images/hero/). A custom Admin upload uses the uploaded photo’s alt text, a centered crop, and a contrast gradient. The isolated upload test checks that the default vapor and beans are omitted for a custom photo.

### Generation prompts

- **Base photograph.** Generate a full-bleed mobile portrait around 1:2. Use a near-black espresso field with faint warm haze in the upper left and dark space over the top 62%. Place one dark, lightly speckled hand-thrown coffee cup with a right-facing D-shaped handle and a warm rosetta on a diagonal slab of charred slate. Keep the scene free of floating beans, steam, text, interface controls, and branding. Use authentic camera realism and restrained amber side lighting.
- **Final cup refinement.** Keep the source photograph’s tall framing, materials, and chiaroscuro. Lower the camera angle slightly, shrink the cup by about fifteen percent, and move it down and slightly right. Place the highest rim glint at 63% of frame height, the underside at 86%, and the rosetta around 58% of frame width. Keep the right handle fully visible and extend the rough, broken slate across the lower and left edges.
- **Vapor.** Generate one tall transparent coffee-steam element. Begin with a narrow trail at the bottom, let it sweep right and then left into a loose S, and diffuse into fine strands above. Use soft warm ivory-gray tones, copper near the base, and cooler gray at the top. Keep clean transparent space around the wisps.
- **Beans.** Generate a transparent three-column sprite with a different roasted coffee bean in each cell. Show a long angled bean, a rounder three-quarter view, and a glossy partial profile. Use natural texture and restrained amber light from the upper left.

## Motion and browser verification

The 18.4-second browser recording opens on the hero entrance and shows the two changing steam layers, drifting beans, and warm light. Scroll parallax begins around 7 seconds, and the first journey stage appears around 9 seconds. The recording then shows all stages, reverse scrolling, a direct menu visit, and reduced motion around 17 seconds. The hero pauses outside the viewport. A simulated document visibility event also paused and resumed its animations. The scroll and menu controls work as links, and the hero and menu remain readable with JavaScript disabled. At 390 px wide the menu action stayed in view as the browser viewport resized between 710, 790, and 844 px high.

The 390 × 844 throttled Chromium run used a cold cache, 4× CPU slowdown, 150 ms latency, 1.6 Mbps download, and 750 Kbps upload. The menu link became visible at 1.17 s, the largest contentful paint was 2.32 s, layout shift was 0.0093, and the 95th percentile scroll frame interval was 21 ms. The run recorded zero long tasks. Measurements are from browser emulation. [Motion and performance measurements](motion-and-performance.json)

The browser regression checked 18 public URLs, all nine live products, seven REST endpoints, uploaded imagery, local fonts, RTL, navigation, search, and the Persian Admin login page. All 28 Django tests passed on an isolated PostgreSQL test database. The live catalog, account and permissions, uploads, and migration history matched their pre-edit fingerprints. [Browser regressions](browser-regressions.json) · [Django test log](django-tests.log) · [Data preservation](data-preservation.json)

## File inventory

- `backend/tests/test_website.py`
- `static/css/home-hero.css`
- `static/css/site.css`
- `static/images/hero/bean-angle.webp`
- `static/images/hero/bean-front.webp`
- `static/images/hero/bean-profile.webp`
- `static/images/hero/latte-on-slate.webp`
- `static/images/hero/steam.webp`
- `static/js/home-hero.js`
- `templates/components/home-hero.html`
- `templates/home.html`

### Review evidence

- `docs/visual-review/phase06.1/after-browser.json`
- `docs/visual-review/phase06.1/after/category-390x844.png`
- `docs/visual-review/phase06.1/after/contact-390x844.png`
- `docs/visual-review/phase06.1/after/gallery-390x844.png`
- `docs/visual-review/phase06.1/after/home-360x800.png`
- `docs/visual-review/phase06.1/after/home-375x812.png`
- `docs/visual-review/phase06.1/after/home-390x844.png`
- `docs/visual-review/phase06.1/after/home-414x896.png`
- `docs/visual-review/phase06.1/after/home-430x932.png`
- `docs/visual-review/phase06.1/after/menu-390x844.png`
- `docs/visual-review/phase06.1/after/product-390x844.png`
- `docs/visual-review/phase06.1/after/story-390x844.png`
- `docs/visual-review/phase06.1/audit.md`
- `docs/visual-review/phase06.1/before-browser.json`
- `docs/visual-review/phase06.1/before/category-390x844.png`
- `docs/visual-review/phase06.1/before/contact-390x844.png`
- `docs/visual-review/phase06.1/before/gallery-390x844.png`
- `docs/visual-review/phase06.1/before/home-360x800.png`
- `docs/visual-review/phase06.1/before/home-375x812.png`
- `docs/visual-review/phase06.1/before/home-390x844.png`
- `docs/visual-review/phase06.1/before/home-414x896.png`
- `docs/visual-review/phase06.1/before/home-430x932.png`
- `docs/visual-review/phase06.1/before/menu-390x844.png`
- `docs/visual-review/phase06.1/before/product-390x844.png`
- `docs/visual-review/phase06.1/before/story-390x844.png`
- `docs/visual-review/phase06.1/browser-regressions.json`
- `docs/visual-review/phase06.1/data-preservation.json`
- `docs/visual-review/phase06.1/hero-motion.webm`
- `docs/visual-review/phase06.1/motion-and-performance.json`
- `docs/visual-review/phase06.1/reference-comparison.jpg`
- `docs/visual-review/phase06.1/review.md`
