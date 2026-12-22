# Release R57

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Document classification (US-INS01-001, AI-01): the tenant names the types of documents it uses in each request (name, optional category, optional words), and the platform chooses one with a confidence score through the model gateway. A document that fits none of the types, or whose best score is below a limit (default 60%, set by the request), is called unclassified, flagged for human review and given with its best types; a document with no text or a model that fails is also unclassified with the reason. GET /content/insights (API-CNT-09, right documents:read) answers at once from the stand-in model (replaceable through the gateway port); POST /content/insights (API-CNT-10, right documents:update, answers 202, idempotent) queues a request as an operation of kind insight with the types and the limit. The types belong to the request and to the caller's tenant; no text is stored, returned or audited.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-INS01-001 Document classification: server rules (API-CNT-09, API-CNT-10) | ST-INS01-001-BE-01, ST-INS01-001-BE-02, ST-INS01-001-BE-03, ST-INS01-001-BE-04, ST-INS01-001-BE-05 | S127 |
| US-INS01-002 Summarisation: platform rules (API-CNT-09, API-CNT-10 (extended)) | ST-INS01-002-BE-01, ST-INS01-002-BE-02, ST-INS01-002-BE-03 | S128 |
| US-INS01-003 Entity extraction: platform rules (API-CNT-09, API-CNT-10 (extended)) | ST-INS01-003-BE-01, ST-INS01-003-BE-02, ST-INS01-003-BE-03 | S129 |

Next: US-INS01-002 (summarisation) and the other insight tasks on the same routes.

## Sprints
S127 (built and closed 14 Dec 2026; see `sprints/S127/test-results/summary.md`).
S128 (built and closed 14 Dec 2026; see `sprints/S128/test-results/summary.md`).
S129 (built and closed 14 Dec 2026; see `sprints/S129/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S127 | the previous closing run (2036 Jest, 1735 pytest) | `sprints/S127/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2047 Jest passed; 1744 pytest passed, 31 skipped |
| S128 | the previous closing run (2047 Jest, 1744 pytest) | `sprints/S128/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2054 Jest passed; 1747 pytest passed, 31 skipped |
| S129 | the previous closing run (2054 Jest, 1747 pytest) | `sprints/S129/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2063 Jest passed; 1750 pytest passed, 31 skipped |

## Open in this release
- A stored list of types per tenant (with its own route and screen) is not built; the types are named in each request (Suggested).
- The worker that runs queued insight requests and keeps their results (table ai_results) is not built; the job stays queued.
- A real model for classification is not connected; the stand-in counts words (low confidence by design).
- Right documents:update for the POST route and the 60% limit stay Suggested for KCHSL.
- Rate limiting (429) is not wired into the test stack.
- A real summarising model is not connected; the stand-in picks sentences (low confidence by design).
- Keeping a summary on request (save) is queued only; the worker and the table ai_results are not built.
- A summary of a section uses the structure of the last build; the section identifiers (s0, s1 ...) are those of the structure route.
- Rate limiting (429) is not wired into the test stack.
- A real entity model is not connected; the stand-in uses patterns (low confidence by design); names are found only with a title or a label (Mr, Dr, Signed by, Name:).
- Dates are read day first; a date such as 05/03/2025 is taken as 5 March (Suggested for KCHSL).
- Clauses are blocks that use the words of a legal obligation; the stand-in does not split a block into clauses.
- The worker and the table ai_results are not built; queued requests stay queued.
- Rate limiting (429) is not wired into the test stack.

## Go / no-go
Open until the release closes. The decision is the product owner's.
