# BrewNest Phase 06.1 visual audit

## Reference and baseline

The repository reference and the attached PNG are identical. The 1448 × 1086 board’s first phone is the homepage target. The remaining phones show other routes and the four-stage journey. The artwork was inspected from the original board, including a zoomed view of the first screen.

The working tree was clean at `13697f9`. Chromium visited all seven page types at 360 × 800, 375 × 812, 390 × 844, 414 × 896, and 430 × 932. Screenshots in [before](before/) use reduced motion to make composition comparable. [Browser measurements](before-browser.json) cover all 35 visits. Django’s public homepage and Admin login returned 200, and the configured PostgreSQL accepted connections.

## Home discrepancies

| Element | Approved screen | Existing Django screen |
| --- | --- | --- |
| Brand and navigation | Small ivory wordmark on the left and hamburger on the right, with sparse chrome | Wordmark on the right and menu on the left |
| Copy and negative space | Copy starts on the left around the upper third, with the right half available for steam and beans | The Persian copy sits on the right and the baked effects occupy the left |
| Cup and slate | Rounded ceramic cup with a fine grain and right-facing handle, centered toward the lower right. A rough slate angles across the foreground | Large, heavily dimpled cup cropped close to the right rim, with a more centered, higher-contrast crop and a heavier base |
| Steam and beans | Cool-to-amber, broad S-shaped steam rises from the cup through beans distributed at several depths | Four beans and a warm narrow plume are part of the same photograph. Their positions stay fixed before the journey |
| Light and scroll cue | Near-black field, warm highlights, subdued haze, and a bare down chevron at the foot | A darker, more uniform upper field and a circular-backed chevron |
| Type and menu access | Large cream display headline over a compact block of body copy | Smaller headline and broad right-aligned area. The Persian menu action is visible at every tested size and should remain immediately available |

The existing hero WebP is 878 × 1560. Its cup position, ceramic texture, steam, and beans are part of the same crop. The alternate landscape cup photo also contains baked steam. The journey photographs already work as a four-stage sequence. Both the existing hero upload and the café logo come from the published Django café profile.

## Other screens inspected

| Screen | Difference from the approved board |
| --- | --- |
| Menu | RTL category order and titles are mirrored, and the crops use the current Django menu photos. The four stacked card proportions are already close. |
| Category | The coffee category is a two-column grid with three live products and current toman prices. The board depicts four sample cards. |
| Product | The live latte has the large pour photo, signature badge, and illustrated ingredients. Current copy is RTL, and the top controls reflect the view-only menu. |
| Story | The Django page opens on the café interior with its window and pendant. The board also depicts a separate story composition with a bean close-up. |
| Gallery | The existing image mosaic includes the published café and catalog photography. Its arrangement differs from the board’s image sequence. |
| Contact | The live page has address, hours, and a map link in dark panels. Its background omits the map-line texture from the concept. |

Phase 06.1 applies the homepage findings to the hero and its handoff to the existing journey. The other screens were captured as regression references.
