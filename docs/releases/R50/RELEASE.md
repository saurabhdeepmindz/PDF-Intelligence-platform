# Release R50

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Security pack of the epic (US-OCR01-010): the recognition route and the three engine routes are called with no sign-in, a wrong token, the platform administrator, another tenant, a tenant that tries to run a cloud engine, a deleted document and hostile identifiers, queries, bodies and engine names. The pack also checks that a refused request stores nothing, that no key and no recognised text is ever shown or recorded, that every reading, engine change, test and refusal is recorded, and runs one end-to-end flow. No production code changed; the pack found no hole.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-OCR01-010 OCR security pack (API-CNT-08, API-ENG-01, API-ENG-02, API-ENG-03) | ST-OCR01-010-IN-01 | S106 |

Next: the three screen stories US-OCR01-001 (Engines and Storage), US-DOC01-001 and US-DOC01-002 come last; the next module in the build order is 16 STR.

## Sprints
S106 (built and closed 14 Dec 2026; see `sprints/S106/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S106 | the previous closing run (1757 Jest, 1449 pytest) | `sprints/S106/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1757 Jest passed; 1516 pytest passed, 29 skipped |

## Open in this release
- Rate limiting (429) is not wired into the test-mode stack: the 429 check is skipped and logged (owner: product owner).
- A repeated query field is read once and the last value counts (the shared router keeps the last one); the value is still checked, so this is not a hole.
- The pack uses only the synthetic tenants and scans it makes itself; no real documents.
- The engine tests change the platform-wide engine list for a moment (the cloud engine is switched on and restored afterwards); the pack restores it.
- Correction of a flagged word and the searchable PDF have no route yet, so the pack cannot call them; their rules are tested with the services.

## Go / no-go
Open until the release closes. The decision is the product owner's.
