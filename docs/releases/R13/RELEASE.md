# Release R13

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic AIG-01 continued: routing and fall-back, prompt library and the stories after it, built on stand-ins. Two sprints to a release.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-AIG01-006 Model routing & fallback: server rules (API-AIG-06, API-AIG-07) | ST-AIG01-006-BE-01, BE-02, BE-03, BE-04, BE-05 | S23 |

Next in the suggested order: US-AIG01-007 prompt library and versioning (API-AIG-08 to 10).

## Sprints
S23 (built and closed 14 Dec 2026; see `sprints/S23/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S23 | the previous closing run (546 Jest, 240 pytest) | `sprints/S23/test-results/regression/2026-12-14_closing/` | check.sh PASS; 569 Jest passed; 246 pytest passed, 15 skipped |

## Open in this release
- The router (`ModelRouter`) is a library for the AI gateway service; no route calls it yet, so the whole chain from request to real provider is proven only with stand-in calls.
- Routing is by provider (with an optional model name). The model catalogue (`ai_models`, capabilities, cost tier, rank) does not exist yet; rules will point at models when it is built.
- Who may change what is a suggestion: the platform administrator owns the rules and the time limit, a tenant administrator only the providers it forbids (the story names the platform administrator; the criterion on forbidding names the tenant).
- Which model answered is recorded in the audit trail now; the usage record per call belongs to the usage module.
- 429 and audit read-back: as before.

## Go / no-go
Open until the release closes. The decision is the product owner's.
