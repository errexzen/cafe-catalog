# BrewNest Phase 06.2.2 final motion polish

[Recording audit](audit.md) · [Client recording samples](client-recording-samples.jpg) · [Phone contact sheet](contact-sheet.jpg) · [Short-viewport comparison](short-viewport-comparison.jpg) · [Final browser recording](journey-motion.webm)

## Corrections

The hero photography, artwork, layout, and menu action use the saved Phase 06.2.1 source. The bridge now uses a short, unstretched slate crop, with a subdued fade over less than a tenth of the viewport. The bean bed sits higher as it enters. Four suspended beans use distinct starting angles, opposed rotations, different scales, and separate sharpness levels as they travel toward the grounds.

The grounds scene moves closer to the mound and expands through the central and upper frame. The particles use angular fragments sampled from the lit side of the existing grounds photograph. A rasterized distant powder layer moves in one draw. The live fragments use a lower count of 122, down from 164, and draw from twelve prepared orientations. This removes per-particle rotation work during the burst. The action rises from the converging beans and settles into the mound. [Burst](after/ground-burst.png) · [Settling](after/ground-settle.png)

Espresso still uses the photographic texture developed in Phase 06.2.1. The cup uses a crop from the same existing photograph, raised by 212 pixels in the 878 × 1560 photo plane. That shortens the spout-to-cup distance from 854 to 642 source pixels. The wider, shorter stream preserves the warm highlights and irregular brown core. A smaller Canvas, fewer texture bands, and a prepared droplet stamp reduce per-frame work. [Short-viewport extraction before](before/short-brew.png) · [Short-viewport extraction after](after/short-brew.png)

The existing crema and rosetta photographs remain in use. The reveal completion and light were tuned gently, and the steam diffuses sooner. The final caption and cup ease down as the menu arrives. The existing homepage category cards move only seven pixels with scroll. Their proportions, content, and links retain the original layout. [Finished latte](after/latte.png) · [Menu handoff](after/menu-handoff.png)

## Assets and architecture

The polished journey reuses every existing photograph, texture, and font. The photographic fragments, powder, droplets, and raised cup are sampled from the images already decoded by the browser. Journey-only CSS now loads on approach with the existing controller. Reduced motion, JavaScript-disabled browsing, and failed resources use the existing static photography. The scene mattes are active during cuts and clear when each incoming scene settles.

## Recording and screenshots

The two browser videos use the same 390 × 844 viewport, scroll positions, and input cadence. They show slow and fast passages, a reverse pass, all four stages, the hero entry, the menu release, reduced motion, and immediate menu access. The final recording is 23.72 seconds. The 512 × 675 comparison reproduces the aspect ratio of the 648 × 854 client video. [Before recording](before/journey-before.webm) · [After recording](journey-motion.webm) · [Before stills](before/) · [After stills](after/)

## Performance and regressions

Three paired runs alternated the saved Phase 06.2.1 presentation and the polished phase in the same Chromium session. Each run used a cold cache, 390 × 844, 4× CPU slowdown, 1.6 Mbps download, 750 Kbps upload, and 150 ms latency.

| Paired median | Phase 06.2.1 | Phase 06.2.2 |
| --- | ---: | ---: |
| Menu actionable | 991 ms | 931 ms |
| LCP | 1,364 ms | 1,304 ms |
| Initial transfer | 381,759 bytes | 376,510 bytes |
| Deferred journey transfer | 437,830 bytes | 446,615 bytes |
| P95 pinned frame interval | 14 ms | 14 ms |
| CLS | 0.00934 | 0.00934 |

The earlier Phase 06.2.1 report recorded a median P95 of 21 ms. Both presentations measured 14 ms in the direct paired repeat. One 35 ms interval occurred in each polished run. The saved presentation peaked at 28 ms across the paired runs. Both recorded three long tasks before the journey and zero during the pinned samples. CLS remained at the pre-scroll value in all six runs. Initial transfer fell by 5,249 bytes as animation CSS moved out of the initial stylesheet. [Raw performance samples](performance.json)

Chromium verified 360, 375, 390, 414, and 430 px phone widths plus the 512 × 675 short viewport. Native touch scrolling, reverse extraction, the card entrance and category link, reduced motion, JavaScript-disabled browsing, and fallback with the texture or stylesheet blocked passed. The pinned duration remained 1,114 px at 390 × 844. The live browser suite passed all 18 public URLs, all nine products, seven REST endpoints, uploaded imagery, Persian fonts, RTL navigation, search, product links, and the Admin login. All 28 Django tests passed on isolated PostgreSQL. Catalog rows, the active administrator account, migrations, and 25 uploaded files match the Phase 06.2.1 fingerprint. [Browser and data results](regression-results.json) · [Django test log](django-tests.log)

## Remaining visual limitations

