# Release R54

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Security pack of the epic (US-STR01-012): the structure route and the re-generation route are called with no sign-in, a wrong token, the platform administrator, another tenant, a deleted document and hostile identifiers, queries, bodies and settings. The pack also checks that a refused request keeps nothing, that no document text is ever recorded in the audit trail, that the structuring settings cannot be widened or set wrongly, that every asking for a build and every refusal is recorded, and runs one end-to-end flow. The pack found one hole, now closed: a re-generation request whose body was a list, a text or a number was taken as an empty body and started a build of the whole document; it is now refused with 422 naming the body (no body or an empty object still means the whole document).

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-STR01-012 Structuring security pack (API-CNT-06, API-CNT-07) | ST-STR01-012-IN-01 | S118 |

Next: module 17 RCH (the build order continues); the screen stories US-OCR01-001, US-DOC01-001 and US-DOC01-002 come last.

## Sprints
S118 (built and closed 14 Dec 2026; see `sprints/S118/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S118 | the previous closing run (1923 Jest, 1539 pytest) | `sprints/S118/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1926 Jest passed; 1601 pytest passed, 30 skipped |

## Open in this release
- Rate limiting (429) is not wired into the test-mode stack: the 429 check is skipped and logged (owner: product owner).
- A repeated query field is read once and the last value counts (the shared router keeps the last one); the value is still checked, so this is not a hole.
- The pack uses only synthetic tenants and documents it makes itself; no real documents.
- Teaching a correction, and defining type profiles, have no route yet, so the pack cannot call them; their rules are tested with the services.

## Go / no-go
Open until the release closes. The decision is the product owner's.
