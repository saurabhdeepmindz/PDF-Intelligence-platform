# Release R50

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Security pack of the epic (US-OCR01-010): the recognition route and the three engine routes are called with no sign-in, a wrong token, the platform administrator, another tenant, a tenant that tries to run a cloud engine, a deleted document and hostile identifiers, queries, bodies and engine names. The pack also checks that a refused request stores nothing, that no key and no recognised text is ever shown or recorded, that every reading, engine change, test and refusal is recorded, and runs one end-to-end flow. No production code changed; the pack found no hole.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-OCR01-010 OCR security pack (API-CNT-08, API-ENG-01, API-ENG-02, API-ENG-03) | ST-OCR01-010-IN-01 | S106 |
| US-STR01-001 Heading and hierarchy detection: platform rules (none (no route of its own; the structured output route API-CNT-06 builds on it)) | ST-STR01-001-BE-01, ST-STR01-001-BE-02 | S107 |
| US-STR01-002 Content-to-section association: platform rules (none (no route of its own; the structured output route API-CNT-06 builds on it)) | ST-STR01-002-BE-01, ST-STR01-002-BE-02 | S108 |

Next: the three screen stories US-OCR01-001 (Engines and Storage), US-DOC01-001 and US-DOC01-002 come last; the next module in the build order is 16 STR.

## Sprints
S106 (built and closed 14 Dec 2026; see `sprints/S106/test-results/summary.md`).
S107 (built and closed 14 Dec 2026; see `sprints/S107/test-results/summary.md`).
S108 (built and closed 14 Dec 2026; see `sprints/S108/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S106 | the previous closing run (1757 Jest, 1449 pytest) | `sprints/S106/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1757 Jest passed; 1516 pytest passed, 29 skipped |
| S107 | the previous closing run (1757 Jest, 1516 pytest) | `sprints/S107/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1770 Jest passed; 1516 pytest passed, 29 skipped |
| S108 | the previous closing run (1770 Jest, 1516 pytest) | `sprints/S108/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1780 Jest passed; 1516 pytest passed, 29 skipped |

## Open in this release
- Rate limiting (429) is not wired into the test-mode stack: the 429 check is skipped and logged (owner: product owner).
- A repeated query field is read once and the last value counts (the shared router keeps the last one); the value is still checked, so this is not a hole.
- The pack uses only the synthetic tenants and scans it makes itself; no real documents.
- The engine tests change the platform-wide engine list for a moment (the cloud engine is switched on and restored afterwards); the pack restores it.
- Correction of a flagged word and the searchable PDF have no route yet, so the pack cannot call them; their rules are tested with the services.
- The detection is rule-based on the layout types of module EXT; an AI check for doubtful headings is the hybrid story (US-STR01-004).
- A bookmark names a heading only when its text and page match a heading block; a bookmark with no matching block is ignored.
- A heading in the top or bottom strip of a page is taken as a page header by the layout and is not seen as a heading (limit of the layout rules).
- Headings that are the same size and weight but should be at different levels are given the same level unless they are numbered or bookmarked.
- No route yet: the structured output route is US-STR01-006.
- Tables and images are not read by module EXT yet, so they cannot be attached to sections; when they are, the association takes them in (same rule).
- Formulae found by module EXT are not yet attached to sections.
- A block counts as doubtful below confidence 0.6 (Suggested; the product owner may change it).
- Page headers and footers are dropped, not attached; a footnote stays with the section above it in reading order.
- No route yet: the structured output route is US-STR01-006.

## Go / no-go
Open until the release closes. The decision is the product owner's.
