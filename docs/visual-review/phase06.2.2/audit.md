# BrewNest Phase 06.2.2 visual audit

## References and baseline

The pasted Phase 06.2.2 brief defines the scope. The 9.15-second client MP4 and the approved board provide visual references. The client video is 648 × 854. A second browser capture uses 512 × 675 to reproduce almost the same content aspect ratio within the app’s maximum width. The pre-edit capture also uses 390 × 844 and fixed scroll positions suitable for a direct before-and-after recording. [Approved design](../../references/brewnest-approved-design.png) · [Phase 06.2.1 review](../phase06.2.1/review.md) · [Before recording](before/journey-before.webm)

The pre-edit working tree contained the earlier uncommitted milestones over `17afd63`. The source and evidence that differed from Git, together with the approved hero sources, were copied to `backend/test-artifacts/phase06.2.2/source-before/`. The same folder contains a file-hash inventory and a tracked patch. The previous performance benchmark reported an initial transfer of 381,759 bytes, paired LCP of 1.352 s, and a median pinned P95 frame interval of 21 ms. [Previous measurements](../phase06.2.1/performance.json)

## Client recording observations

| Time | What to correct |
| --- | --- |
| 0–2.14 s | The slate edge is elongated downward and remains on screen while the bean photograph enters. The photograph has useful warm light, but the overlap occupies too much vertical space. |
| 2.14–3.28 s | The floating beans share similar sizes and broad faces. The two nearest beans appear especially similar. Their convergence needs a stronger common destination. |
| 3.72–4.53 s | The mound sits low and the upper center stays largely empty. Sparse crumbs do little to carry the mass of the beans into the new stage. |
| Around 5 s | The photographic stream is a visible improvement. The elongated fall leaves a large dark gap and puts the receiving cup under the caption. |
| 5.48–6.59 s | The gradual crema-to-rosetta reveal works. Preserve it and soften the finished steam and light. |
| 6.59–8.42 s | The cup and captions leave, followed by the unchanged category cards. A small motion cue on the cards can connect the final release with the menu. |

The approved board uses a close, well-lit mound and a larger cloud of textured coffee fragments. It is the reference for vertical coverage and material appearance. The baseline pins for 1,114 px on the 390 × 844 viewport and 891 px on the shorter viewport. Both captures completed through the menu in Django.
