# BrewNest Phase 06.2.1 creative review

[Recording audit](audit.md) · [Client recording samples](client-recording-samples.jpg) · [Before and after contact sheet](contact-sheet.jpg) · [Liquid prototypes](liquid-techniques.jpg) · [Final browser recording](journey-motion.webm)

## Corrections

The hero keeps its cup photograph, wordmark, Persian type, layout, and direct menu link. Finer steam follows the cup surface at both tall and short aspect ratios. Separate wisps use different focus, speed, and transparency. A soft local shadow protects the description where it crosses the rim. Bean layers have distinct sharpness and light falloff. The final slate texture and amber light carry down into the first scene as the camera moves in. [Short viewport before](before/hero-short-viewport.png) · [Short viewport after](after/hero-short-viewport.png) · [Entry frame](after/entry.png)

The bean scene uses independent rotations, focus, and parallax. In the handoff to grounds, 164 seeded fragments expand from the point where the beans converge. The fragments borrow their texture from the grounds photograph. Fine, distant particles and larger, darker foreground fragments follow separate paths and settle into the mound. Soft warm diffusion links the two photographs. [Beans to grounds](after/beans-ground.png) · [Grounds](after/ground.png)

The espresso begins with narrow liquid and falling drops. Advected photographic pixels give the body irregular width, brown interior tones, and broken highlights. The stream reaches the cup, and small textured droplets and an impact glint follow. After extraction, the first milk bloom spreads into the finished rosetta through registered photographic layers. Fine steam rises from the finished cup. The light, cup, and caption recede before the existing category cards come into view. [Forming stream](after/brew-forming.png) · [Full stream](after/brew.png) · [Latte reveal](after/latte-reveal.png) · [Journey exit](after/menu-handoff.png)

## Liquid technique comparison

The original procedural SVG, the existing portrait photograph with its baked stream, and the new animated texture were rendered in Chromium for comparison. The baked photograph has a detailed portafilter and liquid, but its stream looks fully formed at both scroll positions. The first texture prototype showed visible steps between the moving bands. Sharing each band edge and shearing between the two sample points produced the continuous moving contour in the selected version. The texture approach preserves the BrewNest camera and cup while giving scroll control over the stream, drops, and landing. [Rendered liquid comparison](liquid-techniques.jpg)

