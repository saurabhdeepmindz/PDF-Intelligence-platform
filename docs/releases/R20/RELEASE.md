# Release R20

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic PIP-01 continued: routing rules of a pipeline, read and change, with a try on a sample. Opens Release R20.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-PIP01-011 Conditional routing: server rules (API-PIP-07, API-PIP-08) | ST-PIP01-011-BE-01, BE-02, BE-03, BE-04 | S37 |

Next in the suggested order: US-PIP01-012 processing logs (API-JOB-04), then 013 PIP security pack, then the PIP screens last; then module 6 ADM.

## Sprints
S37 (built and closed 14 Dec 2026; see `sprints/S37/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S37 | the previous closing run (850 Jest, 369 pytest) | `sprints/S37/test-results/regression/2026-12-14_closing/` | check.sh PASS; 876 Jest passed; 376 pytest passed, 17 skipped |

## Open in this release
- The fields a rule can look at (document type, language, confidence, page count), the three actions (send to review, skip a step, reject) and the low-confidence line of 0.6 are suggestions; the processing modules add their own facts when they exist. Goes to KCHSL.
- The workers do not exist: `routeFor` (the decision with its reason, audited as `job.routed`) is proven with prepared data; the worker story calls it with the real confidence and type.
- The record of the route a document took is the audit entry `job.routed` for now; a field on the job record and the processing log (story 012) show it later.
- Rules can be changed only by a tenant administrator; the platform administrator reads ready-made pipelines and cannot change any (the contract names A3 for the change); suggested.
- Two optional fields were added to the change request, `if_version` (safe change) and `dry_run` with `sample` (try before saving); additive; goes to the product owner.
- 429 and audit read-back: as before.

## Go / no-go
Open until the release closes. The decision is the product owner's.
