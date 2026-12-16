# Release R29

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Single file upload, server side (US-ING01-001): upload one PDF with a title, description, tags and metadata (API-DOC-01). First sprint of Release R29 and of module ING.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-ING01-001 Single file upload: server rules (API-DOC-01) | ST-ING01-001-BE-01, BE-02, BE-03, BE-04, BE-05 | S55 |

Next: S56 ING processing status tracking and client-supplied metadata (US-ING01-009, US-ING01-006).

## Sprints
S55 (built and closed 14 Dec 2026; see `sprints/S55/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S55 | the previous closing run (1161 Jest, 661 pytest) | `sprints/S55/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1191 Jest passed; 669 pytest passed, 23 skipped |

## Open in this release
- A document is kept as a row in the new table documents; the file bytes go to a folder (setting DOCUMENT_STORAGE_DIR) behind a storage port, the stand-in for object storage on the production environment.
- The upload reads multipart/form-data in the thin HTTP adapter (up to 25 MB, Suggested); larger files use the resumable upload (US-ING01-003, not built yet). A caller without a credential is refused before any file is read.
- The file must start with the PDF marker; deeper checks (virus scan, page count, encryption) belong to the validation module VAL.
- The profile names one of the four ready-made pipelines (standard, scanned, reviewed, scanned-reviewed) until the profile list (API-PIP-06, story US-ING01-007) is built; the job is made by the pipeline service, so it is queued and waits (no worker yet).
- Duplicate detection (US-ING01-008) is not built: the content hash is kept so it can be added; an identical file is stored again for now.
- The pipeline service still accepts any valid document number when a run is asked for directly (stand-in lookup); it is switched to the real document store when the document list (API-DOC-06/07) is built.
- Right documents:create is given to the tenant administrator; the platform administrator is refused (403).
- Nothing calls metering yet, so an upload does not count against the plan quota; 429 is not wired (as before).
- The throwaway test database had grown to 8,608 tenants and 2,741 queued jobs, which made two database tests of earlier stories time out (tenant listing, job cancel); the test database was reset to its migrated empty state before the closing run. No product code or test changed for this.

## Go / no-go
Open until the release closes. The decision is the product owner's.
