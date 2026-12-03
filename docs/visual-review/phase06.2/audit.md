# BrewNest Phase 06.2 pre-edit audit

## Reference and application baseline

The working tree was clean at `17afd63`. The README describes a single Django server with PostgreSQL and locally served assets. Django’s public homepage and Admin login returned HTTP 200 on port 8000, and PostgreSQL 18.4 accepted connections at port 55432. Read-only checks counted nine live products, 25 uploaded files, and one active superuser.

The approved board’s lower-left strip places isolated roasted beans over a dark bed, breaks them into a compact amber burst above a mound, drops a narrow espresso stream from the portafilter, then fills the frame with the finished cup. The shared elements are a warm directional key light, a dark background, a centered flow of material, and one short label per stage. [Approved board](../../references/brewnest-approved-design.png)

## Current motion

Chromium captured the unmodified journey at 390 × 844. The scene occupied one sticky viewport and required 1,502 px of scroll to reach its end. At the sampled transition midpoints, CSS opacity was approximately 0.5 on each of the two neighboring photographs. [Baseline measurements](before/browser.json) · [Baseline recording](before/journey-before.webm) · [Baseline screenshots](before/)

| Stage | Existing composition and limitation |
| --- | --- |
| Beans | Warm key light and a good bean bed. Large floating beans are baked into the photograph, while three extra elements use the small ingredient illustration. Independent depth and a common destination are hard to read. |
| Grounds | A photographic powder burst and mound are already present. The foreground bean stays frozen and six dots rise over it. There is little visible material transfer from the first stage. |
| Extraction | The warm machine close-up is close to the reference. The photograph contains the entire stream, and the animated layer adds a vertical highlight. The stream’s silhouette, drops, and landing do not change. |
| Served | The original still includes the milk pitcher and pour. A round glow supplies most of the movement. The composition ends before there is time to read the finished cup and steam as the payoff. |

The four original 878 × 1560 WebPs total 376,490 bytes. Their still compositions are suitable for the static narrative. The approved hero was captured separately with reduced motion for a pixel-level regression check. [Approved hero baseline](before/approved-hero.png)

## Performance reference

Phase 06.1 reported a 1.17 s menu CTA, 2.32 s LCP, 0.0093 CLS, and zero recorded long tasks on throttled Chromium. These figures are historical measurements from one emulated environment. The new comparison should distinguish initial page traffic from assets requested by visit progress. [Phase 06.1 measurements](../phase06.1/motion-and-performance.json)
