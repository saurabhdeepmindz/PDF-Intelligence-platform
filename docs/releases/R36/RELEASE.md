# Release R36

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Merge and split server rules (US-OPS01-001): a tenant joins two or more of its documents in the order given, or cuts one by page ranges, every N pages or a size limit. The request is checked and queued for the worker; the sources stay unchanged. Opens module 12 OPS and Release R36.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-OPS01-001 Merge and split (API-DOC-18 (merge), API-DOC-19 (split)) | ST-OPS01-001-BE-01, BE-02, BE-03, BE-04 | S69 |

Next: US-OPS01-002 page operations (API-DOC-20). Open for the product owner: a route to follow an operation by its job reference, and the split modes bookmarks and detected sections.

## Sprints
S69 (built and closed 14 Dec 2026; see `sprints/S69/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S69 | the previous closing run (1372 Jest, 917 pytest) | `sprints/S69/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1391 Jest passed; 928 pytest passed, 25 skipped |

## Open in this release
- Both routes answer 202 with job_id (the contract's JobAccepted). The merge or split itself is done by a worker that is not built yet: the platform checks the request, keeps it in the new table document_operations (kind, source ids, settings, state queued) and writes the audit entry document.merge_requested or document.split_requested. Results will be new documents made by the worker; the sources are never changed (AC-OPS-03).
- Merge takes 2 to 50 different documents of the caller, in the order given, with an optional title. A document of another tenant or one that does not exist answers 404 NOT_FOUND for the whole request (no hint which). A source in quarantine, failed, or not yet checked is refused with 422 naming it (document_ids[n]) and the reason.
- Split takes mode ranges (page ranges such as 3, 2-5, 7-), every_pages (1 to 10000) or max_mb (1 to 500), each with only its own field; at most 100 parts. A range outside the document is refused naming each one (ranges[n]: 8-12 is outside the document (it has 9 pages)). Page ranges need the page count, which is now read at upload and stored (documents.page_count, migration 20261219130000); a document with no stored count (resumable uploads, which skip the intake, and documents made before this sprint) refuses ranges with a plain reason but can still be split by size.
- The request and answer fields are additive to the contract (approved earlier); the OpenAPI file now has the request bodies of API-DOC-18 and API-DOC-19 and a 404 on merge.
- There is no route yet to follow an operation by its job reference: the job_id is the id of the new request row, not a row of the pipeline jobs table (those are tied to a pipeline and one document). Logged Pending for the product owner.
- Split by bookmarks and by detected sections (named in the story) need the worker to read the outline and structure; they are not offered by the route yet. Logged Pending.
- Right is documents:update for roles A1, A2, A4 (the platform administrator gets 403). 429 rate limiting is still not wired.

## Go / no-go
Open until the release closes. The decision is the product owner's.
