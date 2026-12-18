# Release R34

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Malware and active-content scan with quarantine (US-VAL01-005): a PDF with a script, a launch action, an embedded file or rich media, or one a scanner reports, is put in quarantine: kept, not processed, with the reason and an audit entry. The scanning engine is replaceable. Opens Release R34.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-VAL01-005 Malware and active-content scan with quarantine (none owned (runs inside API-DOC-01, API-DOC-05, API-BAT-01; adds the answer field quarantined and the status value Quarantined)) | ST-VAL01-005-BE-01, BE-02 | S65 |
| US-VAL01-006 Document profiling (none owned (runs inside the upload routes; the class shows on API-DOC-11 and API-DOC-08 and can be overridden with the field classification of API-DOC-08)) | ST-VAL01-006-BE-01, BE-02 | S66 |

Next: US-VAL01-006 document profiling, 007 standards conformance, 008 security pack. The release of a quarantined document needs a route that is not in the contract (see the open items).

## Sprints
S65 (built and closed 14 Dec 2026; see `sprints/S65/test-results/summary.md`).
S66 (built and closed 14 Dec 2026; see `sprints/S66/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S65 | the previous closing run (1351 Jest, 845 pytest) | `sprints/S65/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1357 Jest passed; 851 pytest passed, 24 skipped |
| S66 | the previous closing run (1357 Jest, 851 pytest) | `sprints/S66/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1366 Jest passed; 856 pytest passed, 24 skipped |

## Open in this release
- Active content is found by name in the bytes of the file (script, launch action, embedded file, rich media). Names inside compressed object streams are not seen; the real scan comes with the worker. A malware verdict comes from a scanner behind a port (MalwareScannerPort), so the customer may use its own approved engine (AC-VAL-21). In the test environment a stand-in reports the standard EICAR test string.
- A quarantined file is accepted for keeping but not for processing: the upload answer is still 202 with quarantined true and job_id null; the document has the new status Quarantined and the reasons as its status reason; the first history entry carries the reasons; no job is started; the audit trail has document.quarantined with the reasons and the time. The original bytes are kept. Adding the status value Quarantined and the answer field quarantined are additive changes to the contract.
- A tenant setting to choose which kinds of active content quarantine is not made: AC-VAL-19 says any of them quarantines. Whether a customer wants to allow embedded files or links is a question for KCHSL.
- Release by an authorised person (AC-VAL-20) is not built: it needs a route that the API contract does not have (for example POST /documents/{id}/release for a tenant administrator). Until then a quarantined document stays quarantined. The product owner is asked to approve the additional route.
- In a batch a quarantined file counts as accepted for keeping and is counted under failed in the batch counts (not processed); its line has quarantined true.
- Quarantined documents are never started, so they are not processed; no list or download route for documents exists yet, so showing and sharing are covered when those routes are built (the rule is that a document with the status Quarantined is not shown or shared).
- Migration 20261219100000_document_quarantine widens the status checks of the documents and status event tables.
- 429 rate limiting is still not wired.
- The class is worked out from the bytes at intake with plain searches (no PDF parser): a page with visible text is native (text drawn in render mode 3, the hidden layer under a scan, does not count); a page with a picture of at least 800 by 800 and no visible text is scanned; a page with only smaller pictures is image-only; a page with neither is blank and counts for nothing. A file is form-based when the catalogue names a form with fields; native, scanned or image-only when all its pages agree; mixed otherwise. Pages are read in reading order from the page tree.
- When no page can be seen (pages packed in compressed object streams, or a file over 64 MB) the file has no class and the worker step decides; the status route then answers classification null.
- The extraction path follows the class: native gives text_layer, scanned and image_only give ocr, mixed gives per_page (text layer for native pages, OCR for the others), form_based gives form_fields. The worker is to read it; the path is not a stored field.
- The class, how it was decided (detected or override) and, for a mixed file only, the class of each page are stored on the document (migration 20261219110000_document_classification). The status route (API-DOC-11) now answers classification with value, source, extraction_path and pages; the metadata route (API-DOC-08) accepts classification as one of the five values and answers it. These are additive fields.
- An override replaces the class and marks the source override; it is recorded in the audit trail as a change of the field classification. Detected values are not kept after an override. The override keeps the per-page classes as they were.
- 429 rate limiting is still not wired.

## Go / no-go
Open until the release closes. The decision is the product owner's.
