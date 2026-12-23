# Release R62

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Ask across a collection (US-SRC01-005, SRCH-05): POST /api/v1/search/ask answers a question in plain language only from the documents of the chosen collections (1 to 10) of the tenant, with sources (document, page, section, block, sentence tied to the text). The platform searches with words and meaning together, reads the 8 best passages and asks the answering model of the gateway (a stand-in today). An answer without a tied source is not given. A short follow-up question is searched with the last earlier question of the history the application sends; the platform keeps no conversation. Answers at once with 200; audit holds counts and digests only.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-SRC01-005 Ask a question across a collection: server rules (API-SRC-02) | ST-SRC01-005-BE-01, ST-SRC01-005-BE-02, ST-SRC01-005-BE-03, ST-SRC01-005-BE-04 | S142 |
| US-SRC01-006 Permission-aware results: platform rules (API-SRC-01, API-SRC-02 (rule inside)) | ST-SRC01-006-BE-01, ST-SRC01-006-BE-02, ST-SRC01-006-BE-03 | S143 |

Next: US-SRC01-006 (permission-aware results), then the security pack of the search.

## Sprints
S142 (built and closed 14 Dec 2026; see `sprints/S142/test-results/summary.md`).
S143 (built and closed 14 Dec 2026; see `sprints/S143/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S142 | the previous closing run (2169 Jest, 1954 pytest) | `sprints/S142/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2179 Jest passed; 1961 pytest passed, 32 skipped |
| S143 | the previous closing run (2179 Jest, 1961 pytest) | `sprints/S143/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2187 Jest passed; 1965 pytest passed, 32 skipped |

## Open in this release
- Right documents:read for the ask route is Suggested for KCHSL.
- The conversation is not stored: the application sends history (up to 10 turns). A stored conversation needs a table and is Suggested for later.
- The answering model is a stand-in (replaceable through the gateway); quality of answers on real documents needs the real model.
- Passages are read from the in-memory text of the documents (no stored index yet).
- Rate limiting (429) is not wired into the test stack.
- The visible statuses (queued, processing, needs review, completed) stand in for 'published' and are Suggested for KCHSL; the publishing module (22 PUB) will add the real published state behind the same rule.
- Rights by section, by collection and by sharing are not built: the platform has no such model yet (Suggested for KCHSL).
- A document that is not yet read (no text) is counted as skipped, not hidden.
- Rate limiting (429) is not wired into the test stack.

## Go / no-go
Open until the release closes. The decision is the product owner's.
