# Release R12

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic AIG-01 (AI providers, routing, prompts, cost and quality), server-side stories first, built on stand-ins (no real model calls). Two sprints to a release.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-AIG01-004 Multi-provider support: server rules (API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05) | ST-AIG01-004-BE-01, BE-02, BE-03, BE-04 | S21 |

Next in the suggested order: US-AIG01-005 on-premise and private models (platform rules), then 006 routing and fall-back.

## Sprints
S21 (built and closed 14 Dec 2026; see `sprints/S21/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S21 | the previous closing run (513 Jest, 228 pytest) | `sprints/S21/test-results/regression/2026-12-14_closing/` | check.sh PASS; 534 Jest passed; 236 pytest passed, 15 skipped |

## Open in this release
- The check of a provider is a test-mode stand-in: no real call to OpenAI or Claude is made. The real check is made by the AI gateway service (Python) when it is built; real keys are supplied by the owner then.
- Providers are platform-wide. The data dictionary also allows a tenant-held provider; tenant provider keys are held through API-TEN-13 today. Whether a tenant may register its own providers is not decided.
- A provider in use by a routing rule cannot yet be protected from removal: routing (US-AIG01-006) does not exist yet.
- 429 and the rate-limit headers: not wired. Audit read-back through the API: no audit read operation yet.

## Go / no-go
Open until the release closes. The decision is the product owner's.
