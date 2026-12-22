# Release R60

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Feedback analytics (US-INS01-009, AI-09), now with a route of its own at the choice of the product owner (option 1): POST /api/v1/documents/{document_id}/content/feedback (API-CNT-13) takes the comments in the body and answers at once with 200. The platform summarises the feedback in one sentence, gives the mood (positive, neutral, negative) of each comment and of the whole, and groups the comments into themes, each with its count, its mood split and a few examples; each comment and theme links back to the page, section, block and bbox of the part of the document it refers to (a block that is not in the document answers 422). Only the document of the caller's own tenant is reached (404 for another tenant). Stand-in model behind a port (stand-in-feedback-1); what a model invents (unknown comments, a comment in two themes, a wrong mood) is left out and counted in grounding; the audit holds counts only. Right documents:read (Suggested).

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-INS01-009 Feedback analytics: summary, mood and themes of the feedback of a document (API-CNT-13 (new)) | ST-INS01-009-BE-01, ST-INS01-009-BE-02, ST-INS01-009-BE-03 | S136 |
| US-INS01-011 Understanding and insights security pack (API-CNT-09, API-CNT-10, API-CNT-11, API-CNT-12, API-CNT-13) | ST-INS01-011-IN-01 | S137 |
| US-SRC01-001 Full-text search: server rules (API-SRC-01) | ST-SRC01-001-BE-01, ST-SRC01-001-BE-02, ST-SRC01-001-BE-03, ST-SRC01-001-BE-04 | S138 |

Next: US-INS01-011 (security pack).

## Sprints
S136 (built and closed 14 Dec 2026; see `sprints/S136/test-results/summary.md`).
S137 (built and closed 14 Dec 2026; see `sprints/S137/test-results/summary.md`).
S138 (built and closed 14 Dec 2026; see `sprints/S138/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S136 | the previous closing run (2116 Jest, 1782 pytest) | `sprints/S136/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2125 Jest passed; 1786 pytest passed, 31 skipped |
| S137 | the previous closing run (2125 Jest, 1786 pytest) | `sprints/S137/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2125 Jest passed; 1935 pytest passed, 32 skipped |
| S138 | the previous closing run (2125 Jest, 1935 pytest) | `sprints/S138/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2139 Jest passed; 1942 pytest passed, 32 skipped |

## Open in this release
- The comments are sent with each call: the feedback module (FBK, module 25) is not built, so nothing is stored; when it is, the analysis can read the stored comments of the document (the right and the source of the comments to be confirmed with KCHSL).
- A real model for mood and themes replaces the stand-in through the model gateway; the word-list mood of the stand-in is only a first reading.
- Keeping the analysis with a saved result needs the worker and the table ai_results, which are not built.
- Rate limiting (429) is not wired into the test stack.
- Rate limiting (429) is not wired into the test-mode stack: the 429 check is skipped and logged (owner: product owner).
- A header above the limit of the server closes the connection without an answer (the pack accepts this as a refusal).
- The pack uses only synthetic tenants and documents it makes itself; no real documents.
- Stored results, workers and real models for the AI tasks are still open items of the epic (stand-in models behind ports); the pack must be run again when they are built.
- No search index is stored: the text of each document is read the first time it is searched and kept in memory; a real engine (search index or vector store) and indexing by the worker are not built (a document appears once it can be read, not when it is indexed).
- The limits (50 results, 200 characters, 200 documents) are fixed for now; setting them per tenant (AC-SRC-05) needs a tenant setting (Suggested).
- Right documents:read for search is Suggested for KCHSL.
- Permission by document or section and unpublished documents (US-SRC01-006) and collections (US-SRC01-004) are added by the later stories.
- Rate limiting (429) is not wired into the test stack.

## Go / no-go
Open until the release closes. The decision is the product owner's.
