# Release R14

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic AIG-01 continued: structured output, token and cost tracking, caching and the stories after it, built on stand-ins. Two sprints to a release.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-AIG01-008 Structured output enforcement: platform rules (none (platform rules, no route)) | ST-AIG01-008-BE-01, BE-02, BE-03 | S25 |
| US-AIG01-009 Token & cost tracking: server rules (API-AIG-11) | ST-AIG01-009-BE-01, BE-02, BE-03, BE-04, BE-05 | S26 |

Next in the suggested order: US-AIG01-010 caching (platform rules).

## Sprints
S25 (built and closed 14 Dec 2026; see `sprints/S25/test-results/summary.md`).
S26 (built and closed 14 Dec 2026; see `sprints/S26/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S25 | the previous closing run (591 Jest, 251 pytest) | `sprints/S25/test-results/regression/2026-12-14_closing/` | check.sh PASS; 607 Jest passed; 251 pytest passed, 15 skipped |
| S26 | the previous closing run (607 Jest, 251 pytest) | `sprints/S26/test-results/regression/2026-12-14_closing/` | check.sh PASS; 625 Jest passed; 256 pytest passed, 15 skipped |

## Open in this release
- The rules are a library for the AI gateway; no route calls them yet, so the loop (ask, check, repair, fail) is proven only with stand-in model calls.
- The structures of the five tasks and the limit of two repairs are suggestions; the real structures come from the extraction stories and KCHSL. The structures are built in, not editable through the API yet.
- The Python step in the gateway (`structured_output_enforcement_step.py`) is not built; it waits for the gateway service.
- The checker covers text, numbers, whole numbers, true or false, a fixed list of values, lists and objects; it refuses extra fields. A fuller schema language can be added if a task needs it.
- 429 and audit read-back: as before.
- No route writes a call record or a price: the AI gateway calls `recordCall`, and prices are added by `addPrice` (library). The contract has only the read (API-AIG-11). HLD WF-12 item 2 names `GET /api/v1/ai/prices`, which is not in the contract register; a route to maintain prices is a decision for the product owner.
- Usage metering does not exist yet: the cost is passed through a port that is a stand-in until module USG; the figures stay in the call records and nothing is lost if metering is down.
- The price table points at a provider and a model name, not at `ai_models` (the model catalogue is not built). It will point at models when the catalogue is built.
- Only the rupee is supported. Other currencies need a rate table.
- Contract tests prove the shape, the checks and the access; the figures themselves are proved at service and database level because no route can create a call.
- 429 and audit read-back: as before.

## Go / no-go
Open until the release closes. The decision is the product owner's.