The grounds cloud is a handcrafted photographic composite, and the espresso remains a textured 2D treatment. The final latte retains the existing photographic reveal. Browser behavior and performance were measured in Chromium emulation. Visual approval remains with the client.

## Files changed in Phase 06.2.2

- `static/css/coffee-motion.css`
- `static/css/site.css`
- `static/js/coffee-effects.js`
- `static/js/coffee-motion.js`
- `templates/components/coffee-extraction.html`
- `templates/components/coffee-journey.html`

### Review evidence

- `docs/visual-review/phase06.2.2/after/beans-ground.png`
- `docs/visual-review/phase06.2.2/after/beans.png`
- `docs/visual-review/phase06.2.2/after/brew-forming.png`
- `docs/visual-review/phase06.2.2/after/brew-serve.png`
- `docs/visual-review/phase06.2.2/after/brew.png`
- `docs/visual-review/phase06.2.2/after/capture.json`
- `docs/visual-review/phase06.2.2/after/entry.png`
- `docs/visual-review/phase06.2.2/after/ground-brew.png`
- `docs/visual-review/phase06.2.2/after/ground-burst.png`
- `docs/visual-review/phase06.2.2/after/ground-settle.png`
- `docs/visual-review/phase06.2.2/after/ground.png`
- `docs/visual-review/phase06.2.2/after/hero-motion.png`
- `docs/visual-review/phase06.2.2/after/hero.png`
- `docs/visual-review/phase06.2.2/after/latte-reveal.png`
- `docs/visual-review/phase06.2.2/after/latte.png`
- `docs/visual-review/phase06.2.2/after/menu-handoff.png`
- `docs/visual-review/phase06.2.2/after/reduced.png`
- `docs/visual-review/phase06.2.2/after/release.png`
- `docs/visual-review/phase06.2.2/after/short-beans.png`
- `docs/visual-review/phase06.2.2/after/short-brew.png`
- `docs/visual-review/phase06.2.2/after/short-burst.png`
- `docs/visual-review/phase06.2.2/after/short-entry.png`
- `docs/visual-review/phase06.2.2/after/short-ground.png`
- `docs/visual-review/phase06.2.2/after/short-hero.png`
- `docs/visual-review/phase06.2.2/after/short-latte.png`
- `docs/visual-review/phase06.2.2/after/short-menu.png`
- `docs/visual-review/phase06.2.2/audit.md`
- `docs/visual-review/phase06.2.2/before/beans-ground.png`
- `docs/visual-review/phase06.2.2/before/beans.png`
- `docs/visual-review/phase06.2.2/before/brew-forming.png`
- `docs/visual-review/phase06.2.2/before/brew-serve.png`
- `docs/visual-review/phase06.2.2/before/brew.png`
- `docs/visual-review/phase06.2.2/before/capture.json`
- `docs/visual-review/phase06.2.2/before/entry.png`
- `docs/visual-review/phase06.2.2/before/ground-brew.png`
- `docs/visual-review/phase06.2.2/before/ground-burst.png`
- `docs/visual-review/phase06.2.2/before/ground-settle.png`
- `docs/visual-review/phase06.2.2/before/ground.png`
- `docs/visual-review/phase06.2.2/before/hero-motion.png`
- `docs/visual-review/phase06.2.2/before/hero.png`
- `docs/visual-review/phase06.2.2/before/journey-before.webm`
- `docs/visual-review/phase06.2.2/before/latte-reveal.png`
- `docs/visual-review/phase06.2.2/before/latte.png`
- `docs/visual-review/phase06.2.2/before/menu-handoff.png`
- `docs/visual-review/phase06.2.2/before/reduced.png`
- `docs/visual-review/phase06.2.2/before/release.png`
- `docs/visual-review/phase06.2.2/before/short-beans.png`
- `docs/visual-review/phase06.2.2/before/short-brew.png`
- `docs/visual-review/phase06.2.2/before/short-burst.png`
- `docs/visual-review/phase06.2.2/before/short-entry.png`
- `docs/visual-review/phase06.2.2/before/short-ground.png`
- `docs/visual-review/phase06.2.2/before/short-hero.png`
- `docs/visual-review/phase06.2.2/before/short-latte.png`
- `docs/visual-review/phase06.2.2/before/short-menu.png`
- `docs/visual-review/phase06.2.2/client-recording-samples.jpg`
- `docs/visual-review/phase06.2.2/contact-sheet.jpg`
- `docs/visual-review/phase06.2.2/journey-motion.webm`
- `docs/visual-review/phase06.2.2/performance.json`
- `docs/visual-review/phase06.2.2/regression-results.json`
- `docs/visual-review/phase06.2.2/review.md`
- `docs/visual-review/phase06.2.2/short-viewport-comparison.jpg`
