# Release R51

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Numbering and sequence preservation (US-STR01-003): the number printed in front of a heading is kept exactly as written (1.1.a, 2., Annexure A, Appendix B, Article IV, (iv)) and stored apart from the internal section id the platform gives. Headings keep their original order, each with an order number. Gaps, repeats and steps back in the numbering (checked per kind and per parent, so 1.2 and Annexure B are tracked on their own) are kept as found and listed as observations with the number that was expected; the platform never renumbers or corrects. Rules with no route; the structured output route (US-STR01-006) will use them.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-STR01-003 Numbering and sequence preservation: platform rules (none (no route of its own; the structured output route API-CNT-06 builds on it)) | ST-STR01-003-BE-01, ST-STR01-003-BE-02 | S109 |
| US-STR01-004 Hybrid rule + AI approach: platform rules (none (no route of its own; the structured output route API-CNT-06 builds on it)) | ST-STR01-004-BE-01, ST-STR01-004-BE-02 | S110 |
| US-STR01-005 Large document handling: platform rules (none (no route of its own; the structured output route API-CNT-06 builds on it)) | ST-STR01-005-BE-01, ST-STR01-005-BE-02 | S111 |

Next: US-STR01-004 (hybrid rule + AI approach).

## Sprints
S109 (built and closed 14 Dec 2026; see `sprints/S109/test-results/summary.md`).
S110 (built and closed 14 Dec 2026; see `sprints/S110/test-results/summary.md`).
S111 (built and closed 14 Dec 2026; see `sprints/S111/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S109 | the previous closing run (1780 Jest, 1516 pytest) | `sprints/S109/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1792 Jest passed; 1516 pytest passed, 29 skipped |
| S110 | the previous closing run (1792 Jest, 1516 pytest) | `sprints/S110/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1804 Jest passed; 1516 pytest passed, 29 skipped |
| S111 | the previous closing run (1804 Jest, 1516 pytest) | `sprints/S111/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1816 Jest passed; 1516 pytest passed, 29 skipped |

## Open in this release
- Numbers are read from the start of headings only; numbered list items inside a section are not read here.
- A single letter such as i is taken as a letter, not a roman number; two or more roman letters (ii, iv) are roman.
- A heading with a number in the form of a date or an amount at the start could be read as a number (limit of the rules).
- Gaps and repeats are listed, never fixed: the product owner may later ask for a repair mode.
- No route yet: the structured output route is US-STR01-006.
- The tenant setting for the AI limit per document is a port with a default of 20; the setting itself (and the profile settings of the later stories) are added together when the structured output route is built (US-STR01-006).
- A real model through the AI gateway is not connected; the stand-in is a text rule, not an AI.
- The thresholds 0.7 (heading) and 0.6 (paragraph) are Suggested.
- The AI use is not yet counted in the usage records of module USG; this comes with the route.
- Only headings are put to the model; association and numbering are rule-only.
- Chunk settings are a port with the defaults 50/2/2; the stored tenant and profile settings are added together with the output route (US-STR01-006).
- The chunks run one after the other; running them in parallel on workers waits for the worker and queue (not built).
- The first chunk failure reason is shown in the AI summary; all failures are in the chunk report.
- A heading is owned by the chunk before it when it is on an overlap page, so the overlap only gives context to the model.

## Go / no-go
Open until the release closes. The decision is the product owner's.
