# BrewNest Phase 06.2 review

[Pre-edit audit](audit.md) · [Approved board, before, and after](journey-comparison.jpg) · [Browser recording](journey-motion.webm) · [Performance samples](performance.json) · [Regression results](regression-results.json)

## The four-stage sequence

| Stage | Motion and composition |
| --- | --- |
| دانه‌های برگزیده | Five photographed beans lift and turn at different speeds and depths over an amber-lit bean bed. Their paths converge toward the center of the next scene. Faint specks provide scale. |
| آسیاب تازه | The final beans shrink and disappear as the grounds emerge through a soft radial matte. One Canvas layer carries the powder through the cut. Its 64 seeded particles expand, rise, and settle with warm highlights at different depths. |
| عصاره‌گیری بی‌نقص | The portafilter opens on a clear gap. Drops fall ahead of the growing stream, whose outline narrows and bends with scroll progress. Ripples spread when it reaches the cup. The SVG shares the photographic crop, so the stream stays registered to the spout and receiving cup through resizing. |
| آماده برای شما | The finished rosetta appears through a soft reveal. Two layers of transparent vapor bend and rise while an amber reflection changes around the cup. The last scene releases into the existing homepage categories. |

The BrewNest board gives the journey its order, color, and subject placement. The new grounds burst is quieter, the extraction lands in a cup, and the final composition shows the finished latte with steam. The board depicts more airborne particles and shows milk still being poured in its last panel. The espresso motion is procedural artwork. Visual approval remains with the client.

## Scroll and loading

The local GSAP timeline follows native scroll through ScrollTrigger in both directions. CSS sticky positioning holds one viewport; the pin distance is governed by the visible scene and reserved journey heights. A resize observer refreshes the timeline when that box changes size. The soft mattes reveal each incoming photo from the shared point of interest. Canvas and SVG geometry use the same timeline position, without a separate animation loop. The page stops calculating those effects when hidden.

The homepage loads the lightweight journey controller with the usual page scripts. The first two plates, both GSAP scripts, and the effects module download as the reader approaches the journey. The espresso and latte plates queue as progress advances. The four static frames and the enhanced scene reserve the same document height. The caption appears in place once the scene is ready. Reduced motion and JavaScript-disabled browsing show four readable stills. If the motion scripts fail, the original stills load on approach. A keyboard link skips directly to the homepage categories, and the approved hero has its original menu action.

## Asset inventory

All four 878 × 1560 WebPs are edits of the corresponding existing journey photographs, made with built-in ImageGen and encoded for local static serving. The original photographs provide the static fallbacks.

| File in `static/images/journey/` | Bytes | Art direction |
| --- | ---: | --- |
| `beans.webp` | 32,836 | Retain the roasted-bean bed and amber side light. Remove suspended beans so the cutouts can animate independently. |
| `ground.webp` | 53,938 | Retain the grounds mound and macro light. Clear the large suspended bean and most baked particles. |
| `brew.webp` | 64,570 | Retain the portafilter and receiving cup. Clear the liquid and bright streaks from the middle gap. |
| `serve.webp` | 88,358 | Retain the cup, completed rosetta, and wood. Clear the pitcher, milk stream, and steam for the final vapor treatment. |
| **New photographic payload** | **239,702** | About 234 KiB. |

The three existing Phase 06.1 transparent beans and the existing steam texture provide 75,640 bytes of reusable artwork. The animation uses 315,342 bytes of photography and textures in total, including those already loaded by the approved hero. The four original stills total 376,490 bytes when used in the static version. [New photographic plates](../../../static/images/journey/)

## Screenshot pairs

All four stages and three transitions were captured in Chromium at 390 × 844. A second extraction frame captures the stream before it reaches the cup. Playback was also checked at widths of 360, 375, 414, and 430 px.

| Scene | Before | After |
| --- | --- | --- |
| Beans | [Before](before/beans.png) | [After](after/beans.png) |
| Beans to grounds | [Before](before/beans-ground.png) | [After](after/beans-ground.png) |
| Grounds | [Before](before/ground.png) | [After](after/ground.png) |
| Grounds to brew | [Before](before/ground-brew.png) | [After](after/ground-brew.png) |
| Extraction | [Before](before/brew.png) | [Forming stream](after/brew-forming.png) · [Full stream](after/brew.png) |
| Brew to serve | [Before](before/brew-serve.png) | [After](after/brew-serve.png) |
| Finish | [Before](before/serve.png) | [After](after/serve.png) |

[Approved hero before](before/approved-hero.png) · [Approved hero after](after/approved-hero.png) · [Reduced-motion view](after/reduced-motion.png) · [Previous journey recording](before/journey-before.webm)