Licensed espresso and latte footage was investigated. The browser search confirmed the source listings and licence; the workstation could not retrieve either clip to gauge color match, trim size, and seeking. The implemented Stage 4 uses a photographic crema-to-rosetta reveal. The sequence shows the milk bloom and changing foam. A pitcher and a live milk pour are absent from this treatment. The espresso is composited photographic motion. [Espresso candidate](https://www.pexels.com/video/an-espresso-machine-dripping-coffee-into-a-ceramic-cup-11043540/) · [Latte candidate](https://www.pexels.com/video/close-up-of-a-barista-making-latte-art-13736534/) · [Pexels licence](https://www.pexels.com/license/)

## New assets

| Asset | Dimensions | Size | ImageGen direction |
| --- | ---: | ---: | --- |
| `static/images/hero/vapor-fine.webp` | 268 × 536 | 21,628 bytes | Create sparse coffee-steam wisps with real transparency, varied depth, and a diffuse top. |
| `static/images/journey/espresso-texture.webp` | 145 × 657 | 14,674 bytes | Isolate a continuous macro espresso strand on transparency with warm cream highlights, a brown core, and uneven contractions. |
| `static/images/journey/latte-crema.webp` | 610 × 330 | 44,888 bytes | Retain the cup and lighting from the existing shot. Retouch only the surface to show rich crema and a small first milk bloom. |

The three encoded WebPs total 81,190 bytes. The vapor replaces a 48,838-byte texture for the live hero and journey. The espresso and crema add 59,562 encoded image bytes, both deferred until they are needed. The grounds use the existing photograph. No separate debris files are requested.

## Comparable browser evidence

Both recordings use 390 × 844 and the same scripted scroll positions, direction changes, and input cadence. The contact sheet highlights the hero, entry, all four stages, the intermediate transitions, and release. Browser playback also covers fast and slow scrolling, a reverse pass, reduced motion, and direct menu access. [Before recording](before/journey-before.webm) · [After recording](journey-motion.webm) · [Before stills](before/) · [After stills](after/)

## Mobile performance and regressions

Three paired cold-cache Chromium runs alternated the saved Phase 06.2 presentation and the final Django site in the same browser session. They used 390 × 844, 4× CPU slowdown, 1.6 Mbps download, 750 Kbps upload, and 150 ms latency. The menu metric records the first rendered frame in which the anchor was in the viewport and received hit-testing at its center.

| Paired median | Phase 06.2 | Phase 06.2.1 |
| --- | ---: | ---: |
| Menu actionable | 1.047 s | 0.991 s |
| LCP | 2.236 s | 1.352 s |
| Initial transfer | 412,927 bytes | 381,759 bytes |

In three separate full-journey runs, the median initial CLS was 0.00934 and stayed at the initial value through scrolling. The median 95th-percentile scroll frame interval was 21 ms, compared with 14 ms in the historical Phase 06.2 journey runs. The new samples ranged from 14 to 21 ms at the 95th percentile, with one run reaching a 56 ms maximum. Chromium recorded five startup long tasks across the three runs and zero during the pinned samples. Deferred transfer was 437,830 bytes, up from 364,705 bytes in Phase 06.2. That increase includes the two photographic effects and the main motion controller, which now loads on approach. The entire journey remains emulated evidence. [Performance details](performance.json)

All 28 Django tests passed in isolated PostgreSQL. Django reported no system or migration changes requiring attention. Chromium passed all 18 public routes, nine products, seven REST endpoints, uploaded imagery, Persian fonts, RTL navigation, search, product links, and the Admin login. Native touch, reverse extraction, reduced motion, JavaScript-disabled browsing, and rejected texture requests passed. The mouth of the stream stayed aligned after the viewport height was reduced to 758 px. The live catalog, administrator password hash and permissions, migrations, and 25 media files match the Phase 06.2 fingerprint. [Browser and data results](regression-results.json) · [Django test log](django-tests.log)

## Files changed in Phase 06.2.1

- `static/css/home-hero.css`
- `static/css/site.css`
- `static/images/hero/vapor-fine.webp`
- `static/images/journey/espresso-texture.webp`
- `static/images/journey/latte-crema.webp`
- `static/js/coffee-effects.js`
- `static/js/coffee-entry.js`
- `static/js/coffee-motion.js`
- `templates/components/coffee-extraction.html`
- `templates/components/coffee-journey.html`
- `templates/home.html`

### Review evidence

- `docs/visual-review/phase06.2.1/after/beans-ground.png`
- `docs/visual-review/phase06.2.1/after/beans.png`
- `docs/visual-review/phase06.2.1/after/brew-forming.png`
- `docs/visual-review/phase06.2.1/after/brew-serve.png`
- `docs/visual-review/phase06.2.1/after/brew.png`
- `docs/visual-review/phase06.2.1/after/capture.json`
- `docs/visual-review/phase06.2.1/after/entry.png`
- `docs/visual-review/phase06.2.1/after/ground-brew.png`
- `docs/visual-review/phase06.2.1/after/ground.png`
- `docs/visual-review/phase06.2.1/after/hero-motion.png`
- `docs/visual-review/phase06.2.1/after/hero-short-viewport.png`
- `docs/visual-review/phase06.2.1/after/hero.png`
- `docs/visual-review/phase06.2.1/after/latte-reveal.png`
- `docs/visual-review/phase06.2.1/after/latte.png`
- `docs/visual-review/phase06.2.1/after/menu-handoff.png`
- `docs/visual-review/phase06.2.1/after/reduced.png`
- `docs/visual-review/phase06.2.1/after/release.png`
- `docs/visual-review/phase06.2.1/audit.md`
- `docs/visual-review/phase06.2.1/before/beans-ground.png`
- `docs/visual-review/phase06.2.1/before/beans.png`
- `docs/visual-review/phase06.2.1/before/brew-forming.png`
- `docs/visual-review/phase06.2.1/before/brew-serve.png`
- `docs/visual-review/phase06.2.1/before/brew.png`
- `docs/visual-review/phase06.2.1/before/capture.json`
- `docs/visual-review/phase06.2.1/before/entry.png`
- `docs/visual-review/phase06.2.1/before/ground-brew.png`
- `docs/visual-review/phase06.2.1/before/ground.png`
- `docs/visual-review/phase06.2.1/before/hero-motion.png`
- `docs/visual-review/phase06.2.1/before/hero-short-viewport.png`
- `docs/visual-review/phase06.2.1/before/hero.png`
- `docs/visual-review/phase06.2.1/before/journey-before.webm`
- `docs/visual-review/phase06.2.1/before/latte-reveal.png`
- `docs/visual-review/phase06.2.1/before/latte.png`
- `docs/visual-review/phase06.2.1/before/menu-handoff.png`
- `docs/visual-review/phase06.2.1/before/reduced.png`
- `docs/visual-review/phase06.2.1/before/release.png`
- `docs/visual-review/phase06.2.1/client-recording-samples.jpg`
- `docs/visual-review/phase06.2.1/contact-sheet.jpg`
- `docs/visual-review/phase06.2.1/journey-motion.webm`
- `docs/visual-review/phase06.2.1/liquid-techniques.jpg`
- `docs/visual-review/phase06.2.1/performance.json`
- `docs/visual-review/phase06.2.1/regression-results.json`
- `docs/visual-review/phase06.2.1/review.md`
