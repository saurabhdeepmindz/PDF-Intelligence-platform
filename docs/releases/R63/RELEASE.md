# Release R63

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Security pack of the epic (US-SRC01-007, INT): the nine routes of the epic are called as each caller type (no sign-in, a wrong token, the platform administrator, a tenant that does not own the collection or document) and with hostile identifiers, bodies, queries, text and files. It checks that a tenant never reaches the collections, documents, results or answers of another, that a document that is not shown never appears (result, count or answer) and a change shows at once, that no query, question, collection name or document text reaches the audit trail, that a refusal is recorded without text, and runs one end-to-end flow. One hole was found and fixed: a malformed document identifier on the remove-from-collection route (API-SRC-09) reached the store and answered 500; it now answers 404.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-SRC01-007 Security pack of semantic search and the knowledge base (API-SRC-01 to API-SRC-09 (all of the epic)) | ST-SRC01-007-IN-01 | S144 |
| US-CMP01-001 Version-to-version text diff: server rules (API-DOC-32, API-DOC-33) | ST-CMP01-001-BE-01, ST-CMP01-001-BE-02, ST-CMP01-001-BE-03, ST-CMP01-001-BE-04 | S145 |
| US-CMP01-002 Structure-aware comparison: platform rules (API-DOC-32, API-DOC-33 (rule inside)) | ST-CMP01-002-BE-01, ST-CMP01-002-BE-02, ST-CMP01-002-BE-03 | S146 |

Next: module 20 CMP (comparison), after the product owner's go-ahead on the push of S143 and S144.

## Sprints
S144 (built and closed 14 Dec 2026; see `sprints/S144/test-results/summary.md`).
S145 (built and closed 14 Dec 2026; see `sprints/S145/test-results/summary.md`).
S146 (built and closed 14 Dec 2026; see `sprints/S146/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S144 | the previous closing run (2187 Jest, 1965 pytest) | `sprints/S144/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2187 Jest passed; 2105 pytest passed, 33 skipped |
| S145 | the previous closing run (2187 Jest, 2105 pytest) | `sprints/S145/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2211 Jest passed; 2112 pytest passed, 33 skipped |
| S146 | the previous closing run (2211 Jest, 2112 pytest) | `sprints/S146/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2224 Jest passed; 2115 pytest passed, 33 skipped |

## Open in this release
- The 429 rate-limit answer cannot be tested: rate limiting is not wired into the test stack (skipped, owner: product owner).
- Rights documents:read / documents:update for search and collections, the usable statuses standing for 'published' and no rights by section or sharing stay Suggested for KCHSL.
- The search reads text into memory per tenant (no stored index or vector store yet); real embedding and answering models replace the stand-ins through the gateway.
- Stored conversations, per-tenant limits and weights settings are not built (Suggested).
- Right documents:read for both routes, 201 at once instead of 202 and a job, and the limit of 2000 blocks per version are Suggested for KCHSL (the limit to be set per tenant later).
- Section of a change is known only from the bookmarks of the file; sections matched by content come with US-CMP01-002.
- Scanned versions are compared by the text of the file only; text recognised by OCR is not used yet.
- The audit export reads entries by time; where two entries share a moment the order of the export can differ from the order of the chain (the chain itself is now safe).
- Rate limiting (429) is not wired into the test stack.
- The match rule (at least half of the words in common, body 75% and title 25%), the doubtful limit 0.8 and the limit of 500 sections per version are Suggested for KCHSL.
- Headings are found by the rules of the structuring module (size, bold, numbering, bookmarks); the model that settles doubtful headings is not used for versions that are compared, so a doubtful heading may be missed.
- Scanned versions are compared by the text of the file only; text recognised by OCR is not used yet.
- Rate limiting (429) is not wired into the test stack.

## Go / no-go
Open until the release closes. The decision is the product owner's.
