# Release R36

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Merge and split server rules (US-OPS01-001): a tenant joins two or more of its documents in the order given, or cuts one by page ranges, every N pages or a size limit. The request is checked and queued for the worker; the sources stay unchanged. Opens module 12 OPS and Release R36.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-OPS01-001 Merge and split (API-DOC-18 (merge), API-DOC-19 (split)) | ST-OPS01-001-BE-01, BE-02, BE-03, BE-04 | S69 |
| US-OPS01-002 Page operations (API-DOC-20 (page operations); API-DOC-36 (read an operation by its job reference, added on approval)) | ST-OPS01-002-BE-01, BE-02, BE-04 | S70 |

Next: US-OPS01-002 page operations (API-DOC-20). Open for the product owner: a route to follow an operation by its job reference, and the split modes bookmarks and detected sections.

## Sprints
S69 (built and closed 14 Dec 2026; see `sprints/S69/test-results/summary.md`).
S70 (built and closed 14 Dec 2026; see `sprints/S70/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S69 | the previous closing run (1372 Jest, 917 pytest) | `sprints/S69/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1391 Jest passed; 928 pytest passed, 25 skipped |
| S70 | the previous closing run (1391 Jest, 928 pytest) | `sprints/S70/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1402 Jest passed; 938 pytest passed, 25 skipped |

## Open in this release
- Both routes answer 202 with job_id (the contract's JobAccepted). The merge or split itself is done by a worker that is not built yet: the platform checks the request, keeps it in the new table document_operations (kind, source ids, settings, state queued) and writes the audit entry document.merge_requested or document.split_requested. Results will be new documents made by the worker; the sources are never changed (AC-OPS-03).
- Merge takes 2 to 50 different documents of the caller, in the order given, with an optional title. A document of another tenant or one that does not exist answers 404 NOT_FOUND for the whole request (no hint which). A source in quarantine, failed, or not yet checked is refused with 422 naming it (document_ids[n]) and the reason.
- Split takes mode ranges (page ranges such as 3, 2-5, 7-), every_pages (1 to 10000) or max_mb (1 to 500), each with only its own field; at most 100 parts. A range outside the document is refused naming each one (ranges[n]: 8-12 is outside the document (it has 9 pages)). Page ranges need the page count, which is now read at upload and stored (documents.page_count, migration 20261219130000); a document with no stored count (resumable uploads, which skip the intake, and documents made before this sprint) refuses ranges with a plain reason but can still be split by size.
- The request and answer fields are additive to the contract (approved earlier); the OpenAPI file now has the request bodies of API-DOC-18 and API-DOC-19 and a 404 on merge.
- There is no route yet to follow an operation by its job reference: the job_id is the id of the new request row, not a row of the pipeline jobs table (those are tied to a pipeline and one document). Logged Pending for the product owner.
- Split by bookmarks and by detected sections (named in the story) need the worker to read the outline and structure; they are not offered by the route yet. Logged Pending.
- Right is documents:update for roles A1, A2, A4 (the platform administrator gets 403). 429 rate limiting is still not wired.
- API-DOC-20 answers 202 with job_id and pages_after (additive). Steps are rotate (90, 180, 270; all pages or ranges), delete, extract, reorder (every page once), crop (four sides in points, 0 to 2000, at least one side cut) and insert (pages of another usable document of the tenant after a page; 0 puts them first). Each step is checked against the page count at that step, so a refusal names the place (steps[1].pages[0]: 6 is outside the document (it has 4 pages)). Deleting every page is refused. A result over 10000 pages is refused.
- Each request is kept in document_operations (kind pages, steps, pages before and after) and audited as document.pages_requested with the actions and the new page count. The processing history of the story (AC-OPS-07) is the audit trail and the operation record; no new document status is added. Logged Suggested.
- API-DOC-36 (GET /documents/operations/{job_id}) was approved by the product owner on 19 Dec 2026 and is added to the contract, register, story and LLD. It answers job_id, kind (merge, split, pages), state (queued, running, completed, failed, cancelled), source_ids, result_ids, pages_after and created_at to the caller's own tenant only; another tenant's job reference answers 404. The worker will fill in state and result_ids.
- Documents with no stored page count (resumable uploads and documents made before S69) cannot take page steps and say so in plain words.
- The shared checks of the operation services (roles, tenant open, idempotency, refusal audit, queueing) moved into one class, OperationSupport, used by merge and split too; behaviour unchanged.
- Bookmark and section splits wait for the worker (approved 19 Dec 2026). 429 rate limiting is still not wired.
- Test environment: the shared test database had collected about 7,000 tenants and 4,000 queued jobs from earlier contract runs, which made some database integration specs and the full run slow enough to time out. The closing checks of this sprint ran on a fresh database (pdf_test_b, same container; the old one was left untouched), and the cancel test of the priority scheduling repository got the 60 second limit its sibling test already had. A full pytest run now takes about 6.5 minutes on this machine. Suggested: the team starts each full run on a fresh test database, or the contract tests remove the tenants they make.

## Go / no-go
Open until the release closes. The decision is the product owner's.
