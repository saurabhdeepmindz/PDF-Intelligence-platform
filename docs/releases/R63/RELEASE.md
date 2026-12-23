# Release R63

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Security pack of the epic (US-SRC01-007, INT): the nine routes of the epic are called as each caller type (no sign-in, a wrong token, the platform administrator, a tenant that does not own the collection or document) and with hostile identifiers, bodies, queries, text and files. It checks that a tenant never reaches the collections, documents, results or answers of another, that a document that is not shown never appears (result, count or answer) and a change shows at once, that no query, question, collection name or document text reaches the audit trail, that a refusal is recorded without text, and runs one end-to-end flow. One hole was found and fixed: a malformed document identifier on the remove-from-collection route (API-SRC-09) reached the store and answered 500; it now answers 404.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-SRC01-007 Security pack of semantic search and the knowledge base (API-SRC-01 to API-SRC-09 (all of the epic)) | ST-SRC01-007-IN-01 | S144 |

Next: module 20 CMP (comparison), after the product owner's go-ahead on the push of S143 and S144.

## Sprints
S144 (built and closed 14 Dec 2026; see `sprints/S144/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S144 | the previous closing run (2187 Jest, 1965 pytest) | `sprints/S144/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2187 Jest passed; 2105 pytest passed, 33 skipped |

## Open in this release
- The 429 rate-limit answer cannot be tested: rate limiting is not wired into the test stack (skipped, owner: product owner).
- Rights documents:read / documents:update for search and collections, the usable statuses standing for 'published' and no rights by section or sharing stay Suggested for KCHSL.
- The search reads text into memory per tenant (no stored index or vector store yet); real embedding and answering models replace the stand-ins through the gateway.
- Stored conversations, per-tenant limits and weights settings are not built (Suggested).

## Go / no-go
Open until the release closes. The decision is the product owner's.
