# Release R35

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
PDF standards conformance (US-VAL01-007): each document is checked against the standards the tenant chose (PDF/A and PDF/UA are built in), the report names every rule not met with the pages affected, a new standard is added to a list, and a failed check blocks only when the tenant sets it to. Opens Release R35.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-VAL01-007 PDF standards conformance check (none owned (runs inside the upload routes; the report shows on API-DOC-11; two tenant settings on API-TEN-10)) | ST-VAL01-007-BE-01, BE-02 | S67 |
| US-VAL01-008 VAL security pack (API-DOC-01, API-DOC-05, API-BAT-01, API-DOC-08, API-DOC-11, API-TEN-10 (the operations the VAL checks run in or show on)) | ST-VAL01-008-IN-01 | S68 |

Next: US-VAL01-008 VAL security pack, which closes the module.

## Sprints
S67 (built and closed 14 Dec 2026; see `sprints/S67/test-results/summary.md`).
S68 (built and closed 14 Dec 2026; see `sprints/S68/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S67 | the previous closing run (1366 Jest, 856 pytest) | `sprints/S67/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1372 Jest passed; 860 pytest passed, 24 skipped |
| S68 | the previous closing run (1372 Jest, 860 pytest) | `sprints/S68/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1372 Jest passed; 917 pytest passed, 25 skipped |

## Open in this release
- Standards are entries in a list (a code, a name, named rules); a new standard is a new entry plus its code in the tenant setting, with no other change (AC-VAL-29). Built in: PDF/A with five rules (not encrypted, no scripts or launch actions, PDF/A identification in the metadata, an output intent, fonts embedded) and PDF/UA with five rules (tagged, structure tree, language, title shown, tab order on each page).
- These are a first set of rules read from the bytes, not a full validator: they catch the common failures and name them, but a file that passes them is not certified as PDF/A or PDF/UA. The report is a check against named rules and the wording says so (a full validator such as veraPDF can be added later as another standard behind the same list). Fonts and page rules need the page objects to be visible; objects packed in compressed streams are not seen.
- The tenant settings are conformance_standards (pdfa, pdfua, both, or none; default pdfa,pdfua, Suggested) and conformance_block (default false, so a failed check never blocks unless the tenant says so, AC-VAL-30). With blocking on, a failing file is refused with 422 on file naming the standard and the first rules, and the audit entry carries the standards and rules.
- The report is stored on the document (migration 20261219120000_document_conformance) and shown by the status route as conformance: for each standard its code, name, whether it is met, and failed_rules with rule, description and pages (null for a whole-file rule). It is an additive field. A tenant that chose none gets conformance null.
- The report is made at intake from the file as stored for processing (the repaired or opened copy when there is one).
- 429 rate limiting is still not wired.
- The pack is tests/security/val/test_val_security.py (57 passing cases, 1 skipped). It covers the six operations: no sign-in and a wrong token (401), the platform administrator on tenant operations (403), a tenant that does not own the record (404), hostile identifiers in the path, hostile text in the password field, wrong setting and override values (max_pages, conformance_standards, conformance_block, classification), files that are not PDFs or are cut, misleading page counts and loops, files built to hide a script or the scanner test string, quarantined files that cannot be turned into clean ones, a batch with hostile files, body and file size limits, and the audit trail without file content, passwords or scanner strings.
- No defect was found in this pack: every abuse case was already refused or kept as plain text by the checks built in S62 to S67.
- The file name of the pack is test_val_security.py, not test_security.py as the LLD lists, because file names must be unique across tests/.
- The checks that read the file are the built-in rules; real parsing, decryption, malware scanning and standards validation come with the Python worker, and the pack must be repeated on them then.
- 429 rate limiting is still not wired; the case is a named skip with owner product owner.

## Go / no-go
Open until the release closes. The decision is the product owner's.
