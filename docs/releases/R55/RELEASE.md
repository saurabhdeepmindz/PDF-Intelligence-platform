# Release R55

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Form field extraction (US-RCH01-003): the platform reads the fillable form of a document (AcroForm, or XFA from its template and data) and lists every field with its full dotted name, type (text, checkbox, radio, choice, list, button, signature, date, number), value, empty flag (empty fields stay in the list), required, read-only and multiline flags, maximum length, choices, page and place. A password field never gives its value and a signature field only says whether it is signed. Scripts are never run. API-CNT-05 narrows by type, pages and empty; a document with no form answers an empty list and the note 'the document has no form fields'. Nothing is stored; the form is read from the document of the caller's own tenant. The right is documents:read.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-RCH01-003 Form field extraction: server rules (API-CNT-05 (detailed)) | ST-RCH01-003-BE-01, ST-RCH01-003-BE-02, ST-RCH01-003-BE-03, ST-RCH01-003-BE-04, ST-RCH01-003-BE-05 | S121 |

Next: US-RCH01-004 (key-value pairs).

## Sprints
S121 (built and closed 14 Dec 2026; see `sprints/S121/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S121 | the previous closing run (1962 Jest, 1615 pytest) | `sprints/S121/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1977 Jest passed; 1622 pytest passed, 30 skipped |

## Open in this release
- Key-value pairs found in page text (US-RCH01-004) are not yet part of this route.
- Fields of an XFA form have no page or place (the template is not laid out).
- Form scripts and calculations are never run; values are those stored in the file.
- Fields are read again on every request (nothing is stored).
- Rate limiting (429) is not wired into the test stack.

## Go / no-go
Open until the release closes. The decision is the product owner's.
