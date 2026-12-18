# Release R34

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Malware and active-content scan with quarantine (US-VAL01-005): a PDF with a script, a launch action, an embedded file or rich media, or one a scanner reports, is put in quarantine: kept, not processed, with the reason and an audit entry. The scanning engine is replaceable. Opens Release R34.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-VAL01-005 Malware and active-content scan with quarantine (none owned (runs inside API-DOC-01, API-DOC-05, API-BAT-01; adds the answer field quarantined and the status value Quarantined)) | ST-VAL01-005-BE-01, BE-02 | S65 |

Next: US-VAL01-006 document profiling, 007 standards conformance, 008 security pack. The release of a quarantined document needs a route that is not in the contract (see the open items).

## Sprints
S65 (built and closed 14 Dec 2026; see `sprints/S65/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S65 | the previous closing run (1351 Jest, 845 pytest) | `sprints/S65/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1357 Jest passed; 851 pytest passed, 24 skipped |

## Open in this release
- Active content is found by name in the bytes of the file (script, launch action, embedded file, rich media). Names inside compressed object streams are not seen; the real scan comes with the worker. A malware verdict comes from a scanner behind a port (MalwareScannerPort), so the customer may use its own approved engine (AC-VAL-21). In the test environment a stand-in reports the standard EICAR test string.
- A quarantined file is accepted for keeping but not for processing: the upload answer is still 202 with quarantined true and job_id null; the document has the new status Quarantined and the reasons as its status reason; the first history entry carries the reasons; no job is started; the audit trail has document.quarantined with the reasons and the time. The original bytes are kept. Adding the status value Quarantined and the answer field quarantined are additive changes to the contract.
- A tenant setting to choose which kinds of active content quarantine is not made: AC-VAL-19 says any of them quarantines. Whether a customer wants to allow embedded files or links is a question for KCHSL.
- Release by an authorised person (AC-VAL-20) is not built: it needs a route that the API contract does not have (for example POST /documents/{id}/release for a tenant administrator). Until then a quarantined document stays quarantined. The product owner is asked to approve the additional route.
- In a batch a quarantined file counts as accepted for keeping and is counted under failed in the batch counts (not processed); its line has quarantined true.
- Quarantined documents are never started, so they are not processed; no list or download route for documents exists yet, so showing and sharing are covered when those routes are built (the rule is that a document with the status Quarantined is not shown or shared).
- Migration 20261219100000_document_quarantine widens the status checks of the documents and status event tables.
- 429 rate limiting is still not wired.

## Go / no-go
Open until the release closes. The decision is the product owner's.
