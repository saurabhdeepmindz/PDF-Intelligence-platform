# Release R61

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Semantic (vector) search (US-SRC01-002, SRCH-02): the same route, POST /api/v1/search/query (API-SRC-01), now takes mode meaning. The platform finds passages by meaning rather than by the same words, using numbers made from the text by a model behind a port (the model is set through the gateway and can be replaced, including one that runs offline in the customer's environment). A passage whose closeness to the query is 0.2 or more is a match, the closest first; the answer names the model used. The numbers are made once for each document version and each model and made again for a tenant after a rebuild (when the model is changed); the search is limited to the tenant, one document or the filters. The audit entry names the model and holds no words. Stand-in model stand-in-embedding-1 (groups of words of the same meaning over 1024 numbers); a real model replaces it without a change of the contract. Mode both (hybrid) comes with US-SRC01-003.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-SRC01-002 Semantic (vector) search: platform rules (API-SRC-01 (extended)) | ST-SRC01-002-BE-01, ST-SRC01-002-BE-02, ST-SRC01-002-BE-03 | S139 |
| US-SRC01-003 Hybrid ranking: platform rules (API-SRC-01 (extended)) | ST-SRC01-003-BE-01, ST-SRC01-003-BE-02, ST-SRC01-003-BE-03 | S140 |
| US-SRC01-004 Collections / knowledge spaces: server rules (API-SRC-03, API-SRC-04, API-SRC-05, API-SRC-06, API-SRC-07, API-SRC-08, API-SRC-09, API-SRC-01 (extended)) | ST-SRC01-004-BE-01, ST-SRC01-004-BE-02, ST-SRC01-004-BE-03, ST-SRC01-004-BE-04 | S141 |

Next: US-SRC01-003 (hybrid ranking) on the same route, then collections (needs new tables), chat, permission-aware results and the security pack.

## Sprints
S139 (built and closed 14 Dec 2026; see `sprints/S139/test-results/summary.md`).
S140 (built and closed 14 Dec 2026; see `sprints/S140/test-results/summary.md`).
S141 (built and closed 14 Dec 2026; see `sprints/S141/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S139 | the previous closing run (2139 Jest, 1942 pytest) | `sprints/S139/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2144 Jest passed; 1944 pytest passed, 32 skipped |
| S140 | the previous closing run (2144 Jest, 1944 pytest) | `sprints/S140/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2149 Jest passed; 1946 pytest passed, 32 skipped |
| S141 | the previous closing run (2149 Jest, 1946 pytest) | `sprints/S141/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2169 Jest passed; 1954 pytest passed, 32 skipped |

## Open in this release
- The numbers made for the passages are kept in memory, not stored: they are made again after a restart; a vector store and indexing by the worker are not built.
- The stand-in model knows only a short list of word groups; a real model (through the gateway, or one installed offline) replaces it and the floor of 0.2 is then tuned (Suggested).
- Choosing the model by a setting (AC-SRC-08) is by the model given when the service is built; a per-tenant setting needs a tenant setting (Suggested).
- Search inside the customer's own environment (AC-SRC-10) is possible because the model is behind a port; no offline model is shipped.
- Rate limiting (429) is not wired into the test stack.
- The tenant-wide default of the weights is a fixed 0.5 and 0.5 in the service; a setting per tenant needs a tenant setting (Suggested, product owner to confirm).
- The weighted sum is a first choice of combining; reciprocal rank fusion or a tuned weight can replace it when a real model and an evaluation set exist.
- Rate limiting (429) is not wired into the test stack.
- Rights documents:read to read and documents:update to change collections are Suggested for KCHSL.
- The limits (100 collections, 1000 documents in one, 100 documents shown) are fixed; setting them per tenant needs a tenant setting (Suggested).
- The Idempotency-Key header of the draft contract is not used: a repeat of a create is answered by the name rule and a repeat of an add or remove changes nothing.
- A document that is deleted stays on the list of its collections (it is not searched and not shown as a result); a clean-up when a document is deleted is not built.
- Sharing a collection with other users or applications and rights by collection come with US-SRC01-006 (permission-aware results).
- Rate limiting (429) is not wired into the test stack.

## Go / no-go
Open until the release closes. The decision is the product owner's.