The final recording runs 23.24 seconds. The beans give way to grounds around 5.6 seconds, extraction starts forming around 9.3 seconds, and the final cup is visible around 13 seconds. The scene releases around 14.5 seconds, then the recording shows reverse scrolling, reduced motion, and direct menu access. Chromium verified playback and seeking throughout the clip. [Final recording](journey-motion.webm)

## Performance and regressions

Three cold-cache Chromium runs used 390 × 844, 4× CPU slowdown, 150 ms latency, 1.6 Mbps download, and 750 Kbps upload. These are emulated results.

| Measure | Phase 06.1 historical | Phase 06.2 observed |
| --- | ---: | ---: |
| Hero menu action visible | 1.166 s | 1.178 s median, 1.176–1.546 s range |
| Homepage LCP | 2.320 s | 2.228 s median, 2.220–2.376 s range |
| Initial CLS | 0.0093 | 0.0093 median |
| Scroll frame interval, 95th percentile | 21 ms on the hero | 14 ms median on the journey, 7–14 ms range |
| Recorded long tasks | Zero in the historical run | One startup task across three runs and zero during the pinned samples |

Initial transfer was 412,927 bytes per run, including the homepage and its currently loaded resources. Each run deferred all journey plates, the effects module, and the two GSAP scripts until scrolling. Those requests transferred 364,705 bytes in total, including the 239,702 bytes of scene imagery. The two later photo requests followed timeline progress. The final CLS readings stayed at their initial values after a full pass. Earlier traces isolated a layout shift to the preparing caption, which now waits until the first scene is ready. Phase 06.1 frame intervals sampled the hero, so the two frame figures describe different portions of the page.

At 390 × 844 the final pin requires 1,114 px of scroll, down from 1,502 px. The following category heading retained its document position when the sticky scene activated. Chromium verified native touch events, reverse stage and liquid states, the asset-failure fallback, and resized playback from 844 to 758 px high. The resized SVG and photo coordinates matched to the pixel.

All 28 Django tests passed in an isolated PostgreSQL database. The live browser suite passed all 18 public routes, nine product pages, seven REST endpoints, uploaded imagery, Persian fonts, category browsing, search, product navigation, and the Admin login. The final hero matched the archived approved Phase 06.1 screenshot pixel-for-pixel at 390 × 844. Its source files and images match Git HEAD. Small pixel-value differences appear in some fresh captures, including the Phase 06.2 baseline hero and two other pages. The regression JSON includes these results alongside the exact archived hero match. Live catalog rows, the administrator’s password hash and permissions, uploads, and migrations matched their pre-edit fingerprints. [Django test log](django-tests.log) · [Regression results](regression-results.json)

## Recommended next milestone

Phase 06.3 can address the Menu and Category views. Compare photography crops, filter spacing, and card density against the approved board using the live catalog at the same five phone sizes.

## Files changed

- `backend/apps/website.py`
- `static/css/site.css`
- `static/images/journey/beans.webp`
- `static/images/journey/brew.webp`
- `static/images/journey/ground.webp`
- `static/images/journey/serve.webp`
- `static/js/coffee-effects.js`
- `static/js/coffee-motion.js`
- `templates/components/coffee-extraction.html`
- `templates/components/coffee-journey.html`

### Review evidence

- `docs/visual-review/phase06.2/after/approved-hero.png`
- `docs/visual-review/phase06.2/after/beans-ground.png`
- `docs/visual-review/phase06.2/after/beans.png`
- `docs/visual-review/phase06.2/after/brew-forming.png`
- `docs/visual-review/phase06.2/after/brew-serve.png`
- `docs/visual-review/phase06.2/after/brew.png`
- `docs/visual-review/phase06.2/after/ground-brew.png`
- `docs/visual-review/phase06.2/after/ground.png`
- `docs/visual-review/phase06.2/after/reduced-motion.png`
- `docs/visual-review/phase06.2/after/serve.png`
- `docs/visual-review/phase06.2/audit.md`
- `docs/visual-review/phase06.2/before/approved-hero.png`
- `docs/visual-review/phase06.2/before/beans-ground.png`
- `docs/visual-review/phase06.2/before/beans.png`
- `docs/visual-review/phase06.2/before/brew-serve.png`
- `docs/visual-review/phase06.2/before/brew.png`
- `docs/visual-review/phase06.2/before/browser.json`
- `docs/visual-review/phase06.2/before/ground-brew.png`
- `docs/visual-review/phase06.2/before/ground.png`
- `docs/visual-review/phase06.2/before/journey-before.webm`
- `docs/visual-review/phase06.2/before/serve.png`
- `docs/visual-review/phase06.2/journey-comparison.jpg`
- `docs/visual-review/phase06.2/journey-motion.webm`
- `docs/visual-review/phase06.2/performance.json`
- `docs/visual-review/phase06.2/regression-results.json`
- `docs/visual-review/phase06.2/review.md`
