# Release R14

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic AIG-01 continued: structured output, token and cost tracking, caching and the stories after it, built on stand-ins. Two sprints to a release.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-AIG01-008 Structured output enforcement: platform rules (none (platform rules, no route)) | ST-AIG01-008-BE-01, BE-02, BE-03 | S25 |

Next in the suggested order: US-AIG01-009 token and cost tracking (API-AIG-11).

## Sprints
S25 (built and closed 14 Dec 2026; see `sprints/S25/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S25 | the previous closing run (591 Jest, 251 pytest) | `sprints/S25/test-results/regression/2026-12-14_closing/` | check.sh PASS; 607 Jest passed; 251 pytest passed, 15 skipped |

## Open in this release
- The rules are a library for the AI gateway; no route calls them yet, so the loop (ask, check, repair, fail) is proven only with stand-in model calls.
- The structures of the five tasks and the limit of two repairs are suggestions; the real structures come from the extraction stories and KCHSL. The structures are built in, not editable through the API yet.
- The Python step in the gateway (`structured_output_enforcement_step.py`) is not built; it waits for the gateway service.
- The checker covers text, numbers, whole numbers, true or false, a fixed list of values, lists and objects; it refuses extra fields. A fuller schema language can be added if a task needs it.
- 429 and audit read-back: as before.

## Go / no-go
Open until the release closes. The decision is the product owner's.
