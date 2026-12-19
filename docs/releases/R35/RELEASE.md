# Release R35

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
PDF standards conformance (US-VAL01-007): each document is checked against the standards the tenant chose (PDF/A and PDF/UA are built in), the report names every rule not met with the pages affected, a new standard is added to a list, and a failed check blocks only when the tenant sets it to. Opens Release R35.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-VAL01-007 PDF standards conformance check (none owned (runs inside the upload routes; the report shows on API-DOC-11; two tenant settings on API-TEN-10)) | ST-VAL01-007-BE-01, BE-02 | S67 |

Next: US-VAL01-008 VAL security pack, which closes the module.

## Sprints
S67 (built and closed 14 Dec 2026; see `sprints/S67/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S67 | the previous closing run (1366 Jest, 856 pytest) | `sprints/S67/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1372 Jest passed; 860 pytest passed, 24 skipped |

## Open in this release
- Standards are entries in a list (a code, a name, named rules); a new standard is a new entry plus its code in the tenant setting, with no other change (AC-VAL-29). Built in: PDF/A with five rules (not encrypted, no scripts or launch actions, PDF/A identification in the metadata, an output intent, fonts embedded) and PDF/UA with five rules (tagged, structure tree, language, title shown, tab order on each page).
- These are a first set of rules read from the bytes, not a full validator: they catch the common failures and name them, but a file that passes them is not certified as PDF/A or PDF/UA. The report is a check against named rules and the wording says so (a full validator such as veraPDF can be added later as another standard behind the same list). Fonts and page rules need the page objects to be visible; objects packed in compressed streams are not seen.
- The tenant settings are conformance_standards (pdfa, pdfua, both, or none; default pdfa,pdfua, Suggested) and conformance_block (default false, so a failed check never blocks unless the tenant says so, AC-VAL-30). With blocking on, a failing file is refused with 422 on file naming the standard and the first rules, and the audit entry carries the standards and rules.
- The report is stored on the document (migration 20261219120000_document_conformance) and shown by the status route as conformance: for each standard its code, name, whether it is met, and failed_rules with rule, description and pages (null for a whole-file rule). It is an additive field. A tenant that chose none gets conformance null.
- The report is made at intake from the file as stored for processing (the repaired or opened copy when there is one).
- 429 rate limiting is still not wired.

## Go / no-go
Open until the release closes. The decision is the product owner's.
