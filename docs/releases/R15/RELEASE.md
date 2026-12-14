# Release R15

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic AIG-01 continued: caching, evaluation and quality benchmarks, guardrails and the security pack, built on stand-ins. Two sprints to a release.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-AIG01-010 Caching: platform rules (none (platform rules, no route)) | ST-AIG01-010-BE-01, BE-02, BE-03 | S27 |
| US-AIG01-011 Evaluation & quality benchmarks: server rules (API-AIG-12, API-AIG-13, API-AIG-14) | ST-AIG01-011-BE-01, BE-02, BE-03, BE-04, BE-05 | S28 |

Next in the suggested order: US-AIG01-012 guardrails (API-AIG-15, API-AIG-16).

## Sprints
S27 (built and closed 14 Dec 2026; see `sprints/S27/test-results/summary.md`).
S28 (built and closed 14 Dec 2026; see `sprints/S28/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S27 | the previous closing run (625 Jest, 256 pytest) | `sprints/S27/test-results/regression/2026-12-14_closing/` | check.sh PASS; 647 Jest passed; 260 pytest passed, 15 skipped |
| S28 | the previous closing run (647 Jest, 260 pytest) | `sprints/S28/test-results/regression/2026-12-14_closing/` | check.sh PASS; 675 Jest passed; 268 pytest passed, 15 skipped |

## Open in this release
- The rules are a library for the AI gateway; no route calls them yet, so reuse is proven only with stand-in model calls. The gateway must pass `cached: true` on to the cost record (`recordCall`) so reports can tell reused results apart.
- The expiry sweep (`purgeExpired`) is a method, not yet run on a schedule: it belongs to the event worker (module OPX). Expired entries are never reused meanwhile and are removed when met.
- The reuse period is a new tenant setting `ai_cache_hours` (default 24, 0 to 720, 0 = off), changed with the existing tenant settings routes; the period, the 1 MB result limit and the key parts are suggestions for KCHSL.
- The key holds the model name the gateway intends to use first; if a fall-back provider answers, the result is stored under that key anyway. Whether a result of a fall-back model may be reused for the first model is for KCHSL.
- The Python gateway step (`caching_step.py`) is not built; it waits for the gateway service.
- 429 and audit read-back: as before.
- A run is asked for and queued (202) but nothing executes it yet: the AI gateway must run each test document through the prompt or model and hand the answers to `completeRun` (or `failRun`). There is no route to follow a run; the finished summary shows as `last_run` on the golden set, and the job reference route belongs to the pipeline module.
- Scoring is by expected value: strings match ignoring case and extra spaces, everything else must be equal; the share found, in whole thousandths. Whether KCHSL wants another measure (for example partial credit for numbers) is open.
- A document is flagged `worse` when its score is lower than in the last finished run of the same set, whatever prompt or model that run used.
- Golden sets hold test text typed in by the administrator; there is no reference to a live document, so live documents cannot be mixed in. How sample documents are loaded from files is for the screens and the document modules.
- Tenants keep their own golden sets (suggested); the contract names the platform administrator only. A tenant cannot see or run platform sets.
- The Python gateway step (`evaluation_quality_benchmarks_step.py`) is not built; it waits for the gateway service.
- 429 and audit read-back: as before.

## Go / no-go
Open until the release closes. The decision is the product owner's.
