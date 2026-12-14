# Release R12

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic AIG-01 (AI providers, routing, prompts, cost and quality), server-side stories first, built on stand-ins (no real model calls). Two sprints to a release.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-AIG01-004 Multi-provider support: server rules (API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05) | ST-AIG01-004-BE-01, BE-02, BE-03, BE-04 | S21 |
| US-AIG01-005 On-premise / private models: platform rules (no route of its own (setting through API-TEN-04 and API-TEN-10)) | ST-AIG01-005-BE-01, BE-02 | S22 |

Next in the suggested order: US-AIG01-006 model routing and fall-back (API-AIG-06, 07).

## Sprints
S21 (built and closed 14 Dec 2026; see `sprints/S21/test-results/summary.md`).
S22 (built and closed 14 Dec 2026; see `sprints/S22/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S21 | the previous closing run (513 Jest, 228 pytest) | `sprints/S21/test-results/regression/2026-12-14_closing/` | check.sh PASS; 534 Jest passed; 236 pytest passed, 15 skipped |
| S22 | the previous closing run (534 Jest, 236 pytest) | `sprints/S22/test-results/regression/2026-12-14_closing/` | check.sh PASS; 546 Jest passed; 240 pytest passed, 15 skipped |

## Open in this release
- The check of a provider is a test-mode stand-in: no real call to OpenAI or Claude is made. The real check is made by the AI gateway service (Python) when it is built; real keys are supplied by the owner then.
- Providers are platform-wide. The data dictionary also allows a tenant-held provider; tenant provider keys are held through API-TEN-13 today. Whether a tenant may register its own providers is not decided.
- A provider in use by a routing rule cannot yet be protected from removal: routing (US-AIG01-006) does not exist yet.
- 429 and the rate-limit headers: not wired. Audit read-back through the API: no audit read operation yet.
- No code calls the gate yet: the routing story and the AI gateway service must call `OnPremisePrivateModelsRules.checkFR168_3` before every model call; the proof that no outside call is made then belongs to their tests.
- The capability profile of a private model (picture reading, length, fixed result format, languages) is a suggestion; the model catalogue story fills it from the real models.
- The shared request validator now refuses a field sent as null (it used to let it pass as a value on optional fields). Any caller that sent null on purpose must leave the field out.
- 429 and audit read-back: as before.

## Go / no-go
Open until the release closes. The decision is the product owner's.
