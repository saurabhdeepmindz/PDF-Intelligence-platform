# Release R31

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Duplicate detection (US-ING01-008) inside the upload routes, and ingest by reference (US-ING01-004, API-DOC-05). First sprint of Release R31.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-ING01-008 Duplicate detection: platform rules (with US-ING01-004 ingest by reference) (API-DOC-05) | ST-ING01-008-BE-01, BE-02; ST-ING01-004-BE-01, BE-02, BE-03 | S59 |
| US-ING01-002 Bulk / batch upload: server rules (API-BAT-01, API-BAT-02, API-BAT-03) | ST-ING01-002-BE-01, BE-02, BE-03, BE-04 | S60 |

Next: S60 ING batches (US-ING01-002), closing Release R31.

## Sprints
S59 (built and closed 14 Dec 2026; see `sprints/S59/test-results/summary.md`).
S60 (built and closed 14 Dec 2026; see `sprints/S60/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S59 | the previous closing run (1270 Jest, 697 pytest) | `sprints/S59/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1305 Jest passed; 712 pytest passed, 23 skipped |
| S60 | the previous closing run (1305 Jest, 712 pytest) | `sprints/S60/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1325 Jest passed; 721 pytest passed, 23 skipped |

## Open in this release
- Duplicate detection has no route of its own: both upload routes compare the SHA-256 of the file with the documents of the same tenant only. The tenant choice (duplicate_policy) is applied: allow (kept, answer names the first document as duplicate_of), refuse (409 DUPLICATE_DOCUMENT, the message names the existing document), new_version (kept as the next version, original_id points at the first document) or link (nothing new is kept; the answer is the first document with linked true). Default allow (Suggested).
- Reuse of earlier results (reuse_duplicate_results, AC-ING-34) is stored as a setting but has no effect yet: no results exist until the processing steps are built.
- The link choice answers with the first document and its job (job_id is null when it has none); no separate link record is kept, the audit trail records document.duplicate_linked. Added columns documents.original_id (migration 20261218100000) and documents.source_location (20261218110000).
- Ingest by reference supports secure web addresses only. Cloud storage locations and shared network folders (named in the story) need connectors (US-ING01-005) and are not built here.
- The hosts a tenant may fetch from are a tenant setting, allowed_source_hosts (comma separated, a name or *.name; empty means none). The tenant manages it with the settings route; KCHSL to confirm the approach.
- Protections: https only, no user name or password in the address, no numeric address, standard port only, host must be on the tenant list, no redirects followed, the network address the host name resolves to must be public (private, loopback, link-local, shared and reserved ranges refused, also for IPv6), 20 second time limit, size limit of the tenant. The query part of the address is never kept or logged. The credential (access_token) travels in the body only, is sent to that address only and is never stored or logged.
- A fetch that fails (not reachable, redirect, refused credential, not a PDF, empty) leaves a document with status Failed and a plain reason on the status route; the answer is still 202 with job_id null. Such a document carries an all-zero content hash and is never treated as a duplicate.
- The web fetcher is built and unit-tested (injected transport); the test environment uses a stand-in that answers for the made-up host files.example.test and never uses the network. The real fetcher is wired when the production composition is built.
- The by-reference body fields (url, access_token) are not yet in the contract file (detail follows with the story); they are additive and covered by the approval of additive fields.
- 429 rate limiting is still not wired.
- A batch is one request with several files (parts named file or files) or one ZIP file. Each PDF becomes its own document with its own job through the same intake as a single upload, titled from its file name; the other fields (profile, tags, metadata, owner, reference) apply to every document and the field title names the batch.
- A file that is refused (empty, not a PDF, too large for the tenant, a duplicate under the refuse choice, skipped in the ZIP) is named with its reason and does not stop the others; the refused files are kept with the batch. The answer is 202 with batch_id, status_path, counts and a line per file (additive fields).
- Per-file independence follows AC-ING-09, so the files are not written in one transaction; only the batch row is written first and the refused list after all files were looked at. A failure inside the request leaves the documents made so far with their batch number.
- Limits are tenant settings: max_batch_files (1 to 100, default 20) and max_batch_mb (1 to 100, default 50), both Suggested. A ZIP counts the files inside it; over the limit gives 422 on files, over the total size 413.
- The ZIP reader is strict: stored and deflated entries only, no ZIP64, no encryption; the declared sizes are checked before unpacking and the unpacking is capped, so a small ZIP cannot grow past the batch limit; entry names are reduced to the last part and never used as paths; non-PDF entries are skipped and named.
- The whole request is read into memory (up to 100 MB plus fields); streaming of very large batches is left for the object storage work.
- The batch list counts documents by their stored status; the detail refreshes each file from its job like the status route. Complete = Completed, failed = Failed, running = every other state.
- A malformed batch number answers 422 on batch_id like the document status route; a valid number of another tenant answers 404.
- 429 rate limiting is still not wired.

## Go / no-go
Open until the release closes. The decision is the product owner's.
