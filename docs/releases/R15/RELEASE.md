# Release R15

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic AIG-01 continued: caching, evaluation and quality benchmarks, guardrails and the security pack, built on stand-ins. Two sprints to a release.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-AIG01-010 Caching: platform rules (none (platform rules, no route)) | ST-AIG01-010-BE-01, BE-02, BE-03 | S27 |

Next in the suggested order: US-AIG01-011 evaluation and quality benchmarks (API-AIG-12 to 14).

## Sprints
S27 (built and closed 14 Dec 2026; see `sprints/S27/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S27 | the previous closing run (625 Jest, 256 pytest) | `sprints/S27/test-results/regression/2026-12-14_closing/` | check.sh PASS; 647 Jest passed; 260 pytest passed, 15 skipped |

## Open in this release
- The rules are a library for the AI gateway; no route calls them yet, so reuse is proven only with stand-in model calls. The gateway must pass `cached: true` on to the cost record (`recordCall`) so reports can tell reused results apart.
- The expiry sweep (`purgeExpired`) is a method, not yet run on a schedule: it belongs to the event worker (module OPX). Expired entries are never reused meanwhile and are removed when met.
- The reuse period is a new tenant setting `ai_cache_hours` (default 24, 0 to 720, 0 = off), changed with the existing tenant settings routes; the period, the 1 MB result limit and the key parts are suggestions for KCHSL.
- The key holds the model name the gateway intends to use first; if a fall-back provider answers, the result is stored under that key anyway. Whether a result of a fall-back model may be reused for the first model is for KCHSL.
- The Python gateway step (`caching_step.py`) is not built; it waits for the gateway service.
- 429 and audit read-back: as before.

## Go / no-go
Open until the release closes. The decision is the product owner's.
